// SPDX-License-Identifier: GPL-3.0-only
'use strict';
(function(G){
const D=Math.PI/180,ST=G.ST,GY=428;
// proportions (world px at zoom 1), about 7.5 heads tall
const TL=52,NK=7,HR=10,UA=30,FA=27,TH=44,SH=43,ANK=5.5;
const INK='#050406';   // single-tone silhouettes: body, clothes, armor and weapons are all this one color
// the few colours everything outside the stage art uses (the menus use the same ones, see index.html)
const PAPER='#f3ead8',EMBER='#ff5a36',GOLD='#ffc24a',BLUE='#5fc8ff';
const FONT='"sans-serif-condensed","Roboto Condensed","Arial Narrow",Arial,sans-serif';
const KEYS=['t','h','a0','a1','b0','b1','l0','l1','m0','m1','w','wb','r','dx','fs','bs','aa','ab','op','opb','ng','tw'];
const P=(t,h,a0,a1,b0,b1,l0,l1,m0,m1,w,x)=>Object.assign({t,h,a0,a1,b0,b1,l0,l1,m0,m1,w,wb:110,r:0,dx:0,g:-1,fs:1,bs:1,aa:0,ab:0,op:0,opb:0,ng:0,tw:0},x||{});
const autoH=p=>Math.max(TH*Math.cos(p.l0*D)+SH*Math.cos(p.l1*D),TH*Math.cos(p.m0*D)+SH*Math.cos(p.m1*D))+ANK;
function lerp(A,B,k){const o={g:-1};for(const q of KEYS)o[q]=A[q]+(B[q]-A[q])*k;
  if(A.g>=0||B.g>=0){const ga=A.g>=0?A.g:autoH(A),gb=B.g>=0?B.g:autoH(B);o.g=ga+(gb-ga)*k;}return o;}
const mix=(A,B,k)=>k<=0?A:k>=1?B:lerp(A,B,k);
const ez=k=>k<=0?0:k>=1?1:k*k*(3-2*k);
const ARMK=['a0','a1','b0','b1','w','wb','fs','bs','op','opb'];
const withArms=(L,A,x)=>{const o=Object.assign({},L);for(const k of ARMK)o[k]=A[k];return Object.assign(o,x||{});};
// ---- shared leg/torso shapes ----
const CRL=P(30,-8,0,0,0,0,88,-28,40,-100,0),JML=P(10,0,0,0,0,0,55,-35,25,-70,0);
const WALK=[P(8,0,0,0,0,0,38,12,-28,-48,0),P(7,0,0,0,0,0,10,-10,6,-42,0),P(8,0,0,0,0,0,-22,-42,34,10,0),P(7,0,0,0,0,0,8,-40,10,-10,0)];
const TUCK=P(55,35,55,105,45,100,128,-22,118,-30,90,{g:34});
// kicks: legs and torso only; arms come from each fighting style's guard, aa/ab swing the arms for balance
const KK={
 k1:[[0.55,P(-4,0,0,0,0,0,96,-32,-14,-22,0)],[1,P(-12,-2,0,0,0,0,88,86,-6,-14,0,{aa:-15})],[1.7,P(-6,0,0,0,0,0,92,-12,-10,-18,0)]],
 k2:[[0.5,P(-6,0,0,0,0,0,102,0,-4,-12,0)],[1,P(-26,-4,0,0,0,0,118,120,-2,-10,0,{aa:-45,ab:-30})],[1.7,P(-20,-2,0,0,0,0,110,60,-4,-12,0,{aa:-20})]],
 kf:[[0.55,P(-8,0,0,0,0,0,112,-42,0,-10,0)],[1,P(-34,-6,0,0,0,0,92,92,6,-6,0,{dx:10,aa:-55,ab:-40})],[1.8,P(-20,-4,0,0,0,0,102,30,2,-8,0,{dx:6})]],
 ku:[[0.55,P(-10,-2,0,0,0,0,122,40,-4,-12,0)],[1,P(-36,-6,0,0,0,0,152,152,0,-8,0,{aa:-60,ab:-50})],[1.6,P(-28,-4,0,0,0,0,132,100,-2,-10,0,{aa:-30})]],
 kd:[[0.5,P(40,6,0,0,0,0,70,-24,40,-104,0,{g:34,aa:-40,ab:-30})],[1,P(52,8,0,0,0,0,92,96,52,-106,0,{g:27,aa:-75,ab:-60})],[1.8,P(50,8,0,0,0,0,90,92,50,-104,0,{g:28,aa:-70,ab:-55})]],
 kj:[[0.5,P(10,0,0,0,0,0,104,-44,40,-84,0)],[1,P(-14,0,0,0,0,0,82,82,-22,-62,0,{aa:-30})],[2,P(-14,0,0,0,0,0,82,82,-22,-62,0,{aa:-30})]]};
// ---- fighting styles: F bare hands, B sword, D twin blades, P staff/polearm ----
const S={
 F:{idle:P(8,2,30,165,18,168,24,-4,-18,-34,90),block:P(-2,-8,40,176,32,174,22,-6,-22,-36,90,{op:1,opb:1}),win:P(-4,-6,176,182,22,166,8,0,-8,-2,90),
  mv:{a1:[[0.5,P(4,0,22,146,18,168,24,-4,-18,-34,90)],[1,P(14,4,93,90,16,170,34,0,-20,-36,90,{dx:4})],[1.7,P(12,3,80,112,17,170,30,-2,-19,-35,90,{dx:3})]],
   a2:[[0.5,P(2,0,30,165,8,138,24,-4,-18,-34,90)],[1,P(26,6,14,172,92,89,38,0,-30,-48,90,{dx:8})],[1.7,P(22,5,18,170,80,106,36,0,-28,-46,90,{dx:7})]],
   a3:[[0.5,P(-8,-2,54,122,20,165,22,-6,-16,-30,90,{fs:0.85})],[1,P(20,8,88,96,14,168,32,-2,-22,-38,90,{fs:0.5,dx:4})],[1.6,P(26,10,80,60,14,168,32,-2,-24,-40,90,{fs:0.55,dx:5})]],
   a4:[[0.5,P(-8,-2,-30,42,-26,46,30,-2,-14,-30,90)],[1,P(28,8,88,88,84,86,54,2,-32,-52,90,{dx:12,op:1,opb:1})],[1.7,P(30,8,92,92,88,90,56,4,-34,-54,90,{dx:14,op:1,opb:1})]],
   af:[[0.5,P(24,4,-40,62,40,160,70,-14,-6,-54,90)],[1,P(40,4,95,94,-30,20,60,18,-52,-52,90,{dx:18})],[1.7,P(38,4,92,96,-35,15,60,16,-50,-52,90,{dx:20})]],
   au:[[0.5,P(30,6,8,52,20,165,62,-22,12,-62,90)],[1,P(-14,-16,118,172,20,165,14,0,-14,-26,90,{fs:0.9})],[1.6,P(-18,-18,140,180,24,160,12,0,-12,-22,90)]],
   ad:[[0.5,P(30,2,30,150,20,165,88,-28,40,-100,90)],[1,P(42,4,74,80,18,165,88,-28,40,-100,90)],[1.6,P(42,4,70,86,18,165,88,-28,40,-100,90)]],
   aj:[[0.5,P(0,-5,170,205,30,160,55,-35,25,-70,90)],[1,P(22,8,112,118,20,160,40,-50,10,-80,90)],[2,P(22,8,112,118,20,160,40,-50,10,-80,90)]]}},
 B:{idle:P(10,2,38,112,25,140,28,-6,-24,-38,130,{opb:1}),block:P(-4,0,60,162,42,142,22,-6,-22,-36,178,{opb:1}),win:P(-2,-4,172,186,30,60,8,0,-8,-2,180,{opb:1}),
  mv:{a1:[[0.5,P(-6,0,-25,150,30,120,22,-6,-22,-36,240,{opb:1})],[1,P(20,4,84,88,-30,30,42,4,-32,-40,95,{dx:6,opb:1})],[1.6,P(24,6,96,110,-36,24,44,4,-34,-42,55,{dx:7,opb:1})]],
   a2:[[0.5,P(10,2,10,40,25,120,30,-4,-24,-38,-30,{opb:1})],[1,P(10,-2,125,150,-20,40,40,4,-30,-40,165,{dx:6,opb:1})],[1.6,P(4,-4,145,172,-24,30,40,4,-30,-40,200,{dx:6,opb:1})]],
   a3:[[0.5,P(-12,-6,172,205,150,190,26,-4,-24,-40,225)],[1,P(34,10,68,58,40,60,60,4,-46,-50,58,{dx:10})],[1.6,P(38,12,58,40,30,50,62,4,-48,-52,28,{dx:12})]],
   af:[[0.5,P(-10,0,-35,60,40,130,16,-10,-26,-44,92,{dx:-6,opb:1})],[1,P(32,6,92,92,-50,-20,64,6,-52,-56,92,{dx:18,opb:1})],[1.7,P(34,6,94,94,-55,-25,66,6,-54,-56,92,{dx:20,opb:1})]],
   au:[[0.5,P(26,8,10,30,20,100,62,-16,10,-60,20,{opb:1})],[1,P(-10,-8,158,178,-20,30,16,2,-14,-22,185,{opb:1})],[1.6,P(-14,-10,170,190,-24,24,14,2,-12,-20,210,{opb:1})]],
   ad:[[0.5,P(28,0,-10,70,20,105,88,-28,40,-100,300,{opb:1})],[1,P(38,4,72,80,20,105,88,-28,40,-100,72,{opb:1})],[1.6,P(40,4,85,95,20,105,88,-28,40,-100,40,{opb:1})]],
   aj:[[0.5,P(0,-5,175,205,20,90,55,-35,25,-70,230,{opb:1})],[1,P(22,8,65,50,-30,20,40,-50,10,-80,40,{opb:1})],[2,P(22,8,65,50,-30,20,40,-50,10,-80,40,{opb:1})]]}},
 D:{idle:P(14,4,45,120,30,135,34,-14,-26,-46,100,{wb:105}),block:P(-2,-4,62,165,52,160,26,-10,-22,-40,170,{wb:170}),win:P(-4,-6,150,170,140,165,10,0,-10,-4,175,{wb:170}),
  mv:{a1:[[0.5,P(8,2,30,140,30,135,30,-12,-24,-44,110,{wb:105})],[1,P(22,6,93,90,25,135,40,-6,-28,-46,92,{wb:110,dx:6})],[1.6,P(20,6,88,100,25,135,38,-8,-27,-45,80,{wb:110,dx:6})]],
   a2:[[0.5,P(10,2,45,120,-20,110,30,-12,-24,-44,100,{wb:240})],[1,P(26,6,30,130,95,80,42,-4,-32,-50,100,{wb:70,dx:8})],[1.6,P(28,6,30,130,100,95,42,-4,-32,-50,100,{wb:40,dx:8})]],
   a3:[[0.5,P(-10,-4,170,200,165,195,26,-8,-22,-40,220,{wb:220})],[1,P(32,10,75,60,70,55,58,4,-44,-52,50,{wb:50,dx:10})],[1.6,P(36,10,62,40,58,40,60,4,-46,-54,25,{wb:25,dx:12})]],
   af:[[0.5,P(24,4,-20,80,-30,80,70,-14,-6,-54,95,{wb:95})],[1,P(36,6,92,92,88,90,62,10,-52,-56,92,{wb:92,dx:18})],[1.7,P(38,6,94,94,90,92,62,10,-54,-56,92,{wb:92,dx:20})]],
   au:[[0.5,P(28,6,10,40,5,40,62,-22,12,-62,30,{wb:30})],[1,P(-12,-12,150,175,140,170,14,0,-14,-26,180,{wb:175})],[1.6,P(-16,-14,165,185,155,180,12,0,-12,-22,200,{wb:195})]],
   ad:[[0.5,P(32,2,-5,70,-10,60,88,-28,40,-100,300,{wb:290})],[1,P(42,4,75,82,60,75,88,-28,40,-100,75,{wb:70})],[1.6,P(44,4,85,95,70,90,88,-28,40,-100,50,{wb:45})]],
   aj:[[0.5,P(0,-5,170,205,165,200,55,-35,25,-70,220,{wb:220})],[1,P(22,8,70,55,65,50,40,-50,10,-80,45,{wb:45})],[2,P(22,8,70,55,65,50,40,-50,10,-80,45,{wb:45})]]}},
 P:{idle:P(8,2,30,95,20,100,30,-8,-22,-40,100),block:P(-4,0,55,150,40,140,22,-6,-22,-36,180),win:P(-2,-2,95,170,40,120,10,0,-10,-4,180),
  mv:{a1:[[0.5,P(-6,0,-20,70,0,0,22,-6,-22,-38,95,{dx:-4})],[1,P(26,4,90,92,0,0,52,4,-40,-50,92,{dx:14})],[1.6,P(28,4,92,94,0,0,54,4,-42,-50,92,{dx:16})]],
   a2:[[0.5,P(16,2,20,60,0,0,34,-6,-26,-42,25)],[1,P(8,-4,120,150,0,0,40,2,-30,-40,160,{dx:6})],[1.6,P(2,-6,140,170,0,0,40,2,-30,-40,195,{dx:6})]],
   a3:[[0.5,P(-12,-6,170,200,0,0,26,-4,-24,-40,230)],[1,P(34,10,70,60,0,0,60,4,-46,-50,65,{dx:10})],[1.6,P(38,12,62,48,0,0,62,4,-48,-52,45,{dx:12})]],
   af:[[0.5,P(-12,0,-35,50,0,0,16,-10,-26,-44,92,{dx:-8})],[1,P(34,6,92,92,0,0,66,6,-54,-58,92,{dx:20})],[1.7,P(36,6,94,94,0,0,66,6,-54,-58,92,{dx:22})]],
   au:[[0.5,P(26,6,10,25,0,0,62,-16,10,-60,15)],[1,P(-10,-8,155,175,0,0,16,2,-14,-22,180)],[1.6,P(-14,-10,165,185,0,0,14,2,-12,-20,200)]],
   ad:[[0.5,P(30,0,0,60,0,0,88,-28,40,-100,280)],[1,P(40,4,70,78,0,0,88,-28,40,-100,82)],[1.6,P(42,4,80,92,0,0,88,-28,40,-100,60)]],
   aj:[[0.5,P(0,-5,170,200,0,0,55,-35,25,-70,225)],[1,P(22,8,70,58,0,0,40,-50,10,-80,55)],[2,P(22,8,70,58,0,0,40,-50,10,-80,55)]]}}};
const SHARED={
 th:[[0.5,P(-10,0,40,115,-70,160,22,-4,-20,-36,150)],[1,P(18,2,40,115,88,92,36,2,-28,-40,150,{opb:1})],[1.6,P(20,2,40,115,95,100,36,2,-28,-40,150,{opb:1})]],
 mg:[[0.5,P(-12,-4,-40,40,-50,30,20,-6,-22,-38,200,{ng:1})],[1,P(14,2,88,92,84,96,40,2,-30,-40,180,{ng:1})]],
 gr:[[0.6,P(10,2,60,100,55,95,32,-6,-22,-38,20,{op:1,opb:1,ng:1})],[1,P(22,4,88,90,84,88,42,-2,-28,-42,20,{op:1,opb:1,ng:1,dx:6})],[2,P(22,4,88,90,84,88,42,-2,-28,-42,20,{op:1,opb:1,ng:1,dx:6})]]};
// ---- Heavy button: coiled charge stance, the heavy strike, back+attack spins, per fighting style ----
const CHG={F:P(22,6,-30,40,-20,60,60,-20,-30,-60,90),B:P(-6,-2,172,205,150,190,40,-12,-30,-50,225,{opb:1}),
 D:P(18,4,-30,70,-35,60,56,-18,-26,-56,280,{wb:280}),P:P(-10,-4,170,200,0,0,40,-12,-28,-50,235)};
const HVY={
 F:[[0.5,P(26,4,-50,40,-30,60,62,-22,-28,-60,90)],[1,P(40,6,96,92,10,165,66,10,-52,-56,90,{dx:20})],[1.7,P(42,6,98,94,8,165,66,12,-54,-56,90,{dx:22})]],
 B:[[0.6,P(-12,-6,182,212,160,195,38,-10,-30,-50,235,{opb:1})],[1,P(40,12,64,50,40,60,66,6,-54,-56,45,{dx:16})],[1.7,P(44,14,52,30,30,50,68,6,-56,-58,15,{dx:18})]],
 D:[[0.6,P(20,4,-40,60,-45,50,58,-18,-28,-58,290,{wb:290})],[1,P(36,8,90,88,86,84,62,8,-50,-56,90,{wb:88,dx:18})],[1.7,P(38,8,96,100,92,96,62,8,-52,-56,70,{wb:66,dx:20})]],
 P:[[0.6,P(-14,-6,178,205,0,0,38,-10,-30,-50,240)],[1,P(40,12,72,60,0,0,66,6,-54,-56,70,{dx:16})],[1.7,P(42,12,64,48,0,0,66,6,-54,-58,48,{dx:18})]]};
const ABK={
 F:[[0.45,P(4,0,10,60,30,150,30,-8,-22,-40,90,{tw:1})],[1,P(16,4,98,100,18,165,34,-2,-24,-40,90,{dx:4})],[1.6,P(18,4,100,110,18,165,34,-2,-24,-40,90)]],
 B:[[0.45,P(4,0,-20,30,30,120,30,-8,-22,-40,320,{tw:1,opb:1})],[1,P(18,2,105,110,-20,30,40,0,-30,-44,115,{dx:6,opb:1})],[1.6,P(20,2,110,125,-24,24,40,0,-30,-44,140,{opb:1})]],
 D:[[0.45,P(6,0,-10,40,-15,40,32,-10,-24,-44,320,{wb:320,tw:1})],[1,P(20,4,105,110,100,105,40,-2,-30,-46,115,{wb:110,dx:6})],[1.6,P(22,4,110,125,105,120,40,-2,-30,-46,140,{wb:135})]],
 P:[[0.45,P(4,0,-20,40,0,0,30,-8,-22,-40,320,{tw:1})],[1,P(18,2,105,110,0,0,40,0,-30,-44,115,{dx:6})],[1.6,P(20,2,110,125,0,0,40,0,-30,-44,140)]]};
// spinning back kick: turn away, then drive the far leg back into them
const KBK=[[0.4,P(10,0,0,0,0,0,40,-40,20,-60,0,{tw:1})],[1,P(40,10,0,0,0,0,14,-10,-95,-100,0,{tw:1,aa:-30,ab:-20})],[1.7,P(40,10,0,0,0,0,14,-10,-95,-100,0,{tw:1,aa:-30,ab:-20})],[2.5,P(10,0,0,0,0,0,30,-10,-20,-40,0)]];
// signature specials, keyed by frame (matches the scripts in sim.js)
const J=(dx,a0)=>P(14,4,a0,90,16,170,34,0,-20,-36,90,{dx}),X=dx=>P(26,6,14,172,92,89,38,0,-30,-48,90,{dx});
const SPK={
 fist:[[6,P(30,6,20,150,14,160,60,-22,-20,-58,90)]].concat([8,10,12,14,16,18,20,22,24,26,28,30,32,34].map((t,k)=>[t,k%2?X(8):J(6,k%4?82:94)]),
  [[36,P(34,8,8,52,20,165,64,-24,12,-64,90)],[40,P(-16,-18,150,178,22,162,14,0,-14,-26,90)],[48,P(-16,-18,150,178,22,162,14,0,-14,-26,90)]]),
 knives:[[6,P(36,8,-30,60,-40,50,70,-16,-30,-62,280,{wb:280})],[8,P(48,10,-50,30,-60,20,80,10,-60,-60,300,{wb:300,dx:10})],[16,P(48,10,-40,40,-55,30,40,-60,-10,-30,300,{wb:300,dx:10})],
  [24,P(40,8,60,90,50,90,60,-10,-40,-60,80,{wb:80})],[26,P(10,0,40,120,30,135,30,-10,-24,-44,100,{wb:105,tw:1})],[28,P(30,6,100,95,95,90,44,-4,-30,-48,70,{wb:70,tw:1,dx:6})],
  [36,P(30,6,100,95,95,90,44,-4,-30,-48,70,{wb:70,tw:1,dx:6})],[44,P(14,4,45,120,30,135,34,-14,-26,-46,100,{wb:105,tw:1})]],
 staff:[[6,P(30,6,40,20,0,0,60,-20,-20,-60,20)],[8,P(10,0,90,170,0,0,30,-60,10,-90,10,{r:20})],[14,P(20,10,150,180,0,0,110,-40,100,-60,170,{r:180})],[20,P(10,0,175,200,0,0,100,-60,90,-80,220,{r:340})],
  [22,P(30,8,80,70,0,0,60,-30,30,-80,70,{r:360})],[26,P(-10,-4,170,200,0,0,60,-30,30,-80,230,{r:360})],[30,P(30,8,80,70,0,0,60,-30,30,-80,70,{r:360})],[36,P(-14,-6,170,200,0,0,50,-40,40,-70,230,{r:360})],
  [40,P(44,12,60,40,0,0,88,-28,40,-100,40,{g:40,r:360})],[48,P(44,12,60,40,0,0,88,-28,40,-100,40,{g:40,r:360})],[54,P(8,2,30,95,20,100,30,-8,-22,-40,100,{r:360})]],
 blade:[[6,P(30,4,60,20,40,60,70,-20,-30,-60,300,{opb:1})],[14,P(30,4,60,20,40,60,70,-20,-30,-60,300,{opb:1})],[16,P(46,8,80,60,-40,-10,80,12,-64,-64,95,{dx:14})],
  [20,P(44,8,100,110,-50,-20,70,0,-60,-60,60,{dx:14})],[24,P(30,6,110,130,-40,-10,50,-10,-40,-50,40)],[30,P(10,0,40,20,30,40,30,-6,-24,-40,330,{opb:1})],[44,P(10,0,40,20,30,40,30,-6,-24,-40,330,{opb:1})]],
 sai:[[8,P(22,6,93,90,25,135,40,-6,-28,-46,92,{wb:110,dx:6})],[10,P(14,4,45,120,30,135,34,-14,-26,-46,100,{wb:105})],[12,P(26,6,30,130,95,80,42,-4,-32,-50,100,{wb:85,dx:8})],
  [14,P(14,4,45,120,30,135,34,-14,-26,-46,100,{wb:105})],[16,P(22,6,93,90,25,135,40,-6,-28,-46,92,{wb:110,dx:6})],[18,P(14,4,45,120,30,135,34,-14,-26,-46,100,{wb:105})],
  [20,P(26,6,30,130,95,80,42,-4,-32,-50,100,{wb:85,dx:8})],[24,P(20,4,40,120,30,135,50,-20,-20,-50,100,{wb:105,tw:1})],[32,P(40,10,30,120,20,130,14,-10,-95,-100,100,{wb:105,tw:1})],
  [38,P(40,10,30,120,20,130,14,-10,-95,-100,100,{wb:105,tw:1})],[44,P(14,4,45,120,30,135,34,-14,-26,-46,100,{wb:105})]],
 axe:[[5,P(32,8,-20,40,-30,30,70,-30,-10,-80,280,{wb:280})],[8,P(-6,-6,170,200,165,195,60,-60,40,-90,220,{wb:220})],[24,P(-12,-8,185,215,180,210,90,-80,80,-90,235,{wb:235})],
  [34,P(30,10,90,80,85,75,70,-40,50,-70,70,{wb:70})],[40,P(20,6,120,140,115,135,50,-30,30,-60,160,{wb:160})],[43,P(56,14,60,30,55,25,88,-28,40,-100,30,{wb:30,g:34})],[50,P(56,14,60,30,55,25,88,-28,40,-100,30,{wb:30,g:34})]],
 glaive:[[4,P(10,0,60,120,0,0,40,-8,-26,-44,270)],[10,P(16,2,95,90,0,0,44,-4,-30,-46,95,{tw:1})],[14,P(18,4,95,95,0,0,44,-4,-30,-46,92)],[20,P(16,2,95,90,0,0,44,-4,-30,-46,95,{tw:1})],
  [26,P(18,4,95,95,0,0,44,-4,-30,-46,92)],[32,P(-10,-6,170,200,0,0,30,-8,-24,-40,230)],[36,P(36,10,80,70,0,0,62,4,-46,-52,80,{dx:10})],[46,P(36,10,80,70,0,0,62,4,-46,-52,80,{dx:10})]],
 great:[[10,P(10,-6,180,190,170,185,40,-14,-30,-50,180)],[12,P(10,-6,180,190,170,185,40,-14,-30,-50,180)],[20,P(-6,-8,185,200,175,195,60,-50,40,-80,200)],
  [26,P(-14,-10,195,215,185,205,50,-40,30,-70,235)],[30,P(46,14,58,40,50,36,88,-28,40,-100,30,{g:36})],[44,P(46,14,58,40,50,36,88,-28,40,-100,30,{g:36})]]};
const SPDUR={fist:56,knives:44,staff:54,blade:54,sai:50,axe:56,glaive:60,great:62};
const HIT={hitH:P(-26,-24,-10,60,-30,30,18,-12,-26,-34,200,{op:1,opb:1}),hitH2:P(-20,-30,25,120,-45,5,26,-18,-22,-30,215,{opb:1}),
 hitM:P(34,24,45,85,35,75,26,-16,-14,-42,120,{dx:-4}),hitM2:P(42,30,15,35,28,58,32,-22,-8,-48,110,{dx:-6,op:1}),hitL:P(22,12,40,90,30,80,54,-34,-8,-40,130),
 crush:P(-22,-14,-45,-10,-60,-25,10,-22,-26,-52,300,{op:1,opb:1}),launch:P(-12,-20,150,175,-130,-150,35,-10,-15,-55,210,{op:1,opb:1}),
 down:P(0,0,-25,-15,20,10,12,2,-6,-12,100,{r:-90,g:11,op:1,opb:1})};
const THROWK=[[0,P(20,4,86,90,82,88,42,-4,-28,-42,20,{op:1,opb:1,ng:1,dx:6})],[6,P(-2,-4,130,165,126,160,36,-12,-22,-44,20,{op:1,opb:1,ng:1})],
 [14,P(-26,-16,182,196,178,192,30,-8,-26,-44,20,{op:1,opb:1,ng:1})],[22,P(-42,-24,236,252,232,248,24,-4,-32,-46,20,{op:1,opb:1,ng:1})],[30,P(14,4,60,120,50,110,40,-10,-24,-44,20,{ng:1})]];
const THROWNK=[[0,P(24,16,40,70,30,60,30,-12,-12,-40,200,{op:1,opb:1})],[6,P(10,-10,150,175,140,170,24,-40,-20,-60,200,{op:1,opb:1})],
 [14,P(-10,-20,190,200,175,190,60,20,40,-10,200,{r:135,g:44,op:1,opb:1})],[22,P(-12,-20,150,175,-130,-150,35,-10,-15,-55,210,{r:270,g:30,op:1,opb:1})]];
const GETUPK=[[0,HIT.down],[5,P(0,0,-20,-10,10,0,170,175,165,170,100,{r:-95,g:14,op:1,opb:1})],[10,P(30,0,30,120,20,110,100,-60,60,-110,100,{r:-15,g:30})]];
// build per-style derived poses
for(const k in S){const A=S[k];A.crouch=withArms(CRL,A.idle,{t:30,h:-8});A.jump=withArms(JML,A.idle);A.blockC=withArms(CRL,A.block,{t:20,h:-6});
  for(const n in KK)A.mv[n]=KK[n].map(([ph,p])=>[ph,withArms(p,A.idle,{aa:p.aa,ab:p.ab})]);
  for(const n in SHARED)A.mv[n]=SHARED[n];
  A.walk=WALK.map(p=>withArms(p,A.idle));A.tuck=withArms(TUCK,TUCK);A.charge=CHG[k];A.mv.hv=HVY[k];A.mv.ab=ABK[k];
  A.mv.kb=KBK.map(([ph,p])=>[ph,withArms(p,A.idle,{aa:p.aa,ab:p.ab,tw:p.tw})]);}
const clsOf=look=>({fist:'F',knives:'D',sai:'D',axe:'D',staff:'P',glaive:'P',blade:'B',great:'B'})[look.w]||'F';
const GRIP={staff:-34,glaive:-40,great:-13};
function sampleK(K,ph){for(let i=1;i<K.length;i++)if(ph<=K[i][0]){const a=K[i-1],b=K[i],u=(ph-a[0])/Math.max(1e-6,b[0]-a[0]);return lerp(a[1],b[1],b[0]===1&&a[0]<1?Math.pow(u,1.6):ez(u));}return K[K.length-1][1];}
const breathe=(p,s)=>{const o=Object.assign({},p);o.t+=1.6*s;o.h-=1.2*s;o.a0+=2.2*s;o.b0+=1.6*s;o.w+=2*s;o.l0+=1.2*s;o.m0-=1.2*s;return o;};
function poseFor(f,cf,look,time,i){
  const A=S[clsOf(look)],st=f.st;
  if(f.mv>=0&&(st===ST.ATK||st===ST.JUMP)){
    const m=cf.mv[f.mv],q=cf.fr[f.mv],n=m.n,base=m.air?A.jump:m.lo?A.crouch:A.idle,keys=A.mv[n]||A.mv.a3,start=n==='hv'?A.charge:base;
    let ph=f.mt<=q[0]?f.mt/q[0]:f.mt<=q[0]+q[1]?1+(f.mt-q[0])/Math.max(1,q[1]):2+(f.mt-q[0]-q[1])/Math.max(1,q[2]);ph=Math.min(m.air?2:3,ph);
    return sampleK([[0,start]].concat(keys,[[3,base]]),ph);}
  if(st!==ST.LAUNCH&&st!==ST.DOWN)fx.thr[i]=0;
  switch(st){
   case ST.WALK:{const u=((f.wd>0?f.t:-f.t)/7)%4,j=((Math.floor(u)%4)+4)%4,k=u-Math.floor(u),p=mix(A.walk[j],A.walk[(j+1)%4],k),sw=Math.sin(u*Math.PI*0.5);
     return Object.assign({},p,{a0:p.a0+sw*4,b0:p.b0-sw*3,h:p.h+Math.sin(u*Math.PI)*1.5});}
   case ST.CROUCH:return mix(A.idle,A.crouch,ez(f.t/5));
   case ST.JUMP:{const u=Math.min(1,f.t/39),dir=f.vx*f.face>2?1:f.vx*f.face<-2?-1:0;let p=mix(A.idle,A.jump,ez(f.t/5));
     if(dir){const k=Math.sin(Math.min(1,Math.max(0,(u-0.08)/0.8))*Math.PI);p=mix(p,A.tuck,k*0.85);p=Object.assign({},p,{r:dir*360*ez(Math.min(1,Math.max(0,(u-0.08)/0.8)))});}
     else p=mix(p,A.tuck,Math.sin(u*Math.PI)*0.35);return p;}
   case ST.HIT:{const v=f.cc%2,hp=f.hl===2?(v?HIT.hitH2:HIT.hitH):f.hl===0?HIT.hitL:(v?HIT.hitM2:HIT.hitM);return mix(hp,A.idle,ez((f.t-f.bs*0.45)/(f.bs*0.55)));}
   case ST.BSTUN:return f.cr?A.blockC:A.block;
   case ST.CRUSH:{const p=mix(HIT.crush,A.idle,ez((f.t-24)/12));return Object.assign({},p,{t:p.t+Math.sin(f.t*0.5)*4});}
   case ST.LAUNCH:{const a=f.t,L=HIT.launch;if(fx.thr[i])return Object.assign({},L,{r:-90,g:20});
     const rot=Math.min(100,15+a*6),up=Math.max(0,1-rot/85);return Object.assign({},L,{r:-rot,g:11+(autoH(L)-11)*up*up*(3-2*up),
     a0:L.a0+Math.sin(a*0.45)*28,a1:L.a1+Math.sin(a*0.6)*22,b0:L.b0+Math.cos(a*0.5)*30,l0:L.l0+Math.sin(a*0.4)*18,m0:L.m0-Math.sin(a*0.35)*16,h:L.h+Math.sin(a*0.7)*8});}
   case ST.DOWN:return HIT.down;
   case ST.GETUP:return sampleK(GETUPK.concat([[16,A.idle]]),f.t);
   case ST.DASH:{const u=Math.min(1,f.t/15),k=Math.sin(u*Math.PI);let p=mix(A.idle,A.tuck,Math.min(1,k*1.6));
     if(f.ds===1)return Object.assign({},p,{r:360*ez(u)});
     return Object.assign({},p,{r:-360*ez(u),g:(p.g>=0?p.g:autoH(p))+k*46});}
   case ST.WIN:return mix(A.idle,A.win,ez(f.t/18));
   case ST.THROW:return sampleK(THROWK.concat([[36,A.idle]]),f.t);
   case ST.THROWN:fx.thr[i]=1;return sampleK(THROWNK,f.t);
   case ST.CHARGE:{const p=Object.assign({},mix(A.idle,A.charge,ez(f.t/8))),q=(f.chg>0||f.fb)?Math.sin(time*46+i)*Math.min(1,0.3+f.chg/40):0;p.t+=q*1.4;p.a0+=q*2.5;p.h+=q;return p;}
   case ST.SPEC:{const c=cf.cls in SPK?cf.cls:'fist';return sampleK([[0,A.idle]].concat(SPK[c],[[SPDUR[c],A.idle]]),f.t);}
   default:return breathe(A.idle,Math.sin(time*2.4+i*1.7));}
}
function ik(Sp,T,l1,l2){const dx=T[0]-Sp[0],dy=T[1]-Sp[1],d=Math.hypot(dx,dy)||0.01,dd=Math.min(d,l1+l2-0.01),a=Math.atan2(dy,dx),
  b=Math.acos(Math.max(-1,Math.min(1,(l1*l1+dd*dd-l2*l2)/(2*l1*dd)))),e1=[Sp[0]+Math.cos(a+b)*l1,Sp[1]+Math.sin(a+b)*l1],e2=[Sp[0]+Math.cos(a-b)*l1,Sp[1]+Math.sin(a-b)*l1];
  return[e1[1]>e2[1]?e1:e2,d>l1+l2?[Sp[0]+dx/d*(l1+l2),Sp[1]+dy/d*(l1+l2)]:T];}
function skel(p,look){
  const H=p.g>=0?p.g:autoH(p),ct=Math.cos(p.t*D),st=Math.sin(p.t*D),ha=(p.t+p.h)*D,tu=[st,-ct],tn=[ct,st],hu=[Math.sin(ha),-Math.cos(ha)];
  const v=(a,l)=>[Math.sin(a*D)*l,Math.cos(a*D)*l],add=(a,b)=>[a[0]+b[0],a[1]+b[1]],at=(o,u,l)=>[o[0]+u[0]*l,o[1]+u[1]*l];
  const a0=p.a0+p.aa,b0=p.b0+p.ab;
  const hip=[p.dx,-H],sh=at(hip,tu,TL*0.84),nk=at(hip,tu,TL),hd=at(nk,hu,NK+HR*0.55);
  const sf=add(sh,[tn[0]*2,tn[1]*2]),sb=add(sh,[-tn[0]*4+tu[0]*1.5,-tn[1]*4+tu[1]*1.5]);
  const ea=add(sf,v(a0,UA)),ha2=add(ea,v(p.a1,FA*p.fs));let eb=add(sb,v(b0,UA)),hb=add(eb,v(p.b1,FA*p.bs)),grip=0;
  const g=GRIP[look.w];if(g&&p.ng<0.5){const T=[ha2[0]+Math.sin(p.w*D)*g,ha2[1]+Math.cos(p.w*D)*g],r=ik(sb,T,UA,FA);eb=r[0];hb=r[1];grip=1;}
  const hf=add(hip,[tn[0]*2,tn[1]*2]),hk=add(hip,[-tn[0]*3,-tn[1]*3]);
  const kl=add(hf,v(p.l0,TH)),fl=add(kl,v(p.l1,SH)),km=add(hk,v(p.m0,TH)),fm=add(km,v(p.m1,SH));
  return{H,hip,sh,nk,hd,sf,sb,ea,ha:ha2,eb,hb,hf,hk,kl,fl,km,fm,tu,tn,hu,grip};}
const unit=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[dx/l,dy/l];};
const lp=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
const tor=(k,s,o)=>[k.hip[0]+k.tu[0]*s*TL+k.tn[0]*o,k.hip[1]+k.tu[1]*s*TL+k.tn[1]*o];
const hpt=(k,x,y)=>[k.hd[0]-k.hu[1]*x-k.hu[0]*y,k.hd[1]+k.hu[0]*x-k.hu[1]*y];
// a rod with round ends, for weapon shafts
function segP(c,a,b,r0,r1,bp,bn,m,off){
  const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||0.01,nx=-dy/L,ny=dx/L,ang=Math.atan2(dy,dx);
  m=m===undefined?0.45:m;const ox=off?off[0]:0,oy=off?off[1]:0,cx=a[0]+dx*m+ox,cy=a[1]+dy*m+oy,rm=r0+(r1-r0)*m;
  const p0x=a[0]+nx*r0,p0y=a[1]+ny*r0,p2x=b[0]+nx*r1,p2y=b[1]+ny*r1,n0x=a[0]-nx*r0,n0y=a[1]-ny*r0,n2x=b[0]-nx*r1,n2y=b[1]-ny*r1;
  c.beginPath();c.moveTo(p0x,p0y);
  c.quadraticCurveTo(2*(cx+nx*(rm+bp))-(p0x+p2x)/2,2*(cy+ny*(rm+bp))-(p0y+p2y)/2,p2x,p2y);
  c.arc(b[0],b[1],r1,ang+Math.PI/2,ang-Math.PI/2,true);
  c.quadraticCurveTo(2*(cx-nx*(rm+bn))-(n0x+n2x)/2,2*(cy-ny*(rm+bn))-(n0y+n2y)/2,n0x,n0y);
  c.arc(a[0],a[1],r0,ang-Math.PI/2,ang+Math.PI/2,true);c.closePath();c.fill();}
function poly(c,pts,smooth){c.beginPath();if(!smooth){c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);}
  else{const n=pts.length;c.moveTo((pts[n-1][0]+pts[0][0])/2,(pts[n-1][1]+pts[0][1])/2);for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];c.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);}}
  c.closePath();c.fill();}
