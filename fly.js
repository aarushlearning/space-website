/* Fly the solar system: true-scale orbits, moons, Oort cloud and a rocket. Units: AU. */
(function(){
const AU_KM=149597870.7, C_AUS=1/499.004784, D2R=Math.PI/180;
const J2000=Date.UTC(2000,0,1,12);
const yr=y=>(y-2000)*365.25;
const $=id=>document.getElementById(id);

/* ---- DATA ---- */
// planets: name, a, e, i, node, varpi, meanLongitude(J2000), radius km, texture, tilt deg
const PL=[
 ['Mercury',0.38710,0.20563,7.005,48.331,77.456,252.251,2440,'mercury',0],
 ['Venus',0.72333,0.00677,3.395,76.680,131.533,181.980,6052,'venus',177],
 ['Earth',1.00000,0.01671,0.000,-11.26,102.947,100.464,6371,'earth',23.4],
 ['Mars',1.52368,0.09340,1.850,49.558,336.041,355.453,3390,'mars',25.2],
 ['Jupiter',5.20260,0.04849,1.303,100.464,14.331,34.396,69911,'jupiter',3.1],
 ['Saturn',9.55491,0.05551,2.489,113.666,93.057,49.954,58232,'saturn',26.7],
 ['Uranus',19.21845,0.04630,0.773,74.006,173.005,313.232,25362,'uranus',97.8],
 ['Neptune',30.11039,0.00899,1.770,131.784,48.124,304.880,24622,'neptune',28.3]
];
// small worlds: name, kind, a, e, i, node, argPeri, M, epochYear, radius km, colours, extra
const SW=[
 ['Ceres','dwarf',2.767,0.0785,10.59,80.27,73.73,60,2000,470,['#7d7a76','#5f5c59','#a09c97']],
 ['Chariklo','centaur',15.80,0.17,23.4,300.4,242,30,2025,125,['#5d544e','#463f3a','#7a6f66'],{ring:3.2}],
 ['Orcus','dwarf',39.38,0.22,20.56,268.48,73.65,184.95,2023.7,455,['#9a9aa6','#7c7c88','#c4c4cf']],
 ['Huya','dwarf',39.41,0.276,15.48,169.34,67.59,15.18,2025.3,207,['#8a6a5a','#6e5245','#a98a78']],
 ['Pluto','dwarf',39.48,0.2488,17.14,110.30,113.76,14.86,2000,1188,null,{tex:'pluto'}],
 ['Salacia','dwarf',41.95,0.10,23.9,280.0,309.5,125,2025,425,['#5c5a5e','#48464b','#757378']],
 ['Varuna','dwarf',42.92,0.056,17.2,97.3,273.2,117,2025,335,['#8c6656','#704f42','#a98272'],{shape:[1.25,.85,.8]}],
 ['Haumea','dwarf',43.12,0.195,28.2,122.2,239.0,223,2025,800,['#e9e6e2','#cfcac4','#f6f4f1'],{shape:[1.45,1.1,.7],ring:2.15}],
 ['Quaoar','dwarf',43.69,0.04,7.99,188.8,147.5,301,2025,545,['#9a6a52','#7d533f','#b5856b'],{ring:7.4}],
 ['Makemake','dwarf',45.43,0.161,28.98,79.6,294.8,168,2025,715,['#c98a5e','#a86a44','#e0ab83']],
 ['Gonggong','dwarf',66.87,0.504,30.9,336.84,206.62,111.38,2026.4,615,['#a14a32','#7c3624','#c46a4c']],
 ['Eris','dwarf',67.86,0.436,44.04,35.95,151.64,210,2025,1163,['#f0efec','#d8d6d2','#ffffff']],
 ['2018 AG37','dwarf',80.2,0.655,18.7,45,235,175,2025,200,['#9e6b5a','#7f5244','#b98a78']],
 ['2018 VG18','dwarf',81.63,0.53,24.3,245.3,17.0,161,2025,250,['#c48a8a','#a06c6c','#dcaaaa']],
 ['2014 UZ224','dwarf',109.9,0.648,26.78,131.1,29.0,324,2025,318,['#8e8780','#716b65','#aaa49d']],
 ['Sedna','dwarf',506,0.85,11.93,144.4,311.3,358.4,2025,500,['#b0412b','#8a2f1e','#d0624a']]
];
// moons: name, parent, orbit km, radius km, period days (negative = backwards), colour
const MO=[
 ['Moon','Earth',384400,1737,27.32,'#9a9a9a'],
 ['Phobos','Mars',9376,11,0.319,'#7a6a5e'],['Deimos','Mars',23463,6,1.263,'#8a7a6c'],
 ['Io','Jupiter',421700,1822,1.769,'#e8d36a'],['Europa','Jupiter',671034,1561,3.551,'#d9cdb8'],['Ganymede','Jupiter',1070400,2634,7.155,'#9c8f80'],['Callisto','Jupiter',1882700,2410,16.689,'#6e665e'],['Amalthea','Jupiter',181400,84,0.498,'#a5523c'],
 ['Titan','Saturn',1221870,2575,15.945,'#d9a04a'],['Rhea','Saturn',527108,764,4.518,'#c9c6c2'],['Iapetus','Saturn',3560820,735,79.32,'#8f7d6b'],['Dione','Saturn',377396,561,2.737,'#d6d3cf'],['Tethys','Saturn',294619,531,1.888,'#e3e1dd'],
 ['Titania','Uranus',435910,789,8.706,'#b3a99f'],['Oberon','Uranus',583520,761,13.46,'#9e948b'],['Umbriel','Uranus',266000,585,4.144,'#6f6b67'],['Ariel','Uranus',191020,579,2.520,'#c4c0bb'],['Miranda','Uranus',129390,236,1.413,'#a9a6a2'],
 ['Triton','Neptune',354759,1353,-5.877,'#cfc7c0'],['Proteus','Neptune',117647,210,1.122,'#6f6a66'],['Nereid','Neptune',5513818,170,360.1,'#8d8985'],['Larissa','Neptune',73548,97,0.555,'#77726d'],['Galatea','Neptune',61953,88,0.429,'#77726d'],
 ['Charon','Pluto',19591,606,6.387,'#9a928c'],['Styx','Pluto',42656,5,20.16,'#bdb8b2'],['Nix','Pluto',48694,20,24.85,'#c9c4be'],['Kerberos','Pluto',57783,6,32.17,'#8f8a85'],['Hydra','Pluto',64738,25,38.20,'#c9c4be'],
 ['Dysnomia','Eris',37300,350,15.79,'#6a6663'],
 ['Hiʻiaka','Haumea',49880,160,49.12,'#e2ded9'],['Namaka','Haumea',25657,85,18.28,'#d4d0cb'],
 ['MK2','Makemake',22250,80,18.0,'#4f4a47'],
 ['Vanth','Orcus',9000,220,9.54,'#8e8a96'],
 ['Weywot','Quaoar',13300,100,12.43,'#7d5f52'],
 ['Actaea','Salacia',5619,140,5.49,'#5a585c'],
 ['Xiangliu','Gonggong',24100,50,25.22,'#8d4a3a'],
 ['Huya I','Huya',1900,80,3.2,'#7d6457']
];

/* ---- STATE ---- */
let T,R,scene,W,cam,rscene,rcam,rocketM,flame,labelsEl,stars,sunGlow,built=false,running=false,raf=0,last=0;
const bodies=[],byName={},labels=[];
let simDays=(Date.now()-J2000)/864e5, rateI=1;
const RATES=[[0,'Paused'],[1,'1 day/sec'],[30,'1 month/sec'],[365,'1 year/sec']];
let mode='explore',focus=null,trans=null,sph,origin,camOff;
const rocket={pos:null,q:null,v:0,target:null,thrust:0};
const keys=new Set();let toastT=0;

function kepPos(o,E){const xv=o.a*(Math.cos(E)-o.e),yv=o.a*Math.sqrt(1-o.e*o.e)*Math.sin(E);
 const r=Math.hypot(xv,yv),v=Math.atan2(yv,xv),O=o.O*D2R,u=v+o.w*D2R,i=o.i*D2R;
 const x=r*(Math.cos(O)*Math.cos(u)-Math.sin(O)*Math.sin(u)*Math.cos(i));
 const y=r*(Math.sin(O)*Math.cos(u)+Math.cos(O)*Math.sin(u)*Math.cos(i));
 const z=r*Math.sin(u)*Math.sin(i);return [x,z,-y];}
function solve(o,days){const n=0.9856076686/Math.pow(o.a,1.5);let M=((o.M0+n*(days-o.ep))%360+360)%360*D2R;
 let E=o.e>0.8?Math.PI:M;for(let k=0;k<40;k++){const d=(E-o.e*Math.sin(E)-M)/(1-o.e*Math.cos(E));E-=d;if(Math.abs(d)<1e-12)break;}return kepPos(o,E);}
window.__kep={solve,PL,SW};

function rng(seed){let h=0;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),2654435761);return()=>{h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);h^=h>>>16;return(h>>>0)/4294967296;};}
function procTex(name,cols,crater){const W2=512,H=256,cv=document.createElement('canvas');cv.width=W2;cv.height=H;const g=cv.getContext('2d'),r=rng(name);
 g.fillStyle=cols[0];g.fillRect(0,0,W2,H);
 for(let i=0;i<500;i++){g.fillStyle=cols[Math.floor(r()*cols.length)];g.globalAlpha=.12+r()*.3;g.beginPath();g.arc(r()*W2,r()*H,3+r()*22,0,7);g.fill();}
 if(crater)for(let i=0;i<80;i++){const x=r()*W2,y=r()*H,s=1+r()*r()*12;g.globalAlpha=.3;g.fillStyle='#000';g.beginPath();g.arc(x,y,s,0,7);g.fill();}
 g.globalAlpha=1;const t=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding;return t;}
function shade(hex,k){const n=parseInt(hex.slice(1),16),f=c=>Math.max(0,Math.min(255,Math.round(c*k)));return '#'+[f(n>>16),f(n>>8&255),f(n&255)].map(v=>v.toString(16).padStart(2,'0')).join('');}
function texLoad(f){const t=new T.TextureLoader().load('tex/'+f);t.encoding=T.sRGBEncoding;return t;}

function addLabel(text,obj,cls){const d=document.createElement('button');d.className='flab '+(cls||'');d.textContent=text;d.type='button';labelsEl.appendChild(d);const L={el:d,obj,show:true};labels.push(L);
 d.addEventListener('click',e=>{e.stopPropagation();if(obj.isBody)go(obj);});return L;}

function makeBody(b){
 const tilt=new T.Group(),spin=new T.Group();tilt.add(spin);tilt.rotation.z=(b.tilt||0)*D2R;
 const mat=b.star?new T.MeshBasicMaterial({color:0xfff1c4}):new T.MeshStandardMaterial({map:b.tex?texLoad(b.tex+'.jpg'):procTex(b.n,b.cols,b.kind!=='moon'||true),roughness:1,metalness:0});
 const m=new T.Mesh(new T.SphereGeometry(1,b.kind==='moon'?24:48,b.kind==='moon'?16:32),mat);if(b.shape)m.scale.set(...b.shape);spin.add(m);
 if(b.ringImg){const rt=texLoad(b.ringImg[0]+'.png');const pl=new T.Mesh(new T.PlaneGeometry(b.ringImg[1]*2,b.ringImg[1]*2),new T.MeshStandardMaterial({map:rt,transparent:true,side:T.DoubleSide,depthWrite:false,roughness:1}));pl.rotation.x=-Math.PI/2;tilt.add(pl);}
 if(b.ring){const rg=new T.Mesh(new T.RingGeometry(b.ring*.96,b.ring,96),new T.MeshBasicMaterial({color:0xd9cbb6,transparent:true,opacity:.6,side:T.DoubleSide}));rg.rotation.x=-Math.PI/2;tilt.add(rg);}
 b.obj=tilt;b.spin=spin;b.Rau=b.R/AU_KM;b.hp=new T.Vector3();b.isBody=true;W.add(tilt);byName[b.n]=b;bodies.push(b);
 b.label=addLabel(b.n,b,b.kind);
}

function orbitLine(o,color,op){const N=o.e>0.6?720:360,pts=[];for(let k=0;k<=N;k++){const E=2*Math.PI*k/N;pts.push(...kepPos(o,E));}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 W.add(new T.Line(g,new T.LineBasicMaterial({color,transparent:true,opacity:op})));}

function cloud(n,fn,color,size,op){const p=[];const r=rng('c'+n+color);for(let i=0;i<n;i++)p.push(...fn(r));const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 const pts=new T.Points(g,new T.PointsMaterial({color,size,sizeAttenuation:false,transparent:true,opacity:op,depthWrite:false}));W.add(pts);return pts;}
function ringPt(r,r0,r1,thick){const rad=r0+(r1-r0)*r(),a=r()*Math.PI*2;return [Math.cos(a)*rad,(r()-.5)*thick*rad,Math.sin(a)*rad];}

