'use strict';
// 📖 표현 사전 ⑧ — 집·일상생활 + 기본 동사 활용(get·take·make·have·do·go·keep·give)
// 형식: D(분류, 표현, 유형, 뜻·뉘앙스, 예문(" | "로 구분), 비교·메모, 격식도, 내 원래 문장(콩글리시용))
(function () {
  const D = (cat, expr, type, meaning, ex, note, register, mine) =>
    window.DICT.push({ cat, expr, type, meaning, example: (ex || '').split(' | ').join('\n'), note: note || '', register: register || '일상', mine: mine || '' });
  const addCat = (c) => { if (!window.DICT_CATS.some((x) => x.name === c.name)) window.DICT_CATS.push(c); };
  addCat({ name: '집·일상생활', emoji: '🏠', desc: '집안일·출퇴근·하루 일과' });
  addCat({ name: '기본 동사 활용', emoji: '🧩', desc: 'get·take·make·have 로 말하기' });

  // ===== 집·일상생활 =====
  const H = '집·일상생활';
  // 집안일
  D(H, "do the laundry", '숙어', "빨래하다", "I need to do the laundry this weekend. | Whose turn is it to do the laundry?", "wash the clothes 보다 do the laundry 가 훨씬 자연스러워요.");
  D(H, "do the dishes", '숙어', "설거지하다", "I'll cook if you do the dishes. | Can you do the dishes tonight?", "wash the dishes 도 맞지만 일상 대화에선 do the dishes 가 더 흔해요.");
  D(H, "take out the trash", '숙어', "쓰레기 내다 버리다", "Can you take out the trash on your way out? | It's your turn to take out the trash.", "throw the trash 가 아니라 take out (밖으로 가지고 나가다)이에요. 영국은 rubbish.");
  D(H, "vacuum", '단어', "청소기 돌리다 (동사로 그대로 써요)", "I vacuumed the living room this morning. | Don't forget to vacuum under the couch.", "'청소기 돌리다'를 use a vacuum cleaner 라고 길게 말할 필요 없어요.");
  D(H, "mop the floor", '숙어', "바닥을 걸레질하다", "Watch out, I just mopped the floor.");
  D(H, "dust", '단어', "먼지를 털다 / 먼지", "I haven't dusted the shelves in weeks.", "dust 는 명사(먼지)이자 동사(먼지 털다)예요.");
  D(H, "make the bed", '숙어', "침대를 정리하다 (이불 개기)", "I make my bed every morning.", "'이불 개다'에 해당하는 표현이에요. fold the blanket 은 어색해요.");
  D(H, "change the sheets", '숙어', "침대 시트를 갈다", "I change the sheets every Sunday.");
  D(H, "fold the laundry", '숙어', "빨래를 개다", "Can you help me fold the laundry?");
  D(H, "hang the laundry out to dry", '숙어', "빨래를 널다", "It's sunny, so I'll hang the laundry out to dry.", "미국은 건조기(dryer)를 많이 써서 put it in the dryer 도 자주 들어요.");
  D(H, "iron", '단어', "다림질하다 / 다리미", "I need to iron my shirt for the interview.", "발음은 '아이언'이 아니라 '아이-언(/ˈaɪərn/)'에 가까워요.");
  D(H, "load the dishwasher", '숙어', "식기세척기에 그릇을 넣다", "Just rinse the plates and load the dishwasher. | Can you unload the dishwasher?", "꺼내는 건 unload the dishwasher.");
  D(H, "wipe down the counter", '숙어', "조리대를 닦다", "Wipe down the counter after you cook, please.");
  D(H, "tidy up", '구동사', "정리정돈하다, 치우다", "I need to tidy up before my friends come over. | Let's tidy up the living room.", "clean up 보다 가볍게 '정리'하는 느낌이에요.");
  D(H, "water the plants", '숙어', "화분에 물을 주다", "Could you water the plants while I'm away?", "give water to the plants 보다 water 를 동사로 쓰는 게 자연스러워요.");
  D(H, "It's your turn to ~", '숙어', "이번엔 네가 ~할 차례야", "It's your turn to do the dishes. | Whose turn is it to cook?");
  // 장보기·요리
  D(H, "run errands", '숙어', "볼일을 보러 다니다 (은행·우체국·장보기 등)", "I have to run some errands this afternoon. | I'm out running errands.", "자잘한 볼일 여러 개를 처리하러 다닐 때 써요.");
  D(H, "go grocery shopping", '숙어', "장 보러 가다", "We need to go grocery shopping. The fridge is empty. | I usually go grocery shopping on Sundays.", "'마트 가다'는 go to the grocery store 도 많이 써요. mart 는 잘 안 써요.");
  D(H, "We're out of ~", '숙어', "~가 다 떨어졌어", "We're out of milk. | We're out of toilet paper again.", "run out of 의 상태 버전이에요.");
  D(H, "What's for dinner?", '숙어', "저녁 뭐야?", "Hey, I'm home! What's for dinner?");
  D(H, "The water's boiling.", '숙어', "물 끓어", "The water's boiling. Put the pasta in.", "'물이 끓는다'는 boil 의 진행형으로 말해요.");
  D(H, "preheat the oven", '숙어', "오븐을 예열하다", "Preheat the oven to 350 degrees.", "미국은 화씨예요. 350°F ≈ 180°C.");
  D(H, "chop / dice / slice", '단어', "(대충) 썰다 / 깍둑썰기 / 얇게 썰다", "Chop the onions. | Dice the potatoes. | Slice the bread.");
  D(H, "heat up", '구동사', "(음식을) 데우다", "I'll just heat up some leftovers. | Can you heat this up in the microwave?", "microwave 를 동사로 써서 I'll microwave it. 라고도 해요.");
  D(H, "leftovers", '단어', "남은 음식", "We're having leftovers tonight.", "보통 복수형으로 써요.");
  D(H, "set the table", '숙어', "상을 차리다 (수저·그릇 놓기)", "Can you set the table? Dinner's almost ready.");
  D(H, "clear the table", '숙어', "상을 치우다", "I'll clear the table if you do the dishes.");
  D(H, "go bad", '숙어', "(음식이) 상하다", "This milk went bad. | Eat the bananas before they go bad.", "spoil 도 같은 뜻이에요. '썩다(rot)'는 더 심한 상태.");
  D(H, "home-cooked meal", '숙어', "집밥", "I really miss a home-cooked meal.", "'집밥'을 house rice 처럼 직역하지 마세요.");
  D(H, "order in", '구동사', "(배달) 시켜 먹다", "I'm too tired to cook. Let's order in. | Should we order in tonight?", "get delivery, order takeout 도 같은 뜻이에요.");
  // 출퇴근
  D(H, "commute", '단어', "통근(하다), 출퇴근(길)", "My commute is about an hour. | I commute by subway.", "명사·동사 둘 다 돼요.");
  D(H, "I'm stuck in traffic.", '숙어', "차가 막혀서 꼼짝 못 하고 있어", "Sorry, I'm stuck in traffic. I'll be there in 20.", "The traffic is heavy. / The roads are jammed. 도 써요.");
  D(H, "I missed my bus.", '숙어', "버스를 놓쳤어", "I missed my bus, so I'll be a little late.", "놓친 대상: miss the train / miss my flight.");
  D(H, "rush hour", '단어', "출퇴근 혼잡 시간", "Let's leave early to avoid rush hour.");
  D(H, "take the subway", '숙어', "지하철을 타다 (교통수단 이용)", "I take the subway to work. | Let's take a cab.", "교통수단을 '이용'할 땐 ride 보다 take 가 기본이에요.");
  D(H, "carpool", '단어', "카풀하다 / 카풀", "My coworker and I carpool to work.");
  D(H, "I'm home!", '숙어', "다녀왔습니다! / 나 왔어!", "Hi honey, I'm home!", "'다녀왔습니다'에 딱 맞는 인사예요. I came back home 은 어색해요.");
  // 하루 일과
  D(H, "morning routine", '숙어', "아침 루틴, 아침에 늘 하는 일", "Coffee is part of my morning routine.");
  D(H, "set an alarm", '숙어', "알람을 맞추다", "I set an alarm for 6:30.");
  D(H, "hit the snooze button", '숙어', "알람을 끄고 (조금만 더) 자다", "I hit the snooze button three times this morning.", "snooze 만 동사로 써도 돼요.");
  D(H, "I overslept.", '숙어', "늦잠 잤어 (의도치 않게)", "Sorry I'm late. I overslept.", "sleep in 은 '일부러 늦잠 자다', oversleep 은 '실수로 늦잠'이에요.");
  D(H, "brush my teeth", '숙어', "양치하다", "Let me brush my teeth first.", "wash my teeth 는 콩글리시예요.");
  // 공과금·이사·집주인
  D(H, "utilities", '단어', "공과금 (전기·가스·수도 등)", "Is rent including utilities? | Utilities are about $150 a month.", "보통 복수형. 각 고지서는 utility bills.");
  D(H, "pay the bills", '숙어', "각종 요금을 내다; 먹고살다", "I have to pay the bills by Friday. | It's not my dream job, but it pays the bills.", "It pays the bills. = 생계는 돼.");
  D(H, "Rent is due.", '숙어', "월세 낼 날이야", "Rent is due on the first of the month.", "due = (돈·과제가) 기한인.");
  D(H, "landlord", '단어', "집주인", "I called my landlord about the leak.", "여성은 landlady 도 쓰지만 요즘은 landlord 로 통칭해요. 세입자는 tenant.");
  D(H, "security deposit", '단어', "보증금", "I got my security deposit back when I moved out.", "미국 보증금은 보통 월세 1~2달치예요. 전세는 미국에 없는 개념.");
  D(H, "lease", '단어', "임대 계약(서)", "I signed a one-year lease. | My lease is up next month.");
  D(H, "roommate", '단어', "룸메이트, 같이 사는 사람", "I live with two roommates.");
  // 고장·수리
  D(H, "The sink is clogged.", '숙어', "싱크대가 막혔어", "The sink is clogged again. | The toilet's clogged.", "'막히다'는 clogged. blocked 는 영국에서 더 써요.");
  D(H, "The Wi-Fi is down.", '숙어', "와이파이가 안 돼", "The Wi-Fi is down. Can you restart the router?", "down = 작동 안 하는 상태. The server is down.");
  D(H, "The power went out.", '숙어', "정전됐어", "The power went out during the storm.", "명사로는 power outage / blackout.");
  D(H, "The light bulb burned out.", '숙어', "전구가 나갔어", "The bathroom light bulb burned out. Do we have a spare?");
  D(H, "The heat isn't working.", '숙어', "난방이 안 돼", "The heat isn't working. I'll call the landlord.", "미국에선 난방을 heat 라고 해요. heating 은 영국식에 가까워요.");
  D(H, "handyman", '단어', "(집 수리) 기사, 손재주 좋은 사람", "We hired a handyman to fix the door. | My dad is pretty handy.", "형용사 handy = 손재주 있는.");
  // 반려동물·이웃
  D(H, "walk the dog", '숙어', "개를 산책시키다", "I walk the dog twice a day.", "walk 를 '산책시키다'는 타동사로 써요.");
  D(H, "feed the cat", '숙어', "고양이 밥을 주다", "Can you feed the cat while I'm away?", "give food to 보다 feed 가 자연스러워요.");
  D(H, "noise complaint", '단어', "소음 민원", "Our neighbor filed a noise complaint. | Keep it down, or we'll get a noise complaint.");
  D(H, "next-door neighbor", '단어', "옆집 사람", "Our next-door neighbor is really friendly.", "윗집·아랫집은 upstairs neighbor / downstairs neighbor.");

  // ===== 기본 동사 활용 =====
  const V = '기본 동사 활용';
  // get : 어떤 상태·것을 '얻다 → ~하게 되다'
  D(V, "get ready", '숙어', "준비하다 (나갈 채비 등)", "I'm getting ready for work. | Get ready, we're leaving in five.", "get 의 핵심은 '상태 변화' → ready 한 상태가 되다.");
  D(V, "get lost", '숙어', "길을 잃다 / (명령) 꺼져", "I got lost on my way here. | Get lost!", "명령형 Get lost! 는 무례한 말이니 조심.");
  D(V, "get used to", '숙어', "~에 익숙해지다", "I'm still getting used to the time difference. | You'll get used to it.", "to 뒤에는 명사나 ~ing. used to + 동사원형(예전엔 ~했다)과 헷갈리지 마세요.");
  D(V, "I get it.", '숙어', "알겠어, 이해했어", "Okay, I get it. You don't have to explain again. | I don't get it.", "get = '(의미를) 잡다'. I understand 보다 구어적이에요.");
  D(V, "get home", '숙어', "집에 도착하다", "What time did you get home last night?", "home 앞에는 to 를 안 붙여요 (get to home ✗).");
  D(V, "get married", '숙어', "결혼하다", "They got married last spring. | When are you getting married?", "marry with ✗ → marry someone / get married (to someone).");
  D(V, "get better", '숙어', "나아지다, (병이) 낫다", "I hope you get better soon. | Your English is getting better.");
  D(V, "get going", '숙어', "(이제) 가봐야겠다, 출발하다", "It's late. I should get going.", "자리에서 일어날 때 쓰는 자연스러운 말이에요.");
  D(V, "get a chance to", '숙어', "~할 기회가 생기다, 짬이 나다", "Did you get a chance to read my email? | I didn't get a chance to call her.", "'혹시 ~해 봤어?'라고 부드럽게 물을 때 좋아요.");
  // take : '가져가다 / 취하다'
  D(V, "take a break", '숙어', "잠깐 쉬다", "Let's take a break. | You've been working all day. Take a break.", "take = 취하다 → '휴식을 취하다'. rest 보다 일상적이에요.");
  D(V, "take a shower", '숙어', "샤워하다", "I'm going to take a quick shower.", "do a shower ✗. 영국은 have a shower 도 써요.");
  D(V, "take your time", '숙어', "천천히 해, 서두르지 마", "No rush. Take your time.");
  D(V, "take a nap", '숙어', "낮잠 자다", "I'm going to take a nap after lunch.");
  D(V, "take a seat", '숙어', "앉다 (자리를 취하다)", "Please take a seat. The doctor will be right with you.", "Sit down. 보다 정중해요.", '격식');
  D(V, "take it easy", '숙어', "쉬엄쉬엄 해, 무리하지 마; (헤어질 때) 잘 지내", "Take it easy this weekend. | See you later, take it easy.", "흥분한 사람에게 '진정해'라는 뜻으로도 써요.");
  D(V, "take turns", '숙어', "번갈아 하다, 교대로 하다", "Let's take turns driving.", "turns 는 항상 복수형.");
  D(V, "take medicine", '숙어', "약을 먹다", "Did you take your medicine? | Take two pills after meals.", "eat medicine ✗ → 약은 take 해요.");
  D(V, "take a picture", '숙어', "사진을 찍다", "Can I take a picture here? | Let me take a picture of you.", "picture 대신 photo 도 OK.");
  D(V, "take notes", '숙어', "필기하다, 메모하다", "Can you take notes during the meeting?", "write a memo 보다 take notes 가 자연스러워요.");
  // make : '만들어 내다'
  D(V, "make a reservation", '숙어', "예약하다", "I'd like to make a reservation for two at 7. | Did you make a reservation?", "do a reservation ✗. 병원·미용실 예약은 make an appointment.");
  D(V, "make sense", '숙어', "말이 되다, 이해가 되다", "Does that make sense? | It doesn't make sense.", "설명 후 Does that make sense? = '이해되세요?' 공손한 확인.");
  D(V, "make it", '숙어', "(제시간에) 가다·도착하다 / 해내다, 성공하다", "I can't make it tonight. | We made it! | You'll make it big someday.", "약속에 못 간다고 할 땐 I can't make it. 이 기본이에요.");
  D(V, "make a mistake", '숙어', "실수하다", "Everyone makes mistakes. | I made a mistake on the report.", "do a mistake ✗.");
  D(V, "make a decision", '숙어', "결정하다", "We need to make a decision by Friday.", "영국은 take a decision 도 써요.");
  D(V, "make money", '숙어', "돈을 벌다", "How does this app make money? | He makes good money.", "earn money 보다 구어에서 더 흔해요.");
  D(V, "make friends", '숙어', "친구를 사귀다", "It's hard to make friends as an adult. | She made friends with her neighbor.", "friends 는 복수형으로.");
  D(V, "make plans", '숙어', "계획을 세우다, 약속을 잡다", "Let's make plans for the weekend. | Sorry, I already made plans tonight.", "약속이 있는지 물을 땐 Do you have plans tonight? (have plans = 약속이 있다)");
  D(V, "make a difference", '숙어', "변화를 가져오다, 차이를 만들다", "Small habits can make a big difference. | It doesn't make a difference to me.");
  D(V, "make an effort", '숙어', "노력하다, 신경 쓰다", "He's making an effort to be on time.", "try hard 와 비슷하지만 '일부러 마음먹고' 하는 느낌.");
  // have : '가지다 / 경험하다·먹다'
  D(V, "have a good time", '숙어', "즐거운 시간을 보내다", "Did you have a good time at the party? | Have a good time!", "have = '경험하다'.");
  D(V, "have a look", '숙어', "한번 보다", "Can I have a look? | Let me have a look at it.", "take a look 과 같은 뜻이에요.");
  D(V, "have lunch", '숙어', "점심을 먹다", "Let's have lunch together. | I already had dinner.", "have = 먹다·마시다. eat 보다 부드럽고, 식사명 앞에 the 를 안 붙여요.");
  D(V, "have a cold", '숙어', "감기에 걸려 있다", "I have a cold, so I'm staying home.", "걸리는 순간은 catch a cold.");
  D(V, "have fun", '숙어', "재미있게 놀다", "Have fun at the concert! | We had so much fun.", "fun 은 셀 수 없어서 a fun ✗.");
  D(V, "Have a good one.", '숙어', "좋은 하루 보내세요 (가벼운 작별 인사)", "Thanks! Have a good one.", "가게 점원·동료에게 자주 하는 인사예요.");
  D(V, "have no idea", '숙어', "전혀 모르다", "I have no idea where he went.", "I don't know 보다 강조된 표현.");
  D(V, "have trouble ~ing", '숙어', "~하는 데 애를 먹다", "I'm having trouble sleeping. | Are you having trouble finding it?", "뒤에 to 부정사가 아니라 ~ing.");
  D(V, "have a word with", '숙어', "~와 (잠깐) 얘기하다", "Can I have a word with you?", "보통 따로 할 말이 있을 때 써요. 진지한 뉘앙스일 수 있어요.");
  D(V, "have a point", '숙어', "일리가 있다", "You have a point. | She has a point there.");
  // do : '(행위·일을) 하다'
  D(V, "do me a favor", '숙어', "부탁 좀 들어주다", "Can you do me a favor? | Do me a favor and close the door.", "Can I ask you a favor? 도 같은 뜻.");
  D(V, "do your best", '숙어', "최선을 다하다", "Just do your best. | I did my best.");
  D(V, "do a good job", '숙어', "잘 해내다", "You did a great job! | They did a good job on the house.", "칭찬할 때 Good job! 으로 줄여 써요.");
  D(V, "do well", '숙어', "잘하다, 잘 되다", "She's doing well in school. | The business is doing well.", "I'm doing well. = 잘 지내요.");
  D(V, "do the math", '숙어', "계산해 보다, 따져 보다", "Do the math. It's cheaper to buy in bulk.", "'계산해 보면 답 나오잖아'라는 뉘앙스.");
  D(V, "do the trick", '숙어', "효과가 있다, 해결되다", "A little salt should do the trick.");
  D(V, "do my hair", '숙어', "머리를 하다(손질하다)", "Give me ten minutes to do my hair. | She's doing her makeup.", "do = 손질하다. 미용실에서 머리하다는 get my hair done.");
  D(V, "do homework", '숙어', "숙제하다", "Did you do your homework?", "make homework ✗.");
  D(V, "do without", '구동사', "~ 없이 지내다", "I can't do without coffee in the morning.");
  D(V, "do something about it", '숙어', "그것에 대해 무슨 조치를 하다", "If it bothers you, do something about it. | Can you do something about the noise?");
  // go : '(어떤 방향·상태로) 가다'
  D(V, "go for a walk", '숙어', "산책하러 가다", "Let's go for a walk after dinner.", "take a walk 도 같은 뜻이에요.");
  D(V, "go shopping", '숙어', "쇼핑하러 가다", "Do you want to go shopping this weekend?", "go to shopping ✗. go + ~ing 형태 (go hiking, go swimming).");
  D(V, "go on a trip", '숙어', "여행을 가다", "We're going on a trip to Jeju next month.", "go to a trip ✗.");
  D(V, "Go for it!", '숙어', "해 봐! 도전해!", "You want to apply? Go for it!", "응원하거나 허락할 때 써요.");
  D(V, "go viral", '숙어', "(온라인에서) 퍼지다, 대박 나다", "Her video went viral overnight.", "go = '~한 상태가 되다'.");
  D(V, "go wrong", '숙어', "잘못되다, 문제가 생기다", "What could go wrong? | Something went wrong.");
  D(V, "go well", '숙어', "잘 되다, 순조롭다", "How did the interview go? – It went well!");
  D(V, "go to bed", '숙어', "자러 가다", "I usually go to bed around midnight.", "go to the bed ✗ — 자는 의미면 the 를 안 붙여요.");
  D(V, "go with", '구동사', "~로 하다(고르다) / ~와 어울리다", "I'll go with the chicken. | Does this tie go with my shirt?");
  D(V, "go back to sleep", '숙어', "다시 자다", "It's only 5. Go back to sleep.");
  // keep : '(계속) 유지하다'
  D(V, "keep in mind", '숙어', "명심하다, 기억해 두다", "Keep in mind that the store closes at 9. | I'll keep that in mind.", "keep = 유지하다 → 마음에 계속 두다.");
  D(V, "keep going", '숙어', "계속하다, 멈추지 않다", "Don't stop. Keep going!");
  D(V, "keep a secret", '숙어', "비밀을 지키다", "Can you keep a secret?");
  D(V, "keep it down", '숙어', "조용히 하다, 소리를 줄이다", "Could you keep it down? People are sleeping.");
  D(V, "keep track of", '숙어', "~을 놓치지 않고 파악하다, 기록하다", "I use an app to keep track of my spending.", "반대는 lose track of (시간 가는 줄 모르다: lose track of time).");
  D(V, "keep ~ing", '숙어', "계속 ~하다", "My phone keeps freezing. | He keeps calling me.", "짜증 나게 반복될 때도 자주 써요.");
  D(V, "keep your promise", '숙어', "약속을 지키다", "You promised. Keep your promise. | He always keeps his word.", "'약속'이 만남 약속이면 plans/appointment 이고, keep 은 '말한 걸 지키다' 뜻이에요.");
  D(V, "keep me posted", '숙어', "진행 상황 계속 알려줘", "Keep me posted on the interview.", "keep me updated 도 같은 뜻.");
  // give : '주다'
  D(V, "give it a try", '숙어', "한번 해 보다", "I've never done yoga, but I'll give it a try.", "give it a shot 도 같은 뜻이에요.");
  D(V, "give someone a ride", '숙어', "~를 차로 태워다 주다", "Can you give me a ride to the station?", "영국은 give someone a lift.");
  D(V, "give me a hand", '숙어', "좀 도와줘 (손을 빌려줘)", "Can you give me a hand with these boxes?");
  D(V, "give me a call", '숙어', "전화 줘", "Give me a call when you're free.", "call me 보다 부드러워요.");
  D(V, "Give me a break.", '숙어', "좀 봐줘 / 그만 좀 해 / 말도 안 돼", "Oh, give me a break. That's ridiculous.", "상황에 따라 '좀 봐줘'(봐달라) 또는 짜증 섞인 '아 됐거든'.", '구어');
  D(V, "give it some thought", '숙어', "좀 생각해 보다", "I'll give it some thought and let you know.");
  D(V, "give a presentation", '숙어', "발표하다", "I have to give a presentation tomorrow.", "do a presentation 도 쓰지만 give 가 더 기본이에요. 'PT하다'는 콩글리시.");
  D(V, "give someone a hard time", '숙어', "~를 힘들게 하다, 놀리다·괴롭히다", "Stop giving him a hard time. | My boss is giving me a hard time.");
  D(V, "give it your all", '숙어', "온 힘을 다하다", "Whatever happens, give it your all.");
  D(V, "give birth", '숙어', "출산하다", "She gave birth to twins.");
})();
