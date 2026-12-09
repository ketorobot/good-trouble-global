const CACHE = 'dirty-doggies-conference-v1';
const HOME = '/demo/dirty-doggies';
const FILES = [
  HOME, '/demo/doggies.css?v=conference1', '/demo/doggies-coiny.ttf',
  '/demo/doggies-outfit.ttf', '/demo/doggies-puppy.webp', '/demo/doggies.webmanifest',
  '/demo/doggies-install.js', ...[180, 192, 512].map(size => '/demo/doggies-icon-' + size + '.png')
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map(path => new Request(path, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith('dirty-doggies-conference-') && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  const home = event.request.mode === 'navigate' && [HOME, HOME + '.html', HOME + '/'].includes(url.pathname);
  const key = home ? HOME : url.pathname + url.search;
  if (!FILES.includes(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(key)) || fetch(event.request);
  })());
});
