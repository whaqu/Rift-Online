/* ================= 두 번째 섬 (b69) =================
   Opens after clearing the rift tower (75 floors): the tower's portal in the village then leads here.
   The island lives far to the west of the main world (ISLE.x), in the same Realtime channel, and is
   built lazily the first time the player arrives. Data (zones, coastline) is in 25_data.js. */

/* ---------- new monsters (appended to MDEF: the party snapshot sends types by index) ---------- */
function makeReefCrab(){
  const g=grp(),b=grp(0,0,0,g),sh=M(0xe8604a),dk=M(0xa83a2a),cl=M(0xff8a5a),wh=M(0xfff4e0),bl=M(0x15151c);
  const bd=SP(.85,sh,0,.78,0,b,10,8);bd.scale.set(1.3,.55,1.05);
  const cor=[M(0xff7ab8,{emissive:0xff4a9a,emissiveIntensity:.35}),M(0xffb04a,{emissive:0xff8a2a,emissiveIntensity:.3}),M(0xb07aff,{emissive:0x8a4aff,emissiveIntensity:.35})];
  for(let i=0;i<6;i++){const c=CY(.05,.09,.45+(i%3)*.18,cor[i%3],(i-2.5)*.24,1.25,-.15+(i%2)*.25,b,5);c.rotation.z=(i-2.5)*.22;SP(.08,cor[i%3],(i-2.5)*.24+Math.sin((i-2.5)*.22)*-.3,1.5+(i%3)*.09,-.15+(i%2)*.25,b,5,4)}
  for(const s of[-1,1]){CY(.03,.03,.32,sh,s*.25,1.02,.6,b,4);SP(.1,wh,s*.25,1.2,.6,b,6,5);SP(.05,bl,s*.25,1.22,.69,b,5,4)}
  const pin=[];for(const s of[-1,1]){const a=grp(s*.85,.78,.45,b);BX(.18,.18,.6,sh,s*.1,0,.3,a);const cw=SP(.36,cl,s*.12,.05,.82,a,8,6);cw.scale.set(1,.7,1.35);const f=CN(.11,.45,cl,s*.22,.1,1.2,a,4);f.rotation.x=Math.PI/2;pin.push(a)}
  const tail=grp(0,.9,-.7,b);SP(.22,cor[0],0,.1,0,tail,6,5);
  const gl=glow(0xff8a5a,1.6,.35);gl.position.set(0,1.3,0);b.add(gl);
  const legs=[];for(let i=0;i<3;i++)for(const s of[-1,1]){const l=grp(s*.85,.62,.25-i*.36,b);const c=CY(.05,.04,.9,dk,s*.36,-.2,0,l,4);c.rotation.z=s*.9;legs.push({g:l,s,i})}
  return fin({g,b,legs,tail,pin,gl,kind:'reefcrab'},8,.04,1.15);
}
function makeTideSprite(){
  const g=grp(),b=grp(0,.4,0,g),wa=M(0x4ad8ff,{transparent:true,opacity:.74,emissive:0x1a8ab0,emissiveIntensity:.6,roughness:.15}),fo=M(0xeaffff,{transparent:true,opacity:.88,emissive:0x8af0ff,emissiveIntensity:.5});
  const body=SP(.6,wa,0,.75,0,b,10,8);body.scale.set(1,1.45,1);const tail=CN(.45,1.3,wa,0,-.5,0,b,8);tail.rotation.x=Math.PI;
  for(let i=0;i<7;i++){const a=i/7*TAU,c=CN(.15,.65,fo,Math.cos(a)*.42,1.5,Math.sin(a)*.42,b,5);c.rotation.z=-Math.cos(a)*.7;c.rotation.x=Math.sin(a)*.7}
  const head=grp(0,1.6,0,b);SP(.34,wa,0,0,0,head,10,8);SP(.07,EM(0xffffff,1.8),-.12,.03,.28,head,5,4);SP(.07,EM(0xffffff,1.8),.12,.03,.28,head,5,4);
  const armL=grp(-.55,1.15,0,b),armR=grp(.55,1.15,0,b);for(const a of[armL,armR]){const c=CN(.12,1,wa,0,-.45,0,a,6);c.rotation.x=Math.PI;SP(.13,fo,0,-.95,0,a,6,5)}
  const gl=glow(0x5ef0ff,3.6,.45);gl.position.set(0,.9,0);b.add(gl);
  return fin({g,b,armL,armR,tail,head,gl,kind:'tidesprite'},4,.05,.8);
}
function makeMantis(){
  const o=makeHum({kind:'mantis',skin:0x7ad84a,cloth:0x3a8a2a,trim:0xc8ff6a,eye:0xffe04a,bulk:.85,head:'bare',weapon:'blades',glow:0xb8ff5a});
  const h=o.head,em=EM(0xffe04a,1.4);SP(.13,em,-.2,.06,.16,h,6,5);SP(.13,em,.2,.06,.16,h,6,5);
  for(const s of[-1,1]){const a=CY(.015,.02,.8,M(0x3a8a2a),s*.12,.55,-.05,h,4);a.rotation.z=-s*.5;a.rotation.x=-.3;const w=BX(.06,1.3,.5,M(0x9aff7a,{transparent:true,opacity:.55,emissive:0x4aa82a,emissiveIntensity:.4}),s*.3,1.4,-.35,o.b);w.rotation.z=s*.25}
  return o;
}
function makeSporecap(){
  const o=makeHum({kind:'sporecap',skin:0xf0e0c8,cloth:0xe8d8c0,trim:0xc86bff,eye:0xffe27a,bulk:1.05,head:'bare',skirt:true,weapon:'staff',glow:0xd07aff,sleeve:true});
  const cap=SP(.75,M(0xb03ae0,{emissive:0x6a1a9a,emissiveIntensity:.35}),0,.32,0,o.head,12,8);cap.scale.set(1,.55,1);
  const dot=M(0xfff4ff,{emissive:0xffffff,emissiveIntensity:.5});for(let i=0;i<7;i++){const a=i/7*TAU;SP(.1,dot,Math.cos(a)*.48,.48,Math.sin(a)*.48,o.head,5,4)}SP(.12,dot,0,.72,0,o.head,5,4);
  return o;
}
function makeKitsune(){
  const o=makeQuad({kind:'kitsune',body:0xfff0f4,dk:0xff9ac8,eye:0xff4a8a,ears:1,snout:0xffffff,len:1.5});
  const fur=[M(0xfff0f4),M(0xffb0d8)],fire=EM(0xff7ad8,1.5);
  for(let i=0;i<8;i++){const a=(i-3.5)*.22,t=CN(.13,1.05,fur[i%2],Math.sin(a)*.25,.15+Math.abs(a)*.2,-.45,o.tail,5);t.rotation.x=-1.0-Math.abs(a)*.3;t.rotation.z=a;SP(.09,fire,Math.sin(a)*.6,.55+Math.abs(a)*.25,-.85,o.tail,5,4)}
  const gl=glow(0xff7ad8,2.4,.45);gl.position.set(0,.6,-.7);o.tail.add(gl);
  return o;
}
function makeBlossomGolem(){
  const g=grp(),b=grp(0,0,0,g),bark=M(0x6a4632),bk2=M(0x52362a),pk=M(0xffb0d4,{emissive:0xff7ab8,emissiveIntensity:.25}),pk2=M(0xff8ac0,{emissive:0xff5aa0,emissiveIntensity:.25}),cr=EM(0xff7ab8,1.2);
  const legL=grp(-.55,1.2,0,b),legR=grp(.55,1.2,0,b);for(const l of[legL,legR]){CY(.32,.42,1.2,bk2,0,-.6,0,l,7);for(let i=0;i<3;i++){const r=CY(.06,.1,.7,bk2,Math.cos(i*2.1)*.35,-1.1,Math.sin(i*2.1)*.35,l,4);r.rotation.z=Math.cos(i*2.1)*.7;r.rotation.x=-Math.sin(i*2.1)*.7}}
  const torso=grp(0,2.3,0,b);CY(.75,.95,1.9,bark,0,0,0,torso,9);SP(.38,cr,0,.15,.68,torso,8,6);const cg=glow(0xff7ab8,2.6,.8);cg.position.set(0,.15,.9);torso.add(cg);
  const head=grp(0,3.55,0,b);CY(.42,.6,.8,bark,0,0,0,head,8);BX(.55,.1,.08,EM(0xffe0f0,1.6),0,.05,.52,head);
  for(let i=0;i<9;i++){const a=i/9*TAU,s=SP(.45+(i%3)*.12,i%2?pk:pk2,Math.cos(a)*.75,.55+(i%2)*.25,Math.sin(a)*.75,head,8,6);s.scale.y=.8}SP(.6,pk,0,.95,0,head,9,7);
  const armL=grp(-1.15,2.9,0,b),armR=grp(1.15,2.9,0,b);
  for(const a of[armL,armR]){CY(.28,.32,1.6,bark,0,-.8,0,a,7);SP(.5,bk2,0,-1.75,0,a,7,6);SP(.4,pk,0,.2,0,a,7,6)}
  return fin({g,b,legL,legR,armL,armR,torso,head,core:cg,kind:'blossomgolem'},10,.1,1.7);
}
function makeMoonStag(){
  const o=makeQuad({kind:'moonstag',body:0xdfe8ff,dk:0x7a8ac8,eye:0x8ae0ff,snout:0xf4f8ff,len:1.8});
  const an=EM(0x9ae8ff,.9);
  for(const s of[-1,1]){const base=limbGeo(s*.2,.35,0,s*.55,1.25,-.15,.06,.04,5);mesh(base,an,0,0,0,o.head);
    for(let k=0;k<3;k++){const y=.6+k*.25,x=s*(.3+k*.08);mesh(limbGeo(x,y,-.05,x+s*.3,y+.4,.15-k*.1,.035,.02,4),an,0,0,0,o.head)}}
  const moon=mesh(new THREE.TorusGeometry(.32,.07,6,16,Math.PI*1.3),EM(0xe8f4ff,1.4),0,1.05,.86,o.b);moon.rotation.z=.6;
  const gl=glow(0x8ae0ff,3,.5);gl.position.set(0,1.6,.6);o.b.add(gl);
  return o;
}
function makeLakeWitch(){
  const o=makeHum({kind:'lakewitch',skin:0xe8f0ff,cloth:0x3a4aa0,trim:0x8ae0ff,eye:0x8ae0ff,bulk:.9,head:'hood',noLegs:true,skirt:true,weapon:'staff',glow:0x8ae0ff,wings:0x9ad8ff,halo:true,sleeve:true});
  const m=mesh(new THREE.TorusGeometry(.22,.05,6,14,Math.PI*1.4),EM(0xe8f4ff,1.6),0,.6,.1,o.armR);m.rotation.z=-.8;
  return o;
}
function makeDrake(){
  const g=grp(),b=grp(0,.2,0,g),sc=M(0x8a2a1a),bel=M(0xffb060),hn=M(0x2a1a14),mem=M(0xd8452a,{side:THREE.DoubleSide,emissive:0x8a1a0a,emissiveIntensity:.3});
  const body=SP(.5,sc,0,0,0,b,10,8);body.scale.set(.9,.8,1.6);const belly=SP(.3,bel,0,-.2,.25,b,8,6);belly.scale.set(1,.6,1.7);
  const head=grp(0,.35,.9,b);BX(.42,.34,.62,sc,0,0,.1,head);BX(.32,.12,.36,bel,0,-.15,.34,head);
  for(const s of[-1,1]){const h=CN(.06,.42,hn,s*.13,.22,-.14,head,4);h.rotation.x=-1.1;SP(.05,EM(0xffd24a,1.8),s*.15,.07,.32,head,5,4)}
  for(let i=0;i<4;i++){const t=SP(.26-i*.05,sc,0,-.02*i,-.85-i*.38,b,6,5);t.scale.set(1,.8,1.3)}{const tp=CN(.15,.36,hn,0,-.1,-2.45,b,4);tp.rotation.x=-Math.PI/2}
  for(let i=0;i<5;i++){const sp=CN(.07,.24,hn,0,.38-i*.02,.5-i*.38,b,4);sp.rotation.x=-.4}
  const wl=grp(-.35,.15,0,b),wr=grp(.35,.15,0,b);
  for(const[w,s]of[[wl,-1],[wr,1]]){BX(1.7,.08,.1,hn,s*.85,0,.25,w);for(let i=0;i<3;i++){const f=BX(.05,.05,1.15-i*.2,hn,s*(.55+i*.5),0,-.25,w);f.rotation.y=s*(.2+i*.15)}BX(1.8,.03,.95,mem,s*.9,0,-.2,w)}
  const gl=glow(0xff6a2a,2.8,.5);gl.position.set(0,-.2,.2);b.add(gl);
  return fin({g,b,wl,wr,head,gl,kind:'drake'},5,.05,.9);
}
function makeMagmaBrute(){
  const o=makeHum({kind:'magmabrute',skin:0x3a2420,cloth:0x2a1814,trim:0xff5a1a,eye:0xffd24a,bulk:1.9,head:'bare',brow:true,sleeve:true,weapon:'club',glow:0xff6a2a});
  const lv=EM(0xff6a1a,1.4);for(let i=0;i<5;i++){const c=BX(.06,.5+i%2*.3,.05,lv,(i-2)*.22,1.25+(i%3)*.18,.4,o.b);c.rotation.z=(i-2)*.4}
  for(const s of[-1,1]){const r=OC(.38,M(0x2a1a16),s*.85,1.95,0,o.b);r.scale.set(1,.8,1);SP(.12,lv,s*.85,2.25,0,o.b,5,4)}
  return o;
}
function makeFrostKnight(){
  const o=makeHum({kind:'frostknight',skin:0xcfe8ff,cloth:0x2a4a7a,trim:0x9ae8ff,eye:0x7affea,bulk:1.5,head:'helm',weapon:'sword',shield:true,glow:0x7affea,sleeve:true});
  const ice=EM(0x9ae8ff,1.3),dk=M(0x3a5a8a,{metalness:.5,roughness:.3});
  for(const s of[-1,1]){const sp=CN(.16,1.1,ice,s*.78,2.05,0,o.b,4);sp.rotation.z=-s*.35;sp.scale.z=.5;const sp2=CN(.1,.7,ice,s*1.0,1.8,-.1,o.b,4);sp2.rotation.z=-s*.8;sp2.scale.z=.5}
  for(let i=0;i<3;i++){const c=CN(.07,.5+i*.12,ice,(i-1)*.14,2.55,-.05,o.b,4);c.rotation.z=(i-1)*.25}
  const gl=glow(0x7affea,3,.4);gl.position.set(0,1.3,.4);o.b.add(gl);
  return o;
}
function makeIceGolem(){
  const g=grp(),b=grp(0,0,0,g),ice=M(0xbfe8ff,{roughness:.2,metalness:.2,emissive:0x2a6aa0,emissiveIntensity:.35}),dk=M(0x3a5a8a,{roughness:.5}),cr=EM(0x7affea,1.5);
  const legL=grp(-.55,1.2,0,b),legR=grp(.55,1.2,0,b);for(const l of[legL,legR]){CY(.34,.44,1.2,dk,0,-.6,0,l,7);for(let i=0;i<3;i++){const r=CN(.12,.5,ice,Math.cos(i*2.1)*.38,-1.15,Math.sin(i*2.1)*.38,l,4);r.rotation.x=Math.PI}}
  const torso=grp(0,2.3,0,b);CY(.8,1,1.9,ice,0,0,0,torso,6);OC(.46,cr,0,.15,.72,torso);const cg=glow(0x7affea,2.8,.8);cg.position.set(0,.15,.95);torso.add(cg);
  for(let i=0;i<7;i++){const a=i/7*TAU,s=CN(.18,.9+(i%3)*.35,ice,Math.cos(a)*.7,.95,Math.sin(a)*.7-.1,torso,4);s.rotation.set(Math.sin(a)*.5,0,-Math.cos(a)*.5)}
  const head=grp(0,3.55,0,b);OC(.55,ice,0,0,0,head).scale.set(1,1.15,1);BX(.7,.1,.08,cr,0,.05,.5,head);for(let i=0;i<5;i++){const c=CN(.08,.6+(i%2)*.3,cr,(i-2)*.2,.75,0,head,4);c.rotation.z=(i-2)*.22}
  const armL=grp(-1.2,2.9,0,b),armR=grp(1.2,2.9,0,b);
  for(const a of[armL,armR]){CY(.3,.36,1.6,dk,0,-.8,0,a,7);OC(.52,ice,0,-1.8,0,a);for(let i=0;i<3;i++){const c=CN(.1,.55,cr,(i-1)*.22,-2.25,0,a,4);c.rotation.x=Math.PI}OC(.42,ice,0,.2,0,a)}
  return fin({g,b,legL,legR,armL,armR,torso,head,core:cg,kind:'icegolem'},10,.1,1.7);
}
function makeAuroraRay(){
  const g=grp(),b=grp(0,0,0,g),sk=M(0x2a4a8a,{roughness:.4,emissive:0x1a3a7a,emissiveIntensity:.35,side:THREE.DoubleSide}),bel=M(0xcff8ff,{emissive:0x7affea,emissiveIntensity:.5}),glw=EM(0x7affea,1.6),vio=EM(0xb88aff,1.5);
  const body=SP(.55,sk,0,0,0,b,10,8);body.scale.set(1,.55,1.8);const belly=SP(.38,bel,0,-.12,.15,b,8,6);belly.scale.set(1,.4,1.8);
  const head=grp(0,.05,1.0,b);SP(.3,sk,0,0,.15,head,8,6);for(const s of[-1,1]){SP(.06,EM(0xffffff,2),s*.17,.08,.35,head,5,4);const h=CN(.07,.5,vio,s*.2,.2,.1,head,4);h.rotation.set(-1.0,0,-s*.35)}
  const wl=grp(-.45,0,0,b),wr=grp(.45,0,0,b);
  for(const[w,s]of[[wl,-1],[wr,1]]){const p=BX(2.3,.06,1.9,sk,s*1.15,0,0,w);p.rotation.z=s*.05;for(let i=0;i<4;i++){const f=BX(2-i*.35,.03,.12,i%2?vio:glw,s*(1.0-i*.08),.04,-.55+i*.38,w)}const tip=CN(.2,.9,glw,s*2.3,0,-.1,w,4);tip.rotation.z=-s*Math.PI/2}
  for(let i=0;i<6;i++){const t=SP(.16-i*.02,sk,0,-.02*i,-1.0-i*.42,b,5,4);t.scale.set(1,.6,1.3)}
  const tl=CN(.05,.6,glw,0,-.1,-3.7,b,4);tl.rotation.x=-Math.PI/2;
  const gl=glow(0x7affea,3.4,.5);gl.position.set(0,-.1,.2);b.add(gl);
  return fin({g,b,wl,wr,head,gl,kind:'auroraray'},5,.05,.9);
}
{
  const ch=(min,max,tel,dur,sp,rec,cd)=>({min,max,tel,dur,sp,rec,cd});
  const NEW={
    reefcrab:{n:'산호 집게게',hpM:2.2,spd:3.6,r:1.1,dmgM:1.3,mk:makeReefCrab,ai:'scorpion',at:'scorpion',col:0xff7a5a,mat:'chitin',snd:'hiss'},
    tidesprite:{n:'파도 정령',hpM:1.1,spd:3.4,r:.8,dmgM:1.2,mk:makeTideSprite,fly:1,ai:'wraith',at:'wraith',col:0x5ef0ff,mat:'ghost',snd:'chime',cast:{kind:'fan',lo:7,hi:12,col:0x5ef0ff,cd:[2,3],wind:.55}},
    mantis:{n:'밀림 사마귀',hpM:1.4,spd:4.8,r:.8,dmgM:1.5,mk:makeMantis,scale:1.05,ai:'phantom',at:'phantom',col:0x9aff5a,mat:'chitin',snd:'whoosh'},
    sporecap:{n:'독버섯 요정',hpM:1.3,spd:3,r:.85,dmgM:1.2,mk:makeSporecap,ai:'icewitch',at:'icewitch',col:0xd07aff,mat:'flesh',snd:'chime',cast:{kind:'nova',lo:6,hi:11,col:0xc86bff,cd:[2.8,3.8],wind:.8}},
    kitsune:{n:'구미호',hpM:1.3,spd:6,r:.8,dmgM:1.3,mk:makeKitsune,contact:true,ai:'frostwolf',at:'frostwolf',col:0xffb0d8,mat:'flesh',snd:'howl',ch:ch(3,11,.4,.5,3.4,.6,[1.8,2.8]),pack:[2,3]},
    blossomgolem:{n:'벚꽃 수호목',hpM:3,spd:2.6,r:1.4,dmgM:1.5,mk:makeBlossomGolem,scale:.62,contact:true,ai:'golem',at:'golem',col:0xff9ad0,mat:'stone'},
    moonstag:{n:'달빛 사슴',hpM:1.8,spd:4.6,r:1,dmgM:1.4,mk:makeMoonStag,contact:true,ai:'boar',at:'boar',col:0xbfe0ff,mat:'flesh',snd:'growl',ch:ch(4,13,.5,.6,4,.7,[2.2,3.4])},
    lakewitch:{n:'호수의 무녀',hpM:1.2,spd:3.3,r:.8,dmgM:1.4,mk:makeLakeWitch,fly:.9,scale:1.1,ai:'seraph',at:'seraph',col:0x8ae0ff,mat:'holy',snd:'chime',cast:{kind:'rain',lo:8,hi:14,col:0x8ae0ff,cd:[2.8,3.8],wind:.85}},
    drake:{n:'화산 비룡',hpM:1.6,spd:5.4,r:1,dmgM:1.5,mk:makeDrake,fly:2,ai:'stormhawk',at:'stormhawk',col:0xff6a2a,mat:'flesh',snd:'screech',cast:{kind:'strike',lo:8,hi:15,col:0xff6a2a,cd:[2.2,3.2],wind:.5}},
    magmabrute:{n:'용암 거한',hpM:3.2,spd:2.8,r:1.3,dmgM:1.7,mk:makeMagmaBrute,scale:.8,ai:'yeti',at:'yeti',col:0xff5a1a,mat:'stone',snd:'growl'},
    frostknight:{n:'서리 기사',hpM:2.6,spd:3.4,r:1,dmgM:1.8,mk:makeFrostKnight,scale:1.12,ai:'abyssknight',at:'abyssknight',col:0x7affea,mat:'metal',snd:'clank'},
    auroraray:{n:'극광 가오리',hpM:1.5,spd:5.2,r:1.1,dmgM:1.6,mk:makeAuroraRay,fly:2.4,ai:'stormhawk',at:'stormhawk',col:0xb88aff,mat:'flesh',snd:'screech',cast:{kind:'strike',lo:8,hi:16,col:0x7affea,cd:[2,3],wind:.5}},
    icegolem:{n:'빙하 거신',hpM:3.6,spd:2.6,r:1.5,dmgM:1.9,mk:makeIceGolem,scale:.66,contact:true,ai:'golem',at:'golem',col:0x9ae8ff,mat:'stone'}
  };
  for(const k in NEW){MDEF[k]=NEW[k];MTYPES.push(k)}
  /* atmosphere, ambience, music and drifting particles for zones 11..15 */
  ATMO[11]={bg:0x86c4e2,sky:0xd4eeff,gr:0x5a7a62,hi:.88,sun:.9,sc:0xfff4dc,rc:0x7ae0ff,ri:.45,fd:.0040};
  ATMO[12]={bg:0x4a7a5a,sky:0xb8e8c0,gr:0x2a4a2a,hi:.92,sun:.8,sc:0xe8ffd0,rc:0x9aff7a,ri:.5,fd:.0066};
  ATMO[13]={bg:0xe0aec8,sky:0xffe0ee,gr:0x5a6458,hi:.88,sun:.88,sc:0xfff0f0,rc:0xff9ad0,ri:.5,fd:.0048};
  ATMO[14]={bg:0x1e2a5a,sky:0x8aa8ff,gr:0x141a3a,hi:.86,sun:.56,sc:0xc8d8ff,rc:0x8ae0ff,ri:.75,fd:.0058};
  ATMO[16]={bg:0x0e1a3a,sky:0x6aa8ff,gr:0x0a1430,hi:.9,sun:.5,sc:0xb8e8ff,rc:0x7affea,ri:.9,fd:.0052};
  ATMO[15]={bg:0x5a2418,sky:0xff9a6a,gr:0x2a100a,hi:.86,sun:.76,sc:0xffb080,rc:0xff5a2a,ri:.7,fd:.0070};
  ZAMB[11]={f:600,q:.4,g:.07,t:'lowpass'};ZAMB[12]={f:1300,q:1.2,g:.04,t:'bandpass'};ZAMB[13]={f:900,q:.5,g:.03,t:'bandpass'};ZAMB[14]={f:2000,q:.8,g:.025,t:'highpass'};ZAMB[15]={f:150,q:.9,g:.08,t:'lowpass'};ZAMB[16]={f:2600,q:1.4,g:.03,t:'highpass'};
  while(ZMUS.length<11)ZMUS.push(ZMUS[ZMUS.length-1]);
  ZMUS[11]={b:196,w:'sine',s:[0,2,4,7,9],oc:[2,4],r:.55};ZMUS[12]={b:164.8,w:'triangle',s:[0,3,5,7,10],oc:[2,4],r:.6};ZMUS[13]={b:220,w:'sine',s:[0,2,5,7,9],oc:[2,4,4],r:.45};
  ZMUS[14]={b:174.6,w:'sine',s:[0,2,3,7,8],oc:[2,4],r:.4};ZMUS[15]={b:110,w:'sawtooth',s:[0,1,5,7,8],oc:[1,2],r:.55};ZMUS[16]={b:196,w:'sine',s:[0,2,4,6,9],oc:[2,4,4],r:.35};
  while(AMB.length<11)AMB.push(AMB[0]);
  AMB[11]={rate:7,cols:[0xffffff,0xbff4ff,0xfff4c8],vy:[.05,.3],sp:.8,y:[.3,3],life:[3,5]};
  AMB[12]={rate:12,cols:[0xd8ff6a,0x9aff5a,0xfff07a],vy:[-.1,.3],sp:.45,y:[.4,4],life:[3,5.5]};
  AMB[13]={rate:22,cols:[0xffb8d8,0xff9ac8,0xfff0f6],vy:[-.6,-.2],sp:.9,y:[2,7],life:[3.5,5.5]};
  AMB[14]={rate:12,cols:[0x9ae8ff,0xe8f4ff,0xb8a8ff],vy:[.1,.6],sp:.3,y:[.3,5],life:[3.5,6]};
  AMB[16]={rate:28,cols:[0xffffff,0xb8f4ff,0x7affea,0xc8a8ff],vy:[-.9,-.3],sp:.7,y:[2,9],life:[3.5,6]};
  AMB[15]={rate:22,cols:[0xff8a3a,0xffc060,0x5a4a46],vy:[1,3],sp:.8,y:[.2,1.5],life:[1.8,3.2]};
}

