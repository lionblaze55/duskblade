// SPDX-License-Identifier: GPL-3.0-only
'use strict';
(function(G){
const $=id=>document.getElementById(id),IN=G.IN,R=G.R,A=G.audio;
const qs=new URLSearchParams(location.search);
if(qs.get('mq')){G.NETCFG.mqtt=qs.get('mq').split(',');}
if(qs.get('nopj'))G.NETCFG.peerjs=null;
if(qs.get('noice'))G.NETCFG.ice=[];
if(qs.get('p2pwait'))G.NETCFG.p2pWait=+qs.get('p2pwait');
if(qs.get('nortc'))window.RTCPeerConnection=undefined;
G.load();
let screen='menu',match=null,link=null,net=null,last=0,accT=0,time=0,depth=0,ignorePop=false,tab='w',menuS=null,menuC=null,menuT=0;
// ---------- input ----------
// Keyboard: every action has two bindable keys (by physical key code, so layouts don't matter). Esc always backs out.
const ACT={L:IN.L,R:IN.R,U:IN.U,D:IN.D,A:IN.A,K:IN.K,H:IN.H};
const ACTN={L:'Move left',R:'Move right',U:'Jump',D:'Crouch / low block',A:'Weapon attack',K:'Kick',H:'Heavy (hold to charge)',P:'Pause'};
const KN={ArrowLeft:'\u2190',ArrowRight:'\u2192',ArrowUp:'\u2191',ArrowDown:'\u2193',Space:'Space',Escape:'Esc',Enter:'Enter',Tab:'Tab',Backquote:'`',Minus:'-',Equal:'=',
  BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',ShiftLeft:'L-Shift',ShiftRight:'R-Shift',ControlLeft:'L-Ctrl',ControlRight:'R-Ctrl',
  AltLeft:'L-Alt',AltRight:'R-Alt',CapsLock:'Caps',Backspace:'Bksp',Delete:'Del',Insert:'Ins',Home:'Home',End:'End',PageUp:'PgUp',PageDown:'PgDn'};
const keyName=c=>!c?'\u2014':KN[c]||c.replace(/^Key|^Digit/,'').replace(/^Numpad/,'Num ');
let latch=0,codeMap={},capture=null;const held={};
function remap(){codeMap={};const k=G.sv.opt.keys;for(const a in k)for(const c of k[a])if(c)codeMap[c]=a;}remap();
const hasTouch=('ontouchstart' in window)||navigator.maxTouchPoints>0;let lastInput=hasTouch?'touch':'keys';
const ctlMode=()=>{const o=G.sv.opt.ctl;return o==='touch'||o==='keys'?o:lastInput;};
const ctl={mode:'touch',down:{},joy:null,keyLabel:id=>keyName((G.sv.opt.keys[id]||[])[0]||(G.sv.opt.keys[id]||[])[1]),
  layout(VW){return{joy:[128,410],btn:[{id:'A',x:VW-104,y:440,r:50},{id:'K',x:VW-224,y:474,r:42},{id:'H',x:VW-96,y:318,r:44}]};}};
addEventListener('keydown',e=>{
  if(capture){e.preventDefault();finishCapture(e.code);return;}
  if(e.target.tagName==='INPUT')return;
  const a=codeMap[e.code];
  if(e.code==='Escape'||a==='P'){e.preventDefault();if(!e.repeat)uiBack();return;}
  if(a&&match){e.preventDefault();lastInput='keys';if(!held[e.code])latch|=ACT[a]&240;held[e.code]=1;return;}
  if(!match&&(e.code==='ArrowDown'||e.code==='ArrowUp')){const bs=[...document.querySelectorAll('.scr.on button:not([disabled]),.ovl.on button:not([disabled])')].filter(b=>b.offsetParent);
    if(bs.length){e.preventDefault();const i=bs.indexOf(document.activeElement);bs[(i+(e.code==='ArrowDown'?1:-1)+bs.length)%bs.length].focus();}}});
addEventListener('keyup',e=>{delete held[e.code];});
addEventListener('blur',()=>{for(const k in held)delete held[k];});
function readInput(){let m=0;for(const k in held)m|=ACT[codeMap[k]]||0;
  const j=ctl.joy;if(j){const dx=j.x-j.bx,dy=j.y-j.by,mag=Math.sqrt(dx*dx+dy*dy);if(mag>15){if(dx>mag*0.38)m|=IN.R;else if(dx<-mag*0.38)m|=IN.L;if(dy<-mag*0.6)m|=IN.U;else if(dy>mag*0.5)m|=IN.D;}}
  for(const b in ctl.down)m|=IN[b];m|=latch;latch=0;return m;}
const cv=$('c');
const wp=e=>[e.clientX*R.VW/innerWidth,e.clientY*540/innerHeight];
cv.addEventListener('pointerdown',e=>{e.preventDefault();A.init();if(!match||match.paused||match.over)return;const[x,y]=wp(e),L=ctl.layout(R.VW);
  if(Math.hypot(x-R.VW/2,y-94)<26){uiBack();return;}
  if(e.pointerType==='touch')lastInput='touch';if(ctlMode()==='keys')return;
  for(const b of L.btn)if(Math.hypot(x-b.x,y-b.y)<b.r+14){ctl.down[b.id]=e.pointerId;latch|=IN[b.id];return;}
  if(x<R.VW*0.5&&!ctl.joy){const bx=Math.max(70,x),by=Math.min(470,Math.max(120,y));ctl.joy={id:e.pointerId,bx,by,x:bx,y:by};}});
cv.addEventListener('pointermove',e=>{const j=ctl.joy;if(j&&j.id===e.pointerId){let[x,y]=wp(e),dx=x-j.bx,dy=y-j.by,m=Math.hypot(dx,dy);if(m>58){dx*=58/m;dy*=58/m;}j.x=j.bx+dx;j.y=j.by+dy;}});
const pup=e=>{if(ctl.joy&&ctl.joy.id===e.pointerId)ctl.joy=null;for(const b in ctl.down)if(ctl.down[b]===e.pointerId)delete ctl.down[b];};
cv.addEventListener('pointerup',pup);cv.addEventListener('pointercancel',pup);
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('pointerdown',()=>{A.init();A.music(match?'fight':'menu');},{once:true});
document.addEventListener('visibilitychange',()=>{A.pause(document.hidden);if(document.hidden&&match&&match.mode!=='net'&&!match.over)pause(true);});
// ---------- navigation ----------
function show(n){screen=n;if(n==='menu'&&G.UPD.found){const r=G.UPD.found;G.UPD.found=null;setTimeout(()=>offer(r),0);}document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id==='s-'+n));
  if(n!=='menu'&&n!=='fight'&&depth===0){try{history.pushState({},'','#g');depth=1;}catch(e){}}
  if(n==='fight'&&depth===0){try{history.pushState({},'','#g');depth=1;}catch(e){}}
  if(n==='menu'){$('m-coin').textContent=G.sv.coins;$('m-who').textContent=G.sv.name+' · level '+G.sv.lv;if(depth===1){ignorePop=true;depth=0;try{history.back();}catch(e){}}}
  if(n!=='keys')capture=null;if(n==='story')drawStory();if(n==='armory')drawArmory();if(n==='opts')drawOpts();if(n==='body')drawBody();if(n==='keys')drawKeys();if(n==='how')helpKeys();
  if(n==='online'){$('on-name').value=G.sv.name;lobby(false);}
  if(!match)A.music('menu',Math.min(5,Math.floor(G.sv.stage/4)));}
