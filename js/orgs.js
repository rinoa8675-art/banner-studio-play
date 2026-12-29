/* 구분(누가 거는 현수막인가)별 자주 쓰는 문구. [큰 글자, 작은 글자, 안내, 용도, 그림] — {토}=다음 토요일, {+n}=n일 뒤 */
'use strict';
(() => {
const O = (id, name, moods, clips, list, hint) => ({ id, name, moods, clips, list, hint });
HB.ORGS = [
  O('dong', '동사무소', 'gov clean trad', 'house handshake megaphone', [
    ['통장 공개 모집', '우리 마을을 위해 함께 일할 분을 찾습니다', '접수 {+14}까지 행정복지센터', 'recruit', 'handshake'],
    ['주민자치회 위원 모집', '주민이 직접 만드는 우리 동네', '접수 {+14}까지', 'recruit', 'handshake'],
    ['주민자치 프로그램 수강생 모집', '노래교실, 요가, 서예, 스마트폰 교육', '접수 {+7}부터 선착순', 'recruit', 'musical-notes'],
    ['어려운 이웃을 알려 주세요', '복지 사각지대 집중 발굴 기간', '보건복지상담센터 129', 'public', 'two-hearts'],
    ['쓰레기 무단투기 금지', '적발되면 과태료가 부과됩니다', 'CCTV 촬영 중', 'public', 'no-littering'],
    ['대형폐기물은 신고 후 배출', '스티커를 붙여 정해진 곳에 내놓아 주세요', '', 'public', 'recycling-symbol'],
    ['이사하셨나요? 전입신고 하세요', '이사한 날부터 14일 안에', '행정복지센터 또는 정부24', 'notice', 'house'],
    ['경로잔치에 초대합니다', '어르신, 건강하게 오래오래 사세요', '{토} 오전 11시', 'event', 'bouquet'],
    ['무더위쉼터 운영', '더운 낮에는 시원한 쉼터로 오세요', '평일 오전 9시~오후 6시', 'notice', 'sun']], '지정게시대에 거는 현수막은 시·군·구마다 색과 여백 규정이 있습니다. ‘관공서 규정형’으로 고르면 맞추기 쉽습니다.'),
  O('city', '시청·구청', 'gov clean strong', 'office-building megaphone evergreen-tree', [
    ['시민 한마당 축제', '공연, 먹거리, 체험이 가득합니다', '{토} 오전 10시  시민공원', 'event', 'musical-notes'],
    ['산불 조심', '작은 불씨 하나가 숲을 태웁니다', '산불 신고 119', 'public', 'mountain'],
    ['고향 방문을 환영합니다', '즐겁고 편안한 명절 보내세요', '', 'greet', 'kite'],
    ['재산세 납부 기간입니다', '기한을 넘기면 가산세가 붙습니다', '위택스, 은행, 가상계좌로 납부', 'notice', 'calendar'],
    ['일자리 박람회', '현장 면접과 취업 상담을 한자리에서', '{토} 오후 2시  시민회관', 'event', 'handshake'],
    ['시민과 함께하는 걷기대회', '가볍게 걷고 건강도 챙기세요', '{토} 오전 9시  호수공원', 'event', 'running-shoe'],
    ['어린이 보호구역 시속 30km', '아이들이 먼저입니다', '', 'public', 'warning'],
    ['공사 중 통행에 불편을 드려 죄송합니다', '안전하고 빠르게 마치겠습니다', '{+30}까지', 'notice', 'construction'],
    ['무료 독감 예방접종', '대상 여부를 확인하고 접종하세요', '가까운 보건소와 병원', 'public', 'syringe']], '지정게시대 규정은 시·군·구마다 다릅니다. 걸기 전에 담당 부서 기준을 확인해 주세요.'),
  O('hosp', '병원·약국', 'clean gov lux', 'hospital tooth pill', [
    ['개원 안내', '친절하고 꼼꼼하게 진료하겠습니다', '{토} 진료 시작', 'open', 'hospital'],
    ['독감 예방접종', '예약 없이 바로 접종할 수 있습니다', '평일·토요일 진료', 'notice', 'syringe'],
    ['야간 진료합니다', '퇴근 후에도 편하게 오세요', '평일 저녁 9시까지', 'notice', 'alarm-clock'],
    ['토요일·일요일 진료', '주말에도 문을 엽니다', '오전 9시~오후 3시', 'notice', 'calendar'],
    ['국가건강검진 받으세요', '올해 대상자는 연말 전에 서두르세요', '예약 문의', 'notice', 'hospital'],
    ['휴진 안내', '이용에 불편을 드려 죄송합니다', '{+7} 하루 휴진', 'notice', 'calendar'],
    ['치과 진료 시작', '아프지 않게, 꼭 필요한 만큼', '주차 가능', 'open', 'tooth']], '병원 현수막은 의료광고 사전심의 대상일 수 있습니다. 심의번호가 있으면 안내 칸에 적어 주세요.'),
  O('acad', '학원', 'clean strong cute', 'pencil graduation-cap books', [
    ['신입생 모집', '초등·중등·고등 소수정예 반', '선착순 마감', 'recruit', 'pencil'],
    ['겨울방학 특강', '두 달이면 달라집니다', '{+14} 개강', 'recruit', 'snowflake'],
    ['내신 대비반 모집', '학교별 기출 집중 분석', '선착순 마감', 'recruit', 'books'],
    ['학부모 설명회', '입시 전략을 알려 드립니다', '{토} 오후 2시', 'event', 'megaphone'],
    ['합격을 축하합니다', '그동안의 노력에 박수를 보냅니다', '', 'congrats', 'graduation-cap'],
    ['무료 레벨테스트', '우리 아이 실력을 정확하게', '전화 예약', 'sale', 'memo'],
    ['피아노 신규생 모집', '기초부터 콩쿠르까지 1:1 지도', '', 'recruit', 'musical-keyboard'],
    ['태권도 신규 관원 모집', '몸도 마음도 튼튼하게', '유치부·초등부·성인부', 'recruit', 'martial-arts-uniform'],
    ['미술학원 원생 모집', '생각을 그림으로 키웁니다', '유아·초등·입시', 'recruit', 'artist-palette']]),
  O('school', '학교·유치원', 'cute clean gov', 'school backpack graduation-cap', [
    ['입학을 축하합니다', '새로운 시작을 응원합니다', '', 'congrats', 'backpack'], ['졸업을 축하합니다', '여러분의 앞날을 응원합니다', '', 'congrats', 'graduation-cap'], ['원아 모집', '사랑으로 돌보겠습니다', '만 3세~5세', 'recruit', 'hatching-chick'], ['한마음 운동회', '온 가족이 함께하는 하루', '{토} 오전 9시  운동장', 'event', 'soccer-ball'],
    ['수험생 여러분을 응원합니다', '아는 문제는 모두 맞히세요', '', 'congrats', 'four-leaf-clover'], ['학예발표회', '우리 아이들의 무대에 초대합니다', '{토} 오후 2시  강당', 'event', 'musical-notes'], ['학교폭력 없는 우리 학교', '친구의 손을 잡아 주세요', '학교폭력 신고 117', 'public', 'handshake']]),
  O('food', '음식점', 'strong trad cute', 'steaming-bowl pot-of-food', [
    ['신장개업', '정성을 다해 모시겠습니다', '{토} 오전 11시 오픈', 'open', 'balloon'], ['해물칼국수 개시', '매일 아침 직접 뽑은 생면', '점심특선 9,000원', 'food', 'steaming-bowl'], ['점심특선 9,000원', '밥과 반찬은 무한 리필', '오전 11시~오후 2시', 'food', 'cooked-rice'], ['배달·포장 됩니다', '전화 한 통이면 따끈하게', '', 'food', 'delivery-truck'],
    ['단체석 완비', '회식, 모임, 가족 행사 환영', '최대 80석  주차 가능', 'food', 'clinking-beer-mugs'], ['전 메뉴 20% 할인', '오픈 기념 감사 행사', '{+7}까지', 'sale', 'fire'], ['삼겹살 1인분 12,000원', '국내산 생고기만 씁니다', '', 'food', 'bacon'], ['치킨 두 마리 특가', '바삭하게 튀겨 드립니다', '포장 할인', 'sale', 'poultry-leg'], ['갓 잡은 자연산 회', '오늘 들어온 싱싱한 활어', '포장 됩니다', 'food', 'fish']]),
  O('cafe', '카페·제과', 'cute lux clean', 'hot-beverage croissant', [
    ['아메리카노 2,000원', '테이크아웃 전 메뉴 할인', '', 'sale', 'hot-beverage'], ['팥빙수 개시', '여름 한정 메뉴', '', 'food', 'soft-ice-cream'], ['딸기 케이크 출시', '매일 아침 직접 굽습니다', '예약 주문 받습니다', 'food', 'shortcake'], ['카페 오픈', '향긋한 커피와 편안한 자리', '{토} 오전 10시', 'open', 'hot-beverage'], ['디저트 1+1', '오후 2시부터 5시까지', '', 'sale', 'cupcake']]),
  O('shop', '마트·상점', 'strong clean', 'label shopping-cart shopping-bags', [
    ['전 품목 50% 할인', '재고 정리 마지막 기회', '{+7}까지', 'sale', 'label'], ['점포 정리', '남은 물건 모두 정리합니다', '매진되면 끝', 'sale', 'fire'], ['1+1 행사', '하나 사면 하나 더', '{+7}까지', 'sale', 'wrapped-gift'], ['창고 대방출', '정가의 절반 이하로', '{토}부터 3일간', 'sale', 'shopping-bags'], ['햅쌀 입하', '올해 수확한 햅쌀이 들어왔습니다', '무료 배달', 'food', 'cooked-rice'], ['산지 직송 과일', '당일 새벽에 도착했습니다', '', 'food', 'red-apple'], ['확장 이전', '더 넓은 곳에서 모시겠습니다', '{토} 오픈', 'open', 'delivery-truck']]),
  O('estate', '부동산', 'strong clean lux', 'department-store key house', [
    ['상가 임대', '1층 35평 즉시 입주 가능', '주인 직접', 'rent', 'department-store'], ['사무실 임대', '역세권 신축 건물', '주차 가능', 'rent', 'office-building'], ['전세·월세 상담', '우리 동네 매물을 가장 많이', '', 'rent', 'house'], ['토지 매매', '도로 접한 평지 200평', '', 'rent', 'key'], ['잔여세대 분양', '선착순 동호 지정', '모델하우스 운영 중', 'rent', 'office-building']]),
  O('beauty', '미용·뷰티', 'cute lux clean', 'scissors lipstick nail-polish', [
    ['신규 고객 30% 할인', '펌·염색·클리닉 모두', '{+14}까지', 'sale', 'scissors'], ['헤어숍 오픈', '당신에게 어울리는 스타일', '{토} 오픈', 'open', 'scissors'], ['네일 오픈 이벤트', '젤네일 특별가', '예약제', 'sale', 'nail-polish'], ['남성 커트 전문', '빠르고 깔끔하게', '예약 없이 오세요', 'notice', 'barber-pole']]),
  O('gym', '체육·헬스', 'strong clean', 'running-shoe soccer-ball', [
    ['신규 회원 모집', '첫 달 특별 할인', '{+14}까지', 'recruit', 'running-shoe'], ['헬스 3개월 99,000원', '운동복·사물함 무료', '선착순 50명', 'sale', 'fire'], ['PT 무료 체험', '전문 트레이너 1:1 지도', '전화 예약', 'sale', 'running-shoe'], ['수영 강습 모집', '어린이·성인·주말반', '', 'recruit', 'water-wave'], ['축구교실 회원 모집', '6세부터 초등 6학년까지', '무료 체험 수업', 'recruit', 'soccer-ball']]),
  O('church', '교회·종교', 'trad lux clean', 'church two-hearts', [
    ['성탄을 축하합니다', '기쁨과 평화가 함께하기를', '12월 25일 오전 11시', 'greet', 'christmas-tree'], ['새 가족을 환영합니다', '함께 예배하는 기쁨', '주일 오전 11시', 'welcome', 'two-hearts'], ['여름성경학교', '신나는 여름, 즐거운 말씀', '유치부·초등부', 'event', 'sun'], ['부처님 오신 날', '온 누리에 자비와 평화를', '', 'greet', 'hibiscus'], ['사랑의 바자회', '수익금은 이웃을 위해 씁니다', '{토} 오전 10시', 'event', 'wrapped-gift']]),
  O('club', '단체·동문회', 'clean lux strong trad', 'handshake trophy bouquet', [
    ['총동문회 정기총회', '반가운 얼굴, 그리운 이야기', '{토} 오후 5시', 'welcome', 'handshake'], ['창립 10주년', '함께해 주셔서 고맙습니다', '', 'congrats', 'bouquet'], ['당선을 축하합니다', '회원 일동', '', 'congrats', 'bouquet'], ['송년의 밤', '한 해 동안 수고 많으셨습니다', '{토} 오후 6시', 'event', 'sparkles'], ['한마음 체육대회', '웃고 뛰고 하나 되는 하루', '{토} 오전 9시', 'event', 'soccer-ball'], ['우승을 축하합니다', '전국대회 단체전 1위', '', 'congrats', 'trophy']]),
  O('corp', '회사·공장', 'strong clean gov', 'office-building handshake', [
    ['직원 구합니다', '초보 환영  주 5일 근무', '면접 후 바로 출근', 'job', 'handshake'], ['안전제일', '오늘도 안전하게, 가족에게 무사히', '', 'public', 'construction'], ['준공을 축하합니다', '새 보금자리에서 더 크게 도약하겠습니다', '', 'congrats', 'bouquet'], ['창립 20주년', '고객 여러분 덕분입니다', '', 'congrats', 'trophy'], ['방문을 환영합니다', '최선을 다해 모시겠습니다', '', 'welcome', 'clapping-hands']]),
  O('apt', '아파트', 'clean gov cute', 'house megaphone', [
    ['입주를 환영합니다', '행복한 보금자리가 되시길 바랍니다', '입주지원센터 운영', 'welcome', 'house'], ['승강기 점검 안내', '불편을 드려 죄송합니다', '{+3} 오전 10시~12시', 'notice', 'wrench'], ['분리배출 요일 안내', '깨끗이 비우고 헹궈서', '매주 화·금요일', 'notice', 'recycling-symbol'], ['외부 차량 주차 금지', '방문 차량은 관리사무소에 알려 주세요', '', 'notice', 'p-button'], ['알뜰장터 열립니다', '싱싱한 먹거리를 저렴하게', '매주 수요일', 'event', 'shopping-cart']]),
  O('home', '가족·개인', 'lux cute trad', 'birthday-cake bouquet', [
    ['칠순을 축하드립니다', '사랑하고 존경합니다', '가족 일동', 'family', 'birthday-cake'], ['첫돌을 축하해요', '건강하고 씩씩하게 자라렴', '', 'family', 'teddy-bear'], ['결혼을 축하합니다', '두 사람의 앞날에 행복이 가득하길', '', 'family', 'two-hearts'], ['전역을 환영합니다', '수고했어, 이제 꽃길만 걷자', '', 'welcome', 'bouquet'], ['새해 복 많이 받으세요', '늘 건강하고 행복하시길 바랍니다', '', 'greet', 'kite']])
];
/* 더 많이 찾는 문구 */
const PLUS = {
  dong: [['마을 대청소의 날', '다 함께 깨끗한 우리 동네', '{토} 오전 9시  주민센터 앞', 'event', 'recycling-symbol'], ['헌혈로 생명을 나눠요', '잠깐의 용기가 큰 힘이 됩니다', '{토} 오전 10시~오후 4시', 'public', 'two-hearts'], ['노인일자리 참여자 모집', '건강하게 일하고 활기차게', '접수 {+14}까지', 'recruit', 'handshake'], ['야간 민원실 운영', '퇴근 후에도 편하게 오세요', '매주 화요일 저녁 8시까지', 'notice', 'calendar']],
  city: [['근하신년', '시민 여러분, 새해 복 많이 받으세요', '', 'greet', 'sun'], ['불법 주정차 집중 단속', '잠깐이라도 과태료가 부과됩니다', '{+30}까지', 'public', 'warning'], ['신년음악회', '시민 누구나 무료 관람', '{토} 오후 7시  문화회관', 'event', 'musical-notes'], ['시민 아이디어 공모전', '우리 도시를 바꾸는 한마디', '접수 {+30}까지', 'recruit', 'megaphone'], ['전기차 충전구역 주차 금지', '일반 차량은 과태료가 부과됩니다', '', 'public', 'warning']],
  hosp: [['임플란트·교정 상담', '처음부터 끝까지 한 원장님이', '예약 문의', 'notice', 'tooth'], ['도수치료 시작', '허리·목·어깨 1:1 치료', '예약제', 'open', 'hospital'], ['소아청소년과 개원', '아이 눈높이로 진료합니다', '{토} 진료 시작', 'open', 'hospital'], ['명절 연휴 진료 안내', '진료 시간은 전화로 확인해 주세요', '명절 당일 휴진', 'notice', 'calendar']],
  acad: [['영어 말하기반 개강', '매일 말하는 소수정예 수업', '{+14} 개강', 'recruit', 'books'], ['코딩 원생 모집', '게임 만들며 배우는 첫 코딩', '초등 3학년부터', 'recruit', 'pencil'], ['내신 100점 12명', '숫자로 증명합니다', '신규반 상담 중', 'congrats', 'pencil'], ['바둑 신규반 모집', '생각하는 힘이 자랍니다', '초등부 오후반', 'recruit', 'books']],
  school: [['신입생 예비소집', '입학 준비물을 안내해 드립니다', '{토} 오전 10시  강당', 'notice', 'backpack'], ['돌봄교실 운영', '안전하고 따뜻한 방과 후', '평일 오후 1시~7시', 'notice', 'school'], ['전국대회 금상 수상', '자랑스러운 우리 학교', '', 'congrats', 'trophy']],
  food: [['족발·보쌈 3,000원 할인', '매장에서 바로 삶습니다', '포장 주문 시', 'sale', 'pot-of-food'], ['생맥주 1+1', '저녁 6시부터 8시까지', '매일', 'sale', 'clinking-beer-mugs'], ['국밥 한 그릇 8,000원', '오래 우려낸 진한 국물', '새벽 6시부터', 'food', 'steaming-bowl'], ['돌잔치·상견례 룸 완비', '조용한 개별 룸을 예약하세요', '최대 30석  주차 가능', 'food', 'two-hearts'], ['연중무휴 24시간', '언제 오셔도 따뜻하게', '', 'notice', 'alarm-clock']],
  cafe: [['케이크 예약 받습니다', '원하는 날짜에 찾아가세요', '{+10}까지 예약', 'food', 'birthday-cake'], ['소금빵 나오는 시간', '하루 세 번 갓 구워 냅니다', '오전 8시, 낮 12시, 오후 4시', 'food', 'croissant'], ['단체 주문 환영', '행사 간식과 답례품 상담', '', 'food', 'hot-beverage']],
  shop: [['설 선물세트 할인', '미리 예약하면 더 쌉니다', '{+14}까지', 'sale', 'shopping-bags'], ['신상 입고', '이번 주에 새로 들어왔습니다', '', 'sale', 'shopping-bags'], ['무인 아이스크림 24시', '언제든 편하게 들르세요', '', 'open', 'soft-ice-cream'], ['폐업 정리 70% 할인', '그동안 고마웠습니다', '{+20}까지', 'sale', 'label']],
  estate: [['신축 빌라 분양', '지하철역 걸어서 5분', '현장 사무실 운영', 'rent', 'house'], ['원룸 전·월세', '풀옵션 즉시 입주', '', 'rent', 'key'], ['공장·창고 임대', '5톤 차량 진입 가능', '300평  층고 8m', 'rent', 'department-store']],
  beauty: [['속눈썹펌 29,000원', '자연스럽게 또렷하게', '예약제', 'sale', 'lipstick'], ['웨딩 메이크업 상담', '가장 빛나는 하루를 위해', '예약 문의', 'open', 'lipstick'], ['두피 클리닉 50% 할인', '첫 방문 고객이라면', '{+14}까지', 'sale', 'scissors']],
  gym: [['필라테스 그룹 수업', '6명 정원 소수 수업', '평일 오전·저녁', 'recruit', 'running-shoe'], ['골프 레슨 모집', '스크린 타석 완비', '1:1 자세 교정', 'recruit', 'running-shoe'], ['새해 운동 시작', '지금 등록하면 1개월 더', '{+14}까지', 'sale', 'running-shoe']],
  church: [['부활절 감사예배', '기쁨의 아침을 함께 나눕니다', '주일 오전 11시', 'event', 'church'], ['어르신 무료 점심', '따뜻한 밥 한 끼 나눕니다', '매주 수요일 낮 12시', 'event', 'two-hearts'], ['김장 나눔 봉사자 모집', '이웃과 함께하는 겨울 준비', '{토} 오전 9시', 'recruit', 'two-hearts']],
  club: [['신년 하례회', '새해 인사를 나눕니다', '{토} 오전 11시', 'event', 'handshake'], ['제30회 정기연주회', '한 해를 준비한 무대에 초대합니다', '{토} 오후 7시  문화회관', 'event', 'musical-notes'], ['회장 취임을 축하합니다', '새로운 도약을 응원합니다', '회원 일동', 'congrats', 'bouquet']],
  corp: [['무재해 1,000일 달성', '모두가 지킨 안전', '', 'congrats', 'trophy'], ['신입사원 채용', '함께 성장할 동료를 찾습니다', '접수 {+14}까지', 'job', 'handshake'], ['사옥 이전 안내', '더 나은 공간에서 뵙겠습니다', '{+14}부터', 'notice', 'office-building']],
  apt: [['층간소음 배려해 주세요', '밤 9시부터 아침 7시까지', '', 'public', 'house'], ['외벽 도색 공사 안내', '창문을 닫고 차량을 옮겨 주세요', '{+7}부터', 'notice', 'construction'], ['단수 안내', '물탱크 청소로 물이 나오지 않습니다', '{+5} 오전 10시~오후 3시', 'notice', 'calendar'], ['입주민 플리마켓', '안 쓰는 물건, 새 주인 찾기', '{토} 오전 11시  중앙광장', 'event', 'shopping-bags']],
  home: [['환갑을 축하드립니다', '늘 건강하고 행복하세요', '가족 일동', 'family', 'bouquet'], ['전역을 축하합니다', '그동안 고생 많았습니다', '', 'family', 'trophy'], ['승진을 축하합니다', '당신이 자랑스럽습니다', '가족 일동', 'family', 'trophy'], ['수능 대박', '아는 문제만 나오길', '온 가족이 응원해', 'family', 'four-leaf-clover']]
};
for (const o of HB.ORGS) o.list.push(...(PLUS[o.id] || []));
const day = (add, sat) => { const d = new Date(); d.setDate(d.getDate() + add); while (sat && d.getDay() !== 6) d.setDate(d.getDate() + 1); return `${d.getMonth() + 1}월 ${d.getDate()}일(${'일월화수목금토'[d.getDay()]})`; };
HB.BASE = {}; HB.baseOf = id => HB.BASE[id] || id; HB.forOrg = (tab, id) => tab[id] || tab[HB.baseOf(id)] || ''; /* o 목록에 이 구분이 있나: 2 꼭 맞음, 1 큰 구분만 맞음 */ HB.inOrg = (o, id) => { const L = (o || '').split(' '); return L.includes(id) ? 2 : L.includes(HB.baseOf(id)) ? 1 : 0; };
HB.orgOf = id => HB.ORGS.find(o => o.id === id) || HB.ORGS[0];
HB.orgText = (id, i = 0) => { const o = HB.orgOf(id), t = o.list[i] || o.list[0], pub = ['dong', 'city'].includes(id); return { c: { main: t[0], sub: t[1], info: t[2].replace(/\{토\}/g, day(7, 1)).replace(/\{\+(\d+)\}/g, (_, n) => day(+n)), phone: ['congrats', 'greet', 'family', 'welcome', 'public'].includes(t[3]) ? '' : HB.TEL, name: pub ? (id === 'dong' ? '행정복지센터' : '시청') : '' }, purpose: t[3], clip: t[4] }; };
/* 문구 단추 목록. 구분을 안 골랐으면 구분마다 하나씩 */
HB.exs = org => org ? HB.orgOf(org).list.map((t, i) => ({ org, i, t: t[0] })) : HB.ORGS.map(o => ({ org: o.id, i: 0, t: o.list[0][0] }));
/* 견본 모음: 구분별 문구마다 색·배치가 겹치지 않게 하나씩 고른다 */
HB.samples = (q, org, seed, n) => {
  const L = [], at = q.from || 0; if (org) { const o = HB.orgOf(org); for (let r = 0; L.length < n + at; r++) o.list.forEach((_, i) => L.push([org, i, r])); } else for (let r = 0; L.length < n + at; r++) HB.ORGS.forEach(o => L.push([o.id, r % o.list.length, r]));
  const up = {}, ul = {}, us = { ...(q.used || {}) }, ab = {}; return L.slice(at, at + n).map(([id, i, r], j) => { const t = HB.orgText(id, i), c = { ...t.c }; for (const k of ['phone', 'name']) if (q.c[k]) c[k] = q.c[k];
    const P = HB.plan({ ...q, used: us, c, org: id, purpose: t.purpose, clip: t.clip }, seed + j * 97 + r * 13, 14); if (!P.length) return null; const best = HB.pickPics(c.main + '¦' + c.sub + ' ' + c.info, id, HB.rng(1)), fit = x => { if (HB.LAYS[x.lay].z) return 1.2; const k = HB.LAYS[x.lay].pic ? (x.pics || [])[0] : '', j = best.indexOf(k); return !k ? 3 : j < 0 ? 6 : Math.min(j, 4) * .9; }, src = x => HB.LAYS[x.lay].z ? 'z:' + x.art : HB.LAYS[x.lay].pic ? (x.pics || [])[0] : /prop/.test(x.lay) ? (x.clips || [])[0] : '', back = x => /abs$/.test(x.lay) && (HB.palOf(x.pal) || {}).ab || '';
    const b = P.map((x, z) => [(up[x.pal] || 0) * 3 + (ul[x.lay] || 0) * 1.4 + (us[src(x)] || 0) * 9 + (ab[back(x)] || 0) * 7 + fit(x) + z * .3, x]).sort((a, b) => a[0] - b[0])[0][1]; up[b.pal] = (up[b.pal] || 0) + 1; ul[b.lay] = (ul[b.lay] || 0) + 1; for (const [m, k] of [[us, src(b)], [ab, back(b)]]) if (k) m[k] = (m[k] || 0) + 1;
    /* 처음 여는 화면은 글꼴을 적게 받아 빨리 뜨게 한다 */
    if (q.lite && !/gov/.test(b.lay)) b.f = [{ nanummj: 'hahm', songmyung: 'hahm', bagel: 'modern', gothick: 'modern', dohyeon: 'modern' }[b.f[0]] || b.f[0], b.f[1]]; const D = HB.build(b); D.tag = HB.orgOf(id).name; D.ex = id + ':' + i; return D; }).filter(Boolean);
};
HB.blank = (w, h, pid, fin) => { const D = { v: 1, id: HB.newId(), name: '직접 만든 디자인', pid, w, h, fin, bg: '#ffffff', edited: true, o: [] }, o = { t: 't', text: '여기를 눌러 글자를 쓰세요', f: 'dohyeon', s: Math.min(w, h) * .3, al: 'c', c: '#14215a', x: 0, y: 0, role: 'main' }; HB.remeasure(o); if (o.w > w * .8) { o.s *= w * .8 / o.w; delete o.w; HB.remeasure(o); } o.x = (w - o.w) / 2; o.y = (h - o.h) / 2; D.o.push(o); return D; };
})();
