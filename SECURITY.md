# Security and privacy

Treat this application as a learning pilot. Report issues privately to the repository owner with a redacted description. Avoid sharing identifiers, exercise drafts, emails, saved records, tokens or environment files in issues or screenshots.

## Boundaries

- The browser uses Firebase for identity. Email verification and reset links are handled by Firebase. The app does not persist passwords. The server calls the project-scoped [Firebase account lookup](https://firebase.google.com/docs/reference/rest/auth#section-get-account-info) before checking account flags, subject, project, issuer, token lifetime and recent authentication for deletion. Browser input never selects a record owner.
- The server requires a repository-specific token. It checks private visibility and repository name on every record operation. The default branch must be retained. The GitHub client refuses redirects and applies a timeout. Rotate the restricted token before expiry. Never reuse a personal CLI token in the application.
- JSON writes are limited to 16 KiB and validate object keys, types, bounds and unique values. The per-process counters permit 100 requests per IP and 24 progress requests per account per minute. These counters reset on restart and are independent across workers. Use gateway limits before expanding the pilot.
- Use TLS for deployment. Keep the server key in a protected runtime secret store with an independent recovery copy. Rotation requires a separate reviewed re-keying and pseudonym migration. Changing the environment value alone strands records.
- Private Git history retains previous versions. An account deletion removes the current file, local account profile on that device and Firebase identity. It cannot erase every clone, other device, or old commit. The separate guest record remains. Deletion is multi-step and can require a retry. Disclose these limits before collecting real progress.
- Exercise text runs in a dedicated worker inside a sandboxed iframe with an opaque origin and a restrictive content security policy. It receives public fixtures, WASM and the submission. The bridge uses a message port, caps responses, and terminates work after five seconds. SQL uses new databases, limits result sizes, and restricts writes to dedicated exercises. MicroPython starts with a 1 MiB heap and uses a disposable filesystem. No exercise runs on the server. Browser resource controls are best effort. Keep credentials out of the editor.
- Learning checks and XP are client-side and can be manipulated. A valid account can submit its own well-formed progress. There is no verified credential, hiring score or recruiter workflow.
- Public builds exclude environment files, the Firebase emulator, backend code and private data. Only public shell assets go into the offline cache. Browser profiles on a shared machine are not security boundaries between people using that same profile. Use separate OS accounts where appropriate.

## Before a push

Review `git remote get-url --push origin` and `gh repo view OWNER/REPO --json visibility,url`. Inspect staged paths and history, including binary and configuration paths. Run `npm run audit:source`, verify the provider URL and visibility again and use a normal fast-forward push. Treat scanner results as a supplement to review. If exposure is suspected, revoke affected credentials immediately and coordinate incident handling before further pushes. Do not change visibility or rewrite history automatically.
