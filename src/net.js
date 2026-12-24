// SPDX-License-Identifier: GPL-3.0-only
'use strict';
// Room-code networking. A room code maps to a pair of mailboxes on public message relays
// (MQTT-over-WebSocket brokers + the PeerJS signalling server). Those are used to find the other
// player and negotiate a direct WebRTC data channel; if a direct link cannot be made (strict NAT),
// game packets fall back to being relayed through an MQTT broker.
(function(G){
const CFG=G.NETCFG={
  // order = preference for relaying game packets (measured: HiveMQ passes 30 msg/s, EMQX caps near 10 msg/s)
  mqtt:['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt','wss://test.mosquitto.org:8081/mqtt','wss://mqtt.eclipseprojects.io:443/mqtt'],
  peerjs:'wss://0.peerjs.com/peerjs',
  ice:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']},{urls:'stun:stun.cloudflare.com:3478'}],
  p2pWait:7000};
const rid=n=>{let s='';for(let i=0;i<n;i++)s+='abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random()*36)];return s;};
G.roomCode=()=>{let s='';for(let i=0;i<5;i++)s+='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)];return s;};
function Mq(url,sub,onmsg,onstate){
  const enc=new TextEncoder(),dec=new TextDecoder();let ws=null,buf=new Uint8Array(0),ping=0,dead=false,self=this;this.ok=false;this.rx=false;this.div=url.indexOf('emqx')>=0?6:2;
  const str=s=>{const b=enc.encode(s);const o=new Uint8Array(b.length+2);o[0]=b.length>>8;o[1]=b.length&255;o.set(b,2);return o;};
  const pkt=(h,parts)=>{let n=0;for(const p of parts)n+=p.length;const l=[];let r=n;do{let d=r%128;r=Math.floor(r/128);if(r)d|=128;l.push(d);}while(r);
    const o=new Uint8Array(1+l.length+n);o[0]=h;o.set(l,1);let at=1+l.length;for(const p of parts){o.set(p,at);at+=p.length;}return o;};
  function open(){if(dead)return;try{ws=new WebSocket(url,['mqtt']);}catch(e){setTimeout(open,4000);return;}
    ws.binaryType='arraybuffer';const my=ws;
    ws.onopen=()=>my.send(pkt(0x10,[str('MQTT'),new Uint8Array([4,2,0,30]),str('db'+rid(12))]));
    ws.onmessage=e=>{const d=new Uint8Array(e.data),nb=new Uint8Array(buf.length+d.length);nb.set(buf);nb.set(d,buf.length);buf=nb;parse(my);};
    ws.onclose=()=>{if(ws!==my)return;self.ok=false;clearInterval(ping);buf=new Uint8Array(0);onstate();if(!dead)setTimeout(open,6000);};
    ws.onerror=()=>{};}
  function parse(my){for(;;){if(buf.length<2)return;let mul=1,len=0,p=1,d;
      do{if(p>=buf.length)return;d=buf[p++];len+=(d&127)*mul;mul*=128;}while(d&128&&p<5);
      if(buf.length<p+len)return;const h=buf[0],b=buf.subarray(p,p+len),ty=h>>4;
      if(ty===2){if(b[1]===0)my.send(pkt(0x82,[new Uint8Array([0,1]),str(sub),new Uint8Array([0])]));else my.close();}
      else if(ty===9){self.ok=true;clearInterval(ping);ping=setInterval(()=>{try{my.send(new Uint8Array([0xc0,0]));}catch(e){}},20000);onstate();}
      else if(ty===3){const tl=(b[0]<<8)|b[1],q=(h>>1)&3,at=2+tl+(q?2:0);let s=null;try{s=dec.decode(b.subarray(at));}catch(e){}
        if(s!==null){self.rx=true;onmsg(s);}}
      buf=buf.slice(p+len);}}
  this.pub=(topic,s)=>{if(!self.ok)return false;try{ws.send(pkt(0x30,[str(topic),enc.encode(s)]));return true;}catch(e){return false;}};
  this.close=()=>{dead=true;clearInterval(ping);try{ws.close();}catch(e){}};
  open();
}
function Pj(id,onmsg,onstate){
  let ws=null,hb=0,dead=false,self=this;this.ok=false;
  function open(){if(dead)return;try{ws=new WebSocket(CFG.peerjs+'?key=peerjs&id='+id+'&token='+rid(10)+'&version=1.5.4');}catch(e){return;}
    const my=ws;
    ws.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch(x){return;}
      if(m.type==='OPEN'){self.ok=true;clearInterval(hb);hb=setInterval(()=>{try{my.send('{"type":"HEARTBEAT"}');}catch(e){}},5000);onstate();}
      else if(m.type==='CANDIDATE'&&m.payload&&typeof m.payload.dk==='string')onmsg(m.payload.dk,m.src);
      else if(m.type==='ID-TAKEN'||m.type==='ERROR'||m.type==='INVALID-KEY'){dead=true;my.close();}};
    ws.onclose=()=>{if(ws!==my)return;self.ok=false;clearInterval(hb);onstate();if(!dead)setTimeout(open,4000);};
    ws.onerror=()=>{};}
  this.send=(dst,s)=>{if(!self.ok)return;try{ws.send(JSON.stringify({type:'CANDIDATE',payload:{dk:s},dst}));}catch(e){}};
  this.close=()=>{dead=true;clearInterval(hb);try{ws.close();}catch(e){}};
  open();
}
// cb: status(text), ready(peerInfo), linked(mode), msg(obj), game(pkt), fail(reason)
function Link(code,role,me,cb){
  const L=this,sid=rid(10),base='dskbld5/'+code+'/',mine=base+role,theirs=base+(role==='h'?'j':'h');
  let peer=null,seq=0,seen={},pc=null,dc=null,pend=[],remoteSet=false,closed=false,linkT=0,helloT=0,tries=0,odd=0,pjDst=role==='h'?null:'dskbld5-'+code+'-h';
  L.p2p=false;L.linked=false;L.role=role;L.code=code;
  const mqs=CFG.mqtt.map(u=>new Mq(u,mine,s=>rx(s),st));
  const pj=CFG.peerjs?new Pj('dskbld5-'+code+'-'+(role==='h'?'h':'j'+rid(6)),(s,src)=>{rx(s,src);},st):null;
  function up(){return mqs.filter(m=>m.ok).length+(pj&&pj.ok?1:0);}
  function st(){if(closed)return;L.online=up();if(cb.net)cb.net(L.online,mqs.length+(pj?1:0));if(role==='j'&&L.online&&!peer)hello();}
  function raw(o,relayOnly){const s=JSON.stringify(o);
    if(relayOnly){const m=mqs.find(m=>m.ok&&m.rx)||mqs.find(m=>m.ok);if(m)m.pub(theirs,s);return;}
    for(const m of mqs)m.pub(theirs,s);if(pj&&pjDst)pj.send(pjDst,s);}
  function ctl(o){o.s=sid;o.n=++seq;if(L.p2p){try{dc.send(JSON.stringify(o));}catch(e){}}raw(o);}
  L.send=ctl;
  L.game=p=>{if(L.p2p){try{if(dc.bufferedAmount<65536)dc.send(JSON.stringify(p));}catch(e){}}
    else{const m=mqs.find(m=>m.ok&&m.rx)||mqs.find(m=>m.ok);if(!m||(++odd)%m.div)return;p.s=sid;m.pub(theirs,JSON.stringify(p));}};
  function hello(){if(closed||peer)return;raw({t:'hello',s:sid,me});}
  if(role==='j'){helloT=setInterval(()=>{if(peer){clearInterval(helloT);return;}
      if(++tries>24){clearInterval(helloT);cb.fail(up()?'No room with that code was found.':'Could not reach the matchmaking relays. Check your internet connection.');return;}hello();},1000);}
  function rx(s,src,direct){if(closed)return;let m;try{m=JSON.parse(s);}catch(e){return;}if(!m||typeof m!=='object')return;
    if(m.t==='i'){if(direct||m.s===peer)cb.game(m);return;}
    if(m.t==='hello'){if(role!=='h'||typeof m.s!=='string')return;
      if(!peer){peer=m.s;if(src)pjDst=src;raw({t:'welcome',s:sid,to:peer,me});cb.ready(m.me||{});rtc();linkT=setTimeout(done,CFG.p2pWait);}
      else if(m.s===peer){if(src)pjDst=src;raw({t:'welcome',s:sid,to:peer,me});}
      else{const keep=pjDst;if(src)pjDst=src;raw({t:'full',s:sid,to:m.s});pjDst=keep;}
      return;}
    if(m.to&&m.to!==sid)return;
    if(m.t==='full'){if(role==='j'&&!peer){clearInterval(helloT);cb.fail('That room is already full.');}return;}
    if(m.t==='welcome'){if(role==='j'&&!peer){peer=m.s;clearInterval(helloT);cb.ready(m.me||{});rtc();linkT=setTimeout(done,CFG.p2pWait+1500);}return;}
    if(m.s!==peer)return;
    if(m.n){if(seen[m.n])return;seen[m.n]=1;}
    if(m.t==='sdp')onSdp(m.d);else if(m.t==='ice')onIce(m.c);else if(m.t==='bye'){cb.fail('Your opponent left the room.',true);}
    else cb.msg(m);}
  function done(){if(closed||L.linked)return;L.linked=true;clearTimeout(linkT);cb.linked(L.p2p?'direct':'relay');}
  function rtc(){if(typeof RTCPeerConnection==='undefined')return;
    try{pc=new RTCPeerConnection({iceServers:CFG.ice});}catch(e){pc=null;return;}
    pc.onicecandidate=e=>{if(e.candidate)ctl({t:'ice',c:e.candidate.toJSON?e.candidate.toJSON():e.candidate});};
    const wire=ch=>{dc=ch;ch.onopen=()=>{L.p2p=true;if(L.linked){if(cb.mode)cb.mode('direct');}else done();};
      ch.onclose=()=>{if(L.p2p){L.p2p=false;if(cb.mode)cb.mode('relay');}};
      ch.onmessage=e=>{rx(e.data,null,true);};};
    if(role==='h'){wire(pc.createDataChannel('g',{ordered:false,maxRetransmits:0}));
      pc.createOffer().then(o=>pc.setLocalDescription(o)).then(()=>ctl({t:'sdp',d:{type:pc.localDescription.type,sdp:pc.localDescription.sdp}})).catch(()=>{});}
    else pc.ondatachannel=e=>wire(e.channel);}
  function onSdp(d){if(!pc||!d)return;
    pc.setRemoteDescription(d).then(()=>{remoteSet=true;for(const c of pend)pc.addIceCandidate(c).catch(()=>{});pend=[];
      if(d.type==='offer')return pc.createAnswer().then(a=>pc.setLocalDescription(a)).then(()=>ctl({t:'sdp',d:{type:pc.localDescription.type,sdp:pc.localDescription.sdp}}));}).catch(()=>{});}
  function onIce(c){if(!pc||!c)return;if(remoteSet)pc.addIceCandidate(c).catch(()=>{});else pend.push(c);}
  L.close=()=>{if(closed)return;if(peer)ctl({t:'bye'});closed=true;clearInterval(helloT);clearTimeout(linkT);
    setTimeout(()=>{for(const m of mqs)m.close();if(pj)pj.close();try{if(dc)dc.close();if(pc)pc.close();}catch(e){}},300);};
  setTimeout(st,0);
}
G.Link=Link;
})(window.G=window.G||{});
