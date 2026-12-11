import { createElement, useEffect, useState, type ComponentType } from 'react';
import type { ViewClient } from '@worknerve/contracts/view';
import { renderRequirements } from '@worknerve/dsh-plugin/client';

export const name = 'worknerve-foundation-probe';
export const inject = ['slots'];

function bindView(signal: AbortSignal): ViewClient {
  return {
    async query(request) {
      if (request.capability !== 'requirements.read') return { status: 'unsupported' };
      const response = await fetch('/__worknerve_foundation_probe', { signal });
      return response.ok ? response.json() : { status: 'unavailable' };
    },
    onClose(listener) {
      signal.addEventListener('abort', listener, { once: true });
      return () => signal.removeEventListener('abort', listener);
    }
  };
}

function Probe() {
  const [result, setResult] = useState('Reading fixture');
  useEffect(() => {
    const root = document.documentElement;
    const controller = new AbortController();
    root.setAttribute('data-worknerve-probe-mounted', '');
    void renderRequirements(bindView(controller.signal)).then(
      value => { if (!controller.signal.aborted) setResult(value); },
      () => { if (!controller.signal.aborted) setResult('unavailable'); }
    );
    return () => {
      controller.abort();
      root.removeAttribute('data-worknerve-probe-mounted');
    };
  }, []);
  return createElement('output', { 'data-worknerve-probe': '' }, result);
}

interface SlotContext {
  slots: {
    inject(name: string, register: () => () => void): void;
    register(entry: { name: string; id: string }, component: ComponentType): () => void;
  };
}

export function apply(ctx: SlotContext) {
  ctx.slots.inject('shell.overlay', () => ctx.slots.register({ name: 'shell.overlay', id: name }, Probe));
}
