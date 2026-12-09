// Only the lifecycle of the developer structure probe; not the product runtime.
export function createProbeLifecycle() {
  let state: 'stopped' | 'started' = 'stopped';
  return {
    start() { state = 'started'; },
    stop() { state = 'stopped'; },
    state() { return state; }
  };
}
