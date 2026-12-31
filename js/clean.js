/* 디자인 자료 검증. 브라우저와 서버가 같은 규칙을 쓴다: 정해진 항목·숫자·색만 남기고 나머지는 버린다. */
'use strict';
(() => {
const N = (v, d = 0, lo = -2e5, hi = 2e5) => { v = typeof v === 'number' ? v : NaN; return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
const Sx = (v, n = 200) => typeof v === 'string' ? v.slice(0, n) : '', C = (v, d = '#000000') => /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : d, K = (v, d = '') => /^[A-Za-z0-9_-]{1,64}$/.test(v) ? v : d;
const Kp = (v, d = '') => /^[pc]:[a-z0-9_]{1,40}$/.test(v) ? v : K(v, d);
const grad = (g, alpha) => { if (!g || typeof g !== 'object' || !Array.isArray(g.s)) return null; const s = g.s.slice(0, 8).filter(Array.isArray).map(q => alpha === 2 ? [N(q[0], 0, 0, 1), N(q[1], 1, 0, 1)] : alpha ? [N(q[0], 0, 0, 1), C(q[1]), N(q[2], 1, 0, 1)] : [N(q[0], 0, 0, 1), C(q[1])]); if (s.length < 2) return null; return g.r ? { r: 1, x: N(g.x, .5, -2, 3), y: N(g.y, .5, -2, 3), k: N(g.k, .7, .05, 4), s } : { a: N(g.a, 0, -360, 360), s }; };
/* 벡터 그림 조각의 그라데이션 */
const pgrad = g => { if (!g || typeof g !== 'object' || !Array.isArray(g.s)) return null; const s = g.s.slice(0, 8).filter(Array.isArray).map(q => [N(q[0], 0, 0, 1), C(q[1])]), P = p => Array.isArray(p) ? [N(p[0]), N(p[1])] : [0, 0]; if (s.length < 2) return null; return g.r ? { r: 1, c: P(g.c), R: N(g.R, 1, .01), s } : { p: P(g.p), q: P(g.q), s }; };
const obj = o => {
  if (!o || typeof o !== 'object' || !['t', 'r', 'e', 's', 'v', 'q', 'i'].includes(o.t)) return null;
  const r = { t: o.t, x: N(o.x), y: N(o.y), w: N(o.w, 1, .01), h: N(o.h, 1, .01) };
  if (o.r) r.r = N(o.r, 0, -360, 360); if (o.lk) r.lk = 1; if (o.hide) r.hide = 1; if (o.role) r.role = K(o.role);
  if (o.c !== undefined) r.c = C(o.c); if (o.sw) { r.sw = N(o.sw, 0, 0, 5000); r.sc = C(o.sc); } if (o.sw2) { r.sw2 = N(o.sw2, 0, 0, 5000); r.sc2 = C(o.sc2); } if (o.rx) r.rx = N(o.rx, 0, 0);
  { const g = o.t !== 'i' && grad(o.g); if (g) r.g = g; }
  if (o.t === 't') { r.text = Sx(o.text, 400) || ' '; r.f = K(o.f, 'gothick'); r.s = N(o.s, 10, .1, 20000); r.al = ['l', 'c', 'r'].includes(o.al) ? o.al : 'c'; r.c = C(o.c); if (o.sx) r.sx = N(o.sx, 1, .1, 5); if (o.ls) r.ls = N(o.ls, 0, -1, 5); if (o.lh) r.lh = N(o.lh, 1.2, .5, 5); if (o.sk) r.sk = N(o.sk, 0, -45, 45); if (o.sh) r.sh = { x: N(o.sh.x), y: N(o.sh.y), c: C(o.sh.c) }; }
  else if (o.t === 's') r.k = K(o.k);
  else if (o.t === 'v') { if (o.fx) r.fx = 1; if (o.k) { r.k = K(o.k); if (o.cm && typeof o.cm === 'object') { r.cm = {}; for (const [a, b] of Object.entries(o.cm).slice(0, 24)) if (/^#[0-9a-f]{6}$/i.test(a)) r.cm[a] = C(b); } } else { if (!Array.isArray(o.vb) || !Array.isArray(o.p)) return null; r.vb = [N(o.vb[0], 1, .01), N(o.vb[1], 1, .01)]; r.p = o.p.slice(0, 600).filter(p => Array.isArray(p) && typeof p[1] === 'string' && p[1].length < 60000 && /^[MLCZ0-9 .-]*$/.test(p[1])).map(p => { const g = pgrad(p[3]); return g ? [C(p[0]), p[1], p[2] ? 1 : 0, g] : p[2] ? [C(p[0]), p[1], 1] : [C(p[0]), p[1]]; }); } }
  else if (o.t === 'q') { r.n = Math.round(N(o.n, 21, 21, 177)); r.b = Sx(o.b, 31329).replace(/[^01]/g, ''); if (r.b.length !== r.n * r.n) return null; r.bgc = o.bgc ? C(o.bgc) : ''; r.url = Sx(o.url, 500); }
  else if (o.t === 'i') { r.src = Kp(o.src); if (o.ar) { r.ar = N(o.ar, 1, .02, 50); if (Array.isArray(o.cr)) r.cr = [N(o.cr[0], .5, 0, 1), N(o.cr[1], .5, 0, 1), N(o.cr[2], 1, 1, 8)]; const m = grad(o.mk, 2), q = grad(o.sm, 1); if (m) r.mk = m; if (q) r.sm = q; if (o.cp) r.cp = K(o.cp); if (o.fx) r.fx = 1; } }
  return r;
};
const notes = a => (Array.isArray(a) ? a : []).slice(0, 12).filter(n => n && typeof n === 'object').map(n => ({ x: N(n.x, .5, 0, 1), y: N(n.y, .5, 0, 1), t: Sx(n.t, 200) })), wish = a => (Array.isArray(a) ? a : []).slice(0, 20).map(x => Sx(x, 200)).filter(Boolean);
const pic = p => p && Kp(p.id) ? { id: Kp(p.id), ar: N(p.ar, 1, .02, 50) } : null;
const design = D => {
  if (!D || typeof D !== 'object' || !Array.isArray(D.o)) return null;
  const r = { v: 1, id: K(D.id, 'x'), name: Sx(D.name, 60) || '디자인', pid: K(D.pid, 'banner'), w: N(D.w, 5000, 10, 1e5), h: N(D.h, 900, 10, 1e5), fin: K(D.fin, 'cut'), bg: C(D.bg, '#ffffff'), o: D.o.slice(0, 400).map(obj).filter(Boolean) };
  if (D.edited) r.edited = true; { const g = grad(D.bgg); if (g) r.bgg = g; } const nt = notes(D.notes), ws = wish(D.wish); if (nt.length) r.notes = nt; if (ws.length) r.wish = ws;
  const q = D.rec; if (q && typeof q === 'object') { const c = q.c || {}; r.rec = { lay: K(q.lay, 'solid'), pal: K(q.pal, 's1'), f: [K(q.f && q.f[0], 'blackhan'), K(q.f && q.f[1], 'gothick')], seed: Math.round(N(q.seed, 1, 0, 2e9)) || 1, clips: (Array.isArray(q.clips) ? q.clips : []).slice(0, 4).map(x => K(x)).filter(Boolean), pics: (Array.isArray(q.pics) ? q.pics : []).slice(0, 4).map(x => Kp(x)).filter(Boolean), c: { main: Sx(c.main, 80), sub: Sx(c.sub, 120), info: Sx(c.info, 120), phone: Sx(c.phone, 40), name: Sx(c.name, 40) }, w: r.w, h: r.h, pid: r.pid, fin: r.fin, photo: pic(q.photo), logo: pic(q.logo), purpose: K(q.purpose, 'open') }; if (q.art) r.rec.art = K(q.art); const w = q.tw; if (w && typeof w === 'object') { const z = {}; if (w.noclip) z.noclip = 1; if (w.ph) z.ph = N(w.ph, 1, .5, 3); if (w.mc) z.mc = C(w.mc); if (Object.keys(z).length) r.rec.tw = z; } }
  return r;
};
const ST = ['new', 'work', 'proof', 'fix', 'ok', 'done', 'cancel'];
const request = q => ({ name: Sx(q.name, 60) || '요청', pid: K(q.pid, 'banner'), w: N(q.w, 5000, 10, 1e5), h: N(q.h, 900, 10, 1e5), qty: Math.round(N(q.qty, 1, 1, 999)), date: /^\d{4}-\d{2}-\d{2}$/.test(q.date) ? q.date : '', fin: K(q.fin, 'cut'), recv: K(q.recv, 'pickup'), memo: Sx(q.memo, 1000), text: Sx(q.text, 2000), files: (Array.isArray(q.files) ? q.files : []).slice(0, 6).map(x => K(x)).filter(Boolean), contact: Sx(q.contact, 80), d: q.d ? design(q.d) : null });
/* 저장소에서 읽은 요청 전체(기록·시안 포함) */
const stored = r => !r || !K(r.id) ? null : { ...request(r), id: r.id, no: Math.round(N(r.no, 0, 0, 1e9)), uid: K(r.uid), nick: Sx(r.nick, 20), st: ST.includes(r.st) ? r.st : 'new', made: N(r.made, 0, 0, 9e15), at: N(r.at, 0, 0, 9e15), proofs: (Array.isArray(r.proofs) ? r.proofs : []).slice(-8).map(p => ({ v: Math.round(N(p.v, 1, 1, 999)), t: N(p.t, 0, 0, 9e15), x: Sx(p.x, 1000), d: design(p.d) })).filter(p => p.d), log: (Array.isArray(r.log) ? r.log : []).slice(-200).map(l => ({ t: N(l.t, 0, 0, 9e15), by: l.by === 's' ? 's' : 'c', k: K(l.k), st: ST.includes(l.st) ? l.st : undefined, x: Sx(l.x, 1000), n: l.n ? notes(l.n) : undefined, pv: l.pv ? Math.round(N(l.pv, 1, 1, 999)) : undefined })) };
/* 가게가 마지막으로 한 일 가운데 손님에게 알릴 것만 문구로 바꾼다. 손님이 답했으면 새 소식이 아니다 */
const news = (r, l) => { if (!r || !l || l.by !== 's') return null; const m = { proof: '시안이 도착했습니다. 확인해 주세요', msg: '가게에서 답장이 왔습니다' }[l.k] || l.k === 'st' && { proof: '시안을 확인해 주세요', done: '출력이 끝났습니다', cancel: '요청이 취소되었습니다' }[l.st]; return m ? { id: r.id, t: l.t, text: `${r.no}번 ${m}` } : null; };
/* 비밀번호 복구 코드. 헷갈리는 글자(0·O, 1·I·L, U)는 쓰지 않는다 */
const AB = '23456789ABCDEFGHJKMNPQRSTVWXYZ', newCode = () => { let s = ''; while (s.length < 12) for (const b of crypto.getRandomValues(new Uint8Array(24))) if (b < 240 && s.length < 12) s += AB[b % 30]; return s.replace(/(.{4})(.{4})/, '$1-$2-'); }, normCode = v => Sx(v, 40).toUpperCase().replace(/[^0-9A-Z]/g, '');
/* 가게가 받을 새 소식: 손님이 마지막으로 한 일 */
const bossNews = (r, l) => { if (!r || !l || l.by !== 'c') return null; const m = { new: '새 주문', fix: '수정 요청', ok: '인쇄 승인', msg: '손님 말', cancel: '주문 취소' }[l.k]; return m ? { id: r.id, t: l.t, text: `${m}: ${r.no}번 ${Sx(r.name, 40)}${['fix', 'msg'].includes(l.k) && l.x ? `\n${Sx(l.x, 80)}` : ''}` } : null; };
globalThis.HBClean = { bossNews, notes, design, request, stored, news, newCode, normCode, ST, K, Sx };
})();
