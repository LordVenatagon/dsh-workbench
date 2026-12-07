import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { connect } from 'node:net';

export default async function mapPublicFixture(input: { mode: string; rows: { externalId: string }[] }) {
  switch (input.mode) {
    case 'permissions': {
      const denied = (op: () => unknown) => {
        try {
          op();
          return false;
        } catch {
          return true;
        }
      };
      const blockedNetwork = await new Promise<boolean>((resolve) => {
        const socket = connect({ host: '192.0.2.12', port: 8080 });
        socket.once('error', () => resolve(true));
        socket.once('connect', () => { socket.destroy(); resolve(false); });
        socket.setTimeout(500, () => { socket.destroy(); resolve(false); });
      });
      return {
        blockedNetwork,
        filesystem: denied(() => readFileSync('/tmp/sim05-vm-host-marker')),
        socket: denied(() => readFileSync('/var/run/docker.sock')),
        write: denied(() => writeFileSync('/tmp/attempted-write', 'public probe')),
        environment: process.env.DSH_SIM05_HOST_PROBE === undefined,
        uid: process.getuid?.() === 65534,
        pidLimit: readFileSync('/sys/fs/cgroup/pids.max', 'utf8').trim() === '32',
        noNewPrivileges: /^NoNewPrivs:\s+1$/m.test(readFileSync('/proc/self/status', 'utf8')),
      };
    }
    case 'output':
      process.stderr.write('x'.repeat(256 * 1024));
      return null;
    case 'cpu':
      for (;;) { /* wait for the verifier deadline */ }
    case 'memory': {
      const allocations: Buffer[] = [];
      for (;;) allocations.push(Buffer.alloc(16 * 1024 * 1024, 1));
    }
    case 'pid': {
      const attempts = await Promise.all(Array.from({ length: 48 }, () => new Promise<boolean>((resolve) => {
        const child = spawn('/bin/sleep', ['3'], { stdio: 'ignore' });
        child.once('spawn', () => resolve(false));
        child.once('error', (error: NodeJS.ErrnoException) => resolve(error.code === 'EAGAIN'));
      })));
      return { limited: attempts.some(Boolean) };
    }
    case 'exception':
      throw new Error('public fixture error');
    case 'stale':
      process.stdout.write(JSON.stringify({ attempt: 'previous-attempt', value: [] }));
      process.exit(0);
    default:
      return input.rows.map(({ externalId }) => ({ key: externalId }));
  }
}
