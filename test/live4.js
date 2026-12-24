// SPDX-License-Identifier: GPL-3.0-only
// Heavy charge and special in a live match.
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const out=process.argv[2];const errs=[];
 const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true});const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(String(e)));
 await pg.goto('file://'+path.resolve(__dirname,'../build/index.html'));await pg.waitForTimeout(300);
 await pg.evaluate(()=>{G.sv.own.w.katana=0;G.sv.eq.w='katana';G.sv.own.e.thunder=0;G.sv.eq.e='thunder';G.dbg.startDuel();});await pg.waitForTimeout(2400);
 await pg.evaluate(()=>{const m=G.dbg.match;m.ai.q=[[0,9999]];m.ai.think=999;m.s.p[0].x=700;m.s.p[1].x=860;m.s.p[0].en=60;});
 // charge with partial bar (hold the Heavy button on screen)
 const vw=await pg.evaluate(()=>G.R.VW),sc=915/vw,H=[(vw-96)*sc,318*412/540];
 await pg.screenshot({path:out+'/l_hud.png'});
 const cdp=await ctx.newCDPSession(pg);const tp=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
 await tp('touchStart',[{x:H[0],y:H[1],id:1}]);await pg.waitForTimeout(650);await pg.screenshot({path:out+'/l_charge.png'});
 await tp('touchEnd',[]);await pg.waitForTimeout(330);await pg.screenshot({path:out+'/l_heavy.png'});
 const r1=await pg.evaluate(()=>({pw:G.dbg.match.s.p[0].pw,en:Math.round(G.dbg.match.s.p[0].en)}));
 await pg.waitForTimeout(900);
 await pg.evaluate(()=>{const m=G.dbg.match;m.s.p[0].x=700;m.s.p[1].x=860;m.s.p[0].en=100;m.s.p[0].st=0;m.s.p[1].st=0;});await pg.waitForTimeout(100);
 await pg.screenshot({path:out+'/l_ready.png'});
 await tp('touchStart',[{x:H[0],y:H[1],id:1}]);await pg.waitForTimeout(420);await pg.screenshot({path:out+'/l_banner.png'});await pg.waitForTimeout(500);await tp('touchEnd',[]);
 await pg.waitForTimeout(250);await pg.screenshot({path:out+'/l_special.png'});
 console.log('heavy after 650ms hold with 60 bar:',JSON.stringify(r1),'errors',errs);await b.close();})();
