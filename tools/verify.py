#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
"""Independent re-parse of the APK: zip structure, alignment, v2 signature, manifest dump, DEX walk."""
import sys,struct,zipfile,hashlib,zlib,io
from cryptography import x509
from cryptography.hazmat.primitives import hashes,serialization
from cryptography.hazmat.primitives.asymmetric import padding
d=open(sys.argv[1],'rb').read()
U=lambda o:struct.unpack_from('<I',d,o)[0]
eo=d.rfind(b'PK\x05\x06'); assert eo==len(d)-22,'eocd'; cdsz,cdo=struct.unpack_from('<II',d,eo+12); assert cdo+cdsz==eo
assert d[cdo-16:cdo]==b'APK Sig Block 42'; bs=struct.unpack_from('<Q',d,cdo-24)[0]; bo=cdo-bs-8; assert struct.unpack_from('<Q',d,bo)[0]==bs
z=zipfile.ZipFile(io.BytesIO(d)); assert z.testzip() is None
for i in z.infolist():
    lo=i.header_offset; nl,el=struct.unpack_from('<HH',d,lo+26); off=lo+30+nl+el
    print('  %-28s %-8s %7d bytes  data@%d%s'%(i.filename,'stored' if i.compress_type==0 else 'deflate',i.file_size,off,'' if i.compress_type or off%4==0 else '  MISALIGNED'))
    assert i.compress_type or off%4==0
# --- v2 signature
p=bo+8; val=None
while p<cdo-24:
    n=struct.unpack_from('<Q',d,p)[0]; pid=U(p+8)
    if pid==0x7109871a: val=d[p+12:p+8+n]
    p+=8+n
assert val is not None
def rd(b,o=0):
    n=struct.unpack_from('<I',b,o)[0]; return b[o+4:o+4+n],o+4+n
signers,_=rd(val); signer,e=rd(signers); assert e==len(signers)
signed,o=rd(signer); sigs,o=rd(signer,o); pub,o=rd(signer,o); assert o==len(signer)
digs,o2=rd(signed); certs,o2=rd(signed,o2); attrs,o2=rd(signed,o2); assert o2==len(signed)
dg1,_=rd(digs); alg=struct.unpack_from('<I',dg1)[0]; dig,_=rd(dg1,4)
sg1,_=rd(sigs); salg=struct.unpack_from('<I',sg1)[0]; sig,_=rd(sg1,4); assert alg==salg==0x0103
cert=x509.load_der_x509_certificate(rd(certs)[0])
assert cert.public_key().public_bytes(serialization.Encoding.DER,serialization.PublicFormat.SubjectPublicKeyInfo)==pub
cert.public_key().verify(sig,signed,padding.PKCS1v15(),hashes.SHA256())
eocd=d[eo:eo+16]+struct.pack('<I',bo)+d[eo+20:]
ds=[]
for part in (d[:bo],d[cdo:eo],eocd):
    for i in range(0,len(part),1<<20):
        c=part[i:i+(1<<20)]; ds.append(hashlib.sha256(b'\xa5'+struct.pack('<I',len(c))+c).digest())
