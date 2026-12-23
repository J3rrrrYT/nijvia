import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { api } from './api.mjs'
import { headers } from './headers.mjs'
const mime = {
  js: 'text/javascript',
  css: 'text/css',
  html: 'text/html',
  wasm: 'application/wasm',
  png: 'image/png',
  woff2: 'font/woff2',
  txt: 'text/plain',
}
const port = Number(process.env.PORT || 8080)
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost:' + port)
    const path = url.pathname
    if (path.startsWith('/api/')) {
      const request = new Request(url, {
        headers: req.headers,
        method: req.method,
        ...(['PUT', 'DELETE'].includes(req.method) ? { body: req, duplex: 'half' } : {}),
      })
      const out = await api(request, process.env, req.socket.remoteAddress)
      res.writeHead(out.status, Object.fromEntries(out.headers))
      res.end(await out.text())
      return
    }
    const file = path === '/' ? 'index.html' : path.slice(1)
    if (!/^[a-zA-Z0-9_-]+\.(html|js|css|wasm|png|woff2|txt)$/.test(file)) throw Error()
    const bytes = await readFile(new URL('./.build/' + file, import.meta.url))
    res.writeHead(200, { ...headers(path), 'Content-Type': mime[file.split('.').pop()] })
    res.end(bytes)
  } catch {
    res.writeHead(404)
    res.end()
  }
}).listen(port, process.env.HOST || '127.0.0.1', () => console.log('nijvia. http://localhost:' + port))
