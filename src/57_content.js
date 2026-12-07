/* ================= crafted gear, lucky boxes, rift tower, bounties ================= */
/* ---- ten more crafted pieces. Server: rw_recipe / rw_crafted_bases must match these ---- */
{
  /* shaped like the thing they make; the server only checks ingredient totals */
  const add=(id,base,name,grade,key,pattern)=>{UNAMES[base]=name;RECIPES.push({id,base,grade,key,pattern})};
  add('c_crystal','sword_4_4','수정 심장검','4등급 제작',{'M': 'mat:m4', 'C': 'mat:core', 'W': 'mat:wood'},['..M..', '.MCM.', '..M..', '..W..', '.W.W.']);
  add('c_storm','archer_5_4','폭풍깃 활','5등급 제작',{'M': 'mat:m5', 'W': 'mat:wood', 'C': 'mat:core', 'R': 'rune:storm'},['.MW..', 'M..W.', 'MCR.W', 'M..W.', '.M...']);
  add('c_void','wand_6_4','공허의 눈 지팡이','6등급 제작',{'M': 'mat:m6', 'E': 'mat:m3', 'C': 'mat:core', 'R': 'rune:void'},['.EME.', 'MMCMM', '..E..', '..C..', '..R..']);
  add('c_frost','lancer_7_4','빙룡의 창','7등급 제작',{'M': 'mat:m7', 'C': 'mat:core', 'W': 'mat:wood', 'R': 'rune:snow'},['.CMC.', '.MMM.', '..C..', 'WWRWW', '.M.M.']);
  add('c_sun','monk_8_4','태양왕의 건틀렛','8등급 제작',{'M': 'mat:m8', 'C': 'mat:core', 'R': 'rune:desert'},['.MMM.', 'MCRCM', '.MCM.', '..M..', '..C..']);
  add('c_star','gunner_9_4','성좌의 총','9등급 제작',{'M': 'mat:m9', 'C': 'mat:core', 'R': 'rune:sky'},['MMMMM', 'MCCCM', '.MRC.', '..MC.', '..M..']);
  add('c_abyss','sword_10_4','심연 포식검','10등급 제작',{'M': 'mat:m10', 'C': 'mat:core', 'R': 'rune:abyss'},['.MMM.', '.MCM.', 'MMCMM', '.MCM.', 'CMRRC']);
  add('c_heart','body_6_plate_4','수정 심장 갑옷','6등급 제작',{'M': 'mat:m6', 'C': 'mat:core', 'R': 'rune:crystal'},['M...M', 'MCRCM', '.M.M.', '.....', '.....']);
  add('c_king','gloves_8_leather_4','사막왕의 장갑','8등급 제작',{'M': 'mat:m8', 'C': 'mat:core', 'R': 'rune:desert'},['M.M.M', 'MCMCM', '.CR..', '.....', '.....']);
  add('c_robe','body_8_cloth_4','별무리 로브','8등급 제작',{'M': 'mat:m9', 'C': 'mat:core', 'R': 'rune:sky'},['M.C.M', 'MMRMM', '.CMC.', '..CM.', '.....']);
  /* attack sits between the dropped weapon of its tier and the next tier */
  Object.assign(UATK,{sword_4_4:95,archer_5_4:150,wand_6_4:235,lancer_7_4:355,monk_8_4:520,gunner_9_4:700,sword_10_4:830});
  /* crafted armour: 30% above the ordinary piece of the same tier and set */
  for(const[b,col]of[['body_6_plate_4','#6ee7ff'],['gloves_8_leather_4','#ffc45a'],['body_8_cloth_4','#b9a8ff']]){
    const def=Math.round(ADEF[wTier(b)-1]*ASLOT_W[aSlot(b)]*ASETS[aSet(b)].def*1.3);
    UARMOR[b]={def,hp:Math.round(def*ASETS[aSet(b)].hp*1.6),col,mat:ASETS[aSet(b)].n,icon:aSlot(b),d:'제작대에서만 만들 수 있는 방어구입니다.'};
  }
}