/* ---------- island state ---------- */
Object.assign(ISLE,{g:null,on:false,anim:null,mini:null,portal:null,ponds:[],wisps:[],pulse:[],npcs:[],smokeT:0});
const ISLE_COAST=[170,0,-165,-320,-470];
const isleTX=()=>ISLE.x+ISLE.T.x,isleTZ=()=>ISLE.z+ISLE.T.z;
const towerDone=()=>!!(SES&&SES.pf&&(SES.pf.twb||0)>=TOWER_MAX);

function isleReset(){
  if(ISLE.g){scene.remove(ISLE.g);try{clearGroup(ISLE.g)}catch(e){}}
  for(const n of ISLE.npcs){try{n.label.el.remove()}catch(e){}const i=WORLD.npcs.indexOf(n);if(i>=0)WORLD.npcs.splice(i,1)}
  for(let i=DGP.length-1;i>=0;i--)if(DGP[i].isle){try{DGP[i].label.remove()}catch(e){}DGP.splice(i,1)}
  Object.assign(ISLE,{g:null,on:false,anim:null,portal:null,beam:null,mill:null,ponds:[],wisps:[],pulse:[],npcs:[],cull:null});
}

/* ground: vertex colours per zone + the main world's procedural patterns, in island-local coordinates */
function isleGroundMat(){
  const m=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1,metalness:0});
  m.onBeforeCompile=sh=>{sh.uniforms.uTime=GRASS_U.uTime;sh.uniforms.uIC={value:new THREE.Vector2(ISLE.x,ISLE.z)};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aSand;varying float vSand;varying vec2 vIL;uniform vec2 uIC;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvSand=aSand;vIL=(modelMatrix*vec4(position,1.)).xz-uIC;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vSand;varying vec2 vIL;uniform float uTime;\n'+(balOn()?GD_COMMON.replace('for(int i=0;i<4;i++){s+=a*gn(p)','for(int i=0;i<3;i++){s+=a*gn(p)'):GD_COMMON))
      .replace('#include <color_fragment>','#include <color_fragment>\nvec3 gM=vec3(1.),gE=vec3(0.);{float s=vIL.y+25.*sin(vIL.x*.02)+15.*sin(vIL.x*.05+1.);int zi=s>170.?1:s>0.?2:s>-165.?1:s>-320.?7:3;if(vSand>.5)zi=8;gd(zi,vIL,uTime,gM,gE);}\ndiffuseColor.rgb*=gM;')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gE;');
  };
  return m;
}
function plazaTex(){
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),R=mulberry(11);
  g.fillStyle='#d9ccb0';g.fillRect(0,0,512,512);
  for(let j=0;j<16;j++)for(let i=0;i<16;i++){const v=R(),o=j%2?16:0;g.fillStyle='rgb('+(205+v*30|0)+','+(190+v*30|0)+','+(158+v*28|0)+')';g.fillRect(i*32+o+1,j*32+1,30,30);g.strokeStyle='rgba(90,70,40,.35)';g.strokeRect(i*32+o+1,j*32+1,30,30)}
  const cx=256,cy=256;g.fillStyle='#2aa8b8';for(let k=0;k<8;k++){const a=k*Math.PI/4;g.beginPath();g.moveTo(cx+Math.cos(a)*236,cy+Math.sin(a)*236);g.lineTo(cx+Math.cos(a+.18)*70,cy+Math.sin(a+.18)*70);g.lineTo(cx+Math.cos(a-.18)*70,cy+Math.sin(a-.18)*70);g.fill()}
  g.strokeStyle='#e0603f';g.lineWidth=10;g.beginPath();g.arc(cx,cy,242,0,Math.PI*2);g.stroke();g.beginPath();g.arc(cx,cy,64,0,Math.PI*2);g.stroke();
  const t=new THREE.CanvasTexture(c);return t;
}
function plankTex(){
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),R=mulberry(5);
  for(let i=0;i<8;i++){const y=i*32,v=R();g.fillStyle='rgb('+(150+v*40|0)+','+(106+v*30|0)+','+(68+v*20|0)+')';g.fillRect(0,y,256,32);
    g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,y+30,256,2);const off=R()*256;g.fillRect(off,y,2,32);g.fillRect((off+128)%256,y,2,32);
    for(let k=0;k<30;k++){g.fillStyle='rgba(60,35,15,'+(R()*.15).toFixed(3)+')';g.fillRect(R()*256,y+R()*30,20+R()*60,1)}
    g.fillStyle='rgba(40,30,25,.6)';for(const x of[off+6,off+134]){g.fillRect(x%256,y+8,2,2);g.fillRect(x%256,y+22,2,2)}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(5,5);return t;
}
/* curved palm: trunk rings + coconuts in one geometry, nine drooping fronds in another */
function palmGeo(){
  if(ISLE.pg)return ISLE.pg;
  const tr=[],lf=[];let x=0,y=0;
  for(let i=0;i<6;i++){const h=.95,a=.07*i,r=.22-i*.015;tr.push([new THREE.CylinderGeometry(r*.92,r,h,7),x+Math.sin(a)*h/2,y+Math.cos(a)*h/2,0,0,0,-a]);x+=Math.sin(a)*h;y+=Math.cos(a)*h;tr.push([new THREE.TorusGeometry(r*.95,.035,4,8),x,y,0,Math.PI/2,0,0])}
  for(let i=0;i<3;i++)tr.push([new THREE.SphereGeometry(.17,6,5),x+Math.cos(i*2.1)*.2,y-.15,Math.sin(i*2.1)*.2]);
  for(let i=0;i<9;i++)lf.push([frondSafe(2.9,.6,.45+(i%3)*.22,i/9*TAU+.2,x,y+.05,0)]);
  return ISLE.pg={T:mergeGeos(tr),L:mergeGeos(lf)};
}
function coralGeo(seed){
  const R=mulberry(seed),P=[];
  const br=(x,y,z,dx,dy,dz,r,d)=>{const L=.45+R()*.4,ex=x+dx*L,ey=y+dy*L,ez=z+dz*L;P.push([limbGeo(x,y,z,ex,ey,ez,r,r*.7,5)]);
    if(d>0){for(let k=0;k<2;k++){const a=R()*TAU;br(ex,ey,ez,dx*.6+Math.cos(a)*.5,dy*.8+.3,dz*.6+Math.sin(a)*.5,r*.72,d-1)}}else P.push([new THREE.SphereGeometry(r*1.5,5,4),ex,ey,ez])};
  for(let i=0;i<3;i++){const a=i/3*TAU+R();br(0,0,0,Math.cos(a)*.4,1,Math.sin(a)*.4,.13,2)}
  return mergeGeos(P);
}
function frondSafe(L,w,d,th,x,y,z){try{return frondGeo(L,w,d,th,x,y,z)}catch(e){return new THREE.ConeGeometry(w,L,4)}}
function fernGeo(){const P=[];for(let i=0;i<8;i++)P.push([frondSafe(2.3,.55,.85+(i%2)*.3,i/8*TAU,0,.1,0)]);return mergeGeos(P)}
/* large round things (volcano, lakes): a grid of circles, because obstacles are looked up per 8 m cell */
function bigObst(cx,cz,R,water){
  for(let r=R-4;r>2;r-=7){const n=Math.max(1,Math.ceil(TAU*r/6.5));for(let i=0;i<n;i++){const a=i/n*TAU,o=addObst(cx+Math.cos(a)*r,cz+Math.sin(a)*r,4.6);if(water)o.water=true}}
  const o=addObst(cx,cz,Math.min(R,4.6));if(water)o.water=true;
}

