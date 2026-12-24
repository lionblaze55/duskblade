// SPDX-License-Identifier: GPL-3.0-only
'use strict';
(function(G){
G.WEAPONS=[
 {id:'fists',n:'Bare Hands',cls:'fist',reach:64,spd:1.18,dmg:8,od:13,cost:0,d:'Fastest strikes, shortest reach.',sp:'Hailstorm',sd:'A storm of punches ending in a launching uppercut.'},
 {id:'knives',n:'Twin Knives',cls:'knives',reach:80,spd:1.12,dmg:11,od:14,cost:350,d:'Quick and close.',sp:'Slip and Cut',sd:'Slip past the enemy, cutting as you go.'},
 {id:'staff',n:'Ash Staff',cls:'staff',reach:132,spd:0.92,dmg:12,od:14,cost:900,d:'Keeps enemies at a distance.',sp:'Whirlwind Vault',sd:'Pole-vault over them, striking twice, then slam down.'},
 {id:'katana',n:'Katana',cls:'blade',reach:110,spd:1.0,dmg:16,od:16,cost:1800,d:'Balanced reach, speed and bite.',sp:'One Breath',sd:'Draw, dash past them, sheathe. They fall a moment later.'},
 {id:'sai',n:'Steel Sai',cls:'sai',reach:86,spd:1.14,dmg:17,od:15,cost:3200,d:'Fast pressure, strong for its size.',sp:'Viper Fangs',sd:'Four lightning stabs and a spinning kick.'},
 {id:'axes',n:'Hooked Axes',cls:'axe',reach:94,spd:0.93,dmg:23,od:19,cost:5200,d:'Slow, brutal.',sp:'Timberfall',sd:'Leap high, chop on the way down, crater the ground.'},
 {id:'glaive',n:'Crescent Glaive',cls:'glaive',reach:142,spd:0.84,dmg:24,od:18,cost:8000,d:'Longest reach of any weapon.',sp:'Crescent Storm',sd:'Two sweeping spins, then a flying crescent wave.'},
 {id:'nodachi',n:'Nodachi',cls:'great',reach:128,spd:0.88,dmg:29,od:20,cost:12000,d:'A great blade that ends fights.',sp:'Split the Stage',sd:'A leaping overhead cut that splits the ground ahead.'}];
G.ARMORS=[{id:'rags',n:'Travel Rags',v:0,cost:0},{id:'leather',n:'Boiled Leather',v:18,cost:400},{id:'lamellar',n:'Lamellar Vest',v:40,cost:1500},
 {id:'irondo',n:'Iron Cuirass',v:70,cost:4000},{id:'plate',n:'Warlord Plate',v:110,cost:9000}];
G.HELMS=[{id:'band',n:'Headband',v:0,cost:0},{id:'kasa',n:'Straw Hat',v:20,cost:300},{id:'jingasa',n:'Iron Hat',v:45,cost:1300},
 {id:'mask',n:'War Mask',v:80,cost:3600},{id:'horns',n:'Horned Helm',v:125,cost:8000}];
// lamp oils worked into the weapon ("enchantments" in the code): v = chance in % that a weapon hit triggers the effect
G.ENCHANTS=[{id:'none',n:'None',v:0,cost:0},
 {id:'bleed',n:'Red Oil',v:14,cost:2500,col:'#ff3b30',d:'Bleeding. Opens wounds that keep hurting for a few seconds.'},
 {id:'frost',n:'Pale Oil',v:12,cost:4500,col:'#8fe3ff',d:'Frost. Freezes them in place and slows their feet.'},
 {id:'thunder',n:'Storm Oil',v:12,cost:6500,col:'#ffe066',d:'Thunder. Lightning strikes the hit for heavy extra damage.'},
 {id:'vamp',n:'Night Oil',v:10,cost:9000,col:'#c04cff',d:'Draining. Heals you for part of the damage dealt.'}];
G.SLOTS={w:['Weapon',G.WEAPONS],a:['Armor',G.ARMORS],h:['Helm',G.HELMS],e:['Oil',G.ENCHANTS]};
G.find=(k,id)=>G.SLOTS[k][1].find(x=>x.id===id)||G.SLOTS[k][1][0];
G.CHAPTERS=[
 {n:'Ember Fields',
  intro:'The grass has been burning since the first lantern went out. A bandit waves you down from the road. He is not asking for directions.',
  outro:'Hask sheathes his sword and points you to the lamp post. The first lantern is lit again.',
  sky:['#2b1030','#c2412d','#ffb347'],sun:'#ffe2a8',gnd:['#d9824a','#5a2418'],kind:'torii',acc:'#ff5a36',
  foes:[['Field Bandit','fists','knot'],['Road Cutter','knives','kasa'],['Gate Keeper','staff','knot'],['Ronin Hask','katana','kasa']]},
 {n:'Bamboo Hollow',
  intro:'No wind, and still the bamboo is moving. Someone has been walking beside you since noon.',
  outro:'Lady Wren bows, and the hollow goes quiet. The second lantern is lit.',
  sky:['#0c2a2a','#3f8f6b','#d8e8a0'],sun:'#f4ffd0',gnd:['#9fc48a','#1f4a38'],kind:'bamboo',acc:'#7dff9a',
  foes:[['Reed Stalker','knives','hood','f'],['Hollow Monk','staff','bald'],['Green Fang','sai','hood'],['Lady Wren','sai','long','f']]},
 {n:'Salt Harbor',
  intro:'The harbor lamp has been dark so long that the ships stopped coming. The crews stayed, and they are bored.',
  outro:'Kolm drops his axes in the tide. By night the third lantern can be seen from the open sea.',
  sky:['#06122b','#1f4f86','#9fd0e8'],sun:'#eaf6ff',gnd:['#7fa8c4','#12304e'],kind:'masts',acc:'#5fc8ff',
  foes:[['Dock Brute','fists','bald'],['Net Mender','staff','kasa','f'],['Tide Reaver','axes','knot'],['Kolm Saltaxe','axes','horns']]},
 {n:'Ash Monastery',
  intro:'The monks swept up the ashes of the fourth lantern and built a wall from them. They would like you to turn back.',
  outro:'Oracle Sable says she saw this coming, and holds the ladder while you light the fourth lantern.',
  sky:['#1c1034','#8a4a9a','#ffc0cb'],sun:'#fff0f5',gnd:['#c9a0c4','#3a2050'],kind:'pagoda',acc:'#ff8ad8',
  foes:[['Novice of Ash','staff','bald'],['Bell Warden','glaive','kasa'],['Silent Sister','katana','long','f'],['Oracle Sable','glaive','hood','f']]},
 {n:'Iron Court',
  intro:'At court every lamp needs a permit. The Magistrate has not signed one in years.',
  outro:'The Magistrate signs the permit. The fifth lantern is lit, and the paperwork burns nicely.',
  sky:['#120406','#7a1420','#e86a3a'],sun:'#ffb080',gnd:['#b8523a','#2a0a0c'],kind:'pillars',acc:'#ff3040',
  foes:[['Court Blade','katana','mask'],['Banner Guard','glaive','horns'],['The Executioner','axes','mask'],['The Magistrate','nodachi','horns']]},
 {n:'Hollow Throne',
  intro:'One lantern left. The Hollow King put them all out so nobody would see how empty his hall is.',
  outro:'The sixth lantern is lit, and the Hollow King has to look at his empty hall. He asks if you would stay for tea.',
  sky:['#05070d','#2a3a5a','#c8d8f0'],sun:'#ffffff',gnd:['#9aa8c0','#141a28'],kind:'ruins',acc:'#c0e0ff',
  foes:[['Echo of Hask','katana','kasa'],['Echo of Wren','sai','long','f'],['Throne Shade','nodachi','mask'],['The Hollow King','nodachi','horns']]}];
const ENC_BY_CH=[null,null,'bleed','frost','thunder','vamp'];
G.foe=n=>{const ch=G.CHAPTERS[Math.floor(n/4)],f=ch.foes[n%4],boss=n%4===3,w=G.find('w',f[1]),en=n>=9?ENC_BY_CH[Math.floor(n/4)]:null;
  return{n:f[0],boss,ch,idx:n,look:{w:w.cls,hat:f[2],bd:f[3]||'m',acc:ch.acc,eyes:boss,ar:Math.min(4,Math.floor(n/5)),ench:en,
     coat:f[2]==='bald'||f[2]==='hood'?'robe':f[2]==='kasa'||f[2]==='long'?'coat':'gi',cape:boss&&n>=7},
   cfg:{cls:w.cls,hp:Math.round((105+n*15)*(boss?1.3:1)),wd:7.5+n*0.95,kd:5.5+n*0.5,reach:w.reach,spd:w.spd*(0.92+0.004*n),armor:n*5,helm:n*5,ench:en,encp:en?8+Math.floor(n/4)*2:0},
   ai:Math.min(1,0.04+n/23*0.86+(boss?0.07:0)),coins:[150+n*70,45+n*16],xp:40+n*12};};
// Duels and Survival pick random opponents scaled to a strength value (player level, or survival wave)
const HATS=['knot','kasa','hood','bald','long','mask','horns'],NAMES=['Wandering','Masked','Silent','Grim','Red','Pale','Iron','Stray','Hungry','Last'],
  TITLES=['Ronin','Monk','Bandit','Duelist','Ferryman','Sellsword','Seamstress','Woodcutter','Tinker','Drifter'];
G.randFoe=(str,seed)=>{let r=seed|0;const rnd=()=>{r=(r*1103515245+12345)&0x7fffffff;return r/0x7fffffff;};
  const n=Math.max(0,Math.min(23,Math.round(str))),wi=Math.min(7,Math.floor(rnd()*(2+n/3.3))),w=G.WEAPONS[wi],hat=HATS[Math.floor(rnd()*HATS.length)],
   en=n>=8&&rnd()<0.5?G.ENCHANTS[1+Math.floor(rnd()*4)].id:null,ch=G.CHAPTERS[Math.floor(rnd()*6)],nm=NAMES[Math.floor(rnd()*10)],ti=Math.floor(rnd()*10),
   bd=TITLES[ti]==='Seamstress'||(TITLES[ti]!=='Ferryman'&&rnd()<0.3)?'f':'m';
  return{n:nm+' '+TITLES[ti],boss:false,ch,look:{w:w.cls,hat,bd,acc:ch.acc,ar:Math.min(4,Math.floor(n/5)),ench:en,
     coat:hat==='bald'||hat==='hood'?'robe':hat==='kasa'||hat==='long'?'coat':'gi'},
   cfg:{cls:w.cls,hp:Math.round(105+n*15),wd:7.5+n*0.95,kd:5.5+n*0.5,reach:w.reach,spd:w.spd*(0.92+0.004*n),armor:n*5,helm:n*5,ench:en,encp:en?8+Math.floor(n/4)*2:0},
   ai:Math.min(1,0.06+n/23*0.85),coins:[80+n*40,0],xp:25+n*8};};
const DEF={v:2,name:'Ronin'+(100+Math.floor(Math.random()*900)),coins:120,xp:0,lv:1,stage:0,wins:0,losses:0,best:0,
  own:{w:{fists:0},a:{rags:0},h:{band:0},e:{none:0}},eq:{w:'fists',a:'rags',h:'band',e:'none'},opt:{snd:1,mus:1}};
// what the old ranged items and magic cost, so saves from before 1.4 get their coins back
const OLDCOST={shuriken:600,kunai:2400,chakram:6500,bow:1500,bolas:4000,bomb:7000,cannon:11000,ember:1500,frost:5000,void:11000};
const SAVE='lanternduel.save';   // not tied to the game's name; saves from before 1.7 are read from the old key
G.load=()=>{let d=null;try{d=JSON.parse(localStorage.getItem(SAVE)||localStorage.getItem('duskblade1'));}catch(e){}
  G.sv=Object.assign(JSON.parse(JSON.stringify(DEF)),d||{});const sv=G.sv;let refund=0;
  for(const k of ['r','m'])if(sv.own[k]){for(const id in sv.own[k]){const c=OLDCOST[id];if(!c)continue;refund+=c;for(let l=0;l<(sv.own[k][id]|0);l++)refund+=Math.round(Math.max(200,c)*0.45*(l+1)/10)*10;}delete sv.own[k];delete sv.eq[k];}
  if(refund){sv.coins+=refund;G.refund=refund;}
  if(!sv.own.e)sv.own.e={none:0};if(!sv.eq.e)sv.eq.e='none';if(sv.best===undefined)sv.best=0;
  sv.opt=Object.assign({snd:1,mus:1,ctl:'auto'},sv.opt||{});if(!sv.opt.keys)sv.opt.keys=JSON.parse(JSON.stringify(G.DEFKEYS));
  const K=sv.opt.keys;if(!K.H)K.H=K.T&&K.T.some(x=>x)?K.T:G.DEFKEYS.H.slice();delete K.T;delete K.M;
  if(!d)G.fresh=true;if(refund)G.save();return G.sv;};
G.DEFKEYS={L:['KeyA','ArrowLeft'],R:['KeyD','ArrowRight'],U:['KeyW','ArrowUp'],D:['KeyS','ArrowDown'],A:['KeyJ','KeyZ'],K:['KeyK','KeyX'],H:['KeyL','KeyC'],P:['Escape','KeyP']};
G.save=()=>{try{localStorage.setItem(SAVE,JSON.stringify(G.sv));}catch(e){}};
G.wipe=()=>{try{localStorage.removeItem(SAVE);localStorage.removeItem('duskblade1');}catch(e){}G.load();};
G.val=(k,id)=>{const it=G.find(k,id),lv=(G.sv.own[k][id]|0);return(k==='w'?it.dmg:it.v)*(1+0.15*lv);};
G.upCost=(k,id)=>{const it=G.find(k,id),lv=G.sv.own[k][id]|0;return lv>=3?0:Math.round(Math.max(200,it.cost)*0.45*(lv+1)/10)*10;};
G.xpFor=lv=>80+lv*70;
G.addXp=x=>{const s=G.sv;let up=0;s.xp+=x;while(s.xp>=G.xpFor(s.lv)){s.xp-=G.xpFor(s.lv);s.lv++;up++;}return up;};
G.myLook=()=>{const e=G.sv.eq;return{w:G.find('w',e.w).cls,bd:G.sv.bd==='f'?'f':'m',hat:['band','kasa','kasa','mask','horns'][G.HELMS.findIndex(h=>h.id===e.h)]||'band',acc:'#ff3b30',
  coat:'coat',ar:G.ARMORS.findIndex(a=>a.id===e.a),ench:e.e!=='none'?e.e:null,me:1};};
G.myCfg=()=>{const s=G.sv,e=s.eq,w=G.find('w',e.w);
  return{cls:w.cls,hp:120+15*(s.lv-1),wd:G.val('w',e.w),kd:7+(s.lv-1),reach:w.reach,spd:w.spd,armor:G.val('a',e.a),helm:G.val('h',e.h),
   ench:e.e!=='none'?e.e:null,encp:e.e!=='none'?Math.round(G.val('e',e.e)):0};};
// online duels use fixed, balanced stats: weapon type and enchantment are the only choices that carry over
const ENCOK=['bleed','frost','thunder','vamp'];
G.netInfo=()=>({name:(G.sv.name||'Ronin').slice(0,14),w:G.sv.eq.w,e:G.sv.eq.e,look:G.myLook()});
G.netCfg=info=>{const w=G.find('w',info&&info.w),en=info&&ENCOK.indexOf(info.e)>=0?info.e:null;return{cls:w.cls,hp:230,wd:w.od,kd:10,reach:w.reach,spd:w.spd,armor:30,helm:30,ench:en,encp:en?12:0};};
G.netLook=(info,i)=>{const l=(info&&info.look)||{},w=G.find('w',info&&info.w);
  return{w:w.cls,bd:l.bd==='f'?'f':'m',hat:['band','kasa','mask','horns','knot','hood','bald','long'].indexOf(l.hat)>=0?l.hat:'band',acc:i?'#35b6ff':'#ff3b30',coat:['gi','robe','coat'].indexOf(l.coat)>=0?l.coat:'coat',ar:Math.max(0,Math.min(4,l.ar|0)),
   ench:info&&ENCOK.indexOf(info.e)>=0?info.e:null,me:1};};
})(window.G=window.G||{});
