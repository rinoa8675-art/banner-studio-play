/* 저장소. 화면 코드는 HB.store 만 쓰고, 실제 저장 위치는 세 가지 중 하나로 자동 선택된다.
   api  : 실운영 서버(/api)   db : Claude 미리보기 링크의 공유 저장소   local : 이 브라우저
   github.io 에서 열면 시험 모드(HB.trial): 가입하지 않아도 '체험' 손님으로 바로 쓰고, 가입·로그인·비밀번호 찾기도 해 볼 수 있다. 저장은 그 기기 안에만 남는다 */
'use strict';
(() => {
const now = () => Date.now(), uid = HB.newId, clone = x => JSON.parse(JSON.stringify(x));
const ls = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('hb.' + k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('hb.' + k, JSON.stringify(v)); return true; } catch { return false; } }, del: k => { try { localStorage.removeItem('hb.' + k); } catch {} } };
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
/* 비밀번호는 기기에서 한 번 늘려 섞은 뒤에만 내보낸다 */
const stretch = async (nick, pw) => { const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(pw), 'PBKDF2', false, ['deriveBits']); return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('hb|' + nick.toLowerCase()), iterations: 120000 }, k, 256)); };
const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
class Err extends Error {}
const SHOP0 = { name: '', addr: '', tel: '', hours: '', kakao: '', site: '', bleed: 0, note: '' };
const STATUS = { new: '접수', work: '시안 작업 중', proof: '시안 확인 요청', fix: '수정 요청', ok: '인쇄 승인', done: '출력 완료', cancel: '취소' };