function isleBuild(){
  if(ISLE.g)isleReset();
  const G0=new THREE.Group();scene.add(G0);ISLE.g=G0;
  const X=ISLE.x,Z=ISLE.z,TX=isleTX(),TZ=isleTZ(),R=mulberry(77123),low=balOn(),q=low?.5:IS_TOUCH?.72:1,cnt=n=>Math.max(1,Math.round(n*q));
  const im=(geo,mat,n,sh)=>{const m=new THREE.InstancedMesh(geo,mat,Math.max(1,n));m.castShadow=sh!==false;m.receiveShadow=true;m.frustumCulled=false;G0.add(m);return m};
  const done=(m,k)=>{m.count=k;instDone(m)};
  const zoneOf=(lx,lz)=>isleZoneL(lx,lz).id;
  const onPathL=(lx,lz)=>Math.abs(lx)<4.2&&lz<ISLE.T.z;
  /* random free spot in a zone (world coords), or null */
  const spot=(zid,rad,minN,maxN)=>{const zn=ISLE_ZONES[zid-11];
    for(let t=0;t<30;t++){const lx=(R()*2-1)*ISLE.a*1.08,lz=zn.s1-30+R()*(zn.s0-zn.s1+60);
      if(zoneOf(lx,lz)!==zid||onPathL(lx,lz))continue;const n=isleN(lx,lz);if(n>(maxN||.9)||n<(minN||0))continue;
      const x=X+lx,z=Z+lz;if(isleTownD(x,z)<66)continue;if(blocked(x,z,rad))continue;return{x,z,lx,lz}}
    return null};
  const placeIn=(zid,n,rad,fn,minN,maxN)=>{let k=0;for(let i=0;i<n;i++){const s=spot(zid,rad,minN,maxN);if(!s)continue;fn(k,s.x,s.z,s);k++}return k};
  const pulse=(x,y,z,col,sz,op)=>{const g=glow(col,sz,op);g.position.set(x,y,z);G0.add(g);ISLE.pulse.push({s:g,b:op,ph:R()*6});return g};

  /* ---- ground: land at y=0, the sea floor sinks past the shore ---- */
  try{
    const W=ISLE.a*2.7,H=(ISLE.b+ISLE.bS)*1.28,geo=new THREE.PlaneGeometry(W,H,Math.round(W/(low?6:4.5)),Math.round(H/(low?6:4.5)));geo.rotateX(-Math.PI/2);geo.translate(0,0,(ISLE.b-ISLE.bS)*.64);
    const pos=geo.attributes.position,PA=pos.array,col=new Float32Array(pos.count*3),sand=new Float32Array(pos.count),cc=new THREE.Color(),c2=new THREE.Color();
    const ZC=[[0x4a8634,0x56923c],[0x2a6a2c,0x347a34],[0x3c8632,0x48943a],[0x3a4a78,0x46588a],[0x3a2a26,0x2a1e1c],[0xcfe8f4,0xe4f4fc]];
    for(let i=0;i<pos.count;i++){
      const lx=PA[i*3],lz=PA[i*3+2],n=isleN(lx,lz),s=isleS(lx,lz);
      const zi=s>170?0:s>0?1:s>-165?2:s>-320?3:s>-470?4:5,nn=Math.sin(lx*.11+Math.sin(lz*.13)*2)+Math.cos(lz*.09+Math.sin(lx*.17)*1.7)+Math.sin((lx+lz)*.31)*.4;
      cc.set(ZC[zi][0]);c2.set(ZC[zi][1]);cc.lerp(c2,clamp(nn*.5+.5,0,1));
      /* soft borders between zones */
      for(let b=0;b<5;b++){const d=s-ISLE_COAST[b];if(Math.abs(d)<16){const o=d>0?b+1:b;if(o!==zi){c2.set(ZC[o][0]);cc.lerp(c2,.5-Math.abs(d)/32)}}}
      if(zi===2&&Math.sin(lx*.05+Math.cos(lz*.04)*3)>.8){c2.set(0xd87aa8);cc.lerp(c2,.5)}   // petal carpets in the cherry valley
      let y=0,sd=0;
      if(n>.925){const k=clamp((n-.925)/.03,0,1);c2.set(0xd4b47c);cc.lerp(c2,k);sd=k>.5?1:0}
      if(n>.985){c2.set(0xb89a68);cc.lerp(c2,clamp((n-.985)/.02,0,1))}
      if(n>1){y=-Math.min(7,(n-1)*55);c2.set(n<1.06?0x5ad0d0:0x1a5a7a);cc.lerp(c2,clamp((n-1)/.04,0,1));if(n>1.06){c2.set(0x123a5a);cc.lerp(c2,clamp((n-1.06)/.1,0,1))}}
      PA[i*3+1]=y;const r=(R()-.5)*.07;col[i*3]=clamp(cc.r+r,0,1);col[i*3+1]=clamp(cc.g+r,0,1);col[i*3+2]=clamp(cc.b+r,0,1);sand[i]=sd;
    }
    geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setAttribute('aSand',new THREE.BufferAttribute(sand,1));pos.needsUpdate=true;if(geo.computeVertexNormals)geo.computeVertexNormals();geo.translate(X,0,Z);
    const gm=new THREE.Mesh(geo,isleGroundMat());gm.receiveShadow=true;G0.add(gm);
  }catch(e){console.error('isle ground',e)}
  /* ---- sea: one big translucent sheet over the sinking sand (shallows look turquoise) + a foam line ---- */
  {const sea=new THREE.Mesh(new THREE.PlaneGeometry(9000,9000),new THREE.MeshStandardMaterial({color:0x1670b0,transparent:true,opacity:.84,roughness:.45,metalness:.05,emissive:0x0a3c70,emissiveIntensity:.55,depthWrite:false}));
    sea.rotation.x=-Math.PI/2;sea.position.set(X,-.22,Z);sea.renderOrder=1;G0.add(sea);
    const N=240,P=[],I=[];for(let i=0;i<=N;i++){const th=i/N*TAU,k=Math.hypot(Math.cos(th)/ISLE.a,Math.sin(th)/(Math.sin(th)<0?ISLE.bS:ISLE.b)),rc=isleEdge(th)/k;for(const f of[.992,1.03]){P.push(X+Math.cos(th)*rc*f,-.12,Z+Math.sin(th)*rc*f)}if(i<N){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}}
    const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));if(fg.setIndex)fg.setIndex(I);
    const foam=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({color:0xeaffff,transparent:true,opacity:.4,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));foam.renderOrder=2;G0.add(foam);
    ISLE.sea=sea;ISLE.foam=foam;
    /* far rocky islets on the horizon */
    const rk=im(new THREE.DodecahedronGeometry(1,0),M(0xffffff,{roughness:1}),14,false);for(let i=0;i<14;i++){const a=i/14*TAU+R()*.3,r=900+R()*500,s=14+R()*30;instSet(rk,i,X+Math.cos(a)*r*.8,s*.15,Z+Math.sin(a)*r,s,s*(.5+R()*.6),s,R()*6,pick([0x4a5a50,0x5a6a5e,0x3e4a44]))}instDone(rk)}

  /* ---- 등대 마을: wooden deck, clam-shell fountain, lighthouse, tiki stalls, a pier ---- */
  try{
    const deck=new THREE.Mesh(new THREE.CircleGeometry(19,48),new THREE.MeshStandardMaterial({map:plazaTex(),roughness:.9}));deck.rotation.x=-Math.PI/2;deck.position.set(TX,.06,TZ);deck.receiveShadow=true;G0.add(deck);
    const rimR=new THREE.Mesh(new THREE.RingGeometry(19,19.9,48),new THREE.MeshStandardMaterial({color:0x6a4a2e,roughness:.9}));rimR.rotation.x=-Math.PI/2;rimR.position.set(TX,.08,TZ);G0.add(rimR);
    const safe=new THREE.Mesh(new THREE.RingGeometry(45.7,46,96),flatMat(0x5ef0d8,.35));safe.rotation.x=-Math.PI/2;safe.position.set(TX,.09,TZ);G0.add(safe);
    const town=grp(TX,0,TZ,G0),wood=M(0x7a5434),rope=M(0xd8c090),stone=M(0xd8ccb0,{roughness:.9}),pearl=EM(0xfff0f6,1.2),water=M(0x5ee0ff,{emissive:0x2aa0c0,emissiveIntensity:.5,transparent:true,opacity:.85});
    /* clam-shell fountain with a glowing pearl */
    CY(3,3.3,.8,stone,0,.4,0,town,18);CY(2.5,2.5,.5,water,0,.8,0,town,18);
    const shell=M(0xffd8e4,{roughness:.4,metalness:.15,side:THREE.DoubleSide});
    for(const s of[0,1]){const h=mesh(new THREE.SphereGeometry(1.8,16,8,0,Math.PI,0,Math.PI/2),shell,0,1.05,0,town);h.scale.set(1,.55,1);h.rotation.y=s*Math.PI;if(s){h.rotation.x=-1.1;h.position.set(0,1.1,-.5)}}
    SP(.65,pearl,0,1.6,.1,town,14,10);{const g=glow(0xffe8f4,5,.6);g.position.set(TX,1.7,TZ+.1);G0.add(g);ISLE.pulse.push({s:g,b:.55,ph:0})}
    addObst(TX,TZ,3.4);
    /* posts with string lights round the deck, gaps for the four ways out */
    const posts=[],bulbC=[0xffd27a,0xff9ac8,0x7ae8ff,0xb8ff7a];
    for(let i=0;i<24;i++){const a=i/24*TAU;if(Math.abs(Math.sin(a))<.08||Math.abs(Math.cos(a))<.08)continue;const x=Math.cos(a)*19.4,z=Math.sin(a)*19.4;CY(.12,.15,3.2,wood,x,1.6,z,town,6);posts.push([x,z]);addObst(TX+x,TZ+z,.35);
      if(i%3===0){SP(.22,EM(0xffb04a,1.6),x,3.35,z,town,6,5);const g=glow(0xffa040,2.8,.55);g.position.set(TX+x,3.35,TZ+z);G0.add(g)}}
    if(!low){const bm=im(new THREE.IcosahedronGeometry(.09,0),M(0xffffff,{emissive:0xffffff,emissiveIntensity:1}),posts.length*7,false);let k=0;
      for(let i=0;i<posts.length;i++){const a=posts[i],b=posts[(i+1)%posts.length];if(Math.hypot(a[0]-b[0],a[1]-b[1])>6)continue;
        for(let j=1;j<=6;j++){const t=j/7;instSet(bm,k++,TX+lerp(a[0],b[0],t),3.05-Math.sin(t*Math.PI)*.55,TZ+lerp(a[1],b[1],t),1,1,1,0,bulbC[(i+j)%4])}}done(bm,k)}
    /* tiki stalls */
    const thatch=M(0xc8a45a,{roughness:1}),cloth={shop:0x2aa8c8,smith:0xc8582a,auction:0x3ac08a};
    const stall=(kind,name,lx,lz,face)=>{const g=grp(TX+lx,0,TZ+lz,G0);g.rotation.y=face;
      for(const sx of[-2.3,2.3])for(const sz of[-1.3,1.3])CY(.13,.15,3,M(0x9a7a4a),sx,1.5,sz,g,6);
      const roof=CN(3.9,1.8,thatch,0,3.8,0,g,4);roof.rotation.y=Math.PI/4;roof.scale.set(1,1,.72);
      for(let i=0;i<8;i++){const f=CN(.25,.5,thatch,-2.6+i*.75,2.75,1.75,g,3);f.rotation.x=Math.PI}
      BX(4.4,.9,.8,M(0x7a5434),0,.75,1.0,g);BX(4.6,.12,1.0,M(cloth[kind]),0,1.26,1.0,g);
      if(kind==='shop'){for(let i=0;i<3;i++)SP(.22,EM([0xff7ab8,0x5ee7ff,0xffd24a][i],.8),-1+i,1.5,1.0,g,6,5)}
      if(kind==='smith'){BX(.9,.5,.6,M(0x3a3a44,{metalness:.6}),1.3,1.55,1.0,g);SP(.38,EM(0xff6a1a,1.4),-1.3,.6,-.5,g,6,5);const fl=glow(0xff7a2a,2.4,.6);fl.position.set(-1.3,1,-.5);g.add(fl)}
      if(kind==='auction'){BX(.9,1.1,.1,M(0xe6dcc0),-1.6,2,1.25,g);BX(.9,1.1,.1,M(0xe6dcc0),1.6,2,1.25,g)}
      const lan=SP(.2,EM(0xffb04a,1.5),2.3,2.7,1.5,g,6,5);
      const npc=makeNPC(kind);npc.g.position.set(TX+lx+Math.sin(face)*-.2,.3,TZ+lz+Math.cos(face)*-.2);npc.g.rotation.y=face;G0.add(npc.g);addObst(TX+lx,TZ+lz,2.5);
      const n={kind,name,x:TX+lx+Math.sin(face)*2.4,z:TZ+lz+Math.cos(face)*2.4,model:npc,label:makeLabel(name,'st'),isle:true};WORLD.npcs.push(n);ISLE.npcs.push(n)};
    stall('shop','섬 잡화점',-10,-7,.9);stall('smith','섬 대장간',10,-7,-.9);stall('auction','섬 경매장',-10,8,2.2);
    /* lighthouse on the shore rock, with a turning beam */
    {const lx=12,lz=16,g=grp(TX+lx,0,TZ+lz,G0),red=M(0xd8453a),wh=M(0xf4f0e8),dk=M(0x3a3a44,{metalness:.4});
      const rock=mesh(new THREE.DodecahedronGeometry(3.4,0),M(0x8a8a80,{roughness:1}),0,.6,0,g);rock.scale.set(1,.45,1);
      for(let i=0;i<6;i++)CY(1.55-i*.12,1.65-i*.12,1.9,i%2?wh:red,0,1.6+i*1.9,0,g,16);
      CY(1.3,1.3,.25,dk,0,13.1,0,g,16);for(let i=0;i<12;i++){const a=i/12*TAU;CY(.04,.04,1,dk,Math.cos(a)*1.25,13.7,Math.sin(a)*1.25,g,4)}
      CY(.85,.85,1.6,M(0xfff4c8,{emissive:0xffe08a,emissiveIntensity:1.2,transparent:true,opacity:.85}),0,14.1,0,g,12);CN(1.1,1.4,red,0,15.6,0,g,12);SP(.2,M(0xd8b24a,{metalness:.6}),0,16.4,0,g,6,5);
      const lamp=glow(0xfff0b0,9,.75);lamp.position.set(TX+lx,14.1,TZ+lz);G0.add(lamp);
      const piv=grp(TX+lx,14.1,TZ+lz,G0),bg=new THREE.ConeGeometry(4.5,70,18,1,true);bg.translate(0,-35,0);
      const beam=new THREE.Mesh(bg,new THREE.MeshBasicMaterial({color:0xfff2b0,transparent:true,opacity:.12,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));beam.rotation.z=Math.PI/2+.08;piv.add(beam);
      const b2=new THREE.Mesh(bg,beam.material);b2.rotation.z=-Math.PI/2-.08;piv.add(b2);ISLE.beam={piv,lamp};addObst(TX+lx,TZ+lz,3)}
    /* pier into the sea with two little boats */
    {const lx=-12,z0=TZ+20,len=150,pk=M(0x8a6440);const p=mesh(new THREE.BoxGeometry(3.2,.25,len),M(0x9a7450,{roughness:.9}),X+ISLE.T.x+lx,.25,z0+len/2,G0);p.receiveShadow=true;
      const pl=im(new THREE.CylinderGeometry(.16,.18,2.6,6),pk,Math.floor(len/6)*2);let k=0;for(let i=0;i<Math.floor(len/6);i++)for(const s of[-1.5,1.5])instSet(pl,k++,X+ISLE.T.x+lx+s,-1.05,z0+i*6+3,1,1,1,0);done(pl,k);
      for(const[bx,bz,ry,c]of[[lx-6,145,.3,0xd8453a],[lx+6,175,-.4,0x2aa8c8]]){const g=grp(X+ISLE.T.x+bx,-.05,TZ+bz,G0);g.rotation.y=ry;const h=mesh(new THREE.SphereGeometry(1.6,12,6,0,TAU,Math.PI/2,Math.PI/2),M(c,{side:THREE.DoubleSide}),0,.5,0,g);h.scale.set(.75,.55,1.9);BX(.08,3.6,.08,M(0x6a4a2e),0,2,0,g);const sail=BX(.04,2.6,1.6,M(0xfff4e0,{side:THREE.DoubleSide}),0,2.3,.85,g);sail.rotation.x=.05;ISLE.anim=ISLE.anim||[];ISLE.anim.push({g,ph:R()*6,y:-.05})}}
  }catch(e){console.error('isle town',e)}
  /* return portal (an arch of coral and shells), registered like a dungeon portal so E / the use button opens it */
  try{const px=TX,pz=TZ-15,g=grp(px,0,pz,G0),c1=M(0xff7ab8,{emissive:0xff4a9a,emissiveIntensity:.3}),c2=M(0xffb04a,{emissive:0xff8a2a,emissiveIntensity:.25});
    for(const s of[-1,1])for(let i=0;i<8;i++)SP(.5-i*.025,i%2?c1:c2,s*(2.4-Math.sin(i*.5)*.15),.4+i*.6,0,g,8,6);
    const arch=mesh(new THREE.TorusGeometry(2.4,.34,8,24,Math.PI),c1,0,4.6,0,g);arch.scale.y=.75;
    SP(.45,EM(0x5ef0d8,1.5),0,6.4,0,g,10,8);
    const veil=new THREE.MeshBasicMaterial({color:0x2ad8c8,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
    const disc=mesh(new THREE.CircleGeometry(2,28),veil,0,2.5,0,g),swirl=mesh(new THREE.RingGeometry(.8,1.6,6),veil,0,2.5,.05,g);disc.scale.y=1.2;
    const fl=new THREE.Mesh(new THREE.RingGeometry(2,2.3,32),new THREE.MeshBasicMaterial({color:0x5ef0d8}));fl.rotation.x=-Math.PI/2;fl.position.set(px,.1,pz);G0.add(fl);
    const halo=glow(0x5ef0d8,7,.45);halo.position.set(px,2.6,pz);G0.add(halo);
    for(const s of[-1,1])addObst(px+s*2.4,pz,.7).solid=true;
    const e={kind:'isle',isle:true,name:'리프트 귀환문',x:px,z:pz+1.5,g,disc,label:makeLabel('리프트 귀환문','st')};DGP.push(e);ISLE.portal={g,swirl,halo,disc}}
  catch(e){console.error('isle portal',e)}
  /* dungeon entrances on the island: a sea cave on the coral coast, a dragon nest at the foot of the volcano */
  try{
    const spots=ISLE_DG;
    for(const id of['coral','drake']){const[lx,lz]=spots[id];let x=X+lx,z=Z+lz;
      for(let i=0;i<40&&blocked(x,z,6);i++){x+=(i%2?1:-1)*(2+i*.6);z+=1.5}
      const face=id==='coral'?Math.PI*.75:0,e=dgMakePortal(id,{x,z},G0,face);if(e)e.isle=true}
  }catch(e){console.error('isle dungeons',e)}
  /* the path north through all five zones */
  try{const len=ISLE.T.z+300,geo=new THREE.PlaneGeometry(4.6,len);geo.rotateX(-Math.PI/2);const uv=geo.attributes.uv;if(uv&&uv.count){for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*len/9)}
    const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:pathTexture(),transparent:true,roughness:1,depthWrite:false}));m.position.set(X,.03,Z+ISLE.T.z-19-len/2+19);m.receiveShadow=true;m.renderOrder=-1;G0.add(m)}catch(e){}

  const grassG=TQ()?grassGeo(17,.85,.085,.42,11):grassGeoLow(12,.8,.1,.38,11),leafG=TQ()?grassGeo(8,.6,.34,1.05,23,{leaf:true}):grassGeoLow(7,.55,.3,.95,23),tallG=TQ()?grassGeo(14,1.3,.07,.32,37):grassGeoLow(12,1.2,.08,.3,37);
  const cover=(zid,n,geo,mat,cols,sc,weed)=>{n=cnt(n);const m=im(geo,mat,n,false);m.receiveShadow=true;const k=placeIn(zid,n,.05,(i,x,z)=>{const s=sc[0]+R()*sc[1];instSet(m,i,x,0,z,s,s*(.8+R()*.5),s,R()*6,cols[Math.floor(R()*cols.length)]);if(weed)regNode('weed',x,z,[[m,i]],null)});done(m,k);return m};
  try{isleVillage({G0,X,Z,TX,TZ,R,low,cnt,im,done,tallG,grassG,grassMat})}catch(e){console.error('isle village',e)}
  /* ---- 11 산호 해안: palms, coral, shells, tide pools ---- */
  try{
    const pg=palmGeo(),N=cnt(220),tr=im(pg.T,M(0x9a7a52,{roughness:.95}),N),lf=im(pg.L,M(0xffffff,{roughness:.8,side:THREE.DoubleSide}),N);
    const pc=[0x4caa52,0x5ab85a,0x3e9a48,0x6ac262];
    const k=placeIn(11,N,1.2,(i,x,z)=>{const s=.85+R()*.5,ry=R()*6;instSet(tr,i,x,0,z,s,s,s,ry);instSet(lf,i,x,0,z,s,s,s,ry,pc[Math.floor(R()*4)]);regNode('wood',x,z,[[tr,i],[lf,i]],addObst(x,z,.5*s+.2),s)},.0,.95);done(tr,k);done(lf,k);
    /* a ring of palms around the town too */
    const NT=cnt(26),t2=im(pg.T,M(0x9a7a52,{roughness:.95}),NT),l2=im(pg.L,M(0xffffff,{roughness:.8,side:THREE.DoubleSide}),NT);let k2=0;
    for(let i=0;i<NT;i++){const a=i/NT*TAU+R()*.15,r=23+R()*5,x=TX+Math.cos(a)*r,z=TZ+Math.sin(a)*r;if(Math.abs(Math.sin(a))<.12||Math.abs(Math.cos(a))<.12||blocked(x,z,1))continue;const s=.9+R()*.4,ry=R()*6;instSet(t2,k2,x,0,z,s,s,s,ry);instSet(l2,k2,x,0,z,s,s,s,ry,pc[k2%4]);addObst(x,z,.5);k2++}done(t2,k2);done(l2,k2);
    const cg=[coralGeo(3),coralGeo(9)],cc=[0xff7ab8,0xffb04a,0xb07aff,0xff5a6a,0x5ef0d8];
    for(const g of cg){const NC=cnt(55),cm=im(g,M(0xffffff,{emissive:0x401830,emissiveIntensity:.35,roughness:.6}),NC);const kc=placeIn(11,NC,1,(i,x,z)=>{const s=1+R()*1.3;instSet(cm,i,x,0,z,s,s,s,R()*6,pick(cc));addObst(x,z,.55*s);if(i%6===0)pulse(x,1.2*s,z,0xff9ad0,2.4*s,.3)},.6,.96);done(cm,kc)}
    const NS=cnt(160),shl=im(new THREE.ConeGeometry(.22,.35,7),M(0xffffff,{roughness:.5}),NS,false);const ks=placeIn(11,NS,.1,(i,x,z)=>{const s=.7+R()*.8;_dm.position.set(x,.08,z);_dm.rotation.set(Math.PI/2*.9,0,R()*TAU);_dm.scale.set(s,s,s);_dm.updateMatrix();shl.setMatrixAt(i,_dm.matrix);if(shl.setColorAt)shl.setColorAt(i,_cl.set(pick([0xffe8f0,0xffd0a8,0xf4f0ff,0xffb8c8])))},.8,.97);done(shl,ks);
    const NR=cnt(60),rk=im(new THREE.DodecahedronGeometry(1,0),M(0xffffff,{roughness:1}),NR);const kr=placeIn(11,NR,1.2,(i,x,z)=>{const s=.7+R()*1.4;instSet(rk,i,x,s*.4,z,s*1.3,s*.7,s,R()*6,pick([0xb8ac90,0xa89c84,0xc8bca0]));addObst(x,z,s*.9)},.0,.97);done(rk,kr);
    for(let i=0;i<cnt(9);i++){const s=spot(11,6,.3,.85);if(!s)continue;const r=3+R()*2.5,w=new THREE.Mesh(new THREE.CircleGeometry(r,22),M(0x4ae0f0,{transparent:true,opacity:.8,emissive:0x1a8ab0,emissiveIntensity:.6,roughness:.1}));w.rotation.x=-Math.PI/2;w.position.set(s.x,.07,s.z);G0.add(w);ISLE.ponds.push(w);
      const sh=new THREE.Mesh(new THREE.RingGeometry(r,r+.8,22),M(0xd8c89a,{roughness:1}));sh.rotation.x=-Math.PI/2;sh.position.set(s.x,.065,s.z);G0.add(sh);addObst(s.x,s.z,r+.3).water=true}
    cover(11,2600,tallG,grassMat(),[0x7aa04a,0x86ac52,0x6e9a46],[.7,.7],true);
    cover(11,2200,grassG,grassMat(),[0x6aa84a,0x7ab452,0x5e9a44],[.6,.8],true);
  }catch(e){console.error('isle z11',e)}
  /* ---- 12 반딧불 밀림: giant trees, ferns, glowing mushrooms, fireflies ---- */
  try{
    const N=cnt(240),tr=im(treeGeo('trunk'),M(0x5a3e2a,{roughness:.95,flatShading:false}),N),cn=im(treeGeo('round'),M(0xffffff,{roughness:.85,flatShading:false}),N);
    const k=placeIn(12,N,1.6,(i,x,z)=>{const s=1.4+R()*.8,ry=R()*6;instSet(tr,i,x,0,z,s,s*1.1,s,ry);instSet(cn,i,x,0,z,s,s*(.9+R()*.3),s,ry,pick([0x2e7a36,0x246a2e,0x3a8a3a,0x1e5e2a]));regNode('wood',x,z,[[tr,i],[cn,i]],addObst(x,z,.7*s+.2),s)});done(tr,k);done(cn,k);
    const NF=cnt(240),fn=im(fernGeo(),M(0xffffff,{roughness:.85,side:THREE.DoubleSide}),NF,false);const kf=placeIn(12,NF,.8,(i,x,z)=>{const s=.8+R()*.9;instSet(fn,i,x,0,z,s,s*.9,s,R()*6,pick([0x3a9a3a,0x4aaa44,0x2e8a36]))});done(fn,kf);
    const NM=cnt(130),cap=im(new THREE.SphereGeometry(.5,10,6,0,TAU,0,Math.PI/2),M(0xffffff,{emissive:0x3a2a8a,emissiveIntensity:.9,roughness:.5}),NM,false),stm=im(new THREE.CylinderGeometry(.1,.15,.7,6),M(0xe8e0d0),NM,false);
    const km=placeIn(12,NM,.6,(i,x,z)=>{const s=.7+R()*1.6,c=pick([0x7a8aff,0x5ef0d8,0xb07aff,0x9aff7a]);instSet(stm,i,x,.35*s,z,s,s,s,0);instSet(cap,i,x,.65*s,z,s,s*.8,s,0,c);if(i%4===0)pulse(x,.9*s,z,c,2.8*s,.4);addObst(x,z,.3*s)});done(cap,km);done(stm,km);
    for(let i=0;i<cnt(60);i++){const s=spot(12,0,0,.9);if(!s)continue;const g=glow(pick([0xd8ff6a,0xfff07a]),1.2,.7);g.position.set(s.x,1.5,s.z);G0.add(g);ISLE.wisps.push({s:g,x:s.x,z:s.z,ph:R()*6})}
    cover(12,2800,leafG,grassMat(),[0x2e7a2e,0x3a8a36,0x246a28],[.8,.9],true);
    cover(12,1800,tallG,grassMat(),[0x3a8a3a,0x2e7a30],[.8,.8],true);
  }catch(e){console.error('isle z12',e)}
  /* ---- 13 벚꽃 계곡: cherry trees, stone lanterns, red gates, flowers ---- */
  try{
    const N=cnt(260),tr=im(treeGeo('trunk'),M(0x4a3028,{roughness:.95,flatShading:false}),N),cn=im(treeGeo('round'),M(0xffffff,{roughness:.8,flatShading:false,emissive:0x3a1020,emissiveIntensity:.25}),N);
    const k=placeIn(13,N,1.3,(i,x,z)=>{const s=1+R()*.5,ry=R()*6;instSet(tr,i,x,0,z,s,s,s,ry);instSet(cn,i,x,0,z,s*1.1,s*(.85+R()*.25),s*1.1,ry,pick([0xff8ab8,0xf070a8,0xffa0c8,0xe86aa0]));regNode('wood',x,z,[[tr,i],[cn,i]],addObst(x,z,.6*s+.2),s)});done(tr,k);done(cn,k);
    const lanG=mergeGeos([[new THREE.BoxGeometry(.9,.25,.9),0,.12,0],[new THREE.CylinderGeometry(.16,.2,1,6),0,.75,0],[new THREE.BoxGeometry(.75,.12,.75),0,1.3,0],[new THREE.BoxGeometry(.62,.6,.62),0,1.66,0],[new THREE.ConeGeometry(.72,.55,4),0,2.22,0,0,Math.PI/4,0],[new THREE.SphereGeometry(.1,5,4),0,2.55,0]]);
    const NL=cnt(40),ln=im(lanG,M(0xb8b0a0,{roughness:.95}),NL),lb=im(new THREE.BoxGeometry(.4,.4,.64),M(0xffffff,{emissive:0xffb050,emissiveIntensity:1.4}),NL,false);
    const kl=placeIn(13,NL,.8,(i,x,z)=>{const ry=R()*6;instSet(ln,i,x,0,z,1,1,1,ry);instSet(lb,i,x,1.66,z,1,1,1,ry,0xffe0a0);if(i%2===0)pulse(x,1.7,z,0xffb050,3,.45);addObst(x,z,.55)});done(ln,kl);done(lb,kl);
    const red=M(0xd8352a,{roughness:.7}),blk=M(0x2a2228);
    for(const lz of[-20,-80,-140]){const g=grp(X,0,Z+lz,G0);for(const s of[-1,1]){CY(.28,.32,5.4,red,s*3.4,2.7,0,g,10);addObst(X+s*3.4,Z+lz,.45).solid=true}BX(9.2,.45,.6,blk,0,5.5,0,g);const t=BX(8.6,.3,.5,red,0,5.15,0,g);BX(7.4,.32,.4,red,0,4.3,0,g);BX(.35,.9,.3,red,0,4.75,0,g);const top=BX(10,.25,.8,blk,0,5.85,0,g);top.rotation.z=0}
    const NFl=cnt(1100),st=im(new THREE.CylinderGeometry(.025,.025,.42,3),M(0x3f7a38),NFl,false),hd=im(new THREE.IcosahedronGeometry(.17,0),M(0xffffff,{emissive:0x222222}),NFl,false);
    const kfl=placeIn(13,NFl,.05,(i,x,z)=>{const s=.8+R()*.6;instSet(st,i,x,.21*s,z,s,s,s,0);instSet(hd,i,x,.46*s,z,s,s,s,R()*6,pick([0xff9ac8,0xffffff,0xffd24a,0xffb8e0]))});done(st,kfl);done(hd,kfl);
    cover(13,3600,grassG,grassMat(),[0x5aa048,0x68ac50,0x4e9440],[.7,.8],true);
  }catch(e){console.error('isle z13',e)}
  /* ---- 14 달빛 수정 호수: lakes, moonstones, blue pines, bell flowers ---- */
  try{
    for(let i=0;i<cnt(7);i++){const s=spot(14,14,.1,.8);if(!s)continue;const r=9+R()*7;
      const w=new THREE.Mesh(new THREE.CircleGeometry(r,32),M(0x3a6aff,{transparent:true,opacity:.82,emissive:0x2a4ac0,emissiveIntensity:.7,roughness:.05,metalness:.3}));w.rotation.x=-Math.PI/2;w.position.set(s.x,.07,s.z);G0.add(w);ISLE.ponds.push(w);
      const sh=new THREE.Mesh(new THREE.RingGeometry(r,r+1.2,32),M(0x8a90b0,{roughness:1}));sh.rotation.x=-Math.PI/2;sh.position.set(s.x,.065,s.z);G0.add(sh);
      const g=glow(0x8ae0ff,r*2.4,.25);g.position.set(s.x,.6,s.z);G0.add(g);bigObst(s.x,s.z,r+.6,true);
      const lg=new THREE.CircleGeometry(.9,12),lm=M(0x4aaa6a,{side:THREE.DoubleSide});for(let j=0;j<4;j++){const p=new THREE.Mesh(lg,lm);const a=R()*TAU,rr=R()*r*.7;p.rotation.x=-Math.PI/2;p.position.set(s.x+Math.cos(a)*rr,.1,s.z+Math.sin(a)*rr);G0.add(p)}}
    const N=cnt(140),tr=im(treeGeo('ptrunk'),M(0x3a3448,{flatShading:false}),N),cn=im(treeGeo('pine'),TQ()?M(0xffffff,{roughness:.8,flatShading:false,vertexColors:true,side:THREE.DoubleSide}):M(0xffffff,{roughness:.85,flatShading:false}),N);
    const k=placeIn(14,N,1.2,(i,x,z)=>{const s=.9+R()*.7,ry=R()*6;instSet(tr,i,x,0,z,s,s,s,ry);instSet(cn,i,x,0,z,s,s,s,ry,pick(TQ()?[0x6a8adf,0x7a9ae8,0x5a7ad0]:[0x2a3a7a,0x34448a,0x22306a]));regNode('wood',x,z,[[tr,i],[cn,i]],addObst(x,z,.6*s+.2),s)});done(tr,k);done(cn,k);
    const NC=cnt(120),cr=im(new THREE.OctahedronGeometry(1,0),M(0xffffff,{emissive:0x4a6ad0,emissiveIntensity:.9,roughness:.2}),NC);
    const kc=placeIn(14,NC,1.1,(i,x,z)=>{const s=.8+R()*1.6,c=pick([0xe8f4ff,0x9ae8ff,0xb8a8ff]);instSet(cr,i,x,s*1.5,z,s*.55,s*1.7,s*.55,R()*6,c);if(i%4===0)pulse(x,s*1.5,z,c,s*4,.4);addObst(x,z,s*.6)});done(cr,kc);
    const NB=cnt(800),bl=im(new THREE.ConeGeometry(.12,.24,6,1,true),M(0xffffff,{emissive:0x2a4ac0,emissiveIntensity:.6,side:THREE.DoubleSide}),NB,false),bs=im(new THREE.CylinderGeometry(.02,.02,.5,3),M(0x4a7a8a),NB,false);
    const kb=placeIn(14,NB,.05,(i,x,z)=>{const s=.8+R()*.7;instSet(bs,i,x,.25*s,z,s,s,s,0);_dm.position.set(x,.52*s,z);_dm.rotation.set(Math.PI,0,0);_dm.scale.set(s,s,s);_dm.updateMatrix();bl.setMatrixAt(i,_dm.matrix);if(bl.setColorAt)bl.setColorAt(i,_cl.set(pick([0x5a9aff,0x8a7aff,0x6ad0ff])))});done(bl,kb);done(bs,kb);
    cover(14,2600,grassG,grassMat({emissive:0x101840,emissiveIntensity:.4}),[0x4a6aa8,0x5a7ab8,0x3a5a98],[.6,.9],true);
  }catch(e){console.error('isle z14',e)}
  /* ---- 15 용의 화산봉: the volcano, lava, obsidian, dragon bones ---- */
  try{
    const vx=X,vz=Z-405,vg=new THREE.CylinderGeometry(9,58,46,30,6,true),va=vg.attributes.position;
    if(va&&va.array){const A=va.array;for(let i=0;i<A.length;i+=3){const x=A[i],y=A[i+1],z=A[i+2],a=Math.atan2(z,x),k=1+.08*Math.sin(a*7+y*.2)+.05*Math.sin(a*13);if(y>-22.9){A[i]=x*k;A[i+2]=z*k}}va.needsUpdate=true}
    if(vg.computeVertexNormals)vg.computeVertexNormals();const vol=new THREE.Mesh(vg,M(0x2a1e1c,{roughness:1,flatShading:true}));vol.position.set(vx,23,vz);vol.castShadow=false;vol.receiveShadow=true;G0.add(vol);
    const crater=new THREE.Mesh(new THREE.CircleGeometry(9,24),M(0xff5a1a,{emissive:0xff4a0a,emissiveIntensity:1.6}));crater.rotation.x=-Math.PI/2;crater.position.set(vx,45.6,vz);G0.add(crater);
    const cgl=glow(0xff6a2a,40,.55);cgl.position.set(vx,48,vz);G0.add(cgl);ISLE.crater={g:cgl,x:vx,z:vz};
    for(let i=0;i<6;i++){const a=i/6*TAU+.3,g=grp(vx,0,vz,G0);g.rotation.y=-a;const st=BX(1.6,.2,36,M(0xff6a1a,{emissive:0xff4a0a,emissiveIntensity:1.3}),0,0,0,g);st.position.set(33.5,23.2,0);st.rotation.order='YXZ';st.rotation.set(Math.atan2(46,49),Math.PI/2,0)}
    bigObst(vx,vz,58);
    const NL=cnt(30);for(let i=0;i<NL;i++){const s=spot(15,3,0,.9);if(!s)continue;const r=2+R()*3.5,m=new THREE.Mesh(shared.discG,flatMat(0xff5a1a,.55));m.rotation.x=-Math.PI/2;m.position.set(s.x,.1,s.z);m.scale.set(r*1.6,r,r);m.rotation.z=R()*TAU;G0.add(m);const g=glow(0xff6a2a,r*2.6,.28);g.position.set(s.x,.8,s.z);G0.add(g);ISLE.pulse.push({s:g,b:.28,ph:R()*6})}
    const NO=cnt(140),sp=im(new THREE.ConeGeometry(1,1,5),M(0xffffff,{roughness:.3,metalness:.4}),NO);
    const ko=placeIn(15,NO,1.2,(i,x,z)=>{const s=.7+R()*1,h=2.5+R()*6;instSet(sp,i,x,h*.5,z,s,h,s,R()*6,pick([0x1c1418,0x2a1a1e,0x3a1c18]));addObst(x,z,.7*s+.2);if(i%5===0)pulse(x,h*.6,z,0xff5a1a,s*4,.35)});done(sp,ko);
    const bone=M(0xe8dcc0,{roughness:.8});
    for(let i=0;i<cnt(7);i++){const s=spot(15,7,0,.85);if(!s)continue;const g=grp(s.x,0,s.z,G0);g.rotation.y=R()*TAU;
      for(let j=0;j<6;j++){const rb=mesh(new THREE.TorusGeometry(2.4-j*.22,.16,5,10,Math.PI),bone,0,0,-3+j*1.2,g);rb.rotation.y=Math.PI/2;rb.rotation.z=0}
      CY(.22,.3,8,bone,0,.25,0,g,6).rotation.x=Math.PI/2;const sk=BX(1.2,.9,1.8,bone,0,.6,4.6,g);for(const t of[-1,1]){const h=CN(.18,1.2,bone,t*.45,1.3,4.2,g,5);h.rotation.x=-.6}addObst(s.x,s.z,3.2)}
    cover(15,1200,new THREE.ConeGeometry(.2,1.1,4),M(0xffffff,{roughness:1,emissive:0x401008,emissiveIntensity:.6}),[0x3a2220,0x4a2a24,0x2e1c1c],[.6,1.1],false);
  }catch(e){console.error('isle z15',e)}
  /* ---- 16 극광 빙하 해안: ice spires, frosted pines, frozen lakes, a leviathan skeleton, the aurora overhead ---- */
  try{
    const NS=cnt(190),sp=im(new THREE.OctahedronGeometry(1,0),M(0xffffff,{emissive:0x2a6aa0,emissiveIntensity:.8,roughness:.12,metalness:.25}),NS);
    const ks=placeIn(16,NS,1.2,(i,x,z)=>{const s=.7+R()*1.5,h=2.5+R()*(i%7===0?14:6);instSet(sp,i,x,h*.5,z,s*.55,h*.5,s*.55,R()*6,pick([0xe8fbff,0x9ae8ff,0x7affea,0xb8a8ff]));if(i%4===0)pulse(x,h*.6,z,pick([0x7affea,0x9ae8ff,0xb88aff]),s*5,.4);addObst(x,z,s*.5+.2)});done(sp,ks);
    const NP=cnt(120),tr=im(treeGeo('ptrunk'),M(0x6a7aa0,{flatShading:false}),NP),cn=im(treeGeo('pine'),TQ()?M(0xffffff,{roughness:.8,flatShading:false,vertexColors:true,side:THREE.DoubleSide,emissive:0x1a3a5a,emissiveIntensity:.3}):M(0xffffff,{roughness:.85,flatShading:false,emissive:0x1a3a5a,emissiveIntensity:.3}),NP);
    const kp=placeIn(16,NP,1.2,(i,x,z)=>{const s=1+R()*.8,ry=R()*6;instSet(tr,i,x,0,z,s,s,s,ry);instSet(cn,i,x,0,z,s,s,s,ry,pick(TQ()?[0xe8fbff,0xcfeaff,0xb8e0f4]:[0xcfeaff,0xb0d4ee,0x9ac4e0]));regNode('wood',x,z,[[tr,i],[cn,i]],addObst(x,z,.6*s+.2),s)});done(tr,kp);done(cn,kp);
    /* frozen lakes with a faint inner glow */
    for(let i=0;i<cnt(6);i++){const s=spot(16,14,.1,.75);if(!s)continue;const r=8+R()*8;
      const w=new THREE.Mesh(new THREE.CircleGeometry(r,32),M(0xbfe8ff,{transparent:true,opacity:.85,emissive:0x3a8ad0,emissiveIntensity:.7,roughness:.04,metalness:.4}));w.rotation.x=-Math.PI/2;w.position.set(s.x,.07,s.z);G0.add(w);ISLE.ponds.push(w);
      const g=glow(0x7affea,r*2.4,.28);g.position.set(s.x,.6,s.z);G0.add(g);bigObst(s.x,s.z,r+.4,true)}
    /* snowdrifts */
    const ND=cnt(220),dr=im(new THREE.SphereGeometry(1,8,5,0,TAU,0,Math.PI/2),M(0xf4fbff,{roughness:.9}),ND,false);
    const kd=placeIn(16,ND,.05,(i,x,z)=>{const s=1+R()*2.4;instSet(dr,i,x,0,z,s*1.6,s*.55,s*1.2,R()*6,pick([0xf4fbff,0xe0f0fa,0xd0e8f6]))});done(dr,kd);
    /* glowing frost blossoms */
    const NF=cnt(520),st=im(new THREE.CylinderGeometry(.02,.02,.35,3),M(0x7ab0c8),NF,false),fl=im(new THREE.OctahedronGeometry(.16,0),M(0xffffff,{emissive:0x3a6a8a,emissiveIntensity:.9}),NF,false);
    const kf=placeIn(16,NF,.05,(i,x,z)=>{const s=.8+R()*.8;instSet(st,i,x,.17*s,z,s,s,s,0);instSet(fl,i,x,.42*s,z,s,s,s,R()*6,pick([0x7affea,0xb88aff,0xe8fbff,0x9ae8ff]))});done(st,kf);done(fl,kf);
    /* a frozen leviathan: giant ribs and a skull half buried in the ice */
    const ibone=M(0xdcf2ff,{roughness:.25,metalness:.15,emissive:0x2a6a9a,emissiveIntensity:.35});
    for(let i=0;i<cnt(4);i++){const s=spot(16,11,0,.8);if(!s)continue;const g=grp(s.x,0,s.z,G0);g.rotation.y=R()*TAU;
      for(let j=0;j<8;j++){const rb=mesh(new THREE.TorusGeometry(5.2-Math.abs(j-3.5)*.5,.38,5,12,Math.PI),ibone,0,0,-8+j*2.3,g);rb.rotation.y=Math.PI/2}
      CY(.5,.7,20,ibone,0,.5,0,g,6).rotation.x=Math.PI/2;const sk=BX(3.2,2.2,4.6,ibone,0,1.4,12.5,g);for(const t of[-1,1]){const h=CN(.4,3,ibone,t*1.1,3,11.5,g,5);h.rotation.x=-.5;SP(.22,EM(0x7affea,2),t*1.2,1.8,14.7,g,5,4)}
      const gl=glow(0x7affea,18,.3);gl.position.set(0,2,0);g.add(gl);addObst(s.x,s.z,6.2)}
    /* the gate: two crystal pillars and a glowing arch where the volcano gives way to the ice */
    {const gx=X+(R()<.5?-70:70),gz=Z-474,g=grp(gx,0,gz,G0),ic=M(0xcff0ff,{roughness:.15,emissive:0x3a9ad0,emissiveIntensity:.7}),gem=EM(0x7affea,1.8);
      for(const sd of[-1,1]){const p=OC(1,ic,sd*9,7,0,g);p.scale.set(2.2,7,2.2);addObst(gx+sd*9,gz,2.4).solid=true;const t=CN(.9,3,gem,sd*9,15,0,g,4);t.rotation.x=0;pulse(gx+sd*9,8,gz,0x7affea,12,.45)}
      const arc=mesh(new THREE.TorusGeometry(9,.55,6,28,Math.PI),gem,0,10.5,0,g);const ar2=mesh(new THREE.TorusGeometry(7.6,.18,5,28,Math.PI),EM(0xb88aff,1.6),0,10.5,0,g);
      pulse(gx,17,gz,0x7affea,26,.4)}
    /* floating frost wisps */
    for(let i=0;i<cnt(70);i++){const s=spot(16,0,0,.9);if(!s)continue;const g=glow(pick([0x7affea,0xb88aff,0xe8fbff]),1.4,.7);g.position.set(s.x,1.6,s.z);G0.add(g);ISLE.wisps.push({s:g,x:s.x,z:s.z,ph:R()*6})}
    cover(16,1400,new THREE.ConeGeometry(.12,.7,4),M(0xffffff,{roughness:.8,emissive:0x1a3a5a,emissiveIntensity:.5}),[0xcfeaff,0xe8fbff,0x9ac8e8],[.7,.9],false);
    /* the aurora: wavy curtains of coloured light high above the zone, swaying (moved in isleTick) */
    {const tx=document.createElement('canvas');tx.width=4;tx.height=128;const cx=tx.getContext('2d');
      if(cx&&cx.createLinearGradient){const gr=cx.createLinearGradient(0,0,0,128);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.18,'rgba(255,255,255,.55)');gr.addColorStop(.7,'rgba(255,255,255,.12)');gr.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=gr;cx.fillRect(0,0,4,128)}
      const map=new THREE.CanvasTexture(tx);ISLE.aur=[];
      for(let i=0;i<(low?3:5);i++){const W=150+R()*60,Hh=46+R()*20,SEG=24,geo=new THREE.PlaneGeometry(W,Hh,SEG,1),A=geo.attributes.position,C=new Float32Array(A.count*3),cA=[[.48,1,.92],[.42,1,.6],[.72,.54,1]],mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
        for(let v=0;v<A.count;v++){const u=(A.array[v*3]/W+.5),cc=mix(mix(cA[0],cA[1],clamp(u*2,0,1)),cA[2],clamp(u*2-1,0,1)),f=A.array[v*3+1]<0?.5:1;C[v*3]=cc[0]*f;C[v*3+1]=cc[1]*f;C[v*3+2]=cc[2]*f}
        geo.setAttribute('color',new THREE.BufferAttribute(C,3));
        const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map,vertexColors:true,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));
        m.position.set(X+(i-2)*70+R()*30,62+R()*14,Z-540-R()*130);m.rotation.y=(R()-.5)*1.1;m.frustumCulled=false;m.renderOrder=3;G0.add(m);ISLE.aur.push({m,base:A.array.slice(),W,ph:R()*6,sp:.25+R()*.2})}}
  }catch(e){console.error('isle z16',e)}
  /* balance mode: the same ground tiles, merging, chunks and culling the first world gets (animated parts are kept as they are) */
  try{ISLE.cull=balFinish(G0,[ISLE.beam&&ISLE.beam.piv,ISLE.portal&&ISLE.portal.g,ISLE.mill].concat((ISLE.anim||[]).map(a=>a.g)).concat((ISLE.aur||[]).map(a=>a.m)).filter(Boolean))}catch(e){console.error('isle balance',e);ISLE.cull=null}
  G0.visible=false;
  isleMiniBuild();
}
const _cl=new THREE.Color();

