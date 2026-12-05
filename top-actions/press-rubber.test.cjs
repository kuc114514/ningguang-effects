const A=require('node:assert/strict'),M=require('./motion-math.js');let n=0;const near=(a,b)=>A.ok(Math.abs(a-b)<1e-8,`${a} vs ${b}`);function t(s,f){f();console.log('PASS',++n,s)}
t('rint ties even',()=>{near(M.roundEven(2.5),2);near(M.roundEven(3.5),4)});
t('press low endpoint',()=>near(M.pressProfile(20,20,1).scale,.85));
t('press high endpoint',()=>near(M.pressProfile(150,150,1).scale,.97));
t('square jelly',()=>{let p=M.pressProfile(140,140,3.5);A.equal(p.aspectActive,false);A.deepEqual(p.down,[0,.25]);A.deepEqual(p.up,[.6,.5])});
t('strict aspect threshold',()=>A.equal(M.pressProfile(200,100,1).aspectActive,false));
t('candy branch',()=>{const p=M.pressProfile(201,100,1);A.equal(p.aspectActive,true);A.deepEqual(p.down,[0,.3])});
t('extreme aspect',()=>near(M.pressProfile(1500,100,1).scale,.985));
t('nonlinear cubic not linear',()=>{let p=M.pressProfile(40,40,1);A.ok(p.scale>.85+.12*(1600-400)/(22500-400))});
t('zero safe',()=>near(M.pressProfile(0,100,1).scale,1));
t('actual units pair',()=>{const p=M.sourceTouchProfile(82,82,{sourcePxPerUnit:1216/720,sourceDensity:3.5});near(p.maxDistance,525*720/1216);near(p.totalDistance,98*720/1216);near(p.rubberDistance,98*720/1216)});
t('40dp recording estimate',()=>A.ok(Math.abs(40*3.5*720/1216-82)<1));
t('wrong density-only conversion detectable',()=>A.notEqual(M.sourceTouchProfile(82,82,{sourceDensity:3.5}).maxDistance,M.sourceTouchProfile(82,82,{sourceDensity:3.5,sourcePxPerUnit:1216/720}).maxDistance));
t('menu physical area reduces maxScale',()=>{const p=M.sourceTouchProfile(349,282,{sourceDensity:3.5,sourcePxPerUnit:1216/720});A.ok(p.maxScale<1.1);near(p.response,.45)});
t('rubber odd bounded',()=>{near(M.rubber(-100,.05,98),-M.rubber(100,.05,98));A.ok(M.rubber(1e9,.05,98)<98)});
console.log(n+' press/rubber tests passed');
