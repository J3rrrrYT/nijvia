# Set up Nijvia

## Just learn

In VS Code open the application directory containing `package.json`. Select Terminal → New Terminal. Check `node --version` and `npm --version`. Use [Node 24 LTS](https://nodejs.org/). Run `npm ci` once, then `npm start`. Open http://localhost:8080 in a desktop browser. Stop the server with Control + C. Set PORT and APP_ORIGIN together when changing ports.

On a shared computer use separate browser profiles. Guest learning lives at the exact origin where you start. Switching between localhost, an IP address and the pilot URL creates separate stores. A project deployed as a static guest site cannot enable accounts through a browser setting.

## Enable accounts on your own server

1. Open the [Firebase console](https://console.firebase.google.com/). Create a dedicated project on **Spark** without Google Analytics, a billing link or an upgrade. Skip phone auth, Cloud Functions, Firestore and Cloud Storage. Check the [pricing plans](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans) and [Auth email quotas](https://firebase.google.com/docs/auth/limits). Stop if asked to pay or add a card.
2. Add a Web app in Project settings → General. Leave Hosting unchecked. Copy only the Web app values for apiKey, projectId, authDomain and appId into a single JSON object. Use the standard firebaseapp.com auth domain. Never use a service account.
3. In Authentication → Sign-in method enable [Google](https://firebase.google.com/docs/auth/web/google-signin), select a support email and save. Also enable [Email/Password](https://firebase.google.com/docs/auth/web/password-auth). Leave passwordless email link disabled. In Settings → Authorized domains add localhost and your deployed hostname. In Templates review verification and password reset messages and keep Firebase's hosted action handler.
4. In GitHub verify the intended data repository is **private**, initialized on main and accessible only to operators. Under Settings → Developer settings → Personal access tokens → Fine-grained tokens, create an expiring token for **only** nijvia-student-data. Set repository Contents to read and write, with Metadata read. See [GitHub token guidance](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens). Do not use the GitHub CLI login or give this token organization privileges.
5. Generate 32 random bytes in a trusted secret manager and store the Base64 encoding as PROGRESS_KEY. Keep a separate protected recovery copy outside both repositories. Loss of this value makes account records inaccessible. Never paste it, the token, or server credentials into chat.
6. For local testing use a disposable private staging repository under a separate owner with the same name. Create a private environment file **outside the checkout** using the names from `.env.example`. For example, use `~/.nijvia-pilot.env` with user-only file permissions. Keep production values exclusively in the runtime secret manager.

```dotenv
FIREBASE_WEB_CONFIG='{"apiKey":"WEB_VALUE","authDomain":"PROJECT.firebaseapp.com","projectId":"PROJECT","appId":"WEB_APP_ID"}'
FIREBASE_PROJECT_ID=PROJECT
DATA_REPO=OWNER/nijvia-student-data
DATA_TOKEN=RESTRICTED_SERVER_TOKEN
PROGRESS_KEY=BASE64_FROM_SECRET_MANAGER
STORAGE_PROVIDER=github
APP_ORIGIN=http://localhost:8080
PORT=8080
```

Replace each placeholder locally. APP_ORIGIN has no trailing slash. Set DATA_REPO with the exact capitalization returned by GitHub. Start from the application folder after running `npm ci`.

```sh
npm run build
node --env-file="$HOME/.nijvia-pilot.env" server.mjs
```

The command works in macOS shells and PowerShell with HOME set. On Windows Command Prompt substitute the full path to the file. A normal guest run needs none of these settings. The client receives only the four Firebase Web settings.

## Test sign-in before connecting private storage

For a loopback development session, set `FIREBASE_WEB_CONFIG`, `FIREBASE_PROJECT_ID`, `APP_ORIGIN` and `PROGRESS_SYNC=local` in the external environment file. Use the build and server commands above. Leave out the repository token and encryption key. The app initializes Firebase Auth for Google and email, shows the project's password guidance during registration and skips Analytics. The project must authorize localhost.

The server marks this configuration with the `X-Nijvia-Sync: local` response header. The browser keeps signed-in profiles separate from guest work. In this mode the progress API returns 503, and account deletion waits for the server to regain access to stored progress. Use a disposable account for testing. Leave `PROGRESS_SYNC` unset for the normal deployment with encrypted storage. Restart the server and reload the same origin to synchronize pending account checkpoints. Guest work stays local unless you choose to import it.

## Verify before inviting students

Use two disposable test accounts and separate browser profiles. Register, verify the email, choose whether to keep guest work, finish a task, then wait for a checkpoint. Reload in the second browser under the same account. Confirm completion returns without code drafts. Sign out and verify the second identity has independent progress. Check Google, reset emails, deletion and the [retention notice](STORAGE.md). Do not submit real student records until access controls and privacy notices have been reviewed.

If sign-in is unavailable, check that /api/config returns the four Web fields and that the correct origin is authorized. A missing configuration returns an empty object. For stale records or rate limits, keep the browser profile intact while queued changes retry.
