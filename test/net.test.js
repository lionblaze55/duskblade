// SPDX-License-Identifier: GPL-3.0-only
// Online: two real browsers play full duels by room code through a local relay.
const {chromium}=require('playwright');const path=require('path');const broker=require('../tools/minibroker.js')(9377);
const url='file://'+path.resolve(__dirname,'../build/index.html');
async function mk(b,q){const cx=await b.newContext({viewport:{width:915,height:412}});const pg=await cx.newPage();pg.errs=[];pg.on('pageerror',e=>pg.errs.push(String(e)));
  await pg.goto(url+'?mq=ws://127.0.0.1:9377/mqtt&nopj=1&noice=1'+q);await pg.waitForTimeout(300);await pg.click('#b-ok');await pg.click('#s-how [data-back]');await pg.click('[data-go=online]');return pg;}
const st=pg=>pg.evaluate(()=>{const m=G.dbg.match;return m&&m.sess?{f:m.sess.cur,ph:m.s.ph,win:m.s.win,me:m.me,desync:m.sess.desync,rb:m.sess.rollbacks,mode:G.dbg.net&&G.dbg.net.mode,sum:G.simSum(m.s),over:m.over,rtt:Math.round(m.sess.rtt),hp:m.s.p.map(p=>p.hp),w:m.s.w.join('-')}:null;});
async function duel(b,q,label,expectMode){
  const h=await mk(b,q),j=await mk(b,q);
  await h.fill('#on-name','Hosty');await h.click('#on-create');await h.waitForTimeout(500);
  const code=await h.textContent('#on-show');
  await j.fill('#on-name','Joiny');await j.fill('#on-code',code.toLowerCase());await j.click('#on-join');
  await h.waitForFunction(()=>G.dbg.match&&G.dbg.match.sess,null,{timeout:15000});await j.waitForFunction(()=>G.dbg.match&&G.dbg.match.sess,null,{timeout:15000});
  await h.waitForTimeout(2500);
  // host rushes and mashes, joiner moves around a bit
  await h.keyboard.down('d');await h.waitForTimeout(1600);await h.keyboard.up('d');await h.keyboard.down('s');let t0=Date.now(),n=0;
  for(;;){await h.keyboard.press(n%5===4?'k':'j',{delay:30});if(n%9===0)await j.keyboard.press(['j','k','w','a'][n%4],{delay:30});n++;await h.waitForTimeout(90);
    if(n%40===0){await h.keyboard.up('s');await h.keyboard.down('d');await h.waitForTimeout(700);await h.keyboard.up('d');await h.keyboard.down('s');}
    const a=await st(h);if(a.over||Date.now()-t0>150000)break;}
  await h.keyboard.up('s');
  await j.waitForFunction(()=>G.dbg.match.over,null,{timeout:10000});
  const a=await st(h),c=await st(j);
  const ok=a.ph===3&&c.ph===3&&a.win===c.win&&a.sum===c.sum&&!a.desync&&!c.desync&&a.mode===expectMode&&c.mode===expectMode;
  console.log(label,ok?'OK':'FAIL',JSON.stringify(a),JSON.stringify(c),'names',await h.evaluate(()=>G.dbg.match.names.join(' vs ')),'errs',h.errs,j.errs);
  if(label.indexOf('shot')>=0)await h.screenshot({path:process.argv[2]+'/netresult.png'});
  // rematch
  await j.click('#r-btn button');await h.waitForTimeout(400);const sub=await h.textContent('#r-sub');await h.click('#r-btn button');
  await h.waitForFunction(()=>G.dbg.match&&!G.dbg.match.over&&G.dbg.match.sess.cur>120,null,{timeout:15000});await j.waitForFunction(()=>G.dbg.match&&!G.dbg.match.over&&G.dbg.match.sess.cur>120,null,{timeout:15000});
  await h.screenshot({path:process.argv[2]+'/net-'+expectMode+'.png'});
  console.log('  rematch OK, prompt on host was:',JSON.stringify(sub));
  // joiner leaves mid-fight -> host should get the win
  await j.keyboard.press('Escape');await j.click('#p-quit');await h.waitForFunction(()=>G.dbg.match&&G.dbg.match.over,null,{timeout:10000});
  console.log('  leave OK:',await h.textContent('#r-title'),'/',await h.textContent('#r-sub'));
  await h.context().close();await j.context().close();return ok;}
(async()=>{const b=await chromium.launch();let ok=true;
  ok=await duel(b,'','direct WebRTC (shot)','direct')&&ok;
  ok=await duel(b,'&nortc=1','relay only','relay')&&ok;
  // wrong code
  const x=await mk(b,'');await x.fill('#on-code','ZZZZZ');await x.click('#on-join');await x.waitForSelector('#o-msg.on',{timeout:40000});console.log('wrong code ->',await x.textContent('#g-text'));
  // third player into a full room
  const h=await mk(b,''),j=await mk(b,''),z=await mk(b,'');await h.click('#on-create');await h.waitForTimeout(400);const code=await h.textContent('#on-show');
  await j.fill('#on-code',code);await j.click('#on-join');await j.waitForFunction(()=>G.dbg.match&&G.dbg.match.sess,null,{timeout:15000});
  await z.fill('#on-code',code);await z.click('#on-join');await z.waitForSelector('#o-msg.on',{timeout:40000});console.log('third player ->',await z.textContent('#g-text'));
  console.log('broker publishes',broker.pubs());await b.close();broker.close();process.exit(ok?0:1);})().catch(e=>{console.error(e);process.exit(1);});
