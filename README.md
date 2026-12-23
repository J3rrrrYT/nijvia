# nijvia.

**Learn your way.** Build real skills, one small step at a time.

[Open the free guest pilot](https://nijvia-learn.merecoin513.chatgpt.site) or run the application on your computer. All 80 SQL and 80 Python lessons are open to guests. No sign-in or card is required. The public guest pilot saves progress in your browser. Clearing site data or ending a private session can erase it.

## Start locally

Install Node 24 LTS and Git, then run these commands from a terminal.

```sh
git clone https://github.com/J3rrrrYT/nijvia.git
cd nijvia
npm ci
npm start
```

Open [localhost on port 8080](http://localhost:8080). For a first run choose **Continue as guest**, pick a course, then choose Beginner or take six placement questions. Use **Try example**, run it, then solve the independent task. Press Command + Enter on macOS or Ctrl + Enter on Windows. Select the wordmark to change courses or the kitten to play.

The original day and night artwork and WASM runtimes live under `dist/`. The build combines these assets with the source in `src/`. Serve the generated `.build/` using the included server. Serving the source directory directly will miss the bundles. Rebuild after changes with `npm run build`, and restart after any server or sandbox change.

## Choose a guide

- [Setup and Firebase accounts](SETUP.md)
- [Deployment with no billing](DEPLOYMENT.md)
- [Course design, editing and runtime limits](CURRICULUM.md)
- [Progress, privacy and sync](STORAGE.md)
- [Security boundaries](SECURITY.md)
- [Database migration and rollback](MIGRATION.md)
- [Tests and contributions](CONTRIBUTING.md)
- [Change history](CHANGELOG.md)

The server defaults to guest mode when Firebase is absent. No private repository access is needed to learn or contribute. Account features require a configured server. Learning XP and practice answers are informal feedback, unsuitable for certification.

## Rights

All rights reserved in original Nijvia application code, educational content and art. No general commercial reuse licence has been granted. Bundled SQLite and MicroPython notices are in [LICENSE](dist/LICENSE) and [MP-LICENSE](dist/MP-LICENSE). The build collects frontend dependency terms and font notices in `.build/`, including [Apache 2.0](dist/Apache-2.0.txt) for Firebase components. Those notices apply to their respective third-party works.
