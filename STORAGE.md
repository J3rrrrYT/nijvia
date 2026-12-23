# Where progress lives

## Guest mode

Guests never call the progress API. IndexedDB uses one browser profile per origin and a separate record for each authenticated user. A short-lived localStorage journal covers an immediate refresh while IndexedDB commits. It also provides a fallback when IndexedDB writes fail. Clearing site data, private browsing or browser eviction can erase local progress. Existing sampler progress is mapped by topic on first local use. The original key is left intact.

Guest work stays on the device unless a learner explicitly selects **Keep my progress** or **Merge my progress**. With an existing account, **Restore account progress** preserves the account record. **Start fresh** creates no guest copy in that account. Drafts remain local. Sign-out isolates the current account. A person with control of a shared browser profile can still inspect its local databases.

## Authenticated saves

The client stores the current course, placement level, lesson, step, completed indices, active dates, settings and pending status. A checkpoint marks changes ready to upload and debounces writes for 4.5 seconds. Switching courses, entering a new lesson, completing practice and changing preferences trigger checkpoints. Typing only updates local drafts. If a tab closes before a queued checkpoint, it is retried when that identity returns. The Node build caches public classroom assets after its first successful service-worker installation. Account sync requires connectivity.

Each request sends a Firebase ID token to the same-origin server. The server derives a pseudonymous ID with HMAC-SHA-256 over the verified UID using a domain-specific key. Separate key material is derived for AES-256-GCM. The path is `students/<first two hex characters>/<64-hex-id>.bin` inside the private repository. The record contains a random 12-byte nonce, 16-byte authentication tag and ciphertext, with the ID as associated data. The server can decrypt these records. Do not place keys, identifiers, plaintext exports or drafts in Git.

The v1 schema lives in the private repository under `schemas/progress-v1.json`. The public validation code in `src/storage/model.mjs` rejects unknown fields and duplicate or invalid indices. Store up to 366 recent activity dates. XP is 10 per unique completed lesson. The client derives streaks, badges and chapter progress. Client-supplied clocks and learning activity are unverified.

## Concurrency and failure recovery

The current GitHub file SHA serves as the revision. Updates send the revision seen at read time. A stale revision returns 409. The next attempt reads the newest record and combines completed lessons and dates using set union. The newer timestamp determines each track position, and the newest overall progress determines preferences. Devices with incorrect clocks can influence this choice. Completed items survive the merge. A missing previously saved record blocks automatic recreation. Acknowledgements clear pending work only if no newer progress was queued.

Network failures retry with increasing delays capped at five minutes, extended by GitHub retry or reset headers. Quotas are shared across students through one server credential. Inspect [GitHub API limits](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api) before expanding a cohort. GitHub records every checkpoint as a commit and concurrent writes can contend. Treat it as a temporary small pilot. Removing a file from the current tree leaves history and possible clones intact.

## Provider interface

`src/storage/provider.mjs` defines getStudentProgress, saveStudentProgress, updateCourseProgress, completeLesson, getAchievements, updatePreferences, exportStudentData, deleteStudentData, resolveConflict and healthCheck. LocalStorageProvider uses IndexedDB. `storageFactory` selects GitHub or the PostgreSQL adapter. Supabase uses its PostgreSQL endpoint. `MIGRATION.md` covers the separate offline move. No database or paid infrastructure is created by app startup.
