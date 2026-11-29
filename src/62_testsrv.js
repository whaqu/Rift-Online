/* ---------------- test server ----------------
   Log in with "<password>/test". The session token is thrown away right after login, so nothing done here
   can reach the real account: no xp, gold, items or enhancements. Reloading the page leaves the test server. */
const TEST_ATMO={bg:0xbfc6d4,sky:0xdfe6f4,gr:0x9aa0ac,hi:.55,sun:.5,sc:0xffffff,rc:0xc8d8ff,ri:.2,fd:.004};
const TS={lv:99,elite:false,dmg:[],box:null,tick:0};
function testBegin(){
  TEST.on=true;SES.token=null;SES.pf=JSON.parse(JSON.stringify(SES.pf));
  try{localStorage.removeItem('rw_sess')}catch(e){}
}
function testEnter(){
  worldG.visible=false;for(const n of WORLD.npcs){n.model.g.visible=false;n.label.el.style.display='none'}
  const floor=new THREE.Group();scene.add(floor);
  const plate=new THREE.Mesh(new THREE.PlaneGeometry(TEST_R*2+4,TEST_R*2+4),new THREE.MeshLambertMaterial({color:0xe4e6ec}));plate.rotation.x=-Math.PI/2;plate.receiveShadow=true;floor.add(plate);
  const lg=new THREE.PlaneGeometry(.08,TEST_R*2+4),lm=new THREE.MeshBasicMaterial({color:0xb9bdc9});
  for(let v=-TEST_R;v<=TEST_R;v+=5)for(const turn of[0,1]){const l=new THREE.Mesh(lg,lm);l.rotation.x=-Math.PI/2;if(turn){l.rotation.z=Math.PI/2;l.position.set(0,.02,v)}else l.position.set(v,.02,0);floor.add(l)}
  TS.floor=floor;P.x=0;P.z=8;cam.x=0;cam.z=8;P.hp=S.maxHp;
  testExhibit();
  try{$('mini').style.display='none'}catch(e){}
  const mk=(title,label,icon,fn)=>{const b=document.createElement('div');b.className='mbtn';b.title=title;b.innerHTML=ic(icon,'#7fe0ff',20)+'<small>'+label+'</small>';b.onclick=e=>{e.stopPropagation();fn()};$('menu').appendChild(b)};
  mk('테스트 도구','테스트','star',()=>{if(!UI.modal)openTest()});
  mk('테스트 서버 나가기','나가기','gem',async()=>{if(await UI.confirm('테스트 서버에서 나갈까요?'))location.reload()});
  const d=document.createElement('div');d.style.cssText='position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:15;pointer-events:none;background:rgba(10,14,24,.75);color:#fff;border-radius:8px;padding:3px 10px;font-size:12px;text-align:center;white-space:nowrap';
  document.body.appendChild(d);TS.box=d;testHud();
  UI.feedText('테스트 서버 접속 — 여기서 한 일은 저장되지 않습니다','#7fe0ff');
}
function testHud(){
  if(!TS.box)return;const now=Date.now();TS.dmg=TS.dmg.filter(q=>now-q[0]<5000);
  const sum=TS.dmg.reduce((a,q)=>a+q[1],0);
  TS.box.textContent='채널 테스트 · 저장 안 됨 · 몹 '+MOBS.filter(m=>!m.dead).length+' · 초당 피해(5초) '+fmtN(Math.round(sum/5));
  try{$('znm').textContent='테스트 서버';$('znlv').textContent='채널 테스트'}catch(e){}
}
function testHit(m,d){TS.dmg.push([Date.now(),Math.max(0,Math.min(d,m.hp))])}
/* test mobs stand where they were summoned and never attack; only timers and damage over time run */
function testTickMob(m,dt){
  if(m.hx===undefined){m.hx=m.x;m.hz=m.z}
  m.age+=dt;m.hitCd-=dt;if(m.flash>0)m.flash-=dt;if(m.spawning){m.sp-=dt;if(m.sp<=0)m.spawning=false}
  if(m.freeze>0)m.freeze-=dt;
  if(m.burnT>0){m.burnT-=dt;m.burnTick-=dt;if(m.burnTick<=0){m.burnTick=.5;testHit(m,m.burnD*.5);m.hp-=m.burnD*.5;m.flash=.05;dmgNum(m.x,m.r*1.5+1.2,m.z,fmtN(m.burnD*.5),'burn');if(m.hp<=0){killMob(m);return}}}
  m.x=m.hx;m.z=m.hz;m.kx=m.kz=0;m.moving=false;m.warn=false;
  m.face=Math.atan2(P.x-m.x,P.z-m.z);
}
/* every monster that disappears when killed: field mobs, the golden slime, dungeon bosses and the world boss */
function testList(){
  const field=Object.keys(MDEF).filter(k=>k!=='dgboss'&&k!=='wboss').map(k=>({id:'m:'+k,name:MDEF[k].n}));
  return{field:field.concat([{id:'g:slime',name:'황금 슬라임'}]),boss:DGK.map(k=>({id:'d:'+k,name:DGDEF[k].bn})),world:Object.keys(WBDEF).map(k=>({id:'w:'+k,name:WBDEF[k].name}))};
}
function testSpawn(id,quiet){
  if(!quiet&&MOBS.filter(m=>!m.dead&&!m.exhibit).length>=30){UI.toast('몹은 30마리까지 소환할 수 있습니다');return null}
  const[kind,k]=id.split(':');
  const fx=Math.sin(P.face),fz=Math.cos(P.face),far=kind==='d'||kind==='w'?9:6,jit=MOBS.length?rnd(-3,3):0;
  const x=clamp(P.x+fx*far+fz*jit,-TEST_R+3,TEST_R-3),z=clamp(P.z+fz*far-fx*jit,-TEST_R+3,TEST_R-3);
  let m;
  if(kind==='m')m=makeMobObj(mobSeq++,k,x,z,TS.lv,TS.elite,false,false);
  else if(kind==='g')m=makeMobObj(mobSeq++,'slime',x,z,TS.lv,false,false,true);
  else if(kind==='d'){const def=DGDEF[k];DG.mkBk=k;m=makeMobObj(mobSeq++,'dgboss',x,z,def.ml,false,false,false);dgBossSetup(m,k);m.maxHp=m.hp=def.hpFix?def.hpFix[0]+def.hpFix[1]:Math.round(mobHp(def.ml)*def.hpM)}
  else{const D=WBDEF[k],old=MDEF.wboss.mk;MDEF.wboss.mk=DGDEF[D.model].model;try{m=makeMobObj(mobSeq++,'wboss',x,z,D.lv,false,false,false)}finally{MDEF.wboss.mk=old}
    m.bn=D.name;m.at=D.at;m.scale=D.sc;m.r=D.r;m.fly=0;m.maxHp=m.hp=30000000}
  m.test=true;m.dmg=m.dmg||mobDmg(m.ml)*m.def.dmgM;m.hx=m.x;m.hz=m.z;
  return m;
}
/* ---- like Minecraft's debug world: every monster stands in its own spot on a grid, every weapon of my class in a row ---- */
function testGrid(){
  const l=testList(),out=[];let z=-4;
  const rows=(list,cols,dx,dz)=>{list.forEach((o,i)=>out.push({id:o.id,x:(i%cols-(cols-1)/2)*dx,z:z-Math.floor(i/cols)*dz}));z-=Math.ceil(list.length/cols)*dz+4};
  rows(l.field,7,8,9);rows(l.boss,5,14,14);rows(l.world,3,18,16);return out;
}
function testPlace(spot){
  const lv=TS.lv,el=TS.elite,face=P.face,x0=P.x,z0=P.z;
  TS.lv=99;TS.elite=false;P.x=0;P.z=0;P.face=0;const m=testSpawn(spot.id,true);P.x=x0;P.z=z0;P.face=face;TS.lv=lv;TS.elite=el;
  if(!m)return null;m.exhibit=spot;m.x=m.hx=spot.x;m.z=m.hz=spot.z;m.m.g.position.x=spot.x;m.m.g.position.z=spot.z;
  try{m.m.g.traverse(c=>{if(c.isMesh)c.castShadow=false})}catch(e){}
  return m;
}
function testExhibit(){
  testClear();for(const s of testGrid())testPlace(s);
  if(TS.shelf)scene.remove(TS.shelf);
  const cls=SES.pf.cls,shelf=new THREE.Group();scene.add(shelf);TS.shelf=shelf;TS.heroes=[];
  const bases=WATK.map((v,i)=>cls+'_'+(i+1)).concat(RECIPES.filter(r=>r.base&&!isArmorBase(r.base)&&wCan(r.base,cls)&&wTier(r.base)<=10).map(r=>r.base));
  bases.forEach((b,i)=>{try{
    const h=makeHeroFor(lookCls(cls,curJob(),b),curJob(),CLS[cls].col);applyWeaponLook(h,b);h.g.position.set(38+(i%2)*6,0,6-Math.floor(i/2)*7);h.g.rotation.y=-Math.PI/2;shelf.add(h.g);TS.heroes.push({o:h,base:b});
    try{const c=document.createElement('canvas');c.width=256;c.height=48;const q=c.getContext('2d');q.font='bold 24px sans-serif';q.textAlign='center';q.lineWidth=5;q.strokeStyle='#000';q.strokeText(wName(b),128,32);q.fillStyle='#fff';q.fillText(wName(b),128,32);
      const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));sp.scale.set(5,.94,1);sp.position.y=3.6;h.g.add(sp)}catch(e){}
  }catch(e){console.error('exhibit',b,e)}});
}
/* only what is near is drawn (shorter in balance mode); killed exhibits come back after a moment */
function testCull(dt){
  const r=balOn()?34:60,r2=r*r;
  for(const m of MOBS)if(!m.dead){const on=d2(m.x,m.z,P.x,P.z)<r2;if(!on||m.type!=='phantom')m.m.g.visible=on}
  for(const h of TS.heroes||[]){const p=h.o.g.position,on=d2(p.x,p.z,P.x,P.z)<r2;h.o.g.visible=on;if(on&&!balOn())animHeroFor(h.o,G.t,0,-1,false,1)}
  const q=TS.back||(TS.back=[]);for(let i=q.length-1;i>=0;i--){q[i].t-=dt;if(q[i].t<=0){const s=q[i].spot;q.splice(i,1);testPlace(s)}}
}
function testClear(){TS.back=[];for(const m of MOBS)if(!m.dead)removeMob(m,false);compactMobs();TS.dmg=[]}
function testSetHp(v){TEST.hp=v>0?clamp(Math.floor(v),1,999999999):0;derive();P.hp=S.maxHp;if(P.dead)respawn();UI.refreshHud()}
/* nearest summoned monster hits once, through armour and buffs */
function testHurt(){
  let best=null,bd=1e9;for(const m of MOBS){if(m.dead)continue;const d=d2(m.x,m.z,P.x,P.z);if(d<bd){bd=d;best=m}}
  if(!best){UI.toast('먼저 몹을 소환해 주세요');return}
  P.iframes=0;hurtPlayer(best.dmg,best.x,best.z);UI.toast((best.bn||best.def.n)+'의 공격 (원래 피해 '+fmtN(Math.round(best.dmg))+')');
}

