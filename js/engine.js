/* 자동 추천 엔진: 용도·문구·규격 → 여러 시안.
   글자는 모두 윤곽선, 그라데이션은 CMYK 음영, 사진은 자르기까지 적용한 CMYK 그림 한 장으로 내보낸다. */
'use strict';
/* 여러 줄일 때 줄 길이가 고른 쪽을 고른다 */
const bal = t => { const L = t.split('\n').map(l => [...l].length); return L.length < 2 ? 1 : 1 - .12 * (Math.max(...L) - Math.min(...L)) / Math.max(...L); };
(() => {
const SUF = '축하드립니다 드립니다 합니다 됩니다 하세요 성경학교 학교 교실 발표회 설명회 박람회 바자회 음악회 총회 자치회 체육대회 대회 축제 특강 모집 할인 쉼터 접종 검진 건강검진 테스트 칼국수 국수 케이크 특선 직송 대방출 정리 이전 개업 임대 분양 상담 장터 잔치 구역 배출 투기 프로그램 학원 의원 병원 약국 미용실 식당 마트 카페 매장 상가 사무실 아파트 센터 행사 이벤트 오픈 특가 세일 판매 배달 포장 주차 금지 조심 안내 공고 신고 납부 접수 신청 제일 점검 공사'.split(' '), WHOLE = /총동문회|스마트폰|오피스텔|피트니스|필라테스|인테리어|어린이집|크리스마|에어로빅|자동차세|유치원생/;
const { P, toD, tf, mix, contrast } = HB;

/* ---------- 상품과 규격 (mm) ---------- */
const PRODUCTS = [
  { id: 'banner', name: '가로 현수막', fabric: 1, sizes: [[5000, 900], [6000, 900], [6000, 700], [5000, 700], [4000, 700], [3000, 900], [2000, 600]] },
  { id: 'vbanner', name: '세로 현수막', fabric: 1, sizes: [[700, 4000], [900, 5000], [900, 1800], [600, 1800]] },
  { id: 'xbanner', name: 'X배너', fabric: 0, sizes: [[600, 1800], [500, 1500]] },
  { id: 'scroll', name: '족자·입간판', fabric: 0, sizes: [[900, 1800], [600, 900], [600, 1200]] },
  { id: 'wall', name: '대형 외벽', fabric: 1, sizes: [[6000, 1200], [9000, 1200], [8000, 3000], [10000, 4000]] },
  { id: 'poster', name: '포스터·안내판', fabric: 0, sizes: [[420, 594], [297, 420], [900, 600], [1200, 900]] }
];
const FINISH = [
  { id: 'cut', name: '열재단만', note: '실내용. 테두리만 잘라 마감', mx: 50, my: 50 },
  { id: 'eyelet', name: '구멍(쇠고리)', note: '네 귀퉁이 쇠고리', mx: 60, my: 60, eye: 1 },
  { id: 'rope', name: '구멍 + 로프', note: '야외에 바로 묶어 거는 방식', mx: 60, my: 60, eye: 1 },
  { id: 'cube', name: '큐방(흡착)', note: '유리창·매끈한 벽', mx: 60, my: 60, eye: 1 },
  { id: 'pole', name: '양옆 나무막대', note: '좌우를 접어 막대를 끼움', mx: 110, my: 50, pole: 1 },
  { id: 'hem', name: '줄미싱', note: '대형·바람 많은 곳', mx: 80, my: 80 },
  { id: 'stand', name: '거치대용', note: 'X배너 거치대 고리 구멍', mx: 40, my: 40, eye: 1 },
  { id: 'none', name: '출력만', note: '', mx: 20, my: 20 }
];

/* ---------- 색 조합 ---------- */
const PAL = [
  ['s1', 'strong', '빨강·노랑', '#e60012', '#ffffff', '#ffe100', '#c4000f', '#ffe100', '#7a0009'],
  ['s2', 'strong', '노랑·검정', '#ffe100', '#111111', '#111111', '#ffe100', '#e60012', '#111111'],
  ['s3', 'strong', '파랑·노랑', '#0046c0', '#ffffff', '#ffe100', '#00307f', '#ffe100', '#00246b'],
  ['s4', 'strong', '주황·남색', '#ff7a00', '#ffffff', '#14215a', '#ffffff', '#fff6a8', '#14215a'],
  ['s5', 'strong', '흰색·빨강', '#ffffff', '#e60012', '#e60012', '#ffffff', '#111111', '#e60012'],
  ['s6', 'strong', '초록·노랑', '#008a3e', '#ffffff', '#ffe100', '#005a28', '#ffe100', '#00421d'],
  ['s7', 'strong', '검정·노랑', '#111111', '#ffffff', '#ffe100', '#111111', '#ffe100', '#111111'],
  ['c1', 'clean', '흰색·남색', '#ffffff', '#14215a', '#14215a', '#ffffff', '#0075d6', '#14215a'],
  ['c2', 'clean', '하늘·파랑', '#dff2ff', '#0b2f6b', '#0075d6', '#ffffff', '#e60012', '#0b2f6b'],
  ['c3', 'clean', '흰색·초록', '#ffffff', '#0e4d2f', '#00924a', '#ffffff', '#ee6c00', '#0e4d2f'],
  ['c4', 'clean', '민트', '#d9f3ea', '#0a4f47', '#009a86', '#ffffff', '#e0532b', '#0a4f47'],
  ['c5', 'clean', '흰색·검정·빨강', '#ffffff', '#161616', '#e60012', '#ffffff', '#e60012', '#161616'],
  ['l1', 'lux', '남색·금색', '#101b45', '#fbf0d0', '#c9a34e', '#101b45', '#ebca78', '#080e28'],
  ['l2', 'lux', '와인·금색', '#5a0f24', '#fbeed6', '#d0a75a', '#3c0716', '#ecc987', '#320611'],
  ['l3', 'lux', '검정·샴페인', '#161616', '#f3e6c4', '#c8ab6e', '#161616', '#e6cd93', '#000000'],
  ['l4', 'lux', '아이보리·진녹', '#f8f3e2', '#1c3b2b', '#1c3b2b', '#f4e6b8', '#a06f1c', '#1c3b2b'],
  ['q1', 'cute', '분홍', '#ffd6e2', '#b3124a', '#ff5c8d', '#ffffff', '#7a3cc8', '#b3124a'],
  ['q2', 'cute', '하늘·노랑', '#bfe8ff', '#114b9c', '#ffd400', '#6b3300', '#f0412c', '#114b9c'],
  ['q3', 'cute', '크림·산호', '#fff1c4', '#cf3a25', '#ff7352', '#ffffff', '#1c8f86', '#8e2413'],
  ['q4', 'cute', '연두', '#dcf2b2', '#2a6410', '#4fa62a', '#ffffff', '#ee5a00', '#2a6410'],
  ['q5', 'cute', '보라·노랑', '#6a3fc4', '#ffffff', '#ffd400', '#46258c', '#ffe45c', '#341a70'],
  ['t1', 'trad', '한지·먹색', '#f4ecd6', '#1d1a16', '#b3191e', '#fbf3de', '#b3191e', '#1d1a16'],
  ['t2', 'trad', '단청 초록', '#0f5b4a', '#fff4d2', '#c8281e', '#fff4d2', '#ffc93c', '#073429'],
  ['t3', 'trad', '홍색·금색', '#a3151b', '#ffefc2', '#f2b632', '#6e0b10', '#ffd25e', '#62090d'],
  ['t4', 'trad', '쪽빛', '#1e3a66', '#fbf2dc', '#d9a441', '#142746', '#f3c667', '#122443'],
  ['g1', 'gov', '흰색·군청', '#ffffff', '#1d2f63', '#1d2f63', '#ffffff', '#2f7fa8', '#1d2f63'],
  ['g2', 'gov', '옅은 살구·밤색', '#f5dfd0', '#5b3a24', '#5b3a24', '#ffffff', '#4e5f28', '#5b3a24'],
  ['g3', 'gov', '옅은 하늘·청록', '#d1e8ed', '#1f4b66', '#1f4b66', '#ffffff', '#b5541c', '#1f4b66'],
  ['g4', 'gov', '옅은 연두·진녹', '#dee6c5', '#2c4a24', '#2c4a24', '#ffffff', '#8a4b14', '#2c4a24'],
  ['g5', 'gov', '옅은 회색·먹색', '#dce0e3', '#26292e', '#26292e', '#ffffff', '#c2560c', '#26292e'],
  ['g6', 'gov', '옅은 모래·군청', '#ede4c5', '#23346a', '#23346a', '#ffffff', '#3c7a3a', '#23346a'],
  ['g7', 'gov', '흰색·주황', '#ffffff', '#26292e', '#ea6a12', '#ffffff', '#ea6a12', '#26292e']
].map(([id, mood, name, bg, ink, ac, ai, hi, dk]) => ({ id, mood, name, bg, ink, ac, ai, hi, dk, dark: HB.lum(bg) < .3 }));
const palOf = id => PAL.find(p => p.id === id) || PAL[0];
const MOODS = [['gov', '관공서 규정형'], ['strong', '눈에 띄게'], ['clean', '깔끔하게'], ['lux', '고급스럽게'], ['cute', '귀엽게'], ['trad', '전통 느낌']];
const FONTSET = {
  gov: [['gothick', 'gothicb'], ['blackhan', 'gothicb'], ['dohyeon', 'gothicb']],
  strong: [['blackhan', 'gothick'], ['modern', 'gothick'], ['gothick', 'gothicb']],
  clean: [['gothick', 'gothicb'], ['modern', 'gothicb'], ['blackhan', 'gothicb']],
  lux: [['nanummj', 'gothicb'], ['songmyung', 'gothicb'], ['gothick', 'gothicb']],
  cute: [['gothick', 'gothicb'], ['modern', 'gothicb'], ['hahm', 'gothicb']],
  trad: [['nanumbrush', 'nanummj'], ['songmyung', 'nanummj'], ['nanummj', 'nanummj']]
};

/* ---------- 용도별 예시 문구·그림·추천 분위기 ---------- */
const soon = (add, fmt) => { const d = new Date(); d.setDate(d.getDate() + add); while (fmt === 'sat' && d.getDay() !== 6) d.setDate(d.getDate() + 1); return `${d.getMonth() + 1}월 ${d.getDate()}일(${'일월화수목금토'[d.getDay()]})`; };
const TEL = '000-0000-0000';
const PURPOSE = [
  { id: 'open', name: '개업·오픈', moods: 'strong cute clean lux', lay: 'rays confetti tiles solid panel', clips: 'balloon party-popper bouquet wrapped-gift', main: '신장개업', sub: '정성을 다해 모시겠습니다', info: () => soon(7, 'sat') + ' 오전 11시 오픈', key: '개업|오픈|open|개점|개원|이전' },
  { id: 'sale', name: '할인·행사', moods: 'strong cute clean', lay: 'burst rays solid slash twotone', clips: 'fire label shopping-bags money-bag', main: '전 품목 50% 할인', sub: '재고 정리 마지막 기회', info: () => soon(3) + '까지', key: '할인|세일|sale|특가|이벤트|행사|1\\+1|무료|증정|창고' },
  { id: 'recruit', name: '학원·모집', moods: 'clean strong cute', lay: 'panel twotone solid tiles wave', clips: 'pencil graduation-cap books backpack', main: '신입생 모집', sub: '초등·중등·고등 소수정예 반', info: '선착순 마감', key: '모집|학원|수강|교습|입학|과외|개강' },
  { id: 'food', name: '음식점 메뉴', moods: 'strong trad cute clean', lay: 'panel twotone solid rays burst', clips: 'steaming-bowl pot-of-food shrimp cooked-rice', main: '해물칼국수 개시', sub: '매일 아침 직접 뽑은 생면', info: '점심특선 9,000원', key: '메뉴|개시|점심|특선|국수|국밥|치킨|고기|식당|맛집|횟집|커피|카페|갈비|족발|배달' },
  { id: 'congrats', name: '축하·합격', moods: 'lux strong trad cute', lay: 'frame bands confetti rays solid', clips: 'bouquet trophy clapping-hands graduation-cap', main: '합격을 축하합니다', sub: '그동안의 노력에 큰 박수를 보냅니다', info: '', key: '축하|합격|수상|당선|승진|졸업|준공|창립|주년|임용|1등' },
  { id: 'event', name: '축제·체육대회', moods: 'cute strong trad clean', lay: 'confetti wave rays bands slash', clips: 'soccer-ball musical-notes maple-leaf balloon', main: '한마음 체육대회', sub: '온 가족이 함께하는 하루', info: () => soon(14, 'sat') + ' 오전 10시  체육공원', key: '축제|대회|체육|공연|음악회|바자회|캠프|행진|등반' },
  { id: 'notice', name: '안내·공지', moods: 'clean strong', lay: 'bands solid panel frame', clips: 'megaphone warning construction calendar', main: '공사 중 통행 주의', sub: '불편을 드려 죄송합니다', info: '통행 시 안전에 유의해 주세요', key: '안내|공지|공사|주차|출입|금지|주의|휴무|죄송|변경' },
  { id: 'rent', name: '임대·분양', moods: 'strong clean', lay: 'bigphone twotone solid bands', clips: 'department-store key office-building house', main: '상가 임대', sub: '1층 35평 즉시 입주 가능', info: '주인 직접', key: '임대|분양|매매|전세|월세|입주|상가|평|매도' },
  { id: 'job', name: '구인', moods: 'strong clean cute', lay: 'bigphone twotone panel solid', clips: 'handshake megaphone memo thumbs-up', main: '직원 구합니다', sub: '초보 환영  주 5일 근무', info: '면접 후 바로 출근', key: '구인|직원|알바|구합니다|채용|초보' },
  { id: 'greet', name: '명절·인사', moods: 'trad lux cute strong', lay: 'stamp frame bands solid', clips: 'kite moon-cake red-envelope sun', main: '새해 복 많이 받으세요', sub: '늘 건강하고 행복하시길 바랍니다', info: '', key: '새해|추석|설날|명절|한가위|성탄|크리스마스|감사합니다|연말' },
  { id: 'welcome', name: '환영', moods: 'clean strong lux cute', lay: 'bands frame wave confetti', clips: 'clapping-hands bouquet handshake', main: '여러분을 환영합니다', sub: '총동문 가족 한마당', info: () => soon(14, 'sat'), key: '환영|방문|동문|동창|총회|세미나|워크숍' },
  { id: 'family', name: '생신·돌·결혼', moods: 'lux cute trad', lay: 'frame confetti stamp bands', clips: 'birthday-cake bouquet balloon two-hearts', main: '칠순을 축하드립니다', sub: '사랑하고 존경합니다', info: '가족 일동', key: '칠순|팔순|환갑|생신|생일|돌잔치|첫돌|결혼|웨딩|회갑|고희' },
  { id: 'public', name: '캠페인·공공', moods: 'clean strong', lay: 'wave bands solid panel', clips: 'mountain recycling-symbol evergreen-tree no-smoking', main: '산불 예방', sub: '작은 불씨 하나가 숲을 태웁니다', info: '산불 신고 119', key: '예방|캠페인|금연|산불|분리수거|투기|안전|교통|신고|환경' }
];
const purposeOf = id => PURPOSE.find(p => p.id === id) || PURPOSE[0];
const sample = id => { const p = purposeOf(id), i = typeof p.info === 'function' ? p.info() : p.info; return { main: p.main, sub: p.sub, info: i, phone: ['notice', 'greet', 'family', 'congrats', 'welcome', 'public'].includes(id) ? '' : TEL, name: '' }; };

/* 문구에 맞는 그림 고르기 */
const pickClips = (pid, txt, R, nm = '') => {
  const hit = [];
  for (const [k, c] of Object.entries(window.CLIPS || {})) {
    let s = 0; for (const w of [c.n, ...c.t.split(' ')]) if (w.length > 1 && txt.includes(w)) s += w === c.n ? 3 : 2;
    if (s) hit.push([k, s + R() * .9]);
  }
  hit.sort((a, b) => b[1] - a[1]);
  const base = purposeOf(pid).clips.split(' ').filter(k => window.CLIPS && CLIPS[k]);
  const words = { 치킨: 'poultry-leg', 닭: 'rooster', 국밥: 'pot-of-food', 칼국수: 'steaming-bowl', 냉면: 'steaming-bowl', 김장: 'leafy-green', 커피: 'hot-beverage', 태권도: 'martial-arts-uniform', 피아노: 'musical-keyboard', 미용: 'scissors', 치과: 'tooth', 낙지: 'octopus', 한우: 'cow-face', 세차: 'automobile', 헬스: 'running-shoe', 수영: 'water-wave' };
  const top = Object.entries(words).filter(([w, k]) => (txt + nm).includes(w) && CLIPS[k]).map(x => x[1]);
  const all = [...new Set([...top, ...hit.filter(h => h[1] >= 2).map(h => h[0]).slice(0, 4), ...base])];
  return all.length ? all : ['star', 'sparkles'];
};

const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* 그림이 바탕색에 묻히지 않는지: 가장 큰 면의 색으로 판단 */
const seen = (k, on) => { const c = window.CLIPS && Object.hasOwn(CLIPS, k) && CLIPS[k]; if (!c) return false; if (!c.m) { let b = 0; for (const p of c.p) if (p[1].length > b) { b = p[1].length; c.m = p[0]; } c.ms = [...new Set(c.p.map(p => p[0]))]; } return Math.max(contrast(c.m, on), ...c.ms.slice(0, 3).map(x => contrast(x, on))) > 1.55; };

/* ---------- 배치 도구 ---------- */
const ctx = (W, H, content, pal, fonts, seed, clips, extra) => {
  const R = rng(seed), o = [], C = pal, X = { W, H, C, R, o, seed, F: fonts[0], G: fonts[1], clips, tw: {}, ...content, ...extra };
  const U = Math.min(W, H); X.U = U; X.mid = C.dark ? mix(C.bg, '#ffffff', .24) : mix(C.ac, C.bg, .5);
  const over = (v, edge) => v <= .5 ? -40 : v;
  X.rect = (x, y, w, h, c, rx = 0) => { // 가장자리에 닿는 면은 바깥으로 40mm 더 그려 재단 여백에 대비
    const x2 = x + w, y2 = y + h; if (!rx) { x = over(x); y = over(y); }
    const X2 = !rx && x2 >= W - .5 ? W + 40 : x2, Y2 = !rx && y2 >= H - .5 ? H + 40 : y2;
    const q = { t: 'r', x, y, w: X2 - x, h: Y2 - y, c, lk: 1 }; if (rx) q.rx = rx; o.push(q); return q;
  };
  X.deco = (parts, lk = 1) => { const m = new Map(); for (const [c, segs] of parts) m.set(c, (m.get(c) || '') + toD(segs)); o.push({ t: 'v', x: 0, y: 0, w: W, h: H, vb: [W, H], p: [...m].map(([c, d]) => [c, d]), lk }); };
  X.nc = !!X.tw.noclip; X.clip = (k, cx, cy, s, r = 0, fx = 0, on = C.bg) => { if (X.nc || !k) return null; if (k.startsWith('c:')) { const p = HB.picInfo(k); if (!p) return null; const w = p.ar >= 1 ? s : s * p.ar, h = w / p.ar, q = { t: 'i', src: k, x: cx - w / 2, y: cy - h / 2, w, h, ar: p.ar }; if (fx) q.fx = 1; o.push(q); return q; } if (!seen(k, on)) k = X.clips.find(z => seen(z, on)) || k; const q = { t: 'v', k, x: cx - s / 2, y: cy - s / 2, w: s, h: s }; if (r) q.r = r; if (fx) q.fx = 1; o.push(q); return q; };
  X.shape = (k, x, y, w, h, c, r = 0) => { const q = { t: 's', k, x, y, w, h, c }; if (r) q.r = r; o.push(q); return q; };
  /* 상자 안에 가장 크게 맞추기 (장평 78~108%) */
  X.fit = (txt, f, b, a = {}) => {
    const ls = a.ls ?? 0, lh = a.lh ?? 1.18, al = a.al || 'c', m = HB.text(txt, f, ls, lh, al), k = a.sw || 0;
    let s = b.h / (m.h + 2 * k); if (a.max) s = Math.min(s, a.max);
    let sx = 1; const need = m.w + 2 * k, lo = a.lo ?? .78;
    if (need * s > b.w) { sx = b.w / (need * s); if (sx < lo) { sx = lo; s = b.w / (need * lo); } } else if (need * s < b.w * .92 && (a.wide ?? 1) > 1) {
      const goal = b.w * .8; sx = Math.min(a.wide, Math.max(1, goal / (need * s)));
      const n = Math.max(...txt.split('\n').map(l => [...l].length)) - 1, left = goal - need * s * sx;
      if (left > 0 && n > 0 && a.air) { const l2 = Math.min(a.air, left / (n * s * sx)); return { s, sx, m: HB.text(txt, f, ls + l2, lh, al), ls: +(ls + l2).toFixed(3), lh, al, k }; }
    }
    return { s, sx, m, ls, lh, al, k };
  };
  X.breaks = (txt, max = 2) => {
    if (txt.includes('\n') || max < 2) return [txt];
    const w = txt.split(' '), out = [txt];
    if (w.length > 1) { for (let i = 1; i < w.length; i++) out.push(w.slice(0, i).join(' ') + '\n' + w.slice(i).join(' ')); if (max > 2 && w.length > 2) { for (let i = 1; i < w.length - 1; i++) for (let j = i + 1; j < w.length; j++) out.push([w.slice(0, i), w.slice(i, j), w.slice(j)].map(z => z.join(' ')).join('\n')); } if (max > 3 && w.length > 3) out.push(w.join('\n')); }
    const half = z => { const c = [...z], n = c.length, dot = /^([가-힣]{2,})·([가-힣]{2,})$/.exec(z); if (dot) return dot[1] + '·\n' + dot[2]; if (n < 4 || n > 8 || /[\d%·]/.test(z)) return z; /* 낱말 뜻이 살아 있는 자리에서만 나눈다 */ let h = 0; for (const x of SUF) { const k = n - x.length; if (k > 1 && z.endsWith(x) && (!h || Math.abs(n - 2 * k) < Math.abs(n - 2 * h))) h = k; } if (!h && n === 4 && !WHOLE.test(z)) h = 2; return h ? c.slice(0, h).join('') + '\n' + c.slice(h).join('') : z; };
    if (w.length === 1 && [...txt].length >= 4) out.push(half(txt)); else if (max > 2) for (const t of out.slice()) { const ls = t.split('\n'); if (ls.length === w.length) { const z = ls.map(l => [...l].length > 4 ? half(l) : l).join('\n'); if (z !== t && z.split('\n').length <= max) out.push(z); } }
    /* '두 마리', '새 가족'처럼 뒷말에 붙는 한 글자는 줄 끝에 두지 않는다 */
    return out.filter((t, i) => !i || !t.split('\n').slice(0, -1).some(l => /(^|\s)(두|세|네|새|첫|전|갓|각|한|온|매|단|더|꼭|잘|안|못)$/.test(l)));
  };
  const brush = (f, a) => f === 'nanumbrush' && a.role === 'main' && !a.sw ? { ...a, sw: .013, sc: a.c || C.ink, brush: 1 } : a;
  X.text = (txt, f, b, a = {}) => {
    if (!txt || b.w <= 0 || b.h <= 0) return null; a = brush(f, a);
    let best = null;
    for (const t of X.breaks(txt, a.lines || 1)) { const q = X.fit(t, f, b, a), sc = q.s * Math.pow(.93, t.split('\n').length - 1) * (q.sx < .85 ? .95 : 1) * (/\n\S(\s|\n|$)/.test(t) ? .78 : 1) * bal(t); if (!best || sc > best.sc) best = { ...q, t, sc }; }
    const { s, sx, m, ls, lh, al, k } = best, w = m.w * s * sx, h = m.h * s;
    const x = al === 'l' ? b.x + k * s : al === 'r' ? b.x + b.w - w - k * s : b.x + (b.w - w) / 2, y = a.va === 't' ? b.y + k * s : a.va === 'b' ? b.y + b.h - h - k * s : b.y + (b.h - h) / 2;
    const q = { t: 't', text: best.t, f, s, x, y, w, h, al, c: a.c || C.ink };
    if (sx !== 1) q.sx = +sx.toFixed(3); if (ls) q.ls = ls; if (lh !== 1.2) q.lh = lh; if (a.r) q.r = a.r; if (a.sk) q.sk = a.sk;
    if (k) { q.sc = a.sc; q.sw = k * s; } if (a.sw2) { q.sc2 = a.sc2; q.sw2 = a.sw2 * s; } if (a.sh) q.sh = { x: a.sh * s, y: a.sh * s, c: a.shc || C.dk };
    if (a.role) q.role = a.role; o.push(q); return q;
  };
  /* 한 줄 안에서 강조 단어만 색 바꾸기 */
  X.runs = (txt, f, b, a = {}) => {
    a = brush(f, a); const words = txt.split(' '); if (words.length < 2 || txt.includes('\n') || !a.hi || a.hi === a.c) return X.text(txt, f, b, a);
    const q = X.fit(txt, f, b, a), one = X.breaks(txt, a.lines || 1).slice(1).some(t => X.fit(t, f, b, a).s * .93 > q.s); if (one) return X.text(txt, f, b, a);
    let e = a.e ?? (HB.keyWord ? HB.keyWord(txt) : words.findIndex(w => /\d/.test(w))); if (e < 0) e = words.length - 1;
    const sW = HB.text('가 가', f, q.ls).w - HB.text('가', f, q.ls).w * 2, ws = words.map(w => HB.text(w, f, q.ls).w), tot = ws.reduce((p, c) => p + c, 0) + sW * (words.length - 1), u = q.s * q.sx;
    let x = (a.al === 'l' ? b.x + q.k * q.s : b.x + (b.w - tot * u) / 2); const y = b.y + (b.h - q.s) / 2; let last;
    words.forEach((w, i) => { const t = { t: 't', text: w, f, s: q.s, x, y, w: ws[i] * u, h: q.s, al: 'c', c: i === e ? a.hi : a.c || C.ink, role: 'main' }; if (q.sx !== 1) t.sx = +q.sx.toFixed(3); if (q.ls) t.ls = q.ls; if (q.k) { t.sc = a.brush ? t.c : a.sc; t.sw = q.k * q.s; } if (a.sw2) { t.sc2 = a.sc2; t.sw2 = a.sw2 * q.s; } if (a.sh) t.sh = { x: a.sh * q.s, y: a.sh * q.s, c: a.shc || C.dk }; o.push(t); last = t; x += (ws[i] + sW) * u; });
    return { ...last, s: q.s, x: b.x, w: b.w };
  };
  /* 한 줄에 여러 정보를 같은 크기로 나란히 */
  X.row = (items, b, a = {}) => {
    items = items.filter(i => i && (i.t || i.logo)); if (!items.length) return;
    const gap = a.gap ?? .9, f = a.f || X.G, W1 = i => i.logo ? i.logo.ar * 1.35 : HB.text(i.t, i.f || f, 0).w * (i.k || 1) + (i.icon ? 1.25 * (i.k || 1) : 0);
    const tot = items.reduce((s, i) => s + W1(i), 0) + gap * (items.length - 1); let s = Math.min(b.h, b.w / tot), sx = 1;
    if (b.w / tot < b.h) { sx = .84; s = Math.min(b.h, b.w / (tot * .84)); }
    const real = items.reduce((q, i) => q + W1(i), 0) * s * sx, free = b.w - real;
    let g = items.length > 1 ? Math.min(free / (items.length - 1), a.spread ? free : gap * s * 1.6) : 0, x = a.al === 'l' ? b.x : a.al === 'r' ? b.x + b.w - real - g * (items.length - 1) : b.x + (b.w - real - g * (items.length - 1)) / 2;
    for (const i of items) {
      const k = i.k || 1, S = s * k, y = b.y + (b.h - S) / 2;
      if (i.logo) { const hh = s * 1.35, ww = hh * i.logo.ar, pd = hh * .1; o.push({ t: 'r', x: x - pd, y: b.y + (b.h - hh) / 2 - pd, w: ww + 2 * pd, h: hh + 2 * pd, c: '#ffffff', rx: hh * .1 }); o.push({ t: 'i', src: i.logo.id, x, y: b.y + (b.h - hh) / 2, w: ww, h: hh }); x += ww + g; continue; }
      if (i.icon) { X.shape('phone', x, y + S * .06, S * .88 * Math.min(1, sx + .1), S * .88, i.ic || i.c || a.c || C.ink); x += 1.25 * S * sx; }
      const w = HB.text(i.t, i.f || f, 0).w * S * sx, q = { t: 't', text: i.t, f: i.f || f, s: S, x, y, w, h: S, al: 'c', c: i.c || a.c || C.ink, role: i.role || 'info' }; if (sx !== 1) q.sx = sx; o.push(q); x += w + g;
    }
  };
  X.nameItem = c => X.logo ? { logo: X.logo } : X.name ? { t: X.name, f: X.F === 'nanumbrush' ? X.G : X.F, c, role: 'name' } : null;
  X.phoneItem = (c, k = 1.12, ic) => X.phone ? { t: X.phone, icon: 1, c, k: k * (X.tw.ph || 1), ic, role: 'phone' } : null;
  X.infoItem = c => X.info ? { t: X.info.replace(/\n/g, '   '), c } : null;
  X.has = !!(content.info || content.phone || content.name || X.logo);
  return X;
};
const num = s => { const m = /(\d[\d,]*\s?(%|원|주년|만원|평|년|호점|기))|1\+1/.exec(s || ''); return m ? m[0].replace(/\s/g, '') : ''; };

/* ---------- 장식 ---------- */
const rays = (X, cx, cy, n, c) => { const L = Math.hypot(X.W, X.H) * 1.1, p = []; for (let i = 0; i < n; i += 2) { const a = i / n * 2 * Math.PI, b = (i + 1) / n * 2 * Math.PI; p.push([c, P.poly([[cx, cy], [cx + L * Math.cos(a), cy + L * Math.sin(a)], [cx + L * Math.cos(b), cy + L * Math.sin(b)]])]); } return p; };
const clipTo = (X, parts) => parts.map(([c, segs]) => [c, clipPoly(segs, -40, -40, X.W + 40, X.H + 40)]).filter(p => p[1].length);
/* 다각형을 대지 밖 40mm 에서 잘라 파일에 불필요하게 큰 도형이 남지 않게 한다 */
function clipPoly(segs, x0, y0, x1, y1) {
  let pts = segs.filter(s => s[0] !== 'Z').map(s => [s[1], s[2]]);
  const cut = (ins, it) => { const r = []; pts.forEach((p, i) => { const q = pts[(i + pts.length - 1) % pts.length]; if (ins(p)) { if (!ins(q)) r.push(it(q, p)); r.push(p); } else if (ins(q)) r.push(it(q, p)); }); pts = r; };
  const ix = v => (a, b) => [v, a[1] + (b[1] - a[1]) * (v - a[0]) / (b[0] - a[0])], iy = v => (a, b) => [a[0] + (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]), v];
  cut(p => p[0] >= x0, ix(x0)); cut(p => p[0] <= x1, ix(x1)); cut(p => p[1] >= y0, iy(y0)); cut(p => p[1] <= y1, iy(y1));
  return pts.length > 2 ? P.poly(pts) : [];
}
const confetti = (X, cols, dens = 1) => {
  const { W, H, R, U } = X, p = [], n = Math.round(46 * dens * Math.min(3, Math.max(W, H) / U / 2 + .6));
  for (let i = 0; i < n; i++) {
    const side = W > H * 1.4; let x, y; const u = R(), v = Math.pow(R(), 1.6);
    if (side) { x = (i % 2 ? v * .13 : 1 - v * .13) * W; y = u * H; if (i % 6 === 0) { x = R() * W; y = (1 - R() * .05) * H; } } else { y = (i % 3 ? v * .1 : 1 - v * .06) * H; x = u * W; if (i % 4 === 0) { x = (i % 8 ? R() * .05 : 1 - R() * .05) * W; y = R() * H; } }
    const s = U * (.018 + R() * .03), c = cols[i % cols.length], a = R() * 6.28, m = [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), x, y];
    p.push([c, tf(i % 3 === 0 ? P.ell(0, 0, s * .6) : i % 3 === 1 ? P.rect(-s, -s * .4, s * 2, s * .8, s * .2) : P.poly([[-s * .8, s * .6], [0, -s * .8], [s * .8, s * .6]]), m)]);
  }
  return p;
};
const bunting = (X, cols, y = 0, h) => { const n = Math.max(7, Math.round(X.W / (h * 1.15))), w = X.W / n, p = []; for (let i = 0; i < n; i++) p.push([cols[i % cols.length], P.poly([[i * w + w * .06, y - 40], [(i + 1) * w - w * .06, y - 40], [(i + 1) * w - w * .06, y + h * .15], [(i + .5) * w, y + h], [i * w + w * .06, y + h * .15]])]); return p; };
const wave = (X, y, amp, n, c, ph = 0) => { const { W, H } = X, L = (W + 80) / n, s = [['M', -40, y]]; for (let i = 0; i < n; i++) { const x = -40 + i * L, d = (i + ph) % 2 ? 1 : -1; s.push(['C', x + L * .36, y + amp * d, x + L * .64, y + amp * d, x + L, y]); } s.push(['L', W + 40, H + 40], ['L', -40, H + 40], ['Z']); return [c, s]; };
const dots = (x, y, w, h, st, r, c) => { const s = []; for (let j = 0; j * st < h; j++) for (let i = 0; i * st < w; i++) s.push(...P.ell(x + i * st + (j % 2 ? st / 2 : 0), y + j * st, r * (1 - j * st / h * .7))); return [c, s]; };
const hatch = (x, y, w, h, st, c1) => { const p = []; for (let i = -Math.ceil(h / st); i * st < w; i += 2) p.push(...clipPoly(P.poly([[x + i * st, y + h], [x + i * st + h, y], [x + (i + 1) * st + h, y], [x + (i + 1) * st, y + h]]), x, y, x + w, y + h)); return [c1, p]; };

