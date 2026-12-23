# Nijvia
Beginner through advanced topic sampler, with 12 lessons each in SQL and Python. Start either track. Use Lessons to switch lessons, the cat logo to return to the chooser, and Resume to recover a draft. Completion counts practice outputs, not example runs.

## Run in VS Code
Open the extracted folder. From its terminal on macOS run `python3 -m http.server 8080 --directory dist`. On Windows run `py -m http.server 8080 --directory dist`. Open http://localhost:8080 . Use an HTTP server instead of opening HTML directly. Serve dist on a static host with module and WebAssembly support. No install steps or API keys. To test the examples and reference solutions run `node test.mjs` using Node 22+.

## Storage
One local learner per browser profile per site origin. Export progress saves JSON including drafts. Import replaces both tracks after confirmation. Never include secrets in student code or backups. Only run trusted code. The static build works in guest mode only. On shared computers use separate browser profiles. For multi-device accounts use authenticated per-user database records with owner-only access. Keep backups out of Git.

## Structure
dist/course.js holds lesson content. dist/ui.js manages the interface, lesson state and browser storage. dist/engine.js runs SQLite and dist/py.mjs runs MicroPython in fresh workers. Workers limit runtime, not a security sandbox for untrusted code. SQL compares values on fixed data, Python checks printed output. Correct output may be hardcoded. These checks are only for learning. Full CPython and third-party packages are outside this edition.
Bundled sql.js 1.13.0 and MicroPython WebAssembly PyScript 1.29.0-6 are covered by dist/LICENSE and dist/MP-LICENSE. Original material reserved.

## Account server
Run npm test using Node 22+. The included server has no npm dependencies. Static hosting alone runs the guest app. For real accounts deploy server.mjs with dist/ and storage.mjs together on a trusted Node host using HTTPS. Start with npm start. Keep credentials in the host's secret manager. Never add credentials to Git or dist.

1. Create a Firebase Web app, authorize the app hostname, enable Google and Email/Password in Authentication and configure verification emails. Set FIREBASE_WEB_CONFIG to the public Firebase web configuration JSON string. Use a dedicated project. No Firestore required.
2. Set DATA_REPO to owner/nijvia-student-data. Set DATA_TOKEN to a fine-grained GitHub token limited to this one private repository with contents read/write and metadata read. Use an initialized repository. Keep the repository private.
3. Generate a random 32-byte key using a trusted secret manager and set PROGRESS_KEY to its base64 encoding. Back it up securely. Losing or changing this key makes existing records inaccessible.
4. Test with two verified accounts in separate browser profiles. Use Account → Save to account or Restore progress. Guest progress does not automatically upload. Restore replaces local progress, keeping local drafts. Sign-out leaves the local browser data intact. Use separate browser profiles for shared devices.
5. Test verification, account isolation and recovery on a staging repository before inviting students. Apply per-account request limits on the hosting gateway. For a public launch, isolate code execution from authenticated pages and review data retention with students. Every Git update retains prior encrypted snapshots in history. This is a small pilot design. Avoid high frequency commits.

Firebase holds sign-in identities. GitHub holds encrypted completion and lesson positions only. Emails, passwords, authentication tokens and drafts are excluded from the progress payload. Verification is handled through Firebase's accounts lookup. The server restricts the file path to the verified account and checks that the data repo is private. The server operator with the key can recover progress.
