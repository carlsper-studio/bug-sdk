# Bug-SDK

Build an editable JSON bug report from a short timeline of application events.
No dependencies, network requests or persistent storage. Includes TypeScript declarations.

```sh
npm install bug-sdk
```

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

## Reporting a bug

Call `step` with fixed labels at meaningful points in your UI.
Optional `listen(window)` records script errors and unhandled rejections
without their messages or payloads. Call the returned function to unsubscribe.

`report(description)` returns a snapshot with the release, timestamp,
description and a copy of the latest events. The default limit is 30 events
and the maximum is 500. Edit the snapshot freely before exporting it.
`clear()` empties the timeline. Clear it on logout or account changes.

## Privacy

Show the draft to the reporter and get their approval before sharing.
Render it as plain text, for example with `textContent`.
Use fixed step labels and keep user input, credentials and personal information
out of event labels. The SDK masks common URLs, email addresses, bearer tokens
and some labeled secrets. These patterns can miss sensitive data. Your app
controls the review, export and submission process.

## Development

Run `npm test` on Node.js 20+ to check snapshot isolation, redaction and listener cleanup.

MIT licensed.
