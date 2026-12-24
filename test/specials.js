// SPDX-License-Identifier: GPL-3.0-only
// Screenshots of every weapon's special.
// Contact sheet: each weapon's signature special at several frames, driven by the real simulation so leaps and dashes are in place
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:915,height:412}});const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
 await pg.goto('file://'+path.resolve(__dirname,'../build/index.html'));await pg.waitForTimeout(300);const out=process.argv[2];let n=0;
 const W=[['fists',70],['knives',150],['staff',180],['katana',160],['sai',80],['axes',220],['glaive',120],['nodachi',260]];
 const FR=[4,12,20,28,36,44];
 for(const [id,dist] of W){
  await pg.evaluate(([id])=>{G.sv.own.w[id]=0;G.sv.eq.w=id;G.dbg.startTrain(0);},[id]);await pg.waitForTimeout(250);
  await pg.evaluate(()=>{window.__d=window.__d||G.R.draw;G.R.draw=()=>{};});
  for(const fr of FR){
   const info=await pg.evaluate(([dist,fr])=>{const m=G.dbg.match,C=m.C,s=G.simInit(C,5);s.ph=1;s.p[0].x=600;s.p[1].x=600+dist;s.p[0].en=100;let k=0;
     while(!(s.p[0].st===G.ST.SPEC&&s.p[0].t>=fr)&&k++<200)G.simStep(s,k<26?G.IN.H:0,0,C);
     m.s=s;m.paused=true;const cx=s.p[0].x;for(let j=0;j<5;j++)window.__d({s,C,looks:m.looks,names:m.names,time:j/60,ch:G.CHAPTERS[0],dt:16.667,camL:cx-330/1.15,zoom:1.15,solo:false});
     return{st:s.p[0].st,t:s.p[0].t,y:Math.round(s.p[0].y)};},[dist,fr]);
   await pg.screenshot({path:out+'/sp'+(n++)+'.png',clip:{x:150,y:60,width:560,height:330}});}
  await pg.evaluate(()=>{G.R.draw=window.__d;G.dbg.match.paused=false;});}
 console.log('frames',n,'errors',errs);await b.close();})();
