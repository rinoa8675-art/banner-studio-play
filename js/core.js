/* 도형 계산, 글꼴 윤곽선, 화면/파일 공용 그리기.
   모든 길이는 실제 크기 mm. 화면(SVG)과 출력 파일(PDF)이 같은 좌표를 쓰므로 보이는 그대로 출력된다. */
'use strict';
window.HB = window.HB || {};
(() => {
const K = .5522847;

/* ---------- 경로 ---------- */
const parse = d => {
  const out = [];
  for (const m of d.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
    const n = m[2].trim() ? m[2].trim().split(/[\s,]+/).map(Number) : [];
    if (m[1] === 'Z') { out.push(['Z']); continue; }
    const step = m[1] === 'C' ? 6 : 2;
    for (let i = 0; i < n.length; i += step) out.push([m[1], ...n.slice(i, i + step)]);
  }
  return out;
};
const tf = (segs, m) => segs.map(s => {
  if (s[0] === 'Z') return s;
  const r = [s[0]];
  for (let i = 1; i < s.length; i += 2) r.push(m[0] * s[i] + m[2] * s[i + 1] + m[4], m[1] * s[i] + m[3] * s[i + 1] + m[5]);
  return r;
});
const f2 = n => { const v = Math.round(n * 100) / 100; return Object.is(v, -0) ? 0 : v; };
const toD = segs => { let o = ''; for (const s of segs) o += s[0] === 'Z' ? 'Z' : s[0] + s.slice(1).map(f2).join(' '); return o; };
const mul = (a, b) => [a[0]*b[0]+a[2]*b[1], a[1]*b[0]+a[3]*b[1], a[0]*b[2]+a[2]*b[3], a[1]*b[2]+a[3]*b[3], a[0]*b[4]+a[2]*b[5]+a[4], a[1]*b[4]+a[3]*b[5]+a[5]];

const P = {
  poly: pts => [...pts.map((p, i) => [i ? 'L' : 'M', p[0], p[1]]), ['Z']],
  rect: (x, y, w, h, r = 0) => {
    r = Math.min(r, w / 2, h / 2);
    if (r <= 0) return P.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
    const k = r * (1 - K), X = x + w, Y = y + h;
    return [['M', x + r, y], ['L', X - r, y], ['C', X - k, y, X, y + k, X, y + r], ['L', X, Y - r], ['C', X, Y - k, X - k, Y, X - r, Y],
      ['L', x + r, Y], ['C', x + k, Y, x, Y - k, x, Y - r], ['L', x, y + r], ['C', x, y + k, x + k, y, x + r, y], ['Z']];
  },
  ell: (cx, cy, a, b = a) => [['M', cx - a, cy], ['C', cx - a, cy - b * K, cx - a * K, cy - b, cx, cy - b], ['C', cx + a * K, cy - b, cx + a, cy - b * K, cx + a, cy],
    ['C', cx + a, cy + b * K, cx + a * K, cy + b, cx, cy + b], ['C', cx - a * K, cy + b, cx - a, cy + b * K, cx - a, cy], ['Z']],
  star: (cx, cy, R, r, n, rot = -90) => P.poly(Array.from({ length: n * 2 }, (_, i) => {
    const a = (rot + i * 180 / n) * Math.PI / 180, q = i % 2 ? r : R; return [cx + q * Math.cos(a), cy + q * Math.sin(a)];
  }))
};

/* ---------- 기본 도형(편집기 도형 탭 공용): 0..100 상자 기준 ---------- */
const SHAPES = {
  tri: ['세모', P.poly([[50, 0], [100, 100], [0, 100]])],
  dia: ['마름모', P.poly([[50, 0], [100, 50], [50, 100], [0, 50]])],
  star5: ['별', P.star(50, 53, 53, 21, 5)],
  burst: ['폭발', P.star(50, 50, 50, 40, 16)],
  badge: ['톱니 배지', P.star(50, 50, 50, 44, 24)],
  slant: ['빗변 띠', P.poly([[14, 0], [100, 0], [86, 100], [0, 100]])],
  arrow: ['화살표', P.poly([[0, 28], [58, 28], [58, 0], [100, 50], [58, 100], [58, 72], [0, 72]])],
  tag: ['꼬리 띠', P.poly([[0, 0], [100, 0], [91, 50], [100, 100], [0, 100], [9, 50]])],
  pent: ['오각 띠', P.poly([[0, 0], [86, 0], [100, 50], [86, 100], [0, 100]])],
  talk: ['말풍선', [['M', 12, 0], ['L', 88, 0], ['C', 95, 0, 100, 5, 100, 12], ['L', 100, 62], ['C', 100, 69, 95, 74, 88, 74], ['L', 44, 74], ['L', 26, 100], ['L', 28, 74], ['L', 12, 74], ['C', 5, 74, 0, 69, 0, 62], ['L', 0, 12], ['C', 0, 5, 5, 0, 12, 0], ['Z']]],
  heart: ['하트', [['M', 50, 96], ['C', 14, 66, 0, 46, 0, 27], ['C', 0, 10, 12, 0, 26, 0], ['C', 37, 0, 46, 6, 50, 16], ['C', 54, 6, 63, 0, 74, 0], ['C', 88, 0, 100, 10, 100, 27], ['C', 100, 46, 86, 66, 50, 96], ['Z']]],
  phone: ['전화', [['M', 24, 3], ['C', 28, 0, 33, 1, 36, 5], ['L', 46, 20], ['C', 49, 24, 48, 29, 44, 32], ['L', 36, 38], ['C', 42, 50, 50, 58, 62, 64], ['L', 68, 56], ['C', 71, 52, 76, 51, 80, 54], ['L', 95, 64], ['C', 99, 67, 100, 72, 97, 76], ['C', 90, 88, 80, 98, 66, 96], ['C', 32, 90, 10, 68, 4, 34], ['C', 2, 20, 12, 10, 24, 3], ['Z']]],
  pin: ['위치', [['M', 50, 100], ['C', 24, 66, 12, 52, 12, 36], ['C', 12, 15, 29, 0, 50, 0], ['C', 71, 0, 88, 15, 88, 36], ['C', 88, 52, 76, 66, 50, 100], ['Z'], ...[['M', 35, 36], ['C', 35, 44, 42, 51, 50, 51], ['C', 58, 51, 65, 44, 65, 36], ['C', 65, 28, 58, 21, 50, 21], ['C', 42, 21, 35, 28, 35, 36], ['Z']]]],
};

/* ---------- 글꼴 ---------- */
const FONTS = [
  ['blackhan', '검은고딕', '굵고 힘찬 제목'], ['gasoek', '가석', '아주 두꺼운 제목'], ['dohyeon', '도현', '시트 커팅 느낌'], ['jua', '주아', '둥글고 친근함'],
  ['gothick', '고딕 두껍게', '깔끔한 제목'], ['gothicb', '고딕', '안내 글'], ['yeonsung', '연성', '부드러운 손글씨'],
  ['modern', '모던 고딕', '세련되고 꽉 찬 제목'], ['hahm', '굵은 명조', '힘 있고 격조 있는 제목'], ['bagel', '둥근 굵은체', '부드럽고 산뜻함'],
  ['nanummj', '명조 굵게', '격식 있는 글'], ['songmyung', '송명', '고급스러운 명조'], ['nanumbrush', '붓글씨', '전통·감성']
].map(([id, name, note]) => ({ id, name, note }));
const font = {}, pending = {};
const loadFont = id => {
  if (font[id]) return Promise.resolve(font[id]);
  return pending[id] = pending[id] || fetch('fonts/' + id + '.ttf').then(r => { if (!r.ok) throw Error('font ' + r.status); return r.arrayBuffer(); }).then(b => {
    const F = opentype.parse(b); let top = -1e9, bot = 1e9;
    for (const ch of '가한를뽑') { const g = F.charToGlyph(ch); if (!g.index) continue; const q = g.getBoundingBox(); top = Math.max(top, q.y2); bot = Math.min(bot, q.y1); }
    font[id] = { F, top, H: top - bot, g: {}, b }; cacheT.clear(); cacheO.clear(); return font[id];
  }).catch(e => { delete pending[id]; throw e; });
};
/* 화면에 바로 글자를 쓸 때 입력 칸에도 같은 글꼴을 쓴다. 돌려주는 값: 글꼴 이름과 '글자 높이 1'에 해당하는 글꼴 크기 */
const face = {}; const cssFont = id => { const f = font[id]; if (!f) return { n: 'sans-serif', k: 1.1 }; const u = f.F.unitsPerEm; if (!face[id]) { face[id] = 1; try { const q = new FontFace('hb-' + id, f.b, { ascentOverride: (f.top / u * 100).toFixed(1) + '%', descentOverride: ((f.H - f.top) / u * 100).toFixed(1) + '%', lineGapOverride: '0%' }); document.fonts.add(q); q.load().catch(() => 0); } catch {} } return { n: `"hb-${id}"`, k: u / f.H }; };
const loadFonts = ids => Promise.all([...new Set(ids)].map(loadFont));
const FALL = ['gothick', 'gothicb', 'blackhan'];
const glyph = (id, ch) => {
  let f = font[id];
  if (!f) f = FALL.map(x => font[x]).find(Boolean) || Object.values(font)[0];
  if (!f) return null;
  if (f.g[ch]) return f.g[ch];
  let src = f, g = f.F.charToGlyph(ch), miss = false;
  if (!g.index && ch.trim()) { const fb = FALL.map(x => font[x]).find(x => x && x.F.charToGlyph(ch).index); if (fb) { src = fb; g = fb.F.charToGlyph(ch); } else miss = true; }
  const u = 1 / src.H, segs = [];
  let x0 = 0, y0 = 0;
  for (const c of g.getPath(0, 0, src.F.unitsPerEm).commands) {
    const X = v => v * u, Y = v => (v + src.top) * u;
    if (c.type === 'Z') { segs.push(['Z']); continue; }
    if (c.type === 'Q') segs.push(['C', x0 + 2 / 3 * (X(c.x1) - x0), y0 + 2 / 3 * (Y(c.y1) - y0), X(c.x) + 2 / 3 * (X(c.x1) - X(c.x)), Y(c.y) + 2 / 3 * (Y(c.y1) - Y(c.y)), X(c.x), Y(c.y)]);
    else if (c.type === 'C') segs.push(['C', X(c.x1), Y(c.y1), X(c.x2), Y(c.y2), X(c.x), Y(c.y)]);
    else segs.push([c.type, X(c.x), Y(c.y)]);
    x0 = X(c.x); y0 = Y(c.y);
  }
  const bb = g.getBoundingBox();
  return f.g[ch] = { segs, a: g.advanceWidth * u, l: bb.x1 * u, r: (g.advanceWidth - bb.x2) * u, ink: bb.x2 > bb.x1, miss };
};
const cacheT = new Map(), cacheO = new Map();
/* 글자 묶음 배치. 단위 1 = 한글 한 글자의 실제 높이 */
const text = (str, id, ls = 0, lh = 1.2, al = 'c') => {
  const key = [str, id, ls, lh, al, font[id] ? 1 : 0].join('\u0001');
  let c = cacheT.get(key); if (c) return c;
  const lines = String(str || ' ').split('\n').map(line => {
    const seq = [...line]; let x = 0; const segs = []; let first = null, last = null;
    seq.forEach((ch, i) => {
      const g = glyph(id, ch); if (!g) { x += .9; return; }
      if (g.ink && first === null) { first = g.l; x = -g.l; }
      if (g.ink) { for (const s of g.segs) { if (s[0] === 'Z') segs.push(s); else { const r = s.slice(); for (let j = 1; j < r.length; j += 2) r[j] += x; segs.push(r); } } last = x + g.a - g.r; }
      x += g.a + (i < seq.length - 1 ? ls : 0);
    });
    return { segs, w: Math.max(last ?? x, .01) };
  });
  const w = Math.max(...lines.map(l => l.w)), segs = [];
  lines.forEach((l, i) => { const dx = al === 'l' ? 0 : al === 'r' ? w - l.w : (w - l.w) / 2; segs.push(...tf(l.segs, [1, 0, 0, 1, dx, i * lh])); });
  c = { segs, w, h: 1 + (lines.length - 1) * lh, n: lines.length };
  if (cacheT.size > 1500) cacheT.clear(); cacheT.set(key, c); return c;
};
const measure = o => text(o.text, o.f, o.ls || 0, o.lh || 1.2, o.al || 'c');
/* 글자 내용·크기가 바뀌면 상자를 다시 잰다(정렬 기준점 유지) */
const remeasure = o => {
  if (o.t !== 't') return o;
  const m = measure(o), w = m.w * o.s * (o.sx || 1), h = m.h * o.s;
  if (o.w !== undefined) { const d = w - o.w; o.x -= o.al === 'l' ? 0 : o.al === 'r' ? d : d / 2; }
  o.w = w; o.h = h; return o;
};

/* ---------- 물체 → 그리기 목록 ---------- */
const boxM = o => { const a = (o.r || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), hw = o.w / 2, hh = o.h / 2, cx = o.x + hw, cy = o.y + hh; return [c, s, -s, c, cx - c * hw + s * hh, cy - s * hw - c * hh]; };
const IMG = {}; // 사진 보관: id -> dataURL
/* 그라데이션: {a:각도(0=왼→오, 90=위→아래), s:[[0~1,색]…]} 또는 {r:1,x,y,k,s}(가운데에서 퍼짐). 물체 상자를 기준으로 실제 좌표를 구한다 */
const gline = (g, w, h, M = [1, 0, 0, 1, 0, 0]) => { const T = (x, y) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]]; if (g.r) { const c = T((g.x ?? .5) * w, (g.y ?? .5) * h); return { r: 1, c, R: Math.max(w, h) * (g.k || .7), s: g.s }; } const a = (g.a || 0) * Math.PI / 180, c = Math.cos(a), q = Math.sin(a), L = (Math.abs(w * c) + Math.abs(h * q)) / 2; return { p: T(w / 2 - c * L, h / 2 - q * L), q: T(w / 2 + c * L, h / 2 + q * L), s: g.s }; };
/* 벡터 그림 조각의 그라데이션: 조각 좌표로 적은 시작·끝(또는 중심·반지름)을 실제 좌표로 옮긴다 */
const pline = (g, M) => { const T = p => [M[0] * p[0] + M[2] * p[1] + M[4], M[1] * p[0] + M[3] * p[1] + M[5]]; return g.r ? { r: 1, c: T(g.c), R: g.R * Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2])), s: g.s } : { p: T(g.p), q: T(g.q), s: g.s }; };
const prims = o => { const L = prims0(o); if (o.g && o.t !== 'i') { const f = L.filter(p => p.fill && !p.sh).pop(); if (f && f.segs) f.grad = gline(o.g, o.w, o.h, boxM(o)); } return L; };
const prims0 = o => {
  const M = boxM(o), out = [];
  if (o.t === 't') {
    const m = measure(o), kx = o.s * (o.sx || 1), sk = Math.tan((o.sk || 0) * Math.PI / 180);
    let segs = tf(m.segs, mul(M, [kx, 0, -sk * o.s, o.s, sk * o.h / 2, 0]));
    const at = (dx, dy) => dx || dy ? tf(segs, [1, 0, 0, 1, dx, dy]) : segs;
    if (o.sh) { const a = at(o.sh.x, o.sh.y); if (o.sw) out.push({ segs: a, stroke: o.sh.c, sw: o.sw * 2 }); out.push({ segs: a, fill: o.sh.c, sh: 1 }); }
    if (o.sw2) out.push({ segs, stroke: o.sc2, sw: (o.sw + o.sw2) * 2 });
    if (o.sw) out.push({ segs, stroke: o.sc, sw: o.sw * 2 });
    out.push({ segs, fill: o.c });
  } else if (o.t === 'r') out.push({ segs: tf(P.rect(0, 0, o.w, o.h, o.rx || 0), M), fill: o.c, stroke: o.sw ? o.sc : null, sw: o.sw });
  else if (o.t === 'e') out.push({ segs: tf(P.ell(o.w / 2, o.h / 2, o.w / 2, o.h / 2), M), fill: o.c, stroke: o.sw ? o.sc : null, sw: o.sw });
  else if (o.t === 's') { const S = Object.hasOwn(SHAPES, o.k) && SHAPES[o.k]; if (S) out.push({ segs: tf(S[1], mul(M, [o.w / 100, 0, 0, o.h / 100, 0, 0])), fill: o.c, eo: 1, stroke: o.sw ? o.sc : null, sw: o.sw }); }
  else if (o.t === 'v') {
    let vb = o.vb, parts = o.p;
    if (o.k) { const C = window.CLIPS && Object.hasOwn(CLIPS, o.k) && CLIPS[o.k]; if (!C) return out; vb = [32, 32]; parts = C.p; }
    const m = mul(M, [(o.fx ? -1 : 1) * o.w / vb[0], 0, 0, o.h / vb[1], o.fx ? o.w : 0, 0]);
    for (const p of parts) { const q = { segs: tf(parse(p[1]), m), fill: (o.cm && o.cm[p[0]]) || p[0], eo: p[2] }; if (p[3]) q.grad = pline(p[3], m); out.push(q); }
  } else if (o.t === 'q') { // QR
    const n = o.n; let d = [];
    if (o.bgc) out.push({ segs: tf(P.rect(0, 0, o.w, o.h), M), fill: o.bgc });
    const u = o.w / (n + 4);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (o.b[y * n + x] === '1') { let x2 = x; while (x2 + 1 < n && o.b[y * n + x2 + 1] === '1') x2++; d.push(...P.rect((x + 2) * u, (y + 2) * u, (x2 - x + 1) * u, u)); x = x2; }
    out.push({ segs: tf(d, M), fill: o.c });
  } else if (o.t === 'i') out.push(o.ar ? { pic: o, m: M } : { img: o.src, m: mul(M, [o.w, 0, 0, o.h, 0, 0]) });
  return out;
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const col = c => /^#[0-9a-f]{6}$/i.test(c) ? c : '#000000';
/* 사진 창고: 'p:이름' = 실사 사진, 'c:이름' = 배경을 딴 소품. 작은 그림을 먼저 쓰고 큰 그림은 필요할 때 받는다 */
const BIG = {}, picUrl = (id, big) => IMG[id] || picPath(id, big), picPath = (id, big) => (id.startsWith('p:') ? `photos/${big === 2 ? 'x/' : big || BIG[id] ? '' : 's/'}${id.slice(2)}.jpg` : id.startsWith('c:') ? `props/${big === 2 ? 'x/' : big || BIG[id] ? '' : 's/'}${id.slice(2)}.webp` : '');
const wantBig = async D => { const L = [...new Set(D.o.filter(o => o.t === 'i' && /^[pc]:/.test(o.src) && !BIG[o.src]).map(o => o.src))]; if (!L.length) return false; await Promise.all(L.map(id => new Promise(r => { const i = new Image(); i.onload = () => { BIG[id] = 1; r(); }; i.onerror = r; i.src = picUrl(id, 1); }))); cacheO.clear(); return true; };
/* 그림 파일로 만들 때는 사진을 문서 안에 담아야 한다 */
const inlinePics = async D => { await Promise.all([...new Set(D.o.filter(o => o.t === 'i' && /^[pc]:/.test(o.src) && !IMG[o.src]).map(o => o.src))].map(async id => { try { const b = await (await fetch(picUrl(id, 1))).blob(); IMG[id] = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); }); } catch {} })); cacheO.clear(); };
/* 상자를 꽉 채우도록 사진을 놓을 자리. cr:[가로 초점, 세로 초점, 확대] */
const cover = o => { const [fx, fy, z] = o.cr || [.5, .5, 1], k = Math.max(o.w / o.ar, o.h) * (z || 1), w = k * o.ar, h = k; return { x: Math.min(0, Math.max(o.w - w, o.w / 2 - w * fx)), y: Math.min(0, Math.max(o.h - h, o.h / 2 - h * fy)), w, h }; };
const CLIP = { hex: (w, h) => [['M', w * .25, 0], ['L', w * .75, 0], ['L', w, h / 2], ['L', w * .75, h], ['L', w * .25, h], ['L', 0, h / 2], ['Z']], diam: (w, h) => [['M', w / 2, 0], ['L', w, h / 2], ['L', w / 2, h], ['L', 0, h / 2], ['Z']], wavel: (w, h) => { const a = h * .11; return [['M', a * 1.6, 0], ['C', a * 3.4, h * .22, -a * .5, h * .34, a * .9, h * .56], ['C', a * 2.2, h * .76, a * 1.7, h * .86, a * .3, h], ['L', w, h], ['L', w, 0], ['Z']]; }, waveb: (w, h) => { const a = w * .1; return [['M', 0, 0], ['L', w, 0], ['L', w, h - a * 1.4], ['C', w * .8, h - a * 3, w * .62, h + a * .6, w * .42, h - a * .8], ['C', w * .26, h - a * 1.8, w * .12, h - a * 1.4, 0, h - a * .2], ['Z']]; }, half: (w, h) => { const k = .5523 * h / 2; return [['M', h / 2, 0], ['L', w, 0], ['L', w, h], ['L', h / 2, h], ['C', h / 2 - k, h, 0, h / 2 + k, 0, h / 2], ['C', 0, h / 2 - k, h / 2 - k, 0, h / 2, 0], ['Z']]; }, ell: (w, h) => P.ell(w / 2, h / 2, w / 2, h / 2), round: (w, h) => P.rect(0, 0, w, h, Math.min(w, h) * .09), para: (w, h) => [['M', h * .3, 0], ['L', w, 0], ['L', w - h * .3, h], ['L', 0, h], ['Z']], slantl: (w, h) => [['M', h * .32, 0], ['L', w, 0], ['L', w, h], ['L', 0, h], ['Z']], slantr: (w, h) => [['M', 0, 0], ['L', w, 0], ['L', w - h * .32, h], ['L', 0, h], ['Z']], arch: (w, h) => [['M', 0, h], ['L', 0, w / 2], ...P.ell(w / 2, w / 2, w / 2, w / 2).slice(0, 0), ['C', 0, w * .224, w * .224, 0, w / 2, 0], ['C', w * .776, 0, w, w * .224, w, w / 2], ['L', w, h], ['Z']] };
const stops = (s, f) => s.map(q => `<stop offset="${q[0]}" stop-color="${f ? '#fff' : col(q[1])}"${f ? ` stop-opacity="${q[1]}"` : q[2] !== undefined ? ` stop-opacity="${q[2]}"` : ''}/>`).join('');
const gdef = (id, L, f) => L.r ? `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f2(L.c[0])}" cy="${f2(L.c[1])}" r="${f2(L.R)}">${stops(L.s, f)}</radialGradient>` : `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f2(L.p[0])}" y1="${f2(L.p[1])}" x2="${f2(L.q[0])}" y2="${f2(L.q[1])}">${stops(L.s, f)}</linearGradient>`;
const svgPic = (o, m) => { const u = picUrl(o.src), c = cover(o), n = v => +v.toFixed(2); let d = '', a = ''; if (o.cp && CLIP[o.cp]) { d += `<clipPath id="§c"><path d="${toD(CLIP[o.cp](o.w, o.h))}"/></clipPath>`; a += ' clip-path="url(#§c)"'; } if (o.mk) { d += gdef('§m', gline(o.mk, o.w, o.h), 1) + `<mask id="§k" maskUnits="userSpaceOnUse" x="0" y="0" width="${n(o.w)}" height="${n(o.h)}"><path d="M0 0H${n(o.w)}V${n(o.h)}H0Z" fill="url(#§m)"/></mask>`; a += ' mask="url(#§k)"'; } if (o.sm) d += gdef('§s', gline(o.sm, o.w, o.h));
  return `<g transform="matrix(${m.map(v => +v.toFixed(4)).join(' ')})">${d ? `<defs>${d}</defs>` : ''}<g${a}><svg x="0" y="0" width="${n(o.w)}" height="${n(o.h)}" viewBox="0 0 ${n(o.w)} ${n(o.h)}" preserveAspectRatio="none">${u ? `<image href="${esc(u)}" x="${n(c.x)}" y="${n(c.y)}" width="${n(c.w)}" height="${n(c.h)}" preserveAspectRatio="none"${o.fx ? ` transform="translate(${n(o.w)} 0) scale(-1 1)"` : ''}/>` : `<path fill="#d5dde3" d="M0 0H${n(o.w)}V${n(o.h)}H0Z"/>`}${o.sm ? `<path fill="url(#§s)" d="M0 0H${n(o.w)}V${n(o.h)}H0Z"/>` : ''}</svg></g></g>`; };