/* minimap picture of the island, drawn once */
function isleMiniBuild(){
  try{
    const N=260,S=1700,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');if(!g||!g.fillRect)return;
    const zc=ISLE_ZONES.map(z=>z.col);
    for(let j=0;j<N;j+=2)for(let i=0;i<N;i+=2){const lx=(i/N-.5)*S,lz=(j/N-.5)*S,n=isleN(lx,lz);
      g.fillStyle=n>1?'#1d5f8e':n>.93?'#e8d49a':zc[isleZoneL(lx,lz).id-11];g.fillRect(i,j,2,2)}
    const sc=N/S;g.fillStyle='#b8946a';g.beginPath();g.arc(N/2+ISLE.T.x*sc,N/2+ISLE.T.z*sc,ISLE.R*sc,0,TAU);g.fill();
    g.fillStyle='rgba(140,119,82,.8)';g.fillRect(N/2-1,N/2-300*sc,2,(ISLE.T.z+300)*sc);
    ISLE.mini={c,S};
  }catch(e){ISLE.mini=null}
}
function isleMini(g,W,ox,oz,sc){
  g.fillStyle='#1d5f8e';g.fillRect(0,0,W,W);
  if(ISLE.mini)try{const S=ISLE.mini.S;g.imageSmoothingEnabled=false;g.drawImage(ISLE.mini.c,ox+(ISLE.x-S/2)*sc,oz+(ISLE.z-S/2)*sc,S*sc,S*sc)}catch(e){}
  const x=ox+isleTX()*sc,y=oz+(isleTZ()-15)*sc;g.fillStyle='#000';g.beginPath();g.arc(x,y,8,0,TAU);g.fill();g.fillStyle='#5ef0d8';g.beginPath();g.arc(x,y,5.5,0,TAU);g.fill();
}