/* ---------- 가로형 / 중간형 배치 ---------- */
const pad = X => { const F = FINISH.find(f => f.id === X.fin) || { mx: 0, my: 0 }, k = Math.min(1, X.U / 500); return { mx: Math.max(X.U * .1, 55 * k, F.mx * k), my: Math.max(X.U * .085, 45 * k, F.my * k * .9) }; }; // 마감할 때 접히는 폭만큼 비워 둔다
const finOf = pid => pid === 'xbanner' ? 'stand' : pid === 'wall' ? 'hem' : (PRODUCTS.find(p => p.id === pid) || {}).fabric ? 'rope' : 'none';
const stackMain = (X, b, a = {}) => { // 작은 글(위) + 큰 글
  const mid = X.W / X.H < 2.2, L = a.lines || (mid ? 3 : b.w / b.h > 6 ? 1 : 2);
  if (X.sub) { const sh = b.h * (a.subH || (mid ? .16 : .215)); X.text(X.sub, a.subF || X.G, { x: b.x, y: b.y, w: b.w, h: sh }, { c: a.subC || X.C.ink, al: a.al, max: X.U * .2, role: 'sub', lo: .8 }); b = { x: b.x, y: b.y + sh + b.h * (mid ? .07 : .065), w: b.w, h: b.h - sh - b.h * (mid ? .07 : .065) }; }
  return X.runs(X.main, X.F, b, { c: X.C.ink, hi: X.C.hi, wide: 1.28, air: .2, lines: L, role: 'main', ...a });
};
const L = {
  solid: { mood: 'strong clean lux trad', min: .75, f(X) {
    const { W, H, C } = X, { mx, my } = pad(X), bh = X.has ? H * (W / H < 2.2 ? .16 : .245) : 0;
    if (bh) { X.rect(0, H - bh, W, bh, C.ac); X.row([X.nameItem(C.ai), X.infoItem(C.ai), X.phoneItem(C.ai)], { x: mx, y: H - bh + bh * .22, w: W - 2 * mx, h: bh * .56 }, { c: C.ai }); }
    const st = C.mood === 'strong' && C.dark; stackMain(X, { x: mx, y: my, w: W - 2 * mx, h: H - bh - my * (bh ? 1.75 : 2) }, st ? { sw: .05, sc: C.dk } : {});
  } },
  bands: { mood: 'strong clean lux trad', min: .75, f(X) {
    const { W, H, C } = X, { mx } = pad(X), mid = W / H < 2.2, th = X.sub ? H * (mid ? .15 : .24) : H * .07, bh = X.has ? H * (mid ? .15 : .22) : H * .07;
    X.rect(0, 0, W, th, C.ac); X.rect(0, H - bh, W, bh, C.ac); const g = H * .022; X.rect(0, th + g, W, g, C.hi === C.bg ? C.ac : C.ac); X.rect(0, H - bh - 2 * g, W, g, C.ac);
    if (X.sub) X.text(X.sub, X.G, { x: mx, y: th * .24, w: W - 2 * mx, h: th * .52 }, { c: C.ai, role: 'sub', ls: .04 });
    if (X.has) X.row([X.nameItem(C.ai), X.infoItem(C.ai), X.phoneItem(C.ai)], { x: mx, y: H - bh + bh * .24, w: W - 2 * mx, h: bh * .5 }, { c: C.ai });
    X.runs(X.main, X.F, { x: mx, y: th + H * .09, w: W - 2 * mx, h: H - th - bh - H * .18 }, { c: C.ink, hi: C.hi, wide: 1.28, air: .2, lines: mid ? 3 : 1, role: 'main' });
  } },
  panel: { mood: 'strong clean cute trad', min: 2.2, f(X) {
    const { W, H, C, R } = X, { mx, my } = pad(X), pw = Math.min(H * 1.28, W * .27), sl = H * .2;
    X.deco([[X.mid, P.poly([[-40, -40], [pw + sl + H * .07, -40], [pw + H * .07, H + 40], [-40, H + 40]])], [C.ac, P.poly([[-40, -40], [pw + sl, -40], [pw, H + 40], [-40, H + 40]])]]);
    const nm = X.name || X.logo, cs = nm ? H * .56 : H * .72; X.clip(X.clips[0], pw * .52, nm ? H * .36 : H * .5, cs, 0, 0, C.ac);
    if (nm) X.row([X.nameItem(C.ai)], { x: mx * .5, y: H * .72, w: pw - mx * .7, h: H * .17 }, { c: C.ai });
    const x = pw + sl + mx * .45, w = W - x - mx, low = X.info || X.phone; const bh = low ? H * .19 : 0;
    stackMain(X, { x, y: my, w, h: H - 2 * my - (bh ? bh + H * .06 : 0) }, {});
    if (low) X.row([X.infoItem(C.ink), X.phoneItem(C.hi, 1.2, C.hi)], { x, y: H - my - bh, w, h: bh * .86 }, { c: C.ink });
  } },
  slash: { mood: 'strong clean cute', min: 2.2, f(X) {
    const { W, H, C } = X, { mx, my } = pad(X), a = H * .9, k = H * .5;
    X.deco([[X.mid, P.poly([[-40, -40], [a + k * .3, -40], [a - k + k * .3, H + 40], [-40, H + 40]])], [C.ac, P.poly([[-40, -40], [a, -40], [a - k, H + 40], [-40, H + 40]])],
      [X.mid, P.poly([[W + 40, -40], [W - a + k - k * .3, -40], [W - a - k * .3, H + 40], [W + 40, H + 40]])], [C.ac, P.poly([[W + 40, -40], [W - a + k, -40], [W - a, H + 40], [W + 40, H + 40]])]]);
    X.clip(X.clips[0], H * .37, H * .47, H * .52, -8, 0, C.ac); X.clip(X.clips[1] || X.clips[0], W - H * .37, H * .53, H * .52, 8, 0, C.ac);
    const x = a + mx * .2, w = W - 2 * x, bh = X.has ? H * .17 : 0; stackMain(X, { x, y: my, w, h: H - 2 * my - (bh ? bh + H * .06 : 0) }, C.dark && C.mood === 'strong' ? { sw: .05, sc: C.dk } : {});
    if (bh) X.row([X.nameItem(C.ink), X.infoItem(C.ink), X.phoneItem(C.hi, 1.1, C.hi)], { x, y: H - my - bh, w, h: bh * .85 }, { c: C.ink });
  } },
  burst: { mood: 'strong cute', min: 2.2, need: X => num(X.main) || num(X.sub), f(X) {
    const { W, H, C } = X, { mx, my } = pad(X), n = num(X.main) || num(X.sub), r = H * .93, cx = mx * .6 + r / 2, cy = H / 2;
    X.deco(clipTo(X, rays(X, cx, cy, 44, mix(C.bg, C.dark ? '#ffffff' : C.ac, .1))));
    X.shape('burst', cx - r * .5, cy - r * .5, r, r, C.dk === C.bg ? C.ac : C.dk, 6); X.shape('burst', cx - r * .46, cy - r * .46, r * .92, r * .92, C.ac, 0);
    X.text(n, X.F, { x: cx - r * .33, y: cy - r * .24, w: r * .66, h: r * .48 }, { c: C.ai, role: 'num', wide: 1.1 });
    const rest = X.main.replace(num(X.main) ? new RegExp(n.replace(/[+]/g, '\\+').replace(/(\d)(\D)/, '$1\\s?$2')) : /$^/, '').replace(/\s+/g, ' ').trim() || X.main;
    const m0 = X.main; X.main = rest; const x = cx + r / 2 + mx * .4, w = W - x - mx, bh = X.has ? H * .18 : 0;
    stackMain(X, { x, y: my, w, h: H - 2 * my - (bh ? bh + H * .055 : 0) }, { hi: C.ink, ...(C.dark ? { sw: .05, sc: C.dk } : {}) }); X.main = m0;
    if (bh) X.row([X.nameItem(C.ink), X.infoItem(C.ink), X.phoneItem(C.hi, 1.1, C.hi)], { x, y: H - my - bh, w, h: bh * .88 }, { c: C.ink });
  } },
  frame: { mood: 'lux trad clean', min: .75, f(X) {
    const { W, H, C } = X, g = X.U * .05, t = X.U * .014, mid = W / H < 2.2, line = (i, th) => { const q = { t: 'r', x: i, y: i, w: W - 2 * i, h: H - 2 * i, c: C.bg, sc: C.ac, sw: th, lk: 1 }; X.o.push(q); };
    line(g, t * 1.6); line(g + t * 3.2, t * .6); const k = X.U * .11, cor = [];
    for (const [cx, cy, sx, sy] of [[g, g, 1, 1], [W - g, g, -1, 1], [g, H - g, 1, -1], [W - g, H - g, -1, -1]]) { const m = [sx, 0, 0, sy, cx, cy]; cor.push([C.ac, tf(P.poly([[-t, -t], [k, -t], [k * .7, k * .3], [k * .3, k * .7], [-t, k]]), m)], [C.bg, tf(P.ell(k * .28, k * .28, k * .13), m)]); }
    X.deco(cor);
    const ix = g + X.U * .13, cs = mid ? 0 : H * .5, cp = !mid && W / H > 3.4 && !X.nc; if (cp) { X.clip(X.clips[0], ix + cs * .56, H * .5, cs); X.clip(X.clips[1] && C.mood !== 'lux' ? X.clips[1] : X.clips[0], W - ix - cs * .56, H * .5, cs, 0, 1); }
    const x = ix + (cp ? cs * 1.2 : 0), w = W - 2 * x, y = g + X.U * .12, bh = X.has ? H * (mid ? .09 : .15) : 0; stackMain(X, { x, y, w, h: H - 2 * y - (bh ? bh + H * .06 : 0) }, { ls: C.mood === 'lux' ? .03 : 0, subC: C.hi, wide: 1.05, hi: C.ink });
    if (bh) X.row([X.nameItem(C.hi), X.infoItem(C.ink), X.phoneItem(C.hi, 1, C.hi)], { x, y: H - y - bh, w, h: bh }, { c: C.ink });
  } },
  rays: { mood: 'strong cute', min: .75, f(X) {
    const { W, H, C } = X, { mx, my } = pad(X), mid = W / H < 2.2; X.deco(clipTo(X, rays(X, W / 2, H * .62, 56, C.dark ? mix(C.bg, '#ffffff', .13) : mix(C.bg, '#ffffff', .5))));
    const cs = mid ? H * .2 : H * .58, side = !mid && W / H > 3 && !X.nc; if (side) { X.clip(X.clips[0], mx * .7 + cs / 2, H * .5, cs, -10); X.clip(X.clips[1] || X.clips[0], W - mx * .7 - cs / 2, H * .5, cs, 10, 1); }
    const x = side ? mx + cs * 1.06 : mx, w = W - 2 * x, bh = X.has ? H * (mid ? .13 : .22) : 0, B = { x, y: my * .9, w, h: H - my * 1.8 - (bh ? bh + H * .05 : 0) };
    const o = C.dark ? { sw: .055, sc: C.dk, hi: C.hi } : { sw: .055, sc: '#ffffff', sw2: .035, sc2: C.dk, hi: C.hi };
    stackMain(X, B, { ...o, subH: mid ? .13 : .22 });
    if (bh) { const y = H - my * .9 - bh, xr = side ? x - cs * .1 : mx, wr = W - 2 * xr; X.shape('tag', xr, y, wr, bh, C.ac); X.row([X.nameItem(C.ai), X.infoItem(C.ai), X.phoneItem(C.ai)], { x: xr + wr * .1, y: y + bh * .24, w: wr * .8, h: bh * .52 }, { c: C.ai }); }
  } },
  tiles: { mood: 'strong cute clean', min: 1.6, need: X => { const n = [...X.main.replace(/\s/g, '')].length; return n >= 2 && n <= Math.max(4, X.W / X.H * 1.55); }, f(X) {
    const { W, H, C } = X, { mx, my } = pad(X), ch = [...X.main], n = ch.filter(c => c.trim()).length, sp = ch.length - n, bh = X.has ? H * .165 : 0, sh = X.sub ? H * .145 : 0;
    const Y0 = my + (sh ? sh + H * .04 : 0), hh = H - Y0 - my - (bh ? bh + H * .045 : 0), q = Math.min(hh, (W - 2 * mx) / (n * 1.07 + sp * .45)), gap = q * .07, tot = n * q + (n - 1) * gap + sp * q * .38, round = C.mood === 'cute';
    if (X.sub) X.text(X.sub, X.G, { x: mx, y: my, w: W - 2 * mx, h: sh }, { c: C.ink, role: 'sub' });
    const cols = C.mood === 'cute' ? [C.ac, C.hi, C.ink] : [C.ac], room = (W - tot) / 2; let x = room, i = 0; const y = Y0 + (hh - q) / 2;
    if (room > q * .95) { X.clip(X.clips[0], (room + mx * .3) / 2, y + q / 2, Math.min(q * 1.25, H * .62, room * .75), -6); X.clip(X.clips[1] || X.clips[0], W - (room + mx * .3) / 2, y + q / 2, Math.min(q * 1.25, H * .62, room * .75), 6, 1); }
    for (const c of ch) { if (!c.trim()) { x += q * .38; continue; } const bgc = cols[i % cols.length], q1 = round ? { t: 'e', x, y, w: q, h: q, c: bgc } : { t: 'r', x, y, w: q, h: q, c: bgc, rx: q * .1 }; X.o.push(q1); const tc = bgc === C.ac ? C.ai : contrast(bgc, '#ffffff') > 3 ? '#ffffff' : C.bg; X.text(c, X.F, { x: x + q * .15, y: y + q * .15, w: q * .7, h: q * .7 }, { c: tc, role: 'main' }); x += q + gap; i++; }
    if (bh) X.row([X.nameItem(C.ink), X.infoItem(C.ink), X.phoneItem(C.hi, 1.12, C.hi)], { x: mx, y: H - my - bh, w: W - 2 * mx, h: bh * .85 }, { c: C.ink });
  } },
  twotone: { mood: 'strong clean cute trad', min: 2.6, need: X => X.phone || X.info, f(X) {
    const { W, H, C } = X, { mx, my } = pad(X), sx = W * .635, k = H * .16;
    X.deco([[C.ac, P.poly([[sx + k, -40], [W + 40, -40], [W + 40, H + 40], [sx - k, H + 40]])]]);
    stackMain(X, { x: mx, y: my, w: sx - k - mx * 1.5, h: H - 2 * my }, C.dark && C.mood === 'strong' ? { sw: .045, sc: C.dk } : {});
    const x = sx + k + mx * .35, w = W - x - mx, items = [X.name || X.logo ? 'n' : 0, X.info ? 'i' : 0, X.phone ? 'p' : 0].filter(Boolean), wt = { n: 1, i: .85, p: 1.35 }, tot = items.reduce((s, i) => s + wt[i], 0), hh = H - 2 * my, g = hh * .07, u = (hh - g * (items.length - 1)) / tot; let y = my;
    for (const i of items) { const h = u * wt[i], bx = { x, y: y + h * .12, w, h: h * .76 }; if (i === 'n') X.row([X.nameItem(C.ai)], { ...bx, h: Math.min(bx.h, H * .26) }); else if (i === 'i') X.text(X.info, X.G, bx, { c: C.ai, max: H * .2, lines: 2 }); else X.row([X.phoneItem(C.ai, 1)], bx); y += h + g; }
  } },
  confetti: { mood: 'cute strong clean', min: .75, f(X) {
    const { W, H, C } = X, { mx, my } = pad(X), mid = W / H < 2.2, cols = [C.ac, C.hi, mix(C.ac, '#ffffff', .45), C.dark ? '#ffffff' : mix(C.ink, '#ffffff', .25)], fl = X.U * (mid ? .13 : .15);
    X.deco(confetti(X, cols, .9)); X.deco(bunting(X, cols, 0, fl)); const cs = H * .5, side = !mid && W / H > 3.2 && !X.nc; if (side) { X.clip(X.clips[0], mx + cs * .5, H * .58, cs, -8); X.clip(X.clips[1] || X.clips[0], W - mx - cs * .5, H * .58, cs, 8, 1); }
    const x = side ? mx + cs * 1.12 : mx * 1.3, w = W - 2 * x, y = fl + H * .05, bh = X.has ? H * (mid ? .1 : .17) : 0; stackMain(X, { x, y, w, h: H - y - my - (bh ? bh + H * .05 : 0) }, { subH: .2, ...(C.dark ? {} : { sw: .05, sc: '#ffffff' }) });
    if (bh) X.row([X.nameItem(C.ink), X.infoItem(C.ink), X.phoneItem(C.hi, 1.1, C.hi)], { x, y: H - my - bh, w, h: bh * .9 }, { c: C.ink });
  } },
  wave: { mood: 'clean cute', min: .75, f(X) {
    const { W, H, C } = X, { mx, my } = pad(X), mid = W / H < 2.2, wy = H * (X.has ? (mid ? .8 : .73) : .86), n = Math.max(2, Math.round(W / H * 1.1)) * 2;
    X.deco([wave(X, wy, H * .09, n, X.mid), wave(X, wy + H * .045, H * .09, n, C.ac, 1)]);
    const cs = H * .5, side = !mid && W / H > 3.4 && !X.nc; if (side) { X.clip(X.clips[0], mx + cs * .5, H * .42, cs); }
    const x = side ? mx + cs * 1.12 : mx, w = side ? W - x - mx : W - 2 * mx; stackMain(X, { x, y: my, w, h: wy - H * .085 - my });
    if (X.has) X.row([X.nameItem(C.ai), X.infoItem(C.ai), X.phoneItem(C.ai)], { x: mx, y: H * (mid ? .905 : .845), w: W - 2 * mx, h: H * (mid ? .055 : .105) }, { c: C.ai });
  } },
  stamp: { mood: 'trad lux', min: 1.6, f(X) {
    const { W, H, C } = X, { my } = pad(X), bw = H * .2, cell = H / 5, p = [];
    for (const x0 of [0, W - bw]) { p.push([C.ac, P.rect(x0 ? x0 : -40, -40, bw + 40, H + 80)]); for (let i = 0; i < 5; i++) { const cx = x0 + bw / 2, cy = (i + .5) * cell; p.push([C.ai, P.star(cx, cy, cell * .36, cell * .2, 8)], [C.ac, P.ell(cx, cy, cell * .15)], [C.hi === C.ac ? C.ink : C.hi, P.ell(cx, cy, cell * .085)]); } const lx = x0 ? x0 - H * .035 : bw + H * .018; p.push([C.ac, P.rect(lx, -40, H * .017, H + 80)]); }
    X.deco(p); const x = bw + H * .16, seal = X.name && [...X.name].length <= 6, w = W - 2 * x - (seal ? H * .42 : 0), bh = (X.info || X.phone || (X.name && !seal) || X.logo) ? H * .15 : 0;
    stackMain(X, { x, y: my, w, h: H - 2 * my - (bh ? bh + H * .05 : 0) }, { hi: C.ink, subC: C.hi });
    if (seal) { const s = H * .36, sx2 = x + w + H * .05, sy = H * .5 - s / 2; X.o.push({ t: 'r', x: sx2, y: sy, w: s, h: s, c: C.ac, rx: s * .09 }); const c = [...X.name], t = c.length > 3 ? c.slice(0, Math.ceil(c.length / 2)).join('') + '\n' + c.slice(Math.ceil(c.length / 2)).join('') : X.name; X.text(t, X.G, { x: sx2 + s * .13, y: sy + s * .13, w: s * .74, h: s * .74 }, { c: C.ai, lh: 1.12, role: 'name' }); }
    if (bh) X.row([seal ? null : X.nameItem(C.ink), X.infoItem(C.ink), X.phoneItem(C.hi, 1, C.hi)], { x, y: H - my - bh, w, h: bh }, { c: C.ink });
  } },
  bigphone: { mood: 'strong clean', min: 2.6, need: X => X.phone, f(X) {
    const { W, H, C } = X, { mx, my } = pad(X), lw = W * .4; X.rect(0, 0, lw, H, C.ac); X.text(X.main, X.F, { x: mx * .8, y: my * 1.2, w: lw - mx * 1.5, h: H - my * 2.4 }, { c: C.ai, wide: 1.15, role: 'main', lines: 2, lh: 1.14 });
    const x = lw + mx * .8, w = W - x - mx, top = [X.sub, X.info].filter(Boolean).join('   '), th = top || X.name || X.logo ? H * .22 : 0; const nm = X.name || X.logo;
    if (top) X.text(top, X.G, { x, y: my, w: nm ? w : w, h: th }, { c: C.ink, role: 'sub', al: 'c' }); const nh = nm ? H * .15 : 0; if (nm) X.row([X.nameItem(C.hi)], { x, y: H - my - nh, w, h: nh });
    X.row([X.phoneItem(C.hi === C.bg ? C.ink : C.hi, 1, C.ink)], { x, y: my + (th ? th + H * .06 : 0), w, h: H - 2 * my - (th ? th + H * .06 : 0) - (nh ? nh + H * .06 : 0) }, { f: X.F });
  } },
  photo: { mood: 'strong clean lux cute trad', min: 2.2, photo: 1, f(X) {
    const { W, H, C } = X, { mx, my } = pad(X), pw = Math.min(W * .4, H * X.photo.ar * 1.05), k = H * .22, ph = pw / X.photo.ar, hh = Math.max(H + 80, ph), ww = hh * X.photo.ar;
    X.o.push({ t: 'i', src: X.photo.id, x: W + 40 - ww, y: (H - hh) / 2, w: ww, h: hh, lk: 1 });
    const e = W - pw; X.deco([[C.ac, P.poly([[-40, -40], [e + k + H * .05, -40], [e + H * .05, H + 40], [-40, H + 40]])], [C.bg, P.poly([[-40, -40], [e + k, -40], [e, H + 40], [-40, H + 40]])]]);
    const w = e - mx * 1.4, bh = X.has ? H * .18 : 0; stackMain(X, { x: mx, y: my, w, h: H - 2 * my - (bh ? bh + H * .06 : 0) }); if (bh) X.row([X.nameItem(C.ink), X.infoItem(C.ink), X.phoneItem(C.hi, 1.1, C.hi)], { x: mx, y: H - my - bh, w, h: bh * .88 }, { c: C.ink });
  } },

  /* ---------- 관공서·지정게시대 규정형 ----------
     안성시·김포시 현수막 디자인 지침에서 뽑은 규칙: 좌우 20cm·상하 10cm 여백, 옅은 바탕, 색 5개·서체 3개 이내,
     글자 테두리·그림자 없음, 로고 칸 80cm, 주·보조 내용 간격 15cm, 좌우 배열이면 보조 내용은 절반 이하 */
  gov2: { mood: 'gov', min: .75, f(X) { // 2줄 배열(기본 권장형)
    const { H, C } = X, g = gpad(X), low = [X.info, X.name && (X.pub ? '' : '') + X.name, X.phone && '문의 ' + X.phone].filter(Boolean), sub = X.sub || low.shift(), lh = low.length ? g.h * .15 : 0, sh = sub ? g.h * .2 : 0;
    X.runs(X.main, X.F, { x: g.x, y: g.y, w: g.w, h: g.h - (sh ? sh + g.h * .09 : 0) - (lh ? lh + g.h * .075 : 0) }, { c: C.ink, hi: C.hi, wide: 1.03, air: .02, lines: X.W / H < 2.2 ? 3 : 1, role: 'main' });
    if (sub) X.text(sub, X.G, { x: g.x, y: g.y + g.h - sh - (lh ? lh + g.h * .075 : 0), w: g.w, h: sh }, { c: C.hi, role: 'sub' }); if (low.length) govRow(X, low, { x: g.x, y: g.y + g.h - lh, w: g.w, h: lh }, C.ink);
  } },
  gov3: { mood: 'gov', min: 2.6, need: X => X.sub && (X.info || X.name || X.phone), f(X) { // 3줄 배열
    const { C } = X, g = gpad(X), a = g.h * .17, b = g.h * .165, m = g.h * .085; X.text(X.sub, X.G, { x: g.x, y: g.y, w: g.w, h: a }, { c: C.hi, role: 'sub', ls: .05 }); X.runs(X.main, X.F, { x: g.x, y: g.y + a + m, w: g.w, h: g.h - a - b - 2 * m }, { c: C.ink, hi: C.hi, wide: 1.03, air: .02, role: 'main' });
    govRow(X, [X.info, X.name && '주관 ' + X.name, X.phone && '문의 ' + X.phone], { x: g.x, y: g.y + g.h - b, w: g.w, h: b }, C.ink);
  } },
  govlogo: { mood: 'gov', min: 3.4, need: X => X.name || X.logo, f(X) { // 로고 삽입형(왼쪽 80cm)
    const { C, W } = X, g = gpad(X), lw = Math.min(800, W * .15), gap = 150 * Math.min(1, W / 5000); if (X.logo) { const h = Math.min(g.h * .8, lw / X.logo.ar); X.o.push({ t: 'i', src: X.logo.id, x: g.x + (lw - h * X.logo.ar) / 2, y: g.y + (g.h - h) / 2, w: h * X.logo.ar, h }); } else { const s = g.h * .6; X.clip(X.clips[0], g.x + lw / 2, g.y + s * .5, s); X.text(X.name, X.G, { x: g.x, y: g.y + s + g.h * .09, w: lw, h: g.h * .27 }, { c: C.ink, role: 'name', lines: 1 }); }
    const x = g.x + lw + gap, w = g.x + g.w - x, low = [X.info, X.phone && '문의 ' + X.phone].filter(Boolean), sh = X.sub || low.length ? g.h * .2 : 0; X.runs(X.main, X.F, { x, y: g.y, w, h: g.h - (sh ? sh + g.h * .1 : 0) }, { c: C.ink, hi: C.hi, wide: 1.03, air: .02, role: 'main' });
    if (sh) govRow(X, [X.sub, ...low], { x, y: g.y + g.h - sh, w, h: sh }, C.hi);
  } },
  govside: { mood: 'gov', min: 3.4, need: X => [X.info, X.name, X.phone, X.sub].filter(Boolean).length >= 2, f(X) { // 좌우 배열
    const { C, W } = X, g = gpad(X), gap = 150 * Math.min(1, W / 5000), L = [X.info, X.name && '주관: ' + X.name, X.phone && '문의: ' + X.phone].filter(Boolean), rows = L.length >= 2 ? L : [X.sub, ...L].filter(Boolean), used = rows[0] === X.sub, rw = g.w * .29, mw = g.w - rw - gap, sh = !used && X.sub ? g.h * .2 : 0;
    if (sh) X.text(X.sub, X.G, { x: g.x, y: g.y, w: mw, h: sh }, { c: C.hi, role: 'sub', al: 'l' }); X.runs(X.main, X.F, { x: g.x, y: g.y + (sh ? sh + g.h * .1 : 0), w: mw, h: g.h - (sh ? sh + g.h * .1 : 0) }, { c: C.ink, hi: C.hi, al: 'l', wide: 1.03, lines: 2, role: 'main' });
    const x = g.x + mw + gap; X.rect(x - gap / 2, g.y, Math.max(8, g.h * .014), g.h, C.hi, .01); const u = g.h / (rows.length * 1.62 - .62), s = Math.min(u, g.h * .27, ...rows.map(r => rw / HB.text(r, X.G).w / .84)), tot = s * (rows.length * 1.62 - .62); rows.forEach((r, i) => { const q = { t: 't', text: r, f: X.G, s, x, y: g.y + (g.h - tot) / 2 + i * s * 1.62, al: 'l', c: C.ink, role: r === X.info ? 'info' : i ? 'info2' : 'sub' }; const w = HB.text(r, X.G).w * s; if (w > rw) q.sx = +(rw / w).toFixed(3); HB.remeasure(q); X.o.push(q); });
  } },
  govtop: { mood: 'gov', min: 3.4, need: X => X.name || X.logo, f(X) { // 좌우상단 로고(행정용)
    const { C, W, H } = X, g = gpad(X), th = g.h * .23, lw = Math.min(800, W * .17), y0 = g.y * .6; X.row([X.nameItem(C.ink)], { x: g.x, y: y0, w: lw, h: th }, { al: 'l' }); const r = X.phone ? '문의 ' + X.phone : X.info; if (r) X.text(r, X.G, { x: g.x + g.w - lw, y: y0 + th * .14, w: lw, h: th * .72 }, { c: C.ink, al: 'r', role: X.phone ? 'info2' : 'info' }); const mid = [X.sub, X.phone ? X.info : ''].filter(Boolean).join('   ');
    if (mid) X.text(mid, X.G, { x: g.x + lw * 1.08, y: y0 + th * .1, w: g.w - lw * 2.16, h: th * .8 }, { c: C.hi, role: 'sub' }); X.runs(X.main, X.F, { x: g.x, y: y0 + th + g.h * .12, w: g.w, h: g.y + g.h - y0 - th - g.h * .12 }, { c: C.ink, hi: C.hi, wide: 1.03, air: .02, role: 'main' });
  } },
  tgov: { mood: 'gov', max: .8, f(X) { // 세로형: 위에 기관명, 가운데 제목, 아래 안내
    const { W, H, C } = X, mx = W * .1; let y = H * .045; if (X.name || X.logo) { X.row([X.nameItem(C.ink)], { x: mx, y, w: W - 2 * mx, h: H * .034 }); y += H * .06; X.rect(mx, y, W - 2 * mx, H * .003, C.ink, .01); y += H * .035; }
    const bh = (X.info || X.phone) ? H * .15 : 0, sh = X.sub ? H * .075 : 0; if (X.nc || X.tw.noclip !== 0) { HB.vgroup(X, y, H - bh - H * .06); if (bh) { X.rect(0, H - bh, W, bh, C.ac); const n = X.name, l = X.logo; X.name = ''; X.logo = null; tFoot(X, { x: mx, y: H - bh + bh * .16, w: W - 2 * mx, h: bh * .68 }, C.ai, C.ai); X.name = n; X.logo = l; } return; } const cs = X.nc || X.tw.noclip !== 0 ? 0 : Math.min(W * .56, H * .2); X.text(X.main, X.F, { x: mx, y, w: W - 2 * mx, h: H - y - bh - sh - cs - H * .12 }, { c: C.ink, lines: 4, role: 'main', wide: 1.08 }); if (sh) X.text(X.sub, X.G, { x: mx, y: H - bh - cs - sh - H * .07, w: W - 2 * mx, h: sh }, { c: C.hi, lines: 2, role: 'sub' }); if (cs) X.clip(X.clips[0], W / 2, H - bh - cs / 2 - H * .04, cs);
    if (bh) { X.rect(0, H - bh, W, bh, C.ac); const n = X.name, l = X.logo; X.name = ''; X.logo = null; tFoot(X, { x: mx, y: H - bh + bh * .16, w: W - 2 * mx, h: bh * .68 }, C.ai, C.ai); X.name = n; X.logo = l; }
  } },

  /* ---------- 세로형 ---------- */
  tsolid: { mood: 'strong clean cute trad lux', max: .8, f(X) {
    const { W, H, C } = X, mx = W * .085, my = H * .035, bh = X.has ? H * .17 : 0; if (bh) { X.rect(0, H - bh, W, bh, C.ac); tFoot(X, { x: mx, y: H - bh + bh * .14, w: W - 2 * mx, h: bh * .72 }, C.ai, C.ai); }
    let y = my + H * .02; if (X.sub) { X.text(X.sub, X.G, { x: mx, y, w: W - 2 * mx, h: H * .075 }, { c: C.ink, lines: 2, role: 'sub' }); y += H * .1; }
    const cs = X.nc ? 0 : Math.min(W * .74, H * .27), rest = H - bh - y - my; X.text(X.main, X.F, { x: mx, y, w: W - 2 * mx, h: rest - cs - H * .03 }, { c: C.dark ? C.hi : C.ink, lines: 4, role: 'main', ...(C.dark && C.mood === 'strong' ? { sw: .05, sc: C.dk } : {}), wide: 1.1 }); X.clip(X.clips[0], W / 2, H - bh - my - cs / 2, cs);
  } },
  tcircle: { mood: 'cute clean strong', max: .55, f(X) {
    const { W, H, C } = X, mx = W * .08, r = W * .62; X.deco([[C.ac, P.ell(W / 2, H * .12, r * 1.25, r * 1.2)]]); X.deco([dots(W * .06, H * .93, W * .9, H * .06, W * .06, W * .012, mix(C.ac, C.bg, .4))]);
    X.clip(X.clips[0], W / 2, H * .17, Math.min(W * .62, H * .24), 0, 0, C.ac); if (X.name || X.logo) X.row([X.nameItem(C.ai)], { x: W * .2, y: H * .035, w: W * .6, h: H * .028 });
    const y0 = H * .12 + r * 1.2 + H * .03, bh = (X.info || X.phone) ? H * .13 : 0; let y = y0; X.text(X.main, X.F, { x: mx, y, w: W - 2 * mx, h: H * .93 - y0 - bh - H * .1 - (bh ? H * .02 : 0) }, { c: C.ink, lines: 3, role: 'main', va: 't', wide: 1.08 }); const M = X.o[X.o.length - 1]; y = M.y + M.h + H * .025;
    if (X.sub) { X.text(X.sub, X.G, { x: mx, y, w: W - 2 * mx, h: H * .065 }, { c: C.hi, lines: 2, role: 'sub', va: 't' }); }
    if (bh) { const n = X.name, l = X.logo; X.name = ''; X.logo = null; tFoot(X, { x: mx, y: H * .925 - bh, w: W - 2 * mx, h: bh }, C.ink, C.hi); X.name = n; X.logo = l; }
  } },
  trays: { mood: 'strong cute', max: .8, f(X) {
    const { W, H, C } = X, mx = W * .08; X.deco(clipTo(X, rays(X, W / 2, H * .36, 40, C.dark ? mix(C.bg, '#ffffff', .13) : mix(C.bg, '#ffffff', .5)))); const cs = X.nc ? 0 : Math.min(W * .56, H * .2), n = num(X.main) || num(X.sub), bh = X.has ? H * .19 : 0; let y = H * .035;
    if (X.sub) { const h = H * .07; X.shape('tag', mx * .5, y, W - mx, h, C.ac); X.text(X.sub, X.G, { x: mx * 2, y: y + h * .22, w: W - 4 * mx, h: h * .56 }, { c: C.ai, role: 'sub' }); y += h + H * .03; }
    X.text(X.main, X.F, { x: mx, y, w: W - 2 * mx, h: H - y - bh - cs - H * .07 }, { c: C.dark ? C.hi : C.ink, lines: 4, role: 'main', sw: .05, sc: C.dark ? C.dk : '#ffffff', wide: 1.1 });
    X.clip(X.clips[0], W * .36, H - bh - cs * .5 - H * .025, cs, -6); X.clip(X.clips[1] || X.clips[0], W * .72, H - bh - cs * .42 - H * .02, cs * .74, 10, 1);
    if (bh) { X.rect(0, H - bh, W, bh, C.ac); tFoot(X, { x: mx, y: H - bh + bh * .13, w: W - 2 * mx, h: bh * .74 }, C.ai, C.ai); }
  } },
  tbands: { mood: 'clean strong lux trad', max: .8, f(X) {
    const { W, H, C } = X, mx = W * .085, h1 = H * .34; X.rect(0, 0, W, h1, C.ac); X.clip(X.clips[0], W / 2, h1 * .54, Math.min(W * .62, h1 * .7), 0, 0, C.ac); if (X.name || X.logo) { X.row([X.nameItem(C.ai)], { x: mx, y: H * .02, w: W - 2 * mx, h: H * .028 }); }
    const bh = (X.info || X.phone) ? H * .15 : 0; if (bh) { X.rect(0, H - bh, W, bh, C.dk === C.bg ? C.ac : C.dk); const n = X.name, l = X.logo; X.name = ''; X.logo = null; const on = C.dk === C.bg ? C.ai : HB.lum(C.dk) < .3 ? '#ffffff' : '#111111'; tFoot(X, { x: mx, y: H - bh + bh * .15, w: W - 2 * mx, h: bh * .7 }, on, C.dk === C.bg ? C.ai : C.dark ? C.hi : on); X.name = n; X.logo = l; }
    let y = h1 + H * .035; const e = H - bh - H * .035, sh = X.sub ? H * .06 : 0; X.text(X.main, X.F, { x: mx, y, w: W - 2 * mx, h: e - y - (sh ? sh + H * .03 : 0) }, { c: C.ink, lines: 4, role: 'main', wide: 1.1 }); if (sh) X.text(X.sub, X.G, { x: mx, y: e - sh, w: W - 2 * mx, h: sh }, { c: C.hi, lines: 2, role: 'sub' });
  } },
  tframe: { mood: 'lux trad', max: .8, f(X) {
    const { W, H, C } = X, g = W * .06, t = W * .011; for (const [i, th] of [[g, t * 1.6], [g + t * 3.4, t * .6]]) X.o.push({ t: 'r', x: i, y: i, w: W - 2 * i, h: H - 2 * i, c: C.bg, sc: C.ac, sw: th, lk: 1 });
    const mx = W * .16; let y = H * .075; const cs = Math.min(W * .44, H * .17); X.clip(X.clips[0], W / 2, y + cs / 2, cs); y += cs + H * .03; if (X.sub) { X.text(X.sub, X.G, { x: mx, y, w: W - 2 * mx, h: H * .055 }, { c: C.hi, lines: 2, role: 'sub', va: 't' }); y += H * .085; }
    const bh = X.has ? H * .13 : 0; X.text(X.main, X.F, { x: mx, y, w: W - 2 * mx, h: H - y - bh - H * .11 }, { c: C.ink, lines: 4, role: 'main', lh: 1.25 }); if (bh) { X.rect(W * .32, H - H * .075 - bh, W * .36, t, C.ac, .01); tFoot(X, { x: mx, y: H - H * .06 - bh, w: W - 2 * mx, h: bh - H * .015 }, C.ink, C.hi); }
  } },
  twave: { mood: 'clean cute', max: .8, f(X) {
    const { W, H, C } = X, mx = W * .085, wy = H * .7; X.deco([wave(X, wy, W * .07, 3, X.mid), wave(X, wy + W * .05, W * .07, 3, C.ac, 1)]); let y = H * .04;
    if (X.name || X.logo) { X.row([X.nameItem(C.hi)], { x: mx, y, w: W - 2 * mx, h: H * .035 }); y += H * .065; } if (X.sub) { X.text(X.sub, X.G, { x: mx, y, w: W - 2 * mx, h: H * .065 }, { c: C.ink, lines: 2, role: 'sub', va: 't' }); y += H * .085; }
    X.text(X.main, X.F, { x: mx, y, w: W - 2 * mx, h: wy - y - H * .09 }, { c: C.ink, lines: 4, role: 'main', wide: 1.1 }); X.clip(X.clips[0], W / 2, wy + H * .02, Math.min(W * .5, H * .17)); const n = X.name, l = X.logo; X.name = ''; X.logo = null; tFoot(X, { x: mx, y: H * .83, w: W - 2 * mx, h: H * .125 }, C.ai, C.ai); X.name = n; X.logo = l;
  } },
  tphoto: { mood: 'strong clean lux cute trad', max: .8, photo: 1, f(X) {
    const { W, H, C } = X, mx = W * .085, ph = Math.min(H * .44, W / X.photo.ar), ww = Math.max(W + 40, (ph + 20) * X.photo.ar), hh = ww / X.photo.ar; X.o.push({ t: 'i', src: X.photo.id, x: (W - ww) / 2, y: -20, w: ww, h: hh, lk: 1 }); X.rect(0, ph, W, H - ph, C.bg); X.rect(0, ph, W, H * .012, C.ac);
    const bh = X.has ? H * .16 : 0; if (bh) { X.rect(0, H - bh, W, bh, C.ac); tFoot(X, { x: mx, y: H - bh + bh * .14, w: W - 2 * mx, h: bh * .72 }, C.ai, C.ai); } let y = ph + H * .04; if (X.sub) { X.text(X.sub, X.G, { x: mx, y, w: W - 2 * mx, h: H * .055 }, { c: C.hi, lines: 2, role: 'sub', va: 't' }); y += H * .075; }
    X.text(X.main, X.F, { x: mx, y, w: W - 2 * mx, h: H - bh - y - H * .03 }, { c: C.ink, lines: 4, role: 'main', wide: 1.1 });
  } },
  /* 아주 긴 세로 현수막: 세로쓰기 */
  vert: { mood: 'strong clean cute trad lux', max: .3, f(X) {
    const { W, H, C, R } = X, mx = W * .12, st = R() < .5; if (st) X.rect(0, 0, W, H * .15, C.ac); else { X.rect(0, 0, W * .06, H, C.ac); X.rect(W * .94, 0, W * .06, H, C.ac); }
    X.clip(X.clips[0], W / 2, H * .078, Math.min(W * .74, H * .12), 0, 0, st ? C.ac : C.bg); const bh = X.has ? H * .12 : 0; if (bh) { X.rect(0, H - bh, W, bh, C.ac); tFoot(X, { x: mx * .7, y: H - bh + bh * .12, w: W - 1.4 * mx, h: bh * .76 }, C.ai, C.ai); }
    const y = H * (X.nc && !st ? .04 : .17), h = H - bh - y - H * .02, two = !!X.sub, v = s => [...s.replace(/\n/g, ' ')].map(c => c === ' ' ? ' ' : c).join('\n').replace(/\n \n/g, '\n\n'); const mw = two ? W * .56 : W * .72; X.text(v(X.main), X.F, { x: two ? W * .34 : (W - mw) / 2, y, w: mw, h }, { c: C.dark ? C.hi : C.ink, lh: 1.1, role: 'main', wide: 1.05 }); if (two) X.text(v(X.sub), X.G, { x: W * .11, y: y + h * .04, w: W * .15, h: h * .92 }, { c: C.ink, lh: 1.15, role: 'sub' });
  } }
};
const gpad = X => { const k = Math.min(1, X.H / 700), y = Math.max(100 * k, X.H * .1), x = Math.min(200, X.W * .05); return { x, y, w: X.W - 2 * x, h: X.H - 2 * y }; };
const govRow = (X, items, b, c) => { items = items.filter(Boolean); X.row(items.map((t, i) => ({ t, c, role: t === X.info ? 'info' : t === X.sub ? 'sub' : 'info2' })), b, { c, gap: 1.1 }); };
function tFoot(X, b, c, pc) { // 세로형 아래쪽 정보 묶음
  const rows = [X.name || X.logo ? ['n', 1.15] : 0, X.info ? ['i', .85 * Math.max(1, X.info.split('\n').length)] : 0, X.phone ? ['p', 1.3] : 0].filter(Boolean), tot = rows.reduce((s, r) => s + r[1], 0), g = b.h * .09, u = (b.h - g * (rows.length - 1)) / tot; let y = b.y;
  for (const [k, w] of rows) { const h = u * w, q = { x: b.x, y, w: b.w, h: Math.min(h, b.h * .5) }; if (k === 'n') X.row([X.nameItem(c)], q); else if (k === 'i') X.text(X.info, X.G, q, { c, lines: 2, role: 'info', max: b.w * .1 }); else X.row([X.phoneItem(pc, 1, pc)], q, { f: X.G }); y += h + g; }
}

