// SPDX-License-Identifier: GPL-3.0-only
// Fighter build picker: shown on a fresh start and once for older saves; choice saved and used by the menu fighter, story foes and online look.
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:915,height:412}});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
 const url='file://'+path.resolve(__dirname,'../build/index.html'),out=process.argv[2],scr=()=>pg.evaluate(()=>document.querySelector('.scr.on').id),ok=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1;}else console.log('ok',m);};
 await pg.goto(url);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(500);
 ok(await scr()==='s-body','fresh start opens the build picker');
 await pg.click('#b-f');await pg.waitForTimeout(900);await pg.screenshot({path:out+'/pick-f.png'});
 await pg.click('#b-ok');await pg.waitForTimeout(200);ok(await scr()==='s-how','continue goes on to How to play');
 ok(await pg.evaluate(()=>JSON.parse(localStorage.getItem('lanternduel.save')).bd)==='f','female saved');
 ok(await pg.evaluate(()=>G.myLook().bd==='f'&&G.netLook(G.netInfo(),0).bd==='f'),'look and online look carry the build');
 await pg.reload();await pg.waitForTimeout(400);ok(await scr()==='s-menu','second launch goes straight to the menu');
 await pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem('lanternduel.save'));delete s.bd;localStorage.setItem('lanternduel.save',JSON.stringify(s));});await pg.reload();await pg.waitForTimeout(400);
 ok(await scr()==='s-body','old save without a build asks once');await pg.click('#b-back');await pg.waitForTimeout(200);
 ok(await scr()==='s-menu'&&await pg.evaluate(()=>G.sv.bd)==='m','back keeps male and returns to the menu');
 await pg.click('[data-go=opts]');ok((await pg.textContent('#o-body'))==='Fighter: male','options shows the build');
 await pg.click('#o-body');await pg.click('#b-f');await pg.click('#b-ok');await pg.waitForTimeout(200);ok(await scr()==='s-opts'&&(await pg.textContent('#o-body'))==='Fighter: female','options can change it');
 ok(await pg.evaluate(()=>[4,7,9,14,15,21].every(n=>G.foe(n).look.bd==='f')&&[0,1,8,19,23].every(n=>G.foe(n).look.bd==='m')),'story foes have their builds');
 const r=await pg.evaluate(()=>{let f=0;for(let i=0;i<400;i++)if(G.randFoe(10,i*7919).look.bd==='f')f++;return f;});ok(r>60&&r<200,'random foes are a mix ('+r+'/400 female)');
 await pg.click('#s-opts [data-back]');await pg.evaluate(()=>G.dbg.startStory(7));await pg.waitForTimeout(3000);await pg.screenshot({path:out+'/wren.png'});
 ok(!errs.length,'no page errors '+errs.join(';'));await b.close();})();
