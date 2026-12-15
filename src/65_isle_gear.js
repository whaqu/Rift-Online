/* ---------------- 2섬 던전 유니크 장비 (b76) ----------------
   산호 해저 동굴(심해의 산호왕) 1등급 클리어 → 12등급 '해왕의' 장비, 용의 둥지(화염의 용왕) → 13등급 '염제의' 장비.
   무기는 전 직업(base '<직업>_12' / '<직업>_13'), 방어구는 4부위 x 3세트(base '<부위>_12_<세트>').
   지급은 서버 rw_dungeon_end (1등급 클리어 5%). 상점 판매 불가. 무기에는 전용 오라(tide/inferno),
   방어구는 2부위 이상 입으면 몸 주위에 세트 이펙트(4부위면 최대)가 보인다. */
const GEAR_SER={
  12:{pre:'해왕의',col:'#2affd8',atk:1200,am:2.4,d:'심해의 산호왕이 남긴 해왕의 유산입니다. 산호 해저 동굴 던전에서만 얻을 수 있습니다.'},
  13:{pre:'염제의',col:'#ff2a3a',atk:1600,am:3.2,d:'화염의 용왕이 남긴 염제의 유산입니다. 용린 장비와는 다른 장비입니다. 용의 둥지 던전에서만 얻을 수 있습니다.'}
};
const GEAR_WN={
  12:{warrior:'파도가르는 대검',mage:'조류의 지팡이',archer:'해류의 활',rogue:'심해의 단검',cleric:'진주의 홀',lancer:'삼지창',monk:'파도의 권갑',gunner:'심해포',summoner:'산호 지팡이',darknight:'해구의 대검'},
  13:{warrior:'염천검',mage:'화염의 지팡이',archer:'염천궁',rogue:'화염의 단검',cleric:'불꽃의 홀',lancer:'염천창',monk:'염화 권갑',gunner:'염화포',summoner:'화신 지팡이',darknight:'멸화의 대검'}
};
const GEAR_T=[12,13],isGearBase=b=>{const t=wTier(b);return t===12||t===13};
for(const t of GEAR_T){
  const s=GEAR_SER[t];
  for(const c of CLASSES){const b=c+'_'+t;UNAMES[b]=s.pre+' '+GEAR_WN[t][c];UATK[b]=s.atk}
  for(const sl of ASLOTS)for(const st of ASET_KEYS){
    const b=sl+'_'+t+'_'+st,def=Math.round(ADEF[7]*ASLOT_W[sl]*ASETS[st].def*s.am);
    UARMOR[b]={def,hp:Math.round(def*ASETS[st].hp*1.6),col:s.col,mat:ASETS[st].n,icon:sl,d:s.d};
    UNAMES[b]=s.pre+' '+ANOUN[st][sl];
  }
}
/* 어느 쪽 세트인지(0 없음, 12/13)와 입은 개수: 가장 많이 입은 쪽을 보여 준다 */
function gearFxOf(items){
  const n={12:0,13:0};for(const i of items)if(i.kind==='armor'&&i.eq){const t=wTier(i.base);if(n[t]!=null)n[t]++}
  const t=n[13]>=n[12]?13:12,c=n[t];return c>=2?t*10+c:0;
}
const myGear=()=>SES.pf?gearFxOf(SES.pf.items):0;