addEventListener('popstate',()=>{if(ignorePop){ignorePop=false;return;}depth=0;uiBack(true);});
function uiBack(){
  if($('o-msg').classList.contains('on')){$('g-ok').click();return;}
  if((screen==='keys'||screen==='about')&&!match){show('opts');return;}
  if(screen==='body'&&!match){bodyDone();return;}
  if(match&&!match.over){if(depth===0){try{history.pushState({},'','#g');depth=1;}catch(e){}}pause(!match.paused&&!$('o-pause').classList.contains('on'));return;}
  if(match&&match.over){leave();return;}
  if(link){closeLink();}
  show('menu');}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;A.init();A.sfx('ui');
  if('back' in t.dataset&&(screen==='keys'||screen==='about')){show('opts');return;}
  if('back' in t.dataset&&screen==='body'){bodyDone();return;}
  if(t.dataset.go)show(t.dataset.go);else if('back' in t.dataset)uiBack();else if(t.dataset.train)startTrain(+t.dataset.train);});
function msg(title,text,then,btn){$('g-ok').textContent=btn||'OK';$('g-title').textContent=title;$('g-text').textContent=text;$('o-msg').classList.add('on');$('g-ok').onclick=()=>{$('o-msg').classList.remove('on');if(then)then();};}
// ---------- story / armory / options ----------
function drawStory(){const s=G.sv;$('st-coin').textContent=s.coins;let h='';
  G.CHAPTERS.forEach((ch,ci)=>{h+='<div class="chap">'+(ci+1)+' · '+ch.n+'</div>';
    ch.foes.forEach((f,fi)=>{const n=ci*4+fi,cl=n<s.stage?'done':n===s.stage?'next':'lock';
      h+='<div class="foe '+cl+'" data-n="'+n+'"><b class="'+(fi===3?'boss':'')+'">'+f[0]+'</b><small>'+(n<s.stage?'Defeated · rematch':n===s.stage?'Fight ›':'Locked')+'</small></div>';});});
  const el=$('st-list');el.innerHTML=h;el.onclick=e=>{const d=e.target.closest('.foe');if(!d||d.classList.contains('lock'))return;A.sfx('ui');startStory(+d.dataset.n);};
  const nx=el.querySelector('.next');if(nx)nx.scrollIntoView({block:'center'});}
