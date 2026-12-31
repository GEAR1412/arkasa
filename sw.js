const VERSION="a5de447a7b0b3ab8",FILES=["apache-license.txt","apple.png","assets/cloud-C67h3Z5j.js","assets/hero-3E6pBfId.webp","assets/index-BpX8LAjZ.js","assets/index-DI7d2ymf.css","assets/resources-C0bnugnz.js","assets/resources-CfSmUeaK.css","config.json","icon192.png","icon512.png","index.html","licenses.txt","manifest.webmanifest","maps/Aberration.webp","maps/Astraeos.webp","maps/Dragontopia.webp","maps/Extinction.webp","maps/GenesisLand.webp","maps/GenesisOcean.webp","maps/LostColony.webp","maps/Ragnarok.webp","maps/ScorchedEarth.webp","maps/TheCenter.webp","maps/TheIsland.webp","maps/Valguero.webp","mark.svg","maskable.png","plate.webp","plate112.webp","plate12.webp","plate132.webp","plate152.webp","plate172.webp","plate192.webp","plate212.webp","plate32.webp","plate52.webp","plate72.webp","plate92.webp","resources/Aberration-0695017787a2.bin","resources/Astraeos-c879dd95b18e.bin","resources/Dragontopia-47e64106852b.bin","resources/Extinction-b8d9b538c129.bin","resources/GenesisLand-445004f11913.bin","resources/GenesisOcean-b66608f4ab5b.bin","resources/LostColony-4e53b2b7a8ce.bin","resources/Ragnarok-4346faa33c83.bin","resources/ScorchedEarth-1f33d4072ac4.bin","resources/TheCenter-532fc576d235.bin","resources/TheIsland-da12822e65ef.bin","resources/Valguero-dc0b4881e9ed.bin"];
const prefix = 'arkasa-' + self.registration.scope + '-',
  name = prefix + VERSION
self.addEventListener('install', (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(name)
      const remaining = FILES.slice()
      await Promise.all(
        Array.from({ length: 6 }, async () => {
          while (remaining.length) {
            const path = remaining.shift()
            const res = await fetch(path, { cache: 'reload' })
            if (!res.ok) throw Error(path)
            await cache.put(path, res)
          }
        }),
      )
    })(),
  ),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith(prefix) && k !== name) await caches.delete(k)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('message', (e) => {
  if (e.data === 'apply') self.skipWaiting()
})
self.addEventListener('fetch', (e) => {
  const req = e.request,
    url = new URL(req.url)
  if (req.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return
  const path =
    decodeURIComponent(url.pathname.slice(new URL(self.registration.scope).pathname.length)) ||
    'index.html'
  if (!FILES.includes(path)) return
  if (path === 'config.json') {
    e.respondWith(
      (async () => {
        const cache = await caches.open(name)
        try {
          const res = await fetch(req, { cache: 'no-cache' })
          if (res.ok) {
            await res.clone().json()
            await cache.put(path, res.clone())
            return res
          }
        } catch {}
        return cache.match(path)
      })(),
    )
    return
  }
  e.respondWith(caches.open(name).then(async (c) => (await c.match(path)) || fetch(req)))
})
