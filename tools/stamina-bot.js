// 능력치 「체력」이 4점을 넘으면 버려지는 점수에 둘째 효과를 붙여 보고 생존율을 재는 봇.
// 사용: node tools/stamina-bot.js [판 수=300] [노트 조각=3]
// 본판 game/index.html에서 Core만 떼어 쓴다. 효과 후보는 Core 글자를 바꿔 끼워서 잰다(본판 파일은 안 바뀐다).
const fs = require('fs');
const html = fs.readFileSync(__dirname + '/../game/index.html', 'utf8');
const a = html.indexOf('const Core = (function'), b = html.indexOf('if (typeof module', a);
const SRC = html.slice(a, b);
const N = +process.argv[2] || 300, NOTES = process.argv[3] === undefined ? 3 : +process.argv[3];

// 효과 후보 (체력 5점일 때만)
const VARIANTS = {
  '지금(없음)': src => src,
  'A 첫 배치가 덤: 쓴맛 -0.5, 단맛 +0.25': src => src.replace('s.me.stam >= 4 ? 0 :', 's.me.stam >= 5 ? -0.5 : s.me.stam >= 4 ? 0 :'),
  'B 첫 배치 단맛 +1 (길이 든 드럼처럼)': src => src.replace("if (first && hasH(s, 'drum') && k === 's')", "if (first && s.me.stam >= 5 && k === 's') { cold += 1; p.push(['체력', 1]); }\n      if (first && hasH(s, 'drum') && k === 's')"),
  'C 모든 배치 쓴맛 -0.3': src => src.replace("let kn = 0;", "if (s.me.stam >= 5 && k === 't') { cold -= 0.3; p.push(['체력', -0.3]); }\n      let kn = 0;"),
};
const load = v => new Function(VARIANTS[v](SRC) + '\nreturn Core;')();

// 문제마다 어느 대답을 고를지: 체력 몰기 / 셈 몰기 / 번갈아(기존 봇)
function picks(mode, C) {
  return C.QUESTIONS.map((q, i) => {
    if (mode === 'alt') return i % 2;
    const want = mode === 'stam' ? 'stam' : 'calc';
    let best = 0, bv = -1; q.a.forEach((x, k) => { const v = (x.d[want] || 0); if (v > bv) { bv = v; best = k; } }); return best;
  });
}
function run(C, seed, mode, gift) {
  const s = C.newGame(seed, NOTES); C.beginSetup(s);
  const pk = picks(mode, C);
  while (s.phase === 'quiz') C.answer(s, pk[s.qi]);
  const stam = s.me.stam;
  C.chooseGift(s, s.giftOffer[Math.min(gift, s.giftOffer.length - 1)]); C.chooseGoal(s, s.goalOffer[0]);
  let safe = 0, first = 0;
  while (!['bust', 'end'].includes(s.phase) && safe++ < 400) {
    if (s.phase === 'news') C.toRelic(s);
    else if (s.phase === 'relic') C.chooseRelic(s, s.offer[(seed + s.week) % s.offer.length]);
    else if (s.phase === 'roast') {
      let best = null;
      const keys = [...new Set(Object.keys(s.stock).filter(k => s.stock[k] > 0).concat(s.marketPool.slice(0, 12).map(m => m.key)))];
      for (const cu of C.customers(s).filter(c => c.id)) {
        const left = C.remaining(s).find(c => c.id === cu.id); if (!left || left.left <= 0) continue;
        for (const a1 of keys) for (const roast of ['light', 'medium', 'mdark', 'dark']) for (const cool of ['normal', 'fast']) {
          const d = { a: a1, roast, cust: cu.id, cool, dev: 'normal', ratio: '100' };
          const pv = C.preview(s, d); if (!pv || pv.blocked || !pv.buy.ok) continue;
          if (!best || pv.profit > best.sc) best = { sc: pv.profit, d };
        }
      }
      if (best && best.sc > -20) C.confirm(s, best.d); else C.skip(s);
    }
    else if (s.phase === 'close') C.settle(s);
    else if (s.phase === 'result') C.nextWeek(s);
    else if (s.phase === 'heir') C.chooseHeir(s, s.heirOffer[0]);
    else break;
  }
  return { alive: s.phase === 'end', week: s.week, stam, cash: s.cash };
}
function suite(v, mode, gift) {
  let alive = 0, wk = 0, st = 0;
  for (let i = 1; i <= N; i++) { const r = run(load(v), i * 7919, mode, gift); alive += r.alive; wk += r.week; st += r.stam; }
  console.log(v.padEnd(40), mode.padEnd(5), '선물#' + gift, '체력 평균', (st / N).toFixed(1), '생존', (alive / N * 100).toFixed(1) + '%', '도달 주', (wk / N).toFixed(2));
}
// 체력 5점이 나오는 대답 조합 비율 (3^6=729가지)
{ const C = load('지금(없음)'); let n = 0, n4 = 0, tot = 0;
  const rec = (i, st) => { if (i === C.QUESTIONS.length) { tot++; if (st >= 5) n++; if (st >= 4) n4++; return; } C.QUESTIONS[i].a.forEach(x => rec(i + 1, st + (x.d.stam || 0))); };
  rec(0, 0); console.log(`대답 ${tot}가지 중 체력 4점 이상 ${n4}가지, 5점 이상 ${n}가지`); }
for (const [mode, gift] of [['stam', 0], ['stam', 1], ['calc', 0], ['alt', 0]]) { for (const v of Object.keys(VARIANTS)) suite(v, mode, gift); console.log(''); }
