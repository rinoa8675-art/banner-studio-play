/* 걸린 모습: 실제 사진 위에 시안을 천처럼 건다. 사진이 모자라는 왼쪽·위쪽은 뒤집어 이어 붙인다. */
'use strict';
(() => {
const put = (D, cx, cy, mw, mh) => { const a = D.w / D.h; let w = mw, h = w / a; if (h > mh) { h = mh; w = h * a; } return { x: cx - w / 2, y: cy - h / 2, w, h }; };
const nest = (D, p) => `<svg x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" viewBox="0 0 ${D.w} ${D.h}" preserveAspectRatio="none">${HB.inner(D)}</svg>`;
/* 천: 부드러운 그림자 + 시안 + 주름(밝고 어두운 곳) */
const cloth = (D, p, o = {}) => { const d = o.drop ?? Math.max(2, p.h * .035); let s = ''; for (const [k, a] of [[1.9, .06], [1.45, .08], [1, .12], [.5, .12]]) s += `<rect x="${p.x + d * k * .5}" y="${p.y + d * k}" width="${p.w}" height="${p.h}" rx="${d * k * .6}" fill="#0b1220" fill-opacity="${a}"/>`; const stiff = o.stiff || D.w / D.h < .8; return s + nest(D, p) + (stiff ? `<path fill="#fff" fill-opacity=".05" d="M${p.x} ${p.y}h${p.w * .5}v${p.h}h${-p.w * .5}Z"/>` : `<image href="scenes/fold.webp" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" preserveAspectRatio="none"/>`); };
const eyes = (D, p) => { const m = Math.min(p.w, p.h) * .06 + 2, r = Math.max(1.5, Math.min(p.h * .022, 3)); return HB.margins(D).F.pole ? `<path fill="#a9743f" d="M${p.x - 4} ${p.y - 6}h7v${p.h + 12}h-7ZM${p.x + p.w - 3} ${p.y - 6}h7v${p.h + 12}h-7Z"/>` : [[m, m], [p.w - m, m], [m, p.h - m], [p.w - m, p.h - m]].map(([a, b]) => `<circle cx="${p.x + a}" cy="${p.y + b}" r="${r}" fill="#dfe3e8" stroke="#59616c" stroke-width="${r * .5}"/>`).join(''); };
const rope = (x1, y1, x2, y2) => `<path d="M${x1} ${y1 + 1.4}L${x2} ${y2 + 1.4}" stroke="#0b1220" stroke-opacity=".28" stroke-width="2.4"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="#efe9dc" stroke-width="2.2"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="#8f8574" stroke-width="2.2" stroke-dasharray="1.6 3"/>`;
const ropes = (p, l, r) => [[p.x + 4, l], [p.x + p.w - 4, r]].map(([a, q]) => rope(a, p.y + 4, q, p.y - 9) + rope(a, p.y + p.h - 4, q, p.y + p.h + 9)).join('');
const foot = p => { const c = p.x + p.w / 2, b = p.y + p.h; return `<ellipse cx="${c + 4}" cy="${b + 6}" rx="${p.w * .8}" ry="${p.w * .1}" fill="#0b1220" fill-opacity=".28"/><path stroke="#2b3038" stroke-width="3.4" stroke-linecap="round" fill="none" d="M${c - p.w * .55} ${b + 8}L${c} ${b - 6}L${c + p.w * .55} ${b + 8}M${c} ${b - 6}V${b}"/>`; };
const caps = p => `<path fill="#aab1ba" d="M${p.x - 3} ${p.y - 4}h${p.w + 6}v5h${-p.w - 6}ZM${p.x - 3} ${p.y + p.h - 1}h${p.w + 6}v5h${-p.w - 6}Z"/>`;
/* 이름, 쓸 수 있는 비율, 사진, 사진 비율, [중심x, 중심y, 최대 폭, 최대 높이](사진 크기 기준 0~1), 거는 방식, 틀까지 포함한 폭 */
const S = (n, ok, img, ar, at, how, span, vs) => ({ n, ok, img, ar, at, how, span, vs });
const tall = a => a < .8, wide = a => a >= 1.05, AI = 1.8;
const W3 = (big, mid) => a => a >= 2.6 ? big : mid;
const SC = {
  rack: S('지정게시대', a => a >= 2.2, 'rack', 1.861, () => [.4995, .533, .545, .335], 'rack', .69, .66),
  center: S('청사 앞', wide, 'sc_center', AI, W3([.4925, .563, .47, .15], [.4925, .3, .3, .3]), 'wall'),
  apt: S('아파트 정문', wide, 'sc_apt', AI, W3([.5, .55, .68, .24], [.5, .52, .5, .4]), 'wall'),
  cafe: S('카페 앞', wide, 'sc_cafe', AI, W3([.5, .3, .68, .34], [.5, .28, .6, .42]), 'wall'),
  door: S('가게 문 옆', tall, 'sc_door', AI, () => [.48, .59, .3, .54], 'stand'),
  site: S('공사 현장', wide, 'sc_site', AI, W3([.5, .645, .68, .32], [.5, .645, .6, .34]), 'wall'),
  stage: S('행사장 무대', wide, 'sc_stage', AI, W3([.5, .33, .62, .26], [.5, .35, .5, .4]), 'hang'),
  park: S('축제장', wide, 'sc_park', AI, W3([.5, .47, .56, .24], [.5, .46, .44, .34]), 'post'),
  gym: S('헬스장', wide, 'sc_gym', AI, W3([.5, .43, .66, .34], [.5, .43, .5, .42]), 'wall'),
  hall: S('안내 데스크 앞', tall, 'sc_hall', AI, () => [.47, .57, .3, .54], 'stand'),
  salon: S('미용실 앞', wide, 'sc_salon', AI, W3([.5, .235, .66, .26], [.5, .22, .5, .3]), 'wall'),
  church: S('교회 앞', wide, 'sc_church', AI, W3([.465, .53, .62, .2], [.465, .5, .36, .3]), 'wall'),
  school: S('학교', wide, 'sc_school', AI, W3([.504, .36, .285, .3], [.504, .36, .26, .36]), 'wall', .46),
  tower: S('건물 외벽', a => a < .3 || a >= 1.05, 'sc_tower', AI, a => a < .3 ? [.515, .5, .3, .58] : [.515, .4, .5, .46], 'wall'),
  lobby: S('로비', tall, 'sc_lobby', AI, () => [.565, .55, .3, .54], 'stand'),
  clinic: S('병원 앞', wide, 'sc_clinic', AI, W3([.5, .322, .68, .29], [.5, .322, .6, .33]), 'wall'),
  food: S('식당 앞', wide, 'sc_food', AI, W3([.51, .28, .68, .33], [.51, .28, .6, .38]), 'wall'),
  shop: S('상가 건물', wide, 'sc_shop', AI, W3([.505, .47, .68, .175], [.505, .42, .5, .3]), 'wall')
};
/* 구분에 어울리는 장소. 앞에 있는 것이 기본 */
const BY = { dong: 'center rack apt', city: 'center rack park', hosp: 'clinic shop rack', acad: 'shop school rack', school: 'school rack', food: 'food shop rack', cafe: 'cafe shop food', shop: 'shop food rack', estate: 'shop apt rack', beauty: 'salon shop', gym: 'gym shop', church: 'church rack', club: 'stage rack park', corp: 'site shop rack', apt: 'apt rack', home: 'stage rack', season: 'rack center apt', fest: 'park stage rack', sports: 'stage park rack', pub: 'food shop', car: 'shop site rack', move: 'apt shop rack', inter: 'site shop apt', flower: 'cafe shop', pet: 'shop clinic', farm: 'rack shop', stay: 'rack cafe', travel: 'rack shop', law: 'shop tower rack', kids: 'school shop rack', senior: 'clinic center rack', sign: 'apt site shop' };
const BYT = { dong: 'hall lobby', city: 'hall lobby', hosp: 'lobby door', acad: 'door hall', school: 'hall door', food: 'door', cafe: 'door', shop: 'door', estate: 'door hall', beauty: 'door', gym: 'door', church: 'hall', club: 'hall stage', corp: 'hall lobby', apt: 'hall door', home: 'hall', season: 'hall lobby', fest: 'hall lobby', sports: 'hall lobby', flower: 'door', stay: 'lobby door', travel: 'lobby door', law: 'lobby hall', kids: 'hall door', senior: 'lobby hall', sign: 'hall door' };
const orgOf = D => (HB._S && HB._S.org) || (D.ex || '').split(':')[0] || (r => { const t = r ? Object.values(r.c || {}).join(' ') : D.name || ''; for (const [k, re] of [['hosp', /병원|의원|내과|치과|한의원|진료|접종|약국/], ['acad', /학원|수강|특강|신입생|과외/], ['school', /학교|입학|졸업|유치원/], ['food', /식당|칼국수|국밥|갈비|삼겹|메뉴|치킨|횟집/], ['cafe', /카페|커피|아메리카노|빵|베이커리/], ['estate', /임대|분양|전세|월세|매매|부동산/], ['beauty', /헤어|네일|피부|미용/], ['gym', /헬스|요가|필라테스|PT/], ['church', /교회|성탄|부활|부처|예배/], ['apt', /아파트|입주|승강기|분리배출|관리사무소/], ['dong', /주민|통장|동사무소|행정복지/], ['city', /시청|구청|군청|시민/], ['corp', /직원|안전제일|준공|공장/], ['club', /총회|동문|송년/], ['shop', /할인|세일|마트/]]) if (re.test(t)) return k; return ''; })(D.rec);
const okSc = (k, a) => Object.hasOwn(SC, k) && SC[k].ok(a);
const order = D => { const a = D.w / D.h, o = orgOf(D), pre = (HB.forOrg(tall(a) ? BYT : BY, o) || (tall(a) ? 'door hall lobby' : 'rack shop food')).split(' '), big = a < .3 || D.w >= 5500 && a <= 6 && D.pid === 'wall'; const t = D.rec ? Object.values(D.rec.c || {}).join(' ') : ''; if (!tall(a)) for (const [k, re] of [['park', /축제|한마당|장터|바자회|체육대회|운동회|걷기대회/], ['site', /공사|안전제일|착공|시공/], ['stage', /총회|송년|칠순|팔순|환갑|돌잔치|결혼|이취임|세미나|강연|설명회|콘서트|음악회/]]) if (re.test(t)) { pre.unshift(k); break; } if (big) pre.unshift('tower'); return [...new Set([...pre, ...Object.keys(SC)])].filter(k => okSc(k, a)); };
const mine = D => { const M = HB.mine, h = 1200 / M.ar, w = 1200 * M.s, bh = w * D.h / D.w; return `<image href="${HB.esc(HB.IMG[M.id])}" width="1200" height="${h}" preserveAspectRatio="none"/><g data-drag="1" style="cursor:grab">${cloth(D, { x: 1200 * M.x - w / 2, y: h * M.y - bh / 2, w, h: bh })}</g>`; };
HB.scenes = D => [...order(D).slice(0, 5).map(k => [k, SC[k].n]), ['mine', '내 사진']];
HB.sceneOf = (D, want) => want === 'mine' && HB.mine ? 'mine' : want && okSc(want, D.w / D.h) ? want : order(D)[0] || 'shop';
/* 잔디밭에 세운 기둥 두 개와 끈 */
const posts = (p, base) => [p.x - 20, p.x + p.w + 20].map((x, i) => { const ex = i ? p.x + p.w : p.x; return `<ellipse cx="${x + 3}" cy="${base}" rx="17" ry="3.4" fill="#0b1206" opacity=".45"/><rect x="${x - 3.6}" y="${p.y - 16}" width="7.2" height="${base - p.y + 16}" fill="#c4c9cf"/><rect x="${x - 3.6}" y="${p.y - 16}" width="2.2" height="${base - p.y + 16}" fill="#eef1f4"/><rect x="${x + 1.4}" y="${p.y - 16}" width="2.2" height="${base - p.y + 16}" fill="#8d949c"/><circle cx="${x}" cy="${p.y - 17}" r="4.8" fill="#dfe3e7"/><path d="M${x} ${p.y - 4}L${ex} ${p.y + 6}M${x} ${p.y + p.h + 4}L${ex} ${p.y + p.h - 6}" stroke="#f2f2ee" stroke-width="1.5"/>`; }).join('');
/* 놓을 칸(px)에 맞춘다. left·top·bottom: 다른 상자가 가리는 폭 */
HB.scene = (D, o = {}) => {
  const id = HB.sceneOf(D, o.id), W = o.W || 960, H = o.H || 380, L = o.left || 0, T = o.top || 0, B = o.bottom || 0;
  if (id === 'mine') { const h = 1200 / HB.mine.ar; return `<svg data-scene-view="mine" viewBox="0 0 1200 ${h}" preserveAspectRatio="xMidYMid ${o.fill ? 'slice' : 'meet'}" role="img" aria-label="내 사진에 걸어 본 모습">${mine(D)}</svg>`; }
  const s = SC[id], IW = 1200, IH = IW / s.ar, [px, py, mw, mh] = s.at(D.w / D.h), p = put(D, px * IW, py * IH, mw * IW, mh * IH), stand = s.how === 'stand'; if (stand) p.y = (py + mh / 2) * IH - p.h;
  const span = (s.span || 0) * IW || p.w * 1.34, cx = L + (W - L) / 2, cy = T + (H - T - B) / 2, narrow = W < 600, bx = p.x + p.w / 2, by = p.y + p.h / 2;
  let k = Math.min((W - L) * (narrow ? 1 : .97) / (narrow ? p.w * 1.06 : span), (H - T - B) * .96 / (s.vs ? s.vs * IH : p.h * (stand ? 1.12 : 1.25)), 2.2); k = Math.max(k, (W - cx) / (IW - bx), (W - L) / IW, H / IH * (L ? 1 : .86), L ? 0 : cx / bx);
  const mx = Math.min(L || 0, IW * k * .9), my = Math.min(H * .3, by * k), ox = Math.max(W - IW * k, Math.min(mx, cx - bx * k)), oy = Math.max(H - IH * k, Math.min(my, cy - by * k)), src = `scenes/${s.img}.jpg`, im = `<image href="${src}" width="${IW}" height="${IH.toFixed(1)}" preserveAspectRatio="none"/>`;
  const flipL = () => { if (s.how !== 'rack') return `<g transform="matrix(-1 0 0 1 .6 0)">${im}</g>`; /* 틀이 뒤집혀 보이지 않게 가장자리만 이어 붙인다 */ const e = IW * .14; let q = ''; for (let j = 0; j * e < ox / k + 2; j++) q += `<g transform="${j % 2 ? `matrix(1 0 0 1 ${-(j + 1) * e + .5 * j} 0)` : `matrix(-1 0 0 1 ${-j * e + .5 * (j + 1)} 0)`}"><svg x="0" y="0" width="${e}" height="${IH}" viewBox="0 0 ${e} ${IH}">${im}</svg></g>`; return q; };
  let bg = im; if (ox > .5) bg = flipL() + bg; if (oy > .5) bg = `<g transform="matrix(1 0 0 -1 0 .6)">${ox > .5 ? flipL() : ''}${im}</g>` + bg;
  const c = cloth(D, p, { stiff: stand }), body = s.how === 'rack' ? ropes(p, .1775 * IW, .8215 * IW) + c + eyes(D, p) : stand ? foot(p) + c + caps(p) : s.how === 'post' ? posts(p, IH * .775) + c + eyes(D, p) : s.how === 'hang' ? [.12, .5, .88].map(t => `<path d="M${p.x + p.w * t} ${p.y}V${p.y - 90}" stroke="#d9d2c4" stroke-opacity=".7" stroke-width="1.6"/>`).join('') + c + `<path fill="#c9ced6" d="M${p.x - 5} ${p.y - 3}h${p.w + 10}v4h${-p.w - 10}Z"/>` : c + eyes(D, p);
  return `<svg data-scene-view="${id}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${s.n}에 걸린 모습 미리보기"><g transform="translate(${ox.toFixed(1)} ${oy.toFixed(1)}) scale(${k.toFixed(4)})">${bg}${body}</g></svg>`;
};
HB.strip = () => '<img src="scenes/band.jpg" alt="" decoding="async">';
})();
