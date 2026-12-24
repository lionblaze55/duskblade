// SPDX-License-Identifier: GPL-3.0-only
'use strict';
// Deterministic fight simulation. Only + - * / and Math.floor/round/abs/min/max are used so that
// two devices fed the same inputs always produce the same state (required for rollback netplay).
(function(G){
const IN={L:1,R:2,U:4,D:8,A:16,K:32,H:64};
const ST={IDLE:0,WALK:1,CROUCH:2,JUMP:3,ATK:4,HIT:5,BSTUN:6,LAUNCH:7,DOWN:8,GETUP:9,DASH:10,CRUSH:11,WIN:12,THROW:13,THROWN:14,CHARGE:15,SPEC:16};
const STW=1600,MARGIN=70,GRAV=0.9,JV=17.5;
// w: weapon move (uses weapon reach/damage/speed)  lv: 0 low 1 mid 2 high 3 overhead
const MV=[
 {n:'a1',w:1,su:8,ac:3,rc:13,dm:1.0,lv:1,rs:1.0,hs:17,kb:5,adv:14,nx:1},
 {n:'a2',w:1,su:7,ac:3,rc:14,dm:1.05,lv:2,rs:1.0,hs:19,kb:6,adv:16,nx:2},
 {n:'a3',w:1,su:10,ac:4,rc:21,dm:1.5,lv:1,rs:1.1,hs:22,kb:12,adv:22,kd:1,hv:1},
 {n:'af',w:1,su:16,ac:4,rc:23,dm:1.8,lv:1,rs:1.15,hs:24,kb:14,adv:46,kd:1,cr:1,hv:1},
 {n:'au',w:1,su:9,ac:5,rc:20,dm:1.15,lv:2,rs:0.85,hs:20,kb:3,adv:8,la:1,aa:1},
 {n:'ad',w:1,su:10,ac:3,rc:15,dm:0.9,lv:0,rs:0.95,hs:16,kb:4,adv:8,lo:1},
 {n:'aj',w:1,su:7,ac:9,rc:0,dm:1.1,lv:3,rs:0.9,hs:20,kb:6,air:1},
 {n:'k1',su:6,ac:3,rc:10,dm:1.0,lv:1,rx:74,hs:14,kb:5,adv:8,nx:8},
 {n:'k2',su:8,ac:3,rc:17,dm:1.35,lv:2,rx:80,hs:19,kb:10,adv:14},
 {n:'kf',su:12,ac:4,rc:18,dm:1.5,lv:1,rx:96,hs:20,kb:17,adv:30,hv:1},
 {n:'ku',su:11,ac:4,rc:20,dm:1.6,lv:2,rx:82,hs:22,kb:8,adv:10,hv:1},
 {n:'kd',su:11,ac:4,rc:22,dm:1.1,lv:0,rx:92,hs:18,kb:6,adv:12,kd:1,lo:1},
 {n:'kj',su:6,ac:11,rc:0,dm:1.2,lv:3,rx:78,hs:19,kb:8,air:1},
 {n:'th',su:13,ac:1,rc:18,pj:1},
 {n:'mg',su:22,ac:1,rc:26,pj:2},
 {n:'a4',w:1,su:9,ac:4,rc:21,dm:1.6,lv:1,rs:1.05,hs:22,kb:13,adv:20,kd:1,hv:1},
 {n:'gr',su:5,ac:2,rc:22,gr:1},
 {n:'hv',w:1,su:13,ac:4,rc:22,dm:2.1,lv:1,rs:1.2,hs:24,kb:15,adv:24,cr:1,hv:1},
 {n:'ab',w:1,su:12,ac:4,rc:18,dm:1.6,lv:2,rs:1.05,hs:22,kb:14,adv:10,hv:1},
 {n:'kb',su:13,ac:4,rc:18,dm:1.7,lv:2,rx:92,hs:22,kb:16,adv:8,hv:1}
];
// weapon enchantments: proc chance in %, rolled on weapon hits with the fight's own deterministic random stream
const ENC={thunder:1,frost:2,bleed:3,vamp:4};
// bare-hand overrides: jab, cross, hook, finisher (4-hit chain), lunging punch, uppercut, low punch
const FO={a1:{su:5,ac:2,rc:9,dm:0.8,lv:1,rs:1,hs:14,kb:3,adv:8,nx:1},a2:{su:6,ac:3,rc:10,dm:0.9,lv:2,rs:1.1,hs:16,kb:4,adv:10,nx:2},
 a3:{su:7,ac:3,rc:13,dm:1,lv:2,rs:0.9,hs:20,kb:5,adv:8,kd:0,hv:0,nx:15},af:{su:14,ac:4,rc:22,dm:1.7,rs:1.3,adv:54},
 au:{su:8,ac:4,rc:18,dm:1.1,rs:0.95},ad:{su:7,ac:3,rc:12,dm:0.8,lv:0,rs:1.1,kb:3,adv:6},aj:{su:6,ac:8,dm:1}};
// projectiles now only come from signature specials: 6 crescent wave (glaive), 7 ground fissure (nodachi)
const PM=[];PM[6]={dm:1.4,lv:1,hs:18,kb:10,ub:1,pj:6};PM[7]={dm:1.0,lv:0,hs:20,kb:6,kd:1,ub:1,pj:7};
const PK=[];PK[6]={y:80,vx:15};PK[7]={y:6,vx:12};
// heavy strike (Heavy button) per weapon; its damage is multiplied by (100+pw)/100, pw coming from hold time and bar spent
const HVO={fist:{su:11,dm:1.9,rs:1.25,adv:30},knives:{su:11,dm:2.0,rs:1.15},sai:{su:11,dm:2.0,rs:1.15},axe:{su:12,dm:2.1,rs:1.15},
  staff:{su:15,dm:2.2,rs:1.15},glaive:{su:15,dm:2.2,rs:1.15},blade:{},great:{su:16,dm:2.4,rs:1.1}};
// signature specials (Heavy held with a full bar). Frame-scripted: v=[from,to,speed] ground movement, jmp=[frame,vy,air speed],
// inv=[from,to] invulnerable, pt=passes through the opponent, h=hits {t frame, r reach, lv 1 mid/4 any height/5 grounded area, ar=around the body,
// dm damage x weapon damage, kb knockback, e 1 knockdown 2 launch, hs hitstun}, pj=[frame,projectile kind]
const SPC={
 fist:{n:'HAILSTORM',dur:56,inv:[0,6],v:[[6,40,2.2]],h:[10,14,18,22,26,30].map(t=>({t,r:70,lv:1,dm:0.55,kb:2,hs:10})).concat([{t:40,r:82,lv:4,dm:1.8,kb:4,e:2,hs:22}])},
 knives:{n:'SLIP AND CUT',dur:44,inv:[4,26],pt:1,v:[[8,24,18]],h:[{t:12,r:60,ar:1,dm:0.9,kb:0,hs:8},{t:15,r:60,ar:1,dm:0.9,kb:0,hs:8},{t:18,r:60,ar:1,dm:0.9,kb:0,hs:8},{t:28,r:120,ar:1,dm:1.4,kb:10,e:1,hs:22}]},
 staff:{n:'WHIRLWIND VAULT',dur:54,inv:[6,20],jmp:[8,14,5],h:[{t:22,r:110,lv:4,dm:1.0,kb:4,hs:12},{t:30,r:110,lv:4,dm:1.0,kb:4,hs:12},{t:40,r:120,lv:4,dm:1.4,kb:12,e:1,hs:22}]},
 blade:{n:'ONE BREATH',dur:54,inv:[14,30],pt:1,v:[[16,24,26]],h:[{t:30,r:90,ar:1,dm:3.4,kb:12,e:1,hs:30}]},
 sai:{n:'VIPER FANGS',dur:50,v:[[6,30,2.5]],h:[8,12,16,20].map(t=>({t,r:86,lv:1,dm:0.6,kb:2,hs:12})).concat([{t:32,r:96,lv:4,dm:1.5,kb:14,e:1,hs:22}])},
 axe:{n:"TIMBERFALL",dur:56,inv:[4,16],jmp:[6,16,6],h:[{t:36,r:90,lv:4,dm:1.0,kb:3,hs:12},{t:43,r:140,lv:5,dm:2.6,kb:12,e:1,hs:24}]},
 glaive:{n:'CRESCENT STORM',dur:60,v:[[4,30,3]],h:[{t:14,r:150,ar:1,dm:1.3,kb:5,hs:14},{t:26,r:150,ar:1,dm:1.3,kb:5,hs:14}],pj:[[36,6]]},
 great:{n:'SPLIT THE STAGE',dur:62,inv:[0,10],jmp:[12,10,8],h:[{t:30,r:120,lv:4,dm:2.6,kb:14,e:1,hs:28}],pj:[[31,7]]}};
const fr=(n,s)=>Math.max(2,Math.round(n/s));
// cfg: {hp,wd,kd,reach,spd,armor,helm,rd,md}
function prep(c){const fist=c.cls==='fist';c.mv=MV.map(m=>fist&&FO[m.n]?Object.assign({},m,FO[m.n]):m);c.mv[17]=Object.assign({},MV[17],HVO[c.cls]||{});
  c.fr=c.mv.map(m=>m.w?[fr(m.su,c.spd),m.ac,fr(m.rc,c.spd)]:[m.su,m.ac,m.rc]);return c;}
function mkF(i,c){return{x:STW/2+(i?190:-190),y:0,vx:0,vy:0,face:i?-1:1,st:0,t:0,hp:c.hp0>0?Math.min(c.hp,c.hp0):c.hp,mv:-1,mt:0,hd:0,hc:0,pi:0,bb:0,bd:0,bt:0,
  pd:0,ld:0,lt:99,en:0,rc:0,cc:0,cb:0,ct:0,ds:0,cr:0,au:0,wd:0,bs:0,hl:1,chg:0,fb:0,pw:0,fz:0,bl:0,blv:0};}
function init(C,seed,rounds){prep(C[0]);prep(C[1]);
  return{f:0,ph:0,pt:0,rd:1,rt:rounds||2,w:[0,0],tm:99*60,rw:-1,win:-2,hs:0,sd:((seed|0)%4294967296+4294967296)%4294967296,p:[mkF(0,C[0]),mkF(1,C[1])],pr:[]};}
function clone(s){return{f:s.f,ph:s.ph,pt:s.pt,rd:s.rd,rt:s.rt,w:[s.w[0],s.w[1]],tm:s.tm,rw:s.rw,win:s.win,hs:s.hs,sd:s.sd,
  p:[Object.assign({},s.p[0]),Object.assign({},s.p[1])],pr:s.pr.map(q=>Object.assign({},q))};}
function sum(s){let h=s.f*31+s.ph*7+s.pt+s.rd*13+s.tm+s.hs*3+s.w[0]*101+s.w[1]*211;
  for(let i=0;i<2;i++){const f=s.p[i];h=(h*33+Math.floor(f.x*16)+Math.floor(f.y*16)*3+f.st*5+f.t+f.hp*17+f.mv*7+f.mt+Math.floor(f.en*8)+f.face+f.pw*3+Math.floor(f.chg*4))%2147483647;}
  for(const q of s.pr)h=(h*33+Math.floor(q.x*4))%2147483647;return h;}
function resetRound(s,C){const en=[s.p[0].en,s.p[1].en];s.p=[mkF(0,C[0]),mkF(1,C[1])];s.p[0].en=en[0];s.p[1].en=en[1];s.pr=[];s.tm=99*60;s.hs=0;}
const neutral=st=>st===ST.IDLE||st===ST.WALK||st===ST.CROUCH;
function buf(f,inp,tick){const prs=inp&~f.pi;f.pi=inp;let b=0;
  if(prs&IN.A)b=1;else if(prs&IN.K)b=2;else if(prs&IN.H)b=3;
  if(b){const R=f.face>0,fw=inp&(R?IN.R:IN.L),bw=inp&(R?IN.L:IN.R);f.bb=b;f.bd=(inp&IN.D)?3:(inp&IN.U)?2:fw?1:bw?4:0;f.bt=9;}
  else if(tick&&f.bt>0){if(--f.bt===0)f.bb=0;}}
function moveFor(b,d,air){if(b===1)return air?6:d===3?5:d===2?4:d===1?3:d===4?18:0;if(b===2)return air?12:d===3?11:d===2?10:d===1?9:d===4?19:7;return 0;}
function startMove(f,c,id,ev,i,s){
  if(id===3&&s){const o=s.p[1-i];if(Math.abs(o.x-f.x)<80&&o.y<=0&&throwable(o))id=16;}
  f.st=ST.ATK;f.mv=id;f.mt=0;f.hd=0;f.hc=0;f.bb=0;f.vx=0;f.t=0;return true;}
function upd(s,i,inp,C,ev){
  const f=s.p[i],c=C[i];buf(f,inp,1);
  const R=f.face>0,fw=(inp&(R?IN.R:IN.L))?1:0,bk=(inp&(R?IN.L:IN.R))?1:0,up=(inp&IN.U)?1:0,dn=(inp&IN.D)?1:0;
  const cd=fw?1:bk?2:0;let dash=0;if(f.lt<99)f.lt++;
  if(cd!==f.pd){if(cd){if(f.ld===cd&&f.lt<13)dash=cd;f.ld=cd;f.lt=0;}f.pd=cd;}
  if(f.rc>0)f.rc--; if(f.ct>0&&--f.ct===0)f.cb=0;if(f.fz>0)f.fz--;
  if(f.bl>0&&s.f%20===0&&f.hp>0){f.bl--;f.hp=Math.max(1,f.hp-f.blv);ev.push({k:'bleed',i,d:f.blv});}
  f.t++;
  if(f.st===ST.THROWN){f.vx=0;f.vy=0;return;}
  const st=f.st;
  if(neutral(st)){
    f.cc=0;
    if(s.ph===2&&s.rw===i){f.st=ST.WIN;f.t=0;f.vx=0;}
    else if(f.bb===3){f.bb=0;f.st=ST.CHARGE;f.t=0;f.chg=0;f.pw=0;f.fb=f.en>=100?1:0;f.vx=0;ev.push({k:'charge',i,fb:f.fb});}
    else if(f.bb&&startMove(f,c,moveFor(f.bb,f.bd,false),ev,i,s)){}
    else if(dash){f.st=ST.DASH;f.t=0;f.ds=dash;f.vx=(dash===1?13:-12)*f.face;ev.push({k:'dash',i});}
    else if(up){f.st=ST.JUMP;f.t=0;f.vy=JV;f.vx=(fw?6:bk?-5.5:0)*f.face;f.au=0;f.mv=-1;ev.push({k:'jump',i});}
    else if(dn){if(st!==ST.CROUCH){f.st=ST.CROUCH;f.t=0;}f.vx=0;}
    else if(fw){if(st!==ST.WALK){f.st=ST.WALK;f.t=0;}f.wd=1;f.vx=4.4*f.face*(f.fz>0?0.5:1);}
    else if(bk){if(st!==ST.WALK){f.st=ST.WALK;f.t=0;}f.wd=-1;f.vx=-3.6*f.face*(f.fz>0?0.5:1);}
    else{if(st!==ST.IDLE){f.st=ST.IDLE;f.t=0;}f.vx=0;}
  }else if(st===ST.JUMP){
    if(f.mv>=0)f.mt++;
    else if((f.bb===1||f.bb===2)&&!f.au&&f.t>3){f.mv=moveFor(f.bb,0,true);f.mt=0;f.hd=0;f.hc=0;f.au=1;f.bb=0;}
  }else if(st===ST.ATK){
    const m=c.mv[f.mv],q=c.fr[f.mv];f.mt++;
    if(f.mt<=q[0])f.vx=m.adv?f.face*m.adv/q[0]:0;else f.vx=f.vx*0.6;

    if(!m.pj&&!m.gr&&f.mt===q[0]+1)ev.push({k:'swing',i,hv:m.hv|0});
    if(m.gr&&f.mt===q[0]+1){const o=s.p[1-i];if(Math.abs(o.x-f.x)<88&&o.y<=0&&throwable(o)){
      f.st=ST.THROW;f.t=0;f.mv=-1;f.vx=0;f.bb=0;o.st=ST.THROWN;o.t=0;o.mv=-1;o.bb=0;o.vx=0;o.vy=0;o.cr=0;o.face=-f.face;ev.push({k:'grab',i});return;}}
    if(f.mt>q[0]+q[1]+1&&m.nx>=0&&f.bb===(m.w?1:2)){startMove(f,c,m.nx,ev,i);}
    else if(f.mt>=q[0]+q[1]+q[2]){f.mv=-1;f.t=0;f.st=dn?ST.CROUCH:ST.IDLE;}
  }else if(st===ST.HIT||st===ST.BSTUN){
    f.vx=f.vx*0.8;if(f.t>=f.bs){f.st=f.cr&&st===ST.BSTUN?ST.CROUCH:ST.IDLE;f.t=0;f.cr=0;}
  }else if(st===ST.CRUSH){f.vx=f.vx*0.8;if(f.t>=36){f.st=ST.IDLE;f.t=0;}
  }else if(st===ST.DOWN){f.vx=f.vx*0.7;if(f.hp>0&&f.t>=34){f.st=ST.GETUP;f.t=0;}
  }else if(st===ST.GETUP){f.vx=0;if(f.t>=16){f.st=ST.IDLE;f.t=0;}
  }else if(st===ST.CHARGE){f.vx=0;const hold=inp&IN.H;   // Heavy held: full bar -> signature special; otherwise pour the bar into the strike
    if(hold&&f.fb&&f.t>=12){f.en=0;f.chg=0;f.st=ST.SPEC;f.t=0;f.mv=-1;s.hs=20;ev.push({k:'special',i,n:(SPC[c.cls]||SPC.fist).n});}
    else if(hold&&f.t<70&&f.chg<60){if(!f.fb&&f.t>8&&f.en>0){const d=Math.min(f.en,1.5);f.en-=d;f.chg+=d;}}
    else{f.pw=Math.min(100,Math.min(f.t,30)+Math.floor(f.chg*7/6));startMove(f,c,17,ev,i,s);ev.push({k:'heavy',i,pw:f.pw});}
  }else if(st===ST.SPEC){const S=SPC[c.cls]||SPC.fist,t=f.t;let vx=0;
    if(S.v)for(const v of S.v)if(t>=v[0]&&t<v[1])vx=v[2];
    if(S.jmp&&t===S.jmp[0]){f.vy=S.jmp[1];f.y=0.01;ev.push({k:'jump',i});}
    if(S.jmp&&f.y>0)vx=S.jmp[2];f.vx=f.face*vx;
    if(S.pj)for(const q of S.pj)if(t===q[0]){s.pr.push({x:f.x+f.face*50,y:PK[q[1]].y,vx:f.face*PK[q[1]].vx,vy:0,g:0,o:i,k:q[1],t:0});ev.push({k:'wave',i,pk:q[1]});}
    if(t>=S.dur&&f.y<=0){f.st=ST.IDLE;f.t=0;}
  }else if(st===ST.THROW){f.vx=0;const o=s.p[1-i],t=f.t;
    if(o.st===ST.THROWN){if(t<6){o.x+=(f.x+f.face*44-o.x)*0.45;o.y=0;}
      else if(t<22){const u=(t-6)/16;o.x=f.x+f.face*44*(1-2*u);o.y=18+260*u*(1-u);}
      else{o.x=f.x-f.face*46;o.y=18;o.st=ST.LAUNCH;o.t=0;o.vy=-3;o.vx=-f.face*4;throwHit(s,i,C,ev);}
      if(o.x<MARGIN)o.x=MARGIN;if(o.x>STW-MARGIN)o.x=STW-MARGIN;}
    if(t>=36){f.st=ST.IDLE;f.t=0;}
  }else if(st===ST.DASH){f.vx=f.vx*0.86;if(f.t>=15){f.st=ST.IDLE;f.t=0;f.vx=0;}}
  f.x+=f.vx;
  if(f.y>0||f.vy>0){f.y+=f.vy;f.vy-=GRAV;
    if(f.y<=0){f.y=0;f.vy=0;
      if(f.st===ST.JUMP){f.st=ST.IDLE;f.t=0;f.mv=-1;f.vx=0;ev.push({k:'land',i});}
      else if(f.st===ST.LAUNCH){f.st=ST.DOWN;f.t=0;ev.push({k:'thud',i,x:f.x});}}}
  if(f.x<MARGIN)f.x=MARGIN;if(f.x>STW-MARGIN)f.x=STW-MARGIN;
}
function hurtH(d,cd){if(d.y>0)return 110;return(d.st===ST.CROUCH||(d.st===ST.BSTUN&&d.cr)||(d.st===ST.ATK&&cd.mv[d.mv].lo))?92:150;}
function throwable(o){return o.st===ST.IDLE||o.st===ST.WALK||o.st===ST.CROUCH||o.st===ST.BSTUN||o.st===ST.HIT||o.st===ST.CRUSH||(o.st===ST.ATK&&o.mt>2);}
function throwHit(s,i,C,ev){const a=s.p[i],d=s.p[1-i],cd=C[1-i],dmg=Math.max(1,Math.floor(C[i].wd*1.7*100/(100+cd.armor)));
  d.hp=Math.max(0,d.hp-dmg);d.cc=0;a.cb++;a.ct=100;a.en=Math.min(100,a.en+12);d.en=Math.min(100,d.en+8);s.hs=8;
  ev.push({k:'hit',i:1-i,x:d.x,y:d.y+30,d:dmg,fl:4,cb:a.cb,lv:1,w:0,pj:0,dir:-a.face,kd:1,thr:1});}
function nopush(f,c){return f.st===ST.THROW||f.st===ST.THROWN||(f.st===ST.SPEC&&(SPC[c.cls]||SPC.fist).pt);}
function invuln(d,cd){if(d.st===ST.SPEC){const S=SPC[cd.cls]||SPC.fist;if(S.inv&&d.t>=S.inv[0]&&d.t<=S.inv[1])return true;}
  return d.st===ST.THROW||d.st===ST.THROWN||d.st===ST.DOWN||d.st===ST.GETUP||d.st===ST.WIN||d.hp<=0||(d.st===ST.DASH&&d.ds===2&&d.t<10);}
function applyHit(s,ai,m,base,C,ev,srcx,proj){
  const ca=C[ai],a=s.p[ai],d=s.p[1-ai],cd=C[1-ai],di=1-ai;
  const crouch=d.st===ST.CROUCH||(d.st===ST.BSTUN&&d.cr);
  const ub=m.ub,canBlock=!ub&&(d.st===ST.IDLE||(d.st===ST.WALK&&d.wd<0)||d.st===ST.CROUCH||d.st===ST.BSTUN)&&d.y<=0;
  const lvOK=crouch?m.lv<=1:m.lv>=1;
  const dir=d.x>srcx?1:d.x<srcx?-1:(ai?-1:1);
  const hx=d.x-dir*18,hy=d.y+(m.lv===0?35:m.lv===2?128:90);
  if(!proj){a.hd=1;a.hc=1;}
  if(canBlock&&lvOK){
    if(m.cr){d.st=ST.CRUSH;d.t=0;d.vx=dir*7;s.hs=8;ev.push({k:'crush',i:di,x:hx,y:hy});}
    else{const chip=Math.max(1,Math.floor(base*m.dm*(m.pj>=2?0.25:0.15)));d.hp=Math.max(1,d.hp-chip);
      d.cr=crouch?1:0;d.st=ST.BSTUN;d.t=0;d.bs=Math.floor(m.hs*0.6)+4;d.vx=dir*m.kb*0.8;if(!proj)a.vx=-dir*2;s.hs=4;
      a.en=Math.min(100,a.en+3);ev.push({k:'block',i:di,x:hx,y:hy});}
    return;}
  let dmg=base*m.dm*(m.n==='hv'?(100+a.pw)/100:1),fl=0,ek=0;
  if(m.w&&ca.ench&&!ub){s.sd=(s.sd*1664525+1013904223)%4294967296;if(Math.floor(s.sd/65536)%100<ca.encp)ek=ENC[ca.ench]|0;}
  if(ek===1){dmg=dmg*1.6;fl|=8;}
  if(d.st===ST.ATK&&d.mt<=cd.fr[d.mv][0]){dmg=dmg*1.25;fl|=2;}
  if(m.lv===2&&!crouch&&d.y<=0){dmg=dmg*1.35*100/(100+cd.helm);fl|=1;}
  dmg=dmg*100/(100+cd.armor);
  if(!ub)dmg=dmg*Math.max(0.35,1-0.1*d.cc);dmg=Math.max(1,Math.floor(dmg));
  if(m.hv)fl|=4;
  const air=d.y>0||d.st===ST.LAUNCH;
  d.hp-=dmg;d.cc++;
  if(ek===2){d.fz=90;fl|=16;}else if(ek===3){d.bl=6;d.blv=Math.max(1,Math.floor(base*0.35));fl|=32;}else if(ek===4){a.hp=Math.min(ca.hp,a.hp+Math.floor(dmg*0.6));fl|=64;}if(!proj||1){a.cb++;a.ct=100;}
  if(!ub)a.en=Math.min(100,a.en+5+dmg*45/cd.hp);d.en=Math.min(100,d.en+3+dmg*30/cd.hp);
  d.mv=-1;d.bb=0;d.t=0;d.cr=0;
  if(d.hp<=0){d.hp=0;d.st=ST.LAUNCH;d.vy=13;d.vx=dir*8;if(d.y<=0)d.y=0.01;}
  else if(m.la){d.st=ST.LAUNCH;d.vy=16.5;d.vx=dir*2.5;if(d.y<=0)d.y=0.01;}
  else if(m.e===2){d.st=ST.LAUNCH;d.vy=16.5;d.vx=dir*2.5;if(d.y<=0)d.y=0.01;}
  else if(m.kd||m.e===1||air||(m.n==='hv'&&a.pw>=40)){d.st=ST.LAUNCH;d.vy=air?Math.max(6,10.5-1.2*d.cc):8.5;d.vx=dir*m.kb*0.55;if(d.y<=0)d.y=0.01;}
  else{d.st=ST.HIT;d.bs=m.hs+(ek===2?24:0);d.vx=dir*m.kb;d.hl=m.lv;}
  s.hs=m.hv?9:6;
  ev.push({k:'hit',i:di,x:hx,y:hy,d:dmg,fl,cb:a.cb,lv:m.lv,w:m.w|0,pj:m.pj|0,dir,kd:d.st===ST.LAUNCH?1:0,sp:ub?1:0,pw:m.n==='hv'?a.pw:0});
}
function step(s,i0,i1,C){
  const ev=[];s.f++;
  if(s.ph===3)return ev;
  if(s.ph===0){s.pt++;i0=0;i1=0;if(s.pt===1)ev.push({k:'round',n:s.rd});if(s.pt>=110){s.ph=1;s.pt=0;ev.push({k:'fight'});}}
  else if(s.ph===2){s.pt++;i0=0;i1=0;
    if(s.pt>=200){if(s.rw>=0)s.w[s.rw]++;
      if(s.w[0]>=s.rt||s.w[1]>=s.rt||s.rd>=s.rt*2+1){s.ph=3;s.win=s.w[0]>s.w[1]?0:s.w[1]>s.w[0]?1:-1;ev.push({k:'end',w:s.win});ev[ev.length-1].f=s.f;return ev;}
      s.rd++;s.ph=0;s.pt=0;resetRound(s,C);for(const e of ev)e.f=s.f;return ev;}
    if(s.pt<70&&(s.pt&1)){return ev;}}
  if(s.hs>0){s.hs--;buf(s.p[0],i0,0);buf(s.p[1],i1,0);return ev;}
  upd(s,0,i0,C,ev);upd(s,1,i1,C,ev);
  const p=s.p;
  for(let i=0;i<2;i++){const f=p[i],o=p[1-i];if(neutral(f.st)&&f.y<=0&&o.x!==f.x)f.face=o.x>f.x?1:-1;}
  if(p[0].y<40&&p[1].y<40&&p[0].st!==ST.DOWN&&p[1].st!==ST.DOWN&&!nopush(p[0],C[0])&&!nopush(p[1],C[1])){
    let dx=p[1].x-p[0].x;const ad=Math.abs(dx);
    if(ad<56){const sg=dx>0?1:dx<0?-1:1,h=(56-ad)/2;p[0].x-=sg*h;p[1].x+=sg*h;
      for(let i=0;i<2;i++){const f=p[i],o=p[1-i];
        if(f.x<MARGIN){o.x+=MARGIN-f.x;f.x=MARGIN;}if(f.x>STW-MARGIN){o.x-=f.x-(STW-MARGIN);f.x=STW-MARGIN;}}}}
  // strikes (computed first so simultaneous attacks trade)
  const hit=[null,null];
  for(let i=0;i<2;i++){const a=p[i],d=p[1-i],c=C[i];
    if(a.mv<0||a.hd||(a.st!==ST.ATK&&a.st!==ST.JUMP))continue;
    const m=c.mv[a.mv],q=c.fr[a.mv];if(m.pj||m.gr||a.mt<=q[0]||a.mt>q[0]+q[1]||invuln(d,C[1-i]))continue;
    const reach=m.w?c.reach*m.rs:m.rx;
    let y0,y1;if(m.air){y0=a.y-30;y1=a.y+95;}else if(m.aa){y0=60;y1=240;}else if(m.lv===0){y0=0;y1=50;}else if(m.lv===2){y0=100;y1=165;}else{y0=45;y1=125;}
    const x0=Math.min(a.x-10*a.face,a.x+a.face*reach),x1=Math.max(a.x-10*a.face,a.x+a.face*reach);
    if(x1<d.x-24||x0>d.x+24||y1<d.y||y0>d.y+hurtH(d,C[1-i]))continue;
    hit[i]=m;}
  for(let i=0;i<2;i++)if(hit[i])applyHit(s,i,hit[i],hit[i].w?C[i].wd:C[i].kd,C,ev,p[i].x,false);
  for(let i=0;i<2;i++){const a=p[i];if(a.st!==ST.SPEC)continue;const S=SPC[C[i].cls]||SPC.fist,d=p[1-i];
    for(const h of S.h){if(h.t!==a.t||invuln(d,C[1-i]))continue;const dx=d.x-a.x;let ok;
      if(h.ar)ok=Math.abs(dx)<h.r+24&&Math.abs(d.y-a.y)<120;
      else if(h.lv===5)ok=Math.abs(dx)<h.r&&d.y<20;
      else{ok=dx*a.face>-34&&dx*a.face<h.r+24&&d.y<a.y+150&&d.y+hurtH(d,C[1-i])>a.y+(h.lv===4?0:40);}
      if(ok)applyHit(s,i,{dm:h.dm,lv:h.lv===5?1:h.lv,hs:h.hs,kb:h.kb,e:h.e|0,hv:1,ub:1},C[i].wd,C,ev,a.x,false);}}
  for(let j=s.pr.length-1;j>=0;j--){const q=s.pr[j],d=p[1-q.o];q.x+=q.vx;q.t++;
    if(q.t>110||q.x<-50||q.x>STW+50){s.pr.splice(j,1);continue;}
    if(!invuln(d,C[1-q.o])&&Math.abs(q.x-d.x)<30&&q.y>=d.y-8&&q.y<=d.y+hurtH(d,C[1-q.o])){applyHit(s,q.o,PM[q.k],C[q.o].wd,C,ev,q.x-q.vx,true);s.pr.splice(j,1);}}
  if(s.ph===1){
    if(p[0].hp<=0||p[1].hp<=0){s.ph=2;s.pt=0;s.rw=p[0].hp<=0&&p[1].hp<=0?-1:p[0].hp<=0?1:0;ev.push({k:'ko',w:s.rw});}
    else if(--s.tm<=0){const a=p[0].hp/C[0].hp,b=p[1].hp/C[1].hp;s.ph=2;s.pt=70;s.rw=a>b?0:b>a?1:-1;ev.push({k:'time',w:s.rw});}}
  for(const e of ev)e.f=s.f;
  return ev;
}
// ---------- AI (offline only; not part of the synced simulation) ----------
const SPR={fist:110,sai:130,knives:220,blade:230,staff:260,axe:280,glaive:320,great:400};   // how close the AI gets before using its signature special
function mkAI(lv,seed){const L=Math.max(0,Math.min(1,lv));
  return{r:(seed|0)||12345,q:[],aggr:0.42+0.4*L,block:0.08+0.7*L,atk:0.35+0.55*L,smart:L,think:Math.round(24-17*L),chain:0.1+0.75*L,
   low:0,cr:0,pun:0,wk:0};}   // low/cr: how much the opponent relies on low attacks / crouching (learned during the fight)
const crouched=(o,oc)=>o.y<=0&&(o.st===ST.CROUCH||(o.st===ST.BSTUN&&o.cr)||(o.st===ST.ATK&&o.mv>=0&&oc.mv[o.mv].lo));
function aiIn(ai,s,me,C){
  const rnd=()=>{ai.r=(ai.r*1103515245+12345)&0x7fffffff;return ai.r/0x7fffffff;};
  if(s.ph!==1){ai.q.length=0;return 0;}
  const f=s.p[me],o=s.p[1-me],c=C[me],oc=C[1-me];
  const fwd=f.face>0?IN.R:IN.L,back=f.face>0?IN.L:IN.R,dist=Math.abs(o.x-f.x);
  const oAtk=(o.st===ST.ATK||(o.st===ST.JUMP&&o.mv>=0))&&o.mv>=0&&!oc.mv[o.mv].pj;
  const threat=oAtk&&dist<(oc.mv[o.mv].w?oc.reach:90)*1.25+50&&o.mt<=oc.fr[o.mv][0]+2;
  const L=ai.smart,ocr=crouched(o,oc);
  // learn the opponent's habits: lows raise 'low', time spent crouched raises 'cr'
  ai.low*=0.9985;ai.cr=ai.cr*0.995+(ocr?0.005:0);
  if(oAtk&&o.mt===1&&oc.mv[o.mv].lv===0)ai.low=Math.min(1,ai.low+0.3);
  if(threat&&!ai.def&&neutral(f.st)){ai.def=1;const low=oc.mv[o.mv].lv===0;
    if(rnd()<ai.block+(low?0.35*ai.low*L:0)){ai.q.length=0;
      const guessLow=low?rnd()<0.3+0.6*L+0.3*ai.low:rnd()<0.25*ai.low*(1-L);   // weaker bots sometimes guess wrong
      ai.q.push([guessLow?IN.D:(rnd()<0.6?0:back),14]);}}
  if(!threat)ai.def=0;
  // punish: the opponent is stuck recovering from a blocked or missed attack within reach -> hit them now
  const oRec=o.st===ST.ATK&&o.mv>=0&&!oc.mv[o.mv].gr&&o.mt>oc.fr[o.mv][0]+oc.fr[o.mv][1]&&oc.fr[o.mv][2]-(o.mt-oc.fr[o.mv][0]-oc.fr[o.mv][1])>5;
  if(oRec&&neutral(f.st)&&dist<c.reach+30&&!ai.pun){ai.pun=1;if(rnd()<0.15+0.8*L){ai.q.length=0;ai.q.push([ocr?IN.A|IN.D:IN.A,2],[0,6],[ocr?IN.K|IN.D:IN.A,2],[0,ai.think]);}}
  if(!oRec)ai.pun=0;
  // getting up next to a sweeper: hold a crouch-block through the wake-up, or backflip away
  if((f.st===ST.GETUP||f.st===ST.DOWN)&&!ai.wk&&dist<170&&ai.low>0.25){ai.wk=1;if(rnd()<0.2+0.75*L){ai.q.length=0;
    if(rnd()<0.7)ai.q.push([IN.D,f.st===ST.DOWN?60:24]);else ai.q.push([0,f.st===ST.DOWN?40:14],[back,2],[0,2],[back,2],[0,8]);}}
  if(f.st!==ST.GETUP&&f.st!==ST.DOWN)ai.wk=0;
  if(ai.q.length){const a=ai.q[0];if(--a[1]<=0)ai.q.shift();return a[0];}
  if(!neutral(f.st))return 0;
  const proj=s.pr.find(q=>q.o!==me&&Math.abs(q.x-f.x)<260);
  if(proj&&rnd()<ai.smart*0.5){ai.q.push([rnd()<0.5?IN.U:back,12]);return 0;}
  const press=(m,chain)=>{ai.q.push([m,2]);for(let k=0;k<chain;k++){ai.q.push([0,7]);ai.q.push([m&(IN.A|IN.K),2]);}ai.q.push([0,ai.think]);};
  const r=rnd(),reach=c.reach;
  if(o.st===ST.DOWN||o.st===ST.GETUP){ai.q.push([dist>reach+40?fwd:(dist<90?back:0),8]);return 0;}
  if(dist>reach*0.92+14){
    if(f.en>=100&&dist<SPR[c.cls]&&rnd()<0.2+0.5*ai.smart)ai.q.push([IN.H,22],[0,ai.think+10]);
    else if(ai.cr>0.35&&dist<300&&dist>120&&rnd()<0.2+0.6*L)ai.q.push([IN.U|fwd,3],[fwd,12],[rnd()<0.5?IN.A:IN.K,2],[0,10]);
    else if(ai.low>0.4&&ocr&&dist<180&&rnd()<0.6*L)ai.q.push([IN.D,10+Math.floor(rnd()*14)]);
    else if(r<ai.aggr)ai.q.push([fwd,6+Math.floor(rnd()*10)]);
    else if(r<ai.aggr+0.07&&dist<380)ai.q.push([IN.U|fwd,3],[fwd,14],[IN.K|fwd,2],[0,10]);
    else if(r<ai.aggr+0.12&&dist<330)ai.q.push([fwd,2],[0,3],[fwd,2],[0,10]);
    else ai.q.push([rnd()<0.3?back:0,8+Math.floor(rnd()*14)]);
  }else if(r<ai.atk){
    const a=rnd();let ch=rnd()<ai.chain?(rnd()<0.5?2:1):0;if(c.cls==='fist'&&ch===2&&rnd()<0.6)ch=3;if(ocr&&rnd()<0.5+0.5*L)ch=0;   // combos go high on hit 2
    const air=o.y>40;
    if(f.en>=100&&!air&&rnd()<0.35+0.4*ai.smart)ai.q.push([IN.H,22],[0,ai.think+10]);
    else if(!air&&f.en>40&&rnd()<0.05+0.12*ai.smart)ai.q.push([IN.H,24+Math.floor(rnd()*30)],[0,ai.think]);
    else if(ocr&&o.st!==ST.ATK&&ai.cr>0.25&&rnd()<0.35+0.6*L){const b=rnd();
      if(dist<78&&b<0.4)press(IN.A|fwd,0);                          // throw: a crouch can't stop it
      else if(b<0.7)ai.q.push([IN.H,f.en>20&&rnd()<0.4?30:2],[0,ai.think]);   // heavy breaks a crouch-block
      else ai.q.push([back,2],[IN.U|fwd,3],[fwd,12],[IN.A,2],[0,10]);}   // jump-in overhead
    else if(ocr&&rnd()<0.5+0.4*L)press(rnd()<0.5?IN.A|IN.D:IN.K|IN.D,0);   // they're mid-sweep or recovering: match them low
    else if(!air&&a<0.09)press(IN.H,0);
    else if(air)press(IN.A|IN.U,0);
    else if(o.st===ST.CRUSH||o.st===ST.HIT)press(IN.A,2);
    else if(a<0.3)press(IN.A,ch);
    else if(a<0.45)press(IN.K,Math.min(ch,1));
    else if(a<0.58)press(IN.K|IN.D,0);
    else if(a<0.7)press(IN.A|fwd,0);
    else if(a<0.8)press(IN.K|fwd,0);
    else if(a<0.88)press(IN.A|IN.D,0);
    else if(a<0.91)press(IN.K|IN.U,0);
    else if(a<0.94)press((rnd()<0.5?IN.A:IN.K)|back,0);
    else press(IN.A|IN.U,0);
  }else ai.q.push([ai.low>0.4&&rnd()<0.4+0.5*L?IN.D:rnd()<0.55?back:rnd()<0.3?IN.D:0,ai.think+Math.floor(rnd()*10)]);
  return 0;
}
Object.assign(G,{IN,ST,MV,SPC,STW,simInit:init,simStep:step,simClone:clone,simSum:sum,mkAI,aiIn});
})(typeof window!=='undefined'?(window.G=window.G||{}):(globalThis.G=globalThis.G||{}));