/* ---------- reference tables, built from the live game data so they never go stale ---------- */
function testTables(tab){
  const T=(title,head,rows)=>({title,head,rows}),n=v=>typeof v==='number'?fmtN(Math.round(v*100)/100):v==null?'-':String(v);
  const obj=o=>Object.entries(o||{}).map(([k,v])=>k+' '+(v&&typeof v==='object'?JSON.stringify(v):v)).join(', ');
  const tiers=WATK.map((v,i)=>i+1);
  if(tab==='weapon')return[
    T('등급별 무기 (균형형 기준)',['등급','착용Lv','+0','+10','+20','판매','+19→20 비용'],tiers.map(t=>{const b='sword_'+t;return[t,wReq(b),weaponAtk(b,0),weaponAtk(b,10),weaponAtk(b,20),WSELL[t-1],enhCost(b,19)].map(n)})),
    T('무기 형태',['이름','설명','공격','공속','치명'],WTMOD.map(w=>[w.n,w.d,w.atk,w.aps,w.crit].map(n))),
    T('공격력 예외',['무기','+0 공격력'],Object.keys(UATK).map(b=>[wName(b),n(UATK[b])])),
    T('강화 성공률',['단계','확률(%)'],ENH_RATE.map((r,i)=>['+'+i+'→+'+(i+1),n(r)]))];
  if(tab==='armor'){
    const rows=[];for(let t=1;t<=ADEF.length;t++)for(const s of ASET_KEYS)for(const sl of ASLOTS){const b=sl+'_'+t+'_'+s;rows.push([t,ASETS[s].n,ASLOT_N[sl],armorDef(b,0),armorHp(b,0),armorDef(b,15),armorHp(b,15)].map(n))}
    return[
      T('고유 방어구',['이름','방어','체력','+15 방어','+15 체력'],Object.keys(UARMOR).map(b=>[armorName(b),armorDef(b,0),armorHp(b,0),armorDef(b,15),armorHp(b,15)].map(n))),
      T('세트 효과',['세트','2·4부위'],ASET_KEYS.map(s=>[ASETS[s].n,SETB[s].join(' / ')])),
      T('방어 피해 감소 (Lv.99)',['방어력','감소(%)'],[50,100,200,400,800,1600].map(d=>[n(d),n(dmgReduce(d,99)*100)])),
      T('등급별 방어구',['등급','세트','부위','방어','체력','+15 방어','+15 체력'],rows)];
  }
  if(tab==='mob'){
    return[
      T('몬스터 (배율)',['이름','체력배율','피해배율','속도','Lv.99 체력','Lv.99 피해'],Object.keys(MDEF).filter(k=>k!=='dgboss'&&k!=='wboss').map(k=>{const d=MDEF[k];return[d.n,d.hpM,d.dmgM,d.spd,mobHp(99)*d.hpM,mobDmg(99)*d.dmgM].map(n)})),
      T('지역',['지역','몹 레벨','나오는 몹','기본 체력','기본 피해'],ZONES.filter(z=>z.id).map(z=>[z.name,z.lo+'~'+z.hi,[...new Set(z.types)].map(k=>MDEF[k].n).join(', '),n(mobHp(z.lo))+'~'+n(mobHp(z.hi)),n(mobDmg(z.lo))+'~'+n(mobDmg(z.hi))])),
      T('던전 보스',['던전','보스','입장Lv','보스Lv','체력(1인)','기본 피해','메테오'],DGK.map(k=>{const d=DGDEF[k];return[d.name,d.bn,n(d.need),n(d.ml),n(d.hpFix?d.hpFix[0]+d.hpFix[1]:mobHp(d.ml)*d.hpM),n(mobDmg(d.ml)*d.dmgM),d.meteor?n(d.meteor.d):'-']})),
      T('월드 보스',['이름','Lv','체력'],Object.values(WBDEF).map(d=>[d.name,n(d.lv),'30,000,000 + 추가 1명당 15,000,000']))];
  }
  if(tab==='job')return[
    T('직업 기본',['직업','체력','레벨당','공격','레벨당','공속','이동','치명'],CLASSES.map(k=>{const c=CLS[k];return[c.name,c.hp,c.hpLv,c.atk,c.atkLv,c.aps,c.spd,c.crit].map(n)})),
    T('전직 배율',['전직','수치'],Object.values(JOBS).filter(j=>!j.legacy).map(j=>[j.name||j.n||'-',obj(j.m)]))];
  if(tab==='etc')return[
    T('룬',['룬','효과'],Object.values(RUNES).map(r=>[r.name,r.d])),
    T('인챈트',['이름','효과(1레벨)'],Object.values(ENCH).map(e=>[e.name,String(e.d).replace('{v}',e.per)])),
    T('재료',['이름','판매가'],Object.values(MATS).map(m=>[m.name,n(m.price)])),
    T('물약·소모품',['이름','가격'],Object.values(POTIONS).map(p=>[p.name,n(p.price)])),
    T('제작법',['결과','재료'],RECIPES.map(r=>[r.base?(isArmorBase(r.base)?armorName(r.base):wName(r.base)):r.id,Object.entries(recipeNeed(r)).map(([k,v])=>matName(k)+' x'+v).join(', ')]))];
  const w=S.weapon;
  return[T('내 현재 능력치',['항목','값'],[['직업',(jobDef(S.job)||{}).name||CLS[S.cls].name],['레벨',n(S.level)],['무기',w?wName(w.base)+' +'+w.enh:'없음'],['최대 체력',n(S.maxHp)],['공격력',n(S.atk)],['무기 공격력',n(S.wa)],['초당 공격',n(S.aps)],['치명타(%)',n(S.crit*100)],['치명타 피해(%)',n(S.critDmg*100)],['방어력',n(S.def)],['받는 피해 감소(%)',n(S.armor*100)],['흡혈(%)',n(S.vamp*100)],['이동 속도',n(S.spd)],['쿨타임 감소(%)',n(S.cdr*100)]])];
}
const testTableHtml=t=>'<div style="margin:10px 0 4px;font-weight:700">'+esc(t.title)+'</div><div style="overflow-x:auto"><table style="border-collapse:collapse;font-size:12px;white-space:nowrap"><tr>'+t.head.map(h=>'<th style="border:1px solid #3a4260;padding:3px 7px">'+esc(h)+'</th>').join('')+'</tr>'+
  t.rows.map(r=>'<tr>'+r.map(c=>'<td style="border:1px solid #2a3048;padding:3px 7px">'+esc(c)+'</td>').join('')+'</tr>').join('')+'</table></div>';
