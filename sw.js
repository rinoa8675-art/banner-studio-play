/* 홈 화면 아이콘으로 열 때 빠르게 뜨도록: 글꼴과 사진은 한 번만 받고(그림을 바꾸면 V를 올린다), 나머지는 새것 우선·끊기면 보관본 */
const V = 'hb-11', ROOT = new URL(self.registration.scope).pathname;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^hb-\d+$/.test(x) && x !== V).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(ROOT) || u.pathname.startsWith(ROOT + 'api/')) return;
  const path = u.pathname.slice(ROOT.length); if (/\/x\//.test(path)) return; // 출력용 큰 사진은 보관하지 않는다
  const keep = r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; };
  e.respondWith(/^(fonts|photos|props|scenes)\//.test(path) ? caches.match(e.request).then(r => r || fetch(e.request).then(keep)) : fetch(e.request).then(keep).catch(() => caches.match(e.request).then(r => r || caches.match(ROOT))));
});

/* 시안 도착 알림: 서버에서는 신호만 오고, 문구는 로그인된 이 기기가 직접 물어본다. 열려 있는 화면은 바로 새로 고치게 알린다 */
importScripts('js/shop.js');
const wins = () => clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l.filter(c => new URL(c.url).pathname.startsWith(ROOT)));
self.addEventListener('push', e => e.waitUntil((async () => {
  const shop = !!await caches.match('/hb-shop').catch(() => 0); let l = null, test = false; // 작업실 알림을 켠 기기인지는 app.js 의 pushSync 가 적어 둔다
  try { const r = await fetch(ROOT + (shop ? 'api/admin/news' : 'api/news'), { credentials: 'same-origin' }); if (r.ok) ({ last: l, test } = await r.json()); } catch {}
  for (const c of await wins()) c.postMessage({ news: 1 });
  await self.registration.showNotification(SHOP.name, { body: test ? '알림이 켜졌습니다. 새 주문이 오면 이렇게 알려 드립니다' : l ? l.text : shop ? '작업실에 새 소식이 있습니다' : '보내신 요청에 새 소식이 있습니다', icon: ROOT + 'icons/icon-192.png', tag: l ? 'req-' + l.id : 'news', renotify: true, data: l ? (shop ? 'job-' : 'req-') + l.id : shop ? 'studio' : 'box' });
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); const go = e.notification.data || 'box'; e.waitUntil(wins().then(async l => { if (!l.length) return clients.openWindow(ROOT + '#' + go); await l[0].focus().catch(() => 0); l[0].postMessage({ go }); })); });
