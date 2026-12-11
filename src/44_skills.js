/* ---------------- skills: 직업마다 동작 자체가 다른 스킬 ----------------
   Q·E(기본 직업), R(1차 전직과 그 각성), F(만렙 궁극기). 누르면 발동하고 쿨타임만 있다.
   판정은 클라이언트(서버는 처치 수만 검증). 함수가 false를 돌려주면 발동 실패(쿨타임 없음). */
const MAXLV=99;

/* ---------- data ---------- */
const sd=(id,name,cd,col,icon,desc,extra)=>Object.assign({id,fx:id,type:'x',name,cd,col,icon,desc},extra||{});
/* [Q, E, F] per class */
const KITDEF={
  warrior:[sd('w_q','사슬 폭풍',7,0xffd24a,'swap','적을 사슬로 끌어와 기절시킨 뒤 회전 베기로 휩쓸며 움직입니다. 끌어온 수만큼 보호막.'),
    sd('w_e','대지 가르기',6,0xc89a5a,'arrowup','세 갈래로 바위가 연달아 솟아 적을 기절시킵니다.'),
    sd('w_f','천지 붕괴',50,0xffb02a,'burst','적에서 적으로 세 번 도약하고 마지막에 충격파 3겹. 보호막을 얻습니다.')],
  mage:[sd('m_q','블랙홀',12,0x9a6aff,'burst','적을 빨아들이는 구멍을 만든 뒤 터뜨립니다.'),
    sd('m_e','얼음 장벽',10,0x9fe8ff,'snow','앞에 얼음벽을 세워 적을 막고 얼립니다.'),
    sd('m_f','종말의 운석',60,0xff6a2a,'flame','화면을 뒤덮는 거대한 운석을 떨어뜨립니다.')],
  archer:[sd('a_q','도탄 화살',6,0x6bffb0,'bow','적과 적 사이를 8번 튕기는 화살을 쏩니다.'),
    sd('a_e','올가미 덫',11,0xffc96a,'star','앞쪽에 덫 3개를 던집니다. 밟으면 묶입니다.'),
    sd('a_f','하늘을 덮는 화살',55,0xbfffd8,'rain','3초 동안 주변의 모든 적에게 화살이 꽂힙니다.')],
  rogue:[sd('r_q','그림자 일섬',3,0xff4a7a,'sword','누를 때마다 적을 꿰뚫고 지나가며 베고 칼선을 남깁니다(3번 충전, 약 1.6초마다 1칸). 3번째 베기 또는 1초 쉬면 납도: 남긴 칼선이 한꺼번에 터지며, 여러 선이 겹친 적일수록 크게 다칩니다. 3선을 모두 그리면 피해 1.5배. 처치하면 즉시 가득. 베는 동안 받는 피해 60% 감소. 적이 없으면 10m를 파고듭니다. 빠르게 두 번 누르고 꾹 누르면 망토로 활공하고(활공 중에는 공격을 맞지 않음), 활공 중에는 연못·작은 돌·작은 나무를 넘어갑니다. 손을 떼면 바로 내려오고, 내려오다 다시 누르면 다시 떠오릅니다. 적 위에서 다시 누르면 내려찍습니다.'),
    sd('r_e','연막 은신',12,0x8a6ad0,'close','연막 속으로 사라져 적의 시선을 끊습니다. 은신 중 첫 공격은 8m 안의 적 뒤로 파고드는 2.5배 기습입니다.'),
    sd('r_f','만월 학살',60,0xff2a6a,'burst','그림자 분신이 주변 적을 차례로 베고, 마지막에 모든 상처가 한꺼번에 벌어집니다.')],
  cleric:[sd('c_q','스몰 힐',4,0x9fffd0,'heart','[Lv10] 바라본 파티원을 한 번 더 누르면 치유합니다. 우클릭: 자신 치유.'),
    sd('c_e','홀리 아머',26,0x9fd0ff,'shield','[Lv15] 파티원 모두(자신 포함)의 받는 피해를 줄이고, 공격 때마다 보호막을 얻게 합니다.'),
    sd('c_f','심판의 날',60,0xffffff,'bolt','체력을 모두 회복하고 모든 적에게 빛기둥을 내립니다.')],
  lancer:[sd('l_q','장대 도약',8,0xff9a5a,'arrowup','지정한 곳으로 뛰어 내려찍습니다.'),
    sd('l_e','꿰뚫는 투창',9,0xffc08a,'spear','창을 던져 맞은 적을 끝까지 끌고 가 박습니다.'),
    sd('l_f','용의 길',55,0xff5a3a,'dash','긴 직선을 세 번 왕복하며 꿰뚫습니다.')],
  monk:[sd('mk_q','백열권',8,0xffb04a,'fist','앞을 향해 주먹을 12번 연달아 지릅니다.'),
    sd('mk_e','장풍',9,0xffe27a,'volley','느리고 거대한 기공이 적을 밀고 갑니다.'),
    sd('mk_f','천수관음',60,0xffd24a,'fist','주변에 거대한 손바닥이 쏟아집니다.')],
  gunner:[sd('g_q','자동 포탑',14,0xffd24a,'gun','알아서 사격하는 포탑을 설치합니다.'),
    sd('g_e','화염 방사',10,0xff7a2a,'flame','조준 방향으로 불길을 2초간 뿜습니다.'),
    sd('g_f','위성 광선',60,0x7fd6ff,'bolt','조준을 따라다니는 광선을 4초간 내리쏩니다.')],
  summoner:[sd('s_q','골렘 소환',16,0xc8a860,'people','10레벨마다 골렘 +1(최대 5). 30레벨부터 철갑 골렘이 지켜 주어 받는 피해 30% 감소. 적의 시선을 끌며 내려치는 골렘을 부릅니다.'),
    sd('s_e','정령 벌떼',9,0x6bffd0,'star','적을 쫓아가는 도깨비불 14개를 풉니다.'),
    sd('s_f','고대 거신',70,0x9fffe8,'burst','거신이 나타나 적진을 네 번 짓밟습니다.')],
  darknight:[sd('d_q','피의 낫',7,0xff3a6a,'swap','낫 세 자루가 주위를 휘돌며 벨 때마다 회복합니다.'),
    sd('d_e','어둠의 손아귀',9,0xa070ff,'fist','지정한 곳으로 적을 모아 흡혈한 뒤 으스러뜨립니다. 보호막을 얻습니다.'),
    sd('d_f','일식',50,0x7a3aff,'burst','6초간 검은 태양이 적을 끌어당기며 흡혈하고 받는 피해 40% 감소, 끝에 붕괴합니다.')]
};
/* 성직자 Q: 레벨에 따라 스몰 힐(10) → 힐(20) → 홀리 힐(30) */
const CLQ=[null,
  sd('c_q','스몰 힐',4,0x9fffd0,'heart','[Lv10] 바라본 파티원을 한 번 더 누르면 체력 22% 치유. 우클릭: 자신 치유.',{tier:1,pct:.22}),
  sd('c_q','힐',6,0x6bff9a,'heart','[Lv20] 바라본 파티원을 한 번 더 누르면 체력 40% 치유. 우클릭: 자신 치유.',{tier:2,pct:.4}),
  sd('c_q','홀리 힐',8,0xfff2a0,'heart','[Lv30] 바라본 파티원을 한 번 더 누르면 체력 62% 치유 + 보호막. 우클릭: 자신 치유.',{tier:3,pct:.62})];
const ULT={};
for(const c in KITDEF){const[q,e,f]=KITDEF[c];CLS[c].q=q;CLS[c].e=e;ULT[c]=f}

/* R skill per 1st job: [name, cd, icon, description] */
const RDEF={
  gladiator:['처형 도약',9,'sword','적에게 뛰어들어 벱니다. 체력 35% 이하면 3배 피해.'],
  guardian:['수호 결계',16,'shield','적을 밀어내고 탄을 막는 결계를 5초간 칩니다.'],
  pyromancer:['화염룡',10,'flame','구불거리며 날아가는 불의 용이 길에 불을 남깁니다.'],
  cryomancer:['눈보라',14,'snow','따라다니는 눈보라가 5초간 주변을 얼립니다.'],
  sniper:['궤도 저격',11,'bow','가장 강한 적에 조준점을 찍고 큰 한 발을 내리꽂습니다.'],
  hunter:['사냥매',14,'star','매가 6초간 적을 번갈아 덮칩니다.'],
  assassin:['사신의 표식',12,'close','대상의 뒤를 찌르고 낙인을 새깁니다. 3초 뒤 분신 7체가 난도질하고 낫이 떨어져 그동안 준 피해의 1.5배(최소 공격력 8배)를 터뜨립니다. 체력 30% 이하면 2배. 대상이 쓰러지면 낙인이 옆의 적에게 옮겨갑니다(2번까지).'],
  trickster:['분신술',14,'people','적을 유인하는 분신을 남깁니다. 3초 뒤 폭발합니다.'],
  priest:['홀리 웨폰',22,'sword','파티원 모두(자신 포함)의 공격에 성광 추가 피해와 빛의 폭발을 부여합니다.'],
  crusader:['홀리 웨폰',22,'sword','파티원 모두(자신 포함)의 공격에 성광 추가 피해와 빛의 폭발을 부여합니다.'],
  dragoon:['창공 강습',13,'arrowup','하늘로 사라졌다가 지정한 곳에 불길과 함께 내리꽂힙니다.'],
  halberdier:['선회 창날',11,'swap','창날 두 개가 나선을 그리며 넓게 퍼져 나갑니다.'],
  brawler:['메다꽂기',9,'fist','적 하나를 붙잡아 던져 다른 적들까지 쓰러뜨립니다.'],
  zenmaster:['시간 정지',18,'snow','주변의 모든 것을 3초간 멈춥니다.'],
  gunslinger:['회전 난사',11,'gun','2.5초간 사방으로 탄을 뿌리며 움직입니다.'],
  grenadier:['공중 폭격',13,'burst','조준 방향을 따라 폭탄이 줄지어 떨어집니다.'],
  spiritcaller:['세계수',18,'leaf','나무를 심어 회복하고 뿌리로 적을 후려칩니다.'],
  necromancer:['해골 군단',13,'people','해골 6구가 달려가 적에게 달라붙어 터집니다.'],
  reaper:['영혼 수확',10,'swap','넓게 베고, 맞은 적마다 영혼이 날아와 회복시킵니다.'],
  doomknight:['마신 강림',22,'burst','6초간 거대해져 걸음마다 땅을 뒤흔듭니다.']
};
CLS.rogue.name='암살자';CLS.rogue.blurb='뒤를 잡고 숨어서 급소를 노립니다. 가장 빠르고 치명적';
Object.assign(CLS.rogue,{hp:96,crit:.25,spd:8.4});
JOBS.rogue.name='암살자';
{ // job names must not collide with the renamed class
  const old=JOBS.assassin.name,nu='그림자 살수';
  for(const id in JOBS)if(id==='assassin'||JOBS[id].parent==='assassin'){JOBS[id].name=JOBS[id].name.replace(old,nu);JOBS[id].desc=JOBS[id].desc.split(old).join(nu)}
}
for(const pid in RDEF){
  const[name,cd,icon,desc]=RDEF[pid],p=JOBS[pid];
  for(const id of[pid,...Object.keys(JOBS).filter(k=>JOBS[k].parent===pid&&JOBS[k].tier===2)]){
    const j=JOBS[id],el=j.el||null,pre=el?j.name.split(' ')[0]+' ':'';
    j.r={id:id+'_r',fx:pid,type:'x',name:pre+name,cd,col:j.r.col,icon,desc,el};
    if(el&&(pid==='priest'||pid==='crusader'))j.r=Object.assign(j.r,{fx:'moly',name:'홀리 몰리',cd:35,icon:'star',desc:'파티원 모두(자신 포함)에게 강력한 축복. 이동·공격 속도, 쿨타임 회복, 자연 치유가 크게 오르고 성광 효과가 함께 깃듭니다. 지속 중에는 빛기둥이 주변 적 3명을 계속 공격합니다.'});
    if(!el)j.desc=j.desc.split('. ')[0].replace(/\.$/,'')+'. R: '+desc;
  }
}

