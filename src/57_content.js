/* ================= crafted gear, lucky boxes, rift tower, bounties ================= */
/* ---- ten more crafted pieces. Server: rw_recipe / rw_crafted_bases must match these ---- */
{
  const add=(id,base,name,grade,ing)=>{
    const cells=[];for(const[k,n]of Object.entries(ing))for(let i=0;i<n;i++)cells.push(k);
    const key={},L='ABCDEFGH',ids=Object.keys(ing);ids.forEach((k,i)=>key[L[i]]=k);
    const row=[];for(let y=0;y<CRAFT_N;y++){let s='';for(let x=0;x<CRAFT_N;x++){const k=cells[y*CRAFT_N+x];s+=k?L[ids.indexOf(k)]:'.'}row.push(s)}
    UNAMES[base]=name;RECIPES.push({id,base,grade,key,pattern:row});
  };
  add('c_crystal','sword_4_4','수정 심장검','4등급 제작',{'mat:core':1,'mat:m4':4,'mat:wood':3});
  add('c_storm','archer_5_4','폭풍깃 활','5등급 제작',{'mat:core':1,'mat:m5':5,'mat:wood':4,'rune:storm':1});
  add('c_void','wand_6_4','공허의 눈 지팡이','6등급 제작',{'mat:core':2,'mat:m6':5,'mat:m3':3,'rune:void':1});
  add('c_frost','lancer_7_4','빙룡의 창','7등급 제작',{'mat:core':3,'mat:m7':6,'mat:wood':4,'rune:snow':1});
  add('c_sun','monk_8_4','태양왕의 건틀렛','8등급 제작',{'mat:core':4,'mat:m8':8,'rune:desert':1});
  add('c_star','gunner_9_4','성좌의 총','9등급 제작',{'mat:core':5,'mat:m9':10,'rune:sky':1});
  add('c_abyss','sword_10_4','심연 포식검','10등급 제작',{'mat:core':5,'mat:m10':12,'rune:abyss':2});
  add('c_heart','body_6_plate_4','수정 심장 갑옷','6등급 제작',{'mat:core':2,'mat:m6':6,'rune:crystal':1});
  add('c_king','gloves_8_leather_4','사막왕의 장갑','8등급 제작',{'mat:core':3,'mat:m8':6,'rune:desert':1});
  add('c_robe','body_8_cloth_4','별무리 로브','8등급 제작',{'mat:core':4,'mat:m9':8,'rune:sky':1});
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
  try{const r=await API.call('box',k,q);boxLast=r.got;sfx('level');derive();UI.refreshHud();
    for(const g of r.got)if((g.kind==='rune'&&g.base==='all')||(g.kind==='weapon'&&wTier(g.base)>=8))UI.toast('대박! '+boxName(g),3200);
  }catch(e){UI.toast(errKo(e.message))}
  boxBusy=false;if(UI.rerender)UI.rerender();
};

/* ---- rift tower: floor after floor in a closed arena. Floors are reported to the server (rw_tower_act) ---- */
const TOWER_LV=75,TOWER_TIME=90;
const TOWER_ATMO={bg:0x0a0618,sky:0x241a48,gr:0x100a22,hi:.65,sun:.45,sc:0xc8b8ff,rc:0x9a6aff,ri:.45,fd:.01};
const towerScale=f=>({ml:Math.min(110,90+Math.floor(f/2)),hp:Math.pow(1.08,f-1),dmg:Math.pow(1.04,f-1),n:Math.min(12,5+Math.floor(f/4))});
function towerArena(){
  if(TW.arena)return TW.arena;
  const g=new THREE.Group();scene.add(g);
  const floor=new THREE.Mesh(new THREE.CylinderGeometry(TW_R+1.5,TW_R+1.5,.4,40),M(0x2c2446,{roughness:.9}));floor.position.y=-.2;floor.receiveShadow=true;g.add(floor);
  for(const r of[TW_R+.6,TW_R*.55]){const ring=new THREE.Mesh(new THREE.RingGeometry(r,r+.25,48),EM(0x9a6aff,1.1));ring.rotation.x=-Math.PI/2;ring.position.y=.03;g.add(ring)}
  const cg=new THREE.CylinderGeometry(.7,.9,6,8),cm=M(0x463a70,{roughness:.8}),tg=new THREE.SphereGeometry(.5,8,6),tm=EM(0xc86bff,1.6);
  for(let i=0;i<10;i++){const a=i/10*TAU,x=Math.cos(a)*(TW_R+2.4),z=Math.sin(a)*(TW_R+2.4),c=new THREE.Mesh(cg,cm),t=new THREE.Mesh(tg,tm);c.position.set(x,3,z);t.position.set(x,6.6,z);g.add(c);g.add(t)}
  return TW.arena=g;
}
function towerEnter(f){
  TW.on=true;TW.floor=f;worldG.visible=false;for(const n of WORLD.npcs){n.model.g.visible=false;n.label.el.style.display='none'}
  towerArena().visible=true;resetMobs();
  P.x=0;P.z=TW_R-6;P.vx=P.vz=0;P.recall=0;cam.x=P.x;cam.z=P.z;P.hp=S.maxHp;
  if(!TW.box){
    const d=document.createElement('div');d.style.cssText='position:fixed;left:50%;top:44px;transform:translateX(-50%);z-index:15;background:rgba(20,10,40,.8);color:#fff;border-radius:8px;padding:4px 10px;font-size:13px;display:flex;gap:8px;align-items:center;white-space:nowrap';
    const s=document.createElement('span'),b=document.createElement('button');b.className='btn sm sec';b.textContent='포기';b.onclick=async()=>{if(await UI.confirm('리프트 탑에서 나갈까요?'))towerExit()};
    d.appendChild(s);d.appendChild(b);document.body.appendChild(d);TW.box=d;TW.txt=s;
  }
  towerSpawn();
}
function towerSpawn(){
  const f=TW.floor,sc=towerScale(f),types=[...new Set(ZONES.filter(z=>z.id>=7).flatMap(z=>z.types))],guard=f%5===0;
  TW.ph='fight';TW.t=0;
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
  if(P.dead){P.dead=false;UI.deadOn(false)}
  P.x=SPAWN.x;P.z=SPAWN.z;P.vx=P.vz=0;P.hp=S.maxHp;P.iframes=1.5;cam.x=P.x;cam.z=P.z;UI.zone=-1;
  if(msg)UI.toast(msg,3000);
}
function towerUpdate(dt){
  let alive=0;for(const m of MOBS)if(!m.dead)alive++;
  if(TW.txt){const s=TW.floor+'층 · 남은 적 '+alive+' · '+Math.max(0,Math.ceil(TOWER_TIME-TW.t))+'초';if(TW.txt.textContent!==s)TW.txt.textContent=s}
  if(P.dead){if(TW.ph!=='down'){TW.ph='down';UI.toast(TW.floor+'층에서 쓰러졌습니다',2600)}return}
  TW.t+=dt;
  if(TW.ph==='fight'){
    if(alive===0){TW.ph='clear';TW.wait=1}
    else if(TW.t>TOWER_TIME)towerExit('시간 초과 — '+TW.floor+'층 실패');
  }else if(TW.ph==='clear'){
    TW.wait-=dt;if(TW.wait<=0&&TW.t>=5.3)towerReport();   // the server wants at least 5 s per floor
  }else if(TW.ph==='next'){TW.wait-=dt;if(TW.wait<=0){TW.floor++;towerSpawn()}}
}
async function towerReport(){
  TW.ph='report';const f=TW.floor;
  try{
    const r=await API.call('towerAct','clear',f);if(!TW.on||TW.floor!==f)return;
    if(r.gold){UI.feedText(f+'층 보상 +'+fmtG(r.gold),'#ffd24a');for(const g of r.got||[])UI.feed(g)}
    derive();UI.refreshHud();sfx('level');healP(Math.round(S.maxHp*.3));TW.ph='next';TW.wait=1.5;
  }catch(e){if(/TOO_FAST/.test(e.message)){TW.ph='clear';TW.wait=1}else towerExit(errKo(e.message))}
}