function build(){
 T=window.THREE;
 R=new T.WebGLRenderer({antialias:true,logarithmicDepthBuffer:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.outputEncoding=T.sRGBEncoding;R.autoClear=false;
 $('flyStage').appendChild(R.domElement);labelsEl=$('flyLabels');
 scene=new T.Scene();W=new T.Group();scene.add(W);
 cam=new T.PerspectiveCamera(55,1,1e-10,1e8);
 scene.add(new T.AmbientLight(0xffffff,.16));
 const sunL=new T.PointLight(0xfff4e0,1.5,0,0);W.add(sunL);
 // sun
 makeBody({n:'Sun',kind:'star',star:1,R:696000,a:0});
 const gc=document.createElement('canvas');gc.width=gc.height=128;const gg=gc.getContext('2d'),gr=gg.createRadialGradient(64,64,0,64,64,64);
 gr.addColorStop(0,'rgba(255,240,200,1)');gr.addColorStop(.2,'rgba(255,200,110,.55)');gr.addColorStop(1,'rgba(255,140,40,0)');gg.fillStyle=gr;gg.fillRect(0,0,128,128);
 sunGlow=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(gc),blending:T.AdditiveBlending,depthWrite:false,transparent:true}));W.add(sunGlow);
 // planets
 PL.forEach(p=>{const o={a:p[1],e:p[2],i:p[3],O:p[4],w:p[5]-p[4],M0:p[6]-p[5],ep:0};
  const b={n:p[0],kind:'planet',orb:o,R:p[7],tex:p[8],tilt:p[9]};
  if(p[0]==='Saturn')b.ringImg=['saturn_ring',2.35];if(p[0]==='Uranus')b.ringImg=['uranus_ring',2.05];
  makeBody(b);orbitLine(o,0x5f8fe0,.55);});
 SW.forEach(s=>{const o={a:s[2],e:s[3],i:s[4],O:s[5],w:s[6],M0:s[7],ep:yr(s[8])};const ex=s[11]||{};
  makeBody({n:s[0],kind:s[1],orb:o,R:s[9],cols:s[10],tex:ex.tex,shape:ex.shape,ring:ex.ring});orbitLine(o,s[1]==='centaur'?0xb08ae0:0xe07a5f,.45);});
 MO.forEach(m=>{const p=byName[m[1]];const b={n:m[0],kind:'moon',parent:p,r:m[2]/AU_KM,R:m[3],P:m[4],cols:[m[5],shade(m[5],.75),shade(m[5],1.2)],ph:rng(m[0])()*Math.PI*2,
  tiltM:(m[1]==='Uranus'?97.8:m[1]==='Saturn'?26.7:m[0]==='Triton'?23:m[0]==='Nereid'?7:m[1]==='Pluto'?119:0)*D2R};
  makeBody(b);(p.moons=p.moons||[]).push(b);});
 // belts and the Oort cloud
 cloud(2500,r=>ringPt(r,2.1,3.3,.06),0xb9a88f,1.2,.55);
 cloud(4000,r=>ringPt(r,30,50,.12),0x8fb4d9,1.2,.5);
 cloud(9000,r=>{const rad=Math.exp(Math.log(2000)+(Math.log(100000)-Math.log(2000))*r()),u=r()*2-1,a=r()*Math.PI*2,s=Math.sqrt(1-u*u);return [rad*s*Math.cos(a),rad*u,rad*s*Math.sin(a)];},0xa9c8ff,1.4,.55);
 [['Asteroid belt',2.7],['Kuiper belt',42],['Oort cloud',30000]].forEach(([n,r])=>{const o=new T.Object3D();o.position.set(r*.7,0,-r*.7);W.add(o);addLabel(n,o,'region');});
 // stars
 const sp=[],sr=rng('stars');for(let i=0;i<5000;i++){const u=sr()*2-1,a=sr()*Math.PI*2,s=Math.sqrt(1-u*u);sp.push(s*Math.cos(a),u,s*Math.sin(a));}
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(sp,3));
 stars=new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:1.1,sizeAttenuation:false,depthWrite:false}));stars.scale.setScalar(5e6);scene.add(stars);
 // rocket overlay
 rscene=new T.Scene();rcam=new T.PerspectiveCamera(55,1,.01,100);rcam.position.set(0,1.5,3.3);rcam.lookAt(0,-.05,-2);
 rscene.add(new T.AmbientLight(0xffffff,.55));const dl=new T.DirectionalLight(0xffffff,.9);dl.position.set(-2,3,2);rscene.add(dl);
 rocketM=new T.Group();const body=new T.Group();
 const white=new T.MeshStandardMaterial({color:0xf2f4f8,roughness:.5,metalness:.2}),red=new T.MeshStandardMaterial({color:0xff6b4a,roughness:.6});
 const cyl=new T.Mesh(new T.CylinderGeometry(.17,.19,1.3,24),white);cyl.position.y=-.15;body.add(cyl);
 const nose=new T.Mesh(new T.ConeGeometry(.17,.42,24),red);nose.position.y=.71;body.add(nose);
 for(let k=0;k<3;k++){const f=new T.Mesh(new T.BoxGeometry(.025,.32,.16),red);const a=k*Math.PI*2/3;f.position.set(Math.cos(a)*.2,-.62,Math.sin(a)*.2);f.rotation.y=-a;body.add(f);}
 const noz=new T.Mesh(new T.CylinderGeometry(.11,.15,.16,20),new T.MeshStandardMaterial({color:0x3a3f4b,roughness:.4,metalness:.6}));noz.position.y=-.88;body.add(noz);
 const win=new T.Mesh(new T.CircleGeometry(.07,20),new T.MeshStandardMaterial({color:0x9fd8ff,emissive:0x1d4a6a}));win.position.set(0,.2,.172);body.add(win);
 flame=new T.Mesh(new T.ConeGeometry(.11,.5,16),new T.MeshBasicMaterial({color:0xffa640,transparent:true,opacity:.75}));flame.rotation.x=Math.PI;flame.position.y=-1.05;body.add(flame);
 body.rotation.x=-Math.PI/2;rocketM.position.y=-.35;rocketM.add(body);rscene.add(rocketM);
 origin=new T.Vector3();camOff=new T.Vector3();sph=new T.Spherical(60,1.05,0.6);
 rocket.pos=new T.Vector3();rocket.q=new T.Quaternion();
 // go-to list
 $('fGo').innerHTML='<option value="">Go to…</option>'+bodies.filter(b=>b.kind!=='moon').map(b=>`<option>${b.n}</option>`).join('')+
  '<optgroup label="Moons">'+bodies.filter(b=>b.kind==='moon').map(b=>`<option>${b.n}</option>`).join('')+'</optgroup>';
 focus=byName.Sun;wire();built=true;
}

function updatePositions(){
 for(const b of bodies){if(b.orb){const p=solve(b.orb,simDays);b.hp.set(p[0],p[1],p[2]);}else if(b.star)b.hp.set(0,0,0);}
 for(const b of bodies)if(b.kind==='moon'){const a=b.ph+2*Math.PI*simDays/b.P,x=Math.cos(a)*b.r,z=Math.sin(a)*b.r;
  b.hp.set(x,-z*Math.sin(b.tiltM),z*Math.cos(b.tiltM)).add(b.parent.hp);}
}
const tmp=()=>new T.Vector3();
function camWorld(){return mode==='rocket'?rocket.pos.clone():origin.clone().add(camOff);}

function nearest(p){let best=null,bd=Infinity;for(const b of bodies){const d=b.hp.distanceTo(p)-b.Rau;if(d<bd){bd=d;best=b;}}return [best,bd];}

function go(b){
 if(mode==='rocket'){rocket.target=b;toast('Autopilot: flying to '+b.n);return;}
 const from=camWorld();trans={t:0,fromO:origin.clone(),fromR:sph.radius,toR:Math.max(b.Rau*(b.star?8:6),b.Rau*4)};focus=b;
 if(b.kind!=='moon'&&b.moons&&b.moons.length){trans.toR=Math.max(trans.toR,Math.max(...b.moons.map(m=>m.r))*0.25);}
 if(b.star)trans.toR=0.05;
 sph.radius=trans.fromR;toast('Visiting '+b.n);
}
function toast(s){const t=$('fToast');t.textContent=s;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2200);}

function fmtD(au){const km=au*AU_KM;if(km<1e6)return Math.round(km).toLocaleString()+' km';if(au<0.1)return (km/1e6).toFixed(1)+' million km';if(au<2000)return au.toFixed(au<10?2:1)+' AU';return Math.round(au).toLocaleString()+' AU';}

function setMode(m){
 if(mode==='surface'){exitSurface();if(m==='rocket')return;}
 if(m===mode)return;
 if(m==='rocket'){rocket.pos.copy(camWorld());cam.getWorldQuaternion(rocket.q);rocket.v=0;rocket.target=null;}
 else{const [b]=nearest(rocket.pos);focus=b;origin.copy(b.hp);const off=rocket.pos.clone().sub(b.hp);sph.setFromVector3(off.lengthSq()>0?off:new T.Vector3(0,0,1));trans=null;}
 mode=m;$('fExplore').classList.toggle('on',m==='explore');$('fRocket').classList.toggle('on',m==='rocket');
 $('fPad').hidden=m!=='rocket';$('fHelp').textContent=m==='rocket'?'Arrows or WASD to steer · Space to thrust · Shift to boost · Tap a name or use Go to for autopilot':'Drag to turn · Scroll or pinch to zoom from the Sun to the Oort cloud · Tap any name to visit it';
}

function step(dt){
 let anc=null,ancOld=null;if(mode==='rocket'){anc=nearest(rocket.pos)[0];ancOld=anc.hp.clone();}
 simDays+=dt*RATES[rateI][0];updatePositions();
 if(anc)rocket.pos.add(anc.hp.clone().sub(ancOld));
 if(mode==='explore'){
  if(trans){trans.t+=dt;const k=Math.min(1,trans.t/1.6),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
   origin.copy(trans.fromO).lerp(focus.hp,e);sph.radius=Math.exp(Math.log(trans.fromR)+(Math.log(trans.toR)-Math.log(trans.fromR))*e);if(k>=1)trans=null;}
  else origin.copy(focus.hp);
  const minR=focus.Rau*1.4;if(sph.radius<minR)sph.radius=minR;
  camOff.setFromSpherical(sph);cam.position.copy(camOff);cam.up.set(0,1,0);cam.lookAt(0,0,0);
 }else{
  const turn=1.3*dt;const q=rocket.q;
  const yaw=(keys.has('left')?1:0)-(keys.has('right')?1:0),pitch=(keys.has('up')?1:0)-(keys.has('down')?1:0);
  if(yaw||pitch){rocket.target=null;q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw*turn)).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),pitch*turn));}
  let thrust=keys.has('thrust')?1:0;
  const [nb,nd]=nearest(rocket.pos);
  if(rocket.target){const tg=rocket.target,m=new T.Matrix4().lookAt(rocket.pos,tg.hp,new T.Vector3(0,1,0)),tq=new T.Quaternion().setFromRotationMatrix(m);
   q.slerp(tq,Math.min(1,dt*2.5));const dist=rocket.pos.distanceTo(tg.hp)-tg.Rau,ang=q.angleTo(tq);
   if(dist<tg.Rau*3+1e-7){rocket.target=null;toast('Arrived at '+tg.n);thrust=0;}else if(ang<.35)thrust=1;}
  const boost=keys.has('boost')?6:1;
  const want=thrust*Math.max(nd,2e-8)*1.7*boost;rocket.v+=(want-rocket.v)*Math.min(1,dt*(want>rocket.v?3:5));
  const fwd=new T.Vector3(0,0,-1).applyQuaternion(q);
  if(rocket.target){const dist=rocket.pos.distanceTo(rocket.target.hp)-rocket.target.Rau*3;rocket.v=Math.min(rocket.v,Math.max(dist,0)*1.6+1e-9);}
  rocket.pos.addScaledVector(fwd,rocket.v*dt);
  for(const b of bodies){const d=rocket.pos.distanceTo(b.hp),lim=b.Rau*1.15;if(d<lim){rocket.pos.sub(b.hp).setLength(lim).add(b.hp);}}
  origin.copy(rocket.pos);cam.position.set(0,0,0);cam.quaternion.copy(q);
  rocket.thrust+=((thrust?1:0)-rocket.thrust)*Math.min(1,dt*6);
  flame.scale.set(1,.3+rocket.thrust*(1+Math.random()*.4)*(boost>1?1.6:1),1);flame.visible=rocket.thrust>.05;
  rocketM.rotation.z+=((yaw*.35)-rocketM.rotation.z)*Math.min(1,dt*5);rocketM.rotation.x+=((pitch*.2)-rocketM.rotation.x)*Math.min(1,dt*5);
  const kms=rocket.v*AU_KM,c=rocket.v/C_AUS;
  const ldps=c/86400;
  $('fHud').textContent=`Speed: ${Math.round(kms).toLocaleString()} km/s = ${c<0.01?c.toFixed(4):c<10?c.toFixed(2):Math.round(c).toLocaleString()}× light speed${ldps>=0.01?' = '+(ldps<10?ldps.toFixed(2):Math.round(ldps).toLocaleString())+' light-days per second':''} · Nearest: ${nb.n} ${fmtD(Math.max(nd,0))}${rocket.target?' · Autopilot → '+rocket.target.n:''}`;
 }
 W.position.set(-origin.x,-origin.y,-origin.z);
 const camW=camWorld();
 // sizes: true size, but never smaller than a few pixels so everything stays visible
 const px=Math.tan(27.5*D2R)*2/(R.domElement.clientHeight||600);
 for(const b of bodies){b.obj.position.copy(b.hp);const d=b.hp.distanceTo(camW);
  const minS=d*px*(b.kind==='moon'?1.6:b.star?3:2.4);b.obj.scale.setScalar(Math.max(b.Rau,minS));b.spin.rotation.y+=dt*.15;}
 const sd=byName.Sun.hp.distanceTo(camW);sunGlow.scale.setScalar(Math.max(byName.Sun.Rau*12,sd*.06));
 stars.position.set(0,0,0);stars.position.copy(cam.position);
 if(mode==='explore')$('fHud').textContent=`Viewing ${focus.n} · camera ${fmtD(sph.radius)} away · ${fmtD(camW.length())} from the Sun`;
}

function drawLabels(){
 const w=R.domElement.clientWidth,h=R.domElement.clientHeight,v=new T.Vector3(),camW=camWorld(),scr=new Map();
 const proj=p=>{v.copy(p).sub(origin);v.project(cam);return v.z<1&&v.z>-1?[(v.x+1)/2*w,(1-v.y)/2*h]:null;};
 for(const L of labels){const o=L.obj;const p=o.isBody?o.hp:o.getWorldPosition(new T.Vector3()).add(origin);scr.set(o,proj(p));}
 for(const L of labels){const o=L.obj,s=scr.get(o);let show=!!s;
  if(show&&o.isBody&&!o.star){const par=o.kind==='moon'?o.parent:byName.Sun,ps=scr.get(par);if(ps&&Math.hypot(ps[0]-s[0],ps[1]-s[1])<16&&o!==focus&&o!==rocket.target)show=false;
   if(o.kind==='moon'&&o.parent.hp.distanceTo(camW)>o.r*400)show=false;}
  if(show&&!o.isBody){const d=camW.length(),n=L.el.textContent;show=n==='Oort cloud'?d>1500:n==='Kuiper belt'?d>25&&d<3000:d>1.5&&d<60;}
  if(show&&s[0]>-50&&s[0]<w+50&&s[1]>-20&&s[1]<h+20){L.el.style.transform=`translate(${s[0]}px,${s[1]}px) translate(-50%,7px)`;L.el.hidden=false;}else L.el.hidden=true;}
}


