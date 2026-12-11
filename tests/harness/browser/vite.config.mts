import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { createManagedBackendRuntime } from '@worknerve/dsh-plugin/backend';
import { publicFixture } from '../../fixtures/requirements.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const unavailable = { status: 'unavailable' } as const;

function fixtureBridge(): Plugin {
  let closeFixture: (() => Promise<'closed' | 'unavailable'>) | undefined;
  return {
    name: 'worknerve-public-fixture',
    apply: 'serve',
    async configureServer(server) {
      const runtime = createManagedBackendRuntime({ ports: publicFixture() });
      if (await runtime.start() !== 'started') throw new Error('Could not start the public browser fixture');
      let available = true;
      closeFixture = runtime.close;

      server.middlewares.use((request, response, next) => {
        const url = new URL(request.url ?? '/', 'http://127.0.0.1');
        if (!url.pathname.startsWith('/fixture/')) return next();
        response.setHeader('Cache-Control', 'no-store');
        const send = (data: object, status = 200) => {
          if (response.destroyed) return;
          response.writeHead(status, { 'Content-Type': 'application/json' });
          response.end(JSON.stringify(data));
        };

        if (url.pathname === '/fixture/close') {
          if (request.method !== 'POST' || request.headers.origin !== 'http://' + request.headers.host) {
            return send(unavailable, 403);
          }
          available = false;
          void runtime.close().then(() => send(unavailable));
          return;
        }

        const subject = url.searchParams.get('subject');
        if (request.method !== 'GET' || (subject !== 'A' && subject !== 'B')) {
          return send(unavailable, 400);
        }
        const view = runtime.openView(subject);
        if (url.pathname === '/fixture/events') {
          response.writeHead(200, { 'Content-Type': 'text/event-stream' });
          if (!available) return response.end('event: closed\ndata: {}\n\n');
          response.write(': connected\n\n');
          const unsubscribe = view.onClose(() => response.end('event: closed\ndata: {}\n\n'));
          response.once('close', unsubscribe);
          return;
        }

        if (url.pathname !== '/fixture/query') return send(unavailable, 404);
        const controller = new AbortController();
        response.once('close', () => controller.abort());
        const requirementId = url.searchParams.get('id') || undefined;
        void view.query({ capability: 'requirements.read', requirementId }, controller.signal)
          .then(send, () => send(unavailable));
      });
    },
    async closeBundle() {
      if (await closeFixture?.() === 'unavailable') throw new Error('Could not close the public browser fixture');
    }
  };
}

export default defineConfig({
  root,
  plugins: [fixtureBridge()],
  resolve: { dedupe: ['react', 'react-dom'] },
  server: {
    host: '127.0.0.1',
    port: 4177,
    strictPort: true,
    cors: false,
    fs: { strict: true, allow: [root, resolve(root, '../../../node_modules')] }
  }
});
