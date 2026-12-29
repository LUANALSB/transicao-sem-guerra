import * as THREE from './three.module.min.js';
const el=document.getElementById('arm3d');
if(el){
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
renderer.outputColorSpace=THREE.SRGBColorSpace;
el.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0xeaf4ec,14,26);
const camera=new THREE.PerspectiveCamera(40,1,.1,100);
let az=.72,pol=1.08,dist=10.5,dragging=false,px=0,py=0;
el.addEventListener('pointerdown',e=>{dragging=true;px=e.clientX;py=e.clientY;el.setPointerCapture(e.pointerId)});
el.addEventListener('pointermove',e=>{if(!dragging)return;az-=(e.clientX-px)*.008;pol=Math.max(.45,Math.min(1.35,pol-(e.clientY-py)*.006));px=e.clientX;py=e.clientY});
el.addEventListener('pointerup',()=>dragging=false);
el.addEventListener('wheel',e=>{e.preventDefault();dist=Math.max(7,Math.min(15,dist+e.deltaY*.01))},{passive:false});

scene.add(new THREE.HemisphereLight(0xfff6e0,0x7fb3a3,1.5));
const sun=new THREE.DirectionalLight(0xffffff,3.2);sun.position.set(5,8,4);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-6;sun.shadow.camera.right=6;sun.shadow.camera.top=7;sun.shadow.camera.bottom=-3;sun.shadow.radius=5;
scene.add(sun);
const rim=new THREE.DirectionalLight(0x9fe8ff,1.1);rim.position.set(-6,4,-5);scene.add(rim);

