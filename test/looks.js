// SPDX-License-Identifier: GPL-3.0-only
// Renders the idle and attack pose for a range of looks (hats, coats, armour) so outfits can be checked side by side.
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1000,height:450},deviceScaleFactor:2});const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
 await pg.goto('file://'+path.resolve(__dirname,'../build/index.html'));await pg.waitForTimeout(300);
 await pg.evaluate(()=>{G.dbg.startTrain(0);});await pg.waitForTimeout(300);await pg.evaluate(()=>{window.__d=G.R.draw;G.R.draw=()=>{};});
 const L=[['band','coat',0,'fist'],['kasa','gi',1,'blade'],['knot','robe',2,'staff'],['hood','coat',2,'knives'],['long','gi',3,'glaive'],['bald','robe',1,'sai'],['mask','gi',3,'great'],['horns','coat',4,'axe']];
 const shots=[];
 for(const lk of L)for(const at of [0,1]){
  await pg.evaluate(([lk,at])=>{const m=G.dbg.match,s=m.s,f=s.p[0];m.paused=true;s.ph=1;m.looks[0]=Object.assign({},m.looks[0],{hat:lk[0],coat:lk[1],ar:lk[2],w:lk[3],ench:null});
    f.x=500;s.p[1].x=1400;f.st=0;f.mv=-1;f.t=0;f.face=1;f.y=0;f.vy=0;f.vx=0;s.hs=0;
    if(at){f.st=G.ST.ATK;f.mv=0;f.mt=m.C[0].fr[0][0]+1;}
    const ch={n:'G',sky:['#d9d2c4','#e9e3d7','#f3eee4'],sun:'#ffffff',gnd:['#cfc6b4','#b3a993'],kind:'none',acc:'#888'};
    G.R.fx.cl&&(G.R.fx.cl[0]=null);
    for(let k=0;k<45;k++)window.__d({s,C:m.C,looks:m.looks,names:m.names,time:k/60,ch,dt:16.667,camL:500-250/1.6,zoom:1.6,solo:true});},[lk,at]);
  shots.push(await pg.screenshot({clip:{x:135,y:70,width:240,height:375}}));}
 const fs=require('fs');shots.forEach((s,i)=>fs.writeFileSync(process.argv[2]+'/look'+i+'.png',s));console.log('shots',shots.length,'errors',errs);await b.close();})();
