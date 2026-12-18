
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
    var preferred=['tay-p-9dd027bdc5','tay-p-2fa77848b4','tay-p-77d5520296'];
    var cards=preferred.map(function(id){return document.getElementById(id);});
    if(cards.some(function(c){return !c||!c.querySelector('img')||!c.querySelector('h3')||!c.querySelector('.price');}))return;
    var slots=cards.map(function(c){
      var slot=document.createElement('div'),b=document.createElement('button'),photo=document.createElement('img'),name=document.createElement('span'),price=document.createElement('strong');
      slot.className='tay-live-slot';b.type='button';b.className='tay-live-offer';
      photo.src=c.querySelector('img').getAttribute('src');photo.alt='';photo.decoding='async';
      name.className='tay-live-name';name.textContent=c.querySelector('h3').textContent.trim().replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d];});
      price.className='tay-live-price';price.textContent=c.querySelector('.price').textContent.trim().replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d];});
      slot.dataset.pid=c.id;b.append(photo,name,price);slot.appendChild(b);deck.appendChild(slot);
      if(slot!==deck.firstElementChild){slot.setAttribute('aria-hidden','true');b.disabled=true;}
      b.addEventListener('click',function(){
        if(window.tayOpenProduct){window.tayOpenProduct(c,b,'home');return;}
        location.href='/products/#tay-product='+encodeURIComponent(c.id);
      });
      return slot;
    });
    panel.hidden=false;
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