/* ---- weapon auras (shown behind the player while the weapon is held; same plumbing as auraBuild) ---- */
function isleAuraBuild(kind){
  const g=new THREE.Group(),add=(geo,mat,x,y,z,p)=>mesh(geo,mat,x,y,z,p||g,false);
  const halo=(c,y,sz,op)=>{const s=glow(c,sz,op);s.position.set(0,y,0);g.add(s)};
  let anim;
  if(kind==='tide'){
    /* 해왕: a teal tide seal on the ground, three wave rings rising off the body, shells circling and bubbles drifting up */
    const teal=aumat(0x2affd8,.85),deep=aumat(0x0a8aaa,.8),foam=aumat(0xeafffb,.95);
    const seal=new THREE.Group();seal.position.y=.09;g.add(seal);
    for(const[r,w,m]of[[1.6,.05,teal],[1.25,.025,foam],[.85,.02,deep]])add(new THREE.TorusGeometry(r,w,4,48),m,0,0,0,seal).rotation.x=Math.PI/2;
    const tooth=new THREE.ConeGeometry(.1,.42,4);
    for(let i=0;i<10;i++){const a=i*TAU/10,s=add(tooth,i%2?teal:foam,Math.sin(a)*1.45,0,Math.cos(a)*1.45,seal);s.rotation.set(Math.PI/2,a,0,'YXZ');s.scale.z=.2}
    const waves=[0,1,2].map(i=>{const m=add(new THREE.TorusGeometry(.95,.045,4,40),i%2?foam:teal,0,0,0);m.rotation.x=Math.PI/2;return m});
    const shellG=new THREE.ConeGeometry(.14,.55,5),shells=[0,1,2,3,4,5,6].map(i=>add(shellG,i%2?foam:teal,0,0,0));
    const bubG=new THREE.OctahedronGeometry(.085,0),bubs=[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>add(bubG,i%3?foam:teal,0,0,0));
    halo(0x18d8c0,1.2,4,.45);halo(0x0a4a8a,.4,3.6,.5);
    anim=t=>{
      seal.rotation.y=t*.55;
      waves.forEach((w,i)=>{const k=(t*.45+i/3)%1;w.position.y=.15+k*2.7;const s=.75+k*.7;w.scale.set(s,s,1)});
      shells.forEach((m,i)=>{const a=i*TAU/7+t*1.2;m.position.set(Math.cos(a)*1.3,1.2+Math.sin(t*2+i*1.4)*.3,Math.sin(a)*1.3);m.rotation.set(Math.PI,-a,.35)});
      bubs.forEach((m,i)=>{const k=(t*.32+i/12)%1,a=i*2.4+t*.6,r=.5+.5*((i*5)%4)/4;m.position.set(Math.cos(a)*r,.1+k*2.9,Math.sin(a)*r);const s=Math.sin(k*Math.PI)+.1;m.scale.setScalar(s*1.1)});
    };
  }else if(kind==='aurora'){
    /* 극광: an icy seal on the ground, two slowly turning curtains of aurora light round the body, ice shards circling, snow motes drifting */
    const cy=aumat(0x7affea,.8),gr=aumat(0x6aff9a,.75),vi=aumat(0xb88aff,.8),wh=aumat(0xeafcff,.95);
    const seal=new THREE.Group();seal.position.y=.09;g.add(seal);
    for(const[r,w,m]of[[1.65,.05,cy],[1.3,.025,vi],[.85,.02,wh]])add(new THREE.TorusGeometry(r,w,4,48),m,0,0,0,seal).rotation.x=Math.PI/2;
    const shard=new THREE.ConeGeometry(.1,.55,4);
    for(let i=0;i<10;i++){const a=i*TAU/10,s=add(shard,i%2?cy:wh,Math.sin(a)*1.5,.25,Math.cos(a)*1.5,seal);s.scale.z=.25}
    const cur=[[1.15,3.1,cy,.55],[1.4,2.5,vi,-.4]].map(([r,h,m,sp])=>{const c=add(new THREE.CylinderGeometry(r,r*.85,h,28,1,true),m,0,h/2+.15,0);c.material=m.clone();c.material.opacity=.2;c.material.side=THREE.DoubleSide;c.userData.sp=sp;return c});
    const ig=new THREE.OctahedronGeometry(.13,0),ice=[0,1,2,3,4,5].map(i=>add(ig,i%2?wh:gr,0,0,0));
    const snG=new THREE.OctahedronGeometry(.06,0),snow=[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>add(snG,i%3?wh:cy,0,0,0));
    halo(0x7affea,1.3,4.3,.4);halo(0x6a3aff,.4,3.6,.45);
    anim=t=>{
      seal.rotation.y=t*.5;
      cur.forEach((c,i)=>{c.rotation.y=t*c.userData.sp;c.scale.set(1+Math.sin(t*1.6+i*2)*.06,.85+.2*Math.sin(t*1.1+i),1+Math.sin(t*1.6+i*2)*.06);c.material.opacity=.16+.1*Math.sin(t*1.8+i*1.7)});
      ice.forEach((m,i)=>{const a=i*TAU/6+t*1.1;m.position.set(Math.cos(a)*1.35,1.15+Math.sin(t*1.9+i*1.2)*.4,Math.sin(a)*1.35);m.rotation.set(t*2+i,t*1.3,0);m.scale.set(1,1.7,1)});
      snow.forEach((m,i)=>{const k=(t*.3+i/12)%1,a=i*2.4+t*.5,r=.55+.55*((i*5)%4)/4;m.position.set(Math.cos(a)*r,2.9-k*2.8,Math.sin(a)*r);const s=Math.sin(k*Math.PI)+.1;m.scale.setScalar(s*1.1)});
    };
  }else{
    /* 염제: a crimson seal, flame spikes ringing it, a pair of draconic wings of fire on the back, embers rising */
    const fire=aumat(0xff2a3a,.9),gold=aumat(0xffc23a,.92),dark=aumat(0x2a0408,.9),white=aumat(0xfff0c0,.95);
    const seal=new THREE.Group();seal.position.y=.09;g.add(seal);
    for(const[r,w,m]of[[1.6,.055,fire],[1.3,.025,gold],[.8,.02,dark]])add(new THREE.TorusGeometry(r,w,4,48),m,0,0,0,seal).rotation.x=Math.PI/2;
    const spike=new THREE.ConeGeometry(.11,.6,4),flames=[];
    for(let i=0;i<12;i++){const a=i*TAU/12,s=add(spike,i%2?fire:gold,Math.sin(a)*1.45,.28,Math.cos(a)*1.45,seal);flames.push(s)}
    const feather=new THREE.ConeGeometry(.1,1,4),spine=new THREE.ConeGeometry(.026,.85,4);
    const wings=[-1,1].map(sd=>{const w=new THREE.Group();w.position.set(sd*.22,1.75,-.45);g.add(w);
      for(let i=0;i<6;i++){const a=1.05-i*.3,l=1.8-i*.16,x=sd*Math.cos(a),y=Math.sin(a);
        const fe=add(feather,i%2?fire:gold,x*l/2,y*l/2,-i*.012,w);fe.scale.set(1.2,l,.2);fe.rotation.z=sd*(a-Math.PI/2);
        const sp=add(spine,dark,x*l*.55,y*l*.55,.03-i*.012,w);sp.scale.set(1,l,.4);sp.rotation.z=fe.rotation.z}
      return w});
    const emG=new THREE.OctahedronGeometry(.09,0),embers=[0,1,2,3,4,5,6,7,8,9,10,11,12,13].map(i=>add(emG,i%4===0?white:i%2?gold:fire,0,0,0));
    halo(0xff2030,1.3,4.2,.5);halo(0x5a0010,.4,3.6,.55);
    anim=t=>{
      seal.rotation.y=-t*.6;
      flames.forEach((m,i)=>{m.scale.set(1,.7+.55*Math.abs(Math.sin(t*5+i*1.7)),1)});
      wings.forEach((w,i)=>{const sd=i?1:-1;w.rotation.y=sd*(.28+Math.sin(t*2.2)*.2);w.rotation.z=sd*Math.sin(t*2.2-.6)*.07});
      embers.forEach((m,i)=>{const k=(t*.38+i/14)%1,a=i*2.4-t*.8,r=.45+.6*((i*7)%5)/5;m.position.set(Math.cos(a)*r,.1+k*3,Math.sin(a)*r);const s=Math.sin(k*Math.PI)+.1;m.scale.set(s*.8,s*1.7,s*.8)});
    };
  }
  anim(0);return{kind,form:null,g,anim};
}

