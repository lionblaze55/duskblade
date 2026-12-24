#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
"""Builds a signed Android APK with no Android SDK: writes the binary manifest, resource table,
DEX bytecode (a single WebView activity), an aligned ZIP and an APK Signature Scheme v2 block.

Usage: mkapk.py page.html icon.png out.apk
The signing key is read from tools/keys (or $KEYDIR): release.key.pem and release.cert.pem. If there is none, a new one is made.
Keep that key safe: phones only accept an update that is signed with the same key."""
import json, struct, zlib, hashlib, sys, os, datetime
from cryptography import x509
from cryptography.x509.oid import NameOID
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa, padding

# name, app ID and version all come from brand.json
BRAND=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','brand.json')))
PKG=BRAND['package']; ACT=PKG+'.MainActivity'; LABEL=BRAND['name']; VCODE=BRAND['versionCode']; VNAME=BRAND['version']
u16=lambda v:struct.pack('<H',v&0xffff); u32=lambda v:struct.pack('<I',v&0xffffffff)

# ---------------------------------------------------------------- string pool / AXML
def strpool(strings):
    offs=[];data=b''
    for s in strings:
        offs.append(len(data)); e=s.encode('utf-16-le'); n=len(e)//2; assert n<0x8000
        data+=u16(n)+e+u16(0)
    if len(data)%4: data+=b'\0'*(4-len(data)%4)
    hdr=28; start=hdr+4*len(strings)
    body=b''.join(u32(o) for o in offs)+data
    return u16(1)+u16(hdr)+u32(hdr+len(body))+u32(len(strings))+u32(0)+u32(0)+u32(start)+u32(0)+body

A={'theme':0x01010000,'label':0x01010001,'icon':0x01010002,'name':0x01010003,'exported':0x01010010,'screenOrientation':0x0101001e,
   'configChanges':0x0101001f,'minSdkVersion':0x0101020c,'versionCode':0x0101021b,'versionName':0x0101021c,'targetSdkVersion':0x01010270,
   'hardwareAccelerated':0x010102d3}
NS='http://schemas.android.com/apk/res/android'
REF,STR,DEC,HEX,BOOL=1,3,0x10,0x11,0x12
def axml():
    tree=('manifest',[('versionCode',DEC,VCODE),('versionName',STR,VNAME),(None,'package',PKG)],[
        ('uses-sdk',[('minSdkVersion',DEC,24),('targetSdkVersion',DEC,34)],[]),
        ('uses-permission',[('name',STR,'android.permission.INTERNET')],[]),
        ('application',[('label',STR,LABEL),('icon',REF,0x7f010000),('hardwareAccelerated',BOOL,0xffffffff)],[
            ('activity',[('theme',REF,0x01030007),('name',STR,ACT),('exported',BOOL,0xffffffff),('screenOrientation',DEC,6),('configChanges',HEX,0x0fb0)],[
                ('intent-filter',[],[
                    ('action',[('name',STR,'android.intent.action.MAIN')],[]),
                    ('category',[('name',STR,'android.intent.category.LAUNCHER')],[])])])])])
    attrs=sorted(A,key=lambda k:A[k]); strings=list(attrs)
    def sid(s):
        if s not in strings[len(attrs):]: strings.append(s)
        return len(attrs)+strings[len(attrs):].index(s)
    out=[]; line=[1]
    def node(typ,body): out.append(u16(typ)+u16(16)+u32(16+len(body))+u32(line[0])+u32(0xffffffff)+body)
    nsp,nsu=sid('android'),sid(NS)
    def emit(el):
        name,ats,kids=el; line[0]+=1; rows=[]
        res=sorted([a for a in ats if a[0] is not None],key=lambda a:A[a[0]])
        for a in res:
            k,t,v=a
            if t==STR: i=sid(v); rows.append(u32(nsu)+u32(attrs.index(k))+u32(i)+u16(8)+b'\0'+bytes([STR])+u32(i))
            else: rows.append(u32(nsu)+u32(attrs.index(k))+u32(0xffffffff)+u16(8)+b'\0'+bytes([t])+u32(v))
        for a in ats:
            if a[0] is None: i=sid(a[2]); rows.append(u32(0xffffffff)+u32(sid(a[1]))+u32(i)+u16(8)+b'\0'+bytes([STR])+u32(i))
        nm=sid(name)
        node(0x0102,u32(0xffffffff)+u32(nm)+u16(20)+u16(20)+u16(len(rows))+u16(0)+u16(0)+u16(0)+b''.join(rows))
        for k in kids: emit(k)
        node(0x0103,u32(0xffffffff)+u32(nm))
    node(0x0100,u32(nsp)+u32(nsu)); emit(tree); node(0x0101,u32(nsp)+u32(nsu))
    resmap=u16(0x0180)+u16(8)+u32(8+4*len(attrs))+b''.join(u32(A[k]) for k in attrs)
    body=strpool(strings)+resmap+b''.join(out)
    return u16(3)+u16(8)+u32(8+len(body))+body

