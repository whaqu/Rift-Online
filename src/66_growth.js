/* ---------------- 장비 별자리 성장 + 결투 상점 치장 (b77) ----------------
   장비 별자리: 무기·방어구마다 별 3개를 '별의 가루'와 골드로 끝없이 키운다(서버 rw_item_grow, 값은 it.sg).
   결투 상점: 결투 포인트로 칭호(tt_)·아우라(au_)를 산다. 둘 다 아이템(kind 'cos')이라 장착·해제가 된다. */
const GROW_NODES={
  weapon:[{id:'a',n:'공격의 별',col:'#ff7a6a',per:.006,d:'공격력',f:v=>'+'+(v*100).toFixed(1)+'%'},{id:'c',n:'치명의 별',col:'#ff6aa8',per:.01,d:'치명타 피해',f:v=>'+'+(v*100).toFixed(1)+'%'},{id:'s',n:'질풍의 별',col:'#ffd45a',per:.003,d:'공격 속도',f:v=>'+'+(v*100).toFixed(1)+'%'}],
  armor:[{id:'h',n:'생명의 별',col:'#6bd98a',per:.008,d:'최대 체력',f:v=>'+'+(v*100).toFixed(1)+'%'},{id:'d',n:'수호의 별',col:'#8fb4d8',per:.0012,d:'받는 피해',f:v=>'-'+(v*100).toFixed(2)+'%'},{id:'r',n:'샘의 별',col:'#a8ff7a',per:.0003,d:'초당 체력 재생',f:v=>'+'+(v*100).toFixed(2)+'%'}]
};
/* total node levels of one piece unlock these (like constellation ranks) */
const GROW_MS={
  weapon:[[10,'치명타 확률 +3%',{crit:.03}],[30,'공격력 +8%',{atk:.08}],[60,'흡혈 +2%',{vamp:.02}],[100,'공격력 +15%',{atk:.15}],[200,'치명타 피해 +50%',{critDmg:.5}]],
  armor:[[10,'최대 체력 +3%',{hp:.03}],[30,'받는 피해 -2%',{armor:.02}],[60,'초당 체력 재생 +0.3%',{regen:.003}],[100,'최대 체력 +10%',{hp:.10}],[200,'받는 피해 -5%',{armor:.05}]]
};
const GROW_MAX=999,growEff=l=>l<=100?l:100+(l-100)*.5,growNeed=l=>3+Math.floor(1.2*Math.pow(l,1.3)),growGold=l=>Math.floor(1000*Math.pow(1+l,1.4));
const growTotal=it=>Object.values(it&&it.sg||{}).reduce((x,y)=>x+(+y||0),0);
const salvageDust=it=>{const t=Math.min(13,wTier(it.base));return Math.floor((2+.5*t*t)*(1+(it.enh||0)*.25))+Math.floor(growTotal(it)/3)};
const dustOwned=()=>SES.pf?SES.pf.items.filter(i=>i.kind==='mat'&&i.base==='sdust'&&!i.listed).reduce((x,i)=>x+i.qty,0):0;
function growBonus(it){
  const f={atk:0,critDmg:0,aps:0,crit:0,vamp:0,hp:0,armor:0,regen:0};
  if(!it||!it.sg||(it.kind!=='weapon'&&it.kind!=='armor'))return f;
  const sg=it.sg,e=k=>growEff(+sg[k]||0);
  if(it.kind==='weapon'){f.atk+=e('a')*.006;f.critDmg+=e('c')*.01;f.aps+=e('s')*.003}
  else{f.hp+=e('h')*.008;f.armor+=e('d')*.0012;f.regen+=e('r')*.0003}
  const T=growTotal(it);for(const m of GROW_MS[it.kind])if(T>=m[0])for(const k in m[2])f[k]+=m[2][k];
  return f;
}
function gearGrowFx(items){
  const f={atk:0,critDmg:0,aps:0,crit:0,vamp:0,hp:0,armor:0,regen:0};
  for(const it of items)if(it.eq&&it.sg){const b=growBonus(it);for(const k in f)f[k]+=b[k]}
  f.armor=Math.min(.35,f.armor);return f;
}

