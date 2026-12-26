/* Edupulse service worker: opens the saved app at once, fetches updates in the background.
   Change the number below every time you upload a new version of the app. */
const CACHE = "edupulse-v61";

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(
    ["./", "./app.html", "./manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png","css/01-main.css?v=36","css/02-crimson-editorial-theme.css?v=36","css/03-welcome-crimson-fix.css?v=36","css/04-crimson-brand-mark.css?v=36","css/05-speed.css?v=36","css/06-layout-v2.css?v=36","css/07-tabs-fit.css?v=36","js/01-core.js?v=36","js/02-part.js?v=36","js/03-speed.js?v=36","js/04-ask-edupulse.js?v=36","js/05-tabs-fit.js?v=36","css/08-edu-dash.css?v=36","css/09-declutter.css?v=36","js/06-part.js?v=36","js/07-notices.js?v=36","css/10-qa-phone.css?v=36"].map(u => new Request(u, { cache: "reload" }))
  )));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;            // never touch the AI, database or other sites
  if (u.pathname.endsWith("/sw.js")) return;
  if (u.searchParams.has("upd")) return;            // the in-app update check always goes straight to the network

  // The app itself: open the saved copy at once, refresh it in the background for next time
  if (r.mode === "navigate" && u.pathname.endsWith("/app.html")) {
    const net = fetch(r.url, { cache: "no-cache" }).then(async res => {
            return res;
    });
    e.waitUntil(net.catch(() => {}));
    e.respondWith(
      caches.open(CACHE).then(c => c.match("./app.html")).then(m => m || net)
        .catch(() => new Response("You are offline and the app is not saved on this phone yet.", { status: 503 }))
    );
    return;
  }

  // Other pages (install page): network first , cached copy only when offline
  if (r.mode === "navigate" || r.destination === "document") {
    e.respondWith(
      fetch(r, { cache: "no-store" }).then(res => {
        if (res && res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)).catch(() => {}); }
        return res;
      }).catch(() =>
        caches.match(r, { ignoreSearch: true }).then(m => m || caches.match(r.url.indexOf("app.html") > -1 ? "./app.html" : "./")).then(m => m || new Response("You are offline and the app is not saved on this phone yet.", { status: 503 }))
      )
    );
    return;
  }

  // Icons and other files: use the saved copy, refresh it in the background
  e.respondWith(
    caches.match(r).then(m => {
      const net = fetch(r).then(res => {
        if (res && res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)).catch(() => {}); }
        return res;
      }).catch(() => m);
      return m || net;
    })
  );
});

// Tapping a notification opens the app
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true })
    .then(l => { const c = l.find(x => x.url.includes("app.html")); return c ? c.focus() : self.clients.openWindow("./app.html"); }));
});
