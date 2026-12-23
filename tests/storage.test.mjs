import { test } from 'node:test'
import assert from 'node:assert/strict'
import { GitHubStorageProvider, storageFactory } from '../storage.mjs'
import { api } from '../api.mjs'
import { blank } from '../src/storage/local.mjs'
import { synchronizer, importGuest } from '../src/storage/sync.mjs'
import { fresh, complete, stats, resolveConflict, validate } from '../src/storage/model.mjs'
import { demo, repository } from './fixture.mjs'
import { registry, recommend } from '../src/registry.mjs'
test('explicit local preview exposes only Web settings and never contacts storage', async () => {
  const env = demo()
  const web = JSON.parse(env.FIREBASE_WEB_CONFIG)
  env.FIREBASE_WEB_CONFIG = JSON.stringify({ ...web, unknown: 'private' })
  delete env.DATA_TOKEN
  delete env.PROGRESS_KEY
  let calls = 0
  const get = (path) =>
    api(new Request(env.APP_ORIGIN + '/api/' + path), env, 'preview', () => calls++)
  assert.equal((await get('config')).status, 503)
  env.PROGRESS_SYNC = 'local'
  const config = await get('config')
  assert.deepEqual(await config.json(), web)
  assert.equal(config.headers.get('X-Nijvia-Sync'), 'local')
  assert.equal(config.headers.get('Cache-Control'), 'no-store')
  assert.equal((await get('progress')).status, 503)
  assert.equal(calls, 0)
  env.FIREBASE_PROJECT_ID = 'another-project'
  assert.equal((await get('config')).status, 503)
  assert.deepEqual(
    await (await api(new Request(env.APP_ORIGIN + '/api/config'), {}, 'guest')).json(),
    {},
  )
})
test('browser-only account checkpoints survive enabling sync without leaking drafts', async () => {
  let saved
  const profile = blank()
  const options = {
    id: 'account:preview',
    profile,
    isActive: () => true,
    persist: async (_, value) => {
      saved = structuredClone(value)
    },
    refresh: () => {},
    notify: () => {},
  }
  const local = synchronizer({ ...options, api: null })
  complete(profile.progress, 'Python', 7)
  profile.drafts.example = 'draft'
  await local.changed(true)
  await local.flush()
  local.stop()
  assert.ok(saved.pending && saved.dirty)
  const writes = []
  const remote = synchronizer({
    ...options,
    profile: saved,
    api: async (method, body) => {
      if (method === 'GET') return { revision: null, progress: null }
      writes.push(body)
      return { revision: 'a'.repeat(40) }
    },
  })
  await remote.flush()
  remote.stop()
  assert.deepEqual(
    writes.map((x) => x.progress.Python.done),
    [[7]],
  )
  assert.ok(!JSON.stringify(writes).includes('draft'))
  assert.equal(saved.pending, false)
})
test('strict schema, idempotent completions, streak and chapter awards', () => {
  const p = fresh()
  for (const key of ['email', 'uid', 'drafts', 'xp', 'session'])
    assert.throws(() => validate({ ...p, [key]: 'unwanted' }))
  assert.throws(() => validate({ ...p, SQL: { ...p.SQL, index: 80 } }))
  assert.throws(() => validate({ ...p, Python: { ...p.Python, done: [0, 0] } }))
  complete(p, 'SQL', 0, '2025-01-01')
  assert.ok(!complete(p, 'SQL', 0, '2025-01-02'))
  for (let i = 0; i < 28; i++) complete(p, 'SQL', i, '2025-01-03')
  const s = stats(p, '2025-01-03')
  assert.equal(s.xp, 280)
  assert.equal(s.streak, 3)
  assert.ok(s.badges.includes('SQL · Beginner'))
  assert.equal(stats(p, '2025-01-07').streak, 0)
  assert.equal(stats(resolveConflict(p, p)).xp, 280)
})
test('registry has unique complete lessons and six placement questions per course', () => {
  for (const { lessons, assessment } of Object.values(registry)) {
    assert.equal(new Set(lessons.map((m) => m.title)).size, 80)
    for (const m of lessons) {
      for (const key of ['example', 'idea', 'question', 'answer', 'wrong', 'solution', 'task'])
        assert.ok(m[key]?.length)
      assert.notEqual(m.answer, m.wrong)
    }
    assert.equal(assessment.length, 6)
  }
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(recommend), [0, 0, 0, 1, 1, 2, 2])
})
test('encrypted sharded storage, account isolation, integrity, conflicts and private visibility', async () => {
  const env = demo(),
    repo = repository(env),
    store = storageFactory(env, repo.request)
  const p = fresh()
  complete(p, 'SQL', 3)
  const { revision } = await store.saveStudentProgress('student-one', {
    progress: p,
    revision: null,
  })
  assert.equal(await store.exportStudentData('student-two'), null)
  assert.deepEqual(await store.exportStudentData('student-one'), p)
  const [[path, file]] = repo.files
  assert.match(path, /students\/([a-f0-9]{2})\/\1[a-f0-9]{62}\.bin$/)
  assert.ok(!path.includes('student-one'))
  const bytes = Buffer.from(file.content, 'base64')
  assert.ok(!bytes.includes('SQL'))
  assert.throws(() => store.codec.open(store.codec.id('other'), bytes))
  bytes[30] ^= 1
  assert.throws(() => store.codec.open(store.codec.id('student-one'), bytes))
  await assert.rejects(store.saveStudentProgress('student-one', { progress: p, revision: null }), {
    status: 409,
  })
  await assert.rejects(store.deleteStudentData('student-one', null), { status: 409 })
  repo.private = false
  await assert.rejects(store.exportStudentData('student-one'), { status: 503 })
  await assert.rejects(store.deleteStudentData('student-one', revision), { status: 503 })
  repo.private = true
  await store.deleteStudentData('student-one', revision)
  assert.equal(repo.files.size, 0)
  const limited = new GitHubStorageProvider(
    env,
    async () => new Response(null, { status: 403, headers: { 'Retry-After': '90' } }),
  )
  await assert.rejects(limited.healthCheck(), { status: 429, retryAfter: 90 })
})
test('transformed inline binary uses the exact blob and still authenticates its bytes', async () => {
  const env = demo(),
    repo = repository(env)
  const storage = storageFactory(env, repo.request)
  const progress = fresh()
  complete(progress, 'SQL', 0)
  const { revision } = await storage.saveStudentProgress('sample', { progress, revision: null })
  const [file] = repo.files.values()
  const bytes = Buffer.from(file.content, 'base64')
  const blob = { ...file, size: bytes.length, encoding: 'base64' }
  file.size = bytes.length
  file.content = Buffer.from('truncated').toString('base64')
  const reader = storageFactory(env, async (url, opts) => {
    if (!url.includes('/git/blobs/')) return repo.request(url, opts)
    assert.ok(url.endsWith('/git/blobs/' + revision))
    return Response.json(blob)
  })
  assert.deepEqual(await reader.getStudentProgress('sample'), { revision, progress })
  blob.sha = '0'.repeat(40)
  await assert.rejects(reader.getStudentProgress('sample'), { status: 503 })
  blob.sha = revision
  bytes[28] ^= 1
  blob.content = bytes.toString('base64')
  await assert.rejects(reader.getStudentProgress('sample'))
  blob.content = ''
  await assert.rejects(reader.getStudentProgress('sample'), { status: 503 })
})
test('verified backend only accepts owned, validated, bounded progress without drafts', async () => {
  const env = demo(),
    repo = repository(env)
  let user = { localId: 'alpha', emailVerified: true }
  const request = async (url, opts) =>
    url.includes('accounts:lookup') ? Response.json({ users: [user] }) : repo.request(url, opts)
  const synthetic = () =>
    'Bearer fixture.' +
    Buffer.from(
      JSON.stringify({
        sub: user.localId,
        aud: 'demo-nijvia',
        iss: 'https://securetoken.google.com/demo-nijvia',
        exp: Date.now() / 1000 + 30,
        auth_time: Date.now() / 1000,
      }),
    ).toString('base64url') +
    '.fixture'
  const send = (body, token = synthetic(), origin = env.APP_ORIGIN) =>
    api(
      new Request(env.APP_ORIGIN + '/api/progress', {
        method: body ? 'PUT' : 'GET',
        headers: { origin, authorization: token, 'content-type': 'application/json' },
        body: JSON.stringify(body),
      }),
      env,
      'local',
      request,
    )
  assert.equal((await send(undefined, '')).status, 401)
  assert.equal((await send(undefined, 'Bearer test', 'https://example.invalid')).status, 403)
  user.emailVerified = false
  assert.equal((await send()).status, 403)
  user.emailVerified = true
  const valid = { progress: fresh(), revision: null }
  assert.equal((await send({ ...valid, uid: 'beta' })).status, 400)
  assert.equal((await send({ ...valid, progress: { ...fresh(), drafts: {} } })).status, 400)
  assert.equal((await send('x'.repeat(18000))).status, 413)
  assert.equal((await send(valid)).status, 200)
  user.localId = 'beta'
  assert.equal((await (await send()).json()).progress, null)
  const config = await (
    await api(new Request(env.APP_ORIGIN + '/api/config'), env, 'local', request)
  ).text()
  assert.ok(!config.includes(env.DATA_TOKEN) && !config.includes(env.PROGRESS_KEY))
  for (let i = 0; i < 24; i++) await send()
  assert.equal((await send()).status, 429)
})
test('guest import and restore keep local drafts out of writes, queue until acknowledgement, merge stale revisions', async () => {
  const a = blank(),
    guest = blank()
  complete(guest.progress, 'Python', 2)
  guest.drafts.local = 'private'
  complete(a.progress, 'SQL', 0)
  importGuest(a, guest)
  assert.equal(stats(a.progress).xp, 20)
  assert.equal(a.drafts.local, 'private')
  const another = fresh()
  complete(another, 'SQL', 1)
  let attempts = 0,
    offline = true,
    saved
  const sync = synchronizer({
    id: 'a',
    profile: a,
    notify() {},
    isActive: () => true,
    refresh() {},
    persist: async (id, v) => {
      assert.equal(id, 'a')
      saved = structuredClone(v)
    },
    api: async (method, body) => {
      if (offline) throw Error('disconnected')
      if (method === 'GET') return { revision: 'current', progress: another }
      attempts++
      if (attempts === 1) throw { status: 409 }
      assert.equal(body.revision, 'current')
      assert.equal(stats(body.progress).xp, 30)
      assert.ok(!JSON.stringify(body).includes('private'))
      return { revision: 'ack' }
    },
  })
  await sync.changed(true)
  await sync.flush()
  assert.equal(saved.pending, true)
  offline = false
  await sync.flush()
  assert.ok(a.pending)
  await sync.flush()
  assert.equal(saved.revision, 'ack')
  assert.ok(!saved.dirty && !saved.pending)
  await sync.changed(false, true)
  await sync.flush()
  assert.equal(attempts, 2)
  sync.stop()
})
test('switching identity during a read cancels its queued write', async () => {
  const a = blank()
  a.dirty = a.pending = true
  let active = true,
    writes = 0
  const sync = synchronizer({
    id: 'old',
    profile: a,
    notify() {},
    refresh() {},
    persist: async () => {},
    isActive: () => active,
    api: async (method) => {
      if (method === 'GET') active = false
      else writes++
      return { revision: null, progress: null }
    },
  })
  await sync.flush()
  assert.equal(writes, 0)
  assert.equal(a.pending, true)
})
