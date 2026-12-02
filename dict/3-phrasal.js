'use strict';
// 📖 표현 사전 ③ — 꼭 아는 구동사 100
(function () {
  const D = (expr, meaning, ex, note, register) =>
    window.DICT.push({ cat: '구동사', expr, type: '구동사', meaning, example: (ex || '').split(' | ').join('\n'), note: note || '', register: register || '일상', mine: '' });

  // 하루 일과
  D('wake up', '잠에서 깨다', 'I woke up at 6 today.', 'get up 은 (깨서) 일어나다.');
  D('get up', '(자리·침대에서) 일어나다', 'I got up late and missed the bus.');
  D('sleep in', '늦잠 자다 (일부러)', 'I slept in on Sunday.', 'oversleep 은 실수로 늦잠.');
  D('stay up', '안 자고 깨어 있다', 'I stayed up all night watching dramas.');
  D('eat out', '외식하다', 'Let\'s eat out tonight.');
  D('dress up', '차려입다', 'You don\'t have to dress up. It\'s casual.');
  D('put on', '입다, 바르다, 켜다', 'Put on your jacket. | She put on some music.');
  D('take off', '벗다 / 이륙하다 / 잘되기 시작하다', 'Take off your shoes. | The plane took off. | Her career took off.');
  D('try on', '(옷을) 입어 보다', 'Can I try this on?');
  D('turn on / turn off', '켜다 / 끄다', 'Turn off the lights, please.');
  D('turn up / turn down', '(소리를) 키우다 / 줄이다 · 거절하다', 'Turn up the volume. | She turned down the offer.');
  D('warm up', '데우다 / 준비운동하다', 'Let me warm up the soup. | Warm up before running.');
  D('work out', '운동하다 / 잘 풀리다 / 해결하다', 'I work out three times a week. | Don\'t worry, it\'ll work out.');
  D('slow down', '속도를 줄이다, 천천히 하다', 'Slow down! You\'re driving too fast.');
  D('hurry up', '서두르다', 'Hurry up, we\'re late!');
  D('calm down', '진정하다', 'Calm down. It\'s not a big deal.');
  D('cheer up', '기운 내다', 'Cheer up! You\'ll do better next time.');
  D('chill out', '진정하다, 쉬다', 'Chill out, it\'s fine.', '', '구어');
  D('freak out', '기겁하다, 멘붕 오다', 'I freaked out when I lost my phone.', '', '구어');
  D('zone out', '멍 때리다', 'Sorry, I zoned out for a second.', '', '구어');

  // 사람·관계
  D('hang out', '같이 놀다, 어울리다', 'We hung out at the mall.');
  D('get along (with)', '~와 잘 지내다', 'I get along well with my coworkers.');
  D('break up (with)', '헤어지다', 'They broke up last month.');
  D('make up', '화해하다 / 지어내다 / 화장하다', 'They argued but made up. | He made up an excuse.');
  D('split up', '헤어지다, 갈라지다', 'The band split up in 2020.');
  D('ask out', '데이트 신청하다', 'He asked her out.');
  D('show up', '나타나다, 오다', 'He didn\'t show up to the meeting.');
  D('show off', '자랑하다, 과시하다', 'Stop showing off!');
  D('look up to', '존경하다', 'I really look up to my mom.');
  D('look down on', '깔보다, 무시하다', 'Don\'t look down on others.');
  D('take after', '(부모를) 닮다', 'She takes after her father.');
  D('count on', '믿다, 의지하다', 'You can count on me.');
  D('let down', '실망시키다', 'I don\'t want to let you down.');
  D('catch up', '따라잡다 / 밀린 이야기를 하다', 'Let\'s grab coffee and catch up!');
  D('keep up (with)', '(뒤처지지 않고) 따라가다', 'It\'s hard to keep up with the news.');
  D('run into', '우연히 만나다', 'I ran into my old teacher today.');
  D('come over', '(집에) 놀러 오다', 'Do you want to come over tonight?');
  D('drop by', '잠깐 들르다', 'I\'ll drop by your office later.');
  D('pick up', '데리러 가다 / 줍다 / (전화를) 받다 / 배우게 되다', 'I\'ll pick you up at 7. | Pick up the phone! | I picked up some Spanish.');
  D('drop off', '내려 주다, 갖다 놓다', 'Can you drop me off at the station?');

  // 일·공부
  D('figure out', '알아내다, 이해하다', 'I can\'t figure out how this works.');
  D('find out', '(사실을) 알게 되다', 'I found out she was moving.');
  D('look up', '(사전·인터넷에서) 찾아보다', 'Look up the word in the dictionary.');
  D('look into', '조사하다, 알아보다', 'I\'ll look into the problem.');
  D('look for', '찾다 (찾는 중)', 'I\'m looking for my keys.');
  D('look after', '돌보다', 'Can you look after my cat this weekend?');
  D('look forward to', '고대하다 (+ 명사/~ing)', 'I\'m looking forward to seeing you.', 'to 뒤에 동사원형이 아니라 ~ing!');
  D('look out', '조심하다', 'Look out! A car!');
  D('fill out / fill in', '(서류를) 작성하다 / (빈칸을) 채우다', 'Please fill out this form.');
  D('hand in', '제출하다', 'Hand in your homework by Friday.');
  D('go over', '검토하다, 살펴보다', 'Let\'s go over the plan again.');
  D('go through', '겪다 / 꼼꼼히 살펴보다', 'She\'s going through a hard time.');
  D('work on', '~에 공을 들이다, 작업하다', 'I\'m working on my English.');
  D('set up', '설치하다, 준비하다, 만들다', 'Can you help me set up my new laptop?');
  D('sign up (for)', '등록하다, 가입하다', 'I signed up for a yoga class.');
  D('log in / log out', '로그인 / 로그아웃하다', 'I can\'t log in to my account.');
  D('back up', '백업하다 / 지지하다', 'Back up your files. | My friends backed me up.');
  D('sort out', '정리하다, 해결하다', 'Let me sort out the schedule.');
  D('come up with', '(생각을) 떠올리다, 내놓다', 'She came up with a great idea.');
  D('bring up', '(화제를) 꺼내다 / 키우다', 'Don\'t bring up the topic again. | I was brought up in Busan.');
  D('point out', '지적하다', 'Thanks for pointing out the mistake.');
  D('think over', '곰곰이 생각해 보다', 'Let me think it over.');
  D('carry on', '계속하다', 'Sorry to interrupt. Carry on.');
  D('go on', '계속하다 / 일어나다', 'Go on, I\'m listening. | What\'s going on?');
  D('end up', '결국 ~하게 되다', 'We ended up staying home.');
  D('turn out', '~로 드러나다, 결과가 ~이다', 'It turned out to be a great day.');
  D('step down', '(자리에서) 물러나다', 'The CEO stepped down.', '', '격식');
  D('take over', '인수하다, 맡다', 'I\'ll take over from here.');
  D('take up', '(취미를) 시작하다 / (공간·시간을) 차지하다', 'I took up tennis. | This sofa takes up too much space.');
  D('give up', '포기하다 / 끊다', 'Don\'t give up! | I gave up coffee.');
  D('put off', '미루다', 'Stop putting off your homework.');
  D('call off', '취소하다', 'The game was called off because of rain.');
  D('call back', '다시 전화하다', 'Can I call you back later?');
  D('hang up', '전화를 끊다', 'Don\'t hang up!');
  D('hold on', '잠깐 기다리다', 'Hold on, let me check.');
  D('fall through', '(계획이) 무산되다', 'Our trip plans fell through.');
  D('fall apart', '부서지다, 무너지다', 'My old shoes are falling apart.');
  D('break down', '고장 나다 / 무너지다(감정)', 'My car broke down on the highway.');
  D('mess up', '망치다, 실수하다', 'I totally messed up the interview.', '', '구어');
  D('deal with', '처리하다, 대처하다', 'I\'ll deal with it tomorrow.');
  D('put up with', '참다', 'I can\'t put up with the noise anymore.');
  D('get over', '극복하다, 회복하다', 'It took me months to get over the breakup.');
  D('get through', '(힘든 일을) 견뎌 내다 / 통화가 되다', 'We\'ll get through this together.');
  D('get rid of', '없애다, 버리다', 'I need to get rid of old clothes.');
  D('run out of', '~이 다 떨어지다', 'We ran out of milk.');
  D('cut down on', '줄이다', 'I\'m trying to cut down on sugar.');
  D('make up for', '만회하다, 보상하다', 'Let me buy you lunch to make up for it.');

  // 장소·이동
  D('get in / get out (of)', '(차에) 타다 / 내리다', 'Get in the car!', '택시·차는 get in/out, 버스·기차·비행기는 get on/off.');
  D('get on / get off', '(버스·지하철에) 타다 / 내리다', 'Get off at the next stop.');
  D('check in / check out', '체크인 / 체크아웃하다 · 확인해 보다', 'We checked in at 3. | Check out this video!');
  D('go out', '외출하다 / 사귀다', 'Do you want to go out tonight? | They\'re going out.');
  D('go off', '(알람이) 울리다 / 폭발하다', 'My alarm didn\'t go off!');
  D('set off', '출발하다', 'We set off early in the morning.');
  D('pull over', '(차를) 길가에 세우다', 'Can you pull over here?');
  D('move in / move out', '이사 들어오다 / 나가다', 'We moved in last week.');
  D('come back', '돌아오다', 'When are you coming back?');
  D('go ahead', '(먼저) 하세요, 진행하다', '– Can I sit here? – Sure, go ahead.');
  D('move on', '(다음으로) 넘어가다, 잊고 나아가다', 'Let\'s move on to the next topic. | It\'s time to move on.');
  D('pass out', '기절하다 / 나눠 주다', 'He passed out from the heat.');

  // 물건
  D('throw away', '버리다', 'Don\'t throw away the receipt.');
  D('put away', '치우다, 제자리에 두다', 'Put away your toys.');
  D('pay back', '(돈을) 갚다', 'I\'ll pay you back tomorrow.');
  D('give back', '돌려주다', 'Give me back my phone!');
  D('try out', '시험 삼아 써 보다', 'I want to try out the new app.');
  D('wear out', '닳다 / 지치게 하다', 'My shoes wore out. | I\'m worn out.');
  D('blow up', '폭발하다 / 화를 터뜨리다 / 갑자기 유명해지다', 'Her video blew up overnight.');
  D('catch on', '유행하다 / 이해하다', 'The trend caught on fast.');
  D('come down with', '(병에) 걸리다', 'I think I\'m coming down with a cold.');
})();
