// SPDX-License-Identifier: GPL-3.0-only
// Measures how the AI copes with someone who only crouches and sweeps.
// Exploit check: a scripted player that only crouches and low-kicks, against the AI at several difficulties and weapons.
// Prints the AI's win rate. Usage: node test/cheese.js [matches-per-cell]
require('../src/sim.js');const G=globalThis.G,IN=G.IN,ST=G.ST;
const W={fist:[64,1.18],knives:[80,1.12],staff:[132,0.92],blade:[110,1],sai:[86,1.14],axe:[94,0.93],glaive:[142,0.84],great:[128,0.88]};
const cfg=cls=>({cls,hp:230,wd:16,kd:10,reach:W[cls][0],spd:W[cls][1],armor:30,helm:30});
// spammer: sits in crouch (which blocks lows and mids, and high attacks whiff over it), sweeps at max range and as the AI gets up.
// 'walk' also walks in when the AI keeps its distance.
function spammer(kind){return(s,me)=>{const f=s.p[me],o=s.p[1-me],d=Math.abs(o.x-f.x),fwd=f.face>0?IN.R:IN.L;
  if(kind==='walk'&&d>150&&f.st!==ST.ATK&&o.st!==ST.ATK)return fwd;
  const wake=o.st===ST.GETUP&&o.t>=12,open=o.st!==ST.DOWN&&o.st!==ST.GETUP&&o.st!==ST.LAUNCH;
  if(d<=118&&(wake||open)&&f.st!==ST.ATK&&s.f%2===0)return IN.D|IN.K;return IN.D;};}
function play(aiLv,aiCls,plCls,kind,seed){const C=[cfg(plCls),cfg(aiCls)],s=G.simInit(C,seed),ai=G.mkAI(aiLv,seed*7+3),pl=spammer(kind);let n=0;
  while(s.ph!==3&&n<60*60*6){G.simStep(s,pl(s,0),G.aiIn(ai,s,1,C),C);n++;}return s.win;}
const N=+process.argv[2]||12,rows=[];
for(const kind of ['still','walk'])for(const lv of [0.15,0.4,0.7,1]){let w=0,tot=0;
  for(const ac of Object.keys(W))for(let k=0;k<N/4;k++){const r=play(lv,ac,['fist','blade','glaive','sai'][k%4],kind,1000+k*31+lv*7);tot++;if(r===1)w++;}
  rows.push(kind.padEnd(5)+' ai '+lv+': AI wins '+Math.round(100*w/tot)+'% of '+tot);}
console.log(rows.join('\n'));
