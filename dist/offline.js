// Cache only the public learning shell. Never cache API requests, auth or learner data.
const version = 'nijvia-ASSET_VERSION'
const files = ASSET_FILES
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version)
      await cache.addAll(files)
      await self.skipWaiting()
    })(),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith('nijvia-') && key !== version) await caches.delete(key)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (event) => {
  const req = event.request,
    url = new URL(req.url)
  if (
    req.method !== 'GET' ||
    url.origin !== location.origin ||
    !files.includes(url.pathname) ||
    url.search
  )
    return
  event.respondWith(
    (async () => {
      const cached = await (await caches.open(version)).match(req)
      if (!url.pathname.endsWith('.js') && req.mode !== 'navigate' && cached) return cached
      try {
        return await fetch(req)
      } catch {
        return cached || Response.error()
      }
    })(),
  )
})