/* ---- LANDING ---- */
const LAND={
 Mercury:{g:3.7,sky:['#000000','#06070c'],stars:1,fog:null,sun:2.6,light:1.7,amb:.12,ambCol:'#ffffff',ground:['#6a6763','#8f8b86','#45423f'],rough:9,freq:1/90,craters:70,rocks:120,
  facts:['Gravity: 38% of Earth','Temperature: −173 °C at night to 427 °C in the day','No air, so the sky is black even in the daytime','The Sun looks about 2.5 times bigger than it does from Earth']},
 Venus:{g:8.87,sky:['#6e4214','#d99a45'],fog:['#c98a3e',40,1150],volcanoes:[[48,-62,26,18],[-95,125,40,28],[-260,-430,70,50],[560,-720,160,115],[-880,-260,140,100],[330,640,110,80],[950,230,190,135]],sun:0,light:.55,lightCol:'#ffc27a',amb:.4,ambCol:'#b07030',ground:['#8a6a3a','#b08850','#5e4826'],rough:6,freq:1/120,craters:3,rocks:80,
  facts:['Gravity: 91% of Earth','Temperature: about 465 °C, hot enough to melt lead','The air pressure is about 90 times Earth’s','Thick clouds hide the Sun all the time']},
 Earth:{g:9.81,sky:['#2f6fd6','#cfe6ff'],fog:['#cfe6ff',300,1300],town:1,flatY:1.5,coast:55,zones:[[-150,150,-365,-185],[185,345,-100,140],[-392,392,-128,-112],[142,158,-112,150],[-8,8,-365,-128]],sun:1,light:1.3,amb:.5,ambCol:'#dfefff',ground:['#4f8a3e','#77a24e','#8a7a55'],rough:22,freq:1/140,water:-4,trees:170,rocks:30,
  facts:['Home sweet home','Gravity: 100%','The only place we know of with oceans of liquid water and life']},
 Moon:{g:1.62,sky:['#000000','#05060a'],stars:1,fog:null,sun:1,light:1.3,amb:.16,ambCol:'#ffffff',ground:['#6f6d6a','#8a8884','#4a4846'],rough:7,freq:1/100,craters:55,rocks:140,base:1,flatY:0,
  zones:[[-48,48,-142,-74],[-8,8,-80,-20],[70,122,-136,-88],[-115,-58,-146,-86],[-70,-20,0,45],[-80,95,-80,-60]],
  facts:['Gravity: 17% of Earth, so you can jump about 6 times higher','No air, so the sky is black and you can see Earth hanging in it','Apollo 11 landed here on 20 July 1969','The footprints the astronauts left are still here, because there is no wind to blow them away']},
 Mars:{rovers:1,g:3.71,sky:['#b98a5e','#e6c49a'],fog:['#dcb88e',200,1000],sun:.66,light:1.05,amb:.42,ambCol:'#c08a60',ground:['#b0583a','#c97446','#7a3a22'],rough:14,freq:1/110,craters:12,rocks:220,
  facts:['Gravity: 38% of Earth, so you can jump almost 3 times higher','Average temperature: about −63 °C','The sky is a dusty butterscotch colour in the daytime','The Sun looks about two-thirds the size it does from Earth','Its atmosphere reflects the sunlight different from Earth and notices the colour blue, so giving it a blue sunset']}
};
const GAS={
 Jupiter:{cols:['#e8d3b0','#c9915f','#f3e6cf','#b5523a'],top:'#d9b48a',deep:'#3a1f10',facts:['No solid surface, just thicker and thicker gas','Gravity at the cloud tops: 2.5 times Earth','Winds of more than 500 km/h'],
  end:'About 150 km down, NASA’s Galileo probe stopped working in 1995, crushed and cooked by the pressure and heat. This is as deep as we go.'},
 Saturn:{cols:['#efe0b0','#d8c08a','#f6ecc8'],top:'#e6cf95',deep:'#3d2f14',facts:['No solid surface, just thicker and thicker gas','Gravity: about the same as Earth','Winds of up to 1,800 km/h']},
 Uranus:{cols:['#b8eef0','#9fe0e6','#d6f6f7'],top:'#9fe0e6',deep:'#0f3036',facts:['No solid surface, just thicker and thicker gas','The coldest air of any planet, down to −224 °C','Gravity: 0.9 times Earth']},
 Neptune:{cols:['#5d83f0','#3f66e0','#8ea8f5'],top:'#4f7bff',deep:'#0a1240',facts:['No solid surface, just thicker and thicker gas','The fastest winds in the solar system, up to about 2,000 km/h','Gravity: 1.1 times Earth']}
};
const GENERIC_END='Deeper down, the pressure and heat would crush any spacecraft. There is no solid ground to land on.';
let surf=null,landShown='';
function noise2(seed){const h=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(seed,1442695041);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296;};
 const v=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),w=yf*yf*(3-2*yf),a=h(xi,yi),b=h(xi+1,yi),c=h(xi,yi+1),d=h(xi+1,yi+1);return a+(b-a)*u+(c-a)*w+(a-b-c+d)*u*w;};
 return(x,y,o=5)=>{let s=0,amp=1,f=1,t=0;for(let i=0;i<o;i++){s+=v(x*f,y*f)*amp;t+=amp;amp*=.5;f*=2.03;}return s/t;};}
const col=c=>new T.Color(c);
function skyDome(top,hor){const g=new T.SphereGeometry(3000,32,16),pos=g.attributes.position,cs=[],a=col(top),b=col(hor),c=new T.Color();
 for(let i=0;i<pos.count;i++){const y=Math.max(0,pos.getY(i)/3000);c.copy(b).lerp(a,Math.pow(y,.6));cs.push(c.r,c.g,c.b);}
 g.setAttribute('color',new T.Float32BufferAttribute(cs,3));return new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false}));}
function glowTex(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);
 r.addColorStop(0,'rgba(255,255,245,1)');r.addColorStop(.12,'rgba(255,250,220,1)');r.addColorStop(.25,'rgba(255,220,150,.45)');r.addColorStop(1,'rgba(255,190,90,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return new T.CanvasTexture(c);}

/* ---------- Moon: Space2Scale moon station, radio telescope, Apollo 11 site ---------- */
function ctx2(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t;}
function star5(g,x,y,r){g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.42:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}g.closePath();g.fill();}
function usFlag(){return ctx2(380,200,(g,w,h)=>{for(let i=0;i<13;i++){g.fillStyle=i%2?'#ffffff':'#b22234';g.fillRect(0,i*h/13,w,h/13+1);}
 const ch=h*7/13;g.fillStyle='#3c3b6e';g.fillRect(0,0,w*.4,ch);g.fillStyle='#fff';
 for(let r=0;r<9;r++)for(let k=0;k<(r%2?5:6);k++)star5(g,(r%2?2:1)*w*.4/12+k*w*.4/6,ch/10*(r+1),4.2);});}