/* ---------- per frame: show the right world, animate, lazy build ---------- */
function isleTick(dt){
  const on=!!P&&onIsle(P.x)&&!DG.on&&!DU.on&&!TW.on&&!TEST.on;
  if(on&&!ISLE.g)isleBuild();
  if(on!==ISLE.on){ISLE.on=on;if(ISLE.g)ISLE.g.visible=on;
    if(on)worldG.visible=false;else if(!DG.on&&!DU.on&&!TW.on&&!TEST.on)worldG.visible=true;
    for(const n of ISLE.npcs)if(!on)n.label.el.style.display='none'}
  if(!on||!ISLE.g)return;
  const t=G.t;
  if(ISLE.beam){ISLE.beam.piv.rotation.y+=dt*.55;ISLE.beam.lamp.material.opacity=.6+Math.sin(t*2)*.12}
  if(ISLE.mill)ISLE.mill.rotation.z+=dt*.35;
  if(ISLE.sea)ISLE.sea.material.emissiveIntensity=.52+Math.sin(t*.7)*.06;
  if(ISLE.foam)ISLE.foam.material.opacity=.3+Math.sin(t*1.3)*.12;
  if(ISLE.portal){ISLE.portal.swirl.rotation.z+=dt*1.8;ISLE.portal.halo.material.opacity=.4+Math.sin(t*3)*.12}
  if(ISLE.anim)for(const a of ISLE.anim){a.g.position.y=a.y+Math.sin(t*1.2+a.ph)*.12;a.g.rotation.z=Math.sin(t*.9+a.ph)*.05}
  for(const p of ISLE.pulse)p.s.material.opacity=p.b*(.75+.25*Math.sin(t*2+p.ph));
  for(const w of ISLE.ponds)w.material.emissiveIntensity=.55+Math.sin(t*1.5+w.position.x)*.12;
  for(const w of ISLE.wisps){if(d2(w.x,w.z,P.x,P.z)>60*60)continue;w.s.position.set(w.x+Math.sin(t*.7+w.ph)*1.6,1.3+Math.sin(t*1.3+w.ph)*.6,w.z+Math.cos(t*.6+w.ph)*1.6);w.s.material.opacity=.45+.35*Math.sin(t*3+w.ph)}
  if(ISLE.aur&&P.z<ISLE.z-300)for(const a of ISLE.aur){const pa=a.m.geometry.attributes.position,A=pa.array,B=a.base;for(let v=0;v<pa.count;v++){const x=B[v*3];A[v*3+2]=Math.sin(x*.045+t*a.sp*2+a.ph)*7;A[v*3+1]=B[v*3+1]+Math.sin(x*.03+t*a.sp+a.ph)*(B[v*3+1]>0?4:0)}pa.needsUpdate=true;a.m.material.opacity=.42+.2*Math.sin(t*.5+a.ph)}
  if(ISLE.crater){const c=ISLE.crater;c.g.material.opacity=.45+Math.sin(t*1.7)*.12;
    if(d2(c.x,c.z,P.x,P.z)<260*260){ISLE.smokeT-=dt;if(ISLE.smokeT<=0){ISLE.smokeT=balOn()?.35:.12;emit(c.x+rnd(-5,5),46,c.z+rnd(-5,5),rnd(-1,1),rnd(3,6),rnd(-1,1),rnd(3,5),pick([0x5a4a46,0x7a6a66,0xff7a3a]),0)}}}
}

