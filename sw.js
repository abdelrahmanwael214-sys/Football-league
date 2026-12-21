/* Service worker: بيخلي التطبيق يفتح من غير نت، وبيجيب النسخة الجديدة أول ما تتنزّل */
const PLH_CACHE = 'plh-shell-2026.12.21.4';
const PLH_SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(PLH_CACHE).then((c) => c.addAll(PLH_SHELL)).then(() => self.skipWaiting()).catch(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((k) => k !== PLH_CACHE).map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (e) => {
    const req = e.request;
    if (req.method !== 'GET') return;
    let url;
    try { url = new URL(req.url); } catch (err) { return; }
    if (url.origin !== self.location.origin) return;                 /* الخطوط وفايربيز بتعدي للشبكة */
    if (url.pathname.endsWith('version.json')) return;               /* فحص التحديث مايتخزنش أبداً */

    const isShell = req.mode === 'navigate' || url.pathname.endsWith('index.html') || url.pathname.endsWith('/');
    if (isShell) {
        /* الشبكة الأول: أي نشر جديد بيوصل فوراً، والكاش بس لو مفيش نت */
        e.respondWith(
            fetch(req, { cache: 'no-store' })
                .then((res) => {
                    const copy = res.clone();
                    caches.open(PLH_CACHE).then((c) => c.put('./index.html', copy)).catch(() => {});
                    return res;
                })
                .catch(() => caches.match('./index.html').then((hit) => hit || caches.match('./')))
        );
        return;
    }
    e.respondWith(
        caches.match(req).then((hit) => hit || fetch(req).then((res) => {
            const copy = res.clone();
            caches.open(PLH_CACHE).then((c) => c.put(req, copy)).catch(() => {});
            return res;
        }))
    );
});
