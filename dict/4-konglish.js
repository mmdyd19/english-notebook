'use strict';
// 📖 표현 사전 ④ — 한국인이 자주 틀리는 콩글리시
// 카드로 담으면 '직역투 교정' 카드가 된다: 복습에서 콩글리시(내 원래 문장)를 보고 올바른 영어를 떠올리기
(function () {
  const D = (expr, konglish, meaning, ex, note) =>
    window.DICT.push({ cat: '콩글리시', expr, type: '직역투 교정', meaning, example: (ex || '').split(' | ').join('\n'), note: note || '', register: '일상', mine: konglish });

  D('cell phone / phone', '핸드폰 (hand phone)', '휴대폰', 'Can I borrow your phone?', '영국은 mobile phone.');
  D('laptop', '노트북 (notebook)', '노트북 컴퓨터', 'I need a new laptop.', 'notebook 은 공책.');
  D('window shopping', '아이쇼핑 (eye shopping)', '구경만 하는 쇼핑', 'We just went window shopping.');
  D('Bottoms up! / Cheers!', '원샷 (one shot)', '건배, 다 마셔', 'Cheers! Bottoms up!', 'one shot 은 술 한 잔(샷)이라는 뜻.');
  D('You got this! / Good luck!', '파이팅 (fighting)', '힘내! 할 수 있어!', 'Big day tomorrow. You got this!', 'Fighting! 은 "싸워!"로 들려요.');
  D('selfie', '셀카 (self camera)', '셀카', 'Let\'s take a selfie!');
  D('physical affection', '스킨십 (skinship)', '스킨십, 신체 접촉', 'He\'s not big on physical affection.');
  D('part-time job', '아르바이트 (arbeit)', '아르바이트', 'I have a part-time job at a cafe.', 'arbeit 는 독일어에서 왔어요.');
  D('autograph', '사인 (sign) — 연예인', '(유명인의) 사인', 'Can I get your autograph?', 'signature 는 서류에 하는 서명.');
  D('cheating', '컨닝 (cunning)', '부정행위', 'He got caught cheating on the test.', 'cunning 은 "교활한".');
  D('convertible', '오픈카 (open car)', '지붕 열리는 차', 'He drives a red convertible.');
  D('steering wheel', '핸들 (handle)', '자동차 핸들', 'Keep both hands on the steering wheel.', 'handle 은 손잡이.');
  D('rearview mirror', '백미러 (back mirror)', '차 안 뒤를 보는 거울', 'Check your rearview mirror.', '옆 거울은 side mirror.');
  D('window tint', '썬팅 (sunting)', '차 유리 선팅', 'The car has dark window tint.');
  D('motorcycle', '오토바이 (autobi)', '오토바이', 'He rides a motorcycle to work.');
  D('studio (apartment)', '원룸 (one room)', '원룸', 'I live in a small studio.');
  D('mental health / mentally', '멘탈 (mental)', '정신 상태, 멘탈', 'I\'m mentally exhausted. | My mental health isn\'t great.', '"My mental is broken" ✕');
  D('comedian', '개그맨 (gagman)', '개그맨', 'He\'s a famous comedian.');
  D('correction fluid / White-Out', '화이트 (white)', '수정액', 'Do you have any White-Out?');
  D('marker', '매직 (magic)', '매직펜', 'Write it with a marker.');
  D('mechanical pencil', '샤프 (sharp)', '샤프', 'Can I borrow a mechanical pencil?');
  D('glue', '본드 (bond)', '접착제', 'Fix it with some glue.');
  D('stapler', '호치키스 (hotchkiss)', '스테이플러', 'Pass me the stapler.');
  D('plastic bag', '비닐봉지 (vinyl bag)', '비닐봉지', 'Do you need a plastic bag?');
  D('remote (control)', '리모컨 (remocon)', '리모컨', 'Where\'s the remote?');
  D('outlet / socket', '콘센트 (concent)', '전기 콘센트', 'Is there an outlet near my seat?', '영국은 socket.');
  D('AC / air conditioner', '에어컨 (aircon)', '에어컨', 'Can you turn on the AC?');
  D('It\'s on the house.', '서비스예요 (service)', '(가게에서) 공짜로 드려요', 'The dessert is on the house.', 'service 는 "서비스·접대" 일반.');
  D('split the bill', '더치페이 (dutch pay)', '나눠 내다', 'Let\'s split the bill.', 'go Dutch 라는 표현은 있지만 dutch pay 는 없어요.');
  D('customer service / repair service', 'AS, 애프터서비스 (after service)', '수리·고객 지원', 'Call customer service to get it fixed.');
  D('debit card', '체크카드 (check card)', '체크카드', 'Can I pay with a debit card?');
  D('go to the gym / work out', '헬스하다 (health)', '헬스장 가다, 운동하다', 'I go to the gym every morning.', '"I do health" ✕');
  D('be on a diet', '다이어트하다 (do diet)', '다이어트 중이다', 'I\'m on a diet.', 'diet 자체는 "평소 식단"이라는 뜻도 있어요.');
  D('wake-up call', '모닝콜 (morning call)', '(호텔) 깨워 주는 전화', 'Can I get a wake-up call at 7?');
  D('TV show / series', '드라마 (drama)', 'TV 드라마', 'I\'m watching a Korean TV series.', 'drama 는 장르(진지한 극)로도 써요.');
  D('qualifications / experience', '스펙 (spec)', '스펙, 자격 조건', 'She has great qualifications.', 'specs 는 기계의 사양.');
  D('pool / billiards', '포켓볼 (pocket ball)', '포켓볼', 'Let\'s play pool.');
  D('corn dog', '핫도그 (hot dog) — 막대 튀김', '(막대에 꽂은) 핫도그', 'I got a corn dog at the stand.', 'hot dog 는 빵 사이에 소시지.');
  D('sweatpants / tracksuit', '츄리닝 (training)', '츄리닝', 'I\'m just wearing sweatpants.');
  D('treadmill', '런닝머신 (running machine)', '런닝머신', 'I ran 5km on the treadmill.');
  D('cast', '깁스 (Gips)', '깁스', 'He has a cast on his arm.');
  D('creamer', '프림 (prim)', '커피 프림', 'Do you want creamer in your coffee?');
})();