function screenTex(kind){return ctx2(256,160,(g,w,h)=>{g.fillStyle='#04122a';g.fillRect(0,0,w,h);g.strokeStyle='#123a6a';for(let x=0;x<w;x+=16){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}for(let y=0;y<h;y+=16){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
 if(kind===0){g.strokeStyle='#4dff9a';g.lineWidth=3;g.beginPath();for(let x=0;x<w;x+=4)g.lineTo(x,h*.55+Math.sin(x/14)*24+Math.sin(x/5)*6);g.stroke();}
 else if(kind===1){const gr=g.createRadialGradient(118,72,4,128,80,48);gr.addColorStop(0,'#7fc8ff');gr.addColorStop(.7,'#1f6fd0');gr.addColorStop(1,'#0a2a5a');g.fillStyle=gr;g.beginPath();g.arc(128,80,48,0,7);g.fill();g.fillStyle='#4aa05a';g.beginPath();g.ellipse(112,70,16,22,.4,0,7);g.fill();}
 else{g.fillStyle='#4dc8ff';for(let i=0;i<9;i++){const v=20+((i*37)%90);g.fillRect(16+i*25,h-12-v,16,v);}}
 g.fillStyle='#9fe3ff';g.font='bold 15px monospace';g.fillText(['ORBIT DATA','EARTH LINK','POWER'][kind],10,20);});}
function signTex(lines,w,h,bg,fg,font){return ctx2(w,h,(g)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';lines.forEach((l,i)=>{g.font=l[1]||font;g.fillText(l[0],w/2,h*(i+1)/(lines.length+1));});});}
function mkAstro(){const g=new T.Group(),suit=new T.MeshStandardMaterial({color:'#eef0f2',roughness:.7}),grey=new T.MeshStandardMaterial({color:'#9aa0a8',roughness:.6});
 const torso=new T.Mesh(new T.BoxGeometry(.6,.72,.4),suit);torso.position.y=1.25;g.add(torso);
 const pack=new T.Mesh(new T.BoxGeometry(.52,.66,.26),grey);pack.position.set(0,1.3,-.32);g.add(pack);
 const hel=new T.Mesh(new T.SphereGeometry(.25,16,12),suit);hel.position.y=1.84;g.add(hel);
 const vis=new T.Mesh(new T.SphereGeometry(.19,16,12),new T.MeshStandardMaterial({color:'#d9a521',metalness:1,roughness:.18}));vis.scale.set(1,.8,.6);vis.position.set(0,1.85,.12);g.add(vis);
 const flagP=new T.Mesh(new T.PlaneGeometry(.14,.08),new T.MeshBasicMaterial({map:usFlagT}));flagP.position.set(-.31,1.45,0);flagP.rotation.y=-Math.PI/2;g.add(flagP);
 const legs=[-.15,.15].map(x=>{const l=new T.Group(),m=new T.Mesh(new T.BoxGeometry(.22,.82,.24),suit);m.position.y=-.41;l.add(m);const b=new T.Mesh(new T.BoxGeometry(.24,.14,.34),grey);b.position.set(0,-.82,.04);l.add(b);l.position.set(x,.9,0);g.add(l);return l;});
 const arms=[-.4,.4].map(x=>{const a=new T.Group(),m=new T.Mesh(new T.BoxGeometry(.17,.66,.18),suit);m.position.y=-.31;a.add(m);a.position.set(x,1.55,0);g.add(a);return a;});
 return{g,legs,arms};}
let usFlagT=null;
function buildMoonBase(sc,H,anim){
 usFlagT=usFlag();
 const solid=[],S=(x0,x1,z0,z1)=>solid.push([Math.min(x0,x1),Math.max(x0,x1),Math.min(z0,z1),Math.max(z0,z1)]);
 const M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.7},o||{}));
 const white=M('#cfd4db'),lgrey=M('#b8bec6'),dgrey=M('#3a3f48'),metal=M('#8e959e',{metalness:.6,roughness:.35}),glass=new T.MeshStandardMaterial({color:'#bfe6ff',transparent:true,opacity:.22,roughness:.05,metalness:.2,side:T.DoubleSide,depthWrite:false});
 const glow=c=>new T.MeshBasicMaterial({color:c});
 const box=(w,h,d,m,x,y,z,solidToo)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);sc.add(b);if(solidToo)S(x-w/2,x+w/2,z-d/2,z+d/2);return b;};
 const X0=-36,X1=36,Z0=-130,Z1=-86,WH=7,t=.6;
 // floor + walls
 const fl=new T.Mesh(new T.PlaneGeometry(X1-X0,Z1-Z0),M('#3f454e',{roughness:.9}));fl.rotation.x=-Math.PI/2;fl.position.set(0,.03,(Z0+Z1)/2);sc.add(fl);
 const gfl=new T.Mesh(new T.PlaneGeometry(24,44),M('#4a3a2a',{roughness:1}));gfl.rotation.x=-Math.PI/2;gfl.position.set(24,.04,(Z0+Z1)/2);sc.add(gfl);
 box(48,WH,t,white,-12,WH/2,Z0,1);box(24,WH,t,glass,24,WH/2,Z0,1);           // back
 box(t,WH,44,white,X0,WH/2,(Z0+Z1)/2,1);box(t,WH,44,glass,X1,WH/2,(Z0+Z1)/2,1); // sides
 box(33,WH,t,white,-19.5,WH/2,Z1,1);box(9,WH,t,white,7.5,WH/2,Z1,1);box(24,WH,t,glass,24,WH/2,Z1,1);box(6,WH-4.2,t,white,0,4.2+(WH-4.2)/2,Z1); // front with door
 for(const x of [-12,12]){box(t,WH,19,white,x,WH/2,-120.5,1);box(t,WH,17,white,x,WH/2,-94.5,1);box(t,WH-4.2,8,white,x,4.2+(WH-4.2)/2,-107);} // inner walls, doorways at z -111..-103
 box(48.6,.4,44.6,lgrey,-12,WH+.2,(Z0+Z1)/2);                                  // roof
 const gr=box(24,.15,44,glass,24,WH,(Z0+Z1)/2);
 for(let x=12;x<=36;x+=6)box(.2,.25,44,metal,x,WH,(Z0+Z1)/2);for(let z=Z0;z<=Z1;z+=5.5)box(24,.25,.2,metal,24,WH,z);
 // exterior trim, windows, sign, airlock
 box(48.6,.8,44.6,dgrey,-12,.4,(Z0+Z1)/2);
 for(let x=-33;x<=-8;x+=5)box(3.4,1.1,.12,glow('#8fd4ff'),x,4.6,Z1+.36);for(const x of [6,9])box(2,1.1,.12,glow('#8fd4ff'),x,4.6,Z1+.36);
 for(let z=-126;z<=-92;z+=6)box(.12,1.1,3.4,glow('#8fd4ff'),X0-.36,4.6,z);
 const sign=new T.Mesh(new T.PlaneGeometry(16,2),new T.MeshBasicMaterial({map:signTex([['SPACE2SCALE MOON BASE','bold 54px Arial']],1024,128,'#13203a','#ffd77a')}));sign.position.set(-19,6.1,Z1+.33);sc.add(sign);
 box(t,4.4,8,white,-4,2.2,-82,1);box(t,4.4,8,white,4,2.2,-82,1);box(8.6,.4,8,lgrey,0,4.6,-82);box(6,.25,.25,glow('#ff9a3c'),0,4.3,-78.1);
 // lights inside
 [[-24,'#cfe2ff',.55],[0,'#ffffff',.5],[24,'#ff8ae0',.6]].forEach(([x,c,i])=>{for(const z of [-118,-98]){const p=new T.PointLight(c,i,30,1.2);p.position.set(x,6,z);sc.add(p);box(6,.08,1,glow(c),x,WH-.05,z);}});
 // --- computer room (x -36..-12)
 const st=[screenTex(0),screenTex(1),screenTex(2)];let si=0;
 for(const z of [-98,-114])for(const x of [-31,-25,-19]){box(3.4,.12,1.5,white,x,.92,z,1);box(.2,.86,1.2,dgrey,x-1.5,.43,z);box(.2,.86,1.2,dgrey,x+1.5,.43,z);
  box(1.6,1,.08,dgrey,x,1.55,z-.5);const sc2=new T.Mesh(new T.PlaneGeometry(1.45,.88),new T.MeshBasicMaterial({map:st[si++%3]}));sc2.position.set(x,1.55,z-.45);sc.add(sc2);
  box(.8,.1,.8,dgrey,x,.55,z+1.3);box(.8,.8,.1,dgrey,x,.95,z+1.7);}
 const big=new T.Mesh(new T.PlaneGeometry(16,4.6),new T.MeshBasicMaterial({map:signTex([['MISSION CONTROL','bold 46px Arial'],['Earth link: online   ·   Power: 98%   ·   Crew: 9','28px Arial'],['Next Earth rise: 14 days','28px Arial']],1024,300,'#06142c','#8fe3ff')}));
 big.position.set(-24,3.6,Z0+.35);sc.add(big);
 const blink=[];for(let i=0;i<6;i++){const z=-126+i*3.2;box(1,2.6,1.4,dgrey,-35,1.3,z,1);for(let j=0;j<6;j++){const l=box(.05,.08,.08,glow(j%2?'#4dff9a':'#ff5a5a'),-34.47,.5+j*.35,z-.4+(j%3)*.4);blink.push(l);}}
 let bt=0;anim.push(dt=>{bt+=dt;if(bt>.25){bt=0;for(const l of blink)l.visible=Math.random()>.3;}});
 // --- hall (x -12..12): table, lockers, spinning Earth globe
 const tb=new T.Mesh(new T.CylinderGeometry(2.4,2.4,.12,32),white);tb.position.set(0,.95,-118);sc.add(tb);box(.4,.9,.4,dgrey,0,.45,-118);S(-2.4,2.4,-120.4,-115.6);
 for(let a=0;a<6;a++){box(.7,.5,.7,M('#2f6fd6'),Math.cos(a)*3.3,.3,-118+Math.sin(a)*3.3);}
 for(let x=-10;x<=-4;x+=2)box(1.8,2.4,.8,M('#5a6a80'),x,1.2,-129.2,1);
 const ped=box(.8,1.1,.8,dgrey,6,.55,-96,1);const globe=new T.Mesh(new T.SphereGeometry(.7,32,20),new T.MeshStandardMaterial({map:texLoad('earth.jpg'),emissive:'#123a6a',emissiveIntensity:.4}));globe.position.set(6,1.85,-96);sc.add(globe);
 anim.push(dt=>{globe.rotation.y+=dt*.4;});
 const hs=new T.Mesh(new T.PlaneGeometry(10,2.6),new T.MeshBasicMaterial({map:signTex([['Welcome to the Moon','bold 52px Arial'],['Gravity here is 1/6 of Earth','30px Arial']],1024,260,'#13203a','#ffffff')}));hs.position.set(0,4.6,Z0+.35);sc.add(hs);
 // --- greenhouse (x 12..36)
 const soil=M('#4a3424',{roughness:1}),leaf=M('#3f9a3a',{roughness:.8}),leaf2=M('#6fc24a',{roughness:.8}),tom=M('#e0402a');
 const plants=new T.InstancedMesh(new T.SphereGeometry(.32,10,8),leaf,400),tops=new T.InstancedMesh(new T.ConeGeometry(.22,.9,8),leaf2,200),fr=new T.InstancedMesh(new T.SphereGeometry(.09,8,6),tom,300);
 const D=new T.Object3D();let np=0,nt=0,nf=0;const r=rng('greens');
 for(const x of [16,21.5,27,32.5])for(const [za,zb] of [[-127,-112],[-102,-89]]){box(2.4,.8,zb-za,soil,x,.4,(za+zb)/2,1);box(.1,.1,zb-za,glow('#ff6ad5'),x,3.4,(za+zb)/2);
  for(let z=za+.6;z<zb-.4;z+=.75){const kind=(x*7+Math.floor(z))%3;D.rotation.set(0,r()*6,0);
   if(kind<2&&np<400){D.position.set(x+(r()-.5)*.9,.95,z);D.scale.set(1,.6+r()*.3,1);D.updateMatrix();plants.setMatrixAt(np++,D.matrix);}
   else if(nt<200){D.position.set(x+(r()-.5)*.6,1.25,z);D.scale.setScalar(.8+r()*.5);D.updateMatrix();tops.setMatrixAt(nt++,D.matrix);
    for(let k=0;k<2&&nf<300;k++){D.position.set(x+(r()-.5)*.6,1.05+r()*.5,z+(r()-.5)*.4);D.scale.setScalar(1);D.updateMatrix();fr.setMatrixAt(nf++,D.matrix);}}}}
 plants.count=np;tops.count=nt;fr.count=nf;sc.add(plants,tops,fr);
 for(const z of [-128,-88]){box(1.2,2,1.2,M('#3a7ac8',{metalness:.3}),35,1,z,1);}
 // --- outside: tanks, solar farm, radio telescope, rover
 for(const z of [-118,-127]){const tk=new T.Mesh(new T.CylinderGeometry(2,2,10,24),M('#f2f2f2',{metalness:.3}));tk.rotation.z=Math.PI/2;tk.position.set(44,2.6,z);sc.add(tk);S(39,49,z-2,z+2);}
 const panelM=M('#1b2f6e',{metalness:.5,roughness:.3});
 for(let x=-108;x<=-64;x+=8)for(let z=-140;z<=-92;z+=7){box(.25,2.6,.25,metal,x,1.3,z);const p=box(6.4,.12,3.2,panelM,x,2.7,z);p.rotation.x=-.45;}
 {const DG=new T.Group();DG.position.set(96,0,-112);sc.add(DG);S(91,101,-117,-107);
  const base=new T.Mesh(new T.CylinderGeometry(4,5,3,24),lgrey);base.position.y=1.5;DG.add(base);
  const yaw=new T.Group();yaw.position.y=3;DG.add(yaw);
  const tower=new T.Mesh(new T.BoxGeometry(3,12,3),white);tower.position.y=6;yaw.add(tower);
  const tilt=new T.Group();tilt.position.y=13;tilt.rotation.x=-.75;yaw.add(tilt);
  const R=22,cap=new T.Mesh(new T.SphereGeometry(R,48,14,0,Math.PI*2,0,.55),M('#f4f6f8',{roughness:.5,side:T.DoubleSide}));cap.rotation.x=Math.PI;cap.position.y=R;tilt.add(cap);
  const rim=R*Math.sin(.55),rimY=R-R*Math.cos(.55),fy=R*.55;
  for(let i=0;i<4;i++){const a=i*Math.PI/2,p0=new T.Vector3(Math.cos(a)*rim,rimY,Math.sin(a)*rim),p1=new T.Vector3(0,fy,0),len=p0.distanceTo(p1);
   const s=new T.Mesh(new T.CylinderGeometry(.18,.18,len,6),metal);s.position.copy(p0).lerp(p1,.5);s.lookAt(p1);s.rotateX(Math.PI/2);tilt.add(s);}
  const rx=new T.Mesh(new T.CylinderGeometry(.9,.9,2.2,16),lgrey);rx.position.y=fy;tilt.add(rx);
  const bl=new T.Mesh(new T.SphereGeometry(.35,10,8),glow('#ff3a3a'));bl.position.y=fy+1.4;tilt.add(bl);
  let w=0;anim.push(dt=>{w+=dt;yaw.rotation.y=Math.sin(w*.08)*1.2;tilt.rotation.x=-.75+Math.sin(w*.05)*.2;bl.visible=Math.sin(w*4)>0;});}
 {const rv=new T.Group(),bd=new T.Mesh(new T.BoxGeometry(2.4,.8,3.6),M('#d9dde2',{metalness:.3}));bd.position.y=1;rv.add(bd);
  const seat=new T.Mesh(new T.BoxGeometry(1.8,.6,1),M('#2f6fd6'));seat.position.set(0,1.6,.3);rv.add(seat);
  const ant=new T.Mesh(new T.CylinderGeometry(.04,.04,1.6,6),metal);ant.position.set(-.8,2.2,-1.2);rv.add(ant);
  const wm=M('#22262c');const wh=[];for(const x of [-1.35,1.35])for(const z of [-1.3,0,1.3]){const w=new T.Mesh(new T.CylinderGeometry(.45,.45,.35,14),wm);w.rotation.z=Math.PI/2;w.position.set(x,.45,z);rv.add(w);wh.push(w);}
  const dr=mkAstro();dr.g.position.set(0,.9,.3);dr.legs.forEach(l=>l.rotation.x=-1.3);dr.g.scale.setScalar(.9);rv.add(dr.g);sc.add(rv);
  let a=0;anim.push(dt=>{a+=dt*.05;const x=Math.cos(a)*62,z=-45+Math.sin(a)*30;rv.position.set(x,H(x,z),z);rv.rotation.y=-a;wh.forEach(w=>w.rotation.x+=dt*3);});}
 // --- Apollo 11 landing site
 const AX=-44,AZ=22;
 {const lm=new T.Group(),gold=M('#c9a227',{metalness:.85,roughness:.35});lm.position.set(AX,H(AX,AZ),AZ);sc.add(lm);
  const st=new T.Mesh(new T.CylinderGeometry(2.1,2.1,1.6,8),gold);st.position.y=1.9;lm.add(st);
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,leg=new T.Mesh(new T.CylinderGeometry(.08,.08,3,6),metal);leg.position.set(Math.cos(a)*2.4,1.3,Math.sin(a)*2.4);leg.rotation.set(Math.sin(a)*.45,0,-Math.cos(a)*.45);lm.add(leg);
   const pad=new T.Mesh(new T.CylinderGeometry(.45,.45,.1,12),metal);pad.position.set(Math.cos(a)*3.1,.05,Math.sin(a)*3.1);lm.add(pad);}
  const lad=new T.Mesh(new T.BoxGeometry(.6,1.6,.05),metal);lad.position.set(0,1.1,2.3);lad.rotation.x=.4;lm.add(lad);S(AX-2.2,AX+2.2,AZ-2.2,AZ+2.2);}
 const FX=AX+7,FZ=AZ+5,fy=H(FX,FZ);
 {const pole=new T.Mesh(new T.CylinderGeometry(.035,.035,3.2,8),M('#d0d0d0',{metalness:.7}));pole.position.set(FX,fy+1.6,FZ);sc.add(pole);
  const bar=new T.Mesh(new T.CylinderGeometry(.025,.025,1.6,6),M('#d0d0d0',{metalness:.7}));bar.rotation.z=Math.PI/2;bar.position.set(FX+.8,fy+3.1,FZ);sc.add(bar);
  const fg=new T.PlaneGeometry(1.6,.84,8,4),fp=fg.attributes.position;for(let i=0;i<fp.count;i++){const x=fp.getX(i);fp.setZ(i,Math.sin(x*4)*.05);}
  const flag=new T.Mesh(fg,new T.MeshStandardMaterial({map:usFlagT,side:T.DoubleSide,roughness:.8}));flag.position.set(FX+.8,fy+2.66,FZ);sc.add(flag);}
 {const pl=new T.Mesh(new T.PlaneGeometry(1.6,.8),new T.MeshBasicMaterial({map:signTex([['Apollo 11 landing site','bold 40px Arial'],['20 July 1969','30px Arial'],['Neil Armstrong and Buzz Aldrin','26px Arial']],512,256,'#2a2c30','#f0f0f0'),side:T.DoubleSide}));
  const x=AX+3,z=AZ+8;pl.position.set(x,H(x,z)+1.2,z);pl.rotation.y=.4;sc.add(pl);const ps=new T.Mesh(new T.CylinderGeometry(.04,.04,.9,6),metal);ps.position.set(x,H(x,z)+.45,z);sc.add(ps);}
 {const fpM=new T.InstancedMesh(new T.BoxGeometry(.13,.025,.3),M('#4d4c49',{roughness:1}),900),D2=new T.Object3D();let n=0;const r2=rng('steps');
  const trail=(pts)=>{for(let i=0;i<pts.length-1;i++){const [x0,z0]=pts[i],[x1,z1]=pts[i+1],len=Math.hypot(x1-x0,z1-z0),dx=(x1-x0)/len,dz=(z1-z0)/len;
   for(let d=0;d<len&&n<900;d+=.75){const side=(Math.floor(d/.75)%2?1:-1)*.14,x=x0+dx*d-dz*side+(r2()-.5)*.05,z=z0+dz*d+dx*side+(r2()-.5)*.05;D2.position.set(x,H(x,z)+.01,z);D2.rotation.set(0,Math.atan2(dx,dz)+(r2()-.5)*.2,0);D2.updateMatrix();fpM.setMatrixAt(n++,D2.matrix);}}};
  trail([[AX,AZ+2.6],[FX-.5,FZ-.5]]);trail([[FX,FZ],[AX+4,AZ-6],[AX-6,AZ-8],[AX-9,AZ+3],[AX-1,AZ+9],[AX+3,AZ+8]]);trail([[AX+1,AZ+2.8],[AX+12,AZ+14],[AX+18,AZ+6],[AX+8,AZ-2],[AX+2,AZ+2]]);trail([[AX-2,AZ+2.5],[AX-14,AZ+16],[AX-20,AZ+9]]);
  fpM.count=n;sc.add(fpM);
  const ex=box(.9,.35,.6,M('#c9a227',{metalness:.8}),AX+18,H(AX+18,AZ+6)+.2,AZ+6);}
 // --- Earth in the sky
 const earth=new T.Mesh(new T.SphereGeometry(110,48,32),new T.MeshStandardMaterial({map:texLoad('earth.jpg'),fog:false}));earth.position.set(-700,1150,-2150);sc.add(earth);
 // --- astronauts: outside (bouncy low-gravity walk) and inside
 const walk=(x0,z0,x1,z1,inside,sp)=>{const a=mkAstro(),len=Math.hypot(x1-x0,z1-z0);let t=Math.random()*len,dir=1,ph=Math.random()*6;sc.add(a.g);
  anim.push(dt=>{t+=sp*dt*dir;if(t>len){t=len;dir=-1;}if(t<0){t=0;dir=1;}const k=t/len,x=x0+(x1-x0)*k,z=z0+(z1-z0)*k;ph+=dt*sp*(inside?5:3.4);
   const hop=inside?0:Math.abs(Math.sin(ph))*.35;a.g.position.set(x,(inside?.03:H(x,z))+hop,z);a.g.rotation.y=Math.atan2(-(z1-z0)*dir,(x1-x0)*dir)+Math.PI/2;
   const sw=Math.sin(ph)*(inside?.45:.3);a.legs[0].rotation.x=sw;a.legs[1].rotation.x=-sw;a.arms[0].rotation.x=-sw*.6;a.arms[1].rotation.x=sw*.6;});};
 walk(-20,-70,25,-70,0,1.3);walk(6,-76,60,-108,0,1.1);walk(-60,-80,-60,-130,0,1.2);walk(AX+6,AZ-4,AX-8,AZ+6,0,1);walk(30,-60,85,-95,0,1.4);walk(-30,10,-10,-60,0,1.2);
 walk(-8,-100,8,-124,1,1.1);walk(-10,-108,10,-108,1,1.3);walk(14,-107,35,-107,1,1);walk(-30,-106,-16,-106,1,1.1);
 const sitR=[[-25,-114+1.3],[-19,-98+1.3],[-31,-98+1.3]];for(const [x,z] of sitR){const a=mkAstro();a.g.position.set(x,-.25,z);a.g.rotation.y=Math.PI;a.legs.forEach(l=>l.rotation.x=-1.4);a.arms.forEach(l=>l.rotation.x=-1.1);sc.add(a.g);let w=Math.random()*5;anim.push(dt=>{w+=dt*7;a.arms[0].rotation.x=-1.1+Math.sin(w)*.08;});}
 {const a=mkAstro();a.g.position.set(19,.03,-115);a.g.rotation.y=Math.PI/2;sc.add(a.g);let w=0;anim.push(dt=>{w+=dt;const b=(Math.sin(w*.9)+1)/2;a.g.children[0].rotation.x=0;a.arms.forEach(l=>l.rotation.x=-.6-b*.8);});}
 {const a=mkAstro(),x=FX+2,z=FZ+1.5;a.g.position.set(x,H(x,z),z);a.g.rotation.y=-2.4;sc.add(a.g);a.arms[1].rotation.z=.2;a.arms[1].rotation.x=-1.3;}
 const ceil=(x,z)=>x>X0&&x<X1&&z>Z0&&z<Z1?WH:(x>-4&&x<4&&z>-86&&z<-78?4.4:null);
 return{solid,ceil};
}