function drawArmory(){const s=G.sv;$('ar-coin').textContent=s.coins;
  $('ar-tabs').innerHTML=Object.keys(G.SLOTS).map(k=>'<button data-tab="'+k+'" class="'+(k===tab?'on':'')+'">'+G.SLOTS[k][0]+'</button>').join('');
  $('ar-tabs').onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.tab;drawArmory();}};
  const unit={w:'damage',a:'armor',h:'head guard',e:'% chance per hit'}[tab];
  $('ar-list').innerHTML=G.SLOTS[tab][1].map(it=>{const own=it.id in s.own[tab],eq=s.eq[tab]===it.id,lv=s.own[tab][it.id]|0,up=G.upCost(tab,it.id);
    const val=own?G.val(tab,it.id):(tab==='w'?it.dmg:it.v);
    let d=it.id==='none'?'Nothing equipped':Math.round(val*10)/10+' '+unit;if(tab==='w')d+=' · reach '+it.reach+' · speed '+Math.round(it.spd*100)+'%';if(tab==='e'&&it.id!=='none')d=Math.round(val)+unit;
    let btn='';if(!own)btn='<button class="sm'+(s.coins>=it.cost?' pri':'')+'" data-buy="'+it.id+'"><span class="coin">'+it.cost+'</span></button>';
    else{if(up&&it.id!=='none'&&(tab==='w'||it.v))btn+='<button class="sm" data-up="'+it.id+'">Upgrade <span class="coin">'+up+'</span></button>';
      btn+=eq?'<button class="sm" disabled>Equipped</button>':'<button class="sm pri" data-eq="'+it.id+'">Equip</button>';}
    return'<div class="item'+(eq?' eq':'')+'"><div class="sp"><b>'+it.n+'</b> <span class="pips">'+'◆'.repeat(lv)+'</span><small>'+d+(it.d?' · '+it.d:'')+'</small>'+(it.sp?'<small class="spc">Special: <b>'+it.sp+'</b> \u2014 '+it.sd+'</small>':'')+'</div>'+btn+'</div>';}).join('');
  $('ar-list').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.buy){const it=G.find(tab,d.buy);if(s.coins<it.cost){A.sfx('deny');return;}s.coins-=it.cost;s.own[tab][it.id]=0;s.eq[tab]=it.id;A.sfx('buy');}
    else if(d.up){const c=G.upCost(tab,d.up);if(!c||s.coins<c){A.sfx('deny');return;}s.coins-=c;s.own[tab][d.up]=(s.own[tab][d.up]|0)+1;A.sfx('buy');}
    else if(d.eq){s.eq[tab]=d.eq;}
    G.save();menuS=null;drawArmory();};}
