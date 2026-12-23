import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomBytes } from 'node:crypto'
import { PGlite } from '@electric-sql/pglite'
import { migrate } from '../migrate.mjs'
import { codec, storageFactory } from '../storage.mjs'
import { postgres, schema } from '../src/storage/postgres.mjs'
import { fresh, complete } from '../src/storage/model.mjs'
test('PostgreSQL migration, retry after interruption, verification and provider switch', async () => {
  const database = new PGlite()
  try {
    await database.exec(schema)
    const crypto = codec(randomBytes(32)),
      adapter = postgres(database, crypto)
    const root = await mkdtemp(join(tmpdir(), 'nijvia-synthetic-'))
    const checkpoint = root + '-journal'
    const options = { crypto, adapter, root, batch: 1, checkpoint, report: () => {} }
    const p = fresh()
    complete(p, 'SQL', 0)
    let file
    for (const name of ['one', 'two']) {
      const id = crypto.id(name)
      const path = join(root, 'students', id.slice(0, 2))
      await mkdir(path, { recursive: true })
      file = join(path, id + '.bin')
      await writeFile(file, crypto.seal(id, p))
    }
    const original = await readFile(file)
    assert.deepEqual(await migrate(options), { verified: 2, inserted: 0 })
    await assert.rejects(
      migrate({
        ...options,
        mode: 'apply',
        report: () => {
          throw Error('simulated stop')
        },
      }),
    )
    assert.deepEqual(await migrate({ ...options, mode: 'apply' }), { verified: 2, inserted: 1 })
    assert.deepEqual(await migrate({ ...options, mode: 'apply' }), { verified: 2, inserted: 0 })
    await migrate({ ...options, mode: 'verify' })
    const provider = storageFactory({ STORAGE_PROVIDER: 'postgres' }, null, adapter)
    assert.ok(await provider.healthCheck())
    assert.deepEqual(await provider.exportStudentData('one'), p)
    await provider.completeLesson('one', 'Python', 12)
    await assert.rejects(provider.saveStudentProgress('one', { progress: p, revision: null }))
    await assert.rejects(migrate({ ...options, mode: 'apply' }), /differing/)
    assert.deepEqual(await readFile(file), original)
    const { revision } = await provider.getStudentProgress('two')
    await provider.deleteStudentData('two', revision)
    assert.equal(await provider.exportStudentData('two'), null)
  } finally {
    await database.close()
  }
})
