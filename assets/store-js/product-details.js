
(function(){
var m=document.getElementById('pdm'),cur=null,returnTo=null,closeBtn=m.querySelector('.x'),scrollStyle='',homeEntry=false;
var richProduct={"blue-teardrop-set":{"description":"قلادة بتعليقة زرقاء على شكل دمعة وقرطان مطابقان.","contents":"قلادة واحدة وقرطان مطابقان."},"motion-sensor-lamp":{"description":"مصباح LED مغناطيسي بطول 20 سم، قابل لإعادة الشحن ويعمل بمستشعر حركة في الظلام.","contents":"مصباح واحد بطول 20 سم."},"oil-sprayer":{"description":"عبوة زيت واحدة برأس يتيح الرش أو الصب، للطبخ وتحضير الأطباق.","contents":"عبوة بخاخ زيت واحدة للرش والصب."}};
var shareBtn=document.getElementById('tay-pd-copy'),shareStatus=document.getElementById('tay-pd-status'),shareField=document.getElementById('tay-pd-url');
function sharePath(c){return c.dataset.productPage?'/products/'+c.dataset.productPage+'/':c.id?'/#tay-product='+encodeURIComponent(c.id):'';}
shareBtn.addEventListener('click',async function(){
 var url=shareField.value;shareStatus.textContent='';if(!url)return;
 try{await navigator.clipboard.writeText(url);if(shareField.value===url&&m.classList.contains('on'))shareStatus.textContent='تم نسخ الرابط';}catch(_){if(shareField.value!==url||!m.classList.contains('on'))return;shareField.hidden=false;shareField.focus();shareField.select();shareStatus.textContent='انسخ الرابط المحدد';}
});
function close(restore){if(!m.classList.contains('on'))return;m.classList.remove('on');document.body.style.overflow=scrollStyle;if(restore!==false&&homeEntry){location.assign('/');return;}if(restore!==false&&returnTo&&returnTo.isConnected)returnTo.focus({preventScroll:true});}
closeBtn.onclick=function(){close()};
m.onclick=function(e){if(e.target===m)close()};
addEventListener('keydown',function(e){
 if(!m.classList.contains('on'))return;
 if(e.key==='Escape'){e.preventDefault();close();return;}
 if(e.key!=='Tab')return;
 var stops=[...m.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled)')].filter(function(x){return x.getClientRects().length;});
 var first=stops[0],last=stops[stops.length-1];
 if(e.shiftKey&&(document.activeElement===first||!m.contains(document.activeElement))){e.preventDefault();last.focus();}
 else if(!e.shiftKey&&(document.activeElement===last||!m.contains(document.activeElement))){e.preventDefault();first.focus();}
});
function open(c,trigger,entry){
 if(!c||!c.querySelector('h3')||m.classList.contains('on'))return;
 returnTo=trigger||c.querySelector('.tay-card-title');scrollStyle=document.body.style.overflow;
homeEntry=entry==='home';
 closeBtn.querySelector('span').textContent=homeEntry?'الرجوع للقائمة الرئيسية':'الرجوع للمنتجات';
var img=c.querySelector('img'),h=c.querySelector('h3'),p=c.querySelector('.price'),d=c.querySelector(':scope>p'),ob=c.querySelector('.offbadge'),w=c.querySelector('.ord a.btn.wa');
cur=c;
var i=document.getElementById('pdi');i.hidden=!img;if(img)i.src=img.currentSrc||img.src;else i.removeAttribute('src');i.alt=h?h.textContent.trim():''; i.parentElement.hidden=!img; i.parentElement.classList.toggle('tay-drain-photos',c.id==='tay-p-2fa77848b4'); i.parentElement.classList.toggle('tay-socks-photos',c.id==='tay-p-9dd027bdc5'); i.parentElement.classList.toggle('tay-sponge-photos',c.id==='tay-p-421bdba295'); var gallery=i.nextElementSibling; var shotSet=c.id==='oil-sprayer'?['tay-oil-gallery','صور بخاخ الزيت']:c.id==='tay-p-fe4d02bc0c'?['tay-glasses-gallery','صور مسّاحة النظارات']:c.id==='tay-p-2fa77848b4'?['tay-drain-gallery','صور أداة تنظيف المصارف']:c.id==='tay-p-9dd027bdc5'?['tay-socks-gallery','صور الجوارب النسائية']:c.id==='tay-p-421bdba295'?['tay-sponge-gallery','صور إسفنج تنظيف المطبخ']:null; gallery.hidden=!shotSet||!img; var withThumbs=c.id==='tay-p-fe4d02bc0c'||c.id==='tay-p-9dd027bdc5'||c.id==='tay-p-421bdba295'; gallery.classList.toggle('tay-swipe-dots',withThumbs); i.draggable=!withThumbs; if(c.id==='tay-p-fe4d02bc0c'&&img)i.alt=img.alt; gallery.replaceChildren(); if(!gallery.hidden){gallery.setAttribute('aria-label',shotSet[1]);gallery.append(document.getElementById(shotSet[0]).content.cloneNode(true));}else gallery.removeAttribute('aria-label');
document.getElementById('pdn').textContent=h?h.textContent.trim():'';
var pe=document.getElementById('pdp');pe.textContent=p?p.textContent.trim():'';pe.style.display=p?'':'none';
var oe=document.getElementById('pdo');if(ob){oe.textContent=ob.textContent;oe.style.display=''}else oe.style.display='none';
var rich=richProduct[c.dataset.productPage],copy=document.getElementById('pdd'),box=document.getElementById('pd-box');copy.textContent=rich?rich.description:d?d.textContent.trim():'';copy.hidden=!copy.textContent;
box.hidden=!rich;box.querySelector('span').textContent=rich?rich.contents:'';
var sold=c.dataset.stock==='sold-out',soon=c.dataset.stock==='coming-soon',wl=document.getElementById('pdw'),add=document.getElementById('pdk'),avail=document.getElementById('pd-stock');
var remind=soon?c.querySelector('.src a[href]'):null,action=remind||w;
if(action&&!sold){wl.href=action.href;wl.textContent=remind?remind.textContent.trim():'اطلب عبر واتساب';wl.hidden=false}else{wl.removeAttribute('href');wl.hidden=true}
var buyable=!sold&&!soon&&!!c.querySelector('.btn.cart');add.hidden=!buyable;add.disabled=!buyable;
avail.hidden=!(sold||soon);avail.textContent=sold?'نفدت الكمية':soon?'قريب إن شاء الله':'';
var note=document.getElementById('pd-opt-note'),foot=soon?c.querySelector(':scope>p:last-child'):null;note.textContent=foot&&foot!==d?foot.textContent.trim():'';note.hidden=!note.textContent;
var delivery=document.getElementById('pd-delivery'),fee=document.getElementById('cpickfee').textContent.trim();
delivery.hidden=!buyable;delivery.textContent=buyable?(fee?'استلام من لوكر أو فرع بـ'+fee+'، وليس توصيلًا للباب. ':'الاستلام من لوكر أو فرع، وليس توصيلًا للباب. ')+'نؤكد نقطة الاستلام والمبلغ النهائي قبل التحويل.':'';
var path=sharePath(c);shareBtn.hidden=!path;shareField.value=path?new URL(path,location.origin).href:'';shareField.hidden=true;shareStatus.textContent='';
if(window.tayRenderBundle)window.tayRenderBundle(c);
m.classList.add('on');document.body.style.overflow='hidden';m.querySelector('.tay-product-body').scrollTop=0;closeBtn.focus({preventScroll:true});
}
document.querySelectorAll('#s1grid > .card[data-cat]').forEach(function(c){
 var title=c.querySelector('h3'),img=c.querySelector(':scope>img'),desc=c.querySelector(':scope>p');if(!title)return;
 var label=title.textContent.trim();
 function trigger(className){var b=document.createElement('button');b.type='button';b.className=className;b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls','pdm');b.onclick=function(){open(c,b)};return b;}
 var name=trigger('tay-card-title');name.append(...title.childNodes);title.appendChild(name);
 if(img){var photo=trigger('tay-card-photo');photo.setAttribute('aria-label',label);img.before(photo);photo.appendChild(img);}
 if(desc)desc.classList.add('tay-card-copy');c.classList.add('tay-card-ready');
});
window.tayOpenProduct=function(c,trigger){open(c,trigger)};
function openProductLink(){
 if(!tayCatalogPage)return;
 var raw=location.hash.match(/^#tay-product=(.+)$/),notice=document.getElementById('tay-shared-missing');if(notice)notice.remove();if(!raw)return;
 var key;try{key=decodeURIComponent(raw[1]);}catch(_){return;}var c=document.getElementById(key);
 if(!c||!c.matches('#s1grid>.card')){notice=document.createElement('p');notice.id='tay-shared-missing';notice.setAttribute('role','status');notice.textContent='رابط المنتج غير متاح حاليًا. تقدر تتصفح المنتجات هنا.';document.getElementById('s1').after(notice);return;}
 if(c.hidden&&window.tayResetFilters)window.tayResetFilters();
 if(m.classList.contains('on'))close(false);c.scrollIntoView({block:'center',behavior:'instant'});var entry=new URLSearchParams(location.search).get('from')==='home'?'home':undefined;
 if(entry){var clean=new URL(location.href);clean.searchParams.delete('from');history.replaceState(history.state,'',clean);}
 open(c,c.querySelector('.tay-card-title'),entry);
}
addEventListener('hashchange',openProductLink);openProductLink();
document.getElementById('pdk').onclick=function(){if(!cur)return;var b=cur.querySelector('.btn.cart');if(b){close(false);b.click();document.getElementById('cartx').focus({preventScroll:true});}else close();};
})();
