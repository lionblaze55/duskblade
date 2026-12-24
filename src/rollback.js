// SPDX-License-Identifier: GPL-3.0-only
'use strict';
// Rollback netcode session: local input delay + prediction of the remote input, rewinding and
// resimulating when the real input arrives. Works over any unreliable message transport.
(function(G){
const D=2,MAXPRED=14,RING=128;
function Session(o){ // o:{C,seed,me,send,onEvent,now}
  this.C=o.C;this.me=o.me;this.id=o.seed|0;this.send=o.send;this.onEvent=o.onEvent||function(){};this.now=o.now||(()=>Date.now());
  this.s=G.simInit(this.C,o.seed);this.cur=0;this.li=[0,0];this.ri=[];this.used=[];this.lastR=-1;this.bad=-1;
  this.saved=new Array(RING);this.cs={};this.rcs={};this.desync=false;this.played={};this.rAck=-1;
  this.rtt=120;this.adv=0;this.stall=0;this.lastRx=this.now();this.lastT=0;this.lastTAt=0;this.tickN=0;this.rollbacks=0;
}
Session.prototype.rin=function(f){return f<=this.lastR?this.ri[f]:(this.lastR>=0?this.ri[this.lastR]&15:0);};
Session.prototype.sim=function(f,emit){
  this.saved[f%RING]=G.simClone(this.s);
  const r=this.rin(f);this.used[f]=r;const l=this.li[f]|0;
  const ev=G.simStep(this.s,this.me===0?l:r,this.me===0?r:l,this.C);
  for(const e of ev){const k=e.f+e.k+(e.i|0);if(!this.played[k]){this.played[k]=1;this.onEvent(e);}}
};
Session.prototype.tick=function(input){
  this.tickN++;
  if(this.bad>=0&&this.bad<this.cur){const from=this.bad;this.bad=-1;this.rollbacks++;
    this.s=this.saved[from%RING];for(let f=from;f<this.cur;f++)this.sim(f);}
  this.bad=-1;
  let go=this.cur-this.lastR-1<MAXPRED;
  if(go&&this.adv>1.2&&this.tickN%6===0)go=false;      // drift correction: the side running ahead waits
  if(go&&this.s.ph!==3){
    if(this.li[this.cur+D]===undefined)this.li[this.cur+D]=input;
    this.sim(this.cur);this.cur++;
    if(this.cur%30===0&&this.cur>RING)for(const k in this.played){if(+k.match(/^\d+/)[0]<this.cur-RING)delete this.played[k];}
  }
  // checksum of a fully confirmed frame
  const cf=Math.min(this.lastR+1,this.cur);const F=cf-cf%32;
  if(F>0&&this.cs[F]===undefined&&this.cur-F<RING-2){this.cs[F]=F===this.cur?G.simSum(this.s):G.simSum(this.saved[F%RING]);this.chk(F);}
  const top=this.li.length-1,from=Math.max(0,Math.min(this.rAck+1,top),top-40);
  const t=this.now();
  this.send({t:'i',m:this.id,f:from,i:this.li.slice(from,top+1),a:this.lastR,c:this.cur,cf:F,cs:this.cs[F]|0,ts:t,et:this.lastT,eh:t-this.lastTAt});
};
Session.prototype.chk=function(F){if(this.cs[F]!==undefined&&this.rcs[F]!==undefined&&this.cs[F]!==this.rcs[F])this.desync=true;};
Session.prototype.recv=function(p){
  if(p.t!=='i'||p.m!==this.id)return;this.lastRx=this.now();
  for(let k=0;k<p.i.length;k++){const f=p.f+k;if(f!==this.lastR+1)continue;
    this.ri[f]=p.i[k];this.lastR=f;
    if(f<this.cur&&this.used[f]!==p.i[k]&&(this.bad<0||f<this.bad))this.bad=f;}
  if(p.a>this.rAck)this.rAck=p.a;
  if(p.cf>0){this.rcs[p.cf]=p.cs;this.chk(p.cf);}
  if(p.et){const r=this.now()-p.et-p.eh;if(r>=0&&r<3000)this.rtt=this.rtt*0.8+r*0.2;}
  this.lastT=p.ts;this.lastTAt=this.now();
  this.adv=this.cur-(p.c+this.rtt/2/16.667);
};
G.Session=Session;
})(typeof window!=='undefined'?(window.G=window.G||{}):(globalThis.G=globalThis.G||{}));
