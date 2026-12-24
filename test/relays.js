// SPDX-License-Identifier: GPL-3.0-only
// Plays by room code over the real public relays. Needs internet access. Fails if two players can't get a match going.
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const url='file://'+path.resolve(__dirname,'../build/index.html');
 const mk=async q=>{const cx=await b.newContext({viewport:{width:915,height:412}});await cx.route('https://api.github.com/**',r=>r.abort());const p=await cx.newPage();await p.goto(url+q);await p.waitForTimeout(300);await p.click('#b-ok');await p.click('#s-how [data-back]');await p.click('[data-go=online]');return p;};
 const list=await (async()=>{const p=await mk('');const l=await p.evaluate(()=>G.NETCFG.mqtt);await p.close();return l;})();
 const play=async(label,q)=>{const h=await mk(q),j=await mk(q),t=Date.now();let r;
  try{await h.click('#on-create');await h.waitForFunction(()=>/open/.test(document.getElementById('on-status').textContent),null,{timeout:12000});
   await j.fill('#on-code',await h.textContent('#on-show'));await j.click('#on-join');
   for(const p of [h,j])await p.waitForFunction(()=>G.dbg.match&&G.dbg.match.sess&&G.dbg.match.sess.cur>400,null,{timeout:40000});
   const s=await h.evaluate(()=>{const m=G.dbg.match;return{mode:G.dbg.net.mode,rtt:Math.round(m.sess.rtt),desync:!!m.sess.desync};});r=!s.desync;console.log((r?'OK   ':'FAIL ')+label+'  '+JSON.stringify(s)+'  '+(Date.now()-t)+' ms');}
  catch(e){r=false;console.log('FAIL '+label+'  '+(await h.textContent('#on-status'))+' / '+(await j.textContent('#on-status').catch(()=>'')));}
  await h.close();await j.close();return r;};
 const direct=await play('normal room',''),relay=await play('relay only','?noice=1&nortc=1');
 for(const u of list)await play('only '+u,'?nopj=1&nortc=1&mq='+encodeURIComponent(u));
 await b.close();if(!direct||!relay)process.exit(1);})();
