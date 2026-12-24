// SPDX-License-Identifier: GPL-3.0-only
// Netcode: two simulated players over bad connections must end in the same state.
require('../src/sim.js');require('../src/rollback.js');const G=globalThis.G;
const cfg=()=>({cls:'fist',hp:160,wd:16,kd:9,reach:108,spd:1,armor:10,helm:10,rd:10,md:30});
function run(lat,jit,loss,skew,label){
  let now=0;const q=[];let rs=7;const rnd=()=>{rs=(rs*1103515245+12345)&0x7fffffff;return rs/0x7fffffff;};
  const mk=me=>new G.Session({C:[cfg(),cfg()],seed:9,me,now:()=>now,send:p=>{if(rnd()<loss)return;q.push({at:now+lat+rnd()*jit,to:1-me,p:JSON.parse(JSON.stringify(p))});}});
  const S=[mk(0),mk(1)];
  // each side is driven by an AI reading its own (predicted) state: inputs differ in timing like real humans
  const ai=[G.mkAI(.7,11),G.mkAI(.8,22)];
  let t0=0,t1=skew, n=0; // side 1 starts `skew` ms late and runs a slightly different clock
  const ref=[[],[]];
  while((S[0].s.ph!==3||S[1].s.ph!==3||S[0].lastR<S[0].cur-1||S[1].lastR<S[1].cur-1)&&now<400000){
    now+=1;
    for(let k=q.length-1;k>=0;k--)if(q[k].at<=now){S[q[k].to].recv(q[k].p);q.splice(k,1);}
    if(now>=t0){t0+=16.667;S[0].tick(G.aiIn(ai[0],S[0].s,0,S[0].C));}
    if(now>=t1){t1+=16.60;S[1].tick(G.aiIn(ai[1],S[1].s,1,S[1].C));}
  }
  const a=S[0],b=S[1];
  const ok=a.s.ph===3&&b.s.ph===3&&G.simSum(a.s)===G.simSum(b.s)&&!a.desync&&!b.desync&&a.s.win===b.s.win&&Object.keys(a.cs).length>10;
  console.log(label,ok?'OK':'FAIL','frames',a.cur,b.cur,'rollbacks',a.rollbacks,b.rollbacks,'winner',a.s.win,b.s.win,'checks',Object.keys(a.cs).length,'simsec',(now/1000).toFixed(0));
  if(!ok){console.log(JSON.stringify(a.s.p),JSON.stringify(b.s.p),a.desync,b.desync);process.exit(1);}
}
run(5,2,0,0,'lan      ');run(40,15,0.02,300,'good wifi');run(90,40,0.1,800,'bad 4g   ');run(160,60,0.25,1500,'awful    ');run(60,200,0.05,100,'jittery  ');