/* ---------- 시안 만들기 ---------- */
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const okLay = (k, q) => { if (!Object.hasOwn(L, k)) return false; const l = L[k], a = q.w / q.h; if (l.min && a < l.min) return false; if (l.max && a > l.max) return false; if (l.photo && !q.photo) return false; if (l.pic && !q.photo && !(q.pics || []).length) return false; if (a < .3 !== /^v(ert|ph|nat|cut|full|grad|prop|abs|art|low|cap|col|circ|round|frame)$/.test(k) && !(l.max <= .3)) return false; if (l.z) { const t = HB.ARTS && Object.hasOwn(HB.ARTS, q.art || '') && HB.ARTS[q.art]; if (!t || !l.z(t, q.art)) return false; } return !l.need || !!l.need({ ...q.c, W: q.w, H: q.h, org: q.org, tw: q.tw }); };
const build = r => { // 추천 레시피 → 디자인
  if (/^a_/.test(r.pal || '')) r = { ...r, pal: r.photo ? 'd1' : (r.pics || [])[0] ? 'a_' + r.pics[0].slice(2) : r.pal };
  /* 벡터 그림 배치에는 전용 색 조합을 쓴다 */
  if (L[r.lay] && L[r.lay].z && HB.ZMAP && !(HB.palOf(r.pal) || {}).vk) r = { ...r, pal: HB.ZMAP[r.pal] || 'zsky' };
  const C = HB.palOf(r.pal), X = ctx(r.w, r.h, { main: '', sub: '', info: '', phone: '', name: '', ...r.c, main: (r.c.main || '').trim() || '문구를 적어 주세요' }, C, r.f, r.seed, r.clips, { photo: r.photo || null, logo: r.logo || null, fin: r.fin, tw: { ...(r.tw || {}), ...(r.tw && r.tw.noclip || (r.clips || []).length ? {} : { noclip: 1 }) }, pics: r.pics || [], art: r.art || '' });
  if (!Object.hasOwn(L, r.lay)) r = { ...r, lay: r.w / r.h < .3 ? 'vgrad' : r.w / r.h < .8 ? 'tsolid' : 'solid' };
  if (r.tw && r.tw.noclip && ['panel', 'slash', 'tcircle', 'tbands', 'twave', 'tframe'].includes(r.lay)) r = { ...r, lay: r.w / r.h < .8 ? 'tsolid' : 'bands' };
  L[r.lay].f(X); const mc = r.tw && r.tw.mc; if (mc) X.o.forEach(z => { if (z.t === 't' && z.role === 'main' && r.lay !== 'tiles') { z.c = mc; delete z.g; if (contrast(mc, r.lay === 'bigphone' ? C.ac : C.bg) < 1.9) { z.sw = z.s * .05; z.sc = HB.lum(mc) > .4 ? '#111111' : '#ffffff'; delete z.sw2; } } }); const o = X.o.map(z => { for (const k of ['x', 'y', 'w', 'h', 's', 'sw', 'sw2']) if (typeof z[k] === 'number') z[k] = +z[k].toFixed(2); return z; });
  const out = HB.gloss({ v: 1, id: newId(), name: (r.c.main || '새 디자인').replace(/\s+/g, ' ').slice(0, 30), pid: r.pid, w: r.w, h: r.h, fin: r.fin, bg: C.bg, o, rec: r }, C, X); if (mc) out.o.forEach(z => { if (z.t === 't' && z.role === 'main' && r.lay !== 'tiles') { z.c = mc; delete z.g; } }); return out;
};
const plan = (q, seed, n = 12, taste = {}) => {
  const pu = purposeOf(q.purpose), R = rng(seed), go = q.org || HB.guessOrg(q.c.main), a = q.w / q.h, txt = q.c.main + '¦' + [q.c.sub, q.c.info, go ? '' : pu.name].join(' '), org = go || pu.org || '';
  const own1 = HB.pickPics(txt, org, R), key = own1.key || 0, arts = HB.artCands && !HB.protest(q.c.main || '') ? HB.artCands(q, seed, R, taste) : [], fight = HB.protest(q.c.main || ''), kid = /첫돌|돌잔치|백일|유치원|어린이집|원아|성경학교|소아|키즈|어린이날|입학/.test(txt), sg = org === 'sign' || /^(주차|출입|흡연|접근|통행|취식|주정차|반입)\s?(금지|금합니다)|^금연/.test((q.c.main || '').trim()), free = q.mood === 'photo' || !arts.length, own0 = org === 'sign' && !key ? [] : key && !free ? own1.slice(0, Math.min(key, 7)) : own1.slice(0, 7), pics = fight && q.mood !== 'photo' ? [] : (key && !free || own0.length > 1 && arts.length ? own0 : HB.serious(txt) && !free ? own0 : [...own0, ...HB.altPics(org, txt).filter(k => !own0.includes(k))]).slice(0, Math.max(6, own0.length)), prop0 = HB.pickProps(txt, org, R), props = prop0.slice(0, prop0.key ? Math.min(prop0.key, 6) : 6), propOk = !arts.length || HB.propHit(txt), own = (q.org ? HB.orgOf(q.org).moods : pu.moods).split(' '), gov = own.includes('gov'), moods = q.mood ? [q.mood] : fight ? ['strong', 'gov'] : gov ? ['photo', 'clean', 'gov', ...own.filter(m => m !== 'gov' && m !== 'clean')] : ['photo', ...own.filter(m => m !== 'cute' || /cafe|home|school/.test(org))], Q = { ...q, pics }, cands = [];
  const PM = { photo: ['lux', 'clean', 'strong', 'grad'] };
  cands.push(...arts);
  for (const k of Object.keys(L)) { if (L[k].z || L[k].old || !okLay(k, Q) || /prop/.test(k) && !propOk || (L[k].pn || /^(ktri|kcirc|kpair|ktmos)$/.test(k)) && !q.photo && pics.length < (L[k].pn || 2)) continue; if (L[k].pic && !L[k].auto && !q.photo && !q.hue && (!q.mood || q.mood === 'photo')) if (!/full/.test(k)) for (let i = 0; i < Math.min(3, pics.length); i++) cands.push({ k, mood: 'photo', C: { id: 'a_' }, s: 5 - i * .9 + R() * 1.3 + (taste[k] || 0) * .5 }); if (L[k].auto && !q.photo) { if ((!q.mood || q.mood === 'photo') && !q.hue) for (let i = 0; i < Math.min(4, pics.length); i++) cands.push({ k, mood: 'photo', C: { id: 'a_' }, s: 5.4 - i * 1.05 + R() * 1.2 + (taste[k] || 0) * .5 }); continue; } if (L[k].auto && q.hue) continue; for (const mood of L[k].mood.split(' ')) { const mi = moods.indexOf(mood); if ((q.mood || mood === 'gov') && mi < 0) continue; if (!q.mood && mood === 'gov' && /축하|환영|축제|잔치|음악회|할인|오픈/.test(q.c.main || '')) continue; if (k === 'stamp' && !own.includes('trad') && !q.mood) continue; const set = PM[mood] || [mood];
    for (const C of PAL.filter(p => !p.off && (q.hue ? (p.ask ? mood !== 'gov' : set.includes(p.mood)) : !p.ask && set.includes(p.mood) || sg && p.id === 'y1' && set.includes('strong')))) { if (sg && !q.hue && !q.mood && !SIGNP.has(C.id) && !(q.seen && Object.keys(q.seen).length > 80)) continue; if (L[k].ab && !C.ab || L[k].pic && !q.photo && !q.hue && (!NEUTRAL.has(C.id) || /full/.test(k) && !C.dark)) continue; if (L[k].light && C.dark || q.hue && !hueOk(C, q.hue) || !q.hue && !q.mood && ((fight ? 'e1 e2 e3 e5 e6 e7 d1 d2 d3 d5 d7 d8 d9 t5 t6' : HB.forOrg(NOPAL, org)).split(' ').includes(C.id) || kid && KID.test(C.id))) continue; const s = (mi < 0 ? .2 : 3.4 - mi * .42) + R() * 2.3 + (L[k].pic ? .8 + (q.photo ? 2 : 0) : 0) + (mood === 'gov' ? -.6 : 0) - (L[k].low || 0) + (taste[C.id] || 0) * .5 + (taste[k] || 0) * .5 + (taste[mood] || 0) * .35; cands.push({ k, mood, C, s }); } } }
  if (q.seen) for (const c of cands) c.s -= Math.min(3, q.seen[c.k + (c.art || '') + c.C.id] || 0) * 5;
  cands.sort((x, y) => y.s - x.s); const uA = {}, isPic = c => L[c.k].pic && !q.photo, maxArt = Math.ceil(n * (own0.length > 1 ? .62 : .8)); let na = 0; const isProp = c => /prop/.test(c.k) && props.length; let np = 0, nq = 0; const uB = {}, maxPic = Math.min(Math.ceil(n * (arts.length ? .42 : .7)), arts.length ? Math.max(Math.min(3, pics.length * 2), Math.ceil(pics.length * 1.3)) : Math.max(1, pics.length) * 2), out = [], uL = {}, uP = {}, uM = {}, nl = Object.keys(L).filter(k => !L[k].old && okLay(k, Q)).length;
  for (let pass = 0; pass < 4 && out.length < n; pass++) for (const c of cands) { if (out.length >= n) break; if (c.used || c.art && ((uA[c.art] || 0) > (pass < 3 ? Math.min(pass, 1) : 2) + (c.art === 'picto' ? 5 : 0) || pass < 3 && na >= maxArt) || isPic(c) && np >= maxPic && !(q.mood === 'photo' && pass > 1) || pass < 3 && (isProp(c) && nq >= props.length * 2 || L[c.k].ab && c.C.ab && (uB[c.C.ab] || 0) >= 2)) continue; if ((uL[c.k] || 0) >= (c.art ? Math.ceil(n * .4) : Math.ceil(n / Math.max(nl, 1))) + pass || (uP[c.C.id] || 0) >= (c.C.id === 'a_' ? 5 : q.hue ? 4 : 1) + pass || ((c.mood === 'gov' ? pass < 3 : !pass) && (uM[c.mood] || 0) >= Math.ceil(n * (c.mood === 'gov' ? .17 : .55)) && !q.mood)) continue; c.used = 1; if (c.art) { uA[c.art] = (uA[c.art] || 0) + 1; na++; } uL[c.k] = (uL[c.k] || 0) + 1; uP[c.C.id] = (uP[c.C.id] || 0) + 1; uM[c.mood] = (uM[c.mood] || 0) + 1; if (isPic(c)) np++; if (isProp(c)) nq++; if (L[c.k].ab && c.C.ab) uB[c.C.ab] = (uB[c.C.ab] || 0) + 1; out.push(c); }
  /* 같은 사진·소품이 한 화면에 되풀이되지 않게 덜 쓴 것부터 고른다. q.used 는 이미 화면에 나온 횟수 */
  const cnt = {}, was = q.used || {}, next = (A, by) => [...A].map((k, j) => [(cnt[k] || 0) * 10 + (was[k] || 0) * 6 + j * by, k]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  return out.map(c => { const l = L[c.k], pp = l.pic && pics.length ? (c.k === 'phfull' && a > 2.4 && !q.photo ? (z => [...z.filter(k => (HB.picInfo(k) || {}).ar > 1.2), ...z.filter(k => !((HB.picInfo(k) || {}).ar > 1.2))])(next(pics, .9)) : next(pics, .9)).slice(0, 3) : [], cc = props.length ? next(props, 1.1).slice(0, 2) : []; if (pp.length) cnt[pp[0]] = (cnt[pp[0]] || 0) + 1; else if (cc.length && /prop/.test(c.k)) cnt[cc[0]] = (cnt[cc[0]] || 0) + 1; const fs = c.art ? HB.artFonts[c.mood] : FONTSET[c.mood === 'photo' ? 'grad' : c.mood]; return { lay: c.k, pal: c.C.id === 'a_' ? 'a_' + pp[0].slice(2) : c.C.id, f: fs[Math.floor(Math.pow(R(), 1.3) * fs.length)], seed: Math.floor(R() * 1e9), clips: [...new Set(cc)], pics: [...new Set([...pp, ...(pp.length && !(key && !free) ? HB.altPics(org) : [])])].slice(0, 3), c: q.c, w: q.w, h: q.h, pid: q.pid, fin: q.fin, photo: q.photo, logo: q.logo, purpose: q.purpose, ...(c.art ? { art: c.art } : {}) }; });
};
/* 업종에 안 어울리는 색 */
const SIGNP = new Set('y1 d4 d5 d6 d1 e1 e4 mq1 mq6 mq13 g1 g5 g6'.split(' ')); const KID = /^(d3|d4|t6|mo7|mo9)$/; const NOPAL = { food: 'd8 e5 d7 e6 d5 mo9 mo4', hosp: 'd3 d4 d8 mo9', dong: 'e5 d8 d4', city: 'e5 d8 d4', acad: 'd4 d3', school: 'd4 d3', cafe: 'd3', corp: 'e5 d8', estate: 'e5 d8', gym: 'e5 e2', apt: 'e5 d8 d3' };
/* 사진 옆에 두어도 튀지 않는 색 */
const NEUTRAL = HB.NEUTRAL = new Set(['d1', 'd2', 'e1', 'e2']);
/* 글이 길어 작은 글자가 생긴 시안은 뒤로 돌리고, 넉넉히 만든 것 중 앞에서 고른다 */
const tiny = D => D.o.some(o => o.t === 't' && o.s < Math.min(D.w, D.h) * .026) ? 1 : 0;
/* 고른 분위기·색에 맞는 것이 모자라면 조건을 하나씩 풀어 채운다(색 먼저 지킨다) */
const filled = (q, seed, n, taste) => { const P = plan(q, seed, n, taste), key = r => r.lay + r.pal + (r.pics || [])[0], K = new Set(P.map(key)); for (const e of [q.hue && q.mood && { mood: '' }, q.mood && { hue: '' }, (q.hue || q.mood) && { mood: '', hue: '' }]) if (e && P.length < Math.min(n, 8)) for (const r of plan({ ...q, ...e }, seed + 1, n, taste)) if (P.length < n && !K.has(key(r))) { K.add(key(r)); P.push(r); } return P; };
/* 같은 그림·같은 배치가 나란히 붙지 않게 늘어놓는다 */
const face = D => { const l = L[D.rec.lay] || {}; return l.z ? 'z:' + D.rec.art : l.pic ? (D.rec.pics || [])[0] : /prop/.test(D.rec.lay) ? (D.rec.clips || [])[0] : l.ab ? HB.palOf(D.rec.pal).ab : ''; };
const spread = A => { const out = []; A = [...A]; while (A.length) { const last = out.slice(-3).map(face), z = out[out.length - 1]; let i = A.findIndex(D => { const f = face(D); return !(f && last.includes(f)) && !(z && z.rec.lay === D.rec.lay); }); if (i < 0) i = A.findIndex(D => !last.includes(face(D))); out.push(A.splice(Math.max(0, i), 1)[0]); } return out; };
const generate = (q, seed, n = 12, taste) => { const A = filled(q, seed, n + 4, taste).map(build), ok = A.filter(D => !tiny(D)); return [...spread(ok.slice(0, n)), ...A.filter(tiny)].slice(0, n); };
const guess = (c, d) => { const t = [c.main, c.sub, c.info].join(' '); for (const p of PURPOSE) if (new RegExp(p.key, 'i').test(c.main || '')) return p.id; for (const p of PURPOSE) if (new RegExp(p.key, 'i').test(t)) return p.id; return d; };
const HUES = [['red', '빨강', '#e60012'], ['yellow', '노랑', '#ffe100'], ['blue', '파랑', '#0046c0'], ['green', '초록', '#008a3e'], ['pink', '분홍', '#ff5c8d'], ['black', '검정', '#161616'], ['white', '흰색', '#ffffff'], ['gold', '금색', '#c9a34e']];
const HM = { red: 'd6 d3 e4 t5 mo2', yellow: 'y1', orange: 'o1 d4', blue: 'd5 d1 d9 e1 e7', green: 'v1 d2 e3 d7 mo1 mo8', pink: 'p1 e5 d8', black: 'd4 t6 mo7', white: 'e1 e3 e4 e7 e2 mo1', gold: 'd1 d2 d3 t6 mo7' };
const hueOk = (C, h) => (HM[h] || '').split(' ').includes(C.id);
/* 다른 규격으로 바꾸기: 손대지 않은 추천 시안은 다시 배치, 편집한 것은 비율에 맞춰 옮김 */
const wordsOf = D => { // 고친 글자를 다시 문구로 모은다
  const c = { ...D.rec.c }, nz = t => t.replace(/\s/g, ''), of = r => D.o.filter(o => o.t === 't' && o.role === r && !o.hide), M = of('main').sort((a, b) => Math.abs(a.y - b.y) > a.h * .5 ? a.y - b.y : a.x - b.x).map(o => o.text), cur = nz(M.join(''));
  if (cur && !nz(c.main).includes(cur)) c.main = /^v/.test(D.rec.lay) ? M.map(t => t.replace(/\n\n/g, ' ').replace(/\n/g, '')).join(' ') : D.rec.lay === 'tiles' ? M.join('') : M.join(' ').replace(/\n/g, ' ');
  const pt = D => D.o.filter(o => o.t === 't' && o.role === 'part' && !o.hide).map(o => o.text), pa = pt(D); if (pa.length && pa.join('|') !== pt(build(D.rec)).join('|')) c.info = pa.join(' ');
  for (const r of ['sub', 'info', 'phone', 'name']) { const t = of(r)[0]; if (t && nz(t.text) !== nz(c[r] || '') && !(D.rec.lay === 'bigphone' && r === 'sub')) c[r] = t.text.replace(/\n/g, ' '); } return c;
};
const resize = (D, w, h, pid) => { const n = resize0(D, w, h, pid); for (const k of ['wish', 'notes']) if (D[k] && !n[k]) n[k] = D[k]; return n; };
const resize0 = (D, w, h, pid) => {
  const a0 = D.w / D.h, a1 = w / h, far = Math.max(a0 / a1, a1 / a0) > 1.8;
  if (D.rec && (!D.edited || far)) { const q = { ...D.rec, w, h, pid }; if (D.edited) q.c = wordsOf(D); if (L[q.lay] && L[q.lay].z) q.lay = HB.artLay(q.art, a1); if (!okLay(q.lay, { ...q }) || HB.palOf(q.pal).mood !== 'gov' && far && L[q.lay].old) { const l = L[q.lay], pic = l && l.pic && (q.photo || (q.pics || []).length); q.lay = HB.palOf(q.pal).mood === 'gov' ? a1 < .3 ? 'vgrad' : a1 < .8 ? 'tgov' : 'gov2' : pic ? HB.photoLay(a1) : HB.propLay(a1); if (L[q.lay].auto && !q.photo) q.pal = 'a_' + q.pics[0].slice(2); } const n = build(q); n.id = D.id; n.name = D.name; n.fin = D.fin; if (D.edited) n.relaid = 1; return n; }
  const sx = w / D.w, sy = h / D.h, u = Math.min(sx, sy), N = JSON.parse(JSON.stringify(D)); N.w = w; N.h = h; N.pid = pid;
  for (const o of N.o) { const full = o.lk; if (full && o.t !== 'i') { o.x *= sx; o.y *= sy; o.w *= sx; o.h *= sy; if (o.sw) o.sw *= u; continue; } const cx = (o.x + o.w / 2) * sx, cy = (o.y + o.h / 2) * sy; o.w *= u; o.h *= u; for (const k of ['s', 'sw', 'sw2', 'rx']) if (o[k]) o[k] *= u; if (o.sh) { o.sh.x *= u; o.sh.y *= u; } o.x = cx - o.w / 2; o.y = cy - o.h / 2; if (o.t === 't') HB.remeasure(o); }
  return N;
};
/* 붙여넣은 글(카톡 등)을 문구·전화·일시로 나누기 */
const readPaste = raw => {
  const c = { main: '', sub: '', info: '', phone: '', name: '' }; let t = raw.replace(/\r/g, '').trim(); if (!t) return { c };
  const ph = /(0\d{1,2}[-.\s)]?\s?\d{3,4}[-.\s]?\d{4}|1[5-9]\d{2}[-.\s]\d{4})/.exec(t); if (ph) { c.phone = ph[0].replace(/[.\s)]+/g, '-'); t = t.replace(ph[0], ' ').replace(/(전화|문의|연락처|tel|T)\s*[:.)]*\s*(?=\n|$|\s)/gi, ' '); }
  const nm = /(?:상호|가게\s?이름|업체명)\s*[:은는]?\s*([^\n,]+)/.exec(t); if (nm) { c.name = nm[1].trim(); t = t.replace(nm[0], ' '); }
  let parts = t.split(/\n|,|\/|(?<=[가-힣!])\.\s/).map(s => s.replace(/^\s*(내용|문구|제목|날짜|일시|장소|부제)\s*[:]\s*/, '').replace(/^[\s\-*•]+|[\s]+$/g, '')).filter(s => s.length > 1);
  parts = parts.filter(s => !/(만들어|해주세요|해 주세요|부탁|현수막|사이즈|크기)/.test(s) || /할인|모집|축하|임대/.test(s) && !/만들어/.test(s));
  const isWhen = s => /\d{1,2}\s?월\s?\d{1,2}|\d{1,2}[./]\d{1,2}|오전|오후|\d{1,2}시|까지|장소|층\b/.test(s) && s.length < 32, inf = parts.filter(isWhen); parts = parts.filter(s => !isWhen(s)); if (!parts.length && inf.length) parts.push(inf.shift());
  const NM = /^([가-힣A-Za-z0-9&]{1,10}(?:점|식당|상회|마트|카페|학원|부동산|교회|회관|헤어|살롱|약국|의원|치과|정육점|분식|치킨|횟집|갈비|국밥|공방|꽃집|서점|문구|체육관|태권도|유치원|어린이집))\s+(\S.*)$/;
  if (!c.name) parts = parts.map(s => { const m = !c.name && NM.exec(s); if (m) { c.name = m[1]; return m[2]; } return s; });
  let pu = null, bi = -1, bs = -1; parts.forEach((s, i) => { let v = s.length <= 6 ? 1 : 0; for (const p of PURPOSE) if (new RegExp(p.key, 'i').test(s)) { v += 3; pu = pu || p.id; break; } v += s.length <= 12 ? 2 : s.length <= 18 ? 1 : -1; if (/\d+%|1\+1/.test(s)) v += 1.5; v -= i * .6; if (v > bs) { bs = v; bi = i; } });
  if (bi >= 0) { c.main = parts[bi]; const rest = parts.filter((_, i) => i !== bi); if (!c.name && rest.length > 1) { const j = rest.findIndex(s => s.length <= 8 && /(점|집|원|당|관|소|상회|식당|마트|카페|학원|부동산|교회|회관|헤어|살롱)$/.test(s)); if (j >= 0) c.name = rest.splice(j, 1)[0]; } c.sub = rest.shift() || ''; inf.push(...rest); }
  c.info = inf.join('  '); for (const p of PURPOSE) if (!pu && new RegExp(p.key, 'i').test(raw)) pu = p.id; return { c, purpose: pu };
};
const LNAME = { gov2: '2줄 권장형', gov3: '3줄 배열', govlogo: '왼쪽 로고', govside: '좌우 배열', govtop: '위쪽 로고', tgov: '관공서 세로형', solid: '아래 띠', bands: '위아래 띠', panel: '왼쪽 그림판', slash: '사선', burst: '숫자 강조', frame: '액자', rays: '햇살', tiles: '글자 상자', twotone: '좌우 나눔', confetti: '꽃가루', wave: '물결', stamp: '전통 무늬', bigphone: '전화 크게', photo: '사진', tsolid: '아래 띠', tcircle: '둥근 윗판', trays: '햇살', tbands: '3단 나눔', tframe: '액자', twave: '물결', tphoto: '사진', vert: '세로쓰기' };
Object.assign(HB, { plan, guess, LNAME, PRODUCTS, FINISH, PAL, palOf, MOODS, FONTSET, PURPOSE, purposeOf, sample, generate, build, resize, readPaste, newId, finOf, okLay, LAYS: L, HUES, pickClips, rng, TEL });
})();
