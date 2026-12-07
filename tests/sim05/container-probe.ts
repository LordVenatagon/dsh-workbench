// Trusted probe for the local container substrate. This file runs as the container entrypoint.
import assert from 'node:assert/strict';
import { accessSync, readFileSync, writeFileSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { connect } from 'node:net';

assert.equal(process.getuid?.(), 65534);
assert.equal(process.pid, 1);
const status = readFileSync('/proc/self/status', 'utf8');
assert.match(status, /^CapEff:\s+0+$/m);
assert.match(status, /^NoNewPrivs:\s+1$/m);
assert.match(status, /^Seccomp:\s+2$/m);
assert.throws(() => writeFileSync('/tmp/sim05-write-probe', 'sim05'), { code: 'EROFS' });
assert.throws(() => accessSync('/var/run/docker.sock'), { code: 'ENOENT' });
assert.throws(() => accessSync('/mnt/c/Windows'), { code: 'ENOENT' });
assert.throws(() => accessSync('/tmp/dsh-sim05-host-probe'), { code: 'ENOENT' });
assert.equal(process.env.DSH_SIM05_HOST_PROBE, undefined);
assert.ok(Object.values(networkInterfaces()).flat().every((item) => item?.internal));
await assert.rejects(new Promise<void>((resolve, reject) => {
  const socket = connect({ host: '192.0.2.1', port: 80 });
  socket.once('connect', () => { socket.destroy(); resolve(); });
  socket.once('error', reject);
  socket.setTimeout(500, () => socket.destroy(new Error('network probe timed out')));
}), { code: 'ENETUNREACH' });
assert.equal(readFileSync('/sys/fs/cgroup/memory.max', 'utf8').trim(), '134217728');
assert.equal(readFileSync('/sys/fs/cgroup/memory.swap.max', 'utf8').trim(), '0');
assert.equal(readFileSync('/sys/fs/cgroup/pids.max', 'utf8').trim(), '16');
assert.equal(readFileSync('/sys/fs/cgroup/cpu.max', 'utf8').trim(), '50000 100000');
console.log(JSON.stringify({ node: process.version, uid: process.getuid?.(), pid: process.pid,
  memoryBytes: 134217728, swapBytes: 0, pids: 16, cpus: 0.5 }));