/* ---------- 문서 저장소 공통(db/local) ---------- */
const GUEST = { id: 'guest', nick: '체험' };
const docStore = be => {
  let me = ls.get('me', null), admin = ls.get('admin', false);
  const need = () => { if (!me) throw new Err('로그인이 필요합니다'); return me; }, out = () => { if (HB.trial) { me = { ...GUEST }; ls.set('me', me); } else { me = null; ls.del('me'); } };
  const nid = async n => 'u' + (await sha('nick|' + n.toLowerCase())).slice(0, 24);
  const push = async (id, ev, patch = {}) => { const r = await be.get('requests', id); if (!r) throw new Err('요청을 찾을 수 없습니다'); const q = clone(r); q.log = [...(q.log || []), { t: now(), ...ev }].slice(-120); Object.assign(q, patch, { at: now() }); await be.put('requests', id, q); return q; };
  return {
    kind: be.kind, STATUS,
    me: () => me, isAdmin: () => admin,
    async signup(nick, pw) { const id = await nid(nick); if (await be.get('members', id)) throw new Err('이미 쓰고 있는 별명입니다. 다른 별명을 적어 주세요'); const salt = uid() + uid(), h = await sha(salt + await stretch(nick, pw)), code = HBClean.newCode(); await be.put('members', id, { nick, salt, h, rh: await sha(salt + HBClean.normCode(code)), at: now() }); me = { id, nick }; ls.set('me', me); return { code }; },
    async recover(nick, code, pw) { const id = await nid(nick), m = await be.get('members', id); if (!m || !m.rh || m.rh !== await sha(m.salt + HBClean.normCode(code))) throw new Err('별명 또는 복구 코드가 맞지 않습니다'); const salt = uid() + uid(), c = HBClean.newCode(); await be.put('members', id, { ...clone(m), salt, h: await sha(salt + await stretch(m.nick, pw)), rh: await sha(salt + HBClean.normCode(c)) }); me = { id, nick: m.nick }; ls.set('me', me); return { code: c }; },
    async newCode(pw) { need(); const m = await be.get('members', me.id); if (!m || m.h !== await sha(m.salt + await stretch(m.nick, pw))) throw new Err('비밀번호가 맞지 않습니다'); const code = HBClean.newCode(); await be.put('members', me.id, { ...clone(m), rh: await sha(m.salt + HBClean.normCode(code)) }); return { code }; },
    async news() { need(); const L = (await be.list('requests', 'uid', me.id)).sort((a, b) => b.at - a.at); let last = null; for (const r of L) if (last = HBClean.news(r, (r.log || []).at(-1))) break; return { n: L.filter(r => r.st === 'proof').length, last }; },
    async login(nick, pw) { const id = await nid(nick), m = await be.get('members', id); if (!m || m.h !== await sha(m.salt + await stretch(m.nick, pw))) throw new Err('별명 또는 비밀번호가 맞지 않습니다'); me = { id, nick: m.nick }; ls.set('me', me); return me; },
    async logout() { out(); },
    async changePw(a, b) { need(); const m = await be.get('members', me.id); if (!m || m.h !== await sha(m.salt + await stretch(m.nick, a))) throw new Err('지금 비밀번호가 맞지 않습니다'); await be.put('members', me.id, { ...clone(m), h: await sha(m.salt + await stretch(m.nick, b)) }); },
    async leave(a) { need(); const m = await be.get('members', me.id); if (!m || m.h !== await sha(m.salt + await stretch(m.nick, a))) throw new Err('비밀번호가 맞지 않습니다'); for (const d of await be.list('designs', 'uid', me.id)) await be.del('designs', d.id); for (const r of await be.list('requests', 'uid', me.id)) await be.put('requests', r.id, { ...clone(r), nick: '탈퇴한 손님', contact: '', uid: 'gone' }); await be.del('members', me.id); out(); },
    async adminLogin() { admin = true; ls.set('admin', true); return true; }, async adminLogout() { admin = false; ls.set('admin', false); },
    async designs() { need(); return (await be.list('designs', 'uid', me.id)).sort((a, b) => b.at - a.at); },
    async saveDesign(D) { need(); const old = await be.get('designs', D.id); await be.put('designs', D.id, { id: D.id, uid: me.id, name: D.name, at: now(), made: old?.made || now(), d: clone(D) }); },
    async delDesign(id) { need(); await be.del('designs', id); },
    async requests() { need(); return (await be.list('requests', 'uid', me.id)).sort((a, b) => b.at - a.at); },
    async request(id) { const r = await be.get('requests', id); if (!r || (!admin && r.uid !== me?.id)) throw new Err('요청을 찾을 수 없습니다'); return r; },
    async createRequest(q) { need(); const n = (await be.list('requests')).reduce((m, r) => Math.max(m, r.no || 0), 100) + 1, r = { id: uid(), no: n, uid: me.id, nick: me.nick, st: 'new', made: now(), at: now(), ...clone(q), log: [{ t: now(), by: 'c', k: 'new', x: q.memo || '' }] }; await be.put('requests', r.id, r); return r; },
    async act(id, a, x = '', n = null) { need(); const r = await this.request(id), M = { ok: ['ok', '인쇄 승인'], fix: ['fix', '수정 요청'], cancel: ['cancel', '요청 취소'], msg: [r.st, ''] }[a]; if (!M) throw new Err('할 수 없는 작업입니다'); const L = r.proofs || []; return push(id, { by: 'c', k: a, x, ...(n && n.length ? { n, pv: L.length ? L[L.length - 1].v : 1 } : {}) }, { st: M[0] }); },
    async allRequests() { const L = (await be.list('requests')).sort((a, b) => b.at - a.at); for (const r of L) if (r.contact && ['done', 'cancel'].includes(r.st) && now() - r.at > 90 * 864e5) { const q = clone(r); q.contact = ''; await be.put('requests', r.id, q); r.contact = ''; } return L; },
    async shopAct(id, st, x = '', proof = null) { const r = await be.get('requests', id), patch = { st }; if (proof) { patch.proofs = [...(r.proofs || []), { v: (r.proofs || []).length + 2, t: now(), d: clone(proof), x }].slice(-5); } return push(id, { by: 's', k: proof ? 'proof' : r.st === st && x ? 'msg' : 'st', st, x }, patch); },
    async poll() { const L = await be.list('requests'); return { last: L.reduce((m, r) => Math.max(m, r.at || 0), 0), todo: L.filter(r => ['new', 'fix', 'ok'].includes(r.st)).length, no: L.reduce((m, r) => Math.max(m, r.no || 0), 0) }; },
    async delRequest(id) { await be.del('requests', id); },
    async shop() { return { ...SHOP0, ...(await be.get('settings', 'shop') || {}) }; }, async saveShop(s) { await be.put('settings', 'shop', clone(s)); },
    async upload(dataUrl) { return be.upload(dataUrl); }, async image(id) { return be.image(id); }
  };
};
const localBE = () => { const box = c => ls.get('c.' + c, {}), save = (c, b) => { if (!ls.set('c.' + c, b)) throw new Err('이 브라우저의 저장 공간이 가득 찼습니다. 오래된 디자인을 지워 주세요'); };
  return { kind: 'local', async get(c, id) { return box(c)[id] || null; }, async put(c, id, v) { const b = box(c); b[id] = v; save(c, b); }, async del(c, id) { const b = box(c); delete b[id]; save(c, b); }, async list(c, f, v) { return Object.values(box(c)).filter(x => !f || x[f] === v); },
    async upload(u) { const id = 'f' + uid(); if (!ls.set('f.' + id, u)) throw new Err('사진이 커서 저장하지 못했습니다'); return id; }, async image(id) { return ls.get('f.' + id, null); } }; };
