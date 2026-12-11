import { expect, test } from '@playwright/test';

test('the browser uses the authorized fixture view and cleans up its requests', async ({ page }) => {
  await page.addInitScript(() => {
    const streams: EventSource[] = [];
    Object.defineProperty(window, 'fixtureStreams', { value: streams });
    const OriginalEventSource = EventSource;
    window.EventSource = class extends OriginalEventSource {
      constructor(url: string | URL, init?: EventSourceInit) {
        super(url, init);
        streams.push(this);
      }
    };
  });
  await page.goto('/');
  const list = page.getByRole('list', { name: '获准需求' });
  const read = page.getByRole('button', { name: '读取需求' });
  const status = page.getByRole('status');

  await read.click();
  await expect(list).toContainText('R-101');
  await expect(list).not.toContainText('R-102');
  await page.getByLabel('合成身份').selectOption('B');
  await expect(list).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => {
    const streams = Reflect.get(window, 'fixtureStreams') as EventSource[];
    return streams.some(source => source.url.endsWith('subject=A') && source.readyState === EventSource.CLOSED);
  })).toBe(true);

  await read.click();
  await expect(list).toContainText('R-102');
  await expect(list).not.toContainText('R-101');
  const forbidden = await page.request.get('/fixture/query?subject=B&id=R-101');
  const unknown = await page.request.get('/fixture/query?subject=B&id=R-000');
  expect(await forbidden.json()).toEqual({ status: 'unavailable' });
  expect(await unknown.json()).toEqual({ status: 'unavailable' });
  const browserResponse = page.waitForResponse(response => response.url().endsWith('subject=B&id=R-101'));
  await page.getByLabel('需求编号').fill('R-101');
  await read.click();
  expect(await (await browserResponse).json()).toEqual({ status: 'unavailable' });
  await expect(status).toHaveText('需求不可用');
  await expect(list).toHaveCount(0);

  let proceed!: () => void;
  let reached!: () => void;
  const seen = new Promise<void>(resolve => { reached = resolve; });
  const gate = new Promise<void>(resolve => { proceed = resolve; });
  await page.route('**/fixture/query?subject=B', async route => {
    reached();
    await gate;
    await route.continue().catch(() => {});
  });
  try {
    await page.getByLabel('需求编号').clear();
    await read.click();
    await seen;
    await expect(status).toHaveText('正在读取需求');
    await page.getByRole('button', { name: '取消查询' }).click();
    await expect(status).toHaveText('查询已取消');
  } finally {
    proceed();
    await page.unrouteAll({ behavior: 'wait' });
  }
  await expect(list).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: '关闭合成数据源' }).click();
  await expect(status).toHaveText('需求不可用');
  await expect(read).toBeDisabled();
});