// ---------------- anatomy: lean, athletic outlines in one flat colour ----------------
// A limb outline follows a width profile along the bone: [t along bone (can run past either joint), anterior width, posterior width].
// The posterior side is +n (the bone direction turned 90 degrees), which stays the back of the arm/leg however the limb rotates.
// Ends are cut flat (no round caps); knees and elbows get their own pointed joint shapes.
function lim(c,a,b,P,off){const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||0.01,ux=dx/L,uy=dy/L,nx=-uy,ny=ux,F=[],B=[];
  for(const[t,f,k]of P){const w=off?Math.sin(Math.PI*Math.max(0,Math.min(1,t))):0,bx=a[0]+ux*t*L+(off?off[0]*w:0),by=a[1]+uy*t*L+(off?off[1]*w:0);F.push([bx-nx*f,by-ny*f]);B.push([bx+nx*k,by+ny*k]);}
  const run=Q=>{for(let i=1;i<Q.length-1;i++)c.quadraticCurveTo(Q[i][0],Q[i][1],(Q[i][0]+Q[i+1][0])/2,(Q[i][1]+Q[i+1][1])/2);c.lineTo(Q[Q.length-1][0],Q[Q.length-1][1]);};
  c.beginPath();c.moveTo(F[0][0],F[0][1]);run(F);c.lineTo(B[B.length-1][0],B[B.length-1][1]);run(B.slice().reverse());c.closePath();c.fill();}
