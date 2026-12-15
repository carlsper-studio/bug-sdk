import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export function checkTypes(consumer) {
  writeFileSync(join(consumer, 'usage.mts'), `
    import { createReporter, type BugReport, type Reporter } from 'bug-sdk';
    const reporter: Reporter = createReporter({ release: '1.0', limit: 20 });
    const stop = reporter.listen(window);
    reporter.step('Save');
    const draft: BugReport = reporter.report('Stalled');
    draft.events[0].label = 'Edited';
    stop();
    reporter.clear();
    // @ts-expect-error Only text labels are supported.
    reporter.step(42);
  `);
  execFileSync('tsc', ['--strict', '--noEmit', '--module', 'nodenext', 'usage.mts'],
    { cwd: consumer, stdio: 'inherit' });
  console.log('Verified the packed TypeScript declarations.');
}

export function checkBrowser(consumer) {
  // A data URL loads the packed module without a server or file access flags.
  const source = readFileSync(join(consumer, 'node_modules/bug-sdk/index.js'), 'base64');
  const page = join(consumer, 'browser.html');
  writeFileSync(page, `<!doctype html><body><script type="module">
    import { createReporter } from 'data:text/javascript;base64,${source}';
    const reporter = createReporter();
    function dispatch() {
      window.dispatchEvent(new ErrorEvent('error', { message: 'synthetic' }));
      window.dispatchEvent(new PromiseRejectionEvent('unhandledrejection', {
        promise: Promise.resolve(), reason: 'synthetic'
      }));
    }
    dispatch();
    const stop = reporter.listen();
    dispatch();
    stop();
    dispatch();
    const labels = reporter.report('').events.map(event => event.label);
    document.body.textContent = JSON.stringify(labels);
  </script></body>`);
  const dom = execFileSync(process.env.CHROME_BIN || 'google-chrome', [
    '--headless', '--no-first-run', '--disable-background-networking',
    `--user-data-dir=${join(consumer, 'profile')}`, '--dump-dom', pathToFileURL(page).href
  ], { encoding: 'utf8', timeout: 30000, stdio: 'pipe' });
  assert.match(dom, /<body>\["Script error","Unhandled promise rejection"\]<\/body>/);
  console.log('Verified browser import, error labels and listener cleanup.');
}