/* ---------- runtime ---------- */
const ACTS=[];   // running skill effects
const SG={};     // shared geometries
function geo(k){
  if(!SG[k])SG[k]=k==='box'?new THREE.BoxGeometry(1,1,1):k==='ball'?new THREE.SphereGeometry(.5,14,10):k==='cone'?new THREE.ConeGeometry(.5,1,7):k==='cyl'?new THREE.CylinderGeometry(.5,.5,1,12):new THREE.TorusGeometry(1,.09,6,28,Math.PI*1.4);
  return SG[k];
}
function part(g,k,hex,sx,sy,sz,x,y,z,em){const m=new THREE.Mesh(geo(k),em?EM(hex,em):M(hex));m.scale.set(sx,sy,sz);m.position.set(x||0,y||0,z||0);m.castShadow=false;g.add(m);return m}
function flatRing(g,r,hex,op,y){const m=new THREE.Mesh(shared.ringG,flatMat(hex,op));m.userData.own=1;m.rotation.x=-Math.PI/2;m.position.y=y||.13;m.scale.set(r,r,r);g.add(m);return m}
function flatDisc(g,r,hex,op,y){const m=new THREE.Mesh(shared.discG,flatMat(hex,op));m.userData.own=1;m.rotation.x=-Math.PI/2;m.position.y=y||.11;m.scale.set(r,r,r);g.add(m);return m}
/* summoned stone golem: faceted rocks with joints that overlap (no floating limbs), glowing eyes and core, mossy shoulders */
/* the world tree model (spirit caller F): returns {g,up(t)}; it grows in stages (roots, trunk, limbs, canopy) and then breathes */
function worldTreeBuild(col){
  const g=grp(),bark=0x5a3c22,bark2=0x7a5532,leafC=[0x3f9a52,0x57c06a,0x2f7a46,0x7ad86a];
  const roots=[],limbs=[],canopy=grp(0,0,0,g),lights=[],fall=[];
  for(let i=0;i<7;i++){const a=i/7*TAU,rg=grp(0,.35,0,g);rg.rotation.y=a;const r=part(rg,'cone',i%2?bark:bark2,.95,3.4,.95,1.4,0,0);r.rotation.z=-1.2;roots.push(rg)}
  const trunk=grp(0,0,0,g);
  for(const[y,h,w,dx]of[[1.7,3.4,2.3,0],[4.4,2.6,1.8,.12],[6.4,2.4,1.4,-.1]]){const sg=part(trunk,'cyl',bark,w,h,w,dx,y,0);sg.rotation.y=y}
  for(let i=0;i<14;i++){const a=i*.9,y=1+i*.52,r=1.12-i*.035,v=part(trunk,'box',0x7affc8,.12,.5,.06,Math.sin(a)*r,y,Math.cos(a)*r,2);v.rotation.y=a}
  for(let i=0;i<6;i++){const a=i/6*TAU+.3,lg=grp(0,5.1+(i%3)*.8,0,g);lg.rotation.y=a;const br=part(lg,'cyl',bark2,.5,3,.5,1.4,.7,0);br.rotation.z=-1.05;limbs.push(lg)}
  const blob=(hex,sx,sy,sz,x,y,z,em)=>part(canopy,'ball',hex,sx,sy,sz,x,y,z,em);
  blob(leafC[1],6.4,4.2,6.4,0,9.2,0);blob(leafC[3],3.8,2.6,3.8,0,11,0,.25);
  for(let i=0;i<9;i++){const a=i/9*TAU,r=3.6;blob(leafC[i%4],3.6,2.7,3.6,Math.sin(a)*r,7.8+(i%3)*.4,Math.cos(a)*r,i%3===0?.22:0)}
  for(let i=0;i<6;i++){const a=i/6*TAU+.5,r=5.2;blob(leafC[(i+1)%4],2.8,2,2.8,Math.sin(a)*r,6.6,Math.cos(a)*r)}
  const halo=glow(0x9affb0,15,.3);halo.position.set(0,8.6,0);g.add(halo);const base=glow(col,8,.35);base.position.set(0,1,0);g.add(base);
  for(let i=0;i<14;i++)lights.push(part(g,'ball',i%3?0xc8ffd8:0xffeaa0,.26,.26,.26,0,0,0,2));
  for(let i=0;i<16;i++){const f=part(g,'box',leafC[i%4],.4,.03,.26,0,0,0);fall.push(f)}
  const up=t=>{
    const k=Math.min(1,t*1.4),e=k<1?1-Math.pow(1-k,3):1;
    roots.forEach((r,i)=>r.scale.setScalar(Math.min(1,Math.max(.01,(t*2.4-i*.05)))));
    trunk.scale.set(1,Math.max(.02,Math.min(1,t*1.6)),1);
    limbs.forEach((l,i)=>l.scale.setScalar(Math.min(1,Math.max(.01,(t-.35-i*.04)*3))));
    const c=Math.min(1,Math.max(.01,(t-.55)*1.7)),ov=1+Math.sin(Math.min(1,c)*Math.PI)*.08;canopy.scale.setScalar(c*ov);canopy.rotation.y=Math.sin(t*.5)*.05;
    halo.material.opacity=.3*c+Math.sin(t*2.2)*.04;
    lights.forEach((m,i)=>{const a=i*TAU/14+t*.7,r=2.6+(i%3)*1.3;m.position.set(Math.cos(a)*r,(4+(i%5)*1.1+Math.sin(t*2+i)*.4)*c,Math.sin(a)*r);m.scale.setScalar(.26*(.6+.4*Math.sin(t*3+i)))});
    fall.forEach((f,i)=>{const q=(t*.28+i/16)%1,a=i*2.4+t*.35,r=1+((i*5)%7)*.7;f.visible=c>.6;f.position.set(Math.cos(a)*r,10-q*10,Math.sin(a)*r);f.rotation.set(t*2+i,t+i*.7,0)});
  };
  up(0);return{g,up};
}
/* the colossus model of the summoner's F skill: stone body with jade plates, gold trim, shoulder spires, horned helm, glowing eyes and core, orbiting rune ring and shards */
function titanBuild(col){
  const g=grp(),body=grp(0,0,0,g),R=(p,hex,sx,sy,sz,x,y,z,em)=>{const m=mesh(shared.golemRock||(shared.golemRock=new THREE.DodecahedronGeometry(.5,0)),em?EM(hex,em):M(hex),x,y,z,p,false);m.scale.set(sx,sy,sz);return m};
  const JD=0x3a7a6a,DK=0x24493f,LT=0x6ad0b8,GD=0xe0bc55,GL=0x9fffe8;
  const legs=[-1,1].map(s=>{const l=grp(s*1.9,0,0,body);R(l,DK,2.8,1.3,3.8,0,.6,.5);R(l,JD,2.2,3.8,2.3,0,3,0);R(l,GD,2.5,.7,2.5,0,4.9,.35);R(l,DK,2.8,3.2,2.8,0,6.4,0);return l});
  R(body,DK,5.6,2.2,3.6,0,7.8,0);part(body,'box',GL,5.9,.22,3.9,0,7.1,0,1.8);
  const torso=grp(0,0,0,body);R(torso,JD,7,5,4.2,0,10.4,0);R(torso,LT,3.8,2.8,1.1,0,10.8,1.9);R(torso,DK,6,1.6,3.6,0,12.9,0);
  part(torso,'ball',GL,1.3,1.3,1,0,10.4,2.4,2.2);torso.add((()=>{const q=glow(col,6,.55);q.position.set(0,10.4,2.6);return q})());
  for(const s of[-1,1]){part(torso,'box',GL,.18,3.2,.1,s*2.1,10.4,2.1,1.6);part(torso,'box',GL,.18,2.2,.1,s*3,10.2,1.8,1.6)}
  const arms=[-1,1].map(s=>{const a=grp(s*4.7,12.3,0,torso);R(a,DK,3.8,2.9,3.6,0,.2,0);R(a,GD,3.2,.7,3,0,1.5,0);
    for(let i=0;i<3;i++){const sp=part(a,'cone',GL,.7,2.2+i*.7,.7,s*(.3+i*.75),1.9+i*.2,-.1,1.6);sp.rotation.z=-s*(.3+i*.32)}
    R(a,JD,2.2,3.8,2.3,s*.2,-2.3,0);R(a,GD,2.5,.9,2.5,s*.2,-4.4,0);const f=grp(s*.2,-4.6,0,a);R(f,JD,2.5,3.6,2.6,0,-1.8,.2);R(f,DK,3.4,3,3.4,0,-4.2,.5);part(f,'ball',GL,1.4,1.4,1.4,0,-4.4,1.7,2.2);return{a,f,s}});
  const head=grp(0,14.2,.3,torso);R(head,LT,2.9,2.5,2.7,0,0,0);R(head,DK,3.2,.9,3,0,.95,0);part(head,'box',GL,2.1,.3,.2,0,.1,1.3,2.4);
  for(const s of[-1,1]){const h=part(head,'cone',GL,.55,3.2,.55,s*1.35,1.4,0,1.6);h.rotation.z=-s*.5;const b=part(head,'cone',GD,.8,1,.8,s*1.1,.9,0);b.rotation.z=-s*.5}
  part(head,'cone',GD,.9,2.2,.9,0,1.9,-.2);
  const ringA=new THREE.Mesh(shared.titanRing||(shared.titanRing=new THREE.TorusGeometry(1,.05,6,48)),EM(GL,1.4));ringA.userData.own=1;ringA.scale.setScalar(6.2);ringA.position.set(0,10.6,-3);torso.add(ringA);
  const ringB=new THREE.Mesh(shared.titanRing,EM(GD,1.1));ringB.userData.own=1;ringB.scale.setScalar(4.4);ringB.position.set(0,10.6,-3.2);torso.add(ringB);
  const shardG=shared.titanShard||(shared.titanShard=new THREE.OctahedronGeometry(.4,0)),shards=[];
  for(let i=0;i<8;i++){const k=mesh(shardG,EM(GL,1.6),0,0,0,g,false);k.scale.set(.8,1.8,.8);shards.push(k)}
  const aura=glow(col,26,.3);aura.position.set(0,9,-1);g.add(aura);
  const up=(t,u,ph)=>{
    const raise=u<.75?Math.sin(u/.75*Math.PI*.5):1-(u-.75)/.25*1.18;   // arms go up while hopping, then slam down
    arms.forEach(o=>{o.a.rotation.x=-2.7*raise*.9+.15;o.a.rotation.z=o.s*(.1+.25*raise);o.f.rotation.x=-.5*raise});
    torso.rotation.x=-.12*raise+(u>.75?.1:0);head.rotation.x=.1*raise;
    legs.forEach((l,i)=>l.rotation.x=(u<.75?-.25:.1)*(i?1:-1)*.5);
    ringA.rotation.z=t*1.1;ringB.rotation.z=-t*1.6;aura.material.opacity=.3+Math.sin(t*3)*.07;
    shards.forEach((k,i)=>{const a=i*TAU/8+t*.9;k.position.set(Math.cos(a)*7.4,6+Math.sin(t*1.8+i*1.2)*2.6+(i%3)*1.2,Math.sin(a)*7.4);k.rotation.y=a});
  };
  up(0,0,0);return{g,up};
}
const golemCount=lv=>Math.min(5,1+Math.floor((lv||1)/10));
function golemBuild(form){
  const armored=!!form,elite=form>=2,g=grp(),stone=M(0x8f8268),dark=M(0x675c48),light=M(0xab9d7e),moss=M(0x5f8a4a),glowM=EM(0x6bffd0,1.4);
  const rock=(p,mat,sx,sy,sz,x,y,z)=>{const m=mesh(shared.golemRock||(shared.golemRock=new THREE.DodecahedronGeometry(.5,0)),mat,x,y,z,p,false);m.scale.set(sx,sy,sz);return m};
  const legs=[-1,1].map(s=>{const l=grp(s*.55,1.45,0,g);rock(l,dark,.85,1.1,.85,0,-.4,0);rock(l,stone,.95,.9,1,0,-.95,.04);rock(l,dark,1.15,.55,1.35,0,-1.25,.16);return l});
  rock(g,dark,1.5,.9,1.1,0,1.55,0);                                  // narrow hips -> wide chest (V silhouette)
  rock(g,stone,2.4,1.75,1.6,0,2.45,0);rock(g,light,1.35,.95,.6,0,2.5,.6);
  part(g,'ball',0x6bffd0,.55,.55,.4,0,2.45,.9,1.5);g.add((()=>{const q=glow(0x6bffd0,1.8,.6);q.position.set(0,2.45,1.05);return q})());
  BX(.95,.8,.85,light,0,3.8,.35,g);BX(1.1,.24,.35,dark,0,4.12,.7,g);BX(.7,.28,.3,dark,0,3.46,.72,g);   // boxy head, brow, jaw
  for(const s of[-1,1])part(g,'ball',0x7dffd8,.24,.18,.16,s*.23,3.84,.8,2.2);
  const arms=[-1,1].map(s=>{const a=grp(s*1.5,3,0,g);rock(a,dark,1.3,1.2,1.3,s*.05,.05,0);rock(a,moss,1,.42,1,s*.08,.6,0);
    rock(a,stone,.6,1.25,.6,s*.35,-.75,0);rock(a,light,.8,1.1,.8,s*.55,-1.55,.15);rock(a,dark,1.25,1.1,1.25,s*.65,-2.2,.3);return a});
  for(let i=0;i<3;i++){const k=mesh(shared.golemShard||(shared.golemShard=new THREE.OctahedronGeometry(.28,0)),glowM,(i-1)*.55,3.2+(i===1?.25:0),-.8,g,false);k.scale.set(.7,1.7,.7);k.rotation.z=(1-i)*.35}
  if(armored){const iron=M(0xaab6cc,{metalness:.65,roughness:.35}),trim=M(0xe0bc55,{metalness:.6,roughness:.35});   // Lv30+: plated
    BX(1.7,1.15,.3,iron,0,2.55,.82,g);BX(1.75,.14,.34,trim,0,3.1,.82,g);part(g,'ball',0x6bffd0,.4,.4,.2,0,2.45,1,1.5);BX(1.15,.3,1.05,iron,0,4.3,.35,g);BX(.16,.4,.9,trim,0,4.55,.35,g);
    for(const a of arms){const s=a.position.x<0?-1:1;BX(1.4,.4,1.45,iron,s*.08,.62,0,a);BX(1.45,.12,1.5,trim,s*.08,.42,0,a);BX(1.35,.7,1.35,iron,s*.65,-2.15,.3,a)}}
  let fx=null;
  if(elite){   /* Lv.99 ancient guardian: horned crown, shoulder and back crystals, glowing fists, orbiting rune ring and shards, rune seal underfoot */
    const gold=M(0xe0bc55,{metalness:.7,roughness:.3}),dk=M(0x2a2a3a,{metalness:.5,roughness:.5});
    const ring=(shared.golemRing||(shared.golemRing=new THREE.TorusGeometry(1,.05,6,36)));
    BX(1.2,.2,1,gold,0,4.02,.35,g);
    for(const s of[-1,1]){
      const horn=part(g,'cone',0x6bffd0,.2,1,.2,s*.62,4.85,.3,1.7);horn.rotation.z=-s*.45;
      const base=part(g,'cone',0xe0bc55,.34,.5,.34,s*.5,4.4,.3);base.rotation.z=-s*.35;
    }
    for(const a of arms){const s=a.position.x<0?-1:1;
      for(let i=0;i<3;i++){const c=part(a,'cone',i===1?0x9affea:0x6bffd0,.28,1.1+i*.25,.28,s*(.1+i*.28),.95+i*.18,-.05-i*.08,1.6);c.rotation.z=-s*(.25+i*.28)}
      BX(1.5,.22,1.55,gold,s*.08,.36,0,a);
      part(a,'ball',0x6bffd0,.85,.85,.85,s*.65,-2.45,.4,1.8);BX(1.45,.26,1.5,gold,s*.65,-1.9,.3,a)}
    for(let i=0;i<5;i++){const c=part(g,'cone',i%2?0x9affea:0x6bffd0,.34,1.3+(i===2?.5:0),.34,(i-2)*.55,2.5+(2-Math.abs(i-2))*.45,-1,1.5);c.rotation.x=-1.05;c.rotation.z=(2-i)*.28}
    BX(1.1,.14,.2,gold,0,3.45,.88,g);BX(.14,.9,.2,gold,0,2.45,1.02,g);
    legs.forEach((l,i)=>{const s=i?1:-1;for(const y of[-.4,-.95]){BX(.16,.5,.55,dk,s*.5,y,.15,l);part(l,'box',0x6bffd0,.07,.34,.3,s*.58,y,.17,1.7)}});
    const ringA=new THREE.Mesh(ring,EM(0x6bffd0,1.5));ringA.userData.own=1;ringA.rotation.x=Math.PI/2;ringA.scale.setScalar(2.1);ringA.position.y=2.45;g.add(ringA);
    const ringB=new THREE.Mesh(ring,EM(0xe0bc55,1.2));ringB.userData.own=1;ringB.rotation.x=Math.PI/2;ringB.scale.setScalar(2.55);ringB.position.y=3.3;g.add(ringB);
    const shardG=(shared.golemShard2||(shared.golemShard2=new THREE.OctahedronGeometry(.2,0))),shards=[];
    for(let i=0;i<6;i++){const k=mesh(shardG,glowM,0,0,0,g,false);k.scale.set(.8,1.6,.8);shards.push(k)}
    const aura=glow(0x6bffd0,7,.28);aura.position.set(0,2.8,0);g.add(aura);
    const seal=flatRing(g,3.4,0x6bffd0,.5,.14),seal2=flatRing(g,2.4,0xe0bc55,.4,.15);
    fx=t=>{ringA.rotation.z=t*1.4;ringB.rotation.z=-t*.9;ringB.position.y=3.3+Math.sin(t*1.7)*.12;
      shards.forEach((k,i)=>{const a=i*TAU/6+t*1.1;k.position.set(Math.cos(a)*2.7,2.6+Math.sin(t*2+i*1.3)*.5,Math.sin(a)*2.7);k.rotation.y=a});
      aura.material.opacity=.22+Math.sin(t*2.4)*.07;seal.rotation.z=t*.5;seal2.rotation.z=-t*.8};
    fx(0);
  }
  return{g,arms,legs,fx};
}
/* run `up(t,dt)` each frame for `life` seconds; `g` is removed afterwards. returning true from up ends early */
function act(life,up,end,g){const a={t:0,life,up,end,g};if(g&&!g.parent)entG.add(g);ACTS.push(a);return a}
function actDrop(a){if(a.g){entG.remove(a.g);a.g.traverse&&a.g.traverse(c=>{if(c.userData&&c.userData.own&&c.material)c.material.dispose()})}}
const later=(t,fn)=>act(t,null,fn);
function tickSkills(dt){
  hbTick(dt);healTick(dt);
  if(P.chan>0)P.chan-=dt;
  if(P.cape&&!P.glide)capeDrop();
  if(P.stealth>0){P.stealth-=dt;if(Math.random()<dt*18)emit(P.x+rnd(-.5,.5),rnd(.2,1.6),P.z+rnd(-.5,.5),0,.8,0,.45,0x8a6ad0,0)}
  for(let i=0;i<ACTS.length;i++){
    const a=ACTS[i];a.t+=dt;
    const stop=a.up&&a.up(a.t,dt)===true;
    if(ACTS[i]!==a)return;   // reset while running
    if(stop||a.t>=a.life){ACTS.splice(i--,1);actDrop(a);if(a.end)a.end()}
  }
}
function skReset(){
  for(const a of ACTS.splice(0))actDrop(a);
  DECOYS.length=0;
  if(!P)return;
  P.stealth=0;P.hGuard=0;P.reviveT=0;P.leap=null;P.glide=null;P.qArm=null;P.dArm=null;P.qNext=0;P.qIai=null;capeDrop();P.chan=0;P.hidden=false;P.spinT=0;P.slow=1;
  if(PM&&PM.base)PM.g.scale.setScalar(PM.base);
}
const skBusy=()=>!!(P.leap||P.glide||P.hidden||P.chan>0||P.stunT>0);

