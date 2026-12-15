import test from 'node:test';
import assert from 'node:assert/strict';
import { createReporter } from './index.js';

test('limits the timeline and isolates editable reports from the original', () => {
  const recorder = createReporter({ limit: 2 });
  recorder.step('open');
  recorder.step('edit');
  recorder.step('save');
  const snapshot = recorder.report('stalled');
  assert.deepEqual(snapshot.events.map(e => e.label), ['edit', 'save']);
  snapshot.events[0].label = 'altered';
  assert.equal(recorder.report('again').events[0].label, 'edit');
  recorder.clear();
  assert.equal(recorder.report('').events.length, 0);
  assert.throws(() => createReporter({ limit: -1 }), RangeError);
});

test('excludes error payloads, scrubs common pasted data and stops listening', () => {
  const target = new EventTarget();
  const reporter = createReporter({ release: 'v1' });
  const stop = reporter.listen(target);
  target.dispatchEvent(Object.assign(new Event('error'), { message: 'private' }));
  target.dispatchEvent(Object.assign(new Event('unhandledrejection'), { reason: 'private' }));
  stop();
  target.dispatchEvent(new Event('error'));
  reporter.step('token=private');
  const result = reporter.report('https://example.org/private private@example.org Bearer private');
  assert.equal(result.events.length, 3);
  assert.equal(result.description, '[url] [email] [credential]');
  assert.doesNotMatch(JSON.stringify(result), /private/);
});
