/* Space 2 Quiz: a 3D chase-view journey. Answer right to blast or dodge. */
(function(){
const $=id=>document.getElementById(id);
const Q=window.S2S_QUIZ||[];
const cv=$('gCanvas'),box=$('gBox'),panel=$('gPanel'),qEl=$('gQ'),opts=$('gOpts'),dlg=$('gDlg'),dTxt=$('gDlgT');

const LINES=[
 'Pilot, this is Captain Scale. The universe is in danger!',
 'Asteroids, rogue planets, a black hole, hurtling galaxies and an alien fleet are in our way.',
 'Our blasters and thrusters only work when you answer a space question correctly.',
 'We need to save the universe. Get ready to launch!'
];
const STAGES=[
 {n:'Asteroid field',type:'asteroid',kind:'shoot',sets:3,time:18,bg:'radial-gradient(ellipse at 70% 25%,#1d3566 0%,#0a1230 45%,#02040c 100%)',neb:[0x3a6bd0,0x7a4fb0],hemi:0x9fb8ff},
 {n:'Rogue planets',type:'planet',kind:'shoot',sets:3,time:17,bg:'radial-gradient(ellipse at 30% 25%,#3a1d5e 0%,#14082a 50%,#030208 100%)',neb:[0x8a3fd0,0xd04f9a],hemi:0xc8a8ff},
 {n:'Black hole',type:'blackhole',kind:'dodge',sets:3,time:16,bg:'radial-gradient(ellipse at 50% 25%,#3d1a08 0%,#120804 50%,#000 100%)',neb:[0xd0702a,0x7a2a10],hemi:0xffc890},
 {n:'Hurtling galaxies',type:'galaxy',kind:'dodge',sets:3,time:16,bg:'radial-gradient(ellipse at 50% 25%,#0b0f22 0%,#04050c 60%,#000 100%)',neb:[0x2a3a7a,0x5a2a6a],hemi:0xaab4ff},
 {n:'Alien fleet',type:'alien',kind:'shoot',sets:5,time:15,bg:'radial-gradient(ellipse at 60% 25%,#0f3a2a 0%,#06160f 50%,#010403 100%)',neb:[0x2ad08a,0x1a6a8a],hemi:0xa8ffd8}
];

/* ---------- HUD ---------- */
const css=document.createElement('style');
css.textContent=`.ghud{position:absolute;left:0;right:0;top:0;display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;padding:10px 14px 18px;font:600 14px Inter,sans-serif;color:#fff;background:linear-gradient(rgba(3,6,18,.75),rgba(3,6,18,0));pointer-events:none}
.ghud .st{color:#ffd77a}.ghud .sh{color:#7fe3ff}.ghud .sh.off{color:#6b7790;text-decoration:line-through}.ghud .sk{margin-left:auto;color:#ff9a3c}
.gtime{position:absolute;left:20%;right:20%;top:44px;height:5px;border-radius:3px;background:rgba(255,255,255,.14);overflow:hidden;pointer-events:none}.gtime i{display:block;height:100%;width:100%;background:#5fe39a}
.gban{position:absolute;left:0;right:0;top:20%;text-align:center;font:400 clamp(24px,4vw,36px) Righteous,"Exo 2",sans-serif;color:#ffd77a;text-shadow:0 0 18px rgba(255,150,50,.7);opacity:0;transition:opacity .35s;pointer-events:none;padding:0 12px}.gban.on{opacity:1}
.gload{position:absolute;inset:auto 0 12px;text-align:center;color:#9fb0d0;font:13px Inter,sans-serif;pointer-events:none}
@media(max-width:600px){.ghud{font-size:12px}.gtime{top:58px;left:10%;right:10%}}`;
document.head.appendChild(css);
const hud=document.createElement('div');hud.className='ghud';hud.innerHTML='<b id="gScore">Score 0</b><span class="st" id="gStage"></span><span class="sh" id="gShield"></span><span class="sk" id="gStreak"></span>';
const tbar=document.createElement('div');tbar.className='gtime';tbar.innerHTML='<i id="gTime"></i>';
const ban=document.createElement('div');ban.className='gban';
const ld=document.createElement('div');ld.className='gload';ld.textContent='Loading 3D…';
cv.after(hud,tbar,ban,ld);
const tEl=tbar.firstChild;
let banT=0;function banner(s,d){ban.textContent=s;ban.classList.add('on');banT=d||1.8;}

/* ---------- state ---------- */
let T,R,scene,cam,hemi,ship,starGeo,starPos,starN=700,neb=[],mw,tex={},ready=false,loading=null;
let screen='title',ph='',gt=0,last=0,running=false,visible=true,timers=[];
let si=0,rnd=0,qn=0,score=0,streak=0,best=0,order=[],qi=0,lastQ=-1,curQ=null;
let hd=0,hdT=0,fleet=[],starObj,lines=[],talkCb=null,shield=1,bubble,turn=0,turnT=0,bh=null,tgt=null,bolts=[],booms=[],spd=30,spdT=30,fovT=70,shake=0,shipX=0,shipXT=0,roll=0,rollT=0,camBlend=0,suck=null;
let lineI=0,chars=0;
try{best=+localStorage.getItem('s2sBest')||0;}catch(e){}
function after(s,f){timers.push({t:gt+s,f});}

function load(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
function init(){if(loading)return loading;loading=(async()=>{if(!window.THREE)await load('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js');T=window.THREE;build();ready=true;ld.remove();})().catch(e=>{ld.textContent='Sorry, 3D could not load on this device.';});return loading;}

/* ---------- textures ---------- */
function ctex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return new T.CanvasTexture(c);}
function makeTextures(){
 tex.dot=ctex(64,64,(g,s)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,255,255,.6)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);});
 tex.cloud=ctex(256,256,g=>{for(let i=0;i<14;i++){const x=60+Math.random()*136,y=60+Math.random()*136,rr=40+Math.random()*70;const r=g.createRadialGradient(x,y,0,x,y,rr);r.addColorStop(0,'rgba(255,255,255,.22)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,256,256);}});
 tex.disk=ctex(512,512,(g,s)=>{const c=s/2,r=g.createRadialGradient(c,c,0,c,c,c);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(.33,'rgba(0,0,0,0)');r.addColorStop(.37,'rgba(255,250,220,1)');r.addColorStop(.48,'rgba(255,180,80,.95)');r.addColorStop(.72,'rgba(255,90,20,.5)');r.addColorStop(1,'rgba(255,40,0,0)');g.fillStyle=r;g.fillRect(0,0,s,s);
  g.globalCompositeOperation='destination-out';for(let i=0;i<90;i++){g.strokeStyle=`rgba(0,0,0,${.1+Math.random()*.25})`;g.lineWidth=1+Math.random()*4;const rr=c*(.4+Math.random()*.55),a=Math.random()*7;g.beginPath();g.arc(c,c,rr,a,a+.5+Math.random()*1.5);g.stroke();}});
 tex.lens=ctex(512,512,(g,s)=>{const c=s/2,r=g.createRadialGradient(c,c,0,c,c,c);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(.37,'rgba(0,0,0,0)');r.addColorStop(.39,'rgba(255,248,225,1)');r.addColorStop(.5,'rgba(255,190,100,.85)');r.addColorStop(.75,'rgba(255,110,30,.3)');r.addColorStop(1,'rgba(255,60,0,0)');g.fillStyle=r;g.fillRect(0,0,s,s);});
 tex.gal=[['#fff3d0','#9fc4ff','#ff9ad0'],['#ffe6b0','#ffd0a0','#a0d0ff'],['#f0f0ff','#c0a0ff','#80e0ff']].map(([core,arm,knot])=>ctex(256,256,(g,s)=>{const c=s/2;
  for(let i=0;i<3200;i++){const a2=i%2,f=Math.pow(Math.random(),.8),r=f*c*.93,a=a2*Math.PI+f*4.6+(Math.random()-.5)*.6;
   g.globalAlpha=.25+Math.random()*.5*(1-f*.5);g.fillStyle=Math.random()<.04?knot:arm;const sz=Math.random()<.1?2.4:1.3;g.fillRect(c+Math.cos(a)*r+(Math.random()-.5)*7,c+Math.sin(a)*r+(Math.random()-.5)*7,sz,sz);}
  g.globalAlpha=1;const rg=g.createRadialGradient(c,c,0,c,c,c*.35);rg.addColorStop(0,core);rg.addColorStop(.3,'rgba(255,230,190,.55)');rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(0,0,s,s);}));
 tex.band=ctex(256,128,(g,w,h)=>{const cols=['#2a1448','#46216e','#5c2c8a','#3a1a5a','#6a3aa0','#24103c'];let y=0;while(y<h){const bh=4+Math.random()*18;g.fillStyle=cols[Math.floor(Math.random()*cols.length)];g.fillRect(0,y,w,bh);y+=bh;}
  for(let i=0;i<400;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.06})`;g.fillRect(Math.random()*w,Math.random()*h,8+Math.random()*30,1+Math.random()*2);}});
}

/* ---------- ship ---------- */
function makeShip(){
 const g=new T.Group(),S=T.MeshStandardMaterial;
 const red=new S({color:0xb8262c,metalness:.45,roughness:.4}),dark=new S({color:0x2a303c,metalness:.6,roughness:.45}),grey=new S({color:0xc9ced8,metalness:.55,roughness:.35});
 const glow=new T.MeshBasicMaterial({color:0x7fefff});
 const add=(geo,mat,x,y,z,rx,ry,rz)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,rz||0);g.add(m);return m;};
 add(new T.CylinderGeometry(.34,.58,3.2,12),red,0,0,0,-Math.PI/2);
 add(new T.ConeGeometry(.34,1.2,12),grey,0,0,-2.2,-Math.PI/2);
 const ck=add(new T.SphereGeometry(.36,18,12),new S({color:0x123a66,emissive:0x0a2a50,metalness:.9,roughness:.1}),0,.33,-.6);ck.scale.set(1,.7,2);
 [-1,1].forEach(s=>{
  add(new T.BoxGeometry(2.6,.09,1.15),dark,s*1.55,-.05,.55,0,s*.38,s*.07);
  add(new T.BoxGeometry(2.2,.1,.35),red,s*1.45,0,.25,0,s*.38,s*.07);
  add(new T.CylinderGeometry(.13,.13,1.5,10),grey,s*2.75,.1,.85,Math.PI/2);
  add(new T.BoxGeometry(.06,.06,1.1),glow,s*2.75,.24,.85);
  add(new T.BoxGeometry(.06,.5,.5),red,s*2.75,.4,1.2,0,0,0);
  add(new T.CylinderGeometry(.24,.3,1.1,12),dark,s*.58,-.08,1.45,Math.PI/2);
  add(new T.CircleGeometry(.22,16),glow,s*.58,-.08,2.01);
 });
 const flames=[];
 const fm=new T.MeshBasicMaterial({color:0x8fe8ff,transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false});
 [-1,1].forEach(s=>{const f=new T.Mesh(new T.ConeGeometry(.2,1.6,12,1,true),fm);f.geometry.translate(0,-.8,0);f.rotation.x=-Math.PI/2;f.position.set(s*.58,-.08,2.02);g.add(f);flames.push(f);
  const sp=new T.Sprite(new T.SpriteMaterial({map:tex.dot,color:0x6fd8ff,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));sp.scale.set(1.3,1.3,1);sp.position.set(s*.58,-.08,2.15);g.add(sp);});
 g.userData.flames=flames;
 const bub=new T.Group(),bm=new T.MeshBasicMaterial({color:0x6fd8ff,transparent:true,opacity:.08,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false}),bw=new T.MeshBasicMaterial({color:0x9fefff,wireframe:true,transparent:true,opacity:.12,blending:T.AdditiveBlending,depthWrite:false});
 bub.add(new T.Mesh(new T.SphereGeometry(3.4,32,20),bm),new T.Mesh(new T.IcosahedronGeometry(3.45,2),bw));bub.scale.set(.95,.45,1);bub.position.z=.2;g.add(bub);g.userData.bub=bub;g.userData.bm=[bm,bw];return g;}

/* ---------- targets ---------- */
function glowSprite(color,s,op){const sp=new T.Sprite(new T.SpriteMaterial({map:tex.dot,color,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:op||1}));sp.scale.set(s,s,1);return sp;}
function makeTarget(type){
 const g=new T.Group();let r=3;
 if(type==='asteroid'){const geo=new T.IcosahedronGeometry(1,1),p=geo.attributes.position,sd=Math.random()*10;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.24*Math.sin(x*3.1+sd)*Math.cos(y*2.7+sd*.7)+.12*Math.sin(z*5.3+sd*1.3);p.setXYZ(i,x*f,y*f*.85,z*f);}
  geo.computeVertexNormals();const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x8a7766,roughness:.95,flatShading:true}));const s=2.3+Math.random()*1.2;m.scale.setScalar(s);g.add(m);r=s;}
 else if(type==='planet'){const m=new T.Mesh(new T.SphereGeometry(5.5,36,24),new T.MeshStandardMaterial({map:tex.band,roughness:.85,emissive:0x1a0830}));m.rotation.z=.3;g.add(m);g.add(glowSprite(0xa070ff,18,.45));
  if(Math.random()<.5){const ring=new T.Mesh(new T.RingGeometry(7,10.5,64),new T.MeshBasicMaterial({color:0xd8b8ff,transparent:true,opacity:.32,side:T.DoubleSide}));ring.rotation.x=1.25;g.add(ring);}r=6;}
 else if(type==='blackhole'){const disk=new T.Mesh(new T.RingGeometry(3.2,14,128),new T.MeshBasicMaterial({map:tex.disk,transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false}));disk.rotation.x=-Math.PI/2+.09;g.add(disk);g.userData.disk=disk;
  const halo=new T.Group(),lens=new T.Mesh(new T.RingGeometry(3.05,8,128),new T.MeshBasicMaterial({map:tex.lens,transparent:true,opacity:.95,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false})),pr=new T.Mesh(new T.RingGeometry(3,3.35,96),new T.MeshBasicMaterial({color:0xfff0d0,transparent:true,opacity:.9,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false}));halo.add(lens,pr);g.add(halo);g.userData.halo=halo;g.add(glowSprite(0xff9040,30,.35));
  g.add(new T.Mesh(new T.SphereGeometry(3,32,20),new T.MeshBasicMaterial({color:0x000000})));r=7;}
 else if(type==='galaxy'){const sp=new T.Sprite(new T.SpriteMaterial({map:tex.gal[Math.floor(Math.random()*3)],blending:T.AdditiveBlending,transparent:true,depthWrite:false}));sp.scale.set(30,30,1);g.add(sp);g.userData.spr=sp;r=9;}
 else if(type==='alien'){const S=T.MeshStandardMaterial;const d=new T.Mesh(new T.SphereGeometry(1.9,28,14),new S({color:0x5a6a72,metalness:.85,roughness:.3}));d.scale.y=.28;g.add(d);
  const dome=new T.Mesh(new T.SphereGeometry(.85,20,12,0,Math.PI*2,0,Math.PI/2),new S({color:0x40ff9a,emissive:0x16804a,transparent:true,opacity:.88}));dome.position.y=.3;g.add(dome);
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2,l=new T.Mesh(new T.SphereGeometry(.13,8,6),new T.MeshBasicMaterial({color:i%2?0x7fffb0:0xfff07a}));l.position.set(Math.cos(a)*1.75,0,Math.sin(a)*1.75);g.add(l);}
  const ug=glowSprite(0x40ff90,4,.6);ug.position.y=-.5;g.add(ug);g.scale.setScalar(1.6);r=3.5;}
 return {obj:g,r};}
function kill(o){scene.remove(o);o.traverse(c=>{if(c.geometry)c.geometry.dispose();});}

/* ---------- effects ---------- */
function boom(p,cols,n,sz,sp){const geo=new T.BufferGeometry(),pos=new Float32Array(n*3),col=new Float32Array(n*3),vel=[],c=new T.Color();
 for(let i=0;i<n;i++){pos[i*3]=p.x;pos[i*3+1]=p.y;pos[i*3+2]=p.z;const v=new T.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(sp*(.3+Math.random()));vel.push(v);c.setHex(cols[Math.floor(Math.random()*cols.length)]);col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
 geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(col,3));
 const pts=new T.Points(geo,new T.PointsMaterial({size:sz,map:tex.dot,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));scene.add(pts);
 const fl=glowSprite(0xffe0a0,sz*6);fl.position.copy(p);scene.add(fl);
 booms.push({pts,vel,life:1.5,max:1.5,fl,base:sz*6});}
function bolt(from,to,color,speed,onHit){const m=new T.Mesh(new T.BoxGeometry(.09,.09,2.6),new T.MeshBasicMaterial({color}));m.position.copy(from);scene.add(m);
 const sp=glowSprite(color,1.2,.8);m.add(sp);bolts.push({m,to,speed,onHit});}

/* ---------- build ---------- */
function build(){
 R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setClearColor(0,0);R.setPixelRatio(Math.min(2,devicePixelRatio||1));
 scene=new T.Scene();cam=new T.PerspectiveCamera(70,1,.1,3000);
 makeTextures();
 hemi=new T.HemisphereLight(0x9fb8ff,0x201820,.9);scene.add(hemi);
 const sun=new T.DirectionalLight(0xffffff,1.15);sun.position.set(4,6,3);scene.add(sun);
 const rim=new T.DirectionalLight(0x6fa8ff,.6);rim.position.set(-5,2,-6);scene.add(rim);
 starPos=new Float32Array(starN*6);starGeo=new T.BufferGeometry();starGeo.setAttribute('position',new T.BufferAttribute(starPos,3));
 for(let i=0;i<starN;i++)resetStar(i,-900+Math.random()*920);
 scene.add(starObj=new T.LineSegments(starGeo,new T.LineBasicMaterial({color:0xdfe8ff,transparent:true,opacity:.9})));
 for(let i=0;i<5;i++){const sp=new T.Sprite(new T.SpriteMaterial({map:tex.cloud,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.55}));const s=500+Math.random()*500;sp.scale.set(s,s,1);sp.position.set((Math.random()-.5)*1400,150+Math.random()*350,-1300-Math.random()*400);scene.add(sp);neb.push(sp);}
 mw=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex.gal[0],transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));mw.rotation.x=-Math.PI/2;mw.scale.set(900,900,1);mw.visible=false;scene.add(mw);
 ship=makeShip();scene.add(ship);
 new ResizeObserver(size).observe(cv);size();setStage(0);}
function size(){if(!R)return;const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
function resetStar(i,z){const x=(Math.random()-.5)*300,y=-80+Math.random()*220;starPos.set([x,y,z,x,y,z-.6],i*6);}
function setStage(i){const st=STAGES[i];cv.style.background=st.bg;if(!hemi)return;hemi.color.setHex(st.hemi);neb.forEach((n,k)=>n.material.color.setHex(st.neb[k%2]));}
function resetShip(){ship.visible=true;ship.scale.set(1,1,1);ship.position.set(0,0,0);ship.rotation.set(0,0,0);shipX=shipXT=roll=rollT=0;suck=null;}
function clearAll(){timers=[];turnT=0;fleet.forEach(m=>kill(m.obj));fleet=[];hd=hdT=0;if(dlg)dlg.hidden=true;if(tgt&&!tgt.persistent)kill(tgt.obj);tgt=null;if(bh){kill(bh.obj);bh=null;}bolts.forEach(b=>kill(b.m));bolts=[];mw.visible=false;}

/* ---------- flow ---------- */
function setScreen(s){screen=s;$('gTitle').hidden=s!=='title';$('gOver').hidden=s!=='over';dlg.hidden=s!=='cut';$('gSkip').hidden=!(s==='cut'||s==='launch');panel.hidden=true;
 hud.style.display=s==='play'?'':'none';tbar.style.display='none';if(s!=='play'){ban.classList.remove('on');}}
function startCut(){lines=LINES;lineI=0;chars=0;setScreen('cut');}
function startLaunch(){setScreen('launch');timers=[];camBlend=0;spdT=1100;fovT=95;after(2.4,startGame);}
function startGame(){if(!ready)return;clearAll();resetShip();si=0;rnd=0;qn=0;score=0;streak=0;shield=1;order=newOrder();qi=0;spdT=35;fovT=70;camBlend=1;setScreen('play');beginStage();}
function beginStage(){setStage(si);if(STAGES[si].type==='blackhole'&&!bh){bh=makeTarget('blackhole');bh.obj.scale.setScalar(9);bh.obj.position.copy(bhPos(0));scene.add(bh.obj);}ph='stage';banner(`Stage ${si+1}: ${STAGES[si].n}`,2.2);hudText();after(2.4,ask);}
function hudText(){const st=STAGES[si];$('gScore').textContent=`Score ${score}`;$('gStage').textContent=`Stage ${si+1}/${STAGES.length}: ${st.n} · Round ${rnd+1}/${st.sets} · Q${qn+1}/2`;{const e=$('gShield');e.textContent='🛡 Shield';e.className=shield?'sh':'sh off';}$('gStreak').textContent=streak>1?`Streak x${streak}`:'';}
function newOrder(){let o,prev=-1;try{prev=+localStorage.getItem('s2sFirst');}catch(e){}
 do{o=shuffle(Q.map((_,i)=>i));}while(Q.length>1&&(o[0]===prev||o[0]===lastQ));lastQ=-1;try{localStorage.setItem('s2sFirst',o[0]);}catch(e){}return o;}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const bhPos=p=>new T.Vector3(24-12*p,16-8*p,-240+180*p);
function ask(){const st=STAGES[si];
 if(st.type==='alien'){makeFleet();const m=fleet[Math.floor(Math.random()*fleet.length)];tgt={obj:m.obj,m,r:3.5,type:'alien',fleet:true,el:0,T:st.time,rush:0,pass:false,dead:false};}
 else if(st.type==='blackhole'){if(!bh){bh=makeTarget('blackhole');bh.obj.scale.setScalar(9);scene.add(bh.obj);}const p=(rnd*2+qn)/(st.sets*2);bh.obj.position.copy(bhPos(p));tgt={obj:bh.obj,r:20,type:st.type,persistent:true,p,step:1/(st.sets*2),el:0,T:st.time,rush:0,pass:false,dead:false};}
 else{const o=makeTarget(st.type),x0=(Math.random()*2-1)*14,y0=3+Math.random()*6;o.obj.position.set(x0,y0,-260);o.obj.scale.multiplyScalar(1.5);scene.add(o.obj);
 tgt={...o,type:st.type,x0,y0,el:0,T:st.time,rush:0,pass:false,dead:false,fireT:1.2};}
 if(qi>=order.length){const l=order[order.length-1];order=newOrder();lastQ=l;qi=0;}
 lastQ=order[qi];curQ=Q[order[qi++]];qEl.textContent=curQ.q;
 const idx=shuffle(curQ.o.map((_,i)=>i));
 opts.innerHTML=idx.map((i,k)=>`<button class="gopt" data-a="${i}"><span>${k+1}</span></button>`).join('');
 [...opts.children].forEach((b,k)=>{b.append(document.createTextNode(curQ.o[idx[k]]));b.onclick=()=>answer(+b.dataset.a,b);});
 panel.hidden=false;tbar.style.display='';ph='ask';hudText();}
function mark(btn){[...opts.children].forEach(b=>{const k=+b.dataset.a;if(k===curQ.a)b.classList.add('ok');else if(b===btn)b.classList.add('no');b.disabled=true;});}
function answer(i,btn){if(screen!=='play'||ph!=='ask')return;mark(btn);tbar.style.display='none';
 if(i===curQ.a){streak++;const k=Math.min(1,tgt.el/tgt.T);score+=Math.round((100+(1-k)*tgt.T*10)*(1+(streak-1)*.2));hudText();ph='resolve';
  after(.5,()=>{panel.hidden=true;STAGES[si].kind==='shoot'?fire():dodge();});}
 else{streak=0;ph='fail';hudText();after(1.1,()=>{panel.hidden=true;lose(false);});}}
const YA=()=>new T.Vector3(0,1,0);function rot(v){return v.applyAxisAngle(YA(),hd);}
function wingTips(){return [-1,1].map(s=>rot(new T.Vector3(shipX+s*2.75,.25,-.2)));}
function addAlien(a,far){const o=makeTarget('alien');scene.add(o.obj);o.obj.scale.setScalar(2.1);const m={obj:o.obj,a,R:16+Math.random()*12,Rc:far?120:40,h:2+Math.random()*6,w:(Math.random()<.5?-1:1)*(.22+Math.random()*.2),fireT:1+Math.random()*2,dead:false};fleet.push(m);return m;}
function makeFleet(){if(fleet.length)return;for(let i=0;i<5;i++)addAlien(i*Math.PI*2/5+Math.random()*.5,false);}
function dropM(m){if(!m)return;m.dead=true;fleet=fleet.filter(x=>x!==m);after(1.8,()=>{if(screen==='play'&&ph!=='win'&&ph!=='over'&&STAGES[si].type==='alien'&&!(rnd===STAGES[si].sets-1&&qn===1)&&fleet.length<5)addAlien(Math.random()*7,true);});}
function talk(ls,cb){ph='talk';lines=ls;lineI=0;chars=0;talkCb=cb;dlg.hidden=false;$('gSkip').hidden=false;panel.hidden=true;tbar.style.display='none';}
function endTalk(){dlg.hidden=true;$('gSkip').hidden=true;ph='stage';const cb=talkCb;talkCb=null;if(cb)cb();}
function fire(){const t=tgt;for(let v=0;v<3;v++)after(v*.13,()=>wingTips().forEach(p=>bolt(p,()=>t.obj.position,0x7fffd0,320,()=>{if(!t.dead)destroy(t);})));}
function destroy(t){t.dead=true;dropM(t.m);const cols={asteroid:[0xc9a27a,0xff9a3c,0xffe0a0,0x8a7766],planet:[0xc58cff,0xff7ad0,0xffffff,0x8a5aff],alien:[0x7fffb0,0xfff07a,0xffffff,0x40ff9a]}[t.type];
 boom(t.obj.position.clone(),cols,t.type==='planet'?320:180,t.type==='planet'?1.6:1.1,t.type==='planet'?26:16);kill(t.obj);tgt=null;shake=.35;banner('Direct hit!',1.5);after(2.4,nextStep);}
function dodge(){if(tgt.persistent){const side=tgt.obj.position.x>shipX?-1:1;shipXT=side*5;rollT=side*.7;spdT=260;shake=.25;banner('Escaped the pull!',1.6);after(1.4,()=>{shipXT=0;rollT=0;spdT=35;});after(2.6,nextStep);return;}
 const t=tgt,side=t.obj.position.x>shipX?-1:1;shipXT=side*6;rollT=side*.9;t.pass=true;t.passSide=-side;spdT=120;banner('Dodged!',1.5);
 after(1.3,()=>{shipXT=0;rollT=0;spdT=35;});after(2.6,()=>{if(tgt===t){kill(t.obj);tgt=null;}nextStep();});}
function lose(timeout){if(shield>0){absorb();return;}if(timeout&&tgt&&tgt.type!=='blackhole')crash();else fail();}
function absorb(){shield=0;ph='resolve';hudText();const t=tgt,sp=ship.position.clone();
 if(t&&!t.persistent){dropM(t.m);const p=t.obj.position.clone().lerp(sp,.6);boom(p,[0xffffff,0x9fefff,0xffd27a],160,1,12);kill(t.obj);tgt=null;}
 else if(t){const side=t.obj.position.x>shipX?-1:1;shipXT=side*5;rollT=side*.7;spdT=260;after(1.4,()=>{shipXT=0;rollT=0;spdT=35;});}
 boom(sp,[0x6fd8ff,0x9fefff,0xffffff],220,.7,9);shake=.6;banner('Shield lost!',1.8);after(2.6,nextStep);}
function fail(){if(!tgt){crash();return;}ph='dead';
 if(tgt.type==='blackhole'){suck={t:0};banner('Spaghettified!',2.5);after(1.7,()=>{ship.visible=false;boom(ship.position.clone(),[0xffd0a0,0xffffff],80,.6,6);});after(3,()=>over(false));}
 else if(tgt.type==='alien'){const p=tgt.obj.position.clone();bolt(p,()=>ship.position,0xff3a5a,140,crash);}
 else tgt.rush=(tgt.T-tgt.el)/.9;}
function crash(){if(ph==='over')return;if(tgt)tgt.dead=true;ph='dead';boom(ship.position.clone(),[0xff4a32,0xff9a3c,0xffe37a,0xffffff],260,1.2,14);ship.visible=false;shake=.9;panel.hidden=true;tbar.style.display='none';banner('Ship destroyed',2);after(2,()=>over(false));}
function nextStep(){qn++;if(qn<2){ask();return;}qn=0;rnd++;const st=STAGES[si];
 if(rnd<st.sets){boost(1.8,ask);return;}
 rnd=0;si++;
 if(si>=STAGES.length){win();return;}
 if(STAGES[si].type==='galaxy'){leave();return;}
 if(STAGES[si].type==='alien'){boost(2.2,()=>{setStage(si);makeFleet();talk(['Pilot, this is Captain Scale. These are the aliens.','Defeat them to save the universe!'],beginStage);});return;}
 boost(2.2,beginStage);}
function curve(d){const s=Math.random()<.5?-1:1;turnT=s*1.7;shipXT=-s*6;rollT=0;after(d*.9,()=>{turnT=0;shipXT=0;});}
function boost(d,cb){ph='boost';curve(d);spdT=1100;fovT=100;shake=.3;banner('BOOST!',1.2);after(d,()=>{spdT=35;fovT=70;});after(d+.8,cb);}
function leave(){ph='leave';curve(6);tgt=null;spdT=1100;fovT=100;shake=.4;banner('Slingshot past the black hole!',2.2);after(2.4,()=>{if(bh){kill(bh.obj);bh=null;}mw.visible=true;mw.position.set(0,-110,-200);banner('Leaving the Milky Way!',3);});
 after(4.2,()=>setStage(si));after(6.4,()=>{spdT=35;fovT=70;mw.visible=false;});after(7.2,beginStage);}
function win(){ph='win';si=STAGES.length-1;bolts.forEach(b=>kill(b.m));bolts=[];fleet.forEach((m,i)=>after(i*.25,()=>{boom(m.obj.position.clone(),[0x7fffb0,0xfff07a,0xffffff,0x40ff9a],160,1.1,16);kill(m.obj);}));after(fleet.length*.25+.1,()=>{fleet=[];});spdT=300;banner('You saved the universe!',4);after(4,()=>over(true));}
function over(won){ph='over';clearAll();setScreen('over');resetShip();best=Math.max(best,score);try{localStorage.setItem('s2sBest',best);}catch(e){}
 document.querySelector('#gOver h3').textContent=won?'You saved the universe!':'Game over';
 $('gOverT').textContent=won?`Score ${score} · all ${STAGES.length} stages cleared`:`Score ${score} · reached stage ${si+1}: ${STAGES[si].n}`;$('gBest').textContent=`Best score: ${best}`;spdT=30;fovT=70;}

/* ---------- loop ---------- */
const V=()=>new T.Vector3();let look,tmp;
function frame(ts){requestAnimationFrame(frame);const dt=Math.min(.05,(ts-last)/1000||0);last=ts;if(!visible||!ready)return;gt+=dt;
 if(!look){look=V();tmp=V();}
 for(const tm of timers.filter(x=>x.t<=gt)){timers.splice(timers.indexOf(tm),1);tm.f();}
 if(banT>0){banT-=dt;if(banT<=0)ban.classList.remove('on');}
 spd+=(spdT-spd)*Math.min(1,dt*3);
 turn+=(turnT-turn)*Math.min(1,dt*1.6);
 const len=Math.max(.6,spd*.04),sx=turn*spd*.6*dt,lx=turn*len*.6;
 for(let i=0;i<starN;i++){let z=starPos[i*6+2]+spd*dt;if(z>20){resetStar(i,z-920);continue;}let x=starPos[i*6]+sx;if(x>150)x-=300;else if(x<-150)x+=300;starPos[i*6]=x;starPos[i*6+3]=x-lx;starPos[i*6+2]=z;starPos[i*6+5]=z-len;}
 neb.forEach(n=>{n.position.x+=turn*420*dt;if(n.position.x>900)n.position.x-=1800;else if(n.position.x<-900)n.position.x+=1800;});
 starGeo.attributes.position.needsUpdate=true;
 cam.fov+=(fovT-cam.fov)*Math.min(1,dt*3);cam.updateProjectionMatrix();
 if(screen==='cut'||(screen==='play'&&ph==='talk')){chars+=dt*38;dTxt.textContent=(lines[lineI]||'').slice(0,Math.floor(chars));}
 if(ph==='talk')hdT+=dt*.7;
 hd+=(hdT-hd)*Math.min(1,dt*1.8);starObj.rotation.y=hd;
 if(screen==='launch')camBlend=Math.min(1,camBlend+dt*.7);
 // ship
 if(tgt&&tgt.type==='blackhole'&&ph==='ask'){const k=Math.min(1,tgt.el/tgt.T);shipXT=Math.sign(tgt.obj.position.x)*7*k;rollT=-Math.sign(tgt.obj.position.x)*.3*k;}
 const wv=screen==='play'&&ph!=='dead'?Math.sin(gt*.75)*3.2+Math.sin(gt*1.9)*.5:0,px=shipX;
 shipX+=(shipXT+wv-shipX)*Math.min(1,dt*3);const vx=dt?(shipX-px)/dt:0;roll+=(rollT-vx*.09-roll)*Math.min(1,dt*4);
 if(suck&&tgt){suck.t+=dt;const p=tgt.obj.position;ship.position.lerp(p,Math.min(1,dt*1.2*suck.t));ship.scale.set(Math.max(.05,1-suck.t*.5),Math.max(.05,1-suck.t*.5),1+suck.t*4);ship.rotation.z+=dt*6;}
 else if(ship.visible){if(ph==='win')ship.position.z-=dt*(30+ship.position.z*-2);else ship.position.copy(rot(new T.Vector3(shipX,Math.sin(gt*2)*.12,0)));ship.rotation.set(Math.sin(gt*1.1)*.03,hd+turn*.3,Math.max(-.85,Math.min(.85,roll+turn*.35))+Math.sin(gt*1.3)*.04);}
 ship.userData.flames.forEach(f=>{f.scale.y=1+(spd/1100)*3.5+Math.random()*.25;});
 {const u=ship.userData;u.bub.visible=screen==='play'&&shield>0;const pl=.5+.5*Math.sin(gt*3);u.bm[0].opacity=.05+pl*.06;u.bm[1].opacity=.025+pl*.035;u.bub.rotation.y+=dt*.4;}
 // target
 for(const m of fleet){m.a+=m.w*dt;m.Rc+=(m.R-m.Rc)*Math.min(1,dt*.8);let R=m.Rc,h=m.h+Math.sin(gt*1.3+m.a)*1.2;
  if(tgt&&tgt.m===m){const k=Math.min(1,tgt.el/tgt.T),e=k*k;R=m.Rc*(1-e)+6*e;h=h*(1-k)+1*k;}
  m.obj.position.set(Math.cos(m.a)*R,h,Math.sin(m.a)*R);m.obj.rotation.y+=dt*2;
  if(screen==='play'&&(ph==='ask'||ph==='talk'||ph==='stage')){m.fireT-=dt;if(m.fireT<0){m.fireT=1.6+Math.random()*2;const s=Math.random()<.5?-1:1,aim=rot(new T.Vector3(shipX+s*(3+Math.random()*2),.5+Math.random(),2));bolt(m.obj.position.clone(),()=>aim,0x60ff90,110,null);}}}
 if(tgt&&tgt.m&&!tgt.m.dead){const p=tgt.obj.position;let want=Math.atan2(-p.x,-p.z),d=want-hd;d=Math.atan2(Math.sin(d),Math.cos(d));hdT=hd+d;}
 if(tgt){const o=tgt.obj;
  if(tgt.fleet){if(ph==='ask'||tgt.rush)tgt.el+=dt*(tgt.rush||1);const k=Math.min(1,tgt.el/tgt.T);
   if(ph==='ask'){tEl.style.width=(1-k)*100+'%';tEl.style.background=k<.65?'#5fe39a':k<.85?'#f2c230':'#ff4a32';}
   if(k>=1&&!tgt.dead){if(ph==='ask'){mark(null);tbar.style.display='none';streak=0;panel.hidden=true;ph='fail';lose(true);}else if(tgt.rush)crash();}}
  else if(tgt.persistent){if(ph==='ask')tgt.el+=dt;const k=Math.min(1,tgt.el/tgt.T);o.position.copy(bhPos(tgt.p+tgt.step*.5*k));
   if(ph==='ask'){tEl.style.width=(1-k)*100+'%';tEl.style.background=k<.65?'#5fe39a':k<.85?'#f2c230':'#ff4a32';if(k>=1){mark(null);tbar.style.display='none';streak=0;panel.hidden=true;ph='fail';lose(true);}}}
  else if(tgt.pass){o.position.z+=180*dt;o.position.x+=tgt.passSide*4*dt;}
  else{if(ph==='ask'||tgt.rush)tgt.el+=dt*(tgt.rush||1);
   const k=Math.min(1,tgt.el/tgt.T),e=k*k;
   o.position.set(tgt.x0*(1-e)+shipX*e,tgt.y0*(1-e)+.2*e,-260+260*k);
   if(tgt.type==='alien'){o.position.x+=Math.sin(gt*1.6+tgt.x0)*4*(1-k);o.rotation.y+=dt*2;
    if(ph==='ask'){tgt.fireT-=dt;if(tgt.fireT<0){tgt.fireT=1.3+Math.random();const s=Math.random()<.5?-1:1;const aim=new T.Vector3(shipX+s*(3+Math.random()*2),.5+Math.random(),4);bolt(o.position.clone(),()=>aim,0x60ff90,120,null);}}}
   if(ph==='ask'){tEl.style.width=(1-k)*100+'%';tEl.style.background=k<.65?'#5fe39a':k<.85?'#f2c230':'#ff4a32';}
   if(k>=1&&!tgt.dead){if(ph==='ask'){mark(null);tbar.style.display='none';streak=0;panel.hidden=true;ph='fail';lose(true);}else if(tgt.rush)crash();}}
  if(tgt){if(tgt.type==='asteroid'){o.rotation.x+=dt*.6;o.rotation.y+=dt*.4;}
   if(tgt.type==='planet')o.children[0].rotation.y+=dt*.3;
   
   if(tgt.type==='galaxy')o.userData.spr.material.rotation+=dt*.8;}}
 // bolts
 for(let i=bolts.length-1;i>=0;i--){const b=bolts[i],to=b.to(),d=tmp.copy(to).sub(b.m.position),dist=d.length(),st=b.speed*dt;
  if(dist<=st){kill(b.m);bolts.splice(i,1);if(b.onHit)b.onHit();continue;}
  b.m.position.addScaledVector(d.normalize(),st);b.m.lookAt(to);}
 // booms
 for(let i=booms.length-1;i>=0;i--){const b=booms[i];b.life-=dt;const p=b.pts.geometry.attributes.position;
  if(b.life<=0){scene.remove(b.pts);scene.remove(b.fl);b.pts.geometry.dispose();booms.splice(i,1);continue;}
  b.vel.forEach((v,j)=>{p.setXYZ(j,p.getX(j)+v.x*dt,p.getY(j)+v.y*dt,p.getZ(j)+(v.z+spd*.15)*dt);v.multiplyScalar(.975);});p.needsUpdate=true;
  const f=b.life/b.max;b.pts.material.opacity=f;b.fl.material.opacity=Math.max(0,f*2-1);b.fl.scale.setScalar(b.base*(1+(1-f)*2));}
 if(bh){bh.obj.userData.disk.rotation.z+=dt*.6;bh.obj.userData.halo.lookAt(cam.position);if(ph==='leave'){bh.obj.position.z+=320*dt;bh.obj.position.x+=90*dt;}}
 if(mw.visible){mw.position.z+=50*dt;mw.position.y-=22*dt;}
 // camera
 const a=gt*.25;
 const op=tmp.set(Math.sin(a)*8,2.4,Math.cos(a)*8),cp=rot(V().set(shipX*.6,4.2,5.8));
 const b2=screen==='play'?1:screen==='launch'?camBlend*camBlend*(3-2*camBlend):0;
 cam.position.copy(op).lerp(cp,b2);look.set(0,.3,0).lerp(rot(V().set(shipX*.4,-4.2,-24.2)),b2);
 if(shake>0){shake-=dt;cam.position.x+=(Math.random()-.5)*shake*.8;cam.position.y+=(Math.random()-.5)*shake*.8;}
 cam.lookAt(look);if(b2>0)cam.rotateZ(turn*.18*b2);
 R.render(scene,cam);}

/* ---------- controls ---------- */
function talking(){return screen==='play'&&ph==='talk';}
function advance(){if(screen!=='cut'&&!talking())return;const L=lines[lineI]||'';if(chars<L.length){chars=L.length;return;}lineI++;chars=0;if(lineI>=lines.length){talking()?endTalk():startLaunch();}}
const toView=()=>box.scrollIntoView({behavior:'smooth',block:'start'});
$('gPlay').onclick=async()=>{await init();startCut();ensure();box.focus({preventScroll:true});toView();};
$('gAgain').onclick=()=>{startGame();toView();};
$('gIntro').onclick=()=>{startCut();};
$('gSkip').onclick=()=>{if(talking())endTalk();else if(screen==='cut')startLaunch();else if(screen==='launch')startGame();};
dlg.addEventListener('click',advance);cv.addEventListener('click',()=>{if(screen==='cut'||talking())advance();});
box.addEventListener('keydown',e=>{if((screen==='cut'||talking())&&(e.key===' '||e.key==='Enter')){advance();e.preventDefault();}
 if(screen==='play'&&ph==='ask'&&/^[1-4]$/.test(e.key)){const b=opts.children[+e.key-1];if(b)b.click();}});
function ensure(){if(!running){running=true;last=performance.now();requestAnimationFrame(frame);}}
new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible){init().then(ensure);}},{threshold:.15}).observe(box);
setScreen('title');
})();
