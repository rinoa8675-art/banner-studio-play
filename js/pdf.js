/* 일러스트레이터에서 바로 여는 출력 파일.
   - 글자는 모두 윤곽선, 색은 CMYK, 크기는 1/10 또는 1:1, 배경은 재단 여백까지 */
'use strict';
(() => {
const n3 = v => { const r = Math.round(v * 1000) / 1000; return String(Object.is(r, -0) ? 0 : r); };
const enc = s => { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 255; return b; };
const deflate = async u8 => { if (typeof CompressionStream === 'undefined') return null; const c = new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate')); return new Uint8Array(await new Response(c).arrayBuffer()); };
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const imgData = async src => { const im = await loadImg(src), c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); return g.getImageData(0, 0, c.width, c.height); };
const utf16 = s => { let h = 'FEFF'; for (let i = 0; i < s.length; i++) h += s.charCodeAt(i).toString(16).padStart(4, '0'); return '<' + h + '>'; };

/* scale: 0.1 | 1, bleed: 실제 크기 기준 mm */
HB.pdf = async (D, { scale = .1, bleed = 0 } = {}) => {
  await HB.loadFonts(HB.fontsOf(D));
  const pt = 72 / 25.4 * scale, bw = (D.w + bleed * 2) * pt, bh = (D.h + bleed * 2) * pt, X = v => n3((v + bleed) * pt), Y = v => n3(bh - (v + bleed) * pt);
  const colr = (c, op) => HB.cmyk(c).map(v => n3(v / 100)).join(' ') + ' ' + op;
  const path = segs => { let s = ''; for (const g of segs) { if (g[0] === 'Z') s += 'h\n'; else { for (let i = 1; i < g.length; i += 2) s += X(g[i]) + ' ' + Y(g[i + 1]) + ' '; s += { M: 'm', L: 'l', C: 'c' }[g[0]] + '\n'; } } return s; };
  const sh = [], shade = L => { const st = L.s, F = (a, b) => `<</FunctionType 2/Domain[0 1]/C0[${HB.cmyk(a[1]).map(v => n3(v / 100)).join(' ')}]/C1[${HB.cmyk(b[1]).map(v => n3(v / 100)).join(' ')}]/N 1>>`, P = st.slice(1).map((q, i) => F(st[i], q)), fn = P.length === 1 ? P[0] : `<</FunctionType 3/Domain[0 1]/Functions[${P.join('')}]/Bounds[${st.slice(1, -1).map(q => n3(q[0])).join(' ')}]/Encode[${P.map(() => '0 1').join(' ')}]>>`; sh.push(L.r ? `<</ShadingType 3/ColorSpace/DeviceCMYK/Coords[${X(L.c[0])} ${Y(L.c[1])} 0 ${X(L.c[0])} ${Y(L.c[1])} ${n3(L.R * pt)}]/Function ${fn}/Extend[true true]>>` : `<</ShadingType 2/ColorSpace/DeviceCMYK/Coords[${X(L.p[0])} ${Y(L.p[1])} ${X(L.q[0])} ${Y(L.q[1])}]/Function ${fn}/Extend[true true]>>`); return `/S${sh.length - 1} sh\n`; };
  let S = `q\n0 0 ${n3(bw)} ${n3(bh)} re W n\n${colr(D.bg, 'k')}\n0 0 ${n3(bw)} ${n3(bh)} re f\n1 j 1 J\n`; if (D.bgg) S += shade(HB.gline(D.bgg, D.w, D.h)); const imgs = [], seen = {};
  for (const o of D.o) { if (o.hide) continue; for (const p of HB.prims(o)) {
    if (p.pic) { const o = p.pic, key = JSON.stringify([o.src, o.w, o.h, o.cr, o.mk, o.sm, o.cp, o.fx]); if (!(key in seen)) { seen[key] = imgs.length; imgs.push(await HB.bake(o, loadImg)); } /* 사진을 자르는 모양은 벡터 경로로 넣어 실제 크기에서도 경계가 매끈하다 */
      const cl = o.cp && HB.CLIP[o.cp]; if (cl) S += 'q\n' + path(HB.tf(cl(o.w, o.h), p.m)) + 'W n\n'; const m = HB.mul(p.m, [o.w, 0, 0, o.h, 0, 0]), k = pt; S += `q ${[m[0] * k, -m[1] * k, -m[2] * k, m[3] * k, (m[4] + m[2] + bleed) * k, bh - (m[5] + m[3] + bleed) * k].map(n3).join(' ')} cm /I${seen[key]} Do Q\n${cl ? 'Q\n' : ''}`; continue; }
    if (p.img !== undefined) { const u = HB.IMG[p.img]; if (!u) continue; if (!(p.img in seen)) { seen[p.img] = imgs.length; imgs.push(await imgData(u)); } const m = p.m, k = pt;
      /* 단위 정사각형(아래→위) → 화면 좌표(위→아래) */
      const a = m[0] * k, b = -m[1] * k, c = -m[2] * k, d = m[3] * k, e = (m[4] + m[2] + bleed) * k, f = bh - (m[5] + m[3] + bleed) * k; S += `q ${[a, b, c, d, e, f].map(n3).join(' ')} cm /I${seen[p.img]} Do Q\n`; continue; }
    if (!p.segs.length) continue; const d = path(p.segs);
    if (p.grad) S += 'q\n' + d + (p.eo ? 'W* n\n' : 'W n\n') + shade(p.grad) + 'Q\n'; else if (p.fill) S += colr(p.fill, 'k') + '\n' + d + (p.eo ? 'f*\n' : 'f\n');
    if (p.stroke && p.sw) S += colr(p.stroke, 'K') + '\n' + n3(p.sw * pt) + ' w\n' + d + 'S\n';
  } }
  S += 'Q\n';
  const obj = [], parts = [], off = []; let len = 0; const put = x => { const u = typeof x === 'string' ? enc(x) : x; parts.push(u); len += u.length; };
  const stream = async (dict, data) => { const z = await deflate(data); return z && z.length < data.length ? [`<<${dict}/Filter/FlateDecode/Length ${z.length}>>\nstream\n`, z] : [`<<${dict}/Length ${data.length}>>\nstream\n`, data]; };
  const X0 = imgs.map((_, i) => `/I${i} ${6 + i * 2} 0 R`).join(''), box = `[0 0 ${n3(bw)} ${n3(bh)}]`, trim = `[${n3(bleed * pt)} ${n3(bleed * pt)} ${n3(bw - bleed * pt)} ${n3(bh - bleed * pt)}]`, now = new Date(), dt = `D:${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, 0)}${String(now.getDate()).padStart(2, 0)}`;
  obj.push(['<</Type/Catalog/Pages 2 0 R>>'], ['<</Type/Pages/Kids[3 0 R]/Count 1>>'], [`<</Type/Page/Parent 2 0 R/MediaBox${box}/BleedBox${box}/TrimBox${trim}/ArtBox${trim}/Contents 4 0 R/Resources<</ProcSet[/PDF/ImageC]/XObject<<${X0}>>${sh.length ? `/Shading<<${sh.map((x, i) => `/S${i} ${x}`).join('')}>>` : ''}>>>>`], await stream('', enc(S)), [`<</Title${utf16(D.name || '현수막')}/Producer(HB)/CreationDate(${dt})>>`]);
  for (let i = 0; i < imgs.length; i++) { const { width: w, height: h, data } = imgs[i], c = new Uint8Array(w * h * 4), al = new Uint8Array(w * h); let op = true;
    for (let j = 0, q = 0; j < data.length; j += 4, q += 4) { const r = data[j], g = data[j + 1], b = data[j + 2], m = Math.max(r, g, b), u = 255 / (m + 26 * (1 - m / 255) ** 2); /* 아주 어두운 곳은 색을 서서히 빼 얼룩을 막는다 */ if (m) { c[q] = (m - r) * u; c[q + 1] = (m - g) * u; c[q + 2] = (m - b) * u; } c[q + 3] = 255 - m; al[q >> 2] = data[j + 3]; if (data[j + 3] < 255) op = false; }
    obj.push(await stream(`/Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceCMYK/BitsPerComponent 8${op ? '' : `/SMask ${7 + i * 2} 0 R`}`, c)); obj.push(op ? ['null'] : await stream(`/Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceGray/BitsPerComponent 8`, al)); }
  put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'); obj.forEach((o, i) => { off.push(len); put(`${i + 1} 0 obj\n`); o.forEach(put); put(o.length > 1 ? '\nendstream\nendobj\n' : '\nendobj\n'); });
  const xr = len; put(`xref\n0 ${obj.length + 1}\n0000000000 65535 f \n` + off.map(v => String(v).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${obj.length + 1}/Root 1 0 R/Info 5 0 R>>\nstartxref\n${xr}\n%%EOF\n`);
  return new Blob(parts, { type: 'application/pdf' });
};
HB.svgFile = async (D, { scale = .1 } = {}) => { await HB.loadFonts(HB.fontsOf(D)); const keep = { ...HB.IMG }; await Promise.all([...new Set(D.o.filter(o => o.t === 'i' && /^[pc]:/.test(o.src)).map(o => o.src))].map(async id => { try { const r = await fetch(HB.picPath(id, 2)); if (!r.ok) return; const b = await r.blob(); HB.IMG[id] = await new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(b); }); } catch {} })); await HB.inlinePics(D); HB.clearO(); const out = new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n' + HB.svg(D, `width="${HB.f2(D.w * scale)}mm" height="${HB.f2(D.h * scale)}mm"`).replace(/ data-i="(\d+)"/g, ' id="obj$1"').replace(/<image href=/g, '<image xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href=')], { type: 'image/svg+xml' }); for (const k of Object.keys(HB.IMG)) if (/^[pc]:/.test(k)) { if (keep[k]) HB.IMG[k] = keep[k]; else delete HB.IMG[k]; } HB.clearO(); return out; };
HB.png = async (D, maxPx = 2000, type = 'image/png') => {
  await HB.loadFonts(HB.fontsOf(D)); await HB.inlinePics(D); const k = maxPx / Math.max(D.w, D.h), c = document.createElement('canvas'); c.width = Math.round(D.w * k); c.height = Math.round(D.h * k);
  const im = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(HB.svg(D, `width="${c.width}" height="${c.height}"`))); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); return new Promise(r => c.toBlob(r, type, .9));
};

/* ---------- 출력 전 점검 ---------- */
HB.check = D => {
  const F = HB.FINISH.find(f => f.id === D.fin) || HB.FINISH[0], r = [], k = Math.min(1, Math.min(D.w, D.h) / 500), mx = F.mx * k, my = F.my * k;
  const bb = o => { const m = HB.boxM(o), p = [[0, 0], [o.w, 0], [o.w, o.h], [0, o.h]].map(([x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]); const xs = p.map(q => q[0]), ys = p.map(q => q[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
  const T = D.o.filter(o => o.t === 't' && !o.hide), out = T.filter(o => { const b = bb(o); return b[0] < -1 || b[1] < -1 || b[2] > D.w + 1 || b[3] > D.h + 1; }), near = T.filter(o => { const b = bb(o); return !out.includes(o) && (b[0] < mx * .6 || b[1] < my * .6 || b[2] > D.w - mx * .6 || b[3] > D.h - my * .6); });
  if (!T.length) r.push(['bad', '글자가 하나도 없습니다']);
  if (out.length) r.push(['bad', `화면 밖으로 잘리는 글자: “${out[0].text.replace(/\n/g, ' ').slice(0, 14)}”`]);
  if (near.length) r.push(['warn', `가장자리에 가까운 글자: “${near[0].text.replace(/\n/g, ' ').slice(0, 14)}”. ${F.name} 마감이면 ${Math.round(mx / 10)}cm 안쪽이 안전합니다`]);
  const min = T.length ? Math.min(...T.map(o => o.s)) : 0; if (min && min < Math.min(D.w, D.h) * .028) r.push(['warn', `너무 작은 글자가 있습니다(높이 ${(min / 10).toFixed(1)}cm)`]);
  const miss = new Set(); T.forEach(o => [...o.text].forEach(c => { if (c.trim() && HB.glyphMissing(o.f, c)) miss.add(c); })); if (miss.size) r.push(['bad', '글꼴에 없는 글자: ' + [...miss].join(' ')]);
  /* 실제 크기로 뽑았을 때의 사진 해상도. 현수막은 30dpi, 가까이서 보는 배너·포스터는 60dpi 를 기준으로 본다 */
  const ph = D.o.filter(o => o.t === 'i' && !o.hide), far = Math.max(D.w, D.h) > 2500, dpis = ph.filter(o => !/^p:ab[a-z]+$/.test(o.src)).map(o => { const w = HB.IMG[o.src + '#w'] || HB.picW(o.src); return w ? w / ((o.ar ? HB.cover(o).w : o.w) / 25.4) : 0; }).filter(Boolean), low = dpis.length ? Math.round(Math.min(...dpis)) : 0;
  if (low && low < (far ? 26 : 60)) r.push([low < (far ? 13 : 30) ? 'bad' : 'warn', `사진이 흐리게 나올 수 있습니다(실제 크기 약 ${low}dpi). 더 큰 사진으로 바꾸거나 벡터 그림 시안을 골라 주세요`]);
  if (T.some(o => /0{3}-0{4}-0{4}/.test(o.text))) r.push(['bad', '전화번호가 예시(000-0000-0000) 그대로입니다']);
  if (!r.length) r.push(['ok', '글자 위치·크기·글꼴·사진 모두 이상 없습니다']); r.push(['ok', !ph.length ? '전부 벡터입니다. 실제 크기로 뽑아도 깨지지 않습니다' : low ? `글자와 도형은 벡터, 사진은 실제 크기에서 약 ${low}dpi입니다` : '글자와 도형은 벡터이고, 바탕 무늬만 그림입니다']); return r;
};
/* 지정게시대 규정 점검(안성시·김포시 지침 기준. 지역마다 다르므로 참고용) */
HB.govCheck = D => {
  const T = D.o.filter(o => !o.hide), tx = T.filter(o => o.t === 't'), r = [], hsv = h => { const [a, b, c] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), M = Math.max(a, b, c), m = Math.min(a, b, c); return [M ? (M - m) / M : 0, M]; }, [sat, val] = hsv(D.bg), cols = new Set([D.bg.toLowerCase()]); T.forEach(o => { if (o.c && o.t !== 'q') cols.add(o.c.toLowerCase()); if (o.t === 'v' && !o.k) o.p.forEach(p => cols.add(p[0].toLowerCase())); });
  const k = Math.min(1, D.h / 700), mx = Math.min(200, D.w * .05) - 2, my = 100 * k - 2; r.push([sat <= .24 && val >= .82 ? 'ok' : 'warn', '바탕색은 흰색이나 옅은 색']); r.push([cols.size <= 5 ? 'ok' : 'warn', `색은 바탕까지 5개 이내(지금 ${cols.size}개)`]); r.push([new Set(tx.map(o => o.f)).size <= 3 ? 'ok' : 'warn', '글씨체 3개 이내']); r.push([tx.some(o => o.sw || o.sh) ? 'warn' : 'ok', '글자 테두리·그림자 없음']); r.push([tx.every(o => o.x >= mx && o.x + o.w <= D.w - mx && o.y >= my * .55 && o.y + o.h <= D.h - my) ? 'ok' : 'warn', '여백 좌우 20cm, 위아래 10cm']); r.push([T.some(o => o.t === 'i' && o.lk) ? 'warn' : 'ok', '바탕에 사진 없음']); return r;
};
HB.margins = D => { const F = HB.FINISH.find(f => f.id === D.fin) || HB.FINISH[0], k = Math.min(1, Math.min(D.w, D.h) / 500); return { F, mx: F.mx * k, my: F.my * k }; };
})();
