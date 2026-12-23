import { postgres, database } from './src/storage/postgres.mjs'
import { createCipheriv, createDecipheriv, createHmac, randomBytes } from 'node:crypto'
import { StorageProvider, DatabaseStorageProvider } from './src/storage/provider.mjs'
import { check, keys, validate } from './src/storage/model.mjs'
const failure = (status, retryAfter) =>
  Object.assign(Error('Storage request failed'), { status, retryAfter })
export function codec(key) {
  if (key.length !== 32) throw Error('A 32-byte server key is required')
  const derive = (label) => createHmac('sha256', key).update(label).digest()
  const encryption = derive('nijvia:records:v1')
  return {
    id: (uid) => createHmac('sha256', derive('nijvia:identity:v1')).update(uid).digest('hex'),
    seal(id, p) {
      const iv = randomBytes(12),
        cipher = createCipheriv('aes-256-gcm', encryption, iv)
      cipher.setAAD(Buffer.from(id))
      const body = Buffer.concat([cipher.update(JSON.stringify(validate(p))), cipher.final()])
      return Buffer.concat([iv, cipher.getAuthTag(), body])
    },
    open(id, b) {
      if (!/^[a-f0-9]{64}$/.test(id) || b.length > 16384 || b.length < 29)
        throw Error('Invalid ciphertext')
      const d = createDecipheriv('aes-256-gcm', encryption, b.subarray(0, 12))
      d.setAAD(Buffer.from(id))
      d.setAuthTag(b.subarray(12, 28))
      return validate(JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString()))
    },
  }
}
export class GitHubStorageProvider extends StorageProvider {
  constructor(env, request = fetch) {
    super()
    if (!/^[a-z0-9-]+\/nijvia-student-data$/i.test(env.DATA_REPO) || !env.DATA_TOKEN)
      throw Error('Missing private repository settings')
    this.repo = env.DATA_REPO
    this.token = env.DATA_TOKEN
    this.codec = codec(Buffer.from(env.PROGRESS_KEY, 'base64'))
    this.request = request
  }
  async call(path = '', method = 'GET', body) {
    const result = await this.request('https://api.github.com/repos/' + this.repo + path, {
      method,
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
      headers: {
        'User-Agent': 'nijvia-pilot',
        Authorization: 'Bearer ' + this.token,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    })
    if (path && method === 'GET' && result.status === 404) return null
    if ([429, 403].includes(result.status)) {
      const reset = Number(result.headers.get('x-ratelimit-reset')) - Math.floor(Date.now() / 1000)
      throw failure(429, Math.max(Number(result.headers.get('retry-after')), reset, 60))
    }
    if (!result.ok) throw failure([409, 422].includes(result.status) ? 409 : 503)
    return result.json()
  }
  async healthCheck() {
    const meta = await this.call()
    if (meta.private !== true || meta.visibility !== 'private' || meta.full_name !== this.repo)
      throw failure(503)
    return true
  }
  async read(uid) {
    await this.healthCheck()
    const id = this.codec.id(uid),
      path = '/contents/students/' + id.slice(0, 2) + '/' + id + '.bin'
    const file = await this.call(path)
    return { path, id, file, revision: file?.sha ?? null }
  }
  async getStudentProgress(uid) {
    const { id, file, revision } = await this.read(uid)
    if (!file) return { revision: null, progress: null }
    if (!/^[a-f0-9]{40}$/.test(revision) || file.size > 16384) throw failure(503)
    let bytes = Buffer.from(file.content ?? '', 'base64')
    // Some Contents responses have a transformed inline binary payload. Resolve
    // the exact revision, never a newer path, before authenticating the record.
    if (file.size !== undefined && bytes.length !== file.size) {
      const blob = await this.call('/git/blobs/' + revision)
      if (blob?.sha !== revision || blob.encoding !== 'base64' || blob.size !== file.size)
        throw failure(503)
      bytes = Buffer.from(blob.content ?? '', 'base64')
      if (bytes.length !== file.size) throw failure(503)
    }
    return { revision, progress: this.codec.open(id, bytes) }
  }
  async saveStudentProgress(uid, update) {
    keys(update, ['progress', 'revision'])
    validate(update.progress)
    check(
      update.revision === null ||
        (/^[a-f0-9]{40}$/.test(update.revision) && typeof update.revision === 'string'),
    )
    const { path, id, revision } = await this.read(uid)
    if (revision !== update.revision) throw failure(409)
    const content = this.codec.seal(id, update.progress).toString('base64')
    const put = await this.call(path, 'PUT', {
      message: 'Update encrypted learning progress',
      content,
      sha: revision ?? undefined,
    })
    return { revision: put.content.sha }
  }
  async deleteStudentData(uid, expected) {
    const { path, revision } = await this.read(uid)
    if (expected !== revision) throw failure(409)
    if (revision)
      await this.call(path, 'DELETE', { message: 'Remove active learning record', sha: revision })
    return { revision: null }
  }
}
export function storageFactory(env, request, adapter) {
  switch (env.STORAGE_PROVIDER || 'github') {
    case 'github':
      return new GitHubStorageProvider(env, request)
    case 'postgres':
    case 'supabase':
      return new DatabaseStorageProvider(
        adapter ?? postgres(database(env), codec(Buffer.from(env.PROGRESS_KEY, 'base64'))),
      )
    default:
      throw Error('Unknown provider')
  }
}
