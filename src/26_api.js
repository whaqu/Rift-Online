/* ---------------- server API ----------------
   온라인: Supabase RPC (서버가 경험치·골드·드랍·강화 확률을 모두 판정)
   오프라인(연결 실패 / 미리보기): 같은 규칙의 LocalAPI (이 기기 localStorage)        */
const RW_CFG={
  url:'https://orceemchhgrhwwfeglbt.supabase.co',
  key:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9yY2VlbWNoaGdyaHd3ZmVnbGJ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY3NTk5MDksImV4cCI6MjExMjMzNTkwOX0.3ncXviH9z40D6xdudMMaSWSpYywwSHCejR-bP0dkzsU'
};
const SES={name:'',token:'',pf:null,online:false,mode:'?'};
/* test server (62_testsrv.js): while on, nothing at all is sent to the account */
const TEST={on:false,hp:0},TEST_R=110;
/* rift tower arena (57_content.js): replaces the field around the origin while on */
const TW={on:false,floor:0,ph:'',t:0,wait:0,arena:null,box:null,txt:null},TW_R=22;

/* Supabase quota exceeded: the project answers HTTP 402 ("Services restricted"). Lock the game and show a notice. */
function serverDown(){
  SES.mode='down';SES.online=false;
  try{if(typeof NET!=='undefined'&&NET.sb&&NET.sb.removeAllChannels)NET.sb.removeAllChannels();if(typeof NET!=='undefined'){NET.on=false;clearTimeout(NET.retryT)}}catch(e){}
  if(typeof document==='undefined'||document.getElementById('srvdown'))return;
  const d=document.createElement('div');d.id='srvdown';
  d.style.cssText='position:fixed;inset:0;z-index:2147483647;background:rgba(8,10,16,.96);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;font-family:sans-serif;padding:24px';
  d.innerHTML='<div style="font-size:26px;font-weight:bold;color:#ff9a8a">서버가 터졌어요</div><div style="font-size:16px;line-height:1.6;color:#d8dbe6">서버 사용량 한도를 넘어 접속할 수 없습니다.<br>복구되면 다시 접속해주세요.</div><button id="srvdownbtn" style="margin-top:8px;padding:10px 22px;font-size:16px;border:0;border-radius:8px;background:#d2a84a;color:#1a1a1a;font-weight:bold">다시 시도</button>';
  document.body.appendChild(d);
  document.getElementById('srvdownbtn').onclick=()=>location.reload();
}
async function rpc(fn,args){
  if(SES.mode==='down')throw new Error('QUOTA');
  if(GUARD.tripped)throw new Error('DEVTOOLS');
  if(TEST.on)throw new Error('TEST_MODE');
  const ctl=typeof AbortController!=='undefined'?new AbortController():null;
  const to=ctl?setTimeout(()=>ctl.abort(),9000):0;
  let r;
  try{
    r=await fetch(RW_CFG.url+'/rest/v1/rpc/'+fn,{method:'POST',signal:ctl?ctl.signal:undefined,
      headers:{apikey:RW_CFG.key,Authorization:'Bearer '+RW_CFG.key,'Content-Type':'application/json'},body:JSON.stringify(args||{})});
  }catch(e){throw new Error('NET')}finally{clearTimeout(to)}
  if(r.status===402){serverDown();throw new Error('QUOTA')}
  let j=null;try{j=await r.json()}catch(e){}
  if(!r.ok)throw new Error((j&&(j.message||j.hint))||'NET');
  return j;
}

/* ---------- local fallback (same rules as the SQL functions) ---------- */
const LOCAL_GM='테스트';   // offline mode: only this name gets the GM panel (starts at Lv.99)
/* semi-developer account: Lv.65 fixed, every storm-tier(7) weapon and armour at +5, nothing in or out of the bag,
   job switching only. Server: rw_semi table + rw_semi_guard trigger. */
