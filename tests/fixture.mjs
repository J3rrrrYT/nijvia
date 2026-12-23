import { randomBytes } from 'node:crypto'
export const demo = () => ({
  FIREBASE_WEB_CONFIG: JSON.stringify({
    apiKey: 'demo-only',
    projectId: 'demo-nijvia',
    authDomain: 'demo-nijvia.firebaseapp.com',
    appId: 'demo',
  }),
  FIREBASE_PROJECT_ID: 'demo-nijvia',
  APP_ORIGIN: 'http://localhost:8080',
  DATA_REPO: 'example/nijvia-student-data',
  DATA_TOKEN: randomBytes(16).toString('hex'),
  PROGRESS_KEY: randomBytes(32).toString('base64'),
})
export function repository(env) {
  const files = new Map(),
    calls = []
  const repo = { files, calls, private: true }
  repo.request = async (url, opts) => {
    calls.push(opts.method)
    const file = files.get(url)
    if (!url.includes('/contents/'))
      return Response.json({
        private: repo.private,
        visibility: repo.private ? 'private' : 'public',
        full_name: env.DATA_REPO,
      })
    if (opts.method === 'GET') return file ? Response.json(file) : new Response(null, { status: 404 })
    const body = JSON.parse(opts.body)
    if (body.sha !== file?.sha) return new Response(null, { status: 409 })
    if (opts.method === 'DELETE') {
      files.delete(url)
      return Response.json({})
    }
    const next = { content: body.content, sha: randomBytes(20).toString('hex') }
    files.set(url, next)
    return Response.json({ content: next })
  }
  return repo
}