/* ---------- travel ---------- */
let isleBusy=false;
function isleTravel(go){
  if(isleBusy)return;
  if(!P||P.dead||DG.on||DU.on||TW.on||TEST.on){UI.toast('지금은 이동할 수 없습니다');return}
  if(go&&!towerDone()){UI.toast('리프트 탑 '+TOWER_MAX+'층을 깨야 건널 수 있습니다');return}
  isleBusy=true;flushKills();
  ringBurst(P.x,.2,P.z,18,0x5ef0d8,9,.5);pillar(P.x,P.z,0x5ef0d8,14,.6);sfx('tele');
  const first=go&&!ISLE.g;if(first&&typeof showLoading==='function')showLoading('두 번째 섬을 불러오는 중…');
  setTimeout(()=>{
    try{
      if(first)isleBuild();
      const to=go?{x:isleTX()+rnd(-1.5,1.5),z:isleTZ()-10}:{x:TPORT.x+rnd(-1,1),z:TPORT.z+4};
      if(isAuth())resetMobs();
      P.x=to.x;P.z=to.z;P.vx=P.vz=P.ix=P.iz=0;P.iframes=Math.max(P.iframes||0,1.5);cam.x=P.x;cam.z=P.z;if(PM)PM.g.position.set(P.x,0,P.z);
      TPORT.near=true;UI.zone=-1;isleTick(0);
      ringBurst(P.x,.2,P.z,18,0x5ef0d8,9,.5);pillar(P.x,P.z,0x5ef0d8,14,.6);sfx('level');
      UI.feedText(go?'두 번째 섬 · 등대 마을에 도착했습니다':'리프트 마을로 돌아왔습니다',go?'#5ef0d8':'#8fe8ff');
      netPresence&&netPresence();
    }catch(e){console.error('isle travel',e)}
    if(first&&typeof hideLoading==='function')hideLoading();
    isleBusy=false;
  },first?120:30);
}
const ISLE_ART='<svg viewBox="0 0 120 64" width="150" height="80"><rect width="120" height="64" rx="8" fill="#1d5f8e"/><path d="M14 44c10-14 26-26 46-28s38 6 48 20c-8 10-24 16-46 16S22 54 14 44z" fill="#e8d49a"/><path d="M24 42c10-10 22-18 38-19s30 5 38 15c-8 7-20 11-37 11S30 49 24 42z" fill="#5aa84a"/><path d="M56 22l8-12 8 12z" fill="#6a2a1a"/><circle cx="64" cy="11" r="3" fill="#ff7a3a"/><path d="M40 36c4-3 8-3 12 0M70 36c4-3 8-3 12 0" stroke="#ff9ac8" stroke-width="3" fill="none"/><rect x="58" y="42" width="4" height="10" fill="#f4f0e8"/><rect x="58" y="44" width="4" height="2" fill="#d8453a"/><circle cx="60" cy="41" r="2" fill="#fff0b0"/></svg>';
function isleZonesHtml(){return '<div style="font-size:12px;margin-top:6px">'+ISLE_ZONES.map(z=>'<div class="row sp" style="padding:3px 0;border-bottom:1px solid #2a3046"><span><i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:'+z.col+';margin-right:6px"></i>'+z.name+'</span><span class="dim">Lv.'+z.lo+'~'+z.hi+' · 보상 x'+z.xm+'</span></div>').join('')+'</div>'}
/* the tower's portal in the village, once the tower is cleared */
function openIsleGate(){
  UI.page('두 번째 섬',()=>'<div style="text-align:center">'+ISLE_ART+'</div><div style="margin:6px 0">리프트 탑 꼭대기에서 바다 너머의 섬으로 가는 길이 열렸습니다. 섬은 같은 채널이라 다른 모험가와 그대로 만납니다.</div>'
    +'<div class="red" style="font-size:12px">섬의 몬스터는 던전만큼 강합니다. 히든 클래스라도 방심하지 마세요.</div>'+isleZonesHtml()
    +'<div class="row" style="gap:8px;margin-top:10px"><button class="btn" data-a="isgo">두 번째 섬으로 건너가기</button><button class="btn sec" data-a="istower">리프트 탑 (일일 보상)</button></div>');
  UI.handlers.isgo=()=>{UI.close();isleTravel(true)};
  UI.handlers.istower=()=>{UI.close();openChallenge('tower')};
}
/* the coral arch on the island */
function isleMenu(){
  UI.page('리프트 귀환문',()=>'<div style="text-align:center">'+ISLE_ART+'</div><div style="margin:6px 0">산호와 조개로 만든 귀환문입니다. 첫 번째 섬의 리프트 마을로 돌아갈 수 있습니다. (마을 귀환 C는 등대 마을로 돌아옵니다)</div>'+isleZonesHtml()
    +'<div class="row" style="gap:8px;margin-top:10px"><button class="btn" data-a="isback">리프트 마을로 돌아가기</button></div>');
  UI.handlers.isback=()=>{UI.close();isleTravel(false)};
}
/* the tower portal turns sea-green once the tower is cleared */
function isleGateLook(o){
  const d=towerDone();if(!!o._isle===d)return;o._isle=d;
  o.glowM.color.set(d?0x5ef0d8:0xb88aff);o.veil.color.set(d?0x2ad8c8:0x8a4aff);o.halo.material.color.set(d?0x5ef0d8:0x9a6aff);
  o.label.el.textContent=d?'두 번째 섬 · 리프트 탑':'리프트 탑';
}
/* floor 75 cleared: leave the tower, the portal changes */
function towerConquered(){
  towerExit('리프트 탑 '+TOWER_MAX+'층 정복!');
  UI.feedText('리프트 탑 정복! 탑의 입구가 두 번째 섬으로 가는 포탈이 되었습니다','#5ef0d8');
  UI.toast('리프트 탑 '+TOWER_MAX+'층 정복! 마을 북쪽 포탈에서 두 번째 섬으로 건너갈 수 있습니다',5000);
  sfx('level');setTimeout(()=>{if(TPORT.obj){pillar(TPORT.x,TPORT.z,0x5ef0d8,18,1.2);shockRing(TPORT.x,TPORT.z,8,0x5ef0d8,.8)}},400);
}