/* ---------- Mars: rovers exploring and collecting samples, sweeping sandstorms ---------- */
function mkRover(r){const g=new T.Group(),M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.6},o||{}));
 const white=M('#e8e6e0'),grey=M('#8a8f96',{metalness:.5,roughness:.4}),dark=M('#2a2c30'),gold=M('#c9a227',{metalness:.8,roughness:.35});
 const add=(geo,m,x,y,z,p)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);(p||g).add(o);return o;};
 add(new T.BoxGeometry(1.7,.55,2.6),white,0,1.05,0);add(new T.BoxGeometry(1.75,.08,2.65),gold,0,1.36,0);
 const rtg=add(new T.CylinderGeometry(.28,.28,.9,10),dark,0,1.25,-1.55);rtg.rotation.x=-.9;
 const wheels=[];for(const x of [-1.05,1.05])for(const z of [-1,0,1]){const w=add(new T.CylinderGeometry(.34,.34,.32,14),dark,x,.34,z);w.rotation.z=Math.PI/2;wheels.push(w);}
 for(const x of [-.95,.95]){const b=add(new T.BoxGeometry(.1,.1,2.2),grey,x,.72,0);b.rotation.x=.05;}
 const mast=add(new T.CylinderGeometry(.06,.06,1.5,8),grey,.55,2.05,.95);const head=add(new T.BoxGeometry(.6,.28,.3),white,.55,2.85,.95);
 add(new T.BoxGeometry(.12,.12,.05),M('#101820',{metalness:.9,roughness:.1}),.4,2.85,1.11);add(new T.BoxGeometry(.12,.12,.05),M('#101820',{metalness:.9,roughness:.1}),.7,2.85,1.11);
 const dish=add(new T.CylinderGeometry(.32,.32,.05,16),white,-.55,1.55,-.6);dish.rotation.x=.9;
 const armB=new T.Group();armB.position.set(-.5,1,1.35);g.add(armB);
 const a1=add(new T.BoxGeometry(.1,.1,1),grey,0,0,.5,armB);const armE=new T.Group();armE.position.z=1;armB.add(armE);
 add(new T.BoxGeometry(.1,.1,.8),grey,0,0,.4,armE);const tool=add(new T.BoxGeometry(.3,.3,.25),M('#6a6f78',{metalness:.6}),0,0,.85,armE);
 const glow=add(new T.SphereGeometry(.09,8,6),new T.MeshBasicMaterial({color:'#7fe3ff'}),0,-.15,.9,armE);glow.visible=false;
 armB.rotation.x=-1.3;armE.rotation.x=2.4;
 const sample=add(new T.SphereGeometry(.16,8,6),M('#7a3a22'),0,0,0);sample.visible=false;
 return{g,wheels,armB,armE,head,glow,sample};}
function buildMars(sc,H,anim,P,camRef){const rv=rng('rovers');
 // rovers: drive to a spot, stop, lower the arm, collect a sample, drive on
 const rovers=[];
 for(let i=0;i<14;i++){const R=mkRover(rv),a=i/14*Math.PI*2+rv()*.4,d=i<4?14+rv()*12:22+rv()*70,home=i<4?[(i-1.5)*14,22+rv()*6]:[Math.cos(a)*d,Math.sin(a)*d];R.g.scale.setScalar(1.5);
  R.g.position.set(home[0],H(home[0],home[1]),home[1]);R.g.rotation.y=rv()*6;sc.add(R.g);
  const st={R,home,tx:0,tz:0,mode:'pick',t:0,sp:2+rv()*1.5};rovers.push(st);}
 const pick=s=>{const a=Math.random()*6.28,d=6+Math.random()*22;s.tx=s.home[0]+Math.cos(a)*d;s.tz=s.home[1]+Math.sin(a)*d;if(Math.hypot(s.tx,s.tz)<8){s.tx*=2.5;s.tz*=2.5;}s.mode='drive';};
 anim.push(dt=>{for(const s of rovers){const g=s.R.g;s.t+=dt;
  if(s.mode==='pick')pick(s);
  else if(s.mode==='drive'){const dx=s.tx-g.position.x,dz=s.tz-g.position.z,d=Math.hypot(dx,dz),want=Math.atan2(dx,dz);let dy=want-g.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));
   g.rotation.y+=Math.max(-dt*.8,Math.min(dt*.8,dy));
   if(Math.abs(dy)<.5){const st=Math.min(d,s.sp*dt);g.position.x+=Math.sin(g.rotation.y)*st;g.position.z+=Math.cos(g.rotation.y)*st;s.R.wheels.forEach(w=>w.rotation.x+=st/.34);}
   const y=H(g.position.x,g.position.z),fy=H(g.position.x+Math.sin(g.rotation.y),g.position.z+Math.cos(g.rotation.y));g.position.y=y;g.rotation.x=-Math.atan2(fy-y,1)*.8;
   s.R.head.rotation.y=Math.sin(s.t*.7)*.5;
   if(d<.5){s.mode='arm';s.t=0;}}
  else if(s.mode==='arm'){const k=Math.min(1,s.t/2.5);s.R.armB.rotation.x=-1.3+k*1.05;s.R.armE.rotation.x=2.4-k*1.6;if(s.t>2.5){s.mode='collect';s.t=0;}}
  else if(s.mode==='collect'){s.R.glow.visible=Math.sin(s.t*12)>0;if(s.t>3){s.R.glow.visible=false;s.mode='stow';s.t=0;}}
  else if(s.mode==='stow'){const k=1-Math.min(1,s.t/2.5);s.R.armB.rotation.x=-1.3+k*1.05;s.R.armE.rotation.x=2.4-k*1.6;if(s.t>2.5){s.mode='wait';s.t=0;}}
  else if(s.mode==='wait'&&s.t>1+Math.random()*2)s.mode='pick';}});
 // dust texture
 const dc=document.createElement('canvas');dc.width=dc.height=64;const dg=dc.getContext('2d'),gr=dg.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');dg.fillStyle=gr;dg.fillRect(0,0,64,64);const dtex=new T.CanvasTexture(dc);
 // sandstorm: a giant wall of dust that sweeps right across the land, swallows you, then moves on
 let fog=null,f0=null;const dustC=new T.Color('#7a4a28');
 const cc=document.createElement('canvas');cc.width=cc.height=128;const cg=cc.getContext('2d');
 for(let i=0;i<26;i++){const x=24+Math.random()*80,y=30+Math.random()*70,rr=18+Math.random()*30,g2=cg.createRadialGradient(x,y,0,x,y,rr);g2.addColorStop(0,'rgba(255,255,255,.85)');g2.addColorStop(.6,'rgba(255,255,255,.5)');g2.addColorStop(1,'rgba(255,255,255,0)');cg.fillStyle=g2;cg.fillRect(0,0,128,128);}
 const ctex=new T.CanvasTexture(cc);
 const wall=new T.Group();sc.add(wall);const W=240;
 for(let k=0;k<160;k++){const sp=new T.Sprite(new T.SpriteMaterial({map:ctex,color:k%3?'#6e3f1f':'#55301a',transparent:true,opacity:.85+rv()*.15,depthWrite:false,fog:false}));
  const sz=110+rv()*150;sp.scale.set(sz*1.4,sz,1);sp.position.set((rv()-.5)*1800,sz*.25+rv()*60,(rv()-.5)*W*.8);sp.userData.v=(rv()-.5)*.4;wall.add(sp);}
 const shell=new T.Mesh(new T.SphereGeometry(28,24,16),new T.MeshBasicMaterial({color:dustC,transparent:true,opacity:0,side:T.BackSide,depthWrite:false,fog:false}));sc.add(shell);
 const N=1600,bp=new Float32Array(N*3);for(let i=0;i<N*3;i++)bp[i]=(Math.random()-.5)*(i%3===1?30:120);
 const bgeo=new T.BufferGeometry();bgeo.setAttribute('position',new T.BufferAttribute(bp,3));
 const blow=new T.Points(bgeo,new T.PointsMaterial({map:dtex,color:'#c0905c',size:.9,transparent:true,opacity:0,depthWrite:false}));blow.frustumCulled=false;sc.add(blow);
 let dir=new T.Vector3(1,0,.3).normalize(),pos=-650,wait=0;const spd=16;
 const aim=()=>{wall.position.copy(dir).multiplyScalar(pos);wall.lookAt(wall.position.clone().add(dir));};aim();
 anim.push(dt=>{const cp=camRef().position;if(!fog){fog=sc.fog;f0={c:fog.color.clone(),n:fog.near,f:fog.far};}
  if(wait>0){wait-=dt;if(wait<=0){const a=Math.random()*6.28;dir.set(Math.cos(a),0,Math.sin(a));pos=-1000;}}
  else{pos+=spd*dt;if(pos>1000)wait=15+Math.random()*15;}
  aim();wall.position.y=0;wall.children.forEach((c,k)=>{c.material.rotation+=c.userData.v*dt;});
  const rel=cp.x*dir.x+cp.z*dir.z-pos,k=wait>0?0:Math.max(0,Math.min(1,1.35-Math.abs(rel)/(W/2)));
  fog.near=f0.n+(2-f0.n)*k;fog.far=f0.f+(35-f0.f)*k;fog.color.copy(f0.c).lerp(dustC,k);
  shell.position.copy(cp);shell.material.opacity=k*.88;
  blow.position.copy(cp);blow.material.opacity=Math.min(1,k*1.4)*.8;
  if(k>0){const t=performance.now()/300;for(let i=0;i<N;i++){let x=bp[i*3]+dir.x*45*dt,z=bp[i*3+2]+dir.z*45*dt;if(x>60)x-=120;if(x<-60)x+=120;if(z>60)z-=120;if(z<-60)z+=120;bp[i*3]=x;bp[i*3+2]=z;bp[i*3+1]+=Math.sin(i+t)*dt*.8;}
  bgeo.attributes.position.needsUpdate=true;}});
}