const LOCAL_SEMI='1테스트';
/* offline mirror of rw_dungeon_begin/end: [need level, rank-1 gold, zone id (= weapon grade), side runes, potion] (area rune = dungeon id) */
const DG_FREE_LV=50;   // from this level on, any dungeon may be entered (with a warning)
const DGSRV={
  meadow:[8,800,1,['holy','ice'],'hp1'],forest:[14,2000,2,['dark','meadow'],'hp1'],ember:[22,3600,3,['fire','thunder'],'hp2'],
  crystal:[30,6000,4,['ice','dark'],'hp2'],storm:[48,18000,5,['thunder','fire'],'hp3'],void:[62,30000,6,['dark','crystal'],'hp3'],
  snow:[72,40000,7,['ice','crystal'],'hp3'],desert:[80,50000,8,['holy','fire'],'hp3'],sky:[90,66000,9,['holy','storm'],'hp3'],
  abyss:[99,90000,10,['dark','fire'],'hp3'],
  coral:[100,360000,10,['dark','fire'],'hp3'],drake:[100,480000,10,['fire','holy'],'hp3']
};
const LocalAPI=(()=>{
  const KEY='rw_local_db_v1';
  let db={acc:{},items:[],auc:[],nid:1,aid:1};
  const rd=()=>{try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s){db=s;if(!db.tier11){for(const i of db.items||[])i.base=String(i.base).replace(/^(sword|archer|wand|lancer|monk|gunner|helm)_10(?![0-9])/,'$1_11');db.tier11=1}}}catch(e){}};
  const wr=()=>{if(GUARD.tripped)return;try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}};
  const E=c=>{throw new Error(c)};
  const jobOK=id=>JOBS[id];
  const today=()=>new Date(Date.now()+9*3600e3).toISOString().slice(0,10);
  /* daily XP boost dungeon: one of the 4th-tier-and-up dungeons, picked by the date (the server does the same with its own hash) */
  const BOOST_POOL=['crystal','storm','void','snow','desert','sky','abyss'];
  const boostDg=d=>{let h=0;for(const c of 'boost'+d)h=(h*31+c.charCodeAt(0))>>>0;return BOOST_POOL[h%BOOST_POOL.length]};
  /* hidden class trials: same steps as HTRIAL in 25_data.js */
  function hqProg(a,k,z,dg,n){const q=a.hq;if(!q||n<=0)return;const st=HTRIAL[q.hid].steps;if(q.s>=st.length)return;const s=st[q.s];
    if(s.k!==k||(k==='zone'&&s.z!==z)||(k==='dungeon'&&s.dg!==dg))return;q.p+=n;if(q.p>=s.t){q.s++;q.p=0}}
  const yday=()=>new Date(Date.now()+9*3600e3-864e5).toISOString().slice(0,10);
  const hashS=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h};
  function dqEnsure(a){
    const d=today();if(a.dq&&a.dq.d===d)return a.dq;
    const zmax=a.level>=88?9:a.level>=78?8:a.level>=70?7:a.level>=60?6:a.level>=40?5:a.level>=26?4:a.level>=16?3:a.level>=8?2:1,h=hashS(a.name+d);
    const q=[{k:'any',z:0,t:50+(h%5)*10,p:0,c:false},{k:'zone',z:1+(Math.floor(h/7)%zmax),t:30+(Math.floor(h/11)%4)*5,p:0,c:false}];
    q.push(Math.floor(h/13)%2===0?{k:'elite',z:0,t:2+Math.floor(h/17)%3,p:0,c:false}:{k:'potion',z:0,t:4+Math.floor(h/17)%4,p:0,c:false});
    return a.dq={d,q,b:false};
  }
  function qsEnsure(a){
    const q=a.quest||(a.quest={story:{i:0,cur:null}}),d=today();
    for(const l of ['bounty','herb'])if(!q[l]||q[l].d!==d)q[l]={d,n:0,cur:q[l]?q[l].cur:null};
    return q;
  }
  function qsProg(a,k,z,n){const q=qsEnsure(a);for(const l in q){const c=q[l].cur;if(c&&c.k===k&&((k!=='zone'&&k!=='dungeon')||c.z===z)&&n>0)c.p=Math.min(c.t,c.p+n)}}
  function dqProg(a,k,z,n){qsProg(a,k,z,n);const dq=dqEnsure(a);for(const q of dq.q)if(q.k===k&&(k!=='zone'||q.z===z)&&!q.c)q.p=Math.min(q.t,q.p+n)}
  function pf(a){
    const d=today(),es=(a.last_daily===d||a.last_daily===yday())?(a.streak||0):0,dd=a.last_daily===d?(((a.streak||1)-1)%7)+1:(es%7)+1;
    return{name:a.name,cls:a.cls,job:a.job,hidden:a.hidden||null,hiddenOn:!!a.hiddenOn,hq:a.hq?{hid:a.hq.hid,s:a.hq.s,p:a.hq.p}:null,xpd:(a.xpp&&a.xpp.d===today())?a.xpp.n:0,level:a.level,xp:a.xp,need:xpNeed(a.level),gold:a.gold,kills:a.kills,
      duel:{w:0,l:0,pt:a.dpt||0},
      quest:JSON.parse(JSON.stringify(qsEnsure(a))),semi:a.name===LOCAL_SEMI,admin:a.name===LOCAL_GM,daily:{ready:a.last_daily!==d,streak:es,day:dd},gather:{xp:a.gat_xp||0,lv:gatLvOf(a.gat_xp||0)},perks:(()=>{const k=Object.assign({a:0,h:0,c:0},a.perks||{});k.pts=Math.max(0,a.level-1-k.a-k.h-k.c);return k})(),hlv:a.hlv||0,hxp:a.hxp||0,twb:Math.min(TOWER_MAX,(a.tower&&a.tower.best)||0),stars:Object.assign({},a.stars||{}),spts:starFree({level:a.level,hlv:a.hlv||0,stars:a.stars}),dq:JSON.parse(JSON.stringify(dqEnsure(a))),
      items:db.items.filter(i=>i.owner===a.name&&!i.gone).map(i=>({id:i.id,kind:i.kind,base:i.base,enh:i.enh,ench:i.ench,qty:i.qty,eq:i.eq,listed:i.listed,rune:i.rune||null,sg:i.sg||{}}))};
  }
  const dropScrolls=n=>{for(const i of db.items)if(i.owner===n&&!i.gone&&isBound(i)){i.qty=0;i.gone=true}};
  function fixWeapon(a){
    const mine=db.items.filter(i=>i.owner===a.name&&i.kind==='weapon'&&!i.gone);for(const i of mine)if(i.eq&&!wCan(i.base,a.cls))i.eq=false;
    if(mine.some(i=>i.eq))return;
    const x=mine.filter(i=>!i.listed&&wCan(i.base,a.cls)).sort((p,q)=>wTier(q.base)-wTier(p.base)||q.enh-p.enh)[0]||give(a.name,'weapon',a.cls+'_1',1);x.eq=true;
  }
  function auth(n,t){const a=db.acc[n];if(!a||a.token!==t)E('BAD_AUTH');dqEnsure(a);return a}
  function bountyEnsure(a){
    const day=new Date().toDateString();if(a.bounty&&a.bounty.day===day)return a.bounty;
    const d=Math.floor((Date.now()+9*3600e3)/864e5);
    return a.bounty={day,list:[{zone:7+d%3,elite:false,need:150,gold:60000,core:3},{zone:7+(d+1)%3,elite:true,need:6,gold:120000,core:5},{zone:0,elite:true,need:15,gold:200000,core:8}].map(q=>Object.assign(q,{prog:0,claimed:false}))};
  }
  function semiLock(n){if(n===LOCAL_SEMI)E('SEMI_LOCKED')}
  function semiSetup(a){
    db.items=db.items.filter(i=>i.owner!==a.name);
    const add=(kind,base,eq)=>db.items.push({id:db.nid++,owner:a.name,kind,base,enh:5,ench:[],qty:1,eq,listed:false,gone:false});
    for(const c of CLASSES)for(const v of ['','_1','_2'])add('weapon',c+'_7'+v,c===a.cls&&!v);
    for(const s of ASET_KEYS)for(const sl of ASLOTS)add('armor',sl+'_7_'+s,s==='plate');
    a.level=65;a.xp=0;
  }
  function give(n,kind,base,q){
    if(n===LOCAL_SEMI)return{id:0,kind,base,qty:0};   // drops and rewards never reach a semi account
    if(kind==='rune'){const it=db.items.find(i=>i.owner===n&&i.kind==='rune'&&i.base===base&&i.enh===(arguments[4]||1)&&!i.listed&&!i.gone);if(it){it.qty+=q;return it}const r={id:db.nid++,owner:n,kind,base,enh:arguments[4]||1,ench:[],qty:q,eq:false,listed:false,gone:false};db.items.push(r);return r}
    if(kind==='potion'||kind==='mat'){const it=db.items.find(i=>i.owner===n&&i.kind===kind&&i.base===base&&!i.listed&&!i.gone);if(it){it.qty+=q;return it}}
    const it={id:db.nid++,owner:n,kind,base,enh:0,ench:[],qty:q,eq:false,listed:false,gone:false};db.items.push(it);return it;
  }
  function applyXp(a,x){if(a.name===LOCAL_SEMI)return;a.hlv=a.hlv||0;if((a.hidden&&a.hiddenOn||a.level>=LV_CAP)&&a.hlv<HLV_MAX){a.hxp=(a.hxp||0)+x;while(a.hlv<HLV_MAX&&a.hxp>=hlvNeed(a.hlv)){a.hxp-=hlvNeed(a.hlv);a.hlv++}if(a.hlv>=HLV_MAX)a.hxp=0}a.xp+=x;while(a.level<LV_CAP&&a.xp>=xpNeed(a.level)){a.xp-=xpNeed(a.level);a.level++}if(a.level>=LV_CAP)a.xp=0}
  const isNightL=()=>{const p=((Date.now()/1000)%DAYLEN)/DAYLEN;return p>=.55&&p<.95};
  const rnd01=Math.random;
  // seed a few fake market listings so the auction house isn't empty offline
  function seedMarket(){
    if(db.auc.some(x=>x.seller==='시장상인'))return;
    if(!db.acc['시장상인'])db.acc['시장상인']={name:'시장상인',pass:'-',token:'-',cls:'warrior',job:'warrior',level:40,xp:0,gold:0,kills:0};
    const picks=[['warrior_3',3,1800],['mage_3',2,1600],['archer_3',4,2600],['warrior_4',1,9000],['mage_4',3,15000],['archer_2',5,2200]];
    for(const[b,e,p]of picks){const it=give('시장상인','weapon',b,1);it.enh=e;db.auc.push({id:db.aid++,seller:'시장상인',item_id:it.id,price:p,status:'active',created:Date.now()});it.listed=true}
    give('시장상인','potion','hp2',20);const hp=db.items[db.items.length-1];hp.listed=true;db.auc.push({id:db.aid++,seller:'시장상인',item_id:hp.id,price:1500,status:'active',created:Date.now()});
  }
  const API={
    register(name,pass,cls){
      rd();seedMarket();
      if(!/^[가-힣A-Za-z0-9_]{2,10}$/.test(name||''))E('BAD_NAME');if(!pass||pass.length<4)E('BAD_PASS');
      if(!CLASSES.includes(cls))E('BAD_CLASS');if(db.acc[name])E('NAME_TAKEN');if(name===LOCAL_SEMI&&cls==='rogue')E('SEMI_NO_ASSASSIN');
      const a=db.acc[name]={name,pass,token:'t'+Math.random().toString(36).slice(2),cls,job:cls,level:name===LOCAL_GM?99:1,xp:0,gold:500,kills:0,tokens:60,ts:Date.now()};
      if(name===LOCAL_GM){a.perks={a:98,h:98,c:40};a.gat_xp=9025}
      if(name===LOCAL_SEMI)semiSetup(a);else{const w=give(name,'weapon',cls+'_1',1);w.eq=true;give(name,'potion','hp1',5)}wr();
      return{token:a.token,profile:pf(a)};
    },
    login(name,pass){rd();seedMarket();const a=db.acc[name];if(!a||a.pass!==pass)E('BAD_LOGIN');a.token='t'+Math.random().toString(36).slice(2);wr();return{token:a.token,profile:pf(a)}},
    load(n,t){rd();return pf(auth(n,t))},
    board(n,t){rd();auth(n,t);const d=today();return{dg:boostDg(d),mult:XP_BOOST.mult,minLv:XP_BOOST.minLv,day:d}},
    chan(n,t,ch){return{1:0,2:0,total:0}},
    ping(n,t){rd();const a=db.acc[n];return !!a&&a.token===t},
    claim(n,t,kills){
      rd();const a=auth(n,t);const night=isNightL(),nm=night?1.3:1;const mc=[0,0,0,0,0,0,0,0,0,0,0];let cores=0;let tk=Math.min(80,(a.tokens==null?60:a.tokens)+(Date.now()-(a.ts||Date.now()))/1000*2.5);let gx=0,xx=0,got=0,boosted=false;const drops=[];
      if(!a.gq_ts||Date.now()-a.gq_ts>30*60e3){a.gq_n=0;a.gq_ts=Date.now()}
      const zc=[0,0,0,0,0,0,0,0,0,0,0],ze=zc.slice();let ec=0;
      for(const k of kills||[]){
        let zz=clamp(k.z|0||1,1,16);if(zz===10&&a.level<89)zz=9;if(zz>10&&!(a.tower&&a.tower.best>=TOWER_MAX))zz=9;const el=!!k.e,gl=!!k.g;let nn=Math.min(30,k.n|0,Math.floor(tk));if(nn<=0)continue;
        const lo=[1,8,16,26,40,60,70,78,88,99,100,106,112,118,124,134][zz-1],hi=[10,18,28,42,62,72,80,89,99,110,108,114,120,126,135,146][zz-1];let ml=clamp(k.ml|0||1,lo,hi);ml=Math.min(ml,a.level+10);
        const im=(zz>10?ISLE_ZONES[zz-11].xm:1)*((k.d==='coral'||k.d==='drake')&&zz>10?ISLE_DG_BONUS:1),z=Math.min(zz,10);   /* island: rewards x2.5..x8, drops and materials as in the abyss */
        tk-=nn;got+=nn;zc[z]+=nn;if(el)ze[z]+=nn;if(el)ec+=nn;let bx=Math.floor(nn*(6+ml*4)*(el?6:1)*nm*im);if(a.level>=XP_BOOST.minLv&&k.d&&k.d===boostDg(today())){bx*=XP_BOOST.mult;boosted=true}xx+=bx;gx+=Math.floor(nn*(2+ml*1.6)*(el?5:1)*nm*im);
        if(gl&&!el){const i3=Math.min(nn,3,Math.max(0,8-a.gq_n));if(i3>0){gx+=Math.floor(i3*(2+ml*1.6)*30*nm);a.gq_n+=i3}}
        const mz=zz===16?11:z===10&&ml>=99?10:Math.min(z,[1,8,16,26,40,60,70,78,88].filter(v=>v<=ml).length);   // monster materials
        for(let i=0;i<nn;i++){if(el){mc[mz]+=2+Math.floor(rnd01()*3);if(rnd01()<.25)cores++}else if(rnd01()<.25)mc[mz]++}
        for(let i=0;i<nn;i++){
          if(z===10&&ml>=99&&rnd01()<(el?.3:.035)*(night?1.4:1)/300){const cls=rnd01()<.6?a.cls:CLASSES[Math.floor(rnd01()*CLASSES.length)],wt=Math.floor(rnd01()*3),b=cls+'_10'+(wt?'_'+wt:'');give(n,'weapon',b,1);drops.push({kind:'weapon',base:b,qty:1})}
          const rr=rnd01(),wc=(el?.3:.035)*(night?1.4:1),ac=(el?.22:.03)*(night?1.4:1),tier=clamp(Math.round(ml/9+rnd01()*1.6-.6),1,8);
          const wz=Math.min(z,[1,8,16,26,40,60,70,78,88].filter(v=>v<=ml).length),wr=wc/((wz>=6?10:1)*(wz===7||wz===8?3:1)),ar=ac/(tier>=6?10:1);   /* tier 6+ drops 10x rarer */
          if(rr<wr){const cls=rnd01()<.6?a.cls:CLASSES[Math.floor(rnd01()*CLASSES.length)],wt=Math.floor(rnd01()*3),b=cls+'_'+wz+(wt?'_'+wt:'');give(n,'weapon',b,1);drops.push({kind:'weapon',base:b,qty:1})}
          else if(rr<wr+ar){const b=ASLOTS[Math.floor(rnd01()*4)]+'_'+tier+'_'+ASET_KEYS[Math.floor(rnd01()*3)];give(n,'armor',b,1);drops.push({kind:'armor',base:b,qty:1})}
          else if(rnd01()<.14){let b=ml<10?'hp1':ml<24?(rnd01()<.6?'hp1':'hp2'):(rnd01()<.5?'hp2':'hp3');if(rnd01()<.08)b=['spd','atk','def'][Math.floor(rnd01()*3)];give(n,'potion',b,1);drops.push({kind:'potion',base:b,qty:1})}
        }
      }
      if(n!==LOCAL_SEMI){for(let i=1;i<=11;i++)if(mc[i]>0){give(n,'mat','m'+i,mc[i]);drops.push({kind:'mat',base:'m'+i,qty:mc[i]})}
        if(cores>0){give(n,'mat','core',cores);drops.push({kind:'mat',base:'core',qty:cores})}}
      a.tokens=tk;a.ts=Date.now();a.gold+=gx;a.kills+=got;
      if(got>0){dqProg(a,'any',0,got);for(let i=1;i<=10;i++)if(zc[i]>0)dqProg(a,'zone',i,zc[i]);if(ec>0)dqProg(a,'elite',0,ec);for(let i=1;i<=10;i++)if(zc[i]>0)hqProg(a,'zone',i,null,zc[i]);if(ec>0)hqProg(a,'elite',0,null,ec)}
      if(got>0&&a.level>=75)for(const q of bountyEnsure(a).list)q.prog=Math.min(q.need,q.prog+(q.zone?(q.elite?ze[q.zone]:zc[q.zone]):ze[8]+ze[9]+ze[10]));
      applyXp(a,xx);wr();
      if(n===LOCAL_SEMI)drops.length=0;
      return{gold:gx,xp:xx,n:got,drops,night,boost:boosted,profile:pf(a)};
    },
    quest(n,t,line,act){
      rd();const a=auth(n,t),q=qsEnsure(a),s=q[line];if(!s||(act!=='accept'&&act!=='claim'))E('BAD_ARGS');
      let g=0,x=0;
      if(act==='accept'){
        if(s.cur)E('QUEST_ACTIVE');
        if(line==='story'){const d=questDef(line,s.i,a.level);if(!d)E('QUEST_DONE');if(a.level<d.req)E('LOW_LEVEL');s.cur=d}
        else{if(s.n>=QUEST_DAY)E('QUEST_LIMIT');s.cur=questDef(line,s.n,a.level)}
      }else{
        const c=s.cur;if(!questDone(c))E('NOT_READY');g=c.g;x=c.x;s.cur=null;
        if(line==='story')s.i++;else s.n++;
        a.gold+=g;give(n,'potion',c.pot,c.pn);applyXp(a,x);
      }
      wr();return{gold:g,xp:x,profile:pf(a)};
    },
    daily(n,t){
      rd();const a=auth(n,t),d=today();if(a.last_daily===d)E('ALREADY');
      const ns=a.last_daily===yday()?(a.streak||0)+1:1,dy=((ns-1)%7)+1,base=500+a.level*60,pot=a.level>=16?'hp2':'hp1';let rg=0;
      if(dy===1)rg=base;else if(dy===2)give(n,'potion',pot,5);else if(dy===3)rg=base*2;else if(dy===4){give(n,'potion','atk',3);give(n,'potion','def',3)}
      else if(dy===5){give(n,'potion',pot,8);rg=base}else if(dy===6){rg=base*3;give(n,'potion','spd',3)}else{rg=base*6;give(n,'potion','hp3',5);give(n,'potion','atk',5)}
      a.gold+=rg;a.streak=ns;a.last_daily=d;wr();return{day:dy,gold:rg,profile:pf(a)};
    },
    dqClaim(n,t,idx){
      rd();const a=auth(n,t),dq=dqEnsure(a),pot=a.level>=16?'hp2':'hp1';let rg,rx;
      if(idx>=0&&idx<=2){const q=dq.q[idx];if(!q||q.p<q.t||q.c)E('NOT_READY');q.c=true;rg=400+a.level*90;rx=Math.floor(xpBase(a.level)*.2);a.gold+=rg;give(n,'potion',pot,3)}
      else if(idx===3){if(dq.b)E('ALREADY');if(dq.q.filter(q=>q.c).length<3)E('NOT_READY');dq.b=true;rg=(400+a.level*90)*3;rx=Math.floor(xpBase(a.level)*.5);a.gold+=rg;give(n,'potion','atk',2);give(n,'potion','def',2);give(n,'potion',pot,5)}
      else E('BAD_ARGS');
      applyXp(a,rx);wr();return{gold:rg,xp:rx,profile:pf(a)};
    },
    buy(n,t,base,q){semiLock(n);
      rd();const a=auth(n,t);q=clamp(q|0||1,1,99);
      if(POTIONS[base]){const m=base==='ward'?5:1;const p=POTIONS[base].price*q*m;if(a.gold<p)E('NO_GOLD');a.gold-=p;give(n,'potion',base,q*m)}
      else if(new RegExp('^('+CLASSES.join('|')+')_[2-4](_[12])?$').test(base)){const p=WVALUE[wTier(base)-1];if(a.gold<p)E('NO_GOLD');a.gold-=p;give(n,'weapon',base,1)}
      else if(/^(helm|body|gloves|boots)_[1-4]_(plate|leather|cloth)$/.test(base)){const p=AVALUE[wTier(base)-1];if(a.gold<p)E('NO_GOLD');a.gold-=p;give(n,'armor',base,1)}
      else E('NOT_SOLD');
      wr();return pf(a);
    },
    sell(n,t,id,q){semiLock(n);
      rd();const a=auth(n,t);const it=db.items.find(i=>i.id===id&&i.owner===n&&!i.gone);if(!it||it.listed||it.eq)E('BAD_ITEM');if(isBound(it))E('BOUND_ITEM');if(noShop(it))E('CRAFT_NOSELL');
      let v;if(it.kind==='rune'){const qq=clamp(q|0||1,1,it.qty);v=runePrice(it.base,it.enh)*qq;it.qty-=qq;if(it.qty<=0)it.gone=true}else if(it.kind==='weapon'||it.kind==='armor'){v=sellValue(it);it.gone=true}else if(it.kind==='mat'){const qq=clamp(q|0||1,1,it.qty);v=(MATS[it.base]?MATS[it.base].price:0)*qq;it.qty-=qq;if(it.qty<=0)it.gone=true}else{const qq=clamp(q|0||1,1,it.qty);v=Math.floor(POTIONS[it.base].price*.25*qq);it.qty-=qq;if(it.qty<=0)it.gone=true}
      a.gold+=v;wr();return pf(a);
    },
    runeAttach(n,t,wid,rid){semiLock(n);
      rd();const a=auth(n,t);const w=db.items.find(i=>i.id===wid&&i.owner===n&&i.kind==='weapon'&&!i.gone&&!i.listed),r=db.items.find(i=>i.id===rid&&i.owner===n&&i.kind==='rune'&&!i.gone&&!i.listed&&i.qty>0);
      if(!w||!r)E('BAD_ITEM');w.rune=r.base+':'+r.enh;r.qty--;if(r.qty<=0)r.gone=true;wr();return pf(a);
    },
    runeFuse(n,t,mode,base,grade){semiLock(n);
      rd();const a=auth(n,t);
      const have=(b,g)=>db.items.filter(i=>i.owner===n&&i.kind==='rune'&&i.base===b&&i.enh===g&&!i.gone&&!i.listed).reduce((s,i)=>s+i.qty,0);
      const take=(b,g,c)=>{for(const i of db.items){if(c<=0)break;if(i.owner===n&&i.kind==='rune'&&i.base===b&&i.enh===g&&!i.gone&&!i.listed){const x=Math.min(i.qty,c);i.qty-=x;c-=x;if(i.qty<=0)i.gone=true}}};
      if(mode==='up'){
        if(base==='all'||!RUNES[base]||(grade!==1&&grade!==2))E('BAD_ARGS');if(have(base,grade)<3)E('NO_RUNE');take(base,grade,3);give(n,'rune',base,1,grade+1);
      }else if(mode==='all'){
        const gs=REGION_RUNE.map(b=>have(b,2)?2:have(b,3)?3:0);if(gs.some(g=>!g))E('NO_RUNE');REGION_RUNE.forEach((b,i)=>take(b,gs[i],1));give(n,'rune','all',1,1);
      }else E('BAD_ARGS');
      wr();return pf(a);
    },
    runeBrew(n,t,id){semiLock(n);
      rd();const a=auth(n,t);const r=db.items.find(i=>i.id===id&&i.owner===n&&i.kind==='rune'&&!i.gone&&!i.listed&&i.qty>0);if(!r||!RUNE_POTION[r.base])E('BAD_ITEM');
      const sp=RUNE_POTION[r.base],q=sp[1]*r.enh;r.qty--;if(r.qty<=0)r.gone=true;give(n,'potion',sp[0],q);wr();return{potion:sp[0],qty:q,profile:pf(a)};
    },
    dgBegin(n,t,dg,party){
      rd();const a=auth(n,t);const need=(DGSRV[dg]||[])[0];if(!need)E('BAD_ARGS');if(party!==true&&a.level<need&&a.level<DG_FREE_LV)E('LOW_LEVEL');a.dgRun={dg,ts:Date.now()};wr();return{run:1};
    },
    dgEnd(n,t,dg,rank){
      rd();const a=auth(n,t);const r=a.dgRun;if(!r||r.dg!==dg)E('NO_RUN');if(Date.now()-r.ts<10000)E('TOO_FAST');a.dgRun=null;
      const rk=clamp(rank|0||5,1,5),[,base,zid,els,pot,zr0]=DGSRV[dg],zr=zr0||dg;
      const gd=Math.floor(base*[1,.6,.5,.4,.35][rk-1]);a.gold+=gd;const rw=[{t:'gold',n:gd}];
      {const sd=Math.max(1,Math.floor((dg==='coral'?60:dg==='drake'?80:zid*3)*[1,.6,.5,.4,.35][rk-1]));give(n,'mat','sdust',sd);rw.push({t:'mat',base:'sdust',n:sd})}
      if(rk===1){
        if(rnd01()<(dg==='coral'||dg==='drake'?.02:zid===10?.01:zid===7||zid===8?.07:.2)){const wt=rnd01()<.5?0:rnd01()<.5?1:2,pb=a.cls+'_'+zid+(wt?'_'+wt:'');give(n,'weapon',pb,1);rw.push({t:'weapon',base:pb})}
        else{const g=rnd01()<.85?2:3,er=els[Math.floor(rnd01()*2)];give(n,'rune',zr,1,g);give(n,'rune',er,2,1);rw.push({t:'rune',base:zr,g,n:1},{t:'rune',base:er,g:1,n:2})}
      }else{
        give(n,'potion',pot,3);rw.push({t:'potion',base:pot,n:3});
        if(rnd01()<.15+(rk===2?.1:0)){const er=rnd01()<.4?zr:els[Math.floor(rnd01()*2)];give(n,'rune',er,1,1);rw.push({t:'rune',base:er,g:1,n:1})}
      }
      /* island unique gear (same as rw_dungeon_end): coral -> tier 12, drake -> tier 13, rank 1, 5% */
      if(rk===1&&(dg==='coral'||dg==='drake')&&rnd01()<.08){const xn=dg==='coral'?12:13;
        if(rnd01()<.5){const pb=a.cls+'_'+xn;give(n,'weapon',pb,1);rw.push({t:'weapon',base:pb})}
        else{const pb=ASLOTS[Math.floor(rnd01()*4)]+'_'+xn+'_'+ASET_KEYS[Math.floor(rnd01()*3)];give(n,'armor',pb,1);rw.push({t:'armor',base:pb})}}
      /* GM reservation: the next run of the chosen dungeon pays these rewards, then is cleared (same as rw_dungeon_end) */
      const pd=db.pend&&db.pend[n];if(pd&&pd.dg===dg){for(const x of pd.items){const q=x.n||1;if(x.t==='gold'){a.gold+=q;rw.push({t:'gold',n:q})}else if(x.t==='weapon'){give(n,'weapon',x.base,1);rw.push({t:'weapon',base:x.base})}else if(x.t==='rune'){give(n,'rune',x.base,q,x.g||1);rw.push({t:'rune',base:x.base,g:x.g||1,n:q})}else{give(n,x.t==='mat'?'mat':'potion',x.base,q);rw.push({t:x.t,base:x.base,n:q})}}delete db.pend[n]}
      if(a.level>=XP_BOOST.minLv&&(a.hlv||0)<HLV_MAX&&n!==LOCAL_SEMI){const xn=dg===boostDg(today())?2:rnd01()<.3?1:0;if(xn>0){give(n,'potion','xq1',xn);rw.push({t:'potion',base:'xq1',n:xn})}}
      if(dg===HIDDEN_DG&&a.level>=HIDDEN_LV&&!a.hidden&&!a.hq&&n!==LOCAL_SEMI&&!db.items.some(i=>i.owner===n&&!i.gone&&isBound(i))){const ks=Object.keys(HIDDEN),k=Math.floor(rnd01()/HIDDEN_DROP);if(k<ks.length){const b=HIDDEN[ks[k]].item;give(n,'potion',b,1);rw.push({t:'hidden',base:b})}}
      hqProg(a,'dungeon',0,dg,1);wr();qsProg(a,'dungeon',DGSRV[dg][2],1);
      wr();return{rewards:n===LOCAL_SEMI?rw.filter(x=>x.t==='gold'):rw,rank:rk,profile:pf(a)};
    },
    wbSync(n,t,dmg){
      rd();const a=auth(n,t);if(a.level<WB_MIN)E('LOW_LEVEL');
      const d=today(),sec=Math.floor(wbSec()),act=sec>=0&&sec<WB_LEN;if(!db.wb||db.wb.d!==d)db.wb={d,t:{},m:{}};
      let me=db.wb.m[n];const tr=2,unit=30000000;
      if(act&&!db.wb.t[tr])db.wb.t[tr]={hp:unit,max:unit,n:0};
      const b=db.wb.t[tr];let add=Math.max(0,Math.floor(dmg||0));const cap=200000;
      if(b&&act&&add>0&&b.hp>0){
        if(!me){const own=b.n?15000000:unit;if(b.n){b.hp+=own;b.max+=own}else{b.hp=b.max=own}b.n++;me=db.wb.m[n]={tier:tr,dmg:0,ts:0,claimed:false}}
        add=Math.min(add,me.ts?Math.floor(cap*Math.min(10,(Date.now()-me.ts)/1000)):cap*3,b.hp);me.dmg+=add;me.ts=Date.now();b.hp-=add;
      }
      wr();
      const list=Object.entries(db.wb.m).filter(([,x])=>x.tier===tr).sort((p,q)=>q[1].dmg-p[1].dmg);
      return{tier:tr,active:act&&(!b||b.hp>0),left:act?WB_LEN-sec:0,hp:b?b.hp:unit,max:b?b.max:unit,killed:!!b&&b.hp<=0,mine:me?me.dmg:0,rank:me?list.findIndex(x=>x[0]===n)+1:0,claimed:!!(me&&me.claimed),top:list.slice(0,5).map(([k,x])=>[k,x.dmg])};
    },
    wbClaim(n,t){
      rd();const a=auth(n,t),w=db.wb,me=w&&w.d===today()&&w.m[n];if(!me)E('NO_RUN');if(me.claimed)E('BAD_ARGS');
      const b=w.t[me.tier];if(b.hp>0||me.dmg<Math.floor(b.max/100))E('NO_RUN');me.claimed=true;
      const rk=1+Object.values(w.m).filter(x=>x.tier===me.tier&&x.dmg>me.dmg).length,hi=me.tier===2,rw=[];
      const gd=(hi?[120000,80000,60000,50000,40000]:[15000,10000,8000,6000,5000])[Math.min(rk,5)-1];a.gold+=gd;rw.push({t:'gold',n:gd});
      if(a.level<LV_CAP&&n!==LOCAL_SEMI){const xv=Math.floor(xpNeed(a.level)*[.15,.12,.10,.08,.06][Math.min(rk,5)-1]*(hi?1:.5));applyXp(a,xv);rw.push({t:'xp',n:xv})}
      if(n!==LOCAL_SEMI){
        const pot=hi?'hp3':'hp2',pn=hi?10:5;give(n,'potion',pot,pn);rw.push({t:'potion',base:pot,n:pn});
        if(hi)for(let i=0;i<2;i++){const er=REGION_RUNE[Math.floor(rnd01()*9)];give(n,'rune',er,1,1);rw.push({t:'rune',base:er,g:1,n:1})}
        if(rk===1){const cn=hi?2:1,rb=hi?'sky':'meadow';give(n,'mat','core',cn);give(n,'rune',rb,1,2);rw.push({t:'mat',base:'core',n:cn},{t:'rune',base:rb,g:2,n:1});
          if(hi&&rnd01()<.3){give(n,'rune','all',1,1);rw.push({t:'rune',base:'all',g:1,n:1})}}
      }
      wr();return{rewards:rw,rank:rk,profile:pf(a)};
    },
    gather(n,t,weed,wood){
      rd();const a=auth(n,t);const lv0=gatLvOf(a.gat_xp||0),ch=gatDouble(lv0);
      let tk=Math.min(40,(a.gat_tk==null?40:a.gat_tk)+(Date.now()-(a.gat_ts||Date.now()))/1000*4);
      let w=Math.min(tk|0,clamp(weed|0,0,30));tk-=w;let d=Math.min((tk/2)|0,clamp(wood|0,0,30));tk-=d*2;
      let gw=0,gd=0;for(let i=0;i<w;i++)gw+=1+(rnd01()<ch?1:0);for(let i=0;i<d;i++)gd+=1+(rnd01()<ch?1:0);
      a.gat_tk=tk;a.gat_ts=Date.now();a.gat_xp=(a.gat_xp||0)+w+d*5;
      qsProg(a,'weed',0,w);qsProg(a,'wood',0,d);
      if(n===LOCAL_SEMI)gw=gd=0;
      if(gw>0)give(n,'mat','weed',gw);if(gd>0)give(n,'mat','wood',gd);
      wr();return{weed:gw,wood:gd,up:gatLvOf(a.gat_xp)>lv0,profile:pf(a)};
    },
    itemGrow(n,t,id,node){
      rd();const a=auth(n,t);semiLock(n);const it=db.items.find(i=>i.id===id&&i.owner===n&&(i.kind==='weapon'||i.kind==='armor')&&!i.gone&&!i.listed);if(!it)E('BAD_ITEM');
      if(!(it.kind==='weapon'?['a','c','s']:['h','d','r']).includes(node))E('BAD_ARGS');
      const lv=(it.sg&&it.sg[node])||0;if(lv>=GROW_MAX)E('MAX_ENH');const need=growNeed(lv),gc=growGold(lv);if(a.gold<gc)E('NO_GOLD');
      const dr=db.items.find(i=>i.owner===n&&i.kind==='mat'&&i.base==='sdust'&&!i.gone&&!i.listed&&i.qty>=need);if(!dr)E('NO_MAT');
      dr.qty-=need;if(dr.qty<=0)dr.gone=true;a.gold-=gc;it.sg=Object.assign({},it.sg||{},{[node]:lv+1});wr();return pf(a);
    },
    salvage(n,t,id){
      rd();const a=auth(n,t);semiLock(n);const it=db.items.find(i=>i.id===id&&i.owner===n&&(i.kind==='weapon'||i.kind==='armor')&&!i.gone&&!i.listed&&!i.eq);if(!it)E('BAD_ITEM');
      const d=Math.max(1,salvageDust(it));it.gone=true;give(n,'mat','sdust',d);wr();return{dust:d,profile:pf(a)};
    },
    duelBuy(n,t,base){
      rd();const a=auth(n,t);semiLock(n);const c=COSMETICS[base];if(!c)E('BAD_ARGS');
      if(db.items.some(i=>i.owner===n&&i.kind==='cos'&&i.base===base&&!i.gone))E('OWNED');if((a.dpt||0)<c.price)E('NO_POINTS');
      a.dpt-=c.price;db.items.push({id:db.nid++,owner:n,kind:'cos',base,enh:0,ench:[],qty:1,eq:false,listed:false,gone:false});wr();return pf(a);
    },
    cosEquip(n,t,id){
      rd();auth(n,t);const it=db.items.find(i=>i.id===id&&i.owner===n&&i.kind==='cos'&&!i.gone&&!i.listed);if(!it)E('BAD_ITEM');
      const g=it.base.slice(0,3);if(it.eq)it.eq=false;else{db.items.forEach(i=>{if(i.owner===n&&i.kind==='cos'&&i.eq&&i.base.slice(0,3)===g)i.eq=false});it.eq=true}
      wr();return pf(auth(n,t));
    },
    star(n,t,id,cnt){
      rd();const a=auth(n,t);if(!STARS.some(s=>s.id===id)||!(cnt>=1&&cnt<=STAR_MAX))E('BAD_ARGS');if(a.level<STAR_LV)E('LEVEL_LOW');
      const st=Object.assign({},a.stars||{}),cur=st[id]||0,k=Math.min(cnt,STAR_MAX-cur);if(k<=0)E('STAR_MAX');
      if(starFree({level:a.level,hlv:a.hlv||0,stars:st})<k)E('NO_POINTS');st[id]=cur+k;a.stars=st;wr();return pf(a);
    },
    starReset(n,t){
      rd();const a=auth(n,t);if(!Object.values(a.stars||{}).some(v=>v>0))E('BAD_ARGS');if(a.gold<STAR_RESET)E('NO_GOLD');a.gold-=STAR_RESET;a.stars={};wr();return pf(a);
    },
    perk(n,t,kind){
      rd();const a=auth(n,t);if(!PERK[kind])E('BAD_ARGS');const k=Object.assign({a:0,h:0,c:0},a.perks||{});
      if(a.level-1-k.a-k.h-k.c<=0)E('NO_POINTS');k[kind]++;a.perks={a:k.a,h:k.h,c:k.c};wr();return pf(a);
    },
    equip(n,t,id){
      rd();const a=auth(n,t);const it=db.items.find(i=>i.id===id&&i.owner===n&&(i.kind==='weapon'||i.kind==='armor')&&!i.gone);if(!it||it.listed)E('BAD_ITEM');
      if(it.kind==='weapon'){if(!a.hiddenOn&&!wCan(it.base,a.cls))E('WRONG_CLASS');db.items.forEach(i=>{if(i.owner===n&&i.kind==='weapon')i.eq=false});it.eq=true}
      else if(it.eq)it.eq=false;
      else{db.items.forEach(i=>{if(i.owner===n&&i.kind==='armor'&&aSlot(i.base)===aSlot(it.base))i.eq=false});it.eq=true}
      wr();return pf(a);
    },
    box(n,t,kind,q){semiLock(n);
      rd();const a=auth(n,t),b=BOXES[kind];if(!b)E('BAD_ARGS');q=q===10?10:1;if(a.level<b.need)E('LOW_LEVEL');if(a.gold<b.price*q)E('NO_GOLD');a.gold-=b.price*q;
      const got=[];for(let i=0;i<q;i++){const m=kind==='box1'?'m1':kind==='box2'?'m5':'m8';give(n,'mat',m,10);got.push({kind:'mat',base:m,qty:10,grade:0})}   /* offline: materials only */
      wr();return{got,profile:pf(a)};
    },
    towerAct(n,t,act,f){
      rd();const a=auth(n,t),day=new Date().toDateString(),T=a.tower||(a.tower={best:0,day,paid:0,cur:0});if(T.day!==day){T.day=day;T.paid=0}
      let gold=0;
      if(act!=='info'){semiLock(n);if(a.level<TOWER_LV)E('LOW_LEVEL')}
      if(act==='start'){if(!(f===1||(f%5===1&&f<=T.best)))E('BAD_ARGS');T.cur=f-1}
      else if(act==='clear'){if(f!==T.cur+1||f>TOWER_MAX)E('BAD_ARGS');T.cur=f;T.best=Math.max(T.best,f);if(f>T.paid&&f<=TOWER_MAX){T.paid=f;gold=4000+f*1000;a.gold+=gold;
        if(f%5===0){give(n,'mat','core',3);if((a.hlv||0)<HLV_MAX)give(n,'potion','xq2',1)}
        if(f%10===0){give(n,'mat','m10',8);if((a.hlv||0)<HLV_MAX)give(n,'potion','xq3',1);give(n,'potion','hp3',5)}}}
      wr();const tb=Math.min(TOWER_MAX,T.best);return{best:tb,paid:T.paid,cur:T.cur,gold,got:[],rank:tb?[{name:n,best:tb}]:[],profile:pf(a)};
    },
    bountyAct(n,t,claim){
      rd();const a=auth(n,t),b=bountyEnsure(a);let bonus=false;
      if(claim!=null){semiLock(n);if(a.level<75)E('LOW_LEVEL');const d=b.list[claim];if(!d)E('BAD_ARGS');if(d.claimed||d.prog<d.need)E('NOT_READY');d.claimed=true;a.gold+=d.gold;give(n,'mat','core',d.core);
        if(b.list.every(x=>x.claimed)){for(let i=0;i<3;i++)give(n,'rune',['meadow','forest','ember','crystal','storm','void','snow','desert','sky','abyss'][Math.floor(rnd01()*10)],1,3);bonus=true}}
      wr();return{lv:a.level,list:b.list,bonus,profile:pf(a)};
    },
    craft(n,t,id){semiLock(n);
      rd();const a=auth(n,t),r=RECIPES.find(r=>r.id===id);if(!r)E('BAD_ARGS');
      const need=Object.entries(recipeNeed(r)),own=k=>{const[kd,b]=k.split(':');return db.items.filter(i=>i.owner===n&&i.kind===kd&&i.base===b&&!i.listed&&!i.gone&&(i.enh||0)>=(r.min||0)).sort((x,y)=>(x.enh||0)-(y.enh||0))};
      if(need.some(([k,c])=>own(k).reduce((s,i)=>s+i.qty,0)<c))E('NO_MAT');
      for(let[k,c]of need)for(const i of own(k)){const x=Math.min(i.qty,c);i.qty-=x;c-=x;if(i.qty<=0)i.gone=true}
      if(r.out)give(n,'rune',r.out.split(':')[1],1,1);else give(n,isArmorBase(r.base)?'armor':'weapon',r.base,1);
      wr();return{base:r.base||r.out,profile:pf(a)};
    },
    runeRestore(n,t,wid){semiLock(n);
      rd();const a=auth(n,t);const w=db.items.find(i=>i.id===wid&&i.owner===n&&i.kind==='weapon'&&!i.gone&&!i.listed);if(!w||!w.rune)E('BAD_ITEM');
      const s=db.items.find(i=>i.owner===n&&i.kind==='potion'&&i.base==='rr'&&!i.listed&&!i.gone&&i.qty>0);if(!s)E('NO_POTION');
      s.qty--;if(s.qty<=0)s.gone=true;const k=w.rune.split(':');w.rune=null;give(n,'rune',k[0],1,Math.max(1,Math.min(3,+k[1]||1)));wr();return pf(a);
    },
    enchRestore(n,t,wid){semiLock(n);
      rd();const a=auth(n,t);const w=db.items.find(i=>i.id===wid&&i.owner===n&&i.kind==='weapon'&&!i.gone&&!i.listed);if(!w||!w.ench||!w.ench.length)E('BAD_ITEM');
      const s=db.items.find(i=>i.owner===n&&i.kind==='potion'&&i.base==='er'&&!i.listed&&!i.gone&&i.qty>0);if(!s)E('NO_POTION');
      s.qty--;if(s.qty<=0)s.gone=true;w.ench=[];wr();return pf(a);
    },
    weaponRestore(n,t,wid){semiLock(n);
      rd();const a=auth(n,t);const w=db.items.find(i=>i.id===wid&&i.owner===n&&i.kind==='weapon'&&!i.gone&&!i.listed),r=w&&recipeOf(w.base);if(!r)E('BAD_ITEM');
      const s=db.items.find(i=>i.owner===n&&i.kind==='potion'&&i.base==='wr'&&!i.listed&&!i.gone&&i.qty>0);if(!s)E('NO_POTION');
      s.qty--;if(s.qty<=0)s.gone=true;const eq=w.eq;w.gone=true;w.eq=false;
      for(const[k,c]of Object.entries(recipeNeed(r))){const[kd,b]=k.split(':');give(n,kd,b,c)}
      if(w.rune){const k=w.rune.split(':');give(n,'rune',k[0],1,Math.max(1,Math.min(3,+k[1]||1)))}
      if(eq){let x=db.items.filter(i=>i.owner===n&&i.kind==='weapon'&&!i.gone&&!i.listed&&wCan(i.base,a.cls)).sort((p,q)=>wTier(q.base)-wTier(p.base)||q.enh-p.enh)[0];if(!x)x=give(n,'weapon',a.cls+'_1',1);x.eq=true}
      wr();return pf(a);
    },
    usePotion(n,t,base){
      rd();const a=auth(n,t);if(base==='rr'||base==='er'||base==='wr'||String(base).startsWith('hc_'))E('BAD_ARGS');
      const isx=/^xp[1-3]$/.test(base),isq=/^xq[1-3]$/.test(base);let used=0,gain=0;
      if(isx||isq){if(n===LOCAL_SEMI)E('SEMI_LOCKED');if(a.level>=LV_CAP&&(a.hlv||0)>=HLV_MAX)E('MAX_LEVEL')}
      if(isx){used=a.xpp&&a.xpp.d===today()?a.xpp.n:0;if(used>=XP_BOOST.xpPotionDay)E('XP_LIMIT')}
      const it=db.items.find(i=>i.owner===n&&i.kind==='potion'&&i.base===base&&!i.listed&&!i.gone&&i.qty>0);if(!it)E('NO_POTION');
      it.qty--;if(it.qty<=0)it.gone=true;
      if(isx||isq){gain=Math.floor((a.level>=LV_CAP?hlvNeed(a.hlv||0):xpNeed(a.level))*POTIONS[base].pct);applyXp(a,gain);if(isx)a.xpp={d:today(),n:used+1}}
      else if(base!=='tp')dqProg(a,'potion',0,1);wr();return{ok:true,xp:gain,profile:pf(a)};
    },
    enhance(n,t,id,useWard){semiLock(n);
      rd();const a=auth(n,t);const it=db.items.find(i=>i.id===id&&i.owner===n&&(i.kind==='weapon'||i.kind==='armor')&&!i.gone);if(!it||it.listed)E('BAD_ITEM');
      if(it.enh>=maxEnh(it))E('MAX_ENH');const cost=enhCost(it.base,it.enh);if(a.gold<cost)E('NO_GOLD');
      let w=null;if(useWard&&it.enh>=7){w=db.items.find(i=>i.owner===n&&i.kind==='potion'&&i.base==='ward'&&!i.listed&&!i.gone&&i.qty>0);if(!w)E('NO_WARD')}
      a.gold-=cost;const rate=ENH_RATE[it.enh];let res;
      if(rnd01()*100<rate){it.enh++;res='success'}else if(it.enh>=7){if(w){w.qty--;if(w.qty<=0)w.gone=true;res='protected'}else{it.enh--;res='drop'}}else res='fail';
      wr();return{result:res,cost,rate,enh:it.enh,profile:pf(a)};
    },
    enchant(n,t,id,slot){semiLock(n);
      rd();const a=auth(n,t);const it=db.items.find(i=>i.id===id&&i.owner===n&&i.kind==='weapon'&&!i.gone);if(!it||it.listed)E('BAD_ITEM');
      const cnt=it.ench.length;let cost,res;
      if(slot==null||slot<0){
        if(cnt>=3)E('SLOTS_FULL');cost=2500*(cnt+1)*(cnt+1);if(a.gold<cost)E('NO_GOLD');
        const av=Object.keys(ENCH).filter(k=>!it.ench.some(e=>e.k===k));it.ench=it.ench.concat([{k:av[Math.floor(rnd01()*av.length)],l:1}]);res='added';
      }else{
        if(slot>=cnt)E('BAD_SLOT');const e=it.ench[slot];if(e.l>=3)E('MAX_ENCH');cost=4000*e.l*e.l;if(a.gold<cost)E('NO_GOLD');
        if(rnd01()<(e.l===1?.55:.3)){it.ench=it.ench.map((x,i)=>i===slot?{k:x.k,l:x.l+1}:x);res='success'}else res='fail';
      }
      a.gold-=cost;wr();return{result:res,cost,profile:pf(a)};
    },
    advance(n,t,job){
      rd();const a=auth(n,t);const j=JOBS[job];if(!j||!(j.tier===1||j.tier===2)||j.cls!==a.cls||j.parent!==a.job)E('BAD_JOB');
      if(a.level<j.req)E('LOW_LEVEL');if(a.gold<j.price)E('NO_GOLD');a.gold-=j.price;a.job=job;wr();return pf(a);
    },
    aucList(kind,cls){
      rd();seedMarket();
      return db.auc.filter(x=>x.status==='active').map(x=>({x,i:db.items.find(i=>i.id===x.item_id)})).filter(o=>o.i&&(!kind||o.i.kind===kind)&&(!cls||(o.i.kind==='weapon'&&wCan(o.i.base,cls))))
        .sort((a,b)=>b.x.created-a.x.created).slice(0,60).map(o=>({id:o.x.id,seller:o.x.seller,price:o.x.price,item:{id:o.i.id,kind:o.i.kind,base:o.i.base,enh:o.i.enh,ench:o.i.ench,qty:o.i.qty}}));
    },
    aucMine(n,t){rd();auth(n,t);return db.auc.filter(x=>x.seller===n).sort((a,b)=>b.id-a.id).slice(0,30).map(x=>{const i=db.items.find(i=>i.id===x.item_id);return{id:x.id,price:x.price,status:x.status,buyer:x.buyer,item:{id:i.id,kind:i.kind,base:i.base,enh:i.enh,ench:i.ench,qty:i.qty}}})},
    aucPost(n,t,id,price){semiLock(n);
      rd();const a=auth(n,t);if(!(price>=1&&price<=1e8))E('BAD_PRICE');const it=db.items.find(i=>i.id===id&&i.owner===n&&!i.gone);if(!it||it.listed||it.eq)E('BAD_ITEM');
      if(db.auc.filter(x=>x.seller===n&&x.status==='active').length>=20)E('TOO_MANY');it.listed=true;db.auc.push({id:db.aid++,seller:n,item_id:it.id,price,status:'active',created:Date.now()});wr();return pf(a);
    },
    aucCancel(n,t,id){rd();const a=auth(n,t);const x=db.auc.find(x=>x.id===id&&x.seller===n&&x.status==='active');if(!x)E('BAD_LISTING');x.status='cancelled';db.items.find(i=>i.id===x.item_id).listed=false;wr();return pf(a)},
    aucBuy(n,t,id){semiLock(n);
      rd();const a=auth(n,t);const x=db.auc.find(x=>x.id===id&&x.status==='active');if(!x)E('SOLD_OUT');if(x.seller===n)E('OWN_LISTING');if(a.gold<x.price)E('NO_GOLD');
      const fee=Math.floor(x.price*.05);a.gold-=x.price;const s=db.acc[x.seller];if(s)s.gold+=x.price-fee;
      const it=db.items.find(i=>i.id===x.item_id);it.owner=n;it.listed=false;it.eq=false;x.status='sold';x.buyer=n;wr();return pf(a);
    },
    gmGrowth(n,t,max){
      rd();const a=auth(n,t);if(n!==LOCAL_GM)E('NOT_ADMIN');
      if(max){a.perks={a:98,h:98,c:40};a.gat_xp=Math.max(a.gat_xp||0,9025)}else a.perks={a:0,h:0,c:0};
      wr();return pf(a);
    },
    gmPassword(n,t,old,nw){
      rd();const a=auth(n,t);if(n!==LOCAL_GM)E('NOT_ADMIN');if(a.pass!==old)E('BAD_OLD_PASS');
      if(!nw||nw.length<8||nw.length>40||nw===old)E('BAD_NEW_PASS');a.pass=nw;a.token='t'+Math.random().toString(36).slice(2);wr();return{token:a.token};
    },
    gmResetInv(n,t){
      rd();const a=auth(n,t);if(n!==LOCAL_GM)E('NOT_ADMIN');
      db.auc.forEach(x=>{if(x.seller===n&&x.status==='active')x.status='cancelled'});
      db.items.forEach(i=>{if(i.owner===n){i.gone=true;i.eq=false;i.listed=false}});
      give(n,'weapon',a.cls+'_1',1).eq=true;give(n,'potion','hp1',5);wr();return pf(a);
    },
    hiddenLearn(n,t,id){
      rd();const a=auth(n,t);if(n===LOCAL_SEMI)E('SEMI_LOCKED');if(a.level<HIDDEN_LV)E('LOW_LEVEL');if(a.hidden||a.hq)E('HAS_HIDDEN');
      const it=db.items.find(i=>i.id===id&&i.owner===n&&!i.gone&&!i.listed&&isBound(i));if(!it)E('BAD_ITEM');
      const hid=POTIONS[it.base].hid;dropScrolls(n);a.hq={hid,s:0,p:0};wr();return pf(a);
    },
    hiddenFinish(n,t){
      rd();const a=auth(n,t);if(!a.hq)E('BAD_ARGS');if(a.hidden)E('HAS_HIDDEN');if(a.hq.s<HTRIAL[a.hq.hid].steps.length)E('NOT_READY');
      a.hidden=a.hq.hid;a.hiddenOn=true;a.hiddenAt=Date.now();a.hq=null;wr();return pf(a);
    },
    hiddenSwap(n,t,on){
      rd();const a=auth(n,t);if(n===LOCAL_SEMI)E('SEMI_LOCKED');if(!a.hidden)E('BAD_ARGS');if(!!a.hiddenOn===!!on)return pf(a);
      if(Date.now()-(a.hiddenAt||0)<10000)E('HIDDEN_WAIT');a.hiddenOn=!!on;a.hiddenAt=Date.now();if(!on)fixWeapon(a);wr();return pf(a);
    },
    hiddenDrop(n,t){
      rd();const a=auth(n,t);if(!a.hidden)E('BAD_ARGS');a.hidden=null;a.hiddenOn=false;dropScrolls(n);fixWeapon(a);wr();return pf(a);
    },
    gmHidden(n,t,id){
      rd();const a=auth(n,t);if(n!==LOCAL_GM)E('NOT_ADMIN');if(id&&!HIDDEN[id])E('BAD_ARGS');a.hidden=id||null;a.hiddenOn=!!id;if(!id)fixWeapon(a);wr();return pf(a);
    },
    gmJob(n,t,job){
      rd();const a=auth(n,t);if(n!==LOCAL_GM&&n!==LOCAL_SEMI)E('NOT_ADMIN');const j=JOBS[job];if(!j||j.tier===9)E('BAD_JOB');if(n===LOCAL_SEMI&&j.cls==='rogue')E('SEMI_NO_ASSASSIN');a.cls=j.cls;a.job=job;
      const ws=db.items.filter(i=>i.owner===n&&i.kind==='weapon'&&!i.gone);ws.forEach(i=>{if(!wCan(i.base,j.cls))i.eq=false});
      if(!ws.some(i=>i.eq)){let w=ws.filter(i=>!i.listed&&wCan(i.base,j.cls)).sort((x,y)=>wTier(y.base)-wTier(x.base)||y.enh-x.enh)[0];if(!w)w=give(n,'weapon',j.cls+'_1',1);w.eq=true}
      wr();return pf(a);
    },
    gmWeapon(n,t,base,enh,ench){
      rd();const a=auth(n,t);if(n!==LOCAL_GM)E('NOT_ADMIN');const k=ench||[];
      if(!(new RegExp('^('+CLASSES.join('|')+')_([1-9]|1[0-3])(_[12])?$').test(base)||RECIPES.some(r=>r.base===base&&!isArmorBase(base)))||!(enh>=0&&enh<=20)||k.length>3||new Set(k).size!==k.length||!k.every(x=>ENCH[x]))E('BAD_ARGS');
      const mine=wCan(base,a.cls);if(mine)db.items.forEach(i=>{if(i.owner===n&&i.kind==='weapon')i.eq=false});
      const it=give(n,'weapon',base,1);it.enh=enh;it.ench=k.map(x=>({k:x,l:3}));it.eq=mine;wr();return pf(a);
    },
    gmItem(n,t,kind,base,qty,enh){
      rd();auth(n,t);if(n!==LOCAL_GM)E('NOT_ADMIN');qty=qty|0;enh=enh|0;
      const ok=kind==='armor'?(/^(helm|body|gloves|boots)_[1-8]_(plate|leather|cloth)$/.test(base)||!!UARMOR[base])&&enh>=0&&enh<=15
        :kind==='potion'?!!POTIONS[base]:kind==='mat'?!!MATS[base]:kind==='rune'?!!RUNES[base]&&enh>=1&&enh<=(SPECIAL_RUNE[base]?1:3):false;
      if(!ok||!(qty>=1&&qty<=999))E('BAD_ARGS');
      if(kind==='armor'){const it=give(n,'armor',base,1);it.enh=enh}else if(kind==='rune')give(n,'rune',base,qty,enh);else give(n,kind,base,qty);
      wr();return pf(db.acc[n]);
    },
    gmPendingSet(n,t,to,dg,items){rd();auth(n,t);if(n!==LOCAL_GM)E('NOT_ADMIN');if(!db.acc[to])E('BAD_TARGET');(db.pend||(db.pend={}))[to]={dg,items};wr();return true},
    gmPendingClear(n,t,to){rd();auth(n,t);if(n!==LOCAL_GM)E('NOT_ADMIN');if(db.pend)delete db.pend[to];wr();return true},
    gmCutscene(n,t,to,kind){rd();auth(n,t);if(n!==LOCAL_GM)E('NOT_ADMIN');if(!HIDDEN[kind])E('BAD_ARGS');if(!db.acc[to])E('BAD_TARGET');(db.cut||(db.cut={}))[to]=kind;wr();return true},
    cutTake(n,t){rd();auth(n,t);const k=db.cut&&db.cut[n];if(k){delete db.cut[n];wr()}return k||null},
    chatSend(n,t,msg,ch,party,mid){rd();auth(n,t);(db.chat||(db.chat=[])).push({n,m:String(msg).slice(0,80),ch,p:party,i:mid,at:Date.now()});db.chat=db.chat.slice(-100);wr();return true},
    chatSince(n,t,secs,party){rd();auth(n,t);return (db.chat||[]).filter(c=>c.at>Date.now()-Math.min(secs,1800)*1000&&(c.ch==='all'||c.p===party)).slice(-40)},
    tradeOpen(){E('BAD_TARGET')},tradeGet(){E('BAD_TRADE')},tradeSet(){E('BAD_TRADE')},tradeOk(){E('BAD_TRADE')},tradeCancel(){E('BAD_TRADE')}
  };
  return API;
})();