/* ---------- assassin visuals: smoke, shadow after-images and thin blade lines (no hopping, no big explosions) ---------- */
const smokeMat=(op,hex)=>new THREE.MeshBasicMaterial({color:hex||0x120a1e,transparent:true,opacity:op,depthWrite:false});
function smokeAt(x,z,r){
  const n=balOn()?4:7,g=grp(x,0,z),m=smokeMat(.7),puffs=[];
  for(let i=0;i<n;i++){const a=i/n*TAU+rnd(-.3,.3),p=new THREE.Mesh(geo('ball'),m);p.position.set(Math.cos(a)*r*.4,rnd(.3,1.4),Math.sin(a)*r*.4);g.add(p);puffs.push({p,a,s:rnd(.8,1.5)})}
  entG.add(g);
  addFx(.45,k=>{m.opacity=.7*(1-k);for(const q of puffs){const s=q.s*(.5+k);q.p.scale.set(s,s,s);q.p.position.x=Math.cos(q.a)*r*(.4+k*.7);q.p.position.z=Math.sin(q.a)*r*(.4+k*.7)}},()=>{entG.remove(g);m.dispose()});
  burst(x,.8,z,balOn()?4:9,0x7a3fd0,4,.35,1);
}
/* a crouched black silhouette that lingers for a moment */
function shadowCopy(x,z,face,life,hex){
  const g=grp(x,0,z),m=smokeMat(.75,0x0a0612),e=flatMat(hex||0xff2a6a,.9);g.rotation.y=face;
  const add=(k,mt,sx,sy,sz,px,py,pz,rx)=>{const o=new THREE.Mesh(k==='line'?GEO.line:geo(k),mt);o.scale.set(sx,sy,sz);o.position.set(px,py,pz);o.rotation.x=rx||0;g.add(o)};
  add('cone',m,1,1.5,.8,0,.85,0,.5);add('ball',m,.62,.62,.62,0,1.65,.45);
  for(const s of[-1,1])add('line',e,.07,.07,1.1,s*.55,.95,-.25,.35);   // two reversed daggers
  add('box',e,.3,.06,.05,0,1.68,.77);   // eyes
  entG.add(g);addFx(life||.3,k=>{m.opacity=.75*(1-k);e.opacity=.9*(1-k)},()=>{entG.remove(g);m.dispose();e.dispose()});
}
/* one straight cut from a to b, thinning out */
function bladeLine(x1,z1,x2,z2,hex,w,life,y){
  const dx=x2-x1,dz=z2-z1,l=Math.hypot(dx,dz)||.1,mt=flatMat(hex,.95),o=new THREE.Mesh(GEO.line,mt);
  o.position.set((x1+x2)/2,y||1.15,(z1+z2)/2);o.rotation.y=Math.atan2(dx,dz);o.scale.set(w,.05,l);entG.add(o);
  addFx(life||.22,k=>{o.scale.x=Math.max(.01,w*(1-k));mt.opacity=.95*(1-k*k)},()=>{entG.remove(o);mt.dispose()});
}
function cutX(x,z,size,hex,delay){
  const draw=()=>{const a=rnd(0,TAU);for(const[an,col]of[[a,0xffffff],[a+1.9,hex]]){const cx=Math.cos(an)*size,cz=Math.sin(an)*size;bladeLine(x-cx,z-cz,x+cx,z+cz,col,.18,.2,1.2)}burst(x,1.2,z,balOn()?3:7,hex,6,.25,6)};
  if(delay>0)later(delay,draw);else draw();
}
function shadowDashFx(x0,z0,x1,z1,hex){
  const face=Math.atan2(x1-x0,z1-z0);smokeAt(x0,z0,1.3);
  for(let i=1;i<=3;i++){const k=i/4;shadowCopy(lerp(x0,x1,k),lerp(z0,z1,k),face,.18+i*.07,hex)}
  bladeLine(x0,z0,x1,z1,hex,.34,.26);bladeLine(x0,z0,x1,z1,0xffffff,.1,.18);
}
/* step out of the shadows right behind a target (on its far side) */
function shadowBehind(m,hex){
  const dx=m.x-P.x,dz=m.z-P.z,d=Math.hypot(dx,dz)||1,x0=P.x,z0=P.z;
  smokeAt(x0,z0,1.2);blinkTo(m.x+dx/d*((m.r||.6)+1),m.z+dz/d*((m.r||.6)+1));if(DU.on)duelClampXZ(P);
  P.face=Math.atan2(m.x-P.x,m.z-P.z);P.iframes=Math.max(P.iframes,.3);
  shadowCopy(x0,z0,Math.atan2(dx,dz),.3,hex);smokeAt(P.x,P.z,1);sfx('dash');netFx('shadow',{x:x0,z:z0,x2:P.x,z2:P.z,c:hex});
}

/* ---------- death mark ---------- */
const MARK_T=3,MARK_COL=0xff2a6a,MARK_PIPS=8;
/* jumps: how many more times the brand moves on to a new victim when the marked one falls */
function deathMark(c,m,jumps){
  m.mark=0;let x=m.x,z=m.z,lit=0;
  const r=(m.r||.6)+1,g=grp(x,0,z),ring=grp(0,0,0,g),sky=grp(0,3.9+(m.r||.6),0,g);
  flatDisc(g,r,0x30000f,.5,.1);flatRing(g,r,MARK_COL,.9);flatRing(g,r*.62,0xffffff,.45,.16);
  const pips=[];for(let i=0;i<MARK_PIPS;i++){const a=i/MARK_PIPS*TAU,p=part(ring,'box',MARK_COL,.14,.62,.14,Math.cos(a)*r,.7,Math.sin(a)*r,1);p.visible=false;pips.push(p)}
  /* the hanging scythe */
  part(sky,'box',0x1a0a14,.14,2.4,.14,0,0,0);const blade=part(sky,'torus',MARK_COL,.8,.8,1.6,-.62,.9,0,1);blade.rotation.z=.5;part(sky,'ball',0xffffff,.3,.3,.3,0,1.2,0,1);
  act(MARK_T,(t,dt)=>{
    if(!valid(m))return true;
    x=m.x;z=m.z;g.position.set(x,0,z);ring.rotation.y+=dt*(2+t*3);sky.rotation.y+=dt*2.5;sky.rotation.z=Math.sin(t*6)*.18;
    const n=Math.min(MARK_PIPS,Math.floor((m.mark||0)/Math.max(1,c.atk)));
    while(lit<n){pips[lit++].visible=true;sfx('hit')}
    sky.scale.setScalar(1+lit*.08+(t>MARK_T-.6?(t-MARK_T+.6):0));
  },()=>{
    const dealt=m.mark||0;delete m.mark;
    if(valid(m))deathExecute(c,m,dealt,jumps);else markJump(c,x,z,jumps);
  },g);
}
function markJump(c,x,z,jumps){
  if(jumps<=0)return;const n=nearTo(x,z,11);if(!n||n.mark!=null)return;
  bladeLine(x,z,n.x,n.z,MARK_COL,.3,.35);smokeAt(x,z,1);dmgNum(n.x,3.4,n.z,'표식 전이','info');deathMark(c,n,jumps-1);
}
function deathExecute(c,m,dealt,jumps){
  let x=m.x,z=m.z,k=0,acc=.07;const g=grp(x,0,z);flatDisc(g,5,0x16000a,.6,.09);flatRing(g,5,MARK_COL,.7);
  act(.55,(t,dt)=>{
    if(valid(m)){x=m.x;z=m.z;g.position.set(x,0,z)}
    for(acc+=dt;acc>=.07&&k<7;acc-=.07,k++){   // seven shadows, seven cuts, from all around
      const a=k*2.7,cs=Math.cos(a),sn=Math.sin(a);
      shadowCopy(x+cs*2.8,z+sn*2.8,Math.atan2(-cs,-sn),.35,MARK_COL);
      bladeLine(x+cs*3.6,z+sn*3.6,x-cs*3.6,z-sn*3.6,MARK_COL,.3,.28,.8+k*.12);bladeLine(x+cs*2.4,z+sn*2.4,x-cs*2.4,z-sn*2.4,0xffffff,.09,.16,.8+k*.12);
      if(valid(m))sHit(c,m,.7,{noProc:true});sfx('slash',.7);
    }
  },()=>{   // the scythe comes down
    if(valid(m)){
      x=m.x;z=m.z;const low=m.hp<m.maxHp*.3,dmg=Math.max(c.atk*8*c.m,dealt*1.5)*(low?2:1);
      dealMob(m,dmg,{crit:false,big:true,noProc:true});elemHit(m,c.el,c.atk);dmgNum(x,4,z,low?'처형!':'낙인 폭발','info');
    }
    sArea(c,x,z,5,3,{noProc:true});
    const f=Math.atan2(x-P.x,z-P.z);slashArc(x,z,f,6,4.2,MARK_COL,.4);slashArc(x,z,f,5,4.2,0xffffff,.22);
    cutX(x,z,5,MARK_COL,0);cutX(x,z,3.4,MARK_COL,.08);shockRing(x,z,6,MARK_COL,.4);burst(x,1.2,z,balOn()?14:30,MARK_COL,11,.55,8);
    smokeAt(x,z,2.6);sfx('slash');sfx('boom');cam.shake=Math.max(cam.shake,.85);hitStop(.14);netFx('slash',{x,z,f,r:6,a:4.2,c:1});
    if(!valid(m))markJump(c,x,z,jumps);
  },g);
}

/* ---------- helpers ---------- */
const alive=m=>!!m&&!m.dead&&!m.spawning;
const valid=m=>alive(m)&&MOBS.indexOf(m)>=0;
const mobsIn=(x,z,r)=>MOBS.filter(m=>alive(m)&&d2(m.x,m.z,x,z)<(r+m.r)*(r+m.r));
function nearTo(x,z,r,skip){let b=null,bd=r*r;for(const m of MOBS){if(!alive(m)||(skip&&skip.has(m)))continue;const d=d2(m.x,m.z,x,z);if(d<bd){bd=d;b=m}}return b}
function aimMob(range){const pt=aimPoint(range),m=nearTo(pt.x,pt.z,4.5);if(m&&d2(m.x,m.z,P.x,P.z)<(range+m.r)*(range+m.r))return m;return nearestMob(range)}
/* one hit from a skill: attack * mult, knocked away from (fx,fz) */
function sHit(c,m,mult,o){
  o=o||{};if(!alive(m))return;
  const dx=m.x-(o.x!=null?o.x:P.x),dz=m.z-(o.z!=null?o.z:P.z),l=Math.hypot(dx,dz)||1;
  dealMob(m,c.atk*mult*c.m,{kx:dx/l,kz:dz/l,kb:o.kb||0,big:o.big,crit:o.crit,noProc:o.noProc});
  if(o.freeze)freezeMob(m,o.freeze);if(o.burn)burnMob(m,c.atk*o.burn);
  elemHit(m,c.el,c.atk);
}
function sArea(c,x,z,r,mult,o){const l=mobsIn(x,z,r);for(const m of l)sHit(c,m,mult,Object.assign({x,z},o));return l.length}
/* move a monster toward (dx,dz) by about `dist` */
function shove(m,dx,dz,dist){
  const l=Math.hypot(dx,dz);if(l<.01||!alive(m))return;
  if(m.duel){duelPushOut(dx,dz,dist);return}
  const kk={kx:dx/l,kz:dz/l,kb:Math.min(20,dist*4.4)};
  if(m.ghost)netSendHit(m,1,kk);else{const res=m.elite?.3:1;m.kx=kk.kx*kk.kb*res*1.6;m.kz=kk.kz*kk.kb*res*1.6}
}
function boom(x,z,r,col,shake){shockRing(x,z,r+.8,col,.45);flashDisc(x,z,r,col,.35);burst(x,1,z,24,col,10,.55,8);sfx('boom');cam.shake=Math.max(cam.shake,shake||.4)}
function blinkTo(x,z,air){const d=Math.hypot(x,z);if(!DG.on&&!DU.on&&!onIsle(x)&&d>WORLD_R-2){x*=(WORLD_R-2)/d;z*=(WORLD_R-2)/d}P.x=x;P.z=z;P.vx=P.vz=0;pushOut(P,P.r,air)}
function leapTo(x,z,dur,h,done){P.leap={t:0,dur,x0:P.x,z0:P.z,x1:x,z1:z,h,done};P.iframes=Math.max(P.iframes,dur+.2);sfx('dash')}
const clearShots=(x,z,r)=>{for(const b of EB)if(d2(b.x,b.z,x,z)<r*r)b.life=0};
function dropStar(x,z,col,size,dur,done){const g=glow(col,size,.9);g.position.set(x,22,z);entG.add(g);act(dur,t=>{const k=t/dur;g.position.y=22*(1-k*k)+1},done,g)}

