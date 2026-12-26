/* PLH service worker — Web Push only. No caching, no offline shell: the app keeps its own update flow. */
self.addEventListener("install", (e) => { self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(self.clients.claim()); });

self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) { data = { body: (event.data && event.data.text && event.data.text()) || "" }; }
  const title = data.title || "دوري المحترفين";
  const body = data.body || "";
  const sec = data.sec || "notifsSec";
  event.waitUntil(self.registration.showNotification(title, {
    body: body,
    icon: "coach_avatar.png",
    badge: "coach_avatar_small.png",
    dir: "rtl",
    lang: "ar",
    tag: data.tag || ("plh-" + Date.now()),
    data: { sec: sec, url: data.url || "" }
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const sec = (event.notification.data && event.notification.data.sec) || "notifsSec";
  const url = (event.notification.data && event.notification.data.url) || "";
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) {
      try {
        if (c.url && c.url.indexOf("index.html") >= 0) {
          await c.focus();
          c.postMessage({ type: "plh-open", sec: sec });
          return;
        }
      } catch (e) {}
    }
    try { await self.clients.openWindow(url || ("index.html#sec=" + sec)); } catch (e) {}
  })());
});
