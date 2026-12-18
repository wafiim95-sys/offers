(function(){
var go=document.getElementById('pkgo');
var price=document.getElementById('pkcustom');
var IMG_CAM='/assets/catalog/webcam-slider-single-real.webp';
var prods=[
 {name:'اشتراك شات جيبتي بلس - شهر كامل',img:'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zOnhsaW5rPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hsaW5rIiB2aWV3Qm94PSIwIDAgMjQwNiAyNDA2Ij4KCTxwYXRoIGQ9Ik0xIDU3OC40QzEgMjU5LjUgMjU5LjUgMSA1NzguNCAxaDEyNDkuMWMzMTkgMCA1NzcuNSAyNTguNSA1NzcuNSA1NzcuNFYyNDA2SDU3OC40QzI1OS41IDI0MDYgMSAyMTQ3LjUgMSAxODI4LjZWNTc4LjR6IiBmaWxsPSIjNzRhYTljIi8+Cgk8cGF0aCBpZD0iYSIgZD0iTTExMDcuMyAyOTkuMWMtMTk3Ljk5OSAwLTM3My45IDEyNy4zLTQzNS4yIDMxNS4zTDY1MCA3NDMuNXY0MjcuOWMwIDIxLjQgMTEgNDAuNCAyOS40IDUxLjRsMzQ0LjUgMTk4LjUxNVY4MzMuM2guMXYtMjcuOUwxMzcyLjcgNjA0YzMzLjcxNS0xOS41MiA3MC40NC0zMi44NTcgMTA4LjQ3LTM5LjgyOEwxNDQ3LjYgNDUwLjNDMTM2MSAzNTMuNSAxMjM3LjEgMjk4LjUgMTEwNy4zIDI5OS4xem0wIDExNy41LS42LjZjNzkuNjk5IDAgMTU2LjMgMjcuNSAyMTcuNiA3OC40LTIuNSAxLjItNy40IDQuMy0xMSA2LjFMOTUyLjggNzA5LjNjLTE4LjQgMTAuNC0yOS40IDMwLTI5LjQgNTEuNFYxMjQ4bC0xNTUuMS04OS40Vjc1NS44Yy0uMS0xODcuMDk5IDE1MS42MDEtMzM4LjkgMzM5LTMzOS4yeiIgZmlsbD0iI2ZmZiIvPgoJPHVzZSB4bGluazpocmVmPSIjYSIgdHJhbnNmb3JtPSJyb3RhdGUoNjAgMTIwMyAxMjAzKSIvPgogIAk8dXNlIHhsaW5rOmhyZWY9IiNhIiB0cmFuc2Zvcm09InJvdGF0ZSgxMjAgMTIwMyAxMjAzKSIvPgoJPHVzZSB4bGluazpocmVmPSIjYSIgdHJhbnNmb3JtPSJyb3RhdGUoMTgwIDEyMDMgMTIwMykiLz4KCTx1c2UgeGxpbms6aHJlZj0iI2EiIHRyYW5zZm9ybT0icm90YXRlKDI0MCAxMjAzIDEyMDMpIi8+Cgk8dXNlIHhsaW5rOmhyZWY9IiNhIiB0cmFuc2Zvcm09InJvdGF0ZSgzMDAgMTIwMyAxMjAzKSIvPgoKPC9zdmc+'},
 {name:'خاتم نسائي مرصع (حبة واحدة)',img:'/assets/catalog/84c87db0f432816f.webp',note:'الصورة لعرض الأشكال'},
 {name:'غطاء كاميرا ويب منزلق (6 قطع)',img:IMG_CAM},
 {name:'فرشاة تنظيف سماعات الأذن برأس مزدوج',img:'/assets/catalog/d58bb6bbd2084e53.webp'}
];
prods.push({name:'إسفنجة تنظيف مطبخ (حبة واحدة)',img:'/assets/catalog/kitchen-sponge-green.webp',note:'الصورة للتوضيح'});
var options=[...document.querySelectorAll('#pkprods .pkchip')];
var sel=prods[0].name;
function upd(){
 var pr=(price.value&&+price.value>0)?(' بـ'+(+price.value)+' ريال'):'';
 go.href='https://wa.me/966506037875?text='+encodeURIComponent('السلام عليكم، أبغى أطلب '+sel+pr);
}
function show(selected){
 options.forEach(function(b){b.classList.toggle('on',b===selected);b.setAttribute('aria-pressed',b===selected?'true':'false');});
 sel=selected.dataset.product;
 upd();
}
options=options.filter(function(b){
 var title=b.textContent.trim(), item=prods.find(function(p){return p.name===title;});
 if(!item){b.hidden=true;return false;}
 var thumb=document.createElement('img');thumb.className='pk-thumb';thumb.src=item.img;thumb.alt='';thumb.loading='lazy';thumb.decoding='async';b.dataset.product=item.name;
 var label=document.createElement('span');label.textContent=title;if(item.note){var note=document.createElement('small');note.className='pk-photo-note';note.textContent=item.note;label.append(note);}b.replaceChildren(thumb,label);
 b.addEventListener('click',function(){price.value='';show(b);});
 return true;
});
price.addEventListener('input',upd);
if(options.length)show(options[0]);
})();
