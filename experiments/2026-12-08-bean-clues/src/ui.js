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
    '배치가 지나온 길': '이 원두가 창고에서 컵까지 오면서 무엇 때문에 어떤 맛이 바뀌었는지 이은 줄이에요.',
    '반 갈라 보기': '샘플 스푼으로 꺼낸 콩 한 알을 반으로 갈라 겉색과 속색을 비교하는 것. 작은 그림의 바깥 테가 겉, 가운데가 속이에요. 속은 늘 겉보다 늦게 익어요.',
    '식힘판': '배출한 원두를 쏟아 식히는 둥근 판. 여기서 이상한 콩을 손으로 골라낼 수 있어요.'
  };
  function tm(w) { return '<button type="button" class="term" data-act="term" data-id="' + w + '">' + w + '</button>'; }

  function loadNotes() { try { return JSON.parse(localStorage.getItem('roastery-beanclues-notes') || '[]'); } catch (e) { return []; } }
  function saveNotes() { try { localStorage.setItem('roastery-beanclues-notes', JSON.stringify(S.notes.slice(-30))); } catch (e) {} }
  function loadKnown() { try { return JSON.parse(localStorage.getItem('roastery-beanclues-known') || '[]'); } catch (e) { return []; } }
  function saveKnown() { try { localStorage.setItem('roastery-beanclues-known', JSON.stringify(S.known)); } catch (e) {} }
  function law(id) { return C.LAWS.filter(function (L) { return L.id === id; })[0]; }
  function bookBlock(open) {
    var n = S.known.length, all = C.LAWS.length;
    return '<details class="card book"' + (open ? ' open' : '') + '><summary><b>발견 노트</b> <span class="small muted">' + n + ' / ' + all + '</span></summary>' +
      '<p class="small muted">찢긴 스승님 메모예요. 볶아 보면서 뜻을 알아내면 채워져요. 생두의 특징(크기, 고른 정도, 단단함, 축축함, 냄새)과 빼는 때만 알면 돼요.</p><ul class="small">' +
      C.LAWS.map(function (L) { return S.known.indexOf(L.id) >= 0 ? '<li class="found"><b>' + L.found + '</b><br><span class="muted">"' + L.riddle + '"</span></li>' : '<li class="unk">??? <span class="muted">— "' + L.riddle + '"</span></li>'; }).join('') + '</ul></details>';
  }
  function fresh() {
    S = { screen: 'intro', day: 0, cash: C.R.startCash, gear: [], happy: 0, results: [], roast: null, beanId: null, h: 4, a: 1, res: null, look: null, seen: {}, known: loadKnown(), trial: false, trials: 0, newFound: [], nudges: {}, notes: loadNotes(), showGraph: false };
  }
  fresh();

  function won(v) { return v + '만 원'; }

  function renderBar() {
    var d = C.DAYS[S.day];
    bar.innerHTML = '<b>' + (S.screen === 'end' || S.screen === 'intro' ? '금요일 마감' : d.label) + '</b>' +
      '<span>현금 <b>' + won(S.cash) + '</b></span><span class="pill">금요일 임대료 ' + won(C.R.rent) + '</span>' +
      '<span class="pill">기뻐한 단골 ' + S.happy + '/3</span>';
    if (S.screen === 'intro') bar.innerHTML = '<b>스승의 로스터리</b><span class="sp"></span><span class="pill">생두 단서 시험판</span>';
  }

  function render() {
    renderBar();
    var f = { intro: intro, day: day, inspect: inspect, roast: roast, tray: trayScreen, result: result, gear: gearScreen, end: end }[S.screen];
    app.innerHTML = f();
    drawBeans();
    if (S.screen === 'roast') { lastPhase = null; paintRoast(); }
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
      var n = S.notes.filter(function (x) { return x.bean === b.id; }).length;
      return '<button class="choice" data-act="inspect" data-id="' + b.id + '"><div class="row" style="gap:12px;flex-wrap:nowrap"><canvas class="beanpic sm" data-bean="' + b.id + '" width="96" height="48"></canvas><div><b>' + b.name + '</b><div class="small muted">' + b.from + (n ? ' · 노트 ' + n + '줄' : '') + '</div></div></div></button>';
    }).join('');
    return '<p class="kicker">' + d.label + ' · ' + d.wName + '</p><h1>' + d.cust.name + '</h1>' +
      '<p class="muted">' + d.wLine + '</p>' +
      '<div class="card"><p class="quote">"' + d.cust.want + '"</p><p class="small">— ' + d.cust.who + '</p>' +
      '<details class="small"><summary>사장님 말을 숫자로 보면</summary><p>' + d.cust.conds.map(function (q) { return '<span class="chip">' + condText(q) + '</span>'; }).join('') + '</p></details>' +
      '<p class="small muted">딱 맞추면 대금 ' + won(C.R.pay * 1.5) + ', 반쯤이면 ' + won(C.R.pay) + ', 빗나가면 ' + won(C.R.pay * 0.4) + '.</p></div>' +
      '<h2>창고의 생두</h2><p class="small muted">하나를 골라 자세히 보세요.</p>' + beans + bookBlock(false);
  }

  function inspect() {
    var b = C.bean(S.look), d = C.DAYS[S.day], mo = C.moistureOf(b, d, S.gear), wet = mo.v > b.moist;
    var seen = S.seen[b.id] || {};
    var tags = function (k) { var t = (b.tags[k] || []).slice(); if (k === 'hand' && wet) t.push('축축함'); return t.map(function (x) { return '<span class="chip trait">' + x + '</span>'; }).join(''); };
    var line = function (k, label, text) { return '<div class="sense"><button class="btn ghost small" data-act="sense" data-id="' + k + '">' + label + '</button><div>' + (seen[k] ? '<div>' + tags(k) + '</div>' + text : '<span class="muted">…</span>') + '</div></div>'; };
    var hand = b.hand + (wet ? ' <b>오늘은 눅눅하고 차가워요.</b> 물을 먹었나 봐요.' : '');
    var eye = b.eye + (wet ? ' 평소보다 색이 짙어 보여요.' : '');
    var notes = S.notes.filter(function (x) { return x.bean === b.id; });
    return '<p class="kicker">' + d.label + ' · 생두 살펴보기</p><h1>' + b.name + '</h1><p class="muted small">' + b.from + '</p>' +
      '<canvas class="beanpic" data-bean="' + b.id + '" data-wet="' + (wet ? 1 : 0) + '" width="240" height="120" aria-label="' + b.name + ' 생두"></canvas>' +
      '<div class="card">' + line('eye', '눈으로', eye) + line('hand', '손으로', hand) + line('nose', '냄새', b.nose) + '</div>' +
      (notes.length ? '<div class="card"><b>내 로스팅 노트</b><ul class="small">' + notes.map(function (n) { return '<li>' + n.text + '</li>'; }).join('') + '</ul></div>' : '') +
      '<div class="row"><button class="btn" data-act="bean" data-id="' + b.id + '">납품용으로 볶기</button>' +
      '<button class="btn ghost" data-act="trial" data-id="' + b.id + '"' + (S.trials >= 2 || S.cash < 3 ? ' disabled' : '') + '>시험 볶기 (3만 원, 오늘 ' + (2 - S.trials) + '번 남음)</button>' +
      '<button class="btn ghost" data-act="back">다른 생두 보기</button></div>' +
      '<p class="small muted">시험 볶기는 손님에게 보내지 않고 맛만 봐요. 무엇이 맛을 바꾸는지 알아보는 데 써요.</p>';
  }

  function drawBeans() {
    document.querySelectorAll('canvas.beanpic').forEach(function (cv) {
      var b = C.bean(cv.dataset.bean), wet = cv.dataset.wet === '1', g = cv.getContext('2d'), W = cv.width, H = cv.height, L = b.look;
      g.imageSmoothingEnabled = false; g.fillStyle = '#d8c39a'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#ccb486'; for (var i = 0; i < W; i += 6) g.fillRect(i, 0, 1, H);
      var seed = b.id.length * 97, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
      var n = W > 100 ? 16 : 6, sc = W / 240;
      for (var k = 0; k < n; k++) {
        var cx = (18 + (k % 6) * 38 + rnd() * 10) * sc * (W > 100 ? 1 : 2.4), cy = (22 + Math.floor(k / 6) * 36 + rnd() * 8) * sc * (W > 100 ? 1 : 2.2);
        var sz = (15 + (rnd() - 0.5) * 8 * (1 - L.even)) * L.size * sc * (W > 100 ? 1 : 2.2), ang = rnd() * Math.PI;
        var defect = k < L.defects, col = L.col.map(function (v) { return Math.round((v + (rnd() - 0.5) * 14) * (wet ? 0.82 : 1)); });
        if (defect) col = k % 2 ? [60, 52, 40] : col;
        g.save(); g.translate(cx, cy); g.rotate(ang);
        g.fillStyle = 'rgb(' + col.join(',') + ')'; g.beginPath(); g.ellipse(0, 0, sz, sz * (L.long ? 0.55 : 0.68), 0, 0, 7); g.fill();
        g.strokeStyle = 'rgba(40,40,20,.45)'; g.lineWidth = Math.max(1, sz / 6); g.beginPath(); g.moveTo(-sz * 0.7, 0); g.quadraticCurveTo(0, sz * 0.18, sz * 0.7, 0); g.stroke();
        if (defect && k % 2 === 0) { g.fillStyle = '#d8c39a'; g.fillRect(sz * 0.2, -sz, sz, sz * 2); }
        if (L.kind === 'natural') { for (var m = 0; m < 3; m++) { g.fillStyle = m % 2 ? 'rgba(140,96,40,.45)' : 'rgba(200,170,90,.45)'; g.fillRect((rnd() - 0.6) * sz, (rnd() - 0.6) * sz * 0.6, sz * 0.35, sz * 0.22); } }
        else { g.fillStyle = 'rgba(170,210,200,.25)'; g.beginPath(); g.ellipse(-sz * 0.2, -sz * 0.2, sz * 0.5, sz * 0.25, 0, 0, 7); g.fill(); }
        g.strokeStyle = 'rgba(235,230,200,.7)'; g.lineWidth = Math.max(1, sz / 12); g.beginPath(); g.moveTo(-sz * 0.4, sz * 0.04); g.lineTo(sz * 0.35, sz * 0.06); g.stroke();
        if (wet) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-sz * 0.4, -sz * 0.45, sz * 0.35, sz * 0.12); }
        g.restore();
      }
    });
  }

  function hintFor(s) {
    var ph = C.phaseOf(s);
    if (S.day === 0 && !S.trials && ph === 'dry' && !S.results.length) return '「불 붙이기」를 누르면 시간이 흘러요. 화력과 바람은 언제든 바꿀 수 있고, 1차 크랙(탁!)이 나면 배출할 수 있어요.';
    var bb = C.bean(s.beanId), fits = { sugar: bb.look.kind === 'natural', big: bb.look.size >= 0.95, mixed: C.spreadOf(bb) >= 4 };
    var pool = { dry: ['hard', 'soft', 'wet', 'hot', 'sugar'], maillard: ['big', 'sweetband'], dev: ['devshort', 'big', 'mixed', 'sweetband', 'light', 'dark', 'smoke'] }[ph].filter(function (id) { return S.known.indexOf(id) < 0 && fits[id] !== false; });
    if (!pool.length) return '이 단계에서 아는 건 다 알아냈어요.';
    if (ph === 'dry' && fits.sugar && pool.indexOf('sugar') > 0) pool.unshift(pool.splice(pool.indexOf('sugar'), 1)[0]); // 이슈 #24: 단내 콩은 그을림 힌트를 먼저
    return '스승님 메모 한 줄: <i>"' + law(pool[0]).riddle + '"</i>';
  }

  var timer = null, lastPhase = null;
  function roast() {
    var s = S.roast, b = C.bean(s.beanId);
    Scene.set({ roasting: true, bt: s.bt, smoke: s.smoke });
    var seg = function (act, labels, cur, from) { var o = ''; for (var i = from; i < labels.length; i++) o += '<button data-act="' + act + '" data-id="' + i + '" aria-pressed="' + (i === cur) + '">' + labels[i] + '</button>'; return o; };
    return '<p class="kicker">' + C.DAYS[S.day].label + ' · ' + b.name + '</p><h2>로스터 앞에서</h2>' +
      '<p class="small muted">실제 1초에 로스팅 5초. 한 배치가 3분 안쪽이에요. 숫자보다 색, 냄새, 소리를 보세요.</p>' +
      '<div class="roastgrid"><canvas id="drum" width="120" height="120" aria-label="드럼 창으로 본 원두"></canvas>' +
      '<div class="senses"><div><span class="lab">시간</span><b id="sT"></b> <span class="muted small" id="sTs"></span></div>' +
      '<div><span class="lab">색</span><span id="sC"></span></div><div><span class="lab">냄새</span><span id="sN"></span></div>' +
      '<div><span class="lab">소리</span><span id="sS"></span></div><div><span class="lab">연기</span><span id="sK"></span></div></div></div>' +
      '<div class="phase" id="phase"></div>' +
      '<div class="target"><div class="small"><b>' + (S.trial ? '시험 볶기' : '납품: ' + C.DAYS[S.day].cust.name) + '</b> · "' + C.DAYS[S.day].cust.want + '"</div><div class="strip" id="strip"></div><div class="small" id="devline"></div></div>' +
      '<div class="log" aria-live="polite" id="log"></div>' +
      '<div class="hint" id="hint"></div>' +
      '<div class="knobs"><span>' + tm('화력') + '</span><div class="seg" id="segH">' + seg('heat', ['', '1', '2', '3', '4', '5'], S.h, 1) + '</div>' +
      '<span>' + tm('바람') + '</span><div class="seg" id="segA">' + seg('air', AIR, S.a, 0) + '</div></div>' +
      '<div class="row" style="margin:8px 0 10px"><button class="btn" data-act="run" id="runBtn">불 붙이기</button>' +
      '<button class="btn ghost" data-act="trier" id="trierBtn">샘플 스푼 (반 갈라 보기)</button>' +
      '<button class="btn" data-act="drop" id="dropBtn" disabled>배출 (크랙 뒤에)</button></div>' +
      '<details id="gdet"' + (S.showGraph ? ' open' : '') + '><summary class="small">숫자와 그래프로 보기</summary>' +
      '<p class="small">원두 온도 <b id="gBT"></b> · 30초 뒤 약 <b id="gBTs"></b> · ' + tm('RoR') + ' <b id="gR"></b>℃/분 · 연기 <b id="gS"></b>/10</p>' +
      '<canvas class="graph" id="graph" width="720" height="300" aria-label="원두 온도와 RoR 그래프"></canvas></details>';
  }

  function drawDrum() {
    var cv = document.getElementById('drum'); if (!cv) return;
    var g = cv.getContext('2d'), s = S.roast, W = 120, c = C.beanColor(s.bt), t = Date.now() / 600;
    g.fillStyle = '#2a1a16'; g.fillRect(0, 0, W, W);
    g.fillStyle = '#4a302a'; g.beginPath(); g.arc(60, 60, 54, 0, 7); g.fill();
    g.save(); g.beginPath(); g.arc(60, 60, 50, 0, 7); g.clip();
    g.fillStyle = timer ? '#3a2018' : '#2e1c16'; g.fillRect(0, 0, W, W);
    for (var i = 0; i < 46; i++) {
      var ang = (i * 2.39 + (timer ? t : 0)) % (Math.PI * 2), rad = 16 + (i * 7) % 30;
      var x = 60 + Math.cos(ang) * rad * 0.9, y = 78 + Math.sin(ang) * rad * 0.45 - (i % 5);
      g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 5, 3.4, ang, 0, 7); g.fill();
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 3, y, 6, 1);
    }
    if (s.smoke > 1) { g.fillStyle = 'rgba(210,205,200,' + Math.min(0.55, s.smoke / 14) + ')'; g.fillRect(0, 0, W, W); }
    g.restore();
    g.strokeStyle = '#a8423a'; g.lineWidth = 4; g.beginPath(); g.arc(60, 60, 52, 0, 7); g.stroke();
  }

  function paintRoast() {
    var s = S.roast; if (!s || S.screen !== 'roast') return;
    var ph = C.phaseOf(s), $ = function (id) { return document.getElementById(id); }, se = C.senses(s);
    $('sT').textContent = C.fmt(s.t); $('sTs').textContent = s.fcAt !== null ? '크랙 뒤 ' + (s.t - s.fcAt) + '초' : '';
    $('sC').innerHTML = '<span class="swatch" style="background:' + C.beanColor(s.bt) + '"></span>' + se.color;
    $('sN').textContent = se.smell; $('sS').textContent = se.sound; $('sK').textContent = se.smoke;
    $('phase').innerHTML = '<div style="flex:9;background:#7f9a5a" class="' + (ph === 'dry' ? 'on' : '') + '">건조</div><div style="flex:10;background:#b07a3c" class="' + (ph === 'maillard' ? 'on' : '') + '">마이야르</div><div style="flex:4;background:#6a3a20" class="' + (ph === 'dev' ? 'on' : '') + '">디벨롭</div>';
    var tail = s.log.slice(-2), lastWarn = s.log.filter(function (l) { return l.k === 'warn'; }).slice(-1); if (lastWarn.length && tail.indexOf(lastWarn[0]) < 0) tail = lastWarn.concat(s.log.slice(-1));
    $('log').innerHTML = tail.map(function (l) { return '<div class="' + l.k + '">' + C.fmt(l.t) + ' · ' + (l.cut ? '<span class="cut" aria-hidden="true" style="background:' + l.cut[0] + '"><i style="background:' + l.cut[1] + '"></i></span>' : '') + l.text + '</div>'; }).join('') || '<div>' + C.fmt(0) + ' · 생두를 넣었어요. 불을 붙이면 시작해요.</div>';
    if (lastPhase !== ph) { $('hint').innerHTML = hintFor(s); lastPhase = ph; }
    var tg = C.DAYS[S.day].target, lo = 186, hi = 226, pos = function (v) { return Math.max(0, Math.min(100, (v - lo) / (hi - lo) * 100)); };
    var grad = []; for (var v = lo; v <= hi; v += 4) grad.push(C.beanColor(v) + ' ' + pos(v) + '%');
    $('strip').innerHTML = '<div class="bandbar" style="background:linear-gradient(90deg,' + grad.join(',') + ')"></div>' + (S.known.indexOf('sweetband') >= 0 ? '<div class="zone" title="단맛 구간" style="left:' + pos(203) + '%;width:' + (pos(208) - pos(203)) + '%"></div>' : '') + '<div class="now" style="left:' + pos(s.bt) + '%"></div>';
    var dv = s.fcAt === null ? null : s.t - s.fcAt;
    $('devline').innerHTML = '지금 색: <b>' + C.bandName(s.bt) + '</b>' + (dv === null ? '' : ' · 크랙 뒤 <b>' + dv + '초</b>');
    var db = $('dropBtn'); db.disabled = !C.canDrop(s); db.textContent = C.canDrop(s) ? '배출하기' : '배출 (크랙 뒤에)';
    $('runBtn').textContent = timer ? '잠깐 멈춤' : (s.t ? '이어서 볶기' : '불 붙이기');
    $('trierBtn').disabled = !s.t;
    if ($('gdet').open) {
      var cl = JSON.parse(JSON.stringify(s)); for (var i = 0; i < 6 && !cl.done; i++) C.step(cl, S.h, S.a);
      $('gBT').textContent = Math.round(s.bt) + '℃'; $('gBTs').textContent = Math.round(cl.bt) + '℃'; $('gR').textContent = s.ror.toFixed(1); $('gS').textContent = Math.round(s.smoke);
      drawGraph();
    }
    drawDrum();
    Scene.set({ bt: s.bt, smoke: s.smoke });
  }

  var actx = null;
  function crackSound() {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      for (var i = 0; i < 7; i++) {
        var t0 = actx.currentTime + i * (0.18 + Math.random() * 0.35), len = 0.03;
        var buf = actx.createBuffer(1, actx.sampleRate * len, actx.sampleRate), d = buf.getChannelData(0);
        for (var j = 0; j < d.length; j++) d[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / d.length, 3);
        var src = actx.createBufferSource(), gn = actx.createGain(); gn.gain.value = 0.35;
        src.buffer = buf; src.connect(gn); gn.connect(actx.destination); src.start(t0);
      }
    } catch (e) {}
  }

  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  function startTimer() {
    stopTimer();
    timer = setInterval(function () {
      var s = S.roast; if (!s || S.screen !== 'roast') { stopTimer(); return; }
      var hadFc = s.fcAt;
      C.step(s, S.h, S.a);
      if (hadFc === null && s.fcAt !== null) crackSound();
      if (s.done) { stopTimer(); toTray(); } else paintRoast();
    }, 1000);
  }

  function drawGraph() {
    var cv = document.getElementById('graph'); if (!cv) return;
    var g = cv.getContext('2d'), w = cv.width, h = cv.height, s = S.roast;
    var L = 52, Rr = 48, T = 34, B = 34, pw = w - L - Rr, ph = h - T - B, TM = 900;
    if (s.t > TM - 60) TM = s.t + 120;
    var X = function (t) { return L + t / TM * pw; }, Y = function (bt) { return T + ph - (bt - 80) / 160 * ph; }, Yr = function (r) { return T + ph - r / 20 * ph; };
    g.clearRect(0, 0, w, h); g.font = '20px sans-serif'; g.textBaseline = 'middle';
    g.fillStyle = '#fbf4e8'; g.fillRect(L, T, pw, ph);
    // 가로 눈금 (왼쪽 온도, 오른쪽 RoR)
    [100, 150, 196, 220].forEach(function (v) { g.fillStyle = v === 196 ? '#e9b872' : '#e6d8c0'; g.fillRect(L, Y(v), pw, v === 196 ? 2 : 1); g.fillStyle = '#7a4626'; g.textAlign = 'right'; g.fillText(v + '°', L - 6, Y(v)); });
    [0, 10, 20].forEach(function (v) { g.fillStyle = '#d9824a'; g.textAlign = 'left'; g.fillText(v, L + pw + 6, Yr(v)); });
    // 세로 눈금 (분)
    g.textAlign = 'center'; g.fillStyle = '#9a8670';
    for (var m = 2; m * 60 - 60 <= TM; m += 2) { var x = X(m * 60 - 60); g.fillRect(x, T + ph, 1, 6); g.fillText(m + '분', x, T + ph + 18); }
    // 범례
    g.textAlign = 'left'; g.fillStyle = '#7a4626'; g.fillRect(L, 10, 22, 4); g.fillText('원두 온도 (왼쪽)', L + 28, 13);
    g.fillStyle = '#d9824a'; g.fillRect(L + 230, 10, 22, 4); g.fillText('RoR (오른쪽)', L + 258, 13);
    // 단계 표시
    function vmark(t, label, col) { var x = X(t); g.fillStyle = col; g.fillRect(x, T, 2, ph); g.textAlign = 'left'; g.fillText(label, x + 6, T + 16); }
    if (s.dryEnd !== null) vmark(s.dryEnd, '노랑', '#b8a04a');
    if (s.fcAt !== null) vmark(s.fcAt, '크랙', '#b5562f');
    function line(f, col, wd) { g.strokeStyle = col; g.lineWidth = wd; g.lineJoin = 'round'; g.beginPath(); s.hist.forEach(function (p, i) { var x = X(p.t), y = f(p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }
    if (s.hist.length > 1) { line(function (p) { return Yr(p.ror); }, '#d9824a', 3); line(function (p) { return Y(p.bt); }, '#7a4626', 4); }
    var lp = s.hist[s.hist.length - 1]; g.fillStyle = '#7a4626'; g.beginPath(); g.arc(X(lp.t), Y(lp.bt), 6, 0, 7); g.fill();
  }

  function result() {
    var s = S.roast, res = S.res, d = C.DAYS[S.day], c = res.cup, j = S.judge, tt = C.taste(res), b = C.bean(s.beanId);
    Scene.set({ roasting: false, smoke: 0 });
    var bars = ['acid', 'sweet', 'body', 'bitter'].map(function (k) {
      var q = d.cust.conds.filter(function (x) { return x.k === k; })[0];
      return '<span>' + K[k] + '</span><div class="track"><div class="fill" style="width:' + c[k] * 10 + '%"></div>' + (q ? '<div class="mark" style="left:' + q.v * 10 + '%"></div>' : '') + '</div><span>' + c[k] + '</span>';
    }).join('');
    var stage = function (w) { return /비|더운/.test(w) ? '보관 · 날씨' : /쿨링|하얀 콩/.test(w) ? '식히기' : /들쭉날쭉|단내|단단한 콩/.test(w) ? '생두 · 로스팅' : '로스팅'; };
    var path = '<ul class="path">' + res.path.map(function (p) {
      var known = !p.rule || p.rule === 'gear' || S.known.indexOf(p.rule) >= 0;
      return '<li' + (known ? '' : ' class="unk"') + '><span class="st">' + stage(p.why) + '</span>' + (known ? p.why : '??? 아직 모르는 무언가') + (p.k ? '<span class="d ' + (p.v > 0 === (p.k !== 'bitter') ? 'up' : 'dn') + '">' + K[p.k] + ' ' + (p.v > 0 ? '+' : '') + p.v + '</span>' : '') + '</li>';
    }).join('') + '</ul>';
    var react = j.n === 2 ? ['이거예요. 라떼에 넣으니까 딱 초콜릿 같아요.', '와, 밝은데 달아요. 손님들이 벌써 물어봐요.', '얼음 녹아도 맛이 버텨요. 딱 원하던 거예요.'][S.day] : j.n === 1 ? '음, 반은 맞았어요. ' + ['라떼에 넣으면 조금 아쉬워요.', '산뜻함이든 단맛이든 하나가 모자라요.', '묵직함이든 깔끔함이든 하나가 아쉬워요.'][S.day] : '오늘 건 우리 가게랑은 좀 안 맞네요. 다음엔 기대할게요.';
    return '<p class="kicker">' + d.label + ' · ' + b.name + ' · ' + C.fmt(s.t) + '에 배출</p><h2>식혀서 한 모금</h2>' +
      '<div class="card"><ul class="taste">' + tt.words.map(function (w) { return '<li>' + w + '</li>'; }).join('') + tt.flaws.map(function (w) { return '<li class="flaw">✗ ' + w + '</li>'; }).join('') + '</ul></div>' +
      (S.trial ? '<div class="card"><p class="small">시험 볶기라 손님에게는 보내지 않았어요(3만 원). ' + d.cust.who + '이라면 이 맛을 어떻게 생각할지 짐작해 보세요.</p></div>' :
      '<div class="card"><p class="quote">"' + react + '"</p><p class="small">— ' + d.cust.who + '</p>' +
      '<p class="small">대금 <b>' + won(j.pay) + '</b> − 생두 ' + won(C.R.beanCost) + (S.short ? ' − 무게 모자람 ' + won(S.short) : '') + ' = <b>' + won(j.pay - C.R.beanCost - S.short) + '</b> 남음</p></div>') +
      (S.newFound.length ? '<div class="card found-new"><b>새로 알아냈어요!</b><ul>' + S.newFound.map(function (id) { var L = law(id); return '<li>' + L.found + '<br><span class="small muted">"' + L.riddle + '" — 이런 뜻이었어요.</span></li>'; }).join('') + '</ul></div>' : '') +
      (S.nudge ? '<div class="card nudge"><b>' + (S.nudge.plain ? '스승님 메모 뒷면에 한 줄 더 있었어요' : '문득 스승님 메모가 떠올라요') + '</b><p>' + (S.nudge.plain ? law(S.nudge.id).found : '"' + law(S.nudge.id).riddle + '"') + '</p>' + (S.nudge.plain ? '<p class="small muted">이대로 해 보고 맞으면 발견 노트에 적혀요.</p>' : '<p class="small muted">한 번 더 막히면 더 쉽게 알려 줄게요.</p>') + '</div>' : '') +
      '<div class="card note-new"><b>노트에 적었어요</b><p class="small">' + S.notes[S.notes.length - 1].text + '</p></div>' +
      '<details><summary><b>왜 이런 맛이 났을까?</b></summary>' +
      '<div class="bars">' + bars + '</div>' +
      (S.trial ? '' : '<p>' + d.cust.conds.map(function (q, i) { return '<span class="chip ' + (j.ok[i] ? 'ok' : 'no') + '">' + (j.ok[i] ? '✓ ' : '✗ ') + condText(q) + '</span>'; }).join('') + '</p>') +
      '<h3 class="small">' + tm('배치가 지나온 길') + '</h3>' + path + '</details>' +
      '<div class="row" style="margin:16px 0">' + (S.trial ? '<button class="btn" data-act="back">창고로 돌아가기</button>' : '<button class="btn" data-act="next">' + (S.day < 2 ? '하루 마무리' : '금요일로') + '</button>') + '</div>';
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
      bookBlock(true) + '<p class="kicker">작업대 서랍에서</p><div class="note"><p>찢긴 쪽 하나가 나왔어요. 스승님 글씨예요.</p><p>"크랙은 귀로 먼저 온다. 탁, 첫 소리가 나면 그때부터 숨을 세라. 단맛은 기다려 주는 만큼 오고, 너무 기다리면 떠난다."</p></div>' +
      (ok ? '' : '<p class="muted">괜찮아요. 노트 한 쪽은 남았어요. 다음 주엔 조금 더 잘할 거예요.</p>') +
      '<div class="card"><b>해 보고 알려 주세요</b><ol class="small"><li>수수께끼 메모를 풀고 규칙을 알아내는 게 머리 쓰는 재미가 있었나요? 너무 어려웠나요?</li><li>시험 볶기로 실험해 보고 싶어졌나요?</li><li>가게 그림, 비 오는 창, 저녁 마감 장면이 쉬어 가는 느낌을 주나요?</li></ol></div>' +
      '<div class="sticky"><button class="btn" data-act="again">처음부터 다시</button></div>';
  }

  // ---------- 동작 ----------
  function showTip(k) {
    var el = document.getElementById('tip');
    el.innerHTML = '<button type="button" class="x" data-act="tipx" aria-label="닫기">×</button><b>' + k + '</b><p>' + GLOSS[k] + '</p>';
    el.classList.add('on');
  }
  // 식힘판: 볶은 원두 40알. 덜 여문 콩(퀘이커)은 혼자 하얗다. 크기가 섞인 콩은 색이 들쭉날쭉하다.
  function toTray() {
    var s = S.roast, b = C.bean(s.beanId), n = 40, q = b.look.quakers || 0, sp = C.spreadOf(b), seed = s.t + b.id.length * 31;
    var rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    var qi = []; while (qi.length < q) { var k = Math.floor(rnd() * n); if (qi.indexOf(k) < 0) qi.push(k); }
    var beans = []; for (var i = 0; i < n; i++) { var isQ = qi.indexOf(i) >= 0; beans.push({ q: isQ, out: false, col: isQ ? C.beanColor(Math.max(s.bt - 26, 160) - 4 * rnd()) : C.beanColor(s.bt + (rnd() - 0.5) * 2 * (sp + 1.5)), sz: 0.85 + rnd() * 0.3 * (sp >= 4 ? 2 : 1), rot: Math.round((rnd() - 0.5) * 30) }); }
    S.tray = { beans: beans };
    if (!q) { s.quakersLeft = 0; s.quakersPicked = 0; s.goodPicked = 0; finishRoast(); return; }
    S.screen = 'tray'; render();
  }
  function trayScreen() {
    var s = S.roast, b = C.bean(s.beanId);
    Scene.set({ roasting: false, smoke: 0 });
    return '<p class="kicker">' + C.DAYS[S.day].label + ' · ' + b.name + ' · ' + C.fmt(s.t) + '에 배출</p><h2>' + tm('식힘판') + '에서 식히는 중</h2>' +
      '<p>원두가 판 위에서 돌며 식어요. 혼자 색이 다른 콩이 보이면 눌러서 덜어 내세요. 다시 누르면 되돌려요. 멀쩡한 콩을 많이 덜면 납품 무게가 모자라요.</p>' +
      '<div class="tray" role="group" aria-label="식힘판의 원두">' + S.tray.beans.map(function (x, i) { return '<button class="tb' + (x.q ? ' q' : '') + '" data-act="pick" data-id="' + i + '" aria-pressed="false" aria-label="' + (x.q ? '연한 원두' : '원두') + ' ' + (i + 1) + '" style="--c:' + x.col + ';--s:' + x.sz.toFixed(2) + ';--r:' + x.rot + 'deg"></button>'; }).join('') + '</div>' +
      '<p class="small muted" id="trayN"></p>' +
      '<div class="sticky"><button class="btn" data-act="traydone">다 골랐어요, 맛보기</button></div>';
  }

  function finishRoast() {
    stopTimer();
    var s = S.roast; S.res = C.cup(s); S.judge = C.judge(S.day, S.res.cup);
    S.newFound = C.discover(s, S.res, S.known); S.known = S.known.concat(S.newFound); saveKnown();
    // 막혔을 때 조금씩 더 알려 주기: 맛을 가장 많이 깎은 '모르는 원인' 하나
    S.nudge = null;
    var conds = C.DAYS[S.day].cust.conds, bad = S.res.path.filter(function (p) {
      if (!p.rule || p.rule === 'gear' || S.known.indexOf(p.rule) >= 0 || !p.k || Math.abs(p.v) < 0.3) return false;
      return conds.some(function (q) { return q.k === p.k && (q.op === '>=' ? p.v < 0 : p.v > 0); });
    }).sort(function (x, y) { return Math.abs(y.v) - Math.abs(x.v); })[0];
    if (bad && (S.trial || S.judge.n < 2)) { var c = (S.nudges[bad.rule] = (S.nudges[bad.rule] || 0) + 1); S.nudge = { id: bad.rule, plain: c >= 2 }; }
    var tt = C.taste(S.res), dv = s.fcAt === null ? '크랙 전' : '크랙 뒤 ' + (s.t - s.fcAt) + '초';
    S.short = (!S.trial && s.goodPicked > 2) ? Math.ceil((s.goodPicked - 2) / 2) : 0;
    if (S.trial) S.cash -= 3; else { S.cash += S.judge.pay - C.R.beanCost - S.short; if (S.judge.n === 2) S.happy++; }
    S.notes.push({ bean: s.beanId, text: (S.trial ? '[시험] ' : '') + C.DAYS[S.day].wName + ' · ' + C.bean(s.beanId).name + ' · ' + dv + ', ' + S.res.dropT + '℃ → ' + tt.words.slice(0, 2).join(', ') + (tt.flaws.length ? ', ' + tt.flaws[0] : '') + (S.trial ? '' : ' (' + (S.judge.n === 2 ? '단골이 기뻐함' : S.judge.n === 1 ? '반쯤' : '빗나감') + ')') });
    saveNotes();
    if (!S.trial) S.results.push({ day: C.DAYS[S.day].label, cust: C.DAYS[S.day].cust.name, n: S.judge.n, bean: C.bean(s.beanId).name, drop: S.res.dropT });
    S.screen = 'result'; render();
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]'); if (!t) return;
    var a = t.dataset.act, id = t.dataset.id;
    if (a === 'term') { showTip(id); return; }
    if (a === 'tipx') { document.getElementById('tip').classList.remove('on'); return; }
    document.getElementById('tip').classList.remove('on');
    if (a === 'start') { S.screen = 'day'; render(); }
    else if (a === 'inspect') { S.look = id; S.screen = 'inspect'; render(); }
    else if (a === 'back') { S.screen = 'day'; render(); }
    else if (a === 'sense') { (S.seen[S.look] = S.seen[S.look] || {})[id] = 1; render(); }
    else if (a === 'trier') { var s0 = S.roast, se = C.senses(s0), inC = C.bandName(s0.it); s0.log.push({ t: s0.t, k: 'info', text: '반 갈라 보니 겉은 ' + se.color + ', 속은 ' + (inC === se.color ? '겉과 같은 색(다 따라왔어요)' : inC + '(겉보다 덜 익었어요)') + '. ' + se.smell + '.', cut: [C.beanColor(s0.bt), C.beanColor(s0.it)] }); paintRoast(); }
    else if (a === 'trial') { S.trial = true; S.trials++; S.beanId = id; S.roast = C.newRoast(id, S.day, S.gear); S.h = 4; S.a = 1; S.screen = 'roast'; render(); }
    else if (a === 'bean') { S.trial = false; S.beanId = id; S.roast = C.newRoast(id, S.day, S.gear); S.h = 4; S.a = 1; S.screen = 'roast'; render(); }
    else if (a === 'heat' || a === 'air') { if (a === 'heat') S.h = +id; else S.a = +id; t.parentNode.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === t); }); paintRoast(); }
    else if (a === 'run') { if (timer) stopTimer(); else startTimer(); paintRoast(); }
    else if (a === 'drop') { stopTimer(); C.drop(S.roast); toTray(); }
    else if (a === 'pick') { var bi = S.tray.beans[+id]; bi.out = !bi.out; t.classList.toggle('out', bi.out); t.setAttribute('aria-pressed', bi.out); var nOut = S.tray.beans.filter(function (x) { return x.out; }).length; document.getElementById('trayN').textContent = nOut ? nOut + '알 덜어 냈어요' : ''; }
    else if (a === 'traydone') { var sr = S.roast, qs = S.tray.beans.filter(function (x) { return x.q; }); sr.quakersPicked = qs.filter(function (x) { return x.out; }).length; sr.quakersLeft = qs.length - sr.quakersPicked; sr.goodPicked = S.tray.beans.filter(function (x) { return !x.q && x.out; }).length; finishRoast(); }
    else if (a === 'next') { if (S.day < 2) { S.screen = 'gear'; render(); } else { S.screen = 'end'; render(); } }
    else if (a === 'gear') { if (id) S.gear.push(id); S.day++; S.trials = 0; S.screen = 'day'; render(); }
    else if (a === 'again') { fresh(); render(); }
  });

  document.addEventListener('toggle', function (e) { if (e.target.id === 'gdet') { S.showGraph = e.target.open; paintRoast(); } }, true);
  window.__S = function () { return S; };
  render();
})();