function drawOpts(){const o=G.sv.opt;$('o-body').textContent='Fighter: '+(G.sv.bd==='f'?'female':'male');$('o-ctl').textContent='Controls: '+(o.ctl==='touch'?'touch screen':o.ctl==='keys'?'keyboard':'automatic ('+(lastInput==='keys'?'keyboard':'touch')+')');$('o-snd').textContent='Sound: '+(o.snd?'on':'off');$('o-mus').textContent='Music: '+(o.mus?'on':'off');
  $('o-stat').textContent='Level '+G.sv.lv+' · '+G.sv.wins+' wins · '+G.sv.losses+' losses';$('o-wipe').textContent='Reset';$('o-upd').textContent='Updates: '+(o.upd===0?'off':'daily');}
// ---------- updates ----------
const U=G.UPD;
function offer(r){$('u-title').textContent='Version '+r.version;$('u-notes').textContent=r.notes||'A new version is ready.';$('o-new').classList.add('on');
  const shut=()=>$('o-new').classList.remove('on');
  $('u-get').onclick=()=>{shut();location.href=r.url;};   // in the app this opens the phone's browser, which downloads the APK
  $('u-later').onclick=shut;$('u-skip').onclick=()=>{G.sv.updSkip=r.version;G.save();shut();};}
// once a day at launch, quietly: nothing is shown unless there is a new version and the player is still in the menu
function autoUpdate(){if(!U.local||G.sv.opt.upd===0||Date.now()-(G.sv.updAt||0)<864e5)return;
  U.check(r=>{if(r===false)return;G.sv.updAt=Date.now();G.save();if(r&&r.version!==G.sv.updSkip){if(!match&&screen==='menu')offer(r);else U.found=r;}});}
$('o-updrow').style.display=U.local?'':'none';
$('o-upd').onclick=()=>{const o=G.sv.opt;o.upd=o.upd===0?1:0;G.save();drawOpts();};
$('o-updnow').onclick=()=>{const b=$('o-updnow');b.disabled=true;b.textContent='Checking\u2026';U.check(r=>{b.disabled=false;b.textContent='Check now';
  if(r)offer(r);else msg(r===null?'Up to date':'No answer',r===null?'You have the newest version, '+U.version+'.':'GitHub could not be reached. Check your connection and try again.');});};
// body type: asked once on a new start (and once for saves from before 1.6), changeable from Options
let bodyNext='opts';
function drawBody(){const f=G.sv.bd==='f';$('b-m').classList.toggle('on',!f);$('b-f').classList.toggle('on',f);}
function pickBody(b){G.sv.bd=b;G.save();drawBody();}
function bodyDone(){if(!G.sv.bd)pickBody('m');const n=bodyNext;bodyNext='opts';show(n);}
$('b-m').onclick=()=>pickBody('m');$('b-f').onclick=()=>pickBody('f');$('b-ok').onclick=()=>bodyDone();
$('o-body').onclick=()=>{bodyNext='opts';show('body');};
$('o-ctl').onclick=()=>{const o=G.sv.opt;o.ctl=o.ctl==='auto'?'keys':o.ctl==='keys'?'touch':'auto';G.save();drawOpts();};
$('o-keys').onclick=()=>show('keys');
function drawKeys(){const k=G.sv.opt.keys;let h='';
  for(const a in ACTN){h+='<span>'+ACTN[a]+'</span>';for(let i=0;i<2;i++){const cap=capture&&capture.a===a&&capture.i===i;h+='<button class="sm'+(cap?' pri':'')+'" data-ka="'+a+'" data-ki="'+i+'">'+(cap?'Press a key\u2026':keyName(k[a][i]))+'</button>';}}
  $('k-list').innerHTML=h;}
$('k-list').onclick=e=>{const b=e.target.closest('button');if(!b)return;capture={a:b.dataset.ka,i:+b.dataset.ki};drawKeys();};
function finishCapture(code){const c=capture;capture=null;const k=G.sv.opt.keys;
  if(code==='Backspace'||code==='Delete')k[c.a][c.i]='';
  else if(code!=='Escape'){for(const a in k)for(let i=0;i<2;i++)if(k[a][i]===code)k[a][i]='';k[c.a][c.i]=code;}
  G.save();remap();drawKeys();}
