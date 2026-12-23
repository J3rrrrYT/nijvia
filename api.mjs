import { storageFactory } from './storage.mjs'
import { keys, check } from './src/storage/model.mjs'
const quotas = new Map()
function allow(k, n) {
  const now = Date.now()
  if (quotas.size > 3000) for (const [key, q] of quotas) if (q.end < now) quotas.delete(key)
  if (!quotas.has(k) && quotas.size >= 10000) return false
  let q = quotas.get(k)
  if (!q || q.end < now) {
    q = { end: now + 60000, count: 0 }
    quotas.set(k, q)
  }
  return ++q.count <= n
}
const json = (data, status = 200, retry) =>
  Response.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store', ...(retry ? { 'Retry-After': String(retry) } : {}) },
  })
const error = (status, retry) => json({ status }, status, retry)
async function readBody(req) {
  if (!req.headers.get('content-type')?.startsWith('application/json')) throw { status: 415 }
  const reader = req.body?.getReader()
  if (!reader) throw { status: 400 }
  const limit = 16384
  let text = '',
    total = 0
  const decoder = new TextDecoder()
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.length
    if (total > limit) {
      reader.cancel()
      throw { status: 413 }
    }
    text += decoder.decode(value, { stream: true })
  }
  try {
    return JSON.parse(text + decoder.decode())
  } catch {
    throw { status: 400 }
  }
}
export async function api(req, env, ip, request = fetch) {
  try {
    const path = new URL(req.url).pathname
    if (!['/api/config', '/api/progress'].includes(path)) return error(404)
    if (!allow('ip:' + ip, 100)) return error(429, 60)
    if (!env.FIREBASE_WEB_CONFIG) return path === '/api/config' ? json({}) : error(503)
    const { apiKey, authDomain, projectId, appId } = JSON.parse(env.FIREBASE_WEB_CONFIG)
    if (
      !apiKey ||
      !projectId ||
      !authDomain ||
      !appId ||
      env.FIREBASE_PROJECT_ID !== projectId ||
      !env.APP_ORIGIN
    )
      return error(503)
    // Local preview can verify identities before repository access has been provisioned.
    // In normal operation a missing storage credential still fails closed.
    const localOnly = env.PROGRESS_SYNC === 'local'
    const records = localOnly ? null : storageFactory(env, request)
    if (path === '/api/config') {
      const response = json({ apiKey, authDomain, projectId, appId })
      if (localOnly) response.headers.set('X-Nijvia-Sync', 'local')
      return response
    }
    if (!records) return error(503)
    if (!['GET', 'PUT', 'DELETE'].includes(req.method)) return error(405)
    if (
      (req.headers.has('origin') || req.method !== 'GET') &&
      req.headers.get('origin') !== env.APP_ORIGIN
    )
      return error(403)
    const auth = req.headers.get('authorization')
    if (!/^Bearer [^\s]{1,8192}$/.test(auth)) return error(401)
    // Project-scoped Firebase lookup validates the supplied ID token and returns current account flags.
    const idToken = auth.slice(7)
    const verify = await request(
      'https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + encodeURIComponent(apiKey),
      {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(9000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      },
    )
    if (!verify.ok) return error(verify.status >= 500 ? 503 : 401)
    const user = (await verify.json()).users?.[0]
    if (!user?.localId || user.emailVerified !== true || user.disabled) return error(403)
    // Trust claims only after Firebase accepts the exact token. Pin this app to one project.
    let claims
    try {
      claims = JSON.parse(Buffer.from(idToken.split('.')[1], 'base64url').toString())
    } catch {
      return error(401)
    }
    const now = Date.now() / 1000
    if (
      claims.sub !== user.localId ||
      claims.aud !== projectId ||
      claims.iss !== 'https://securetoken.google.com/' + projectId ||
      !Number.isFinite(claims.exp) ||
      claims.exp <= now ||
      !Number.isFinite(claims.auth_time) ||
      claims.auth_time > now + 60 ||
      claims.auth_time < Number(user.validSince || 0)
    )
      return error(401)
    const uid = user.localId
    if (!allow('user:' + uid, 24)) return error(429, 60)
    if (req.method === 'GET') return json(await records.getStudentProgress(uid))
    const body = await readBody(req)
    if (req.method === 'DELETE') {
      keys(body, ['revision'])
      check(
        body.revision === null ||
          (typeof body.revision === 'string' && /^[0-9a-f]{40}$/.test(body.revision)),
      )
      if (now - claims.auth_time > 240) return error(403)
      return json(await records.deleteStudentData(uid, body.revision))
    }
    keys(body, ['revision', 'progress'])
    check(
      body.revision === null ||
        (typeof body.revision === 'string' && /^[0-9a-f]{40}$/.test(body.revision)),
    )
    return json(await records.saveStudentProgress(uid, body))
  } catch (e) {
    return error(e.status || 503, e.retryAfter)
  }
}
