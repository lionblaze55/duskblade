// SPDX-License-Identifier: GPL-3.0-only
// Keyboard play, key binding and window scaling.
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const out=process.argv[2];const url='file://'+path.resolve(__dirname,'../build/index.html');const errs=[];
 // 1) 1920x1080 desktop: menu, options, key bindings, rebinding flow, fight in keyboard mode
 const pg=await b.newPage({viewport:{width:1920,height:1080}});pg.on('pageerror',e=>errs.push(String(e)));
 await pg.goto(url);await pg.waitForTimeout(400);
 const rot=await pg.evaluate(()=>getComputedStyle(document.getElementById('rot')).display);
 await pg.screenshot({path:out+'/d_help.png'});
 await pg.click('#b-ok');await pg.click('#s-how [data-back]');await pg.waitForTimeout(1500);await pg.screenshot({path:out+'/d_menu.png'});
 await pg.click('[data-go=opts]');await pg.waitForTimeout(200);const ctlTxt=await pg.textContent('#o-ctl');await pg.screenshot({path:out+'/d_opts.png'});
 await pg.click('#o-keys');await pg.waitForTimeout(200);
 await pg.click('[data-ka=A][data-ki="0"]');const capTxt=await pg.textContent('[data-ka=A][data-ki="0"]');
 await pg.keyboard.press('KeyF');await pg.waitForTimeout(100);
 // binding a key already used elsewhere steals it: put KeyD (move right) onto Kick slot 2
 await pg.click('[data-ka=K][data-ki="1"]');await pg.keyboard.press('KeyD');await pg.waitForTimeout(100);
 await pg.screenshot({path:out+'/d_keys.png'});
 const keys=await pg.evaluate(()=>JSON.stringify(G.sv.opt.keys));
 await pg.keyboard.press('Escape');await pg.waitForTimeout(150);const afterEsc=await pg.evaluate(()=>[...document.querySelectorAll('.scr.on')].map(e=>e.id).join());
 await pg.keyboard.press('Escape');await pg.waitForTimeout(150);
 await pg.evaluate(()=>{G.dbg.startTrain(0);});await pg.waitForTimeout(2300);
 await pg.evaluate(()=>{const m=G.dbg.match;m.ai.q=[[0,9999]];m.ai.think=999;});
 await pg.keyboard.press('KeyF',{delay:40});await pg.waitForTimeout(60);
 const atk=await pg.evaluate(()=>{const f=G.dbg.match.s.p[0];return f.mv>=0?G.dbg.match.C[0].mv[f.mv].n:'none';});
 await pg.keyboard.down('ArrowRight');await pg.waitForTimeout(400);const x1=await pg.evaluate(()=>G.dbg.match.s.p[0].x);await pg.keyboard.up('ArrowRight');
 await pg.keyboard.down('KeyD');await pg.waitForTimeout(300);await pg.keyboard.up('KeyD');
 await pg.screenshot({path:out+'/d_fight.png'});
 await pg.keyboard.press('KeyP');await pg.waitForTimeout(150);const paused=await pg.evaluate(()=>G.dbg.match.paused);
 console.log('1920x1080 rotate-overlay:',rot,'| controls button:',JSON.stringify(ctlTxt),'| capture label:',JSON.stringify(capTxt));
 console.log('bindings after edits:',keys);console.log('Esc from bindings ->',afterEsc,'| F pressed in fight ->',atk,'| arrow right moved to x',Math.round(x1),'| P paused:',paused);
 // 2) ultra-wide 2560x1080 fight
 const p2=await b.newPage({viewport:{width:2560,height:1080}});await p2.goto(url);await p2.waitForTimeout(300);
 await p2.evaluate(()=>{G.dbg.startTrain(0.5);});await p2.waitForTimeout(3000);await p2.screenshot({path:out+'/d_ultra.png'});
 const cam=await p2.evaluate(()=>({VW:Math.round(G.R.VW),z:G.R.fx.z.toFixed(2),visible:Math.round(G.R.VW/G.R.fx.z)}));console.log('ultra-wide camera',JSON.stringify(cam),'(visible must be <= 1600 stage)');
 // 3) portrait desktop window
 const p3=await b.newPage({viewport:{width:900,height:1100}});await p3.goto(url);await p3.waitForTimeout(300);await p3.click('#b-ok');await p3.click('#s-how [data-back]');await p3.waitForTimeout(1200);await p3.screenshot({path:out+'/d_portrait.png'});
 console.log('portrait rotate-overlay:',await p3.evaluate(()=>getComputedStyle(document.getElementById('rot')).display));
 // 4) phone (touch) still gets touch controls by default
 const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true});const p4=await ctx.newPage();await p4.goto(url);await p4.waitForTimeout(300);
 await p4.evaluate(()=>{G.dbg.startTrain(0.2);});await p4.waitForTimeout(2300);await p4.screenshot({path:out+'/d_phone.png'});
 console.log('errors',errs);await b.close();})();