/* ---------- the skills ---------- */
const SK={
  /* 전사 */
  w_q(c){   // drag them in, then wade through them as a whirlwind
    const r=11,list=mobsIn(P.x,P.z,r),g=grp(P.x,0,P.z),links=[];
    for(const m of list){links.push({m,o:part(g,'box',0xd0b060,.14,.14,1,0,1,0,.7)});const dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz);shove(m,dx,dz,Math.max(0,d-2.2));freezeMob(m,1.8)}
    if(list.length)P.shield=Math.min(S.maxHp*.8,P.shield+S.maxHp*Math.min(.3,.05*list.length));
    act(.35,()=>{g.position.set(P.x,0,P.z);for(const k of links){const dx=k.m.x-P.x,dz=k.m.z-P.z,d=Math.hypot(dx,dz)||.1;k.o.position.set(dx/2,1,dz/2);k.o.scale.z=d;k.o.rotation.y=Math.atan2(dx,dz)}},
      ()=>{const w=grp(P.x,1.2,P.z),bl=grp(0,0,0,w);for(let i=0;i<2;i++){const t=part(bl,'arc',c.col,4.2,4.2,3,0,i*.5,0,.9);t.rotation.set(Math.PI/2,0,i*Math.PI)}let n=0;
        act(1.7,(t,dt)=>{w.position.set(P.x,1.2,P.z);bl.rotation.y+=dt*18;if(n<7&&t>=n*.23){n++;sArea(c,P.x,P.z,4.6,1.15,{kb:1});ringBurst(P.x,.7,P.z,14,c.col,9,.3);sfx('slash')}},
          ()=>{sArea(c,P.x,P.z,5.5,3,{kb:12,freeze:.8,big:true});boom(P.x,P.z,5,c.col)},w)},g);
    shockRing(P.x,P.z,r,c.col,.4);sfx('slash');
  },
  w_e(c){   // three fissures in a fan
    const hit=new Set(),base=Math.atan2(c.a.x,c.a.z);
    for(const off of[-.42,0,.42])for(let i=1;i<=10;i++)later(i*.06,()=>{
      const ax=Math.sin(base+off),az=Math.cos(base+off),x=P.x+ax*i*1.6,z=P.z+az*i*1.6;
      const g=grp(x,-2,z);for(let j=0;j<2;j++){const s=part(g,'cone',0x8a6a4a,rnd(.8,1.4),rnd(1.8,3.4),rnd(.8,1.4),rnd(-.7,.7),0,rnd(-.7,.7));s.rotation.z=rnd(-.3,.3)}
      act(.8,t=>{g.position.y=t<.12?-2+t/.12*3:t>.55?1-(t-.55)*12:1},null,g);
      for(const m of mobsIn(x,z,2.1))if(!hit.has(m)){hit.add(m);sHit(c,m,4.2,{kb:5,freeze:1.6,big:true})}
      burst(x,.4,z,6,0xc89a5a,7,.4,14);if(!off){sfx('hit_stone',.8);cam.shake=Math.max(cam.shake,.25)}
    });
  },
  w_f(c){   // three leaps from enemy to enemy, the last one shakes the whole field
    P.shield=Math.min(S.maxHp*.8,P.shield+S.maxHp*.35);
    const seen=new Set();
    const hop=i=>{
      const last=i===2;let m=null,bd=15*15;
      for(const o of MOBS){if(!alive(o)||seen.has(o))continue;const d=d2(o.x,o.z,P.x,P.z);if(d<bd){bd=d;m=o}}
      if(!m)m=nearTo(P.x,P.z,15);if(m)seen.add(m);
      const tx=m?m.x:P.x+c.a.x*4,tz=m?m.z:P.z+c.a.z*4;
      leapTo(tx,tz,last?.65:.38,last?9:4,()=>{
        const x=P.x,z=P.z;hitStop(last?.14:.05);
        if(!last){sArea(c,x,z,6,4,{kb:6,freeze:1,big:true});boom(x,z,5,c.col,.6);clearShots(x,z,6);later(.08,()=>hop(i+1));return}
        [[7,0],[12,.26],[17,.52]].forEach(([r,d],k)=>later(d+.01,()=>{
          for(const o of mobsIn(x,z,r)){const dist=Math.hypot(o.x-x,o.z-z);if(!k||dist>[7,12][k-1]-o.r)sHit(c,o,[8,6,5][k],{x,z,kb:12,freeze:2,big:true})}
          clearShots(x,z,r);boom(x,z,r-1,c.col,1);ringBurst(x,.6,z,50,c.col,r*2,.6)}));
        pillar(x,z,c.col,24,.8);
      });
    };
    hop(0);
  },
  /* 마법사 */
  m_q(c){
    const pt=aimPoint(14),g=grp(pt.x,1.6,pt.z);
    const core=part(g,'ball',0x080010,2.2,2.2,2.2);const r1=flatRing(g,6.5,c.col,.8,-1.4),r2=flatRing(g,3.5,0xffffff,.5,-1.3);g.add(glow(c.col,6,.55));
    let acc=0;
    act(2.2,(t,dt)=>{
      core.scale.setScalar(2.2+Math.sin(t*20)*.2);r1.scale.setScalar(6.5*(1-(t*1.7%1)*.7));r2.rotation.z+=dt*5;acc+=dt;
      for(let i=0;i<2;i++){const an=rnd(0,TAU),r=rnd(3,7);emit(pt.x+Math.cos(an)*r,rnd(.4,2.5),pt.z+Math.sin(an)*r,-Math.cos(an)*r*2.2,0,-Math.sin(an)*r*2.2,.4,c.col,0)}
      if(acc>=.2){acc-=.2;for(const m of mobsIn(pt.x,pt.z,7)){const dx=pt.x-m.x,dz=pt.z-m.z;shove(m,dx,dz,Math.min(1.6,Math.hypot(dx,dz)));sHit(c,m,.35,{x:pt.x,z:pt.z,noProc:true})}}
    },()=>{sArea(c,pt.x,pt.z,5,3.6,{kb:14,big:true});boom(pt.x,pt.z,5,c.col,.8)},g);
    sfx('magic');netFx('ground',{x:pt.x,z:pt.z,r:6,c:c.col});
  },
  m_e(c){
    const a=c.a,cx=P.x+a.x*3.5,cz=P.z+a.z*3.5,px=-a.z,pz=a.x,g=grp(0,0,0),pts=[];
    for(let i=-4;i<=4;i++){const x=cx+px*i*1.1,z=cz+pz*i*1.1;pts.push({x,z});
      const s=part(g,'cone',0xbfeaff,1.3,rnd(2.6,3.8),1.3,x,1.4,z,.45);s.rotation.y=rnd(0,3);s.rotation.z=rnd(-.15,.15);burst(x,.5,z,5,c.col,5,.4,10)}
    const done=new Set();
    act(4.5,()=>{
      for(const m of MOBS){if(!alive(m))continue;const dx=m.x-cx,dz=m.z-cz,along=dx*px+dz*pz,across=dx*a.x+dz*a.z;
        if(Math.abs(along)<5+m.r&&Math.abs(across)<.9+m.r){if(!done.has(m)){done.add(m);sHit(c,m,2,{x:cx-a.x,z:cz-a.z,freeze:2.5})}shove(m,a.x*(across>=-.2?1:-1),a.z*(across>=-.2?1:-1),.9)}}
      for(const b of EB){const dx=b.x-cx,dz=b.z-cz;if(Math.abs(dx*px+dz*pz)<5&&Math.abs(dx*a.x+dz*a.z)<1)b.life=0}
    },()=>{for(const p of pts)burst(p.x,1.2,p.z,8,c.col,6,.4,12);sfx('ice')},g);
    sfx('ice');netFx('nova',{x:cx,z:cz,r:5,c:c.col});
  },
  m_f(c){
    const pt=aimPoint(16);telegraph(pt.x,pt.z,10,1.8,()=>{
      sArea(c,pt.x,pt.z,10,12,{kb:18,burn:.6,big:true});boom(pt.x,pt.z,10,c.col,1.4);hitStop(.15);
      for(let i=0;i<14;i++){const an=i/14*TAU;pillar(pt.x+Math.cos(an)*7,pt.z+Math.sin(an)*7,c.col,10,.7)}pillar(pt.x,pt.z,0xfff2a0,26,.9);ringBurst(pt.x,1,pt.z,90,0xffb04a,22,.9)},c.col);
    const g=grp(pt.x,34,pt.z);part(g,'ball',0x5a2a1a,6,6,6);g.add(glow(c.col,18,.9));
    act(1.8,t=>{const k=t/1.8;g.position.set(pt.x-(1-k)*14,34*(1-k*k)+2,pt.z);g.rotation.x+=.05;emit(g.position.x+rnd(-2,2),g.position.y+rnd(-1,3),pt.z+rnd(-2,2),0,2,0,.6,c.col,0)},null,g);
    sfx('magic');netFx('ground',{x:pt.x,z:pt.z,r:10,c:c.col});
  },
  /* 궁수 */
  a_q(c){
    const first=aimMob(15);if(!first){UI.toast('가까운 대상이 없습니다');return false}
    const g=grp(P.x,1.3,P.z);part(g,'box',0xeaffe0,.12,.12,1.4,0,0,0,.9);g.add(glow(c.col,2.2,.8));
    let target=first,bounce=0,x=P.x,z=P.z,seen=new Set();
    act(3,(t,dt)=>{
      if(!valid(target)){target=nearTo(x,z,11,seen);if(!target)return true}
      const dx=target.x-x,dz=target.z-z,d=Math.hypot(dx,dz),st=48*dt;
      if(d<=st+target.r){x=target.x;z=target.z;sHit(c,target,2*(1-bounce*.06),{x:P.x,z:P.z,kb:3});burst(x,1.3,z,8,c.col,6,.3,0);
        seen.add(target);if(++bounce>=8)return true;
        let nx=nearTo(x,z,11,seen);if(!nx){seen=new Set([target]);nx=nearTo(x,z,11,seen)}if(!nx)return true;target=nx}
      else{x+=dx/d*st;z+=dz/d*st}
      g.position.set(x,1.3,z);g.rotation.y=Math.atan2(dx,dz);emit(x,1.3,z,0,0,0,.25,c.col,0);
    },null,g);
    sfx('shot');netFx('shot',{x:P.x,z:P.z,vx:c.a.x*40,vz:c.a.z*40,v:'arrow',c:c.col});
  },
  a_e(c){
    const base=Math.atan2(c.a.x,c.a.z);
    for(const off of[-.6,0,.6]){
      const x=P.x+Math.sin(base+off)*6,z=P.z+Math.cos(base+off)*6,g=grp(x,0,z);flatRing(g,1.7,c.col,.9);
      for(let i=0;i<6;i++){const an=i/6*TAU;part(g,'cone',0x9a9aa8,.25,.8,.25,Math.cos(an)*1.2,.35,Math.sin(an)*1.2)}
      act(14,t=>{if(t<.3||!nearTo(x,z,1.8))return;
        for(const m of mobsIn(x,z,3.4)){sHit(c,m,2.4,{x,z,freeze:3})}boom(x,z,3.4,c.col,.3);sfx('hit_stone');return true},null,g);
      burst(x,.4,z,10,c.col,4,.4,8);
    }
    sfx('dash');
  },
  a_f(c){
    let acc=.3;
    act(3.1,(t,dt)=>{acc+=dt;if(acc<.3)return;acc-=.3;
      for(const m of mobsIn(P.x,P.z,16)){for(let j=0;j<6;j++)emit(m.x+rnd(-.3,.3),2+j*1.5,m.z+rnd(-.3,.3),0,-34,0,.22,c.col,0);sHit(c,m,.85,{x:m.x,z:m.z+1,noProc:true});burst(m.x,.5,m.z,4,c.col,4,.3,8)}
      for(let i=0;i<10;i++){const x=P.x+rnd(-14,14),z=P.z+rnd(-14,14);for(let j=0;j<4;j++)emit(x,2+j*2,z,0,-30,0,.25,c.col,0)}
      sfx('shot');cam.shake=Math.max(cam.shake,.2)});
    pillar(P.x,P.z,c.col,24,.6);shockRing(P.x,P.z,16,c.col,.7);
  },
  /* 암살자 */
  r_q(c){   // shadow iai: dash through, leave a cut line; after the third (or a short pause) every line bursts at once (qSheathe)
    if(qHopWait())return false;
    const cdk=(c.sk.cd||3)*Q_FULL*(1-S.cdr)*(archSyn()?ARCH_SYN.cd:1);
    if(qCharge()*Q_STOCK<.999){UI.toast('검기가 부족합니다',700);return false}
    P.qNext=(P.qClock||0)+Q_HOP;
    P.cd.q=(P.cdMax.q===cdk?P.cd.q:(1-qCharge())*cdk)+cdk/Q_STOCK;P.cdMax.q=cdk;   // one of the three charges
    const m=aimMob(13),il=Math.hypot(P.ix||0,P.iz||0),x0=P.x,z0=P.z;
    let d=null,len=Q_FREE;
    if(m){const dx=m.x-x0,dz=m.z-z0,l=Math.hypot(dx,dz)||1;d={x:dx/l,z:dz/l};len=Math.min(15,l+(m.r||.6)+3.4)}
    else d=il>.2?{x:P.ix/il,z:P.iz/il}:qDir()||{x:Math.sin(P.face),z:Math.cos(P.face)};
    let x1=x0+d.x*len,z1=z0+d.z*len;const R=Math.hypot(x1,z1);if(!DG.on&&!DU.on&&!onIsle(x1)&&R>WORLD_R-2){x1*=(WORLD_R-2)/R;z1*=(WORLD_R-2)/R}
    const amb=P.stealth>0;P.stealth=0;P.iframes=Math.max(P.iframes,.3);P.qGuard=.8;P.face=Math.atan2(d.x,d.z);P.atkAnim=0;P.atkDur=.2;
    let st=P.qIai;
    if(!st||st.done){st=P.qIai={lines:[],killed:new Set(),seq:0,done:false,col:c.col,c};
      const g=grp(0,0,0);st.g=g;act(9,()=>st.done,null,g)}
    st.c=c;st.seq++;
    const n=st.lines.length+1,line={x0,z0,x1,z1};st.lines.push(line);
    {const dx=x1-x0,dz=z1-z0,o=new THREE.Mesh(GEO.line,flatMat(c.col,.55));o.userData.own=1;o.position.set((x0+x1)/2,.55,(z0+z1)/2);o.rotation.y=Math.atan2(dx,dz);o.scale.set(.16,.06,Math.hypot(dx,dz)||.1);st.g.add(o)}   // the line stays until the burst
    smokeAt(x0,z0,.9);shadowCopy(x0,z0,P.face,.45,c.col);bladeLine(x0,z0,x1,z1,0xffffff,.22,.16);netFx('shadow',{x:x0,z:z0,x2:x1,z2:z1,c:c.col});sfx('dash');sfx('slash');
    {const hit=onLine(line,Q_WIDE);for(const e of hit){st.killed.add(e);sHit(c,e,Q_CUT*(amb?2.35:1),{crit:true,kb:1});cutX(e.x,e.z,1.5,c.col,.05)}qRefill(hit)}
    if(m)hitStop(.045);
    P.leap={t:0,dur:.1,x0,z0,x1,z1,h:0};
    dmgNum(x1,3.2,z1,n+'섬','info');
    const seq=st.seq;
    if(n>=Q_STOCK)later(.26,()=>qSheathe(st));else later(Q_PAUSE,()=>{if(st.seq===seq)qSheathe(st)});
    return false;   // the charge was already paid above
  },
  r_e(c){P.stealth=5;smokeAt(P.x,P.z,2.8);shadowCopy(P.x,P.z,P.face,.8,c.col);sfx('dash');netFx('shadow',{x:P.x,z:P.z,x2:P.x,z2:P.z,c:c.col});
    act(5,()=>{if(!(P.stealth>0))return true;P.slow=1.35},()=>{P.slow=1})},
  r_f(c){
    const x0=P.x,z0=P.z,g=grp(x0,0,z0);flatDisc(g,13,0x12001a,.55,.09);flatRing(g,13,c.col,.9);
    P.hidden=true;P.iframes=Math.max(P.iframes,2.6);let n=0,acc=0;const marked=new Set();
    act(1.8,(t,dt)=>{acc+=dt;while(acc>=.11){acc-=.11;
      const l=mobsIn(x0,z0,13);if(!l.length)continue;const m=l[n++%l.length];marked.add(m);
      const an=rnd(0,TAU),cs=Math.cos(an),sn=Math.sin(an);shadowCopy(m.x+cs*2.4,m.z+sn*2.4,Math.atan2(-cs,-sn),.28,c.col);bladeLine(m.x+cs*3.2,m.z+sn*3.2,m.x-cs*3.2,m.z-sn*3.2,c.col,.26,.2);bladeLine(m.x+cs*2,m.z+sn*2,m.x-cs*2,m.z-sn*2,0xffffff,.08,.14);sHit(c,m,1.3,{x:x0,z:z0,noProc:true});sfx('slash',.7)}
    },()=>{P.hidden=false;for(const m of marked)if(valid(m)){sHit(c,m,3.5,{x:x0,z:z0,crit:true,big:true});cutX(m.x,m.z,3.2,c.col,0)}cam.shake=Math.max(cam.shake,.6);sfx('slash');smokeAt(P.x,P.z,2);hitStop(.1)},g);
    sfx('dash');netFx('nova',{x:x0,z:z0,r:12,c:c.col});
  },
  /* 성직자 */
  c_q(c){
    const sk=c.sk,pct=sk.pct,self=!!P.selfHeal,peers=partyPeers();
    if(self||!peers.length){
      healSelfFx(pct,sk.tier);return;
    }
    if(!P.hs||P.hs.t<=0){P.hs={t:6,tg:null};UI.toast('치유할 파티원을 바라보고 다시 누르세요 (우클릭: 자신 치유)',2200);return false}
    let tg=P.hs.tg;
    if(!tg||!tg.got||tg.dead){
      if(IS_TOUCH){healSelfFx(pct,sk.tier);P.hs=null;return}
      UI.toast('파티원을 바라보세요 (우클릭: 자신 치유)',1400);return false;
    }
    healOtherFx(tg,pct,sk.tier);P.hs=null;
  },
  c_e(c){holyBuff('ar',22,c.col,'홀리 아머')},
  c_f(c){
    healP(S.maxHp);P.iframes=Math.max(P.iframes,1.5);pillar(P.x,P.z,0xfff2a0,30,1.2);shockRing(P.x,P.z,18,0xfff2a0,.9);sfx('level');
    for(let w=0;w<3;w++)later(.35+w*.4,()=>{for(const m of mobsIn(P.x,P.z,18)){pillar(m.x,m.z,0xfff2a0,20,.4);flashDisc(m.x,m.z,2,0xffffff,.3);sHit(c,m,3.2,{x:m.x,z:m.z+1,freeze:.8,big:true})}clearShots(P.x,P.z,18);sfx('boom');cam.shake=Math.max(cam.shake,.8)});
  },
  /* 창기사 */
  l_q(c){const pt=aimPoint(12);leapTo(pt.x,pt.z,.5,5,()=>{sArea(c,P.x,P.z,4.8*S.rangeMul,3.2,{kb:9,freeze:1,big:true});boom(P.x,P.z,4.8*S.rangeMul,c.col,.8);netFx('nova',{x:P.x,z:P.z,r:4.8,c:c.col})})},
  l_e(c){
    const a=c.a,g=grp(P.x,1.2,P.z);part(g,'box',0x8a5a3a,.16,.16,3.4);const tip=part(g,'cone',0xffd0a0,.6,1.2,.6,0,0,2.2,.9);tip.rotation.x=Math.PI/2;g.add(glow(c.col,2.6,.6));g.rotation.y=Math.atan2(a.x,a.z);
    let x=P.x,z=P.z,gone=0;const held=new Set();
    act(1,(t,dt)=>{const st=36*dt;x+=a.x*st;z+=a.z*st;gone+=st;g.position.set(x,1.2,z);emit(x,1.2,z,0,0,0,.3,c.col,0);
      for(const m of mobsIn(x,z,1.5)){if(!held.has(m)){held.add(m);sHit(c,m,1.8,{noProc:true})}}
      for(const m of held)if(alive(m)){if(m.duel)duelMoveOut(x+a.x*.6,z+a.z*.6);else if(m.ghost)shove(m,a.x,a.z,2);else{m.x=x+a.x*.6;m.z=z+a.z*.6;m.kx=m.kz=0}}
      if(gone>=17)return true},()=>{for(const m of held)if(valid(m))sHit(c,m,2.4,{x:x-a.x,z:z-a.z,freeze:2,big:true});boom(x,z,3,c.col,.5)},g);
    sfx('shot');netFx('shot',{x:P.x,z:P.z,vx:a.x*36,vz:a.z*36,v:'arrow',c:c.col});
  },
  l_f(c){
    const a=c.a,x0=P.x,z0=P.z,len=20,g=grp(x0,1.5,z0),seg=[];
    for(let i=0;i<9;i++){const s=part(g,'ball',i?0xff5a3a:0xffd24a,2.4-i*.18,2.4-i*.18,2.4-i*.18,0,0,0,.8);seg.push(s)}
    seg[0].add(glow(c.col,3,.8));P.hidden=true;P.iframes=Math.max(P.iframes,2.3);
    let pass=-1,hit=new Set();
    act(2.1,t=>{const p=Math.min(2,Math.floor(t/.7)),u=(t-p*.7)/.7,dir=p%2?-1:1,d=(p%2?1-u:u)*len;
      if(p!==pass){pass=p;hit=new Set();sfx('dash');sfx('slash')}
      seg.forEach((s,i)=>{const dd=d-dir*i*1.1,w=Math.sin(dd*.8+i)*.9;s.position.set(a.x*dd-a.z*w,Math.sin(dd*.6)*.6,a.z*dd+a.x*w)});
      const hx=x0+a.x*d,hz=z0+a.z*d;burst(hx,1.2,hz,5,0xff8a3a,6,.3,4);
      for(const m of mobsIn(hx,hz,3.2))if(!hit.has(m)){hit.add(m);sHit(c,m,3.6,{x:hx-a.x*dir,z:hz-a.z*dir,kb:3,big:true})}
      cam.shake=Math.max(cam.shake,.35)},()=>{P.hidden=false},g);
  },
  /* 권사 */
  mk_q(c){
    P.chan=1.2;let n=0,acc=.1;
    act(1.2,(t,dt)=>{acc+=dt;P.slow=.25;while(acc>=.1&&n<12){acc-=.1;n++;
      const a=aimDir(),f=Math.atan2(a.x,a.z),off=rnd(-1.2,1.2),r=rnd(2,3.4),x=P.x+a.x*r-a.z*off,z=P.z+a.z*r+a.x*off;P.face=f;P.atkAnim=0;P.atkDur=.12;P.swing=-P.swing;
      const g=grp(x,1.4,z);part(g,'box',0xffc080,.7,.6,.8,0,0,0,.8);g.rotation.y=f;g.add(glow(c.col,1.8,.7));act(.12,null,null,g);
      for(const m of mobsIn(P.x+a.x*2.3,P.z+a.z*2.3,2.7))sHit(c,m,n===12?2.6:.55,{kb:n===12?16:1,big:n===12,noProc:n<12});sfx('hit',.7);cam.shake=Math.max(cam.shake,.18)}},
      ()=>{P.slow=1;P.chan=0});
  },
  mk_e(c){
    const a=c.a,g=grp(P.x+a.x*2,1.8,P.z+a.z*2);const b=part(g,'ball',0xffe9a0,4,4,4,0,0,0,1);b.material=flatMat(0xffe9a0,.45);b.userData.own=1;part(g,'ball',0xffffff,1.8,1.8,1.8,0,0,0,1);g.add(glow(c.col,9,.7));
    let x=g.position.x,z=g.position.z;const hit=new Set();
    act(2,(t,dt)=>{x+=a.x*11*dt;z+=a.z*11*dt;g.position.set(x,1.8,z);g.scale.setScalar(1+Math.sin(t*18)*.06);emit(x+rnd(-2,2),rnd(.3,3),z+rnd(-2,2),-a.x*4,0,-a.z*4,.4,c.col,0);clearShots(x,z,3);
      for(const m of mobsIn(x,z,2.4)){if(!hit.has(m)){hit.add(m);sHit(c,m,2.8,{x:x-a.x,z:z-a.z})}shove(m,a.x,a.z,1.4)}},()=>boom(x,z,3,c.col,.5),g);
    sfx('magic');netFx('shot',{x:P.x,z:P.z,vx:a.x*11,vz:a.z*11,v:'orb',c:c.col});
  },
  mk_f(c){
    let acc=.2,n=0;
    act(3,(t,dt)=>{acc+=dt;while(acc>=.2){acc-=.2;
      const l=mobsIn(P.x,P.z,13),m=l.length&&n%3?l[n%l.length]:null;n++;
      const x=m?m.x:P.x+rnd(-10,10),z=m?m.z:P.z+rnd(-10,10),g=grp(x,12,z);
      part(g,'box',0xffd86a,2.6,.8,2.6,0,0,0,.8);for(let i=-1.5;i<=1.5;i++)part(g,'box',0xffd86a,.5,.7,1.6,i*.62,0,1.9,.8);g.add(glow(c.col,6,.5));
      act(.28,tt=>{g.position.y=Math.max(.5,12*(1-(tt/.2)))},()=>{sArea(c,x,z,3.4,2.1,{kb:5,freeze:.6,big:true});boom(x,z,3.4,c.col,.55)},g)}});
    pillar(P.x,P.z,c.col,22,1);sfx('level');
  },
  /* 총잡이 */
  g_q(c){
    const x=P.x+c.a.x*2.5,z=P.z+c.a.z*2.5,g=grp(x,0,z);part(g,'cyl',0x4a5260,1.2,.5,1.2,0,.25,0);const head=grp(0,1.1,0,g);part(head,'box',0x7a8aa0,.9,.7,1);part(head,'cyl',0x2a2e38,.24,1.3,.24,0,0,1).rotation.x=Math.PI/2;part(head,'ball',0xff5a3a,.25,.25,.25,0,.45,0,1);flatRing(g,1.2,c.col,.7);
    let acc=0;
    act(9,(t,dt)=>{acc+=dt;const m=nearTo(x,z,13);if(!m)return;const dx=m.x-x,dz=m.z-z,d=Math.hypot(dx,dz)||1;head.rotation.y=Math.atan2(dx,dz);
      if(acc>=.24){acc=0;spawnPB({kind:'arrow',x:x+dx/d*1.4,z:z+dz/d*1.4,vx:dx/d*50,vz:dz/d*50,r:.35,dmg:c.atk*.7*c.m,life:.6,pierce:1,col:c.col,el:c.el,eatk:c.atk});burst(x+dx/d*1.6,1.1,z+dz/d*1.6,3,c.col,3,.15,0);sfx('shot',.35)}},
      ()=>boom(x,z,2,c.col,.2),g);
    burst(x,.5,z,16,0x9aa0b8,5,.5,8);sfx('equip');
  },
  g_e(c){
    P.chan=2;let acc=0;
    act(2,(t,dt)=>{P.slow=.55;const a=aimDir(),base=Math.atan2(a.x,a.z);P.face=base;acc+=dt;
      for(let i=0;i<7;i++){const an=base+rnd(-.38,.38),sp=rnd(13,22);emit(P.x+a.x*1.2,1.3,P.z+a.z*1.2,Math.sin(an)*sp,rnd(-.5,1.5),Math.cos(an)*sp,rnd(.25,.45),pick([0xff5a1a,0xff9a2a,0xffd24a]),-2)}
      if(acc>=.2){acc-=.2;for(const m of mobsIn(P.x,P.z,8.5)){const dx=m.x-P.x,dz=m.z-P.z;if(Math.abs(angDiff(base,Math.atan2(dx,dz)))<.5)sHit(c,m,.55,{burn:.35,noProc:true})}sfx('magic',.3)}},
      ()=>{P.slow=1;P.chan=0});
  },
  g_f(c){
    const p=aimPoint(14),g=grp(p.x,0,p.z);const beam=part(g,'cyl',0xbfeaff,3,40,3,0,20,0);beam.material=flatMat(0x7fd6ff,.55);beam.userData.own=1;part(g,'cyl',0xffffff,1,40,1,0,20,0,1);flatRing(g,3.4,c.col,.9);g.add(glow(c.col,8,.7));
    let x=p.x,z=p.z,acc=0;
    act(4,(t,dt)=>{const q=aimPoint(18),dx=q.x-x,dz=q.z-z,d=Math.hypot(dx,dz),st=Math.min(d,13*dt);if(d>.1){x+=dx/d*st;z+=dz/d*st}g.position.set(x,0,z);beam.scale.x=beam.scale.z=3+Math.sin(t*30)*.4;acc+=dt;
      burst(x,.3,z,3,c.col,8,.3,6);if(acc>=.16){acc-=.16;sArea(c,x,z,3.4,1.15,{noProc:true,burn:.2});cam.shake=Math.max(cam.shake,.3);sfx('hit',.4)}},()=>boom(x,z,4,c.col,.6),g);
    sfx('boom');netFx('ground',{x:p.x,z:p.z,r:3.4,c:c.col});
  },
  /* 소환사 */
  s_q(c){
    /* one golem, plus one per 10 levels. Golems cannot be hit, so from Lv30 their armor protects the summoner instead */
    const lv=SES.pf.level||1,n=golemCount(lv),armored=lv>=30,form=lv>=99?2:armored?1:0,size=(n>3?.75:1)*(form===2?1.2:1),alive=[];
    const cx=P.x+c.a.x*3,cz=P.z+c.a.z*3;
    if(armored)P.golemGuard=12;
    for(let k=0;k<n;k++){
      const{g,arms,legs,fx}=golemBuild(form),an=k/n*TAU,off=n>1?2+n*.22:0;
      g.position.set(cx+Math.sin(an)*off,0,cz+Math.cos(an)*off);g.scale.setScalar(size);alive.push(g);
      const decoy={x:g.position.x,z:g.position.z,pull:.35};DECOYS.push(decoy);
      let cd=.8+k/n*.7,swing=0;
      const me={g,armored,form,swing:0},run=act(12,(t,dt)=>{me.swing=swing;if(fx)fx(t);cd-=dt;swing=Math.max(0,swing-dt*3);const step=Math.sin(t*6+k)*.35;arms.forEach((a,i)=>a.rotation.x=-swing*2.4+(i?-step:step)*.4*(1-swing));legs.forEach((l,i)=>l.rotation.x=i?step:-step);
        const m=nearTo(g.position.x,g.position.z,16)||null,tx=m?m.x:P.x+Math.sin(an)*off,tz=m?m.z:P.z+Math.cos(an)*off,dx=tx-g.position.x,dz=tz-g.position.z,d=Math.hypot(dx,dz)||1;
        if(d>(m?m.r+1.8:1.5)){g.position.x+=dx/d*5*dt;g.position.z+=dz/d*5*dt}g.rotation.y=Math.atan2(dx,dz);
        for(const q of alive){if(q===g)continue;const ex=g.position.x-q.position.x,ez=g.position.z-q.position.z,e=Math.hypot(ex,ez);if(e>.01&&e<2.4*size*(form===2?1.15:1)){g.position.x+=ex/e*3*dt;g.position.z+=ez/e*3*dt}}   // don't stack
        decoy.x=g.position.x;decoy.z=g.position.z;
        if(m&&d<m.r+2.6&&cd<=0){cd=1.3;swing=1;const x=g.position.x+dx/d*2,z=g.position.z+dz/d*2;sArea(c,x,z,3,2,{kb:8,freeze:.5,big:true});boom(x,z,3,0xc8a860,.35)}},
        ()=>{const i=DECOYS.indexOf(decoy);if(i>=0)DECOYS.splice(i,1);burst(g.position.x,2,g.position.z,24,0xc8a860,7,.6,12)},g);
      run.gol=me;
    }
    if(armored)shockRing(P.x,P.z,3,0xaecbff,.4);
    boom(cx,cz,2.5,c.col,.4);netFx('nova',{x:cx,z:cz,r:3,c:c.col});
  },
  s_e(c){
    for(let i=0;i<14;i++){
      const g=grp(P.x,1.6,P.z);g.add(glow(c.col,1.5,.95));part(g,'ball',0xeafff8,.3,.3,.3,0,0,0,1);
      const an=i/14*TAU;let x=P.x,z=P.z,vx=Math.sin(an)*14,vz=Math.cos(an)*14,m=null;
      act(2.2,(t,dt)=>{if(t>.3){if(!valid(m)){const l=mobsIn(x,z,16);m=l.length?l[i%l.length]:null}
          if(m){const dx=m.x-x,dz=m.z-z,d=Math.hypot(dx,dz)||1,k=Math.min(1,dt*7);vx=lerp(vx,dx/d*24,k);vz=lerp(vz,dz/d*24,k)}}
        x+=vx*dt;z+=vz*dt;g.position.set(x,1.6+Math.sin(t*14+i)*.4,z);emit(x,1.6,z,0,0,0,.22,c.col,0);
        const h=t>.15&&nearTo(x,z,1);if(h){sHit(c,h,.7,{x:x-vx,z:z-vz,noProc:true});burst(x,1.4,z,5,c.col,4,.3,0);return true}},null,g);
    }
    sfx('magic');netFx('nova',{x:P.x,z:P.z,r:3,c:c.col});
  },
  s_f(c){
    /* 고대 거신: a jade colossus crowned with spires and horns drops from the sky and stomps four times */
    const pt=aimPoint(12),g=grp(pt.x,16,pt.z),ti=titanBuild(c.col);g.add(ti.g);
    let n=0;
    act(4.4,(t,dt)=>{const k=Math.floor(t/1.05),u=t/1.05-k,m=nearTo(g.position.x,g.position.z,22);
      if(m){g.position.x=lerp(g.position.x,m.x,dt*2);g.position.z=lerp(g.position.z,m.z,dt*2)}
      const fall=Math.max(0,1-t/.45);g.position.y=(u<.75?Math.sin(u/.75*Math.PI)*4:0)+fall*fall*16;ti.up(t,u,t<.45?0:1);
      if(k>n-1&&u>=.75&&n<4){n++;const x=g.position.x,z=g.position.z;sArea(c,x,z,8,3.8,{kb:12,freeze:1,big:true});boom(x,z,8,c.col,1.1);ringBurst(x,.6,z,40,c.col,15,.5);burst(x,.8,z,34,0x9fffe8,13,.8,12);burst(x,.8,z,16,0xe0bc55,9,.9,10);flashDisc(x,z,8,0xffffff,.25)}},
      ()=>{burst(g.position.x,6,g.position.z,50,0x9fffe8,9,1,2);shockRing(g.position.x,g.position.z,12,c.col,.6)},g);
    sfx('level');netFx('ground',{x:pt.x,z:pt.z,r:8,c:c.col});
  },
  /* 암흑기사 */
  d_q(c){   // three scythes spiral out around the caster and drink blood
    const g=grp(P.x,1.2,P.z),sc=[0,1,2].map(()=>{const k=grp(0,0,0,g);for(const s of[0,Math.PI]){const t=part(k,'arc',0xff3a6a,1.3,1.3,2,0,0,0,.9);t.rotation.set(Math.PI/2,0,s)}k.add(glow(c.col,3.2,.5));return k});
    const last=new Map();let healed=0;
    act(3.6,(t,dt)=>{g.position.set(P.x,1.2,P.z);const rad=2.2+Math.sin(Math.min(1,t/3.6)*Math.PI)*5.5;
      sc.forEach((k,i)=>{const an=t*7+i*TAU/3,x=Math.cos(an)*rad,z=Math.sin(an)*rad;k.position.set(x,0,z);k.rotation.y+=dt*18;
        emit(P.x+x,1.2,P.z+z,0,.4,0,.3,c.col,0);
        for(const m of mobsIn(P.x+x,P.z+z,2.2))if(!(t-last.get(m)<.55)){last.set(m,t);sHit(c,m,1.3,{kb:1,noProc:true});if(healed<14){healed++;healP(Math.round(S.maxHp*.025))}}});
    },null,g);
    sfx('slash');netFx('nova',{x:P.x,z:P.z,r:7,c:c.col});
  },
  d_e(c){   // a giant grip: gather everything to one spot, drain, then crush
    const pt=aimPoint(11),list=mobsIn(pt.x,pt.z,9);if(!list.length){UI.toast('대상이 없습니다');return false}
    const g=grp(pt.x,0,pt.z),hands=[];
    for(let i=0;i<6;i++){const an=i/6*TAU,f=part(g,'cone',0x3a1a5a,.9,5,.9,Math.cos(an)*4,1.6,Math.sin(an)*4,.55);f.rotation.set(-Math.sin(an)*.5,0,Math.cos(an)*.5);hands.push({f,an})}
    flatDisc(g,5,0x2a004a,.6);
    for(const m of list){const dx=pt.x-m.x,dz=pt.z-m.z;shove(m,dx,dz,Math.max(0,Math.hypot(dx,dz)-1));freezeMob(m,2.4);boltFx(m.x,m.z,pt.x,pt.z,c.col)}
    P.shield=Math.min(S.maxHp*.8,P.shield+S.maxHp*Math.min(.3,.05*list.length));
    let acc=0;
    act(1.8,(t,dt)=>{acc+=dt;const k=Math.min(1,t/1.8);for(const h of hands){h.f.position.set(Math.cos(h.an)*(4-3.2*k),1.6,Math.sin(h.an)*(4-3.2*k));h.f.rotation.set(-Math.sin(h.an)*(.5+k*.5),0,Math.cos(h.an)*(.5+k*.5))}
      if(acc>=.4){acc-=.4;const l=mobsIn(pt.x,pt.z,6);for(const m of l){const dx=pt.x-m.x,dz=pt.z-m.z;shove(m,dx,dz,Math.min(1.5,Math.hypot(dx,dz)));sHit(c,m,1,{x:pt.x,z:pt.z,noProc:true});boltFx(m.x,m.z,P.x,P.z,c.col)}if(l.length)healP(Math.round(S.maxHp*Math.min(.06,.012*l.length)))}},
      ()=>{sArea(c,pt.x,pt.z,6,5,{kb:9,freeze:1,big:true});boom(pt.x,pt.z,6,c.col,1);pillar(pt.x,pt.z,c.col,14,.5)},g);
    sfx('magic');shockRing(pt.x,pt.z,9,c.col,.5);netFx('nova',{x:pt.x,z:pt.z,r:9,c:c.col});
  },
  d_f(c){   // eclipse: the sun drags enemies in while the knight is hardened, then collapses
    P.dkGuard=6.2;P.shield=Math.min(S.maxHp*.8,P.shield+S.maxHp*.25);
    const g=grp(P.x,7,P.z),sun=part(g,'ball',0x050008,4,4,4);g.add(glow(c.col,13,.6));const ring=flatRing(g,15,c.col,.7,-6.8);flatDisc(g,15,0x0a0016,.45,-6.9);let acc=.4;
    act(6,(t,dt)=>{g.position.set(P.x,7,P.z);sun.scale.setScalar(4+t*.4+Math.sin(t*6)*.3);ring.rotation.z+=dt;acc+=dt;
      for(let i=0;i<3;i++){const an=rnd(0,TAU),r=rnd(5,15);emit(P.x+Math.cos(an)*r,rnd(.3,2),P.z+Math.sin(an)*r,-Math.cos(an)*r*1.5,6,-Math.sin(an)*r*1.5,.6,c.col,0)}
      if(acc>=.5){acc-=.5;const l=mobsIn(P.x,P.z,15);for(const m of l){const dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz);shove(m,dx,dz,Math.max(0,Math.min(1.8,d-3)));sHit(c,m,1.4,{noProc:true});boltFx(m.x,m.z,P.x,P.z,c.col)}if(l.length)healP(Math.round(S.maxHp*Math.min(.12,.03*l.length)))}},
      ()=>{sArea(c,P.x,P.z,15,7,{kb:14,freeze:1.5,big:true});boom(P.x,P.z,14,c.col,1);pillar(P.x,P.z,c.col,22,.8)},g);
    sfx('level');netFx('nova',{x:P.x,z:P.z,r:15,c:c.col});
  },

  /* ----- 1차 전직 R (각성은 속성이 붙고 1.3배) ----- */
  gladiator(c){
    const m=aimMob(12);if(!m){UI.toast('가까운 대상이 없습니다');return false}
    const dx=m.x-P.x,dz=m.z-P.z,d=Math.hypot(dx,dz)||1;
    leapTo(m.x-dx/d*(m.r+1),m.z-dz/d*(m.r+1),.35,3,()=>{if(!valid(m))return;const ex=m.hp<m.maxHp*.35;sHit(c,m,ex?12:4,{big:true,crit:ex||undefined,kb:6});
      slashArc(m.x,m.z,Math.atan2(dx,dz),4,2.6,c.col,.35);boom(m.x,m.z,2.2,c.col,ex?.9:.4);if(ex){dmgNum(P.x,3.2,P.z,'처형!','info');hitStop(.1)}});
  },
  guardian(c){
    const g=grp(P.x,0,P.z),dome=part(g,'ball',0x9fc8ff,11,9,11);dome.material=flatMat(0x6aa8ff,.16);dome.userData.own=1;flatRing(g,5.5,c.col,.9);let acc=.5;
    act(5,(t,dt)=>{g.position.set(P.x,0,P.z);acc+=dt;clearShots(P.x,P.z,5.8);P.iframes=Math.max(P.iframes,.1);
      for(const m of mobsIn(P.x,P.z,5)){const dx=m.x-P.x,dz=m.z-P.z;shove(m,dx,dz,5.8-Math.hypot(dx,dz));if(acc>=.5)sHit(c,m,.9,{noProc:true})}if(acc>=.5)acc-=.5},null,g);
    sfx('card');netFx('nova',{x:P.x,z:P.z,r:5.5,c:c.col});
  },
  pyromancer(c){
    const a=c.a,x0=P.x,z0=P.z,g=grp(0,0,0),seg=[];for(let i=0;i<10;i++){const s=part(g,'ball',i?0xff5a1a:0xffd24a,1.7-i*.12,1.7-i*.12,1.7-i*.12,x0,1.4,z0,1);seg.push(s)}
    const trail=[],hit=new Set();let acc=0;
    act(1.5,(t,dt)=>{acc+=dt;const d=t*17,w=Math.sin(t*9)*3.2,x=x0+a.x*d-a.z*w,z=z0+a.z*d+a.x*w;trail.unshift({x,z});
      seg.forEach((s,i)=>{const p=trail[Math.min(trail.length-1,i*3)];s.position.set(p.x,1.4,p.z)});burst(x,1.4,z,4,0xff7a2a,4,.4,-2);
      for(const m of mobsIn(x,z,2))if(!hit.has(m)){hit.add(m);sHit(c,m,3.4,{x:x-a.x,z:z-a.z,burn:.5,kb:5})}
      if(acc>=.12){acc=0;const f=grp(x,0,z);flatDisc(f,1.6,0xff5a1a,.45);let b=0;act(2.5,(tt,d2t)=>{b+=d2t;if(Math.random()<d2t*8)emit(x+rnd(-1,1),.3,z+rnd(-1,1),0,rnd(1,3),0,.5,0xff8a2a,0);if(b>=.5){b-=.5;sArea(c,x,z,1.5,.2,{noProc:true})}},null,f)}},null,g);
    sfx('magic');netFx('shot',{x:x0,z:z0,vx:a.x*17,vz:a.z*17,v:'orb',c:c.col});
  },
  cryomancer(c){
    const g=grp(P.x,0,P.z);flatRing(g,7.5,c.col,.6);flatDisc(g,7.5,0xdff6ff,.12);let acc=0;
    act(5,(t,dt)=>{g.position.set(P.x,0,P.z);acc+=dt;
      for(let i=0;i<5;i++){const an=rnd(0,TAU),r=rnd(1,7.5);emit(P.x+Math.cos(an)*r,rnd(.3,4),P.z+Math.sin(an)*r,-Math.sin(an)*12,-1,Math.cos(an)*12,.45,pick([0xffffff,0xbfeaff]),0)}
      if(acc>=.5){acc-=.5;sArea(c,P.x,P.z,7.5,.6,{freeze:.8,noProc:true});sfx('ice',.35)}},null,g);
    sfx('ice');netFx('nova',{x:P.x,z:P.z,r:7.5,c:c.col});
  },
  sniper(c){
    const l=mobsIn(P.x,P.z,22);if(!l.length){UI.toast('가까운 대상이 없습니다');return false}
    const m=l.reduce((a,b)=>b.hp>a.hp?b:a),g=grp(m.x,0,m.z);const r=flatRing(g,3,0xff3a3a,.95);part(g,'box',0xff3a3a,5,.06,.12,0,.16,0,1);part(g,'box',0xff3a3a,.12,.06,5,0,.16,0,1);
    act(.9,t=>{if(valid(m))g.position.set(m.x,0,m.z);r.scale.setScalar(3-t*2.2)},()=>{const x=g.position.x,z=g.position.z;if(valid(m))sHit(c,m,11,{crit:true,big:true,kb:8});sArea(c,x,z,2.5,2,{noProc:true});
      boltFx(P.x,P.z,x,z,c.col);pillar(x,z,c.col,30,.4);boom(x,z,2.5,c.col,.9);hitStop(.1);sfx('shot')},g);
    sfx('tele');
  },
  hunter(c){
    const g=grp(P.x,8,P.z);part(g,'cone',0x7a5230,.8,1.8,.6).rotation.x=Math.PI/2;part(g,'ball',0xf0e0c0,.5,.5,.5,0,0,1);const wings=[-1,1].map(s=>{const w=grp(0,0,0,g);part(w,'box',0x9a6a3a,2,.1,.8,s*1.1,0,0);return w});
    let target=null,cd=.3;
    act(6,(t,dt)=>{wings.forEach((w,i)=>w.rotation.z=Math.sin(t*16)*(i?.5:-.5));cd-=dt;
      if(!valid(target)){const l=mobsIn(P.x,P.z,15);target=l.length?pick(l):null}
      const dive=target&&cd<=0,tx=dive?target.x:P.x+Math.sin(t*3)*5,tz=dive?target.z:P.z+Math.cos(t*3)*5,ty=dive?1.4:7,dx=tx-g.position.x,dy=ty-g.position.y,dz=tz-g.position.z,d=Math.hypot(dx,dy,dz)||1,st=Math.min(d,32*dt);
      g.position.x+=dx/d*st;g.position.y+=dy/d*st;g.position.z+=dz/d*st;g.rotation.y=Math.atan2(dx,dz);
      if(dive&&d<1.2){sHit(c,target,1.5,{x:P.x,z:P.z,freeze:.5});burst(target.x,1.4,target.z,10,0xffe0a0,6,.35,8);sfx('slash');cd=.45;target=null}},null,g);
    sfx('dash');
  },
  assassin(c){   // backstab -> brand -> after MARK_T the shadows cut him apart and a scythe finishes
    const m=aimMob(14);if(!m){UI.toast('가까운 대상이 없습니다');return false}
    shadowBehind(m,MARK_COL);cutX(m.x,m.z,2.6,MARK_COL,0);bladeLine(P.x,P.z,m.x*2-P.x,m.z*2-P.z,MARK_COL,.4,.25);
    sHit(c,m,2.4,{crit:true,big:true});hitStop(.09);
    deathMark(c,m,2);sfx('crit');
  },
  trickster(c){
    const x=P.x,z=P.z,g=grp(x,0,z);const body=part(g,'cyl',0x6a3a9a,1,1.7,1,0,.9,0,.5),head=part(g,'ball',0x9a6ad0,.9,.9,.9,0,2.2,0,.5);flatRing(g,1.3,c.col,.8);
    const decoy={x,z,pull:.08};DECOYS.push(decoy);P.stealth=Math.max(P.stealth||0,1.5);
    const a=c.a;P.dashDX=-a.x;P.dashDZ=-a.z;P.dashT=.18;P.dashSp=40;P.dashHit=null;
    act(3,t=>{body.rotation.y=head.rotation.y=t*3;if(t>2)g.scale.setScalar(1+Math.sin(t*30)*.1)},()=>{const i=DECOYS.indexOf(decoy);if(i>=0)DECOYS.splice(i,1);sArea(c,x,z,6,4,{kb:10,freeze:1,big:true});boom(x,z,6,c.col,.8)},g);
    sfx('dash');netFx('nova',{x,z,r:2,c:c.col});
  },
  priest(c){holyBuff('wp',22,c.col,'홀리 웨폰')},
  crusader(c){holyBuff('wp',22,c.col,'홀리 웨폰')},
  moly(c){
    holyBuff('my',16,0xfff2a0,'홀리 몰리');
    let acc=.6;   /* while it lasts, holy light also strikes up to 3 nearby enemies */
    act(16,(t,dt)=>{acc+=dt;if(acc<.8)return;acc-=.8;
      const l=mobsIn(P.x,P.z,11).sort((a,b)=>d2(a.x,a.z,P.x,P.z)-d2(b.x,b.z,P.x,P.z)).slice(0,3);
      for(const m of l){pillar(m.x,m.z,0xfff2a0,9,.35);flashDisc(m.x,m.z,2,0xffe27a,.3);sHit(c,m,1.6,{noProc:true})}
      if(l.length)sfx('hit_metal',.4)});
  },
  dragoon(c){
    P.hidden=true;P.iframes=Math.max(P.iframes,1.6);burst(P.x,1,P.z,30,c.col,8,.5,0);pillar(P.x,P.z,c.col,24,.4);sfx('dash');
    const pt=aimPoint(16);telegraph(pt.x,pt.z,5.5,1.1,()=>{},c.col);
    later(1.1,()=>{P.hidden=false;blinkTo(pt.x,pt.z);sArea(c,pt.x,pt.z,5.5,4.6,{kb:14,burn:.4,big:true});boom(pt.x,pt.z,5.5,c.col,1.1);pillar(pt.x,pt.z,0xff7a2a,20,.6);ringBurst(pt.x,.8,pt.z,50,0xff7a2a,14,.6);netFx('nova',{x:pt.x,z:pt.z,r:5.5,c:c.col})});
  },
  halberdier(c){
    const g=grp(P.x,1.2,P.z),bl=[0,1].map(()=>{const b=grp(0,0,0,g);part(b,'box',0x8a5a3a,.2,.2,2.6);part(b,'cone',0xffe0c0,.9,1.4,.3,0,0,1.8,.8).rotation.x=Math.PI/2;b.add(glow(c.col,2.5,.6));return b});
    const cool=new Map(),x=P.x,z=P.z;
    act(2.4,(t,dt)=>{const r=1.5+t*4.2;bl.forEach((b,i)=>{const an=t*9+i*Math.PI,bx=Math.sin(an)*r,bz=Math.cos(an)*r;b.position.set(bx,0,bz);b.rotation.y=an+Math.PI/2;emit(x+bx,1.2,z+bz,0,0,0,.35,c.col,0);
      for(const m of mobsIn(x+bx,z+bz,1.7))if(!(cool.get(m)>t)){cool.set(m,t+.35);sHit(c,m,1.9,{x,z,kb:5})}})},null,g);
    sfx('slash');netFx('nova',{x,z,r:8,c:c.col});
  },
  brawler(c){
    const m=aimMob(8);if(!m){UI.toast('가까운 대상이 없습니다');return false}
    const a=c.a,x0=P.x,z0=P.z,sx=m.x,sz=m.z,tx=P.x+a.x*10,tz=P.z+a.z*10;freezeMob(m,1.2);P.atkAnim=0;P.atkDur=.5;sHit(c,m,1,{noProc:true});
    act(.55,t=>{const u=t/.55;if(valid(m)&&!m.ghost&&!m.duel){m.x=lerp(sx,tx,u);m.z=lerp(sz,tz,u);m.kx=m.kz=0;if(m.m&&m.m.g)m.m.g.position.y=Math.sin(u*Math.PI)*5}},
      ()=>{if(m.duel)duelMoveOut(tx,tz);if(m.m&&m.m.g)m.m.g.position.y=0;sArea(c,tx,tz,4.5,4.2,{kb:12,freeze:1,big:true});boom(tx,tz,4.5,c.col,.9);hitStop(.08)});
    sfx('hit');
  },
  zenmaster(c){
    const g=grp(P.x,0,P.z);flatDisc(g,11,0x9fffe8,.14);flatRing(g,11,c.col,.8);const hand=part(g,'box',0xeafff8,.15,.1,9,0,.2,0,1);
    for(const m of mobsIn(P.x,P.z,11)){freezeMob(m,m.elite?6:3)}clearShots(P.x,P.z,11);
    act(3,(t,dt)=>{hand.rotation.y-=dt*.6;clearShots(g.position.x,g.position.z,11)},()=>{sArea(c,g.position.x,g.position.z,11,3.4,{big:true});boom(g.position.x,g.position.z,11,c.col,.9)},g);
    sfx('ice');netFx('nova',{x:P.x,z:P.z,r:11,c:c.col});
  },
  gunslinger(c){
    let acc=0,an=0;
    act(2.5,(t,dt)=>{acc+=dt;P.spinT=Math.max(P.spinT,.02);while(acc>=.06){acc-=.06;an+=.55;
      for(const off of[0,Math.PI]){const x=Math.sin(an+off),z=Math.cos(an+off);spawnPB({kind:'arrow',x:P.x+x,z:P.z+z,vx:x*40,vz:z*40,r:.4,dmg:c.atk*.75*c.m,life:.45,pierce:2,col:c.col,el:c.el,eatk:c.atk})}sfx('shot',.35)}});
  },
  grenadier(c){
    const a=c.a;
    for(let i=0;i<8;i++)later(.15+i*.13,()=>{const x=P.x+a.x*(4+i*2.4),z=P.z+a.z*(4+i*2.4);dropStar(x,z,c.col,3.5,.45,()=>{sArea(c,x,z,3.4,2.4,{kb:7,burn:.3,big:true});boom(x,z,3.4,c.col,.6)});telegraph(x,z,3.4,.45,()=>{},c.col)});
    const g=grp(P.x-a.x*14,13,P.z-a.z*14);part(g,'box',0x4a5260,1.2,.9,5);part(g,'box',0x6a7280,7,.2,1.4);g.rotation.y=Math.atan2(a.x,a.z);const x0=g.position.x,z0=g.position.z;
    act(1.4,t=>{g.position.set(x0+a.x*t*30,13,z0+a.z*t*30)},null,g);sfx('tele');
  },
  spiritcaller(c){
    /* 세계수: a towering tree grows out of a rune seal: twisted roots, glowing veins, branching limbs, a layered canopy, orbiting spirit lights and falling leaves */
    const x=P.x+c.a.x*3,z=P.z+c.a.z*3,g=grp(x,0,z),tree=worldTreeBuild(c.col);g.add(tree.g);
    const seal=flatRing(g,8,c.col,.5),seal2=flatRing(g,5.4,0xe0ff90,.4,.14),seal3=flatRing(g,2.6,c.col,.55,.15);flatDisc(g,8,c.col,.12);
    let acc=0,heal=0,pulse=0;
    act(9,(t,dt)=>{tree.up(t);seal.rotation.z=t*.4;seal2.rotation.z=-t*.7;seal3.rotation.z=t*1.2;acc+=dt;heal+=dt;pulse+=dt;
      if(t<.9&&Math.random()<dt*40)emit(x+rnd(-2,2),.2,z+rnd(-2,2),0,rnd(3,7),0,.8,0x9affb0,0);
      if(pulse>=1.5){pulse-=1.5;shockRing(x,z,8,0x7ad86a,.7);burst(x,5+rnd(0,3),z,10,0xb6ff9a,3,1,3)}
      if(heal>=1){heal-=1;if(d2(P.x,P.z,x,z)<64&&P.hp<S.maxHp){healP(Math.round(S.maxHp*.04));burst(P.x,.5,P.z,8,0x9affb0,2,.7,-2)}}
      if(acc>=.9){acc-=.9;for(const m of mobsIn(x,z,8).slice(0,5)){const n=8;for(let i=1;i<=n;i++)emit(lerp(x,m.x,i/n),.4+Math.sin(i/n*Math.PI)*.8,lerp(z,m.z,i/n),0,2,0,.5,i%2?0x7ad86a:0xc8ffa0,0);pillar(m.x,m.z,0x5ac86a,4,.3);burst(m.x,.4,m.z,8,0x7ad86a,5,.4,6);sHit(c,m,1.2,{x,z,freeze:.4,noProc:true})}}},
      ()=>{burst(x,4,z,46,0x7ad86a,9,1,3);burst(x,6,z,20,0xe0ffb0,5,1.2,2);shockRing(x,z,10,0x7ad86a,.6)},g);
    sfx('level');shockRing(x,z,9,c.col,.6);burst(x,1,z,30,0x9affb0,8,.8,-2);cam.shake=Math.max(cam.shake,.25);netFx('nova',{x,z,r:8,c:c.col});
  },
  necromancer(c){
    for(let i=0;i<6;i++){
      const an=i/6*TAU,g=grp(P.x+Math.sin(an)*2,0,P.z+Math.cos(an)*2);part(g,'ball',0xe8e0d0,.8,.8,.8,0,1.5,0);part(g,'box',0xd0c8b8,.5,.8,.3,0,.8,0);for(const s of[-1,1]){part(g,'box',0xd0c8b8,.16,.6,.16,s*.18,.3,0);part(g,'ball',0xa070ff,.18,.18,.18,s*.18,1.55,.36,1.5)}
      act(5,(t,dt)=>{const m=nearTo(g.position.x,g.position.z,18);if(t<.3||!m)return;const dx=m.x-g.position.x,dz=m.z-g.position.z,d=Math.hypot(dx,dz)||1;
        g.position.x+=dx/d*(9+i*.5)*dt;g.position.z+=dz/d*(9+i*.5)*dt;g.position.y=Math.abs(Math.sin(t*14+i))*.4;g.rotation.y=Math.atan2(dx,dz);if(d<m.r+.8)return true},
        ()=>{const x=g.position.x,z=g.position.z;sArea(c,x,z,2.8,2,{kb:5});boom(x,z,2.8,c.col,.3)},g);
      burst(g.position.x,.3,g.position.z,10,0x9a6aff,4,.5,6);
    }
    sfx('magic');netFx('nova',{x:P.x,z:P.z,r:3,c:c.col});
  },
  reaper(c){
    const r=8,list=mobsIn(P.x,P.z,r);sArea(c,P.x,P.z,r,3,{kb:3,big:true});
    slashArc(P.x,P.z,0,r,TAU-.01,c.col,.45);slashArc(P.x,P.z,2,r*.7,TAU-.01,0xffffff,.3);boom(P.x,P.z,r,c.col,.7);
    list.slice(0,10).forEach((m,i)=>{const sx=m.x,sz=m.z,g=grp(sx,1.5,sz);g.add(glow(0xbfaaff,1.8,.9));part(g,'ball',0xffffff,.35,.35,.35,0,0,0,1);
      act(.6+i*.05,t=>{const u=(t/(.6+i*.05))**2;g.position.set(lerp(sx,P.x,u),1.5+Math.sin(u*Math.PI)*3,lerp(sz,P.z,u))},()=>healP(Math.round(S.maxHp*.035)),g)});
    sfx('slash');netFx('slash',{x:P.x,z:P.z,f:0,r,a:6.2,c:1});
  },
  doomknight(c){
    P.buff={t:6,aps:1.2,atk:1.35,spd:1.15};P.shield=Math.min(S.maxHp*.8,P.shield+S.maxHp*.3);boom(P.x,P.z,5,c.col,1);pillar(P.x,P.z,c.col,16,.8);let acc=0;
    act(6,(t,dt)=>{const k=t<.3?1+t*2.7:t>5.6?1.8-(t-5.6)*2:1.8;if(PM){if(!PM.base)PM.base=PM.g.scale.x||1;PM.g.scale.setScalar(PM.base*k)}acc+=dt;if(Math.random()<dt*30)emit(P.x+rnd(-1,1),rnd(.3,4),P.z+rnd(-1,1),0,2,0,.5,c.col,0);
      if(acc>=.55){acc-=.55;sArea(c,P.x,P.z,5.5,1.3,{kb:6,freeze:.25});shockRing(P.x,P.z,5.5,c.col,.35);burst(P.x,.2,P.z,14,0x4a2a6a,7,.35,12);sfx('hit_stone');cam.shake=Math.max(cam.shake,.3)}},()=>{if(PM&&PM.base)PM.g.scale.setScalar(PM.base)});
    sfx('level');netFx('nova',{x:P.x,z:P.z,r:5.5,c:c.col});
  }
};