function openTest(){
  if(!TEST.on)return;
  let tab='spawn',sub='me';
  const btn=(a,v,label,on)=>'<button class="btn sm '+(on?'':'sec')+'" data-a="'+a+'" data-v="'+v+'">'+label+'</button>';
  const line=(title,body)=>'<div class="dim" style="margin:8px 0 4px">'+title+'</div><div class="row wrap" style="gap:6px">'+body+'</div>';
  UI.page('테스트 도구',()=>{
    let h='<div class="tabs">'+[['spawn','소환'],['hp','체력'],['data','자료']].map(t=>'<div class="tab '+(tab===t[0]?'on':'')+'" data-a="tstab" data-v="'+t[0]+'">'+t[1]+'</div>').join('')+'</div><div style="max-height:58vh;overflow:auto">';
    if(tab==='spawn'){
      const l=testList(),list=a=>a.map(o=>btn('tsspawn',o.id,esc(o.name),false)).join('');
      h+=line('몹 레벨 (보스는 고정)',[1,10,30,50,70,90,99,110].map(v=>btn('tslv',v,v,TS.lv===v)).join(''))+line('등급',btn('tselite',0,'일반',!TS.elite)+btn('tselite',1,'정예',TS.elite));
      h+=line('몬스터',list(l.field))+line('던전 보스',list(l.boss))+line('월드 보스',list(l.world))+line('전시장',btn('tsshow',0,'전시장 다시 만들기',true)+btn('tsclear',0,'모두 지우기',false));
    }else if(tab==='hp'){
      h+='<div class="dim" style="margin-top:8px">최대 체력 '+fmtN(S.maxHp)+' · 현재 '+fmtN(Math.ceil(P.hp))+(TEST.hp?' (직접 설정)':' (원래 값)')+'</div>';
      h+='<div class="row" style="gap:6px;margin-top:8px"><input class="tx" id="tshp" type="number" inputmode="numeric" min="1" placeholder="최대 체력 입력" style="flex:1">'+btn('tshpset',0,'적용',true)+'</div>';
      h+=line('최대 체력',[1000,10000,50000,200000].map(v=>btn('tshpv',v,fmtN(v),TEST.hp===v)).join('')+btn('tshpv',0,'원래대로',!TEST.hp));
      h+=line('현재 체력',[1,10,50,100].map(v=>btn('tshpp',v,v+'%',false)).join(''))+line('피격 시험',btn('tshurt',0,'가까운 몹에게 한 대 맞기',true));
    }else{
      h+=line('종류',[['me','내 능력치'],['weapon','무기'],['armor','방어구'],['mob','몬스터·보스'],['job','직업'],['etc','룬·재료·제작']].map(t=>btn('tssub',t[0],t[1],sub===t[0])).join(''));
      h+=testTables(sub).map(testTableHtml).join('');
    }
    return h+'</div>';
  },null);
  UI.handlers.tstab=v=>{tab=v;UI.rerender()};UI.handlers.tssub=v=>{sub=v;UI.rerender()};
  UI.handlers.tslv=v=>{TS.lv=+v;UI.rerender()};UI.handlers.tselite=v=>{TS.elite=!!+v;UI.rerender()};
  UI.handlers.tsspawn=v=>{const m=testSpawn(v);if(m){UI.toast((m.bn||m.def.n)+' 소환',900);testHud()}};
  UI.handlers.tsshow=()=>{testExhibit();testHud();UI.toast('전시장을 다시 만들었습니다',900)};
  UI.handlers.tsclear=()=>{testClear();testHud()};
  UI.handlers.tshpset=()=>{const el=$('tshp');if(el&&+el.value>0){testSetHp(+el.value);UI.rerender()}};
  UI.handlers.tshpv=v=>{testSetHp(+v);UI.rerender()};
  UI.handlers.tshpp=v=>{if(P.dead)respawn();P.hp=Math.max(1,Math.round(S.maxHp*v/100));UI.rerender()};
  UI.handlers.tshurt=()=>testHurt();
}
