// ===== Core: 한 주 손맛 시연판의 규칙 (브라우저와 Node 둘 다에서 돈다) =====
var Core = (function () {
  'use strict';

  // 생두 (가상 농장 + 가공). moist = 수분 %, dense = 밀도(0 낮음, 1 높음)
  var BEANS = [
    { id: 'cumbre', name: '라 쿰브레 워시드', from: '콜롬비아', moist: 11.0, dense: 1, acid: 6.5, sweet: 6.0, body: 5.0, bitter: 2.0, note: '붉은 사과, 캐러멜' },
    { id: 'sol', name: '솔 나센치 내추럴', from: '브라질', moist: 10.4, dense: 0, acid: 4.0, sweet: 6.8, body: 6.5, bitter: 2.4, note: '땅콩, 밀크초콜릿' },
    { id: 'haru', name: '하루 워시드', from: '에티오피아', moist: 10.8, dense: 1, acid: 8.0, sweet: 6.0, body: 4.0, bitter: 1.5, note: '자스민, 레몬' }
  ];

  // 하루하루: 날씨와 주문
  var DAYS = [
    { id: 'mon', label: '월요일', weather: 'clear', wName: '맑음', wLine: '창밖이 맑아요. 습도도 보통이에요.',
      cust: { name: '골목 끝 동네 카페', who: '미정 사장님', want: '라떼에 넣을 단 원두요.', conds: [{ k: 'sweet', op: '>=', v: 7.3 }, { k: 'bitter', op: '<=', v: 3.0 }] } },
    { id: 'tue', label: '화요일', weather: 'rain', wName: '비', wLine: '밤새 비가 왔어요. 창고 생두가 눅눅해졌어요.',
      cust: { name: '언덕 위 스페셜티 카페', who: '도윤 바리스타', want: '핸드드립으로 낼, 밝은데 달기도 한 원두요.', conds: [{ k: 'acid', op: '>=', v: 7.6 }, { k: 'sweet', op: '>=', v: 7.3 }] } },
    { id: 'wed', label: '수요일', weather: 'hot', wName: '더움', wLine: '아침부터 더워요. 로스팅실이 금방 달아올라요.',
      cust: { name: '역 앞 콜드브루 가게', who: '하나 사장님', want: '찬물에 오래 우려도 묵직하고, 쓰지는 않은 원두요.', conds: [{ k: 'body', op: '>=', v: 7.4 }, { k: 'bitter', op: '<=', v: 4.2 }] } }
  ];

  // 장비: 각각 "어느 단계에서 배치의 무엇을 바꾸나" 한 줄 (docs/design-principle.md)
  var GEAR = [
    { id: 'dehum', name: '창고 제습기', stage: '보관', line: '비 오는 날 생두가 물을 덜 먹어요 (수분 증가 1.2%p → 0.3%p).', art: 'dehum' },
    { id: 'cyclone', name: '새 사이클론', stage: '로스팅', line: '연기가 잘 빠지고, 바람을 열어도 덜 식어요.', art: 'cyclone' },
    { id: 'tray', name: '큰 쿨링 트레이', stage: '식히기', line: '배출 뒤 빨리 식어서 쓴맛 −0.4, 산미 +0.3.', art: 'tray' }
  ];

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
      t: 0, bt: R.startBT, ror: R.startRoR, smoke: 0, scorch: 0, flick: 0, baked: 0,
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
    s.t += dt;

    // 그을림: 낮은 온도에서 센 불
    if (h === 5 && s.bt < 125) { s.scorch += (b.dense ? 0.6 : 1) * dt / 30; if (s.scorch >= 1.5 && !s._scorchLog) { s._scorchLog = 1; s.log.push({ t: s.t, k: 'warn', text: '앗, 그을린 냄새가 나요. 초반 센 불이 생두 겉을 태웠어요.' }); } }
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
    function add(k, v, why) { if (Math.abs(v) < 0.05) return; c[k] += v; path.push({ k: k, v: r1(v), why: why }); }

    // 보관
    var extra = 0;
    if (s.moistWhy.length) { // 같은 손놀림, 젖지 않은 생두였다면 건조가 언제 끝났을까
      var base = newRoast(s.beanId, s.dayIdx, gear); base.moist = b.moist;
      for (var i = 1; i < s.hist.length && base.dryEnd === null; i++) step(base, s.hist[i].h, s.hist[i].a);
      if (base.dryEnd !== null && s.dryEnd !== null) extra = s.dryEnd - base.dryEnd;
    }
    s.moistWhy.forEach(function (w) {
      path.push({ k: null, v: 0, why: w.cause + (w.via ? ' (' + w.via + ')' : '') + ' → ' + w.text + ' → 건조 ' + fmt(dryT - 60) + (extra > 0 ? ' (마른 생두보다 ' + extra + '초 김)' : ' (거의 그대로)') });
    });
    if (day.weather === 'hot') path.push({ k: null, v: 0, why: '더운 로스팅실 → 온도가 평소보다 빨리 오름' });

    // 로스팅 정도
    add('acid', 1.2 - r * 3.6, '배출 ' + Math.round(s.bt) + '℃ → ' + (r < 0.35 ? '밝게 볶음' : r < 0.7 ? '중간으로 볶음' : '진하게 볶음'));
    add('sweet', 1.1 - Math.abs(r - 0.35) * 3, '배출 ' + Math.round(s.bt) + '℃ → 단맛 ' + (Math.abs(r - 0.35) < 0.15 ? '꼭지점 근처' : '꼭지점에서 멀어짐'));
    add('body', -0.8 + r * 3, '배출 ' + Math.round(s.bt) + '℃ → 바디');
    add('bitter', -0.5 + r * 4, '배출 ' + Math.round(s.bt) + '℃ → 쓴맛');
    // 마이야르 비율
    var mp = Math.round(mR * 100);
    if (mR >= 0.32 && mR <= 0.46) add('sweet', 0.6, '마이야르 ' + mp + '% → 갈변이 넉넉해 단맛이 붙음');
    else add('sweet', -0.5, (extra > 0 && mR < 0.32 ? '건조가 길어져 ' : '') + '마이야르 ' + mp + '% → ' + (mR < 0.32 ? '갈변이 짧아 단맛이 덜 붙음' : '갈변이 길어 단맛이 퍼짐'));
    if (extra > 0 && mR >= 0.32 && mR <= 0.46) path[path.length - 1].why = '건조가 길었지만 ' + path[path.length - 1].why;
    // 디벨롭
    var dp = Math.round(devR * 100);
    if (dev < 45) { add('sweet', -1.0, '디벨롭 ' + dev + '초 → 덜 익어 풋내'); add('acid', 0.4, '디벨롭이 짧아 신맛이 날카로움'); }
    else {
      add('body', devR * 4, '디벨롭 ' + dp + '% → 바디가 붙음');
      if (devR > 0.22) add('acid', -(devR - 0.22) * 10, '디벨롭 ' + dp + '% → 오래 끌어 산미가 죽음');
    }
    if (s.baked) add('sweet', -0.8, '크랙 뒤 온도가 멈춤 → 맛이 납작해짐');
    if (s.flick >= 2) add('bitter', 0.4, '크랙 뒤 온도가 다시 치솟음 → 끝맛 텁텁');
    if (s.scorch >= 1.5) add('bitter', 0.6, '초반 센 불 → 겉이 그을림');
    if (s.smoke > 5) add('bitter', r1((s.smoke - 5) * 0.3), '연기 ' + Math.round(s.smoke) + '/10 → 스모키한 쓴맛');
    if (s.burnt) add('bitter', 1.5, '너무 오래 볶음 → 탄 맛');
    // 식히기
    if (has(gear, 'tray')) { add('bitter', -0.4, '큰 쿨링 트레이 → 빨리 식어 쓴맛이 덜 남음'); add('acid', 0.3, '큰 쿨링 트레이 → 산미가 살아남음'); }

    Object.keys(c).forEach(function (k) { c[k] = r1(clamp(c[k], 0, 10)); });
    return { cup: c, path: path, devR: devR, mR: mR, dev: dev, total: total, dropT: Math.round(s.bt) };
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

  return { BEANS: BEANS, DAYS: DAYS, GEAR: GEAR, R: R, bean: bean, newRoast: newRoast, step: step, canDrop: canDrop, drop: drop, cup: cup, judge: judge, phaseOf: phaseOf, fmt: fmt, beanColor: beanColor, moistureOf: moistureOf };
})();
if (typeof module !== 'undefined') module.exports = Core;
