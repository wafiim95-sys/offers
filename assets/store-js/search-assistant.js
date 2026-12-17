
(function(){
  var inp=document.getElementById('askq'),btn=document.getElementById('askgo'),ans=document.getElementById('askans');
  if(!inp||!btn||!ans)return;
  function norm(t){return (t||'').toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^\u0600-\u06FFa-z0-9%\s]/g,' ').replace(/\s+/g,' ').trim();}
  function has(t,w){var tail=/^[0-9]+$/.test(w)?'(?![0-9])':'';return new RegExp('(^|[^\\u0600-\\u06FFa-z0-9%])'+w+tail).test(t);}
  var stop=' في من علي الي الا عن ما وش اي او يا ابي ابغي ابغى اريد عندكم عندك كم بكم سعر اسعار عرض عروض تخفيض تخفيضات خصم هلا مرحبا لو سمحت ممكن هذا هذي ذي حق حقي لي انا و ب ال ذا دور ادور الاقي القي موجود متوفر ريال ريالات ميزانيه ميزانيتي بميزانيه بحدود تقريبا تقريبي حدود '.split(' ');
  var cards=[...document.querySelectorAll('.card')].filter(function(c){return c.style.display!=='none';}).map(function(c){
    var h=c.querySelector('h3');
    var src=c.querySelector('a[href]');
    var price=c.querySelector('.price');
    return {el:c,title:h?h.textContent.trim():c.textContent.slice(0,80),titleN:norm(h?h.textContent:''),body:norm(c.textContent),price:price?price.textContent.trim():'',href:src?src.href:''};
  });
  function esc(t){var d=document.createElement('div');d.textContent=t;return d.innerHTML;}
  function tokensOf(t){return norm(t).split(' ').filter(function(w){return w&&stop.indexOf(w)<0;});}
  function search(q){
    var qa=q.filter(function(w){return /[\u0600-\u06FFa-z]/.test(w);});
    var req=qa.length?qa:q;
    var strong=cards.filter(function(c){return req.every(function(w){return has(c.body,w);});});
    var res=strong.slice(0,4);
    if(!res.length&&qa.length){
      var scored=cards.map(function(c){var sc=0,ah=0;q.forEach(function(w){var isA=/[\u0600-\u06FFa-z]/.test(w);if(has(c.titleN,w)){sc+=3;if(isA)ah++;}else if(has(c.body,w)){sc+=1;if(isA)ah++;}});return {c:c,s:sc,ah:ah};})
        .filter(function(x){return x.ah>0;}).sort(function(a,b){return b.s-a.s;});
      if(scored.length)res=scored.slice(0,4).map(function(x){return x.c;});
    }
    return res;
  }
  var pending=null;
  function scrollAns(){var l=ans.lastElementChild;if(l)l.scrollIntoView({block:'nearest',behavior:'smooth'});}
  function addUser(t){var d=document.createElement('div');d.className='ububble';d.textContent=t;ans.appendChild(d);scrollAns();}
  function addBot(html,cb){
    var d=document.createElement('div');d.className='bubble';
    d.innerHTML='<span class="dots"><i></i><i></i><i></i></span>';
    ans.appendChild(d);scrollAns();
    setTimeout(function(){d.innerHTML=html;scrollAns();if(cb)cb();},600);
  }
  function addHits(res){
    var hits=document.createElement('div');hits.className='hits';
    res.forEach(function(c){
      var d=document.createElement('div');d.className='hit';
      d.innerHTML='<b>'+esc(c.title.slice(0,90))+'</b>'+(c.price?'<span class="hp">'+esc(c.price)+'</span>':'')+'<span class="hbtns"></span>';
      var bs=d.querySelector('.hbtns');
      var v=document.createElement('button');v.className='hview';v.type='button';v.textContent='شوف العرض';
      v.onclick=function(){window.goToCard(c.el);};
      bs.appendChild(v);
      if(c.href){var a=document.createElement('a');a.className='hsrc';a.href=c.href;a.target='_blank';a.rel='noopener';a.textContent='المصدر';bs.appendChild(a);}
      hits.appendChild(d);
    });
    ans.appendChild(hits);
    var hint=document.createElement('div');hint.className='hint';
    hint.textContent='ما هو اللي تبغاه؟ وضح لي أكثر (النوع أو الميزانية) وأدقق لك البحث.';
    ans.appendChild(hint);scrollAns();
  }
  function addWa(detail){
    var hits=document.createElement('div');hits.className='hits';
    var a=document.createElement('a');a.className='hwa';
    a.href='https://wa.me/966506037875?text='+encodeURIComponent('أبي أطلب: '+detail);
    a.target='_blank';a.rel='noopener';a.textContent='أرسل الطلب واتساب 0506037875';
    hits.appendChild(a);ans.appendChild(hits);
    var hint=document.createElement('div');hint.className='hint';
    hint.textContent='يوصله طلبك كامل، أو اكتب طلب جديد هنا.';
    ans.appendChild(hint);scrollAns();
  }
  function clarifyFor(low){
    if(/كتاب|كتب|روايه|قصه|قصص/.test(low))return 'أي كتاب تبغى؟ اكتب عنوانه أو موضوعه، وإن عندك ميزانية حددها.';
    if(/جوال|تلفون|ايفون|سامسونج|هواوي|شاومي|ايباد/.test(low))return 'أي موديل بالضبط؟ وكم ميزانيتك تقريباً؟';
    if(/عطر|عطور|بخور|عود|مسك/.test(low))return 'أي نوع؟ شرقي ولا فرنسي؟ وكم ميزانيتك؟';
    if(/ساعه|نظاره|حذاء|شنطه|عبايه/.test(low))return 'أي ماركة أو شكل؟ وكم ميزانيتك؟';
    if(/لابتوب|كمبيوتر|قمنق|شاشه|طابعه/.test(low))return 'وش المواصفات أو الاستخدام؟ وكم ميزانيتك؟';
    if(/قهوه|شاهي|حلا|مكسرات|عسل/.test(low))return 'أي نوع بالضبط؟ وكم الكمية أو الميزانية؟';
    return 'وش بالضبط تبغى؟ اكتب الاسم أو النوع، وإن عندك ميزانية قل لي كم.';
  }
  function go(){
    var raw=inp.value.trim();
    if(!raw){inp.focus();return;}
    inp.value='';
    ans.hidden=false;
    addUser(raw);
    var low=norm(raw);
    var wc=low.split(' ').length;
    if(/^(هلا|اهلين|مرحبا|مرحبتين|هاي|السلام عليكم|صباح الخير|مساء الخير)/.test(low)&&wc<=4){addBot('هلا والله! وش تدور اليوم؟ اكتب المنتج أو العرض اللي في بالك.');return;}
    if(/(شكرا|يعطيك العافيه|ما قصرت|تسلم|الله يعافيك)/.test(low)&&wc<=4){pending=null;addBot('العفو، هذا واجبنا! تحتاج شي ثاني؟');return;}
    if(/^(لا|خلاص|ما عاد|كفايه|بس كذا)/.test(low)&&wc<=3){pending=null;addBot('تمام، أنا هنا إذا احتجت أي شي.');return;}
    var q=tokensOf(raw);
    if(!q.length){addBot('اكتب اسم المنتج أو العرض اللي تدوره.');return;}
    var allTokens=(pending?pending.tokens:[]).concat(q);
    var allRaws=(pending?pending.raws:[]).concat([raw]);
    var res=search(allTokens);
    if(res.length){
      pending=null;
      addBot('موجود! هذي أقرب العروض لطلبك:',function(){addHits(res);});
      return;
    }
    if(pending){
      var detail=allRaws.join(' — ');
      pending=null;
      addBot('تمام، فهمت عليك. «'+esc(detail)+'» ما هو متوفر بالعروض الحالية.<br>لا تشيل هم، صاحب الموقع يوفره لك بسعر إن شاء الله. جاهز طلبك كامل، بس أرسله:',function(){addWa(detail);});
      return;
    }
    pending={tokens:allTokens,raws:allRaws};
    addBot('«'+esc(raw)+'» ما هو موجود بالعروض الحالية، بس أقدر أطلبه لك من صاحب الموقع.<br>'+clarifyFor(low));
  }
  btn.addEventListener('click',go);
  inp.addEventListener('keydown',function(e){if(e.key==='Enter')go();});
})();