/* ---------- 성직자: 홀리 버프 (홀리 아머/웨폰/몰리, 파티 전체) + 지정 힐 ---------- */
const HB_DEF={ar:{n:'홀리 아머',col:'#9fd0ff'},wp:{n:'홀리 웨폰',col:'#ffe27a'},my:{n:'홀리 몰리',col:'#fff2a0'}};
const hbOn=k=>!!(P&&P.hb&&P.hb[k]&&P.hb[k].t>0);
const hbAr=()=>hbOn('ar')||hbOn('my'),hbWp=()=>hbOn('wp')||hbOn('my');
function partyPeers(){const r=[];if(typeof NET!=='undefined'&&NET.party)for(const n of NET.party.members){if(n===SES.name)continue;const p=NET.peers[n];if(p&&p.got&&!p.dead)r.push(p)}return r}
function applyHB(k,dur,pw,fromSelf){
  if(!HB_DEF[k]||!P||P.dead)return;P.hb=P.hb||{};P.hb[k]={t:dur,pw:pw||1};
  const col=parseInt(HB_DEF[k].col.slice(1),16);shockRing(P.x,P.z,4.5,col,.5);pillar(P.x,P.z,col,10,.6);burst(P.x,1,P.z,20,col,7,.7,3);sfx('level');dmgNum(P.x,3.4,P.z,HB_DEF[k].n,'info');
  hbHud(true);
}
function holyBuff(k,dur,col,name){
  const pw=1+Math.min(99,SES.pf.level)/100,to=(NET&&NET.on&&NET.party)?NET.party.members.filter(n=>n!==SES.name):[];
  applyHB(k,dur,pw,true);
  if(to.length)netSend('cb',{to,from:SES.name,k,d:dur,pw});
  netFx('nova',{x:P.x,z:P.z,r:4,c:col});
}
function onCb(d){
  if(!d||!Array.isArray(d.to)||!d.to.includes(SES.name)||!NET.party||!NET.party.members.includes(d.from)||!HB_DEF[d.k])return;
  applyHB(d.k,clamp(+d.d||0,1,30),clamp(+d.pw||1,1,2.5));
}
function onCh(d){
  if(!d||d.to!==SES.name||!NET.party||!NET.party.members.includes(d.from)||P.dead)return;
  const pct=clamp(+d.pct||0,0,.9),n=Math.round(S.maxHp*pct);healP(n);
  if(d.sh)P.shield=Math.min(S.maxHp*.8,P.shield+S.maxHp*clamp(+d.sh,0,.3));
  pillar(P.x,P.z,0x6bff9a,8,.5);shockRing(P.x,P.z,3,0x6bff9a,.5);sfx('level');
}
function healSelfFx(pct,tier){
  healP(Math.round(S.maxHp*pct));if(tier>=3)P.shield=Math.min(S.maxHp*.8,P.shield+S.maxHp*.1);
  pillar(P.x,P.z,0x6bff9a,9,.5);shockRing(P.x,P.z,3+tier,0x9fffd0,.5);ringBurst(P.x,.6,P.z,16,0x9fffd0,7,.5);sfx('level');
}
function healOtherFx(tg,pct,tier){
  netSend('ch',{to:tg.name,from:SES.name,pct,sh:tier>=3?.1:0});
  boltFx(P.x,P.z,tg.x,tg.z,0x6bff9a);pillar(tg.x,tg.z,0x6bff9a,9,.5);shockRing(tg.x,tg.z,3+tier,0x9fffd0,.5);burst(tg.x,1.4,tg.z,14,0x6bff9a,6,.6,3);
  dmgNum(tg.x,3.4,tg.z,'+'+Math.round(pct*100)+'%','heal');sfx('level');
}
const HM={g:null};
function hmMarker(){
  if(!HM.g){const g=grp(0,0,0);part(g,'box',0x6bff9a,.38,1.2,.38,0,0,0,1.3);part(g,'box',0x6bff9a,1.2,.38,.38,0,0,0,1.3);g.add(glow(0x6bff9a,3.2,.75));g.visible=false;entG.add(g);HM.g=g}
  return HM.g;
}
function aimedMember(){
  const L=partyPeers();if(!L.length)return null;
  const a=noMouse()?{x:Math.sin(P.face),z:Math.cos(P.face)}:aimDir(),af=Math.atan2(a.x,a.z);
  let best=null,bs=1e9;
  for(const p of L){const dx=p.x-P.x,dz=p.z-P.z,d=Math.hypot(dx,dz);if(d>42)continue;const ang=Math.abs(angDiff(af,Math.atan2(dx,dz)));if(ang>.75&&d>4)continue;const sc=ang+d*.012;if(sc<bs){bs=sc;best=p}}
  return best;
}
function healTick(dt){
  const hm=hmMarker();
  if(P.hs&&P.hs.t>0&&!P.dead){
    P.hs.t-=dt;const tg=aimedMember();P.hs.tg=tg;
    if(tg){hm.visible=true;hm.position.set(tg.x,4.7+Math.sin(G.t*6)*.25,tg.z);hm.rotation.y+=dt*2.5}else hm.visible=false;
  }else{if(P.hs)P.hs=null;hm.visible=false}
}
/* right mouse button: heal yourself */
function rightClickSkill(){
  if(!P||P.dead||UI.modal||!S||S.cls!=='cleric'||S.hidden||!skillOf('q'))return;
  P.selfHeal=true;P.hs=null;try{trySkill('q')}finally{P.selfHeal=false}
}
const HBF={el:null,t:0,last:''};
function hbHud(force){
  if(!HBF.el){
    const st=document.createElement('style');st.textContent='#hbf{position:fixed;left:12px;top:140px;z-index:18;display:flex;flex-direction:column;gap:4px;pointer-events:none}#hbf .c{padding:3px 10px 3px 8px;border-radius:12px;font-size:12px;font-weight:700;color:#fff;background:rgba(10,12,24,.8);border:1px solid var(--c);box-shadow:0 0 10px -2px var(--c);text-shadow:0 1px 2px #000}#hbf .c b{color:var(--c);margin-right:6px}';document.head.appendChild(st);
    const e=document.createElement('div');e.id='hbf';document.body.appendChild(e);HBF.el=e;
  }
  if(!force)return;HBF.last='';HBF.t=1;
}
function hbTick(dt){
  if(!P.hb)return;
  let any=false;for(const k in P.hb){const b=P.hb[k];if(b.t>0){b.t-=dt;any=true;if(b.t<=0){delete P.hb[k];HBF.last=''}}}
  if(any&&Math.random()<dt*10){const c=hbOn('my')?0xfff2a0:hbOn('wp')?0xffe27a:0x9fd0ff;emit(P.x+rnd(-.8,.8),rnd(.2,1.8),P.z+rnd(-.8,.8),0,1.2,0,.6,c,0)}
  if(!HBF.el)return;HBF.t-=dt;if(HBF.t>0)return;HBF.t=.25;
  let h='';for(const k of['my','wp','ar']){const b=P.hb[k];if(b&&b.t>0)h+='<div class="c" style="--c:'+HB_DEF[k].col+'"><b>'+HB_DEF[k].n+'</b>'+Math.ceil(b.t)+'초</div>'}
  if(h!==HBF.last){HBF.last=h;HBF.el.innerHTML=h}
}
/* holy hit effects (called from dealMob) */
function holyProc(m,base){
  const wp=hbWp(),ar=hbAr();if(!wp&&!ar)return;
  const my=hbOn('my'),pw=Math.max(1,...Object.values(P.hb||{}).map(b=>b.pw||1));
  if(wp){const k=hbOn('wp')?1:.7;
    dealMob(m,base*.22*k*pw,{noProc:true,noKb:true});
    if(Math.random()<.3*k){for(const q of MOBS){if(q===m||q.dead||q.spawning)continue;if(d2(q.x,q.z,m.x,m.z)<3.2*3.2)dealMob(q,base*.4*k*pw,{noProc:true,noKb:true})}
      shockRing(m.x,m.z,3.4,0xffe27a,.3);flashDisc(m.x,m.z,2.6,0xfff2a0,.3);burst(m.x,1.2,m.z,10,0xffe27a,6,.4,6)}}
  if(ar){const k=hbOn('ar')?1:.7;P.shield=Math.min(S.maxHp*.4,P.shield+S.maxHp*.012*k*pw);if(Math.random()<.25)shockRing(P.x,P.z,2.2,0x9fd0ff,.3)}
}
/* assassin Q reacts to the button being held: keyboard, touch button or the skill icon */
const qHeld=()=>!!(keys.q||mv.q),dashHeld=()=>!!(keys[' ']||mv.dash);
/* where a glide moves: joystick / facing on touch, toward the mouse on PC (null: already on the cursor) */
function qDir(){
  if(noMouse()){if(save.kbMode&&!mv.on&&(P.ix||P.iz))return{x:P.ix,z:P.iz};const l=mv.on?Math.hypot(mv.x,mv.z):0;return l>.2?{x:mv.x/l,z:mv.z/l}:{x:Math.sin(P.face),z:Math.cos(P.face)}}
  const mx=mouse.gx-P.x,mz=mouse.gz-P.z,l=Math.hypot(mx,mz);return l<1?null:{x:mx/l,z:mz/l};
}
/* double tap and hold: spread the cloak and glide; press again above an enemy to plunge */
function qPress(){
  const sk=skillOf('q');if(!sk||sk.fx!=='r_q'||P.stunT>0)return false;
  if(P.glide){qPlunge(sk);return true}
  const t=P.qClock||0;
  if(P.qLast!=null&&t-P.qLast<.35)P.qArm=t;   // second tap: becomes a glide if kept held
  P.qLast=t;return false;
}
/* black cloak: two waving sheets (violet underneath shows as a rim) with a pointed hem */
const CAPE_N=8;
function capeBuild(){
  const g=grp(0,0,0),sheets=[];
  for(const[col,k,dy]of[[0x6a2fb8,1.09,-.05],[0x07060b,1,0]]){
    const geom=new THREE.PlaneGeometry(1,1,CAPE_N,CAPE_N),m=new THREE.Mesh(geom,new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide}));
    m.frustumCulled=false;g.add(m);sheets.push({geom,k,dy});
  }
  part(g,'box',0x07060b,1,.22,.34,0,1.78,-.12);part(g,'box',0xb27aff,.2,.2,.2,0,1.86,.02,1);   // collar and clasp
  g.userData.sheets=sheets;return g;
}
/* t: seconds airborne, open: 0 folded .. 1 fully spread */
function capeWave(g,t,open){
  for(const sh of(g.userData&&g.userData.sheets)||[]){
    const pos=sh.geom.attributes&&sh.geom.attributes.position;if(!pos||!pos.setXYZ)continue;
    for(let j=0;j<=CAPE_N;j++)for(let i=0;i<=CAPE_N;i++){
      const u=i/CAPE_N-.5,v=j/CAPE_N,w=(.9+3.4*Math.pow(v,.8)*(.35+.65*open))*sh.k;
      const hem=Math.pow(v,6)*(i%2?.55:0);   // every other column pulls in: ragged points
      const flap=Math.sin(t*9-v*5+Math.abs(u)*4)*.22*v;
      pos.setXYZ(j*(CAPE_N+1)+i,u*w,1.74+sh.dy-v*.75+Math.abs(u)*v*1.1*open+flap,-.15-v*2.5*sh.k+hem+Math.abs(u)*v*.5);
    }
    pos.needsUpdate=true;
  }
}
function capeFree(g){
  entG.remove(g);
  for(const c of g.children||[]){if(c.geometry&&c.geometry.type==='PlaneGeometry'){c.geometry.dispose();c.material.dispose()}}
}
function capeDrop(){if(!P.cape)return;capeFree(P.cape);P.cape=null}
/* nothing hits while airborne, including the float and the descent */
const qAloft=()=>!!(P&&P.glide);
const GLIDE_H=3.2,GLIDE_UP=.45,GLIDE_DOWN=.45;
/* hidden classes: double tap dash and keep holding → spread the wings and fly (faster and higher than the assassin's glide) */
const FLY_H=4.4,FLY_SPD=4.2,FLY_MIN=.5;
const flyCol=()=>{const h=HIDDEN[hidOn(SES.pf)];return h?parseInt(h.col.slice(1),16):0xffffff};
function dashPress(){   // returns after noting the tap; the normal dash still happens on a single tap
  if(!P||P.dead||!S.hidden||P.glide)return;
  const t=P.qClock||0;if(P.dLast!=null&&t-P.dLast<.35)P.dArm=t;P.dLast=t;
}
function qGlideStart(fly){
  P.leap=null;P.glide={t:0,h:0,land:0,from:0,rise:0,base:0,dir:P.face,fly:!!fly};sfx('dash');
  capeDrop();
  if(fly){const c=flyCol();shockRing(P.x,P.z,4,c,.5);burst(P.x,1.2,P.z,26,c,9,.7,-1,2);burst(P.x,1.2,P.z,12,0xffffff,6,.6,-1,2);cam.shake=Math.max(cam.shake,.25);return}
  P.cape=capeBuild();capeWave(P.cape,0,0);P.cape.position.set(P.x,0,P.z);P.cape.rotation.y=P.face;entG.add(P.cape);
}
function qGlideStep(dt){
  const G=P.glide,held=G.fly?(dashHeld()||G.t<FLY_MIN):qHeld(),H=G.fly?FLY_H:GLIDE_H;G.t+=dt;
  if(P.dead||P.stunT>0){P.glide=null;return}
  if(!held&&!G.land){G.land=1e-6;G.from=G.h}   // let go: start landing at once
  else if(held&&G.land){G.land=0;G.rise=0;G.base=G.h}   // pressed again on the way down: climb back up
  let open,u=0;
  if(G.land){   // sink back down softly
    G.land+=dt;u=Math.min(1,G.land/GLIDE_DOWN);const k=u*u*(3-2*u);G.h=G.from*(1-k);open=1-k;
  }else{   // ease up, then bob gently
    G.rise+=dt;const r=Math.min(1,G.rise/GLIDE_UP),k=r*r*(3-2*r);G.h=G.base+(H-G.base)*k+Math.sin(G.t*5)*.15*k;open=Math.max(k,G.base/H);
  }
  let d=qDir();
  if(save.kbMode&&!IS_TOUCH&&!mv.on){   // movement keys give only 8 directions: turn toward them smoothly instead of snapping
    if(P.ix||P.iz)G.dir=lerpAng(G.dir,Math.atan2(P.ix,P.iz),1-Math.exp(-dt*9));
    d={x:Math.sin(G.dir),z:Math.cos(G.dir)};
  }
  if(d){const step=effSpd()*(G.fly?FLY_SPD:2)*dt*(.5+.5*open);blinkTo(P.x+d.x*step,P.z+d.z*step,true);P.face=Math.atan2(d.x,d.z)}
  if(G.land){   // coming down over a pond or rock: drift to its edge instead of popping out
    const e={x:P.x,z:P.z};pushOut(e,P.r);const l=Math.hypot(e.x-P.x,e.z-P.z);
    if(l>.05){const m=Math.min(l,dt*24);P.x+=(e.x-P.x)/l*m;P.z+=(e.z-P.z)/l*m}
    if(u>=1&&(l<=.05||G.land>1.5)){if(G.fly){const c=flyCol();shockRing(P.x,P.z,3.5,c,.4);burst(P.x,.6,P.z,22,c,8,.5,2,1);P.dashCd=Math.max(P.dashCd,1.5*(1-S.cdr))}P.glide=null;return}
  }
  if(P.cape){P.cape.position.set(P.x,G.h,P.z);P.cape.rotation.y=P.face;capeWave(P.cape,G.t,open)}
  if(G.fly){const c=flyCol(),sp=Math.hypot(d?d.x:0,d?d.z:0)>0?1:0;   // feathers and light streaming behind
    for(let i=0;i<3;i++)emit(P.x+rnd(-1.2,1.2),G.h+rnd(.2,2),P.z+rnd(-1.2,1.2),rnd(-.6,.6)-(d?d.x*7:0),rnd(-1,.6),rnd(-.6,.6)-(d?d.z*7:0),.5,i?c:0xffffff,0);
    if(sp&&Math.random()<dt*14)shockRing(P.x,P.z,1.6,c,.3)}
  else if(Math.random()<dt*20)emit(P.x+rnd(-.8,.8),G.h+rnd(.6,1.4),P.z+rnd(-.8,.8),0,-1,0,.35,0x4a2a78,0);
}
function qPlunge(sk){
  const l=mobsIn(P.x,P.z,6).sort((a,b)=>d2(a.x,a.z,P.x,P.z)-d2(b.x,b.z,P.x,P.z));
  if(!l.length)return;   // nothing below: keep gliding
  const m=l[0],y0=P.glide.h;P.glide=null;P.iframes=Math.max(P.iframes,.35);P.qGuard=.8;P.cd.q=P.cdMax.q||0;P.face=Math.atan2(m.x-P.x,m.z-P.z);
  P.leap={t:0,dur:.18,x0:P.x,z0:P.z,x1:m.x,z1:m.z,h:0,y0,done:()=>{
    const c={atk:effAtk(),col:sk.col,el:sk.el||null,m:sk.el?1.3:1,sk};
    sArea(c,P.x,P.z,5,7,{kb:8,big:true,crit:true});shockRing(P.x,P.z,5.5,c.col,.4);flashDisc(P.x,P.z,5,c.col,.3);burst(P.x,.6,P.z,30,c.col,10,.5,4);
    cam.shake=Math.max(cam.shake,.5);hitStop(.08);sfx('slash');netFx('nova',{x:P.x,z:P.z,r:5,c:c.col})}};
}
/* minimum time between two Q presses that jump */
const Q_HOP=.36;   // just over the double-tap window, so a double tap never dashes twice
/* Q: charges, full refill (x skill cd), damage of a dash / of one line in the burst, pause before the burst, dash length without a target, half width */
const Q_STOCK=3,Q_FULL=1.6,Q_CUT=1.9,Q_BURST=2.2,Q_PAUSE=1,Q_FREE=10,Q_WIDE=1.8;
const qHopWait=()=>(P.qNext||0)>(P.qClock||0);
function onLine(L,wide){
  const dx=L.x1-L.x0,dz=L.z1-L.z0,len=Math.hypot(dx,dz)||1;
  return mobsIn((L.x0+L.x1)/2,(L.z0+L.z1)/2,len/2+4).filter(e=>{const rx=e.x-L.x0,rz=e.z-L.z0,t=(rx*dx+rz*dz)/len,side=Math.abs(rx*dz-rz*dx)/len;return side<=e.r+wide&&t>=-e.r&&t<=len+e.r});
}
/* a kill by Q (even one the server confirms late) fills every charge again */
function qRefill(set){act(1.8,()=>{for(const e of set)if(e.dead&&!e.executed){e.executed=true;P.cd.q=0;dmgNum(P.x,3.2,P.z,'처형','info')}})}
/* the blade goes back in its sheath: every cut line flashes and bursts; a target crossed by several lines takes each of them */
function qSheathe(st){
  if(!st||st.done||P.dead){if(st)st.done=true;return}
  st.done=true;const c=st.c,n=st.lines.length,full=n>=Q_STOCK,hits=new Map();
  for(const L of st.lines){
    bladeLine(L.x0,L.z0,L.x1,L.z1,st.col,full?1.5:.9,.34,1);bladeLine(L.x0,L.z0,L.x1,L.z1,0xffffff,full?.5:.3,.24,1.05);
    netFx('shadow',{x:L.x0,z:L.z0,x2:L.x1,z2:L.z1,c:0xffffff});
    for(const e of onLine(L,Q_WIDE+.3))hits.set(e,(hits.get(e)||0)+1);
  }
  for(const[e,k]of hits){
    if(!alive(e))continue;st.killed.add(e);
    sHit(c,e,Q_BURST*k*(full?1.5:1),{crit:true,big:true,kb:5});cutX(e.x,e.z,1.8+k*.7,st.col,0);if(k>1)cutX(e.x,e.z,2.6+k*.6,0xffffff,.07);
    burst(e.x,1.2,e.z,balOn()?6:12,st.col,9,.4,6);
  }
  if(full)dmgNum(P.x,3.8,P.z,'일섬!','info');
  sfx('slash');if(hits.size){sfx('boom');hitStop(full?.14:.07);cam.shake=Math.max(cam.shake,full?.8:.4)}
  qRefill(st.killed);
}
/* long jump with no target: toward the stick / keys, else the mouse or facing */
/* assassin Q is a charge gauge: usable at any charge (spammable), power grows with the charge, a full gauge gets a bonus */
const qCharge=()=>P.cdMax.q>0?clamp(1-P.cd.q/P.cdMax.q,0,1):1;
const qPower=ch=>ch>=1?1.4:.08+.82*ch;
/* returns false when the skill could not be used */
function castFx(sk){
  const atk=effAtk()*(archSyn()?ARCH_SYN.atk:1)*(S.hidden?HID_SKILL:1),a=aimDir(),c={atk,a:{x:a.x,z:a.z},col:sk.col,el:sk.el||null,m:sk.el?1.3:1,sk,charge:sk.fx==='r_q'?qCharge():1};
  const ambush=P.stealth>0&&sk.fx!=='r_q'&&sk.fx!=='r_e';
  if(ambush)c.atk*=2.5;
  if(SK[sk.fx](c)===false)return false;
  if(ambush)P.stealth=0;
  if(c.el==='holy'){P.shield=Math.min(S.maxHp*.8,P.shield+S.maxHp*.14);shockRing(P.x,P.z,3,sk.col,.5)}
  if(c.el)ringBurst(P.x,.8,P.z,18,sk.col,8,.5);
}