// hands, in the frame of the forearm (u along it); thumb on the upper side
function hand(c,h,u,open){const n=[-u[1],u[0]],s=(n[1]>0?-1:1)*BD.hand,m=BD.hand,Q=(a,b)=>[h[0]+u[0]*a*m+n[0]*b*s,h[1]+u[1]*a*m+n[1]*b*s];
  if(!open){poly(c,[Q(-1.5,-3.4),Q(4,-4),Q(8.4,-3.6),Q(9.8,-1.6),Q(9.8,2.4),Q(8,3.8),Q(2,3.8),Q(-1.5,3.2)],false);poly(c,[Q(1.5,-3),Q(5.5,-6.2),Q(8.2,-5.4),Q(7,-2.6)],false);}
  else{poly(c,[Q(-1.5,-3.2),Q(7,-3.6),Q(15,-2.6),Q(17,-0.8),Q(16.2,1.2),Q(8,3.2),Q(-1.5,3.4)],false);poly(c,[Q(1,-2.6),Q(5,-7.6),Q(7.6,-7.2),Q(6.4,-2.6)],false);}}
// ---------------- body types: a male and a female build share the skeleton and poses, only the outlines differ ----------------
// torso outline along its axis (0 = hip, 1 = neck): front offsets (chest side) and back offsets
const sc=(P,f,b)=>P.map(([t,x,y])=>[t,x*f,y*(b===undefined?f:b)]);
const THIGH0=[[-0.22,3,6],[-0.12,7,11],[0.1,9.6,12.6],[0.32,9.6,9.6],[0.62,7.8,7.2],[0.88,6,5.6],[1.03,5.2,4.6]],
      THIGHP0=[[-0.24,3,6],[-0.14,6.6,10.6],[0.08,8.8,12],[0.35,8.6,9.4],[0.66,7.4,7.4],[0.92,6.4,6],[1.06,6.2,5.6]],   // loose trousers
      SHIN0=[[-0.1,3,3],[0,5.2,5.4],[0.18,4.8,7.6],[0.42,4.1,6.2],[0.72,3.2,3.6],[0.92,2.8,2.7],[1,2.8,2.6]],
      SHINP0=[[-0.12,3.4,3.4],[-0.03,6,6],[0.25,5.6,7.6],[0.55,6.2,8.4],[0.7,5.8,7.2],[0.78,3.8,4],[0.86,3,3.1],[1,2.8,2.6]],   // gathered into wrapped ankles
      UARM0=[[-0.24,3,4],[-0.1,6.6,7.6],[0.12,7.4,7.4],[0.4,5.4,6],[0.62,5.8,5],[0.88,4.2,4.2],[1.06,2.6,3.6],[1.14,1,1.6]],
      FARM0=[[-0.12,2.4,3],[0.02,4.2,4.8],[0.22,5.2,5],[0.55,4,3.8],[0.85,3,2.9],[1,2.7,2.7]],
      USLV0=[[-0.24,3.6,4.6],[-0.08,7.4,8.4],[0.14,8.2,8],[0.45,6.4,6.6],[0.75,5.8,5.6],[1,4.4,4.8],[1.1,2.4,3.4],[1.16,1.2,1.8]],
      FSLV0=[[-0.12,2.6,3.4],[0.02,5,5.6],[0.25,5.8,5.6],[0.6,4.6,4.4],[0.74,4.2,4.2],[0.8,3.2,3.2]];
