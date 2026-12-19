/* Service hors ligne : l'appli s'ouvre sans réseau après une première visite. Le chat (api/) n'est jamais mis en cache. */
const CACHE = 'proteodie-__BUILD__';
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(['./', './index.html'])).catch(() => {}));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('proteodie-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then((response) => {
      const copy = response.clone();
      const page = url.pathname.endsWith('/labo') || url.pathname.endsWith('/labo.html') ? './labo.html' : './index.html';
      if (response.ok) caches.open(CACHE).then((cache) => cache.put(page, copy));
      return response;
    }).catch(() => caches.match(url.pathname.endsWith('/labo') || url.pathname.endsWith('/labo.html') ? './labo.html' : './index.html')));
    return;
  }
  // Code, styles et documents : réseau d'abord (les mises à jour arrivent tout de suite), cache seulement hors connexion.
  if (/\.(mjs|js|css|txt|json|webmanifest)$/.test(url.pathname)) {
    event.respondWith(fetch(request).then((response) => {
      if (response.ok && response.type === 'basic') { const copy = response.clone(); caches.open(CACHE).then((cache) => cache.put(request, copy)); }
      return response;
    }).catch(() => caches.match(request)));
    return;
  }
  // Sons et images : réponse immédiate depuis le cache, mise à jour en arrière-plan.
  event.respondWith(caches.open(CACHE).then(async (cache) => {
    const cached = await cache.match(request);
    const network = fetch(request).then((response) => {
      if (response.ok && response.type === 'basic') cache.put(request, response.clone());
      return response;
    }).catch(() => cached);
    return cached || network;
  }));
});

// Rappel d'écoute : un toucher sur la notification ramène l'appli ouverte (ou l'ouvre) sur la protéine du moment.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data?.url || './';
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    const client = list.find((c) => new URL(c.url).origin === self.location.origin && !/\/labo/.test(new URL(c.url).pathname));
    if (client) { client.postMessage({ type: 'rappel', url }); return client.focus(); }
    return self.clients.openWindow(url);
  }));
});
