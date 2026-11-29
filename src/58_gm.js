/* ---------------- GM panel (관리자 계정 전용) ----------------
   일반 계정에는 버튼과 창을 아예 만들지 않는다. 세미 개발자(semi)는 직업 탭만 본다. 실제 권한 검사는 서버(rw_gm_*)가 한다. */
/* dungeons a reservation can point at (must match the server's list in rw_gm_pending_set) */
const RSV_DG=['meadow','forest','ember','crystal','storm','void','snow','desert','abyss','sky'];
function rsvName(x){
  if(x.t==='gold')return fmtG(x.n);
  if(x.t==='rune')return (RUNES[x.base]?RUNES[x.base].name:x.base)+(x.base==='all'?'':' '+(RUNE_G[x.g]||''))+' x'+x.n;
  if(x.t==='hidden'){const h=Object.values(HIDDEN).find(v=>v.item===x.base);return (h?h.name:'')+' 전직서 · 컷신'}
  if(x.t==='mat')return (MATS[x.base]?MATS[x.base].name:x.base)+' x'+x.n;
  return (POTIONS[x.base]?POTIONS[x.base].name:x.base)+' x'+x.n;
}
function gmMenuButton(){
  if(!SES.pf||!(SES.pf.admin||SES.pf.semi))return;
  const b=document.createElement('div');b.className='mbtn';b.title='GM 패널';b.innerHTML=ic('star','#ffd24a',20)+'<small>GM</small>';
  b.onclick=e=>{e.stopPropagation();if(!UI.modal)openGM()};
  $('menu').appendChild(b);
}
async function gmApply(fn,...a){
  await flushKills();
  await API.call(fn,...a);
  derive();skReset();P.buff=null;P.cd={q:0,e:0,r:0,f:0};P.hp=S.maxHp;
  buildPlayerModel();UI.refreshHud();netPresence();
}
function openGM(){
  if(!SES.pf||!(SES.pf.admin||SES.pf.semi))return;
  const rsv={dg:'sky',items:[],to:''};   /* next-dungeon reward reservation (tab 던전 예약) */
  let tab='job',cls=SES.pf.cls,wt=0,tier=8,enh=20,ench=[],busy=false,cto='',sp='',qty=1,rg=3,atier=8,aset='plate',aenh=0;
  const run=async(fn,msg)=>{if(busy)return;busy=true;try{await fn();sfx('equip');UI.toast(msg)}catch(e){UI.toast(errKo(e.message))}busy=false;UI.rerender&&UI.rerender()};
  const btn=(a,v,label,on)=>'<button class="btn sm '+(on?'':'sec')+'" data-a="'+a+'" data-v="'+v+'">'+label+'</button>';
  const line=(title,body)=>'<div class="dim" style="margin:8px 0 4px">'+title+'</div><div class="row wrap" style="gap:6px">'+body+'</div>';
  const base=()=>sp||cls+'_'+tier+(wt?'_'+wt:'');
  const crafted=RECIPES.filter(r=>r.base&&!isArmorBase(r.base)).map(r=>r.base);
  UI.page('GM 패널',()=>{
    let h='<div class="tabs">'+(SES.pf.admin?[['job','직업'],['weapon','무기'],['item','아이템'],['cut','컷신'],['resv','던전 예약'],['grow','성장'],['acc','계정']]:[['job','직업']]).map(t=>'<div class="tab '+(tab===t[0]?'on':'')+'" data-a="gmtab" data-v="'+t[0]+'">'+t[1]+'</div>').join('')+'</div>';
    h+='<div style="max-height:58vh;overflow:auto">'+(tab==='grow'||tab==='acc'||tab==='item'||tab==='cut'||tab==='resv'?'':line('계열',CLASSES.filter(k=>SES.pf.admin||k!=='rogue').map(k=>btn('gmcls',k,CLS[k].name,k===cls)).join('')));
    if(tab==='cut'){
      const who=[SES.name].concat(Object.keys(NET.peers||{}).filter(n=>n!==SES.name));if(!who.includes(cto))cto=SES.name;
      h+='<div class="dim" style="margin-top:8px">전직서 전달 컷신을 보여줍니다. 아이템은 지급되지 않습니다. 목록에는 접속 중인 사람이 나옵니다.</div>';
      h+=line('보여줄 사람',who.map(n=>btn('gmcto',esc(n),esc(n===SES.name?n+' (나)':n),n===cto)).join(''));
      h+=line('컷신 보내기',Object.keys(HIDDEN).map(k=>btn('gmcut',k,HIDDEN[k].name,true)).join(''));
    }else if(tab==='item'){
      h+='<div class="dim" style="margin-top:8px">누르면 바로 가방에 들어옵니다. 무기는 [무기] 탭에서 받습니다.</div>';
      h+=line('개수 (물약·재료·룬)',[1,10,100,999].map(i=>btn('gmqty',i,'×'+i,i===qty)).join(''));
      h+=line('방어구 등급',[1,2,3,4,5,6,7,8].map(i=>btn('gmatier',i,i+'등급',i===atier)).join(''));
      h+=line('재질 · 강화',ASET_KEYS.map(k=>btn('gmaset',k,ASETS[k].n,k===aset)).join('')+[0,5,10,15].map(i=>btn('gmaenh',i,'+'+i,i===aenh)).join(''));
      h+=line('방어구 받기',ASLOTS.map(sl=>{const b=sl+'_'+atier+'_'+aset;return btn('gmarm',b,armorName(b))}).join('')+Object.keys(UARMOR).map(b=>btn('gmarm',b,armorName(b))).join(''));
      h+=line('물약 · 서',Object.keys(POTIONS).map(k=>btn('gmpot',k,POTIONS[k].name)).join(''));
      h+=line('재료',Object.keys(MATS).map(k=>btn('gmmat',k,MATS[k].name)).join(''));
      h+=line('룬 등급',[1,2,3].map(i=>btn('gmrg',i,RUNE_G[i],i===rg)).join(''));
      h+=line('룬 받기',Object.keys(RUNES).map(k=>btn('gmrune',k,RUNES[k].name)).join(''));
    }else if(tab==='resv'){
      const names=RSV_DG.map(k=>[k,DGDEF[k]?DGDEF[k].name:k]);
      h+='<div class="dim" style="margin-top:8px">대상이 고른 던전을 <b>다음에 끝까지 깨면</b> 보상 목록에 같이 들어갑니다. 히든 전직서를 고르면 그때 컷신도 자연스럽게 나옵니다. 대상이 접속해 있지 않아도 됩니다.</div>';
      h+=line('대상 (정확한 캐릭터 이름)','<input class="tx" id="gmrt" value="'+esc(rsv.to)+'" maxlength="12" placeholder="캐릭터 이름" style="width:200px">');
      h+=line('던전',names.map(([k,n])=>btn('gmrdg',k,esc(n),k===rsv.dg)).join(''));
      h+=line('골드',[100000,500000,2000000].map(n=>btn('gmrgold',n,fmtG(n))).join(''));
      h+=line('물약 ×3',Object.keys(POTIONS).filter(k=>!/^hc_/.test(k)).map(k=>btn('gmrp',k,POTIONS[k].name)).join(''));
      h+=line('재료 ×5',Object.keys(MATS).map(k=>btn('gmrm',k,MATS[k].name)).join(''));
      h+=line('룬 (등급 '+RUNE_G[rg]+')',Object.keys(RUNES).filter(k=>k!=='all').map(k=>btn('gmrr',k,RUNES[k].name)).join(''));
      const hid=rsv.items.find(x=>x.t==='hidden');
      h+=line('히든 전직서 · 컷신',btn('gmrh','','없음',!hid)+Object.keys(HIDDEN).map(k=>btn('gmrh',k,HIDDEN[k].name,!!hid&&hid.base===HIDDEN[k].item)).join(''));
      h+=line('담긴 보상 (누르면 빼기)',rsv.items.length?rsv.items.map((x,i)=>btn('gmrdel',i,'✕ '+esc(rsvName(x)))).join(''):'<span class="dim">아직 없음</span>');
      h+='<div class="row wrap" style="margin-top:10px;gap:6px"><button class="btn" data-a="gmrsend">대상에게 예약 보내기</button><button class="btn sec" data-a="gmrclear">예약 취소</button></div>';
    }else if(tab==='grow'){
      const k=perkOf(SES.pf),gl=gatLvOf((SES.pf.gather&&SES.pf.gather.xp)||0);
      h+='<div class="card"><div class="kv"><span>공격력 강화</span><span>'+k.a+'회</span><span>체력 강화</span><span>'+k.h+'회</span><span>쿨타임 강화</span><span>'+k.c+'회</span><span>벌목(채집) 숙련</span><span>Lv.'+gl+'</span></div></div>';
      h+=line('한 번에 설정',btn('gmgrow',1,'강화·벌목 만렙',true)+btn('gmgrow',0,'강화 초기화 (직접 고르기)'));
    }else if(tab==='acc'){
      const pw=(id,label,auto)=>'<input class="tx" type="password" id="'+id+'" maxlength="40" placeholder="'+label+'" autocomplete="'+auto+'" style="margin-top:6px">';
      h+='<div class="card"><b>비밀번호 바꾸기</b>'+pw('gmpw0','현재 비밀번호','current-password')+pw('gmpw1','새 비밀번호 (8자 이상)','new-password')+pw('gmpw2','새 비밀번호 확인','new-password')
        +'<div class="row sp" style="margin-top:8px;gap:8px"><span class="dim">admin.html 로그인에도 새 비밀번호를 씁니다.</span><button class="btn" data-a="gmpass">변경</button></div></div>';
      h+='<div class="card" style="margin-top:10px"><b>인벤토리 초기화</b><div class="row sp" style="margin-top:6px;gap:8px"><span class="dim">무기·방어구·물약·재료를 모두 지우고 기본 무기와 하급 물약 5개만 남깁니다. 골드와 성장은 유지됩니다.</span><button class="btn" data-a="gminv" style="flex:none;white-space:nowrap">초기화</button></div></div>';
    }else if(tab==='job'){
      const job=id=>btn('gmjob',id,JOBS[id].name,SES.pf.job===id);
      if(SES.pf.admin&&!SES.pf.semi)h+=line('히든 클래스 (테스트)',Object.keys(HIDDEN).map(k=>btn('gmhid',k,HIDDEN[k].name,SES.pf.hidden===k)).join('')+btn('gmhid','','없음',!SES.pf.hidden));
      h+=line('기본 직업',job(cls))+line('1차 전직',JOB_KIDS(cls).map(job).join(''));
      for(const p of JOB_KIDS(cls))h+=line('2차 전직 · '+JOBS[p].name,JOB_KIDS(p).map(job).join(''));
      h+='<div class="dim" style="margin-top:8px">지금 직업: '+JOBS[SES.pf.job].name+' · 누르면 바로 바뀝니다.</div>';
    }else{
      h+='<div class="card row sp" style="margin-top:8px;gap:8px;position:sticky;top:0;z-index:1;background:#2a3048"><div><b style="color:'+TIER_COL[tier-1]+'">'+esc(wName(base()))+' +'+enh+'</b><div class="dim">공격력 '+fmtN(weaponAtk(base(),enh))+' · '+(sp?'제작':CLS[cls].name)+(wCan(base(),SES.pf.cls)?' · 받으면 바로 장착':' · 가방에 보관')+'</div></div><button class="btn" data-a="gmget">받기</button></div>';
      h+=line('종류',WTMOD.map((m,i)=>btn('gmwt',i,m.n,!sp&&i===wt)).join(''));
      h+=line('등급',[1,2,3,4,5,6,7,8,9,10].map(i=>btn('gmtier',i,wName(cls+'_'+i+(wt?'_'+wt:'')),!sp&&i===tier)).join(''));
      h+=line('제작 · 유니크',crafted.map(b=>btn('gmsp',b,wName(b),sp===b)).join(''));
      h+=line('강화 +'+enh,[0,5,10,15,20].map(i=>btn('gmenh',i,'+'+i,i===enh)).join('')+btn('gmenhd',-1,'−1')+btn('gmenhd',1,'+1'));
      h+=line('인첸트 (최대 3개, 3단계)',Object.keys(ENCH).map(k=>btn('gmench',k,ENCH[k].name,ench.includes(k))).join(''));
    }
    return h+'</div>';
  });
  UI.handlers.gmtab=v=>{tab=v;UI.rerender()};
  UI.handlers.gmcls=v=>{cls=v;sp='';UI.rerender()};
  UI.handlers.gmwt=v=>{wt=+v;sp='';UI.rerender()};
  UI.handlers.gmtier=v=>{tier=+v;sp='';UI.rerender()};
  UI.handlers.gmenh=v=>{enh=+v;UI.rerender()};
  UI.handlers.gmenhd=v=>{enh=clamp(enh+(+v),0,20);UI.rerender()};
  UI.handlers.gmench=v=>{ench=ench.includes(v)?ench.filter(k=>k!==v):ench.concat(v).slice(-3);UI.rerender()};
  UI.handlers.gmsp=v=>{sp=v;UI.rerender()};
  UI.handlers.gmqty=v=>{qty=+v;UI.rerender()};
  UI.handlers.gmatier=v=>{atier=+v;UI.rerender()};
  UI.handlers.gmaset=v=>{aset=v;UI.rerender()};
  UI.handlers.gmaenh=v=>{aenh=+v;UI.rerender()};
  UI.handlers.gmrg=v=>{rg=+v;UI.rerender()};
  /* reservation builder: keep the typed name across re-renders */
  const rsvSave=()=>{const e=$('gmrt');if(e)rsv.to=e.value.trim()};
  const rsvAdd=it=>{rsvSave();rsv.items.push(it);UI.rerender()};
  UI.handlers.gmrdg=v=>{rsvSave();rsv.dg=v;UI.rerender()};
  UI.handlers.gmrgold=v=>rsvAdd({t:'gold',base:'gold',n:+v});
  UI.handlers.gmrp=v=>rsvAdd({t:'potion',base:v,n:3});
  UI.handlers.gmrm=v=>rsvAdd({t:'mat',base:v,n:5});
  UI.handlers.gmrr=v=>rsvAdd({t:'rune',base:v,g:rg,n:1});
  UI.handlers.gmrh=v=>{rsvSave();rsv.items=rsv.items.filter(x=>x.t!=='hidden');if(v)rsv.items.push({t:'hidden',base:HIDDEN[v].item,n:1});UI.rerender()};
  UI.handlers.gmrdel=v=>{rsvSave();rsv.items.splice(+v,1);UI.rerender()};
  UI.handlers.gmrsend=()=>{rsvSave();run(async()=>{
    if(!rsv.to)throw new Error('대상 이름을 입력하세요');if(!rsv.items.length)throw new Error('보상을 하나 이상 담으세요');
    await API.call('gmPendingSet',rsv.to,rsv.dg,rsv.items.map(x=>x.t==='rune'?{t:'rune',base:x.base,g:x.g,n:x.n}:{t:x.t,base:x.base,n:x.n}));
    rsv.items=[];
  },rsv.to+'님의 다음 '+(DGDEF[rsv.dg]?DGDEF[rsv.dg].name:rsv.dg)+' 완주에 보상을 예약했습니다')};
  UI.handlers.gmrclear=()=>{rsvSave();if(!rsv.to){UI.toast('대상 이름을 입력하세요');return}run(()=>API.call('gmPendingClear',rsv.to),rsv.to+'님의 예약을 취소했습니다')};
  /* handing out items must not reset skills or the character (unlike gmApply) */
  const give=(kind,b,n,e,name)=>run(async()=>{await flushKills();await API.call('gmItem',kind,b,n,e);derive();UI.refreshHud()},name+(n>1?' ×'+n:'')+' 지급');
  UI.handlers.gmarm=v=>give('armor',v,1,aenh,armorName(v));
  UI.handlers.gmpot=v=>give('potion',v,qty,0,POTIONS[v].name);
  UI.handlers.gmmat=v=>give('mat',v,qty,0,MATS[v].name);
  UI.handlers.gmrune=v=>give('rune',v,qty,SPECIAL_RUNE[v]?1:rg,RUNES[v].name);
  UI.handlers.gmcto=v=>{cto=v;UI.rerender()};
  UI.handlers.gmcut=async v=>{
    if(cto===SES.name){hidCutscene(v);return}
    run(async()=>{await API.call('gmCutscene',cto,v);netSend('cut',{to:cto})},cto+'님에게 '+HIDDEN[v].name+' 컷신을 보냈습니다');
  };
  UI.handlers.gmhid=v=>run(()=>gmApply('gmHidden',v),v?HIDDEN[v].name+'(으)로 바꿨습니다':'히든 클래스를 없앴습니다');
  UI.handlers.gmjob=v=>run(()=>gmApply('gmJob',v),JOBS[v].name+'(으)로 바꿨습니다');
  UI.handlers.gmgrow=v=>run(()=>gmApply('gmGrowth',v==='1'),v==='1'?'강화·벌목 숙련 만렙':'강화를 초기화했습니다');
  UI.handlers.gmpass=async()=>{
    if(busy)return;
    const v=id=>$(id).value,old=v('gmpw0'),nw=v('gmpw1');
    if(!old){UI.toast('현재 비밀번호를 입력해주세요');return}
    if(nw!==v('gmpw2')){UI.toast('새 비밀번호가 서로 다릅니다');return}
    busy=true;
    try{await API.changePassword(old,nw);UI.toast('비밀번호를 바꿨습니다');UI.rerender&&UI.rerender()}
    catch(e){UI.toast(errKo(e.message))}   // keep what was typed so it can be corrected
    busy=false;
  };
  UI.handlers.gminv=async()=>{
    if(busy||!(await UI.confirm('인벤토리를 초기화할까요?\n장비·물약·재료가 모두 사라지고\n내 경매 등록도 취소됩니다.\n게임에서 되돌릴 수 없습니다.')))return;
    run(()=>gmApply('gmResetInv'),'인벤토리를 초기화했습니다');
  };
  UI.handlers.gmget=()=>run(()=>gmApply('gmWeapon',base(),enh,ench),wName(base())+' 지급');
}