function buildGround(name){
 const P=LAND[name],sc=new T.Scene(),nz=noise2(name.length*97+7),rnd=rng('land'+name);
 const craters=[];for(let i=0;i<(P.craters||0);i++){const r=6+Math.pow(rnd(),2)*45,cx=(rnd()-.5)*780,cz=(rnd()-.5)*780;if(Math.hypot(cx,cz)>r+30)craters.push([cx,cz,r]);}
 const ZW=(x,z)=>{let w=0;for(const [x0,x1,z0,z1] of (P.zones||[])){const d=Math.hypot(Math.max(x0-x,0,x-x1),Math.max(z0-z,0,z-z1)),k=d<=0?1:Math.max(0,1-d/25);w=Math.max(w,k*k*(3-2*k));}return w;};
 const H=(x,z)=>{let h=(nz(x*P.freq+50,z*P.freq+50)-.5)*2*P.rough+(nz(x/18,z/18,3)-.5)*1.2;
  if(name==='Mars')h+=Math.sin(x/23+Math.sin(z/40))*0.8;
  for(const c of craters){const d=Math.hypot(x-c[0],z-c[1])/c[2];if(d<2){if(d<1)h+=c[2]*.25*(d*d-1);h+=c[2]*.08*Math.exp(-Math.pow((d-1)/.18,2));}}
  if(P.coast&&z>P.coast){const k=Math.min(1,(z-P.coast)/130),e=k*k*(3-2*k);h=h*(1-e)+(P.water-9)*e;}
  if(P.zones){const w=ZW(x,z);if(w>0)h=h*(1-w)+P.flatY*w;}
  return h;};
 const g=new T.PlaneGeometry(800,800,170,170);g.rotateX(-Math.PI/2);const pos=g.attributes.position,cs=[],c0=col(P.ground[0]),c1=col(P.ground[1]),c2=col(P.ground[2]),tc=new T.Color();
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i),h=H(x,z);pos.setY(i,h);
  const t=Math.min(1,Math.max(0,(h+P.rough)/(2*P.rough)));tc.copy(c2).lerp(c0,t).lerp(c1,nz(x/9,z/9,3)*.6);
  if(P.water!==undefined&&h<P.water+1.2)tc.set('#d8c690');
  if(P.zones&&x>-150&&x<150&&z>-365&&z<-185&&ZW(x,z)>.6)tc.set('#8a8d90');if(name==='Earth'&&h>P.rough*.65)tc.lerp(col('#8a8580'),.6);
  cs.push(tc.r,tc.g,tc.b);}
 g.setAttribute('color',new T.Float32BufferAttribute(cs,3));g.computeVertexNormals();
 sc.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0})));
 const far=new T.Mesh(new T.PlaneGeometry(9000,9000),new T.MeshStandardMaterial({color:P.ground[2],roughness:1}));far.rotation.x=-Math.PI/2;far.position.y=-P.rough*.6;sc.add(far);
 if(P.water!==undefined){const w=new T.Mesh(new T.PlaneGeometry(9000,9000),new T.MeshStandardMaterial({color:'#2a6fb0',roughness:.25,metalness:.1,transparent:true,opacity:.9}));w.rotation.x=-Math.PI/2;w.position.y=P.water;sc.add(w);}
 // rocks and trees
 const dummy=new T.Object3D();
 if(P.rocks){const im=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({color:shade(P.ground[2],.85),roughness:1,flatShading:true}),P.rocks);
  for(let i=0;i<P.rocks;i++){const x=(rnd()-.5)*700,z=(rnd()-.5)*700,s=ZW(x,z)>.02?0:.3+Math.pow(rnd(),3)*3;dummy.position.set(x,H(x,z)+s*.3,z);dummy.rotation.set(rnd()*3,rnd()*3,rnd()*3);dummy.scale.set(s,s*.7,s*(.7+rnd()*.6));dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);}sc.add(im);}
 if(P.trees){const leaf=new T.InstancedMesh(new T.ConeGeometry(2.2,7,8),new T.MeshStandardMaterial({color:'#2f6a2e',roughness:1,flatShading:true}),P.trees),trunk=new T.InstancedMesh(new T.CylinderGeometry(.35,.45,2.4,6),new T.MeshStandardMaterial({color:'#6b4a2e',roughness:1}),P.trees);
  let n=0;for(let k=0;k<P.trees*4&&n<P.trees;k++){const x=(rnd()-.5)*700,z=(rnd()-.5)*700,h=H(x,z);if(h<P.water+2||Math.hypot(x,z)<25||ZW(x,z)>.02)continue;const s=.7+rnd()*.8;
   dummy.rotation.set(0,rnd()*6,0);dummy.scale.setScalar(s);dummy.position.set(x,h+1.1*s,z);dummy.updateMatrix();trunk.setMatrixAt(n,dummy.matrix);dummy.position.set(x,h+5.5*s,z);dummy.updateMatrix();leaf.setMatrixAt(n,dummy.matrix);n++;}
  leaf.count=trunk.count=n;sc.add(leaf,trunk);}

 // Earth: city, houses, roads, cars, planes, clouds
 const anim=[];
 if(P.town){const fy=P.flatY,r=rng('town');const D=new T.Object3D();
  const roadMat=new T.MeshStandardMaterial({color:'#3a3d42',roughness:.9});
  const roads=[[-392,392,-128,-112],[142,158,-112,150],[-8,8,-365,-128]];
  for(const [x0,x1,z0,z1] of roads){const m=new T.Mesh(new T.PlaneGeometry(x1-x0,z1-z0),roadMat);m.rotation.x=-Math.PI/2;m.position.set((x0+x1)/2,fy+.06,(z0+z1)/2);sc.add(m);}
  const dashes=[];for(let x=-388;x<388;x+=9)dashes.push([x,-120,0]);for(let z=-108;z<146;z+=9)dashes.push([150,z,1]);for(let z=-360;z<-130;z+=9)dashes.push([0,z,1]);
  const dm=new T.InstancedMesh(new T.PlaneGeometry(4,.4),new T.MeshBasicMaterial({color:'#f4e7a1'}),dashes.length);
  dashes.forEach(([x,z,v],i)=>{D.position.set(x,fy+.09,z);D.rotation.set(-Math.PI/2,0,v?Math.PI/2:0);D.scale.setScalar(1);D.updateMatrix();dm.setMatrixAt(i,D.matrix);});sc.add(dm);
  // city
  const wc=document.createElement('canvas');wc.width=64;wc.height=128;const wg=wc.getContext('2d');wg.fillStyle='#232c3b';wg.fillRect(0,0,64,128);
  for(let cx=0;cx<4;cx++)for(let cy=0;cy<8;cy++){wg.fillStyle=r()<.45?'#ffd77a':'#3d4d66';wg.fillRect(cx*16+3,cy*16+4,10,9);}
  for(let gx=-135;gx<=135;gx+=30)for(let gz=-345;gz<=-205;gz+=30){if(Math.abs(gx)<20)continue;
   const w=12+r()*10,d=12+r()*10,h=(18+Math.pow(r(),1.6)*100)*(1.25-Math.abs(gx)/260);
   const t=new T.CanvasTexture(wc);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(Math.max(1,Math.round(w/7)),Math.max(1,Math.round(h/9)));t.encoding=T.sRGBEncoding;
   const tint=['#c9d2e0','#b8c4d6','#d8d8d8','#a9b6c8'][Math.floor(r()*4)];
   const b=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({map:t,color:tint,roughness:.55,metalness:.25,emissive:'#ffcf70',emissiveMap:t,emissiveIntensity:.12}));
   b.position.set(gx+(r()-.5)*6,fy+h/2,gz+(r()-.5)*6);sc.add(b);}
  // houses
  const walls=['#f2e6d0','#d9c4a3','#cfe0e8','#f0d0c0','#e8e8e0'],roofs=['#a5432f','#6b4a3a','#4a5a6a','#8a3a2a'];
  for(let hx=200;hx<=330;hx+=26)for(let hz=-80;hz<=120;hz+=28){if(r()<.15)continue;
   const g=new T.Group(),wl=new T.Mesh(new T.BoxGeometry(9,5,8),new T.MeshStandardMaterial({color:walls[Math.floor(r()*walls.length)],roughness:.9}));wl.position.y=2.5;g.add(wl);
   const rf=new T.Mesh(new T.ConeGeometry(7,4,4),new T.MeshStandardMaterial({color:roofs[Math.floor(r()*roofs.length)],roughness:.8,flatShading:true}));rf.position.y=7;rf.rotation.y=Math.PI/4;rf.scale.set(1,1,.9);g.add(rf);
   const dr=new T.Mesh(new T.BoxGeometry(1.4,2.4,.2),new T.MeshStandardMaterial({color:'#5a3a24'}));dr.position.set(0,1.2,4.05);g.add(dr);
   g.position.set(hx+(r()-.5)*4,fy,hz);g.rotation.y=Math.floor(r()*4)*Math.PI/2;sc.add(g);}
  // cars
  const carCols=['#d93a2b','#2f6fd6','#f2f2f2','#222222','#f2c230','#3aa45a','#9aa3ad'];
  const lanes=[{ax:'x',f:-116,dir:1},{ax:'x',f:-124,dir:-1},{ax:'z',f:146,dir:-1},{ax:'z',f:154,dir:1}];
  for(const L of lanes){const lo=L.ax==='x'?-388:-108,hi=L.ax==='x'?388:146;
   for(let k=0;k<5;k++){const c=new T.Group(),cm2=new T.MeshStandardMaterial({color:carCols[Math.floor(r()*carCols.length)],roughness:.35,metalness:.4});
    const body=new T.Mesh(new T.BoxGeometry(4.2,1.1,2),cm2);body.position.y=.85;c.add(body);
    const cab=new T.Mesh(new T.BoxGeometry(2.2,.9,1.8),new T.MeshStandardMaterial({color:'#25303d',roughness:.2,metalness:.5}));cab.position.set(-.2,1.8,0);c.add(cab);
    const pos=lo+(hi-lo)*(k/5+r()*.12),sp=11+r()*7;
    if(L.ax==='x'){c.position.set(pos,fy,L.f);c.rotation.y=L.dir>0?0:Math.PI;}else{c.position.set(L.f,fy,pos);c.rotation.y=L.dir>0?-Math.PI/2:Math.PI/2;}
    sc.add(c);anim.push(dt=>{const p=L.ax==='x'?'x':'z';c.position[p]+=sp*L.dir*dt;if(c.position[p]>hi)c.position[p]=lo;if(c.position[p]<lo)c.position[p]=hi;});}}
  // cargo ship out on the ocean (beyond the land the whole world is sea)
  {const ship=new T.Group(),L=170;
   const hull=new T.Mesh(new T.BoxGeometry(L,12,28),new T.MeshStandardMaterial({color:'#8a1f1a',roughness:.7}));hull.position.y=2;ship.add(hull);
   const top=new T.Mesh(new T.BoxGeometry(L,4,28.4),new T.MeshStandardMaterial({color:'#1d2a3a',roughness:.6}));top.position.y=10;ship.add(top);
   const bow=new T.Mesh(new T.CylinderGeometry(14,14,16,3,1),new T.MeshStandardMaterial({color:'#1d2a3a',roughness:.6}));bow.rotation.set(Math.PI/2,0,Math.PI/2);bow.scale.set(1,1,.98);bow.position.set(L/2+6,6,0);ship.add(bow);
   const ccols=['#d93a2b','#2f6fd6','#f2c230','#3aa45a','#e07a2a','#f4f4f4','#7a4fd0','#1f8a8a'];
   const cont=new T.InstancedMesh(new T.BoxGeometry(12,5.4,5.6),new T.MeshStandardMaterial({roughness:.8}),220);let ci=0;const cc=new T.Color();
   for(let bx=-L/2+30;bx<L/2-14;bx+=12.6)for(let row=0;row<4;row++)for(let h=0;h<1+Math.floor(r()*4);h++){if(ci>=220)break;D.position.set(bx,14.8+h*5.6,(row-1.5)*6);D.rotation.set(0,0,0);D.scale.setScalar(1);D.updateMatrix();cont.setMatrixAt(ci,D.matrix);cont.setColorAt(ci,cc.set(ccols[Math.floor(r()*ccols.length)]));ci++;}
   cont.count=ci;ship.add(cont);
   const bridge=new T.Mesh(new T.BoxGeometry(14,24,26),new T.MeshStandardMaterial({color:'#f2f2f2',roughness:.5}));bridge.position.set(-L/2+12,24,0);ship.add(bridge);
   const win=new T.Mesh(new T.BoxGeometry(14.2,2,26.2),new T.MeshStandardMaterial({color:'#25303d',roughness:.2,metalness:.5}));win.position.set(-L/2+12,32,0);ship.add(win);
   const fun=new T.Mesh(new T.CylinderGeometry(2.6,3,12,12),new T.MeshStandardMaterial({color:'#d93a2b'}));fun.position.set(-L/2+6,40,0);ship.add(fun);
   const wake=new T.Mesh(new T.PlaneGeometry(120,22),new T.MeshBasicMaterial({color:'#e8f4ff',transparent:true,opacity:.35,depthWrite:false}));wake.rotation.x=-Math.PI/2;wake.position.set(-L/2-60,-3.5,0);ship.add(wake);
   ship.position.set(-120,P.water,320);sc.add(ship);let tt=0;
   anim.push(dt=>{tt+=dt;ship.position.x+=9*dt;if(ship.position.x>900)ship.position.x=-900;ship.position.y=P.water+Math.sin(tt*.6)*.4;ship.rotation.x=Math.sin(tt*.45)*.012;});}
  // people
  {const skin=['#f1c9a5','#d9a47a','#a8704a','#6b4429','#e8b896'],shirts=['#d93a2b','#2f6fd6','#f2c230','#3aa45a','#ffffff','#222222','#e07a2a','#c45a9a'],pants=['#2b3a55','#3a3a3a','#5a4a3a','#1f2a44'];
   const mk=()=>{const g=new T.Group(),sm=new T.MeshStandardMaterial({color:shirts[Math.floor(r()*shirts.length)],roughness:.8}),pm=new T.MeshStandardMaterial({color:pants[Math.floor(r()*pants.length)],roughness:.9}),km=new T.MeshStandardMaterial({color:skin[Math.floor(r()*skin.length)],roughness:.7});
    const body=new T.Mesh(new T.CylinderGeometry(.24,.2,.7,10),sm);body.position.y=1.2;g.add(body);
    const head=new T.Mesh(new T.SphereGeometry(.16,12,8),km);head.position.y=1.72;g.add(head);
    const legs=[-.1,.1].map(x=>{const l=new T.Group(),m=new T.Mesh(new T.CylinderGeometry(.08,.07,.85,8),pm);m.position.y=-.42;l.add(m);l.position.set(x,.86,0);g.add(l);return l;});
    const arms=[-.3,.3].map(x=>{const a=new T.Group(),m=new T.Mesh(new T.CylinderGeometry(.06,.05,.62,8),sm);m.position.y=-.3;a.add(m);a.position.set(x,1.5,0);g.add(a);return a;});
    return{g,legs,arms};};
   // walkers: [x0,z0,x1,z1]
   const paths=[[-300,-133,-120,-133],[60,-133,260,-133],[-200,-107,-20,-107],[30,-107,120,-107],[-12,-150,-12,-330],[12,-320,12,-160],[138,-60,138,120],[162,40,162,-80],[200,-95,330,-95],[230,128,320,128],[-40,60,-10,20],[25,70,40,25]];
   let pi=0;for(const [x0,z0,x1,z1] of paths){const p=mk(),len=Math.hypot(x1-x0,z1-z0),jog=pi++%3===1,sp=jog?3.2+r()*.6:1.2+r()*.5;let t=r()*len,dir=1,ph=r()*6;sc.add(p.g);
    anim.push(dt=>{t+=sp*dt*dir;if(t>len){t=len;dir=-1;}if(t<0){t=0;dir=1;}const k=t/len,x=x0+(x1-x0)*k,z=z0+(z1-z0)*k;
     p.g.position.set(x,H(x,z),z);p.g.rotation.y=Math.atan2(-(z1-z0)*dir,(x1-x0)*dir)+Math.PI/2;ph+=dt*sp*(jog?3.2:5);const sw=Math.sin(ph)*(jog?.8:.5);p.legs[0].rotation.x=sw;p.legs[1].rotation.x=-sw;p.arms[0].rotation.x=-sw*.8;p.arms[1].rotation.x=sw*.8;});}
   // people near your rocket, each doing something: waving, jumping with excitement, taking photos
   {const p=mk(),x=-14,z=10;p.g.position.set(x,H(x,z),z);p.g.rotation.y=.9;sc.add(p.g);let w=0;anim.push(dt=>{w+=dt*6;p.arms[1].rotation.z=2.5+Math.sin(w)*.35;});}
   {const p=mk(),x=16,z=14,gy=H(x,z);p.g.position.set(x,gy,z);p.g.rotation.y=-.8;sc.add(p.g);let w=0;p.arms[0].rotation.z=-2.7;p.arms[1].rotation.z=2.7;
    anim.push(dt=>{w+=dt*5.5;const j=Math.abs(Math.sin(w));p.g.position.y=gy+j*.55;p.legs[0].rotation.x=p.legs[1].rotation.x=-(1-j)*.5;});}
   {const p=mk(),x=9,z=-16;p.g.position.set(x,H(x,z),z);sc.add(p.g);const ph=new T.Mesh(new T.BoxGeometry(.16,.28,.03),new T.MeshStandardMaterial({color:'#111111'}));ph.position.set(0,1.58,.42);p.g.add(ph);
    p.arms[0].rotation.set(-1.45,0,.35);p.arms[1].rotation.set(-1.45,0,-.35);let w=0;anim.push(dt=>{w+=dt*.5;p.g.rotation.y=Math.atan2(-x,-z)+Math.sin(w)*.6;});}}
  // planes: straight lines across the sky, each on its own route; a new one starts when one passes the horizon
  const white=new T.MeshStandardMaterial({color:'#f4f6fa',roughness:.4,metalness:.3});
  const trailMat=new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.45,depthWrite:false});
  const tails=['#d93a2b','#2f6fd6','#f2c230','#3aa45a','#7a4fd0','#e07a2a'];
  const newRoute=(pl,mid,fin)=>{const h=r()*Math.PI*2,dx=Math.cos(h),dz=Math.sin(h),off=(r()-.5)*1000;
   pl.userData={dx,dz,sx:-dz*off-dx*1500,sz:42+dx*off-dz*1500,alt:fy+170+r()*170,sp:75+r()*45,t:mid?r()*3000:0};
   pl.rotation.y=Math.atan2(-dz,dx);fin.material.color.set(tails[Math.floor(r()*tails.length)]);};
  for(let k=0;k<4;k++){const pl=new T.Group(),tailC=new T.MeshStandardMaterial({color:tails[k]});
   const fus=new T.Mesh(new T.CylinderGeometry(1.7,1.4,26,12),white);fus.rotation.z=Math.PI/2;pl.add(fus);
   const nose=new T.Mesh(new T.SphereGeometry(1.7,12,8),white);nose.scale.set(2,1,1);nose.position.x=13;pl.add(nose);
   const wing=new T.Mesh(new T.BoxGeometry(6,.4,30),white);wing.position.x=1;pl.add(wing);
   const tw=new T.Mesh(new T.BoxGeometry(3,.3,10),white);tw.position.x=-11.5;pl.add(tw);
   const fin=new T.Mesh(new T.BoxGeometry(4,6,.4),tailC);fin.position.set(-11.5,3.2,0);pl.add(fin);
   const trail=new T.Mesh(new T.CylinderGeometry(.6,.25,140,8,1,true),trailMat);trail.rotation.z=Math.PI/2;trail.position.x=-84;pl.add(trail);
   pl.scale.setScalar(1.6);newRoute(pl,true,fin);sc.add(pl);
   anim.push(dt=>{const u=pl.userData;u.t+=u.sp*dt;if(u.t>3000)newRoute(pl,false,fin);
    const q=pl.userData;pl.position.set(q.sx+q.dx*q.t,q.alt,q.sz+q.dz*q.t);});}
  // clouds
  const cc=document.createElement('canvas');cc.width=cc.height=64;const cg=cc.getContext('2d'),cr=cg.createRadialGradient(32,32,0,32,32,32);cr.addColorStop(0,'rgba(255,255,255,.95)');cr.addColorStop(.6,'rgba(255,255,255,.5)');cr.addColorStop(1,'rgba(255,255,255,0)');cg.fillStyle=cr;cg.fillRect(0,0,64,64);
  const ct=new T.CanvasTexture(cc);
  for(let k=0;k<30;k++){const bx=(r()-.5)*1600,bz=(r()-.5)*1600,by=260+r()*160;for(let j=0;j<5;j++){const sp=new T.Sprite(new T.SpriteMaterial({map:ct,transparent:true,depthWrite:false,opacity:.85,fog:false}));sp.position.set(bx+(r()-.5)*70,by+(r()-.5)*14,bz+(r()-.5)*40);sp.scale.set(60+r()*60,30+r()*25,1);sc.add(sp);}}
 }
 // erupting volcanoes
 const base=P.base?buildMoonBase(sc,H,anim):null;if(P.rovers)buildMars(sc,H,anim,P,()=>cm);
 const volc=[];
 if(P.volcanoes){const gt2=glowTex();for(const [vx,vz,br,vh] of P.volcanoes){const out=Math.abs(vx)>360||Math.abs(vz)>360,gy=(out?-P.rough*.6:H(vx,vz))-3,tr=br*.17;
  const cone=new T.Mesh(new T.CylinderGeometry(tr,br,vh,40,6),new T.MeshStandardMaterial({color:'#4a3420',roughness:1,flatShading:true}));cone.position.set(vx,gy+vh/2,vz);sc.add(cone);
  const lava=new T.Mesh(new T.CircleGeometry(tr*.92,24),new T.MeshBasicMaterial({color:'#ff6a1a'}));lava.rotation.x=-Math.PI/2;lava.position.set(vx,gy+vh+.05,vz);sc.add(lava);
  const pl=new T.PointLight(0xff7a2a,2.2,br*3,1.5);pl.position.set(vx,gy+vh+6,vz);sc.add(pl);
  const gl=new T.Sprite(new T.SpriteMaterial({map:gt2,color:0xff8a3a,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));gl.position.set(vx,gy+vh+4,vz);gl.scale.setScalar(tr*7);sc.add(gl);
  const N=260,pos=new Float32Array(N*3),vel=new Float32Array(N*3),top=[vx,gy+vh,vz];
  const spawn=(i,r)=>{pos[i*3]=top[0]+(r()-.5)*tr;pos[i*3+1]=top[1]+r()*4;pos[i*3+2]=top[2]+(r()-.5)*tr;vel[i*3]=(r()-.5)*7;vel[i*3+1]=14+r()*16;vel[i*3+2]=(r()-.5)*7;};
  const r2=rng('v'+vx);for(let i=0;i<N;i++){spawn(i,r2);pos[i*3+1]+=r2()*30;}
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pos,3));
  const pts=new T.Points(pg,new T.PointsMaterial({color:0xff5a14,size:2.2,transparent:true,opacity:.95,depthWrite:false,fog:false}));sc.add(pts);
  volc.push({pos,vel,N,top,spawn,r:r2,geo:pg,light:pl,lava});}}
 // sky, sun, light
 sc.add(skyDome(P.sky[0],P.sky[1]));if(P.fog)sc.fog=new T.Fog(P.fog[0],P.fog[1],P.fog[2]);
 if(P.stars){const sp=[],sr=rng('ms');for(let i=0;i<1500;i++){const u=sr(),a=sr()*Math.PI*2,r=Math.sqrt(1-u*u);sp.push(r*Math.cos(a)*2800,u*2800,r*Math.sin(a)*2800);}
  const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(sp,3));sc.add(new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:1.3,sizeAttenuation:false,fog:false})));}
 const sd=new T.Vector3().setFromSphericalCoords(1,(90-38)*D2R,40*D2R);
 const dl=new T.DirectionalLight(P.lightCol||0xfff6e8,P.light);dl.position.copy(sd).multiplyScalar(100);sc.add(dl);sc.add(new T.AmbientLight(P.ambCol,P.amb));
 const gt=glowTex();
 if(P.sun){const sp=new T.Sprite(new T.SpriteMaterial({map:gt,fog:false,depthWrite:false,blending:T.AdditiveBlending,transparent:true}));sp.position.copy(sd).multiplyScalar(2500);sp.scale.setScalar(120*P.sun);sc.add(sp);}
 else{const sp=new T.Sprite(new T.SpriteMaterial({map:gt,fog:false,depthWrite:false,transparent:true,opacity:.25}));sp.position.copy(sd).multiplyScalar(2500);sp.scale.setScalar(900);sc.add(sp);}
 // parked rocket
 const rk=rocketM.children[0].clone();rk.rotation.set(0,0,0);rk.scale.setScalar(9);rk.traverse(o=>{if(o.material===flame.material)o.visible=false;});rk.position.set(0,H(0,0)+8.6,0);sc.add(rk);
 const cm=new T.PerspectiveCamera(65,1,.1,6000);cm.rotation.order='YXZ';
 return{kind:'ground',name,P,scene:sc,cam:cm,H,volc,anim,solid:base?base.solid:[],ceil:base?base.ceil:null,x:0,z:42,y:H(0,42),vy:0,yaw:0,pitch:.08};
}
function cloudTex(cols,seed){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),r=rng(seed);
 for(let i=0;i<260;i++){g.fillStyle=cols[Math.floor(r()*cols.length)];g.globalAlpha=.05+r()*.18;g.beginPath();g.ellipse(r()*512,r()*512,30+r()*110,12+r()*40,r()*.4,0,7);g.fill();}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(4,4);t.encoding=T.sRGBEncoding;return t;}
