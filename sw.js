/* 홈 화면 아이콘으로 열 때 빠르게 뜨도록: 글꼴과 사진은 한 번만 받고(그림을 바꾸면 V를 올린다), 나머지는 새것 우선·끊기면 보관본 */
const V = 'hb-10', ROOT = new URL(self.registration.scope).pathname;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^hb-\d+$/.test(x) && x !== V).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(ROOT) || u.pathname.startsWith(ROOT + 'api/')) return;
  const path = u.pathname.slice(ROOT.length); if (/\/x\//.test(path)) return; // 출력용 큰 사진은 보관하지 않는다
  const keep = r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; };
  e.respondWith(/^(fonts|photos|props|scenes)\//.test(path) ? caches.match(e.request).then(r => r || fetch(e.request).then(keep)) : fetch(e.request).then(keep).catch(() => caches.match(e.request).then(r => r || caches.match(ROOT))));
});
