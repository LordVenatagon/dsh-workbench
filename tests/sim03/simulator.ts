import { randomBytes } from 'node:crypto';
import { createServer, type ServerResponse } from 'node:http';

type Kind = 'demand' | 'pipeline';
type Fields = Record<string, string | boolean>;
type Row = Record<string, string | boolean | number> & { key: string; rev: number };
type Audit = { seq: number; at: string; before: Row | null; after: Row };
type Snapshot = { upper: number; rows: Row[]; audit: Audit[]; floor: number };
type Fault = { status: number; count: number; skip: number; retryAfter?: string };
type Barrier = { enter(): void; release(): void; released: Promise<void> };

const PAGE_SIZE = 2;
const START = Date.parse('2026-12-01T09:00:00Z');
const DAY = 86_400_000;

function send(response: ServerResponse, status: number, body: object, retryAfter?: string) {
  response.setHeader('Content-Type', 'application/json');
  response.setHeader('Cache-Control', 'no-store');
  if (retryAfter !== undefined) response.setHeader('Retry-After', retryAfter);
  response.writeHead(status).end(JSON.stringify(body));
}

function readInteger(params: URLSearchParams, name: string): number | undefined {
  const values = params.getAll(name);
  if (values.length !== 1 || !/^(0|[1-9]\d*)$/.test(values[0])) return;
  const value = Number(values[0]);
  if (Number.isSafeInteger(value)) return value;
}

