
(function(){
var go=document.getElementById('pkgo');
var prod=document.getElementById('pkprod');
var price=document.getElementById('pkcustom');
var view=document.getElementById('pkview');
var vimg=document.getElementById('pkimg');
var vdesc=document.getElementById('pkdesc');
var IMG_CAM='/assets/catalog/webcam-slider-single-real.webp';
var spongeCard=document.querySelector('[data-pick-product="kitchen-sponge"]');
var prods=[
 {name:'اشتراك شات جيبتي بلس - شهر كامل',price:'39',img:'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zOnhsaW5rPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hsaW5rIiB2aWV3Qm94PSIwIDAgMjQwNiAyNDA2Ij4KCTxwYXRoIGQ9Ik0xIDU3OC40QzEgMjU5LjUgMjU5LjUgMSA1NzguNCAxaDEyNDkuMWMzMTkgMCA1NzcuNSAyNTguNSA1NzcuNSA1NzcuNFYyNDA2SDU3OC40QzI1OS41IDI0MDYgMSAyMTQ3LjUgMSAxODI4LjZWNTc4LjR6IiBmaWxsPSIjNzRhYTljIi8+Cgk8cGF0aCBpZD0iYSIgZD0iTTExMDcuMyAyOTkuMWMtMTk3Ljk5OSAwLTM3My45IDEyNy4zLTQzNS4yIDMxNS4zTDY1MCA3NDMuNXY0MjcuOWMwIDIxLjQgMTEgNDAuNCAyOS40IDUxLjRsMzQ0LjUgMTk4LjUxNVY4MzMuM2guMXYtMjcuOUwxMzcyLjcgNjA0YzMzLjcxNS0xOS41MiA3MC40NC0zMi44NTcgMTA4LjQ3LTM5LjgyOEwxNDQ3LjYgNDUwLjNDMTM2MSAzNTMuNSAxMjM3LjEgMjk4LjUgMTEwNy4zIDI5OS4xem0wIDExNy41LS42LjZjNzkuNjk5IDAgMTU2LjMgMjcuNSAyMTcuNiA3OC40LTIuNSAxLjItNy40IDQuMy0xMSA2LjFMOTUyLjggNzA5LjNjLTE4LjQgMTAuNC0yOS40IDMwLTI5LjQgNTEuNFYxMjQ4bC0xNTUuMS04OS40Vjc1NS44Yy0uMS0xODcuMDk5IDE1MS42MDEtMzM4LjkgMzM5LTMzOS4yeiIgZmlsbD0iI2ZmZiIvPgoJPHVzZSB4bGluazpocmVmPSIjYSIgdHJhbnNmb3JtPSJyb3RhdGUoNjAgMTIwMyAxMjAzKSIvPgogIAk8dXNlIHhsaW5rOmhyZWY9IiNhIiB0cmFuc2Zvcm09InJvdGF0ZSgxMjAgMTIwMyAxMjAzKSIvPgoJPHVzZSB4bGluazpocmVmPSIjYSIgdHJhbnNmb3JtPSJyb3RhdGUoMTgwIDEyMDMgMTIwMykiLz4KCTx1c2UgeGxpbms6aHJlZj0iI2EiIHRyYW5zZm9ybT0icm90YXRlKDI0MCAxMjAzIDEyMDMpIi8+Cgk8dXNlIHhsaW5rOmhyZWY9IiNhIiB0cmFuc2Zvcm09InJvdGF0ZSgzMDAgMTIwMyAxMjAzKSIvPgoKPC9zdmc+',desc:'اشتراك شهر كامل، والتفعيل والتأكيد عبر واتساب.'},
 {name:'طقم خواتم نسائية مرصعة (12 قطعة)',price:'',img:'/assets/catalog/84c87db0f432816f.webp',desc:'طقم خواتم نسائية مجوفة مرصعة بأحجار الراين، 12 قطعة بمقاسات متنوعة.'},
 {name:'غطاء كاميرا ويب منزلق (6 قطع)',price:'',img:IMG_CAM,desc:'غطاء كاميرا رفيع للغاية منزلق لحماية خصوصية الكاميرا للابتوب/الجوال/الايباد/الكمبيوتر/التابلت، رائع لحماية خصوصيتك وأمانك - أسود'},
 {name:'فرشاة تنظيف سماعات الأذن برأس مزدوج',price:'',img:'/assets/catalog/d58bb6bbd2084e53.webp',desc:'رأسان للتنظيف الدقيق، مع حافظة شحن، متعددة الاستخدامات.'}
];
if(spongeCard)prods.push({name:'إسفنج تنظيف مطبخ (15 حبة)',img:spongeCard.querySelector('img').src,price:spongeCard.dataset.price});
var sel=prods[0].name;
function upd(){
 var p=(sel==='__other__')?(prod.value.trim()||'منتج'):sel;
 var pr=(price.value&&+price.value>0)?(' بـ'+(+price.value)+' ريال'):'';
 go.href='https://wa.me/966506037875?text='+encodeURIComponent('السلام عليكم، أبغى أطلب '+p+pr);
}
var options=[...document.querySelectorAll('#pkprods .pkchip')], current=document.getElementById('pk-current');
function show(selected){
 options.forEach(function(b){b.classList.toggle('on',b===selected);b.setAttribute('aria-pressed',b===selected?'true':'false');});
 var item=prods.find(function(p){return p.name===selected.dataset.product;});
 sel=item?item.name:'__other__';prod.hidden=!!item;view.hidden=!(item&&item.img);
 if(item&&item.img){vimg.src=item.img;vdesc.textContent=item.name;}
 current.textContent=item&&item.price?'سعر المنتج الحالي: '+item.price+' ريال':'';
 upd();
}
options.forEach(function(b){
 var title=b.textContent.trim(), item=prods.find(function(p){return p.name===title;});
 if(b.hasAttribute('data-i')&&!item){b.hidden=true;return;}
 var thumb=document.createElement(item?'img':'span');thumb.className='pk-thumb';
 if(item){thumb.src=item.img;thumb.alt='';thumb.loading='lazy';thumb.decoding='async';b.dataset.product=item.name;}
 else{thumb.classList.add('pk-thumb-other');thumb.textContent='+';thumb.setAttribute('aria-hidden','true');}
 var label=document.createElement('span');label.textContent=title;b.replaceChildren(thumb,label);
 b.addEventListener('click',function(){price.value='';show(b);if(sel==='__other__')prod.focus();});
});
prod.addEventListener('input',upd);
price.addEventListener('input',upd);
show(options[0]);
})();
