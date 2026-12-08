// ===== Core: 한 주 손맛 시연판의 규칙 (브라우저와 Node 둘 다에서 돈다) =====
var Core = (function () {
  'use strict';

  // 생두 (가상 농장 + 가공). moist = 수분 %, dense = 밀도(0 낮음, 1 높음)
  var BEANS = [
    { id: 'cumbre', name: '라 쿰브레 워시드', from: '콜롬비아', moist: 11.0, dense: 1, acid: 6.5, sweet: 6.0, body: 5.0, bitter: 2.0, note: '붉은 사과, 캐러멜',
      look: { col: [96, 138, 118], size: 1.0, even: 0.9, defects: 1, kind: 'washed', quakers: 1 }, tags: { eye: ['큰 콩', '고름'], hand: ['단단함'], nose: ['사과·캐러멜'] }, eye: '청록빛이 도는 고른 콩. 가운데 홈이 곧게 나 있어요.', hand: '작은 돌처럼 단단하고 묵직해요.', handRule: '단단한 콩은 열을 천천히 먹어요 → 처음 불을 4~5로', noseRule: '사과·캐러멜 → 볶으면 단맛이 잘 나요', nose: '풋사과 껍질, 마른 풀.', dev: '붉은 사과, 캐러멜' },
    { id: 'sol', name: '솔 나센치 내추럴', from: '브라질', moist: 10.4, dense: 0, acid: 4.0, sweet: 6.8, body: 6.5, bitter: 2.4, note: '땅콩, 밀크초콜릿',
      look: { col: [150, 146, 92], size: 0.85, even: 0.55, defects: 3, kind: 'natural', quakers: 4 }, tags: { eye: ['작은 콩', '들쭉날쭉'], hand: ['무름'], nose: ['땅콩·초콜릿', '단내'] }, eye: '누르스름한 콩, 크기가 들쭉날쭉. 깨진 콩이 몇 개 보여요.', hand: '가볍고 손톱으로 누르면 들어갈 듯 물러요.', handRule: '무른 콩은 겉이 잘 타요 → 처음 2분은 불을 4 이하로', noseRule: '땅콩·초콜릿 → 바디가 묵직하고 단 쪽이에요', nose: '건초, 땅콩 껍질, 말린 과일.', dev: '땅콩, 밀크초콜릿' },
    { id: 'haru', name: '하루 워시드', from: '에티오피아', moist: 10.8, dense: 1, acid: 8.0, sweet: 6.0, body: 4.0, bitter: 1.5, note: '자스민, 레몬',
      look: { col: [124, 158, 116], size: 0.72, even: 0.85, defects: 0, kind: 'washed', long: 1, quakers: 0 }, tags: { eye: ['작은 콩', '고름'], hand: ['단단함'], nose: ['꽃·레몬'] }, eye: '작고 길쭉한 연둣빛 콩. 고르고 깨끗해요.', hand: '작은데 단단하고 매끈해요.', handRule: '단단한 콩은 열을 천천히 먹어요 → 처음 불을 4~5로', noseRule: '꽃·레몬 → 밝은 산미가 강한 콩이에요', nose: '마른 꽃잎, 레몬 껍질.', dev: '자스민, 레몬, 꿀' },
    // 로트 B: 하루 워시드와 같은 농장·같은 콩. 다른 건 가공(내추럴) 하나 → 첫 불에 잘 그을림 (docs/plans/2026-12-08-green-bean-lot.md 3장)
    { id: 'haru_n', name: '하루 내추럴', from: '에티오피아', moist: 10.8, dense: 1, acid: 8.0, sweet: 6.0, body: 4.0, bitter: 1.5, note: '자스민, 레몬',
      look: { col: [150, 150, 104], size: 0.72, even: 0.85, defects: 0, kind: 'natural', long: 1, quakers: 0 }, tags: { eye: ['작은 콩', '고름'], hand: ['단단함'], nose: ['꽃·베리', '단내'] }, eye: '하루 워시드와 같은 농장의 콩. 작고 길쭉한데 빛이 조금 누르스름해요.', hand: '작은데 단단하고 매끈해요.', handRule: '단단한 콩은 열을 천천히 먹어요 → 처음 불을 4~5로', noseRule: '꽃·베리 → 밝은 산미가 강한 콩이에요', nose: '마른 꽃잎, 말린 베리. 꿀처럼 단내가 훅 올라와요.', dev: '자스민, 레몬, 꿀' }
  ];

  // 하루하루: 날씨와 주문
  var DAYS = [
    { id: 'mon', label: '월요일', weather: 'clear', wName: '맑음', wLine: '창밖이 맑아요. 습도도 보통이에요.',
      target: { from: 203, to: 208, dmin: 45, dmax: 90, read: ['"초콜릿처럼 달게" → 밀크초콜릿색(203~208℃)에서 빼기', '"쓰면 안 돼요" → 진한 갈색까지 가지 않기', '단맛은 크랙 뒤 45~90초에 가장 좋아요'] },
      cust: { name: '골목 끝 동네 카페', who: '미정 사장님', want: '우유랑 섞었을 때 초콜릿처럼 달았으면 해요. 쓰면 손님들이 설탕을 찾거든요.', conds: [{ k: 'sweet', op: '>=', v: 7.2 }, { k: 'bitter', op: '<=', v: 3.0 }] } },
    { id: 'tue', label: '화요일', weather: 'rain', wName: '비', wLine: '밤새 비가 왔어요. 창고 생두가 눅눅해졌어요.', wRule: '눅눅한 생두는 물 빼는 데 30초~1분 더 걸려요 → 노랗게 될 때까지 불을 한 칸 세게',
      target: { from: 202, to: 208, dmin: 45, dmax: 90, read: ['"레몬처럼 산뜻" → 산미가 강한 생두로, 밝게(202~208℃)', '"시기만 하면 안 돼요" → 크랙 뒤 45초는 넘기기. 너무 짧으면 풋내', '"단맛이 받쳐 줘야" → 크랙 뒤 90초 안에서'] },
      cust: { name: '언덕 위 스페셜티 카페', who: '도윤 바리스타', want: '핸드드립으로 낼 거예요. 레몬처럼 산뜻했으면 좋겠는데, 시기만 하면 안 돼요. 단맛이 받쳐 줘야 해요.', conds: [{ k: 'acid', op: '>=', v: 7.6 }, { k: 'sweet', op: '>=', v: 7.3 }] } },
    { id: 'wed', label: '수요일', weather: 'hot', wName: '더움', wLine: '아침부터 더워요. 로스팅실이 금방 달아올라요.', wRule: '더우면 온도가 빨리 올라요 → 평소보다 불을 한 칸 약하게',
      target: { from: 206, to: 211, dmin: 120, dmax: 240, read: ['"묵직하게" → 바디가 강한 생두로, 크랙 뒤 2분 넘게 끌기', '"탄 맛은 질색" → 진한 갈색(206~211℃)에서 멈추기, 연기는 바람으로 빼기'] },
      cust: { name: '역 앞 콜드브루 가게', who: '하나 사장님', want: '얼음이 녹아도 묵직하게 남는 맛이요. 대신 탄 맛은 질색이에요.', conds: [{ k: 'body', op: '>=', v: 7.4 }, { k: 'bitter', op: '<=', v: 4.2 }] } }
  ];

  // 장비: 각각 "어느 단계에서 배치의 무엇을 바꾸나" 한 줄 (docs/design-principle.md)
  var GEAR = [
    { id: 'dehum', name: '창고 제습기', stage: '보관', line: '비 오는 날 생두가 물을 덜 먹어요 (수분 증가 1.2%p → 0.3%p).', art: 'dehum' },
    { id: 'cyclone', name: '새 사이클론', stage: '로스팅', line: '연기가 잘 빠지고, 바람을 열어도 덜 식어요.', art: 'cyclone' },
    { id: 'tray', name: '큰 쿨링 트레이', stage: '식히기', line: '배출 뒤 빨리 식어서 쓴맛 −0.4, 산미 +0.3.', art: 'tray' }
  ];

  var IN_OK = 197, MIX_LO = 195, MIX_HI = 216; // 속 온도 기준, 섞인 콩의 덜 익음·탐 기준 (bands.js로 잼)
  var R = { dt: 5, startBT: 92, startRoR: 14, yellow: 150, fc: 196, maxT: 1020, burn: 232, pay: 60, beanCost: 10, rent: 150, startCash: 30 };

  function bean(id) { for (var i = 0; i < BEANS.length; i++) if (BEANS[i].id === id) return BEANS[i]; return null; }
  function has(gear, id) { return gear.indexOf(id) >= 0; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function r1(v) { return Math.round(v * 10) / 10; }

  // 오늘 이 생두의 실제 수분 (보관 단계)
  function moistureOf(b, day, gear) {
    var m = b.moist, why = [];
    if (day.weather === 'rain') {
      var add = has(gear, 'dehum') ? 0.3 : 1.2;
      m += add;
      why.push({ cause: '비', via: has(gear, 'dehum') ? '창고 제습기' : null, text: '생두 수분 +' + add + '%p' });
    }
    return { v: r1(m), why: why };
  }

  function newRoast(beanId, dayIdx, gear) {
    var b = bean(beanId), day = DAYS[dayIdx], mo = moistureOf(b, day, gear);
    return {
      beanId: beanId, dayIdx: dayIdx, gear: gear.slice(), moist: mo.v, moistWhy: mo.why,
      t: 0, bt: R.startBT, it: R.startBT, ror: R.startRoR, smoke: 0, scorch: 0, sugar: 0, flick: 0, baked: 0, quakersLeft: 0, quakersPicked: 0, goodPicked: 0,
      dryEnd: null, fcAt: null, done: false, burnt: false,
      hist: [{ t: 0, bt: R.startBT, ror: R.startRoR, h: 4, a: 1 }], log: []
    };
  }

  function phaseOf(s) {
    if (s.fcAt !== null) return 'dev';
    if (s.bt >= R.yellow) return 'maillard';
    return 'dry';
  }

  // dt초(게임 시간) 진행. 실제로는 1초에 5초씩 흘러 15분 로스팅이 3분 안에 끝난다. h = 화력 1~5, a = 바람 0 닫음, 1 반, 2 열림
  function step(s, h, a) {
    var dt = R.dt, k = 1 - Math.pow(0.5, dt / 30);
    if (s.done) return s;
    var b = bean(s.beanId), day = DAYS[s.dayIdx], cyc = has(s.gear, 'cyclone');
    var airCool = cyc ? 0.9 : 1.4;
    var wet = s.bt < R.yellow ? Math.max(0, s.moist - 10.5) * 3.0 : 0;
    var hot = day.weather === 'hot' ? 1.2 : 0;
    var target = 3.2 * h + 3 + hot - a * airCool - (s.bt - 90) * 0.055 - wet - b.dense * 1.0;
    if (s.fcAt !== null && s.t - s.fcAt < 60) target -= 2.2; // 1차 크랙 직후 잠깐 꺾임
    var prevRoR = s.ror;
    s.ror = s.ror + (target - s.ror) * k;
    s.bt = s.bt + s.ror * dt / 60;
    // 속 온도: 겉을 늦게 따라온다. 큰 콩일수록 늦다 (반감 시간 20~40초)
    s.it = s.it + (s.bt - s.it) * (1 - Math.pow(0.5, dt / lagOf(b)));
    s.t += dt;

    // 그을림: 낮은 온도에서 센 불
    if (h === 5 && s.bt < 125) { s.scorch += (b.dense ? 0.6 : 1) * dt / 30; if (s.scorch >= 1.5 && !s._scorchLog) { s._scorchLog = 1; s.log.push({ t: s.t, k: 'warn', text: '앗, 그을린 냄새가 나요. 초반 센 불이 생두 겉을 태웠어요.' }); } }
    // 단내 나는 콩(내추럴): 당이 많아 불 4에서도 가장자리가 그을린다
    if (b.look.kind === 'natural' && h >= 4 && s.bt < 125) { s.sugar += (h === 5 ? 1.5 : 1) * dt / 30; if (s.sugar >= 1.5 && !s._sugarLog) { s._sugarLog = 1; s.log.push({ t: s.t, k: 'warn', text: '콩 가장자리가 먼저 거뭇해져요. 단내가 눌은 냄새로 바뀌어요.' }); } }
    // 연기
    if (s.bt > 180) {
      var vent = a === 0 ? 1.0 : a === 1 ? 0.5 : 0.15;
      if (cyc) vent *= 0.5;
      s.smoke = clamp(s.smoke + ((s.bt - 180) / 18 * vent - 0.35) * dt / 30, 0, 10);
    }
    if (s.dryEnd === null && s.bt >= R.yellow) { s.dryEnd = s.t; s.log.push({ t: s.t, k: 'info', text: '생두가 노랗게 변했어요. 풀 냄새가 빵 굽는 냄새로 바뀌어요. 건조 끝.' }); }
    if (s.fcAt === null && s.bt >= R.fc) { s.fcAt = s.t; s.log.push({ t: s.t, k: 'crack', text: '탁… 타닥! 1차 크랙이에요. 이제부터는 숨을 세면서.' }); }
    if (s.fcAt !== null) {
      if (s.ror < 2.5 && !s.baked) { s.baked = 1; s.log.push({ t: s.t, k: 'warn', text: '온도가 거의 안 올라요. 이대로 끌면 맛이 납작해져요.' }); }
      if (s.t - s.fcAt >= 60 && s.ror > prevRoR + 0.6 * dt / 30) { s.flick += dt / 30; if (s.flick >= 2 && !s._flickLog) { s._flickLog = 1; }; if (s.flick >= 2 && s._flickLog === 1) { s._flickLog = 2; s.log.push({ t: s.t, k: 'warn', text: '크랙 뒤에 온도가 다시 치솟아요. 끝맛이 텁텁해질 수 있어요.' }); } }
    }
    if (s.smoke > 6 && !s._smokeLog) { s._smokeLog = 1; s.log.push({ t: s.t, k: 'warn', text: '연기가 드럼 안에 고여요. 바람을 열어 주세요.' }); }
    s.hist.push({ t: s.t, bt: s.bt, ror: s.ror, h: h, a: a });
    if (s.bt >= R.burn || s.t >= R.maxT) { s.burnt = s.bt >= R.burn; s.done = true; s.log.push({ t: s.t, k: 'warn', text: s.burnt ? '너무 갔어요. 기름이 배어 나와요. 자동으로 뺐어요.' : '시간이 너무 길어졌어요. 자동으로 뺐어요.' }); }
    return s;
  }

  function lagOf(b) { return 20 + Math.max(0, b.look.size - 0.7) * 65; }
  function spreadOf(b) { return (1 - b.look.even) * 14; }
  function big(b) { return b.look.size >= 0.95; }

  function canDrop(s) { return s.fcAt !== null && !s.done; }
  function drop(s) { s.done = true; return s; }

  function fmt(t) { var sec = 60 + Math.round(t); return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2); }

  // 컵 맛과 "배치가 지나온 길"
  function cup(s) {
    var b = bean(s.beanId), day = DAYS[s.dayIdx], gear = s.gear;
    var total = s.t + 60; // 투입부터 전환점까지 1분 포함
    var dryT = (s.dryEnd || s.t) + 60;
    var maill = (s.fcAt || s.t) - (s.dryEnd || s.t);
    var dev = s.fcAt === null ? 0 : s.t - s.fcAt;
    var devR = dev / total, mR = maill / total;
    var r = clamp((s.bt - 196) / 29, 0, 1);
    var c = { acid: b.acid, sweet: b.sweet, body: b.body, bitter: b.bitter };
    var path = [];
    function add(k, v, why, rule) { if (Math.abs(v) < 0.05) return; c[k] += v; path.push({ k: k, v: r1(v), why: why, rule: rule || null }); }

    // 보관
    var extra = 0;
    if (s.moistWhy.length) { // 같은 손놀림, 젖지 않은 생두였다면 건조가 언제 끝났을까
      var base = newRoast(s.beanId, s.dayIdx, gear); base.moist = b.moist;
      for (var i = 1; i < s.hist.length && base.dryEnd === null; i++) step(base, s.hist[i].h, s.hist[i].a);
      if (base.dryEnd !== null && s.dryEnd !== null) extra = s.dryEnd - base.dryEnd;
    }
    s.moistWhy.forEach(function (w) {
      path.push({ k: null, v: 0, rule: 'wet', why: w.cause + (w.via ? ' (' + w.via + ')' : '') + ' → ' + w.text + ' → 건조 ' + fmt(dryT - 60) + (extra > 0 ? ' (마른 생두보다 ' + extra + '초 김)' : ' (거의 그대로)') });
    });
    if (b.dense) path.push({ k: null, v: 0, rule: 'hard', why: '단단한 콩 → 노랗게 되기까지 ' + fmt((s.dryEnd || s.t)) + ' 걸림' });
    if (day.weather === 'hot') path.push({ k: null, v: 0, rule: 'hot', why: '더운 로스팅실 → 온도가 평소보다 빨리 오름' });

    // 로스팅 정도
    add('acid', 1.2 - r * 3.6, '배출 ' + Math.round(s.bt) + '℃ → ' + (r < 0.35 ? '밝게 볶음' : r < 0.7 ? '중간으로 볶음' : '진하게 볶음'), 'light');
    add('sweet', 1.1 - Math.abs(r - 0.35) * 3, '배출 ' + Math.round(s.bt) + '℃ → 단맛 ' + (Math.abs(r - 0.35) < 0.15 ? '꼭지점 근처' : '꼭지점에서 멀어짐'), 'sweetband');
    add('body', -0.8 + r * 3, '배출 ' + Math.round(s.bt) + '℃ → 바디', 'dark');
    add('bitter', -0.5 + r * 4, '배출 ' + Math.round(s.bt) + '℃ → 쓴맛', 'dark');
    // 마이야르 비율
    var mp = Math.round(mR * 100);
    if (mR >= 0.32 && mR <= 0.46) add('sweet', 0.6, '마이야르 ' + mp + '% → 갈변이 넉넉해 단맛이 붙음', 'sweetband');
    else add('sweet', -0.5, (extra > 0 && mR < 0.32 ? '건조가 길어져 ' : '') + '마이야르 ' + mp + '% → ' + (mR < 0.32 ? '갈변이 짧아 단맛이 덜 붙음' : '갈변이 길어 단맛이 퍼짐'), 'sweetband');
    if (extra > 0 && mR >= 0.32 && mR <= 0.46) path[path.length - 1].why = '건조가 길었지만 ' + path[path.length - 1].why;
    // 디벨롭
    var dp = Math.round(devR * 100);
    if (dev < 45) { add('sweet', -1.0, '디벨롭 ' + dev + '초 → 덜 익어 풋내', 'devshort'); add('acid', 0.4, '디벨롭이 짧아 신맛이 날카로움', 'devshort'); }
    else {
      add('body', devR * 4, '디벨롭 ' + dp + '% → 바디가 붙음', 'dark');
      if (devR > 0.22) add('acid', -(devR - 0.22) * 10, '디벨롭 ' + dp + '% → 오래 끌어 산미가 죽음', 'dark');
    }
    if (s.baked) add('sweet', -0.8, '크랙 뒤 온도가 멈춤 → 맛이 납작해짐', 'sweetband');
    if (s.flick >= 2) add('bitter', 0.4, '크랙 뒤 온도가 다시 치솟음 → 끝맛 텁텁', 'smoke');
    if (s.scorch >= 1.5) add('bitter', 0.6, (b.dense ? '초반 센 불(5)' : '무른 콩 + 초반 센 불') + ' → 겉이 그을림', 'soft');
    if (s.sugar >= 1.5) { add('bitter', 0.5, '단내 나는 콩 + 초반 불 4 이상 → 가장자리가 그을려 재·떫은맛', 'sugar'); add('sweet', -0.4, '가장자리가 그을려 단맛이 눌림', 'sugar'); }
    // 겉과 속
    var inner = Math.round(s.it), ib = bandName(s.it), ob = bandName(s.bt);
    if (big(b) && dev >= 45 && s.it < IN_OK) { add('sweet', -0.8, '겉은 ' + ob + '인데 속은 아직 ' + ib + ' → 속이 덜 익어 풀맛', 'big'); add('acid', 0.3, '속이 덜 익어 신맛이 날카로움', 'big'); }
    // 크기가 섞인 콩
    var sp = spreadOf(b);
    if (sp >= 4) {
      if (s.it - sp < MIX_LO) add('sweet', -0.5, '크기가 들쭉날쭉 → 큰 콩 몇 알이 덜 익음', 'mixed');
      if (s.bt + sp > MIX_HI) add('bitter', 0.5, '크기가 들쭉날쭉 → 작은 콩 몇 알이 먼저 탐', 'mixed');
    }
    // 식힘판에 남은 하얀 콩 (퀘이커)
    if (s.quakersLeft > 0) { var q = s.quakersLeft; add('sweet', -0.15 * q, '혼자 하얀 콩 ' + q + '알이 섞임 → 땅콩 껍질 맛', 'quaker'); add('body', -0.1 * q, '하얀 콩이 섞여 맛이 얇아짐', 'quaker'); }
    if (s.smoke > 5) add('bitter', r1((s.smoke - 5) * 0.3), '연기 ' + Math.round(s.smoke) + '/10 → 스모키한 쓴맛', 'smoke');
    if (s.burnt) add('bitter', 1.5, '너무 오래 볶음 → 탄 맛', 'dark');
    // 식히기
    if (has(gear, 'tray')) { add('bitter', -0.4, '큰 쿨링 트레이 → 빨리 식어 쓴맛이 덜 남음', 'gear'); add('acid', 0.3, '큰 쿨링 트레이 → 산미가 살아남음', 'gear'); }

    Object.keys(c).forEach(function (k) { c[k] = r1(clamp(c[k], 0, 10)); });
    return { cup: c, path: path, devR: devR, mR: mR, dev: dev, total: total, dropT: Math.round(s.bt), inner: inner, extra: extra };
  }

  function judge(dayIdx, c) {
    var conds = DAYS[dayIdx].cust.conds, ok = conds.map(function (q) { return q.op === '>=' ? c[q.k] >= q.v : c[q.k] <= q.v; });
    var n = ok.filter(Boolean).length;
    var mult = n === 2 ? 1.5 : n === 1 ? 1.0 : 0.4;
    return { ok: ok, n: n, pay: Math.round(R.pay * mult) };
  }

  // 원두 색 (온도에 따라)
  function beanColor(bt) {
    var stops = [[90, [128, 168, 104]], [150, [222, 196, 112]], [175, [176, 120, 60]], [196, [130, 78, 40]], [210, [96, 56, 30]], [225, [62, 36, 22]], [235, [30, 18, 12]]];
    for (var i = 1; i < stops.length; i++) if (bt <= stops[i][0]) {
      var a = stops[i - 1], b = stops[i], f = (bt - a[0]) / (b[0] - a[0]);
      return 'rgb(' + a[1].map(function (v, j) { return Math.round(v + (b[1][j] - v) * f); }).join(',') + ')';
    }
    return 'rgb(30,18,12)';
  }

  var BANDS = [[120, '연한 초록'], [150, '연노랑'], [170, '황갈색'], [196, '시나몬색'], [202, '연한 갈색'], [208, '밀크초콜릿색'], [213, '진한 갈색'], [220, '다크초콜릿색'], [999, '까맣고 번들거려요']];
  function bandName(bt) { for (var i = 0; i < BANDS.length; i++) if (bt < BANDS[i][0]) return BANDS[i][1]; }

  // 다음엔 이렇게: 맛을 행동으로 바꿔 준다
  function advice(s, res, dayIdx) {
    var t = DAYS[dayIdx].target, out = [], dev = s.fcAt === null ? 0 : s.t - s.fcAt, b = bean(s.beanId), j = judge(dayIdx, res.cup);
    if (j.n === 2) return ['이대로면 돼요. 노트에 남겨 두세요.'];
    if (res.dropT < t.from) out.push(res.dropT + '℃에서 뺐어요. 목표 색(' + t.from + '~' + t.to + '℃)보다 이르게 → 조금 더 기다렸다 빼기');
    else if (res.dropT > t.to) out.push(res.dropT + '℃에서 뺐어요. 목표 색(' + t.from + '~' + t.to + '℃)을 지나쳤어요 → 더 일찍 빼기');
    if (dev < t.dmin) out.push('크랙 뒤 ' + dev + '초 만에 뺐어요 → ' + t.dmin + '초는 넘기기. 크랙 뒤엔 불을 한 칸 내려 천천히 가면 색을 지나치지 않아요');
    else if (dev > t.dmax) out.push('크랙 뒤 ' + dev + '초나 끌었어요 → ' + t.dmax + '초 안에서 빼기');
    res.path.forEach(function (p) {
      if (p.rule === 'soft') out.push('초반 센 불에 겉이 탔어요 → 처음엔 불 4 이하');
      if (/스모키/.test(p.why)) out.push('연기가 고였어요 → 크랙 뒤엔 바람을 활짝');
      if (/갈변이 짧아/.test(p.why)) out.push('노랑에서 크랙까지가 너무 빨랐어요 → 노래진 뒤 불을 한 칸 내리기');
      if (/갈변이 길어/.test(p.why)) out.push('노랑에서 크랙까지가 너무 길었어요 → 노래진 뒤에도 불을 유지하기');
      if (/납작/.test(p.why)) out.push('크랙 뒤 온도가 멈췄어요 → 불을 너무 많이 내리지 않기');
      if (/속은 아직/.test(p.why) && p.rule === 'big') out.push('큰 콩은 속이 늦게 따라와요 → 크랙 뒤를 조금 더 길게, 또는 조금 더 진하게');
      if (/들쭉날쭉 → 큰/.test(p.why)) out.push('크기가 섞였어요 → 목표 색의 한가운데에서 빼기');
      if (/들쭉날쭉 → 작은/.test(p.why)) out.push('크기가 섞였어요 → 너무 진하게 가지 않기');
      if (/재·떫/.test(p.why)) out.push('단내 나는 콩은 첫 불에 잘 그을려요 → 노래지기 전엔 불 3 이하');
      if (/하얀 콩 \d/.test(p.why)) out.push('식힘판에서 혼자 하얀 콩을 골라내기');
    });
    var good = { 0: ['haru', 'cumbre', 'haru_n'], 1: ['haru', 'haru_n'], 2: ['sol'] }[dayIdx];
    if (good.indexOf(b.id) < 0) { var gb = bean(good[0]); out.push('이 주문엔 ' + gb.name + '이 더 맞을 수 있어요 (' + gb.noseRule + ')'); }
    return out.filter(function (x, i) { return out.indexOf(x) === i; }).slice(0, 3);
  }

  function senses(s) {
    var b = bean(s.beanId), bt = s.bt, dev = s.fcAt === null ? -1 : s.t - s.fcAt;
    var color = bandName(bt);
    var smell = bt < 120 ? '젖은 풀, 짚 냄새' : bt < 150 ? '고소한 건초 냄새' : bt < 172 ? '빵 굽는 냄새' : bt < 196 ? '캐러멜, 볶은 견과 냄새' : bt < 207 ? b.dev + ' 같은 향' : bt < 217 ? '다크초콜릿, 구운 견과' : '쌉쌀하게 그을린 냄새';
    if (s.smoke > 6) smell += '. 연기가 매캐해요';
    var sound = dev < 0 ? (bt > 185 ? '드럼 속이 조용해요… 곧 터질 것 같아요' : '드럼이 돌며 생두가 사락사락 쓸려요') : dev < 50 ? '탁… 타닥 타닥! 크랙이 한창이에요' : dev < 110 ? '크랙이 띄엄띄엄 잦아들어요' : bt > 220 ? '치직… 2차 크랙이 시작될 것 같아요' : '크랙이 거의 멎었어요';
    var smoke = s.smoke < 1 ? (bt > 170 ? '얇은 흰 김' : '김이 거의 없어요') : s.smoke < 4 ? '흰 연기가 조금' : s.smoke < 7 ? '연기가 짙어져요' : '회색 연기가 드럼에 고여요';
    return { color: color, smell: smell, sound: sound, smoke: smoke };
  }

  // 한 모금 마신 느낌 (숫자 대신 말)
  function taste(res) {
    var c = res.cup, w = [], flaw = [];
    w.push(c.sweet >= 7.3 ? '꿀처럼 달아요' : c.sweet >= 6.6 ? '은근히 달아요' : '단맛이 잘 안 느껴져요');
    w.push(c.acid >= 7.6 ? '레몬처럼 밝게 튀어요' : c.acid >= 5.5 ? '산뜻한 산미가 살짝 있어요' : c.acid >= 4.5 ? '산미는 차분해요' : '산미는 거의 없어요');
    w.push(c.body >= 7.4 ? '입안을 묵직하게 채워요' : c.body >= 5.5 ? '무게감은 적당해요' : '가볍고 물처럼 빠져요');
    w.push(c.bitter > 4.2 ? '끝이 쓰고 오래 남아요' : c.bitter > 3.0 ? '끝에 쌉쌀함이 조금 남아요' : '쓴맛 없이 깔끔하게 끝나요');
    res.path.forEach(function (p) {
      if (/풋내/.test(p.why)) flaw.push('풋풋한 풀 냄새가 스쳐요');
      if (/텁텁/.test(p.why)) flaw.push('끝맛이 텁텁해요');
      if (/스모키/.test(p.why)) flaw.push('연기 냄새가 배었어요');
      if (p.rule === 'soft') flaw.push('어딘가 탄 맛이 나요');
      if (/납작/.test(p.why)) flaw.push('맛이 밋밋하게 납작해요');
      if (/탄 맛/.test(p.why)) flaw.push('탄 맛이 강해요');
      if (/재·떫/.test(p.why)) flaw.push('끝맛이 재처럼 떫어요');
      if (/속은 아직/.test(p.why)) flaw.push('속에서 풋풋한 풀맛이 올라와요');
      if (/들쭉날쭉 → 큰/.test(p.why)) flaw.push('덜 익은 콩이 섞인 듯 맛이 고르지 않아요');
      if (/들쭉날쭉 → 작은/.test(p.why)) flaw.push('탄 콩 몇 알이 섞인 맛이에요');
      if (/하얀 콩 \d/.test(p.why)) flaw.push('땅콩 껍질 같은 맛이 섞여요');
    });
    return { words: w, flaws: flaw.filter(function (x, i) { return flaw.indexOf(x) === i; }) };
  }

  // 발견할 규칙: riddle = 스승님 메모(수수께끼), found = 내가 알아낸 말, hit = 이 배치에서 원인과 결과가 함께 보였나
  var LAWS = [
    { id: 'hard', riddle: '단단한 콩은 불을 늦게 알아챈다.', found: '단단한 콩은 익는 데 오래 걸려요 → 불을 세게(4~5).', hit: function (s, r) { return bean(s.beanId).dense && (s.dryEnd || 0) >= 330; } },
    { id: 'soft', riddle: '무른 콩은 첫 불에 데인다.', found: '무른 콩은 겉이 잘 타요 → 처음엔 불을 약하게(4 이하).', hit: function (s, r) { return s.scorch >= 1.5; } },
    { id: 'wet', riddle: '젖은 콩은 먼저 마르고서야 익는다.', found: '축축한 콩은 마르는 데 오래 걸려요 → 처음 불을 한 칸 세게.', hit: function (s, r) { return s.moistWhy.length > 0 && r.extra > 0; } },
    { id: 'hot', riddle: '더운 날의 불은 한 칸 더 크게 들린다.', found: '더운 날엔 빨리 익어요 → 불을 한 칸 약하게.', hit: function (s, r) { return DAYS[s.dayIdx].weather === 'hot'; } },
    { id: 'devshort', riddle: '탁 소리에 바로 문을 열면 콩은 아직 덜 깼다.', found: '크랙 나자마자 빼면 풀 냄새가 나요 → 조금 기다렸다 빼기.', hit: function (s, r) { return r.dev < 45; } },
    { id: 'light', riddle: '일찍 꺼낸 콩은 레몬을 남긴다.', found: '일찍(밝게) 빼면 상큼해요.', hit: function (s, r) { return r.dropT <= 204; } },
    { id: 'sweetband', riddle: '단맛은 우유 섞은 초콜릿 빛에서 가장 크다.', found: '밀크초콜릿색에서 빼면 가장 달아요.', hit: function (s, r) { return r.dropT >= 203 && r.dropT <= 208 && r.cup.sweet >= 7; } },
    { id: 'dark', riddle: '오래 머문 콩은 무거워지고, 무거운 것은 쓰다.', found: '늦게(진하게) 빼면 묵직해지지만 쓴맛도 따라와요.', hit: function (s, r) { return r.dropT >= 211; } },
    { id: 'smoke', riddle: '숨 막힌 드럼은 쓴 연기를 삼킨다.', found: '연기가 차면 쓴맛이 배요 → 바람을 열기.', hit: function (s, r) { return s.smoke > 5; } },
    // 2026-12-08 생두 단서 (docs/plans/2026-12-08-green-bean-lot.md 2장)
    { id: 'big', riddle: '큰 콩은 속이 늦게 따라온다.', found: '큰 콩은 겉이 익어도 속이 덜 익어요 → 크랙 뒤를 조금 더 길게.', hit: function (s, r) { return r.path.some(function (p) { return p.rule === 'big'; }); } },
    { id: 'mixed', riddle: '섞인 콩은 같이 익지 않는다.', found: '크기가 들쭉날쭉하면 덜 익은 콩과 탄 콩이 같이 나와요 → 목표 색의 한가운데에서 빼기.', hit: function (s, r) { return r.path.some(function (p) { return p.rule === 'mixed'; }); } },
    { id: 'sugar', riddle: '단내 나는 콩은 첫 불에 잘 그을린다.', found: '단내 나는 콩(내추럴)은 겉이 잘 타요 → 노래지기 전엔 불 3 이하.', hit: function (s, r) { return s.sugar >= 1.5; } },
    { id: 'quaker', riddle: '혼자 하얀 콩은 땅콩 맛을 낸다.', found: '볶은 뒤 혼자 하얀 콩은 덜 여문 콩이에요 → 식힘판에서 골라내기.', hit: function (s, r) { return s.quakersPicked > 0 && s.goodPicked <= 2; } }
  ];
  function discover(s, res, known) {
    var w = function (id) { return res.path.filter(function (p) { return p.rule === id; }).reduce(function (a, p) { return a + Math.abs(p.v); }, 0.05); };
    var hits = LAWS.filter(function (L) { return known.indexOf(L.id) < 0 && L.hit(s, res); }).map(function (L) { return L.id; });
    hits.sort(function (a, b) { return w(b) - w(a); });
    return hits.slice(0, 1); // 한 판에 하나만: 플레이어가 하나씩 찾게 (UX 검토 12-08)
  }

  return { lagOf: lagOf, spreadOf: spreadOf, LAWS: LAWS, discover: discover, bandName: bandName, advice: advice, senses: senses, taste: taste, BEANS: BEANS, DAYS: DAYS, GEAR: GEAR, R: R, bean: bean, newRoast: newRoast, step: step, canDrop: canDrop, drop: drop, cup: cup, judge: judge, phaseOf: phaseOf, fmt: fmt, beanColor: beanColor, moistureOf: moistureOf };
})();
if (typeof module !== 'undefined') module.exports = Core;