/* 출력 파일용: 자르기·색 덮개·흐림을 모두 적용한 그림 한 장 */
/* photos/x, props/x: 출력할 때만 받는 큰 그림(가로 5,700px 안팎) */
/* Claude 초안 페이지는 파일 수 제한(512개) 때문에 큰 그림을 두지 않는다 */
HB.noBig = /(^|\.)claudeusercontent\.com$/.test(typeof location === 'undefined' ? '' : location.hostname);
const bake = async (o, load, max = 9000) => { const im = /^[pc]:/.test(o.src) && !HB.noBig ? await load(picPath(o.src, 2)).catch(() => load(picPath(o.src, 1))) : await load(picUrl(o.src, 1)), c = cover(o), k = Math.min(im.naturalWidth / c.w, max / Math.max(o.w, o.h), Math.sqrt(6e7 / (o.w * o.h))), W = Math.max(8, Math.round(o.w * k)), H = Math.max(8, Math.round(o.h * k)), q = document.createElement('canvas'); q.width = W; q.height = H; const g = q.getContext('2d', { willReadFrequently: true }); g.scale(k, k); g.imageSmoothingQuality = 'high'; if (o.fx) { g.save(); g.translate(o.w, 0); g.scale(-1, 1); } g.drawImage(im, c.x, c.y, c.w, c.h); if (o.fx) g.restore();
  const paint = (G, f) => { const L = gline(G, o.w, o.h), t = L.r ? g.createRadialGradient(...L.c, 0, ...L.c, L.R) : g.createLinearGradient(...L.p, ...L.q); for (const s of L.s) { const h = f ? '#ffffff' : s[1], a = f ? s[1] : s[2] ?? 1; t.addColorStop(s[0], `rgba(${[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join()},${a})`); } g.fillStyle = t; g.fillRect(0, 0, o.w, o.h); };
  if (o.sm) { g.globalCompositeOperation = 'source-atop'; paint(o.sm); } if (o.mk) { g.globalCompositeOperation = 'destination-in'; paint(o.mk, 1); } return g.getImageData(0, 0, W, H); };
