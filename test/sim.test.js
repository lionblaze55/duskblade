// SPDX-License-Identifier: GPL-3.0-only
// Rules: AI matches, determinism, throws, heavies, specials, oils, and the crouch-sweep exploit.
require('../src/sim.js');const G=globalThis.G;
const cfg=(o)=>Object.assign({cls:'blade',hp:200,wd:14,kd:8,reach:108,spd:1,armor:20,helm:20},o||{});
let stats={n:0,frames:0,w:[0,0,0]};
for(let k=0;k<60;k++){const C=[cfg({reach:60+k*2,cls:k%3?'blade':'fist'}),cfg({spd:0.85+k%4*0.1,cls:k%2?'fist':'staff'})];const s=G.simInit(C,k);
  const a=[G.mkAI(k%7/6,k+1),G.mkAI((k*3)%7/6,k+99)];let n=0;
  while(s.ph!==3&&n<60*60*8){G.simStep(s,G.aiIn(a[0],s,0,C),G.aiIn(a[1],s,1,C),C);n++;
    for(const f of s.p){if(!(f.x>=70&&f.x<=1530)||!(f.y>=0)||f.hp<0||isNaN(f.x+f.y+f.hp+f.en))throw new Error('bad state '+JSON.stringify(f));}}
  if(s.ph!==3)throw new Error('match never ended '+k);stats.n++;stats.frames+=n;stats.w[s.win<0?2:s.win]++;}
console.log('AI matches ok',stats,'avg sec',(stats.frames/stats.n/60).toFixed(1));
// determinism: same inputs -> same checksum; clone independence
{const C=[cfg(),cfg()],C2=[cfg(),cfg()];const s1=G.simInit(C,5),s2=G.simInit(C2,5);const a=[G.mkAI(.8,3),G.mkAI(.6,4)];
 for(let n=0;n<4000;n++){const i0=G.aiIn(a[0],s1,0,C),i1=G.aiIn(a[1],s1,1,C);const c=G.simClone(s1);G.simStep(s1,i0,i1,C);G.simStep(c,i0,i1,C);G.simStep(s2,i0,i1,C2);
  if(G.simSum(s1)!==G.simSum(s2)||G.simSum(c)!==G.simSum(s1)||JSON.stringify(c)!==JSON.stringify(s1))throw new Error('nondeterministic at '+n);}
 console.log('determinism ok');}
// throws: scripted forward+weapon at close range must grab, carry the victim over, and knock them down behind
{const C=[cfg(),cfg()],s=G.simInit(C,1);s.ph=1;s.p[0].x=700;s.p[1].x=760;let st=[],dmg0=s.p[1].hp;
 for(let n=0;n<70;n++){const i0=n===2?(G.IN.A|G.IN.R):0;G.simStep(s,i0,0,C);st.push(s.p[1].st);}
 const thrown=st.includes(G.ST.THROWN),down=st.includes(G.ST.DOWN),behind=s.p[1].x<s.p[0].x;
 if(!thrown||!down||!behind||s.p[1].hp>=dmg0)throw new Error('throw failed '+JSON.stringify({thrown,down,behind,hp:s.p[1].hp,x:[s.p[0].x,s.p[1].x]}));
 // far away the same input is the normal lunge, not a grab
 const s2=G.simInit(C,1);s2.ph=1;s2.p[0].x=500;s2.p[1].x=760;for(let n=0;n<4;n++)G.simStep(s2,n===2?(G.IN.A|G.IN.R):0,0,C);
 if(C[0].mv[s2.p[0].mv].n!=='af')throw new Error('far forward attack should be af, got '+s2.p[0].mv);
 console.log('throw ok: victim lands behind at',Math.round(s.p[1].x),'vs',Math.round(s.p[0].x),'dmg',dmg0-s.p[1].hp);}
