const CACHE_NAME = 'airesume-v3';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json'
];

// Install - cache static assets and activate immediately
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch(() => {
        console.log('SW: Some static assets failed to cache, continuing...');
      });
    })
  );
  self.skipWaiting();
});

// Activate - clean old caches and take control immediately
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

// Fetch handler - SPA navigation + caching
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  
  // NEVER intercept API calls, POST/PUT/DELETE, or cross-origin
  if (event.request.method !== 'GET') return;
  if (url.pathname.startsWith('/api')) return;
  if (event.request.url.includes('onrender.com/api')) return;
  if (event.request.url.includes('airesume-backend')) return;
  if (url.origin !== self.location.origin) return;
  
  // SPA Navigation: For page navigations (refresh, direct URL), 
  // ALWAYS serve index.html so React Router handles routing
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch('/index.html')
        .then((response) => {
          // Cache the fresh index.html
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put('/index.html', clone));
          return response;
        })
        .catch(() => {
          // Offline: serve cached index.html
          return caches.match('/index.html').then(cached => {
            return cached || new Response('Offline - please check your connection', {
              status: 503,
              headers: { 'Content-Type': 'text/html' }
            });
          });
        })
    );
    return;
  }
  
  // Static assets: network first, cache fallback
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.status === 200 && response.type === 'basic') {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return response;
      })
      .catch(() => {
        return caches.match(event.request).then((cachedResponse) => {
          return cachedResponse || new Response('Offline', { status: 503 });
        });
      })
  );
});
  );
});
