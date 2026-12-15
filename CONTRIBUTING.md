# Contributing to Bug-SDK

Search [issues](https://github.com/carlsper-studio/bug-sdk/issues) and [pull requests](https://github.com/carlsper-studio/bug-sdk/pulls) before filing a new report. Ask usage questions in [Discussions](https://github.com/carlsper-studio/bug-sdk/discussions). Follow the [security policy](./SECURITY.md) for private reports.

## Reproduce the problem

Show the smallest example that calls createReporter. Use synthetic values and show which events you expected. Use invented values. Never paste an actual user report, access token or session data.

## Run locally

Use Node.js 22 with npm. A fresh checkout needs no dependency installation.

```sh
npm test
npm pack --dry-run
```

`index.js` exports `createReporter`. `index.d.ts` describes its public API. Keep both in sync. Verify that editing one report leaves later reports unchanged. Exercise listener cleanup and use invented sensitive values in redaction tests.

## Open a pull request

Keep the change focused. Add a case in `test.js` for changed behavior and update the [README](./README.md) if the public interface changes. Include the commands you ran and what you observed.

Keep collection explicit and in memory. Avoid copying raw error payloads, form values or stack traces into a report. The host app controls submission.

## Review and CI

A new PR or push starts as `unvouched`. GitHub can still calculate the size label without running your code. For a contributor PR, @carlsp3r reviews and approves the current commit before applying `vouched`. On his own PRs, the label is his approval. Only @carlsp3r can start the test job by adding this label. GitHub may also ask a maintainer to allow workflows on a fork.

After a change, wait for the new review. To revoke approval, remove `vouched` or add `unvouched`. This blocks merging and does not cancel a job already in progress.
