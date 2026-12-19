// 쿨링(급속) 선택이 얼마나 쓰이고 생존에 얼마나 닿는지 재는 봇.
// 사용: node tools/cooling-bot.js [판 수=300] [노트 조각=3]
// 본판 game/index.html에서 Core만 떼어 쓴다. 봇은 배치마다 미리보기 이익이 가장 큰 조합을 고른다.
const fs = require('fs');
const html = fs.readFileSync(__dirname + '/../game/index.html', 'utf8');
const a = html.indexOf('const Core = (function'), b = html.indexOf('if (typeof module', a);
const load = () => new Function(html.slice(a, b) + '\nreturn Core;')();
const N = +process.argv[2] || 300, NOTES = process.argv[3] === undefined ? 3 : +process.argv[3];

function run(C, seed, mode) {
  const s = C.newGame(seed, NOTES); C.beginSetup(s);
  while (s.phase === 'quiz') C.answer(s, 0 + (s.qi % 2));
  C.chooseGift(s, s.giftOffer[0]); C.chooseGoal(s, s.goalOffer[0]);
  let batches = 0, fast = 0, deepB = 0, deepFast = 0, safe = 0;
  while (!['bust', 'end'].includes(s.phase) && safe++ < 400) {
    if (s.phase === 'news') C.toRelic(s);
    else if (s.phase === 'relic') C.chooseRelic(s, s.offer[(seed + s.week) % s.offer.length]);
    else if (s.phase === 'roast') {
      const mk = C.market ? null : null; let best = null;
      const keys = [...new Set(Object.keys(s.stock).filter(k => s.stock[k] > 0).concat(s.marketPool.slice(0, 12).map(m => m.key)))];
      for (const cu of C.customers(s).filter(c => c.id)) {
        const left = C.remaining(s).find(c => c.id === cu.id); if (!left || left.left <= 0) continue;
        for (const a1 of keys) for (const roast of ['light', 'medium', 'mdark', 'dark']) for (const cool of ['normal', 'fast']) {
          const d = { a: a1, roast, cust: cu.id, cool, dev: 'normal', ratio: '100' };
          const pv = C.preview(s, d); if (!pv || pv.blocked || !pv.buy.ok) continue;
          const sc = pv.profit; if (!best || sc > best.sc) best = { sc, d, roast };
        }
      }
      if (best && best.sc > -20) {
        C.confirm(s, best.d); batches++;
        const deep = best.roast === 'mdark' || best.roast === 'dark';
        if (deep) deepB++; if (best.d.cool === 'fast') { fast++; if (deep) deepFast++; }
      } else C.skip(s);
    }
    else if (s.phase === 'close') C.settle(s);
    else if (s.phase === 'result') C.nextWeek(s);
    else if (s.phase === 'heir') C.chooseHeir(s, s.heirOffer[0]);
    else break;
  }
  return { alive: s.phase === 'end', week: s.week, cash: s.cash, batches, fast, deepB, deepFast };
}

function suite(label, patch) {
  let alive = 0, wk = 0, b = 0, f = 0, db = 0, df = 0, cash = 0;
  for (let i = 1; i <= N; i++) { const C = load(); if (patch) patch(C); const r = run(C, i * 7919, label); alive += r.alive; wk += r.week; b += r.batches; f += r.fast; db += r.deepB; df += r.deepFast; cash += r.cash; }
  console.log(label.padEnd(26), '생존', (alive / N * 100).toFixed(1) + '%', '평균 도달 주', (wk / N).toFixed(2), '배치', (b / N).toFixed(1), '급속 쓴 비율', (f / b * 100).toFixed(1) + '%', '진한 배치 중 급속', (df / Math.max(1, db) * 100).toFixed(1) + '%');
}
suite('현재(급속 쓴맛 −1, 4만)', null);
suite('급속 막음(대조)', C => { C.KNOBS.find(k => k.id === 'cool').opts = [C.KNOBS.find(k => k.id === 'cool').opts[0]]; });
suite('안(단맛 지킴: t−0.5 s+0.5)', C => { C.KNOBS.find(k => k.id === 'cool').opts[1].fx = { t: -0.5, s: 0.5 }; });
suite('안(단맛 지킴: t−1 s+0.5)', C => { C.KNOBS.find(k => k.id === 'cool').opts[1].fx = { t: -1, s: 0.5 }; });
