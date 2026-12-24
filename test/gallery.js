// SPDX-License-Identifier: GPL-3.0-only
// Contact sheet of poses. BD=f for the female build, Z and DPR for zoom and pixel density.
// Silhouette gallery on a light background: key poses, large. Usage: node test/gallery.js <outdir> <name>
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1000,height:450},deviceScaleFactor:+(process.env.DPR||1)});const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
 await pg.goto('file://'+path.resolve(__dirname,'../build/index.html'));await pg.waitForTimeout(300);const out=process.argv[2],name=process.argv[3]||'g';
 const shots=[];
 for(const wpn of ['fists','katana']){
  await pg.evaluate(([w,BDX])=>{const S=G.sv;S.bd=BDX;S.own.w[w]=0;S.eq.w=w;S.eq.a='rags';S.eq.h='band';G.dbg.startTrain(0);},[wpn,process.env.BD||'m']);await pg.waitForTimeout(300);
  await pg.evaluate(()=>{window.__d=window.__d||G.R.draw;G.R.draw=()=>{};});
  for(const [n,mask] of [['idle',0],['walk',0],['block',0],['a1',16],['k2',32],['ku',36],['kd',40],['jump',0],['crouch',0],['hit',0],['hv',0],['win',0]]){
   await pg.evaluate(([n,mask,ZZ])=>{const m=G.dbg.match,s=m.s,f=s.p[0],C=m.C;m.paused=true;s.ph=1;f.x=500;s.p[1].x=1400;f.st=0;f.mv=-1;f.bb=0;f.pi=0;f.t=0;s.hs=0;s.tm=5000;f.face=1;f.y=0;f.vy=0;f.vx=0;f.en=0;
     const step=k=>G.simStep(s,k,0,C);
     if(n==='hit'){f.st=G.ST.HIT;f.t=5;f.bs=18;f.hl=1;f.cc=0;}else if(n==='block'){f.st=G.ST.BSTUN;f.t=2;f.bs=12;f.cr=0;}
     else if(n==='walk'){f.st=G.ST.WALK;f.wd=1;f.t=11;}else if(n==='jump'){f.st=G.ST.JUMP;f.t=10;f.y=70;}else if(n==='crouch'){f.st=G.ST.CROUCH;f.t=10;}
     else if(n==='win'){f.st=G.ST.WIN;f.t=40;}
     else if(n==='hv'){f.st=G.ST.ATK;f.mv=17;f.mt=C[0].fr[17][0]+1;}
     else if(n!=='idle'){const id=C[0].mv.findIndex(v=>v.n===n);step(mask);step(0);let g=0;while(!(f.mv===id&&f.mt>=C[0].fr[id][0]+1)&&g++<200)step(0);}
     f.x=500;s.pr.length=0;const fx=G.R.fx;fx.sp.length=0;fx.fxs.length=0;fx.tx.length=0;fx.trail[0].pts.length=0;
     const ch={n:'Gallery',sky:['#d9d2c4','#e9e3d7','#f3eee4'],sun:'#ffffff',gnd:['#cfc6b4','#b3a993'],kind:'none',acc:'#888'};
     const Z=ZZ;for(let k=0;k<45;k++)window.__d({s,C,looks:m.looks,names:m.names,time:k/60,ch,dt:16.667,camL:500-250/Z,zoom:Z,solo:true});},[n,mask,+(process.env.Z||1.6)]);
   const cx=Math.round(250*1000/await pg.evaluate(()=>G.R.VW))-115;const zz=+(process.env.Z||1.6)/1.6;shots.push(await pg.screenshot({clip:{x:Math.max(0,Math.round(cx+115-120*zz)),y:Math.max(0,Math.round(445-375*zz)),width:Math.round(240*zz),height:Math.min(450,Math.round(375*zz))}}));}}
 const fs=require('fs');shots.forEach((s,i)=>fs.writeFileSync(out+'/'+name+i+'.png',s));
 console.log('poses',shots.length,'errors',errs);await b.close();})();