function labelSprite(text){const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.font='600 30px Inter,sans-serif';g.textAlign='center';g.textBaseline='middle';
 g.fillStyle='rgba(5,8,20,.55)';const w=g.measureText(text).width+24;g.beginPath();g.roundRect?g.roundRect(128-w/2,12,w,40,10):g.rect(128-w/2,12,w,40);g.fill();g.fillStyle='#e6eeff';g.fillText(text,128,33);
 const sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),sizeAttenuation:false,depthTest:false,transparent:true}));sp.scale.set(.16,.04,1);sp.center.set(.5,1.6);sp.renderOrder=10;return sp;}
function buildGas(name){const G=GAS[name],p=byName[name],sc=new T.Scene(),R=1000,Rkm=p.R;
 const lat=25*D2R,U=new T.Vector3(Math.cos(lat),Math.sin(lat),0),N=new T.Vector3(-Math.sin(lat),Math.cos(lat),0),E=new T.Vector3().crossVectors(N,U);
 const camPos=U.clone().multiplyScalar(R+4);
 // sky dome and stars around the camera
 const dg=new T.SphereGeometry(900000,48,24),dp=dg.attributes.position,dc=[],hz=col(G.top),zn=col('#03060f'),tc=new T.Color(),v=new T.Vector3();
 for(let i=0;i<dp.count;i++){v.set(dp.getX(i),dp.getY(i),dp.getZ(i)).normalize();const h=Math.max(0,v.dot(U));tc.copy(hz).lerp(zn,Math.pow(h,.35));dc.push(tc.r,tc.g,tc.b);}
 dg.setAttribute('color',new T.Float32BufferAttribute(dc,3));const dome=new T.Mesh(dg,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,depthWrite:false}));dome.position.copy(camPos);dome.renderOrder=-2;sc.add(dome);
 const sp=[],sr=rng('gs'+name);for(let i=0;i<1600;i++){v.set(sr()*2-1,sr()*2-1,sr()*2-1).normalize();if(v.dot(U)<.08)continue;sp.push(v.x*800000,v.y*800000,v.z*800000);}
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(sp,3));const st=new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:1.2,sizeAttenuation:false,transparent:true,opacity:.8,depthWrite:false}));st.position.copy(camPos);st.renderOrder=-1;sc.add(st);
 // light
 const sun=U.clone().multiplyScalar(.55).addScaledVector(E,.75).addScaledVector(N,-.35).normalize();
 const dl=new T.DirectionalLight(0xfff6e8,1.35);dl.position.copy(sun).multiplyScalar(5000);sc.add(dl);sc.add(new T.AmbientLight(0xffffff,.22));
 // planet below
 const pm=new T.Mesh(new T.SphereGeometry(R,256,128),new T.MeshStandardMaterial({map:texLoad(name.toLowerCase()+'.jpg'),roughness:1}));sc.add(pm);
 // drifting clouds just below you
 const clouds=[];const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),U);
 for(let k=0;k<3;k++){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),r=rng(name+'cl'+k);
  for(let i=0;i<320;i++){g.fillStyle=G.cols[Math.floor(r()*G.cols.length)];g.globalAlpha=.06+r()*.2;g.beginPath();g.ellipse(r()*512,r()*512,25+r()*90,10+r()*30,r()*.3,0,7);g.fill();}
  g.globalCompositeOperation='destination-in';const rg=g.createRadialGradient(256,256,60,256,256,256);rg.addColorStop(0,'rgba(0,0,0,1)');rg.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=1;g.fillStyle=rg;g.fillRect(0,0,512,512);
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;
  const m=new T.Mesh(new T.CircleGeometry(260+k*120,48),new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:1,side:T.DoubleSide}));
  m.quaternion.copy(q);m.position.copy(U).multiplyScalar(R+.6+k*1.1);sc.add(m);clouds.push(m);}
 // rings in the equator plane
 if(name==='Saturn'||name==='Uranus'){const [f,rr]=name==='Saturn'?['saturn_ring',2.35]:['uranus_ring',2.05];const rt=texLoad(f+'.png');
  const rm=new T.Mesh(new T.PlaneGeometry(R*rr*2,R*rr*2),new T.MeshStandardMaterial({map:rt,transparent:true,side:T.DoubleSide,depthWrite:false,roughness:1}));rm.rotation.x=-Math.PI/2;sc.add(rm);}
 else{const [a,b]=name==='Jupiter'?[1.72,1.81]:[2.5,2.56];const rm=new T.Mesh(new T.RingGeometry(R*a,R*b,256),new T.MeshBasicMaterial({color:'#d9cbb6',transparent:true,opacity:.1,side:T.DoubleSide,depthWrite:false}));rm.rotation.x=-Math.PI/2;sc.add(rm);}
 // moons at their real distances, placed where you can see them
 const moons=MO.filter(m=>m[1]===name),mr=rng('mp'+name);let base=-.9;
 for(const m of moons){const d=m[2]/Rkm*R,rad=m[3]/Rkm*R;let pos=null;
  for(let t=0;t<60&&!pos;t++){const a=base+t*.07,y=(mr()-.5)*d*.12;const c=new T.Vector3(Math.cos(a)*d,y,Math.sin(a)*d);if(c.clone().sub(camPos).normalize().dot(U)>.12)pos=c;}
  base+=.55;if(!pos)continue;
  const dist=pos.distanceTo(camPos),mesh=new T.Mesh(new T.SphereGeometry(1,32,16),new T.MeshStandardMaterial({map:procTex(m[0],[m[5],shade(m[5],.75),shade(m[5],1.2)],true),roughness:1}));
  mesh.position.copy(pos);mesh.scale.setScalar(Math.max(rad,dist*.008));sc.add(mesh);const lb=labelSprite(m[0]);lb.position.copy(pos);sc.add(lb);}
 const cm=new T.PerspectiveCamera(65,1,.3,2e6);cm.position.copy(camPos);cm.up.copy(U);
 return{kind:'gas',name,G,scene:sc,cam:cm,camPos,U,N,E,clouds,yaw:Math.PI+.35,pitch:.32};}