let uid = 0; const fresh = s => s.includes('§') ? s.replaceAll('§', 'g' + (++uid).toString(36) + '_') : s;
const svgObj = o => fresh(svgObj0(o));
const svgObj0 = o => {
  const key = JSON.stringify(o); let s = cacheO.get(key); if (s !== undefined) return s;
  s = prims(o).map((p, i) => { if (p.pic) return svgPic(p.pic, p.m);
    if (p.img !== undefined) { const u = IMG[p.img]; return u ? `<image href="${esc(u)}" width="1" height="1" preserveAspectRatio="none" transform="matrix(${p.m.map(v => +v.toFixed(4)).join(' ')})"/>` : `<rect width="1" height="1" fill="#d5dde3" transform="matrix(${p.m.map(v => +v.toFixed(4)).join(' ')})"/>`; }
    return `${p.grad ? `<defs>${gdef('§f' + i, p.grad)}</defs>` : ''}<path d="${toD(p.segs)}" fill="${p.grad ? `url(#§f${i})` : p.fill ? col(p.fill) : 'none'}"${p.eo ? ' fill-rule="evenodd"' : ''}${p.stroke && p.sw ? ` stroke="${col(p.stroke)}" stroke-width="${f2(p.sw)}" stroke-linejoin="round"` : ''}/>`;
  }).join('');
  if (cacheO.size > 2500) cacheO.clear(); cacheO.set(key, s); return s;
};
const inner = (D, edit) => fresh(`${D.bgg ? `<defs>${gdef('§b', gline(D.bgg, D.w, D.h))}</defs>` : ''}<rect x="-3" y="-3" width="${D.w + 6}" height="${D.h + 6}" fill="${D.bgg ? 'url(#§b)' : col(D.bg)}"/>`) + D.o.map((o, i) => o.hide ? '' : `<g data-i="${i}">${svgObj(o)}</g>`).join('');
const svg = (D, attr = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${D.w} ${D.h}" ${attr}>${inner(D)}</svg>`;
const fontsOf = D => D.o.filter(o => o.t === 't').map(o => o.f);

/* ---------- 색: 화면 RGB → 인쇄 CMYK ---------- */
const CM = { '#e60012': [0,100,100,0], '#ffe100': [0,8,100,0], '#111111': [0,0,0,100], '#ffffff': [0,0,0,0], '#0046c0': [100,75,0,0], '#14215a': [100,95,30,20], '#ff7a00': [0,62,100,0],
  '#008a3e': [85,15,100,0], '#0075d6': [85,45,0,0], '#00924a': [85,10,95,0], '#e5007f': [0,100,0,0], '#00a0e9': [100,0,0,0], '#fff100': [0,0,100,0], '#101b45': [100,95,40,45], '#c9a34e': [20,35,80,5],
  '#161616': [40,30,30,100], '#5a0f24': [40,100,70,50], '#f5dfd0': [0,9,15,4], '#d1e8ed': [12,2,0,7], '#dee6c5': [3,0,14,10], '#dce0e3': [4,2,0,11], '#ede4c5': [0,4,17,7], '#b3191e': [20,100,100,10], '#a3151b': [25,100,100,20] };
const cmyk = hex => {
  hex = col(hex).toLowerCase(); if (CM[hex]) return CM[hex];
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), k = 1 - Math.max(r, g, b);
  if (k >= .995) return [0, 0, 0, 100];
  return [(1 - r - k) / (1 - k), (1 - g - k) / (1 - k), (1 - b - k) / (1 - k), k].map(v => Math.round(v * 100));
};
const lum = h => { const c = [1, 3, 5].map(i => { const v = parseInt(col(h).slice(i, i + 2), 16) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');

const qr = (str, x, y, w, c = '#111111', bgc = '#ffffff') => {
  const q = qrcode(0, 'M'); q.addData(unescape(encodeURIComponent(str)), 'Byte'); q.make(); const n = q.getModuleCount(); let b = '';
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) b += q.isDark(r, k) ? '1' : '0';
  return { t: 'q', x, y, w, h: w, n, b, c, bgc, url: str };
};
Object.assign(HB, { clearO: () => cacheO.clear(), picUrl, picPath, wantBig, inlinePics, bake, gline, cover, CLIP, CLIPK: Object.keys(CLIP), BIG, cssFont, P, SHAPES, FONTS, IMG, parse, tf, toD, mul, f2, loadFont, loadFonts, hasFont: id => !!font[id], text, measure, remeasure, prims, boxM, svgObj, inner, svg, fontsOf, cmyk, contrast, lum, mix, esc, qr, glyphMissing: (id, ch) => { const g = glyph(id, ch); return !g || g.miss; } });
})();