/* ---- challenge window: tower + today's bounties ---- */
let chalBusy=false;
async function openChallenge(tab0){
  if(TEST.on||TW.on||!P)return;
  let tab=tab0||'tower',tw=null,bt=null;
  const load=async()=>{try{await flushKills();tw=await API.call('towerAct','info',0);bt=await API.call('bountyAct',null)}catch(e){UI.toast(errKo(e.message))}if(UI.rerender)UI.rerender()};
  UI.page('도전',()=>{
    let h='<div class="tabs">'+[['tower','리프트 탑'],['bounty','현상금']].map(t=>'<div class="tab '+(tab===t[0]?'on':'')+'" data-a="chtab" data-v="'+t[0]+'">'+t[1]+'</div>').join('')+'</div><div style="max-height:58vh;overflow:auto">';
    const lock=SES.pf.level<TOWER_LV?'<div class="red" style="margin:8px 0">Lv.'+TOWER_LV+' 이상만 도전할 수 있습니다.</div>':'';
    if(!tw||!bt)return h+'<div class="dim" style="margin-top:10px">불러오는 중…</div></div>';
    if(tab==='tower'){
      h+='<div class="dim" style="margin:8px 0">혼자 올라갑니다. 층마다 '+TOWER_TIME+'초 안에 모두 처치하세요. 층 보상은 하루에 한 번씩, 60층까지 받습니다.<br>5층마다 핵·룬, 10층마다 심연의 정수, 25층마다 만물의 룬.</div>'+lock+
        '<div>최고 기록 <b>'+tw.best+'층</b> · 오늘 보상 받은 층 <b>'+tw.paid+'</b></div>';
      if(!lock){const s=[1];for(let f=6;f<=tw.best;f+=5)s.push(f);
        h+='<div class="row wrap" style="gap:6px;margin-top:8px">'+s.slice(-4).concat(s.length>4?[1]:[]).sort((a,b)=>a-b).map(f=>'<button class="btn sm '+(f===1?'':'sec')+'" data-a="twgo" data-v="'+f+'">'+f+'층부터</button>').join('')+'</div>'}
      h+='<div style="font-weight:700;margin-top:10px">순위</div>'+((tw.rank||[]).length?tw.rank.map((r,i)=>'<div>'+(i+1)+'. '+esc(r.name)+' — '+r.best+'층</div>').join(''):'<div class="dim">아직 기록이 없습니다.</div>');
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
  UI.handlers.chtab=v=>{tab=v;UI.rerender()};
  UI.handlers.twgo=async v=>{
    if(chalBusy)return;
    if(NET.party){UI.toast('파티를 나간 뒤 도전하세요');return}
    if(DG.on||DU.on||P.dead||UI.trade||!inTown(P.x,P.z)){UI.toast('마을에서만 시작할 수 있습니다');return}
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
function contentMenuButton(){
  const b=document.createElement('div');b.className='mbtn';b.title='도전 (리프트 탑 · 현상금)';b.innerHTML=ic('sword','#c86bff',20)+'<small>도전</small>';
  b.onclick=e=>{e.stopPropagation();if(!UI.modal)openChallenge()};
  $('menu').appendChild(b);
}
