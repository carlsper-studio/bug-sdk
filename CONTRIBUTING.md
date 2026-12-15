# Contributing to Bug-SDK

Search [issues](https://github.com/carlsper-studio/bug-sdk/issues) and [pull requests](https://github.com/carlsper-studio/bug-sdk/pulls) before filing a new report. Ask usage questions in [Discussions](https://github.com/carlsper-studio/bug-sdk/discussions). Follow the [security policy](./SECURITY.md) for private reports.

## Reproduce the problem

Show the smallest example that calls createReporter. Use synthetic values and show which events you expected. Use invented values. Never paste an actual user report, access token or session data.

## Run locally

Use Node.js 22 with npm. A fresh checkout needs no dependency installation.

```sh
npm test
npm run check:package
```

`npm test` runs the fast source tests. The package check uses npm and `tar` to unpack a fresh archive into a temporary project. It checks the file list and imports `bug-sdk` by name so a broken export fails here.

To run the same browser check as CI, use `npm run check:package -- --browser`. It loads the packed module in headless Chrome and checks that `listen()` stops recording both kinds of errors after cleanup. Set `CHROME_BIN` if your browser executable is not named `google-chrome`.

With `tsc` on your path, use `npm run check:package -- --types` to compile a strict TypeScript example against the packed declarations. You can pass both flags to check the same archive.

`index.js` exports `createReporter`. `index.d.ts` describes its public API. Keep both in sync. Verify that editing one report leaves later reports unchanged. Exercise listener cleanup and use invented sensitive values in redaction tests.

## Open a pull request

Keep the change focused. Add a case in `test.js` for changed behavior and update the [README](./README.md) if the public interface changes. Include the commands you ran and what you observed.

Keep collection explicit and in memory. Avoid copying raw error payloads, form values or stack traces into a report. The host app controls submission.

## Review and CI

The [contributor list](./.github/vouched.json) on `main` determines who can run CI. The `vouched` and `unvouched` labels show the author's status. Changing a label or editing the list inside a PR cannot grant access.

The maintainer's own branches run tests directly. For other authors, GitHub reads the list from `main` and requests a test run for the specific commit. Every push from a vouched contributor gets a new run. Unvouched authors can still run `npm test` locally. GitHub may show a separate approval prompt for workflows proposed by forks.

### Manage contributors

Only add people whose code you trust to run on a GitHub runner.

1. Look up the account with GitHub CLI. Replace `USERNAME` with the GitHub login.

   ```sh
   gh api users/USERNAME --jq '{login, id}'
   ```

2. Add the returned object to [the JSON array](./.github/vouched.json) in a pull request. Keep the maintainer entry. Numeric IDs determine access, so renaming an account does not transfer trust.
3. Merge the list change. GitHub rechecks open PRs automatically. To retry, run **Contributor trust** from the Actions tab on `main`.

Remove an entry the same way to stop future runs. Removal does not cancel an active job.

Vouching only allows testing. @carlsp3r still reviews contributor changes before merge.