/* 시험 모드 저장: 사진까지 넉넉히 담기도록 IndexedDB 를 쓰고, 막힌 브라우저에서는 localStorage 를 쓴다 */
const idbBE = async () => { const db = await new Promise((ok, no) => { const r = indexedDB.open('hb-banner-trial', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = no; }), run = (m, f) => new Promise((ok, no) => { const t = db.transaction('kv', m), q = f(t.objectStore('kv')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(new Err('이 기기의 저장 공간이 가득 찼습니다. 오래된 디자인을 지워 주세요')); });
  return { kind: 'local', async get(c, id) { return await run('readonly', s => s.get(c + '/' + id)) || null; }, async put(c, id, v) { await run('readwrite', s => s.put(clone(v), c + '/' + id)); }, async del(c, id) { await run('readwrite', s => s.delete(c + '/' + id)); }, async list(c, f, v) { return (await run('readonly', s => s.getAll(IDBKeyRange.bound(c + '/', c + '/\uffff')))).filter(x => !f || x[f] === v); },
    async upload(u) { const id = 'f' + uid(); await run('readwrite', s => s.put(u, 'files/' + id)); return id; }, async image(id) { return await run('readonly', s => s.get('files/' + id)) || null; } }; };
const toBlob = u => { const [h, b] = u.split(','), s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: /:(.*?);/.exec(h)[1] }); };
const blobUrl = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
const say = e => { const m = { quota_exceeded: '저장 공간이 가득 찼습니다', resource_exhausted: '잠시 뒤 다시 눌러 주세요', invalid_argument: '저장 권한이 없거나 내용이 너무 큽니다' }[e?.code]; throw new Err(m || '저장소에 연결하지 못했습니다. 잠시 뒤 다시 해 주세요'); };
const dbBE = (db, assets) => ({ kind: 'db', async get(c, id) { try { const s = await db.doc(c + '/' + id).get(); return s.exists ? s.data() : null; } catch (e) { say(e); } }, async put(c, id, v) { try { await db.doc(c + '/' + id).set(clone(v)); } catch (e) { say(e); } }, async del(c, id) { try { await db.doc(c + '/' + id).delete(); } catch (e) { say(e); } },
  async list(c, f, v) { try { let q = db.collection(c); if (f) q = q.where(f, '==', v); return (await q.get()).docs.map(d => d.data()); } catch (e) { say(e); } },
  async upload(u) { if (!assets) throw new Err('이 화면에서는 사진을 저장할 수 없습니다'); try { return (await assets.upload(toBlob(u))).id; } catch (e) { throw new Err('사진을 올리지 못했습니다'); } }, async image(id) { try { const r = await fetch('/_blob/' + id); return r.ok ? await blobUrl(await r.blob()) : null; } catch { return '/_blob/' + id; } } });