/* ---------- the island as a map (teleport scroll + world map): zones, town, dungeon entrances ---------- */
function isleMapXf(c){const W=c.width,S=1700,sc=(W-28)/S;return{W,sc,mx:x=>W/2+(x-ISLE.x)*sc,mz:z=>W/2+(z-ISLE.z)*sc,wx:px=>ISLE.x+(px-W/2)/sc,wz:py=>ISLE.z+(py-W/2)/sc}}
function isleDgList(){return Object.keys(ISLE_DG).map(id=>{const p=DGP.find(q=>q.dg===id&&q.isle);return{id,x:p?p.x:ISLE.x+ISLE_DG[id][0],z:p?p.z:ISLE.z+ISLE_DG[id][1]}})}
function drawIsleBigMap(c,rowsEl){
  const g=c&&c.getContext&&c.getContext('2d');if(!g)return;
  if(!ISLE.mini)isleMiniBuild();
  const f=isleMapXf(c),W=f.W;
  g.fillStyle='#0c3a5a';g.fillRect(0,0,W,W);
  if(ISLE.mini)try{g.imageSmoothingEnabled=false;g.drawImage(ISLE.mini.c,14,14,W-28,W-28)}catch(e){}
  g.textAlign='center';
  const lab=(t,x,y,col,fs)=>{g.font='bold '+(fs||13)+'px sans-serif';g.lineWidth=3.5;g.strokeStyle='rgba(0,0,0,.85)';g.strokeText(t,x,y);g.fillStyle=col||'#fff';g.fillText(t,x,y)};
  ISLE_ZONES.forEach(z=>{const lz=(z.s0+z.s1)/2-(z.id===11?60:0);lab(z.name,f.mx(ISLE.x+(z.id%2?-150:150)),f.mz(ISLE.z+lz),'#fff',13);lab('Lv.'+zoneRec(z),f.mx(ISLE.x+(z.id%2?-150:150)),f.mz(ISLE.z+lz)+14,'#ddd',11)});
  lab('등대 마을',f.mx(isleTX()),f.mz(isleTZ())+4,'#fff',14);
  const rows=[];
  for(const d of isleDgList()){const def=DGDEF[d.id],x=f.mx(d.x),y=f.mz(d.z);
    g.fillStyle='rgba(0,0,0,.6)';g.beginPath();g.arc(x,y,13,0,TAU);g.fill();g.fillStyle='#'+('000000'+def.ring.toString(16)).slice(-6);g.beginPath();g.arc(x,y,9,0,TAU);g.fill();g.fillStyle='#10131b';g.beginPath();g.arc(x,y,4.5,0,TAU);g.fill();
    lab(def.name,x,y-18,'#ffe9a0',13);
    const on=typeof GUIDE!=='undefined'&&GUIDE.id===d.id;
    if(on){g.strokeStyle='#ffd24a';g.lineWidth=3;g.beginPath();g.arc(x,y,18,0,TAU);g.stroke()}
    rows.push('<div data-a="guide" data-v="'+d.id+'" style="cursor:pointer;margin:4px 0;padding:5px 8px;border-radius:8px;border:1px solid '+(on?'#ffd24a':'#3a3f52')+'"><b style="color:#ffe9a0">'+def.name+'</b> '+(on?'<b style="color:#6bffb0">[안내 중 · 다시 누르면 취소]</b>':'<span style="opacity:.7">[눌러서 안내]</span>')+' — 권장 Lv.'+def.need+' 이상</div>')}
  if(rowsEl)rowsEl.innerHTML=rows.join('')+'<div style="opacity:.7;margin-top:4px">두 번째 섬의 던전 입구입니다 · 동굴 입구에서 E로 입장</div>';
  return f;
}

