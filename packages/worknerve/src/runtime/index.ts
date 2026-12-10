export type AcquireResource = () => () => void;

export interface RuntimeGeneration {
  active(): boolean;
  onClose(listener: () => void): () => void;
}

function releaseAll(releases: (() => void)[]): boolean {
  let complete = true;
  for (const release of releases.reverse()) {
    try {
      release();
    } catch {
      complete = false;
    }
  }
  return complete;
}

export function createRuntime(resources: readonly AcquireResource[]) {
  let state: 'stopped' | 'starting' | 'started' | 'closing' | 'failed' = 'stopped';
  let cleanup: (() => void)[] = [];
  let generation: RuntimeGeneration | undefined;
  let listeners = new Set<() => void>();

  return {
    start(): 'started' | 'unavailable' {
      if (state === 'started') return 'started';
      if (state !== 'stopped') return 'unavailable';
      state = 'starting';
      try {
        for (const acquire of resources) {
          if (state !== 'starting') break;
          cleanup.push(acquire());
        }
      } catch {
        const released = releaseAll(cleanup);
        cleanup = [];
        state = released ? 'stopped' : 'failed';
        return 'unavailable';
      }
      if (state !== 'starting') {
        state = releaseAll(cleanup) ? 'stopped' : 'failed';
        cleanup = [];
        return 'unavailable';
      }
      const currentListeners = listeners;
      const current: RuntimeGeneration = {
        active: () => generation === current,
        onClose(listener) {
          if (!current.active()) return () => {};
          const subscription = () => listener();
          currentListeners.add(subscription);
          return () => { currentListeners.delete(subscription); };
        }
      };
      generation = current;
      state = 'started';
      return 'started';
    },

    close(): 'closed' | 'unavailable' {
      if (state === 'stopped' || state === 'closing') return 'closed';
      if (state === 'failed') return 'unavailable';
      if (state === 'starting') {
        state = 'closing';
        return 'closed';
      }

      state = 'closing';
      generation = undefined;
      const closed = listeners;
      listeners = new Set();
      const released = releaseAll(cleanup);
      cleanup = [];
      for (const listener of closed) {
        closed.delete(listener);
        try {
          listener();
        } catch {
          // A client notification cannot prevent remaining cleanup.
        }
      }
      state = released ? 'stopped' : 'failed';
      return released ? 'closed' : 'unavailable';
    },

    generation: () => generation
  };
}