const BM={id:'m',   // broad chest and back, heavy shoulders and arms, straight waist, square jaw
  TF:[[-0.12,7.4],[0.02,8.6],[0.2,8.6],[0.4,9.2],[0.55,11.2],[0.68,13.8],[0.8,13.6],[0.9,10.6],[0.98,6.6]],
  TB:[[-0.16,8.6],[-0.02,10.2],[0.12,9.6],[0.27,8.6],[0.42,9.6],[0.6,12.2],[0.76,14],[0.88,13],[0.96,9.2],[1.04,6]],
  sash:[9.6,10.2],THIGH:sc(THIGH0,1.04,0.96),THIGHP:sc(THIGHP0,1.04,0.97),SHIN:sc(SHIN0,1.08),SHINP:sc(SHINP0,1.04),
  UARM:sc(UARM0,1.24),FARM:sc(FARM0,1.16),USLV:sc(USLV0,1.18),FSLV:sc(FSLV0,1.12),hand:1.1,foot:1.06,hs:1.02,
  neck:[[0,8.4,9.4],[0.5,6.4,7],[1,5.6,6.2]],
  face:[[-6,4],[-2,-9],[5,-10],[8.8,-7],[10,-4.8],[9.4,-3],[9.8,-1.6],[12.2,2.4],[10,3.2],[10.4,4.6],[9.8,5.4],[10.4,7],[10.2,10.2],[5.8,11.8],[0.6,11],[-3.2,6.8]],
  bust:[[-27,34],[-22,17],[-10,12.4],[-6,8.4],[5,8.4],[8,12.4],[19,16],[24,34]]};
const BF={id:'f',   // narrower shoulders and slimmer limbs, chest, small waist, fuller hips, finer jaw
  TF:[[-0.12,7.6],[0.02,9.2],[0.2,6.8],[0.4,6.6],[0.52,8.4],[0.62,11.2],[0.7,11.8],[0.78,10.2],[0.88,7.6],[0.97,4.4]],
  TB:[[-0.16,10.8],[-0.02,12.8],[0.12,10.8],[0.27,6.2],[0.42,6.4],[0.6,8.4],[0.76,9.4],[0.88,8.2],[0.95,5.8],[1.03,3.6]],
  sash:[8,8.2],THIGH:sc(THIGH0,0.98,1.08),THIGHP:sc(THIGHP0,0.98,1.06),SHIN:sc(SHIN0,0.92),SHINP:sc(SHINP0,0.95),
  UARM:sc(UARM0,0.86),FARM:sc(FARM0,0.86),USLV:sc(USLV0,0.9),FSLV:sc(FSLV0,0.9),hand:0.9,foot:0.9,hs:0.95,
  neck:[[0,5.6,6.2],[0.5,3.8,4.4],[1,3.6,4.2]],
  face:[[-6,4],[-2,-9],[5,-10],[8.2,-6.6],[8.8,-3.6],[9,-1.8],[10.8,1.8],[9.3,2.6],[9.7,4],[9.1,4.8],[9.5,6.2],[8,8.6],[4.8,9.6],[1.4,8.8],[-2.4,6.2]],
  bust:[[-22,34],[-17,19],[-7,13.6],[-4,9.4],[3,9.4],[5,13.6],[13,18],[19,34]]};
let BD=BM;const setBody=look=>{BD=look&&look.bd==='f'?BF:BM;};
function torso(c,k,ar){const pl=ar>=3,pts=[],TF=BD.TF,TB=BD.TB,sa=BD.sash;
  for(const[s,o]of TF)pts.push(tor(k,s,o+(pl&&s>0.3&&s<0.9?2.4:0)));
  for(let i=TB.length-1;i>=0;i--){const[s,o]=TB[i];pts.push(tor(k,s,-(o+(pl&&s>0.3&&s<0.9?1.6:0))));}
  poly(c,pts,true);
  if(pl)poly(c,[tor(k,0.35,11.8),tor(k,0.32,14),tor(k,0.12,12),tor(k,0.14,9)],false);              // armour plate edge
  poly(c,[tor(k,0.1,sa[0]),tor(k,0.24,sa[0]-0.6),tor(k,0.24,-sa[1]+1.4),tor(k,0.1,-sa[1]-1.6)],false);               // sash
  poly(c,[tor(k,0.2,-8),tor(k,0.15,-12.5),tor(k,0.1,-8.6)],false);}                             // sash knot
function leg(c,h,kn,an,l1,kf,lagK,lagA,ar,bare){
  lim(c,h,kn,bare?BD.THIGH:BD.THIGHP,[lagK[0]*0.35,lagK[1]*0.35]);
  lim(c,kn,an,bare?BD.SHIN:BD.SHINP,[lagA[0]*0.8,lagA[1]*0.8]);
  if(ar>=3)lim(c,lp(kn,an,0.12),lp(kn,an,0.74),[[0,7.2,6],[0.5,7.6,7.4],[1,6.4,6.4]]);            // greave
  if(!bare)lim(c,lp(kn,an,0.79),lp(kn,an,0.88),[[0,4.4,4.6],[1,4,4.2]]);                         // ankle wrap
  const fa=(90+(l1+84-90)*kf)*D,fs=BD.foot,ux=Math.sin(fa)*fs,uy=Math.cos(fa)*fs,Q=(a,b)=>[an[0]+ux*a+uy*b,an[1]+uy*a-ux*b];
  poly(c,[Q(-4.5,-5.8),Q(-6.4,-2.6),Q(-4.2,2.4),Q(2.4,2.2),Q(8.4,-1.2),Q(13.6,-3),Q(16.2,-4.6),Q(15.4,-5.9),Q(9,-6),Q(3,-5.2)],false);}
function arm(c,s,e,h,lagH,coat,ar,open){
  const fu=unit(e,h);
  lim(c,s,e,BD.UARM);lim(c,e,h,BD.FARM);
  const L=[lagH[0]*0.6,lagH[1]*0.6];
  if(coat==='gi')lim(c,s,lp(e,h,0.38),[[-0.1,8,9],[0.3,8.6,8.4],[0.7,8.4,8.6],[0.95,9.4,10],[1,9.6,10.4]],L);            // wide gi sleeve, cut square
  else if(coat==='robe')lim(c,s,lp(e,h,0.66),[[-0.1,8,9],[0.35,9,9.4],[0.7,10.6,12],[0.96,12.4,14.6],[1,12.6,15]],L);    // bell sleeve
  else{lim(c,s,e,BD.USLV);lim(c,e,h,BD.FSLV,L);}   // fitted sleeve
  lim(c,lp(e,h,0.84),lp(e,h,0.98),[[0,3.6,3.6],[1,3.2,3.2]]);                                                                // wrist wrap
  if(ar>=1)lim(c,lp(e,h,0.4),lp(e,h,0.95),[[0,5.6,5.4],[0.5,6,5.8],[1,4.4,4.2]]);                                             // bracer
  hand(c,h,fu,open);}
function pauldron(c,s,e,ar){const u=unit(s,e),n=[-u[1],u[0]],P=(a,b)=>[s[0]+u[0]*a+n[0]*b,s[1]+u[1]*a+n[1]*b];
  for(let j=2;j>=0;j--){const o=j*5-2;poly(c,[P(o-5,-9),P(o+4,-10.5),P(o+6,-1),P(o+4,11),P(o-5,10)],false);}
  if(ar>=4)poly(c,[P(-4,-6),P(-22,-2),P(-4,4)],false);}
function head(c,k,look,p){
  const h=k.hd,hat=look.hat,fem=BD===BF;c.save();c.translate(h[0],h[1]);c.rotate((p.t+p.h)*D);c.scale(BD.hs,BD.hs);
  c.beginPath();c.ellipse(-1.6,-2.4,9,9.8,-0.25,0,7);c.fill();
  poly(c,BD.face,false);
  if(hat==='band'){poly(c,[[7.6,-8.6],[4.6,-12.8],[-2,-14.2],[-8.6,-12],[-12.6,-7],[-13.8,-1],[-12.4,5.6],[-14.6,9.6],[-9.6,6.4],[-8.4,1],[-4,-6]],false);
    poly(c,[[-10.6,-3.6],[0,-8],[9.6,-5.8],[9.8,-3.2],[0,-5.2],[-10.4,-0.6]],false);poly(c,[[-12.6,-4.6],[-15,-2.6],[-12.6,-0.4]],false);
    if(fem){poly(c,[[-6,-12],[-10.6,-14.6],[-13.4,-12.4],[-12,-9]],false);}
    else{c.beginPath();c.ellipse(-4.6,-15.4,3.8,3,-0.3,0,7);c.fill();poly(c,[[-6.4,-17.2],[-4.2,-21.4],[-2.6,-17.4]],false);}}
  else if(hat==='kasa'){poly(c,[[-29,-5],[-1,-23],[29,-4],[14,-7.5],[-14,-8]],false);}
  else if(hat==='knot'){c.beginPath();c.arc(-5,-12.8,4.8,0,7);c.fill();poly(c,[[-7,-15],[-11,-21],[-3,-16]],false);}
  else if(hat==='hood'){poly(c,[[-12,12],[-15.4,2],[-15.6,-6],[-11.6,-12.6],[-3,-15.4],[6,-13.4],[10.8,-7.4],[11.4,-5.4],[6.4,-6.4],[4,-2],[3.6,5],[6.4,11],[1,14.4],[-6,13.6]],false);}
  else if(hat==='long'){poly(c,[[-11,5],[-13,-8],[-6,-13.5],[3,-13.5],[10,-6],[5,-7.5],[-4,-6],[-6,6]],true);}
  else if(hat==='mask'||hat==='horns'){poly(c,[[-13,-1],[-12.5,-10],[-6,-15.5],[2,-16],[9,-13],[12.6,-4],[13.6,2],[11,5],[9,-4],[-8,-3],[-15,7],[-6,5]],false);
    if(hat==='mask'){poly(c,[[-4,-15],[-2,-25],[1,-28],[3,-16]],true);poly(c,[[10,-1],[14,1],[13,9],[9,11]],false);}
    else{c.lineCap='round';c.lineWidth=3.4;c.strokeStyle=INK;c.beginPath();c.moveTo(4,-13);c.quadraticCurveTo(17,-23,11,-37);c.stroke();c.beginPath();c.moveTo(-6,-13);c.quadraticCurveTo(-19,-23,-15,-36);c.stroke();}}
  c.restore();}
const WLEN={fist:0,knives:30,staff:92,blade:76,sai:42,axe:44,glaive:112,great:98};
function weapon(c,cls,h,ang){
  if(cls==='fist')return;const dx=Math.sin(ang*D),dy=Math.cos(ang*D),px=-dy,py=dx,L=WLEN[cls],at=(d,o)=>[h[0]+dx*d+px*(o||0),h[1]+dy*d+py*(o||0)],rod=(d0,d1,w)=>segP(c,at(d0),at(d1),w,w,0,0,0.5);
  if(cls==='staff'){rod(-44,L,2.9);rod(-44,-37,3.9);rod(L-7,L,3.9);return;}
  if(cls==='glaive'){rod(-40,L-30,2.5);rod(-40,-35,3.4);poly(c,[at(L-36,-3),at(L-25,9),at(L-6,10.5),at(L+7,-2),at(L-12,-4.5)],true);poly(c,[at(L-34,-3),at(L-30,-9),at(L-27,-3)],false);return;}
  if(cls==='axe'){rod(-10,L,2.6);poly(c,[at(L-19,1),at(L-13,18),at(L-3,25),at(L+8,21),at(L+3,8),at(L+1,1)],true);poly(c,[at(L-11,-1),at(L-6,-11),at(L-2,-1)],false);return;}
  if(cls==='sai'){rod(-9,4,3);poly(c,[at(4,-2),at(L-6,-1.2),at(L+2,0),at(L-6,1.2),at(4,2)],false);
    for(const s of [-1,1])poly(c,[at(4,2*s),at(6,9*s),at(17,11*s),at(10,6.5*s),at(7,2*s)],false);return;}
  if(cls==='knives'){rod(-9,3,2.8);rod(3,4,5.5);poly(c,[at(4,-2.7),at(L-8,-2.7),at(L+2,0),at(L-4,2.3),at(4,2.3)],false);return;}
  const hl=cls==='great'?-24:-11;rod(hl,4,2.8);c.beginPath();const t=at(5.5);c.ellipse(t[0],t[1],2.2,6,Math.atan2(dy,dx),0,7);c.fill();
  const top=[],bot=[];for(let i=0;i<=10;i++){const d=7+(L-7)*i/10,cv=6*(i/10)*(i/10),w=i<10?2.8-1.1*i/10:0;top.push(at(d,cv-w));bot.unshift(at(d,cv+w*0.9));}
  poly(c,top.concat(bot),false);}
// ---------------- cloth: verlet ribbons in world space + lagging springs for trouser legs and sleeves ----------------
function specs(look){const L=[],c=look.coat||'gi';
  const add=o=>L.push(Object.assign({g:0.32,d:0.95,ph:Math.random()*6,pts:[],pa:null},o));
  add({a:k=>tor(k,0.18,-14),n:6,s:6,w0:4.4,w1:2,});add({a:k=>tor(k,0.15,-13.5),n:5,s:5.6,w0:3.8,w1:1.8,ph:2});
  if(c==='coat'){add({a:k=>tor(k,0.1,-9),n:6,s:6.6,w0:11,w1:2,g:0.38,d:0.93});add({a:k=>tor(k,0.08,7),n:4,s:6,w0:10,w1:2,g:0.42,d:0.9,ph:1.4});}
  else if(look.ar>=2){add({a:k=>tor(k,0.06,-10),n:2,s:10.5,w0:16,w1:17,g:0.5,d:0.86});add({a:k=>tor(k,0.06,9),n:2,s:10.5,w0:15,w1:16,g:0.5,d:0.86});}
  else{const rb=c==='robe';add({a:k=>tor(k,0.08,-10),n:rb?5:3,s:rb?8.5:6.5,w0:15,w1:rb?18:13,g:0.42,d:0.9});add({a:k=>tor(k,0.08,9),n:rb?5:3,s:rb?8:6,w0:14,w1:rb?17:12,g:0.42,d:0.9});}
  if(look.hat==='band'){add({a:k=>hpt(k,-11,-3),n:7,s:6,w0:4,w1:1.4});add({a:k=>hpt(k,-11,-2),n:6,s:5.6,w0:3.4,w1:1.2,ph:3});}
  if(look.hat==='hood')add({a:k=>tor(k,1,-5),n:9,s:6.5,w0:8,w1:3});
  if(look.hat==='long')for(let j=0;j<3;j++)add({a:k=>hpt(k,-8+j,-6+j*3),n:8,s:6.2,w0:7-j,w1:1.2,ph:j*1.3});
  if(look.bd==='f'&&(look.hat==='band'||look.hat==='knot'||look.hat==='kasa'))add({a:k=>hpt(k,-12,-11),n:7,s:5.2,w0:6.4,w1:1.4,g:0.3,ph:0.7});
  if(look.hat==='knot')add({a:k=>hpt(k,-6,-15),n:3,s:4,w0:3.6,w1:1.4,g:0.25});
  if(look.cape)add({a:k=>tor(k,0.95,-7),n:10,s:9.5,w0:22,w1:34,g:0.3,d:0.94});
  return L;}
