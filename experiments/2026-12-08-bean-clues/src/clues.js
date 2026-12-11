// 생두 단서 규칙을 따르면 정말 나아지나.
// bot2.js와 같은 조합(화력 3~5 × 바람 3단계, 건조·마이야르·디벨롭 세 구간 × 크랙 뒤 30~150초, 장비 없음)을 다 돌리고,
// 목표 구간(배출 온도·크랙 뒤 시간) 안의 판을 "단서 규칙을 따른 판"과 "안 따른 판"으로 나눠 성공 비율을 비교한다.
// 쓰는 법: node clues.js
const C = require('./core.js');
function run(bean, day, pol) {
  const s = C.newRoast(bean, day, []);
  while (!s.done) { const ph = C.phaseOf(s); const h = ph === 'dry' && s.bt < 125 && pol.h.early ? pol.h.early : pol.h[ph]; C.step(s, h, pol.a[ph]); if (s.fcAt !== null && s.t - s.fcAt >= pol.k * 30 && !s.done) C.drop(s); }
  if (process.env.LEFT) s.quakersLeft = C.bean(bean).look.quakers || 0; // LEFT=1: 식힘판에서 하얀 콩을 하나도 안 골라냈다고 보고 잰다
  const r = C.cup(s); return { s, r, j: C.judge(day, r.cup) };
}
// 단서마다 "따랐다"의 뜻 (docs/plans/2026-12-08-green-bean-lot.md 2장)
const RULES = {
  cumbre: { what: '큰 콩 → 크랙 뒤를 길게(75초 이상)', ok: (x, t) => x.s.t - x.s.fcAt >= 75 },
  sol:    { what: '들쭉날쭉 → 목표 색 한가운데(207~209℃)에서 빼기', ok: (x, t) => x.s.bt >= 207 && x.s.bt <= 209 },
  haru_n: { what: '단내 → 첫 불(125℃까지) 3 이하', ok: (x, t, p) => (p.h.early || p.h.dry) <= 3 },
};
const H = [3, 4, 5], A = [0, 1, 2];
const CASES = [['cumbre', 0], ['haru_n', 0], ['haru_n', 1], ['sol', 2]];
for (const [b, d] of CASES) {
  const t = C.DAYS[d].target, R = RULES[b];
  let fo = 0, fw = 0, no = 0, nw = 0;
  const E = { haru_n: [3, 4, 5] }; // 내추럴만 첫 불(125℃까지)을 따로 고른다. 사람은 중간에 불을 바꿀 수 있어서
  for (const e of (E[b] || [0])) for (const h1 of H) for (const h2 of H) for (const h3 of H) for (const a1 of A) for (const a2 of A) for (const a3 of A) for (let k = 1; k <= 5; k++) {
    const p = { h: { early: e || null, dry: h1, maillard: h2, dev: h3 }, a: { dry: a1, maillard: a2, dev: a3 }, k };
    const x = run(b, d, p), dev = x.s.fcAt === null ? 0 : x.s.t - x.s.fcAt;
    if (!(x.s.bt >= t.from && x.s.bt <= t.to && dev >= t.dmin && dev <= t.dmax)) continue;
    const win = x.j.n === 2;
    if (R.ok(x, t, p)) { fo++; if (win) fw++; } else { no++; if (win) nw++; }
  }
  const pc = (w, n) => n ? (100 * w / n).toFixed(0) + '% (' + n + '판)' : '-';
  console.log(`${C.DAYS[d].label} ${b.padEnd(7)} 규칙 따름 ${pc(fw, fo).padStart(12)}  안 따름 ${pc(nw, no).padStart(12)}   규칙: ${R.what}`);
}