/* ---- cosmetics catalog (ids and prices must match rw_cos_price) ---- */
const COSMETICS={
  tt_duelist:{k:'tt',n:'결투사',col:'#cfd6ff',price:1500,d:'결투장에 처음 발을 들인 자'},
  tt_veteran:{k:'tt',n:'백전노장',col:'#9ae6a0',price:6000,d:'수많은 결투를 견뎌 낸 노련한 전사'},
  tt_champ:{k:'tt',n:'무패의 챔피언',col:'#ffd45a',price:20000,d:'쓰러뜨린 상대의 수가 이름을 대신한다'},
  tt_slayer:{k:'tt',n:'피의 심판자',col:'#ff6a6a',price:40000,d:'결투장의 붉은 심판'},
  tt_king:{k:'tt',n:'결투왕',col:'#ffb13a',price:90000,d:'모든 결투자가 우러러보는 왕'},
  tt_myth:{k:'tt',n:'전설의 검투 신화',col:'#ff7ae8',price:200000,d:'이름만으로 결투장이 조용해진다'},
  au_ember:{k:'au',n:'불꽃 소용돌이',col:'#ff7a2a',price:4000,d:'불씨가 몸을 감싸고 치솟는 아우라',c1:0xff7a2a,c2:0xffd060,orb:'oct',orbN:6,orbR:1,orbS:1.8,rise:'cone',riseN:8,tilt:0},
  au_frost:{k:'au',n:'서리 결정',col:'#8fe0ff',price:10000,d:'얼음 결정이 도는 차가운 아우라',c1:0x8fe0ff,c2:0xffffff,orb:'oct',orbN:7,orbR:1.1,orbS:1.1,rise:'ball',riseN:10,tilt:.5,fall:true},
  au_thunder:{k:'au',n:'뇌전의 고리',col:'#ffe24a',price:25000,d:'번개 고리가 몸을 휘감는 아우라',c1:0xffe24a,c2:0xffffff,orb:'ring',orbN:3,orbR:1,orbS:2.4,rise:'bolt',riseN:8,tilt:.9},
  au_sakura:{k:'au',n:'벚꽃 비',col:'#ff9ac8',price:40000,d:'벚꽃잎이 흩날리는 아우라',c1:0xff9ac8,c2:0xffe6f0,orb:'petal',orbN:8,orbR:1.2,orbS:.9,rise:'petal',riseN:14,tilt:.2,fall:true},
  au_void:{k:'au',n:'공허의 소용돌이',col:'#b06aff',price:80000,d:'어둠이 발밑에서 소용돌이치는 아우라',c1:0xb06aff,c2:0x2a0a4a,orb:'ball',orbN:8,orbR:1.3,orbS:-1.5,rise:'oct',riseN:10,tilt:0,vortex:true},
  au_crown:{k:'au',n:'황금 후광',col:'#ffd45a',price:150000,d:'머리 위에 황금빛 후광과 빛줄기가 내리는 아우라',c1:0xffd45a,c2:0xfff4c0,orb:'oct',orbN:6,orbR:.9,orbS:1.2,rise:'cone',riseN:10,tilt:0,halo:true}
};
const cosOf=b=>COSMETICS[b]||null,cosOk=(b,pre)=>typeof b==='string'&&b.startsWith(pre)&&COSMETICS[b]?b:'';
const myCos=pre=>{const it=SES.pf&&SES.pf.items.find(i=>i.kind==='cos'&&i.eq&&i.base.startsWith(pre));return it?it.base:''};
const cosTitleText=b=>COSMETICS[b]?'『'+COSMETICS[b].n+'』':'';

