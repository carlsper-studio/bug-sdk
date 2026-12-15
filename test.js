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
  for (const limit of [0, 501, 1.5]) {
    assert.throws(() => createReporter({ limit }), RangeError);
  }
});

test('excludes error payloads, scrubs common pasted data and stops listening', () => {
  const target = new EventTarget();
  const reporter = createReporter({ release: 'v1' });
  const stop = reporter.listen(target);
  target.dispatchEvent(Object.assign(new Event('error'), { message: 'private' }));
  target.dispatchEvent(Object.assign(new Event('unhandledrejection'), { reason: 'private' }));
  stop();
  target.dispatchEvent(new Event('error'));
  target.dispatchEvent(new Event('unhandledrejection'));
  stop();
  reporter.step('token=private');
  const result = reporter.report('https://example.org/private private@example.org Bearer private');
  assert.deepEqual(result.events.map(event => event.label), [
    'Script error', 'Unhandled promise rejection', 'token=[redacted]'
  ]);
  assert.equal(result.description, '[url] [email] [credential]');
  assert.doesNotMatch(JSON.stringify(result), /private/);
});

test('scrubs before clipping across release, step and description', () => {
  const secretEmail = 'demo-user@example.invalid';
  const reporter = createReporter({ release: `${'r'.repeat(95)} ${secretEmail}` });
  reporter.step(`${'s'.repeat(195)} ${secretEmail}`);
  const clipped = reporter.report(`${'d'.repeat(3995)} ${secretEmail}`);

  assert.equal(clipped.release, `${'r'.repeat(95)} [ema`);
  assert.equal(clipped.events[0].label, `${'s'.repeat(195)} [ema`);
  assert.equal(clipped.description, `${'d'.repeat(3995)} [ema`);
  assert.doesNotMatch(JSON.stringify(clipped), /demo-user/);
});

test('handles long email candidates without changing surrounding text', () => {
  const reporter = createReporter();
  const local = 'a-'.repeat(4000);
  assert.equal(reporter.report(local).description, local.slice(0, 4000));
  assert.equal(reporter.report(`${local}@localhost`).description, local.slice(0, 4000));
  assert.equal(reporter.report(`${local}@example.invalid`).description, '[email]');
  assert.equal(
    reporter.report('!demo@example.invalid\nfoo@bar@example.invalid :@a.b@c.d').description,
    '![email]\nfoo@[email] :@[email]'
  );
});

test('keeps only the latest events at the default and maximum limits', () => {
  for (const limit of [30, 500]) {
    const reporter = limit === 30 ? createReporter() : createReporter({ limit });
    for (let i = 0; i < limit + 5; i++) reporter.step(`step ${i}`);
    const { events } = reporter.report('');
    assert.equal(events.length, limit);
    assert.equal(events[0].label, 'step 5');
    assert.equal(events.at(-1).label, `step ${limit + 4}`);
  }
});
