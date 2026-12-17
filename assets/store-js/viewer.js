
import * as THREE from '/assets/vendor/three-0.160.0/three.module.min.js';
import {OrbitControls} from '/assets/vendor/three-0.160.0/OrbitControls.js';

const errBox=document.getElementById('err');
window.addEventListener('error',e=>{errBox.style.display='block';errBox.textContent='ERR: '+e.message;});
window.addEventListener('unhandledrejection',e=>{errBox.style.display='block';errBox.textContent='ERR: '+((e.reason&&e.reason.message)||e.reason);});

// وضع التضمين داخل الموقع: إخفاء الترويسة والتذييل
if(location.search.indexOf('embed')>=0){
  document.documentElement.classList.add('embed');
  document.querySelector('header').style.display='none';
  document.querySelector('footer').style.display='none';
}
const stage=document.getElementById('stage');
const svg=document.getElementById('lines');
const renderer=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(38,1,.1,200);
camera.position.set(4,15,36);

const _spc=Element.prototype.setPointerCapture;renderer.domElement.setPointerCapture=function(id){try{_spc.call(this,id);}catch(e){}};
const controls=new OrbitControls(camera,renderer.domElement);
controls.enableDamping=true;controls.dampingFactor=.08;
controls.minDistance=18;controls.maxDistance=60;
controls.autoRotate=true;controls.autoRotateSpeed=2.0;
controls.target.set(0,0,.5);

scene.add(new THREE.HemisphereLight(0xcfe4ff,0x0b1d2e,1.0));
const d1=new THREE.DirectionalLight(0xffffff,1.8);d1.position.set(12,20,22);scene.add(d1);
const d2=new THREE.DirectionalLight(0x9fe8d4,.8);d2.position.set(-16,-10,-14);scene.add(d2);
const d3=new THREE.DirectionalLight(0xffffff,.5);d3.position.set(0,-14,10);scene.add(d3);

const matBase=new THREE.MeshStandardMaterial({color:0x17181c,roughness:.42,metalness:.18});
const matSlider=new THREE.MeshStandardMaterial({color:0x26282d,roughness:.34,metalness:.24});
const matGlue=new THREE.MeshStandardMaterial({color:0xd9d9d9,roughness:.65,metalness:0});
const matAccent=new THREE.MeshStandardMaterial({color:0x9fe8d4,roughness:.3,metalness:.1});
const matInner=new THREE.MeshStandardMaterial({color:0x0c0d10,roughness:.55,metalness:.1});

function rr(w,h,r){
  const s=new THREE.Shape();const x=-w/2,y=-h/2;
  s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);
  s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);
  s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
  return s;
}
function oval(cx,cy,rx,ry){const p=new THREE.Path();p.absellipse(cx,cy,rx,ry,0,Math.PI*2,true);return p;}

const model=new THREE.Group();

// القاعدة: مستطيل مستدير بفتحة كاميرا
const baseShape=rr(30,12,5.5);
baseShape.holes.push(oval(4.2,0,4.8,3.6));   /* oblong slot, as on the real cover */
const base=new THREE.Mesh(
  new THREE.ExtrudeGeometry(baseShape,{depth:.8,bevelEnabled:true,bevelThickness:.15,bevelSize:.15,bevelSegments:3,curveSegments:56}),
  matBase);
model.add(base);

// حلقة داخلية داكنة حول الفتحة (تفصيلة شكلية)

// الغطاء المنزلق
const slShape=rr(13.5,10.6,5.0);
const slider=new THREE.Mesh(
  new THREE.ExtrudeGeometry(slShape,{depth:.55,bevelEnabled:true,bevelThickness:.12,bevelSize:.12,bevelSegments:3,curveSegments:56}),
  matSlider);
const CLOSED=5.0, OPEN=-7.5;
slider.position.set(CLOSED,0,.97);
model.add(slider);

// نتوء الإصبع على الغطاء

// طبقة اللاصق في الخلف
const ringShape=new THREE.Shape();ringShape.absarc(0,0,5.6,0,Math.PI*2,false);
ringShape.holes.push(oval(0,0,5.05,3.85));
const ring=new THREE.Mesh(new THREE.ExtrudeGeometry(ringShape,{depth:.2,bevelEnabled:false,curveSegments:56}),matGlue);
ring.position.set(4.2,0,-.2);
model.add(ring);

model.rotation.x=-.3;model.rotation.y=.55;
scene.add(model);

// نقاط الربط للأسهم
function anchor(parent,x,y,z){const o=new THREE.Object3D();o.position.set(x,y,z);parent.add(o);return o;}
const anchors=[
  {el:document.getElementById('lb0'),o:anchor(slider,0,4.6,.8)},
  {el:document.getElementById('lb1'),o:anchor(model,3.5,0,1.35)},
  {el:document.getElementById('lb2'),o:anchor(model,15.2,0,.45)},
  {el:document.getElementById('lb3'),o:anchor(ring,0,-5.4,-.1)}
];
const lines=anchors.map((a,i)=>{
  const ln=document.createElementNS('http://www.w3.org/2000/svg','line');
  ln.setAttribute('stroke','rgba(159,232,212,.75)');ln.setAttribute('stroke-width','1.4');
  ln.setAttribute('stroke-dasharray','1 0');svg.appendChild(ln);
  const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');
  dot.setAttribute('r','3.4');dot.setAttribute('fill','#9fe8d4');
  dot.setAttribute('stroke','rgba(7,32,43,.9)');dot.setAttribute('stroke-width','1.2');svg.appendChild(dot);
  return {ln,dot};
});

