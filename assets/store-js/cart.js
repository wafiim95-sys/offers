
(function(){
var CK='tyh_cart', WA='966506037875', EM='wafiim95@gmail.com', BANK_IBAN='SA2810000045400001125402';
var fab=document.getElementById('cartfab'),cnt=document.getElementById('cartcnt'),dr=document.getElementById('cartdr'),sc=document.getElementById('scrim'),items=document.getElementById('citems'),foot=document.getElementById('cfoot'),notep=document.getElementById('cnotep');

var detailsKey='tay_checkout_details_v1', receiptKey='tay_order_receipts_v1', day=86400000;
function readLocal(key,fallback){try{return JSON.parse(localStorage.getItem(key))||fallback}catch(_){return fallback}}
function saveLocal(key,value){try{if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,JSON.stringify(value))}catch(_){}}
var nameField=document.getElementById('cname'),phoneField=document.getElementById('cphone'),remember=document.getElementById('tay-remember-details'),forget=document.getElementById('tay-clear-details');
var saved=readLocal(detailsKey,{});
if(typeof saved.name==='string'&&typeof saved.phone==='string'&&Number.isFinite(saved.until)&&saved.until>Date.now()){
 nameField.value=saved.name;phoneField.value=saved.phone;remember.checked=true;forget.hidden=false;
}else saveLocal(detailsKey,null);
function forgetDetails(clear){saveLocal(detailsKey,null);forget.hidden=true;remember.checked=false;if(clear){nameField.value='';phoneField.value='';nameField.focus();}}
remember.addEventListener('change',function(){if(!remember.checked)forgetDetails(false)});
forget.addEventListener('click',function(){forgetDetails(true)});
function receipts(){
 var r=readLocal(receiptKey,null),now=Date.now();
 if(!Array.isArray(r)){saveLocal(receiptKey,null);return [];}
 var keep=r.filter(function(o){return o&&typeof o.id==='string'&&/^T[A-Z0-9]{1,23}$/.test(o.id)&&Number.isFinite(o.time)&&o.time>now-30*day&&o.time<=now;}).slice(0,20).map(function(o){return {id:o.id,time:o.time};});
 if(!keep.length)saveLocal(receiptKey,null);else if(JSON.stringify(r)!==JSON.stringify(keep))saveLocal(receiptKey,keep);
 return keep;
}
receipts();
var track=document.getElementById('tay-track'),trackId=document.getElementById('tay-track-id'),trackResult=document.getElementById('tay-track-result');
function lookupOrder(){
 var val=trackId.value.trim().toUpperCase();
 var sent=receipts().some(function(o){return o.id===val});
 trackResult.textContent=sent?'تأكّد إرسال طلبك من الموقع. هذه ليست حالة الشحن.':'ما لقينا تأكيد إرسال لهذا الرقم على هذا الجهاز. هذا ما يعني إن الطلب غير موجود، تواصل معنا على واتساب للتأكد.';
 trackResult.hidden=false;
}
trackId.addEventListener('input',function(){trackResult.hidden=true});
document.getElementById('tay-track-form').addEventListener('submit',function(e){e.preventDefault();lookupOrder()});
function openTracking(){track.open=true;requestAnimationFrame(function(){track.scrollIntoView({block:'start',behavior:'instant'});trackId.focus({preventScroll:true})})}
document.querySelector('.tay-track-nav').addEventListener('click',function(){track.open=true});
if(location.hash==='#tay-track')track.open=true;
function limitFor(name){return name==="منعم أقمشة كومفورت مركز 1.4 لتر"?3:1}
var regularById=new Map(),regularByName=new Map(),chosenByName=new Map(),chosenById=new Map();
for(const card of document.querySelectorAll('#s1grid > .card[data-price]:not([data-stock="sold-out"]):not([data-stock="coming-soon"])')){
 var title=card.querySelector('h3')?.textContent.trim(), cost=Number(card.dataset.price);if(!title||!Number.isFinite(cost)||cost<=0)continue;
 var catalogEntry={id:card.id,name:title,price:cost};regularById.set(card.id,catalogEntry);if(!regularByName.has(title))regularByName.set(title,catalogEntry);
}
for(const option of document.querySelectorAll('#pkprods .pkchip[data-admin-key]')){
 var chosenEntry={id:option.dataset.adminKey,name:option.dataset.product||option.textContent.trim()};if(chosenEntry.id==='picker-ring')continue;chosenByName.set(chosenEntry.name,chosenEntry);chosenById.set(chosenEntry.id,chosenEntry);
}
function oldCartName(name){if(name==='ميرو نوجا بالكراميل، علبة 24 حبة')return 'ميرو نوجا بالكراميل، علبة 16 حبة';return name==='أداة مرنة لتنظيف المصارف'?regularById.get('tay-p-2fa77848b4')?.name:name;}
function gc(){
 var saved=readLocal(CK,[]);if(!Array.isArray(saved))return [];
 var out=[];for(const x of saved){
  if(!x||typeof x.name!=='string'||!Number.isInteger(x.qty)||x.qty<1)continue;
  const chosen=x.chosen===true,c=chosen?(x.id?chosenById.get(x.id):chosenByName.get(x.name)):(x.id?regularById.get(x.id):regularByName.get(oldCartName(x.name)));
  if(!c||(chosen&&(!Number.isFinite(x.price)||x.price<=0||!Number.isSafeInteger(Math.round(x.price*100)))))continue;
  const cap=chosen?1:limitFor(c.name),existing=out.find(y=>y.id===c.id);
  if(existing)existing.qty=Math.min(cap,existing.qty+x.qty);
  else out.push({id:c.id,name:c.name,price:chosen?x.price:c.price,qty:Math.min(cap,x.qty),...(chosen?{chosen:true}:{})});
 }return out;
}
function refreshCartAvailability(){const current=readLocal(CK,[]),clean=gc();if(JSON.stringify(current)!==JSON.stringify(clean))saveLocal(CK,clean);}
function sc2(c){localStorage.setItem(CK,JSON.stringify(c));render()}
function priceOf(h){var m=(h||'').match(/بـ\s*([\d.,]+)/);return m?parseFloat(m[1].replace(',','.')):null}
function money(v){return new Intl.NumberFormat('en-SA',{maximumFractionDigits:2}).format(v)+' ريال';}
function priced(c){var cents=0,unknown=false;c.forEach(function(x){if(typeof x.price==='number'&&Number.isFinite(x.price)&&x.price>=0)cents+=Math.round(x.price*100)*x.qty;else unknown=true;});return {subtotal:cents/100,unknown:unknown};}
function render(){
var c=gc(),n=c.reduce(function(acc,x){return acc+x.qty;},0), bill=priced(c);
nameField.required=c.some(function(x){return x.chosen;});
if(!nameField.required){nameError.hidden=true;nameField.removeAttribute('aria-invalid');}
cnt.textContent=n;fab.classList.toggle('on',n>0);
if(!c.length){items.innerHTML='<div class="cempty">السلة فارغة، أضف منتجاتك من الأعلى.</div>';foot.style.display='none';return}
foot.style.display='block';
document.getElementById('csubtotal').textContent=bill.unknown?'يُؤكّد مع الطلب':money(bill.subtotal);
notep.style.display=bill.unknown?'block':'none';
dr.querySelector('.bankbox').hidden=bill.unknown;
function element(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
var rows=c.map(function(x,i){
 var row=element('div','crow'),q=element('div','cq');
 row.append(element('div','nm',x.name));
 if(typeof x.price==='number'&&Number.isFinite(x.price)&&x.price>=0)row.append(element('div','pr',x.price+' ريال'));
 function qtyButton(action,label,disabled){var b=element('button','',label);b.type='button';b.dataset.a=action;b.dataset.i=i;b.disabled=disabled;return b;}
 q.append(qtyButton('m','−',false),element('b','',x.qty),qtyButton('p','+',x.qty>=(x.chosen?1:limitFor(x.name))));row.append(q);return row;
});items.replaceChildren(...rows);
}
window.tyhAdd=function(name,price,id){var product=id?regularById.get(id):regularByName.get(name);if(!product)return;var c=gc(),f=c.find(x=>x.id===product.id);if(f)f.qty=Math.min(limitFor(product.name),f.qty+1);else c.push({...product,qty:1});sc2(c);dr.classList.add('on');sc.classList.add('on');};
items.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var c=gc(),i=+b.dataset.i;if(!c[i])return;if(b.dataset.a==='p'){if(c[i].qty>=(c[i].chosen?1:limitFor(c[i].name)))return;c[i].qty++;}else{c[i].qty--;if(c[i].qty<1)c.splice(i,1)}sc2(c)});
window.tyhAddChosen=function(name,price,id){
 var item=id?chosenById.get(id):chosenByName.get(name);if(!item||!Number.isFinite(price)||price<=0||!Number.isSafeInteger(Math.round(price*100)))return;
 var c=gc(),selected=c.find(x=>x.id===item.id);
 if(selected)selected.price=price;else c.push({...item,price,qty:1,chosen:true});
 sc2(c);dr.classList.add('on');sc.classList.add('on');dr.scrollTop=0;document.getElementById('cartx').focus({preventScroll:true});
};
fab.onclick=function(){dr.classList.add('on');sc.classList.add('on')};
document.getElementById('cartx').onclick=sc.onclick=function(){dr.classList.remove('on');sc.classList.remove('on')};
function normalizeSaudiPhone(value){
 var n=value.trim().replace(/[٠-٩۰-۹]/g,function(d){return '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹'.indexOf(d)%10;}).replace(/[\s().\-]/g,'');
 if(/^05[0-9]{8}$/.test(n))return n;
 if(/^(?:\+?966|00966)5[0-9]{8}$/.test(n))return '0'+n.slice(-9);
 return '';
}
var phoneError=document.getElementById('cphone-error'),nameError=document.getElementById('cname-error');
nameField.addEventListener('input',function(){nameError.hidden=true;nameField.removeAttribute('aria-invalid');});
phoneField.addEventListener('input',function(){phoneError.hidden=true;phoneField.removeAttribute('aria-invalid');});
async function cartIsCurrent(cart){
 // Only product IDs, quantities and prices leave the browser for this check.
 // A temporary validation outage must not interrupt the existing order channel.
 var controller=new AbortController(),timer=setTimeout(function(){controller.abort();},2200);
 try{
  var r=await fetch('/api/cart-check',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',Accept:'application/json'},signal:controller.signal,body:JSON.stringify({items:cart.map(x=>({id:x.id,qty:x.qty,halalas:Math.round(x.price*100)}))})});
  if(r.status!==409)return true;
  var result=await r.json();return !(result?.checked===true&&result?.cartChanged===true);
 }catch{return true;}finally{clearTimeout(timer);}
}
document.getElementById('sendord').onclick=async function(){
if(this.disabled)return;
var c=gc();if(!c.length)return;
var nm=nameField.value.trim().replace(/\s+/g,' ').slice(0,100),ph=normalizeSaudiPhone(phoneField.value);
if(nameField.required&&!nm){nameError.hidden=false;nameField.setAttribute('aria-invalid','true');nameField.focus();return;}
nameError.hidden=true;nameField.removeAttribute('aria-invalid');
if(!ph){phoneError.hidden=false;phoneField.setAttribute('aria-invalid','true');phoneField.focus();return;}
phoneError.hidden=true;phoneField.removeAttribute('aria-invalid');
var city=document.getElementById('cpickcity').value.trim().replace(/\s+/g,' ').slice(0,75);
var bill=priced(c);
var lines=['السلام عليكم، طلب جديد من موقع طيحناها:',''];
c.forEach(function(x){lines.push('• '+x.name+' × '+x.qty+(x.price!=null?' ('+x.price+' ريال)':''))});
lines.push('');lines.push('مجموع المنتجات: '+(bill.unknown?'يُؤكّد مع الطلب':money(bill.subtotal)));lines.push('تكلفة الشحن: تُؤكّد مع العميل قبل التحويل.');lines.push('الإجمالي النهائي: بعد تأكيد تكلفة الشحن.');
lines.push('الاسم: '+(nm||'-'));lines.push('الجوال: '+ph);lines.push('مدينة الاستلام: '+(city||'تُحدد مع العميل'));
lines.push('الدفع: تحويل بنكي بعد تأكيد الشحن والمبلغ النهائي مع العميل.');
var oid='T'+Date.now().toString(36).toUpperCase();
lines.unshift('رقم الطلب: '+oid);lines.push('الوقت: '+new Date().toLocaleString('ar-SA'));
var txt=lines.join('\n');
var btn=document.getElementById('sendord');btn.disabled=true;btn.textContent='جاري إرسال الطلب...';
if(!await cartIsCurrent(c)){btn.textContent='تغيّر سعر أو توفر منتج. حدّث الصفحة وراجع السلة.';btn.disabled=false;return;}
fetch('https://formsubmit.co/ajax/'+EM,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({_subject:'طلب جديد '+oid+' - طيحناها',message:txt})}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(result){
if(!result||(result.success!==true&&result.success!=='true'))throw 0;
if(remember.checked&&nm&&ph){saveLocal(detailsKey,{name:nm,phone:ph,until:Date.now()+90*day});forget.hidden=!readLocal(detailsKey,null);}
var recent=receipts();recent.unshift({id:oid,time:Date.now()});saveLocal(receiptKey,recent.slice(0,20));
items.innerHTML='<div class="odone" role="status"><span class="tay-check" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M7 16l6 6L26 9" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span><b>وصلنا طلبك رقم '+oid+'</b><p>بنتواصل معك على جوالك لتأكيد الشحن والمبلغ النهائي. لا تحوّل قبل ما نأكد لك.</p></div>';
var trackFromOrder=document.createElement('a');trackFromOrder.className='tay-track-link';trackFromOrder.href='#tay-track';trackFromOrder.textContent='متابعة الطلب';
items.querySelector('.odone').appendChild(trackFromOrder);
var closeDone;
trackFromOrder.addEventListener('click',function(e){e.preventDefault();clearTimeout(closeDone);finishOrder();trackId.value=oid;lookupOrder();openTracking();});
foot.style.display='none';localStorage.removeItem(CK);
function finishOrder(){dr.classList.remove('on');sc.classList.remove('on');render();btn.disabled=false;btn.textContent='أرسل الطلب';}
dr.scrollTop=0;items.querySelector('.odone').tabIndex=-1;items.querySelector('.odone').focus({preventScroll:true});closeDone=setTimeout(finishOrder,12000);
}).catch(function(){btn.textContent='تعذر الإرسال، حاول مرة أخرى';btn.disabled=false;});

};
document.querySelectorAll('.card .ord a.btn.wa').forEach(function(a){
if(a.href.indexOf('wa.me/'+WA)<0)return;
var card=a.closest('.card'),h3=card.querySelector('h3'),name=h3?h3.textContent.trim():'منتج';
if(card.parentElement.id==='s1grid'&&!card.dataset.stock){a.classList.add('tay-order');a.hidden=true;}
var dp=card.getAttribute('data-price'),pr=dp?parseFloat(dp):priceOf(name);
var b=document.createElement('button');b.type='button';b.className='btn cart';b.textContent='أضف للسلة';
b.onclick=function(){window.tyhAdd(name,pr,card.id)};
a.parentElement.appendChild(b);
});
// Only use this marker for manually verified low stock, with an expiry timestamp.
document.querySelectorAll('#s1grid > .card[data-low-stock-until]').forEach(function(card){
  var until=Date.parse(card.dataset.lowStockUntil), now=Date.now();
  if(!Number.isFinite(until)||until<=now||card.dataset.stock||!card.querySelector(':scope>.ord a.tay-order'))return;
  var badge=document.createElement('span');badge.className='tay-low-stock';badge.textContent='باقي قطع قليلة';
  card.insertBefore(badge,card.querySelector(':scope>.ord'));
  function expire(){var left=until-Date.now();if(left>0){setTimeout(expire,Math.min(left,2147483647));}else{badge.remove();}}
  expire();
});
var barEl=document.getElementById('bar');
addEventListener('scroll',function(){barEl.classList.toggle('scrolled',scrollY>140)},{passive:true});
refreshCartAvailability();
render();
var direct=location.hash.match(/^#tay-add=([a-z-]+)$/);
if(direct&&tayCatalogPage){
 var product=[...document.querySelectorAll('#s1grid>:is([data-product-page],[data-managed-alias])')].find(function(c){return (c.dataset.productPage||c.dataset.managedAlias)===direct[1];});
 history.replaceState(null,'',location.pathname+location.search+(product?'#'+product.id:'#s1'));
 if(product&&!product.dataset.stock){var add=product.querySelector('.btn.cart');if(add){add.click();document.getElementById('cartx').focus({preventScroll:true});}}
}
})();