export async function startSimulator(source: string, kind: Kind) {
  let step = 0;
  let revision = 0;
  let floor = 1;
  let manifestVersion = '1';
  let snapshotCount = 0;
  const secret = randomBytes(24).toString('hex');
  const rows = new Map<string, Row>();
  const audit: Audit[] = [];
  const snapshots = new Map<string, Snapshot>();
  const faults = new Map<string, Fault>();
  const requestCounts = new Map<string, number>();
  const barriers = new Map<string, Barrier>();
  const waiting = new Set<Barrier>();
  const omittedAuditEntries = new Set<number>();

  const now = () => new Date(START + step * DAY).toISOString();

  function change(key: string, fields: Fields) {
    const before = rows.get(key) ?? null;
    const after = { ...before, ...fields, key, rev: ++revision };
    rows.set(key, after);
    audit.push({ seq: revision, at: now(), before, after });
  }

  if (kind === 'demand') {
    change('R1', { table: 'demand', caption: '统一认证改造', flow: 'DESIGN', due: '2026-12-12' });
  } else {
    change('prod', { table: 'target', name: '生产环境' });
  }

  function advance(targetStep: number) {
    if (!Number.isInteger(targetStep) || targetStep < step || targetStep > 11) {
      throw new RangeError('Invalid scenario step');
    }
    while (step < targetStep) {
      step++;
      if (kind === 'demand') {
        switch (step) {
          case 1: change('R1', { flow: 'BUILD' }); break;
          case 2: change('R1', { due: '2026-12-14' }); break;
          case 4: change('R1', { flow: 'QA' }); break;
          case 5: change('R1', { flow: 'BUILD', due: '2026-12-16' }); break;
          case 6: change('R1', { flow: 'QA' }); break;
          case 7: change('R1', { flow: 'SHIP' }); break;
          case 10: change('R1', { flow: 'ACCEPT' }); break;
          case 11: change('R1', { flow: 'DONE', closed: now() }); break;
        }
      } else {
        switch (step) {
          case 7:
            change('D1', { table: 'job_run', name: '权限服务发布', ticket: 'R1', target: 'prod', result: 'RUNNING', start: now() });
            break;
          case 8:
            change('D1', { result: 'SUCCESS', end: now() });
            change('D2', { table: 'job_run', name: '门户发布', ticket: 'R1', target: 'prod', result: 'RUNNING', start: now() });
            break;
          case 9:
            change('D2', { result: 'SUCCESS', end: now() });
            change('RB1', { table: 'job_run', name: '权限回滚', ticket: 'R1', target: 'prod', result: 'SUCCESS', start: now(), end: now(), rollback_of: 'D1' });
            change('D1', { invalidated: true });
            break;
          case 10:
            change('D3', { table: 'job_run', name: '权限重新发布', ticket: 'R1', target: 'prod', result: 'SUCCESS', start: now(), end: now(), retry_of: 'D1' });
            break;
        }
      }
    }
  }

  const server = createServer(async (request, response) => {
    try {
      const { pathname, searchParams } = new URL(request.url ?? '/', 'http://127.0.0.1');
      requestCounts.set(pathname, (requestCounts.get(pathname) ?? 0) + 1);
      if (request.headers.authorization !== 'Bearer ' + secret) {
        response.setHeader('WWW-Authenticate', 'Bearer');
        send(response, 401, { error: 'unauthenticated' });
        return;
      }
      if (request.method !== 'GET') {
        response.setHeader('Allow', 'GET');
        send(response, 405, { error: 'method' });
        return;
      }

      const barrier = barriers.get(pathname);
      if (barrier) {
        barriers.delete(pathname);
        barrier.enter();
        await barrier.released;
        waiting.delete(barrier);
      }
      if (response.destroyed) return;

      const fault = faults.get(pathname);
      if (fault?.skip) {
        fault.skip--;
      } else if (fault) {
        fault.count--;
        if (fault.count === 0) faults.delete(pathname);
        send(response, fault.status, { error: 'injected' }, fault.retryAfter);
        return;
      }

      if (pathname === '/v1/manifest') {
        const snapshot = String(++snapshotCount);
        const retained = audit.filter(entry => entry.seq >= floor && !omittedAuditEntries.has(entry.seq));
        snapshots.set(snapshot, { upper: revision, rows: [...rows.values()], audit: retained, floor });
        if (snapshots.size > 32) {
          const oldest = snapshots.keys().next().value;
          if (oldest !== undefined) snapshots.delete(oldest);
        }
        send(response, 200, { version: manifestVersion, source, kind, snapshot, upper: revision, at: now(), auditFloor: floor });
        return;
      }
      if (pathname !== '/v1/items' && pathname !== '/v1/audit') {
        send(response, 404, { error: 'not-found' });
        return;
      }

      const snapshot = searchParams.get('snapshot') ?? '';
      const pinned = snapshots.get(snapshot);
      if (!pinned) {
        send(response, 409, { error: 'snapshot-expired' });
        return;
      }
      const offset = readInteger(searchParams, 'offset');
      if (offset === undefined) {
        send(response, 400, { error: 'offset' });
        return;
      }
      let entries: (Row | Audit)[] = pinned.rows;
      if (pathname === '/v1/audit') {
        const after = readInteger(searchParams, 'after');
        if (after === undefined || after > pinned.upper) {
          send(response, 400, { error: 'cursor' });
          return;
        }
        if (after < pinned.floor - 1) {
          send(response, 410, { error: 'cursor-expired' });
          return;
        }
        entries = pinned.audit.filter(entry => entry.seq > after);
      }
      if (offset > entries.length) {
        send(response, 400, { error: 'offset' });
        return;
      }
      const next = offset + PAGE_SIZE;
      send(response, 200, {
        snapshot,
        offset,
        next: next < entries.length ? next : null,
        entries: entries.slice(offset, next),
      });
    } catch {
      if (!response.headersSent) send(response, 500, { error: 'simulator' });
      else response.destroy();
    }
  });

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      server.off('error', reject);
      resolve();
    });
  });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Missing simulator address');

  let closed: Promise<void> | undefined;
  return {
    url: 'http://127.0.0.1:' + address.port,
    secret,
    advance,
    change,
    setVersion(version: string) { manifestVersion = version; },
    invalidateSnapshots() { snapshots.clear(); },
    trimAudit(nextFloor: number) {
      if (!Number.isInteger(nextFloor) || nextFloor < floor || nextFloor > revision + 1) {
        throw new RangeError('Invalid audit retention floor');
      }
      floor = nextFloor;
    },
    omitAudit(seq: number) { omittedAuditEntries.add(seq); },
    rewriteAuditBefore(seq: number, rewrite: (before: Readonly<Row>) => Row | null) {
      const index = audit.findIndex(entry => entry.seq === seq);
      const entry = audit[index];
      if (!entry?.before) throw new Error('Audit entry has no predecessor');
      audit[index] = { ...entry, before: rewrite(entry.before) };
    },
    rewriteRow(key: string, fields: Fields) {
      const previous = rows.get(key);
      if (!previous) throw new Error('Cannot rewrite a missing row');
      rows.set(key, { ...previous, ...fields, key, rev: previous.rev });
    },
    fail(path: string, status: number, count = 1, retryAfter?: string, skip = 0) {
      if (!Number.isInteger(count) || count < 1 || !Number.isInteger(skip) || skip < 0) {
        throw new RangeError('Invalid HTTP fault count');
      }
      faults.set(path, { status, count, retryAfter, skip });
    },
    requestCount(path: string) { return requestCounts.get(path) ?? 0; },
    hold(path: string) {
      if (barriers.has(path)) throw new Error('Path already held');
      const entered = Promise.withResolvers<void>();
      const released = Promise.withResolvers<void>();
      const barrier = { enter: entered.resolve, release: released.resolve, released: released.promise };
      barriers.set(path, barrier);
      waiting.add(barrier);
      return { entered: entered.promise, release: released.resolve };
    },
    close() {
      if (!closed) {
        for (const barrier of waiting) {
          barrier.enter();
          barrier.release();
        }
        waiting.clear();
        barriers.clear();
        closed = new Promise<void>((resolve, reject) => {
          server.close(error => error ? reject(error) : resolve());
          server.closeAllConnections();
        });
      }
      return closed;
    },
  };
}