// أزرار
const bSlide=document.getElementById('bSlide');
const bRot=document.getElementById('bRot');
let slideTarget=CLOSED, isOpen=false, rotOn=true;
if(location.search.indexOf('embed')>=0){rotOn=false;controls.autoRotate=false;bRot.textContent='تشغيل الدوران التلقائي';}
bSlide.onclick=()=>{isOpen=!isOpen;slideTarget=isOpen?OPEN:CLOSED;bSlide.textContent=isOpen?'إغلاق الغطاء':'فتح الغطاء';};
const bLbl=document.getElementById('bLbl');
let lblOn=false;
bLbl.onclick=()=>{
  lblOn=!lblOn;
  document.getElementById('lines').style.display=lblOn?'block':'none';
  anchors.forEach(a=>{a.el.style.display=lblOn?'block':'none';});
  bLbl.textContent=lblOn?'إخفاء الشرح':'إظهار الشرح';
};
bRot.onclick=()=>{rotOn=!rotOn;controls.autoRotate=rotOn;bRot.textContent=rotOn?'إيقاف الدوران التلقائي':'تشغيل الدوران التلقائي';};
controls.addEventListener('start',()=>{if(rotOn){rotOn=false;controls.autoRotate=false;bRot.textContent='تشغيل الدوران التلقائي';}});

// لمسة على المجسم = فتح/إغلاق (بدون سحب)
let pd=null;
renderer.domElement.addEventListener('pointerdown',e=>{pd={x:e.clientX,y:e.clientY};});
renderer.domElement.addEventListener('pointerup',e=>{
  if(!pd)return;
  const dx=e.clientX-pd.x, dy=e.clientY-pd.y; pd=null;
  if(dx*dx+dy*dy>36)return; // كان سحب وليس لمسة
  isOpen=!isOpen; slideTarget=isOpen?OPEN:CLOSED;
  bSlide.textContent=isOpen?'إغلاق الغطاء':'فتح الغطاء';
});

function resize(){
  const w=stage.clientWidth,h=stage.clientHeight;
  renderer.setSize(w,h,false);
  camera.aspect=w/h;camera.updateProjectionMatrix();
  // ملاءمة المجسم كاملاً داخل الشاشة حسب نسبة العرض (مهم للجوال)
  const R=17.5;
  const t=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
  const d=Math.max(R/t, R/(t*camera.aspect));
  camera.position.setLength(d);
  controls.maxDistance=Math.max(60,d+15);
  controls.minDistance=Math.min(18,d*0.4);
}
addEventListener('resize',resize);resize();
if(window.ResizeObserver){new ResizeObserver(function(){resize();}).observe(stage);}
addEventListener('load',function(){resize();});

const v=new THREE.Vector3();
function updateLines(){
  const sr=stage.getBoundingClientRect();
  anchors.forEach((a,i)=>{
    a.o.getWorldPosition(v);v.project(camera);
    const behind=v.z>1;
    const x=(v.x*.5+.5)*sr.width, y=(-v.y*.5+.5)*sr.height;
    const lr=a.el.getBoundingClientRect();
    const lx=lr.left-sr.left+lr.width/2, ly=lr.top-sr.top+lr.height/2;
    const L=lines[i];
    L.ln.setAttribute('x1',lx);L.ln.setAttribute('y1',ly);
    L.ln.setAttribute('x2',x);L.ln.setAttribute('y2',y);
    L.dot.setAttribute('cx',x);L.dot.setAttribute('cy',y);
    const op=behind?.12:1;
    L.ln.setAttribute('opacity',op);L.dot.setAttribute('opacity',op);
    a.el.style.opacity=behind?.35:1;
  });
}
let _lw=0,_lh=0;
function loop(){
  requestAnimationFrame(loop);
  if(stage.clientWidth!==_lw||stage.clientHeight!==_lh){_lw=stage.clientWidth;_lh=stage.clientHeight;resize();}
  controls.update();
  slider.position.x+=(slideTarget-slider.position.x)*.14;
  updateLines();
  renderer.render(scene,camera);
}
loop();

// واجهة تحكم للفحص والتصوير
window.__m={
  setYaw:(y)=>{controls.autoRotate=false;rotOn=false;model.rotation.y=y;},
  getYaw:()=>model.rotation.y,
  addYaw:(d)=>{controls.autoRotate=false;rotOn=false;model.rotation.y+=d;},
  setPitch:(p)=>{model.rotation.x=p;},
  slide:(open)=>{isOpen=open;slideTarget=open?OPEN:CLOSED;},
  ready:true
};