$('k-reset').onclick=()=>{G.sv.opt.keys=JSON.parse(JSON.stringify(G.DEFKEYS));capture=null;G.save();remap();drawKeys();};
function helpKeys(){const k=a=>ctl.keyLabel(a);$('h-keys').textContent=k('L')+' / '+k('R')+' move, '+k('U')+' jump, '+k('D')+' crouch, '+k('A')+' weapon, '+k('K')+' kick, '+k('H')+' heavy (hold to charge), '+k('P')+' pause. Rebind them in Options.';}
$('o-snd').onclick=()=>{G.sv.opt.snd^=1;G.save();A.apply();drawOpts();};
$('o-mus').onclick=()=>{G.sv.opt.mus^=1;G.save();A.apply();drawOpts();};
let wipeArm=0;$('o-wipe').onclick=()=>{if(Date.now()-wipeArm<3000){G.wipe();menuS=null;drawOpts();wipeArm=0;}else{wipeArm=Date.now();$('o-wipe').textContent='Tap again to erase';}};
// ---------- matches ----------
function begin(m){match=m;m.s=m.s||G.simInit(m.C,(Math.random()*1e9)|0,m.rounds);m.paused=false;m.over=false;m.endT=0;accT=0;R.reset(m.looks);ctl.joy=null;ctl.down={};
  $('o-result').classList.remove('on');$('o-pause').classList.remove('on');show('fight');A.music('fight',G.CHAPTERS.indexOf(m.ch));}
// the first time you reach a land, its opening lines are read before the fight
function startStory(n){const land=G.CHAPTERS[Math.floor(n/4)];
  if(n===G.sv.stage&&n%4===0&&G.sv.seen!==n){G.sv.seen=n;G.save();msg(land.n,land.intro,()=>startStory(n),'Begin');return;}
  const foe=G.foe(n);begin({mode:'story',n,foe,C:[G.myCfg(),foe.cfg],looks:[G.myLook(),foe.look],names:[G.sv.name,foe.n],ch:foe.ch,ai:G.mkAI(foe.ai,(Math.random()*1e9)|0),me:0});}
function startTrain(lv){const c=G.myCfg(),l=G.myLook(),l2=Object.assign({},l,{acc:'#35b6ff',me:0,hat:'hood',coat:'robe'});
  begin({mode:'train',lv,C:[G.myCfg(),c],looks:[l,l2],names:[G.sv.name,'Understudy'],ch:G.CHAPTERS[Math.floor(Math.random()*6)],ai:G.mkAI(lv,(Math.random()*1e9)|0),me:0});}
function startDuel(){const s=G.sv,foe=G.randFoe(Math.max(0,Math.min(23,s.stage-1+Math.random()*3+(s.lv-1)*0.3)),(Math.random()*1e9)|0);
  begin({mode:'duel',foe,C:[G.myCfg(),foe.cfg],looks:[G.myLook(),foe.look],names:[s.name,foe.n],ch:foe.ch,ai:G.mkAI(foe.ai,(Math.random()*1e9)|0),me:0});}
// Survival: one-round fights back to back, health carries over (30% of it comes back between waves)
function startSurvival(wave,hp){const s=G.sv,c=G.myCfg(),foe=G.randFoe(Math.min(23,s.stage*0.5+wave*1.4),(Math.random()*1e9)|0);if(hp)c.hp0=Math.min(c.hp,hp+Math.round(c.hp*0.3));
  begin({mode:'surv',wave,foe,C:[c,foe.cfg],looks:[G.myLook(),foe.look],names:[s.name+'  ·  WAVE '+wave,foe.n],ch:foe.ch,ai:G.mkAI(foe.ai,(Math.random()*1e9)|0),me:0,rounds:1});}
function pause(p){if(!match||match.over)return;const nt=match.mode==='net';
  if(!nt)match.paused=p;$('o-pause').classList.toggle('on',p);$('p-title').textContent=nt?'LEAVE?':'PAUSED';$('p-text').textContent=nt?'The duel keeps running. Leaving forfeits the match.':'';
  $('p-resume').textContent=nt?'Keep fighting':'Resume';$('p-quit').textContent=nt?'Leave match':'Quit fight';ctl.joy=null;ctl.down={};}
