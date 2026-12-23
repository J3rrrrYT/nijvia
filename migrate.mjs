import { readdir, readFile, lstat, appendFile } from 'node:fs/promises'
import { isDeepStrictEqual } from 'node:util'
import { resolve, relative, isAbsolute, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { codec } from './storage.mjs'
import { database, postgres } from './src/storage/postgres.mjs'
export async function migrate({
  root,
  crypto,
  adapter,
  mode = 'dry-run',
  checkpoint,
  batch = 25,
  report = console.log,
}) {
  if (
    !['dry-run', 'apply', 'verify'].includes(mode) ||
    !Number.isInteger(batch) ||
    batch < 1 ||
    batch > 200
  )
    throw Error('Invalid mode or batch size')
  if (mode !== 'dry-run' && !adapter) throw Error('Destination required')
  if (mode === 'apply') {
    if (!checkpoint) throw Error('Separate journal required')
    for (const dir of [root, process.cwd()]) {
      const rel = relative(resolve(dir), resolve(checkpoint))
      if (!rel.startsWith('..') && !isAbsolute(rel))
        throw Error('Journal must be outside the source and application')
    }
  }
  const dir = join(root, 'students')
  if (!(await lstat(dir)).isDirectory()) throw Error('Expected students directory')
  const records = new Map()
  for (const prefix of await readdir(dir, { withFileTypes: true })) {
    if (!prefix.isDirectory() || !/^[a-f0-9]{2}$/.test(prefix.name)) throw Error('Unexpected shard')
    for (const item of await readdir(join(dir, prefix.name), { withFileTypes: true })) {
      const id = item.name.slice(0, -4)
      if (
        !item.isFile() ||
        !/^[a-f0-9]{64}\.bin$/.test(item.name) ||
        !id.startsWith(prefix.name) ||
        records.has(id)
      )
        throw Error('Unexpected or duplicate record')
      records.set(id, join(dir, prefix.name, item.name))
    }
  }
  const ids = [...records.keys()].sort()
  let verified = 0,
    inserted = 0
  for (let start = 0; start < ids.length; start += batch) {
    for (const id of ids.slice(start, start + batch)) {
      const file = records.get(id)
      if ((await lstat(file)).size > 16384) throw Error('Oversized record')
      const raw = await readFile(file),
        p = crypto.open(id, raw)
      if (mode !== 'dry-run') {
        let target = await adapter.readId(id)
        if (!target && mode === 'apply') {
          await adapter.insertId(id, p)
          inserted++
          target = await adapter.readId(id)
        }
        if (!target || !isDeepStrictEqual(target.progress, p))
          throw Error('Missing or differing target. No overwrites permitted.')
        if (mode === 'apply') {
          const digest = createHash('sha256').update(raw).digest('hex')
          await appendFile(
            checkpoint,
            JSON.stringify({ id, digest, revision: target.revision }) + '\n',
            { mode: 0o600, flush: true },
          )
        }
      }
      verified++
    }
    report({ mode, verified, inserted, total: ids.length })
  }
  return { verified, inserted }
}
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const [root, flag = '--dry-run'] = process.argv.slice(2),
    mode = flag.slice(2)
  if (!root || !['--dry-run', '--apply', '--verify'].includes(flag))
    throw Error('Pass a snapshot path and --dry-run, --verify or --apply')
  if (mode === 'apply' && process.env.MIGRATION_AUTHORIZATION !== 'founder-approved')
    throw Error('Explicit founder authorisation required')
  const crypto = codec(Buffer.from(process.env.PROGRESS_KEY ?? '', 'base64'))
  const db = mode === 'dry-run' ? null : database(process.env)
  try {
    console.log(
      await migrate({
        root,
        mode,
        crypto,
        adapter: db && postgres(db, crypto),
        batch: Number(process.env.BATCH_SIZE || 25),
        checkpoint: process.env.MIGRATION_JOURNAL,
      }),
    )
  } finally {
    await db?.end()
  }
}
