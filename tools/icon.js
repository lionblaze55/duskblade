// SPDX-License-Identifier: GPL-3.0-only
// Draws assets/icon.png (and icon-512.png for stores) with the game's own renderer: a fighter in front of a lit paper lantern.
const {chromium}=require('playwright'),path=require('path'),root=path.join(__dirname,'..');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1000,height:540},deviceScaleFactor:2});
 await pg.goto('file://'+path.join(root,'build/index.html'));await pg.waitForTimeout(400);
 const data=await pg.evaluate(async()=>{
  G.sv.bd='m';G.dbg.startTrain(0);const m=G.dbg.match,s=m.s,f=s.p[0],draw=G.R.draw;G.R.draw=()=>{};m.paused=true;s.ph=1;
  f.x=500;f.y=0;f.st=G.ST.ATK;f.mv=8;f.mt=m.C[0].fr[8][0]+1;f.face=1;f.t=0;s.hs=0;m.looks[0]=Object.assign({},m.looks[0],{hat:'band',ar:0,w:'fist',ench:null});
  const ch={n:'icon',sky:['#ffffff','#ffffff','#ffffff'],sun:'#ffffff',gnd:['#ffffff','#ffffff'],kind:'none'};
  for(let k=0;k<50;k++)draw({s,C:m.C,looks:m.looks,names:m.names,time:k/60,ch,dt:16.667,camL:500-500/2.1,zoom:2.1,solo:true});
  const src=document.getElementById('c'),w=src.width,h=src.height,t=document.createElement('canvas');t.width=w;t.height=h;const x=t.getContext('2d');x.drawImage(src,0,0);
  const d=x.getImageData(0,0,w,h);let X0=w,X1=0,Y0=h,Y1=0;
  for(let i=0;i<d.data.length;i+=4){const v=d.data[i],a=v<22?255:v<70?Math.round((70-v)*255/48):0;d.data[i]=5;d.data[i+1]=4;d.data[i+2]=6;d.data[i+3]=a;if(a>200){const px=i/4%w,py=Math.floor(i/4/w);X0=Math.min(X0,px);X1=Math.max(X1,px);Y0=Math.min(Y0,py);Y1=Math.max(Y1,py);}}
  x.putImageData(d,0,0);
  const make=S=>{const c=document.createElement('canvas');c.width=c.height=S;const q=c.getContext('2d');q.scale(S/192,S/192);
   q.beginPath();q.roundRect(0,0,192,192,42);q.clip();const bg=q.createRadialGradient(96,96,30,96,96,130);bg.addColorStop(0,'#7a2a1c');bg.addColorStop(1,'#160a12');q.fillStyle=bg;q.fillRect(0,0,192,192);
   G.R.lantern(q,96,25,146,142,true,0.9);
   const k=Math.min(122/(X1-X0),118/(Y1-Y0)),dw=(X1-X0)*k,dh=(Y1-Y0)*k;q.imageSmoothingQuality='high';q.drawImage(t,X0,Y0,X1-X0,Y1-Y0,96-dw/2,160-dh,dw,dh);
   return c.toDataURL('image/png');};
  return[make(192),make(512)];});
 const fs=require('fs');fs.mkdirSync(path.join(root,'assets'),{recursive:true});['icon.png','icon-512.png'].forEach((n,i)=>fs.writeFileSync(path.join(root,'assets',n),Buffer.from(data[i].split(',')[1],'base64')));await b.close();})();
