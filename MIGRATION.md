# Moving from GitHub to PostgreSQL

The migration utility is a separate executable. Nothing calls it on server startup. The existing pilot has no production migration approval. Obtain explicit founder authorization for any production data access, including a dry run. Use generated fixtures for development. Do not open a paid database.

## Rehearsal

Run `node --test tests/migration.test.mjs` after `npm ci`. The test uses synthetic records and local in-memory PostgreSQL through PGlite. It simulates interruption, resumes, checks duplicate prevention, exercises revisions and rejects differing data. No remote credentials are required.

## Authorized procedure

1. Record the source commit, destination identity, owner approval, maintenance window and rollback point. Freeze writes. Use a protected read-only checkout with the sharded students directory. Preserve the original repository and the external key backup. Run from the public code directory with PROGRESS_KEY provided privately in the process environment. Never put it in arguments.
2. Validate the encrypted snapshot without connecting to a database. These examples assume a protected snapshot at the path shown. Use the corresponding absolute path on Windows.

```sh
node migrate.mjs /protected/snapshot --dry-run
```

3. Choose an already approved empty PostgreSQL destination, including a Supabase direct PostgreSQL connection when appropriate. Set DATABASE_URL via the server secret manager. Use a trusted TLS certificate and omit URL SSL options. With an authorized database administrator, review the DDL from `node --input-type=module -e "import {schema} from './src/storage/postgres.mjs'; console.log(schema)"` and run that statement against the intended database. Restrict access to the service role. For Supabase, exclude this table from client APIs and enable appropriate row-level restrictions before loading records.
4. For an approved write only, provide MIGRATION_AUTHORIZATION with the exact value `founder-approved` and MIGRATION_JOURNAL with a protected absolute file path outside both repositories. Set BATCH_SIZE to 1–200, default 25. Set permissions to owner-only. Run the separate commands below in order.

```sh
node migrate.mjs /protected/snapshot --apply
node migrate.mjs /protected/snapshot --verify
```

Each batch reports counts. The utility validates sharding, file sizes, authenticated ciphertext and schema. It re-encrypts each record and inserts under the same pseudonymous ID. Each insert is read back and compared to the decrypted source. The journal records the ID, source digest and confirmed revision only. Treat it as sensitive. On interruption rerun the identical command with the same frozen source. Recovery checks the destination for every source record instead of relying on a journal entry that might be outdated. Matching records are skipped. Different content stops the run without overwriting it. No source is deleted.

5. Check the destination count independently with `SELECT COUNT(*) FROM nijvia_progress`. Require a match to the frozen source count and zero verification failures. The verifier checks every source row but cannot detect unrelated extra rows by itself.
6. Save a protected backup. Change STORAGE_PROVIDER to postgres or supabase on the Node service and redeploy using the same PROGRESS_KEY. Verify account restoration, updates, isolation and deletion with synthetic accounts before releasing the write freeze. There is no frontend change.

## Rollback

Before reopening writes, set STORAGE_PROVIDER back to github and restore the previous reviewed code and environment. Verify the unchanged source commit and test account access. After new writes, freeze both stores, retain destination snapshots and reconcile the newer progress under separate approval before switching. No reverse migration or destructive cleanup runs automatically.
