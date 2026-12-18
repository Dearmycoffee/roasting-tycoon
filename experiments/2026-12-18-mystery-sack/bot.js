var C=require('./core.js');
function roast(beanId,day,h0,h1,gear,dropAfter,air){var s=C.newRoast(beanId,day,gear);
 while(!s.done){var h=s.bt<150?h0:h1; C.step(s,h,air); if(C.canDrop(s)&&s.t-s.fcAt>=dropAfter){C.drop(s);}}
 var r=C.cup(s);return {r:r,j:C.judge(day,r.cup),dry:s.dryEnd};}
['cumbre','sol','haru','sack'].forEach(function(b){var best=[0,null],n=0,tot=0;
 for(var h0=2;h0<=5;h0++)for(var h1=2;h1<=5;h1++)for(var d=30;d<=240;d+=15)for(var a=0;a<=2;a++){var o=roast(b,2,h0,h1,[],d,a);tot++;if(o.j.n==2)n++;if(o.j.n>best[0]||!best[1])best=[o.j.n,{h0:h0,h1:h1,d:d,a:a,dry:o.dry,cup:o.r.cup}];}
 console.log('수요일',b,'납품 성공(2) 비율',(n/tot*100).toFixed(1)+'%',JSON.stringify(best[1]));});
