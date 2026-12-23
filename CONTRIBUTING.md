# Development and verification

Use Node 24 LTS, npm and a clean branch of the application repository. Original rights are reserved. Seek the owner's agreement before redistributing material. Keep the outer workspace outside Git and keep private data completely separate.

```sh
npm ci
npm test
npm run e2e
```

The unit suite builds the site and runs every example and solution using the bundled runtimes. Storage tests use synthetic inputs, an in-memory GitHub transport and local PGlite. Playwright uses installed Google Chrome by default. It reuses the server on port 8080 or starts one if needed. Stop unrelated servers on that port first. For other engines install `npx playwright install firefox webkit`. Optional environment settings follow.

- ALL_BROWSERS=1 runs Firefox and WebKit alongside Chrome. If the system disallows a shared Firefox profile, TEST_FIREFOX can point to an isolated Playwright-compatible Firefox launcher.
- FULL_LESSONS=1 submits all guided examples and reference solutions through the editor and checks the combined 1,600 XP.
- AUTH_EMULATOR=1 runs the Firebase integration tests in Chrome. In a separate scratch directory create a firebase.json with `{"emulators":{"auth":{"host":"127.0.0.1","port":9099},"ui":{"enabled":false}}}` and run `npx firebase-tools@16.0.1 emulators:start --only auth --project demo-nijvia`. Use a demo project exclusively. Playwright connects the SDK to the emulator in test memory and simulates the GitHub transport. No real provider login or email delivery occurs. See [Firebase Auth Emulator](https://firebase.google.com/docs/emulator-suite/connect_auth).

On macOS run `AUTH_EMULATOR=1 FULL_LESSONS=1 ALL_BROWSERS=1 npm run e2e`. In PowerShell set each variable first, for example `$env:FULL_LESSONS="1"`. Desktop checks cover 1280×720, 1366×768, 1440×900, 1920×1080 and 2560×1440. Inspect screenshots in test-results. Also test real Safari and Edge on their native OS before a broad release.

Keep secrets and real user details out of screenshots, logs and issues. Review staged changes and run `npm run audit:source` before publishing. Do not commit test artefacts or private snapshots. Never run a live migration as a routine test.
