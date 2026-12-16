document.addEventListener('click', function(event) {
  const button = event.target.closest('.tay-shot-choices button');
  if (!button) return;
  const group = button.parentElement;
  const photo = group.previousElementSibling;
  if (!photo || photo.tagName !== 'IMG' || button.getAttribute('aria-pressed')==='true') return;
  photo.src = button.dataset.src;
  photo.alt = button.dataset.alt;
  group.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
});

(function(){
  const photo=document.getElementById('pdi');
  if(!photo)return;
  const dots=photo.nextElementSibling;
  const enabled=()=>dots.classList.contains('tay-swipe-dots')&&!dots.hidden&&!!photo.closest('#pdm.on');
  function step(direction,focus){
    if(!enabled())return;
    const choices=[...dots.querySelectorAll('button')];
    if(choices.length<2)return;
    const now=choices.findIndex(b=>b.getAttribute('aria-pressed')==='true');
    const next=choices[(now+direction+choices.length)%choices.length];
    next.click();
    if(focus)next.focus({preventScroll:true});
  }
  let start=null;
  photo.addEventListener('pointerdown',e=>{
    if(!e.isPrimary){start=null;return;}
    if(enabled()&&e.button===0)start={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  document.addEventListener('pointerup',e=>{
    if(!start||e.pointerId!==start.id)return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y;
    start=null;
    if(Math.abs(dx)>=38&&Math.abs(dx)>1.35*Math.abs(dy)){
      const rtl=getComputedStyle(dots).direction==='rtl';
      step((dx>0)===rtl?1:-1,false);
    }
  });
  document.addEventListener('pointercancel',e=>{if(start&&e.pointerId===start.id)start=null;});
  // Some browsers suppress the synthetic click just after a swipe.
  let tap=null;
  dots.addEventListener('pointerdown',e=>{
    const button=e.target.closest('button');
    if(enabled()&&button&&e.isPrimary&&e.pointerType==='touch')tap={id:e.pointerId,button,x:e.clientX,y:e.clientY};
  });
  dots.addEventListener('pointercancel',e=>{if(tap&&e.pointerId===tap.id)tap=null;});
  dots.addEventListener('pointerup',e=>{
    if(!tap||e.pointerId!==tap.id)return;
    const {button,x,y}=tap;tap=null;
    if(enabled()&&e.target.closest('button')===button&&Math.hypot(e.clientX-x,e.clientY-y)<12)button.click();
  });
  dots.addEventListener('keydown',e=>{
    if(!enabled()||!e.target.matches('button')||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    const rtl=getComputedStyle(dots).direction==='rtl';
    step((e.key==='ArrowLeft')===rtl?1:-1,true);
  });
})();
