'use strict';
// 📖 표현 사전 ① — 분류 목록 + 상황별(카페·여행·회사·데이트) + 맞장구·감정
// 형식: D(분류, 표현, 유형, 뜻·뉘앙스, 예문(" | "로 구분), 비교·메모, 격식도, 내 원래 문장(콩글리시용))
window.DICT = [];
window.DICT_CATS = [
  { name: '카페·식당', emoji: '☕', desc: '주문하고 계산하기' },
  { name: '여행', emoji: '✈️', desc: '공항·호텔·길 묻기' },
  { name: '회사', emoji: '💼', desc: '메일·회의에서 쓰는 말' },
  { name: '데이트·친구', emoji: '💕', desc: '약속 잡고 수다 떨기' },
  { name: '맞장구·감정', emoji: '👏', desc: '리액션과 기분 표현' },
  { name: '채팅 슬랭', emoji: '😎', desc: '채팅에서 자주 보는 줄임말·슬랭 100' },
  { name: '구동사', emoji: '🚀', desc: '꼭 아는 구동사 100' },
  { name: '콩글리시', emoji: '🙅', desc: '한국인이 자주 틀리는 영어' },
];
(function () {
  const D = (cat, expr, type, meaning, ex, note, register, mine) =>
    window.DICT.push({ cat, expr, type, meaning, example: (ex || '').split(' | ').join('\n'), note: note || '', register: register || '일상', mine: mine || '' });

  // ===== 카페·식당 =====
  const C = '카페·식당';
  D(C, "Can I get ~?", '숙어', "~ 주세요 (주문할 때 가장 흔한 말)", "Can I get an iced Americano? | Can I get a refill?", "I want ~ 보다 훨씬 자연스럽고 공손해요.");
  D(C, "I'll have ~", '숙어', "~로 할게요 (메뉴 고를 때)", "I'll have the pasta. | I'll have the same.");
  D(C, "For here or to go?", '숙어', "드시고 가세요, 가져가세요?", "– For here or to go? – To go, please.", "영국에서는 Eat in or take away?");
  D(C, "to go", '숙어', "포장 (테이크아웃)", "Two lattes to go, please.", "take out 보다 미국 카페에서 더 흔해요.");
  D(C, "Could I get the check?", '숙어', "계산서 주세요", "Excuse me, could I get the check, please?", "영국은 bill. 미국 식당은 보통 자리에서 계산해요.");
  D(C, "split the bill", '숙어', "나눠서 내다 (더치페이)", "Can we split the bill? | Let's split it.", "'더치페이'는 콩글리시예요.");
  D(C, "It's on me.", '숙어', "내가 살게", "Put your wallet away. It's on me.", "My treat. 도 같은 뜻이에요.");
  D(C, "Is this seat taken?", '숙어', "여기 자리 있어요?", "Excuse me, is this seat taken?");
  D(C, "refill", '단어', "리필, 다시 채움", "Can I get a refill on my coffee? | Free refills!");
  D(C, "doggy bag / to-go box", '단어', "남은 음식 싸 가는 용기", "Could I get a to-go box for this?");
  D(C, "What do you recommend?", '숙어', "뭐가 맛있어요? (추천해 주세요)", "It's my first time here. What do you recommend?");
  D(C, "I'm allergic to ~", '숙어', "~ 알레르기가 있어요", "I'm allergic to peanuts.");
  D(C, "medium rare", '단어', "(스테이크) 미디엄 레어", "I'd like my steak medium rare.", "rare < medium rare < medium < medium well < well-done");
  D(C, "extra shot", '단어', "샷 추가", "Can I get an extra shot?");
  D(C, "decaf", '단어', "디카페인 커피", "A decaf latte, please.");
  D(C, "no ice / light ice", '숙어', "얼음 빼고 / 얼음 조금", "Iced tea with light ice, please.");
  D(C, "Could we get a table for two?", '숙어', "두 명 자리 있어요?", "Hi, could we get a table for two?", "How many? 라고 물으면 Two, please. 로 짧게 답해도 돼요.");
  D(C, "We're ready to order.", '숙어', "주문할게요", "Excuse me, we're ready to order.");
  D(C, "Keep the change.", '숙어', "잔돈은 괜찮아요", "Here's twenty. Keep the change.");
  D(C, "tip", '단어', "팁", "Is tip included? | We left a 20% tip.", "미국은 식당에서 보통 15~20% 팁을 줘요.");

  // ===== 여행 =====
  const T = '여행';
  D(T, "I'd like to check in.", '숙어', "체크인하려고요", "Hi, I'd like to check in. I have a reservation under Kim.");
  D(T, "under (name)", '숙어', "(이름)으로 예약했어요", "I have a reservation under Jiyoung Kim.");
  D(T, "round-trip ticket", '단어', "왕복표", "A round-trip ticket to Busan, please.", "편도는 one-way ticket.");
  D(T, "aisle seat / window seat", '단어', "통로 쪽 자리 / 창가 자리", "Could I get an aisle seat?");
  D(T, "layover", '단어', "경유, 환승 대기", "I have a three-hour layover in Tokyo.");
  D(T, "baggage claim", '단어', "수하물 찾는 곳", "Where is the baggage claim?");
  D(T, "Anything to declare?", '숙어', "신고할 물건 있으세요? (세관)", "– Anything to declare? – No, nothing.");
  D(T, "I'm here on vacation.", '숙어', "휴가로 왔어요 (입국 심사)", "– What's the purpose of your visit? – I'm here on vacation.", "on business 는 출장.");
  D(T, "How do I get to ~?", '숙어', "~에 어떻게 가요?", "Excuse me, how do I get to the subway station?");
  D(T, "within walking distance", '숙어', "걸어갈 수 있는 거리", "Is it within walking distance?");
  D(T, "Could you take a picture of us?", '숙어', "사진 좀 찍어 주실래요?", "Excuse me, could you take a picture of us?");
  D(T, "I'm lost.", '숙어', "길을 잃었어요", "Sorry, I'm lost. Where is this?");
  D(T, "lost my luggage", '숙어', "짐을 잃어버렸어요", "I think the airline lost my luggage.");
  D(T, "exchange money", '숙어', "환전하다", "Where can I exchange money?");
  D(T, "sightseeing", '단어', "관광", "We went sightseeing all day.");
  D(T, "a must-see", '단어', "꼭 봐야 할 곳", "The night view is a must-see.");
  D(T, "jet lag", '단어', "시차 적응 문제", "I'm still jet-lagged.");
  D(T, "Is breakfast included?", '숙어', "조식 포함이에요?", "Is breakfast included in the price?");
  D(T, "late checkout", '단어', "늦은 체크아웃", "Is late checkout possible?");
  D(T, "Where can I catch a taxi?", '숙어', "택시는 어디서 타요?", "Where can I catch a taxi around here?", "catch 는 버스·택시·기차를 '타다/잡다'.");

  // ===== 회사 =====
  const W = '회사';
  D(W, "I'll get back to you.", '숙어', "확인하고 다시 연락드릴게요", "Let me check and I'll get back to you by Friday.", '', '격식');
  D(W, "touch base", '숙어', "(잠깐) 연락하다, 상황 공유하다", "Let's touch base next week.", '', '일상');
  D(W, "circle back", '숙어', "나중에 다시 이야기하다", "Let's circle back on this after lunch.");
  D(W, "on the same page", '숙어', "같은 생각이다, 이해가 맞다", "Just to make sure we're on the same page…");
  D(W, "heads-up", '단어', "미리 알림, 귀띔", "Thanks for the heads-up! | Just a heads-up, the meeting moved to 3.");
  D(W, "follow up", '구동사', "후속 조치하다, 다시 확인하다", "I'm following up on my email from Monday.", '', '격식');
  D(W, "loop (someone) in", '숙어', "(누구를) 대화·메일에 포함하다", "I'll loop in Sarah from marketing.");
  D(W, "wrap up", '구동사', "마무리하다", "Let's wrap up the meeting.");
  D(W, "swamped", '단어', "일이 엄청 많은", "I'm swamped this week. Can we do it next week?");
  D(W, "deadline", '단어', "마감", "The deadline is tomorrow.");
  D(W, "push back", '구동사', "(일정을) 미루다 / 반대 의견을 내다", "Can we push back the meeting to 4? | He pushed back on the idea.");
  D(W, "run late", '숙어', "(예정보다) 늦어지다", "Sorry, I'm running late. I'll be there in 10 minutes.");
  D(W, "out of office (OOO)", '숙어', "부재중", "I'll be out of office next Monday.");
  D(W, "EOD", '슬랭·줄임말', "end of day, 오늘 업무 끝날 때까지", "Can you send it by EOD?");
  D(W, "FYI", '슬랭·줄임말', "for your information, 참고로", "FYI, the client changed the date.");
  D(W, "quick question", '숙어', "잠깐 질문 하나만", "Quick question: is the report due today?");
  D(W, "sync up", '구동사', "맞춰 보다, 짧게 회의하다", "Let's sync up before the call.");
  D(W, "call it a day", '숙어', "오늘은 여기까지 하다", "It's late. Let's call it a day.");
  D(W, "Let's take this offline.", '숙어', "이건 따로 얘기해요 (회의 밖에서)", "Good point. Let's take this offline.");
  D(W, "Please find attached ~", '숙어', "~를 첨부합니다 (메일)", "Please find attached the report.", "회화체로는 I've attached the report.", '격식');

  // ===== 데이트·친구 =====
  const F = '데이트·친구';
  D(F, "Are you free this weekend?", '숙어', "이번 주말에 시간 돼?", "Are you free this weekend? Wanna grab dinner?");
  D(F, "grab a coffee", '숙어', "커피 한잔하다", "Wanna grab a coffee later?", "grab = 간단히 먹다/마시다");
  D(F, "I'm down.", '슬랭·줄임말', "나 콜! 좋아", "– Movie tonight? – I'm down!", '', '구어');
  D(F, "hang out", '구동사', "같이 놀다, 시간 보내다", "Let's hang out this weekend.", "play 는 아이들이 노는 것. 어른은 hang out.");
  D(F, "What are you up to?", '숙어', "뭐 해? 요즘 뭐 하고 지내?", "Hey, what are you up to tonight?");
  D(F, "It's my treat.", '숙어', "내가 쏠게", "Dinner's my treat.");
  D(F, "keep in touch", '숙어', "연락하고 지내다", "Let's keep in touch!");
  D(F, "I had a blast.", '숙어', "정말 재밌었어", "Thanks for tonight. I had a blast!");
  D(F, "Long time no see.", '숙어', "오랜만이야", "Long time no see! How have you been?");
  D(F, "How have you been?", '숙어', "그동안 어떻게 지냈어?", "Hey! How have you been?");
  D(F, "ask (someone) out", '숙어', "데이트 신청하다", "He finally asked her out.");
  D(F, "have a crush on", '숙어', "~를 짝사랑하다, 좋아하다", "I have a crush on someone at work.");
  D(F, "I'm seeing someone.", '숙어', "만나는 사람 있어", "Sorry, I'm seeing someone.");
  D(F, "We're just friends.", '숙어', "그냥 친구야", "No, we're just friends.");
  D(F, "Text me when you get home.", '숙어', "집에 도착하면 문자해", "Get home safe! Text me when you get home.");
  D(F, "You made my day.", '숙어', "덕분에 하루가 즐거웠어", "Thanks for the gift. You made my day!");
  D(F, "Take care.", '숙어', "잘 지내, 조심해 (헤어질 때)", "See you soon. Take care!");
  D(F, "Catch you later.", '숙어', "나중에 봐", "Gotta go. Catch you later!", '', '구어');
  D(F, "I miss you.", '숙어', "보고 싶어", "I miss you already.");
  D(F, "rain check", '숙어', "다음 기회에 (약속 미룰 때)", "Can I take a rain check on dinner?");

  // ===== 맞장구·감정 =====
  const R = '맞장구·감정';
  D(R, "No way!", '숙어', "말도 안 돼! / 진짜?", "– I got the job! – No way! Congrats!");
  D(R, "Seriously?", '단어', "진짜? 정말?", "Seriously? You're quitting?");
  D(R, "That makes sense.", '숙어', "아 그렇구나, 말 되네", "Oh, that makes sense now.");
  D(R, "Fair enough.", '숙어', "그럴 만하네, 일리 있네", "– I was too tired to go. – Fair enough.");
  D(R, "Tell me about it.", '숙어', "내 말이! (완전 공감)", "– Mondays are the worst. – Tell me about it.", "직역하면 '그것에 대해 말해 줘'지만 맞장구예요.");
  D(R, "Same here.", '숙어', "나도 그래", "– I'm starving. – Same here.");
  D(R, "Me neither.", '숙어', "나도 아니야 (부정에 맞장구)", "– I don't like horror movies. – Me neither.", "부정문에는 Me too 가 아니라 Me neither.");
  D(R, "I feel you.", '숙어', "무슨 마음인지 알아", "I feel you. That's really frustrating.", '', '구어');
  D(R, "Good for you!", '숙어', "잘됐다! 잘했어!", "You started running? Good for you!");
  D(R, "That sucks.", '숙어', "그거 짜증 나겠다, 안됐다", "Your flight got canceled? That sucks.", '', '구어');
  D(R, "Bummer.", '단어', "아쉽다, 아깝다", "The concert's sold out? Bummer.", '', '구어');
  D(R, "I'm sorry to hear that.", '숙어', "안타깝다, 유감이야", "I'm so sorry to hear that.");
  D(R, "I can't believe it.", '숙어', "믿을 수가 없어", "I can't believe it's already December.");
  D(R, "Exactly.", '단어', "바로 그거야", "– So we just wait? – Exactly.");
  D(R, "Totally.", '단어', "완전, 당연하지", "– That was amazing. – Totally!");
  D(R, "I guess so.", '숙어', "그런 것 같아", "– Is it going to rain? – I guess so.");
  D(R, "Not really.", '숙어', "별로, 딱히", "– Are you hungry? – Not really.");
  D(R, "Kind of.", '숙어', "좀, 약간", "– Are you tired? – Kind of.", "회화에서 kinda 라고 줄여 써요.");
  D(R, "Whatever works.", '숙어', "편한 대로 해, 다 좋아", "– 6 or 7? – Whatever works for you.");
  D(R, "No worries.", '숙어', "괜찮아, 걱정 마", "– Sorry I'm late. – No worries!");
  D(R, "My bad.", '숙어', "내 실수야, 미안", "Oops, my bad!", '', '구어');
  D(R, "I'm so excited!", '숙어', "너무 신나!", "I'm so excited for the trip!", "exciting 은 신나게 '만드는' 것. 내 기분은 excited.");
  D(R, "I'm nervous.", '숙어', "긴장돼", "I'm so nervous about the interview.");
  D(R, "I'm stressed out.", '숙어', "스트레스 받아", "I'm so stressed out these days.");
  D(R, "over the moon", '숙어', "너무 기쁜", "She was over the moon about the news.");
  D(R, "fed up with", '숙어', "~에 질린, 넌더리 난", "I'm fed up with this traffic.");
  D(R, "I'm into ~", '숙어', "~에 빠져 있어, 좋아해", "I'm really into K-dramas these days.");
  D(R, "not my cup of tea", '숙어', "내 취향은 아니야", "Jazz isn't really my cup of tea.");
  D(R, "I'm not a fan of ~", '숙어', "~를 별로 안 좋아해", "I'm not a fan of spicy food.");
  D(R, "Couldn't be better.", '숙어', "최고야 (더 좋을 수 없어)", "– How's it going? – Couldn't be better!");
  D(R, "Not bad.", '숙어', "괜찮아, 나쁘지 않아", "– How was the movie? – Not bad.");
  D(R, "Could be worse.", '숙어', "그럭저럭, 더 나쁠 수도 있었지", "– How's work? – Could be worse.");
  D(R, "That's hilarious.", '숙어', "완전 웃기다", "Haha, that's hilarious!");
  D(R, "You're kidding (me).", '숙어', "농담이지? 설마", "You're kidding me! Really?");
  D(R, "What a relief!", '숙어', "다행이다!", "You found your wallet? What a relief!");
  D(R, "I'm so proud of you.", '숙어', "네가 정말 자랑스러워", "You did it! I'm so proud of you.");
  D(R, "That's a shame.", '숙어', "아쉽다, 안됐다", "You can't come? That's a shame.", "shame 은 여기서 '수치'가 아니라 '아쉬움'.");
  D(R, "It is what it is.", '숙어', "어쩔 수 없지", "We lost, but it is what it is.");
  D(R, "Good point.", '숙어', "좋은 지적이야, 맞네", "Good point. I didn't think of that.");
  D(R, "Sounds good.", '숙어', "좋아, 그렇게 하자", "– Let's meet at 7. – Sounds good!");
})();
