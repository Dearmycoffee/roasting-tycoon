const C=require('./core.js');
function run(bean,day,gear,pol){let s=C.newRoast(bean,day,gear);while(!s.done){const ph=C.phaseOf(s);C.step(s,pol.h[ph],pol.a[ph]);if(s.fcAt!==null&&s.t-s.fcAt>=pol.k*30&&!s.done)C.drop(s);}const c=C.cup(s);return{c,j:C.judge(day,c.cup),s}}
const H=[3,4,5],A=[0,1,2];const G={none:[],dehum:['dehum'],cyclone:['cyclone'],tray:['tray']};
const days=process.argv[2]?[+process.argv[2]]:[0,1,2];
for(const d of days){for(const g in G){const out=[];for(const b of C.BEANS){let p=0,t=0;for(const h1 of H)for(const h2 of H)for(const h3 of H)for(const a1 of A)for(const a2 of A)for(const a3 of A)for(let k=1;k<=5;k++){t++;if(run(b.id,d,G[g],{h:{dry:h1,maillard:h2,dev:h3},a:{dry:a1,maillard:a2,dev:a3},k}).j.n===2)p++}const nv=run(b.id,d,G[g],{h:{dry:4,maillard:4,dev:4},a:{dry:1,maillard:1,dev:1},k:2});out.push(b.id+' '+(100*p/t).toFixed(1)+'% naive='+nv.j.n+' '+JSON.stringify(nv.c.cup))}console.log(C.DAYS[d].label,g);out.forEach(o=>console.log('   '+o))}}
