// ===== UI: 한 화면에 할 일 하나 =====
(function () {
  'use strict';
  var C = Core, app = document.getElementById('app'), bar = document.getElementById('bar');
  var S;
  var K = { acid: '산미', sweet: '단맛', body: '바디', bitter: '쓴맛' };
  var HEAT = ['', '아주 약하게', '약하게', '보통', '세게', '아주 세게'];
  var AIR = ['닫음', '반쯤', '활짝'];

  var GLOSS = {
    '화력': '드럼 아래 불의 세기. 올리면 원두 온도가 빨리 오르지만, 바로 따라오지 않고 한두 칸 뒤에 반응해요.',
    '바람': '드럼 안 공기를 빼는 정도(댐퍼). 열면 연기와 채프가 빠지고 온도가 조금 덜 올라요. 닫으면 열이 차지만 연기가 고여요.',
    'RoR': '1분에 원두 온도가 몇 도 오르는지. 크랙이 가까울수록 천천히 줄어드는 게 보통이에요. 크랙 뒤 갑자기 0 가까이 떨어지거나 다시 치솟으면 맛이 망가져요.',
    '건조': '생두 속 물을 빼는 단계. 초록에서 노랑으로 변할 때(약 150℃)까지. 생두가 눅눅하면 길어져요.',
    '마이야르': '노랗게 된 뒤 1차 크랙까지, 갈변하며 단맛과 고소함이 만들어지는 단계. 전체 시간의 3분의 1 남짓이면 단맛이 잘 붙어요.',
    '1차 크랙': '원두 속 수증기가 터지며 "탁, 타닥" 소리가 나는 순간(약 196℃). 여기서부터 배출할 수 있어요.',
    '디벨롭': '1차 크랙부터 배출까지. 짧으면 밝고 풋내가 날 수 있고, 길면 바디가 붙는 대신 산미가 죽어요.',
    '배출': '드럼 문을 열어 원두를 쿨링 트레이로 쏟는 것. 이때 온도가 볶음 정도를 정해요.',
    '수분': '생두가 머금은 물. 보통 10~12%. 비 오는 날 창고에서 물을 먹으면 건조가 길어져요.',
    '밀도': '생두가 얼마나 단단한지. 높은 곳에서 자란 단단한 생두는 열을 천천히 받아요.',
    '배치가 지나온 길': '이 원두가 창고에서 컵까지 오면서 무엇 때문에 어떤 맛이 바뀌었는지 이은 줄이에요.'
  };
  function tm(w) { return '<button type="button" class="term" data-act="term" data-id="' + w + '">' + w + '</button>'; }

  function fresh() {
    S = { screen: 'intro', day: 0, cash: C.R.startCash, gear: [], happy: 0, results: [], roast: null, beanId: null, h: 4, a: 1, res: null };
  }
  fresh();

  function won(v) { return v + '만 원'; }

  function renderBar() {
    var d = C.DAYS[S.day];
    bar.innerHTML = '<b>' + (S.screen === 'end' || S.screen === 'intro' ? '금요일 마감' : d.label) + '</b>' +
      '<span>현금 <b>' + won(S.cash) + '</b></span><span class="pill">금요일 임대료 ' + won(C.R.rent) + '</span>' +
      '<span class="pill">기뻐한 단골 ' + S.happy + '/3</span>';
    if (S.screen === 'intro') bar.innerHTML = '<b>스승의 로스터리</b><span class="sp"></span><span class="pill">한 주 손맛 시연판</span>';
  }

  function render() {
    renderBar();
    var f = { intro: intro, day: day, roast: roast, result: result, gear: gearScreen, end: end }[S.screen];
    app.innerHTML = f();
    if (S.screen === 'roast') drawGraph();
    window.scrollTo(0, 0);
  }

  // ---------- 화면들 ----------
  function intro() {
    Scene.set({ time: 'day', weather: 'clear', roasting: false, smoke: 0, gear: [], guest: false });
    return '<p class="kicker">월요일 아침</p><h1>스승님의 작은 로스터리</h1>' +
      '<p>스승님이 남긴 로스터 한 대, 생두 자루 몇 개, 그리고 창고에서 자는 고양이.</p>' +
      '<p>이번 주는 단골 세 곳이 하루에 한 곳씩 원두를 부탁해요. 직접 불을 만지면서 볶아 보세요.</p>' +
      '<div class="card"><b>이번 주 목표</b><p>금요일 마감까지 임대료 <b>' + won(C.R.rent) + '</b> 모으기<br>단골 셋 중 <b>둘</b> 이상 기쁘게 하기</p>' +
      '<p class="small muted">지금 현금 ' + won(C.R.startCash) + '. 원두 한 배치에 생두 값 ' + won(C.R.beanCost) + '.</p></div>' +
      '<p class="small muted">밑줄 친 말은 눌러 보면 뜻이 나와요.</p>' +
      '<div class="sticky"><button class="btn" data-act="start">가게 문 열기</button></div>';
  }

  function condText(q) { return K[q.k] + ' ' + q.v + (q.op === '>=' ? ' 이상' : ' 이하'); }

  function day() {
    var d = C.DAYS[S.day];
    Scene.set({ time: 'day', weather: d.weather, roasting: false, smoke: 0, gear: S.gear, guest: false });
    var beans = C.BEANS.map(function (b) {
      var mo = C.moistureOf(b, d, S.gear);
      var wet = mo.v > b.moist ? ' <span class="chip no">비 때문에 ' + mo.v + '%</span>' : '';
      return '<button class="choice" data-act="bean" data-id="' + b.id + '"><b>' + b.name + '</b> <span class="muted small">' + b.from + '</span>' +
        '<div class="small">' + tm('수분') + ' ' + b.moist + '%' + wet + ' · ' + tm('밀도') + ' ' + (b.dense ? '단단함' : '무름') + ' · 향 ' + b.note + '</div>' +
        '<div class="bars">' + ['acid', 'sweet', 'body', 'bitter'].map(function (k) { return '<span>' + K[k] + '</span><div class="track"><div class="fill" style="width:' + b[k] * 10 + '%;opacity:.55"></div></div><span>' + b[k] + '</span>'; }).join('') + '</div>' +
        '<div class="small muted">볶기 전 맛. 어떻게 볶느냐에 따라 크게 바뀌어요.</div></button>';
    }).join('');
    return '<p class="kicker">' + d.label + ' · ' + d.wName + '</p><h1>' + d.cust.name + '</h1>' +
      '<p class="muted">' + d.wLine + '</p>' +
      '<div class="card"><p class="quote">"' + d.cust.want + '"</p><p class="small">— ' + d.cust.who + '</p>' +
      '<p>' + d.cust.conds.map(function (q) { return '<span class="chip">' + condText(q) + '</span>'; }).join('') + '</p>' +
      '<p class="small muted">둘 다 맞추면 대금 ' + won(C.R.pay * 1.5) + ', 하나면 ' + won(C.R.pay) + ', 못 맞추면 ' + won(C.R.pay * 0.4) + '.</p></div>' +
      '<h2>어떤 생두로 볶을까요?</h2>' + beans;
  }

  function hintFor(s) {
    var ph = C.phaseOf(s), d = S.day;
    if (d === 0) {
      if (ph === 'dry') return tm('건조') + ' 중이에요. 생두 속 물을 빼는 시간. 화력 "세게", 바람 "반쯤"이 무난해요. 처음부터 "아주 세게"는 겉이 그을려요.';
      if (ph === 'maillard') return tm('마이야르') + ' 단계예요. 단맛이 만들어져요. 크랙이 가까워지면 화력을 한 칸 내려서 ' + tm('RoR') + '이 부드럽게 줄게 하세요.';
      return tm('1차 크랙') + '! 단 원두를 원하면 1분(2칸) 안팎 뒤에 ' + tm('배출') + '해 보세요. 너무 끌면 쓴맛이 올라와요.';
    }
    if (d === 1) return ph === 'dry' ? '생두가 젖어 있어서 ' + tm('건조') + '가 길어져요. 건조가 길면 ' + tm('마이야르') + '가 짧아져 단맛이 덜 붙어요.' : ph === 'maillard' ? '밝으면서 달게: 크랙 전까지는 꾸준히 올리세요.' : '밝게 내려면 크랙 뒤 짧게. 그래도 30초는 넘겨야 풋내가 안 나요.';
    return ph === 'dev' ? '묵직하게 하려면 크랙 뒤 길게. 연기가 고이면 쓴맛이 되니 ' + tm('바람') + '을 열어 두세요.' : '더운 날이라 온도가 빨리 올라요. 화력을 평소보다 한 칸 낮게 생각해 보세요.';
  }

  function roast() {
    var s = S.roast, b = C.bean(s.beanId), ph = C.phaseOf(s);
    Scene.set({ roasting: true, bt: s.bt, smoke: s.smoke });
    var cl = JSON.parse(JSON.stringify(s)); C.step(cl, S.h, S.a); var next = cl.bt;
    var last = s.log.slice(-2).map(function (l) { return '<div class="' + l.k + '">' + C.fmt(l.t) + ' · ' + l.text + '</div>'; }).join('') || '<div>' + C.fmt(0) + ' · 생두를 넣었어요. 온도가 바닥을 찍고 오르기 시작해요.</div>';
    var phBar = '<div class="phase"><div style="flex:9;background:#7f9a5a" class="' + (ph === 'dry' ? 'on' : '') + '">건조</div><div style="flex:10;background:#b07a3c" class="' + (ph === 'maillard' ? 'on' : '') + '">마이야르</div><div style="flex:4;background:#6a3a20" class="' + (ph === 'dev' ? 'on' : '') + '">디벨롭</div></div>';
    var seg = function (act, arr, cur, from) { var o = ''; for (var i = from; i < arr.length; i++) o += '<button data-act="' + act + '" data-id="' + i + '" aria-pressed="' + (i === cur) + '">' + (act === 'heat' ? i : arr[i]) + '</button>'; return o; };
    var dev = s.fcAt !== null ? s.t - s.fcAt : 0;
    return '<p class="kicker">' + C.DAYS[S.day].label + ' · ' + b.name + '</p><h2>로스터 앞에서</h2>' +
      '<div class="gauges">' +
      '<div class="g"><div class="l">시간</div><div class="v">' + C.fmt(s.t) + '</div><div class="s">한 칸 = 30초</div></div>' +
      '<div class="g"><div class="l">원두 온도</div><div class="v"><span class="swatch" style="background:' + C.beanColor(s.bt) + '"></span>' + Math.round(s.bt) + '℃</div><div class="s">이대로면 다음 칸 약 ' + Math.round(next) + '℃</div></div>' +
      '<div class="g"><div class="l">' + tm('RoR') + '</div><div class="v">' + s.ror.toFixed(1) + '</div><div class="s">℃/분</div></div>' +
      '<div class="g"><div class="l">연기</div><div class="v">' + Math.round(s.smoke) + '/10</div><div class="s">' + (s.fcAt !== null ? tm('디벨롭') + ' ' + dev * 30 + '초' : '생두 ' + tm('수분') + ' ' + s.moist + '%') + '</div></div>' +
      '</div>' + phBar +
      '<canvas class="graph" id="graph" width="640" height="200" aria-label="원두 온도와 RoR 그래프"></canvas>' +
      '<div class="log" aria-live="polite">' + last + '</div>' +
      '<div class="hint">' + hintFor(s) + '</div>' +
      '<div class="knobs"><span>' + tm('화력') + '</span><div class="seg">' + seg('heat', HEAT, S.h, 1) + '</div>' +
      '<span>' + tm('바람') + '</span><div class="seg">' + seg('air', AIR, S.a, 0) + '</div></div>' +
      '<p class="small muted">화력 ' + S.h + ' (' + HEAT[S.h] + ') · 바람 ' + AIR[S.a] + '. 바꾼 값은 다음 칸부터 적용돼요.</p>' +
      '<div class="row" style="margin:8px 0 16px"><button class="btn" data-act="tick">30초 볶기</button><button class="btn ghost" data-act="tick2">1분 볶기</button>' +
      '<button class="btn" data-act="drop" ' + (C.canDrop(s) ? '' : 'disabled') + '>' + (C.canDrop(s) ? '배출하기' : '배출 (크랙 뒤에)') + '</button></div>';
  }

  function drawGraph() {
    var cv = document.getElementById('graph'); if (!cv) return;
    var g = cv.getContext('2d'), w = cv.width, h = cv.height, s = S.roast, T = C.R.maxTicks;
    g.clearRect(0, 0, w, h);
    var X = function (t) { return 30 + t / T * (w - 40); }, Y = function (bt) { return h - 20 - (bt - 80) / 160 * (h - 30); }, Yr = function (r) { return h - 20 - r / 25 * (h - 30); };
    g.font = '18px sans-serif'; g.fillStyle = '#b8a48c';
    [100, 150, 196, 220].forEach(function (v) { g.fillRect(30, Y(v), w - 40, 1); g.fillText(v, 0, Y(v) + 5); });
    g.fillStyle = '#e9b872'; g.fillRect(X(0), Y(196) - 1, w - 40, 2);
    function line(arr, f, col, wd) { g.strokeStyle = col; g.lineWidth = wd; g.beginPath(); arr.forEach(function (p, i) { var x = X(p.t), y = f(p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }
    line(s.hist, function (p) { return Yr(p.ror); }, '#e0894a', 3);
    line(s.hist, function (p) { return Y(p.bt); }, '#7a4626', 4);
    if (s.fcAt !== null) { g.fillStyle = '#b5562f'; g.fillRect(X(s.fcAt) - 1, 10, 2, h - 30); g.fillText('크랙', X(s.fcAt) + 4, 26); }
    g.fillStyle = '#7a4626'; g.fillText('원두 온도', w - 110, 24); g.fillStyle = '#e0894a'; g.fillText('RoR', w - 110, 46);
  }

  function result() {
    var s = S.roast, res = S.res, d = C.DAYS[S.day], c = res.cup, j = S.judge;
    Scene.set({ roasting: false, smoke: 0 });
    var bars = ['acid', 'sweet', 'body', 'bitter'].map(function (k) {
      var q = d.cust.conds.filter(function (x) { return x.k === k; })[0];
      return '<span>' + K[k] + '</span><div class="track"><div class="fill" style="width:' + c[k] * 10 + '%"></div>' + (q ? '<div class="mark" style="left:' + q.v * 10 + '%"></div>' : '') + '</div><span>' + c[k] + '</span>';
    }).join('');
    var stage = function (w) { return /비|더운/.test(w) ? '보관 · 날씨' : /쿨링/.test(w) ? '식히기' : '로스팅'; };
    var path = '<ul class="path">' + res.path.map(function (p) {
      return '<li><span class="st">' + stage(p.why) + '</span>' + p.why + (p.k ? '<span class="d ' + (p.v > 0 === (p.k !== 'bitter') ? 'up' : 'dn') + '">' + K[p.k] + ' ' + (p.v > 0 ? '+' : '') + p.v + '</span>' : '') + '</li>';
    }).join('') + '</ul>';
    var react = j.n === 2 ? ['정말 좋아요. 다음 주에도 부탁해요!', '손님들이 벌써 물어봐요. 이 원두 뭐냐고.', '와, 이거예요. 딱 원하던 맛.'][S.day] : j.n === 1 ? '음, 나쁘진 않은데… 조금만 더 ' + d.cust.conds.filter(function (q, i) { return !j.ok[i]; }).map(condText).join(', ') + '이면 좋겠어요.' : '오늘 건 우리 가게랑은 좀 안 맞네요. 다음엔 기대할게요.';
    return '<p class="kicker">' + d.label + ' · ' + C.bean(s.beanId).name + ' · 배출 ' + res.dropT + '℃ · ' + C.fmt(s.t) + '</p><h2>' + (j.n === 2 ? '단골 얼굴이 밝아졌어요' : j.n === 1 ? '반쯤 맞았어요' : '이번엔 빗나갔어요') + '</h2>' +
      '<div class="card"><p class="quote">"' + react + '"</p>' +
      '<div class="bars">' + bars + '</div>' +
      '<p>' + d.cust.conds.map(function (q, i) { return '<span class="chip ' + (j.ok[i] ? 'ok' : 'no') + '">' + (j.ok[i] ? '✓ ' : '✗ ') + condText(q) + '</span>'; }).join('') + '</p>' +
      '<p class="small">대금 <b>' + won(j.pay) + '</b> − 생두 ' + won(C.R.beanCost) + ' = <b>' + won(j.pay - C.R.beanCost) + '</b> 남음</p></div>' +
      '<h2>' + tm('배치가 지나온 길') + '</h2>' + path +
      '<div class="sticky"><button class="btn" data-act="next">' + (S.day < 2 ? '하루 마무리' : '금요일로') + '</button></div>';
  }

  function gearScreen() {
    var left = C.GEAR.filter(function (x) { return S.gear.indexOf(x.id) < 0; });
    Scene.set({ time: 'evening', roasting: false, smoke: 0, gear: S.gear, guest: false });
    return '<p class="kicker">' + C.DAYS[S.day].label + ' 저녁</p><h1>가게에 하나 들일까요?</h1>' +
      '<p>스승님 옛 친구가 쓰던 물건을 그냥 가져가래요. 하나만 고를 수 있어요. 고른 건 이번 주 끝까지 가게에 남아요.</p>' +
      '<p class="small muted">내일 날씨: <b>' + C.DAYS[S.day + 1].wName + '</b> — ' + C.DAYS[S.day + 1].wLine + '</p>' +
      left.map(function (x) { return '<button class="choice" data-act="gear" data-id="' + x.id + '"><b>' + x.name + '</b> <span class="chip">' + x.stage + ' 단계</span><div>' + x.line + '</div></button>'; }).join('') +
      '<button class="btn ghost" data-act="gear" data-id="">아무것도 안 들이기</button>';
  }

  function end() {
    var ok = S.cash >= C.R.rent && S.happy >= 2;
    Scene.set({ time: 'evening', weather: 'clear', roasting: false, smoke: 0, gear: S.gear, guest: true });
    var lines = S.results.map(function (r) { return '<li>' + r.day + ' · ' + r.cust + ' — ' + (r.n === 2 ? '기뻐함' : r.n === 1 ? '반쯤' : '아쉬움') + ' (' + r.bean + ', 배출 ' + r.drop + '℃)</li>'; }).join('');
    return '<p class="kicker">금요일 밤, 마감</p><h1>' + (ok ? '이번 주를 버텼어요' : '이번 주는 조금 모자랐어요') + '</h1>' +
      '<p>불을 끄고 드럼이 식는 소리를 들어요. 단골 한 분이 남아 마지막 잔을 비워요. 고양이는 여전히 자루 위에서 자요.</p>' +
      '<div class="card"><p>현금 <b>' + won(S.cash) + '</b> / 임대료 ' + won(C.R.rent) + ' ' + (S.cash >= C.R.rent ? '✓' : '✗') + '<br>기뻐한 단골 <b>' + S.happy + '</b>/3 ' + (S.happy >= 2 ? '✓' : '✗') + '</p><ul class="small">' + lines + '</ul></div>' +
      '<p class="kicker">작업대 서랍에서</p><div class="note"><p>찢긴 쪽 하나가 나왔어요. 스승님 글씨예요.</p><p>"크랙은 귀로 먼저 온다. 탁, 첫 소리가 나면 그때부터 숨을 세라. 단맛은 기다려 주는 만큼 오고, 너무 기다리면 떠난다."</p></div>' +
      (ok ? '' : '<p class="muted">괜찮아요. 노트 한 쪽은 남았어요. 다음 주엔 조금 더 잘할 거예요.</p>') +
      '<div class="card"><b>해 보고 알려 주세요</b><ol class="small"><li>불을 직접 만지는 손맛이 있었나요? 30초씩 끊어 가는 속도는 어땠나요?</li><li>"배치가 지나온 길"을 보고, 무엇 때문에 맛이 바뀌었는지 이해됐나요?</li><li>가게 그림, 비 오는 창, 저녁 마감 장면이 쉬어 가는 느낌을 주나요?</li></ol></div>' +
      '<div class="sticky"><button class="btn" data-act="again">처음부터 다시</button></div>';
  }

  // ---------- 동작 ----------
  function showTip(k) {
    var el = document.getElementById('tip');
    el.innerHTML = '<button type="button" class="x" data-act="tipx" aria-label="닫기">×</button><b>' + k + '</b><p>' + GLOSS[k] + '</p>';
    el.classList.add('on');
  }
  function finishRoast() {
    var s = S.roast; S.res = C.cup(s); S.judge = C.judge(S.day, S.res.cup);
    S.cash += S.judge.pay - C.R.beanCost; if (S.judge.n === 2) S.happy++;
    S.results.push({ day: C.DAYS[S.day].label, cust: C.DAYS[S.day].cust.name, n: S.judge.n, bean: C.bean(s.beanId).name, drop: S.res.dropT });
    S.screen = 'result'; render();
  }
  function tick(n) {
    var s = S.roast;
    for (var i = 0; i < n && !s.done; i++) {
      var hadDry = s.dryEnd, hadFc = s.fcAt;
      C.step(s, S.h, S.a);
      if (hadDry !== s.dryEnd || hadFc !== s.fcAt) break; // 중요한 순간에는 멈춘다
    }
    if (s.done) finishRoast(); else render();
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]'); if (!t) return;
    var a = t.dataset.act, id = t.dataset.id;
    if (a === 'term') { showTip(id); return; }
    if (a === 'tipx') { document.getElementById('tip').classList.remove('on'); return; }
    document.getElementById('tip').classList.remove('on');
    if (a === 'start') { S.screen = 'day'; render(); }
    else if (a === 'bean') { S.beanId = id; S.roast = C.newRoast(id, S.day, S.gear); S.h = 4; S.a = 1; S.screen = 'roast'; render(); }
    else if (a === 'heat') { S.h = +id; render(); }
    else if (a === 'air') { S.a = +id; render(); }
    else if (a === 'tick') tick(1);
    else if (a === 'tick2') tick(2);
    else if (a === 'drop') { C.drop(S.roast); finishRoast(); }
    else if (a === 'next') { if (S.day < 2) { S.screen = 'gear'; render(); } else { S.screen = 'end'; render(); } }
    else if (a === 'gear') { if (id) S.gear.push(id); S.day++; S.screen = 'day'; render(); }
    else if (a === 'again') { fresh(); render(); }
  });

  window.__S = function () { return S; };
  render();
})();