/* ---------- unified client wrapper ---------- */
const NAMES={quest:'rw_quest',duelLose:'rw_duel_lose',claim:'rw_claim',board:'rw_board',hiddenFinish:'rw_hidden_finish',buy:'rw_buy',sell:'rw_sell',equip:'rw_equip',usePotion:'rw_use_potion',gather:'rw_gather',enhance:'rw_enhance_v2',enchant:'rw_enchant_v2',perk:'rw_perk',chan:'rw_chan',star:'rw_star',itemGrow:'rw_item_grow',salvage:'rw_salvage',duelBuy:'rw_duel_buy',cosEquip:'rw_cos_equip',starReset:'rw_star_reset',advance:'rw_advance',daily:'rw_daily',dqClaim:'rw_dq_claim',
  aucMine:'rw_auction_mine',aucPost:'rw_auction_post',aucCancel:'rw_auction_cancel',aucBuy:'rw_auction_buy',tradeOpen:'rw_trade_open',tradeGet:'rw_trade_get',tradeSet:'rw_trade_set_qty',tradeOk:'rw_trade_ok',tradeCancel:'rw_trade_cancel',gmJob:'rw_gm_job',hiddenLearn:'rw_hidden_learn',hiddenSwap:'rw_hidden_swap',hiddenDrop:'rw_hidden_drop',gmHidden:'rw_gm_hidden',gmWeapon:'rw_gm_weapon',gmItem:'rw_gm_item',gmCutscene:'rw_gm_cutscene',gmPendingSet:'rw_gm_pending_set',gmPendingClear:'rw_gm_pending_clear',cutTake:'rw_cut_take',box:'rw_box',towerAct:'rw_tower_act',bountyAct:'rw_bounty_act',chatSend:'rw_chat_send',chatSince:'rw_chat_since',gmGrowth:'rw_gm_growth',gmResetInv:'rw_gm_reset_inventory',runeAttach:'rw_rune_attach',runeFuse:'rw_rune_fuse',craft:'rw_craft',enchRestore:'rw_ench_restore',weaponRestore:'rw_weapon_restore',runeRestore:'rw_rune_restore',runeBrew:'rw_rune_brew',dgBegin:'rw_dungeon_begin',wbSync:'rw_wboss_sync',wbClaim:'rw_wboss_claim',dgEnd:'rw_dungeon_end'};