function simChain(ch,anc,steps,time){
  const Pp=ch.pts;
  if(!Pp.length||Math.abs(Pp[0][0]-anc[0])+Math.abs(Pp[0][1]-anc[1])>160){Pp.length=0;for(let j=0;j<=ch.n;j++)Pp.push([anc[0],anc[1]+j*ch.s,anc[0],anc[1]+j*ch.s]);ch.pa=anc;}
  const pa=ch.pa||anc;
  for(let s=0;s<steps;s++){const u=(s+1)/steps,ax=pa[0]+(anc[0]-pa[0])*u,ay=pa[1]+(anc[1]-pa[1])*u,wind=0.05+0.035*Math.sin(time*1.3+ch.ph)+0.025*Math.sin(time*3.1+ch.ph*1.7);
    for(let j=1;j<Pp.length;j++){const q=Pp[j];let vx=(q[0]-q[2])*ch.d,vy=(q[1]-q[3])*ch.d;const sp=Math.hypot(vx,vy);if(sp>24){vx*=24/sp;vy*=24/sp;}
      q[2]=q[0];q[3]=q[1];q[0]+=vx-wind*(0.6+j/Pp.length);q[1]+=vy+ch.g;}
    Pp[0][0]=ax;Pp[0][1]=ay;Pp[0][2]=ax;Pp[0][3]=ay;
    for(let j=1;j<Pp.length;j++){const a=Pp[j-1],b=Pp[j],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||0.001,k=ch.s/L;b[0]=a[0]+dx*k;b[1]=a[1]+dy*k;if(b[1]>GY+3)b[1]=GY+3;}}
  if(!steps){const dx=anc[0]-Pp[0][0],dy=anc[1]-Pp[0][1];for(const q of Pp){q[0]+=dx;q[1]+=dy;q[2]+=dx;q[3]+=dy;}}
  ch.pa=anc;}
