/* ---------------- 두 번째 섬 · 등대 마을: 집·가게·소품, 그리고 마을 바깥의 들판 (isleBuild에서 호출) ---------------- */
function isleVillage(c){
  const {G0,X,Z,TX,TZ,R,low,cnt,im,done}=c;
  const lerpA=(a,b,t)=>a+(b-a)*t;
  const stone=M(0x7a7882,{roughness:1}),stoneL=M(0xb8b4c0,{roughness:1}),beam=M(0x3a2a20,{roughness:.9}),beamD=M(0x24180f,{roughness:.9});
  const wood=M(0x8a6440,{roughness:.9}),woodL=M(0xb08a58,{roughness:.9}),hay=M(0xd8b858,{roughness:1}),rope=M(0xd8c090,{roughness:1});
  const glassM=EM(0xffd27a,.75),leaf=M(0x4aa04a,{roughness:.9});
  const ROOFS=[0x3a4a6a,0x6a2a3a,0x2e4a5a,0x4a3a6a,0x5a3030,0x2e5a4a],WALLS=[0xb8b4aa,0xaaa6a0,0xc4bcae,0xa8a8b0,0xbcb4a4];
  const stoneM=M(0x8e8a96,{roughness:.95}),stoneD=M(0x5e5a68,{roughness:1}),stoneB=M(0xb4b0bc,{roughness:.9}),slate=M(0x3a4a6a,{roughness:.7}),crim=M(0x8a2a34,{roughness:.8}),gold=M(0xe0b84a,{metalness:.7,roughness:.35}),dark=M(0x14141c);
  const SHUT=[0x2a7a9a,0xc8483a,0x3a9a6a,0xd88a2a,0x7a4aa8];
  const FL=[0xff7aa8,0xffd24a,0xffffff,0xb48aff,0x7ae8ff,0xff9a5a];
  /* local (lx,lz) of a building -> world */
  const wp=(x,z,th,lx,lz)=>[x+lx*Math.cos(th)+lz*Math.sin(th),z-lx*Math.sin(th)+lz*Math.cos(th)];
  const obstLine=(x,z,th,w,d,r)=>{const n=Math.max(1,Math.ceil(w/(r*1.6)));for(let i=0;i<n;i++){const lx=n===1?0:-w/2+r*.8+(w-r*1.6)*i/(n-1),p=wp(x,z,th,lx,0);addObst(p[0],p[1],r)}};

  /* ---- small things ---- */
  const flowerPot=(g,x,y,z,col)=>{CY(.2,.15,.3,M(0xb8683a),x,y+.15,z,g,7);SP(.2,EM(col,.35),x,y+.42,z,g,6,5);SP(.1,leaf,x+.12,y+.36,z+.05,g,5,4)};
  const barrel=(g,x,z,s)=>{s=s||1;CY(.42*s,.38*s,.9*s,wood,x,.45*s,z,g,10);for(const y of[.2,.7])CY(.44*s,.44*s,.06*s,beamD,x,y*s,z,g,10)};
  const crate=(g,x,z,s,ry)=>{const b=BX(.8*s,.8*s,.8*s,woodL,x,.4*s,z,g);b.rotation.y=ry||0;BX(.84*s,.08*s,.84*s,beam,x,.8*s,z,g).rotation.y=ry||0;return b};
  const lamp=(x,z,glowOn)=>{const g=grp(x,0,z,G0);CY(.1,.14,3.4,M(0x2e2e38,{metalness:.5}),0,1.7,0,g,6);BX(.5,.08,.5,M(0x2e2e38,{metalness:.5}),0,3.45,0,g);SP(.26,EM(0xfff0b0,1.6),0,3.7,0,g,8,6);CN(.4,.3,M(0x2e2e38),0,4.05,0,g,6);
    if(glowOn){const gl=glow(0xffe8a0,4.4,.45);gl.position.set(x,3.7,z);G0.add(gl)}addObst(x,z,.25)};
  const bench=(x,z,th)=>{const g=grp(x,0,z,G0);g.rotation.y=th;BX(2.2,.14,.55,woodL,0,.55,0,g);BX(2.2,.5,.1,woodL,0,.9,-.26,g);for(const s of[-.9,.9])BX(.12,.55,.5,beam,s,.28,0,g);addObst(x,z,1)};
  const well=(x,z)=>{const g=grp(x,0,z,G0);CY(1.3,1.4,1,stoneL,0,.5,0,g,14);CY(1,1,.1,M(0x1a5a8a),0,.98,0,g,14);for(const s of[-1.15,1.15])BX(.18,2.2,.18,beam,s,2,0,g);BX(2.8,.16,1.6,M(0x8a4a3a),0,3.15,0,g).rotation.z=0;
    const roof=BX(3,.14,1.8,M(0xb85a3a),0,3.3,0,g);const r2=BX(3,.14,1.8,M(0xb85a3a),0,3.3,0,g);roof.rotation.x=.45;r2.rotation.x=-.45;roof.position.z=.45;r2.position.z=-.45;CY(.05,.05,1.4,rope,0,2.4,0,g,5);const bk=CY(.2,.17,.3,wood,0,1.7,0,g,8);addObst(x,z,1.6)};
  const sign=(x,z,th,col)=>{const g=grp(x,0,z,G0);g.rotation.y=th;CY(.1,.12,2.6,beam,0,1.3,0,g,6);const a=BX(1.8,.5,.1,woodL,.6,2.2,0,g);BX(.2,.5,.1,woodL,1.6,2.2,0,g).rotation.z=.8;BX(1.2,.14,.12,M(col),.5,2.2,.06,g);addObst(x,z,.3)};
  const cart=(x,z,th)=>{const g=grp(x,0,z,G0);g.rotation.y=th;BX(2.6,.2,1.5,woodL,0,.9,0,g);for(const s of[-1,1]){BX(2.6,.5,.1,wood,0,1.2,s*.7,g);const w=mesh(new THREE.TorusGeometry(.6,.09,5,14),beam,0,.62,s*.82,g);}CY(.07,.07,3,beam,-2.4,.9,0,g,5).rotation.z=Math.PI/2;
    for(let i=0;i<5;i++)SP(.3,EM([0xe84a3a,0xffa83a,0x6ac24a][i%3],.2),-.8+i*.4,1.35,(i%2?.2:-.2),g,7,5);addObst(x,z,1.5)};
  const rack=(x,z,th)=>{const g=grp(x,0,z,G0);g.rotation.y=th;for(const s of[-1.6,1.6])CY(.09,.1,2.4,beam,s,1.2,0,g,5);CY(.06,.06,3.5,beam,0,2.3,0,g,5).rotation.z=Math.PI/2;
    for(let i=0;i<7;i++){const f=SP(.14,M(i%2?0xc8d8e0:0xe0b898),-1.35+i*.45,1.85,0,g,6,5);f.scale.set(.5,1.9,.4)}BX(2.8,.5,.06,M(0x6a8a98,{side:THREE.DoubleSide}),0,1.5,.1,g);addObst(x,z,1.7)};
  const boatBeached=(x,z,th,col)=>{const g=grp(x,0,z,G0);g.rotation.y=th;const h=mesh(new THREE.SphereGeometry(1.5,12,6,0,TAU,Math.PI/2,Math.PI/2),M(col,{side:THREE.DoubleSide}),0,.9,0,g);h.scale.set(.7,.7,2);h.rotation.x=Math.PI;h.position.y=1.5;BX(.2,.1,3,woodL,0,1.55,0,g);for(const s of[-.8,.8])BX(1.4,.08,.2,woodL,0,1.2,s,g);addObst(x,z,2.2)};
  const haystack=(x,z,s)=>{const g=grp(x,0,z,G0);CY(1.5*s,1.6*s,1.4*s,hay,0,.7*s,0,g,10);const t=CN(1.5*s,1.6*s,hay,0,2.1*s,0,g,10);SP(.12,beam,0,2.95*s,0,g,5,4);addObst(x,z,1.6*s)};
  const scarecrow=(x,z,th)=>{const g=grp(x,0,z,G0);g.rotation.y=th;CY(.07,.09,2.6,beam,0,1.3,0,g,5);BX(2,.1,.1,beam,0,2.1,0,g);SP(.3,M(0xe8d8a8),0,2.7,0,g,8,6);CN(.55,.4,M(0x6a4a2e),0,3.05,0,g,8);BX(.8,1,.3,M(0xc8483a),0,1.7,0,g);addObst(x,z,.4)};
  const fence=(x0,z0,x1,z1,y)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/2.4)),th=Math.atan2(x1-x0,z1-z0);
    for(let i=0;i<=n;i++){const px=lerpA(x0,x1,i/n),pz=lerpA(z0,z1,i/n);CY(.1,.12,1.2,beam,px,.6+(y||0),pz,G0,5)}
    for(const h of[.5,.95]){const m=BX(.08,.1,L,woodL,(x0+x1)/2,h+(y||0),(z0+z1)/2,G0);m.rotation.y=th}};

  /* ---- doors & windows (local, front = +z) ---- */
  const door=(g,x,z,ry,col)=>{const d=grp(x,0,z,g);d.rotation.y=ry||0;BX(1.7,2.5,.22,beam,0,1.25+.55,0,d);BX(1.2,2.15,.16,M(col||0x6a3a22),0,1.075+.55,.08,d);BX(1.0,.1,.18,beamD,0,1.35+.55,.1,d);SP(.07,M(0xe8b73a,{metalness:.6}),.38,1.1+.55,.2,d,6,5);BX(2,.18,.9,stone,0,.5+.1,.5,d);
    const ln=SP(.17,EM(0xffb04a,1.5),1.25,2.2+.55,.25,d,6,5);BX(.06,.06,.4,beamD,1.25,2.45+.55,.12,d)};
  const win=(g,x,y,z,ry,shc,box)=>{const w=grp(x,y,z,g);w.rotation.y=ry||0;BX(1.15,1.2,.14,beamD,0,0,0,w);BX(.86,.92,.08,glassM,0,0,.05,w);BX(.07,.92,.1,beamD,0,0,.07,w);BX(.86,.07,.1,beamD,0,0,.07,w);
    for(const s of[-1,1])BX(.38,1.05,.08,M(shc),s*.74,0,.03,w);BX(1.4,.1,.3,stoneL,0,-.68,.1,w);
    if(box){BX(1.2,.24,.28,wood,0,-.82,.26,w);for(let i=0;i<5;i++)SP(.1,EM(FL[(i+(shc&3))%6],.3),-.46+i*.23,-.62,.26,w,5,4)}};

  /* ---- a proper house: stone footing, half-timbered walls, overhanging gable roof, chimney, windows on every side ---- */
  const house=o=>{
    const {x,z,th,w,d,h1}=o,fl=o.floors||1,h2=o.h2||2.6,g=grp(x,0,z,G0);g.rotation.y=th;
    const wall=M(o.wall,{roughness:.92}),roof=M(o.roof,{roughness:.78}),roofD=M(0x2a2420,{roughness:.9});
    BX(w+.6,.6,d+.6,stone,0,.3,0,g);
    BX(w,h1,d,wall,0,.6+h1/2,0,g);
    for(const sx of[-1,1])for(const sz of[-1,1])BX(.3,h1+.1,.3,beam,sx*w/2,.6+h1/2,sz*d/2,g);
    BX(w+.1,.18,d+.1,beam,0,.6+h1,0,g);BX(w+.08,.14,d+.08,beamD,0,.66,0,g);
    for(const s of[-1,1]){BX(.16,h1-.1,.1,beam,s*w*.26,.6+h1/2,d/2+.02,g);BX(.16,h1-.1,.1,beam,s*w*.26,.6+h1/2,-d/2-.02,g)}
    let top=.6+h1,ww=w,dd=d;
    if(fl===2){const y2=top;ww=w+.5;dd=d+.5;BX(ww,h2,dd,M(o.wall2||o.wall,{roughness:.92}),0,y2+h2/2,0,g);BX(ww+.1,.16,dd+.1,beam,0,y2+.08,0,g);BX(ww+.1,.18,dd+.1,beam,0,y2+h2,0,g);
      for(const sx of[-1,1])for(const sz of[-1,1])BX(.28,h2,.28,beam,sx*ww/2,y2+h2/2,sz*dd/2,g);
      for(const s of[-1,1]){BX(.16,h2-.1,.1,beam,s*ww*.24,y2+h2/2,dd/2+.02,g);BX(.16,h2-.1,.1,beam,s*ww*.24,y2+h2/2,-dd/2-.02,g)}
      for(const s of[-1,1])BX(.2,.5,.6,beam,s*ww*.4,y2-.2,dd/2-.1,g).rotation.x=.5;
      top=y2+h2;
      /* balcony over the door */
      BX(ww*.5,.12,1.1,woodL,0,y2+.06,dd/2+.55,g);BX(ww*.5,.1,.08,beam,0,y2+.95,dd/2+1.08,g);for(const s of[-1,-.5,0,.5,1])BX(.07,.85,.07,beam,s*ww*.24,y2+.5,dd/2+1.08,g);for(const s of[-1,1])BX(.1,.9,1.1,beam,s*ww*.25,y2+.5,dd/2+.55,g)}
    /* gable roof: two slabs (open ends) + wall-coloured gable ends + trim */
    const rh=(o.rh||3.6)+(fl===2?.4:0),hs=(dd+1.8)/2,L=Math.hypot(hs,rh),al=Math.atan2(rh,hs),y0=top+.05-rh*(1-(dd/2)/hs);
    for(const s of[-1,1]){const sl=BX(ww+1.5,.2,L+.1,roof,0,y0+rh/2,s*hs/2,g);sl.rotation.x=s*al;
      BX(ww+1.55,.12,.18,roofD,0,y0-.02,s*(hs+.05),g).rotation.x=0;
      for(let i=1;i<5;i++){const t=i/5,q=BX(ww+1.52,.05,.1,roofD,0,y0+rh*t+.14,s*hs*(1-t)*.98,g);q.rotation.x=s*al}}
    BX(ww+1.6,.18,.34,roofD,0,y0+rh+.1,0,g);
    const gw=new THREE.Mesh(prismGeo(dd,.05+rh*(dd/2)/hs,ww-.02),wall);gw.position.set(0,top,0);g.add(gw);gw.castShadow=true;
    for(const s of[-1,1]){win(g,s*(ww/2+.04),top+rh*.18,0,s*Math.PI/2,o.shut,false);BX(.12,.12,dd+1.8,beamD,s*(ww/2+.78),y0-.02,0,g)}
    const ch=BX(.85,rh+1.4,.85,stone,ww*.28,top+rh*.5,-dd*.2,g);BX(1.05,.18,1.05,M(0x5a5650),ww*.28,top+rh*1.2+.7,-dd*.2,g);
    /* door, windows */
    door(g,o.doorX||0,dd/2-(fl===2?.25:0)+.02,0,o.door);
    const wy=.6+h1*.58;
    if(w>=6){for(const s of[-1,1])win(g,s*w*.33,wy,d/2+.04,0,o.shut,true)}else win(g,w*.3,wy,d/2+.04,0,o.shut,true);
    for(const s of[-1,1]){win(g,s*(w/2+.04),wy,d*.22,s*Math.PI/2,o.shut,false);win(g,s*(w/2+.04),wy,-d*.22,s*Math.PI/2,o.shut,false);win(g,s*w*.3,wy,-d/2-.04,Math.PI,o.shut,false)}
    if(fl===2){const y2=.6+h1+h2*.5;for(const s of[-1,0,1])if(s||ww>7)win(g,s*ww*.3,y2,dd/2+.04,0,o.shut,s===0);for(const s of[-1,1]){win(g,s*(ww/2+.04),y2,0,s*Math.PI/2,o.shut,false)}}
    if(false&&o.porch){const pr=BX(2.8,.12,1.6,roof,0,3.15,dd/2+.8,g);pr.rotation.x=.25;for(const s of[-1,1])CY(.08,.1,3,beam,s*1.25,1.5,dd/2+1.35,g,5)}
    obstLine(x,z,th,w,d,Math.max(2.2,d*.5));
    /* corner turret with a pointed cap + a banner on the front */
    {const tx=(ww/2+.2)*(o.v%2?1:-1),tz=-dd/2-.1,tr=1.5,th2=top+2.6;CY(tr,tr+.15,th2,stoneM,tx,th2/2,tz,g,12);CY(tr+.35,tr+.2,.5,stoneD,tx,th2,tz,g,12);CN(tr+.55,3.2,slate,tx,th2+1.85,tz,g,12);BX(.05,.7,.12,dark,tx,th2*.6,tz+tr,g);SP(.1,gold,tx,th2+3.6,tz,g,5,4)
      const bn=BX(.9,2.4,.06,[crim,M(0x24407a)][o.v%2],-w*.3*(o.v%2?1:-1),.6+h1*.62,dd/2+.2,g);SP(.17,gold,-w*.3*(o.v%2?1:-1),.6+h1*.7,dd/2+.25,g,6,5)}
    for(const s2 of[-1,1]){const t=CY(.05,.07,.6,M(0x2e2e38,{metalness:.5}),s2*1.45,2.9,dd/2+.2,g,5);SP(.14,EM(0xff9a3a,1.8),s2*1.45,3.3,dd/2+.2,g,6,5)}
    return g};

  /* ---- landmarks ---- */
  /* ---- castle building blocks ---- */
  const merlons=(g,w,d,y,s2)=>{s2=s2||1;const n1=Math.max(2,Math.round(w/1.7)),n2=Math.max(2,Math.round(d/1.7));
    for(let i=0;i<n1;i++)for(const sz of[-1,1])BX(.95*s2,1.1*s2,.9*s2,stoneB,-w/2+.6+(w-1.2)*i/(n1-1),y+.55*s2,sz*(d/2-.45),g);
    for(let i=1;i<n2-1;i++)for(const sx of[-1,1])BX(.9*s2,1.1*s2,.95*s2,stoneB,sx*(w/2-.45),y+.55*s2,-d/2+.6+(d-1.2)*i/(n2-1),g)};
  const banner=(g,x,y,z,ry,col,h)=>{const b=grp(x,y,z,g);b.rotation.y=ry||0;BX(.12,.12,.12,gold,0,h/2+.1,0,b);BX(1.8,.1,.14,gold,0,h/2+.05,0,b);BX(1.6,h,.06,col,0,0,.04,b);const tri=CN(.8,.9,col,0,-h/2-.35,.04,b,3);tri.rotation.x=Math.PI;tri.scale.set(1,1,.08);SP(.3,gold,0,h*.1,.1,b,8,6)};
  const roundTower=(g,x,z,r,h,roofM,cone)=>{
    CY(r*.95,r*1.08,h,stoneM,x,h/2,z,g,16);for(const yy of[h*.35,h*.7])CY(r+.12,r+.12,.35,stoneD,x,yy,z,g,16);
    CY(r+.9,r+.35,1.6,stoneD,x,h+.2,z,g,16);CY(r+1,r+1,.4,stoneB,x,h+1.2,z,g,16);
    for(let i=0;i<10;i++){const a=i/10*TAU;BX(.9,1,.9,stoneB,x+Math.cos(a)*(r+.75),h+1.9,z+Math.sin(a)*(r+.75),g).rotation.y=-a}
    for(let i=0;i<4;i++){const a=i*Math.PI/2+.3;BX(.22,1.4,.12,dark,x+Math.cos(a)*r*.96,h*.52,z+Math.sin(a)*r*.96,g).rotation.y=-a+Math.PI/2;BX(.5,.7,.12,EM(0xffc86a,.9),x+Math.cos(a+.9)*r*.97,h*.82,z+Math.sin(a+.9)*r*.97,g).rotation.y=-a-.9+Math.PI/2}
    if(cone){const ch=r*3.2;CN(r+1.5,ch,roofM||slate,x,h+1.4+ch/2,z,g,16);CY(.06,.07,2.4,gold,x,h+1.4+ch+1.1,z,g,5);const f=BX(1.4,.8,.05,crim,x+.75,h+1.4+ch+1.7,z,g);}};
  const brazier=(g,x,z,sc)=>{sc=sc||1;CY(.14*sc,.2*sc,1.2*sc,M(0x2e2e38,{metalness:.5}),x,.6*sc,z,g,6);CY(.45*sc,.28*sc,.4*sc,M(0x2e2e38,{metalness:.5}),x,1.35*sc,z,g,8);SP(.32*sc,EM(0xff8a2a,2),x,1.7*sc,z,g,6,5)};
  /* the citadel: two fortress wings with keeps and round towers, joined by a great arch the road runs through */
  const citadel=(x,z)=>{const S=.62,g=grp(x,0,z,G0),WH=11;g.scale.setScalar(S);
    BX(66,.8,26,stone,0,.4,-1,g);
    for(const sx of[-1,1]){const cx=sx*17;
      BX(20,WH,12,stoneM,cx,.8+WH/2,0,g);BX(20.6,.5,12.6,stoneD,cx,WH+.9,0,g);
      /* wall courses + arrow slits + glowing windows on the plaza side */
      for(const yy of[3.4,7])BX(20.2,.28,12.2,stoneD,cx,yy,0,g);
      for(let i=0;i<5;i++){BX(.4,1.5,.12,dark,cx-7.5+i*3.75,6,6.05,g);BX(.8,1.2,.1,EM(0xffc86a,.85),cx-7.5+i*3.75,9.1,6.05,g)}
      /* parapet merlons on top */
      const mg=grp(cx,WH+1.15,0,g);merlons(mg,20,12,0,1.1);
      /* tall keep at the back outer corner */
      const kx=sx*21,kz=-2.2;BX(9.4,.8,9.4,stoneD,kx,.4,kz,g);BX(9,25,9,stoneM,kx,.8+12.5,kz,g);for(const yy of[6,12,18])BX(9.3,.35,9.3,stoneD,kx,yy,kz,g);
      for(const sx2 of[-1,1])for(const sz2 of[-1,1])BX(1,25.4,1,stoneB,kx+sx2*4.5,13,kz+sz2*4.5,g);
      for(let i=0;i<3;i++)for(const w2 of[-2,2]){BX(.9,1.6,.12,EM(0xffc86a,.95),kx+w2,8+i*5.6,kz+4.55,g);BX(.2,1.7,.1,dark,kx+w2,8+i*5.6,kz+4.58,g)}
      BX(10,.6,10,stoneD,kx,26,kz,g);const kg=grp(kx,26.3,kz,g);merlons(kg,10,10,0,1.1);
      const roof=CN(7.6,10,slate,kx,26.6+5,kz,g,4);roof.rotation.y=Math.PI/4;CY(.08,.1,3,gold,kx,26.6+11.5,kz,g,5);BX(2.2,1.2,.06,crim,kx+1.2,26.6+12.4,kz,g);
      banner(g,kx,17,kz+4.7,0,sx<0?crim:M(0x24407a),6.4);
      for(const dz of[-3.5,3.5])addObst(...wp(x,z,0,cx*S,dz*S),3.2*S);for(const dx of[-5,5])addObst(...wp(x,z,0,(cx+dx)*S,0),3.4*S)}
    /* great arch over the road */
    BX(16.4,5.2,11.5,stoneM,0,.8+WH-3+2.6+.3,0,g);BX(17,.6,12,stoneD,0,WH+3.4,0,g);BX(16.6,.5,11.7,stoneD,0,WH-3.4,0,g);
    {const mg=grp(0,WH+3.7,0,g);merlons(mg,17,12,0,1.2)}
    for(const sx of[-1,1]){BX(1.4,8.8,11.7,stoneB,sx*7.6,4.4,0,g)}
    for(let i=0;i<7;i++){CY(.07,.07,3.2,M(0x2e2e38,{metalness:.6}),-3.6+i*1.2,WH-4.6,5.7,g,5)}BX(8.4,.2,.3,M(0x2e2e38,{metalness:.6}),0,WH-3.2,5.7,g);
    BX(5,3,.18,crim,0,WH+1,6.05,g);SP(1,gold,0,WH+1.1,6.15,g,10,8);SP(.5,M(0x14141c),0,WH+1.1,6.35,g,8,6);
    for(const sx of[-1,1])BX(.9,1.8,.12,EM(0xffc86a,.95),sx*5,WH+1,6.05,g);
    /* central tower on the arch */
    BX(8,11,8,stoneM,0,WH+3.6+5.5,0,g);for(const yy of[WH+8,WH+12])BX(8.3,.35,8.3,stoneD,0,yy,0,g);BX(8.8,.6,8.8,stoneD,0,WH+3.6+11.2,0,g);{const mg=grp(0,WH+3.6+11.5,0,g);merlons(mg,9,9,0,1.1)}
    {const r=CN(6.4,9,slate,0,WH+3.6+11.5+4.5,0,g,4);r.rotation.y=Math.PI/4;CY(.09,.11,3.6,gold,0,WH+3.6+11.5+10.8,0,g,5);BX(2.6,1.4,.06,crim,1.4,WH+3.6+11.5+11.8,0,g)}
    for(const dz of[-1,1])for(let i=0;i<3;i++)BX(.9,1.8,.12,EM(0xffc86a,.95),-2.2+i*2.2,WH+9,dz*4.05,g);
    /* flanking round towers at the arch */
    for(const sx of[-1,1]){roundTower(g,sx*9.4,6.4,4,21,crim,true);roundTower(g,sx*28.6,5.6,3.6,16,slate,true);brazier(g,sx*5.2,8.6,1.1);brazier(g,sx*13.5,7.8,1)}
    for(const sx of[-1,1])addObst(...wp(x,z,0,sx*9.4*S,6.4*S),4.3*S),addObst(...wp(x,z,0,sx*28.6*S,5.6*S),3.9*S);
    banner(g,-13,7.5,6.1,0,crim,5);banner(g,13,7.5,6.1,0,M(0x24407a),5);banner(g,-22,7.5,6.1,0,M(0x24407a),5);banner(g,22,7.5,6.1,0,crim,5);
    const gl=glow(0xffc86a,16,.35);gl.position.set(x,9,z+4);G0.add(gl);ISLE.pulse.push({s:gl,b:.35,ph:0});
    return g};
  /* curtain wall with round towers and gatehouses; arcs between the gaps (east/west gates, north citadel, south harbour) */
  const castleWall=()=>{
    const RW=48,WH2=3.6,arcs=[[.14,1.3],[1.98,Math.PI-.14],[-Math.PI+.14,-2.0],[-1.14,-.14]],gates=[0,Math.PI];
    const mer=im(new THREE.BoxGeometry(1,1,1),stoneB,320,true);let mk=0;
    const pt=(a,r)=>[TX+Math.cos(a)*(r||RW),TZ+Math.sin(a)*(r||RW)];
    for(const[a0,a1]of arcs){const n=Math.max(2,Math.ceil((a1-a0)*RW/6));
      for(let i=0;i<n;i++){const t0=a0+(a1-a0)*i/n,t1=a0+(a1-a0)*(i+1)/n,p0=pt(t0),p1=pt(t1),mx=(p0[0]+p1[0])/2,mz=(p0[1]+p1[1])/2,len=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),ry=-Math.atan2(p1[1]-p0[1],p1[0]-p0[0]),tm=(t0+t1)/2;
        const w=BX(len+.15,WH2,3,stoneM,mx,WH2/2,mz,G0);w.rotation.y=ry;const w2=BX(len+.3,.5,3.6,stoneD,mx,WH2+.2,mz,G0);w2.rotation.y=ry;const w3=BX(len+.3,.4,3.4,stoneD,mx,3,mz,G0);w3.rotation.y=ry;
        const inn=pt(tm,RW-1.5+.6);BX(.45,1.1,len*.95,stoneB,inn[0],WH2+.9,inn[1],G0).rotation.y=ry+Math.PI/2*0;
        for(let k=0;k<3;k++){const f=(k+.5)/3,px=lerpA(p0[0],p1[0],f),pz=lerpA(p0[1],p1[1],f),o=pt(tm,RW+1.15),ox=(o[0]-mx),oz=(o[1]-mz);if(mk<320){instSet(mer,mk++,px+ox,WH2+1.2,pz+oz,.95,1.1,1.1,ry,0xb4b0bc)}}
        if(i%2===0){const ar=pt(tm,RW+1.52);BX(.2,1.5,.12,dark,ar[0],5.2,ar[1],G0).rotation.y=ry}
        addObst(mx,mz,2.4);if(len>5)addObst(lerpA(p0[0],p1[0],.25),lerpA(p0[1],p1[1],.25),2.2)}
      /* towers at both ends + one in the middle of long arcs */
      const ts=[a0,a1];if(a1-a0>.7)ts.push((a0+a1)/2);
      for(const t of ts){const p=pt(t),gate=gates.some(gx=>Math.abs(Math.abs(t)-Math.abs(gx))<.2&&true)||Math.abs(t-1.3)<.01||Math.abs(t-1.98)<.01;roundTower(G0,p[0],p[1],gate?2.4:2.1,gate?8:6,t>0?crim:slate,true);addObst(p[0],p[1],gate?2.8:2.5);
        if(gate){const q=pt(t,RW-3.4),b=grp(q[0],0,q[1],G0);banner(b,0,3.4,0,-t+Math.PI/2,crim,2.8)}}}
    done(mer,mk);
    /* gate lintels + braziers */
    for(const gx of gates){const p=pt(gx),ry=-Math.atan2(Math.cos(gx),-Math.sin(gx));const b=BX(2,1.4,2*RW*Math.sin(.14)+.4,stoneM,p[0],WH2+2.6,p[1],G0);b.rotation.y=0;b.scale.set(1,1,1);
      const gg=grp(p[0],0,p[1],G0);for(const s of[-1,1])brazier(gg,0,s*3.4,1)}
    /* harbour gate: two beacon braziers, no wall */
    {const h1=pt(1.3),h2=pt(1.98);for(const q of[h1,h2]){const gg=grp(q[0],0,q[1]+4,G0);brazier(gg,0,0,1.3)}}
  };
  const inn=(x,z,th)=>{const g=grp(x,0,z,G0);g.rotation.y=th;g.scale.setScalar(.75);
    BX(17,.8,10,stone,0,.4,0,g);BX(16,6,9,stoneM,0,3.8,0,g);BX(16.4,.5,9.4,stoneD,0,6.9,0,g);BX(15.4,3.6,8.4,M(0xcfc6b0),0,8.9,0,g);for(const sx of[-1,0,1])BX(.3,3.7,8.6,beam,sx*5.2,8.9,0,g);BX(16,.4,9,beamD,0,10.8,0,g);BX(15.8,.3,8.8,beamD,0,7.2,0,g);
    for(const s of[-1,1]){const sl=BX(17.4,.3,6.6,slate,0,11.9,s*2.8,g);sl.rotation.x=-s*.62}BX(17.5,.4,.5,M(0x14202e),0,13.5,0,g);
    for(const sx of[-1,0,1]){BX(.9,1.7,.14,EM(0xffc86a,.9),sx*5.2+2.6,3.8,4.55,g);BX(.9,1.4,.14,EM(0xffc86a,.9),sx*5.2+2.6,9,4.25,g);BX(1.4,2.8,.2,beamD,sx*5.2,2.2,4.5,g)}
    BX(2.6,3.6,.26,beam,0,2.6,4.6,g);BX(2,3.2,.2,M(0x5a3a22),0,2.4,4.7,g);CN(1.6,.8,slate,0,4.7,4.9,g,3).rotation.x=Math.PI/2;
    roundTower(g,-8.6,-4.4,2.2,10,crim,true);roundTower(g,8.6,-4.4,2.2,10,slate,true);
    BX(.12,.12,1.8,gold,5.6,5.6,5.3,g);BX(1.3,1,.12,woodL,5.6,5.1,6,g);SP(.26,EM(0xffc84a,.9),5.6,5.1,6.1,g,8,6);
    for(let i=0;i<4;i++)barrel(g,-9.6,3.4-i*1.1,.9);crate(g,-9.4,-2.5,1,.3);crate(g,-8.2,-3.5,.9,.1);
    for(const q of[[-5,0],[0,0],[5,0]])addObst(...wp(x,z,th,q[0]*1.05,q[1]*.75),2.8);return g};
  const chapel=(x,z,th)=>{const g=grp(x,0,z,G0);g.rotation.y=th;g.scale.setScalar(.65);
    BX(14,.8,22,stone,0,.4,0,g);BX(11,9,18,stoneB,0,5.3,-.6,g);for(const yy of[3.4,7])BX(11.3,.3,18.3,stoneD,0,yy,-.6,g);
    for(const s of[-1,1]){const sl=BX(7.2,.3,19.4,slate,s*3.3,12.4,-.6,g);sl.rotation.z=-s*.82}BX(.6,.5,19.6,gold,0,15,-.6,g);
    for(let i=0;i<5;i++)for(const s of[-1,1]){BX(1,5,1.1,stoneB,s*5.9,3.3,-8+i*3.8,g);BX(.2,3.4,1.5,EM(i%2?0x7ac8ff:0xffa8d0,.85),s*5.52,5.8,-8+i*3.8+1.5,g)}
    /* twin spires at the front */
    for(const s of[-1,1]){const tx=s*4.6,tz=8.6;BX(3.6,18,3.6,stoneB,tx,9.4,tz,g);for(const yy of[6,12])BX(3.9,.3,3.9,stoneD,tx,yy,tz,g);BX(.8,2.4,.14,EM(0xffc86a,.9),tx,10,tz+1.85,g);BX(.8,2.4,.14,EM(0xffc86a,.9),tx,15,tz+1.85,g);const sp=CN(3,12,slate,tx,18.4+6,tz,g,4);sp.rotation.y=Math.PI/4;SP(.3,gold,tx,18.4+12.2,tz,g,6,5)}
    /* rose window + great doors */
    BX(5.6,1.2,.3,stoneD,0,12,10,g);mesh(new THREE.TorusGeometry(2.2,.22,6,24),gold,0,10.6,9.8,g,false);const rose=mesh(new THREE.CircleGeometry(2.1,24),EM(0xffd2e8,.9),0,10.6,9.75,g,false);
    BX(3.2,5.4,.4,stoneD,0,3.4,10.2,g);BX(2.6,4.8,.3,M(0x4a2a1a),0,3.1,10.3,g);BX(.12,4.6,.1,gold,0,3.1,10.5,g);
    for(const s of[-1,1])brazier(g,s*3.2,11.4,1);
    const gl=glow(0xffd88a,12,.3);gl.position.set(x,8,z);G0.add(gl);
    for(const q of[[0,-6],[0,0],[0,6],[-4.6,8.6],[4.6,8.6]])addObst(...wp(x,z,th,q[0]*.65,q[1]*.65),2.4);return g};
  const windmill=(x,z,th)=>{const g=grp(x,0,z,G0);g.rotation.y=th;CY(2.6,3.6,10,M(0xece4d0,{roughness:.95}),0,5.6,0,g,12);BX(5.4,.5,5.4,stone,0,.25,0,g).rotation.y=.4;for(let i=0;i<4;i++)BX(.18,10,.18,beam,Math.cos(i*1.57+.4)*3.1,5.6,Math.sin(i*1.57+.4)*3.1,g);
    for(let i=0;i<3;i++)CY(2.7-i*.05,2.7-i*.05,.2,beamD,0,2.5+i*3.4,0,g,12);
    CN(3.1,3.2,M(0xb84a3a),0,12.5,0,g,12);BX(1.3,2.3,.2,M(0x5a3a22),0,1.6,3.5,g);for(const s of[-1,1])BX(.8,1.1,.12,glassM,s*0,0,0,g);win(g,0,6.4,3.15,0,0x2a7a9a,true);win(g,0,9.4,2.7,0,0x2a7a9a,false);
    const hub=grp(0,10.2,3.6,g);SP(.55,beam,0,0,0,hub,8,6);const sails=grp(0,0,.3,hub);
    for(let i=0;i<4;i++){const arm=grp(0,0,0,sails);arm.rotation.z=i*Math.PI/2;BX(.2,8.6,.18,beam,0,4.4,0,arm);const cl=BX(1.9,6,.06,M(0xf4f0e6,{side:THREE.DoubleSide}),1.05,5,.1,arm);for(let k=0;k<5;k++)BX(1.9,.07,.1,beam,1.05,2.4+k*1.2,.1,arm)}
    ISLE.mill=sails;addObst(x,z,3.6);return g};

  /* ---- village houses around the plaza ---- */
  try{
    const FP=[[12,16,6],[-10,-7,5],[10,-7,5],[-10,8,5],[0,0,5],[0,-15,5],[26,-14,8],[-27,-17,8],[70,-34,5],[-12,38,6],[-12,56,6],[0,-44,26],[-21,-40,7],[21,-40,7]];
    const fits=(lx,lz,r)=>{if(Math.hypot(lx,lz)+r>RWm-2.5)return false;for(const f of FP)if(Math.hypot(lx-f[0],lz-f[1])<r+f[2])return false;return true};
    const RWm=48;
    const mk=(a,r,i,k)=>{const x=TX+Math.cos(a)*r,z=TZ+Math.sin(a)*r;if(blocked(x,z,3.4))return;const lx=Math.cos(a)*r;if(Math.abs(lx+12)<9&&Math.sin(a)>.3)return;
      const th=Math.atan2(TX-x,TZ-z)+(R()-.5)*.14,v=i;
      const o={x,z,th,v,wall:WALLS[v%5],roof:ROOFS[v%6],shut:SHUT[v%5],door:[0x6a3a22,0x2a5a7a,0x7a2a2a,0x3a6a4a][v%4]};
      if(k==='tall')Object.assign(o,{w:6.4,d:5.4,h1:3.1,h2:2.6,floors:2,wall2:WALLS[(v+2)%5],porch:v%2===0});
      else if(k==='long')Object.assign(o,{w:9,d:5,h1:3.2,porch:true});
      else Object.assign(o,{w:6,d:5,h1:3.1,porch:v%3===0});
      const rad=Math.hypot(o.w,o.d)/2+1.2;if(!fits(x-TX,z-TZ,rad))return;FP.push([x-TX,z-TZ,rad]);house(o);
      /* barrels / crates / bench beside the house */
      const sx=(i%2?1:-1)*(o.w/2+1.4),p=wp(x,z,th,sx,o.d/2-.4);
      if(i%3===0){const gg=grp(p[0],0,p[1],G0);barrel(gg,0,0);barrel(gg,.8,.5,.8);crate(gg,0,-1.1,1,.2)}else if(i%3===1){const gg=grp(p[0],0,p[1],G0);crate(gg,0,0,1,.3);crate(gg,.9,.1,.8,-.2);crate(gg,.4,.2,.7,.5).position.y=1.2}else{const q=wp(x,z,th,sx*.5,o.d/2+2.4);bench(q[0],q[1],th)}};
    const A=[[.45,30,0,'tall'],[1.0,31,1,'cot'],[2.2,31,3,'tall'],[2.75,30,4,'cot'],[3.55,31,6,'cot'],[3.95,30,7,'cot'],[5.5,31,9,'long'],[6.05,30,10,'cot'],[.2,39,11,'cot'],[2.45,39,13,'cot'],[3.75,39,14,'cot'],[5.9,39,16,'cot']];
    for(const a of A)mk(a[0],a[1],a[2],a[3]);
    castleWall();citadel(TX,TZ-44);
    inn(TX+26,TZ-14,Math.atan2(-26,14)+.1);chapel(TX-27,TZ-17,Math.atan2(27,17)-.1);
    windmill(TX+70,TZ-34,.6);ISLE.mill&&0;
  }catch(e){console.error('isle houses',e)}

  /* ---- plaza dressing: flower beds, lamp posts, benches, a well, stalls' goods ---- */
  try{
    for(let i=0;i<12;i++){const a=i/12*TAU+.1;if(Math.abs(Math.sin(a))<.16||Math.abs(Math.cos(a))<.16)continue;const x=Math.cos(a)*15,z=Math.sin(a)*15,g=grp(TX+x,0,TZ+z,G0);g.rotation.y=-a;
      BX(2.6,.5,1.1,wood,0,.27,0,g);BX(2.3,.1,.9,M(0x4a3020),0,.55,0,g);for(let j=0;j<6;j++)SP(.17,EM(FL[(i+j)%6],.4),-1+j*.4,.7,(j%2?.15:-.15),g,6,5);addObst(TX+x,TZ+z,1.1)}
    for(const[x,z]of[[4.5,-18],[-4.5,-18],[0,18],[-18,0],[18,0],[12,-12],[-12,-12],[12,12],[-12,12]])lamp(TX+x,TZ+z,Math.abs(x)+Math.abs(z)>20);
    bench(TX+7,TZ+12,Math.PI);bench(TX-7,TZ-13,0);bench(TX+14,TZ+3,-Math.PI/2);bench(TX-14,TZ-3,Math.PI/2);
    well(TX-22,TZ+14);cart(TX+22,TZ+12,.5);sign(TX+5,TZ-19,0,0xd8453a);
    /* string of lights across the plaza mouth */
  }catch(e){console.error('isle plaza',e)}

  /* ---- roads: a ring road, three more roads out of town, lamp posts along them ---- */
  try{
    const road=M(0xcdbd98,{roughness:1}),edge=M(0xa8946a,{roughness:1});
    const ring=new THREE.Mesh(new THREE.RingGeometry(58,62,96),road);ring.rotation.x=-Math.PI/2;ring.position.set(TX,.035,TZ);ring.receiveShadow=true;G0.add(ring);
    for(const[r0,r1]of[[57.6,58],[62,62.4]]){const e=new THREE.Mesh(new THREE.RingGeometry(r0,r1,96),edge);e.rotation.x=-Math.PI/2;e.position.set(TX,.04,TZ);G0.add(e)}
    for(const[dx,dz]of[[1,0],[-1,0],[0,1]]){const len=82,w=dx?len:3.8,d=dx?3.8:len;const p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),road);p.rotation.x=-Math.PI/2;p.position.set(TX+dx*(46+len/2),.036,TZ+dz*(46+len/2));p.receiveShadow=true;G0.add(p)}
    for(let i=1;i<=4;i++)for(const[dx,dz]of[[1,0],[-1,0],[0,1]]){const r=46+i*18;lamp(TX+dx*r+(dz?3:0),TZ+dz*r+(dx?3:0),i%2===0)}
  }catch(e){console.error('isle roads',e)}

  /* ---- outskirts: farm plots, haystacks, wells, drying racks, boats, windbreak trees ---- */
  const free=(x,z,rad)=>{const lx=x-X,lz=z-Z;if(isleN(lx,lz)>.88)return false;const dx=x-TX,dz=z-TZ,r=Math.hypot(dx,dz);if(r<44)return false;
    if(Math.abs(lx)<4.4&&lz<ISLE.T.z)return false;                                                  /* the road north */
    if(r<64&&r>56)return false;if(Math.abs(dz)<3.4&&dx!==0&&r<130&&Math.abs(dz)<3.4)return false;if(Math.abs(dx)<3.4&&dz>0&&r<130)return false;
    return !blocked(x,z,rad||.5)};
  try{
    const plot=(a,r,w,d,rowC)=>{const cx=TX+Math.cos(a)*r,cz=TZ+Math.sin(a)*r;if(!free(cx,cz,2)||!free(cx+w/2,cz+d/2,2)||!free(cx-w/2,cz-d/2,2))return;const g=grp(cx,0,cz,G0);
      BX(w,.16,d,M(0x6a4a2e,{roughness:1}),0,.08,0,g);const n=Math.floor(d/2.2);
      for(let i=0;i<n;i++){const z0=-d/2+1.4+i*2.2;BX(w-1.2,.28,.9,M(0x5a3a22),0,.3,z0,g);
        for(let j=0;j<Math.floor((w-2)/1.1);j++){const c=SP(.38,M(rowC[(i+j)%rowC.length],{roughness:.9}),-w/2+1.6+j*1.1,.66,z0,g,6,5);c.scale.set(1,1.2,1)}}
      for(const sx of[-1,1])fence(cx+sx*w/2,cz-d/2,cx+sx*w/2,cz+d/2);fence(cx-w/2,cz-d/2,cx+w/2,cz-d/2);
      fence(cx-w/2,cz+d/2,cx-3,cz+d/2);fence(cx+3,cz+d/2,cx+w/2,cz+d/2);
      scarecrow(cx+w*.2,cz,a);haystack(cx+w/2+2.5,cz+d*.3,1);haystack(cx+w/2+3.2,cz-d*.1,.8);addObst(cx,cz,0.01)};
    plot(.55,86,22,16,[0x5aaa4a,0x7ac24a,0xd8b84a]);plot(3.75,88,24,15,[0xe0a83a,0x7ac24a,0xc8483a]);plot(5.45,92,20,16,[0xb8d84a,0x5aaa4a,0xffb84a]);plot(2.25,96,18,14,[0x8ac26a,0xe84a6a,0x5aaa4a]);
    rack(TX+18,TZ+88,.3);rack(TX-30,TZ+92,-.4);boatBeached(TX+14,TZ+102,.5,0xd8453a);boatBeached(TX-34,TZ+104,-.7,0x2aa8c8);well(TX+60,TZ+10);well(TX-62,TZ-12);cart(TX-70,TZ+30,1.2);sign(TX+48,TZ+4,-Math.PI/2,0x3ac08a);sign(TX-48,TZ-4,Math.PI/2,0xff9a3a);sign(TX+4,TZ+48,Math.PI,0x2aa8c8);
  }catch(e){console.error('isle farms',e)}

  /* ---- scatter: tall grass, flowers, bushes, rocks, trees on the green round the village ---- */
  try{
    const sc=(n,rmax,fn)=>{let k=0;for(let t=0;t<n*3&&k<n;t++){const a=R()*TAU,r=46+Math.sqrt(R())*(rmax-46),x=TX+Math.cos(a)*r,z=TZ+Math.sin(a)*r;if(!free(x,z,.3))continue;fn(k,x,z,a,r);k++}return k};
    {const N=cnt(1800),m=im(c.tallG,c.grassMat(),N,false);const k=sc(N,150,(i,x,z)=>{const s=.7+R()*.7;instSet(m,i,x,0,z,s,s*(.8+R()*.5),s,R()*6,[0x7aa04a,0x86ac52,0x6e9a46][i%3])});done(m,k)}
    {const N=cnt(2400),m=im(c.grassG,c.grassMat(),N,false);const k=sc(N,150,(i,x,z)=>{const s=.6+R()*.8;instSet(m,i,x,0,z,s,s*(.8+R()*.5),s,R()*6,[0x6aa84a,0x7ab452,0x5e9a44][i%3])});done(m,k)}
    {const N=cnt(900),st=im(new THREE.CylinderGeometry(.025,.025,.42,3),M(0x3f7a38),N,false),hd=im(new THREE.IcosahedronGeometry(.17,0),M(0xffffff,{emissive:0x222222}),N,false);
      const k=sc(N,150,(i,x,z)=>{const s=.8+R()*.7;instSet(st,i,x,.21*s,z,s,s,s,0);instSet(hd,i,x,.46*s,z,s,s,s,R()*6,FL[Math.floor(R()*6)])});done(st,k);done(hd,k)}
    {const N=cnt(110),m=im(new THREE.IcosahedronGeometry(1,1),M(0xffffff,{roughness:.9}),N);const k=sc(N,140,(i,x,z)=>{const s=.7+R()*.8;instSet(m,i,x,s*.55,z,s*1.2,s*.8,s*1.2,R()*6,[0x3a8a3a,0x4aa04a,0x2e7a36,0x5ab048][i%4]);addObst(x,z,s*.8)});done(m,k)}
    {const N=cnt(46),m=im(new THREE.DodecahedronGeometry(1,0),M(0xffffff,{roughness:1}),N);const k=sc(N,150,(i,x,z)=>{const s=.5+R()*1.1;instSet(m,i,x,s*.35,z,s*1.3,s*.7,s,R()*6,[0xb8ac90,0xa89c84,0xc8bca0][i%3]);addObst(x,z,s*.9)});done(m,k)}
    {const N=cnt(40),tr=im(treeGeo('trunk'),M(0x5a3e2a,{roughness:.95,flatShading:false}),N),cn=im(treeGeo('round'),M(0xffffff,{roughness:.85,flatShading:false}),N);
      const k=sc(N,150,(i,x,z)=>{if(Math.hypot(x-TX,z-TZ)<70)return;const s=1.1+R()*.6,ry=R()*6;instSet(tr,i,x,0,z,s,s,s,ry);instSet(cn,i,x,0,z,s,s*(.9+R()*.3),s,ry,[0x4aa04a,0x3a9040,0x5ab048,0x6ac262][i%4]);addObst(x,z,.7*s+.2)});done(tr,k);done(cn,k)}
    {const pg=palmGeo(),N=cnt(34),tr=im(pg.T,M(0x9a7a52,{roughness:.95}),N),lf=im(pg.L,M(0xffffff,{roughness:.8,side:THREE.DoubleSide}),N);
      const k=sc(N,140,(i,x,z)=>{const s=.9+R()*.5,ry=R()*6;instSet(tr,i,x,0,z,s,s,s,ry);instSet(lf,i,x,0,z,s,s,s,ry,[0x4caa52,0x5ab85a,0x3e9a48][i%3]);addObst(x,z,.5)});done(tr,k);done(lf,k)}
  }catch(e){console.error('isle scatter',e)}
}