/* ---------- remember the island between sessions (this device, per character) ---------- */
const isleSaveKey=()=>'rw_isle_'+(SES&&SES.name||'');
function isleSavePos(){
  try{if(!P||!SES||!SES.name||TEST.on)return;
    if(ISLE.on&&!P.dead&&!DG.on&&!DU.on&&!TW.on)localStorage.setItem(isleSaveKey(),JSON.stringify({x:+P.x.toFixed(1),z:+P.z.toFixed(1)}));
    else if(!DG.on&&!DU.on&&!TW.on)localStorage.removeItem(isleSaveKey())}catch(e){}
}
/* called once on entering the game: back to where the character logged out */
function isleRestore(){
  try{if(TEST.on||!SES||!SES.name||!towerDone())return false;
    const o=JSON.parse(localStorage.getItem(isleSaveKey())||'null');if(!o||!isFinite(o.x)||!isFinite(o.z)||!onIsle(o.x))return false;
    if(!ISLE.g){if(typeof showLoading==='function')showLoading('두 번째 섬을 불러오는 중…');isleBuild();if(typeof hideLoading==='function')hideLoading()}
    let q={x:o.x,z:o.z};isleClamp(q,.9);if(blocked(q.x,q.z,1)||isleTownD(q.x,q.z)<0){q={x:isleTX(),z:isleTZ()+4}}
    P.x=q.x;P.z=q.z;P.vx=P.vz=0;P.iframes=Math.max(P.iframes||0,2);cam.x=P.x;cam.z=P.z;if(typeof PM!=='undefined'&&PM)PM.g.position.set(P.x,0,P.z);
    UI.zone=-1;isleTick(0);return true}catch(e){console.error('isle restore',e);return false}
}
let _isleSaveT=0;
function isleSaveTick(dt){_isleSaveT+=dt;if(_isleSaveT>3){_isleSaveT=0;isleSavePos()}}
if(typeof window!=='undefined'&&window.addEventListener){window.addEventListener('pagehide',isleSavePos);window.addEventListener('beforeunload',isleSavePos);document.addEventListener('visibilitychange',()=>{if(document.hidden)isleSavePos()})}
