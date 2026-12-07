import { scenario } from './scenario.ts';

const fixture = await scenario();
const runtime = fixture.createRuntime();
try {
  await runtime.sync('alice');
  await runtime.sync('bob');
  for (const view of [runtime.query('alice'), runtime.perception('alice'), runtime.query('bob')]) {
    process.stdout.write(JSON.stringify(view) + '\n');
  }
  fixture.change();
  await runtime.sync('alice');
  for (const view of [runtime.query('alice'), runtime.perception('alice')]) {
    process.stdout.write(JSON.stringify(view) + '\n');
  }
  for (const condition of ['denied', undefined] as const) {
    fixture.cedar.fault(condition);
    await runtime.sync('alice');
    for (const view of [runtime.query('alice'), runtime.perception('alice')]) {
      process.stdout.write(JSON.stringify(view) + '\n');
    }
  }
} finally {
  runtime.close();
  await fixture.close();
}
