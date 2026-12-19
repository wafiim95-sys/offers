(function(){
var go=document.getElementById('pkgo');
var price=document.getElementById('pkcustom');
var hint=document.getElementById('pk-start-hint');
var preview=document.getElementById('pk-details');
var previewPhoto=preview.querySelector('img');
var previewTitle=document.getElementById('pk-details-title');
var previewText=document.getElementById('pk-details-text');
var previewBrand=document.getElementById('pk-details-brand');
var previewUse=preview.querySelector('[data-pk-use]');
var previewReminder=document.getElementById('pk-details-reminder');
var previewStatus=document.getElementById('pk-details-stock');
var returnToPrice=false;
var details=[
 'اشتراك شات جيبتي بلس لمدة شهر كامل.',
 '٦ أغطية منزلقة لكاميرا الويب. الصورة تعرض قطعة واحدة من العبوة.',
 'السعر والطلب لخاتم واحد. الصورة تعرض أشكالًا مختلفة للتوضيح، مو طقم خواتم.',
 'فرشاة برأسين لتنظيف سماعات الأذن.',
 'إسفنجة واحدة لتنظيف المطبخ. وجه أخضر للفرك ووجه أصفر للتنظيف.'
];
previewUse.addEventListener('click',function(){returnToPrice=true;preview.close();});
preview.addEventListener('close',function(){if(returnToPrice)price.focus();returnToPrice=false;});
preview.addEventListener('click',function(event){if(event.target===preview)preview.close();});
var IMG_CAM='/assets/catalog/webcam-slider-single-real.webp';
var prods=[
 {name:'اشتراك شات جيبتي بلس - شهر كامل',img:'/assets/catalog/chatgpt-ios-official-icon.png',brand:true},
 {name:'خاتم نسائي مرصع (حبة واحدة)',img:'/assets/catalog/rings-picker-square-mint.webp',note:'الصورة لعرض الأشكال',soon:true},
 {name:'غطاء كاميرا ويب منزلق (6 قطع)',img:IMG_CAM},
 {name:'فرشاة تنظيف سماعات الأذن برأس مزدوج',img:'/assets/catalog/d58bb6bbd2084e53.webp'}
];
prods.push({name:'إسفنجة تنظيف مطبخ (حبة واحدة)',img:'/assets/catalog/kitchen-sponge-owner-single.webp'});
var options=[...document.querySelectorAll('#pkprods .pkchip')];
var sel=null;
function chosenPrice(value){
 var normalized=value.trim().replace(/[٠-٩]/g,function(d){return String(d.charCodeAt(0)-0x660);}).replace(/[۰-۹]/g,function(d){return String(d.charCodeAt(0)-0x6f0);}).replace(/[٫,]/g,'.');
 var parts=normalized.match(/^(\d*)(?:\.(\d{1,2}))?$/);
 if(!parts||!/[1-9]/.test(normalized))return '';
 var whole=parts[1].replace(/^0+(?=\d)/,'')||'0';
 var amount=whole+'.'+(parts[2]||'').padEnd(2,'0');
 var valueAsNumber=Number(amount);
 return Number.isSafeInteger(Math.round(valueAsNumber*100))&&valueAsNumber.toFixed(2)===amount ? valueAsNumber : 0;
}
function upd(){
 var amount=chosenPrice(price.value);
 go.disabled=!(sel&&amount);
 if(sel)hint.textContent=price.value.trim()&&!amount?'اكتب سعرًا صالحًا من ٠٫٠١ ريال، بخانتين عشريتين كحد أقصى.':'السعر اللي تختاره للمنتج مقبول. كمّل طلبك من الموقع.';
}
go.addEventListener('click',function(){
 var amount=chosenPrice(price.value);
 if(sel&&amount)window.tyhAddChosen(sel,amount);
});
function show(selected){
 options.forEach(function(b){b.classList.toggle('on',b===selected);b.setAttribute('aria-pressed',b===selected?'true':'false');});
 sel=selected.dataset.product;
 price.disabled=false;
 upd();
}
options=options.filter(function(b){
 var title=b.textContent.trim(), item=prods.find(function(p){return p.name===title;});
 if(!item){b.hidden=true;return false;}
 var override=b.dataset.adminPhoto, photo=override||item.img;
 var thumb=document.createElement('img');thumb.className=item.brand?'pk-thumb pk-official-img':'pk-thumb';thumb.src=photo;thumb.alt='';thumb.loading='lazy';thumb.decoding='async';b.dataset.product=item.name;
 var label=document.createElement('span');label.textContent=title;if(item.note){var note=document.createElement('small');note.className='pk-photo-note';note.textContent=item.note;label.append(note);}b.replaceChildren(thumb,label);
 if(item.soon){var stock=document.createElement('small');stock.className='chip pk-stock';stock.textContent='قريب إن شاء الله';label.append(stock);}
 b.setAttribute('aria-haspopup','dialog');
 b.addEventListener('click',function(){
  if(sel!==b.dataset.product)price.value='';
  if(item.soon){
   options.forEach(function(option){option.classList.remove('on');option.setAttribute('aria-pressed','false');});
   sel=null;price.value='';price.disabled=true;hint.textContent='اختر منتجًا متوفرًا عشان تحدّد سعرك.';upd();
  }else{show(b);}
  previewUse.hidden=!!item.soon;previewReminder.hidden=!item.soon;previewStatus.hidden=!item.soon;
  if(item.soon){previewReminder.href='https://wa.me/966506037875?text=%D8%B0%D9%83%D8%B1%D9%86%D9%8A+%D9%84%D9%85%D8%A7+%D9%8A%D9%88%D8%B5%D9%84+%D9%87%D8%B0%D8%A7+%D8%A7%D9%84%D9%85%D9%86%D8%AA%D8%AC%3A+'+encodeURIComponent(item.name);}
  else{previewReminder.removeAttribute('href');}
  previewBrand.hidden=!item.brand;
  previewPhoto.classList.toggle('pk-official-img',!!item.brand);
  previewPhoto.src=photo;previewPhoto.alt=title;previewTitle.textContent=title;
  previewText.textContent=details[Number(b.dataset.i)];
  preview.showModal();
 });
 return true;
});
price.addEventListener('input',upd);

})();
