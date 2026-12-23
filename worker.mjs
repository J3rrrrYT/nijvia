import { api } from './api.mjs'
export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname
    if (path.startsWith('/api/'))
      return api(request, env, request.headers.get('cf-connecting-ip') || 'unknown')
    return new Response('Not found', { status: 404 })
  },
}