$('p-resume').onclick=()=>pause(false);$('p-quit').onclick=()=>{$('o-pause').classList.remove('on');leave();};
function leave(){if(match&&match.mode==='net')closeLink();match=null;$('o-result').classList.remove('on');menuS=null;show('menu');}
function result(title,cls,sub,kv,btns){match.over=true;ctl.joy=null;ctl.down={};$('r-title').textContent=title;$('r-title').className='big '+cls;$('r-sub').textContent=sub||'';
  $('r-kv').innerHTML=kv.map(k=>'<div class="kv"><span>'+k[0]+'</span><b>'+k[1]+'</b></div>').join('');const bx=$('r-btn');bx.innerHTML='';
  btns.forEach((b,i)=>{const e=document.createElement('button');e.textContent=b[0];if(i===0)e.className='pri';else e.className='ghost';e.onclick=b[1];bx.appendChild(e);});
  $('o-result').classList.add('on');}
function finishOffline(){const m=match,s=G.sv,won=m.s.win===0;let coins=0,xp=0,sub='';
  if(m.mode==='story'){const first=won&&m.n===s.stage;coins=won?m.foe.coins[first?0:1]:10+m.n*4;xp=won?m.foe.xp:Math.round(m.foe.xp/4);
    if(first){s.stage++;if(m.foe.boss)sub=m.foe.ch.outro;}}
  else if(m.mode==='duel'){coins=won?m.foe.coins[0]:10;xp=won?m.foe.xp:5;}
  else if(m.mode==='surv'){if(won){const hp=m.s.p[0].hp;A.sfx('win');m.over=true;setTimeout(()=>{if(match===m)startSurvival(m.wave+1,hp);},1200);return;}
    const waves=m.wave-1;coins=waves*60;xp=waves*15;if(waves>s.best){s.best=waves;sub='New best: '+waves+(waves===1?' wave':' waves')+'.';}else sub='Survived '+waves+(waves===1?' wave':' waves')+'. Best: '+s.best+'.';}
  else{coins=won?Math.round(30+m.lv*56):5;xp=won?20:5;}
  if(won)s.wins++;else s.losses++;s.coins+=coins;const up=G.addXp(xp);G.save();A.sfx(won?'win':'thud');
  const kv=[['Coins','+'+coins],['Experience','+'+xp]];if(up)kv.push(['Level up','Level '+s.lv+' · more health, harder kicks']);
  const again=()=>{m.mode==='story'?startStory(m.n):m.mode==='duel'?startDuel():m.mode==='surv'?startSurvival(1):startTrain(m.lv);};
  const b=[];if(m.mode==='story'&&won&&m.n<23)b.push(['Next fight',()=>startStory(Math.min(s.stage,m.n+1))]);
  b.push([m.mode==='duel'?'Next duel':m.mode==='surv'?'Survive again':won?'Fight again':'Try again',again]);b.push(['Armory',()=>{match=null;$('o-result').classList.remove('on');show('armory');}]);b.push(['Menu',leave]);
  result(m.mode==='surv'?'FALLEN':m.s.win<0?'DRAW':won?'VICTORY':'DEFEAT',won?'win':'lose',sub,kv,b);}
// ---------- online ----------
function lobby(on,code,lab){$('on-form').style.display=on?'none':'flex';$('on-lobby').style.display=on?'flex':'none';if(on){$('on-show').textContent=code;$('on-lab').textContent=lab;$('on-link').style.display=lab.indexOf('share')>0?'':'none';$('on-link').textContent='Copy invite link';}}
// an invite link opens the web version and joins the room straight away; players in the app can type the code instead
const invite=code=>{const r='__REPO__'.split('/');return'https://'+r[0]+'.github.io/'+r[1]+'/play/#'+code;};
function copy(text,done){const old=()=>{const t=document.createElement('textarea');t.value=text;t.style.cssText='position:fixed;opacity:0;user-select:text;-webkit-user-select:text';document.body.appendChild(t);t.select();let ok=false;try{ok=document.execCommand('copy');}catch(e){}t.remove();done(ok);};
  if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(text).then(()=>done(true),old);else old();}
