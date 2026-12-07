import type { Browser, Page } from 'playwright-core';

type ReadGrant = Readonly<{ key: string; pathAndQuery: string; fields?: readonly string[] }>;
type ReadEvidence = Readonly<{
  operationKey: string;
  method: 'GET';
  status: number;
  at: string;
  fieldTypes?: Record<string, string>;
}>;

// Public synthetic fixture tooling. Browser routing is not an OS network sandbox.
export async function observeFixture(
  browser: Browser, origin: string, grants: readonly ReadGrant[],
  limits: Readonly<{ requests: number; timeoutMs: number; jsonBytes: number }>,
  action: (page: Page) => Promise<void>, callerSignal?: AbortSignal,
): Promise<ReadEvidence[]> {
  const target = new URL(origin);
  if (target.protocol !== 'http:' || target.hostname !== '127.0.0.1' || target.origin !== origin) {
    throw new Error('development observation requires a loopback fixture');
  }
  if (Object.values(limits).some((value) => !Number.isSafeInteger(value) || value < 1)) {
    throw new Error('invalid observation budget');
  }
  const reads = new Map<string, ReadGrant>();
  for (const grant of grants) {
    const url = new URL(grant.pathAndQuery, origin);
    if (!grant.pathAndQuery.startsWith('/') || url.origin !== origin || url.hash
      || reads.has(url.href) || !grant.key || url.username || url.password) {
      throw new Error('invalid fixture operation grant');
    }
    reads.set(url.href, grant);
  }
  const deadline = AbortSignal.timeout(limits.timeoutMs);
  const signal = callerSignal ? AbortSignal.any([deadline, callerSignal]) : deadline;
  signal.throwIfAborted();
  const context = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: false });
  const cancel = () => { void context.close().catch(() => {}); };
  signal.addEventListener('abort', cancel, { once: true });
  const stopAt = performance.now() + limits.timeoutMs;
  const evidence: ReadEvidence[] = [];
  let attempts = 0;
  let exhausted = false;
  let stopping = false;
  let accessDenied = false;
  let transportFailure = false;
  try {
    signal.throwIfAborted();
    await context.routeWebSocket('**/*', (socket) => socket.close());
    const page = await context.newPage();
    await context.route('**/*', async (route) => {
      const request = route.request();
      const grant = reads.get(request.url());
      try {
        if (stopping || signal.aborted || accessDenied || transportFailure || request.method() !== 'GET' || !grant
          || request.frame() !== page.mainFrame()) {
          await route.abort();
          return;
        }
        attempts++;
        if (attempts > limits.requests) {
          exhausted = true;
          await route.abort();
          return;
        }
        const response = await route.fetch({
          maxRedirects: 0, maxRetries: 0, timeout: Math.max(1, stopAt - performance.now()),
        });
        try {
          if (stopping || signal.aborted) return;
          if (accessDenied) {
            await route.abort();
            return;
          }
          const status = response.status();
          if (status === 401 || status === 403) accessDenied = true;
          let fieldTypes: Record<string, string> | undefined;
          const headers = response.headers();
          const length = Number(headers['content-length']);
          if (status >= 200 && status < 300 && grant.fields?.length && length > 0 && length <= limits.jsonBytes
            && /^application\/json(?:;|$)/i.test(headers['content-type'] ?? '')
            && !headers['content-encoding']) {
            const bytes = await response.body();
            if (bytes.length <= limits.jsonBytes) fieldTypes = inspectFields(bytes, grant.fields);
          }
          if (stopping || signal.aborted) return;
          if (accessDenied && status !== 401 && status !== 403) {
            await route.abort();
            return;
          }
          evidence.push({ operationKey: grant.key, method: 'GET', status, at: new Date().toISOString(),
            ...(fieldTypes && { fieldTypes }) });
          if (status >= 300 && status < 400) await route.abort();
          else await route.fulfill({ response });
        } finally {
          await response.dispose();
        }
      } catch {
        if (stopping || signal.aborted) return;
        transportFailure = true;
        await route.abort().catch(() => {});
      }
    });
    await action(page);
    signal.throwIfAborted();
    if (exhausted) throw new Error('fixture observation request budget exceeded');
    if (transportFailure) throw new Error('fixture observation transport failed');
    return evidence;
  } catch (error) {
    signal.throwIfAborted();
    if (exhausted) throw new Error('fixture observation request budget exceeded');
    if (transportFailure) throw new Error('fixture observation transport failed');
    throw error;
  } finally {
    stopping = true;
    signal.removeEventListener('abort', cancel);
    await context.close();
  }
}

function inspectFields(bytes: Buffer, fields: readonly string[]): Record<string, string> | undefined {
  let data: unknown;
  try {
    data = JSON.parse(bytes.toString('utf8'));
  } catch {
    return undefined;
  }
  if (data === null || typeof data !== 'object' || Array.isArray(data)) return undefined;
  const record = data as Record<string, unknown>;
  return Object.fromEntries(fields.filter((key) => Object.hasOwn(record, key)).map((key) => {
    const value = record[key];
    const type = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;
    return [key, type];
  }));
}