def arsc(icon_path):
    gp=strpool([icon_path]); tp=strpool(['mipmap']); kp=strpool(['ic_launcher'])
    spec=u16(0x0202)+u16(16)+u32(20)+bytes([1,0])+u16(0)+u32(1)+u32(0)
    cfg=u32(64)+b'\0'*60
    entry=u16(8)+u16(0)+u32(0)+u16(8)+b'\0'+bytes([3])+u32(0)
    typ=u16(0x0201)+u16(84)+u32(84+4+len(entry))+bytes([1,0])+u16(0)+u32(1)+u32(88)+cfg+u32(0)+entry
    name=PKG.encode('utf-16-le'); name+=b'\0'*(256-len(name))
    pk_body=tp+kp+spec+typ
    pk=u16(0x0200)+u16(288)+u32(288+len(pk_body))+u32(0x7f)+name+u32(288)+u32(1)+u32(288+len(tp))+u32(1)+u32(0)+pk_body
    body=gp+pk
    return u16(2)+u16(12)+u32(12+len(body))+u32(1)+body

# ---------------------------------------------------------------- DEX
def uleb(v):
    o=b''
    while True:
        b=v&0x7f; v>>=7
        if v: o+=bytes([b|0x80])
        else: return o+bytes([b])
def dex():
    M='L'+ACT.replace('.','/')+';'; ACTV='Landroid/app/Activity;'; WV='Landroid/webkit/WebView;'; WS='Landroid/webkit/WebSettings;'
    WIN='Landroid/view/Window;'; VIEW='Landroid/view/View;'; CTX='Landroid/content/Context;'; BUN='Landroid/os/Bundle;'; STRT='Ljava/lang/String;'
    URL='file:///android_asset/index.html'
    meths=[(ACTV,'<init>','V',()),(ACTV,'onCreate','V',(BUN,)),(ACTV,'onBackPressed','V',()),(ACTV,'onWindowFocusChanged','V',('Z',)),(ACTV,'onPause','V',()),(ACTV,'onResume','V',()),
      (ACTV,'getWindow',WIN,()),(ACTV,'setContentView','V',(VIEW,)),(WIN,'addFlags','V',('I',)),(WIN,'getDecorView',VIEW,()),(VIEW,'setSystemUiVisibility','V',('I',)),
      (WV,'<init>','V',(CTX,)),(WV,'getSettings',WS,()),(WV,'loadUrl','V',(STRT,)),(WV,'canGoBack','Z',()),(WV,'goBack','V',()),(WV,'setBackgroundColor','V',('I',)),(WV,'onPause','V',()),(WV,'onResume','V',()),
      (WS,'setJavaScriptEnabled','V',('Z',)),(WS,'setDomStorageEnabled','V',('Z',)),(WS,'setMediaPlaybackRequiresUserGesture','V',('Z',)),
      (M,'<init>','V',()),(M,'onCreate','V',(BUN,)),(M,'onBackPressed','V',()),(M,'onWindowFocusChanged','V',('Z',)),(M,'onPause','V',()),(M,'onResume','V',())]
    fields=[(M,WV,'w')]
    shorty=lambda r,p:''.join((t if len(t)==1 else 'L') for t in (r,)+tuple(p))
    types=set([M,ACTV]);strs=set([URL])
    for c,n,r,p in meths: types.update([c,r],p); strs.update([n,shorty(r,p)])
    for c,t,n in fields: types.update([c,t]); strs.add(n)
    strs.update(types); S=sorted(strs,key=lambda s:[ord(ch) for ch in s]); si={s:i for i,s in enumerate(S)}
    T=sorted(types,key=lambda t:si[t]); ti={t:i for i,t in enumerate(T)}
    protos=sorted(set((r,p) for c,n,r,p in meths),key=lambda rp:(ti[rp[0]],[ti[x] for x in rp[1]])); pi={p:i for i,p in enumerate(protos)}
    F=sorted(fields,key=lambda f:(ti[f[0]],si[f[2]],ti[f[1]])); fi={f:i for i,f in enumerate(F)}
    MT=sorted(meths,key=lambda m:(ti[m[0]],si[m[1]],pi[(m[2],m[3])])); mi={(m[0],m[1]):i for i,m in enumerate(MT)}
    assert len(mi)==len(MT)
    # --- tiny assembler
    def asm(prog):
        units=[];labels={};fix=[]
        for ins in prog:
            op=ins[0]
            if op=='label': labels[ins[1]]=len(units)
            elif op in('invoke-virtual','invoke-super','invoke-direct'):
                code={'invoke-virtual':0x6e,'invoke-super':0x6f,'invoke-direct':0x70}[op]; regs=list(ins[1])+[0]*5; n=len(ins[1])
                units+=[(n<<12)|(regs[4]<<8)|code, mi[ins[2]], (regs[3]<<12)|(regs[2]<<8)|(regs[1]<<4)|regs[0]]
            elif op=='new-instance': units+=[(ins[1]<<8)|0x22, ti[ins[2]]]
            elif op=='iput-object': units+=[(ins[2]<<12)|(ins[1]<<8)|0x5b, fi[ins[3]]]
            elif op=='iget-object': units+=[(ins[2]<<12)|(ins[1]<<8)|0x54, fi[ins[3]]]
            elif op=='move-result': units+=[(ins[1]<<8)|0x0a]
            elif op=='move-result-object': units+=[(ins[1]<<8)|0x0c]
            elif op=='const/4': units+=[((ins[2]&15)<<12)|(ins[1]<<8)|0x12]
            elif op=='const/16': units+=[(ins[1]<<8)|0x13, ins[2]&0xffff]
            elif op=='const/high16': units+=[(ins[1]<<8)|0x15, ins[2]&0xffff]
            elif op=='const-string': units+=[(ins[1]<<8)|0x1a, si[ins[2]]]
            elif op=='if-eqz': fix.append((len(units),ins[2])); units+=[(ins[1]<<8)|0x38, 0]
            elif op=='return-void': units+=[0x0e]
            else: raise Exception(op)
        for at,l in fix: units[at+1]=(labels[l]-at)&0xffff
        return units
    W=(M,WV,'w')
    code={
     '<init>':(1,1,1,[('invoke-direct',[0],(ACTV,'<init>')),('return-void',)]),
     'onCreate':(5,2,2,[('invoke-super',[3,4],(ACTV,'onCreate')),('new-instance',0,WV),('invoke-direct',[0,3],(WV,'<init>')),('iput-object',0,3,W),
        ('invoke-virtual',[0],(WV,'getSettings')),('move-result-object',1),('const/4',2,1),
        ('invoke-virtual',[1,2],(WS,'setJavaScriptEnabled')),('invoke-virtual',[1,2],(WS,'setDomStorageEnabled')),('const/4',2,0),
        ('invoke-virtual',[1,2],(WS,'setMediaPlaybackRequiresUserGesture')),('const/high16',2,0xff00),('invoke-virtual',[0,2],(WV,'setBackgroundColor')),
        ('invoke-virtual',[3,0],(ACTV,'setContentView')),('invoke-virtual',[3],(ACTV,'getWindow')),('move-result-object',1),('const/16',2,128),
        ('invoke-virtual',[1,2],(WIN,'addFlags')),('const-string',1,URL),('invoke-virtual',[0,1],(WV,'loadUrl')),('return-void',)]),
     'onBackPressed':(3,1,1,[('iget-object',0,2,W),('invoke-virtual',[0],(WV,'canGoBack')),('move-result',1),('if-eqz',1,'sup'),
        ('invoke-virtual',[0],(WV,'goBack')),('return-void',),('label','sup'),('invoke-super',[2],(ACTV,'onBackPressed')),('return-void',)]),
     'onWindowFocusChanged':(4,2,2,[('invoke-super',[2,3],(ACTV,'onWindowFocusChanged')),('if-eqz',3,'end'),('invoke-virtual',[2],(ACTV,'getWindow')),('move-result-object',0),
        ('invoke-virtual',[0],(WIN,'getDecorView')),('move-result-object',0),('const/16',1,5894),('invoke-virtual',[0,1],(VIEW,'setSystemUiVisibility')),('label','end'),('return-void',)]),
     'onPause':(2,1,1,[('invoke-super',[1],(ACTV,'onPause')),('iget-object',0,1,W),('invoke-virtual',[0],(WV,'onPause')),('return-void',)]),
     'onResume':(2,1,1,[('invoke-super',[1],(ACTV,'onResume')),('iget-object',0,1,W),('invoke-virtual',[0],(WV,'onResume')),('return-void',)])}
    # --- layout
    hdr=0x70; off=hdr
    so=off; off+=4*len(S); to=off; off+=4*len(T); po=off; off+=12*len(protos); fo=off; off+=8*len(F); mo=off; off+=8*len(MT); co=off; off+=32
    data_off=off; data=b''
    def align():
        nonlocal data
        while (data_off+len(data))%4: data+=b'\0'
    # type lists
    tl={}; tl_first=None; ntl=0
    for r,p in protos:
        if p and p not in tl:
            align(); tl[p]=data_off+len(data); ntl+=1
            if tl_first is None: tl_first=tl[p]
            data+=u32(len(p))+b''.join(u16(ti[x]) for x in p)
    # code items
    coff={}; code_first=None
    for n in sorted(code,key=lambda n:mi[(M,n)]):
        regs,ins,outs,prog=code[n]; un=asm(prog); align(); coff[n]=data_off+len(data)
        if code_first is None: code_first=coff[n]
        data+=u16(regs)+u16(ins)+u16(outs)+u16(0)+u32(0)+u32(len(un))+b''.join(u16(x) for x in un)
    # string data (ASCII only, so MUTF-8 == ASCII)
    soff=[]; str_first=data_off+len(data)
    for s in S:
        assert all(0<ord(ch)<128 for ch in s); soff.append(data_off+len(data)); data+=uleb(len(s))+s.encode()+b'\0'
    # class data
    cd_off=data_off+len(data)
    cd=uleb(0)+uleb(1)+uleb(1)+uleb(5)+uleb(fi[W])+uleb(0x2)
    cd+=uleb(mi[(M,'<init>')])+uleb(0x10001)+uleb(coff['<init>'])
    prev=0
    for n in sorted([k for k in code if k!='<init>'],key=lambda n:mi[(M,n)]):
        cd+=uleb(mi[(M,n)]-prev)+uleb(0x4 if n in('onCreate','onPause','onResume') else 0x1)+uleb(coff[n]); prev=mi[(M,n)]
    data+=cd; align(); map_off=data_off+len(data)
    items=[(0,1,0),(1,len(S),so),(2,len(T),to),(3,len(protos),po),(4,len(F),fo),(5,len(MT),mo),(6,1,co),(0x1001,ntl,tl_first),(0x2001,len(code),code_first),
           (0x2002,len(S),str_first),(0x2000,1,cd_off),(0x1000,1,map_off)]
    data+=u32(len(items))+b''.join(u16(t)+u16(0)+u32(n)+u32(o) for t,n,o in items)
    ids=b''.join(u32(o) for o in soff)+b''.join(u32(si[t]) for t in T)
    ids+=b''.join(u32(si[shorty(r,p)])+u32(ti[r])+u32(tl.get(p,0)) for r,p in protos)
    ids+=b''.join(u16(ti[c])+u16(ti[t])+u32(si[n]) for c,t,n in F)
    ids+=b''.join(u16(ti[c])+u16(pi[(r,p)])+u32(si[n]) for c,n,r,p in MT)
    ids+=u32(ti[M])+u32(1)+u32(ti[ACTV])+u32(0)+u32(0xffffffff)+u32(0)+u32(cd_off)+u32(0)
    assert hdr+len(ids)==data_off
    size=data_off+len(data)
    h=u32(size)+u32(hdr)+u32(0x12345678)+u32(0)+u32(0)+u32(map_off)+u32(len(S))+u32(so)+u32(len(T))+u32(to)+u32(len(protos))+u32(po)+u32(len(F))+u32(fo)+u32(len(MT))+u32(mo)+u32(1)+u32(co)+u32(len(data))+u32(data_off)
    rest=h+ids+data; sig=hashlib.sha1(rest).digest(); chk=zlib.adler32(sig+rest)&0xffffffff
    out=b'dex\n035\0'+u32(chk)+sig+rest; assert len(out)==size and len(h)==0x70-32
    return out