function status(h){$('on-status').innerHTML=h;}
function closeLink(){if(link){link.close();link=null;}net=null;}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function openRoom(role,code){
  const nm=($('on-name').value||'').trim().slice(0,14);if(nm){G.sv.name=nm;G.save();}
  closeLink();net={role,peer:null,goId:0,goT:0,rm:[false,false],mode:''};const me=G.netInfo();
  lobby(true,code,role==='h'?'Room code — share it':'Joining room');status('Reaching the matchmaking relays…');
  const my=link=new G.Link(code,role,me,{
    net(n){if(link!==my||net.peer)return;status(n?(role==='h'?'Room is open. Waiting for your opponent to enter the code…':'Looking for the room…'):'Reaching the matchmaking relays…');},
    ready(info){if(link!==my)return;net.peer=info;status('<b>'+esc(info.name||'Opponent')+'</b> found. Opening a direct link…');},
    linked(mode){if(link!==my)return;net.mode=mode;status('Linked ('+mode+'). Starting…');if(role==='h')sendGo();},
    mode(m){if(net)net.mode=m;},
    msg(m){if(link!==my)return;
      if(m.t==='go'&&role==='j'){my.send({t:'ack',id:m.id});if(m.id!==net.goId){net.goId=m.id;startNet(m.seed);}}
      else if(m.t==='ack'&&role==='h'){if(m.id===net.goId&&net.goT){clearInterval(net.goT);net.goT=0;startNet(net.seed);}}
      else if(m.t==='rm'){net.rm[1]=true;rematch();}},
    game(p){if(link===my&&match&&match.sess)match.sess.recv(p);},
    fail(why,left){if(link!==my)return;const inFight=match&&match.mode==='net';
      if(inFight&&!match.over){netEnd(left?'Your opponent left. The win is yours.':why,left);}
      else if(inFight){closeLink();$('r-sub').textContent='Your opponent left the room.';const b=$('r-btn').firstChild;if(b&&b.textContent.indexOf('emat')>0)b.disabled=true;}
      else{closeLink();lobby(false);msg('No duel',why);}}});
}
function sendGo(){net.seed=(Math.random()*1e9)|0;net.goId=1+((Math.random()*1e9)|0);const go=()=>{if(link)link.send({t:'go',id:net.goId,seed:net.seed});};clearInterval(net.goT);net.goT=setInterval(go,500);go();}
function startNet(seed){const hi=net.role==='h'?G.netInfo():net.peer,ji=net.role==='h'?net.peer:G.netInfo(),me=net.role==='h'?0:1;
  const C=[G.netCfg(hi),G.netCfg(ji)];net.rm=[false,false];
  const m={mode:'net',C,looks:[G.netLook(hi,0),G.netLook(ji,1)],names:[(hi.name||'Host').slice(0,14),(ji.name||'Guest').slice(0,14)],ch:G.CHAPTERS[seed%6],me};
  m.sess=new G.Session({C,seed,me,send:p=>{if(link)link.game(p);},onEvent:e=>R.event(e,m.sess&&m.sess.s,C)});m.s=m.sess.s;begin(m);}
function netEnd(text,won){if(!match||match.over)return;if(won){G.sv.wins++;G.sv.coins+=60;G.save();}closeLink();$('o-pause').classList.remove('on');
  result(won?'VICTORY':'DISCONNECTED',won?'win':'lose',text,won?[['Coins','+60']]:[],[['Menu',leave]]);}
function finishNet(){const m=match,w=m.s.win,won=w===m.me,s=G.sv;if(won){s.wins++;s.coins+=60;}else if(w>=0)s.losses++;G.addXp(won?30:10);G.save();A.sfx(won?'win':'thud');$('o-pause').classList.remove('on');
  result(w<0?'DRAW':won?'VICTORY':'DEFEAT',won?'win':'lose','',won?[['Coins','+60'],['Experience','+30']]:[['Experience','+10']],
   [['Rematch',e=>{net.rm[0]=true;link&&link.send({t:'rm'});$('r-sub').textContent='Waiting for your opponent…';$('r-btn').firstChild.disabled=true;rematch();}],['Leave',leave]]);}
function rematch(){if(!net||!match||!match.over)return;if(net.rm[1]&&!net.rm[0])$('r-sub').textContent=(match.names[1-match.me])+' wants a rematch.';
  if(net.rm[0]&&net.rm[1]&&net.role==='h')sendGo();}