/* ---- armor set effect: 2 pieces = light, 3 = fuller, 4 = full set (crest + big halo). code = tier*10+pieces (see gearFxOf) ---- */
function gearBuild(code){
  const t=Math.floor(code/10),n=code%10,tide=t===12,g=new THREE.Group(),glows=[];
  const add=(geo,mat,x,y,z,p)=>mesh(geo,mat,x,y,z,p||g,false);
  const c1=tide?aumat(0x2affd8,.8):aumat(0xff2a3a,.85),c2=tide?aumat(0xeafffb,.9):aumat(0xffb0a0,.92),c3=tide?aumat(0x0a8aaa,.75):aumat(0x5a0818,.8);
  const ring=add(new THREE.TorusGeometry(.95,.04,4,40),c1,0,.12,0);ring.rotation.x=Math.PI/2;
  const ring2=add(new THREE.TorusGeometry(.62,.02,4,36),c2,0,.12,0);ring2.rotation.x=Math.PI/2;
  const pg=tide?new THREE.SphereGeometry(.09,6,5):new THREE.OctahedronGeometry(.1,0),orbs=[];
  for(let i=0;i<n*2;i++)orbs.push(add(pg,i%2?c2:c1,0,0,0));
  const rise=[],rg=tide?new THREE.OctahedronGeometry(.07,0):new THREE.ConeGeometry(.07,.3,4);
  for(let i=0;i<n*3;i++)rise.push(add(rg,i%3?c2:c3,0,0,0));
  const hl=glow(tide?0x18d8c0:0xff2030,2.6+n*.3,.22+n*.04);hl.position.y=1.1;g.add(hl);glows.push(hl);
  let crest=null;
  if(n>=4){
    crest=new THREE.Group();crest.position.y=1.95;g.add(crest);
    const cg=tide?new THREE.ConeGeometry(.09,.7,5):new THREE.ConeGeometry(.08,.8,4);
    for(const sd of[-1,1])for(let i=0;i<3;i++){const m=add(cg,i===1?c2:c1,sd*(.42+i*.12),.1+i*.1,-.05,crest);m.rotation.z=-sd*(.7+i*.35)}
    const h2=glow(tide?0x7affea:0xff6070,3.4,.3);h2.position.y=0;crest.add(h2);glows.push(h2);
  }
  const anim=tt=>{
    ring.scale.setScalar(1+Math.sin(tt*2)*.06);ring.rotation.z=tt*.7;ring2.rotation.z=-tt*1.1;
    orbs.forEach((m,i)=>{const a=i*TAU/orbs.length+tt*(tide?1.1:1.6),r=.95+Math.sin(tt*2+i)*.08;m.position.set(Math.cos(a)*r,.9+Math.sin(tt*2.2+i*1.3)*.5,Math.sin(a)*r)});
    rise.forEach((m,i)=>{const k=(tt*.4+i/rise.length)%1,a=i*2.4+tt*.7,r=.5+.4*((i*3)%4)/4,s=Math.sin(k*Math.PI)+.1;m.position.set(Math.cos(a)*r,.1+k*2.5,Math.sin(a)*r);m.scale.setScalar(s)});
    if(crest){crest.position.y=1.95+Math.sin(tt*2.4)*.05;crest.rotation.y=Math.sin(tt*1.2)*.25}
  };
  anim(0);return{g,anim,glows,code};
}
function gearApply(o,code){
  const k=+code||0;
  if(!o||!o.g)return;
  if(k===(o.gear?o.gear.code:0))return;
  if(o.gear){o.g.remove(o.gear.g);o.gear=null}
  if(k){try{o.gear=gearBuild(k);o.g.add(o.gear.g)}catch(e){console.error('gear fx',e)}}
}
