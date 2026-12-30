// Bortom korgen – gör att spelet fungerar utan nät. Skapas av verktyg/uppdatera.py, ändra inte här.
// Varje version hämtas hel och kontrolleras mot sina kontrollsummor innan den får ta över, så att gamla och nya filer aldrig blandas.
const NAMN = 'bortom-korgen-', V = NAMN + '/*VERSION*/', FILER = /*FILER*/;
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(V);
  await Promise.all(FILER.map(async ([url, summa]) => {
    const har = url !== './' && await caches.match(url); if (har) return c.put(url, har); // oförändrade filer behöver inte hämtas igen
    const r = await fetch(new Request(url, { cache: 'reload', integrity: summa })); if (!r.ok) throw new Error(url); await c.put(url, r);
  }));
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(NAMN) && k !== V) await caches.delete(k); // adressen delas med andra sidor, så bara spelets egna rörs
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'byt') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const sida = e.request.mode === 'navigate' && /\/(index\.html)?$/.test(u.pathname);
  e.respondWith((async () => { const c = await caches.open(V), r = await c.match(sida ? './' : e.request); return r || fetch(e.request); })());
});
