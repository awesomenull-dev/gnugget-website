// Service worker for the GoldenNugget site and the TemplateBuild web editor.
// The app shell is cached so the editor opens and works offline.

const CACHE = 'gnugget-shell-v1'
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './nugget.png',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(CORE))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE)
      const isPage = request.mode === 'navigate'

      if (isPage) {
        try {
          const fresh = await fetch(request)
          if (fresh && fresh.ok) cache.put('./index.html', fresh.clone())
          return fresh
        } catch {
          const shell = await cache.match('./index.html')
          if (shell) return shell
          throw new Error('offline')
        }
      }

      const cached = await cache.match(request, { ignoreSearch: true })
      if (cached) return cached

      const response = await fetch(request)
      if (response && response.ok) cache.put(request, response.clone())
      return response
    })(),
  )
})