function ribbon(c,Pp,w0,w1){
  const n=Pp.length;if(n<2)return;const L=[],R=[];
  for(let j=0;j<n;j++){const a=Pp[Math.max(0,j-1)],b=Pp[Math.min(n-1,j+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=(w0+(w1-w0)*j/(n-1))/2;
    L.push([Pp[j][0]-dy/l*w,Pp[j][1]+dx/l*w]);R.push([Pp[j][0]+dy/l*w,Pp[j][1]-dx/l*w]);}
  const side=(Q)=>{for(let j=1;j<n-1;j++)c.quadraticCurveTo(Q[j][0],Q[j][1],(Q[j][0]+Q[j+1][0])/2,(Q[j][1]+Q[j+1][1])/2);c.lineTo(Q[n-1][0],Q[n-1][1]);};
  const tip=[Pp[n-1][0]+(Pp[n-1][0]-Pp[n-2][0])*0.5,Pp[n-1][1]+(Pp[n-1][1]-Pp[n-2][1])*0.5];
  c.beginPath();c.moveTo(L[0][0],L[0][1]);side(L);c.lineTo(tip[0],tip[1]);c.lineTo(R[n-1][0],R[n-1][1]);side(R.slice().reverse());c.closePath();c.fill();}
function lagUpd(L,key,cur,steps,face){let s=L[key];if(!s)s=L[key]={px:cur[0],py:cur[1],x:0,y:0,vx:0,vy:0};
  if(steps>0){const vx=(cur[0]-s.px)*face/steps,vy=(cur[1]-s.py)/steps;s.px=cur[0];s.py=cur[1];
    const tx=Math.max(-9,Math.min(9,-vx*0.8)),ty=Math.max(-6,Math.min(9,-vy*0.8+1.5));
    for(let i=0;i<steps;i++){s.vx+=(tx-s.x)*0.2;s.vy+=(ty-s.y)*0.2;s.vx*=0.74;s.vy*=0.74;s.x+=s.vx;s.y+=s.vy;}}
  return[s.x,s.y];}
function clothFor(i,look){const key=[look.w,look.hat,look.ar,look.coat,look.cape?1:0,look.bd].join('|');let Sx=fx.cl[i];
  if(!Sx||Sx.key!==key)Sx=fx.cl[i]={key,ch:specs(look),lag:{}};return Sx;}
// ---------------- fighter ----------------
function fighter(oc,KZ,i,f,cf,look,time,steps){
  setBody(look);const Sx=clothFor(i,look);let p=poseFor(f,cf,look,time,i);const fi=fx.fi[i];
  if(Math.abs(fi.t)+Math.abs(fi.h)+Math.abs(fi.k)>0.05){p=Object.assign({},p);p.t+=fi.t;p.h+=fi.h;p.a0-=fi.t*0.8;p.b0-=fi.t*0.6;p.l0+=fi.k;p.m0-=fi.k*0.4;}
  const k=skel(p,look),face=f.face*(p.tw>0.5?-1:1),ox=f.x,rr=p.r*D,cr=Math.cos(rr),sr=Math.sin(rr);let oy=GY-f.y;
  const toW=q=>{let x=q[0],y=q[1];if(p.r){const dx=x-k.hip[0],dy=y-k.hip[1];x=k.hip[0]+dx*cr-dy*sr;y=k.hip[1]+dx*sr+dy*cr;}return[ox+x*face,oy+y];};
  if(p.r){let lo=0;for(const q of [k.hd,k.ha,k.hb,k.fl,k.fm,k.kl,k.km,k.nk,k.hip])lo=Math.max(lo,toW(q)[1]-oy+(q===k.hd?11:q===k.hip?14:5));if(lo>0&&f.y<lo)oy-=lo-f.y;}
  const lg=Sx.lag,LA=lagUpd(lg,'fa',toW(k.fl),steps,face),LM=lagUpd(lg,'ma',toW(k.fm),steps,face),LK=lagUpd(lg,'fk',toW(k.kl),steps,face),
    LKm=lagUpd(lg,'mk',toW(k.km),steps,face),LH=lagUpd(lg,'fh',toW(k.ha),steps,face),LHb=lagUpd(lg,'bh',toW(k.hb),steps,face);
  for(const ch of Sx.ch)simChain(ch,toW(ch.a(k)),steps,time);
  const oy0=GY-f.y;oc.fillStyle=INK;oc.strokeStyle=INK;
  oc.setTransform(KZ,0,0,KZ,(230-ox)*KZ,(350-oy0)*KZ);for(const ch of Sx.ch)ribbon(oc,ch.pts,ch.w0,ch.w1);
  oc.translate(ox,oy);oc.scale(face,1);if(p.r){oc.translate(k.hip[0],k.hip[1]);oc.rotate(rr);oc.translate(-k.hip[0],-k.hip[1]);}
  const w=look.w,ar=look.ar|0,dual=w==='knives'||w==='sai'||w==='axe',armed=w!=='fist';
  if(dual)weapon(oc,w,k.hb,p.wb);
  arm(oc,k.sb,k.eb,k.hb,LHb,look.coat,ar,p.opb>0.5&&!dual&&!k.grip);
  leg(oc,k.hk,k.km,k.fm,p.m1,kf(p,k.fm),LKm,LM,ar,false);
  torso(oc,k,ar);
  lim(oc,tor(k,0.88,0),[k.hd[0]-k.hu[0]*3,k.hd[1]-k.hu[1]*3],BD.neck);
  head(oc,k,look,p);
  leg(oc,k.hf,k.kl,k.fl,p.l1,kf(p,k.fl),LK,LA,ar,false);
  weapon(oc,w,k.ha,p.w);
  arm(oc,k.sf,k.ea,k.ha,LH,look.coat,ar,p.op>0.5&&!armed);
  if(ar>=2)pauldron(oc,k.sf,k.ea,ar);
  if(look.ench&&steps&&Math.random()<0.35){const ec=(G.ENCHANTS.find(e=>e.id===look.ench)||{}).col||'#fff',L=armed?WLEN[w]*(0.3+Math.random()*0.7):4,tp=toW([k.ha[0]+Math.sin(p.w*D)*L,k.ha[1]+Math.cos(p.w*D)*L]);
    spark(tp[0],tp[1],-Math.PI/2+(Math.random()-0.5)*1.6,0.6+Math.random()*1.2,14+Math.random()*10,ec,1.8,-0.02);}
  return{k,p,toW};}
const kf=(p,q)=>p.r?1:Math.max(0,Math.min(1,(-q[1]-ANK-2)/14));
function trailUpd(tr,f,cf,look,Rr){const k=Rr.k,p=Rr.p;
  const m=f.mv>=0?cf.mv[f.mv]:null,q=f.mv>=0?cf.fr[f.mv]:null;
  const act=m&&(f.st===ST.ATK||f.st===ST.JUMP)&&!m.pj&&!m.gr&&f.mt>q[0]*0.5&&f.mt<=q[0]+q[1]+3;
  if(act){let a,b;const dual=look.w==='knives'||look.w==='sai'||look.w==='axe';
    if(m.w&&look.w!=='fist'){const bk=dual&&m.n==='a2',h=bk?k.hb:k.ha,ang=(bk?p.wb:p.w)*D,L=Math.max(18,WLEN[look.w]);a=[h[0]+Math.sin(ang)*L,h[1]+Math.cos(ang)*L];b=[h[0]+Math.sin(ang)*L*0.3,h[1]+Math.cos(ang)*L*0.3];tr.wide=1;}
    else if(m.w){const bk=m.n==='a2',h=bk?k.hb:k.ha,e=bk?k.eb:k.ea,u=unit(e,h);a=[h[0]+u[0]*9,h[1]+u[1]*9];b=lp(e,h,0.55);tr.wide=0;}
    else{const u=unit(k.kl,k.fl);a=[k.fl[0]+u[0]*10,k.fl[1]+u[1]*10];b=lp(k.kl,k.fl,0.45);tr.wide=0;}
    const A=Rr.toW(a),B=Rr.toW(b);tr.pts.push([A[0],A[1],B[0],B[1]]);if(tr.pts.length>7)tr.pts.shift();}
  else if(tr.pts.length)tr.pts.shift();}
// the path of a blade or a limb as one smooth crescent that thins out to a point at its tail
function drawTrail(c,tr){const t=tr.pts,n=t.length;if(n<3)return;
  const out=t.map(q=>[q[0],q[1]]),inn=t.map((q,i)=>{const k=i/(n-1);return[q[0]+(q[2]-q[0])*k,q[1]+(q[3]-q[1])*k];}).reverse();
  const run=Q=>{for(let i=1;i<Q.length-1;i++)c.quadraticCurveTo(Q[i][0],Q[i][1],(Q[i][0]+Q[i+1][0])/2,(Q[i][1]+Q[i+1][1])/2);c.lineTo(Q[Q.length-1][0],Q[Q.length-1][1]);};
  const a=out[0],b=out[n-1],g=c.createLinearGradient(a[0],a[1],b[0],b[1]+0.01);g.addColorStop(0,'rgba(243,234,216,0)');g.addColorStop(1,'rgba(243,234,216,'+(tr.wide?0.62:0.45)+')');
  c.fillStyle=g;c.beginPath();c.moveTo(a[0],a[1]);run(out);c.lineTo(inn[0][0],inn[0][1]);run(inn);c.closePath();c.fill();}
let cv,ctx,K=1,VW=960,far=null,near=null,screen=null,scene=null,sceneKey='',OC=null,ocx=null;
function rng(seed){let r=seed;return()=>{r=(r*1103515245+12345)&0x7fffffff;return r/0x7fffffff;};}
function hexMix(a,b,k){const pa=parseInt(a.slice(1),16),pb=parseInt(b.slice(1),16),ch=s=>Math.round(((pa>>s)&255)+(((pb>>s)&255)-((pa>>s)&255))*k);return'rgb('+ch(16)+','+ch(8)+','+ch(0)+')';}
function mk(w,h){const c=document.createElement('canvas');c.width=Math.ceil(w*K);c.height=Math.ceil(h*K);const x=c.getContext('2d');x.setTransform(K,0,0,K,0,0);return[c,x,w];}
function build(ch){scene=ch;sceneKey=ch.n+VW+'/'+K;const r=rng(ch.n.length*977+7);
  const fw=Math.max(VW,VW+(G.STW-VW)*0.22)+4,nw=Math.max(VW,VW+(G.STW-VW)*0.6)+4;far=mk(fw,GY+6);near=mk(nw,GY+6);
  let c=far[1];const g=c.createLinearGradient(0,0,0,GY);g.addColorStop(0,ch.sky[0]);g.addColorStop(0.62,ch.sky[1]);g.addColorStop(1,ch.sky[2]);c.fillStyle=g;c.fillRect(0,0,fw,GY+6);
  const sxp=fw*0.62,syp=GY-150;const sg=c.createRadialGradient(sxp,syp,10,sxp,syp,330);sg.addColorStop(0,ch.sun);sg.addColorStop(0.13,ch.sun);sg.addColorStop(0.15,hexMix(ch.sun,ch.sky[1],0.55));sg.addColorStop(1,'rgba(0,0,0,0)');
  c.globalAlpha=0.9;c.fillStyle=sg;c.fillRect(0,0,fw,GY+6);c.globalAlpha=1;
  if(ch.kind==='ruins'){c.fillStyle='#04060a';c.beginPath();c.arc(sxp+9,syp-6,42,0,7);c.fill();}
  const lift=()=>{c.shadowColor='rgba(0,0,0,0.42)';c.shadowBlur=16*K;c.shadowOffsetY=-3*K;},flat=()=>{c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetY=0;};lift();   // every layer throws a soft shadow on the one behind it
  for(let i=0;i<5;i++){const x=r()*fw,y=50+r()*130,w=110+r()*150;c.fillStyle=hexMix(ch.sky[0],ch.sky[1],0.3+r()*0.25);c.beginPath();c.roundRect(x,y,w,13,6.5);c.roundRect(x+w*0.18,y-11,w*0.5,13,6.5);c.roundRect(x+w*0.4,y+11,w*0.72,11,5.5);c.fill();}
  for(let L=0;L<3;L++){c.fillStyle=hexMix(ch.sky[1],ch.sky[0],0.25+L*0.28);c.beginPath();c.moveTo(0,GY+6);let x=0,y=GY-150+L*45;c.lineTo(0,y);
    while(x<fw){x+=40+r()*90;y=GY-(150-L*45)+(r()-0.5)*(90-L*22);c.lineTo(x,y);}c.lineTo(fw,GY+6);c.fill();}
  flat();
  c=near[1];const ink=hexMix(ch.sky[1],ch.sky[0],0.5);c.fillStyle=ink;c.strokeStyle=ink;c.lineCap='round';
  const base=GY+6;
  if(ch.kind==='torii'){for(let x=140;x<nw;x+=430+r()*120){const s=0.8+r()*0.5,w=120*s,h=190*s;c.fillRect(x,base-h,12*s,h);c.fillRect(x+w,base-h,12*s,h);c.fillRect(x-22*s,base-h-6*s,w+56*s,13*s);c.fillRect(x-8*s,base-h+30*s,w+28*s,9*s);
      c.beginPath();c.moveTo(x-34*s,base-h-6*s);c.quadraticCurveTo(x+w/2,base-h-2*s,x+w+46*s,base-h-6*s);c.lineTo(x+w+52*s,base-h-20*s);c.quadraticCurveTo(x+w/2,base-h-10*s,x-40*s,base-h-20*s);c.fill();}
    for(let x=0;x<nw;x+=7+r()*9){c.lineWidth=1.6;c.beginPath();c.moveTo(x,base);c.quadraticCurveTo(x+3,base-12-r()*14,x+6+r()*6,base-18-r()*22);c.stroke();}}
  else if(ch.kind==='bamboo'){for(let x=10;x<nw;x+=16+r()*46){const h=230+r()*200,w=4+r()*7,lean=(r()-0.5)*40;c.lineWidth=w;c.beginPath();c.moveTo(x,base);c.quadraticCurveTo(x+lean*0.3,base-h*0.5,x+lean,base-h);c.stroke();
      for(let j=0;j<5;j++){const yy=base-h*(0.55+r()*0.45),xx=x+lean*(1-(yy-(base-h))/h);c.lineWidth=2;c.beginPath();c.moveTo(xx,yy);c.quadraticCurveTo(xx+18,yy-8,xx+34+r()*20,yy+6);c.stroke();}}}
  else if(ch.kind==='masts'){for(let x=80;x<nw;x+=300+r()*200){const h=250+r()*120;c.fillRect(x,base-h,7,h);c.fillRect(x-60,base-h*0.75,127,5);c.fillRect(x-42,base-h*0.5,91,4);c.lineWidth=1.3;c.beginPath();c.moveTo(x+3,base-h);c.lineTo(x-90,base);c.moveTo(x+3,base-h);c.lineTo(x+100,base);c.stroke();
      c.beginPath();c.moveTo(x-110,base-34);c.quadraticCurveTo(x,base-10,x+120,base-40);c.lineTo(x+100,base);c.lineTo(x-90,base);c.fill();}
    for(let x=0;x<nw;x+=120){c.fillRect(x+r()*40,base-26,9,26);}}
  else if(ch.kind==='pagoda'){for(let x=200;x<nw;x+=520+r()*200){let y=base,w=170;for(let t=0;t<5;t++){const h=44;c.fillRect(x-w*0.32,y-h,w*0.64,h);c.beginPath();c.moveTo(x-w*0.62,y-h+4);c.quadraticCurveTo(x,y-h-10,x+w*0.62,y-h+4);c.lineTo(x+w*0.44,y-h-12);c.lineTo(x-w*0.44,y-h-12);c.fill();y-=h+10;w*=0.82;}c.fillRect(x-2,y-40,4,44);}
    for(let x=0;x<nw;x+=150+r()*160){const h=60+r()*70;c.beginPath();c.moveTo(x,base);c.lineTo(x+14,base-h);c.lineTo(x+28,base);c.fill();c.beginPath();c.arc(x+14,base-h,24+r()*14,0,7);c.fill();}}
  else if(ch.kind==='pillars'){for(let x=60;x<nw;x+=210){c.fillRect(x,base-330,34,330);c.fillRect(x-10,base-340,54,14);c.fillRect(x-8,base-16,50,16);}
    c.fillStyle=ch.acc;c.globalAlpha=0.75;for(let x=165;x<nw;x+=420){c.beginPath();c.moveTo(x-22,base-320);c.lineTo(x+22,base-320);c.lineTo(x+22,base-150);c.lineTo(x,base-170);c.lineTo(x-22,base-150);c.fill();}c.globalAlpha=1;}
  else{for(let x=40;x<nw;x+=240+r()*160){const h=140+r()*190,w=36+r()*20;c.beginPath();c.moveTo(x,base);c.lineTo(x+4,base-h);c.lineTo(x+w*0.4,base-h-18-r()*20);c.lineTo(x+w*0.7,base-h+10);c.lineTo(x+w,base-h*0.8);c.lineTo(x+w+5,base);c.fill();
      if(r()<0.6){c.lineWidth=16;c.beginPath();c.arc(x+w+70,base-h*0.72,72,Math.PI,Math.PI*1.75);c.stroke();}}}
  // the near layer gets its paper shadow as a whole, so overlapping shapes don't shade each other
  const N=mk(nw,GY+6);N[1].setTransform(1,0,0,1,0,0);N[1].shadowColor='rgba(0,0,0,0.5)';N[1].shadowBlur=14*K;N[1].shadowOffsetX=3*K;N[1].shadowOffsetY=-2*K;N[1].drawImage(near[0],0,0);near=N;
  screen=paperScreen();}
// the lit paper everything is played on: fibres in the sheet, brighter in the middle where the lamp stands, dark towards the edges
function paperScreen(){const m=mk(VW,540),c=m[1],r=rng(4711);
  let g=c.createRadialGradient(VW/2,250,60,VW/2,270,VW*0.62);g.addColorStop(0,'rgba(255,226,170,0.13)');g.addColorStop(0.5,'rgba(255,226,170,0)');g.addColorStop(1,'rgba(10,4,8,0.5)');c.fillStyle=g;c.fillRect(0,0,VW,540);
  c.lineWidth=0.7;c.lineCap='round';for(let i=0;i<VW*0.42;i++){const x=r()*VW,y=r()*540,a=r()*6.28,l=8+r()*26;c.strokeStyle=i%3?'rgba(255,244,220,0.10)':'rgba(20,8,10,0.13)';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*l*0.5+r()*8-4,y+Math.sin(a)*l*0.5+r()*8-4,x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke();}
  return m;}
// a paper lantern hanging from its top edge at (x,y)
function lantern(c,x,y,w,h,lit,glow){
  if(lit&&glow){const g=c.createRadialGradient(x,y+h/2,2,x,y+h/2,w*1.5);g.addColorStop(0,'rgba(255,190,90,'+0.5*glow+')');g.addColorStop(1,'rgba(255,160,60,0)');c.fillStyle=g;c.fillRect(x-w*1.5,y+h/2-w*1.5,w*3,w*3);}
  const b=c.createLinearGradient(x-w/2,0,x+w/2,0);if(lit){b.addColorStop(0,'#e8863a');b.addColorStop(0.5,'#ffe7b0');b.addColorStop(1,'#e8863a');}else{b.addColorStop(0,'#1c1418');b.addColorStop(0.5,'#3a2c30');b.addColorStop(1,'#1c1418');}
  c.fillStyle=b;c.beginPath();c.moveTo(x-w*0.3,y);c.bezierCurveTo(x-w*0.62,y+h*0.22,x-w*0.62,y+h*0.78,x-w*0.3,y+h);c.lineTo(x+w*0.3,y+h);c.bezierCurveTo(x+w*0.62,y+h*0.78,x+w*0.62,y+h*0.22,x+w*0.3,y);c.closePath();c.fill();
  c.strokeStyle='rgba(60,20,10,'+(lit?0.28:0.5)+')';c.lineWidth=Math.max(0.6,w*0.018);for(let i=1;i<5;i++){const yy=y+h*i/5,s=w*(0.3+0.24*Math.sin(Math.PI*i/5));c.beginPath();c.moveTo(x-s,yy);c.quadraticCurveTo(x,yy+h*0.035,x+s,yy);c.stroke();}
  c.fillStyle=INK;c.fillRect(x-w*0.33,y-h*0.08,w*0.66,h*0.11);c.fillRect(x-w*0.33,y+h*0.97,w*0.66,h*0.1);}
function resize(){cv=cv||document.getElementById('c');ctx=cv.getContext('2d');const w=window.innerWidth,h=window.innerHeight;
  const coarse=window.matchMedia&&matchMedia('(pointer:coarse)').matches,pr=Math.max(1,Math.min(window.devicePixelRatio||1,2,Math.max(1,(coarse?880:1440)/h)));
  cv.width=Math.round(w*pr);cv.height=Math.round(h*pr);K=cv.height/540;VW=cv.width/K;R.VW=VW;sceneKey='';
  OC=document.createElement('canvas');OC.width=Math.ceil(460*K*1.95);OC.height=Math.ceil(420*K*1.95);ocx=OC.getContext('2d');}
// ---------------- effects ----------------
const fx={fxs:[],sp:[],tx:[],shake:0,shd:0,flash:0,zp:0,acc:0,trail:[{pts:[]},{pts:[]}],ghost:[1,1],ann:null,cl:[],fi:[],hf:[0,0],hitT:-1,looks:null,ci:0,z:1,cx:800,lift:0,thr:[0,0]};
const mkFi=()=>({t:0,tv:0,h:0,hv:0,k:0,kv:0});fx.fi=[mkFi(),mkFi()];
function hexA(h,a){const n=parseInt(h.slice(1),16);return'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+a+')';}
function spark(x,y,ang,sp,l,col,w,g){fx.sp.push({x,y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,l,L:l,c:col,w:w||2.4,g:g===undefined?0.45:g});}
function dust(x,y,vx,vy,r,l){fx.sp.push({d:1,x,y,vx,vy,r,l,L:l});}
function event(e,s){const A=G.audio,L=fx.looks||[{},{}];
  if(e.k==='hit'){const di=e.i,ai=1-di,hv=e.fl&4,lk=L[ai]||{},mag=e.pj===4||e.pj===5,blunt=!mag&&e.pj!==1&&e.pj!==2&&(!e.w||lk.w==='fist'||lk.w==='staff'),X=e.x,Y=GY-e.y,dir=e.dir||1,s2=hv?1.6:1,fi=fx.fi[di];
    if(e.lv===2){fi.tv-=9*s2;fi.hv-=17*s2;}else if(e.lv===0){fi.kv+=12*s2;fi.tv+=5*s2;}else{fi.tv+=11*s2;fi.hv+=8*s2;}
    fx.hf[di]=1;fx.hitT=di;
    const mc=mag?'#ffb060':'#ffe6b0';
    fx.fxs.push({k:'bloom',x:X,y:Y,l:6,L:6,r:(hv?70:44)*(blunt?0.85:1),c:mc});
    if(blunt){fx.fxs.push({k:'ring',x:X,y:Y,l:13,L:13,r:7,v:hv?6.5:4.6,c:'#ffffff'});
      for(let i=0;i<(hv?11:7);i++)spark(X,Y,(dir>0?0:Math.PI)+(Math.random()-0.5)*2.4,7+Math.random()*(hv?12:8),9+Math.random()*6,'rgba(255,255,255,0.9)',1.8,0.05);
      for(let i=0;i<4;i++)dust(X,Y,dir*(1+Math.random()*2),-Math.random()*1.5,3+Math.random()*4,22);}
    else if(mag){for(let i=0;i<16;i++){const a=Math.random()*6.28;spark(X,Y,a,3+Math.random()*9,16+Math.random()*12,mc,3,0.12);}fx.fxs.push({k:'ring',x:X,y:Y,l:16,L:16,r:10,v:6,c:mc});}
    else{const tr=fx.trail[ai].pts;let ang=-0.55*dir;if(tr.length>1){const a=tr[tr.length-1],b=tr[tr.length-2];if(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])>2)ang=Math.atan2(a[1]-b[1],a[0]-b[0]);}
      fx.fxs.push({k:'slash',x:X,y:Y,a:ang,len:hv?160:110,l:12,L:12,w:hv?8:5.5});
      for(let i=0;i<(hv?18:11);i++){const a=(dir>0?0:Math.PI)+(Math.random()-0.5)*2.6;spark(X,Y,a,4+Math.random()*(hv?13:9),12+Math.random()*12,i%3?'#ffffff':'#ffd27a',2.4);}}
    if(e.thr)for(let i=0;i<16;i++)dust(X+(Math.random()-0.5)*80,GY,(Math.random()-0.5)*6,-Math.random()*2,6+Math.random()*8,34);
    if(e.kd)fx.fxs.push({k:'ring',x:X,y:Y,l:16,L:16,r:10,v:3.6,c:'#ffffff'});
    fx.shake=Math.max(fx.shake,hv?15:8);fx.shd=dir;fx.zp=Math.max(fx.zp,hv?0.05:0.025);
    for(const q of fx.tx)if(q.l>q.L-30)q.y-=16;
    fx.tx.push({x:X+dir*12+(Math.random()-0.5)*10,y:Y-26,s:String(e.d),l:42,L:42,c:'#ffffff',z:hv?26:20});
    const tg=(e.fl&1?['HEAD HIT']:[]).concat(e.fl&2?['COUNTER']:[]).concat(e.thr?['THROW']:[]);if(tg.length)fx.tx.push({x:X,y:Y-46,s:tg.join(' \u00b7 '),l:50,L:50,c:e.fl&2?EMBER:GOLD,z:14});
    if(e.fl&8){fx.fxs.push({k:'bolt',x:X,y:Y,l:12,L:12,seed:Math.random()*1e4});fx.flash=Math.max(fx.flash,0.35);A.sfx('thunder');fx.tx.push({x:X,y:Y-70,s:'THUNDER',l:50,L:50,c:'#ffe066',z:15});}
    if(e.fl&16){for(let i=0;i<14;i++)spark(X,Y,Math.random()*6.28,2+Math.random()*6,20,'#bff0ff',2.4,0.2);A.sfx('freeze');fx.tx.push({x:X,y:Y-70,s:'FROZEN',l:50,L:50,c:'#8fe3ff',z:15});}
    if(e.fl&32){for(let i=0;i<16;i++)spark(X,Y,(dir>0?0:Math.PI)+(Math.random()-0.5)*1.8,3+Math.random()*7,22,'#b0101a',2.8,0.35);fx.tx.push({x:X,y:Y-70,s:'BLEEDING',l:50,L:50,c:EMBER,z:15});}
    if(e.fl&64){const a=s&&s.p[ai];if(a)for(let i=0;i<12;i++){const tx=a.x-X,ty=(GY-a.y-90)-Y;spark(X,Y,Math.atan2(ty,tx)+(Math.random()-0.5)*0.8,4+Math.random()*4,Math.max(8,Math.hypot(tx,ty)/6),'#c04cff',2.4,0);}A.sfx('vamp');fx.tx.push({x:X,y:Y-70,s:'DRAINED',l:50,L:50,c:'#d58bff',z:15});}
    if(e.sp){fx.shake=Math.max(fx.shake,12);fx.zp=Math.max(fx.zp,0.04);}
    A.sfx(e.fl&1?'head':'hit',hv);}
  else if(e.k==='block'){const X=e.x,Y=GY-e.y;for(let i=0;i<7;i++)spark(X,Y,Math.random()*6.28,4+Math.random()*4,10,'#bfe6ff',2);fx.fxs.push({k:'ring',x:X,y:Y,l:9,L:9,r:10,v:3,c:'#9fd8ff'});fx.shake=Math.max(fx.shake,3);A.sfx('block');}
  else if(e.k==='crush'){const X=e.x,Y=GY-e.y;fx.tx.push({x:X,y:Y-52,s:'GUARD BREAK',l:62,L:62,c:'#9fd8ff',z:22});fx.fxs.push({k:'ring',x:X,y:Y,l:16,L:16,r:12,v:7,c:'#9fd8ff'});
    for(let i=0;i<14;i++)spark(X,Y,Math.random()*6.28,5+Math.random()*8,14,'#bfe6ff',2.4);fx.shake=12;fx.zp=Math.max(fx.zp,0.04);A.sfx('crush');}
  else if(e.k==='grab'){A.sfx('swing',0);}
  else if(e.k==='charge'){A.sfx('charge');}
  else if(e.k==='heavy'){A.sfx('swing',1);if(e.pw>=40){fx.zp=Math.max(fx.zp,0.03);const f=s&&s.p[e.i];if(f)for(let i=0;i<10;i++)spark(f.x,GY-f.y-90,Math.random()*6.28,2+Math.random()*5,18,'#7ad7ff',2.2,0);}}
  else if(e.k==='special'){A.sfx('special');fx.spb={n:e.n,i:e.i,l:80,L:80};fx.flash=0.5;fx.zp=Math.max(fx.zp,0.06);}
  else if(e.k==='wave'){A.sfx('swing',1);}
  else if(e.k==='bleed'){const f=s&&s.p[e.i];if(f){for(let i=0;i<5;i++)spark(f.x+(Math.random()-0.5)*20,GY-f.y-80-Math.random()*40,Math.PI/2+(Math.random()-0.5)*1.4,1+Math.random()*2,22,'#c0161c',2.6,0.3);fx.tx.push({x:f.x,y:GY-f.y-150,s:String(e.d),l:30,L:30,c:EMBER,z:16});}}
  else if(e.k==='swing')A.sfx('swing',e.hv);else if(e.k==='throw')A.sfx('throw');
  else if(e.k==='jump'||e.k==='dash'){A.sfx('jump');const f=s&&s.p[e.i];if(f)for(let i=0;i<4;i++)dust(f.x-f.face*(6+i*5),GY,-f.face*(0.5+Math.random()),-Math.random()*0.8,3+Math.random()*3,20);}
  else if(e.k==='land'){A.sfx('land');const f=s&&s.p[e.i];if(f)for(let i=0;i<6;i++)dust(f.x+(i-2.5)*7,GY,(i-2.5)*0.5,-Math.random()*0.6,3+Math.random()*3,18);}
  else if(e.k==='thud'){A.sfx('thud');fx.shake=Math.max(fx.shake,7);for(let i=0;i<14;i++)dust(e.x+(Math.random()-0.5)*70,GY,(Math.random()-0.5)*5,-Math.random()*1.6,5+Math.random()*7,30);}
  else if(e.k==='round'){fx.ann={s:'ROUND '+e.n,l:95,c:PAPER};A.sfx('clap');fx.ghost=[1,1];}
  else if(e.k==='fight'){fx.ann={s:'FIGHT',l:50,c:EMBER};A.sfx('swing',1);}
  else if(e.k==='ko'){fx.ann={s:e.w<0?'BOTH FALL':'LIGHTS OUT',l:150,c:EMBER};fx.flash=1;fx.shake=18;fx.zp=0.07;A.sfx('ko');}
  else if(e.k==='time'){fx.ann={s:'TIME',l:120,c:PAPER};A.sfx('gong');}
}
function drawFx(c,steps){
  for(let i=fx.fxs.length-1;i>=0;i--){const e=fx.fxs[i],a=Math.max(0,e.l/e.L);
    if(e.k==='bloom'){const r=e.r*(1.15-a*0.45),g=c.createRadialGradient(e.x,e.y,0,e.x,e.y,r);g.addColorStop(0,'rgba(255,255,255,'+0.95*a+')');g.addColorStop(0.28,hexA(e.c,0.55*a));g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(e.x-r,e.y-r,r*2,r*2);}
    else if(e.k==='ring'){const u=1-a,r=e.r+(1-(1-u)*(1-u))*e.v*e.L;c.strokeStyle=hexA(e.c,a*a*0.32);c.lineWidth=0.5+a*2;c.beginPath();c.arc(e.x,e.y,r,0,7);c.stroke();}
    else if(e.k==='bolt'){let r=e.seed;const rnd=()=>{r=(r*9301+49297)%233280;return r/233280;};c.strokeStyle='rgba(255,246,190,'+a+')';c.lineWidth=2+a*3;c.lineJoin='round';c.beginPath();let x=e.x+(rnd()-0.5)*60,y=e.y-420;c.moveTo(x,y);
      while(y<e.y){y+=24+rnd()*30;x+=(rnd()-0.5)*34;if(y>e.y){y=e.y;x=e.x;}c.lineTo(x,y);}c.stroke();c.strokeStyle='rgba(255,255,255,'+a+')';c.lineWidth=1;c.stroke();}
    else if(e.k==='slash'){const L=e.len*(0.55+0.45*Math.min(1,(1-a)*2.5)),w=e.w*Math.min(1,a*1.6);c.save();c.translate(e.x,e.y);c.rotate(e.a);
      c.fillStyle='rgba(255,255,255,'+Math.min(1,a*1.5)+')';c.beginPath();c.moveTo(-L/2,0);c.quadraticCurveTo(0,-w*2,L/2,0);c.quadraticCurveTo(0,-w*0.5,-L/2,0);c.fill();
      c.fillStyle='rgba(255,210,140,'+a*0.5+')';c.beginPath();c.moveTo(-L*0.4,2);c.quadraticCurveTo(0,-w*0.6,L*0.4,2);c.quadraticCurveTo(0,0,-L*0.4,2);c.fill();c.restore();}
    e.l-=steps;if(e.l<=0)fx.fxs.splice(i,1);}
  for(let i=fx.sp.length-1;i>=0;i--){const q=fx.sp[i];for(let n=0;n<steps;n++){q.x+=q.vx;q.y+=q.vy;if(q.d){q.vx*=0.92;q.vy*=0.92;q.r+=0.35;}else{q.vy+=q.g;q.vx*=0.9;q.vy*=0.9;}q.l--;}
    if(q.l<=0){fx.sp.splice(i,1);continue;}const a=q.l/q.L;
    if(q.d){c.fillStyle='rgba(225,212,190,'+(0.32*a)+')';c.beginPath();c.arc(q.x,q.y-q.r*0.5,q.r,0,7);c.fill();}
    else{c.strokeStyle=q.c;c.globalAlpha=Math.min(1,a*1.5);c.lineWidth=q.w;c.lineCap='round';c.beginPath();c.moveTo(q.x,q.y);c.lineTo(q.x-q.vx*1.8,q.y-q.vy*1.8);c.stroke();c.globalAlpha=1;}}
  for(let i=fx.tx.length-1;i>=0;i--){const q=fx.tx[i];q.y-=0.9*steps;q.l-=steps;if(q.l<=0){fx.tx.splice(i,1);continue;}
    const age=q.L-q.l,pop=age<7?1+0.7*(7-age)/7:1;c.globalAlpha=Math.min(1,q.l/14);label(c,q.s,q.x,q.y,q.z*pop,q.c);c.globalAlpha=1;}
}
function proj(c,q,look,cam,time){const x=q.x-cam,y=GY-q.y;
  if(q.k===6){const d=q.vx>0?1:-1;c.save();c.translate(x,y);c.scale(d,1);for(let j=3;j>=0;j--){c.fillStyle=j?'rgba(170,225,255,'+(0.16*(4-j))+')':'rgba(255,255,255,0.95)';c.beginPath();c.moveTo(-j*10,-46);c.quadraticCurveTo(34-j*10,0,-j*10,46);c.quadraticCurveTo(12-j*10,0,-j*10,-46);c.fill();}c.restore();return;}
  if(q.k===7){c.fillStyle=INK;for(let j=0;j<6;j++){const px=x-(q.vx>0?1:-1)*j*16,h=(26-j*4)*(0.7+0.3*Math.sin(time*30+j));c.beginPath();c.moveTo(px-7,GY+2);c.lineTo(px-1,GY-h);c.lineTo(px+2,GY-h*0.6);c.lineTo(px+7,GY+2);c.fill();}
    if(Math.random()<0.6)dust(x,GY,(Math.random()-0.5)*2,-Math.random()*1.5,4+Math.random()*4,22);return;}
}
function label(c,s,x,y,z,col,al,st){c.font='italic 900 '+z+'px '+FONT;c.textAlign=al||'center';c.lineJoin='round';if(st!==0){c.lineWidth=z*0.16;c.strokeStyle='rgba(0,0,0,0.75)';c.strokeText(s,x,y);}c.fillStyle=col;c.fillText(s,x,y);}
// view: {s,C,looks,names,time,ch,ctl,net,dt, solo, camL, zoom}
function draw(v){
  const c=ctx,s=v.s,t=v.time,ch0=v.ch;if(!c)return;if(sceneKey!==v.ch.n+VW+'/'+K)build(v.ch);
  fx.looks=v.looks;
  fx.acc+=v.dt===undefined?16.667:v.dt;let steps=Math.floor(fx.acc/16.667);fx.acc-=steps*16.667;if(steps>4){steps=4;fx.acc=0;}
  for(let n=0;n<steps;n++){for(let i=0;i<2;i++){const q=fx.fi[i];q.tv=(q.tv-q.t*0.22)*0.8;q.hv=(q.hv-q.h*0.22)*0.8;q.kv=(q.kv-q.k*0.22)*0.8;q.t+=q.tv;q.h+=q.hv;q.k+=q.kv;fx.hf[i]*=0.68;}
    fx.zp*=0.88;fx.shake*=0.86;fx.flash*=0.9;}
  const p=s.p;let Z,camL;
  if(v.camL!==undefined){Z=v.zoom||1;camL=v.camL;}
  else{const dist=Math.abs(p[0].x-p[1].x),zt=Math.max(1.15,VW/G.STW*1.01,Math.min(1.72,VW/(dist+300))),mid=(p[0].x+p[1].x)/2;
    if(!fx.ci){fx.z=zt;fx.cx=mid;fx.ci=1;}
    for(let n=0;n<steps;n++){fx.z+=(zt-fx.z)*0.05;fx.cx+=(mid-fx.cx)*0.14;}
    Z=fx.z*(1+fx.zp);const W=VW/Z;camL=fx.cx-W/2;
    for(const f of p){if((f.x-camL)*Z<60)camL=f.x-60/Z;if((f.x-camL)*Z>VW-60)camL=f.x-(VW-60)/Z;}
    camL=Math.max(0,Math.min(G.STW-W,camL));
    const lt=Math.max(0,Math.min(220,70+(Math.max(p[0].y,p[1].y)+178)*Z-GY));for(let n=0;n<steps;n++)fx.lift+=(lt-fx.lift)*0.12;}
  const GYs=GY+(v.camL!==undefined?0:fx.lift);
  let sx=0,sy=0;if(fx.shake>0.5){sx=(Math.random()-0.5)*fx.shake*0.6+fx.shd*fx.shake*0.35*Math.random();sy=(Math.random()-0.5)*fx.shake*0.5;}
  const W=VW/Z,cc=camL+W/2,frac=Math.max(0,Math.min(1,(cc-VW/2)/Math.max(1,G.STW-VW)));
  c.setTransform(K,0,0,K,sx*0.3*K,sy*0.3*K);const lf=GYs-GY;c.fillStyle=ch0.sky[0];c.fillRect(-20,-20,VW+40,lf*0.5+30);
  c.fillStyle=hexMix(ch0.sky[1],ch0.sky[0],0.81);c.fillRect(-20,GY,VW+40,140);   // below the far hills, seen when the camera lifts for a high jump
  c.drawImage(far[0],-frac*(far[2]-VW)-2,lf*0.35,far[2],GY+6);c.drawImage(near[0],-frac*(near[2]-VW)-2,lf*0.6,near[2],GY+6);
  const ch=v.ch,gg=c.createLinearGradient(0,GYs,0,540+lf);gg.addColorStop(0,ch.gnd[0]);gg.addColorStop(1,ch.gnd[1]);c.fillStyle=gg;c.fillRect(-20,GY+lf*0.6,VW+40,140+lf);
  c.drawImage(screen[0],0,0,VW,540);
  const KZ=K*Z,wt=()=>c.setTransform(KZ,0,0,KZ,(sx-camL*Z)*K,(GYs-GY*Z+sy)*K);wt();
  c.fillStyle='rgba(255,255,255,0.12)';c.fillRect(camL-20,GY,W+40,2/Z);
  c.fillStyle='rgba(0,0,0,0.12)';for(let i=0;i<16;i++){const y=GY+15+(i%4)*15,x=i*113+(i*577)%70,w=46+(i%3)*34;c.beginPath();c.moveTo(x-w,y);c.lineTo(x,y-1.6);c.lineTo(x+w,y);c.lineTo(x,y+1.6);c.fill();}
  for(let i=0;i<2;i++){if(v.solo&&i===1)continue;const f=p[i];c.fillStyle='rgba(0,0,0,0.42)';c.beginPath();c.ellipse(f.x,GY+3,Math.max(16,52-f.y*0.12),Math.max(3,8-f.y*0.03),0,0,7);c.fill();}
  if(fx.spb){c.setTransform(1,0,0,1,0,0);const a=Math.min(1,fx.spb.l/14,(fx.spb.L-fx.spb.l+1)/6);c.fillStyle='rgba(0,0,0,'+(0.55*a)+')';c.fillRect(0,0,cv.width,cv.height);wt();}
  // fighters: drawn as one flat silhouette each into an offscreen canvas (so a hit can flash the whole figure)
  const order=(p[1].st===ST.ATK&&p[0].st!==ST.ATK)?[0,1]:[1,0],ow=Math.ceil(460*KZ),oh=Math.ceil(420*KZ);
  for(const i of order){if(v.solo&&i===1)continue;const f=p[i];
    ocx.setTransform(1,0,0,1,0,0);ocx.clearRect(0,0,ow+2,oh+2);
    if(f.st===ST.CHARGE||(f.st===ST.SPEC&&f.t<10)){wt();const gold=f.fb||f.st===ST.SPEC,pw=f.st===ST.SPEC?1:Math.min(1,0.25+f.chg/60+f.t/90),cx=f.x,cy=GY-f.y-80,r=70+pw*70,g=c.createRadialGradient(cx,cy,10,cx,cy,r);
      g.addColorStop(0,gold?'rgba(255,214,110,'+(0.55*pw)+')':'rgba(110,200,255,'+(0.5*pw)+')');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(cx-r,cy-r,r*2,r*2);
      if(steps&&Math.random()<0.8){const a=Math.random()*6.28,rr=60+Math.random()*30;spark(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*1.3,a+Math.PI,2+pw*3,12,gold?GOLD:'#9fe0ff',2,0);}}
    const Rr=fighter(ocx,KZ,i,f,v.C[i],v.looks[i],t,steps);if(!v.solo)trailUpd(fx.trail[i],f,v.C[i],v.looks[i],Rr);
    ocx.setTransform(1,0,0,1,0,0);ocx.clearRect(0,(357+f.y)*KZ,ow+2,oh);   // hair and capes stop at the floor
    let dx=((f.x-230-camL)*Z+sx)*K,dy=(GYs-(f.y+350)*Z+sy)*K;if(s.hs>0&&fx.hitT===i)dx+=(Math.random()-0.5)*6*K;
    c.setTransform(1,0,0,1,0,0);c.drawImage(OC,0,0,ow,oh,dx,dy,ow,oh);
    if(f.fz>0){wt();const a=Math.min(1,f.fz/30);c.fillStyle='rgba(190,240,255,'+(0.45*a)+')';c.strokeStyle='rgba(255,255,255,'+(0.7*a)+')';c.lineWidth=1.2;
      for(let j=0;j<7;j++){const bx=f.x+(j-3)*13,h=24+((j*37)%5)*9;c.beginPath();c.moveTo(bx-7,GY-f.y);c.lineTo(bx-2,GY-f.y-h);c.lineTo(bx+3,GY-f.y-h*0.8);c.lineTo(bx+7,GY-f.y);c.closePath();c.fill();c.stroke();}}
    }
  wt();
  if(!v.solo){drawTrail(c,fx.trail[0]);drawTrail(c,fx.trail[1]);}
  for(const q of s.pr)proj(c,q,v.looks[q.o],0,t);
  drawFx(c,steps);
  c.setTransform(K,0,0,K,0,0);
  if(v.lit!==undefined){   // menus: a string of six lanterns, one lit for every land you have cleared
    const L=Math.min(VW*0.46,470),Y=k=>34+Math.sin(k*Math.PI)*34;c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(-10,30);for(let k=0;k<=1.001;k+=0.05)c.lineTo(k*L,Y(k));c.stroke();
    for(let i=0;i<6;i++){const k=(i+0.6)/6.4,a=Math.sin(t*1.1+i*0.9)*0.05;c.save();c.translate(k*L,Y(k));c.rotate(a);c.fillStyle=INK;c.fillRect(-0.8,0,1.6,9);lantern(c,0,10,32,36,i<v.lit,0.75+0.1*Math.sin(t*5+i*2));c.restore();}}
  if(v.solo)return;
  if(fx.flash>0.02){c.fillStyle='rgba(255,255,255,'+fx.flash*0.8+')';c.fillRect(0,0,VW,540);}
  // The lamp is turned up when a round opens.
  if(s.ph===0&&s.pt<34){c.fillStyle='rgba(6,3,5,'+(0.92*(1-s.pt/34))+')';c.fillRect(0,0,VW,540);}
  // HUD: a lantern in the middle holds the clock. A paper fuse runs out from it to each fighter's card and burns back towards the
  // lantern as they lose health. The blue bar sits under the fuse, and a small lantern is lit for every round won.
  const x0=74,x1=VW/2-46,bw=Math.min(430,x1-x0),by=24;
  for(let i=0;i<2;i++){const X=x=>i?VW-x:x,hp=Math.max(0,p[i].hp/v.C[i].hp);if(fx.ghost[i]<hp)fx.ghost[i]=hp;else fx.ghost[i]+=(hp-fx.ghost[i])*0.06;
    const far0=x1-bw,al=i?'right':'left';card(c,X(far0-32),14,v.looks[i],i);
    fuse(c,X,x1,far0,by,15,hp,fx.ghost[i],t);
    const en=Math.min(1,p[i].en/100),ew=bw*0.6;c.fillStyle='rgba(6,3,5,0.62)';c.fillRect(Math.min(X(x1),X(x1-ew)),by+20,ew,6);
    c.fillStyle=en>=1?(Math.sin(t*10)>0?PAPER:BLUE):BLUE;c.fillRect(Math.min(X(x1),X(x1-ew*en)),by+20,ew*en,6);
    if(en>=1)label(c,'HOLD HEAVY',X(x1-ew-8),by+27,11,BLUE,i?'left':'right',0);
    label(c,v.names[i],X(far0+2),by+50,16,PAPER,al);
    for(let k=0;k<(s.rt||2);k++)lantern(c,X(x1-10-k*20),by+33,13,14,s.w[i]>k,0.8);
    if(p[i].cb>1&&p[i].ct>0)label(c,p[i].cb+' HITS',X(far0+2),by+88,26,GOLD,al);}
  const low=s.tm<600;lantern(c,VW/2,12,74,58,true,0.55+0.12*Math.sin(t*7)+(low?0.3*Math.sin(t*14):0));
  label(c,String(Math.max(0,Math.ceil(s.tm/60))),VW/2,52,30,low?'#c4200c':'#2a0f0a','center',0);
  if(fx.spb){const b=fx.spb,a=Math.min(1,b.l/12),u=1-b.l/b.L,y=230;b.l-=steps;if(b.l<=0)fx.spb=null;
    c.globalAlpha=a;c.fillStyle='rgba(255,255,255,0.9)';c.beginPath();c.moveTo(-20,y+18);c.lineTo(VW*Math.min(1,u*5)+20,y+6);c.lineTo(VW*Math.min(1,u*5)+20,y+12);c.lineTo(-20,y+26);c.fill();
    label(c,b.n,b.i?VW*0.62:VW*0.38,y,48+Math.max(0,(0.15-u))*120,GOLD);c.globalAlpha=1;}
  if(v.net)label(c,v.net,VW/2,126,12,'rgba(255,255,255,0.75)','center',0);
  if(fx.ann){const a=fx.ann;a.l--;const k=Math.min(1,a.l/12),z=64+Math.max(0,(1-(a.t=(a.t||0)+1)/8))*60;c.globalAlpha=k;label(c,a.s,VW/2,250,z,a.c);c.globalAlpha=1;if(a.l<=0)fx.ann=null;}
  if(v.ctl)controls(c,v.ctl,p[v.me|0],v.C[v.me|0],t);
}
// health as a burning fuse: x1 is the end tied to the lantern, x0 the far end; X mirrors it for the right-hand fighter
function fuse(c,X,x1,x0,y,h,v,gh,t){const at=k=>x1-(x1-x0)*k,strip=(a,b,col,o)=>{c.fillStyle=col;c.beginPath();c.moveTo(X(at(a)),y+o);c.lineTo(X(at(b)),y+o+2);c.lineTo(X(at(b)+5),y+h-o-1);c.lineTo(X(at(a)),y+h-o);c.closePath();c.fill();};
  strip(0,1,'rgba(6,3,5,0.62)',-2);if(gh>v+0.002)strip(v,gh,EMBER,0);if(v<=0)return;strip(0,v,v<0.25?'#ff8a5c':PAPER,0);
  c.fillStyle='rgba(60,30,20,0.16)';for(let k=0.06;k<v;k+=0.06){const x=X(at(k));c.fillRect(x-0.7,y+1,1.4,h-2);}   // twists in the paper
  if(v<0.999){const x=X(at(v)),yy=y+h/2,r=13+2.5*Math.sin(t*23),g=c.createRadialGradient(x,yy,0,x,yy,r);g.addColorStop(0,'rgba(255,248,214,1)');g.addColorStop(0.3,'rgba(255,170,60,0.9)');g.addColorStop(1,'rgba(255,80,20,0)');c.fillStyle=g;c.fillRect(x-r,yy-r,r*2,r*2);}}
