// SPDX-License-Identifier: GPL-3.0-only
'use strict';
(function(G){
let ac=null,master=null,sfxG=null,musG=null,noise=null,musT=0,musOn=false,mode='menu',land=0,nextT=0,stepN=0,mel=2;
const SC=[146.83,174.61,196,220,261.63,293.66,349.23,392,440,523.25];
function init(){if(ac)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  try{ac=new AC();}catch(e){return;}
  master=ac.createGain();master.connect(ac.destination);sfxG=ac.createGain();sfxG.connect(master);musG=ac.createGain();musG.gain.value=0.5;musG.connect(master);
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  apply();}
function apply(){if(!ac)return;sfxG.gain.value=G.sv.opt.snd?0.9:0;musG.gain.value=G.sv.opt.mus?0.5:0;}
function env(g,t,a,d,v){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d);}
function tone(type,f0,f1,dur,vol,dst,t){const o=ac.createOscillator(),g=ac.createGain();o.type=type;t=t||ac.currentTime;o.frequency.setValueAtTime(f0,t);
  if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);env(g,t,0.005,dur,vol);o.connect(g);g.connect(dst||sfxG);o.start(t);o.stop(t+dur+0.05);}
function nz(ftype,f0,f1,q,dur,vol,dst,t){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;s.loop=true;t=t||ac.currentTime;
  f.type=ftype;f.Q.value=q;f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+dur);env(g,t,0.008,dur,vol);
  s.connect(f);f.connect(g);g.connect(dst||sfxG);s.start(t,Math.random()*0.5);s.stop(t+dur+0.05);}
const S={
 swing:h=>nz('bandpass',h?500:900,h?1600:2600,1.2,h?0.2:0.13,h?0.5:0.35),
 hit:h=>{nz('lowpass',h?1400:1000,200,0.7,h?0.16:0.1,h?1:0.8);tone('sine',h?130:160,45,h?0.22:0.14,h?1:0.8);},
 head:()=>{S.hit(1);tone('square',1400,500,0.06,0.2);},
 block:()=>{nz('bandpass',3200,2400,9,0.12,0.7);tone('triangle',1760,1500,0.1,0.25);tone('triangle',2630,2300,0.08,0.15);},
 crush:()=>{S.block();tone('sine',180,40,0.3,0.9);nz('lowpass',700,150,0.7,0.25,0.7);},
 ko:()=>{[82.4,123.5,164.8,247,330].forEach((f,i)=>tone('sine',f,f*0.985,2.6,0.5/(i+1)));nz('lowpass',500,60,0.5,0.6,0.9);},
 ui:()=>tone('triangle',620,760,0.05,0.25),
 buy:()=>{tone('triangle',990,0,0.09,0.3);tone('triangle',1320,0,0.14,0.3,null,ac.currentTime+0.08);},
 deny:()=>tone('sawtooth',140,100,0.14,0.2),
 throw:()=>nz('bandpass',2500,5000,3,0.1,0.3),
 charge:()=>{tone('sine',140,420,0.6,0.22);nz('bandpass',300,1800,3,0.6,0.18);},
 special:()=>{S.gong();tone('sawtooth',90,40,0.9,0.25);nz('bandpass',600,4000,1.5,0.7,0.5);},
 thunder:()=>{nz('highpass',6000,800,0.7,0.5,0.8);tone('square',60,30,0.5,0.4);},
 freeze:()=>{tone('triangle',2400,3600,0.25,0.25);tone('triangle',3100,4200,0.3,0.15,null,ac.currentTime+0.05);nz('highpass',5000,8000,2,0.3,0.25);},
 vamp:()=>{tone('sine',300,150,0.5,0.3);tone('sine',305,152,0.5,0.25);},
 // wooden clappers, the way a stage hand opens a play: slow, then faster and faster
 clap:()=>{const t0=ac.currentTime;let t=0,g=0.3;for(let i=0;i<7;i++){const v=0.2+i*0.05;tone('triangle',1750,1500,0.05,v,null,t0+t);nz('bandpass',2300,1900,5,0.04,v,null,t0+t);t+=g;g*=0.72;}},
 jump:()=>nz('bandpass',600,1200,1,0.08,0.15),
 land:()=>tone('sine',120,60,0.08,0.4),
 thud:()=>{tone('sine',95,40,0.2,0.9);nz('lowpass',400,100,0.7,0.15,0.6);},
 gong:()=>{[110,165,220.5,331].forEach((f,i)=>tone('sine',f,f*0.99,1.8,0.4/(i+1)));},
 win:()=>{[0,2,4,7].forEach((n,i)=>tone('triangle',SC[n+2],0,0.5,0.3,null,ac.currentTime+i*0.13));}
};
// per land: key (as a ratio to D) and beat length
const LAND=[[1,1],[1.1225,1.06],[0.8909,1],[1.1892,1.12],[0.7937,0.92],[0.8409,1.08]];
function pluck(f,t,v){const o=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain(),lp=ac.createBiquadFilter();o.type='triangle';o2.type='sine';
  o.frequency.value=f;o2.frequency.value=f*2.005;lp.type='lowpass';lp.frequency.setValueAtTime(2600,t);lp.frequency.exponentialRampToValueAtTime(500,t+0.9);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+0.006);g.gain.exponentialRampToValueAtTime(0.0001,t+1.3);
  o.connect(lp);o2.connect(lp);lp.connect(g);g.connect(musG);o.start(t);o2.start(t);o.stop(t+1.4);o2.stop(t+1.4);}
function sched(){if(!ac||!musOn)return;const fight=mode==='fight',[key,pace]=LAND[land]||LAND[0],beat=(fight?0.3:0.46)*pace;
  while(nextT<ac.currentTime+0.6){const t=nextT,n=stepN++;
    if(n%16===0){tone('sine',73.4*key,0,beat*16,0.22,musG,t);tone('sine',110*key,0,beat*16,0.1,musG,t);}
    if(fight){const b=n%8;if(b===0||b===3||b===6)tone('sine',92,48,0.22,0.75,musG,t);if(b===4)nz('bandpass',1800,900,2,0.07,0.25,musG,t);if(n%16===14)tone('sine',130,60,0.15,0.5,musG,t);}
    if(Math.random()<(fight?0.5:0.42)||n%8===0){mel=Math.max(0,Math.min(SC.length-1,mel+Math.floor(Math.random()*5)-2));pluck(SC[mel]*key,t,0.2);
      if(Math.random()<0.2)pluck(SC[Math.max(0,mel-2)]*key,t+beat/2,0.12);}
    nextT+=beat;}}
G.audio={init,apply,sfx(n,a){if(!ac||!G.sv.opt.snd)return;if(ac.state==='suspended')ac.resume();try{S[n]&&S[n](a);}catch(e){}},
 music(m,l){mode=m;if(l>=0)land=l;if(!ac)return;if(!musOn){musOn=true;nextT=ac.currentTime+0.1;clearInterval(musT);musT=setInterval(sched,200);}},
 pause(p){if(!ac)return;try{p?ac.suspend():ac.resume();}catch(e){}}};
})(window.G=window.G||{});