/* ---- lucky boxes (rolled by the server: rw_box) ---- */
const BOXES={
  box1:{name:'행운 상자',price:5000,need:1,col:'#7fd35a',odds:'물약 4개 45% · 1~4지역 재료 12개 27% · 룬 Ⅰ 12% · 3~4등급 무기 11% · 골드 1만 4% · 5등급 무기 1%'},
  box2:{name:'리프트 상자',price:40000,need:30,col:'#4aa8ff',odds:'5~7지역 재료 10개 35% · 핵 2개 20% · 룬 Ⅱ 20% · 6등급 무기 12% · 6등급 방어구 8% · 골드 8만 4% · 8등급 무기 1%'},
  box3:{name:'심연 상자',price:200000,need:75,col:'#ff3a6a',odds:'8~10지역 재료 12개 30% · 핵 6개 25% · 룬 Ⅲ 22% · 9등급 무기 10% · 8등급 방어구 7% · 골드 40만 4% · 만물의 룬 1.7% · 10등급 무기 0.3%'}
};
function boxName(g){
  return g.kind==='gold'?fmtG(g.qty):g.kind==='weapon'?wName(g.base):g.kind==='armor'?armorName(g.base):g.kind==='rune'?(RUNES[g.base]?RUNES[g.base].name:g.base)+(g.grade&&g.base!=='all'?' '+RUNE_G[g.grade]:''):
    (g.kind==='mat'?(MATS[g.base]||{}).name:(POTIONS[g.base]||{}).name)+' x'+g.qty;
}
let boxLast=[],boxBusy=false;
/* 2 = jackpot, 1 = good, 0 = ordinary */
function boxRank(g){
  if((g.kind==='rune'&&g.base==='all')||(g.kind==='weapon'&&wTier(g.base)>=8)||(g.kind==='gold'&&g.qty>=400000))return 2;
  return (g.kind==='weapon'||g.kind==='armor')&&wTier(g.base)>=5||(g.kind==='rune'&&g.grade>=3)||g.base==='core'||g.kind==='gold'?1:0;
}
const BOX_RC=['#6a9ad8','#b86bff','#ffc23a'];
function boxEffect(kind,got){
  const old=$('boxfx');if(old&&old.parentNode)old.parentNode.removeChild(old);
  const b=BOXES[kind],best=Math.max(0,...got.map(boxRank)),d=document.createElement('div');d.id='boxfx';
  d.style.cssText='--c:'+b.col;
  const ray=document.createElement('div');ray.className='ray';
  const chest=document.createElement('div');chest.className='chest';
  const faces='<div class="f fr1"></div><div class="f bk"></div><div class="f lf"></div><div class="f rt"></div>';
  chest.innerHTML='<div class="shadow"></div><div class="cube"><div class="f bt"></div>'+faces+'<div class="lid">'+faces+'<div class="f tp"></div></div><div class="lock"></div></div>';
  const hint=document.createElement('div');hint.className='hint';hint.textContent='상자를 눌러 여세요';
  const loot=document.createElement('div');loot.className='loot';
  const ok=document.createElement('button');ok.className='btn';ok.textContent='열기';
  for(const el of[ray,chest,hint,loot,ok])d.appendChild(el);
  document.body.appendChild(d);
  let opened=false,shaking=false,timers=[];
  const stop=()=>{for(const t of timers)clearTimeout(t);timers=[]};
  const close=()=>{stop();try{document.body.removeChild(d)}catch(e){}};
  /* a press starts it: small shakes, harder ones, then the lid gives way */
  const press=()=>{
    if(opened)return;if(shaking){open();return}
    shaking=true;ok.textContent='건너뛰기';hint.textContent='덜컹…';d.className='shake1';sfx('tele');
    timers=[setTimeout(()=>{d.className='shake2';sfx('equip')},600),setTimeout(()=>{d.className='shake3';sfx('equip')},1200),setTimeout(open,1850)];
  };
  const open=()=>{
    if(opened)return;opened=true;stop();
    d.className='open';d.style.cssText='--c:'+BOX_RC[best];ok.textContent='확인';
    sfx('boom');sfx('level');if(best===2)sfx('sparkle');
    const n=balOn()?10:best===2?40:22;
    for(let i=0;i<n;i++){const s=document.createElement('div'),a=Math.random()*TAU,r=80+Math.random()*170;s.className='spark';s.style.cssText='--x:'+(Math.cos(a)*r|0)+'px;--y:'+(Math.sin(a)*r|0)+'px';d.appendChild(s)}
    loot.innerHTML=got.map((g,i)=>{const k=boxRank(g);return'<div class="drop'+(k===2?' big':'')+'" style="--r:'+BOX_RC[k]+';animation-delay:'+(.15+i*.11).toFixed(2)+'s">'+esc(boxName(g))+'</div>'}).join('');
  };
  ok.onclick=()=>{if(opened)close();else press()};chest.onclick=press;
  return{press,open,close,el:d,loot};
}
function boxHtml(){
  let h='<div class="dim" style="margin-bottom:6px">골드로 여는 상자입니다. 확률은 아래에 적힌 그대로입니다.</div><div class="list" style="max-height:52vh">';
  for(const[k,b]of Object.entries(BOXES)){
    const lock=SES.pf.level<b.need;
    h+='<div style="border:1px solid '+b.col+';border-radius:8px;padding:8px;margin-bottom:6px"><div class="row sp"><b style="color:'+b.col+'">'+b.name+'</b><span class="gold">'+fmtG(b.price)+'</span></div><div class="dim" style="font-size:11px;margin:4px 0">'+b.odds+'</div>'+
      (lock?'<span class="red">Lv.'+b.need+' 이상</span>':'<div class="row" style="gap:6px"><button class="btn sm" data-a="boxopen" data-v="'+k+':1">1개 열기</button><button class="btn sm sec" data-a="boxopen" data-v="'+k+':10">10개 열기</button></div>')+'</div>';
  }
  if(boxLast.length)h+='<div style="font-weight:700;margin-top:4px">방금 나온 것</div>'+boxLast.map(g=>'<div>· '+esc(boxName(g))+'</div>').join('');
  return h+'</div>';
}
UI.handlers.boxopen=async v=>{
  const[k,n]=v.split(':'),q=+n,b=BOXES[k];if(boxBusy||!b)return;
  if(SES.pf.gold<b.price*q){UI.toast('골드가 부족합니다');return}
  if(q>1&&!(await UI.confirm(b.name+' '+q+'개를 '+fmtG(b.price*q)+'에 열까요?')))return;
  boxBusy=true;
  try{const r=await API.call('box',k,q);boxLast=r.got;derive();UI.refreshHud();
    boxEffect(k,r.got);
  }catch(e){UI.toast(errKo(e.message))}
  boxBusy=false;if(UI.rerender)UI.rerender();
};