// the fighter's card: a lit slip of paper with their silhouette on it
function card(c,x,y,look,i){const w=48,h=58,P=()=>{c.beginPath();c.moveTo(x-w/2,y);c.lineTo(x+w/2-7,y);c.lineTo(x+w/2,y+7);c.lineTo(x+w/2,y+h);c.lineTo(x-w/2+7,y+h);c.lineTo(x-w/2,y+h-7);c.closePath();};
  c.save();P();const g=c.createRadialGradient(x,y+h*0.45,4,x,y+h*0.45,h*0.75);g.addColorStop(0,'#ffe9bd');g.addColorStop(1,'#d98f4e');c.fillStyle=g;c.fill();c.clip();
  c.translate(x+(i?3:-3),y+h*0.62);c.scale(i?-1.75:1.75,1.75);c.fillStyle=INK;c.strokeStyle=INK;setBody(look);poly(c,BD.bust,false);lim(c,[-2,14],[0,2],BD.neck);head(c,{hd:[0,-6],hu:[0,-1]},look||{},{t:0,h:0});c.restore();
  P();c.strokeStyle=i?BLUE:EMBER;c.lineWidth=2.5;c.stroke();}
function icon(c,id,full){c.strokeStyle=PAPER;c.fillStyle=PAPER;c.lineCap='round';c.lineJoin='round';
  if(id==='A'){c.lineWidth=5;c.beginPath();c.moveTo(-17,17);c.lineTo(17,-17);c.stroke();c.lineWidth=4;c.beginPath();c.moveTo(-18,4);c.lineTo(-4,18);c.stroke();}
  else if(id==='K'){c.lineWidth=6;c.beginPath();c.moveTo(-12,-14);c.lineTo(-6,6);c.lineTo(14,8);c.stroke();}
  else{   // Heavy: a fist driving through impact lines; a star when the special is ready
    if(full){c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?9:21;c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.fill();return;}
    c.beginPath();c.moveTo(-14,-9);c.lineTo(6,-9);c.quadraticCurveTo(13,-9,13,-2);c.lineTo(13,5);c.quadraticCurveTo(13,11,6,11);c.lineTo(-14,11);c.closePath();c.fill();
    c.lineWidth=3;for(const y of [-14,0,14]){c.beginPath();c.moveTo(18,y*0.8);c.lineTo(25,y*1.1);c.stroke();}}}
