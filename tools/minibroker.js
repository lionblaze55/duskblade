// SPDX-License-Identifier: GPL-3.0-only
// Tiny MQTT-over-WebSocket broker used only by the automated tests.
const http=require('http'),crypto=require('crypto');
module.exports=function(port){
  const clients=new Set();let pubs=0;
  const srv=http.createServer((q,r)=>{r.writeHead(426);r.end();});
  srv.on('upgrade',(req,sock)=>{
    const acc=crypto.createHash('sha1').update(req.headers['sec-websocket-key']+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
    sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+acc+'\r\nSec-WebSocket-Protocol: mqtt\r\n\r\n');
    const c={sock,subs:new Set(),buf:Buffer.alloc(0),m:Buffer.alloc(0)};clients.add(c);
    const wsSend=b=>{let h;if(b.length<126)h=Buffer.from([0x82,b.length]);else{h=Buffer.alloc(4);h[0]=0x82;h[1]=126;h.writeUInt16BE(b.length,2);}try{sock.write(Buffer.concat([h,b]));}catch(e){}};
    c.send=wsSend;
    const mqtt=()=>{for(;;){const b=c.m;if(b.length<2)return;let mul=1,len=0,p=1,d;do{if(p>=b.length)return;d=b[p++];len+=(d&127)*mul;mul*=128;}while(d&128);
        if(b.length<p+len)return;const h=b[0],body=b.subarray(p,p+len),ty=h>>4;c.m=b.subarray(p+len);
        if(ty===1)wsSend(Buffer.from([0x20,2,0,0]));
        else if(ty===8){const tl=body.readUInt16BE(2);c.subs.add(body.subarray(4,4+tl).toString());wsSend(Buffer.from([0x90,3,body[0],body[1],0]));}
        else if(ty===3){const tl=body.readUInt16BE(0),topic=body.subarray(2,2+tl).toString();pubs++;const full=b.subarray(0,p+len);for(const o of clients)if(o.subs.has(topic))o.send(Buffer.from(full));}
        else if(ty===12)wsSend(Buffer.from([0xd0,0]));}};
    sock.on('data',d=>{c.buf=Buffer.concat([c.buf,d]);
      for(;;){const b=c.buf;if(b.length<2)return;let len=b[1]&127,p=2;if(len===126){if(b.length<4)return;len=b.readUInt16BE(2);p=4;}else if(len===127){if(b.length<10)return;len=Number(b.readBigUInt64BE(2));p=10;}
        const masked=b[1]&128;if(b.length<p+(masked?4:0)+len)return;let pay;
        if(masked){const k=b.subarray(p,p+4);p+=4;pay=Buffer.from(b.subarray(p,p+len));for(let i=0;i<len;i++)pay[i]^=k[i&3];}else pay=b.subarray(p,p+len);
        c.buf=b.subarray(p+len);const op=b[0]&15;if(op===8){sock.end();return;}if(op===2||op===0){c.m=Buffer.concat([c.m,pay]);mqtt();}}});
    const bye=()=>clients.delete(c);sock.on('close',bye);sock.on('error',bye);});
  srv.listen(port);return{close:()=>{for(const c of clients)c.sock.destroy();srv.close();},pubs:()=>pubs};
};
