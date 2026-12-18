
(function(){
  var n=[...document.querySelectorAll('.card')].filter(c=>c.style.display!=='none').length;
  var so=document.getElementById('stat-offers'); if(so) so.textContent=n;
  window.goToCard=function(c){
    if(!c)return;
    if(c.parentElement===ownGrid&&window.tayShowCatalog)window.tayShowCatalog();
    var hid=c.hidden||c.style.display==='none',n=c.parentElement;
    while(n&&n!==document.body){if(n.style&&n.style.display==='none'){hid=true;break;}n=n.parentElement;}
    if(hid&&window.tayResetFilters)window.tayResetFilters();
    c.classList.add('in');c.style.transitionDelay='0ms';
    window.scrollTo({top:c.getBoundingClientRect().top+window.pageYOffset-175,behavior:'smooth'});
    c.classList.remove('flash');void c.offsetWidth;c.classList.add('flash');
    setTimeout(function(){var r=c.getBoundingClientRect();if(r.top<170||r.top>innerHeight*0.6){window.scrollTo({top:c.getBoundingClientRect().top+window.pageYOffset-175});}},700);
  };
  (function(){
    if(tayCatalogPage)return;
    function legacyDestination(){
      if(location.pathname!=='/'&&location.pathname!=='/index.html')return false;
      var hash=location.hash;
      if(hash==='#s1'||/^#tay-(?:product|add)=/.test(hash)||!!document.getElementById(hash.slice(1))?.matches('#s1grid>.card')){location.replace('/products/'+location.search+hash);return true;}
      return false;
    }
    if(legacyDestination())return;
    addEventListener('hashchange',legacyDestination);
    var panel=document.getElementById('tay-live-stack'),deck=document.getElementById('tay-live-deck');
    var cards=Array.from(document.querySelectorAll('#s1grid>.card[data-cat]')).filter(function(c){return c.id&&c.querySelector('h3')&&c.querySelector('.price');});
    if(!cards.length)return;
    var active=Math.max(0,cards.findIndex(function(c){return c.id==='tay-p-9dd027bdc5';}));
    try{var stored=sessionStorage.getItem('tay-stack-active');var match=cards.findIndex(function(c){return c.id===stored;});if(match>=0)active=match;}catch(_){}
    var count=document.getElementById('tay-stack-count'),prev=document.getElementById('tay-stack-prev'),next=document.getElementById('tay-stack-next');
    function arabic(str){return String(str).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d];});}
    var reduced=matchMedia('(prefers-reduced-motion: reduce)');
    var reduced=matchMedia('(prefers-reduced-motion: reduce)');
    var swap=document.getElementById('tay-stack-swap'),tilt=document.getElementById('tay-stack-tilt'),notice=document.getElementById('tay-stack-motion-status');
    var canWatch='IntersectionObserver' in window,visible=false,swapOn=true,swapTimer=0,hovered=false;
    var canTilt=window.isSecureContext&&'DeviceOrientationEvent' in window&&matchMedia('(any-pointer: coarse)').matches;
    var orientation=window.DeviceOrientationEvent,requiresTap=canTilt&&typeof orientation.requestPermission==='function',tiltOn=canTilt&&!requiresTap;
    var tiltListening=false,tiltFrame=0,rx=0,ry=0;
    function stopTimer(){clearTimeout(swapTimer);swapTimer=0;}
    function autoAllowed(){return swapOn&&canWatch&&visible&&!document.hidden&&!reduced.matches&&!hovered&&document.hasFocus();}
    function queueSwap(){
      stopTimer();
      if(!autoAllowed()||cards.length<2)return;
      swapTimer=setTimeout(function(){if(!autoAllowed())return;move(cards.length>2?2:1,false);queueSwap();},6500);
    }
    function setSwap(on){
      swapOn=on;swap.textContent=on?'إيقاف تبديل البطاقتين':'تشغيل تبديل البطاقتين';
      count.setAttribute('aria-live',on?'off':'polite');queueSwap();
    }
    function clearTilt(){
      cancelAnimationFrame(tiltFrame);tiltFrame=0;rx=ry=0;
      deck.style.removeProperty('--tay-tilt-x');deck.style.removeProperty('--tay-tilt-y');
    }
    function onTilt(e){
      if(!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return;
      var clamp=function(x){return Math.min(7,Math.max(-7,x));};
      var lr=clamp(e.gamma*.20),ud=clamp((Math.max(-90,Math.min(90,e.beta))-35)*.14);
      var angle=screen.orientation?.angle??window.orientation??0;
      if(angle===90){rx=-lr;ry=ud;}else if(angle===270||angle===-90){rx=lr;ry=-ud;}else if(angle===180){rx=ud;ry=-lr;}else{rx=-ud;ry=lr;}
      if(!tiltFrame)tiltFrame=requestAnimationFrame(function(){tiltFrame=0;deck.style.setProperty('--tay-tilt-x',rx.toFixed(2)+'deg');deck.style.setProperty('--tay-tilt-y',ry.toFixed(2)+'deg');});
    }
    function refresh(){
      swap.hidden=reduced.matches||!canWatch||cards.length<2;tilt.hidden=reduced.matches||!requiresTap;
      var listen=tiltOn&&visible&&!document.hidden&&!reduced.matches&&document.hasFocus();
      if(listen!==tiltListening){tiltListening=listen;if(listen)addEventListener('deviceorientation',onTilt,{passive:true});else{removeEventListener('deviceorientation',onTilt);clearTilt();}}
      queueSwap();
    }
    swap.addEventListener('click',function(){setSwap(!swapOn);});
    tilt.addEventListener('click',async function(){
      if(tiltOn){tiltOn=false;tilt.textContent='فعّل إمالة البطاقة';notice.textContent='';refresh();return;}
      try{
        tiltOn=(await orientation.requestPermission())==='granted';
        if(tiltOn){tilt.textContent='أوقف إمالة البطاقة';notice.textContent='';}
        else notice.textContent='الإمالة غير مفعّلة. تقدر تتصفح البطاقات عادي.';
      }catch(_){notice.textContent='الإمالة غير متاحة هنا. تقدر تتصفح البطاقات عادي.';}
      refresh();
    });
    panel.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'){hovered=true;queueSwap();}});
    panel.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'){hovered=false;queueSwap();}});
    panel.addEventListener('pointerdown',function(e){if(!swap.contains(e.target))setSwap(false);},{passive:true});
    panel.addEventListener('focusin',function(e){if(!swap.contains(e.target))setSwap(false);});
    panel.addEventListener('touchstart',function(e){if(!swap.contains(e.target))setSwap(false);},{passive:true});
    reduced.addEventListener('change',refresh);
    document.addEventListener('visibilitychange',refresh);
    addEventListener('blur',refresh);addEventListener('focus',refresh);
    if(canWatch)new IntersectionObserver(function(entries){visible=entries[0].isIntersecting&&entries[0].intersectionRatio>=.60;refresh();},{threshold:[0,.60]}).observe(deck);
    function move(step,focus){
      active=(active+step+cards.length)%cards.length;
      try{sessionStorage.setItem('tay-stack-active',cards[active].id);}catch(_){}
      draw(step);if(focus)deck.querySelector('[data-step="0"] button').focus({preventScroll:true});
    }
    function draw(direction){
      var animate=!!direction&&!reduced.matches&&typeof deck.animate==='function',last=new Map();
      if(animate)Array.from(deck.children).forEach(function(slot){
        var style=getComputedStyle(slot);last.set(slot.dataset.pid,{x:slot.offsetLeft,y:slot.offsetTop,transform:style.transform,opacity:style.opacity});
      });
      var fragment=document.createDocumentFragment();
      for(var step=-Math.min(2,Math.floor((cards.length-1)/2));step<=Math.min(2,Math.floor(cards.length/2));step++){
        var card=cards[(active+step+cards.length)%cards.length],slot=document.createElement('div'),button=document.createElement('button');
        var title=arabic(card.querySelector('h3').textContent.trim()),source=card.querySelector('img[src]');
        slot.className='tay-live-slot';slot.dataset.step=step;slot.dataset.pid=card.id;button.type='button';button.className='tay-live-offer';
        var media=document.createElement(source?'img':'span');
        if(source){media.src=source.getAttribute('src');media.alt='';media.decoding='async';}
        else{media.className='tay-live-img-fallback';media.textContent='بدون صورة';}
        var name=document.createElement('span');name.className='tay-live-name';name.textContent=title;
        var badge=document.createElement('strong');badge.className='tay-live-price';
        if(card.dataset.stock==='coming-soon'||card.dataset.stock==='sold-out'){
          badge.dataset.status=card.dataset.stock;badge.textContent=card.dataset.stock==='sold-out'?'نفدت الكمية':'قريب إن شاء الله';
        }else{badge.textContent=arabic(card.querySelector('.price').textContent.trim());}
        if(step){button.tabIndex=-1;button.setAttribute('aria-label','اعرض '+title+' في الوسط');}
        (function(offset,id){button.addEventListener('click',function(){
          if(offset){move(offset,true);return;}
          location.href='/products/?from=home#tay-product='+encodeURIComponent(id);
        });})(step,card.id);
        button.append(media,name,badge);slot.appendChild(button);fragment.appendChild(slot);
      }
      deck.replaceChildren(fragment);count.textContent=arabic(active+1)+' / '+arabic(cards.length);
      if(!animate)return;
      Array.from(deck.children).forEach(function(slot){
        var previous=last.get(slot.dataset.pid),target=getComputedStyle(slot).transform;
        var dx=previous?previous.x-slot.offsetLeft:(direction>0?-24:24),dy=previous?previous.y-slot.offsetTop:6;
        var start=(previous?previous.transform:target);if(start==='none')start='';
        slot.animate([{transform:'translate('+dx+'px,'+dy+'px) '+start,opacity:previous?Number(previous.opacity):.38},
          {transform:target,opacity:1}],{duration:360,easing:'cubic-bezier(.21,.72,.26,1)'});
        if(slot.dataset.step==='0')slot.querySelector('button').classList.add('tay-card-arrived');
      });
    }
    prev.addEventListener('click',function(){move(-1,false);});
    next.addEventListener('click',function(){move(1,false);});
    deck.addEventListener('keydown',function(e){
      if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
      e.preventDefault();move(e.key==='ArrowLeft'?1:-1,true);
    });
    var touchStart=null,swipedAt=0;
    deck.addEventListener('touchstart',function(e){var t=e.touches[0];touchStart=e.touches.length===1?[t.clientX,t.clientY]:null;},{passive:true});
    deck.addEventListener('touchend',function(e){
      if(!touchStart)return;var t=e.changedTouches[0],dx=t.clientX-touchStart[0],dy=t.clientY-touchStart[1];touchStart=null;
      if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5){swipedAt=Date.now();move(dx<0?1:-1,false);}
    },{passive:true});
    deck.addEventListener('click',function(e){if(Date.now()-swipedAt<350){e.stopImmediatePropagation();e.preventDefault();}},true);
    prev.hidden=next.hidden=cards.length<2;draw();
    panel.hidden=false;refresh();
  })();
  if(so){var tg=n,st=null,dur=1000;
    requestAnimationFrame(function tick(t){if(st===null)st=t;var p=Math.min(1,(t-st)/dur),e=1-Math.pow(1-p,3);
      so.textContent=Math.round(tg*e);if(p<1)requestAnimationFrame(tick);});}
  if('IntersectionObserver' in window){
    var ro=new IntersectionObserver(function(es){
      var ownIndex=0;
      var visible=es.filter(en=>en.isIntersecting);
      visible.sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top||b.boundingClientRect.right-a.boundingClientRect.right);
      visible.forEach(function(en){var t=en.target;
        var own=t.parentElement.id==='s1grid', delay=own?Math.min(ownIndex++,5)*36:(+t.getAttribute('data-d')||0);
        if(!t.classList.contains('in'))t.style.transitionDelay=delay+'ms';
        t.classList.add('in');
        if(own){var order=t.querySelector(':scope>.ord a.btn.wa');if(order){order.style.setProperty('--tay-pulse-delay',(delay+180)+'ms');order.classList.add('tay-pulse');}}
        ro.unobserve(t);
      });
    },{threshold:0.1,rootMargin:'0px 0px -5% 0px'});
    document.querySelectorAll('.card,h2.section').forEach(function(t){
      var sib=[...t.parentElement.children].filter(x=>x.classList&&x.classList.contains('card'));
      t.setAttribute('data-d',(sib.indexOf(t)%3)*70);
      ro.observe(t);
    });
  }else{
    document.querySelectorAll('.card,h2.section').forEach(function(t){t.classList.add('in');});
  }
})();
