// No verified business owner or grant is installed in this layout probe.
// Never represent absence of implementation as an empty successful result.
export function requestUnavailable(): Readonly<{ status: 'unavailable' }> {
  return { status: 'unavailable' };
}
