// SPDX-License-Identifier: GPL-3.0-only
// Takes the store and website screenshots (docs/screenshots) from the built game.
const {chromium}=require('playwright'),path=require('path'),root=path.join(__dirname,'..'),out=path.join(root,'docs/screenshots');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:960,height:540},hasTouch:true,deviceScaleFactor:2});const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
 const snap=n=>pg.screenshot({path:path.join(out,n+'.png')});
 await pg.goto('file://'+path.join(root,'build/index.html'));await pg.waitForTimeout(300);
 await pg.evaluate(()=>{Object.assign(G.sv,{bd:'f',stage:14,coins:4200,lv:9,name:'Traveller'});G.sv.own.w={fists:2,katana:1,staff:0};G.sv.eq.w='katana';G.save();});await pg.reload();await pg.waitForTimeout(900);await snap('1-menu');
 // fights: let the AI drive the player too, and keep the frame with the most going on
 const fight=async(name,n,from,to,sp)=>{await pg.evaluate(n=>G.dbg.startStory(n),n);await pg.waitForTimeout(150);
  await pg.evaluate(([from,to,sp])=>{const m=G.dbg.match,ai=G.mkAI(0.9,7);let hit=0;m.paused=true;if(sp){m.s.p[0].en=100;m.s.p[1].en=70;}for(let i=0;i<to;i++){const s=m.s,f=s.p[0];if(m.s.ph===3)break;let inp=G.aiIn(ai,s,0,m.C);if(sp&&f.en>=100&&i>from-120)inp=G.IN.H;const ev=G.simStep(s,inp,G.aiIn(m.ai,s,1,m.C),m.C);for(const e of ev){G.R.event(e,s,m.C);if(i>from&&(sp?e.k==='hit'&&f.st===G.ST.SPEC:e.k==='hit'))hit=1;}
    G.R.draw({s,C:m.C,looks:m.looks,names:m.names,time:i/60,ch:m.ch,dt:16.667});if(hit&&++hit>4)break;}},[from,to,sp||0]);await pg.waitForTimeout(120);await snap(name);await pg.evaluate(()=>{document.getElementById('p-quit').onclick();});};
 await fight('2-ember-fields',3,260,2500);await fight('3-bamboo-hollow',7,420,2500);await fight('4-special',11,300,2500,1);await fight('5-ash-monastery',15,350,2500);await fight('6-hollow-throne',23,300,2500);
 await pg.click('[data-go=armory]');await pg.waitForTimeout(400);await snap('7-armory');await pg.click('#s-armory [data-back]');
 await pg.click('[data-go=opts]');await pg.click('[data-go=about]');await pg.waitForTimeout(300);await pg.screenshot({path:process.argv[2]||'/tmp/about.png'});await pg.click('#s-about [data-back]');await pg.click('#s-opts [data-back]');
 await pg.evaluate(()=>{G.sv.stage=16;G.sv.seen=-1;});await pg.evaluate(()=>G.dbg.startStory(16));await pg.waitForTimeout(300);await pg.screenshot({path:'/tmp/intro.png'});
 console.log('errors',errs);await b.close();})();