assert hashlib.sha256(b'\x5a'+struct.pack('<I',len(ds))+b''.join(ds)).digest()==dig
print('  v2 signature OK  cert:',cert.subject.rfc4514_string(),' sha256:',hashlib.sha256(cert.public_bytes(serialization.Encoding.DER)).hexdigest()[:16])
# --- manifest dump
m=z.read('AndroidManifest.xml'); t,hs,sz=struct.unpack_from('<HHI',m,0); assert t==3 and sz==len(m)
o=8; strs=[]; ind=0; resmap=[]
while o<len(m):
    t,hs,sz=struct.unpack_from('<HHI',m,o); assert sz%4==0 and sz>=hs
    if t==1:
        n,_,fl,ss,_=struct.unpack_from('<IIIII',m,o+8)
        for i in range(n):
            so=o+ss+struct.unpack_from('<I',m,o+28+4*i)[0]; ln=struct.unpack_from('<H',m,so)[0]; strs.append(m[so+2:so+2+2*ln].decode('utf-16-le'))
    elif t==0x180: resmap=[struct.unpack_from('<I',m,o+8+4*i)[0] for i in range((sz-8)//4)]
    elif t==0x102:
        ns,nm,ast,asz,cnt=struct.unpack_from('<IIHHH',m,o+16); line='  '+'  '*ind+'<'+strs[nm]; last=-1
        for i in range(cnt):
            a=o+16+ast+i*asz; ans,an,raw,vs,_,ty,dv=struct.unpack_from('<IIIHBBI',m,a)
            if ans!=0xffffffff: assert resmap[an]>last,'attr order'; last=resmap[an]
            v=strs[dv] if ty==3 else ('@0x%08x'%dv if ty==1 else ('true' if dv else 'false') if ty==0x12 else hex(dv) if ty==0x11 else str(dv))
            line+=' %s%s="%s"'%('android:' if ans!=0xffffffff else '',strs[an],v)
        print(line+'>'); ind+=1
    elif t==0x103: ind-=1
    o+=sz
assert ind==0
# --- resource table
r=z.read('resources.arsc'); assert struct.unpack_from('<HHI',r,0)==(2,12,len(r)); o=12; t,hs,sz=struct.unpack_from('<HHI',r,o); assert t==1
so=o+struct.unpack_from('<I',r,o+20)[0]+struct.unpack_from('<I',r,o+28)[0]; ln=struct.unpack_from('<H',r,so)[0]; path=r[so+2:so+2+2*ln].decode('utf-16-le'); o+=sz
t,hs,sz=struct.unpack_from('<HHI',r,o); assert (t,hs)==(0x200,288) and o+sz==len(r); assert path in z.namelist(); print('  resource 0x7f010000 ->',path)
# --- dex walk
x=z.read('classes.dex'); assert x[:8]==b'dex\n035\0' and struct.unpack_from('<I',x,32)[0]==len(x)
assert zlib.adler32(x[12:])&0xffffffff==struct.unpack_from('<I',x,8)[0] and hashlib.sha1(x[32:]).digest()==x[12:32]
H=struct.unpack_from('<20I',x,32); mapo=H[5]; ns,so,nt,to,np,po,nf,fo,nm,mo,nc,co,dsz,doff=H[6:20]; assert doff+dsz==len(x) and len(x)%4==0
def uleb(o):
    v=s=0
    while True:
        b=x[o]; o+=1; v|=(b&127)<<s; s+=7
        if not b&128: return v,o
S=[]
for i in range(ns):
    q=struct.unpack_from('<I',x,so+4*i)[0]; n,q=uleb(q); S.append(x[q:q+n].decode()); assert x[q+n]==0
assert S==sorted(S),'string order'
T=[S[struct.unpack_from('<I',x,to+4*i)[0]] for i in range(nt)]
P=[]
for i in range(np):
    sh,rt,pa=struct.unpack_from('<III',x,po+12*i); ps=[]
    if pa: assert pa%4==0; n=struct.unpack_from('<I',x,pa)[0]; ps=[T[struct.unpack_from('<H',x,pa+4+2*k)[0]] for k in range(n)]
    P.append('(%s)%s'%(''.join(ps),T[rt])); assert len(S[sh])==1+len(ps)
Mth=[]
for i in range(nm):
    c,pr,n=struct.unpack_from('<HHI',x,mo+8*i); Mth.append((c,n,pr,T[c]+'->'+S[n]+P[pr]))
assert [m[:3] for m in Mth]==sorted(m[:3] for m in Mth),'method order'
cls,acc,sup,ifc,src,ann,cdo2,sv=struct.unpack_from('<8I',x,co); print('  class',T[cls],'extends',T[sup])
o=cdo2; nsf,o=uleb(o); nif,o=uleb(o); ndm,o=uleb(o); nvm,o=uleb(o)
for i in range(nsf+nif): _,o=uleb(o); _,o=uleb(o)
idx=0
for i in range(ndm+nvm):
    if i==ndm: idx=0
    dlt,o=uleb(o); af,o=uleb(o); cof,o=uleb(o); idx+=dlt; assert cof%4==0
    regs,ins,outs,tries,dbg,n=struct.unpack_from('<HHHHII',x,cof); assert Mth[idx][0]==cls
    print('    %-52s regs=%d ins=%d outs=%d code=%d units'%(Mth[idx][3].split('->')[1],regs,ins,outs,n))
n=struct.unpack_from('<I',x,mapo)[0]; last=-1
for i in range(n):
    ty,_,cnt,of=struct.unpack_from('<HHII',x,mapo+4+12*i); assert of>last; last=of
print('  dex OK:',ns,'strings',nt,'types',np,'protos',nm,'methods; map entries',n)
print('ALL CHECKS PASSED',len(d),'bytes')