const ARGS={
  duelLose:a=>({p_winner:a[0],p_id:a[1]}),
  claim:(a)=>({p_kills:a[0]}),buy:a=>({p_base:a[0],p_qty:a[1]}),sell:a=>({p_item:a[0],p_qty:a[1]}),gather:a=>({p_weed:a[0],p_wood:a[1]}),equip:a=>({p_item:a[0]}),usePotion:a=>({p_base:a[0]}),
  enhance:a=>({p_item:a[0],p_ward:!!a[1]}),enchant:a=>({p_item:a[0],p_slot:a[1],p_ward:false}),perk:a=>({p_kind:a[0]}),chan:a=>({p_ch:a[0]|0}),star:a=>({p_id:a[0],p_n:a[1]||1}),itemGrow:a=>({p_item:a[0],p_node:a[1]}),salvage:a=>({p_item:a[0]}),duelBuy:a=>({p_base:a[0]}),cosEquip:a=>({p_item:a[0]}),starReset:()=>({}),advance:a=>({p_job:a[0]}),daily:()=>({}),wbSync:a=>({p_dmg:a[0]}),wbClaim:()=>({}),dqClaim:a=>({p_idx:a[0]}),aucMine:()=>({}),aucPost:a=>({p_item:a[0],p_price:a[1]}),
  aucCancel:a=>({p_id:a[0]}),aucBuy:a=>({p_id:a[0]}),tradeOpen:a=>({p_target:a[0]}),tradeGet:a=>({p_id:a[0]}),tradeSet:a=>({p_id:a[0],p_gold:a[1],p_items:a[2],p_qty:a[3]||{}}),
  tradeOk:a=>({p_id:a[0]}),quest:a=>({p_line:a[0],p_act:a[1]}),tradeCancel:a=>({p_id:a[0]}),gmPendingSet:a=>({p_target:a[0],p_dg:a[1],p_items:a[2]}),gmPendingClear:a=>({p_target:a[0]}),gmJob:a=>({p_job:a[0]}),gmWeapon:a=>({p_base:a[0],p_enh:a[1],p_ench:a[2]}),gmItem:a=>({p_kind:a[0],p_base:a[1],p_qty:a[2],p_enh:a[3]}),gmCutscene:a=>({p_target:a[0],p_kind:a[1]}),cutTake:()=>({}),box:a=>({p_kind:a[0],p_qty:a[1]}),towerAct:a=>({p_act:a[0],p_floor:a[1]}),bountyAct:a=>({p_claim:a[0]}),chatSend:a=>({p_msg:a[0],p_ch:a[1],p_party:a[2],p_mid:a[3]}),chatSince:a=>({p_secs:a[0],p_party:a[1]}),gmGrowth:a=>({p_max:a[0]}),gmResetInv:()=>({}),
  hiddenLearn:a=>({p_item:a[0]}),hiddenFinish:()=>({}),board:()=>({}),hiddenSwap:a=>({p_on:a[0]}),hiddenDrop:()=>({}),gmHidden:a=>({p_id:a[0]}),runeAttach:a=>({p_weapon:a[0],p_rune:a[1]}),runeRestore:a=>({p_weapon:a[0]}),enchRestore:a=>({p_weapon:a[0]}),weaponRestore:a=>({p_weapon:a[0]}),craft:a=>({p_recipe:a[0]}),runeFuse:a=>({p_mode:a[0],p_base:a[1]||'',p_grade:a[2]||0}),runeBrew:a=>({p_item:a[0]}),dgBegin:a=>a[1]?{p_dg:a[0],p_party:true}:{p_dg:a[0]},dgEnd:a=>({p_dg:a[0],p_rank:a[1]})
};
const API={
  async probe(){
    if(SES.mode!=='?')return SES.mode;
    try{await rpc('rw_auction_list',{p_limit:1});SES.mode='online'}catch(e){SES.mode=e.message==='QUOTA'?'down':'local'}
    SES.online=SES.mode==='online';return SES.mode;
  },
  async register(name,pass,cls){
    if(SES.mode==='down')throw new Error('QUOTA');
    const r=SES.mode==='online'?await rpc('rw_register',{p_name:name,p_pass:pass,p_cls:cls}):LocalAPI.register(name,pass,cls);
    SES.name=name;SES.token=r.token;SES.pf=r.profile;return r.profile;
  },
  async login(name,pass){
    if(SES.mode==='down')throw new Error('QUOTA');
    const r=SES.mode==='online'?await rpc('rw_login',{p_name:name,p_pass:pass}):LocalAPI.login(name,pass);
    SES.name=name;SES.token=r.token;SES.pf=r.profile;return r.profile;
  },
  // the server replaces the session on a password change, so keep the new token (also for auto-resume)
  async changePassword(old,nw){
    SES.changing=true;
    try{
      const r=SES.mode==='online'?await rpc('rw_gm_password',{p_name:SES.name,p_token:SES.token,p_old:old,p_new:nw}):LocalAPI.gmPassword(SES.name,SES.token,old,nw);
      SES.token=r.token;try{localStorage.setItem('rw_sess',JSON.stringify({name:SES.name,token:SES.token,mode:SES.mode}))}catch(e){}
    }finally{SES.changing=false}
  },
  /* is my login still the newest one? */
  async ping(){if(SES.mode==='down')throw new Error('QUOTA');return SES.mode==='online'?rpc('rw_ping',{p_name:SES.name,p_token:SES.token}):LocalAPI.ping(SES.name,SES.token)},
  async resume(name,token){
    if(SES.mode==='down')throw new Error('QUOTA');
    const r=SES.mode==='online'?await rpc('rw_load',{p_name:name,p_token:token}):LocalAPI.load(name,token);
    SES.name=name;SES.token=token;SES.pf=r;return r;
  },
  async call(fn,...a){
    if(SES.mode==='down')throw new Error('QUOTA');
    if(GUARD.tripped)throw new Error('DEVTOOLS');
    if(TEST.on)throw new Error('TEST_MODE');
    let r;
    if(SES.mode==='online')r=await rpc(NAMES[fn],Object.assign({p_name:SES.name,p_token:SES.token},ARGS[fn](a)));
    else r=LocalAPI[fn](SES.name,SES.token,...a);
    const p=r&&r.profile?r.profile:(r&&r.items&&r.name?r:null);if(p)SES.pf=p;
    return r;
  },
  async aucList(kind,cls){
    if(SES.mode==='down')throw new Error('QUOTA');
    if(SES.mode==='online')return rpc('rw_auction_list',{p_kind:kind||null,p_cls:cls||null,p_limit:60});
    return LocalAPI.aucList(kind,cls);
  }
};
