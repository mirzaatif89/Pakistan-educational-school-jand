const CACHE_NAME = 'pessjand-mobile-v1';
const OWNED_PREFIXES = ['pessjand-mobile-'];
const PRECACHE_URLS = ['/mobile.html', '/mobile.css?v=1', '/mobile.js?v=1', '/mobile.webmanifest', '/images/logo.png', '/mobile-school-theme.css?v=1'];

self.addEventListener('install', event => {
    event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(PRECACHE_URLS)));
    self.skipWaiting();
});
self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys.filter(key => key !== CACHE_NAME && OWNED_PREFIXES.some(prefix => key.startsWith(prefix))).map(key => caches.delete(key)));
        await self.clients.claim();
    })());
});
self.addEventListener('fetch', event => {
    const request = event.request;
    const url = new URL(request.url);
    if (request.method !== 'GET' || url.origin !== self.location.origin) return;
    // Never retain API, login/session responses, uploads, or private portal pages.
    if (/^\/(api|health|socket\.io|uploads)(\/|$)/i.test(url.pathname)) return;
    if (request.headers.has('Authorization') || request.headers.has('X-Auth-Token')) return;
    const mobileShell = /^\/(?:frontend\/)?mobile(?:\.html)?$/.test(url.pathname);
    const asset = /\.(?:js|css|png|jpe?g|webp|svg|ico|woff2?|webmanifest)$/i.test(url.pathname);
    if (!mobileShell && !asset) return;
    event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        try {
            // Refresh online, use this browser's cached static shell only when offline.
            const response = await fetch(request);
            if (response.ok && response.type === 'basic' && !/no-store/i.test(response.headers.get('Cache-Control') || '')) {
                await cache.put(request, response.clone());
            }
            return response;
        } catch (error) {
            const cached = await cache.match(request);
            if (cached) return cached;
            if (mobileShell && request.mode === 'navigate') {
                const shell = await cache.match('/mobile.html');
                if (shell) return shell;
            }
            return Response.error();
        }
    })());
});
