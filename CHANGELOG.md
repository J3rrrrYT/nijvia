# Change history

## 2026-12-24 · Private progress reads

- If GitHub's inline file bytes have the wrong length, fetch the immutable blob at the same revision. Check its size and revision and authenticate the encrypted record before loading any progress.

## 2026-12-24 · Firebase sign-in

- Added local testing of Google and email sign-in before the server has repository credentials. Verified accounts can keep learning in the same browser and queue checkpoints for later sync.
- Added Firebase password guidance during registration, clearer sign-in errors, and tests for guest isolation and resuming sync.

## 2026-12-23 · Student pilot

- Preserved the harbour art and original SQLite and MicroPython runtimes. Added separate scene layers, reduced motion, a pose-based kitten and new light and dark layouts.
- Expanded the 12-lesson samples into 80 lessons per language with placement, guided execution, independent practice, interactive tables, traces and chapter projects.
- Added CodeMirror, first-completion XP, achievements, streaks, daily exercises and browser persistence.
- Added Firebase integration, checkpoint sync, encrypted sharded GitHub storage, strict validation and a separate PostgreSQL migration tool.
- Added browser, runtime, Auth Emulator, storage and migration tests. Published a guest-only pilot and prepared separate server deployment configuration.
