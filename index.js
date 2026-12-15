function scrub(value) {
  if (typeof value !== 'string') throw new TypeError('Expected text');
  return value
    .replace(/https?:\/\/[^\s]+/gi, '[url]')
    .replace(/\b[^\s@]+@[^\s@]+\.[^\s@]+/g, '[email]')
    .replace(/\bbearer\s+\S+/gi, '[credential]')
    .replace(/\b(password|secret|token|api[_-]?key)\s*[:=]\s*\S+/gi, '$1=[redacted]');
}

/** Keep a bounded, in-memory timeline. Only the caller decides how to share it. */
export function createReporter({ release = '', limit = 30 } = {}) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 500) {
    throw new RangeError('limit must be an integer between 1 and 500');
  }
  const version = scrub(release).slice(0, 100);
  const events = [];
  function record(kind, label) {
    events.push({ time: new Date().toISOString(), kind, label: scrub(label).slice(0, 200) });
    if (events.length > limit) events.shift();
  }

  return {
    step(label) { record('step', label); },
    listen(target = globalThis) {
      // Avoid exception messages, stack traces and rejection payloads.
      const error = () => record('error', 'Script error');
      const rejection = () => record('error', 'Unhandled promise rejection');
      target.addEventListener('error', error);
      target.addEventListener('unhandledrejection', rejection);
      return () => {
        target.removeEventListener('error', error);
        target.removeEventListener('unhandledrejection', rejection);
      };
    },
    report(description) {
      return {
        release: version,
        createdAt: new Date().toISOString(),
        description: scrub(description).slice(0, 4000),
        events: events.map(event => ({ ...event }))
      };
    },
    clear() { events.length = 0; }
  };
}
