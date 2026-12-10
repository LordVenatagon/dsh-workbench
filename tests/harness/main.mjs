import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createBackendRuntime } from '@worknerve/dsh-plugin/backend';
import { renderRequirements } from '@worknerve/dsh-plugin/client';
import { publicFixture } from '../fixtures/requirements.mjs';

export async function runHarness() {
  const runtime = createBackendRuntime(publicFixture());
  if (runtime.start() !== 'started') throw new Error('Could not start the public fixture');
  try {
    return await Promise.all(['A', 'B'].map(async subject => ({
      subject,
      view: await renderRequirements(runtime.openView(subject))
    })));
  } finally {
    if (runtime.close() !== 'closed') throw new Error('Could not close the public fixture');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  for (const { subject, view } of await runHarness()) console.log(subject + ': ' + view);
}
