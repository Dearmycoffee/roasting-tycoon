// ===== Scene: 따뜻한 픽셀 가게 (200x112 캔버스를 크게 늘려 그린다) =====
var Scene = (function () {
  'use strict';
  var cv = document.getElementById('shop'), g = cv.getContext('2d');
  var W = 200, H = 112, frame = 0;
  var opt = { weather: 'clear', time: 'day', roasting: false, smoke: 0, bt: 92, gear: [], guest: false };
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function r(x, y, w, h, c) { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); }
  function has(id) { return opt.gear.indexOf(id) >= 0; }

  function draw() {
    var eve = opt.time === 'evening';
    // 벽
    r(0, 0, W, 70, eve ? '#6b4a3a' : '#e9c9a0');
    for (var x = 0; x < W; x += 10) r(x, 0, 1, 52, eve ? '#5e4032' : '#e0bd92');
    r(0, 52, W, 18, eve ? '#5a3524' : '#a8693f');
    r(0, 52, W, 2, eve ? '#7a4a33' : '#c8844f');
    // 바닥
    r(0, 70, W, 42, eve ? '#4a2c1c' : '#8a5634');
    for (var y = 74; y < H; y += 7) r(0, y, W, 1, eve ? '#3e2416' : '#76462a');
    for (var i = 0; i < 12; i++) r((i * 37 + (i % 2) * 17) % W, 70 + (i % 6) * 7, 1, 7, eve ? '#3e2416' : '#76462a');

    // 창문
    var sky = eve ? '#2a2f52' : opt.weather === 'rain' ? '#8a9aa8' : opt.weather === 'hot' ? '#f3c98a' : '#a9d8ea';
    r(10, 8, 44, 38, '#4a2f1f'); r(13, 11, 38, 32, sky);
    if (eve) { [[18, 15], [30, 20], [44, 14], [38, 30], [22, 34]].forEach(function (p) { r(p[0], p[1], 1, 1, '#fff3c4'); }); r(40, 16, 5, 5, '#f6e7b0'); r(41, 16, 4, 4, '#2a2f52'); }
    else if (opt.weather === 'rain') { for (var k = 0; k < 14; k++) { var rx = 13 + (k * 7 + frame) % 38, ry = 11 + (k * 11 + frame * 2) % 30; r(rx, ry, 1, 3, '#d8e4ee'); } r(13, 39, 38, 4, '#74838f'); }
    else if (opt.weather === 'hot') { r(36, 14, 9, 9, '#ffb347'); r(37, 13, 7, 11, '#ffb347'); for (var q = 0; q < 3; q++) r(15 + q * 11, 36 + ((frame >> 3) + q) % 3, 8, 1, '#f7dcae'); }
    else { r(38, 14, 8, 8, '#fff1a8'); r(16, 30, 12, 3, '#ffffff'); r(19, 28, 8, 3, '#ffffff'); }
    r(31, 11, 2, 32, '#4a2f1f'); r(13, 26, 38, 2, '#4a2f1f');
    r(8, 45, 48, 3, '#6a4330');
    // 화분
    r(58, 40, 6, 6, '#b5562f'); r(57, 34, 3, 6, '#5d8a4a'); r(61, 31, 3, 9, '#6fa055'); r(59, 30, 2, 4, '#5d8a4a');

    // 램프
    r(99, 0, 1, 10, '#3a2a1f'); r(95, 10, 9, 4, '#b5562f');
    if (eve) { g.fillStyle = 'rgba(255,214,140,.22)'; g.beginPath(); g.moveTo(99, 14); g.lineTo(70, 70); g.lineTo(130, 70); g.closePath(); g.fill(); r(97, 14, 5, 2, '#ffe2a0'); }

    // 선반과 원두 봉투
    r(120, 22, 72, 3, '#6a4330'); r(120, 40, 72, 3, '#6a4330');
    ['#c9a66b', '#8f5b3a', '#d8c39a', '#b5562f', '#c9a66b', '#7a4626', '#d8c39a'].forEach(function (c, i) { r(123 + i * 10, 12, 7, 10, c); r(124 + i * 10, 15, 5, 2, '#f4e6c8'); });
    ['#e9d3a8', '#e9d3a8', '#a8693f', '#e9d3a8', '#a8693f'].forEach(function (c, i) { r(124 + i * 13, 32, 9, 8, c); });

    // 사이클론
    if (has('cyclone')) { r(104, 8, 2, 22, '#9aa3a8'); r(108, 24, 10, 4, '#c3cacd'); r(109, 28, 8, 6, '#b0b8bc'); r(111, 34, 4, 4, '#9aa3a8'); r(106, 24, 2, 2, '#9aa3a8'); }

    // 로스터
    r(76, 0, 4, 24, '#4a3a34'); // 굴뚝
    r(68, 22, 20, 6, '#3a2a24'); r(72, 18, 12, 4, '#5a4038'); // 호퍼
    r(64, 28, 30, 34, '#8c2f2a'); r(64, 28, 30, 3, '#a8423a'); r(64, 59, 30, 3, '#6a221e');
    r(70, 34, 18, 18, '#2a1a16'); r(72, 36, 14, 14, opt.roasting ? Core.beanColor(opt.bt) : '#3a2620');
    r(78, 36, 2, 14, 'rgba(0,0,0,.25)');
    r(90, 40, 3, 3, '#e9b872'); r(90, 46, 3, 3, '#e9b872');
    r(66, 62, 4, 10, '#3a2a24'); r(88, 62, 4, 10, '#3a2a24');
    if (opt.roasting) { var fl = (frame >> 2) % 2; r(72, 62, 14, 3, fl ? '#ff9a3c' : '#ffc15a'); r(75, 61, 8, 2, '#ffe08a'); }
    // 연기
    if (opt.roasting || opt.smoke > 0) {
      var n = Math.min(10, 2 + Math.round(opt.smoke));
      for (var s = 0; s < n; s++) { var ph = (frame * 0.6 + s * 9) % 40; var sx = 77 + Math.sin((ph + s) / 5) * 3, sy = -ph * 0.9 + 0; if (sy > -30) r(sx, 0 + sy + 6, 3, 3, opt.smoke > 6 ? 'rgba(90,80,75,.7)' : 'rgba(235,230,225,.6)'); }
    }
    // 쿨링 트레이
    var trayW = has('tray') ? 34 : 24, tx = 79 - trayW / 2;
    r(tx, 72, trayW, 6, '#6e7579'); r(tx + 2, 72, trayW - 4, 3, opt.roasting ? '#3a2620' : '#5a4a40'); r(78, 68, 2, 5, '#6e7579');
    if (has('tray')) { r(tx + trayW - 3, 66, 2, 7, '#6e7579'); }

    // 로스터 (사람)
    r(100, 52, 8, 8, '#f0c9a0'); r(100, 50, 8, 3, '#3a2a1f'); r(99, 60, 10, 14, '#4f7a3a'); r(101, 60, 6, 12, '#e9e1d0'); r(100, 74, 3, 8, '#3a2a1f'); r(105, 74, 3, 8, '#3a2a1f');
    r(102, 55, 1, 1, '#3a2a1f'); r(105, 55, 1, 1, '#3a2a1f');

    // 카운터
    r(116, 62, 34, 4, '#c8844f'); r(118, 66, 30, 18, '#8a5634'); r(118, 66, 30, 2, '#6a4330');
    r(124, 57, 5, 5, '#fff7ee'); r(129, 58, 2, 2, '#fff7ee'); r(138, 58, 5, 4, '#fff7ee');
    if (!still || frame === 0) { var st = (frame >> 3) % 3; r(125 + st % 2, 50 - st, 1, 4, 'rgba(255,255,255,.7)'); }

    // 생두 자루
    [[156, 70], [170, 70], [163, 60]].forEach(function (p, i) { r(p[0], p[1], 14, 16, '#c9a66b'); r(p[0] + 1, p[1], 12, 2, '#b08c55'); r(p[0] + 4, p[1] + 6, 6, 1, '#7a5a33'); r(p[0] + 5, p[1] + 9, 4, 1, '#7a5a33'); if (opt.weather === 'rain' && !has('dehum')) r(p[0], p[1] + 12, 14, 4, '#9c8053'); });
    // 고양이
    r(165, 56, 10, 4, '#e8994a'); r(173, 54, 4, 4, '#e8994a'); r(173, 53, 1, 1, '#e8994a'); r(176, 53, 1, 1, '#e8994a'); r(163, 58, 3, 1, '#e8994a');
    // 제습기
    if (has('dehum')) { r(186, 66, 10, 18, '#f1ede4'); r(187, 68, 8, 2, '#c9c3b6'); r(189, 74, 4, 2, (frame >> 4) % 2 ? '#7fc4e8' : '#5aa8d0'); }

    // 손님 (저녁)
    if (opt.guest) { r(152, 66, 8, 2, '#6a4330'); r(155, 68, 2, 14, '#6a4330'); r(151, 54, 8, 8, '#e8bc90'); r(150, 52, 10, 3, '#5a3a2a'); r(150, 62, 10, 6, '#b5562f'); r(146, 60, 5, 2, '#e8bc90'); }

    if (eve) { g.fillStyle = 'rgba(30,20,40,.18)'; g.fillRect(0, 0, W, H); }
  }

  var last = 0;
  function loop(ts) { if (!ts || ts - last > 90) { last = ts || 0; frame++; draw(); } if (!still) requestAnimationFrame(loop); }
  function set(o) { for (var k in o) opt[k] = o[k]; if (still) draw(); }
  loop();
  return { set: set };
})();