# ---------------------------------------------------------------- ZIP + v2 signature
def zipapk(files):
    out=b''; cd=b''
    for name,data,store in files:
        nb=name.encode(); crc=zlib.crc32(data)&0xffffffff
        if store: comp=data; method=0
        else:
            c=zlib.compressobj(9,zlib.DEFLATED,-15); comp=c.compress(data)+c.flush(); method=8
        extra=b''
        if store:
            pad=(-(len(out)+30+len(nb)))%4; extra=b'\0'*pad
        common=u16(20)+u16(0)+u16(method)+u16(0)+u16(0x5821)+u32(crc)+u32(len(comp))+u32(len(data))+u16(len(nb))
        lho=len(out); out+=b'PK\x03\x04'+common+u16(len(extra))+nb+extra
        if store: assert len(out)%4==0
        out+=comp
        cd+=b'PK\x01\x02'+u16(20)+common+u16(0)+u16(0)+u16(0)+u16(0)+u32(0)+u32(lho)+nb
    eocd=b'PK\x05\x06'+u16(0)+u16(0)+u16(len(files))+u16(len(files))+u32(len(cd))+u32(len(out))+u16(0)
    return out,cd,eocd
def digest(parts):
    ds=[]
    for p in parts:
        for i in range(0,len(p),1<<20):
            c=p[i:i+(1<<20)]; ds.append(hashlib.sha256(b'\xa5'+u32(len(c))+c).digest())
    return hashlib.sha256(b'\x5a'+u32(len(ds))+b''.join(ds)).digest()