// Heavy button: tap = guard-breaking heavy; hold = pour the bar in for more power; full bar + hold = the weapon's signature special
{const run=(cls,en,hold,dist,defIn)=>{const C=[cfg({cls}),cfg()],s=G.simInit(C,3);s.ph=1;s.p[0].x=600;s.p[1].x=600+dist;s.p[0].en=en;const hp0=s.p[1].hp;let evs=[],x0=s.p[0].x,sts=[];
   for(let n=0;n<160;n++){const ev=G.simStep(s,n>=1&&n<1+hold?G.IN.H:0,defIn||0,C);evs=evs.concat(ev.map(e=>e.k));sts.push(s.p[1].st);}
   return{dmg:hp0-s.p[1].hp,en:s.p[0].en,evs,st:s.p[0].st,passed:Math.sign(s.p[0].x-s.p[1].x)!==Math.sign(x0-(600+dist)),crush:sts.includes(G.ST.CRUSH),p:s.p[0]};};
 const W=G.IN.L;   // defender walks in (so it isn't blocking)
 const tap=run('blade',0,2,90,W),charged=run('blade',60,70,90,W),blocked=run('blade',0,2,90,0);
 if(!(tap.dmg>0&&tap.evs.includes('heavy')))throw new Error('tap heavy failed '+JSON.stringify(tap.evs));
 if(!(charged.dmg>tap.dmg*1.6&&charged.p.pw>=90))throw new Error('charged heavy should drain the bar and hit much harder '+tap.dmg+' vs '+charged.dmg+' en '+charged.en);
 if(!blocked.crush)throw new Error('a blocked heavy should break the guard');
 const fullTap=run('blade',100,4,90,W);if(fullTap.evs.includes('special')||fullTap.en<100)throw new Error('a quick tap with a full bar must not spend it');
 const out=['tap '+tap.dmg,'charged '+charged.dmg];
 const D={fist:70,knives:150,staff:180,blade:160,sai:80,axe:220,glaive:120,great:260};
 for(const cls in D){const r=run(cls,100,24,D[cls],0);   // specials are unblockable: defender stands still (blocking)
   if(!r.evs.includes('special'))throw new Error(cls+' special did not start');
   if(r.dmg<30)throw new Error(cls+' special too weak or missed: '+r.dmg);
   if(r.st!==G.ST.IDLE&&r.st!==G.ST.WIN)throw new Error(cls+' special did not finish, state '+r.st);
   if(G.SPC[cls].pt&&!r.passed)throw new Error(cls+' should pass through');
   out.push(cls+' '+r.dmg+(G.SPC[cls].pt?'(through)':''));}
 console.log('heavy/special ok:',out.join(', '));}
// back + weapon / back + kick, enchantment procs, survival settings (one round, carried-over health)
{const C=[cfg(),cfg()],s=G.simInit(C,1);s.ph=1;G.simStep(s,G.IN.A|G.IN.L,0,C);G.simStep(s,0,0,C);
 if(C[0].mv[s.p[0].mv].n!=='ab')throw new Error('back+weapon should be ab, got '+(s.p[0].mv>=0?C[0].mv[s.p[0].mv].n:'none'));
 const s2=G.simInit(C,1);s2.ph=1;G.simStep(s2,G.IN.K|G.IN.L,0,C);if(C[0].mv[s2.p[0].mv].n!=='kb')throw new Error('back+kick should be kb');
 const procs={};for(const e of ['thunder','frost','bleed','vamp']){const C2=[cfg({ench:e,encp:100}),cfg()],s3=G.simInit(C2,9);s3.ph=1;s3.p[0].x=700;s3.p[1].x=790;s3.p[0].hp=100;
   const seen=new Set();for(let n=0;n<240;n++){const ev=G.simStep(s3,n%40===1?G.IN.A:0,G.IN.L,C2);for(const x of ev)if(x.k==='hit')seen.add(x.fl);if(x=ev.find(x=>x.k==='bleed'))seen.add('bleed');}
   procs[e]=[...seen].join('/')+(e==='vamp'?' hp '+s3.p[0].hp:'');}
 const sv=G.simInit([cfg({hp0:60}),cfg()],2,1);if(sv.p[0].hp!==60||sv.rt!==1)throw new Error('survival setup wrong');
 console.log('back moves ok; enchant procs',JSON.stringify(procs));}
// exploit regression: a player who only crouch-blocks and low-sweeps must lose to mid-level bots
{const cfgW=cls=>({cls,hp:230,wd:16,kd:10,reach:{fist:64,blade:110,sai:86,glaive:142}[cls],spd:1,armor:30,helm:30});let w=0,N=16;
 for(let k=0;k<N;k++){const C=[cfgW(['fist','blade','sai','glaive'][k%4]),cfgW(['fist','blade','sai','glaive'][(k>>2)%4])],s=G.simInit(C,k),ai=G.mkAI(0.6,k+5);let n=0;
  while(s.ph!==3&&n<21600){const f=s.p[0],o=s.p[1],d=Math.abs(o.x-f.x),wake=o.st===G.ST.GETUP&&o.t>=12,open=o.st!==G.ST.DOWN&&o.st!==G.ST.GETUP&&o.st!==G.ST.LAUNCH;
   G.simStep(s,(d<=118&&(wake||open)&&f.st!==G.ST.ATK&&s.f%2===0)?G.IN.D|G.IN.K:G.IN.D,G.aiIn(ai,s,1,C),C);n++;}if(s.win===1)w++;}
 if(w<N*0.75)throw new Error('crouch-sweep spam beats the AI: AI won only '+w+'/'+N);console.log('crouch-sweep exploit ok: AI won',w+'/'+N);}
