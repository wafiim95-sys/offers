'use strict';
(() => {
  const panel = document.querySelector('#ring-models');
  if (!panel) return;
  const canvas = panel.querySelector('canvas');
  const controls = panel.querySelector('.controls');
  const status = panel.querySelector('[role=status]');
  const options = [...panel.querySelectorAll('[data-shape]')];
  let ctx, model = 0, yaw = -.52, pitch = .70, pointer;
  const circle = (radius, centerY=0, wave=0) => Array.from({length:96}, (_,i) => {
    const a = i*Math.PI/48;
    return [Math.cos(a)*radius, Math.sin(a)*radius+centerY, Math.sin(2*a)*wave];
  });
  const heart = Array.from({length:96}, (_,i) => {
    const a = i*Math.PI/48;
    return [Math.sin(a)**3*.47, 1.09+(.13*Math.cos(a)-.054*Math.cos(2*a)-.023*Math.cos(3*a)-.009*Math.cos(4*a))*2.5, 0];
  });
  const square = [[-.38,.8,0],[.38,.8,0],[.38,1.55,0],[-.38,1.55,0]];
  const models = [
    [[circle(1,0,.25),.15],[circle(1,0,-.25),.15]],
    [[circle(1),.17]],
    Array.from({length:9}, (_,i) => [circle(1).map(([x,y])=>[x,y,(i-4)*.05]),.15]),
    [[circle(.90,-.14),.14],[square,.14]],
    [[circle(.90,-.14),.14],[heart,.14]],
  ];
  function draw() {
    if (!panel.open || !ctx) return;
    const w = canvas.clientWidth || 340, h = 230, dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const scale = Math.min(w/3.7,h/3.25), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    function project([x,y,z]) {
      const u = x*cy+z*sy, v = z*cy-x*sy, depth = y*sp+v*cp, p = 4.5/(4.5-depth);
      return [w/2+u*scale*p, h/2-(y*cp-v*sp-.12)*scale*p, depth, p];
    }
    const segments = [];
    for(const [path,thickness] of models[model]) {
      for(let i=0;i<path.length;i++) {
        const a=project(path[i]), b=project(path[(i+1)%path.length]);
        segments.push({a,b,depth:(a[2]+b[2])/2, width:scale*thickness*(a[3]+b[3])/2});
      }
    }
    segments.sort((a,b)=>a.depth-b.depth);
    ctx.lineCap='round';
    for(const {a,b,depth,width} of segments) {
      const light=Math.round(49+Math.max(-1.3,Math.min(depth,1.3))*13);
      for(const [weight,color,shift] of [[1,`hsl(32 69% ${light-12}%)`,0],[.70,`hsl(42 73% ${light+13}%)`,-width*.079],[.22,`hsl(45 93% ${light+30}%)`,-width*.23]]) {
        ctx.beginPath(); ctx.moveTo(a[0],a[1]+shift); ctx.lineTo(b[0],b[1]+shift);
        ctx.lineWidth=width*weight; ctx.strokeStyle=color; ctx.stroke();
      }
    }
  }
  function fail() { ctx=null; canvas.hidden=true; controls.hidden=true; status.hidden=false; }
  function refresh() { try { draw(); } catch { fail(); } }
  function open() {
    if (!panel.open) return;
    try {
      ctx=canvas.getContext('2d');
      if(!ctx) return fail();
      canvas.hidden=false; controls.hidden=false; draw(); status.hidden=true;
    } catch { fail(); }
  }
  panel.addEventListener('toggle',open);
  options.forEach((button,index) => button.addEventListener('click', () => {
    model=index;
    options.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    canvas.setAttribute('aria-label',button.textContent.trim()); refresh();
  }));
  panel.querySelector('#ring-turn').addEventListener('click',()=>{yaw+=.55;refresh();});
  panel.querySelector('#ring-reset').addEventListener('click',()=>{yaw=-.52;pitch=.70;refresh();});
  canvas.addEventListener('pointerdown',e=>{pointer=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{
    if(!pointer) return;
    yaw+=(e.clientX-pointer[0])*.014; pitch+=(e.clientY-pointer[1])*.014;
    pointer=[e.clientX,e.clientY]; refresh();
  });
  for (const event of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(event,()=>{pointer=null;});
  window.addEventListener('resize', refresh);
  open();
})();