/* ---- rift tower: floor after floor in a closed arena. Floors are reported to the server (rw_tower_act) ---- */
const TOWER_LV=75,TOWER_TIME=90,TOWER_MAX=75;
const TOWER_ATMO={bg:0x0a0618,sky:0x241a48,gr:0x100a22,hi:.65,sun:.45,sc:0xc8b8ff,rc:0x9a6aff,ri:.45,fd:.01};
const towerScale=f=>({ml:Math.min(110,90+Math.floor(f/2)),hp:Math.pow(1.08,f-1),dmg:Math.pow(1.04,f-1),n:Math.min(12,5+Math.floor(f/4))});
/* the colour of the tower changes every five floors */
const TOWER_COLS=[0x9a6aff,0x3ad8c8,0xff4a6a,0xffc23a,0x4aa8ff];
const STAIR={z0:-11,z1:-21.5,h:6,n:14,w:5};
function towerArena(){
  if(TW.arena)return TW.arena;
  const g=new THREE.Group();scene.add(g);
  const mat=(c,o)=>M(c,Object.assign({roughness:.85},o||{}));
  /* the colour-changing parts have materials of their own */
  const glowM=new THREE.MeshBasicMaterial({color:TOWER_COLS[0]}),softM=new THREE.MeshBasicMaterial({color:TOWER_COLS[0],transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  const add=(geo,m,x,y,z,par)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);(par||g).add(o);return o};
  const flat=(geo,m,y,par)=>{const o=add(geo,m,0,y,0,par);o.rotation.x=-Math.PI/2;return o};
  /* floating stone platform: a rim, two inlaid discs, and a tapering rock underneath */
  const top=add(new THREE.CylinderGeometry(TW_R+1.6,TW_R+1.6,.5,12),mat(0x37304f),0,-.26,0);top.receiveShadow=true;
  flat(new THREE.CircleGeometry(TW_R*.8,12),mat(0x453c64),.01).receiveShadow=true;
  flat(new THREE.CircleGeometry(TW_R*.42,12),mat(0x2c2646),.02).receiveShadow=true;
  add(new THREE.CylinderGeometry(TW_R+1,TW_R*.35,12,12),mat(0x221c34),0,-6.5,0);
  for(const r of[TW_R+.9,TW_R*.8,TW_R*.42])flat(new THREE.RingGeometry(r,r+.18,48),glowM,.04);
  const spoke=new THREE.PlaneGeometry(.14,TW_R*.38);
  for(let i=0;i<12;i++){const a=i/12*TAU,l=flat(spoke,glowM,.035);l.position.x=Math.sin(a)*TW_R*.61;l.position.z=Math.cos(a)*TW_R*.61;l.rotation.z=a}
  const circle=grp(0,.06,0,g);
  flat(new THREE.RingGeometry(4.6,4.85,6),softM,0,circle);flat(new THREE.RingGeometry(3,3.15,3),softM,0,circle);flat(new THREE.RingGeometry(5.6,5.75,48),softM,0,circle);
  /* arched colonnade around the edge, floating crystals above it */
  const pg=new THREE.BoxGeometry(1.2,7,1.2),pm=mat(0x564c7c),cap=new THREE.BoxGeometry(1.8,.5,1.8),oc=new THREE.OctahedronGeometry(.75,0),crystals=[];
  for(let i=0;i<14;i++){
    const a=(i+.5)/14*TAU,x=Math.sin(a)*(TW_R+2.2),z=Math.cos(a)*(TW_R+2.2),h=Math.cos(a)>.5?.35:1;   /* low in front, so the camera is not blocked */
    const p=add(pg,pm,x,3.5*h,z);p.scale.y=h;p.rotation.y=a;add(cap,pm,x,7*h+.2,z).rotation.y=a;
    const k=add(oc,glowM,x,7*h+1.8,z);k.scale.y=1.7;crystals.push({m:k,y:7*h+1.8,ph:i});
  }
  /* the spire behind, rising out of sight */
  const spire=grp(0,0,-(TW_R+17),g);
  for(let i=0;i<7;i++){const r=9-i*.9;add(new THREE.CylinderGeometry(r*.9,r,6,8),mat(i%2?0x2e2748:0x3a3158),0,-6+i*6,0,spire);flat(new THREE.RingGeometry(r*.9,r*.9+.4,24),glowM,0,spire).position.y=-2.9+i*6}
  /* drifting rocks and stars (left out in balance mode) */
  const decor=grp(0,0,0,g),rg=new THREE.DodecahedronGeometry(1,0),rm=mat(0x2a2440),rocks=[];
  for(let i=0;i<26;i++){const a=i*2.4,r=TW_R+7+(i*7)%16,o=add(rg,rm,Math.sin(a)*r,-4+(i*5)%11,Math.cos(a)*r,decor);o.scale.setScalar(.5+(i%4)*.55);rocks.push({m:o,y:o.position.y,ph:i})}
  try{const n=260,pos=new Float32Array(n*3);for(let i=0;i<n;i++){const a=Math.random()*TAU,r=TW_R+8+Math.random()*60;pos.set([Math.sin(a)*r,-18+Math.random()*30,Math.cos(a)*r],i*3)}
    const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(pos,3));decor.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xd8ccff,size:.35,fog:false})))}catch(e){}
  /* the stairway to the next floor, shown once a floor is cleared */
  const stair=grp(0,0,0,g),dz=(STAIR.z0-STAIR.z1)/STAIR.n,sg2=new THREE.BoxGeometry(STAIR.w,.35,dz+.05),sm=mat(0x6a5e94),edge=new THREE.BoxGeometry(STAIR.w,.08,.1);
  for(let i=0;i<STAIR.n;i++){const y=(i+1)*STAIR.h/STAIR.n,z=STAIR.z0-(i+.5)*dz;add(sg2,sm,0,y-.18,z,stair);add(edge,glowM,0,y,z+dz/2,stair)}
  const gate=grp(0,STAIR.h,STAIR.z1-.6,stair);
  for(const sx of[-2.9,2.9])add(new THREE.BoxGeometry(.7,5,.7),pm,sx,2.5,0,gate);
  add(new THREE.BoxGeometry(6.6,.7,.9),pm,0,5.2,0,gate);add(new THREE.PlaneGeometry(5,4.8),softM,0,2.5,0,gate);
  const guide=flat(new THREE.RingGeometry(2,2.35,32),glowM,.08,stair);guide.position.z=STAIR.z0+1;
  stair.visible=false;
  TW.fx={glowM,softM,circle,crystals,rocks,decor,stair,guide};
  return TW.arena=g;
}
function towerTheme(f){const c=TOWER_COLS[Math.floor((f-1)/5)%TOWER_COLS.length];TW.fx.glowM.color.set(c);TW.fx.softM.color.set(c);TW.col=c}
function towerDecor(dt){
  const x=TW.fx,t=G.t,low=balOn();
  x.decor.visible=!low;x.circle.rotation.y+=dt*.25;
  for(const k of x.crystals){k.m.position.y=k.y+Math.sin(t*1.6+k.ph)*.35;k.m.rotation.y+=dt*.8}
  if(!low)for(const r of x.rocks){r.m.position.y=r.y+Math.sin(t*.7+r.ph)*.6;r.m.rotation.y+=dt*.2}
  if(x.stair.visible){const k=1+Math.sin(t*5)*.08;x.guide.scale.set(k,k,1)}
}
/* floor cleared: the stairway appears; walking onto it carries you up to the next floor */
function towerStairs(){
  TW.ph='stairs';TW.fx.stair.visible=true;resetMobs();
  pillar(0,STAIR.z0+1,TW.col,12,1);shockRing(0,STAIR.z0+1,6,TW.col,.7);sfx('sparkle');UI.toast('계단이 나타났습니다. 올라가세요',2200);
}
const TW_CLIMB=2.4;
function towerClimb(dt){
  TW.wait+=dt;const k=Math.min(1,TW.wait/TW_CLIMB),z=lerp(STAIR.z0+.5,STAIR.z1,k),y=STAIR.h*clamp((STAIR.z0-z)/(STAIR.z0-STAIR.z1),0,1);
  P.x=lerp(TW.fromX,0,Math.min(1,k*3));P.z=z;P.vx=P.vz=P.ix=P.iz=0;P.face=Math.PI;P.iframes=1;
  if(PM){PM.g.position.set(P.x,y,P.z);PM.g.rotation.y=Math.PI;animHeroFor(PM,G.t,6,-1,false,1)}
  if(TW.fade)TW.fade.style.opacity=clamp((k-.65)/.35,0,1);
  if(k>=1){
    TW.floor++;TW.fx.stair.visible=false;P.x=0;P.z=TW_R-6;cam.x=P.x;cam.z=P.z;if(PM)PM.g.position.set(P.x,0,P.z);
    towerSpawn();
  }
}
function towerEnter(f){
  TW.on=true;TW.floor=f;worldG.visible=false;for(const n of WORLD.npcs){n.model.g.visible=false;n.label.el.style.display='none'}
  towerArena().visible=true;TW.fx.stair.visible=false;resetMobs();
  P.x=0;P.z=TW_R-6;P.vx=P.vz=0;P.recall=0;cam.x=P.x;cam.z=P.z;P.hp=S.maxHp;
  if(!TW.box){
    const d=document.createElement('div');if(uiSkin())d.className='twhud';
    else d.style.cssText='position:fixed;left:50%;top:44px;transform:translateX(-50%);z-index:15;background:rgba(20,10,40,.8);color:#fff;border-radius:8px;padding:4px 10px;font-size:13px;display:flex;gap:8px;align-items:center;white-space:nowrap';
    const s=document.createElement('span'),b=document.createElement('button');b.className='btn sm sec';b.textContent='포기';b.onclick=async()=>{if(await UI.confirm('리프트 탑에서 나갈까요?'))towerExit()};
    d.appendChild(s);d.appendChild(b);document.body.appendChild(d);TW.box=d;TW.txt=s;
    const v=document.createElement('div');v.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:14;background:#05020c;opacity:0;pointer-events:none';document.body.appendChild(v);TW.fade=v;
  }
  towerSpawn();
}
function towerSpawn(){
  const f=TW.floor,sc=towerScale(f),types=[...new Set(ZONES.filter(z=>z.id>=7).flatMap(z=>z.types))],guard=f%5===0;
  TW.ph='fight';TW.t=0;towerTheme(f);
  for(let i=0;i<sc.n;i++){
    const a=Math.PI+(i/sc.n-.5)*Math.PI*1.5,r=8+(i%3)*4,boss=guard&&i===0;
    const m=makeMobObj(mobSeq++,pick(types),Math.sin(a)*r,Math.cos(a)*r*.8-2,sc.ml,boss,false,false);
    m.dg=true;m.maxHp=m.hp=Math.round(m.maxHp*sc.hp*(boss?3:1));m.dmg*=sc.dmg;m.sp=.35+i*.04;if(boss)m.bn='층 수호자 '+m.def.n;
  }
  pillar(0,-6,0x9a6aff,14,.8);sfx('tele');UI.toast(f+'층'+(guard?' — 층 수호자':''),1400);
}
function towerExit(msg){
  if(!TW.on)return;TW.on=false;TW.ph='';
  resetMobs();if(TW.arena)TW.arena.visible=false;
  worldG.visible=true;for(const n of WORLD.npcs)n.model.g.visible=true;
  if(TW.box){try{document.body.removeChild(TW.box)}catch(e){}TW.box=TW.txt=null}
  if(TW.fade){try{document.body.removeChild(TW.fade)}catch(e){}TW.fade=null}
  if(P.dead){P.dead=false;UI.deadOn(false)}
  P.x=SPAWN.x;P.z=SPAWN.z;P.vx=P.vz=0;P.hp=S.maxHp;P.iframes=1.5;cam.x=P.x;cam.z=P.z;UI.zone=-1;
  if(msg)UI.toast(msg,3000);
}
function towerUpdate(dt){
  let alive=0;for(const m of MOBS)if(!m.dead)alive++;
  if(TW.txt){const s=TW.floor+'층 · '+(TW.ph==='stairs'||TW.ph==='climb'?'북쪽 계단으로 올라가세요':'남은 적 '+alive+' · '+Math.max(0,Math.ceil(TOWER_TIME-TW.t))+'초');if(TW.txt.textContent!==s)TW.txt.textContent=s}
  towerDecor(dt);
  if(TW.fade&&TW.ph!=='climb'&&+TW.fade.style.opacity>0)TW.fade.style.opacity=Math.max(0,+TW.fade.style.opacity-dt*2.5);
  if(P.dead){if(TW.ph!=='down'){TW.ph='down';UI.toast(TW.floor+'층에서 쓰러졌습니다',2600)}return}
  if(TW.ph==='stairs'){
    if(Math.abs(P.x)<STAIR.w/2+.5&&P.z<STAIR.z0+2){TW.ph='climb';TW.wait=0;TW.fromX=P.x;sfx('level')}
    return;
  }
  if(TW.ph==='climb'){towerClimb(dt);return}
  TW.t+=dt;
  if(TW.ph==='fight'){
    if(alive===0){TW.ph='clear';TW.wait=1}
    else if(TW.t>TOWER_TIME)towerExit('시간 초과 — '+TW.floor+'층 실패');
  }else if(TW.ph==='clear'){
    TW.wait-=dt;if(TW.wait<=0&&TW.t>=5.3)towerReport();   // the server wants at least 5 s per floor
  }else if(TW.ph==='next'){TW.wait-=dt;if(TW.wait<=0)towerStairs()}
}
async function towerReport(){
  TW.ph='report';const f=TW.floor;
  try{
    const r=await API.call('towerAct','clear',f);if(!TW.on||TW.floor!==f)return;
    if(r.gold){UI.feedText(f+'층 보상 +'+fmtG(r.gold),'#ffd24a');for(const g of r.got||[])UI.feed(g)}
    derive();UI.refreshHud();sfx('level');healP(Math.round(S.maxHp*.3));
    if(f>=TOWER_MAX){SES.pf.twb=TOWER_MAX;TW.ph='done';towerConquered();return}
    TW.ph='next';TW.wait=1.5;
  }catch(e){if(/TOO_FAST/.test(e.message)){TW.ph='clear';TW.wait=1}else towerExit(errKo(e.message))}
}