// textura de papelão gerada em código
function cardboard(base='#d9a45f',dark='#b97c35'){
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
 x.fillStyle=base;x.fillRect(0,0,256,256);
 for(let i=0;i<2600;i++){x.fillStyle=`rgba(${90+Math.random()*80|0},${55+Math.random()*45|0},20,${Math.random()*.13})`;x.fillRect(Math.random()*256,Math.random()*256,2,1)}
 x.strokeStyle=dark;x.globalAlpha=.16;
 for(let i=0;i<256;i+=7){x.beginPath();x.moveTo(0,i);x.lineTo(256,i+3);x.stroke()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t;
}
const matCard=new THREE.MeshStandardMaterial({map:cardboard(),roughness:.82});
const matCard2=new THREE.MeshStandardMaterial({map:cardboard('#c98a42','#96601f'),roughness:.85});
const matTeal=new THREE.MeshStandardMaterial({color:0x0d6b70,roughness:.42,metalness:.08});
const matCoral=new THREE.MeshStandardMaterial({color:0xff6b4a,roughness:.45});
const matDark=new THREE.MeshStandardMaterial({color:0x17452f,roughness:.5});
const matMetal=new THREE.MeshStandardMaterial({color:0xc7d2d6,roughness:.28,metalness:.85});
const matGlass=new THREE.MeshPhysicalMaterial({color:0xd9f4ff,roughness:.08,transmission:.55,transparent:true,opacity:.55});
const matWater=new THREE.MeshStandardMaterial({color:0x19a7ce,roughness:.15,transparent:true,opacity:.88});

function box(w,h,d,mat,x=0,y=0,z=0){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m}
function cyl(r,h,mat,x=0,y=0,z=0,seg=40){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m}
function joint(r=.30){const g=new THREE.Group();const a=cyl(r,.42,matDark);a.rotation.x=Math.PI/2;const b=cyl(r*.42,.5,matCoral);b.rotation.x=Math.PI/2;g.add(a,b);return g}

// mesa / chão
const ground=cyl(4.4,.18,new THREE.MeshStandardMaterial({color:0xf3e8cf,roughness:.9}),0,-.09,0,72);ground.receiveShadow=true;scene.add(ground);
const ring=new THREE.Mesh(new THREE.TorusGeometry(4.4,.035,12,100),matTeal);ring.rotation.x=Math.PI/2;ring.position.y=.01;scene.add(ring);
const grid=new THREE.PolarGridHelper(4.35,12,6,72,0xbcd8c6,0xd8e8d2);grid.position.y=.012;grid.material.transparent=true;grid.material.opacity=.5;scene.add(grid);

const root=new THREE.Group();scene.add(root);
// base giratória
const baseG=new THREE.Group();root.add(baseG);
baseG.add(cyl(1.55,.22,matCard2,0,.11,0,64));
baseG.add(cyl(1.18,.16,matCard,0,.30,0,64));
const baseHub=cyl(.48,.34,matTeal,0,.48,0,48);baseG.add(baseHub);
// coluna: duas lâminas
const column=new THREE.Group();column.position.y=.55;baseG.add(column);
[-.30,.30].forEach(z=>column.add(box(.62,1.75,.14,matCard,0,.85,z)));
column.add(box(.5,.22,.74,matCard2,0,.12,0));
column.add(box(.5,.18,.74,matCard2,0,1.58,0));
// ombro + braço (duas lâminas)
const shoulder=new THREE.Group();shoulder.position.set(0,2.18,0);baseG.add(shoulder);
shoulder.add(joint(.34));
const upper=new THREE.Group();shoulder.add(upper);
[-.27,.27].forEach(z=>upper.add(box(2.35,.46,.13,matCard,1.12,0,z)));
for(let i=0;i<4;i++)upper.add(cyl(.075,.68,matMetal,.45+i*.55,0,0,20)).children;
upper.children.slice(-4).forEach(m=>m.rotation.x=Math.PI/2);
// cotovelo + antebraço
const elbow=new THREE.Group();elbow.position.set(2.28,0,0);upper.add(elbow);
elbow.add(joint(.30));
const fore=new THREE.Group();elbow.add(fore);
[-.23,.23].forEach(z=>fore.add(box(2.0,.38,.12,matCard2,.95,0,z)));
for(let i=0;i<3;i++){const p=cyl(.065,.58,matMetal,.5+i*.55,0,0,20);p.rotation.x=Math.PI/2;fore.add(p)}
// garra
const wrist=new THREE.Group();wrist.position.set(1.98,0,0);fore.add(wrist);
wrist.add(joint(.24));
const fingerL=new THREE.Group(),fingerR=new THREE.Group();wrist.add(fingerL,fingerR);
function finger(sign){const g=new THREE.Group();const a=box(.82,.16,.13,matTeal,.38,sign*.16,0);a.rotation.z=sign*.16;const b=box(.55,.14,.13,matTeal,.86,sign*.30,0);b.rotation.z=-sign*.55;const tip=cyl(.09,.15,matCoral,1.05,sign*.16,0,24);tip.rotation.x=Math.PI/2;g.add(a,b,tip);return g}
fingerL.add(finger(1));fingerR.add(finger(-1));
// cubo alvo
const cube=box(.62,.62,.62,new THREE.MeshStandardMaterial({color:0x159a72,roughness:.5}),3.15,.31,1.15);cube.rotation.y=.5;scene.add(cube);
const cubeTop=box(.64,.08,.64,matCoral,3.15,.65,1.15);cubeTop.rotation.y=.5;scene.add(cubeTop);

// 4 seringas com água + êmbolo, na mesa
const syringes=[],plungers=[];
const syringePos=[[-2.85,2.15],[-2.85,1.45],[-2.85,.75],[-2.85,.05],[-2.85,-.65],[-2.85,-1.35]];
syringePos.forEach(([x,z],i)=>{
 const g=new THREE.Group();g.position.set(x,.22,z);g.rotation.y=.18;
 const body=cyl(.17,1.55,matGlass,0,0,0,32);body.rotation.z=Math.PI/2;g.add(body);
 const water=cyl(.135,1.05,matWater,-.12,0,0,28);water.rotation.z=Math.PI/2;g.add(water);
 const nozzle=cyl(.055,.34,matGlass,.92,0,0,20);nozzle.rotation.z=Math.PI/2;g.add(nozzle);
 const flange=box(.07,.52,.52,matGlass,-.8,0,0);g.add(flange);
 const pl=new THREE.Group();const rod=cyl(.05,.85,matMetal,-.35,0,0,16);rod.rotation.z=Math.PI/2;
 const thumb=box(.08,.46,.46,matCoral,-.8,0,0);const seal=cyl(.14,.12,matDark,.05,0,0,24);seal.rotation.z=Math.PI/2;
 pl.add(rod,thumb,seal);pl.position.x=-.55;g.add(pl);plungers.push(pl);
 scene.add(g);syringes.push(g);
 // mangueira até a base
 const curve=new THREE.CatmullRomCurve3([
   new THREE.Vector3(x+1.05,.22,z),new THREE.Vector3(x+1.7,.12,z*.72),
   new THREE.Vector3(-.9,.18,z*.45),new THREE.Vector3(-.35,.55,z*.28)]);
 const tube=new THREE.Mesh(new THREE.TubeGeometry(curve,36,.05,10),new THREE.MeshStandardMaterial({color:[0xff6b4a,0xff8a3d,0xffb020,0x19a7ce,0x159a72,0x7c5cd6][i],roughness:.35,transparent:true,opacity:.9}));
 tube.castShadow=true;scene.add(tube);
});

let target={base:50,ombro:55,cotovelo:45,garra:30},cur={...target},explode=0,explodeCur=0;
window.setArm=(v,ex,zoom)=>{target=v;explode=ex;if(zoom)dist=10.5/zoom};
function resize(){const w=el.clientWidth||el.parentElement.clientWidth||900,h=el.clientHeight||520;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()}
new ResizeObserver(resize).observe(el);resize();
const clock=new THREE.Clock();
(function loop(){
 requestAnimationFrame(loop);const t=clock.getElapsedTime();
 for(const k in cur)cur[k]+=(target[k]-cur[k])*.085;
 explodeCur+=(explode-explodeCur)*.07;const ex=explodeCur;
 baseG.rotation.y=(cur.base-50)*.022;
 shoulder.rotation.z=.72-(cur.ombro-55)*.011;
 elbow.rotation.z=-1.05+(cur.cotovelo-45)*.016;
 const g=cur.garra/100;fingerL.rotation.z=.34-g*.48;fingerR.rotation.z=-.34+g*.48;
 column.position.x=-.75*ex;upper.position.set(.55*ex,.55*ex,0);fore.position.set(.8*ex,.35*ex,0);
 wrist.position.x=1.98+.65*ex;baseHub.position.y=.48-.28*ex;
 syringes.forEach((s,i)=>{s.position.x=-2.85-.55*ex});
 const vals=[cur.base,cur.ombro,cur.cotovelo,cur.garra];
 plungers.forEach((p,i)=>{const v=i<4?vals[i]:vals[i-4];p.position.x=-.95+v/100*.75});
 cube.position.y=.31+Math.sin(t*1.6)*.025;cubeTop.position.y=.65+Math.sin(t*1.6)*.025;
 if(!dragging)az+=Math.sin(t*.25)*.00035;
 camera.position.set(Math.sin(az)*Math.sin(pol)*dist,Math.cos(pol)*dist+2.1,Math.cos(az)*Math.sin(pol)*dist);
 camera.lookAt(.55,1.75,0);
 renderer.render(scene,camera);
})();
window.armReady=true;if(window.drawArm)window.drawArm();
}
