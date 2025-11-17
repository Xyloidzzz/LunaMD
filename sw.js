// LunaMD Service Worker
// catches navigation so we can do clean URLs without any server setup

const CACHE_NAME = 'lunamd-v3';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/index.css',
  '/LunaMD/bin/router.js',
  '/LunaMD/bin/markdown-parser.js',
  '/LunaMD/bin/markdown-engine.js',
  '/LunaMD/bin/code-executor.js',
  '/LunaMD/bin/route-manifest.js'
];

// install and cache everything we need
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE).catch((err) => {
        console.warn('Failed to cache some assets:', err);
      });
    })
  );
  self.skipWaiting();
});

// activate and clear out old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// intercept fetch requests
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // ignore requests from other domains
  if (url.origin !== location.origin) {
    return;
  }

  // navigation means someone's trying to go to a page
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch('/index.html').catch(() => {
        return caches.match('/index.html');
      })
    );
    return;
  }

  // markdown files get special treatment
  if (url.pathname.startsWith('/src/') && url.pathname.endsWith('.md')) {
    event.respondWith(
      fetch(request).catch(() => caches.match(request))
    );
    return;
  }

  // everything else - try network then cache
  event.respondWith(
    fetch(request).catch(() => {
      return caches.match(request);
    })
  );
});