$('on-create').onclick=()=>openRoom('h',G.roomCode());
$('on-join').onclick=()=>{const c=$('on-code').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==5){A.sfx('deny');$('on-code').focus();return;}$('on-code').blur();openRoom('j',c);};
$('on-link').onclick=()=>{const l=invite($('on-show').textContent);copy(l,ok=>{$('on-link').textContent=ok?'Link copied':l.replace('https://','');});};
$('on-cancel').onclick=()=>{closeLink();lobby(false);};
$('on-name').onchange=()=>{const nm=$('on-name').value.trim().slice(0,14);if(nm){G.sv.name=nm;G.save();}};
// ---------- loop ----------
function tick(){const m=match,inp=readInput();
  if(m.mode==='net'){const ss=m.sess;ss.tick(inp);m.s=ss.s;
    if(m.over)return;
    if(ss.s.ph===3&&ss.lastR>=ss.cur-1){if(++m.endT>40)finishNet();}
    else if(performance.now()-m.t0>8000&&Date.now()-ss.lastRx>7000)netEnd('The connection to your opponent was lost.',false);
    return;}
  if(m.over)return;
  const ev=G.simStep(m.s,inp,G.aiIn(m.ai,m.s,1,m.C),m.C);for(const e of ev)R.event(e,m.s,m.C);
  if(m.s.ph===3&&++m.endT>40)finishOffline();}
function menuView(){
  if(!menuS){menuC=[G.myCfg(),G.myCfg()];menuS=G.simInit(menuC,1);menuS.ph=1;menuS.p[1].x=1500;menuS.p[0].x=500;}
  const s=menuS;menuT++;let inp=0;const k=menuT%260;if(k===120||k===131||k===142||k===153)inp=IN.A;if(k===200)inp=IN.K;if(k===230)inp=IN.K|IN.U;if(k>=60&&k<64)inp=IN.H;
  s.tm=5000;G.simStep(s,inp,0,menuC);s.p[0].x=500;s.p[0].face=1;s.p[0].en=0;s.pr.length=0;
  const wide=screen==='armory';
  return{s,C:menuC,looks:[G.myLook(),G.myLook()],names:['',''],time,ch:G.CHAPTERS[Math.min(5,Math.floor(Math.min(23,G.sv.stage)/4))],solo:true,lit:Math.min(6,Math.floor(G.sv.stage/4)),camL:500-R.VW*(wide?0.2:0.24)/1.3,zoom:1.3};}
function frame(ts){requestAnimationFrame(frame);const dt=Math.min(120,ts-last||16);last=ts;time+=dt/1000;
  if(match){if(!match.t0)match.t0=performance.now();
    if(!match.paused){accT+=dt;let n=0;while(accT>=16.667&&n<6){accT-=16.667;n++;tick();if(!match)return;}if(n===6)accT=0;}
    const m=match;let nl=null;if(m.mode==='net'&&m.sess){nl=(net&&net.mode==='direct'?'DIRECT':'RELAY')+' · '+Math.round(m.sess.rtt)+' ms'+(m.sess.desync?' · OUT OF SYNC':'');}
    R.draw({s:m.s,C:m.C,looks:m.looks,names:m.names,time,ch:m.ch,ctl:m.over?null:(ctl.mode=ctlMode(),ctl),me:m.me,net:nl,dt:m.paused?0:dt});}
  else{const v=menuView();v.dt=dt;R.draw(v);}}
// menus were sized for phone screens; on taller desktop windows scale the whole menu layer up with the window
function uiZoom(){const z=Math.max(1,Math.min(2.6,innerHeight/520,innerWidth/960));document.querySelectorAll('.scr,.ovl').forEach(e=>{e.style.zoom=z;});}
addEventListener('resize',()=>{R.resize();uiZoom();});R.resize();uiZoom();
$('m-duel').onclick=()=>startDuel();$('m-surv').onclick=()=>startSurvival(1);
G.dbg={get match(){return match;},get link(){return link;},get net(){return net;},startStory,startTrain,startDuel,startSurvival,held,get codeMap(){return codeMap;}};
show('menu');if(G.fresh){G.save();bodyNext='how';show('body');}
else if(!G.sv.bd){bodyNext='menu';show('body');}
else if(G.refund)msg('Ranged weapons retired','Thrown and heavy ranged weapons are gone. The new Heavy button replaces them: tap it, hold it to pour your blue bar in, or hold it with a full bar for your weapon\'s signature special. '+G.refund+' coins were refunded.');
const room=(location.hash.slice(1).toUpperCase().match(/^[A-HJ-NP-Z2-9]{5}$/)||[])[0];
if(room){history.replaceState(null,'',location.pathname+location.search);show('online');openRoom('j',room);}   // opened from an invite link
else autoUpdate();
requestAnimationFrame(frame);
})(window.G=window.G||{});
