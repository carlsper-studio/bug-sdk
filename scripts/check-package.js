import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { checkBrowser, checkTypes } from './consumer.js';

const flags = process.argv.slice(2);
const unknown = flags.some(flag => flag !== '--browser' && flag !== '--types');
// npm consumes flags before the separator and exposes them as configuration.
const misplaced = ['browser', 'types'].some(name =>
  process.env[`npm_config_${name}`] === 'true' && !flags.includes(`--${name}`)
);
if (!process.env.npm_execpath || unknown || misplaced) {
  console.error('Use npm run check:package [-- [--browser] [--types]]');
  process.exit(1);
}

const consumer = mkdtempSync(join(tmpdir(), 'bug-sdk-'));
try {
  const [pack] = JSON.parse(execFileSync(process.execPath, [
    process.env.npm_execpath, 'pack', '--json', '--ignore-scripts', '--offline',
    '--pack-destination', consumer
  ], { encoding: 'utf8' }));
  assert.equal(pack.name, 'bug-sdk');
  assert.deepEqual(pack.files.map(file => file.path).sort(), [
    'LICENSE', 'README.md', 'index.d.ts', 'index.js', 'package.json'
  ]);

  // Give the consumer its own package scope even when TMPDIR is inside the checkout.
  writeFileSync(join(consumer, 'package.json'), '{}');
  const sdk = join(consumer, 'node_modules', 'bug-sdk');
  mkdirSync(sdk, { recursive: true });
  execFileSync('tar', ['-xzf', join(consumer, pack.filename), '-C', sdk, '--strip-components=1']);
  const manifest = JSON.parse(readFileSync(join(sdk, 'package.json'), 'utf8'));
  assert.equal(manifest.type, 'module');
  assert.equal(manifest.exports, './index.js');
  assert.equal(manifest.types, './index.d.ts');

  const entry = join(consumer, 'consumer.mjs');
  writeFileSync(entry, "export { createReporter } from 'bug-sdk';\n");
  const { createReporter } = await import(pathToFileURL(entry));
  const reporter = createReporter();
  reporter.step('Opened preferences');
  const draft = reporter.report('Save stalled');
  draft.events[0].label = 'Edited';
  assert.equal(reporter.report('Retry').events[0].label, 'Opened preferences');
  console.log(`Verified ${pack.filename} contents, public import and editable reports.`);

  if (flags.includes('--browser')) checkBrowser(consumer);
  if (flags.includes('--types')) checkTypes(consumer);
} finally {
  rmSync(consumer, { recursive: true, force: true });
}
