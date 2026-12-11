// 규칙대로(목표 색 구간 + 크랙 뒤 시간) 볶았을 때 맞는 생두로 몇 % 성공하나.
// bot2.js와 같은 조합(화력 3~5 × 바람 3단계 × 크랙 뒤 1~5칸, 장비 없음)을 다 돌려 보고,
// 배출 온도가 DAYS[d].target.from~to 안이고 크랙 뒤 시간이 dmin~dmax 안인 판만 골라 성공(조건 둘 다) 비율을 센다.
// 쓰는 법: node bands.js        (월·화·수 전부)
//          node bands.js 1      (화요일만)
const C = require('./core.js');

function run(bean, day, gear, pol) {
  const s = C.newRoast(bean, day, gear);
  while (!s.done) {
    const ph = C.phaseOf(s);
    C.step(s, pol.h[ph], pol.a[ph]);
    if (s.fcAt !== null && s.t - s.fcAt >= pol.k * 30 && !s.done) C.drop(s);
  }
  if (process.env.LEFT) s.quakersLeft = C.bean(bean).look.quakers || 0; // LEFT=1: 식힘판에서 하얀 콩을 하나도 안 골라냈다고 보고 잰다
  const c = C.cup(s);
  return { s, j: C.judge(day, c.cup) };
}

const H = [3, 4, 5], A = [0, 1, 2];
const days = process.argv[2] ? [+process.argv[2]] : [0, 1, 2];

for (const d of days) {
  const t = C.DAYS[d].target;
  console.log(C.DAYS[d].label + `  목표 ${t.from}~${t.to}℃, 크랙 뒤 ${t.dmin}~${t.dmax}초`);
  for (const b of C.BEANS) {
    let inBand = 0, ok = 0, all = 0, okAll = 0;
    for (const h1 of H) for (const h2 of H) for (const h3 of H)
    for (const a1 of A) for (const a2 of A) for (const a3 of A)
    for (let k = 1; k <= 5; k++) {
      const r = run(b.id, d, [], { h: { dry: h1, maillard: h2, dev: h3 }, a: { dry: a1, maillard: a2, dev: a3 }, k });
      const dev = r.s.fcAt === null ? 0 : r.s.t - r.s.fcAt;
      const win = r.j.n === 2;
      all++; if (win) okAll++;
      if (r.s.bt >= t.from && r.s.bt <= t.to && dev >= t.dmin && dev <= t.dmax) { inBand++; if (win) ok++; }
    }
    const pct = inBand ? (100 * ok / inBand).toFixed(0) + '%' : '-';
    console.log(`   ${b.id.padEnd(7)} 구간 안 ${String(inBand).padStart(5)}판 중 성공 ${pct.padStart(4)}   (전체 ${all}판 중 ${(100 * okAll / all).toFixed(1)}%)`);
  }
}
