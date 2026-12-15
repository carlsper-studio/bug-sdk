# Bug-SDK

Collect a short timeline of browser events and give users an editable bug report before they share it.

## Local checks

Use Node.js 22 and npm. The package uses JavaScript modules and has no dependencies or build step.

```sh
npm test
npm run check:package
```

Run `npm run check:package -- --browser` to match CI. Add `--types` when `tsc` is available. See [Contributing](./CONTRIBUTING.md#run-locally) for tool requirements.

## Source and tests

`index.js` exports `createReporter`. `index.d.ts` describes its public API. Keep both in sync.
`test.js` runs with the built-in Node.js test runner. Verify that editing one report leaves later reports unchanged. Exercise listener cleanup and use invented sensitive values in redaction tests.

## Conventions

Keep collection explicit and in memory. Avoid copying raw error payloads, form values or stack traces into a report. The host app controls submission.

Keep the README examples aligned with the public interface. If the package contents change, check the `files` list in `package.json`.

## Review

Treat .github/vouched.json on main as the contributor list. Only change membership at Carl's explicit request. Labels reflect trust and cannot grant it. Keep privileged jobs separate from test code.