/* with the RPG screen off: the game's own navy and gold, laid out as an entrance — banner, record, rewards, floors, ranking */
const TWC_ART='<svg viewBox="0 0 64 80" width="58" height="72"><path d="M20 78l4-52h16l4 52z" fill="#3a3466"/><path d="M24 26l8-22 8 22z" fill="#6a55b8"/><path d="M18 26h28v6H18zM16 76h32v4H16z" fill="#d9b05a"/><path d="M28 78V64a4 5 0 018 0v14z" fill="#c9a2ff"/><path d="M30 38h4v8h-4zM30 52h4v6h-4z" fill="#f0d283"/><path d="M8 18l3 5-3 5-3-5zM55 36l3 5-3 5-3-5z" fill="#9a6aff"/></svg>';
function towerPlainHtml(tw,lv){
  const lock=lv<TOWER_LV,paid=Math.min(TOWER_MAX,tw.paid||0);
  let h='<div class="twc"><div class="hero">'+TWC_ART+'<div><b>'+TOWER_MAX+'층의 탑</b><span>혼자 도전 · 층마다 '+TOWER_TIME+'초 · 처치 후 계단으로</span></div></div>'+
    '<div class="stats"><div><span>최고 기록</span><b>'+tw.best+'<small>층</small></b></div><div><span>오늘 보상</span><b>'+paid+'<small> / '+TOWER_MAX+'층</small></b><i><u style="width:'+Math.round(paid/TOWER_MAX*100)+'%"></u></i></div></div>'+
    '<div class="rw"><div><b>5층마다</b>핵 · 룬</div><div><b>10층마다</b>심연의 정수</div><div><b>25층마다</b>만물의 룬</div></div>';
  if(lock)h+='<div class="lock">Lv.'+TOWER_LV+' 이상만 도전할 수 있습니다.</div>';
  else{const s=[1];for(let f=6;f<=Math.min(tw.best,TOWER_MAX);f+=5)s.push(f);const top=s[s.length-1],rest=s.slice(0,-1),show=rest.length>3?[1,...rest.slice(-2)]:rest;
    h+='<button class="btn go" data-a="twgo" data-v="'+top+'">'+top+'층부터 도전</button>'+(show.length?'<div class="others">'+show.map(f=>'<button class="btn sm sec" data-a="twgo" data-v="'+f+'">'+f+'층부터</button>').join('')+'</div>':'')}
  h+='<div class="rh">순위</div>'+((tw.rank||[]).length?tw.rank.map((r,i)=>'<div class="rk'+(i<3?' m'+(i+1):'')+'"><i>'+(i+1)+'</i>'+esc(r.name)+'<em>'+r.best+'층</em></div>').join(''):'<div class="dim">아직 기록이 없습니다. 첫 이름을 남겨 보세요.</div>');
  return h+'<div class="dim" style="margin-top:8px;font-size:11px">탑은 '+TOWER_MAX+'층이 끝입니다. 층 보상은 하루에 한 번씩 '+TOWER_MAX+'층까지 받고, '+TOWER_MAX+'층을 깨면 입구가 두 번째 섬으로 가는 포탈이 됩니다.</div></div>';
}
/* the tower's own window: banner, record plaques, a rule scroll, floor gates and the hall of fame */
function towerWindowHtml(tw,lv){
  if(!uiSkin())return towerPlainHtml(tw,lv);
  let h='<div class="twr"><h3>리프트 탑</h3><div class="orn"></div><div class="plq"><div><b>'+tw.best+'</b><span>최고 기록(층)</span></div><div><b>'+tw.paid+'</b><span>오늘 보상 받은 층</span></div></div>'+
    '<div class="scroll">홀로 오르는 자에게만 문이 열린다.<br>· 층마다 '+TOWER_TIME+'초 안에 모두 처치하고 계단을 오를 것<br>· 탑은 '+TOWER_MAX+'층까지, 층 보상은 하루 한 번<br>· '+TOWER_MAX+'층을 넘으면 입구가 두 번째 섬으로 열린다<br>· 5층마다 핵과 룬 · 10층마다 심연의 정수 · 25층마다 만물의 룬</div>';
  if(lv<TOWER_LV)h+='<div class="lock">Lv.'+TOWER_LV+' 이상만 문을 열 수 있습니다.</div>';
  else{const s=[1];for(let f=6;f<=Math.min(tw.best,TOWER_MAX);f+=5)s.push(f);const show=s.length>4?[1,...s.slice(-3)]:s;
    h+='<div class="gates">'+show.map(f=>'<button class="gate" data-a="twgo" data-v="'+f+'"><b>'+f+'</b>층 입장</button>').join('')+'</div>'}
  h+='<h3 style="font-size:15px;margin-top:14px">명예의 전당</h3><div class="orn"></div>'+((tw.rank||[]).length?tw.rank.map((r,i)=>'<div class="rank'+(i?'':' top')+'"><i>'+(i+1)+'</i>'+esc(r.name)+'<em>'+r.best+'층</em></div>').join(''):'<div style="text-align:center;color:#b9a9d0">아직 이름을 새긴 이가 없습니다.</div>');
  return h+'</div>';
}

