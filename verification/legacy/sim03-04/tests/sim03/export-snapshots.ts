import { Sim03Runtime } from '../../src/sim03/runtime.ts';
import { startSimulator } from './simulator.ts';

const pm = await startSimulator('pm', 'demand');
try {
  const ci = await startSimulator('ci', 'pipeline');
  try {
    const runtime = new Sim03Runtime({
      dbPath: ':memory:',
      namespaceId: 'sim',
      workspaceId: 'sim03',
      sources: [
        {id: 'pm', kind: 'demand', origin: pm.url, credentialRef: 'pm'},
        {id: 'ci', kind: 'pipeline', origin: ci.url, credentialRef: 'ci', demandSource: 'pm'},
      ],
      authorize: scope => scope === 'reference' ? {epoch: 'e1', sources: new Set(['pm', 'ci'])} : undefined,
      credentials: async (scope, reference) => scope === 'reference'
        ? reference === 'pm' ? pm.secret : reference === 'ci' ? ci.secret : undefined
        : undefined,
    });
    try {
      for (let step = 0; step <= 11; step++) {
        pm.advance(step);
        ci.advance(step);
        const result = await runtime.sync('reference');
        if (result.pm?.state !== 'ready' || result.ci?.state !== 'ready') throw new Error('Incomplete sync');
        process.stdout.write(JSON.stringify(runtime.query('reference')) + '\n');
      }
    } finally {
      runtime.close();
    }
  } finally {
    await ci.close();
  }
} finally {
  await pm.close();
}
