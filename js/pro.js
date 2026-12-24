/* 완성도 높은 배치만 추천한다: 사진과 이어지는 바탕, 절제한 색, 늘이지 않은 글자 */
'use strict';
(() => {
const { mix, lum, contrast } = HB, L = HB.LAYS, LN = HB.LNAME, PIC = HB.picInfo;

/* ---------- 색 조합 ---------- */
for (const p of HB.PAL) if (!['g1', 'g5', 'g6'].includes(p.id)) p.off = 1;
const add = (id, mood, name, g, ink, ac, ai, hi, x = {}) => { const bg = mix(g[0], g[g.length - 1], .4); HB.PAL.push({ id, mood, name, bg, ink, ac, ai, hi, dk: mix(g[0], '#000000', .45), g, dark: lum(bg) < .35, sb: mix(bg, ink, lum(bg) < .35 ? .8 : .74), pro: 1, ...x }); };
add('d1', 'lux', '네이비', ['#0a1630', '#17325f'], '#ffffff', '#d9ab58', '#14203c', '#f2cd86', { ab: 'abgold' });
add('d2', 'lux', '딥그린', ['#06231b', '#0f4a38'], '#ffffff', '#cdb26a', '#0a2c22', '#eedb9f');
add('d3', 'lux', '버건디', ['#26080f', '#5d1525'], '#ffffff', '#dcae72', '#350d17', '#f5d2a0', { ab: 'abred' });
add('d4', 'strong', '차콜', ['#121418', '#2c3038'], '#ffffff', '#ff6a36', '#ffffff', '#ff8f63', { ab: 'abblack' });
add('d5', 'strong', '코발트', ['#0a2788', '#1657de'], '#ffffff', '#ffffff', '#0f3bb0', '#ffe08a');
add('d6', 'strong', '크림슨', ['#830c1a', '#cb2231'], '#ffffff', '#ffffff', '#a81524', '#ffe2ae', { ab: 'abred' });
add('d7', 'grad', '틸', ['#04303a', '#0c7076'], '#ffffff', '#8fe6cf', '#06363d', '#b2f0de');
add('d8', 'grad', '플럼', ['#22113c', '#532f8b'], '#ffffff', '#f0b7d4', '#2c174c', '#f6cbe1');
add('d9', 'grad', '블루 아워', ['#0b1a3f', '#2a5bb8'], '#ffffff', '#ffd27a', '#10224c', '#ffdc97', { ab: 'abgold' });
add('e1', 'clean', '화이트·네이비', ['#ffffff', '#e9eff8'], '#10203f', '#1d4fc4', '#ffffff', '#1d4fc4', { ab: 'abblue' });
add('e2', 'cute', '아이보리·브라운', ['#fcf9f3', '#f0e5d3'], '#33261a', '#a05f27', '#ffffff', '#a05f27', { ab: 'abwhite' });
add('e3', 'clean', '화이트·그린', ['#ffffff', '#e8f3ec'], '#12301f', '#1a7546', '#ffffff', '#1a7546', { ab: 'abgreen' });
add('e4', 'clean', '화이트·레드', ['#ffffff', '#efeff2'], '#191b21', '#c91f2e', '#ffffff', '#c91f2e', { ab: 'abwhite' });
add('e5', 'cute', '블러시', ['#fff8f6', '#fae0df'], '#43202a', '#bd4467', '#ffffff', '#bd4467');
add('e6', 'cute', '민트', ['#f6fcfa', '#dbf0ea'], '#12393a', '#107a72', '#ffffff', '#107a72');
add('e7', 'clean', '스카이', ['#f7faff', '#dbe8fa'], '#12264a', '#2260cf', '#ffffff', '#2260cf', { ab: 'abblue' });
add('t5', 'trad', '한지', ['#fbf6ea', '#f1e6cf'], '#241d15', '#a32a21', '#ffffff', '#a32a21', { ab: 'abhanji' });
add('t6', 'trad', '먹색', ['#17130f', '#3a2c20'], '#fbf1dc', '#cfa25a', '#1f1811', '#ecc98a');
add('y1', 'strong', '옐로', ['#ffdc4a', '#ffc917'], '#17181c', '#17181c', '#ffd83a', '#b3141f', { ask: 1 });
add('o1', 'strong', '오렌지', ['#e8590f', '#f78a2c'], '#ffffff', '#ffffff', '#c9470a', '#fff0c2', { ask: 1 });
add('p1', 'cute', '핑크', ['#c92a63', '#ec5d8c'], '#ffffff', '#ffffff', '#b01f54', '#ffe4c4', { ask: 1 });
add('v1', 'strong', '그린', ['#0b5a34', '#17884f'], '#ffffff', '#ffffff', '#0c5f38', '#ffeaa6', { ask: 1 });
{ const g5 = HB.PAL.find(p => p.id === 'g5'); g5.hi = '#1d4f9c'; g5.bg = '#eceff2'; g5.name = '밝은 회색·남색'; const g6 = HB.PAL.find(p => p.id === 'g6'); g6.bg = '#f4eedd'; }

/* 사진의 왼쪽 색을 그대로 바탕으로 쓰는 조합('a_사진이름') */
const auto = {}, base = HB.palOf;
HB.autoPal = id => { const k = id.replace(/^p:/, ''), p = Object.hasOwn(HB.PHOTOS, k) && HB.PHOTOS[k]; if (auto[k]) return auto[k]; if (!p || !p.l) return base('d1');
  let l = p.l, y = lum(l); if (y > .2 && y < .5) l = mix(l, y < .36 ? '#000000' : '#ffffff', y < .36 ? .55 : .5); y = lum(l); const dark = y < .32; if (dark && y > .1) l = mix(l, '#000000', .3);
  const ink = dark ? '#ffffff' : '#15181f'; let hi = p.a || '#d9a14a'; for (let i = 0; i < 24 && contrast(hi, l) < (dark ? 6.2 : 4.6); i++) hi = mix(hi, dark ? '#ffffff' : '#000000', .1);
  return auto[k] = { id: 'a_' + k, mood: 'photo', name: '사진에 맞춘 색', bg: l, ink, ac: hi, ai: lum(hi) > .4 ? '#15181f' : '#ffffff', hi, dk: mix(l, '#000000', .5), g: [mix(l, dark ? '#000000' : '#ffffff', dark ? .3 : .35), l], dark, sb: mix(l, ink, .82), pro: 1, off: 1 }; };
HB.palOf = id => /^a_/.test(id || '') ? HB.autoPal(id.slice(2)) : base(id);

HB.FONTSET.photo = HB.FONTSET.grad = HB.FONTSET.strong = HB.FONTSET.clean = [['modern', 'gothicb'], ['gothick', 'gothicb'], ['blackhan', 'gothicb']];
HB.FONTSET.cute = [['modern', 'gothicb'], ['bagel', 'gothicb']]; HB.FONTSET.lux = [['hahm', 'gothicb'], ['nanummj', 'gothicb'], ['modern', 'gothicb']]; HB.FONTSET.trad = [['hahm', 'gothicb'], ['songmyung', 'gothicb'], ['nanummj', 'gothicb']];
HB.FONTSET.gov = [['gothick', 'gothicb']];
HB.MOODS.splice(0, HB.MOODS.length, ['photo', '사진 중심'], ['clean', '깔끔하게'], ['lux', '고급스럽게'], ['strong', '눈에 띄게'], ['grad', '그라데이션'], ['cute', '부드럽게'], ['trad', '전통 느낌'], ['gov', '관공서 규정형']);

HB.photoLay = a => a < .3 ? 'vnat' : a < .8 ? 'tnat' : a < 1.15 ? 'phfull' : 'phnat'; HB.propLay = a => a < .3 ? 'vprop' : a < .8 ? 'tgprop' : a < 1.15 ? 'abs' : 'gprop';
/* 색을 직접 고르면 '사진에 맞춘 색' 배치 대신 같은 느낌의 배치로 */
HB.fixLay = r => r.w / r.h < .3 ? 'vcut' : r.w / r.h < .8 ? 'tcut' : r.w / r.h < 2.4 ? 'phcut' : 'phbar';

/* 예전 배치는 다시 추천하지 않는다(저장한 시안은 그대로 열린다) */
for (const k of Object.keys(L)) if (!/gov/.test(k)) L[k].old = 1;

/* ---------- 조각 ---------- */
const G = (C, a = 0) => ({ a, s: C.g.map((c, i) => [i / (C.g.length - 1), c]) });
const hg = C => ({ a: 90, s: [[0, mix(C.hi, '#ffffff', C.dark ? .3 : .06)], [1, mix(C.hi, '#000000', C.dark ? .06 : .1)]] });
const pad = X => ({ x: Math.min(X.W * .075, Math.max(X.W * .034, X.H * .2)), y: X.H * .13 });
const pic = (X, i, x, y, w, h, a = {}) => { const id = a.id || (X.photo && i === 0 ? X.photo.id : (X.pics || [])[X.photo ? i - 1 : i] || (X.pics || [])[0]); if (!id) return null; const q = PIC(id) || { ar: (X.photo || {}).ar || 1.5, x: .5, y: .5 }, o = { t: 'i', src: id, x, y, w, h, ar: q.ar, cr: [a.fx ?? q.x, a.fy ?? q.y, a.z || 1], lk: 1 }; for (const k of ['mk', 'sm', 'cp']) if (a[k]) o[k] = a[k]; X.o.push(o); return o; };
const prop = (X, id, cx, cy, h) => { const p = id && PIC(id); if (!p || X.nc) return null; const w = h * p.ar, o = { t: 'i', src: id, x: cx - w / 2, y: cy - h / 2, w, h, ar: p.ar }; X.o.push(o); return o; };
const line = (X, x, y, w, h, c) => { X.o.push({ t: 'r', x, y, w, h, c, lk: 1 }); };
const title = (X, b, a = {}) => { const C = X.C, n = X.o.length; X.runs(X.main, X.F, b, { c: C.ink, hi: C.hi, wide: 1.03, air: .02, role: 'main', ...a }); X.o.slice(n).forEach(o => { if (o.role === 'main' && o.c === C.hi) o.g = hg(C); }); return X.o.slice(n); };
const nameIt = X => X.logo ? { logo: X.logo } : X.name ? { t: X.name, f: 'modern', role: 'name' } : null;
const has = X => X.name || X.logo || X.info || X.phone;
/* 아래 정보: 상호 | 안내 | 전화. 얇은 세로줄로만 나눈다 */
const foot = (X, b, al = 'l', a = {}) => {
  const C = X.C, ink = a.c || C.ink, sb = a.sb || C.sb || ink, it = [nameIt(X), X.info && { t: X.info.replace(/\n/g, '  '), c: sb }, X.phone && { t: X.phone, icon: 1, c: a.hi || C.hi, k: 1.14 * (X.tw.ph || 1), f: 'modern', role: 'phone' }].filter(Boolean); if (!it.length) return;
  const W1 = i => i.logo ? i.logo.ar * 1.3 : (HB.text(i.t, i.f || X.G).w + (i.icon ? 1.2 : 0)) * (i.k || 1), gap = 1.5, tot = it.reduce((s, i) => s + W1(i), 0) + gap * (it.length - 1); let s = Math.min(b.h, b.w / tot), sx = 1; if (s < b.h) { sx = .88; s = Math.min(b.h, b.w / (tot * sx)); }
  let x = al === 'c' ? b.x + (b.w - tot * s * sx) / 2 : al === 'r' ? b.x + b.w - tot * s * sx : b.x; const cy = b.y + b.h / 2;
  it.forEach((i, n) => { if (n) { const lx = x + gap * s * sx / 2; line(X, lx - s * .022, cy - s * .4, s * .044, s * .8, mix(C.bg, ink, .42)); x += gap * s * sx; } const k = i.k || 1, S = s * k; if (i.logo) { const h = s * 1.3, w = h * i.logo.ar; X.o.push({ t: 'i', src: i.logo.id, x, y: cy - h / 2, w, h }); x += w * sx; return; } if (i.icon) { X.shape('phone', x, cy - S * .42, S * .84 * sx, S * .84, i.c); x += 1.2 * S * sx; } const w = HB.text(i.t, i.f || X.G).w * S * sx, q = { t: 't', text: i.t, f: i.f || X.G, s: S, x, y: cy - S / 2, w, h: S, al: 'c', c: i.c || ink, role: i.role || 'info' }; if (sx !== 1) q.sx = sx; X.o.push(q); x += w; });
};
/* 글 묶음: 작은 글자 → 제목 → 정보 */
const block = (X, b, al = 'l', a = {}) => { if (HB.lockup) return HB.lockup(X, b, al, { ...a, plain: 1 });
  const f = has(X) && !a.nofoot, fh = f ? b.h * .15 : 0, sh = X.sub ? b.h * (a.nofoot ? .19 : .145) : 0, g1 = b.h * .085, g2 = b.h * .115; let y = b.y;
  if (sh) { X.text(X.sub, X.G, { x: b.x, y, w: b.w, h: sh }, { c: a.sub || X.C.sb || X.C.ink, al, role: 'sub', ls: .01 }); y += sh + g1; }
  title(X, { x: b.x, y, w: b.w, h: b.y + b.h - y - (f ? fh + g2 : 0) }, { al, lines: X.W / X.H < 1.7 ? 3 : X.W / X.H < 3.2 ? 2 : 1, ...(a.t || {}) }); if (f) foot(X, { x: b.x, y: b.y + b.h - fh, w: b.w, h: fh }, al, a.f || {});
};
/* 글자가 끝나는 곳까지는 사진을 옅게, 그 뒤로 또렷하게 */
const soften = (X, o) => {
  if (!o) return; let R = 0; for (const q of X.o) if (q.t === 't' && q.role === 'main') { const w = HB.text(q.text, q.f, q.ls || 0).w * q.s * (q.sx || 1), l = q.al === 'l' ? q.x : q.x + (q.w - w) / 2; R = Math.max(R, l + w); }
  const r = (R - o.x) / o.w; if (r < .16) return; o.mk = { a: 0, s: [[0, 0], [Math.max(.03, r - .26), .06], [Math.min(.7, r), .26], [Math.min(.94, r + .24), 1], [1, 1]] };
};
/* 세로쓰기: 낱말마다 한 덩어리. 두 자리 숫자는 옆으로 나란히 */
const vjoin = w => (w.match(/(?<![\d,])\d{2}(?![\d,])|./gu) || []).join('\n');
const vtxt = (X, y0, y1) => {
  const { W, C } = X, ws = X.main.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean).map(vjoin), n = ws.map(w => w.split('\n').length), gap = .55, two = !!X.sub, cw = W * (two ? .6 : .7), x = two ? W * .3 : (W - cw) / 2, U = n.reduce((a, b) => a + b, 0) + gap * (ws.length - 1), h = y1 - y0, S = Math.min(cw / Math.max(...ws.map(w => HB.text(w, X.F, 0, 1.1).w)), h / (U * 1.1)), tot = U * 1.1 * S; let y = y0 + Math.max(0, (h - tot) * .5);
  ws.forEach((w, i) => { const bh = n[i] * 1.1 * S, hi = ws.length > 1 && i === ws.length - 1; X.text(w, X.F, { x, y, w: cw, h: bh }, { c: hi ? C.hi : C.ink, lh: 1.1, role: 'main', max: S * 1.02, wide: 1.04 }); const o = X.o[X.o.length - 1]; if (hi && o.role === 'main') o.g = hg(C); y += bh + gap * 1.1 * S; });
  if (two) { const q = Math.max(0, (h - tot) * .5), sw = X.sub.replace(/\s+/g, ' ').trim().split(' ').map(vjoin).join('\n\n'); X.text(sw, X.G, { x: W * .1, y: y0 + q, w: W * .13, h: Math.min(h - q, Math.max(tot, h * .6)) }, { c: C.sb, lh: 1.15, role: 'sub', va: 't' }); }
};
const veil = (c, st) => st.map(([p, o]) => [p, c, o]);
const tb = (X, r) => ({ x: pad(X).x, y: pad(X).y, w: X.W * r - pad(X).x, h: X.H - 2 * pad(X).y });
const bigCount = q => /(\d[\d,.]*\s?(?:%|원|만원|배|주년))|1\+1/.exec(q || '');

/* ---------- 가로형 ---------- */
Object.assign(L, {
  phnat: { mood: 'photo', min: 1.15, pic: 1, auto: 1, f(X) { const { W, H, C } = X, w = Math.min(W * .62, Math.max(W * .5, H * 2.6)); X.bgg = { a: 0, s: [[0, C.g[0]], [.5, C.bg], [1, C.bg]] }; const o = pic(X, 0, W - w, -40, w + 40, H + 80, { mk: { a: 0, s: [[0, 0], [.12, .12], [.42, 1], [1, 1]] } }); block(X, tb(X, W / H > 3 ? .6 : .64)); soften(X, o); } },
  phcut: { mood: 'photo clean', min: 1.15, pic: 1, f(X) { const { W, H, C } = X, x = W * .585, u = Math.max(H * .014, 6); X.bgg = G(C, 0); pic(X, 0, x, -40, W - x + 40, H + 80); line(X, x - u, -40, u, H + 80, C.ac); block(X, tb(X, .56)); } },
  phslant: { mood: 'photo strong', min: 2.6, pic: 1, f(X) { const { W, H, C } = X, x = W * .56, d = H * .34, u = H * .035; X.bgg = G(C, 0); pic(X, 0, x - 20, -40, W - x + 60, H + 80); X.deco([[C.ac, [['M', -40, -40], ['L', x + d + u, -40], ['L', x + u, H + 40], ['L', -40, H + 40], ['Z']]], [C.g[1], [['M', -40, -40], ['L', x + d, -40], ['L', x, H + 40], ['L', -40, H + 40], ['Z']]]]); X.o[X.o.length - 1].nog = 1; block(X, tb(X, .55)); } },
  phfull: { mood: 'photo lux', min: .8, pic: 1, low: 1.4, f(X) { const { W, H, C } = X, d = C.dark ? C.g[0] : '#10131a', D = { ...C, ink: '#ffffff', sb: '#e6e8ee', bg: d, hi: C.dark ? C.hi : '#ffe0a3', dark: true }; if (W / H > 2.4 && !X.photo) { const j = X.pics.findIndex(z => (PIC(z) || {}).ar > 1.2); if (j > 0) X.pics = [X.pics[j], ...X.pics.filter((_, i) => i !== j)]; } X.bgg = { a: 0, s: [[0, d], [1, mix(d, '#ffffff', .1)]] }; X.C = D; pic(X, 0, -40, -40, W + 80, H + 80, { sm: { a: 0, s: veil(d, [[0, .72], [.25, .66], [.5, .62], [.75, .66], [1, .72]]) } }); const p = pad(X); block(X, { x: p.x, y: p.y, w: W - 2 * p.x, h: H - 2 * p.y }, 'c'); X.C = C; } },
  phbar: { mood: 'photo strong clean', min: 2.4, pic: 1, f(X) { const { W, H, C } = X, f = has(X), bh = f ? H * .235 : 0, w = W * .56, p = pad(X), bc = C.dark ? mix(C.g[0], '#000000', .42) : C.ac, bi = C.dark ? '#ffffff' : C.ai, bh2 = C.dark ? C.hi : C.ai, D = { ...C, bg: bc, ink: bi, hi: bh2, sb: bi }; X.bgg = G(C, 0); const po = pic(X, 0, W - w, -40, w + 40, H - bh + 40, { mk: { a: 0, s: [[0, 0], [.34, 1], [1, 1]] } }); if (f) line(X, -40, H - bh, W + 80, bh + 40, bc); block(X, { x: p.x, y: H * .11, w: W * .56 - p.x, h: H - bh - H * .22 }, 'l', { nofoot: 1 }); soften(X, po); if (f) { X.C = D; foot(X, { x: p.x, y: H - bh * .5 - H * .062, w: W - 2 * p.x, h: H * .124 }, 'l', { c: bi, sb: bi, hi: bh2 }); X.C = C; } } },
  gprop: { mood: 'grad strong clean cute lux', min: 1.15, low: 1.3, f(X) { const { W, H, C } = X, id = X.clips[0], q = !X.nc && id && PIC(id), ph = q ? Math.min(H * .84, W * .3 / q.ar) : 0, cx = W - pad(X).x - Math.max(ph * (q ? q.ar : 0) / 2, H * .3), v = C.dark ? mix(C.g[1], '#ffffff', .22) : '#ffffff'; X.bgg = q ? { r: 1, x: cx / W, y: .55, k: .5, s: [[0, v], [.45, C.g[1]], [1, C.g[0]]] } : G(C, 0); if (q) prop(X, id, cx, H * .5, ph); const b = tb(X, 1); b.w = (q ? cx - ph * q.ar / 2 - H * .16 : W - pad(X).x) - b.x; block(X, b, q ? 'l' : 'c'); } },
  gnum: { mood: 'strong clean grad', min: 2.8, need: q => !!(bigCount(q.main) || bigCount(q.sub)), f(X) { const { W, H, C } = X, p = pad(X), m = bigCount(X.main) || bigCount(X.sub), n = m[0].replace(/\s/g, ''), inM = (X.main || '').includes(m[0]), rest = inM ? X.main.replace(m[0], ' ').replace(/\s+/g, ' ').trim() : X.main, km = X.main, ks = X.sub; X.bgg = G(C, 0); const nw = W * .33, x0 = W - p.x - nw; line(X, x0 - H * .2, H * .22, Math.max(4, H * .008), H * .56, mix(C.bg, C.ink, .3)); X.text(n, 'blackhan', { x: x0, y: H * .17, w: nw, h: H * .66 }, { c: C.hi, role: 'num', wide: 1 }); const o = X.o[X.o.length - 1]; if (o.role === 'num') o.g = hg(C); X.main = rest || X.sub || X.name || n; if (!rest) X.sub = ''; else if (!inM && X.sub) X.sub = X.sub.replace(m[0], ' ').replace(/\s+/g, ' ').trim(); block(X, { x: p.x, y: p.y, w: x0 - H * .36 - p.x, h: H - 2 * p.y }); X.main = km; X.sub = ks; } },
  mini: { mood: 'clean strong grad', min: 2.6, need: q => [q.info, q.phone, q.name].filter(Boolean).length >= 2, f(X) { const { W, H, C } = X, p = pad(X), rw = W * .235, x1 = W - p.x - rw; X.bgg = G(C, 0); line(X, -40, -40, 40 + Math.max(H * .09, 40), H + 80, C.ac); const K = { n: X.name, i: X.info, h: X.phone, l: X.logo }; block(X, { x: p.x + H * .07, y: H * .17, w: x1 - H * .24 - p.x - H * .07, h: H * .66 }, 'l', { nofoot: 1 }); line(X, x1 - H * .1, H * .2, Math.max(4, H * .008), H * .6, mix(C.bg, C.ink, .28)); const R = [K.l ? { logo: K.l } : K.n && { t: K.n, f: 'modern', c: C.ink, role: 'name' }, K.i && { t: K.i, c: C.sb, role: 'info' }, K.h && { t: K.h, c: C.hi, f: 'modern', role: 'phone', k: 1.2 }].filter(Boolean), rh = H * .6 / R.length; R.forEach((r, i) => { const b = { x: x1, y: H * .2 + rh * i + rh * .14, w: rw, h: Math.min(rh * .72, H * .19) }; b.y = H * .2 + rh * i + (rh - b.h) / 2; if (r.logo) X.o.push({ t: 'i', src: r.logo.id, x: x1, y: b.y, w: Math.min(rw, b.h * r.logo.ar), h: b.h }); else X.text(r.t, r.f || X.G, b, { c: r.c, al: 'l', role: r.role, lines: r.role === 'info' ? 2 : 1, max: H * (r.role === 'phone' ? .16 : .13), lh: 1.3 }); }); } },
  abs: { mood: 'lux clean trad strong grad', low: .7, min: .8, need: () => 1, ab: 1, f(X) { const { W, H, C } = X, d = C.g[0], lx = C.mood === 'lux' || C.mood === 'trad'; X.bgg = G(C, 0); if (C.ab && PIC('p:' + C.ab)) pic(X, 0, -40, -40, W + 80, H + 80, { id: 'p:' + C.ab, sm: { a: 0, s: veil(d, C.dark ? [[0, .3], [.26, .74], [.74, .74], [1, .3]] : [[0, .4], [.26, .72], [.74, .72], [1, .4]]) } }); const p = pad(X); if (lx) { const m = H * .075, u = Math.max(4, H * .007), c = mix(C.ac, C.bg, .15); line(X, p.x * .6, m, W - p.x * 1.2, u, c); line(X, p.x * .6, H - m - u, W - p.x * 1.2, u, c); } block(X, { x: p.x, y: lx ? H * .185 : p.y, w: W - 2 * p.x, h: lx ? H * .63 : H - 2 * p.y }, 'c'); } },
  /* ---------- 세로형 ---------- */
  tnat: { mood: 'photo', min: .3, max: .8, pic: 1, auto: 1, f(X) { const { W, H, C } = X; X.bgg = { a: 90, s: [[0, C.bg], [.55, C.bg], [1, C.g[0]]] }; pic(X, 0, -40, -40, W + 80, H * .52 + 40, { mk: { a: 90, s: [[0, 1], [.6, 1], [1, 0]] } }); tblock(X, H * .5, H * .955); } },
  tcut: { mood: 'photo clean strong', min: .3, max: .8, pic: 1, f(X) { const { W, H, C } = X, y = H * .46, u = Math.max(5, H * .004); X.bgg = G(C, 90); pic(X, 0, -40, -40, W + 80, y + 40); line(X, -40, y, W + 80, u, C.ac); tblock(X, y + H * .035, H * .955); } },
  tfull: { mood: 'photo lux', low: .6, min: .3, max: .8, pic: 1, f(X) { const { W, H, C } = X, d = C.dark ? C.g[0] : '#10131a', D = { ...C, ink: '#ffffff', sb: '#e6e8ee', bg: d, hi: C.dark ? C.hi : '#ffe0a3', dark: true }; X.bgg = { a: 90, s: [[0, d], [1, d]] }; X.C = D; const sq = !X.photo && /^p:(friends|safe|crowd|track)$/.test(X.pics[0]); if (sq) pic(X, 0, -40, H * .3, W + 80, H * .46, { mk: { a: 90, s: [[0, 0], [.26, 1], [.7, 1], [1, 0]] } }); else pic(X, 0, -40, -40, W + 80, H + 80, { sm: { a: 90, s: veil(d, [[0, .86], [.34, .6], [.54, .1], [.7, .3], [.84, .86], [1, .95]]) } }); const mx = W * .09, sh = X.sub ? H * .05 : 0; if (sh) X.text(X.sub, X.G, { x: mx, y: H * .05, w: W - 2 * mx, h: sh }, { c: D.sb, lines: 2, role: 'sub' }); ttl(X, { x: mx, y: H * .07 + sh, w: W - 2 * mx, h: H * .33 - sh }); tfoot(X, H * .8, H * .955); X.C = C; } },
  tgprop: { mood: 'grad strong clean cute lux', min: .3, max: .8, f(X) { const { W, H, C } = X, id = X.clips[0], q = !X.nc && id && PIC(id), ph = q ? Math.min(H * .3, W * .74 / q.ar) : 0, cy = H * .62, v = C.dark ? mix(C.g[1], '#ffffff', .22) : '#ffffff', mx = W * .09, sh = X.sub ? H * .055 : 0; X.bgg = q ? { r: 1, x: .5, y: cy / H, k: .46, s: [[0, v], [.5, C.g[1]], [1, C.g[0]]] } : G(C, 90); if (sh) X.text(X.sub, X.G, { x: mx, y: H * .055, w: W - 2 * mx, h: sh }, { c: C.sb, lines: 2, role: 'sub' }); ttl(X, { x: mx, y: H * .075 + sh, w: W - 2 * mx, h: (q ? cy - ph / 2 - H * .03 : H * .7) - H * .075 - sh }); if (q) prop(X, id, W / 2, cy, ph); tfoot(X, H * .81, H * .955); } },
  tabs: { mood: 'lux clean trad strong grad', low: .7, min: .3, max: .8, ab: 1, f(X) { const { W, H, C } = X, d = C.g[0], lx = C.mood === 'lux' || C.mood === 'trad'; X.bgg = G(C, 90); if (C.ab && PIC('p:' + C.ab)) pic(X, 0, -40, -40, W + 80, H + 80, { id: 'p:' + C.ab, sm: { a: 90, s: veil(d, C.dark ? [[0, .6], [.5, .55], [1, .6]] : [[0, .5], [.5, .5], [1, .6]]) } }); const u = Math.max(3, W * .006), m = W * .09, c = mix(C.ac, C.bg, .15), y0 = H * .1, y1 = H * .74; if (lx) { line(X, m, y0, W - 2 * m, u, c); line(X, m, y1, W - 2 * m, u, c); } else line(X, m, y0, W * .16, H * .006, C.ac); const sh = X.sub ? H * .06 : 0, al = lx ? 'c' : 'l'; ttl(X, { x: m, y: y0 + H * .05, w: W - 2 * m, h: y1 - y0 - H * .1 - (sh ? sh + H * .03 : 0) }, { al }); if (sh) X.text(X.sub, X.G, { x: m, y: y1 - sh - H * .035, w: W - 2 * m, h: sh }, { c: C.sb, lines: 2, role: 'sub', al }); tfoot(X, H * .79, H * .955, al); } },
  /* ---------- 세로쓰기(폭이 아주 좁은 현수막) ---------- */
  vnat: { mood: 'photo', max: .3, pic: 1, auto: 1, f(X) { const { W, H, C } = X; X.bgg = { a: 90, s: [[0, C.g[0]], [.6, C.bg], [1, C.bg]] }; pic(X, 0, -40, H * .62, W + 80, H * .38 + 40, { mk: { a: 90, s: [[0, 0], [.36, 1], [1, 1]] }, sm: { a: 90, s: veil(C.bg, [[0, 0], [.5, .08], [.72, .8], [1, .94]]) } }); vtxt(X, H * .035, H * .69); tfoot(X, H * .895, H * .98); } },
  vcut: { mood: 'photo clean strong', max: .3, pic: 1, f(X) { const { W, H, C } = X, y = H * .2, u = Math.max(5, W * .014); X.bgg = G(C, 90); pic(X, 0, -40, -40, W + 80, y + 40); line(X, -40, y, W + 80, u, C.ac); vtxt(X, y + H * .035, H * .87); tfoot(X, H * .895, H * .98); } },
  vfull: { mood: 'photo lux', max: .3, old: 1, pic: 1, f(X) { const { W, H, C } = X, d = C.dark ? C.g[0] : '#10131a', D = { ...C, ink: '#ffffff', sb: '#e6e8ee', bg: d, hi: C.dark ? C.hi : '#ffe0a3', dark: true }; X.bgg = { a: 90, s: [[0, d], [1, d]] }; X.C = D; pic(X, 0, -40, -40, W + 80, H + 80, { sm: { a: 90, s: veil(d, [[0, .62], [.4, .5], [.8, .62], [1, .9]]) } }); vtxt(X, H * .04, H * .86); tfoot(X, H * .895, H * .98); X.C = C; } },
  vgrad: { mood: 'grad strong clean', max: .3, f(X) { const { W, H, C } = X, f = has(X), bh = f ? H * .115 : 0, bc = C.dark ? mix(C.g[0], '#000000', .42) : C.ac, bi = C.dark ? '#ffffff' : C.ai; X.bgg = G(C, 90); if (f) { line(X, -40, H - bh, W + 80, bh + 40, bc); } else line(X, -40, H - W * .06, W + 80, W * .06 + 40, C.ac); line(X, W * .5 - W * .09, H * .035, W * .18, Math.max(6, W * .014), C.ac); vtxt(X, H * .06, H - bh - H * .035); if (f) { X.C = { ...C, bg: bc, ink: bi, sb: bi, hi: C.dark ? C.hi : C.ai }; tfoot(X, H - bh + H * .012, H * .985); X.C = C; } } },
  vprop: { mood: 'grad strong clean cute lux', max: .3, need: () => 1, f(X) { const { W, H, C } = X, id = X.clips[0], q = !X.nc && id && PIC(id), ph = q ? Math.min(H * .17, W * .74 / q.ar) : 0, cy = H * .87 - H * .03 - ph / 2, v = C.dark ? mix(C.g[1], '#ffffff', .22) : '#ffffff'; X.bgg = q ? { r: 1, x: .5, y: cy / H, k: .3, s: [[0, v], [.6, C.g[1]], [1, C.g[0]]] } : G(C, 90); if (q) prop(X, id, W / 2, cy, ph); vtxt(X, H * .035, q ? cy - ph / 2 - H * .03 : H * .86); tfoot(X, H * .895, H * .98); } },
  vabs: { mood: 'lux clean trad', max: .3, ab: 1, f(X) { const { W, H, C } = X, d = C.g[0], m = W * .07, u = Math.max(4, W * .008), c = mix(C.ac, C.bg, .15); X.bgg = G(C, 90); if (C.ab && PIC('p:' + C.ab)) pic(X, 0, -40, -40, W + 80, H + 80, { id: 'p:' + C.ab, sm: { a: 90, s: veil(d, C.dark ? [[0, .55], [.5, .6], [1, .7]] : [[0, .6], [.5, .6], [1, .7]]) } }); line(X, m, m, W - 2 * m, u, c); line(X, m, H * .875, W - 2 * m, u, c); vtxt(X, m + H * .03, H * .85); tfoot(X, H * .895, H * .98); } }
});
function ttl(X, b, a = {}) { const C = X.C, n = X.o.length; X.text(X.main, X.F, b, { c: C.ink, lines: 4, role: 'main', lh: 1.22, ...a }); }
/* 세로형 아래쪽 글 묶음 */
function tblock(X, y0, y1) { const { W, H, C } = X, mx = W * .09, f = has(X), fh = f ? H * .145 : 0, sh = X.sub ? H * .058 : 0, h = y1 - y0; ttl(X, { x: mx, y: y0, w: W - 2 * mx, h: h - fh - (f ? H * .03 : 0) - (sh ? sh + H * .024 : 0) }); if (sh) X.text(X.sub, X.G, { x: mx, y: y1 - fh - (f ? H * .03 : 0) - sh, w: W - 2 * mx, h: sh }, { c: C.sb, lines: 2, role: 'sub', lh: 1.35 }); if (f) tfoot(X, y1 - fh, y1); }
function tfoot(X, y0, y1, al = 'c') { const { W, C } = X, mx = W * .09, it = [X.logo ? { logo: X.logo } : X.name && { t: X.name, f: 'modern', c: C.ink, role: 'name', k: 1 }, X.info && { t: X.info, c: C.sb, role: 'info', k: .92 }, X.phone && { t: X.phone, c: C.hi, f: 'modern', role: 'phone', k: 1.32 * (X.tw.ph || 1), icon: 1 }].filter(Boolean); if (!it.length) return; const tot = it.reduce((s, i) => s + (i.k || 1), 0) + .42 * (it.length - 1), u = Math.min((y1 - y0) / tot, W * .1); let y = y1 - u * tot; for (const i of it) { const h = u * (i.k || 1); if (i.logo) { const w = Math.min(h * i.logo.ar, W - 2 * mx); X.o.push({ t: 'i', src: i.logo.id, x: al === 'l' ? mx : (W - w) / 2, y, w, h: w / i.logo.ar }); } else if (i.icon) { const w0 = HB.text(i.t, i.f).w + 1.2, s = Math.min(h, (W - 2 * mx) / w0), x = al === 'l' ? mx : (W - w0 * s) / 2, yy = y + (h - s) / 2; X.shape('phone', x, yy + s * .08, s * .84, s * .84, i.c); X.o.push({ t: 't', text: i.t, f: i.f, s, x: x + 1.2 * s, y: yy, w: (w0 - 1.2) * s, h: s, al: 'c', c: i.c, role: 'phone' }); } else X.text(i.t, i.f || X.G, { x: mx, y, w: W - 2 * mx, h }, { c: i.c, al, role: i.role }); y += h + u * .42; } }
Object.assign(LN, { phnat: '자연스러운 사진', phcut: '사진 반반', phslant: '사선 사진', phfull: '사진 가득', phbar: '사진+정보 줄', gprop: '소품 강조', gnum: '숫자 강조', mini: '정갈한 글자', abs: '배경 무늬', tnat: '자연스러운 사진', tcut: '위쪽 사진', tfull: '사진 가득', tgprop: '소품 강조', tabs: '배경 무늬', vnat: '자연스러운 사진', vcut: '위쪽 사진', vfull: '사진 가득', vgrad: '정갈한 글자', vprop: '소품 강조', vabs: '배경 무늬' });
HB.PRO = { G, hg, pad, line, title, foot, block, has, vtxt, tfoot, ttl, tb, bigCount, veil };
})();
