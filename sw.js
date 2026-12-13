// 電波がなくても開けるように、画面を取っておく。先にネットを見て、つながらない・遅い（3秒）ときは取っておいたものを出す。
const CACHE = "tasktown-c253dba73f", SHELL = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("tasktown-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  const net = fetch(e.request.url, { cache: "no-cache" }).then(async res => {
    if (res.ok) { const copy = res.clone(); await (await caches.open(CACHE)).put(e.request.url, copy); }
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  const kept = () => caches.match(e.request.url, { ignoreSearch: true });
  const slow = new Promise(ok => setTimeout(ok, 3000)).then(kept);
  e.respondWith(Promise.race([net, slow.then(r => r || net)]).catch(async () => (await kept()) || Response.error()));
});