/* ---- aura ---- */
function cosBuild(base){
  const c=COSMETICS[base],g=new THREE.Group(),glows=[],add=(geo,mat,p)=>mesh(geo,mat,0,0,0,p||g,false);
  const m1=aumat(c.c1,.85),m2=aumat(c.c2,.9),geoOf={oct:new THREE.OctahedronGeometry(.1,0),ball:new THREE.SphereGeometry(.08,6,5),cone:new THREE.ConeGeometry(.07,.34,4),petal:new THREE.SphereGeometry(.1,6,4),bolt:new THREE.BoxGeometry(.04,.34,.04)};
  const ring=add(new THREE.TorusGeometry(.95,.04,4,40),m1,g);ring.position.y=.1;ring.rotation.x=Math.PI/2;
  const ring2=add(new THREE.TorusGeometry(.6,.02,4,32),m2,g);ring2.position.y=.1;ring2.rotation.x=Math.PI/2;
  const orbs=[];
  if(c.orb==='ring'){for(let i=0;i<c.orbN;i++){const r=add(new THREE.TorusGeometry(.85+i*.08,.025,4,32),i%2?m2:m1,g);r.position.y=1.1;r.userData.i=i;orbs.push(r)}}
  else for(let i=0;i<c.orbN;i++){const o=add(geoOf[c.orb],i%2?m2:m1,g);if(c.orb==='petal')o.scale.set(1,.25,1.5);orbs.push(o)}
  const rise=[];for(let i=0;i<c.riseN;i++){const o=add(geoOf[c.rise],i%3?m1:m2,g);if(c.rise==='petal')o.scale.set(1,.25,1.5);rise.push(o)}
  let halo=null;if(c.halo){halo=add(new THREE.TorusGeometry(.5,.03,4,32),m2,g);halo.position.y=3.1;halo.rotation.x=Math.PI/2;const h2=glow(c.c1,2.2,.35);h2.position.y=3.1;g.add(h2);glows.push(h2)}
  const hl=glow(c.c1,2.6,.22);hl.position.y=1.1;g.add(hl);glows.push(hl);
  if(c.vortex){const v=add(new THREE.TorusGeometry(1.2,.05,4,40),m1,g);v.position.y=.06;v.rotation.x=Math.PI/2;orbs.vortex=v}
  const anim=t=>{
    ring.scale.setScalar(1+Math.sin(t*2)*.06);ring.rotation.z=t*.7;ring2.rotation.z=-t*1.1;
    if(orbs.vortex){orbs.vortex.rotation.z=-t*2.4;orbs.vortex.scale.setScalar(1+Math.sin(t*3)*.1)}
    if(halo)halo.rotation.z=t*.8;
    orbs.forEach((o,i)=>{
      if(c.orb==='ring'){o.position.y=1.1+Math.sin(t*1.4+i*2)*.5;o.rotation.set(Math.PI/2+c.tilt*Math.sin(t*1.7+i*2.1),t*c.orbS+i,0)}
      else{const a=i*TAU/orbs.length+t*c.orbS,r=c.orbR+Math.sin(t*2+i)*.1;o.position.set(Math.cos(a)*r,.9+Math.sin(t*2.2+i*1.3)*.5+(c.tilt?Math.cos(a)*c.tilt:0),Math.sin(a)*r);if(c.orb==='petal')o.rotation.set(t*2+i,t+i,0)}
    });
    rise.forEach((o,i)=>{const k=(t*.4+i/rise.length)%1,a=i*2.4+t*.7,r=.45+.4*((i*3)%4)/4,s=Math.sin(k*Math.PI)+.1,y=c.fall?2.8-k*2.7:.1+k*2.8;o.position.set(Math.cos(a)*r,y,Math.sin(a)*r);o.scale.setScalar(s);if(c.rise==='petal')o.scale.set(s,s*.25,s*1.5);if(c.rise==='bolt')o.rotation.z=Math.sin(t*14+i)*.6});
  };
  anim(0);return{g,anim,glows,base};
}
function cosApply(o,base){
  const k=base||'';
  if(!o||!o.g)return;
  if(k===(o.cosA?o.cosA.base:''))return;
  if(o.cosA){o.g.remove(o.cosA.g);o.cosA=null}
  if(k&&COSMETICS[k]&&COSMETICS[k].k==='au'){try{o.cosA=cosBuild(k);o.g.add(o.cosA.g)}catch(e){console.error('cos aura',e)}}
}

/* my own title shows above my head like the others' name tags */
const SELFTT={base:'',label:null};
function selfTitleTick(){
  const b=SES.pf?myCos('tt_'):'';
  if(b!==SELFTT.base){SELFTT.base=b;if(SELFTT.label){SELFTT.label.remove();SELFTT.label=null}if(b&&COSMETICS[b]){SELFTT.label=makeLabel(cosTitleText(b),'pl');SELFTT.label.el.style.color=COSMETICS[b].col}}
  if(SELFTT.label){if(P&&!P.dead&&(typeof TW==='undefined'||!TW.on||true))SELFTT.label.pos(P.x,3.5,P.z);else SELFTT.label.el.style.display='none'}
}