/* build what play would otherwise build on first use, and draw it once behind the loading screen,
   so shaders and buffers are ready before the player needs them */
async function warmUp(){
  try{
    towerArena().visible=false;if(!TPORT.obj)towerPortalBuild();TPORT.obj.label.el.style.display='none';
    const parts=[TW.arena,TW.fx.stair,TW.fx.decor,TPORT.obj.g],was=parts.map(o=>o.visible),culled=[];
    for(const o of parts)o.visible=true;
    for(const o of[TW.arena,TPORT.obj.g])if(o.traverse)o.traverse(m=>{if(m.frustumCulled){m.frustumCulled=false;culled.push(m)}});
    try{if(renderer.compile)renderer.compile(scene,camera);renderer.render(scene,camera)}finally{parts.forEach((o,i)=>o.visible=was[i]);for(const m of culled)m.frustumCulled=true}
  }catch(e){console.error('warmup',e)}
  await Promise.race([warmFonts(),wait(5000)]);
}

/* ---- challenge window: tower + today's bounties ---- */
let chalBusy=false;
async function openChallenge(tab0){
  if(TEST.on||TW.on||!P)return;
  let tab=tab0||'tower',tw=null,bt=null;
  const load=async()=>{try{await flushKills();tw=await API.call('towerAct','info',0);bt=await API.call('bountyAct',null)}catch(e){UI.toast(errKo(e.message))}if(UI.rerender)UI.rerender()};
  UI.page(tab==='tower'?'리프트 탑':'현상금',()=>{
    let h='<div style="max-height:62vh;overflow:auto">';
    const lock=SES.pf.level<TOWER_LV?'<div class="red" style="margin:8px 0">Lv.'+TOWER_LV+' 이상만 도전할 수 있습니다.</div>':'';
    if(!tw||!bt)return h+'<div class="dim" style="margin-top:10px">불러오는 중…</div></div>';
    if(tab==='tower'){
      return towerWindowHtml(tw,SES.pf.level);
    }else{
      h+='<div class="dim" style="margin:8px 0">매일 자정에 바뀝니다. 필드에서 잡은 몬스터가 셉니다. 셋 다 받으면 룬 Ⅲ 3개를 더 줍니다.</div>'+lock;
      bt.list.forEach((q,i)=>{
        const where=q.zone?ZONES[q.zone].name:'성역·심연 어디서나',done=q.prog>=q.need;
        h+='<div style="border:1px solid #3a4260;border-radius:8px;padding:8px;margin-bottom:6px"><b>'+where+' '+(q.elite?'정예':'몬스터')+' '+q.need+'마리</b><div class="row sp" style="margin-top:4px"><span>'+Math.min(q.prog,q.need)+' / '+q.need+' · '+fmtG(q.gold)+' + 핵 '+q.core+'</span>'+
          (q.claimed?'<span class="dim">받음</span>':'<button class="btn sm '+(done?'':'sec')+'" data-a="btget" data-v="'+i+'" '+(done&&!lock?'':'disabled')+'>받기</button>')+'</div></div>';
      });
    }
    return h+'</div>';
  },null);
  UI.handlers.twgo=async v=>{
    if(chalBusy)return;
    if(NET.party){UI.toast('파티를 나간 뒤 도전하세요');return}
    if(DG.on||DU.on||P.dead||UI.trade||!inTown(P.x,P.z)){UI.toast('마을의 포탈에서만 시작할 수 있습니다');return}
    chalBusy=true;
    try{await API.call('towerAct','start',+v);UI.close();towerEnter(+v)}catch(e){UI.toast(errKo(e.message))}
    chalBusy=false;
  };
  UI.handlers.btget=async v=>{
    if(chalBusy)return;chalBusy=true;
    try{bt=await API.call('bountyAct',+v);sfx('coin');UI.toast(bt.bonus?'현상금 모두 완료! 룬 Ⅲ 3개 추가 지급':'현상금을 받았습니다',2600);derive();UI.refreshHud()}catch(e){UI.toast(errKo(e.message))}
    chalBusy=false;if(UI.rerender)UI.rerender();
  };
  await load();
}
/* ---- the tower's portal, in the north of the village ---- */
const TPORT={x:-6.5,z:-13.5,obj:null,near:true};
function towerPortalBuild(){
  const g=grp(TPORT.x,0,TPORT.z,scene),stone=M(0x4a3f6e,{roughness:.8});
  const glowM=new THREE.MeshBasicMaterial({color:0xb88aff}),veil=new THREE.MeshBasicMaterial({color:0x8a4aff,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  const add=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
  add(new THREE.CylinderGeometry(2.2,2.5,.3,12),stone,0,.15,0);
  for(const sx of[-1.8,1.8]){add(new THREE.BoxGeometry(.7,4.2,.7),stone,sx,2.2,0);add(new THREE.OctahedronGeometry(.4,0),glowM,sx,4.9,0)}
  add(new THREE.BoxGeometry(4.4,.6,.8),stone,0,4.2,0);
  const disc=add(new THREE.CircleGeometry(1.55,24),veil,0,2.1,0),swirl=add(new THREE.RingGeometry(.7,1.4,6),veil,0,2.1,.06),floor=add(new THREE.RingGeometry(1.7,1.95,32),glowM,0,.32,0);floor.rotation.x=-Math.PI/2;
  const halo=glow(0x9a6aff,6,.45);halo.position.set(0,2.3,0);g.add(halo);
  TPORT.obj={g,disc,swirl,halo,glowM,veil,label:makeLabel('리프트 탑','st')};
}
function towerPortal(dt){
  if(!TPORT.obj)towerPortalBuild();
  const o=TPORT.obj,d=Math.hypot(P.x-TPORT.x,P.z-TPORT.z),on=!TEST.on&&!TW.on&&!DG.on&&d<(balOn()?45:90);
  o.g.visible=on;
  if(!on||d>40||CUT){o.label.el.style.display='none';if(!on){TPORT.near=true;return}}
  else o.label.pos(TPORT.x,5.8,TPORT.z);
  o.swirl.rotation.z+=dt*1.8;o.halo.material.opacity=.4+Math.sin(G.t*3)*.12;isleGateLook(o);
  if(d<1.8){if(!TPORT.near&&!UI.modal&&!P.dead&&!DU.on){TPORT.near=true;sfx('tele');if(towerDone())openIsleGate();else openChallenge('tower')}}
  else if(d>3)TPORT.near=false;
}
function contentMenuButton(){
  const b=document.createElement('div');b.className='mbtn';b.title='현상금';b.innerHTML=ic('sword','#c86bff',20)+'<small>현상금</small>';
  b.onclick=e=>{e.stopPropagation();if(!UI.modal)openChallenge('bounty')};
  $('menu').appendChild(b);
}
