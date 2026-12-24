// SPDX-License-Identifier: GPL-3.0-only
// Update check and invite links, with GitHub's answer faked.
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const cx=await b.newContext({viewport:{width:915,height:412}});const pg=await cx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
 const url='file://'+path.resolve(__dirname,'../build/index.html'),repo=require('../brand.json').repo,ok=(c,m)=>{console.log(c?'ok':'FAIL',m);if(!c)process.exitCode=1;};
 let tag='v99.0.0',calls=0,status=200,link='https://github.com/'+repo+'/releases/download/v99.0.0/Game.html';
 await cx.route('https://api.github.com/**',r=>{calls++;r.fulfill({status,headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:JSON.stringify({tag_name:tag,body:'- First thing\n- Second **thing** <img src=x onerror=alert(1)>',assets:[{name:'Game.html',browser_download_url:link}]})});});
 let went='';await cx.route('https://github.com/**',r=>{went=r.request().url();r.fulfill({status:204});});
 await cx.route('wss://**',r=>r.abort());
 const on=()=>pg.evaluate(()=>document.getElementById('o-new').classList.contains('on')),set=o=>pg.evaluate(o=>{Object.assign(G.sv,o);G.save();},o);
 await pg.goto(url);await pg.waitForTimeout(500);ok(calls===1&&!await on(),'first run: checks, but does not interrupt the setup screens');
 await pg.click('#b-ok');await pg.click('#s-how [data-back]');await pg.waitForTimeout(200);ok(await on(),'offered once back in the menu');
 ok((await pg.textContent('#u-notes')).indexOf('\u2022 Second thing <img')>=0,'notes are shown as plain text');await pg.screenshot({path:(process.argv[2]||'/tmp')+'/update.png'});
 await pg.click('#u-get');await pg.waitForTimeout(300);ok(went===link,'download opens the release file');
 await pg.reload();await pg.waitForTimeout(400);ok(calls===1,'not checked again the same day');
 await set({updAt:0});await pg.reload();await pg.waitForTimeout(500);ok(await on(),'checked again the next day');await pg.click('#u-skip');
 await set({updAt:0});await pg.reload();await pg.waitForTimeout(500);ok(!await on(),'a skipped version stays quiet');
 await pg.click('[data-go=opts]');await pg.screenshot({path:(process.argv[2]||'/tmp')+'/options.png'});await pg.click('#o-updnow');await pg.waitForTimeout(300);ok(await on(),'Check now still shows it');await pg.click('#u-later');
 link='https://evil.example/x.html';await pg.click('#o-updnow');await pg.waitForTimeout(300);went='';await pg.click('#u-get');await pg.waitForTimeout(300);ok(went.endsWith('/releases/latest'),'links outside the releases are ignored');
 tag='v'+require('../brand.json').version;await pg.click('#o-updnow');await pg.waitForTimeout(300);ok((await pg.textContent('#g-title'))==='Up to date','same version: up to date');await pg.click('#g-ok');
 status=403;await pg.click('#o-updnow');await pg.waitForTimeout(300);ok((await pg.textContent('#g-title'))==='No answer','GitHub down: says so');await pg.click('#g-ok');
 const n=calls;await pg.click('#o-upd');await set({updAt:0});await pg.reload();await pg.waitForTimeout(400);ok(calls===n,'off means no check');
 ok(await pg.evaluate(()=>G.UPD.newer('1.10.0','1.9.3')&&!G.UPD.newer('1.8.0','1.8.0')&&!G.UPD.newer('1.8','1.8.1')),'versions compare as numbers');
 await pg.click('[data-go=online]');await pg.click('#on-create');await pg.waitForTimeout(200);const code=await pg.textContent('#on-show');await pg.click('#on-link');await pg.waitForTimeout(200);
 ok(/copied|github\.io/.test(await pg.textContent('#on-link')),'invite link can be copied');await pg.screenshot({path:(process.argv[2]||'/tmp')+'/lobby.png'});
 const p2=await cx.newPage();p2.on('pageerror',e=>errs.push(String(e)));await p2.goto(url+'#'+code);await p2.waitForTimeout(400);ok(await p2.evaluate(()=>document.querySelector('.scr.on').id)==='s-online'&&(await p2.textContent('#on-show'))===code,'invite link joins the room');
 ok(!errs.length,'no page errors '+errs.join(';'));await b.close();})();