/* ---- UI: equipment constellation ---- */
function growSvg(it,nodes){
  const pos=[[150,34],[48,140],[252,140]],cx=150,cy=100;
  let s='<svg viewBox="0 0 300 180" style="width:100%;max-width:420px;display:block;margin:0 auto"><defs><radialGradient id="gcg"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>';
  for(let i=0;i<26;i++){const x=(i*97%290)+5,y=(i*53%170)+5;s+='<circle cx="'+x+'" cy="'+y+'" r="'+(.6+(i%3)*.4)+'" fill="#fff" opacity="'+(.15+(i%4)*.1)+'"/>'}
  nodes.forEach((n,i)=>{const L=+(it.sg||{})[n.id]||0;s+='<line x1="'+cx+'" y1="'+cy+'" x2="'+pos[i][0]+'" y2="'+pos[i][1]+'" stroke="'+n.col+'" stroke-width="'+(1+Math.min(3,L/20))+'" opacity="'+(L?.8:.25)+'"/>'});
  nodes.forEach((n,i)=>{const L=+(it.sg||{})[n.id]||0,r=13+Math.min(10,L/10);s+='<circle cx="'+pos[i][0]+'" cy="'+pos[i][1]+'" r="'+(r+8)+'" fill="url(#gcg)" opacity="'+(L?.45:.08)+'"/><circle cx="'+pos[i][0]+'" cy="'+pos[i][1]+'" r="'+r+'" fill="'+(L?n.col:'#2a2f44')+'" stroke="'+n.col+'" stroke-width="2"/><text x="'+pos[i][0]+'" y="'+(pos[i][1]+4)+'" text-anchor="middle" font-size="11" font-weight="800" fill="#10131c">'+L+'</text><text x="'+pos[i][0]+'" y="'+(pos[i][1]+r+13)+'" text-anchor="middle" font-size="10" fill="'+n.col+'">'+n.n+'</text>'});
  const T=growTotal(it);
  s+='<circle cx="'+cx+'" cy="'+cy+'" r="17" fill="#141829" stroke="#ffd45a" stroke-width="2"/><text x="'+cx+'" y="'+(cy+5)+'" text-anchor="middle" font-size="13" font-weight="800" fill="#ffd45a">'+T+'</text></svg>';
  return s;
}
function openGrow(id){
  UI.page('장비 별자리',()=>{
    const it=byId(id);if(!it||!isGear(it))return '<div class="card">장비를 찾을 수 없습니다.</div>';
    const nodes=GROW_NODES[it.kind],T=growTotal(it),dust=dustOwned(),gold=SES.pf.gold;
    let h='<div class="card" style="margin-bottom:8px"><b style="color:'+gcol(it.base)+'">'+esc(itemName(it))+'</b>'+(it.eq?' <span class="dim">[장착중]</span>':'')+'<div class="dim" style="font-size:12px">별의 가루 <b style="color:#9ad0ff">'+fmtN(dust)+'</b> · 골드 '+fmtG(gold)+' · 별 레벨 합계 '+T+'</div></div>'+growSvg(it,nodes);
    h+=nodes.map(n=>{
      const L=+(it.sg||{})[n.id]||0,nd=growNeed(L),gd=growGold(L),ok=L<GROW_MAX&&dust>=nd&&gold>=gd;
      return '<div class="card" style="margin-top:8px;border-color:'+n.col+'55"><div class="row sp"><b style="color:'+n.col+'">'+n.n+' Lv.'+L+'</b><span class="dim" style="font-size:12px">'+n.d+' '+n.f(growEff(L)*n.per)+(L>100?' (100 이후 절반 효과)':'')+'</span></div>'
        +'<div class="row sp" style="margin-top:6px"><span class="dim" style="font-size:12px">다음: 별의 가루 '+fmtN(nd)+' · '+fmtG(gd)+'G</span><span><button class="btn sm" data-a="gnode" data-v="'+it.id+':'+n.id+':1" '+(ok?'':'disabled')+'>+1</button> <button class="btn sm sec" data-a="gnode" data-v="'+it.id+':'+n.id+':5" '+(ok?'':'disabled')+'>+5</button></span></div></div>'}).join('');
    h+='<div class="card" style="margin-top:8px"><b>별자리 완성 보너스</b> <span class="dim" style="font-size:12px">(별 레벨 합계)</span>'+GROW_MS[it.kind].map(m=>'<div style="font-size:13px;margin-top:3px;opacity:'+(T>=m[0]?1:.45)+'"><b style="color:'+(T>=m[0]?'#ffd45a':'#8a90a8')+'">'+m[0]+'</b> · '+m[1]+(T>=m[0]?' ✔':'')+'</div>').join('')+'</div>';
    h+='<div class="dim" style="margin-top:8px;font-size:12px">별의 가루는 던전 클리어와 장비 분해로 얻습니다. 끝없이 키울 수 있지만 레벨이 오를수록 비용이 크게 늘고, 100레벨부터는 효과가 절반이 됩니다.</div>';
    return h;
  });
}
UI.handlers.grow=v=>openGrow(+v);
UI.handlers.gnode=async v=>{
  const[id,node,c]=v.split(':'),it=byId(+id);if(!it)return;
  let done=0;
  try{
    for(let i=0;i<+c;i++){
      const L=+(byId(+id).sg||{})[node]||0;if(dustOwned()<growNeed(L)||SES.pf.gold<growGold(L))break;
      await API.call('itemGrow',+id,node);done++;
    }
    if(done){sfx('enhOk');const n=GROW_NODES[it.kind].find(x=>x.id===node);if(P&&n){const col=parseInt(n.col.slice(1),16);shockRing(P.x,P.z,2.5,col,.5);burst(P.x,1,P.z,10,col,5,.6,2)}starAfter()}
    else UI.toast(errKo('NO_MAT'));
  }catch(e){if(done){starAfter()}UI.toast(errKo(e.message))}
  UI.rerender&&UI.rerender();
};
UI.handlers.salv=async v=>{
  const it=byId(+v);if(!it||it.eq||it.listed)return;
  if(!(await UI.confirm(itemName(it)+'을(를) 분해합니다.\n별의 가루 '+fmtN(salvageDust(it))+'개를 얻고 아이템은 사라집니다. 계속할까요?')))return;
  try{const r=await API.call('salvage',+v);sfx('coin');UI.toast('별의 가루 +'+fmtN(r&&r.dust||0));UI.sel=null;UI.multi&&UI.multi.clear();UI.rerender&&UI.rerender()}catch(e){UI.toast(errKo(e.message))}
};