/* ---------- 실운영 서버 ---------- */
const apiStore = cfg => {
  let me = cfg.me, admin = cfg.admin; const call = async (m, p, b) => { let r; try { r = await fetch('/api/' + p, { method: m, headers: { 'content-type': 'application/json', 'x-hb': '1' }, body: b ? JSON.stringify(b) : undefined, credentials: 'same-origin' }); } catch { throw new Err('인터넷 연결을 확인해 주세요'); } const j = await r.json().catch(() => ({})); if (!r.ok) { if (r.status === 401) { me = null; } throw new Err(j.error || '잠시 뒤 다시 해 주세요'); } return j; };
  return { kind: 'api', STATUS, me: () => me, isAdmin: () => admin, shut: !!cfg.shut, async demoReset() { await call('POST', 'admin/demo'); },
    async signup(n, p) { const j = await call('POST', 'signup', { nick: n, key: await stretch(n, p) }); me = j.me; return { code: j.code }; }, async recover(n, code, p) { const j = await call('POST', 'recover', { nick: n, code, next: await stretch(n, p) }); me = j.me; return { code: j.code }; }, async newCode(p) { return call('POST', 'me/code', { key: await stretch(me.nick, p) }); },
    async news() { return call('GET', 'news'); }, async pushKey() { return (await call('GET', 'push')).key; }, async pushOn(url) { await call('POST', 'push', { url }); }, async pushOff(url) { await call('POST', 'push/off', { url }); }, async shopPush(url, k = '') { await call('POST', 'admin/push' + (k && '/' + k), { url }); },
    async login(n, p) { me = (await call('POST', 'login', { nick: n, key: await stretch(n, p) })).me; if (me.demo) admin = me.boss; return me; }, async logout() { await call('POST', 'logout'); me = null; admin = false; },
    async adminLogin(p) { await call('POST', 'admin/login', { pw: p }); return admin = true; }, async adminLogout() { if (me && me.boss) return this.logout(); await call('POST', 'admin/logout'); admin = false; },
    async designs() { return (await call('GET', 'designs')).list; }, async saveDesign(D) { await call('PUT', 'designs/' + D.id, { name: D.name, d: D }); }, async delDesign(id) { await call('DELETE', 'designs/' + id); },
    async requests() { return (await call('GET', 'requests')).list; }, async request(id) { return (await call('GET', 'requests/' + id)).r; }, async createRequest(q) { return (await call('POST', 'requests', q)).r; }, async act(id, a, x = '', n = null) { return (await call('POST', `requests/${id}/act`, { a, x, n })).r; }, async changePw(a, b) { await call('POST', 'me/password', { key: await stretch(me.nick, a), next: await stretch(me.nick, b) }); }, async leave(a) { await call('POST', 'me/leave', { key: await stretch(me.nick, a) }); me = null; },
    async allRequests() { return (await call('GET', 'admin/requests')).list; }, async poll() { return call('GET', 'admin/poll'); }, async shopAct(id, st, x = '', proof = null) { return (await call('POST', `admin/requests/${id}`, { st, x, proof })).r; }, async delRequest(id) { await call('DELETE', 'admin/requests/' + id); }, async resetPw(nick, pw) { await call('POST', 'admin/reset', { nick, key: await stretch(nick, pw) }); },
    async shop() { return { ...SHOP0, ...(await call('GET', 'shop')).shop }; }, async saveShop(s) { await call('PUT', 'admin/shop', s); },
    async upload(u) { const r = await fetch('/api/files', { method: 'POST', headers: { 'x-hb': '1', 'content-type': toBlob(u).type }, body: toBlob(u) }), j = await r.json().catch(() => ({})); if (!r.ok) throw new Err(j.error || '사진을 올리지 못했습니다'); return j.id; }, async image(id) { const r = await fetch('/api/files/' + id); return r.ok ? blobUrl(await r.blob()) : null; } };
};
const safe = s => { const { design, stored } = HBClean, one = f => async (...a) => stored(await f.apply(s, a)), many = f => async (...a) => (await f.apply(s, a)).map(stored).filter(Boolean); const ds = s.designs; s.designs = async () => (await ds.call(s)).filter(x => HBClean.K(x.id)).map(x => ({ id: x.id, name: HBClean.Sx(x.name, 60), at: +x.at || 0, d: design(x.d) })).filter(x => x.d); for (const k of ['request', 'createRequest', 'act', 'shopAct']) s[k] = one(s[k]); for (const k of ['requests', 'allRequests']) s[k] = many(s[k]); return s; };
HB.ls = ls; HB.Err = Err; HB.STATUS = STATUS;
HB.trial = /\.github\.io$/.test(location.hostname) || /[?&]trial\b/.test(location.search);
HB.storeReady = (async () => {
  if (HB.trial) { const be = await idbBE().catch(localBE), m = ls.get('me', null); if (!m || !await be.get('members', m.id).catch(() => null)) ls.set('me', GUEST); return HB.store = safe(docStore(be)); }
  if (window.claude?.use) { const t = new Promise(r => setTimeout(() => r(null), 9000)), db = await Promise.race([claude.use('db').catch(() => null), t]); if (db) { const as = await Promise.race([claude.use('assets').catch(() => null), new Promise(r => setTimeout(() => r(null), 3000))]); return HB.store = safe(docStore(dbBE(db, as))); } return HB.store = safe(docStore(localBE())); }
  try { const r = await fetch('/api/hello', { headers: { 'x-hb': '1' } }); if (r.ok && /json/.test(r.headers.get('content-type') || '')) return HB.store = safe(apiStore(await r.json())); } catch {}
  return HB.store = safe(docStore(localBE()));
})();
})();
