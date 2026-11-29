/* ---------------- world boss: every day 12:10~13:00 (KST), until it is killed. Lv.10~49 and Lv.50+ each have their own boss with a server-shared hp.
   Each client draws a standing boss and its own attacks; damage is reported every 2 s and the server decides hp / ranking / rewards. ---------------- */
const WB_MIN=10,WB_HI=50,WB_LEN=3000;
const WBDEF={
  1:{name:'초원의 폭군',lv:25,x:0,z:-110,where:'마을 북쪽 멀리',model:'forest',at:'skel',sc:3.2,r:2.2,col:0x7fe0d0,cd:3.4,tel:1.25,n:4,nova:12,hit:{slam:.22,rain:.14,shot:.1}},
  2:{name:'멸망의 거신',lv:99,x:0,z:110,where:'마을 남쪽 멀리',model:'void',at:'phantom',sc:4,r:2.6,col:0xff3a5a,cd:1.7,tel:.9,n:9,nova:28,hit:{slam:.75,rain:.6,shot:.35,met:.92},met:11}
};
const WB={st:null,mob:null,pend:0,sent:0,poll:0,busy:false,atk:2,met:6,pi:0,day:'',said:{},first:false,claiming:false,noClaim:false,skew:0,el:null,hud:'',seen:false};
const wbNow=()=>Date.now()+WB.skew+9*3600e3;
const wbSec=()=>(wbNow()%864e5)/1000-43800;   /* seconds since 12:10 KST */
const wbHp=()=>WB.st?Math.max(0,WB.st.hp-WB.pend-WB.sent):0;
function wbHit(d){if(WB.st&&WB.st.active)WB.pend+=Math.max(0,d)}
function wbRemove(fx){const m=WB.mob;WB.mob=null;if(!m||m.dead||!MOBS.includes(m))return;removeMob(m,false);if(fx){pillar(m.x,m.z,0xffd24a,26,1.2);boom(m.x,m.z,10,m.def.col,1);sfx('level')}}
function wbSpawn(){
  const tier=WB.st.tier,D=WBDEF[tier];
  D.x=[0,4,-4,8,-8,12,-12,16,-16].find(x=>!blocked(x,D.z,3))||0;   /* not inside a rock or tree */
  for(const m of MOBS)if(!m.dead&&d2(m.x,m.z,D.x,D.z)<28*28)removeMob(m,false);
  const mk=MDEF.wboss.mk;MDEF.wboss.mk=DGDEF[D.model].model;
  let m;try{m=makeMobObj(mobSeq++,'wboss',D.x,D.z,D.lv,false,false,false)}finally{MDEF.wboss.mk=mk}
  m.wb=tier;m.bn=D.name;m.at=D.at;m.scale=D.sc;m.r=D.r;m.spd=0;m.dmg=0;m.fly=0;m.maxHp=WB.st.max;m.hp=wbHp();
  const gl=glow(D.col,tier===2?7:5,.45);gl.position.set(0,1.4,0);m.m.g.add(gl);
  WB.mob=m;WB.atk=2.5;WB.met=7;shockRing(D.x,D.z,12,D.col,.8);
}
async function wbSync(){
  if(WB.busy)return;WB.busy=true;
  const send=Math.floor(WB.pend);WB.pend-=send;WB.sent=send;
  try{
    const r=await API.call('wbSync',send);WB.sent=0;
    WB.st=r;if(!r.active)WB.pend=0;
  }catch(e){WB.pend+=send;WB.sent=0}
  finally{WB.busy=false}
}
async function wbClaim(){
  WB.claiming=true;
  try{
    const r=await API.call('wbClaim');
    if(WB.st)WB.st.claimed=true;
    derive();UI.refreshHud();sfx('level');
    const st=WB.st||{top:[]};
    UI.page('월드 보스 처치!',()=>'<div id="dgres" style="--mc:#ffd24a"><div class="rk"><b>'+r.rank+'</b><div>'+(r.rank===1?'기여도 1위! 최고의 활약':r.rank+'위 · 수고하셨습니다')+'</div></div><div class="rw">'+(r.rewards||[]).map(dgRwCard).join('')+'</div><div class="dim" style="margin:12px 0 4px;text-align:center">기여도 순위</div>'+(st.top||[]).map(x=>'<div class="sr'+(x[0]===SES.name?' me':'')+'"><span>'+esc(x[0])+'</span><span>'+fmtN(x[1])+'</span></div>').join('')+'</div>');
    if(!DGH.el){dgHud(true);dgHud(false)}   /* the result cards use the dungeon style sheet */
  }catch(e){WB.noClaim=true}
  finally{WB.claiming=false}
}
/* the boss never moves; it only turns, and attacks whoever is near (this client's player) */
function wbAttack(m,dt){
  const D=WBDEF[m.wb],h=D.hit,dist=Math.hypot(P.x-m.x,P.z-m.z);
  if(P.dead||dist>40)return;
  const rage=m.hp<m.maxHp*.35?.7:1,hp=S.maxHp,col=D.col;
  const circle=(x,z,r,w,f,met)=>runEnemyEvent({t:'x',x,z,r,w,d:Math.round(hp*f),c:met?0xff5a1a:col,pure:1,met:met?1:0});
  if(D.met){WB.met-=dt;if(WB.met<=0){WB.met=D.met*rage;circle(P.x,P.z,4.5,1.5,h.met,true);for(let i=0;i<6;i++){const a=rnd(0,TAU),r=rnd(5,11);circle(P.x+Math.cos(a)*r,P.z+Math.sin(a)*r,4.5,1.6+i*.12,h.met,true)}runEnemyEvent({t:'v',x:m.x,z:m.z,n:'howl'})}}
  WB.atk-=dt;if(WB.atk>0)return;WB.atk=D.cd*rage;m.warn=true;m.st=D.tel;m.state='wind';
  const pat=['slam','rain','nova'][WB.pi++%3];runEnemyEvent({t:'v',x:m.x,z:m.z,n:'growl'});
  if(pat==='slam'){circle(m.x,m.z,m.wb===2?10:7.5,D.tel,h.slam);if(dist>8)circle(P.x,P.z,3.4,D.tel+.2,h.rain)}
  else if(pat==='rain'){circle(P.x,P.z,3.2,D.tel,h.rain);for(let i=1;i<D.n;i++)circle(P.x+rnd(-8,8),P.z+rnd(-8,8),3,D.tel+i*.12,h.rain)}
  else{const o=rnd(0,TAU);for(let i=0;i<D.nova;i++){const a=o+i/D.nova*TAU;spawnEB(m.x+Math.sin(a)*(m.r+.5),m.z+Math.cos(a)*(m.r+.5),a,m.wb===2?11:8,Math.round(hp*h.shot/Math.max(.2,1-S.armor)),col,3.5,true)}}
}
function wbHud(show){
  if(!WB.el){if(!show)return;const e=document.createElement('div');e.id='wbh';e.style.cssText='position:fixed;top:92px;left:50%;transform:translateX(-50%);width:min(360px,70vw);z-index:18;pointer-events:none;text-align:center;font-size:12px;color:#fff;text-shadow:0 1px 3px #000;display:none';document.body.appendChild(e);WB.el=e}
  WB.el.style.display=show?'block':'none';if(!show)return;
  const st=WB.st,D=WBDEF[st.tier],hp=wbHp(),pct=Math.max(0,hp/st.max*100),left=Math.max(0,WB_LEN-Math.floor(wbSec()));
  const h='<b style="font-size:14px;color:'+hex6(D.col)+'">월드 보스 · '+D.name+'</b> <span>'+D.where+' · '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+'</span>'
    +'<div style="height:9px;margin:3px 0;background:rgba(0,0,0,.7);border:1px solid #cbb27a;border-radius:4px;overflow:hidden"><div style="height:100%;width:'+pct.toFixed(1)+'%;background:#e0301a"></div></div>'
    +'<div>'+fmtN(hp)+' / '+fmtN(st.max)+(st.mine?' · 내 순위 '+st.rank+'위':'')+'</div>';
  if(h!==WB.hud){WB.hud=h;WB.el.innerHTML=h}
}
function wbUpdate(dt){
  if(!SES.pf||SES.pf.level<WB_MIN){if(WB.mob)wbRemove(false);wbHud(false);return}
  const sec=wbSec(),day=new Date(wbNow()).toISOString().slice(0,10),who=SES.name+day;
  if(WB.day!==who){WB.day=who;WB.st=null;WB.said={};WB.first=false;WB.noClaim=false;WB.seen=false;WB.pend=WB.sent=0}
  const D=WBDEF[SES.pf.level>=WB_HI?2:1];
  if(sec>=-60&&sec<0&&!WB.said.soon){WB.said.soon=true;UI.toast('1분 뒤 '+D.where+'에 월드 보스가 나타납니다!',4000)}
  const near=sec>=-5&&sec<WB_LEN+30;
  WB.poll-=dt;
  /* while the event runs: every 2 s (sooner for the last blow). Afterwards: once, to collect an unclaimed reward */
  if(near||(sec>0&&!WB.first)){
    if(WB.poll<=0||(WB.mob&&wbHp()<=0&&WB.poll<=1.4)){WB.poll=2;WB.first=true;wbSync()}
  }
  const st=WB.st,away=DG.on||DU.on;
  const on=!!(st&&st.active&&sec>=-5&&sec<WB_LEN);
  if(on){
    if(!WB.said.on){WB.said.on=true;WB.seen=true;UI.toast('월드 보스 '+WBDEF[st.tier].name+' 출현! ('+WBDEF[st.tier].where+')',5000);sfx('boom')}
    if(!away&&(!WB.mob||WB.mob.dead||!MOBS.includes(WB.mob)))wbSpawn();
  }else{
    if(WB.mob)wbRemove(!!(st&&st.killed));
    if(WB.seen&&st&&sec>=WB_LEN&&!st.killed){WB.seen=false;UI.toast('월드 보스가 사라졌습니다',4000)}
  }
  if(st&&st.killed&&st.mine>=st.max/100&&!st.claimed&&!WB.noClaim&&!WB.claiming&&!away&&!UI.modal&&P&&!P.dead)wbClaim();
  const m=WB.mob;
  if(m&&!m.dead&&!away){
    if(m.spawning){m.sp-=dt;if(m.sp<=0)m.spawning=false}
    m.age+=dt;m.x=m.tx=WBDEF[m.wb].x;m.z=m.tz=WBDEF[m.wb].z;m.kx=m.kz=0;m.freeze=0;if(m.flash>0)m.flash-=dt;
    if(m.burnT>0){m.burnT-=dt;wbHit(m.burnD*dt)}
    m.maxHp=st.max;m.hp=Math.max(1,wbHp());
    if(m.warn){m.st-=dt;if(m.st<=0){m.warn=false;m.state='chase'}}
    if(!P.dead)faceM(m,P.x-m.x,P.z-m.z,dt,4);
    if(!m.spawning)wbAttack(m,dt);
  }
  wbHud(on&&!away);
}