/* ---- UI: duel shop (titles + auras are items) ---- */
function openDuelShop(){
  UI.page('결투 상점',()=>{
    const pt=(SES.pf.duel||{pt:0}).pt,own=b=>SES.pf.items.find(i=>i.kind==='cos'&&i.base===b);
    let h='<div class="card" style="margin-bottom:8px">결투 포인트 <b class="gold">'+fmtG(pt)+'</b><div class="dim" style="font-size:12px">결투에서 이기면 +'+DUEL_POINT+'. 산 칭호·아우라는 가방의 \'치장\' 탭에서 장착·해제합니다.</div></div>';
    for(const k of['tt','au']){
      h+='<div class="dim" style="margin:8px 0 4px">'+(k==='tt'?'칭호 (이름표 위에 표시)':'아우라 (몸 주변 이펙트)')+'</div>';
      for(const b in COSMETICS){const c=COSMETICS[b];if(c.k!==k)continue;const o=own(b);
        h+='<div class="item" style="cursor:default;--tc:'+c.col+'"><span class="ico" style="--tc:'+c.col+'">'+ic('star',c.col,26)+'</span><div style="flex:1"><div class="nm" style="color:'+c.col+'">'+(k==='tt'?cosTitleText(b):c.n)+(o&&o.eq?' <span class="dim">[장착중]</span>':'')+'</div><div class="sub">'+c.d+'</div></div>'
          +(o?'<span class="dim">보유중</span>':'<button class="btn sm" data-a="cosbuy" data-v="'+b+'" '+(pt>=c.price?'':'disabled')+'>'+fmtN(c.price)+'P</button>')+'</div>'}
    }
    return h;
  });
}
UI.handlers.duelshop=()=>openDuelShop();
UI.handlers.cosbuy=async v=>{
  const c=COSMETICS[v];if(!c)return;
  if(!(await UI.confirm((c.k==='tt'?'칭호 ':'아우라 ')+c.n+'을(를) '+fmtN(c.price)+' 결투 포인트에 구매할까요?')))return;
  try{await API.call('duelBuy',v);sfx('enhOk');UI.toast('구매했습니다. 가방의 치장 탭에서 장착하세요');UI.rerender&&UI.rerender()}catch(e){UI.toast(errKo(e.message))}
};
UI.handlers.coseq=v=>{sfx('equip');return guarded(()=>API.call('cosEquip',+v),'치장을 변경했습니다').then(()=>{buildPlayerModel();netPresence()})};