function landTarget(){if(mode==='surface')return null;let p=null;
 if(mode==='rocket'){let bd=Infinity;for(const b of bodies)if(b.kind==='planet'||b.n==='Moon'){const d=b.hp.distanceTo(rocket.pos)/b.Rau;if(d<bd){bd=d;p=b;}}if(bd>60)p=null;}
 else if(focus&&(focus.kind==='planet'||focus.n==='Moon'))p=focus;return p;}
function updateLandBtn(){const p=landTarget(),btn=$('fLand'),txt=p?(GAS[p.n]?'Float over '+p.n:'Land on '+(p.n==='Moon'?'the Moon':p.n)):'';
 if(txt!==landShown){landShown=txt;btn.hidden=!p;btn.textContent=txt;btn.dataset.p=p?p.n:'';}}
function setPad(kind){const thr=$('fPad').querySelector('.thr'),bst=$('fPad').querySelector('.bst');
 thr.hidden=bst.hidden=kind==='gas';thr.textContent=kind==='ground'?'Jump':'Thrust';bst.textContent=kind==='ground'?'Run':'Boost';}
function enterSurface(name){
 const p=byName[name];surf=GAS[name]?buildGas(name):buildGround(name);surf.planet=p;mode='surface';keys.clear();
 labelsEl.style.display='none';$('fExplore').classList.remove('on');$('fRocket').classList.remove('on');$('fGo').disabled=true;
 const b=$('fLand');b.hidden=false;b.textContent='Take off';landShown='x';
 $('fPad').hidden=false;setPad(surf.kind);
 const info=$('fInfo'),ib=$('fInfoBtn'),small=innerWidth<700||innerHeight<500;info.hidden=small;ib.hidden=!small;info.innerHTML='<button class="fx" aria-label="Close info">×</button><b></b><ul></ul>';
 info.querySelector('.fx').onclick=()=>{info.hidden=true;ib.hidden=false;};ib.onclick=()=>{info.hidden=false;ib.hidden=true;};info.querySelector('b').textContent=(surf.kind==='gas'?'Above ':'On ')+(name==='Moon'?'the Moon':name);
 info.querySelector('ul').innerHTML=(surf.kind==='gas'?surf.G.facts:surf.P.facts).map(f=>'<li></li>').join('');
 info.querySelectorAll('li').forEach((li,i)=>li.textContent=(surf.kind==='gas'?surf.G.facts:surf.P.facts)[i]);
 $('fHelp').textContent=surf.kind==='gas'?'Drag or use the arrows to look around':'Drag to look around · Arrows or WASD to walk · Space to jump · Shift to run';
 toast(surf.kind==='gas'?'Floating above the clouds of '+name:'Landed on '+(name==='Moon'?'the Moon':name));size();
}
function exitSurface(){if(!surf)return;const p=surf.planet;
 surf.scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(m.map&&!m.map.image?.src)m.map.dispose();m.dispose();});}});
 surf=null;labelsEl.style.display='';$('fGo').disabled=false;$('fInfo').hidden=true;$('fInfoBtn').hidden=true;setPad('rocket');landShown='';
 const out=p.hp.clone().normalize();if(out.lengthSq()===0)out.set(0,0,1);
 rocket.pos.copy(p.hp).addScaledVector(out,p.Rau*5);rocket.v=0;rocket.target=null;
 const m=new T.Matrix4().lookAt(rocket.pos,p.hp.clone().addScaledVector(out,p.Rau*50),new T.Vector3(0,1,0));rocket.q.setFromRotationMatrix(m);
 mode='explore';setMode('rocket');toast('Back in space above '+p.n);
}
function surfStep(dt){const s=surf,k=keys;
 if(s.kind==='ground'){const P=s.P,run=k.has('boost')?2.6:1,sp=4.5*run;
  if(k.has('left'))s.yaw+=1.7*dt;if(k.has('right'))s.yaw-=1.7*dt;
  let mv=(k.has('up')?1:0)-(k.has('down')?1:0);
  if(mv){s.x+=-Math.sin(s.yaw)*sp*mv*dt;s.z+=-Math.cos(s.yaw)*sp*mv*dt;s.x=Math.max(-385,Math.min(385,s.x));s.z=Math.max(-385,Math.min(385,s.z));
   if(Math.hypot(s.x,s.z)<3){const a=Math.atan2(s.z,s.x);s.x=Math.cos(a)*3;s.z=Math.sin(a)*3;}}
  if(mv&&s.solid.length){const bl=(x,z)=>s.solid.some(b=>x>b[0]-.4&&x<b[1]+.4&&z>b[2]-.4&&z<b[3]+.4);if(bl(s.x,s.z)){s.x-=-Math.sin(s.yaw)*sp*mv*dt;s.z-=-Math.cos(s.yaw)*sp*mv*dt;}}
  const gh=s.H(s.x,s.z);if(P.water!==undefined&&gh<P.water){s.x-=-Math.sin(s.yaw)*sp*mv*dt;s.z-=-Math.cos(s.yaw)*sp*mv*dt;}
  const gy=Math.max(s.H(s.x,s.z),P.water!==undefined?P.water:-1e9);
  if(k.has('thrust')&&s.y<=gy+.01)s.vy=4.2;s.vy-=P.g*dt;s.y+=s.vy*dt;if(s.y<gy){s.y=gy;s.vy=0;}
  if(s.ceil){const c=s.ceil(s.x,s.z);if(c!==null&&s.y>gy+c-2.1){s.y=gy+c-2.1;s.vy=Math.min(0,s.vy);}}
  s.cam.position.set(s.x,s.y+1.7,s.z);s.cam.rotation.set(s.pitch,s.yaw,0);
  for(const f of s.anim)f(dt);
  for(const v of s.volc){for(let i=0;i<v.N;i++){v.vel[i*3+1]-=P.g*dt;v.pos[i*3]+=v.vel[i*3]*dt;v.pos[i*3+1]+=v.vel[i*3+1]*dt;v.pos[i*3+2]+=v.vel[i*3+2]*dt;if(v.pos[i*3+1]<v.top[1]-6)v.spawn(i,v.r);}
   v.geo.attributes.position.needsUpdate=true;v.light.intensity=1.8+Math.random()*.9;v.lava.material.color.setHSL(.06,1,.5+Math.random()*.08);}
  $('fHud').textContent=`On ${s.name==='Moon'?'the Moon':s.name} · Jump height here: ${(4.2*4.2/(2*P.g)).toFixed(1)} m (on Earth: 0.9 m)${s.y>gy+.05?' · Height: '+(s.y-gy).toFixed(1)+' m':''}`;
 }else{
  if(k.has('left'))s.yaw+=1.2*dt;if(k.has('right'))s.yaw-=1.2*dt;if(k.has('up'))s.pitch=Math.min(1.45,s.pitch+dt);if(k.has('down'))s.pitch=Math.max(-.6,s.pitch-dt);
  const dir=s.N.clone().multiplyScalar(Math.cos(s.yaw)).addScaledVector(s.E,Math.sin(s.yaw)).multiplyScalar(Math.cos(s.pitch)).addScaledVector(s.U,Math.sin(s.pitch));
  s.cam.lookAt(s.camPos.clone().add(dir));s.clouds.forEach((c,i)=>c.rotateZ(dt*.004*(i%2?1:-1)));
  $('fHud').textContent=`Floating at the cloud tops of ${s.name} · look up to find its moons and rings`;
 }
}
function frame(t){raf=requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000||0);last=t;
 if(mode==='surface'){surfStep(dt);R.clear();R.render(surf.scene,surf.cam);return;}
 step(dt);updateLandBtn();R.clear();R.render(scene,cam);if(mode==='rocket'){R.clearDepth();R.render(rscene,rcam);}drawLabels();}
function size(){const s=$('flyStage');const w=s.clientWidth,h=s.clientHeight;R.setSize(w,h,false);cam.aspect=rcam.aspect=w/h;rocketM.scale.setScalar(w/h<1?.62:1);if(surf){surf.cam.aspect=w/h;surf.cam.updateProjectionMatrix();}cam.updateProjectionMatrix();rcam.updateProjectionMatrix();}

function wire(){
 const st=$('flyStage');let drag=null;const pts=new Map();let pinch=0;
 st.addEventListener('pointerdown',e=>{st.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);drag=[e.clientX,e.clientY];
  if(pts.size===2){const [a,b]=[...pts.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);}});
 st.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pts.size===2&&mode==='explore'){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch){zoom(Math.pow(pinch/d,2.2));}pinch=d;return;}
  if(!drag)return;const dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag=[e.clientX,e.clientY];
  if(mode==='surface'){surf.yaw-=dx*.005;surf.pitch=Math.max(-1.4,Math.min(1.4,surf.pitch-dy*.005));}
  else if(mode==='explore'){sph.theta-=dx*.006;sph.phi=Math.max(.05,Math.min(Math.PI-.05,sph.phi-dy*.006));}
  else{rocket.target=null;rocket.q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-dx*.004)).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-dy*.004));}});
 const up=e=>{pts.delete(e.pointerId);if(!pts.size)drag=null;pinch=0;};st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
 $('flyer').addEventListener('wheel',e=>{e.preventDefault();if(mode==='explore')zoom(Math.pow(1.0018,e.deltaY));},{passive:false});
 const map={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'thrust',ShiftLeft:'boost',ShiftRight:'boost'};
 addEventListener('keydown',e=>{if(!running)return;if(e.key==='Escape'){close();return;}const k=map[e.code];if(k&&mode!=='explore'){keys.add(k);e.preventDefault();}});
 addEventListener('keyup',e=>{const k=map[e.code];if(k)keys.delete(k);});
 $('fPad').querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();keys.add(k);b.setPointerCapture(e.pointerId);});
  const off=()=>keys.delete(k);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('lostpointercapture',off);});
 $('fExplore').onclick=()=>setMode('explore');$('fRocket').onclick=()=>setMode('rocket');
 $('fGo').onchange=e=>{const b=byName[e.target.value];if(b)go(b);e.target.value='';};
 $('fTime').onclick=()=>{rateI=(rateI+1)%RATES.length;$('fTime').textContent='Time: '+RATES[rateI][1];};
 $('fNow').onclick=()=>{simDays=(Date.now()-J2000)/864e5;toast('Back to today');};
 $('fClose').onclick=close;
 $('fLand').onclick=()=>{if(mode==='surface')exitSurface();else{const n=$('fLand').dataset.p;if(n)enterSurface(n);}};
 addEventListener('resize',()=>{if(running)size();});
}
function zoom(f){trans=null;sph.radius=Math.min(4e5,sph.radius*f);}

async function open(){
 $('flyer').hidden=false;document.body.style.overflow='hidden';
 if(!built)build();
 running=true;size();last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);$('fClose').focus();
}
function close(){running=false;cancelAnimationFrame(raf);keys.clear();$('flyer').hidden=true;document.body.style.overflow='';const l=$('launch');if(l)l.focus();}
window.SpaceFlight={open,close};
})();
