/* 새 시안 묶음: 촌스러운 그림은 추천에서 빼고, 차분한 그림·고급 바탕·편집형 구도를 더한다 */
'use strict';
(() => {
const { mix, lum, contrast, P } = HB, L = HB.LAYS, LN = HB.LNAME, T = HB.ARTS, A = HB.ART, { G, hg, pad, line, foot, block, has, tfoot, vtxt, veil, pic } = HB.PRO, { lite, deep, lin, rad, at, pt, smooth, stroke, emit } = A, TAU = Math.PI * 2;
const uniq = X => X.photo ? [X.photo.id] : [...new Set(X.pics || [])];
const cell = (X, i, x, y, w, h, a = {}) => { const u = uniq(X); return pic(X, 0, x, y, w, h, { id: u[i % u.length], ...a }); };
const flat = c => ({ a: 0, s: [[0, c], [1, c]] });
const without = (X, ks, f) => { const k = {}; for (const z of ks) { k[z] = X[z]; X[z] = z === 'logo' ? null : ''; } f(); Object.assign(X, k); };
const withC = (X, C, f) => { const k = X.C; X.C = C; f(); X.C = k; };
const panel = C => contrast(C.ac, C.bg) > 1.9 ? [C.ac, C.ai] : [C.dark ? '#ffffff' : C.ink, C.dark ? C.bg : '#ffffff'];
const here = (C, t) => mix(C.g[0], C.g[C.g.length - 1], Math.max(0, Math.min(1, t)));

/* ---------- 색 조합 ---------- */
const add = (id, mood, name, g, ink, ac, ai, hi) => { const bg = mix(g[0], g[1], .4), dark = lum(bg) < .35; HB.PAL.push({ id, mood, name, bg, ink, ac, ai, hi, dk: mix(g[0], '#000000', .45), g, dark, sb: mix(bg, ink, dark ? .82 : .78), pro: 1 }); };
add('mo1', 'clean', '크림·숲', ['#f8f4ea', '#efe8d8'], '#17332a', '#1e4d3d', '#fff8e8', '#24684f');
add('mo2', 'lux', '크림·와인', ['#f9f4ec', '#f1e8dc'], '#32131b', '#7c1f31', '#fff4e6', '#96263b');
add('mo4', 'clean', '라벤더·남색', ['#f3f1fb', '#e3dff5'], '#1f1a44', '#4338a8', '#ffffff', '#4a3cc0');
add('mo7', 'lux', '차콜·샌드', ['#1f1d1b', '#322e2a'], '#ffffff', '#e2c69b', '#2a241c', '#eed6b0');
add('mo8', 'clean', '세이지', ['#edf2ea', '#dbe5d7'], '#1b3228', '#356b4b', '#ffffff', '#2c6a47');
add('mo9', 'strong', '남색·라임', ['#0f1a35', '#1a2b55'], '#ffffff', '#d5ee5e', '#111a30', '#dcf26e');
for (const k of ['mo1', 'mo2', 'mo7', 'mo8']) HB.NEUTRAL.add(k);

/* ---------- 촌스러운 그림은 추천에서 뺀다(이미 만든 시안은 그대로 열린다) ---------- */
for (const k of ['saekdong', 'lamp']) if (T[k]) T[k].off = 1;
T.balloon.only = /첫돌|돌잔치|백일|유치원|어린이집|키즈|어린이날|생일/;
T.peony.only = /결혼|웨딩|칠순|팔순|구순|환갑|회갑|고희|생신|어버이|스승|감사|한복|은혜/;
T.bojagi.only = /명절|추석|설날|설 |한가위|고향|첫돌|돌잔치|칠순|팔순|전통|한복|경로잔치|떡|한정식|칼국수|국밥|한마당|노래자랑/;
T.fall.only = /가을|단풍|추수|수확|햅쌀|독서|등산|추석/;

/* 오려 붙인 그림, 확성기 붙인 관공서형은 추천에서 뺀다. 그림은 편집 화면에서 직접 넣을 수 있다 */
for (const k of ['gprop', 'tgprop', 'vprop']) if (L[k]) L[k].old = 1;
if (L.govlogo) L.govlogo.need = c => !!c.logo;
/* 물결·대리석 바탕을 새 바탕 사진으로 */
for (const [id, ab] of Object.entries({ e1: 'shadeleaf', e7: 'shadeleaf', e4: 'marbleivory', e2: 'marbleivory', e3: 'shadeleaf', d1: 'golddust', d9: 'golddust', d3: 'velvet', d6: 'velvet', t5: 'silk' })) { const p = HB.PAL.find(z => z.id === id); if (p && HB.PHOTOS[ab]) p.ab = ab; }

/* ---------- 다시 그린 그림 ---------- */
/* 겹친 원: 같은 계열 색만 써서 차분하게 */
const soft = (C, k) => C.dark ? mix(here(C, .8), '#ffffff', k) : mix(here(C, .8), C.ac, k);
Object.assign(T.curve, { n: '겹친 원', p: 'zsky zmint zteal znight zivory', d(X, K, s, b) {
  const { W, H, C } = X, o = [], put = (x, y, r, k, k2) => o.push(k > .6 ? [C.dark ? C.ac : soft(C, .7), P.ell(x, y, r)] : [soft(C, k), P.ell(x, y, r), 0, lin(x - r, y - r, x + r, y + r, soft(C, k2), soft(C, k))]);
  if (s === 'top') { const u = Math.min(W * .62, b.h * .62); put(W * .86, b.h * .1, u * 1.12, .1, .2); put(W * .16, b.h * .3, u * .62, .16, .3); put(W * .56, b.h * .58, u * .36, .62, .7); }
  else { put(W - H * .1, H * .2, H * .98, .06, .14); put(W - H * .05, H * .86, H * .66, .13, .24); put(W - H * 1.16, H * .82, H * .2, .66, .74); }
  emit(X, o);
} });
/* 사선 면: 바탕 계열 두 겹에 가는 강조선 하나 */
Object.assign(T.beam, { n: '사선 면', p: 'zcobalt zcoral zblack zteal znight zwhite', d(X, K, s, b) {
  const { W, H, C } = X, o = [];
  if (s === 'top') { const h = b.h * .86, band = (y0, y1, c, c2) => o.push([c, P.poly([[-40, y0 + W * .2], [W + 40, y0 - W * .24], [W + 40, y1 - W * .24], [-40, y1 + W * .2]]), 0, lin(0, 0, W, 0, c, c2)]); band(-h * 2, h * .42, soft(C, .1), soft(C, .14)); band(h * .42, h * .72, soft(C, .22), soft(C, .28)); band(h * .77, h * .79, C.ac, C.ac); }
  else { const q = H * .46, band = (x0, x1, c, c2) => o.push([c, P.poly([[x0 + q, -40], [x1 + q, -40], [x1 - q * .2, H + 40], [x0 - q * .2, H + 40]]), 0, lin(x0, 0, x1, 0, c, c2)]); const x = b.x + b.w * .12, u = b.w * .3; band(x, x + H * .035, C.ac, C.ac); band(x + H * .12, x + u, soft(C, .24), soft(C, .2)); band(x + u, W + H, soft(C, .1), soft(C, .14)); }
  emit(X, o);
} });
/* 둥근 띠: 한 계열 색의 단계 */
Object.assign(T.ring, { p: 'zsky zcobalt zmint zteal zivory', d(X, K, s, b) {
  const { W, H, C } = X, z = C.id === 'zlemon' ? ['#17181c', '#ffd21f', '#17181c', '#ffd21f', '#17181c'] : [soft(C, .16), here(C, .9), soft(C, .42), here(C, .9), C.ac];
  if (s === 'top') A.rings(X, W * 1.02, -b.h * .04, Math.min(W * .98, b.h * .92), z); else A.rings(X, W + H * .06, H * 1.06, Math.min(H * 1.16, W + H * .06 - b.x), z);
} });

/* ---------- 새 그림 ---------- */
const petal = (x, y, a, l, w) => at([['M', 0, 0], ['C', l * .28, -w, l * .74, -w * .9, l, 0], ['C', l * .74, w * .55, l * .28, w * .7, 0, 0], ['Z']], x, y, a);
const vein = (x, y, a, l, w) => stroke([pt(x, y, a, l * .08), pt(x, y, a, l * .9)], w, w * .3);
/* 잎가지 하나: 휘어진 줄기에 잎을 어긋나게 단다 */
const twig = (o, R, x, y, a, len, bend, big, cs, line) => { const n = 9, p = []; let q = [x, y], t = a; for (let i = 0; i <= n; i++) { p.push(q); q = pt(q[0], q[1], t, len / n); t += bend / n; } o.push([line, stroke(p, len * .012, len * .004)]); t = a; for (let i = 1; i <= n; i++) { t += bend / n; const l = len * big * (1 - Math.abs(i / n - .45) * .75) * (.92 + R() * .16), sd = i % 2 ? 1 : -1, an = i === n ? t : t + sd * (.72 + R() * .16), c = cs[Math.floor(R() * cs.length)]; o.push([c, petal(p[i][0], p[i][1], an, l, l * .24), 0, lin(p[i][0], p[i][1], ...pt(p[i][0], p[i][1], an, l), deep(c, .14), lite(c, .12))]); o.push([mix(c, C0(line), .3), vein(p[i][0], p[i][1], an, l, l * .014)]); } };
const C0 = c => c;
T.bough = { n: '잎가지', t: '카페 꽃 자연 유기농 스파 네일 피부 결혼 감사 환경 정원 농산물 산지직송 건강 요가 필라테스 한의원 새가족 새 가족 부활절 친환경 힐링 봄 여름 초대', o: 'cafe beauty church hosp home', p: 'zivory zgreen zmint', sw: 1.9, calm: 1, fest: 1, d(X, K, s, b) {
  const { W, H, C, R } = X, o = [], cs = C.dark ? [mix(C.bg, '#cfe3c8', .42), mix(C.bg, '#e6d9a8', .5), mix(C.bg, '#a8c9a5', .34)] : ['#6f8f78', '#8fab8d', '#557863', '#b3c3a4'], ln = C.dark ? mix(C.bg, '#ffffff', .5) : '#4c6454';
  if (s === 'ends') { twig(o, R, W + H * .02, H * 1.04, -Math.PI * .8, H * .98, .55, .3, cs, ln); twig(o, R, -H * .02, -H * .04, Math.PI * .2, H * .98, .55, .3, cs, ln); }
  else if (s === 'top') { const u = Math.min(W * .95, b.h * .9); twig(o, R, W * 1.04, -b.h * .02, Math.PI * .8, u, -.5, .27, cs, ln); twig(o, R, W * .98, b.h * .5, Math.PI * .97, u * .62, -.45, .28, cs, ln); }
  else { twig(o, R, W + H * .04, H * 1.02, -Math.PI * .86, H * 1.42, .62, .26, cs, ln); twig(o, R, W + H * .06, H * .52, -Math.PI * .82, H * .86, .5, .28, cs, ln); }
  emit(X, o);
} };
T.confetti = { n: '색종이', t: '축하 오픈 개업 신장개업 개점 합격 졸업 입학 우승 당선 이벤트 기념 주년 첫돌 돌잔치 생일 환영 승진 개관 준공', o: 'club school acad food shop home', p: 'znight zwhite zsky zivory zgreen', sw: 2, fest: 1, d(X, K, s, b) {
  const { W, H, C, R } = X, o = [], cs = C.dark ? ['#f1cf86', '#ffffff', mix(C.bg, '#ffffff', .45), '#ff8f70'] : [C.ac, '#f0b64a', mix(C.ac, '#ffffff', .55), '#f07a5c'], u = Math.min(H, W) * (s === 'top' ? .052 : .06), S = s === 'ends' ? [[0, W * .17, 1], [W * .83, W, 0]] : s === 'top' ? [[0, W, 2]] : [[b.x, W, 0]], N = [];
  for (const [x0, x1, m] of S) for (let i = 0, k = 0; k < (s === 'ends' ? 17 : 30) && i < 900; i++) { const f = R(), x = x0 + (x1 - x0) * f, y = (s === 'top' ? b.h * .94 : H) * R(), d = m === 2 ? 1 - y / b.h * .85 : m ? 1 - f : f; if (R() > d * 1.15 || N.some(([a, c]) => Math.hypot(a - x, c - y) < u * 2.1)) continue; N.push([x, y]); k++; const c = cs[Math.floor(R() * cs.length)], a = R() * TAU, z = u * (.7 + R() * .6), t = R(); if (t < .5) o.push([c, at(P.rect(-z * .8, -z * .26, z * 1.6, z * .52, z * .1), x, y, a)]); else if (t < .75) o.push([c, P.ell(x, y, z * .36)]); else o.push([c, stroke(smoothPts(x, y, a, z), z * .2, z * .2)]); }
  emit(X, o);
} };
const smoothPts = (x, y, a, z) => Array.from({ length: 13 }, (_, i) => { const t = i / 12, q = pt(x, y, a, (t - .5) * z * 2.6); return pt(q[0], q[1], a + Math.PI / 2, Math.sin(t * TAU) * z * .4); });
T.stage = { n: '무대 조명', t: '공연 발표회 학예발표회 콘서트 음악회 연주회 노래자랑 축제 한마당 시상식 송년 송년회 연극 뮤지컬 초대 장기자랑', o: 'school acad club city church', p: 'znight zwine zblack', sw: 1.8, d(X, K, s, b) {
  const { W, H, C } = X, o = [], top = s === 'top', cx = top ? W * .5 : b.x + b.w * .56, h = top ? b.h : H, y1 = h * (top ? .96 : .92), w = top ? W * .34 : H * .42, bgAt = x => top ? here(C, .1) : here(C, x / W), cone = (x0, x1, r, k) => { const c = mix(bgAt(cx), '#fff0c8', k); o.push([c, P.poly([[x0 - h * .012, -40], [x0 + h * .012, -40], [x1 + r, y1], [x1 - r, y1]]), 0, lin(x0, 0, x1, y1, mix(bgAt(cx), '#fff0c8', Math.min(1, k * 2.6)), mix(bgAt(cx), '#fff0c8', k * .5))]); };
  cone(cx - w * 1.35, cx - w * .12, w * .52, .1); cone(cx + w * 1.35, cx + w * .12, w * .52, .1); cone(cx, cx, w * .62, .2);
  const e = (r, ry, k) => o.push([mix(bgAt(cx), '#fff0c8', k), P.ell(cx, y1, r, ry)]); e(w * 1.15, h * .075, .16); e(w * .86, h * .054, .34); e(w * .56, h * .034, .72);
  emit(X, o);
} };
T.plan = { n: '도면', only: /분양|임대|전세|월세|전·월세|매매|준공|착공|인테리어|리모델링|상가|사무실|오피스텔|설계|건축|신축|빌라|아파트/, t: '분양 임대 전세 월세 매매 준공 착공 인테리어 리모델링 상가 사무실 아파트 오피스텔 입주 부동산 설계 건축 이전 신축', o: 'estate corp apt', p: 'zivory znight zsky zcobalt', sw: 1.9, calm: 1, d(X, K, s, b) {
  const { W, H, C } = X, top = s === 'top', h = top ? b.h * .8 : H * .78, w = h * (top ? Math.min(1.15, W * .84 / h) : 1.55), x = top ? (W - w) / 2 : W - w - H * .16, y = top ? b.h * .1 : H * .11, c = mix(here(C, .8), C.ink, C.dark ? .62 : .5), c2 = mix(here(C, .8), C.ink, .22), t = h * .022, o = [], fl = mix(here(C, .8), C.ac, C.dark ? .16 : .1);
  const R = (a, d, e, f, k = c) => o.push([k, P.rect(x + w * a, y + h * d, w * e, h * f)]), hz = (a, e, d) => o.push([c, P.rect(x + w * a, y + h * d - t / 2, w * (e - a), t)]), vt = (a, d, f) => o.push([c, P.rect(x + w * a - t / 2, y + h * d, t, h * (f - d))]);
  R(0, 0, 1, 1, fl); R(.62, .52, .38, .48, mix(fl, C.ac, .22));
  hz(0, 1, 0); hz(0, .2, 1); hz(.36, 1, 1); vt(0, 0, 1); vt(1, 0, .62); vt(1, .84, 1); vt(.4, 0, .3); hz(.4, .5, .48); hz(.66, 1, .48); vt(.62, .52, .7); vt(.62, .88, 1); hz(0, .14, .56); hz(.28, .4, .56); vt(.4, .46, .56);
  const door = (px, py, r, a0) => { const q = [x + w * px, y + h * py], rr = h * r; o.push([c, stroke(Array.from({ length: 11 }, (_, i) => pt(q[0], q[1], a0 + i / 10 * Math.PI / 2, rr)), t * .3, t * .3)]); o.push([c, stroke([q, pt(q[0], q[1], a0, rr)], t * .5, t * .5)]); };
  door(.2, 1, .25, -Math.PI / 2); door(.14, .56, .2, 0); door(.62, .7, .17, 0);
  for (let i = 1; i < 6; i++) o.push([c2, P.rect(x + w * (.44 + i * .085), y + h * .03, t * .3, h * .12)]); R(.44, .15, .5, .006, c2); R(.08, .68, .2, .13, c2); R(.74, .6, .16, .22, mix(fl, C.ac, .5));
  const dy = y + h * 1.07; o.push([c2, P.rect(x, dy, w, t * .35)], [c2, P.rect(x - t * .15, dy - h * .025, t * .3, h * .05)], [c2, P.rect(x + w - t * .15, dy - h * .025, t * .3, h * .05)]);
  emit(X, o);
} };
T.roofs = { n: '동네 지붕', t: '주민 마을 동네 이웃 전입신고 이사 통장 반장 반상회 주민자치 주민자치회 자치회 입주 아파트 전세 월세 돌봄 복지 우리동네', o: 'dong apt estate city', p: 'zsky zivory zmint znight', sw: 1.9, calm: 1, d(X, K, s, b) {
  const { W, H, C, R } = X, o = [], top = s === 'top', base = top ? b.h : H + 40, h = top ? b.h : H, x1 = W + 40; let x = top ? -40 : b.x + b.w * .06, i = 0;
  const cs = [.16, .3, .5, .22, .4].map(k => soft(C, k)), rf = [.62, .85, .42].map(k => soft(C, k)), win = C.dark ? '#ffe2a0' : '#ffffff';
  while (x < x1) { const w = h * (.24 + R() * .12), t = h * (.36 + R() * .3) * (top ? 1 : .55 + .5 * Math.min(1, (x - b.x) / b.w + .2)), y = base - (top ? 0 : 40) - t, c = cs[i % cs.length], r = h * (.11 + R() * .07), f = i % 3; o.push([c, P.rect(x, y, w + 1, base - y)]); if (f === 0) o.push([rf[i % 3], P.poly([[x - h * .02, y], [x + w / 2, y - r], [x + w + h * .02, y]])]); else if (f === 1) o.push([rf[i % 3], P.poly([[x - h * .015, y], [x - h * .015, y - r * .35], [x + w + h * .015, y - r * 1.05], [x + w + h * .015, y]])]); else o.push([rf[i % 3], P.rect(x - h * .015, y - h * .03, w + h * .03, h * .035)]); const n = 2, u = w * .2; for (let a = 0; a < n; a++) for (let d = 0; d < 3; d++) { const wy = y + h * .07 + d * u * 1.75; if (wy + u * 1.2 < base - 60 && R() < .82) o.push([mix(c, win, .78), P.rect(x + w * (.2 + a * .4), wy, u, u * 1.15)]); } x += w; i++; }
  emit(X, o);
} };
T.dots = { n: '망점', t: '할인 세일 특가 이벤트 행사 1+1 대방출 정리 폐업 반값 오픈 특강 모집 체육 대회 헬스 회원 PT 축구 신규 배달', o: 'shop gym food acad', p: 'zcobalt zblack zteal zink zlemon', sw: 1.9, d(X, K, s, b) {
  const { W, H, C } = X, o = [], top = s === 'top', n = top ? 11 : 11, u = (top ? W : H) / n, c = C.id === 'zlemon' ? '#17181c' : C.dark ? soft(C, .3) : C.ac, seg = []; const X0 = top ? 0 : b.x - H * .2, Y1 = top ? b.h : H;
  for (let j = -1; j * u * .866 < Y1 + u; j++) for (let i = -1; X0 + i * u < W + u; i++) { const x = X0 + (i + (j & 1 ? .5 : 0)) * u + u / 2, y = j * u * .866 + u / 2, k = top ? 1 - (y + (W - x) * .35) / (Y1 * 1.12) : ((x - X0) / (W - X0)) * 1.02 - (1 - y / H) * .22, r = u * .56 * Math.max(0, Math.min(1, k)); if (r > u * .05) seg.push(...P.ell(x, y, r)); }
  o.push([c, seg]); emit(X, o);
} };

/* ---------- 고급 바탕 사진: 왼쪽이 비어 있어 글자를 얹기 좋다 ---------- */
const BD = {
  shadeleaf: ['잎 그림자', 'clean', '스파 네일 피부 요가 필라테스 여름 환경 건강 진료 개원 안내 신청 접수 모집 채용 구합니다 신고 납부 점검 상담 이전', 'hosp beauty gym dong city corp apt acad'],
  silk: ['아이보리 실크', 'lux', '결혼 웨딩 감사 신규 고객 초대 창립 예식 피부 클리닉', 'beauty home church corp'],
  podpink: ['분홍 진열대', 'cute', '할인 이벤트 신규 고객 네일 화장품 생일 선물 출시', 'beauty shop cafe home'],
  podbeige: ['베이지 진열대', 'lux', '출시 신상 입고 디저트 커피 특가 할인 선물 명절', 'cafe shop beauty'],
  podblue: ['하늘 진열대', 'clean', '여름 할인 특가 신상 이벤트 행사 1+1 세일 오픈', 'shop hosp gym'],
  podgreen: ['초록 진열대', 'lux', '창립 기념 선물 감사 주년 명절 한우 골프 시상', 'shop corp club'],
  golddust: ['금빛 밤', 'lux', '송년 송년회 신년 시상 개업 신장개업 창립 기념 감사 주년 당선 승진 취임', 'club corp food'],
  velvet: ['와인빛 벨벳', 'lux', '공연 발표회 연말 음악회 연주회 콘서트 레스토랑 스테이크 와인', 'food school club city'],
  marbleivory: ['아이보리 대리석', 'lux', '개원 개업 감사 결혼 이전 확장 상담 진료 리뉴얼', 'hosp estate beauty corp'],
};
for (const [k, [n, mood, t, o]] of Object.entries(BD)) { const q = HB.PHOTOS[k]; if (!q) continue; const C = { ...HB.palOf('a_' + k), id: 'x_' + k, mood, name: n, off: 1, vk: 1 }; C.g = [q.l, q.l]; C.bg = q.l; const h = { silk: '#8a5423', marbleivory: '#7a5621', podbeige: '#9c3f1c', podpink: '#a3204a' }[k]; if (h) { C.hi = C.ac = h; C.ai = '#ffffff'; } C.k = null; HB.PAL.push(C); q.bd = 1; T['x' + k] = { n, t, o, p: 'x_' + k, sw: 2.4, calm: /shade|marble/.test(k) ? 1 : 0, gap: 0, bd: 1, d(X, K, s, b) { const { W, H } = X; if (s === 'top') pic(X, 0, -40, -40, W + 80, H * (W / H < .3 ? .34 : .5) + 40, { id: 'p:' + k, mk: { a: 90, s: [[0, 1], [.62, 1], [1, 0]] } }); else { const w = Math.min(W * .66, Math.max(W * .5, H * 3)); pic(X, 0, W - w, -40, w + 40, H + 80, { id: 'p:' + k, mk: { a: 0, s: [[0, 0], [.4, 1], [1, 1]] } }); } } }; }

/* ---------- 새 구도 ---------- */
const DATE = /\d{1,2}월\s*\d{1,2}일(?:\s*\([월화수목금토일]\))?(?:\s*(?:까지|부터))?|매주\s*[월화수목금토일·]+요일|평일|매일/, TIME = /(?:오전|오후|낮|저녁)?\s*\d{1,2}시(?!간)(?:\s*\d{1,2}분)?(?:\s*[~∼-]\s*(?:오전|오후)?\s*\d{1,2}시(?:\s*\d{1,2}분)?)?(?:까지|부터)?/;
/* 안내 글을 일시와 나머지로 나눈다 */
HB.rowsOf = c => { const t = (c.info || '').replace(/\s+/g, ' ').trim(), R = []; if (t) { const d = DATE.exec(t), h0 = TIME.exec(d ? t.replace(d[0], ' ') : t), h = h0 && /^\s*(전|이전|이후|안|이내|마감)/.test((d ? t.replace(d[0], ' ') : t).slice(h0.index + h0[0].length)) ? null : h0; let w = [d && d[0], h && h[0].trim()].filter(Boolean).join(' '), r = t; if (d) r = r.replace(d[0], ' '); if (h) r = r.replace(h[0].trim(), ' '); r = r.replace(/\s+/g, ' ').trim(); if (/^([·~,\-]|오전|오후|저녁|밤|낮|새벽|아침|주말|한정)/.test(r)) r = ''; if (w && t.indexOf(w) === 0 && r) R.push(['일시', w, 'part'], [/^(접수|신청|개강|선착순|모집|면접|무료)/.test(r) ? '안내' : !/(개장|개원|개관|신장|오픈|직원|회원|정원|지원|전원|인원|만원|천원|\d원)$/.test(r) && /(역|센터|공원|회관|강당|광장|홀|관|장|원|교실|층|무대)$/.test(r) ? '장소' : '안내', r, 'part']); else R.push([d || h ? '일시' : '안내', t, 'info']); } if (c.name) R.push([{ dong: '주관', city: '주관', school: '주최', club: '주최', church: '주최', home: '주최', hosp: '병원', acad: '학원', apt: '주관', season: '드림', fest: '주최', sports: '주최', kids: '기관', senior: '기관', sign: '관리', law: '사무소', farm: '농장' }[c.org || ''] || '상호', c.name, 'name']); if (c.phone) R.push(['문의', c.phone, 'phone']); return R; };
const rowsTall = (X, b, C) => { const R = HB.rowsOf({ ...X, org: X.org }), n = R.length, h = b.h / n, ls = Math.min(h * .19, b.w * .066), vh = Math.min(h * .52, b.w * .24), tot = n * h; let y = b.y + (b.h - tot) / 2; R.forEach(([k, t, role], i) => { const g = (h - ls - vh - h * .06) / 2; X.text(k, X.G, { x: b.x, y: y + g, w: b.w, h: ls }, { c: C.hi, al: 'l', role: 'label' }); X.text(t, role === 'phone' ? 'modern' : X.G, { x: b.x, y: y + g + ls + h * .06, w: b.w, h: vh }, { c: C.ink, al: 'l', role, ...(role === 'phone' ? {} : { lines: 2 }) }); y += h; if (i < n - 1) line(X, b.x, y, b.w, Math.max(2, X.U * .003), mix(C.bg, C.ink, .16)); }); };
const rowsIn = (X, b, C, al = 'l') => { const R = HB.rowsOf({ ...X, org: X.org }), n = R.length, h = Math.min(b.h / (n + (n - 1) * .62), b.h * .26), lw = Math.min(h * 2.5, b.w * .23), tot = h * (n + (n - 1) * .62); let y = b.y + (b.h - tot) / 2; const s = Math.min(h, ...R.map(r => (b.w - lw) / HB.text(r[1], r[2] === 'phone' ? 'modern' : X.G).w)); const m = s < h * .62 ? Math.min(h * .62, s * 1.18) : s, ls = Math.min(m * .86, lw * .8 / 1.9); for (const [k, t, role] of R) { X.text(k, X.G, { x: b.x, y: y + (h - ls) / 2, w: lw * .86, h: ls }, { c: C.hi, al: 'l', role: 'label' }); X.text(t, role === 'phone' ? 'modern' : X.G, { x: b.x + lw, y: y + (h - Math.max(m, Math.min(h, s * 1.3))) / 2, w: b.w - lw, h: Math.max(m, Math.min(h, s * 1.3)) }, { c: C.ink, al: 'l', role }); y += h * 1.62; if (y < b.y + b.h && y < b.y + (b.h - tot) / 2 + tot) line(X, b.x, y - h * .34, b.w, Math.max(2, X.U * .003), mix(C.bg, C.ink, .16)); } };
/* 글자 뒤 테두리 선을 바탕색으로 끊는다 */
const patch = (X, n0, c, px, py) => { const S = X.o.slice(n0); if (!S.length) return; const x0 = Math.min(...S.map(o => o.x)), x1 = Math.max(...S.map(o => o.x + o.w)), y0 = Math.min(...S.map(o => o.y)), y1 = Math.max(...S.map(o => o.y + o.h)); X.o.splice(n0, 0, { t: 'r', x: x0 - px, y: y0 - py, w: x1 - x0 + 2 * px, h: y1 - y0 + 2 * py, c, lk: 1 }); };
const frame = (X, m, u, c) => { const { W, H } = X; line(X, m, m, W - 2 * m, u, c); line(X, m, H - m - u, W - 2 * m, u, c); line(X, m, m, u, H - 2 * m, c); line(X, W - m - u, m, u, H - 2 * m, c); };
const len = c => [...(c.main || '').replace(/\s/g, '')].length;
const two = c => { const w = (c.main || '').trim().split(/\s+/); return w.length === 2 && w.every(z => [...z].length > 1 && [...z].length < 6) && !/(니다|세요|까지|부터)$/.test(w[1]) && !/[을를의]$/.test(w[0]); };
const badge = (X, cx, cy, r, n, c, i) => { if (n.length > 5) { const w = r * 2.5, h = r * 1.12, y = cy - h / 2, x = cx + r - w; if (X.W < X.H) { const v = X.W * .82; X.rect(cx - v / 2, cy - v * .19, v, v * .38, c, v * .19); return X.text(n, 'modern', { x: cx - v * .42, y: cy - v * .1, w: v * .84, h: v * .2 }, { c: i, role: 'num' }); } X.rect(x, y, w, h, c, h / 2); return X.text(n, 'modern', { x: x + h * .24, y: y + h * .2, w: w - h * .48, h: h * .6 }, { c: i, role: 'num' }); } const q = { t: 'v', x: cx - r, y: cy - r, w: 2 * r, h: 2 * r, vb: [100, 100], lk: 1, p: [[c, HB.toD(P.ell(50, 50, 50, 50))], [mix(c, i, .55), HB.toD(P.ell(50, 50, 45, 45))], [c, HB.toD(P.ell(50, 50, 44, 44))]] }; X.o.push(q); const m = /^([\d,.+]+)(.*)$/.exec(n) || [0, n, ''], big = m[1], un = m[2], w = HB.text(n, 'modern').w; X.text(n, 'modern', { x: cx - r * .76, y: cy - r * .5, w: r * 1.52, h: r }, { c: i, role: 'num' }); };
const cut = (X, f) => { const m = HB.numIn(X.main), km = X.main; X.main = X.main.replace(m, ' ').replace(/\s+/g, ' ').trim(); f(m.replace(/\s/g, '')); X.main = km; };
HB.numIn = t => ((/(\d[\d,.]*\s?(?:%|원|만원|배|주년)(?!\s?(?:부터|이상|까지|대)))|1\+1/.exec(t || '')) || [''])[0];
const hasNum = c => { const n = HB.numIn(c.main); return !!n && (c.main || '').replace(n, '').trim().length > 1; };

Object.assign(L, {
  narch: { mood: 'photo lux clean cute', min: 2.6, pic: 1, low: -.5, f(X) { const { W, H, C } = X, u = uniq(X).length, n = Math.min(3, u), h = H * .82, w = n > 1 ? H * .56 : H * .98, g = H * .07, x0 = W - pad(X).x * .9 - n * w - (n - 1) * g, y = H * .18; X.bgg = G(C, 0); for (let i = 0; i < n; i++) cell(X, i, x0 + i * (w + g), y - (i % 2 ? H * .07 : 0), w, h + 40 + (i % 2 ? H * .07 : 0), { cp: 'arch' }); block(X, { x: pad(X).x, y: pad(X).y, w: x0 - H * .16 - pad(X).x, h: H - 2 * pad(X).y }); } },
  nround: { mood: 'photo clean lux', min: 2.8, pic: 1, low: -.5, f(X) { const { W, H, C } = X, m = Math.min(H * .09, W * .04), w = Math.min(W * .4, (H - 2 * m) * 1.5), x = W - m - w; X.bgg = G(C, 0); cell(X, 0, x, m, w, H - 2 * m, { cp: 'round' }); block(X, { x: pad(X).x, y: pad(X).y, w: x - H * .13 - pad(X).x, h: H - 2 * pad(X).y }); } },
  nduo: { old: 1, mood: 'photo lux strong', min: 1.15, pic: 1, low: -.2, f(X) { const { W, H, C } = X, d = C.dark ? C.g[0] : deep(C.ac, .45), D = { ...C, ink: '#ffffff', sb: mix(d, '#ffffff', .86), bg: d, g: [d, d], hi: C.dark ? C.hi : '#ffe6b0', ac: C.dark ? C.ac : '#ffe6b0', ai: C.dark ? C.ai : '#1d1a14', dark: true }; X.bgg = flat(d); X.C = D; cell(X, 0, -40, -40, W + 80, H + 80, { sm: { a: 0, s: veil(d, [[0, .92], [.42, .78], [.7, .34], [1, .16]]) } }); block(X, { x: pad(X).x, y: pad(X).y, w: W * .62 - pad(X).x, h: H - 2 * pad(X).y }); X.C = C; } },
  nframe: { mood: 'lux clean trad', min: 2.4, low: -.3, need: c => len(c) < 15, f(X) { const { W, H, C } = X, m = H * .13, u = Math.max(4, H * .007), c = mix(C.ac, C.bg, .1), sh = H * .11, fh = H * .1; X.bgg = flat(C.bg); frame(X, m, u, c); let n = X.o.length; if (X.sub) { X.text(X.sub, X.G, { x: W * .2, y: m - sh * .5, w: W * .6, h: sh }, { c: C.sb, role: 'sub' }); patch(X, n, C.bg, H * .13, 0); } n = X.o.length; if (has(X)) { foot(X, { x: W * .14, y: H - m - fh * .5, w: W * .72, h: fh }, 'c'); patch(X, n, C.bg, H * .13, 0); } const f = X.F, t = X.main.replace(/\s+/g, ' '), s = Math.min(H * (X.sub && has(X) ? .44 : X.sub || has(X) ? .5 : .56), (W - 2 * m - H * .5) / (HB.text(t, f).w * 1.02)); HB.words(X, t, f, W / 2, (H - s) / 2, s, { al: 'c', e: t.includes(' ') ? HB.keyWord(t) : -1 }); } },
  nsplit: { mood: 'strong clean lux', min: 3, low: -.6, need: two, f(X) { const { W, H, C } = X, [c, i] = panel(C), [a, b] = X.main.trim().split(/\s+/), f = X.F, wa = HB.text(a, f).w, wb = HB.text(b, f).w, g = H * .16, p = pad(X), rt = X.sub || has(X), s = rt ? Math.min(H * .56, (W * .64 - p.x - g * 2) / (wa + wb)) : Math.min(H * .62, (W - 4 * p.x) / 2 / Math.max(wa, wb)), seam = rt ? p.x * 1.15 + wa * s + g : W / 2, ga = rt ? g : (W / 2 - wa * s) / 2, gb = rt ? g : (W / 2 - wb * s) / 2, y = (H - s) / 2; X.bgg = flat(C.bg); line(X, -40, -40, seam + 40, H + 80, c); X.o.push({ t: 't', text: a, f, s, x: seam - ga - wa * s, y, w: wa * s, h: s, al: 'l', c: i, role: 'main' }, { t: 't', text: b, f, s, x: seam + gb, y, w: wb * s, h: s, al: 'l', c: C.hi, role: 'main' }); const x2 = seam + g * 2.1 + wb * s, w2 = W - p.x - x2; if (!rt) return; const it = [[X.sub, X.G, C.sb, 'sub', 1], [X.name, X.G, C.ink, 'name', .95], [X.info, X.G, C.ink, 'info', .95], [X.phone, 'modern', C.hi, 'phone', 1.35]].filter(z => z[0]), U = it.reduce((q, z) => q + z[4], 0) + .6 * (it.length - 1), e = Math.min(H * .62 / U, H * .15, ...it.map(z => w2 / (HB.text(z[0], z[1]).w * z[4] * .86))); let yy = (H - U * e) / 2; it.forEach(z => { const q = e * z[4]; X.text(z[0], z[1], { x: x2, y: yy, w: w2, h: q }, { c: z[2], role: z[3], al: 'l' }); yy += q + e * .6; }); } },
  ninfo: { mood: 'clean lux strong', min: 2.8, low: -.7, need: c => HB.rowsOf(c).length > 1, f(X) { const { W, H, C } = X, p = pad(X), w = Math.min(W * .36, H * 2.3), x = W - p.x - w; X.bgg = G(C, 0); line(X, x - H * .2, H * .2, Math.max(4, H * .007), H * .6, mix(C.bg, C.ac, .7)); rowsIn(X, { x, y: H * .17, w, h: H * .66 }, C); without(X, ['info', 'phone', 'name'], () => block(X, { x: p.x, y: p.y, w: x - H * .36 - p.x, h: H - 2 * p.y })); } },
  nprice: { mood: 'strong clean grad cute lux', min: 2.6, low: -1.1, need: hasNum, f(X) { const { W, H, C } = X, [c, i] = panel(C), r = H * .43, p = pad(X), cx = W - p.x - r; X.bgg = G(C, 0); cut(X, n => { badge(X, cx, H / 2, r, n, c, i); block(X, { x: p.x, y: p.y, w: cx - r * (n.length > 5 ? 1.5 : 1) - H * .16 - p.x, h: H - 2 * p.y }); }); } },
  /* 세로형 */
  ntround: { mood: 'photo clean lux', min: .3, max: .8, pic: 1, low: -.4, f(X) { const { W, H, C } = X, m = W * .06, h = H * .42; X.bgg = G(C, 90); cell(X, 0, m, m, W - 2 * m, h - m, { cp: 'round' }); HB.column(X, h + H * .03, H * .955); } },
  ntarch: { mood: 'photo lux cute clean', min: .3, max: .8, pic: 1, low: -.4, f(X) { const { W, H, C } = X, w = Math.min(W * .74, H * .3), y = H * .4; X.bgg = G(C, 90); HB.vgroup(X, H * .045, y - H * .03); line(X, -40, H * .77, W + 80, H * .23 + 40, C.dark ? mix(C.g[1], '#ffffff', .07) : mix(C.bg, C.ac, .12)); cell(X, 0, (W - w) / 2, y, w, H * .37, { cp: 'arch' }); tfoot(X, H * .805, H * .955); } },
  ntframe: { mood: 'lux clean trad', min: .3, max: .8, low: -.2, f(X) { const { W, H, C } = X, m = W * .03, u = Math.max(3, W * .006), c = mix(C.ac, C.bg, .1); X.bgg = flat(C.bg); frame(X, m, u, c); frame(X, m + W * .017, u * .5, mix(c, C.bg, .4)); HB.column(X, H * .1, H * .92); } },
  ntinfo: { mood: 'strong clean lux', min: .3, max: .8, low: -.5, need: c => HB.rowsOf(c).length > 1, f(X) { const { W, H, C } = X, [c, i] = panel(C), y = H * .56, mx = W * .1, D = { ...C, bg: c, g: [c, c], ink: i, sb: mix(c, i, .86), hi: lum(c) < .3 ? mix(C.hi, '#ffffff', C.dark ? 0 : .82) : i, dark: lum(c) < .35 }; X.bgg = G(C, 90); line(X, -40, -40, W + 80, y + 40, c); withC(X, D, () => HB.vgroup(X, H * .05, y - H * .04, 'l')); rowsTall(X, { x: mx, y: y + H * .035, w: W - 2 * mx, h: H - y - H * .075 }, C); } },
  ntprice: { mood: 'strong clean grad cute lux', min: .3, max: .8, low: -1.1, need: hasNum, f(X) { const { W, H, C } = X, [c, i] = panel(C), r = Math.min(W * .38, H * .17), cy = H * .57; X.bgg = G(C, 90); cut(X, n => { HB.vgroup(X, H * .05, cy - (n.length > 5 ? W * .2 : r) - H * .05); badge(X, W / 2, cy, r, n, c, i); }); tfoot(X, H * .8, H * .955); } },
  /* 세로쓰기 */
  vround: { mood: 'photo clean lux', max: .3, pic: 1, low: -.2, f(X) { const { W, H, C } = X, m = W * .07, h = W * 1.05; X.bgg = G(C, 90); cell(X, 0, m, m, W - 2 * m, h, { cp: 'round' }); vtxt(X, m + h + H * .03, has(X) ? H * .875 : H * .965); tfoot(X, H * .895, H * .98); } },
  vframe: { mood: 'lux clean trad', max: .3, low: -.1, f(X) { const { W, H, C } = X, m = W * .03, u = Math.max(3, W * .007), c = mix(C.ac, C.bg, .1); X.bgg = flat(C.bg); frame(X, m, u, c); frame(X, m + W * .02, u * .5, mix(c, C.bg, .4)); vtxt(X, H * .045, H * (has(X) ? .855 : .95)); if (has(X)) { line(X, W * .3, H * .872, W * .4, u, c); tfoot(X, H * .885, H * .967); } } }
});
Object.assign(LN, { narch: '아치 사진', nround: '둥근 사진 틀', nduo: '색 입힌 사진', nframe: '선 테두리', nsplit: '두 색 나눔', ninfo: '안내표', nprice: '동그란 가격표', ntround: '둥근 사진 틀', ntarch: '아치 사진', ntframe: '선 테두리', ntinfo: '안내표', ntprice: '동그란 가격표', vround: '둥근 사진 틀', vframe: '선 테두리' });
})();