function ring(c,x,y,r,id,on,en,sc){
  const full=id==='H'&&en>=100;
  if(full){const g=c.createRadialGradient(x,y,r*0.6,x,y,r*1.6);g.addColorStop(0,'rgba(255,214,110,0.55)');g.addColorStop(1,'rgba(255,214,110,0)');c.fillStyle=g;c.fillRect(x-r*1.6,y-r*1.6,r*3.2,r*3.2);}
  c.fillStyle=on?'rgba(243,234,216,0.4)':'rgba(0,0,0,0.32)';c.strokeStyle=full?GOLD:'rgba(243,234,216,0.75)';c.lineWidth=2.5;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.stroke();
  if(id==='H'&&!full&&en>0){c.strokeStyle=BLUE;c.lineWidth=4;c.beginPath();c.arc(x,y,r-2,-1.57,-1.57+6.28*en/100);c.stroke();}
  c.save();c.translate(x,y);c.scale(sc,sc);c.globalAlpha=0.95;icon(c,id,full);c.restore();}
function controls(c,ct,f,cf,t){
  if(ct.mode!=='keys'){const L=ct.layout(VW);c.lineWidth=2;
    if(ct.joy){const j=ct.joy;c.fillStyle='rgba(243,234,216,0.10)';c.strokeStyle='rgba(243,234,216,0.35)';c.beginPath();c.arc(j.bx,j.by,58,0,7);c.fill();c.stroke();c.fillStyle='rgba(243,234,216,0.45)';c.beginPath();c.arc(j.x,j.y,26,0,7);c.fill();}
    else{c.strokeStyle='rgba(243,234,216,0.22)';c.beginPath();c.arc(L.joy[0],L.joy[1],58,0,7);c.stroke();c.fillStyle='rgba(243,234,216,0.16)';c.beginPath();c.arc(L.joy[0],L.joy[1],24,0,7);c.fill();}
    for(const b of L.btn)ring(c,b.x,b.y,b.r,b.id,!!ct.down[b.id],f.en,1);}
  else{const x=36,y=500;ring(c,x,y,20,'H',false,f.en,0.6);   // keyboard mode: only the Heavy key's bar/ready state is shown
    label(c,ct.keyLabel('H')+(f.en>=100?'  HOLD: SPECIAL':'  HEAVY'),x+28,y+6,15,f.en>=100?GOLD:'rgba(243,234,216,0.85)','left',0);
    label(c,ct.keyLabel('P')+'  PAUSE',VW-26,516,12,'rgba(243,234,216,0.55)','right',0);}
  c.fillStyle='rgba(0,0,0,0.3)';c.strokeStyle='rgba(243,234,216,0.6)';c.lineWidth=2;c.beginPath();c.arc(VW/2,94,15,0,7);c.fill();c.stroke();c.fillStyle=PAPER;c.fillRect(VW/2-6,87,4,14);c.fillRect(VW/2+2,87,4,14);
}
const R=G.R={resize,draw,lantern,event,fx,VW,poseFor,S,GY,reset(looks){fx.fxs.length=0;fx.sp.length=0;fx.tx.length=0;fx.shake=0;fx.flash=0;fx.zp=0;fx.ghost=[1,1];fx.ann=null;fx.lift=0;fx.thr=[0,0];
  fx.trail[0].pts.length=0;fx.trail[1].pts.length=0;fx.cl=[];fx.fi=[mkFi(),mkFi()];fx.hf=[0,0];fx.ci=0;fx.looks=looks||null;}};
})(window.G=window.G||{});
