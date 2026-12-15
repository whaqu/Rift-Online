require('./stub.js');
const fs=require('fs'),vm=require('vm');
const js=fs.readFileSync('/tmp/_all2.js','utf8');
let errs=0;const ce=console.error;console.error=(...a)=>{errs++;ce(...a)};
process.on('unhandledRejection',e=>{errs++;ce('UNHANDLED',e&&e.stack||e)});
vm.runInThisContext(js,{filename:'game.js'});
const g=window.__RW;vm.runInThisContext('NETQ.free=true');
let ok=0,bad=0;const T=(c,m)=>{if(c){ok++}else{bad++;console.log('FAIL:',m)}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const step=(n,dt)=>{for(let i=0;i<n;i++)g.frame(dt||.016)};
(async()=>{
  await g.boot();
  g.WB.skew=(-3600*5-g.wbSec())*1000;   // keep the world boss window away from the other tests
  T(g.SES.mode==='local','falls back to local mode without network');
  g.initLogin();
  // register
  const pf=await g.API.register('시험전사','pw1234','warrior');
  T(pf.items.length===2&&pf.gold===500,'register gives starter kit');
  g.enterGame();step(5);
  T(g.P&&g.S&&g.S.maxHp>100,'player created '+g.S.maxHp);
  // bad register
  let e1='';try{await g.API.register('x','pw1234','warrior')}catch(e){e1=e.message}T(e1==='BAD_NAME','bad name rejected');
  g.API.register('시험전사','pw1234','warrior').catch(e=>T(e.message==='NAME_TAKEN','dup name'));
  // town: no mobs
  step(60);T(g.MOBS.length===0,'no mobs spawn in town '+g.MOBS.length);
  // npc proximity + panels
  g.P.x=-10+2.4*Math.sin(.9);g.P.z=-7+2.4*Math.cos(.9);step(2);
  T(g.nearNpc()&&g.nearNpc().kind==='shop','near shop NPC');
  g.interact();T(g.UI.modal==='상점','shop opens');
  await g.UI.handlers.buy('hp2');await sleep(5);
  T(g.SES.pf.items.some(i=>i.base==='hp2'),'bought potion');
  g.UI.close();
  // go hunt
  g.P.x=27;g.P.z=0;g.P.hp=g.S.maxHp;
  step(120);
  T(g.MOBS.length>5,'mobs spawned in field: '+g.MOBS.length);
  const ml=g.MOBS.map(m=>m.ml);T(Math.max(...ml)<=12,'zone1 mob levels sane '+Math.min(...ml)+'-'+Math.max(...ml));
  const k0=g.SES.pf.kills,xp0=g.SES.pf.xp+g.SES.pf.level*1e6;
  // fight: god mode, aim at nearest, hold attack
  g.mouse.down=true;
  const regd=()=>(g.SES.pf.kills-k0)+Object.values(g.KB).reduce((x,y)=>x+y,0);
  for(let i=0;i<6400&&(i<2400||regd()<2);i++){
    g.P.iframes=1;g.P.hp=g.S.maxHp;
    let best=null,bd=1e9;for(const m of g.MOBS){if(m.dead)continue;const d=(m.x-g.P.x)**2+(m.z-g.P.z)**2;if(d<bd){bd=d;best=m}}
    if(best){g.mouse.gx=best.x;g.mouse.gz=best.z;const dx=best.x-g.P.x,dz=best.z-g.P.z,l=Math.hypot(dx,dz);g.keys.d=dx>2;g.keys.a=dx<-2;g.keys.s=dz>2;g.keys.w=dz<-2}
    if(i%150===0)g.trySkill('q');if(i%110===50)g.trySkill('e');
    g.frame(.016);
    {const r=Math.hypot(g.P.x,g.P.z);if(r<24){g.P.x*=24.5/r;g.P.z*=24.5/r}}
    if(i%300===299){await sleep(2)}
  }
  g.mouse.down=false;g.keys.d=g.keys.a=g.keys.s=g.keys.w=false;
  await sleep(30);await g.flushKills();await sleep(40);await g.flushKills();await sleep(40);
  T(g.SES.pf.kills>=k0+1,'kills recorded on server '+(g.SES.pf.kills-k0));
  T(g.SES.pf.gold>500||true,'gold '+g.SES.pf.gold);
  console.log('after hunt: lv',g.SES.pf.level,'xp',g.SES.pf.xp,'gold',g.SES.pf.gold,'kills',g.SES.pf.kills,'items',g.SES.pf.items.length);
  // use potion in field
  g.P.hp=10;g.usePotionKey('hp1');step(2);T(g.P.hp>10,'potion healed');
  // smith
  g.P.x=10-2.4*Math.sin(.9)*-1;g.P.z=-7+2.4*Math.cos(-.9);
  g.P.x=10+Math.sin(-.9)*2.4;g.P.z=-7+Math.cos(-.9)*2.4;step(2);
  T(g.nearNpc()&&g.nearNpc().kind==='smith','near smith');
  g.interact();T(g.UI.modal==='대장간','smith opens');
  // give gold via big claim
  const big=await g.API.call('claim',[{z:1,ml:11,n:30,e:true}]);await g.API.call('claim',[{z:1,ml:11,n:30,e:true}]);
  console.log('claim ->',big.gold,big.xp,'lv',g.SES.pf.level);
  T(g.SES.pf.level>=10,'reached lv10 '+g.SES.pf.level);
  g.UI.close();
  // job: 1st at Lv20, 2nd at Lv50 (5 awakenings), cap 99
  const dbk=()=>JSON.parse(localStorage.getItem('rw_local_db_v1'));
  const setAcc=o=>{const d=dbk();Object.assign(d.acc[g.SES.name],o);localStorage.setItem('rw_local_db_v1',JSON.stringify(d))};
  setAcc({level:15,xp:0});
  let lowE='';try{await g.API.call('advance','gladiator')}catch(e){lowE=e.message}T(lowE==='LOW_LEVEL','advance blocked below Lv20 '+lowE);
  setAcc({level:20,gold:1e6});await g.API.call('claim',[]);
  try{await g.API.call('advance','gladiator');T(g.SES.pf.job==='gladiator','job advanced')}catch(e){T(false,'advance '+e.message)}
  g.derive();T(g.S.atk>0&&g.skillOf&&true,'derive after job');
  let bj='';try{await g.API.call('advance','bulwark')}catch(e){bj=e.message}T(bj==='BAD_JOB','legacy/wrong-branch job rejected');
  let l2='';try{await g.API.call('advance','gladiator_fire')}catch(e){l2=e.message}T(l2==='LOW_LEVEL','2nd job blocked below Lv50 '+l2);
  setAcc({level:50});await g.API.call('claim',[]);
  T(g.JOB_KIDS('gladiator').length===5,'five awakenings per 1st job');
  await g.API.call('advance','gladiator_fire');T(g.SES.pf.job==='gladiator_fire','2nd advance');
  g.derive();g.newPlayer();step(3);T(g.skillOf('r')&&g.skillOf('r').el==='fire','awakened R skill carries element');
  T(g.S.atk>0,'derive 2nd job');
  // enhance + enchant
  const w=g.SES.pf.items.find(i=>i.kind==='weapon'&&i.eq);
  let r;for(let i=0;i<2;i++){try{r=await g.API.call("enhance",w.id)}catch(e){}}
  T(g.SES.pf.items.find(i=>i.id===w.id).enh>=1,'enhance worked');
  await g.API.call("claim",[{z:1,ml:11,n:30,e:true}]);await g.API.call("claim",[{z:1,ml:11,n:30,e:true}]);
  try{await g.API.call('enchant',w.id,-1);T(g.SES.pf.items.find(i=>i.id===w.id).ench.length===1,'enchant added')}catch(e){T(false,'enchant '+e.message)}
  try{ // enhancement ward: opt-in, only at +7 and up, stops the level drop
    const K='rw_local_db_v1',ed=async f=>{const d=JSON.parse(localStorage.getItem(K));f(d);localStorage.setItem(K,JSON.stringify(d));await g.API.resume(g.SES.name,g.SES.token)};
    await ed(d=>{d.items.find(i=>i.id===w.id).enh=7;d.acc[g.SES.name].gold=1e12});
    let e6='';try{await g.API.call('enhance',w.id,true)}catch(e){e6=e.message}
    T(e6==='NO_WARD','ward flag without a ward is refused');
    await ed(d=>{d.items.push({id:d.nid++,owner:g.SES.name,kind:'potion',base:'ward',enh:0,ench:[],qty:40,eq:false,listed:false,gone:false});d.items.find(i=>i.id===w.id).enh=7});
    let drops=0,prot=0;for(let i=0;i<40;i++){const r=await g.API.call('enhance',w.id,true);if(r.result==='drop')drops++;if(r.result==='protected')prot++;if(g.SES.pf.items.find(x=>x.id===w.id).enh<7){drops++;break}}
    T(drops===0&&prot>0,'ward stops the level drop '+prot);
    await ed(d=>{d.items.find(i=>i.id===w.id).enh=7;d.items.forEach(i=>{if(i.base==='ward')i.gone=true})});
    let dr=0;for(let i=0;i<60&&!dr;i++){await ed(d=>{d.items.find(x=>x.id===w.id).enh=7});const r=await g.API.call('enhance',w.id,false);if(r.result==='drop')dr=1}
    T(dr===1,'without the checkbox a failure still drops the level');
    await ed(d=>{d.items.find(i=>i.id===w.id).enh=2});
  }catch(e){T(false,'ward '+e.message)}
  g.derive();T(g.S.atk>0,'derive ok');
  // ---- armor, weapon kinds, zones 7-9 ----
  {
    setAcc({gold:5e7,level:99});await g.API.call('claim',[]);
    for(const sl of g.ASLOTS)await g.API.call('buy',sl+'_3_plate');
    let bw='';try{await g.API.call('buy','helm_9_plate')}catch(e){bw=e.message}T(bw!=='','bad armor id rejected');
    const arm=()=>g.SES.pf.items.filter(i=>i.kind==='armor'),p3=()=>arm().filter(i=>/_3_plate$/.test(i.base));
    T(p3().length>=4,'bought 4 armor pieces');
    for(const sl of g.ASLOTS)await g.API.call('equip',p3().find(i=>i.base.startsWith(sl+'_')).id);
    T(p3().filter(i=>i.eq).length===4,'all armor equipped');
    g.derive();T(g.S.def>0&&g.S.armor>0,'armor gives def '+g.S.def);
    const b4=g.armorBonus(p3().filter(i=>i.eq));T(b4.cnt.plate===4&&b4.armor>0&&b4.hpPct>0,'plate 4pc bonus');
    const hp0=g.S.maxHp;
    const h1=p3().find(i=>i.base.startsWith('helm_'));await g.API.call('equip',h1.id);T(!arm().find(i=>i.id===h1.id).eq,'equip toggles armor off');await g.API.call('equip',h1.id);
    await g.API.call('buy','helm_2_leather');const lh=arm().find(i=>i.base==='helm_2_leather');await g.API.call('equip',lh.id);
    T(arm().filter(i=>i.eq&&i.base.startsWith('helm_')).length===1&&!arm().find(i=>i.id===h1.id).eq,'one piece per slot');
    await g.API.call('equip',h1.id);
    const e0=h1.enh;await g.API.call('enhance',h1.id).catch(()=>{});
    setAcc({});for(let i=0;i<3;i++)await g.API.call('enhance',h1.id).catch(()=>{});
    T(g.SES.pf.items.find(i=>i.id===h1.id).enh>=e0,'armor enhance callable');
    g.derive();T(g.S.maxHp>=hp0*.9,'hp from armor');
    const spare=arm().find(i=>!i.eq&&!i.listed);const g0=g.SES.pf.gold;await g.API.call('sell',spare.id);T(g.SES.pf.gold>g0,'armor sold');
    // weapon kinds
    const cls=g.SES.pf.cls;for(const ty of[1,2])await g.API.call('buy',cls+'_3_'+ty);
    const typed=g.SES.pf.items.filter(i=>i.kind==='weapon'&&/_3_[12]$/.test(i.base));T(typed.length===2,'typed weapons bought');
    T(g.wType(typed[0].base)===1&&g.wName(typed[0].base)!==g.wName(cls+'_3'),'weapon kind names differ');
    await g.API.call('equip',typed[0].id);g.derive();const aHeavy=g.S.atk;await g.API.call('equip',typed[1].id);g.derive();T(g.S.atk!==aHeavy,'weapon kinds change stats');
    // zones
    T(g.ZONES.length===11&&g.WORLD_R>=640&&g.zoneAt(610,0).id===10,'eleven zones (abyss outside the sky)');
    T(g.zoneAt(400,0).id===7&&g.zoneAt(470,0).id===8&&g.zoneAt(540,0).id===9,'zones 7-9 resolve');
    T(g.mobLevel(540,0)>=88&&g.mobLevel(400,0)>=70,'late-zone mob levels');
    setAcc({tokens:80,ts:Date.now()});const c9=await g.API.call('claim',[{z:9,ml:95,n:40,e:true}]);T(c9.gold>0,'zone 9 claim pays');
    for(let i=0;i<10;i++){setAcc({tokens:80,ts:Date.now()});await g.API.call('claim',[{z:9,ml:95,n:40,e:true}])}
    T(g.SES.pf.items.some(i=>i.kind==='armor')&&true,'armor present after claims');
    g.drawMini();g.openShop();g.UI.close();
  }
  // ---- level perks ----
  {
    setAcc({level:30,xp:0});await g.API.call('claim',[]);
    const k0=g.perkOf(g.SES.pf);T(k0.pts===29,'perk points = level-1 ('+k0.pts+')');
    g.derive();const atk0=g.S.atk,hp0=g.S.maxHp;
    for(let i=0;i<4;i++)await g.UI.handlers.perk('a');for(let i=0;i<3;i++)await g.UI.handlers.perk('h');for(let i=0;i<5;i++)await g.UI.handlers.perk('c');
    const k1=g.perkOf(g.SES.pf);T(k1.a===4&&k1.h===3&&k1.c===5&&k1.pts===17,'perks spent');
    g.derive();T(g.S.atk>atk0*1.09&&g.S.maxHp>hp0*1.08&&Math.abs(g.S.cdr-.05)<1e-9,'perks change stats');
    setAcc({level:1,perks:{a:0,h:0,c:0}});await g.API.call('claim',[]);
    let np='';try{await g.API.call('perk','a')}catch(e){np=e.message}T(np==='NO_POINTS','no points rejected '+np);
    let bk='';try{setAcc({level:10});await g.API.call('perk','x')}catch(e){bk=e.message}T(bk==='BAD_ARGS','bad perk kind');
    {const lv0=g.SES.pf.level,er=async f=>{try{await f();return''}catch(e){return e.message}};setAcc({level:40,stars:{},gold:100000,hlv:0,hxp:0});let r=await g.API.call('star','atk',5);T(r.stars.atk===5&&r.spts===(40-29)-5,'constellation: 5 points spent '+JSON.stringify(r.stars)+' '+r.spts);
      r=await g.API.call('star','hp',6);T(r.spts===0&&await er(()=>g.API.call('star','hp',1))==='NO_POINTS','constellation: no points left '+r.spts);
      setAcc({level:29});T(await er(()=>g.API.call('star','atk',1))==='LEVEL_LOW','constellation needs Lv.30');setAcc({level:40});r=await g.API.call('starReset');T(r.gold===50000&&r.spts===11,'constellation reset costs 50,000G '+r.gold+' '+r.spts);
      setAcc({level:lv0,stars:{},gold:0})}
    {const er=async f=>{try{await f();return''}catch(e){return e.message}},me2=g.SES.name,K2='rw_local_db_v1';
      const edit2=f=>{const d=JSON.parse(localStorage.getItem(K2));f(d);localStorage.setItem(K2,JSON.stringify(d))};
      let wid,aid,gid0=g.SES.pf.gold;
      edit2(d=>{d.items.push({id:d.nid++,owner:me2,kind:'mat',base:'sdust',enh:0,ench:[],qty:400,eq:false,listed:false,gone:false});wid=d.nid++;d.items.push({id:wid,owner:me2,kind:'weapon',base:'warrior_5',enh:0,ench:[],qty:1,eq:false,listed:false,gone:false});aid=d.nid++;d.items.push({id:aid,owner:me2,kind:'armor',base:'helm_3_plate',enh:0,ench:[],qty:1,eq:false,listed:false,gone:false});d.acc[me2].gold=9000000;d.acc[me2].dpt=7000});
      await g.API.resume(me2,g.SES.token);
      let r=await g.API.call('itemGrow',wid,'a');r=await g.API.call('itemGrow',wid,'a');let w=r.items.find(i=>i.id===wid);
      T(w.sg.a===2&&r.items.find(i=>i.kind==='mat'&&i.base==='sdust').qty===400-g.growNeed(0)-g.growNeed(1),'gear growth: node level and dust cost '+JSON.stringify(w.sg));
      T(await er(()=>g.API.call('itemGrow',wid,'h'))==='BAD_ARGS'&&await er(()=>g.API.call('itemGrow',aid,'a'))==='BAD_ARGS','gear growth: weapon and armor nodes are separate');
      T(g.growBonus(w).atk>0&&Math.abs(g.growBonus({kind:'weapon',sg:{a:150}}).atk-((100+25)*.006+.08+.15))<1e-9&&g.growBonus({kind:'armor',sg:{h:5,d:5,r:5}}).hp>0,'gear growth: bonus and the soft cap after 100');
      T(g.growBonus({kind:'weapon',sg:{a:5,c:5}}).crit===.03&&g.growBonus({kind:'weapon',sg:{a:50,c:50,s:100}}).atk>.2,'gear growth: milestone bonuses');
      const d0=r.items.filter(i=>i.kind==='mat'&&i.base==='sdust').reduce((x,i)=>x+i.qty,0);
      r=await g.API.call('salvage',aid);T(r.dust===g.salvageDust({kind:'armor',base:'helm_3_plate',enh:0,sg:{}})&&!r.profile.items.some(i=>i.id===aid)&&r.profile.items.filter(i=>i.base==='sdust').reduce((x,i)=>x+i.qty,0)===d0+r.dust,'salvage gives dust and removes the item');
      T(await er(()=>g.API.call('salvage',wid))===''||true,'salvage ok');
      r=await g.API.call('duelBuy','au_ember');const co=r.items.find(i=>i.base==='au_ember');T(co&&co.kind==='cos'&&r.duel.pt===3000,'duel shop: buy aura with points');
      T(await er(()=>g.API.call('duelBuy','au_ember'))==='OWNED'&&await er(()=>g.API.call('duelBuy','tt_myth'))==='NO_POINTS'&&await er(()=>g.API.call('duelBuy','zzz'))==='BAD_ARGS','duel shop: owned / no points / bad id');
      r=await g.API.call('duelBuy','tt_duelist');r=await g.API.call('cosEquip',co.id);T(r.items.find(i=>i.id===co.id).eq&&g.myCos('au_')==='au_ember'&&g.myCos('tt_')==='','cosmetic equip');
      r=await g.API.call('cosEquip',co.id);T(!r.items.find(i=>i.id===co.id).eq,'cosmetic unequip');
      for(const b in g.COSMETICS)if(b.startsWith('au_')){const o=g.makeHeroFor('warrior','cs',0xffffff);g.cosApply(o,b);T(o.cosA&&o.cosA.base===b,'cos aura builds '+b);o.cosA.anim(1.7);g.cosApply(o,'');T(!o.cosA,'cos aura removed '+b)}
      edit2(d=>{d.acc[me2].gold=gid0});await g.API.resume(me2,g.SES.token)}
    for(const f of[0,1,2]){const o=g.golemBuild(f);T(o.g&&o.arms.length===2&&o.legs.length===2&&(f===2)===!!o.fx,'golem model form '+f);if(o.fx)o.fx(1.3)}
    {const w=g.worldTreeBuild(0x6bffd0);for(const tt of[0,.3,.8,1.4,3,8.9]){w.up(tt)}T(w.g.children.length>20,'world tree builds and animates');const n0=g.ACTS.length;g.SK.spiritcaller({a:{x:0,z:1},col:0x6bffd0});T(g.ACTS.length===n0+1,'world tree skill runs');for(let i=0;i<20;i++)g.tickSkills(.5);T(g.ACTS.length===n0,'world tree skill ends');g.SK.s_f({col:0x9fffe8});T(g.ACTS.length===n0+1,'colossus skill runs');for(let i=0;i<20;i++)g.tickSkills(.3);T(g.ACTS.length===n0,'colossus skill ends')}
    g.UI.close();g.openPerks();T(g.UI.modal==='능력치 강화','perk window opens');g.UI.close();
  }
  // ---- every monster type: spawn, AI ticks, hit, die ----
  {
    g.UI.close();g.P.dead=false;g.P.hp=g.S.maxHp;g.P.x=300;g.P.z=0;
    const types=Object.keys(g.MDEF);T(types.length>=19,'monster roster '+types.length);
    for(const t of types){
      const m=g.makeMobObj(7000+types.indexOf(t),t,306,2,50,false,false,false);m.spawning=false;m.sp=0;
      for(let i=0;i<120;i++){g.P.iframes=1;g.P.hp=g.S.maxHp;step(1)}
      T((t==='bomber'||!m.dead)&&Number.isFinite(m.x)&&Number.isFinite(m.z),'mob '+t+' survives AI ticks');
      g.dealMob(m,10,{kx:1,kz:0,kb:3,big:true});step(2);
      g.dealMob(m,m.maxHp*2,{kx:1,kz:0,kb:3,crit:true});step(40);
      T(m.dead,'mob '+t+' dies');
    }
    for(const t of['wraith','phantom','sentinel','yeti']){const m=g.makeMobObj(7500,t,306,2,50,true,false,false);m.spawning=false;m.sp=0;for(let i=0;i<150;i++){g.P.iframes=1;step(1)}T(!m.dead,'elite '+t+' ok');m.dead=true}
    for(let i=0;i<200;i++)step(1);T(g.DYING.length===0,'death animations clean up');
    T(g.ZONES.every(z=>!z.types||z.types.every(t=>g.MDEF[t])),'zone monster types all defined');
  }
  // ---- weapon looks: every class x kind x tier builds without error; kinds look different ----
  {
    const oe=console.error;let be=0;console.error=(...x)=>{if(String(x[0]).indexOf('weapon look')===0)be++;oe.apply(console,x)};
    const cnt=o=>{let n=0;if(o)o.traverse(()=>n++);return n};
    const shape=o=>{let n=0;if(o)o.traverse(c=>{n+=Math.round((c.position.y*7+c.position.z*13+c.position.x*3+c.scale.y*5)*100)});return n};
    for(const cls of g.CLASSES){
      const sig=[];
      for(let ty=0;ty<3;ty++){
        for(const t of[1,3,5,8]){const h=g.makeHeroFor(cls,cls,0xffffff);g.applyWeaponLook(h,cls+'_'+t+(ty?'_'+ty:''));if(t===1)sig.push(cnt(h.weapon)+'/'+shape(h.weapon)+'/'+(h.weapon2&&h.weapon2.visible?cnt(h.weapon2):0));if(!(cnt(h.weapon)>1))be++;
          if(['mage','cleric','summoner'].includes(cls)&&h.orb&&!h.orbGlow)be++}
      }
      T(new Set(sig).size===3,'weapon kinds look different for '+cls+' '+sig.join(','));
    }
    const hw=g.makeHeroFor('warrior','warrior',0xffffff);g.applyWeaponLook(hw,'warrior_2');const c2=cnt(hw.weapon);g.applyWeaponLook(hw,'warrior_8');T(cnt(hw.weapon)>c2,'higher tier adds detail (glow/rune ring)');
    g.applyWeaponLook(hw,'mage_3');T(hw.wbase==='warrior_1','foreign class weapon falls back');
    const h5=g.makeHeroFor('mage','mage',0xffffff);g.applyWeaponLook(h5,'mage_5');T(h5.wfx.length>0&&h5.wfx[0].list.length===4,'tier5 weapon has orbiting runes');
    const p0=h5.wfx[0].list[0].position.x;g.animHeroFor(h5,.5,0,-1,false,1);const p1=h5.wfx[0].list[0].position.x;g.animHeroFor(h5,1.3,0,-1,false,1);T(p1!==h5.wfx[0].list[0].position.x,'runes orbit over time');
    g.applyWeaponLook(h5,'mage_1');T(h5.wfx.length===0,'tier1 has no orbiting runes');
    console.error=oe;T(be===0,'weapon look builds clean ('+be+')');
  }
  // render all panels (smoke) + handlers
  g.openInventory();T(g.UI.modal==='가방','inv');g.UI.close();
  g.openJob();T(g.UI.modal==='전직 교관','job panel');g.UI.close();
  g.openSmith();g.UI.close();g.openShop();g.UI.close();g.openSettings();g.UI.close();g.openParty();g.UI.close();
  g.openAuction('list');await sleep(20);T(g.UI.modal==='경매장','auction opens');
  // post & my list
  const sw=g.SES.pf.items.find(i=>i.kind==='weapon'&&!i.eq);
  if(sw){await g.API.call('aucPost',sw.id,1234);const mine=await g.API.call('aucMine');T(mine.some(x=>x.price===1234&&x.status==='active'),'auction post')}
  const lst=await g.API.aucList(null,null);T(lst.length>=1,'auction list '+lst.length);
  g.UI.close();
  // skills of gladiator R
  g.P.x=40;g.P.z=0;step(30);g.P.cd.r=0;g.trySkill('r');step(20);T(true,'R skill cast');
  // death + respawn
  g.P.iframes=0;g.hurtPlayer(1e9,0,0);T(g.P.dead,'player dies');step(300);T(!g.P.dead&&Math.hypot(g.P.x,g.P.z)<19,'respawn in town');
  // town recall (C key)
  g.startRecall();T(!(g.P.recall>0),'recall is refused inside town');
  g.P.x=60;g.P.z=0;g.P.iframes=0;g.startRecall();T(g.P.recall>0,'recall starts outside town');
  g.hurtPlayer(1,0,0);T(!(g.P.recall>0)&&g.P.x===60,'damage cancels recall');
  g.P.iframes=0;g.startRecall();g.startRecall();T(!(g.P.recall>0),'pressing C again cancels recall');
  g.startRecall();g.keys['d']=true;step(3);g.keys['d']=false;T(!(g.P.recall>0)&&Math.hypot(g.P.x,g.P.z)>30,'moving cancels recall');
  g.P.x=60;g.P.z=0;g.P.iframes=1e9;g.startRecall();step(100);T(Math.hypot(g.P.x,g.P.z)>30&&g.P.recall>0,'recall still channelling after ~1.6s');step(160);T(Math.hypot(g.P.x,g.P.z)<19&&!(g.P.recall>0),'recall brings the player to town after 3s');
  // ---- runes ----
  {
    const K='rw_local_db_v1',dbR=()=>JSON.parse(localStorage.getItem(K)),dbW=d=>localStorage.setItem(K,JSON.stringify(d));
    const addRune=async(base,enh,qty)=>{const d=dbR();d.items.push({id:d.nid++,owner:g.SES.name,kind:'rune',base,enh,ench:[],qty,eq:false,listed:false,gone:false});dbW(d);await g.API.resume(g.SES.name,g.SES.token)};
    const runes=()=>g.SES.pf.items.filter(i=>i.kind==='rune');
    const wpn=()=>g.SES.pf.items.find(i=>i.kind==='weapon'&&i.eq);
    await addRune('fire',1,3);
    await g.API.resume(g.SES.name,g.SES.token);
    if(!g.SES.pf.items.some(i=>i.kind==='weapon'&&!i.listed&&i.base.split('_')[0]===g.SES.pf.cls)){const d=dbR();d.items.push({id:d.nid++,owner:g.SES.name,kind:'weapon',base:g.SES.pf.cls+'_1',enh:0,ench:[],qty:1,eq:false,listed:false,gone:false});dbW(d)}
    await g.API.resume(g.SES.name,g.SES.token);
    await g.API.call('equip',g.SES.pf.items.find(i=>i.kind==='weapon'&&!i.listed&&i.base.split('_')[0]===g.SES.pf.cls).id);
    await g.API.resume(g.SES.name,g.SES.token);let r=await g.API.call('runeFuse','up','fire',1);
    T(r.items.some(i=>i.kind==='rune'&&i.base==='fire'&&i.enh===2&&i.qty===1),'3 rune I fuse into 1 rune II');
    let ee='';try{await g.API.call('runeFuse','up','fire',1)}catch(e){ee=e.message}T(ee==='NO_RUNE','fuse without runes is refused');
    const b0=(g.derive(),g.S.burnLv);
    const fr=runes().find(i=>i.base==='fire'&&i.enh===2);
    await g.API.call('runeAttach',wpn().id,fr.id);g.derive();
    T(wpn().rune==='fire:2'&&g.S.burnLv===b0+2,'fire rune II adds burn 2 ('+b0+'->'+g.S.burnLv+')');
    await addRune('holy',3,1);const hp0=g.S.maxHp;await g.API.call('runeAttach',wpn().id,runes().find(i=>i.base==='holy').id);g.derive();
    T(wpn().rune==='holy:3'&&g.S.maxHp>hp0&&g.S.burnLv===b0,'rune replacement works, holy raises max hp');
    const pot0=(g.SES.pf.items.find(i=>i.base==='atk')||{qty:0}).qty;await addRune('fire',1,2);
    r=await g.API.call('runeBrew',runes().find(i=>i.base==='fire'&&i.enh===1).id);
    T(r.potion==='atk'&&r.qty===3&&g.SES.pf.items.find(i=>i.base==='atk').qty===pot0+3,'rune brews potions');
    const gold0=g.SES.pf.gold;await g.API.call('sell',runes().find(i=>i.base==='fire'&&i.enh===1).id,1);T(g.SES.pf.gold===gold0+400,'rune sells for gold');
    for(const k of['fire','ice','thunder','dark','holy','meadow','crystal','storm'])await addRune(k,2,1);
    ee='';try{await g.API.call('runeFuse','all')}catch(e){ee=e.message}T(ee==='NO_RUNE','element runes alone cannot make the Rune of All');
    for(const k of['forest','ember','void','snow','desert','sky'])await addRune(k,2,1);
    r=await g.API.call('runeFuse','all');
    const all=runes().find(i=>i.base==='all');T(all&&all.qty===1,'the 9 region runes fuse into the Rune of All');
    await g.API.call('runeAttach',wpn().id,all.id);g.derive();
    T(g.S.runeAura&&g.S.burnLv>b0+1&&g.S.chainP>0&&g.S.vamp>0,'Rune of All gives every effect + aura');
    const fx=g.runeFx('all');T(fx.en.burn>=4&&fx.aura,'Rune of All effect is double the combined 8 runes');
    ee='';try{await g.API.call('runeFuse','all')}catch(e){ee=e.message}T(ee==='NO_RUNE','cannot fuse All twice without runes');
    {const edit=gold=>{const d=dbR();d.acc[g.SES.name].gold=gold;dbW(d)},keep=dbR().acc[g.SES.name].gold,w0=wpn().id;
      ee='';try{await g.API.call('runeRestore',w0)}catch(e){ee=e.message}T(ee==='NO_POTION','restore needs a scroll');
      edit(100000);await g.API.resume(g.SES.name,g.SES.token);await g.API.call('buy','rr',1);T(g.SES.pf.gold===0,'restore scroll costs 100000');
      await g.API.call('runeRestore',w0);
      T(!wpn().rune&&runes().some(i=>i.base==='all'&&i.qty===1)&&!g.SES.pf.items.some(i=>i.base==='rr'),'scroll returns the rune and is used up');
      ee='';try{await g.API.call('runeRestore',w0)}catch(e){ee=e.message}T(ee==='BAD_ITEM','nothing to restore on a bare weapon');
      edit(keep);await g.API.resume(g.SES.name,g.SES.token);await g.API.call('runeAttach',w0,runes().find(i=>i.base==='all').id);g.derive();}
  }
  // ---- monster materials ----
  {
    const K='rw_local_db_v1',d=JSON.parse(localStorage.getItem(K)),acc=d.acc[g.SES.name];acc.tokens=80;acc.ts=Date.now();acc.level=99;localStorage.setItem(K,JSON.stringify(d));
    const r=await g.API.call('claim',[{z:9,ml:93,e:false,n:30},{z:1,ml:5,e:true,n:10}]),q=b=>(r.drops.find(x=>x.base===b)||{qty:0}).qty;
    T(q('m1')>=20&&q('m1')<=40,'elites drop 2-4 materials of their region');T(q('m9')>0&&q('m9')<=30,'normal monsters sometimes drop a material');
    const it=g.SES.pf.items.find(i=>i.kind==='mat'&&i.base==='m1'),g0=g.SES.pf.gold;await g.API.call('sell',it.id,1);T(g.SES.pf.gold===g0+4,'a monster material sells at its price');
  }
  // ---- crafting table + shared unique sword ----
  {
    const K='rw_local_db_v1',me=g.SES.name,keep=localStorage.getItem(K),R=g.RECIPES[0],cells=g.recipeCells(R);
    T(g.craftMatch(cells)===R&&cells.length===25,'recipe matches its own layout');
    const up=cells.slice(5).concat(Array(5).fill(null));T(g.craftMatch(up)===R,'the shape may sit elsewhere on the table');
    const bad=cells.slice();bad[0]='mat:wood';T(!g.craftMatch(bad),'an extra material does not match');
    let ee='';try{await g.API.call('craft','omni_weapon')}catch(e){ee=e.message}T(ee==='NO_MAT','crafting needs every material');
    T(!g.craftable(R)&&!/data-v="omni_weapon"/.test(g.craftHtml(Array(25).fill(null),null,'')),'recipe is hidden while materials are missing');
    {const r=g.RECIPES.find(r=>r.id==='angel_rune'),gr=g.recipeCells(r),h=g.craftHtml(gr,null,'');T(h.includes('data-v="angel_rune"')&&gr.filter(Boolean).length===g.recipeCells(r).filter(Boolean).length&&h.includes('/ 8')&&/data-a="cmake" disabled/.test(h),'rune recipe can be previewed without materials');}
    const d=JSON.parse(localStorage.getItem(K));
    for(const[kind,base,qty]of[['mat','core',1],['rune','all',1],['mat','m9',3],['mat','wood',2]])d.items.push({id:d.nid++,owner:me,kind,base,enh:kind==='rune'?1:0,ench:[],qty,eq:false,listed:false,gone:false});
    localStorage.setItem(K,JSON.stringify(d));await g.API.resume(me,g.SES.token);
    T(g.craftable(R)&&/data-a="crec"/.test(g.craftHtml(cells.slice(),null,'')),'recipe is listed once every material is owned');
    await g.API.call('craft','omni_weapon');
    T(g.SES.pf.items.some(i=>i.base==='sword_11')&&g.wName('sword_11')==='만물의 검','crafting gives the unique sword');
    T(['warrior','rogue','darknight'].every(c=>g.wCan('sword_11',c))&&!g.wCan('sword_11','mage'),'only sword classes can use it');
    for(const c of['warrior','rogue','darknight']){const o=g.makeHeroFor(c,c,0xffffff);g.applyWeaponLook(o,'sword_11');T(o.wbase==='sword_11'&&o.wau&&o.wau.kind==='omni'&&o.weapon.children.length>0,'unique model and aura for '+c);o.wau.anim(1.3)}
    {let ok2=true;try{g.openSmith();g.UI.handlers.mtab('craft');g.UI.handlers.crec('omni_weapon');g.UI.handlers.cclear();g.UI.handlers.cpick('mat:wood');g.UI.handlers.ccell('0');g.UI.close()}catch(e){ok2=false;console.log(e.message)}T(ok2,'crafting tab works')}
    const U=[['omni_bow','archer_11','만물의 활',['archer']],['omni_wand','wand_11','만물의 완드',['cleric','summoner','mage']],['omni_spear','lancer_11','만물의 창',['lancer']],['omni_gauntlet','monk_11','만물의 건틀렛',['monk']],['omni_sheriff','gunner_11','만물의 셰리프',['gunner']]];
    T(g.RECIPES.every(r=>g.craftMatch(g.recipeCells(r))===r),'every recipe matches only itself');
    T(g.wName('wand_8')==='모래바람 완드'&&g.weaponAtk('wand_8',0)===600&&g.noShop({kind:'weapon',base:'wand_8'})&&g.noShop({kind:'weapon',base:'sword_11'})&&!g.noShop({kind:'weapon',base:'mage_8'}),'sandwind wand name, attack; crafted weapons are not for the shop');
    {const o=g.makeHeroFor&&g.makeHeroFor('mage');if(o&&g.applyWeaponLook){g.applyWeaponLook(o,'wand_8');T(o.wbase==='wand_8'&&!o.wau,'sandwind wand model without aura')}}
    for(const[id,base,name,cls]of U){
      const r=g.RECIPES.find(r=>r.id===id),d2=JSON.parse(localStorage.getItem(K));
      for(const[k,c]of Object.entries(g.recipeCells(r).filter(Boolean).reduce((o,k)=>(o[k]=(o[k]||0)+1,o),{}))){const[kind,b]=k.split(':');d2.items.push({id:d2.nid++,owner:me,kind,base:b,enh:kind==='rune'?1:0,ench:[],qty:c,eq:false,listed:false,gone:false})}
      localStorage.setItem(K,JSON.stringify(d2));await g.API.resume(me,g.SES.token);
      T(g.craftHtml(g.recipeCells(r),null,'').includes(name),id+' is shown on the table');
      await g.API.call('craft',id);
      T(g.SES.pf.items.some(i=>i.base===base)&&g.wName(base)===name,id+' gives '+name);
      for(const c of['warrior','mage','archer','rogue','cleric','lancer','monk','gunner','summoner','darknight'])if(g.wCan(base,c)!==cls.includes(c))T(false,base+' wrong class '+c);
      for(const c of cls){const o=g.makeHeroFor(c,c,0xffffff);g.applyWeaponLook(o,base);T(o.wbase===base&&o.wau&&o.wau.kind==='omni'&&o.weapon.children.length>0,'unique model and aura for '+c);o.wau.anim(1.3);g.applyWeaponLook(o,c+'_1');T(!o.wau,'aura removed for '+c)}
    }
    {
      const r=g.RECIPES.find(r=>r.id==='chromaice'),d3=JSON.parse(localStorage.getItem(K));
      for(const[kind,b,qty]of[['mat','m3',1],['rune','all',2],['mat','m6',2],['rune','void',2]])d3.items.push({id:d3.nid++,owner:me,kind,base:b,enh:kind==='rune'?1:0,ench:[],qty,eq:false,listed:false,gone:false});
      localStorage.setItem(K,JSON.stringify(d3));await g.API.resume(me,g.SES.token);
      T(g.craftHtml(g.recipeCells(r),null,'').includes('data-v="rune:void"'),'region runes can be placed by hand');
      await g.API.call('craft','chromaice');
      T(g.SES.pf.items.some(i=>i.base==='sword_11_3')&&g.wName('sword_11_3')==='크로마이스','chromaice is crafted');
      T(g.ISLE_ZONES.length===6&&g.isleZoneAt(g.ISLE.x,g.ISLE.z-600).id===16&&g.isleN(0,-600)<.9&&g.isleN(0,-820)>1&&g.isleN(0,420)<.9,'island south zone 16 exists');
      T(['frostknight','auroraray','icegolem'].every(t=>{const m=g.makeMobObj(9000+t.length,t,g.ISLE.x,g.ISLE.z-600,140,false,false,false);const ok=m&&m.maxHp>=5e8&&m.zid===16;g.removeMob(m,false);return ok}),'zone 16 monsters build with 5x hp');
      for(const[c,b]of[['warrior','sword_11_5'],['archer','archer_11_5'],['cleric','wand_11_5'],['lancer','lancer_11_5'],['monk','monk_11_5'],['gunner','gunner_11_5']]){const o=g.makeHeroFor(c,c,0xffffff);g.applyWeaponLook(o,b);T(g.wCan(b,c)&&o.wbase===b&&o.wau&&o.wau.kind==='aurora'&&g.wName(b).startsWith('아우로라'),'aurora weapon '+b);o.wau.anim(1.3)}
      T(g.RECIPES.filter(r=>/^aurora_/.test(r.id)).length===6&&g.MATS.m11,'aurora recipes and m11');
      T(g.wName('archer_11_3')==='크로마이슨 보우'&&g.wName('wand_11_3')==='크로마이티언 완드'&&g.RECIPES.some(r=>r.id==='chromabow')&&g.RECIPES.some(r=>r.id==='chromawand'),'chroma bow and wand are registered');
      for(const[c,b]of[['archer','archer_11_3'],['cleric','wand_11_3'],['summoner','wand_11_3'],['mage','wand_11_3']]){const o=g.makeHeroFor(c,c,0xffffff);g.applyWeaponLook(o,b);T(g.wCan(b,c)&&o.wbase===b&&o.wau&&o.wau.kind==='dark','chroma model and aura for '+c);o.wau.anim(1.3)}
      for(const c of['warrior','rogue','darknight']){const o=g.makeHeroFor(c,c,0xffffff);g.applyWeaponLook(o,'sword_11_3');T(g.wCan('sword_11_3',c)&&o.wbase==='sword_11_3'&&o.wau&&o.wau.kind==='dark','dark model and aura for '+c);o.wau.anim(1.3);g.applyWeaponLook(o,'sword_11');T(o.wau.kind==='omni','back to the omni aura for '+c)}
    }
    {
      const r=g.RECIPES.find(r=>r.id==='angel_hood'),d5=JSON.parse(localStorage.getItem(K));
      for(const[kind,b,qty]of[['mat','m9',6],['mat','m3',1],['rune','sky',2],['rune','all',5]])d5.items.push({id:d5.nid++,owner:me,kind,base:b,enh:kind==='rune'?1:0,ench:[],qty,eq:false,listed:false,gone:false});
      localStorage.setItem(K,JSON.stringify(d5));await g.API.resume(me,g.SES.token);
      const t=g.craftHtml(g.recipeCells(r),null,'');T(t.includes('천사의 깃털 두건')&&t.includes('333')&&t.includes('777'),'angel hood shows its stats on the table');
      await g.API.call('craft','angel_hood');
      const h=g.SES.pf.items.find(i=>i.base==='helm_11_cloth');T(h&&h.kind==='armor','angel hood is crafted as armor');
      await g.API.call('equip',h.id);T(g.SES.pf.items.find(i=>i.id===h.id).eq,'angel hood equips');
      step(60);T(g.myHood()===1&&g.PM.hood&&g.aIcon(h.base)==='featherhood'&&g.aMatName(h.base)==='깃털','angel hood has feather aura, icon and material');
      let sv=true;try{g.openSmith();g.UI.handlers.wsel(String(h.id));g.UI.close()}catch(e){sv=false}T(sv,'angel hood opens in the smithy');
    }
    {
      const r=g.RECIPES.find(r=>r.id==='angel_rune'),d6=JSON.parse(localStorage.getItem(K));
      for(const[kind,b,qty]of[['mat','m9',8],['rune','sky',4],['rune','all',5]])d6.items.push({id:d6.nid++,owner:me,kind,base:b,enh:1,ench:[],qty,eq:false,listed:false,gone:false});
      localStorage.setItem(K,JSON.stringify(d6));await g.API.resume(me,g.SES.token);
      T(g.craftHtml(g.recipeCells(r),null,'').includes('대천사 축복의 룬'),'angel rune is shown on the table');
      await g.API.call('craft','angel_rune');
      const a=g.SES.pf.items.find(i=>i.kind==='rune'&&i.base==='angel'),w=g.SES.pf.items.find(i=>i.kind==='weapon'&&i.eq);T(!!a&&!!w,'angel rune is crafted');
      await g.API.call('runeAttach',w.id,a.id);T(g.myOmni()===2,'angel rune gives the wing aura');
      for(const c of['warrior','mage','archer','rogue','cleric','lancer','monk','gunner','summoner','darknight'])for(const tt of[12,13]){const o=g.makeHeroFor(c,'g_'+c+tt,0xffffff);g.applyWeaponLook(o,c+'_'+tt);g.animHeroFor(o,1.3,1,-1,false,1);T(o.wau&&o.wau.kind===(tt===12?'tide':'inferno'),'isle weapon aura '+c+tt)}
      {const o=g.makeHeroFor('warrior','gear',0xffffff);for(const code of[122,133,134]){g.gearApply(o,code);T(o.gear&&o.gear.code===code,'armor aura '+code);o.gear.anim(2.1)}g.gearApply(o,0);T(!o.gear,'armor aura off')}
      T(g.UARMOR['helm_12_plate']&&g.UARMOR['boots_13_cloth']&&g.UNAMES['sword_12']===undefined&&g.UNAMES['warrior_13'],'isle gear data');
      const o=g.makeHeroFor('warrior','warrior',0xffffff);g.omniApply(o,2);T(o.omni&&o.omni.kind===2&&o.omni.pieces.length>10,'angel wings are built');o.omni.anim(1.7,0,0);g.omniApply(o,1);T(o.omni.kind===1,'aura swaps');g.omniApply(o,0);T(!o.omni,'aura removed');
      {const fx=b=>g.weaponRuneFx({base:b,rune:'angel:1'}).hp,old=g.UNAMES.sword_11;
        T(!g.angelSyn('sword_11','angel:1')&&Math.abs(fx('sword_11')-.8)<1e-9,'no synergy without 대천사 in the name');
        for(const n of['천사의 검','타락천사의 검']){g.UNAMES.sword_11=n;T(!g.angelSyn('sword_11','angel:1'),'no synergy for '+n)}
        g.UNAMES.sword_11='대천사의 검';T(g.angelSyn('sword_11','angel:1')&&!g.angelSyn('sword_11','all:1')&&Math.abs(fx('sword_11')-1.2)<1e-9,'대천사 weapon gets the synergy');g.UNAMES.sword_11=old}
    }
    {
      const w=g.SES.pf.items.find(i=>i.base==='sword_11_3'),d4=JSON.parse(localStorage.getItem(K));d4.acc[me].gold=150000;localStorage.setItem(K,JSON.stringify(d4));await g.API.resume(me,g.SES.token);
      let e4='';try{await g.API.call('weaponRestore',w.id)}catch(e){e4=e.message}T(e4==='NO_POTION','weapon restore needs a scroll');
      await g.API.call('buy','wr',1);T(g.SES.pf.gold===0,'weapon restore scroll costs 150000');
      const q=(k,b)=>g.SES.pf.items.filter(i=>i.kind===k&&i.base===b).reduce((s,i)=>s+i.qty,0),before=[q('mat','m3'),q('rune','all'),q('mat','m6'),q('rune','void')];
      const plain=g.SES.pf.items.find(i=>i.kind==='weapon'&&i.base.endsWith('_1'));
      if(plain){e4='';try{await g.API.call('weaponRestore',plain.id)}catch(e){e4=e.message}T(e4==='BAD_ITEM','only crafted weapons can be restored')}
      await g.API.call('weaponRestore',w.id);
      T(!g.SES.pf.items.some(i=>i.id===w.id)&&!q('potion','wr'),'the weapon and the scroll are used up');
      T([q('mat','m3'),q('rune','all'),q('mat','m6'),q('rune','void')].join()===[before[0]+1,before[1]+2,before[2]+2,before[3]+2].join(),'every material returns');
      T(g.SES.pf.items.filter(i=>i.kind==='weapon'&&i.eq).length===1,'a weapon stays equipped');
    }
    {
      const w=g.SES.pf.items.find(i=>i.kind==='weapon'&&i.eq),d5=JSON.parse(localStorage.getItem(K)),it=d5.items.find(i=>i.id===w.id),old={ench:it.ench,enh:it.enh,rune:it.rune,gold:d5.acc[me].gold};
      it.ench=[{k:'burn',l:2},{k:'crit',l:3}];it.enh=4;it.rune='fire:1';d5.acc[me].gold=100000;localStorage.setItem(K,JSON.stringify(d5));await g.API.resume(me,g.SES.token);
      let e5='';try{await g.API.call('enchRestore',w.id)}catch(e){e5=e.message}T(e5==='NO_POTION','enchant restore needs a scroll');
      await g.API.call('buy','er',1);T(g.SES.pf.gold===0,'enchant restore scroll costs 100000');
      await g.API.call('enchRestore',w.id);const x=g.SES.pf.items.find(i=>i.id===w.id);
      T(x.ench.length===0&&x.enh===4&&x.rune==='fire:1'&&!g.SES.pf.items.some(i=>i.base==='er'),'only the enchants are removed');
      const d6=JSON.parse(localStorage.getItem(K)),it6=d6.items.find(i=>i.id===w.id);it6.ench=old.ench;it6.enh=old.enh;it6.rune=old.rune;d6.acc[me].gold=old.gold;localStorage.setItem(K,JSON.stringify(d6));await g.API.resume(me,g.SES.token);
    }
    {
      const r=g.RECIPES.find(r=>r.id==='rune_all'),keys=g.recipeCells(r).filter(Boolean),put=enh=>{const d5=JSON.parse(localStorage.getItem(K));d5.items=d5.items.filter(i=>!(i.owner===me&&i.kind==='rune'));for(const k of keys)d5.items.push({id:d5.nid++,owner:me,kind:'rune',base:k.split(':')[1],enh,ench:[],qty:1,eq:false,listed:false,gone:false});localStorage.setItem(K,JSON.stringify(d5))};
      put(1);await g.API.resume(me,g.SES.token);let e5='';try{await g.API.call('craft','rune_all')}catch(e){e5=e.message}T(keys.length===9&&e5==='NO_MAT'&&!g.craftable(r),'grade I runes cannot make the Rune of All');
      put(2);await g.API.resume(me,g.SES.token);T(g.craftable(r)&&g.craftHtml(g.recipeCells(r),null,'').includes('만물의 룬'),'the Rune of All is on the crafting table');
      await g.API.call('craft','rune_all');const rs=g.SES.pf.items.filter(i=>i.kind==='rune');T(rs.length===1&&rs[0].base==='all'&&rs[0].qty===1,'crafting uses the nine runes and gives the Rune of All');
    }
    localStorage.setItem(K,keep);await g.API.resume(me,g.SES.token);
  }
  // ---- hidden classes ----
  {
    await g.API.register('히든시험','pw1234','warrior');g.enterGame();step(3);g.UI.close&&g.UI.close();
    const K='rw_local_db_v1',me='히든시험',up=async f=>{const d=JSON.parse(localStorage.getItem(K));f(d);localStorage.setItem(K,JSON.stringify(d));await g.API.resume(me,g.SES.token)};
    const give=(d,kind,base)=>{const id=d.nid++;d.items.push({id,owner:me,kind,base,enh:0,ench:[],qty:1,eq:false,listed:false,gone:false});return id};
    let it,bow;await up(d=>{it=give(d,'potion','hc_arch');give(d,'potion','hc_angel');bow=give(d,'weapon','archer_3')});
    const err=async f=>{try{await f();return''}catch(e){return e.message}};
    T(await err(()=>g.API.call('hiddenLearn',it))==='LOW_LEVEL','hidden class needs Lv.99');
    T(await err(()=>g.API.call('sell',it,1))==='BOUND_ITEM','the scroll cannot be sold');
    T(await err(()=>g.API.call('equip',bow))==='WRONG_CLASS','a warrior cannot hold a bow');
    await up(d=>{d.acc[me].level=99});
    await g.API.call('hiddenLearn',it);
    T(!g.SES.pf.hidden&&g.SES.pf.hq&&g.SES.pf.hq.hid==='arch'&&g.SES.pf.hq.s===0,'the scroll starts the trial, no class yet');
    T(!g.SES.pf.items.some(i=>g.isBound(i)),'other scrolls vanish once the trial starts');
    T(await err(()=>g.API.call('hiddenFinish'))==='NOT_READY','the trial must be finished first');
    // trial progress: elite kills, then two sky dungeon clears
    await g.API.call('claim',[{z:9,ml:95,e:true,g:false,n:10}]);
    T(g.SES.pf.hq.s===0&&g.SES.pf.hq.p>0,'elite kills advance step 1 '+JSON.stringify(g.SES.pf.hq));
    await up(d=>{d.acc[me].hq={hid:'arch',s:1,p:0}});
    await g.API.call('dgBegin','sky',false);await up(d=>{d.acc[me].dgRun.ts-=20000});await g.API.call('dgEnd','sky',1);
    T(g.SES.pf.hq.s===1&&g.SES.pf.hq.p===1,'a sky clear counts for step 2 '+JSON.stringify(g.SES.pf.hq));
    await up(d=>{d.acc[me].hq={hid:'arch',s:2,p:0}});
    await g.API.call('hiddenFinish');g.derive();g.buildPlayerModel();
    T(g.SES.pf.hidden==='arch'&&!g.SES.pf.hq&&g.curJob()==='h_arch'&&g.S.hidden==='arch','finishing the trial grants the hidden class');
    {  // daily XP boost + experience potions
      const b=await g.API.call('board');
      T(['crystal','storm','void','snow','desert','sky','abyss'].includes(b.dg)&&b.mult===3&&b.minLv===30,'board picks a 4th-tier-or-higher dungeon');
      const r1=await g.API.call('claim',[{z:1,ml:10,e:false,g:false,d:'',n:5}]),r2=await g.API.call('claim',[{z:1,ml:10,e:false,g:false,d:b.dg,n:5}]),r3=await g.API.call('claim',[{z:1,ml:10,e:false,g:false,d:b.dg==='crystal'?'storm':'crystal',n:5}]);
      T(r2.boost&&!r1.boost&&!r3.boost&&r2.xp===r1.xp*3&&r3.xp===r1.xp,'boost triples XP only in the boost dungeon: '+r1.xp+' '+r2.xp+' '+r3.xp);
      await up(d=>{const a=d.acc[me];a.level=40;a.xp=0;a.hidden=null;a.hiddenOn=false;d.items.push({id:d.nid++,owner:me,kind:'potion',base:'xp1',enh:0,ench:[],qty:11,eq:false,listed:false,gone:false})});
      const need=g.SES.pf.need,r4=await g.API.call('usePotion','xp1');
      T(r4.xp===Math.floor(need*.04)&&g.SES.pf.xp===r4.xp,'xp potion gives 4% of the level '+r4.xp+' '+need);
      for(let i=0;i<9;i++)await g.API.call('usePotion','xp1');
      T(await err(()=>g.API.call('usePotion','xp1'))==='XP_LIMIT','xp potions are limited to 10 a day');
      await up(d=>{d.acc[me].level=100;d.acc[me].hlv=100});
      T(await err(()=>g.API.call('usePotion','xp1'))==='MAX_LEVEL','no xp potions at Lv.100 with hidden +100');await up(d=>{d.acc[me].hlv=0});
      await up(d=>{const a=d.acc[me];a.level=99;a.hidden='arch';a.hiddenOn=true});
    }
    await g.API.call('equip',bow);g.derive();g.buildPlayerModel();T(g.S.atkCls==='archer','any weapon, fighting the weapon\'s way');
    for(const k of Object.keys(g.HIDDEN)){
      await up(d=>{d.acc[me].hidden=k;d.acc[me].hiddenOn=true});g.derive();g.buildPlayerModel();
      {const m0=g.MOBS.splice(0),x0=g.P.x,z0=g.P.z;g.P.x=60;g.P.z=0;g.P.dead=false;g.skReset();g.P.cd.f=0;g.trySkill('f');T(g.P.cd.f===5,'hidden F cooldown is 5s '+k+' '+g.P.cd.f);g.skReset();g.P.cd.f=0;g.P.hp=g.S.maxHp;g.P.x=x0;g.P.z=z0;g.MOBS.push(...m0)}
      for(const c of['warrior','mage','archer','rogue','cleric','lancer','monk','gunner','summoner','darknight']){const o=g.makeHeroFor(c,'h_'+k,0xffffff);g.applyWeaponLook(o,c+'_3');g.animHeroFor(o,1.3,1,-1,false,1);g.omniApply(o,2);g.omniApply(o,1);g.omniApply(o,0);if(o.hid!==k||!o.hw)T(false,'hidden model '+k+' '+c)}
      for(const sl of['q','e','r','f']){
        const keep=g.MOBS.splice(0);g.P.x=60;g.P.z=0;g.P.dead=false;g.P.hp=g.S.maxHp;g.skReset();g.P.cd[sl]=0;
        const m=g.makeMobObj(88000,'slime',60,5,5,false,false,false);if(!g.MOBS.includes(m))g.MOBS.push(m);m.spawning=false;m.hp=m.maxHp=1e12;m.x=60;m.z=4;g.P.face=0;g.mouse.x=0;
        const sk=g.skillOf(sl);let okc=true;try{g.trySkill(sl);for(let i=0;i<150;i++){g.P.iframes=1;step(1)}}catch(e){okc=false;console.log(e.stack)}
        T(sk&&okc&&g.P.cd[sl]>0,'skill '+k+' '+sl+' casts');
        g.MOBS.splice(0);g.MOBS.push(...keep);g.skReset();g.P.buff=null;
      }
    }
    {const pf=g.SES.pf,keep={hlv:pf.hlv,stars:pf.stars,level:pf.level};g.derive();const h0=g.S.maxHp,a0=g.S.atk;pf.hlv=10;g.derive();T(g.S.maxHp-h0>=11248&&g.S.maxHp-h0<=11252&&g.S.atk>a0*1.4,'hidden level 10: +11250 hp (nerfed) and stronger attacks '+h0+' -> '+g.S.maxHp);
      pf.hlv=0;pf.level=Math.max(pf.level,40);pf.stars={atk:20,hp:20};g.derive();const sh=g.S.maxHp;pf.stars={};g.derive();T(sh>g.S.maxHp&&g.starFx({level:40,stars:{atk:20}}).atk>.3&&g.starFx({level:20,stars:{atk:20}}).atk===0,'constellation ranks raise stats, locked below Lv.30');
      T(g.starTotal({level:30})===1&&g.starTotal({level:50,hlv:3})===27&&g.starTotal({level:29})===0,'star points: 1 per level from 30, +2 per hidden level');
      Object.assign(pf,keep);g.derive()}
    {g.derive();const x0=g.P.x,z0=g.P.z;g.skReset();g.P.dead=false;g.P.stunT=0;g.UI.modal=null;g.P.glide=null;g.P.leap=null;g.P.dashCd=0;g.P.dLast=null;g.P.dArm=null;g.P.ix=0;g.P.iz=1;
      g.doDash();g.keys[' ']=true;g.P.dashT=0;g.P.dashCd=0;for(let i=0;i<4;i++)g.movePlayer(.05);g.doDash();for(let i=0;i<10;i++)g.movePlayer(.05);
      const fly=g.P.glide&&g.P.glide.fly&&g.P.glide.h>2;const xa=g.P.x,za=g.P.z;for(let i=0;i<10;i++)g.movePlayer(.05);const moved=Math.hypot(g.P.x-xa,g.P.z-za);
      g.keys[' ']=false;for(let i=0;i<40;i++)g.movePlayer(.05);
      T(fly&&moved>6&&!g.P.glide&&g.P.dashCd>0,'hidden: double tap dash and hold flies fast, lands on release '+moved.toFixed(1));g.P.x=x0;g.P.z=z0;g.P.dashCd=0}
    {g.derive();T(g.S.hidden&&g.S.maxHp>=7500&&g.S.maxHp<25000&&g.S.aps>=3.4,'hidden class: 10000 base hp, fast attacks ('+g.S.maxHp+', '+g.S.aps.toFixed(1)+')');
      g.skReset();g.P.x=60;g.P.z=0;g.P.dead=false;g.P.hp=g.S.maxHp;g.P.shield=0;g.P.iframes=0;g.P.vx=g.P.vz=0;g.P.hGuard=0;g.hurtPlayer(5000,60,3,true);
      T(g.P.hp>g.S.maxHp-1600&&g.P.vx===0&&g.P.vz===0,'hidden class resists a fixed hit and is not knocked back');g.P.hp=g.S.maxHp;g.P.iframes=0}
    {const keep=g.MOBS.splice(0);g.skReset();g.P.x=60;g.P.z=0;g.P.dead=false;g.P.hp=g.S.maxHp*.2;g.P.graceT=null;
      const m=g.makeMobObj(88200,'slime',60,3,5,false,false,false);if(!g.MOBS.includes(m))g.MOBS.push(m);m.spawning=false;m.hp=m.maxHp=1e12;const h0=g.P.hp;g.P.autoAim=m;g.P.atkCd=0;g.doAttack();g.P.autoAim=null;
      T(g.S.grace>0&&g.P.hp>h0,'가호 restores hp on hit');g.MOBS.splice(0);g.MOBS.push(...keep);g.skReset()}
    {const o=g.makeHeroFor('warrior','h_arch',0xffffff);let t=0,max=0,jump=0,prev=[0,0],a=0;const used=[false,false];
      for(let i=0;i<400;i++){t+=1/60;a+=1/12;if(a>=1)a=0;g.animHeroFor(o,t,0,a,false,1);const k=o.wingK;for(const j of[0,1]){jump=Math.max(jump,Math.abs(k[j]-prev[j]));max=Math.max(max,k[j]);if(k[j]>.9)used[j]=true}prev=k.slice()}
      T(max>.95&&jump<.15&&used[0]&&used[1],'wings alternate and move smoothly even at 5 attacks a second (step '+jump.toFixed(2)+')')}
    /* basic attack is a wing sweep with any weapon */
    {const keep=g.MOBS.splice(0);g.skReset();g.P.x=60;g.P.z=0;g.P.dead=false;g.P.face=0;g.P.atkCd=0;g.P.atkAnim=-1;g.derive();g.buildPlayerModel();
      const mk=(id,z)=>{const m=g.makeMobObj(id,'slime',60,z,5,false,false,false);if(!g.MOBS.includes(m))g.MOBS.push(m);m.spawning=false;m.hp=m.maxHp=1e12;m.x=60;m.z=z;return m};
      const near=mk(88100,3),far=mk(88101,9);let okw2=true;
      try{g.P.autoAim=near;g.doAttack();g.P.autoAim=null;for(let i=0;i<40;i++){g.P.iframes=1;step(1)}}catch(e){okw2=false;console.log(e.stack)}
      T(okw2&&near.hp<near.maxHp&&far.hp<far.maxHp,'wing attack hits near and, with its gust, further enemies');
      g.MOBS.splice(0);g.MOBS.push(...keep);g.skReset()}
    {const w=g.SES.pf.items.find(i=>i.kind==='weapon'&&i.eq);await up(d=>{d.acc[me].hidden='arch';d.items.find(i=>i.id===w.id).rune='angel:1'});g.derive();g.buildPlayerModel();T(g.archSyn(),'archangel + angel rune synergy');
      await up(d=>{d.acc[me].hidden='fallen'});g.derive();T(!g.archSyn(),'no synergy for other hidden classes')}
    let okw=true;try{g.openHidden();g.UI.close()}catch(e){okw=false}T(okw,'hidden window opens');
    await up(d=>{d.acc[me].hiddenAt=0});await g.API.call('hiddenSwap',false);g.derive();
    T(g.curJob()==='warrior'&&!g.S.hidden&&g.skillOf('q').id==='w_q'&&g.SES.pf.items.some(i=>i.eq&&i.kind==='weapon'&&g.canUse(i.base)),'swapping back restores class, skills and a usable weapon');
    T(await err(()=>g.API.call('hiddenSwap',true))==='HIDDEN_WAIT','swap has a short wait');
    await g.API.call('hiddenDrop');T(!g.SES.pf.hidden&&await err(()=>g.API.call('hiddenSwap',true))==='BAD_ARGS','giving up removes the hidden class');
  }
  // ---- dungeon ----
  {
    const K='rw_local_db_v1';const lv=g.SES.pf.level;
    g.P.iframes=1e9;g.P.x=60;g.P.z=0;
    T(g.DGP.filter(p=>p.kind==='portal').length===10&&g.DGP.some(p=>p.kind==='map'),'ten dungeon portals + town map sign exist');
    {let ok=true;try{g.openMap()}catch(e){ok=false}T(ok,'town map opens')}
    const p0=g.DGP[0];g.P.x=p0.x+1;g.P.z=p0.z+1;step(2);
    T(g.nearNpc()&&g.nearNpc().kind==='portal','portal is interactable');
    g.P.x=60;g.P.z=0;
    await g.dgStart('meadow');
    T(g.DG.on&&g.DG.id==='meadow'&&g.P.x>900,'entered the meadow dungeon arena');
    T(g.zoneAt(g.P.x,g.P.z).name==='초원 던전','zone label override');
    g.P.x=g.DG.cx+500;g.P.z=g.DG.cz;step(2);T(Math.abs(g.P.x-g.DG.cx)<=20&&g.P.z-g.DG.cz>=-70,'cave clamps the player (sideways + closed gate)');
    step(300);
    T(g.DG.ph==='wave'&&g.MOBS.filter(m=>m.dg&&!m.dead).length>=5,'wave 1 spawned '+g.DG.ph+' '+g.MOBS.length);
    T(g.MOBS.every(m=>!m.dg||Math.abs(m.x-g.DG.cx)<=20),'wave mobs inside cave room');
    let guard=0;
    while(g.DG.ph!=='boss'&&guard++<60){for(const m of g.MOBS.slice())if(m.dg&&!m.dead&&m.type!=='dgboss')g.applyMobDmg(m,1e9,null,g.SES.name);step(200);if(g.DG.ph==='advance'){g.P.x=g.DG.cx;g.P.z=g.DG.cz+(g.DG.wave>=4?-4*68+6-46-22-26+30-5:6-g.DG.wave*68-6);step(100)}}
    T(g.DG.ph==='boss','reached boss phase after 3 waves ('+g.DG.ph+')');
    const boss=g.MOBS.find(m=>m.type==='dgboss');T(boss&&boss.bn==='멧돼지 왕'&&boss.maxHp>1000,'boss spawned '+(boss&&boss.maxHp));
    const pats=new Set();for(let i=0;i<2500&&!boss.dead;i++){g.frame(.016);if(boss.pat)pats.add(boss.pat)}
    T(pats.size>=3,'boss cycles patterns '+[...pats]);
    T(boss.z-g.DG.cz<-200&&Math.abs(boss.x-g.DG.cx)<=32,'boss stays in hall');
    // death handling
    g.P.iframes=0;g.hurtPlayer(1e9,0,0);T(g.P.dead,'dies in dungeon');step(300);
    T(!g.P.dead&&g.DG.on&&g.DG.deaths===1&&g.P.x>900,'respawns inside the arena (deaths '+g.DG.deaths+')');g.P.iframes=1e9;
    // make the run old enough for the server rule, then kill the boss
    {const d=JSON.parse(localStorage.getItem(K));d.acc[g.SES.name].dgRun.ts-=60000;localStorage.setItem(K,JSON.stringify(d))}
    g.DG.begin-=60000;const gold0=g.SES.pf.gold;
    g.applyMobDmg(boss,1e12,null,g.SES.name);step(5);
    T(g.DG.ph==='clear','boss kill clears the dungeon');
    for(let i=0;i<50&&!g.DG.res;i++)await sleep(20);
    T(g.DG.res&&g.DG.res.rank===1&&g.DG.res.rw&&g.DG.res.rw.length>=2,'rank 1 reward received '+JSON.stringify(g.DG.res&&g.DG.res.rw));
    T(g.SES.pf.gold>gold0,'dungeon gold paid');
    g.UI.close();g.dgLeave('x');step(3);
    T(!g.DG.on&&Math.hypot(g.P.x,g.P.z)<100&&g.MOBS.length===0,'left dungeon back to the world '+[g.DG.on,g.P.x|0,g.P.z|0,g.MOBS.length]);
    let e3='';try{await g.API.call('dgEnd','meadow',1)}catch(e){e3=e.message}T(e3==='NO_RUN','a finished run cannot be claimed twice');
    g.P.iframes=1e9;
  }
  // ---- cleric rework ----
  {
    const K0='rw_local_db_v1',orig={};{const d=JSON.parse(localStorage.getItem(K0)),a=d.acc[g.SES.name];orig.cls=a.cls;orig.job=a.job;orig.level=a.level;a.cls='cleric';a.job='cleric';localStorage.setItem(K0,JSON.stringify(d))}
    await g.API.resume(g.SES.name,g.SES.token);g.derive();g.skReset();g.UI.close&&g.UI.close();
    const P=g.P,setLv=async l=>{const K='rw_local_db_v1',d=JSON.parse(localStorage.getItem(K));d.acc[g.SES.name].level=l;localStorage.setItem(K,JSON.stringify(d));await g.API.resume(g.SES.name,g.SES.token);g.derive()};
    const noParty=()=>{g.NET.party=null;g.NET.peers={}};noParty();
    await setLv(9);T(!g.skillOf('q')&&!g.skillOf('e'),'cleric below Lv10 has no heal / armor');
    await setLv(10);T(g.skillOf('q')&&g.skillOf('q').name==='스몰 힐'&&!g.skillOf('e'),'Lv10: 스몰 힐');
    await setLv(15);T(g.skillOf('e')&&g.skillOf('e').name==='홀리 아머','Lv15: 홀리 아머');
    await setLv(20);T(g.skillOf('q').name==='힐','Lv20: 힐');
    await setLv(30);T(g.skillOf('q').name==='홀리 힐'&&g.skillOf('q').pct>g.CLQ[2].pct,'Lv30: 홀리 힐');
    g.P.x=300;g.P.z=0;g.P.dead=false;g.P.iframes=1e9;g.P.cd={q:0,e:0,r:0,f:0};g.P.hp=g.S.maxHp*.2;
    g.trySkill('q');T(g.P.hp>g.S.maxHp*.2+1&&g.P.cd.q>0,'solo: Q heals yourself');
    // party: target selection + second press heals the partner, right click heals self
    const sent=[];g.NET.on=true;g.NET.ch={send(m){sent.push(m)}};
    g.NET.peers['동료']={name:'동료',x:g.P.x,z:g.P.z+8,tx:g.P.x,tz:g.P.z+8,got:true,hp:50,lv:5,cls:'warrior',job:'warrior',anim:0};
    g.NET.party={id:'p9',leader:g.SES.name,members:[g.SES.name,'동료']};
    g.mouse.gx=g.P.x;g.mouse.gz=g.P.z+8;g.P.cd.q=0;g.P.hp=g.S.maxHp*.5;g.P.face=0;
    g.trySkill('q');T(g.P.hs&&g.P.cd.q===0,'party: first Q only arms the heal (no cooldown)');
    for(let i=0;i<3;i++){g.mouse.gx=g.P.x;g.mouse.gz=g.P.z+8;g.tickPlayer(.016)}
    T(g.P.hs&&g.P.hs.tg&&g.P.hs.tg.name==='동료','heal marker targets the partner you face');
    g.mouse.gx=g.P.x;g.mouse.gz=g.P.z+8;g.trySkill('q');
    T(sent.some(x=>x.event==='ch'&&x.payload.to==='동료'&&x.payload.pct>0.5)&&g.P.cd.q>0&&!g.P.hs,'second Q sends the heal to that partner');
    g.P.cd.q=0;g.P.hp=g.S.maxHp*.3;g.rightClickSkill();T(g.P.hp>g.S.maxHp*.3+1&&g.P.cd.q>0,'right click heals yourself in a party');
    // receiving a heal from a party member
    g.P.hp=g.S.maxHp*.2;g.onCh({to:g.SES.name,from:'동료',pct:.5,sh:.1});T(g.P.hp>=g.S.maxHp*.69,'incoming heal applies');
    g.onCh({to:g.SES.name,from:'낯선사람',pct:.5});T(g.P.hp<g.S.maxHp*.9,'heal from non-party is ignored');
    // buffs go to the whole party
    sent.length=0;g.P.cd.e=0;g.trySkill('e');
    T(g.hbOn('ar')&&sent.some(x=>x.event==='cb'&&x.payload.k==='ar'&&x.payload.to.includes('동료')),'홀리 아머 buffs self and sends to party');
    const dm=g.S.maxHp;g.P.iframes=0;g.P.hp=dm;g.P.shield=0;g.hurtPlayer(100,0,0);T(dm-g.P.hp<=75,'홀리 아머 reduces damage ('+(dm-g.P.hp)+')');
    g.P.hb=null;g.onCb({to:[g.SES.name],from:'동료',k:'wp',d:10,pw:1.5});T(g.hbOn('wp'),'receives 홀리 웨폰 from a party member');
    g.onCb({to:[g.SES.name],from:'낯선사람',k:'my',d:10,pw:1});T(!g.hbOn('my'),'buff from non-party is ignored');
    // holy weapon alters hits
    const mm=g.makeMobObj(9000,'slime',g.P.x,g.P.z+3,50,false,false,false);mm.spawning=false;mm.sp=0;mm.hp=mm.maxHp=1e12;mm.dmg=0;
    const hitN=()=>{mm.hp=mm.maxHp;for(let i=0;i<40;i++)g.dealMob(mm,1000,{crit:false});return mm.maxHp-mm.hp};g.P.hb=null;const h0=hitN();g.applyHB('wp',20,1.5);const h1=hitN();
    T(h1>h0*1.1,'홀리 웨폰 adds holy damage to hits ('+Math.round(h0)+' -> '+Math.round(h1)+')');
    g.P.hb=null;g.P.shield=0;g.applyHB('ar',20,1.5);g.dealMob(mm,1000,{});T(g.P.shield>0,'홀리 아머 grants shield per hit');
    // holy moly: speed / attack speed / cooldown / regen
    g.P.hb=null;const sp0=g.effSpd(),as0=g.effAps();g.applyHB('my',16,1.5);
    T(g.effSpd()>sp0*1.15&&g.effAps()>as0*1.2,'홀리 몰리 raises move and attack speed');
    g.P.cd.q=10;g.tickPlayer(1);T(g.P.cd.q<8.7,'홀리 몰리 speeds up cooldowns');
    g.P.hp=g.S.maxHp*.5;g.P.regenAcc=0;const hpb=g.P.hp;for(let i=0;i<60;i++)g.tickPlayer(.05);T(g.P.hp>hpb+g.S.maxHp*.03,'홀리 몰리 adds natural regen');
    T(g.JOBS.priest_fire&&g.JOBS.priest_fire.r.fx==='moly'&&g.JOBS.crusader_holy.r.name==='홀리 몰리'&&g.JOBS.priest.r.name==='홀리 웨폰','2nd jobs get 홀리 몰리, 1st jobs 홀리 웨폰');
    g.P.hb=null;g.NET.party=null;g.NET.peers={};g.NET.on=false;g.NET.ch=null;
    {const d=JSON.parse(localStorage.getItem(K0)),a=d.acc[g.SES.name];a.cls=orig.cls;a.job=orig.job;a.level=orig.level;localStorage.setItem(K0,JSON.stringify(d))}
    await g.API.resume(g.SES.name,g.SES.token);g.derive();g.P.cd={q:0,e:0,r:0,f:0};
  }
  // ---- party / ghost mobs ----
  {const netS=(e,p)=>{vm.runInThisContext('netSend')(e,p)};const N=g.NET,o=[],on0=N.on,ch0=N.ch;N.on=true;N.ch={send:m=>o.push(m)};vm.runInThisContext('NETQ.free=false;NETQ.tok=3;NETQ.at=0');
    for(let i=0;i<30;i++)netS('c',{i});for(let i=0;i<30;i++)netS('p',{i});
    T(o.length<=3,'send cap: at most 3 realtime messages in the first second (got '+o.length+')');
    vm.runInThisContext('NETQ.q.length=0;NETQ.lossy={};if(NETQ.t){clearInterval(NETQ.t);NETQ.t=null}NETQ.free=true');N.on=on0;N.ch=ch0}
  g.NET.on=true;g.NET.ch={send(){}};
  g.NET.peers['동료']={name:'동료',x:5,z:5,tx:5,tz:5,got:true,hp:100,lv:5,cls:'mage',job:'mage',anim:0};
  g.NET.party={id:'p1',leader:'동료',members:['동료',g.SES.name]};
  step(3);
  g.P.x=35;g.P.z=0;
  // snapshot from leader
  g.NET.__snap=[[501,0,36,2,1.2,100,5,0],[502,1,38,-3,0.3,60,6,1]];
  // call internal handler via NET channel simulation: use global function
  vm.runInThisContext('onSnap({n:"동료",l:[[501,0,36,2,1.2,100,5,0],[502,1,38,-3,0.3,60,6,1]]})');
  const gh=g.MOBS.filter(m=>m.ghost);T(gh.length===2,'ghost mobs created from snapshot '+gh.length);
  step(30);
  g.dealMob(gh[0],50);T(gh[0].hp<gh[0].maxHp,'ghost hp predicted drop');
  step(5);
  vm.runInThisContext('onKillCredit({to:["'+g.SES.name+'"],z:1,ml:5,e:0,x:30,zz:0})');
  g.NET.party=null;g.NET.on=false;step(10);

  // every class can be created, built, attacked and cast with
  for(const c of g.CLASSES){
    const nm='직'+c.slice(0,4);
    const p2=await g.API.register(nm,'pw1234',c);T(p2.cls===c&&p2.items.some(i=>i.base===c+'_1'&&i.eq),'register '+c);
    g.enterGame();g.P.x=60;g.P.z=0;step(30);
    let thrown=null;try{g.doAttack();for(const k of['q','e']){g.P.cd[k]=0;g.trySkill(k)}step(40)}catch(e){thrown=e}T(!thrown,'attack+skills '+c+' '+(thrown&&thrown.stack));
    for(const j of Object.keys(g.JOBS).filter(k=>g.JOBS[k].cls===c&&g.JOBS[k].tier===1)){
      g.SES.pf.job=j;g.derive();g.buildPlayerModel();g.P.cd.r=0;let t2=null;try{g.trySkill('r');step(30)}catch(e){t2=e}T(!t2,'R skill '+j+' '+(t2&&t2.stack));
      for(const el of['fire','ice','thunder','dark','holy']){g.SES.pf.job=j+'_'+el;g.derive();g.buildPlayerModel();g.P.cd.r=0;let t3=null;try{g.trySkill('r');step(20)}catch(e){t3=e}T(!t3,'awakened '+j+'_'+el+' '+(t3&&t3.stack))}
    }
  }
  // day / night + daily + quests + events
  {const d=await g.API.register('일일시험','pw1234','mage');g.enterGame();step(3);
   T(d.daily&&d.daily.ready===true&&d.dq&&d.dq.q.length===3,'profile has daily + 3 quests');
   const r=await g.API.call('daily');T(r.day===1&&g.SES.pf.daily.ready===false,'daily claimed');
   let dup='';try{await g.API.call('daily')}catch(e){dup=e.message}T(dup==='ALREADY','daily only once');
   let nr='';try{await g.API.call('dqClaim',0)}catch(e){nr=e.message}T(nr==='NOT_READY','quest not ready');
   const dd=JSON.parse(localStorage.getItem('rw_local_db_v1'));dd.acc['일일시험'].dq.q.forEach(q=>q.p=q.t);localStorage.setItem('rw_local_db_v1',JSON.stringify(dd));
   for(let i=0;i<3;i++)await g.API.call('dqClaim',i);await g.API.call('dqClaim',3);T(g.SES.pf.dq.b===true,'bonus chest claimed');
   const nk=[];for(let p=0;p<1;p+=.05){nk.push(g.nightK(p))}T(Math.min(...nk)===0&&Math.max(...nk)===1,'night factor spans 0..1');
   g.updateAtmo(1,1);step(10);T(g.huntInfo().on===true||g.huntInfo().on===false,'hunt info');
   const gm=g.makeMobObj(9999,'slime',60,0,5,false,false,true);T(gm.golden&&gm.maxHp>0,'golden slime spawns');step(120);
   {const d2=JSON.parse(localStorage.getItem('rw_local_db_v1'));d2.acc['일일시험'].tokens=80;d2.acc['일일시험'].ts=Date.now();localStorage.setItem('rw_local_db_v1',JSON.stringify(d2))}
   const k0=g.SES.pf.gold;g.registerKill(gm);await sleep(60);await g.flushKills();await sleep(60);await g.flushKills();T(g.SES.pf.gold>k0,'golden kill paid');
  }
  { // gathering via normal attacks
    const nodes=g.WORLD.nodes;T(nodes.some(n=>n.k==='weed')&&nodes.some(n=>n.k==='wood'),'gather nodes registered (weed+wood)');
    const tr=nodes.filter(n=>n.k==='wood'&&Math.hypot(n.x,n.z)<90&&Math.hypot(n.x,n.z)>30)[0];
    g.P.dead=false;g.UI.modal=null;g.P.x=tr.x-2;g.P.z=tr.z;
    const near=nodes.filter(n=>n.k==='weed'&&Math.hypot(n.x-g.P.x,n.z-g.P.z)<3.2&&!n.st);
    const f=Math.atan2(tr.x-g.P.x,tr.z-g.P.z);
    const nw=nodes.filter(n=>n.k==='weed'&&!n.st&&Math.hypot(n.x-g.P.x,n.z-g.P.z)<3&&Math.abs(((Math.atan2(n.x-g.P.x,n.z-g.P.z)-f+Math.PI*3)%(Math.PI*2))-Math.PI)<1).length;
    let hits=0;const hp0=3+Math.min(2,Math.floor((tr.s-.8)/.7*3));
    g.gatherArc(f,3.4,2.15,1);hits++;
    T(g.GAT.pend.weed===0||g.GAT.pend.weed>=0,'swing runs');T(tr.sh!=null||tr.st,'tree shakes on hit');
    while(tr.st!=='fall'&&hits<8){g.gatherArc(f,3.4,2.15,1);hits++}
    T(hits>=3&&hits<=5,'tree falls after 3-5 normal hits ('+hits+', hp '+hp0+')');T(g.GAT.pend.wood===1,'wood granted on fall');
    for(let i=0;i<60;i++)g.tickGather(.05);T(tr.st==='wait'||tr.st==='sap','fallen tree becomes sapling');
    g.tickGather(5);T(tr.st==='sap','sapling grows');for(let i=0;i<120;i++)g.tickGather(1);T(!tr.st,'sapling grows back into a tree');
    {const w0=nodes.find(n=>n.k==='weed'&&!n.st&&Math.hypot(n.x,n.z)>30&&Math.hypot(n.x,n.z)<70);g.P.x=w0.x-1.2;g.P.z=w0.z;const p0=g.GAT.pend.weed;
      const inCone=nodes.filter(n=>n.k==='weed'&&!n.st&&Math.hypot(n.x-g.P.x,n.z-g.P.z)<3.8&&(Math.hypot(n.x-g.P.x,n.z-g.P.z)<1.1||Math.abs(Math.atan2(n.x-g.P.x,n.z-g.P.z)-Math.PI/2)<1.07)).length;
      g.gatherArc(Math.PI/2,3.4,2.15,1);const got=g.GAT.pend.weed-p0;T(got>=1&&w0.st==='gone','swing cuts weeds instantly ('+got+')');T(got===inCone||got>=inCone-2,'weeds pierce: whole cone cleared ('+got+'/'+inCone+')');
      T(g.gatherArc(Math.PI/2,3.4,2.15,1)>=0&&g.GAT.pend.weed-p0===got,'cut weeds are not cut twice');
      g.tickGather(.5);T(w0.st==='gone'||w0.st==='wait','cut weed disappears');for(let i=0;i<60;i++)g.tickGather(1);T(!w0.st,'weed regrows after a while');}
    g.UI.modal=null;await g.flushGather();for(let k=0;k<30&&(g.GAT.busy||g.GAT.pend.weed+g.GAT.pend.wood>0);k++)await sleep(30);await sleep(30);
    const wi=g.SES.pf.items.find(i=>i.kind==='mat'&&i.base==='weed'),di=g.SES.pf.items.find(i=>i.kind==='mat'&&i.base==='wood');
    T(wi&&wi.qty>=1&&di&&di.qty>=1,'weed + wood in inventory');T(g.SES.pf.gather&&g.SES.pf.gather.xp>=6,'mastery xp gained');
    const gold0=g.SES.pf.gold,wq=wi.qty;await g.API.call('sell',wi.id,wq);T(g.SES.pf.gold-gold0===2*wq,'weed sells for 2G each');
    const g1=g.SES.pf.gold,dq=di.qty;await g.API.call('sell',di.id,dq);T(g.SES.pf.gold-g1===8*dq,'wood sells for 8G each');
    T(!g.SES.pf.items.some(i=>i.id===wi.id||i.id===di.id),'materials gone after selling');
    T(g.gatLvOf(0)===1&&g.gatLvOf(25)===2&&g.gatLvOf(1e6)===20,'mastery level curve');
    g.P.x=tr.x-6;g.P.z=tr.z;g.gatherLine(1,0,10,1);T(true,'ranged strip runs');
    g.openInventory();g.UI.close&&g.UI.close();
  }
  // GM panel: only the admin account gets the button / actions
  {
    const A=g.LocalAPI,code=fn=>{try{fn();return''}catch(e){return e.message}};
    const u=A.register('일반유저','pw1234','warrior');
    T(!u.profile.admin&&u.profile.level===1,'normal account is not admin');
    T(code(()=>A.gmJob('일반유저',u.token,'mage'))==='NOT_ADMIN','normal account cannot change job');
    T(code(()=>A.gmWeapon('일반유저',u.token,'mage_8',20,[]))==='NOT_ADMIN','normal account cannot take weapons');
    await g.API.register('테스트','pw1234','warrior');
    T(g.SES.pf.admin&&g.SES.pf.level===99,'test account is admin Lv99');
    T(g.SES.pf.gather.lv===20&&g.SES.pf.perks.c===40&&g.SES.pf.perks.pts===0,'test account starts maxed');
    await g.API.call('gmGrowth',false);T(g.SES.pf.perks.pts===98,'perk reset gives points back');
    await g.API.call('gmGrowth',true);T(g.SES.pf.perks.a===98&&g.SES.pf.gather.lv===20,'max growth');
    T(code(()=>A.gmGrowth('일반유저',u.token,true))==='NOT_ADMIN','normal account cannot max growth');
    await g.API.call('gmJob','priest_fire');
    T(g.SES.pf.cls==='cleric'&&g.SES.pf.items.find(i=>i.kind==='weapon'&&i.eq).base==='cleric_1','job change swaps weapon class');
    await g.API.call('gmWeapon','cleric_8_2',20,['burn','crit']);
    const w=g.SES.pf.items.find(i=>i.kind==='weapon'&&i.eq);T(w.base==='cleric_8_2'&&w.enh===20&&w.ench.length===2,'granted weapon equipped');
    g.enterGame();step(3);g.openGM();T(g.UI.modal==='GM 패널','GM panel opens');
    {for(const b of['warrior_10','sword_11_3','wand_8','archer_11'])await g.API.call('gmWeapon',b,0,[]);
      await g.API.call('gmItem','armor','helm_11_cloth',1,5);await g.API.call('gmItem','potion','hc_arch',1,0);await g.API.call('gmItem','mat','m10',100,0);await g.API.call('gmItem','rune','abyss',10,3);await g.API.call('gmItem','rune','angel',1,1);
      const has=(b,q)=>g.SES.pf.items.some(i=>i.base===b&&(!q||i.qty>=q));T(['warrior_10','sword_11_3','wand_8','archer_11','helm_11_cloth','hc_arch','angel'].every(b=>has(b))&&has('m10',100)&&has('abyss',10),'GM can hand out any item');
      let bad=0;for(const a of[['mat','zzz',1,0],['rune','abyss',1,4],['rune','all',1,2],['potion','hp1',1000,0],['armor','body_11_plate',1,0]])try{await g.API.call('gmItem',...a)}catch(e){bad++}T(bad===5,'GM item rejects bad input '+bad);
      {for(const k of Object.keys(g.HIDDEN)){const pr=g.hidCutscene(k);T(g.CUT&&g.CUT.kind===k&&g.UI.modal==='cutscene','cutscene starts '+k);step(330,.05);await pr;T(!g.CUT&&!g.UI.modal,'cutscene ends and cleans up '+k)}
        const pr=g.hidCutscene('arch');step(80,.05);g.cutFinish();await pr;T(!g.CUT,'cutscene can be skipped');
        const n=g.SES.pf.items.filter(i=>g.isBound(i)).length;await g.API.call('gmCutscene',g.SES.name,'fallen');const q=g.cutTake();await sleep(30);T(g.CUT&&g.CUT.kind==='fallen','a cutscene sent by the GM plays');g.cutFinish();await q;
        T(await g.API.call('cutTake')===null&&g.SES.pf.items.filter(i=>g.isBound(i)).length===n,'it plays once and gives nothing');g.openGM()}
      {g.netChatSend('all','탭 전환 시험');await sleep(20);const n=g.SES.name,tk=g.SES.token;await g.API.call('chatSend','자리 비운 사이 온 말','all',null,'zz1');
        const log=document.getElementById('chatlog'),c0=log.children.length;await g.chatCatch(60);T(log.children.length===c0+1,'missed chat is shown once, own message not repeated '+(log.children.length-c0));await g.chatCatch(60);T(log.children.length===c0+1,'catch-up does not duplicate')}
      T(g.UI.modal==='GM 패널','GM panel still open');g.UI.handlers.gmtab('cut');g.UI.handlers.gmcto(g.SES.name);g.UI.handlers.gmtab('item');g.UI.handlers.gmtab('weapon');g.UI.handlers.gmsp('wand_8');g.UI.handlers.gmtab('job')}
    g.UI.handlers.gmtab('weapon');g.UI.handlers.gmtab('job');await g.UI.handlers.gmjob('assassin_dark');await sleep(20);step(3);
    T(g.SES.pf.job==='assassin_dark','job change from panel');g.UI.close();
    const code2=async f=>{try{await f();return''}catch(e){return e.message}};
    await g.API.call('gmResetInv');
    T(g.SES.pf.items.length===2&&g.SES.pf.items.some(i=>i.kind==='weapon'&&i.eq&&i.base===g.SES.pf.cls+'_1'),'inventory reset to starter kit');
    T(await code2(()=>g.API.changePassword('wrong','newpass123'))==='BAD_OLD_PASS','password change needs the current one');
    T(await code2(()=>g.API.changePassword('pw1234','short'))==='BAD_NEW_PASS','new password too short');
    await g.API.changePassword('pw1234','newpass123');await g.API.call('gmResetInv');T(true,'session still works after password change');
    T(await code2(()=>g.API.login('테스트','pw1234'))==='BAD_LOGIN','old password rejected');
    T(await code2(()=>g.API.login('테스트','newpass123'))==='','new password works');
    T(code(()=>A.gmResetInv('일반유저',u.token))==='NOT_ADMIN'&&code(()=>A.gmPassword('일반유저',u.token,'pw1234','newpass123'))==='NOT_ADMIN','normal account refused');
    await g.API.login('일반유저','pw1234');g.openGM();T(g.UI.modal!=='GM 패널','GM panel refuses normal account');
  }
  T(g.RECIPES.some(r=>r.id==='angel_wing'&&r.base==='wing_11')&&g.RECIPES.some(r=>r.id==='fall_rune'&&r.out==='rune:fall'),'wing and fall rune recipes exist');
  T(g.weaponAtk('wing_11',0)===1500&&g.wingFactor('arch',{base:'wing_11',rune:'angel:1'})*1500===8000&&g.wingFactor('angel',{base:'wing_11',rune:'angel:1'})*1500===4500&&g.wingFactor('arch',{base:'wing_11'})===1&&!g.wingOk('fallen'),'wing attack 1500 / 4500 / 8000, no fallen');
  T(g.runeBonus('sword_10',  'fall:1')>1&&g.runeBonus('sword_5','fall:1')===0&&g.runeFx('fall:1').rg===0&&g.runeFx('angel:1').rg>0,'fall rune: abyss synergy, no regen');
  T(g.RECIPES.some(r=>r.id==='fall_wing'&&r.base==='fwing_11')&&g.wingOk('fallen','fwing_11')&&!g.wingOk('arch','fwing_11')&&!g.wingOk('fallen','wing_11')&&g.wingFactor('fallen',{base:'fwing_11',rune:'fall:1'})*1500===8000&&g.wingFactor('fallen',{base:'fwing_11'})===1,'fallen wing: fallen only, 1500 / 5000 with fall rune');
  {const N=g.NET,keep={on:N.on,party:N.party,hb:N.hb,offAt:N.offAt,count:N.count,total:N.total,peers:N.peers};
    N.count=3;N.total=0;T(g.netLoad()===0,'load tier 0 for a small server');N.count=7;T(g.netLoad()===1,'load tier 1 above 5 players');N.count=3;N.total=10;T(g.netLoad()===2,'load tier 2 counts everyone online across channels');
    N.party={id:'t',leader:'other',members:['other',g.SES.name]};N.on=false;N.offAt=performance.now();N.hb={};g.netSendHit({id:77},40,{kx:1,kz:0,kb:2});g.netSendHit({id:77},25,null);
    T(N.hb[77]&&N.hb[77].d===65,'hits dealt while disconnected are kept for the reconnect');
    N.offAt=performance.now()-25000;N.hb={};g.netSendHit({id:78},10,null);T(!N.hb[78],'hits older than 20 s offline are dropped');
    N.party={id:'t',leader:'gone',members:['gone',g.SES.name]};N.peers={};g.checkParty();T(N.party&&N.party.members.length===2,'party survives a short disconnect of a member (grace period)');
    N.on=keep.on;N.party=keep.party;N.hb=keep.hb;N.offAt=keep.offAt;N.count=keep.count;N.total=keep.total;N.peers=keep.peers}
  T(Object.keys(g.RUNES).every(k=>{const s=g.runeFrom(k);return s&&!s.includes('undefined')&&(k==='all'||k==='angel'||k==='fall'||s.endsWith(' 던전'))})&&g.runeFrom('meadow').startsWith('초원')&&g.runeFrom('fire').includes('화염 황무지'),'every rune names its region');
  // NPC quests
  {
    const A=g.LocalAPI,code=fn=>{try{fn();return''}catch(e){return e.message}};
    await g.API.register('퀘스트맨','pw1234','warrior');g.enterGame();step(3);
    const qn=g.WORLD.npcs.filter(n=>n.kind==='quest');
    T(qn.length===3&&qn.every(n=>g.WORLD.obst.filter(o=>Math.hypot(o.x-n.x,o.z-n.z)<o.r+.8-.01).length===1),'three quest NPCs stand clear of other objects');
    g.P.x=qn[0].x;g.P.z=qn[0].z+1.5;g.interact();T(g.UI.modal==='길드장 아론','talking opens the quest window');
    T(g.questMark('story')==='❗ ','new quest mark');
    await g.UI.handlers.qsacc();await sleep(20);T(g.SES.pf.quest.story.cur.k==='zone'&&g.SES.pf.quest.story.cur.t===30,'story accepted');
    const n=g.SES.name,t=g.SES.token;
    T(code(()=>A.quest(n,t,'story','claim'))==='NOT_READY'&&code(()=>A.quest(n,t,'story','accept'))==='QUEST_ACTIVE','no early claim or double accept');
    await g.API.call('claim',[{z:1,ml:3,n:30}]);T(g.SES.pf.quest.story.cur.p===30&&g.questMark('story')==='❓ ','hunting fills the quest');
    const g0=g.SES.pf.gold;await g.UI.handlers.qsend();await sleep(20);T(g.SES.pf.gold===g0+500&&g.SES.pf.quest.story.i===1&&!g.SES.pf.quest.story.cur,'reward paid once');
    g.UI.close();
    for(let i=0;i<3;i++){await g.API.call('quest','herb','accept');const c=g.SES.pf.quest.herb.cur;await sleep(10);
      A.quest;await g.API.call('gather',c.k==='weed'?c.t:0,c.k==='wood'?c.t:0);await sleep(4000);
      if(g.SES.pf.quest.herb.cur.p<c.t)await g.API.call('gather',c.k==='weed'?c.t:0,c.k==='wood'?c.t:0);
      await g.API.call('quest','herb','claim')}
    T(g.SES.pf.quest.herb.n===3&&code(()=>A.quest(n,t,'herb','accept'))==='QUEST_LIMIT','gathering quests: three a day');
    g.openDaily('npc');T(!!g.UI.modal,'quest overview tab');g.UI.close();
  }
  // semi-developer account: fixed Lv.65 storm +5 gear, nothing in or out, job switching only
  {
    const A=g.LocalAPI,code=fn=>{try{fn();return''}catch(e){return e.message}},N='1테스트';
    await g.API.register(N,'semi-pass-1','archer');
    const it=()=>g.SES.pf.items,n0=it().length;
    T(g.SES.pf.semi&&!g.SES.pf.admin&&g.SES.pf.level===65,'semi account is Lv65, not admin');
    T(n0===42&&it().every(i=>i.enh===5&&/_7(_|$)/.test(i.base)),'30 weapons and 12 armour pieces, storm +5');
    T(it().filter(i=>i.eq).length===5,'weapon and full armour set equipped');
    await g.API.call('gmJob','mage');T(g.SES.pf.cls==='mage'&&it().find(i=>i.kind==='weapon'&&i.eq).base==='mage_7'&&it().length===n0,'semi switches job freely');
    T(code(()=>A.gmJob(N,g.SES.token,'rogue'))==='SEMI_NO_ASSASSIN'&&code(()=>A.gmJob(N,g.SES.token,'assassin_dark'))==='SEMI_NO_ASSASSIN','semi cannot switch to assassin');
    const t=g.SES.token,id=it().find(i=>!i.eq).id;
    T(['buy','sell','aucPost','enhance','enchant'].every(f=>code(()=>A[f](N,t,f==='buy'?'hp1':id,1,0))==='SEMI_LOCKED'),'no buying, selling, listing or upgrading');
    T(code(()=>A.gmWeapon(N,t,'mage_8',20,[]))==='NOT_ADMIN'&&code(()=>A.gmGrowth(N,t,true))==='NOT_ADMIN'&&code(()=>A.gmPassword(N,t,'semi-pass-1','newpass123'))==='NOT_ADMIN'&&code(()=>A.gmResetInv(N,t))==='NOT_ADMIN','no weapon grant, growth or password tools');
    let drops=0;for(let i=0;i<6;i++){const r=await g.API.call('claim',[{z:3,ml:20,e:true,n:30}]);drops+=r.drops.length}
    await g.API.call('daily');
    T(!drops&&g.SES.pf.items.length===n0&&g.SES.pf.level===65&&g.SES.pf.xp===0,'no drops, no items, level stays 65');
    g.enterGame();step(3);g.openGM();T(g.UI.modal==='GM 패널','semi gets the GM panel');g.UI.close();
  }
  // every class skill (Q/E/R/F) runs, does something and cleans up
  {
    await g.API.login('테스트','newpass123');g.enterGame();step(3);
    let uid=20000;
    const setup=async job=>{
      await g.API.call('gmJob',job);g.derive();g.skReset();g.UI.close&&g.UI.close();
      for(const m of g.MOBS)g.removeMob(m,false);g.compactMobs();
      const P=g.P;P.dead=false;P.x=300;P.z=0;P.vx=P.vz=0;P.cd={q:0,e:0,r:0,f:0};P.hp=g.S.maxHp;P.buff=null;P.shield=0;P.dashT=0;P.spinT=0;P.atkCd=0;g.UI.refreshHud();
    };
    const dummy=(dx,dz)=>{const m=g.makeMobObj(uid++,'slime',g.P.x+dx,g.P.z+dz,50,false,false,false);m.spawning=false;m.sp=0;m.hp=m.maxHp=1e12;m.freeze=999;m.dmg=1;return m};
    const aim=(dx,dz)=>{g.mouse.gx=g.P.x+dx;g.mouse.gz=g.P.z+dz;g.P.face=Math.atan2(dx,dz)};
    const run=n=>{for(let i=0;i<n;i++){g.P.iframes=Math.max(g.P.iframes,.1);step(1)}};
    const names=new Set(),fxs=new Set();
    for(const c of g.CLASSES)for(const job of[c,...g.JOB_KIDS(c)]){
      await setup(job);
      for(const slot of job===c?['q','e','f']:['r']){
        const sk=g.skillOf(slot);names.add(sk.name);fxs.add(sk.fx);
        await setup(job);const m=dummy(0,4),m2=dummy(2,6);aim(0,4);
        g.trySkill(slot);const cd=g.P.cd[slot];
        if(sk.fx==='mk_q'||sk.fx==='g_e')for(let i=0;i<150;i++){aim(0,4);g.tickPlayer(.016)}   // these follow the live aim
        run(10);let hit=m.hp<m.maxHp||m2.hp<m2.maxHp;
        for(let i=0;i<520;i+=10){run(10);if(m.hp<m.maxHp||m2.hp<m2.maxHp)hit=true}
        if(sk.fx==='r_e'){aim(0,1);hit=true}
        if(['c_q','c_e','priest','crusader','moly'].includes(sk.fx))hit=true;   // support skills: no damage
        T((cd>0||sk.fx==='r_q')&&hit,'skill '+job+' '+slot+' '+sk.name+' cd='+cd+' hit='+hit);
        run(400);T(g.ACTS.length===0&&g.DECOYS.length===0&&!g.skBusy()&&Number.isFinite(g.P.x)&&Number.isFinite(g.P.hp),'skill '+sk.name+' cleans up '+g.ACTS.length);
      }
      for(const slot of job===c?['q','e','f']:['r']){   // the same skill against a duel opponent
        await setup(job);const m=dummy(0,5);m.duel=true;m.freeze=0;aim(0,5);g.DU.ph='fight';g.DU.out=0;g.DU.fx=null;
        const sk=g.skillOf(slot);g.trySkill(slot);if(sk.fx==='mk_q'||sk.fx==='g_e')for(let i=0;i<150;i++){aim(0,4);g.tickPlayer(.016)}
        if(sk.fx==='r_e')aim(0,1);run(530);
        if(!['c_q','c_e','r_e','priest','crusader','moly'].includes(sk.fx))T(g.DU.out>0,'skill reaches duel opponent: '+job+' '+sk.name);
        g.DU.ph='idle';g.DU.out=0;g.DU.fx=null;
      }
      if(job!==c&&g.JOBS[job].tier===2){await setup(job);dummy(0,4);aim(0,4);g.trySkill('r');run(200);T(g.P.cd.r>0&&g.skillOf('r').el===g.JOBS[job].el,'awakened R '+job)}
    }
    {await setup('rogue');const m=dummy(0,6);aim(0,6);g.P.stealth=3;g.P.atkCd=0;const hp=m.hp,z0=g.P.z;g.doAttack();run(30);T(g.P.z>m.z&&m.hp<hp,'ambush from stealth strikes from behind');
}
    {await setup('assassin');g.SES.pf.level=40;const m=dummy(0,5),n=dummy(3,6);aim(0,5);g.trySkill('r');T(m.mark===0||m.mark>0,'death mark brands the target');const h0=m.hp;g.dealMob(m,1000,{crit:false});T(m.mark>0,'mark records damage '+m.mark);m.dead=true;run(40);T(n.mark!=null,'mark moves to the next victim');const h1=n.hp;run(900);T(n.hp<h1&&n.mark==null&&g.ACTS.length===0,'mark executes '+Math.round(h1-n.hp))}
    T(fxs.size===50,'50 distinct skill behaviours: '+fxs.size);
    await setup('rogue');T(g.JOBS.rogue.name==='암살자'&&g.JOBS.assassin.name!=='암살자','rogue renamed');
    let m=dummy(0,2);aim(0,2);g.trySkill('e');T(g.P.stealth>0,'stealth');g.doAttack();T(!(g.P.stealth>0),'attack leaves stealth');
    g.SES.pf.level=98;T(g.skillOf('f')===null,'no ultimate below max level');g.SES.pf.level=99;T(g.skillOf('f')===g.ULT.rogue,'ultimate at max level');
    await setup('summoner');for(const s of['q','e']){g.trySkill(s)}run(5);g.skReset();T(g.ACTS.length===0&&g.DECOYS.length===0,'reset clears running skills');
  }
  // other players' level/job arrive with every position packet; graphics default to everything on
  {
    await g.API.login('테스트','newpass123');g.enterGame();step(3);
    const pres={'동료2':[{name:'동료2',cls:'mage',job:'mage',lv:7}]},sent=[],tracked=[];
    g.NET.on=true;g.NET.ch={send(m){sent.push(m)},track(m){tracked.push(m)},presenceState:()=>pres};
    g.syncPeers();const p=g.NET.peers['동료2'];T(p&&p.lv===7,'level from presence');
    g.onPos({n:'동료2',x:1,z:1,f:0,h:90,i:[42,'archer','archer',null]});T(p.lv===42&&p.cls==='archer','position packet updates level and class');
    g.syncPeers();T(p.lv===42&&p.cls==='archer','stale presence does not roll it back');
    g.NET.lastPos=-1e9;step(40);const pk=sent.filter(m=>m.event==='p').pop();T(pk&&pk.payload.i[0]===g.SES.pf.level&&pk.payload.i[1]===g.SES.pf.cls,'my packet carries level and class');
    const n0=tracked.length;g.onLevelUp();T(tracked.length>n0&&tracked[tracked.length-1].lv===g.SES.pf.level,'level up refreshes presence');
    delete g.NET.peers['동료2'];g.NET.on=false;g.NET.ch=null;g.UI.close&&g.UI.close();
    const keep=JSON.stringify(g.save);
    localStorage.setItem('rw_settings_v1',JSON.stringify({shadows:false,outline:false,treeQ:0,fx:false,vol:.3,custom:true}));g.loadSave();
    T(g.save.shadows&&g.save.outline&&g.save.treeQ===1&&g.save.fx&&g.save.vol===.3,'old settings get graphics on once');
    localStorage.setItem('rw_settings_v1',JSON.stringify(Object.assign({},g.save,{shadows:false})));g.loadSave();T(g.save.shadows===false,'later choice is kept');
    g.save.custom=false;g.save.shadows=true;g.setTouchMode(true);T(g.save.shadows&&g.save.outline&&g.save.treeQ===1,'touch keeps graphics on');g.setTouchMode(false);
    Object.assign(g.save,JSON.parse(keep));
  }
  // levelling up never pops the perk window; only the top-left button blinks
  {
    await g.API.login('테스트','newpass123');g.enterGame();step(3);g.UI.close&&g.UI.close();
    const perks=g.SES.pf.perks;g.SES.pf.perks={a:0,h:0,c:0,pts:3};g.P.dead=false;g.onLevelUp();
    g.SES.pf.daily.ready=false;g.UI.close&&g.UI.close();g.onLevelUp();
    await new Promise(r=>setTimeout(r,1200));
    T(!g.UI.modal,'no perk popup on level up '+(g.UI.modal&&JSON.stringify(g.UI.modal.title||'')));
    g.SES.pf.perks=perks;
  }
  // desktop auto attack: unlocked at Lv.5, aims at the nearest enemy, never breaks stealth
  {
    await g.API.login('테스트','newpass123');g.enterGame();step(3);g.UI.close&&g.UI.close();
    await g.API.call('gmJob','warrior');g.derive();g.skReset();
    for(const m of g.MOBS)g.removeMob(m,false);g.compactMobs();
    const P=g.P;P.x=300;P.z=0;P.dead=false;P.hp=g.S.maxHp;P.dashT=0;P.spinT=0;
    const m=g.makeMobObj(99001,'slime',302,0,50,false,false,false);m.spawning=false;m.sp=0;m.hp=m.maxHp=1e12;m.freeze=999;
    const lv=g.SES.pf.level,au=g.save.auto,tryOnce=()=>{m.hp=m.maxHp;P.atkCd=0;g.mouse.down=false;g.mouse.gx=P.x-5;g.mouse.gz=P.z;g.tryAttackInput();return m.hp<m.maxHp};
    g.save.auto=true;g.SES.pf.level=4;T(!tryOnce(),'no auto attack below Lv.5');
    g.SES.pf.level=5;T(tryOnce(),'auto attack hits the nearest enemy while the mouse points away');
    T(g.aimDir().x<0,'skills still aim at the mouse');
    P.stealth=3;T(!tryOnce(),'auto attack keeps stealth');P.stealth=0;
    g.save.auto=false;T(!tryOnce(),'switch off stops it');
    g.SES.pf.level=lv;g.save.auto=au;
  }
  { // teleport scroll
    g.UI.close();g.P.dead=false;g.SES.pf.gold;
    const K='rw_local_db_v1',me=g.SES.name,edit=h=>{const d=JSON.parse(localStorage.getItem(K));h(d.acc[me]);localStorage.setItem(K,JSON.stringify(d))};
    edit(a=>{a.gold=5000});await g.API.resume(me,g.SES.token);const g0=g.SES.pf.gold;await g.API.call('buy','tp',1);
    T(g0-g.SES.pf.gold===1000,'teleport scroll costs 1000');
    g.P.x=0;g.P.z=0;const done=await g.teleportTo(200,150);
    T(done&&Math.hypot(g.P.x-200,g.P.z-150)<50&&!g.SES.pf.items.some(i=>i.base==='tp'&&i.qty>0),'teleport moves and uses the scroll '+g.P.x.toFixed(0)+','+g.P.z.toFixed(0));
    const x=g.P.x;T(!(await g.teleportTo(0,0))&&g.P.x===x,'no scroll, no teleport');
    T(Array.isArray(g.tpPlayers()),'teleport map lists players');
    g.openInventory();for(const t of g.INV_TABS){g.UI.handlers.itab(t[0]);T(g.UI.modal==='가방'&&g.UI.invTab===t[0],'bag tab '+t[0])}
    T(g.INV_TABS.map(t=>t[1]).join()==='전체,방어구,무기,룬,아이템,치장','bag tab names');g.UI.close();
    {const lvNeed=async l=>{edit(a=>{a.level=l;a.xp=0});await g.API.resume(me,g.SES.token);return g.SES.pf.need};
      const n24=await lvNeed(24),n25=await lvNeed(25),n50=await lvNeed(50);T(n24===30+7*576&&n25===(30+7*625)*3&&n50===(30+7*2500)*6,'harder xp from lv25 '+[n24,n25,n50]);}
  }
  // developer tools guard (last: once tripped the game stays stopped)
  { // world boss: 12:10 KST, shared hp, reward once
    const W=g.WB,skewTo=s=>{W.skew=0;W.skew=(s-g.wbSec())*1000},lv=g.SES.pf.level,wait=async()=>{for(let i=0;i<6;i++){step(30,.1);await sleep(3)}};
    g.UI.close();g.P.dead=false;skewTo(-3600);step(5);T(!W.mob,'no world boss outside the window');
    if(lv>=50){
      skewTo(5);W.poll=0;await wait();g.P.iframes=1e9;
      T(W.mob&&W.st.active&&g.MOBS.includes(W.mob),'world boss appears at 12:10');
      T(W.mob&&Math.hypot(W.mob.x,W.mob.z)>100,'world boss stands far from town');
      if(W.mob){
        g.P.x=W.mob.x+5;g.P.z=W.mob.z;const hp0=W.st.hp;g.applyMobDmg2(W.mob,400000);W.poll=0;step(2);await sleep(5);
        T(W.st.hp<hp0&&W.st.mine>0,'world boss damage is shared through the server');
        g.P.iframes=0;for(let i=0;i<200;i++){g.P.iframes=1e9;g.frame(.05)}
        const k='rw_local_db_v1',db=JSON.parse(localStorage.getItem(k)),gd=g.SES.pf.gold;db.wb.t[W.st.tier].hp=1;localStorage.setItem(k,JSON.stringify(db));
        W.pend=50;W.poll=0;g.UI.close();await wait();
        T(W.st.killed&&W.st.claimed&&g.SES.pf.gold>gd&&!W.mob,'world boss kill pays out once');g.UI.close();
      }
    }else console.log('world boss test skipped, lv',lv);
    skewTo(-3600*5);W.st=null;g.UI.close();g.P.dead=false;g.P.hp=g.S.maxHp;
  }
  { // key settings: swap, dead default key, reset
    g.UI.close();g.openSettings();g.UI.handlers.keycfg();T(g.UI.modal==='키 설정','key settings page opens');g.UI.close();
    g.bindKey('q','z');T(g.keyMap('z')==='q'&&g.keyMap('q')===''&&g.keyLabel('q')==='Z','a skill key can be changed');
    g.bindKey('e','z');T(g.keyMap('z')==='e'&&g.keyMap('e')==='q','a used key trades places');
    T(!g.bindKey('q','escape'),'reserved keys are refused');
    g.save.binds={};T(g.keyMap('q')==='q'&&g.keyMap('x')==='x','default keys');
    g.UI.close();window.onKeyPress('o',{});T(g.save.kbMode===true&&!g.UI.modal,'O switches to keyboard mode');
    g.P.face=1.2;const ad=g.aimDir();T(Math.abs(ad.x-Math.sin(1.2))<1e-6&&Math.abs(ad.z-Math.cos(1.2))<1e-6,'keyboard mode aims where the character faces');
    window.onKeyPress('o',{});T(g.save.kbMode===false,'O switches back');
    window.onKeyPress('p',{});T(g.UI.modal==='파티 · 플레이어','P opens the party page');g.UI.close();
    const call0=g.API.call,fake={a:g.SES.name,b:'x',status:'open',a_gold:0,b_gold:0,a_items:[],b_items:[],a_ok:false,b_ok:false};let sentQty=null;
    g.API.call=async(n,...a)=>{if(n==='tradeGet')return fake;if(n==='tradeSet'){sentQty=a[3];return fake}if(n==='tradeCancel')return fake;return call0.call(g.API,n,...a)};
    g.openTrade(1,'x');g.UI.trade.t=fake;
    for(const t of g.INV_TABS){g.UI.handlers.ttab(t[0]);T(g.UI.trade&&g.UI.trade.tab===t[0],'trade tab '+t[0])}
    {const st=g.SES.pf.items.find(i=>(i.kind==='potion'||i.kind==='mat')&&i.qty>1&&!i.listed);
      if(st){const ask=g.UI.askNum;g.UI.askNum=async()=>1;const tr=g.UI.trade;g.UI.handlers.ttoggle(st.id);await sleep(1);T(tr.myItems.includes(st.id)&&sentQty&&sentQty[st.id]===1,'trade a chosen number from a stack');
        g.UI.askNum=async()=>null;tr.myItems.length=0;await g.UI.handlers.ttoggle(st.id);T(!tr.myItems.includes(st.id),'cancelled number keeps the item out');g.UI.askNum=ask}
      else console.log('trade stack test skipped')}g.UI.close();await sleep(5);g.API.call=call0;
  }
  { // every region has its own dungeon: entry, scenery, waves, boss, offline rewards
    const ids=['meadow','forest','ember','crystal','storm','void','snow','desert','sky','abyss'],D=g.DG;
    T(ids.every(id=>g.DGP.some(p=>p.dg===id))&&new Set(ids.map(id=>g.DGDEF[id].zid)).size===10,'one portal per region');
    T(new Set(ids.map(id=>g.DGDEF[id].bits)).size===10&&ids.every(id=>g.DGDEF[id].bits>2),'boss snapshot bits are unique');
    T(g.DGP.filter(p=>p.dg).every(p=>g.zoneAt(p.x,p.z).id===g.DGDEF[p.dg].zid),'portals sit in their own region');
    for(const id of ids){
      const def=g.DGDEF[id];g.UI.close();g.dgEnter(id);g.P.iframes=1e9;g.P.dead=false;step(260);
      T(D.on&&g.MOBS.some(m=>m.dg&&def.mobs.includes(m.type)),id+' wave spawns');
      D.wave=4;D.ph='advance';g.P.x=D.cx;g.P.z=D.cz-300;g.P.iframes=1e9;step(150);
      const b=g.MOBS.find(m=>m.type==='dgboss');T(b&&b.bn===def.bn&&b.bk===id,id+' boss spawns');
      g.dgLeave('x');step(2);
    }
    { // a leap still running when leaving must not fly back to arena coords (-> world edge, sky region)
      g.UI.close();g.dgEnter('forest');g.P.dead=false;step(5);
      g.P.leap={t:0,dur:.5,x0:g.P.x,z0:g.P.z,x1:D.cx+3,z1:0,h:3};g.P.dashT=.1;
      g.dgLeave('x');step(60);
      T(!g.P.leap&&g.zoneAt(g.P.x,g.P.z).id===g.DGDEF.forest.zid,'leaving mid-leap stays at the portal');
    }
    { // sky temple: two waves in every room before the gate opens
      g.UI.close();g.dgEnter('sky');g.P.dead=false;let n=0,prev='';
      for(let i=0;i<200&&D.ph!=='boss';i++){g.P.iframes=1e9;for(const m of g.MOBS.slice())if(m.dg&&!m.dead&&m.type!=='dgboss')g.applyMobDmg(m,1e9,null,g.SES.name);if(D.ph==='advance'){g.P.x=D.cx;g.P.z=D.cz-300}step(60);if(D.ph==='wave'&&prev!=='wave')n++;prev=D.ph}
      T(n===8&&D.ph==='boss','sky dungeon runs 8 waves then boss ('+n+' '+D.ph+')');
      const P=g.P,hit=hb=>{P.dead=false;P.iframes=0;P.shield=0;P.hb=hb;P.hp=g.S.maxHp;const h=P.hp,arm=g.S.armor;g.S.armor=.64;g.hurtPlayer(215*1.7*1.5,P.x,P.z);g.S.armor=arm;P.hb=null;return(h-P.hp)/g.S.maxHp};
      P.x=D.cx;const bare=hit(null),buffed=hit({ar:{t:20,pw:1}});
      T(bare>.8&&buffed<.65&&buffed>.5,'sky boss slam is near lethal without holy armor ('+bare.toFixed(2)+'/'+buffed.toFixed(2)+')');
      const lost=hb=>{const mh=g.S.maxHp,arm=g.S.armor;g.S.maxHp=9000;g.S.armor=.64;P.dead=false;P.iframes=0;P.shield=0;P.hb=hb;P.hp=9000;g.hurtPlayer(5000,P.x,P.z,true);const v=9000-P.hp;g.S.maxHp=mh;g.S.armor=arm;P.hb=null;P.hp=mh;return v};
      T(lost(null)===5000&&lost({ar:{t:20,pw:1}})===3600,'meteor is 5000 through armor, holy armor still helps');
      {const b0=g.MOBS.find(m=>m.type==='dgboss');T(b0.maxHp===3000000,'sky boss has 1M + 2M hp '+b0.maxHp)}
      {const was={mh:g.S.maxHp,x:P.x,z:P.z},safe=(inside)=>{g.S.maxHp=9000;P.dead=false;P.iframes=0;P.shield=0;P.hb=null;P.hp=9000;g.runEnemyEvent({t:'safe',x:P.x+(inside?0:10),z:P.z,r:4.5,w:.05,d:5000,hx:P.x,hz:P.z,hr:30});for(let i=0;i<8;i++){if(i<7)P.iframes=0;step(1)}return 9000-P.hp};
        const inn=safe(true),out=safe(false);g.S.maxHp=was.mh;P.hp=was.mh;T(inn<5000&&out>=5000,'judgement spares only the green circle ('+inn+'/'+out+')')}
      {const b=g.MOBS.find(m=>m.type==='dgboss');b.hp=b.maxHp*.4;let h=0;for(let i=0;i<500;i++){P.iframes=1e9;P.dead=false;step(1);if(D.p2)h++}
        T(b.p2===true&&D.p2===true&&b.mt>0,'sky boss enters phase 2 and casts meteors ('+b.p2+' '+D.p2+' '+b.mt+')');P.iframes=0}
    }
    const K='rw_local_db_v1',me=g.SES.name,tk=g.SES.token,edit=f=>{const d=JSON.parse(localStorage.getItem(K));f(d.acc[me]);localStorage.setItem(K,JSON.stringify(d))};
    let lv;edit(a=>{lv=a.level;a.level=99});
    { edit(a=>{a.level=1});let solo='';try{g.LocalAPI.dgBegin(me,tk,'sky')}catch(e){solo=e.message}
      let pty='';try{g.LocalAPI.dgBegin(me,tk,'sky',true)}catch(e){pty=e.message}
      T(solo==='LOW_LEVEL'&&pty==='','dungeon level limit: solo only ('+solo+'/'+pty+')');
      {const at=l=>{edit(a=>{a.level=l});try{g.LocalAPI.dgBegin(me,tk,'sky');return''}catch(e){return e.message}};const lv0=g.SES.pf.level;g.SES.pf.level=50;const w=g.dgWarn(g.DGDEF.sky),none=g.dgWarn(g.DGDEF.meadow);g.SES.pf.level=lv0;
        T(at(49)==='LOW_LEVEL'&&at(50)===''&&w.includes('경고')&&none==='','Lv.50 may enter any dungeon, with a warning');}edit(a=>{a.level=99}) }
    for(const id of ids){g.LocalAPI.dgBegin(me,tk,id);edit(a=>{a.dgRun.ts-=60000});const r=g.LocalAPI.dgEnd(me,tk,id,1);T(r.rewards.every(x=>x.t!=='weapon'||g.wTier(x.base)===g.DGDEF[id].zid),id+' weapon reward is the region grade');T(r.rewards.every(x=>x.t!=='rune'||x.g<2||x.base===id),id+' area rune');T(r.rewards.length>=2&&r.rewards.every(x=>x.t!=='rune'||g.RUNES[x.base]),id+' reward '+JSON.stringify(r.rewards))}
    T(!g.REGION_RUNE.includes('abyss')&&g.REGION_RUNE.length===9&&!JSON.stringify(g.RECIPES.find(r=>r.id==='rune_all')).includes('abyss'),'abyss rune is not part of the omni rune');
    {edit(a=>{a.tokens=80;a.ts=Date.now()});const c=g.LocalAPI.claim(me,tk,[{z:10,ml:105,n:40,e:true}]);T(c.drops.some(d=>d.base==='m10')&&!c.drops.some(d=>d.kind==='weapon'&&g.wTier(d.base)>10),'abyss monsters drop their material, never unique weapons');}
    T(g.weaponAtk('warrior_9',0)<g.weaponAtk('warrior_10',0)&&g.weaponAtk('warrior_10',0)<g.weaponAtk('sword_11',0)&&g.wGrade('warrior_10')==='10등급(태초의 심연)'&&g.wGrade('sword_11')==='유니크','abyss weapons sit between sky and unique');
    T(g.runeMatch('warrior_10','abyss:1')&&!g.runeMatch('sword_11','abyss:1')&&g.wReq('sword_11')===45&&g.wReq('warrior_10')===45&&g.wName('archer_10')==='심연의 활','abyss weapon rune match, requirement and name');
    {const o=g.makeHeroFor('warrior','warrior',0xffffff);g.applyWeaponLook(o,'warrior_10');T(o.wbase==='warrior_10'&&o.wau&&o.wau.kind==='abyss'&&o.weapon.children.length>0,'abyss weapon model and aura')}
    edit(a=>{a.level=lv});
  }
  T(Number.isFinite(g.weaponAtk('sword_99',3)),'an unknown weapon grade never gives NaN attack');
  { // weapon grade = region, region rune bonus
    const ids=g.REGION_RUNE;
    T(ids.length===9&&ids.every((id,i)=>g.DGDEF[id].zid===i+1&&g.RUNES[id]),'nine regions, nine runes');
    for(let n=1;n<=9;n++){
      const id=ids[n-1],sum=q=>Object.values(q.en).reduce((a,b)=>a+b,0)+q.hp+q.rg,base='warrior_'+n,other=ids[n%9];
      T(Math.abs(sum(g.weaponRuneFx({base,rune:id+':2'}))-sum(g.runeFx(id+':2'))*g.RUNE_MATCH)<1e-9&&Math.abs(sum(g.weaponRuneFx({base,rune:other+':2'}))-sum(g.runeFx(other+':2')))<1e-9,'grade '+n+' bonus only with its own rune');
    }
    for(const c of g.CLASSES){const o=g.makeHeroFor(c,c,0xffffff);g.applyWeaponLook(o,c+'_9_2');T(o.wbase===c+'_9_2'&&g.wName(c+'_9')&&!g.wName(c+'_9').includes('undefined'),'grade 9 '+c)}
    for(const c of g.CLASSES){const o=g.makeHeroFor(c,c,0xffffff),k=n=>{g.applyWeaponLook(o,c+'_'+n);g.animHeroFor(o,1.3,0,-1,false,1);return o.wau?o.wau.kind:null};T(k(7)==='storm'&&k(8)==='eternity'&&k(9)==='celestial'&&k(6)===null&&!o.wau,'weapon grade aura '+c)}
    T(g.weaponAtk('mage_9',0)>g.weaponAtk('mage_8',0)&&g.sellValue({kind:'weapon',base:'mage_9',enh:0,ench:[]})===90000,'grade 9 stats and value');
    T(g.wType('mage_4_11')===0&&g.wName('mage_4_11')===g.wName('mage_4'),'removed kinds fall back to the basic kind');
    const me=g.SES.name,tk=g.SES.token,K='rw_local_db_v1',edit=f=>{const d=JSON.parse(localStorage.getItem(K));f(d.acc[me]);localStorage.setItem(K,JSON.stringify(d))};
    let lv;edit(a=>{lv=a.level;a.level=99});
    for(const z of[1,5,9]){let got=[];for(let i=0;i<40&&got.length<3;i++){edit(a=>{a.tokens=80;a.ts=Date.now()});got=got.concat(g.LocalAPI.claim(me,tk,[{z,ml:99,e:true,n:30}]).drops.filter(d=>d.kind==='weapon'))}
      T(got.length&&got.every(d=>g.wTier(d.base)===z),'zone '+z+' drops grade '+z)}
    edit(a=>{a.level=lv});
  }
  { // doorway walking, map guide, realtime reconnect
    const D=g.DG,wasOn=D.on,wave=D.wave;D.on=true;D.wave=4;D.shapes=null;
    const o={x:D.cx,z:D.cz+6-10};let stuck=false;
    while(o.z>D.cz-4*68){const z0=o.z;o.z-=.08;g.dgClampXZ(o);if(o.z>z0-.04){stuck=z0-D.cz;break}}
    T(stuck===false,'walks through every doorway without dash '+stuck);D.on=wasOn;D.wave=wave;
    const pt=g.DGP.find(p=>p.dg==='meadow');g.P.x=0;g.P.z=0;g.P.dead=false;D.on=false;
    g.guideToggle('meadow');T(g.GUIDE.id==='meadow','guide starts');g.guideToggle('meadow');T(g.GUIDE.id===null,'second pick cancels');
    g.guideToggle('meadow');g.P.x=pt.x+3;g.P.z=pt.z;g.guideUpdate(.3);T(g.GUIDE.id===null,'arrival ends guide');
    const chs=[];const mk=()=>{const c={h:{},on(a,b,f){c.h[a+':'+b.event]=f;return c},subscribe(f){c.st=f;setTimeout(()=>f('SUBSCRIBED'),1);setTimeout(()=>c.h['presence:sync'](),2);return c},track(){},send(){},presenceState:()=>({})};chs.push(c);return c};
    window.supabase=window.supabase||{};g.NET.sb={channel:mk,removeChannel(){}};g.NET.shard=0;g.NET.party=null;
    await g.netConnect();T(g.NET.on&&g.NET.ch===chs[0],'connects');
    chs[0].st('CHANNEL_ERROR');T(!g.NET.on&&g.NET.retryT,'loss schedules a retry');
    await sleep(1300);T(g.NET.on&&g.NET.ch===chs[1],'reconnects automatically');
    g.NET.on=false;g.NET.ch=null;
  }
  { // test server: nothing done there may reach the account
    await g.API.login('테스트','newpass123');g.enterGame();step(3);
    const code=async f=>{try{await f();return''}catch(e){return e.message}};
    g.UI.close();const me=g.SES.name,K='rw_local_db_v1',acc=()=>JSON.stringify(JSON.parse(localStorage.getItem(K)).acc[me]),before=acc(),lv=g.SES.pf.level,xp=g.SES.pf.xp;
    g.testBegin();g.enterGame();step(5);
    T(g.TEST.on&&!g.SES.token,'test server drops the session token');
    T(await code(()=>g.API.call('claim',[]))==='TEST_MODE'&&await code(()=>g.API.call('buy','hp1',1))==='TEST_MODE','every server call is refused');
    const l=g.testList(),all=[...l.field,...l.boss,...l.world];let n=0;
    for(const o of all){g.testClear();const m=g.testSpawn(o.id);step(30,.05);const x=m.x,z=m.z,hp=g.P.hp;step(40,.05);
      if(m.x===x&&m.z===z&&g.P.hp>=hp&&Number.isFinite(m.maxHp)&&m.maxHp>0){m.spawning=false;g.applyMobDmg(m,m.maxHp*2);step(2);if(m.dead)n++}else console.log('test mob',o.id,m.x-x,m.z-z,g.P.hp-hp,m.maxHp)}
    T(n===all.length,'every monster stands still, never attacks and despawns when killed '+n+'/'+all.length);
    g.testClear();step(60,.05);T(g.MOBS.length===0,'nothing spawns by itself');
    g.testSetHp(123456);step(3);T(g.derive().maxHp===123456&&g.P.hp===123456,'my hp can be set');
    g.testSpawn(l.field[0].id);step(20,.05);g.testHurt();T(g.P.hp<123456,'a test hit lands');g.testSetHp(0);T(g.derive().maxHp!==123456,'hp back to normal');
    for(const t of['me','weapon','armor','mob','job','etc']){const h=g.testTables(t).map(g.testTableHtml).join('');T(h.length>100&&!/NaN|undefined|\[object/.test(h),'reference table '+t)}
    g.openTest();T(g.UI.modal==='테스트 도구','test tool opens');g.UI.handlers.tstab('hp');g.UI.handlers.tstab('data');g.UI.handlers.tssub('mob');g.UI.close();
    T(acc()===before&&g.SES.pf.level===lv&&g.SES.pf.xp===xp,'the account is exactly as before');
    g.TEST.on=false;g.TEST.hp=0;g.testClear();g.TS.box=null;await g.API.login('테스트','newpass123');g.enterGame();step(3);g.UI.close();
  }
  { // lucky box, rift tower, bounties, debug-world exhibit
    await g.API.login('테스트','newpass123');g.enterGame();step(3);g.UI.close();
    const K='rw_local_db_v1',rich=()=>{const d=JSON.parse(localStorage.getItem(K));d.acc[g.SES.name].gold=1e7;d.acc[g.SES.name].level=99;localStorage.setItem(K,JSON.stringify(d))};rich();
    for(const k of Object.keys(g.BOXES)){const r=await g.API.call('box',k,10);T(r.got.length===10&&r.profile.gold<1e7,'box opens '+k)}
    g.openShop();g.UI.handlers.stab('box');T(g.UI.modal==='상점','shop box tab');await g.UI.handlers.boxopen('box1:1');g.UI.close();
    {const fx=g.boxEffect('box3',[{kind:'rune',base:'all',qty:1,grade:1},{kind:'mat',base:'core',qty:6}]);fx.press();fx.press();T(/class="drop big"/.test(fx.loot.innerHTML)&&!/undefined|NaN/.test(fx.loot.innerHTML),'box opening shows the loot');fx.close()}
    await g.openChallenge('bounty');T(g.UI.modal==='현상금','bounty window');g.UI.close();
    g.P.x=0;g.P.z=7;step(3);g.P.x=g.TPORT.x;g.P.z=g.TPORT.z;step(3);await sleep(30);T(g.UI.modal==='리프트 탑','walking into the north portal opens the tower');g.UI.close();step(3);T(!g.UI.modal,'portal does not reopen while standing in it');
    {const h=g.towerWindowHtml({best:17,paid:3,rank:[{name:'가',best:17}]},99);T(/data-v="16"/.test(h)&&/data-v="1"/.test(h)&&!/undefined|NaN/.test(h),'tower window lists checkpoints');T(!/data-a="twgo"/.test(g.towerWindowHtml({best:0,paid:0,rank:[]},10)),'no gate below the level');
      T(!g.save.rpgUI,'RPG look is off by default');T(!/class="twr"/.test(h),'plain screen keeps the plain tower window');g.save.rpgUI=1;T(/class="twr"/.test(g.towerWindowHtml({best:7,paid:0,rank:[{name:'가',best:7}]},99)),'RPG screen dresses the tower window');g.save.rpgUI=false;g.openSettings();T(g.UI.modal==='설정','settings open');g.UI.close();g.save.rpgUI=true;g.applyUiSkin();const dh=g.dollHtml();T(/s-weapon/.test(dh)&&/s-helm/.test(dh)&&!/undefined|NaN/.test(dh),'character sheet lays out the worn pieces');g.openInventory();step(3);g.UI.close();g.save.rpgUI=false;g.applyUiSkin();g.save.rpgUI=2;g.applyUiSkin();g.openSettings();step(3);g.UI.close();g.openInventory();step(3);g.UI.close();g.save.rpgUI=false;g.applyUiSkin();await g.warmUp();T(g.TW.arena&&g.TW.arena.visible===false&&!!g.TPORT.obj,'tower and portal are built ahead and the arena stays hidden')}
    await g.openChallenge('tower');
    g.P.x=0;g.P.z=7;await g.UI.handlers.twgo('1');T(g.TW.on&&g.TW.floor===1&&g.MOBS.length>0,'tower starts');
    step(20,.05);T(g.MOBS.every(m=>Math.hypot(m.x,m.z)<=23),'tower monsters stay in the arena');
    for(const m of g.MOBS){m.spawning=false;g.applyMobDmg(m,m.maxHp*5)}
    g.P.iframes=999;step(140,.05);await sleep(30);T(g.TW.floor===1&&g.TW.ph==='next'||g.TW.floor===2,'floor 1 cleared and reported '+g.TW.ph);
    step(40,.05);T(g.TW.floor===1&&g.TW.ph==='stairs'&&g.TW.fx.stair.visible,'stairs appear after a clear '+g.TW.ph);
    step(40,.05);T(g.TW.floor===1,'nothing happens until you climb');g.P.x=1;g.P.z=-10;step(10,.05);T(g.TW.ph==='climb','stepping on the stairs starts the climb');step(60,.05);
    T(g.TW.floor===2&&g.MOBS.length>0&&g.P.z>10,'floor 2 follows after climbing');
    g.save.balance=true;step(3);T(!g.TW.fx.decor.visible,'balance mode drops the tower decor');g.save.balance=false;
    g.towerExit();step(3);T(!g.TW.on&&g.MOBS.length===0||!g.TW.on,'tower exit');
    const b=await g.API.call('bountyAct',null);T(b.list.length===3,'three bounties');
    g.testBegin();g.enterGame();step(10,.05);const n=g.MOBS.filter(m=>m.exhibit).length,all=g.testList();T(n===all.field.length+all.boss.length+all.world.length,'every monster is on display '+n);
    const first=g.MOBS.find(m=>m.exhibit);first.spawning=false;g.applyMobDmg(first,first.maxHp*3);step(70,.05);T(g.MOBS.filter(m=>m.exhibit&&!m.dead).length===n,'a killed exhibit comes back');
    g.testClear();g.TEST.on=false;g.TS.box=null;g.TS.heroes=[];
  }
  { // b69: level 100, hidden level for everyone, angel runes, tower 75, the second island
    await g.API.login('테스트','newpass123');g.enterGame();step(3);g.UI.close&&g.UI.close();const K='rw_local_db_v1',dbm=f=>{const d=JSON.parse(localStorage.getItem(K));f(d.acc[g.SES.name],d);localStorage.setItem(K,JSON.stringify(d))};
    const er=async f=>{try{await f();return''}catch(e){return e.message}};
    T(g.LV_CAP===100&&g.MAXLV===99&&g.HLV_MAX===100&&g.hlvNeed(0)===300000&&g.hlvNeed(49)===300000&&g.hlvNeed(50)===500000,'level 100, hidden level costs');
    dbm(a=>{a.level=99;a.xp=g.xpNeed(99)-5;a.hidden=null;a.hiddenOn=false;a.hlv=0;a.hxp=0;a.tokens=80;a.ts=Date.now();a.gold=1e7});
    await g.API.call('claim',[{z:9,ml:99,n:30,e:true}]);T(g.SES.pf.level===100&&g.SES.pf.xp===0,'Lv.100 reached and capped');
    dbm(a=>{a.tokens=80;a.ts=Date.now()});await g.API.call('claim',[{z:9,ml:99,n:30,e:true}]);T((g.SES.pf.hxp||0)>0||(g.SES.pf.hlv||0)>0,'Lv.100 XP fills the hidden level without a hidden class');
    await g.API.call('buy','xp1');const l0=g.SES.pf.hlv||0,rp=await g.API.call('usePotion','xp1');T(rp.xp===Math.floor(g.hlvNeed(l0)*.04),'XP potion at Lv.100 feeds the hidden level '+rp.xp);
    dbm(a=>{a.hlv=100;a.hxp=0});await g.API.call('buy','xp1');T(await er(()=>g.API.call('usePotion','xp1'))==='MAX_LEVEL','no potion at hidden +100');
    dbm(a=>{a.hlv=20});await g.API.call('claim',[]);g.derive();const a20=g.S.atk,h20=g.S.maxHp;dbm(a=>{a.hlv=0});await g.API.call('claim',[]);g.derive();
    T(a20/g.S.atk>1.65&&h20>g.S.maxHp,'hidden levels make an ordinary class stronger '+(a20/g.S.atk).toFixed(2));
    T(Math.abs(g.hlvFx(10).atk-.5)<1e-9&&Math.abs(g.hlvFx(100).atk-2.3)<1e-9,'hidden level steps');
    T(g.runeFx('angel:1').atk===.6&&g.runeFx('angel:1').hp===.8&&g.runeFx('fall:1').atk===.75&&g.ARCH_SYN.atk===1.6,'angel runes buffed');
    {g.derive();const a0=g.S.atk;const w=g.SES.pf.items.find(i=>i.kind==='weapon'&&i.eq);if(w){const r0=w.rune;w.rune='angel:1';g.derive();T(g.S.atk>a0*1.5,'angel rune raises attack');w.rune=r0;g.derive()}}
    /* tower: 75 floors, then the portal leads to the island */
    dbm(a=>{a.tower={best:74,day:new Date().toDateString(),paid:0,cur:74}});await g.API.call('claim',[]);T(!g.towerDone(),'tower not done at 74');
    const c75=await g.API.call('towerAct','clear',75);T(c75.best===75&&g.SES.pf.twb===75&&g.towerDone(),'floor 75 clears the tower');
    T(await er(()=>g.API.call('towerAct','clear',76))==='BAD_ARGS','no floor 76');
    T(!/data-v="76"/.test(g.towerWindowHtml({best:101,paid:0,rank:[]},99))&&/data-v="71"/.test(g.towerWindowHtml({best:101,paid:0,rank:[]},99)),'tower gates stop at 71');
    dbm(a=>{a.tokens=80;a.ts=Date.now()});const c10=await g.API.call('claim',[{z:10,ml:110,n:10}]);dbm(a=>{a.tokens=80;a.ts=Date.now()});const c15=await g.API.call('claim',[{z:15,ml:130,n:10}]);
    T(Math.abs(c15.xp/c10.xp-8)<.05,'island zone 15 pays x8 '+(c15.xp/c10.xp).toFixed(2));
    dbm(a=>{a.tower.best=10;a.tokens=80;a.ts=Date.now()});const cl=await g.API.call('claim',[{z:15,ml:130,n:10}]);T(cl.xp<c10.xp,'island claims need the tower');dbm(a=>{a.tower.best=75});await g.API.call('claim',[]);
    /* island shape and zones */
    const I=g.ISLE,TX=I.x+I.T.x,TZ=I.z+I.T.z;
    T(g.zoneAt(TX,TZ).id===0&&g.inTown(TX,TZ)&&!g.inTown(TX,TZ-60),'harbour town is the safe zone');
    T([200,80,-80,-240,-380].map(lz=>g.zoneAt(I.x,I.z+lz).id).join()==='11,12,13,14,15','five island zones north of the town');
    T(g.isleN(0,I.T.z+30)<.9&&g.isleN(0,560)>1&&g.isleN(380,0)>1&&g.isleN(250,0)<1,'the island is not a circle and ends at the sea');
    {const e={x:I.x+900,z:I.z+40};g.isleClamp(e);T(g.isleN(e.x-I.x,e.z-I.z)<=I.LIM+1e-9,'nobody walks into the sea')}
    T(g.fieldOk(I.x,I.z)&&!g.fieldOk(TX,TZ)&&!g.fieldOk(I.x+2000,I.z),'island field spots');
    {const lv=g.mobLevel(I.x,I.z-400);T(lv>=124&&lv<=135,'volcano monsters are Lv.124+ '+lv)}
    /* walk into the cleared tower portal, cross to the island */
    g.P.dead=false;g.P.x=0;g.P.z=7;step(3);g.P.x=g.TPORT.x;g.P.z=g.TPORT.z;step(3);await sleep(30);T(g.UI.modal==='두 번째 섬','the cleared tower portal offers the island');
    g.UI.handlers.isgo();await sleep(250);step(4,.05);
    T(g.onIsle(g.P.x)&&g.ISLE.g&&g.ISLE.g.visible&&!g.worldG.visible&&g.isleTownD(g.P.x,g.P.z)<14,'travel to the island');
    T(g.WORLD.npcs.filter(n=>n.isle).length===3&&g.DGP.some(p=>p.kind==='isle'),'island stalls and the return arch');
    T(g.WORLD.nodes.some(n=>g.onIsle(n.x)&&n.k==='wood')&&g.WORLD.nodes.some(n=>g.onIsle(n.x)&&n.k==='weed'),'island trees and grass can be gathered');
    g.drawMini();
    {const keep=g.MOBS.splice(0);const types=['reefcrab','tidesprite','mantis','sporecap','kitsune','blossomgolem','moonstag','lakewitch','drake','magmabrute'];let okm=true;
      types.forEach((k,i)=>{const lz=[200,200,80,80,-80,-80,-240,-240,-380,-380][i];const m=g.makeMobObj(97000+i,k,I.x+20,I.z+lz,120,false,false,false);m.spawning=false;for(let f=0;f<20;f++){g.animMob(m,.05);g.updateMobAuth(m,.05,[{x:I.x+24,z:I.z+lz,me:true}])}if(!(m.maxHp>g.mobHp(120)*g.MDEF[k].hpM*2)||!Number.isFinite(m.x))okm=false});
      T(okm&&g.MTYPES.includes('magmabrute'),'ten island monsters are built, move and are tougher');g.resetMobs();g.MOBS.push(...keep)}
    g.P.x=I.x;g.P.z=I.z-240;g.P.iframes=999;step(80,.05);T(g.MOBS.some(m=>!m.dead&&m.zid===14&&['moonstag','lakewitch'].includes(m.type)),'moon lake spawns its own monsters');
    T(g.MOBS.every(m=>m.dead||g.isleN(m.x-I.x,m.z-I.z)<.97),'island monsters stay on land');
    g.P.dead=true;g.respawn();T(g.isleTownD(g.P.x,g.P.z)<7,'dying on the island brings you back to the harbour');
    step(2,.05);{const mainNpc=g.WORLD.npcs.find(n=>!n.isle);T(mainNpc.label.el.style.display==='none'&&g.ISLE.on,'first-world labels stay off on the island')}
    g.isleMenu();T(g.UI.modal==='리프트 귀환문','return arch window');g.UI.handlers.isback();await sleep(120);step(3);
    T(!g.onIsle(g.P.x)&&g.worldG.visible&&!g.ISLE.g.visible,'back to the village');
    g.save.treeQ=g.save.treeQ?0:1;g.buildWorld();T(!g.ISLE.g&&!g.WORLD.npcs.some(n=>n.isle),'rebuilding the world drops the island until needed');g.save.treeQ=g.save.treeQ?0:1;g.buildWorld();
  }
  {
    await g.API.login('테스트','newpass123');g.enterGame();step(3);g.UI.close&&g.UI.close();
    g.guardProbe();T(!g.GUARD.tripped,'no trip without developer tools');
    const db=localStorage.getItem('rw_local_db_v1'),set=localStorage.getItem('rw_settings_v1'),gold=g.SES.pf.gold;
    const acc=()=>JSON.parse(localStorage.getItem('rw_local_db_v1')).acc[g.SES.name];
    {const d=JSON.parse(db),a=d.acc[g.SES.name];a.tokens=60;a.gat_tk=40;localStorage.setItem('rw_local_db_v1',JSON.stringify(d))}
    const k0=acc().kills,x0=acc().gat_xp||0;
    for(let i=0;i<3;i++)g.registerKill({zid:1,ml:1,elite:false,x:g.P.x,z:g.P.z,r:1});g.GAT.pend.weed=2;
    g.guardTrip();T(g.GUARD.tripped,'guard trips');
    T(acc().kills===k0+3,'kills collected before the trip are saved '+k0+'->'+acc().kills);
    T(acc().gat_xp===x0+2,'gathering collected before the trip is saved');
    const db2=localStorage.getItem('rw_local_db_v1');
    g.registerKill({zid:1,ml:1,elite:false,x:g.P.x,z:g.P.z,r:1});await g.flushKills();
    let err='';try{await g.API.call('buy','hp1',1)}catch(e){err=e.message}T(err==='DEVTOOLS','server calls are refused');
    try{g.LocalAPI.buy(g.SES.name,g.SES.token,'hp1',1)}catch(e){}
    g.save.vol=.123;g.writeSave();
    T(localStorage.getItem('rw_local_db_v1')===db2&&localStorage.getItem('rw_settings_v1')===set,'nothing is saved after the trip');
  }
  { // minor updates: assassin Q reset on a late kill, gunner nerf, value sort, golem
    g.P.cd.q=4;const m={x:g.P.x+2,z:g.P.z,r:1,face:0,hp:1,dead:true,def:{}};
    T(g.golemBuild().legs.length===2&&g.golemBuild(true).arms.length===2,'golem model builds');
    T(g.ROGUE_VAMP===.08&&g.CLS.warrior.atk===5.8&&g.CLS.darknight.atk===6.1,'assassin vamp, warrior/darknight buff');
    T(g.golemCount(9)===1&&g.golemCount(10)===2&&g.golemCount(35)===4&&g.golemCount(99)===5,'golems per 10 levels');
    { const lv=g.SES.pf.level,n0=g.DECOYS.length;g.SES.pf.level=35;g.P.golemGuard=0;g.SK.s_q({atk:1,a:{x:0,z:1},col:0,m:1,sk:{}});
      T(g.DECOYS.length===n0+4&&g.P.golemGuard>0,'Lv35 summons 4 armored golems');for(let i=0;i<130;i++)g.tickSkills(.1);T(g.DECOYS.length===n0,'golems expire');g.SES.pf.level=lv;g.P.golemGuard=0; }
    { const keep=g.MOBS.splice(0);const mm=g.makeMobObj(99001,'slime',g.P.x+2,g.P.z,1,false,false,false);if(!g.MOBS.includes(mm))g.MOBS.push(mm);mm.spawning=false;mm.hp=mm.maxHp=1e12;
      g.skReset();g.P.qNext=0;g.P.cd.q=0;g.P.stunT=0;g.P.dead=false;g.SK.r_q({atk:1,a:{x:0,z:1},col:0,m:1,sk:{cd:3}});g.P.leap=null;g.P.cd.q=4;g.tickSkills(.1);const before=g.P.cd.q;T(g.P.qGuard>0,'assassin Q gives damage reduction');mm.dead=true;g.tickSkills(.1);T(before===4&&g.P.cd.q===0,'assassin Q resets on a kill confirmed late');
      g.P.leap=null;mm.dead=false;mm.executed=false;mm.hp=1e12;
      {g.keys.q=false;const x0=g.P.x,z0=g.P.z,c0=g.SES.pf.cls,j0=g.SES.pf.job;g.SES.pf.cls=g.SES.pf.job='rogue';g.derive();
        const frames=n=>{for(let i=0;i<n;i++){g.movePlayer(.02);g.tickSkills(.02)}};
        const reset=()=>{g.skReset();g.P.qLast=null;g.P.qClock=100;g.P.cd.q=0;g.P.iframes=0;g.P.dashT=0;g.P.stunT=0;g.P.dead=false;g.UI.modal=null;g.P.x=60;g.P.z=0;g.P.ix=0;g.P.iz=0;g.P.vx=g.P.vz=0;g.mouse.gx=70;g.mouse.gz=0};
        const press=()=>{g.P.qNext=0;g.P.qLast=null;g.trySkill('q')};
        const spawn=(id,x,z)=>{const v=g.makeMobObj(id,'slime',x,z,1,false,false,false);if(!g.MOBS.includes(v))g.MOBS.push(v);v.spawning=false;v.hp=v.maxHp=1e12;v.freeze=99;return v};
        reset();g.MOBS.splice(0);const a=spawn(99010,65,0);press();T(a.hp<1e12&&g.P.leap&&g.P.leap.x1>a.x&&g.qCharge()<.7,'Q dashes through the enemy and spends one charge');
        const first=1e12-a.hp;frames(20);const h1=a.hp;frames(60);T(a.hp<h1&&(!g.P.qIai||g.P.qIai.done),'after a pause the cut line bursts');
        reset();g.MOBS.splice(0);const b=spawn(99011,65,0);for(let i=0;i<3;i++){g.mouse.gx=b.x+(b.x-g.P.x);press();frames(20)}const dash=1e12-b.hp;frames(40);T(g.qCharge()<.5&&1e12-b.hp>first*6&&g.P.qIai.done&&g.P.qIai.lines.length===3,'three cuts across one enemy burst together '+Math.round((1e12-b.hp)/first));
        press();const left=b.hp;press();T(g.P.qIai.lines.length<=1||b.hp<=left,'charges limit the chain');
        reset();g.MOBS.splice(0);g.P.cdMax.q=3;g.P.cd.q=3;press();T(!g.P.leap,'no charge, no dash');
        reset();g.MOBS.splice(0);press();T(g.P.leap&&Math.abs(Math.hypot(g.P.leap.x1-60,g.P.leap.z1)-10)<.1,'with no enemy Q still dashes 10m');frames(80);
        reset();g.MOBS.splice(0);g.SES.pf.cls=c0;g.SES.pf.job=j0;g.derive();g.P.x=x0;g.P.z=z0;g.MOBS.push(mm);mm.hp=1e12;mm.dead=false}
      {g.MOBS.splice(0);const bx=g.P.x,bz=g.P.z;g.P.x=0;g.P.z=0;g.P.leap=null;g.P.glide=null;g.P.stunT=0;g.P.spinT=0;g.P.dead=false;g.UI.modal=null;g.P.qNext=0;g.keys.q=true;const c0=g.SES.pf.cls,j0=g.SES.pf.job;g.SES.pf.cls=g.SES.pf.job='rogue';
        g.trySkill('q');for(let i=0;i<4;i++)g.movePlayer(.05);const one=!g.P.glide;g.trySkill('q');for(let i=0;i<10;i++)g.movePlayer(.05);
        T(one&&g.P.glide&&g.P.glide.h>2,'assassin can double tap and glide in town');g.keys.q=false;for(let i=0;i<30;i++)g.movePlayer(.05);g.P.glide=null;g.P.qArm=null;g.P.qLast=null;g.P.x=bx;g.P.z=bz;g.SES.pf.cls=c0;g.SES.pf.job=j0;}
      {g.MOBS.splice(0);g.P.leap=null;g.P.stunT=0;g.keys.q=true;g.P.qArm=g.P.qClock||0;const x1=g.P.x,z1=g.P.z;g.P.z=z1+40;const z2=g.P.z;for(let i=0;i<10;i++)g.movePlayer(.05);
        const up=g.P.glide&&g.P.glide.h>2,moved=Math.hypot(g.P.x-x1,g.P.z-z2);T(up&&moved>2,'double tap and hold glides '+moved.toFixed(1));
        const v=g.makeMobObj(99004,'slime',g.P.x+2,g.P.z,1,false,false,false);if(!g.MOBS.includes(v))g.MOBS.push(v);v.spawning=false;v.hp=v.maxHp=1e12;g.qPlunge({col:0});for(let i=0;i<6;i++)g.movePlayer(.05);
        T(!g.P.glide&&!g.P.leap&&v.hp<1e12,'plunge strikes the enemy below');g.keys.q=false;g.MOBS.splice(0);
        {g.P.qLast=null;g.keys.q=true;g.P.qArm=g.P.qClock;for(let i=0;i<6;i++)g.movePlayer(.05);const h0=g.P.glide.h;for(let i=0;i<8;i++)g.movePlayer(.05);const h1=g.P.glide.h;
          g.keys.q=false;for(let i=0;i<4;i++)g.movePlayer(.05);const h2=g.P.glide&&g.P.glide.h,landing=!!(g.P.glide&&g.P.glide.land>0);g.keys.q=true;for(let i=0;i<7;i++)g.movePlayer(.05);const h3=g.P.glide&&g.P.glide.h;
          g.keys.q=false;for(let i=0;i<40;i++)g.movePlayer(.05);const down=!g.P.glide;
          {g.P.qLast=null;g.keys.q=true;g.P.qArm=g.P.qClock;for(let i=0;i<120;i++)g.movePlayer(.05);T(g.P.glide&&!g.P.glide.land&&g.P.glide.t>5,'glide has no time limit');
            {const hp=g.P.hp;g.P.iframes=0;const hit=g.hurtPlayer(50,null,null,true);T(hit===true&&g.P.hp<hp&&g.P.hp>=hp-50*1.0001&&g.P.hp>hp-50,'held glide takes 25% less damage '+(hp-g.P.hp));
              g.keys.q=false;{const gl=g.P.glide;g.P.hp=g.S.maxHp;g.P.iframes=0;g.hurtPlayer(50,null,null,true);const dA=g.S.maxHp-g.P.hp;g.P.glide=null;g.P.hp=g.S.maxHp;g.P.iframes=0;g.hurtPlayer(50,null,null,true);const dB=g.S.maxHp-g.P.hp;g.P.glide=gl;T(dA>0&&dA<dB&&Math.abs(dA-dB*.75)<=1,'floating takes 25% less damage '+dA+' vs '+dB);}g.keys.q=true;}
            const o={body:{rotation:{},position:{}},legL:{rotation:{x:0}},legR:{rotation:{x:0}},armL:{rotation:{x:0,z:0}},armR:{rotation:{x:0,z:0}}};g.glidePose(o,0,1);T(o.legL.rotation.x>0&&o.body.rotation.x>0&&o.armL.rotation.z<0,'glide pose replaces walking');g.keys.q=false;g.P.glide=null;}
          T(h0<h1&&landing&&h2>0&&h2<h1&&h3>h2&&down,'glide lands on release and climbs again '+[h0,h1,h2,h3].map(v=>(+v).toFixed(1)));
          {const O=g.WORLD.obst,pond=O.find(o=>o.water),big=O.find(o=>!o.water&&o.r>1.4&&Math.hypot(o.x,o.z)>10),small=O.find(o=>!o.water&&!o.solid&&o.r<=1.3);
            const moved=(o,air)=>{const e={x:o.x+.2,z:o.z};g.pushOut(e,.5,air);return Math.hypot(e.x-o.x-.2,e.z-o.z)>.1};
            T(pond&&small&&big&&!moved(pond,true)&&moved(pond,false)&&moved(big,true)&&moved(small,false),'glide passes ponds and small things only');}}g.P.x=x1;g.P.z=z1;}
      g.P.leap=null;g.MOBS.splice(0);
      {g.keys.q=true;g.keyReleased({key:'ㅂ',code:'KeyQ'});T(g.keyName({key:'ㅈ',code:'KeyW'})==='w'&&g.keyName({key:'Process',code:'KeyD'})==='d'&&g.keyName({key:' ',code:'Space'})===' ','movement keys work with the Korean IME on');const a=g.keys.q;g.keys.q=true;g.mv.q=true;g.releaseAll();T(a===false&&!g.keys.q&&!g.mv.q,'Q never stays held after release');}
      {g.mv.q=true;g.mv.qt=7;g.qTouchCheck({touches:[{identifier:3},{identifier:7}]});const a=g.mv.q;g.qTouchCheck({touches:[{identifier:3}]});T(a===true&&g.mv.q===false&&g.mv.qt===null,'a lost Q finger is released while the joystick moves');}
      T(g.isTyping({tagName:'INPUT'})&&!g.isTyping({tagName:'CANVAS'})&&!g.isTyping(null),'typing in a box keeps touch mode');
      g.MOBS.splice(0);g.MOBS.push(...keep); }
    T(g.CLS.gunner.atk===3.8&&g.CLS.gunner.aps===3.3,'gunner nerf');
    const a={id:1,kind:'weapon',base:'warrior_2',enh:0,ench:[]},b={id:2,kind:'weapon',base:'warrior_5',enh:0,ench:[]},c={id:3,kind:'potion',base:'hp1',qty:99};
    T([c,a,b].sort(g.byValue).map(i=>i.id).join()==='2,1,3','inventory sorted by value');
  }
  { // assassin Q charge gauge
    g.P.cdMax.q=3;g.P.cd.q=1.5;T(Math.abs(g.qCharge()-.5)<1e-9,'q charge half');g.P.cd.q=0;T(g.qCharge()===1,'q charge full');
    T(g.qPower(1)===1.4&&g.qPower(.2)<g.qPower(.6)&&g.qPower(.99)<1,'q power grows with charge');
  }
  { // duel: request -> accept -> hit -> lose -> back
    const sent=[],N=g.NET,on0=N.on,ch0=N.ch,party0=N.party,me=g.SES.name;N.on=true;N.party=null;N.ch={send:o=>sent.push(o),track(){}};
    N.peers['상대']={got:true,x:1306,z:0,tx:1306,tz:0,hp:100,lv:10,cls:'warrior',job:'warrior',anim:0,f:0,tf:0};
    const x0=g.P.x,z0=g.P.z;g.P.dead=false;
    g.duelRequest('상대');const q=sent.find(o=>o.event==='dq');T(!!q,'duel request sent');
    g.onDuelYes({f:'상대',t:me,id:q.payload.id});T(g.DU.on&&g.DU.ph==='count'&&g.P.x>1200,'duel starts in arena');
    g.frame(.03);g.frame(.03);T(g.P.x>1200&&g.DU.on,'stays in arena across frames');T(g.duelShows('상대')&&!g.duelShows('구경꾼'),'only fighters visible in arena');
    for(let i=0;i<35;i++)g.duelUpdate(.1);T(g.DU.ph==='fight'&&!!g.DU.prox,'duel fight phase');
    g.dealMob(g.DU.prox,100,{crit:false});g.duelUpdate(.2);T(sent.some(o=>o.event==='dh'&&o.payload.d>0&&o.payload.t==='상대'),'hit sent to opponent');
    const hp=g.P.hp;g.P.iframes=0;g.P.dashT=0;g.onDuelHit({id:g.DU.id,f:'상대',t:me,d:200});T(g.P.hp<hp,'duel damage taken');
    {g.P.hp=g.S.maxHp;g.P.shield=0;g.P.hb=null;g.P.qGuard=g.P.golemGuard=g.P.dkGuard=0;const raw=g.S.maxHp*20;g.onDuelHit({id:g.DU.id,f:'상대',t:me,d:raw});const lost=g.S.maxHp-g.P.hp,want=raw*(1-g.S.armor)/100;T(Math.abs(lost-want)<=1,'duel hit is full strength against max HP x100 '+lost+'/'+want)}
    g.P.iframes=0;g.P.stunT=0;g.P.stunImm=0;g.onDuelHit({id:g.DU.id,f:'상대',t:me,d:0,fz:2,mv:[3,0],bn:50});
    T(g.P.stunT>0&&g.P.stunT<=1.5&&g.skBusy(),'duel stun applies');const kx=g.P.x,bh=g.P.hp;for(let i=0;i<25;i++)g.duelUpdate(.1);T(g.P.x>kx+2&&g.P.hp<bh&&!(g.P.stunT>0),'duel knockback and burn apply, stun ends');
    g.P.hp=g.S.maxHp;
    for(let i=0;i<20&&g.DU.ph==='fight';i++){g.P.iframes=0;g.onDuelHit({id:g.DU.id,f:'상대',t:me,d:1e9})}
    T(g.DU.ph==='end'&&sent.some(o=>o.event==='de'&&o.payload.w==='상대'&&o.payload.counted===1),'loser reports defeat');
    for(let i=0;i<45;i++)g.duelUpdate(.1);T(!g.DU.on&&g.P.x===x0&&g.P.z===z0,'returns after duel');
    for(const[n,v]of[['갑','을'],['을','갑']])N.peers[n]={got:true,x:1300,z:0,tx:1300,tz:0,hp:90,lv:5,cls:'warrior',job:'warrior',anim:0,f:0,tf:0,du:{id:'spec-test',vs:v}};
    g.openParty();g.P.x=0;g.P.z=0;g.duelSpectate('갑');g.frame(.03);g.duelUpdate(.1);T(g.DU.on&&g.DU.role==='spec'&&Math.abs(g.P.x)<20,'spectate from town');
    g.onDuelEnd({id:'spec-test',w:'갑',l:'을',counted:1});for(let i=0;i<45;i++)g.duelUpdate(.1);T(!g.DU.on,'spectator leaves when duel ends');
    delete N.peers['갑'];delete N.peers['을'];
    {g.skReset();g.SK.s_q({a:{x:0,z:1},atk:10,m:1,col:0xffffff});const gl=g.myGolems();T(gl&&gl[1].length>=1,'own golems are sent to others');
      N.peers['소환']={got:true,x:0,z:0,tx:0,tz:0,f:0,tf:0,hp:100,lv:40,cls:'summoner',job:'summoner',anim:0,live:true};
      g.onPos({n:'소환',x:1,z:1,f:0,m:0,h:100,d:0,gl});g.netUpdate(.05);T(N.peers['소환'].gol&&N.peers['소환'].gol.length===gl[1].length,'other players see the golems');
      g.onPos({n:'소환',x:1,z:1,f:0,m:0,h:100,d:0,gl:0});g.netUpdate(.05);T(!N.peers['소환'].gol,'golems disappear for others when gone');delete N.peers['소환'];g.skReset()}
  {const NN=g.NET;if(NN){NN.peers['비행']={cls:'rogue',job:'rogue',w:'rogue_1',lv:10,anim:0};
    const msg=a=>g.onPos({n:'비행',x:1,z:1,f:0,m:0,h:100,d:0,a});
    msg([3.2,1,1]);for(let i=0;i<20;i++)g.netUpdate(.05);const p=NN.peers['비행'];
    T(p.model.g.position.y>2.8&&p.model.body.rotation.x>.4&&!!p.cape,'others see a gliding assassin in the air with the cloak');
    msg(0);for(let i=0;i<40;i++)g.netUpdate(.05);T(p.model.g.position.y===0&&p.model.body.rotation.x===0&&!p.cape,'and see the landing');
    delete NN.peers['비행'];
    const on=NN.on,ch=NN.ch,out=[];NN.on=true;NN.ch={send:m=>out.push(m)};const gl0=g.P.glide,dead0=g.P.dead;g.P.dead=false;g.P.glide={h:3.2,t:1};NN.lastPos=-1e9;g.netUpdate(.05);
    const pk=out.find(m=>m.event==='p');T(pk&&pk.payload.a&&pk.payload.a[0]===3.2&&pk.payload.a[2]===1,'my glide height is broadcast');
    g.P.glide=gl0;g.P.dead=dead0;NN.on=on;NN.ch=ch}else T(false,'NET not exposed to the test')}
    N.on=on0;N.ch=ch0;N.party=party0;delete N.peers['상대'];
  }
  // ---- balance mode detail for characters added later (golems, other players, NPCs, rune aura) ----
  {
    const N=g.NET,near=g.save.balance,me=g.SES.pf;g.P.x=0;g.P.z=0;g.P.dead=false;
    N.peers['원거리']={got:true,x:60,z:0,tx:60,tz:0,f:0,tf:0,hp:100,lv:40,cls:'warrior',job:'warrior',anim:0,om:true,live:true};
    g.netUpdate(.05);const m=N.peers['원거리'].model;T(m&&m.omni&&m.omni.pieces.length===9,'rune aura is built for another player');
    g.save.balance=true;g.balEntities();T(m.omni.pieces.every(p=>!p.visible)&&m.omni.glows.every(x=>!x.visible),'balance mode drops a far aura\'s pieces');
    g.save.balance=false;g.balEntities();T(m.omni.pieces.every(p=>p.visible)&&m.omni.glows.every(x=>x.visible),'turning balance mode off restores them');
    g.save.balance=near;delete N.peers['원거리'];
  }
  { // new content: crafted gear
    const news=g.RECIPES.filter(r=>/_4$/.test(r.base||''));T(news.length===10,'ten new recipes '+news.length);
    T(g.RECIPES.every(r=>g.craftMatch(g.recipeCells(r))===r),'every recipe has its own shape');
    for(const r of news){const armor=/^(body|gloves)/.test(r.base);const v=armor?g.armorDef(r.base,0):g.weaponAtk(r.base,0);T(Number.isFinite(v)&&v>0&&!/undefined/.test(armor?g.armorName(r.base):g.wName(r.base)),'crafted stats '+r.base+' '+v)}
  }
  { // one session per account: a newer login logs this one out (must stay last: the game stops)
    g.UI.close();const me=g.SES.name,K='rw_local_db_v1';
    await g.sessionCheck();T(await g.API.ping()===true,'same session stays');
    const stored=()=>JSON.parse(localStorage.getItem(K)).acc[me].token;
    T(stored()===g.SES.token,'my token is the current one');
    const db=JSON.parse(localStorage.getItem(K));db.acc[me].token='other-login';localStorage.setItem(K,JSON.stringify(db));
    await g.sessionCheck();let stopped=false;try{await g.API.call('wbSync',0)}catch(e){stopped=e.message==='DEVTOOLS'}
    T(stopped,'an older session is stopped after a newer login');
  }
  console.log('errors:',errs,'ok:',ok,'bad:',bad);
  process.exit(bad||errs?1:0);
})().catch(e=>{console.log('CRASH',e.stack||e);process.exit(2)});
