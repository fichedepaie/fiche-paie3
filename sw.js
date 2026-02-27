const CACHE_NAME = 'fiche-paie-v1';
const FILES_TO_CACHE = [
    './',
    './index.html'
];

// Installazione: mette in cache i file
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            console.log('✅ Cache aperta');
            return cache.addAll(FILES_TO_CACHE);
        })
    );
    self.skipWaiting();
});

// Attivazione: elimina cache vecchie
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys.filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            );
        })
    );
    self.clients.claim();
});

// Fetch: serve dalla cache, fallback alla rete
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request).then(cached => {
            if (cached) return cached;
            return fetch(event.request).then(response => {
                // Metti in cache la nuova risposta
                const clone = response.clone();
                caches.open(CACHE_NAME).then(cache => {
                    cache.put(event.request, clone);
                });
                return response;
            }).catch(() => {
                // Se offline e non in cache, serve index.html
                return caches.match('./index.html');
            });
        })
    );
});