lp=lambda b:u32(len(b))+b
def keys(d):
    kp,cp=os.path.join(d,'release.key.pem'),os.path.join(d,'release.cert.pem')
    if os.path.exists(kp):
        key=serialization.load_pem_private_key(open(kp,'rb').read(),None); cert=x509.load_pem_x509_certificate(open(cp,'rb').read())
    else:
        key=rsa.generate_private_key(public_exponent=65537,key_size=2048)
        nm=x509.Name([x509.NameAttribute(NameOID.COMMON_NAME,BRAND['author'])])
        now=datetime.datetime(2026,1,1)
        cert=x509.CertificateBuilder().subject_name(nm).issuer_name(nm).public_key(key.public_key()).serial_number(x509.random_serial_number()).not_valid_before(now).not_valid_after(now+datetime.timedelta(days=365*30)).sign(key,hashes.SHA256())
        open(kp,'wb').write(key.private_bytes(serialization.Encoding.PEM,serialization.PrivateFormat.PKCS8,serialization.NoEncryption()))
        open(cp,'wb').write(cert.public_bytes(serialization.Encoding.PEM))
    return key,cert
def sign(body,cd,eocd,key,cert):
    dg=digest([body,cd,eocd]); ALG=0x0103
    signed=lp(lp(u32(ALG)+lp(dg)))+lp(lp(cert.public_bytes(serialization.Encoding.DER)))+lp(b'')
    sig=key.sign(signed,padding.PKCS1v15(),hashes.SHA256())
    pub=key.public_key().public_bytes(serialization.Encoding.DER,serialization.PublicFormat.SubjectPublicKeyInfo)
    signer=lp(signed)+lp(lp(u32(ALG)+lp(sig)))+lp(pub)
    val=lp(lp(signer)); pair=struct.pack('<Q',4+len(val))+u32(0x7109871a)+val
    size=len(pair)+8+16; blk=struct.pack('<Q',size)+pair+struct.pack('<Q',size)+b'APK Sig Block 42'
    eocd2=eocd[:16]+u32(len(body)+len(blk))+eocd[20:]
    return body+blk+cd+eocd2

if __name__=='__main__':
    html,icon,out=sys.argv[1:4]; here=os.path.dirname(os.path.abspath(__file__))
    files=[('AndroidManifest.xml',axml(),False),('classes.dex',dex(),False),('resources.arsc',arsc('res/mipmap/ic_launcher.png'),True),
           ('res/mipmap/ic_launcher.png',open(icon,'rb').read(),True),('assets/index.html',open(html,'rb').read(),False)]
    body,cd,eocd=zipapk(files); key,cert=keys(os.environ.get('KEYDIR',os.path.join(here,'keys')))
    open(out,'wb').write(sign(body,cd,eocd,key,cert)); print('wrote',out,os.path.getsize(out),'bytes')
