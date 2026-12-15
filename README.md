<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/readme/banner-dark.svg" />
    <img src="./.github/readme/banner-light.svg" width="100%" alt="Bug-SDK. Capture the steps. Review what leaves the browser." />
  </picture>
</p>

<h1 align="center">Bug-SDK</h1>
<p align="center">Build a bug report your users can review before sharing.</p>
<p align="center">
  <a href="https://www.npmjs.com/package/bug-sdk">npm</a> ·
  <a href="https://github.com/carlsper-studio/bug-sdk/discussions">Discussions</a> ·
  <a href="./SECURITY.md">Security</a>
</p>

Bug-SDK keeps a short timeline of steps that you choose in your web app. When a user reports a problem, your app can show them an editable JSON snapshot.

The SDK runs in memory and makes no network requests. Your application decides how to present, export and submit the report.

## What you get

- **Explicit steps.** Mark specific actions with fixed labels such as `Opened preferences`.
- **Optional error events.** Record script errors and unhandled rejections without copying messages or stack traces.
- **Editable drafts.** Changing a draft leaves the original timeline intact.
- **TypeScript declarations.** Import the `Reporter` and `BugReport` types alongside the JavaScript module.

## Install

```sh
npm install bug-sdk
```

## Create a report

In a browser app that supports npm imports, start the reporter when the session begins. Call `step` from your own event handlers.

```js
import { createReporter } from 'bug-sdk';

const reporter = createReporter({ release: '1.4.0', limit: 20 });
const stop = reporter.listen(window);

reporter.step('Opened preferences');
reporter.step('Clicked save');

const draft = reporter.report('The save button kept spinning');
console.log(JSON.stringify(draft, null, 2));

// When the session ends
stop();
reporter.clear();
```

Each report includes the release, creation time, description and a copy of the latest events. The default limit is 30 events. Choose a value between 1 and 500.

## Protect user data

Show the draft as plain text with `textContent` and ask the reporter to approve it before sharing. Keep input values, credentials and personal information out of step labels. The SDK masks common URLs, email addresses, bearer tokens and some labeled secrets. Those patterns can miss sensitive data.

Call the function returned by `listen` to unsubscribe. Call `clear()` on logout or account changes so the next user starts with an empty timeline.

## Contributing

Run `npm test` from a source checkout. The [contributing guide](./CONTRIBUTING.md) explains how to reproduce a problem and submit a change.

## License

[MIT](./LICENSE)
