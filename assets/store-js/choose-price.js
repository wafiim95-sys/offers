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
previewUse.addEventListener('click',function(){returnToPrice=true;preview.close();});
preview.addEventListener('close',function(){if(returnToPrice)price.focus();returnToPrice=false;});
preview.addEventListener('click',function(event){if(event.target===preview)preview.close();});
var prods={
 'picker-chatgpt':{img:'/assets/catalog/chatgpt-ios-official-icon.png',brand:true},
 'picker-ring':{img:'/assets/catalog/rings-picker-square-mint.webp',note:'الصورة لعرض الأشكال',soon:true},
 'picker-webcam':{img:'/assets/catalog/webcam-slider-single-real.webp'},
 'picker-earbuds':{img:'/assets/catalog/d58bb6bbd2084e53.webp'},
 'picker-sponge':{img:'/assets/catalog/kitchen-sponge-owner-single.webp'}
};
function detailsFor(button){
 if(!button.hasAttribute('data-admin-description'))return button.dataset.defaultDescription||'';
 try{return decodeURIComponent(button.dataset.adminDescription);}catch{return button.dataset.defaultDescription||'';}
}
var options=[...document.querySelectorAll('#pkprods .pkchip')];
var sel=null,selId=null;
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
 if(sel&&amount)window.tyhAddChosen(sel,amount,selId);
});
function show(selected){
 options.forEach(function(b){b.classList.toggle('on',b===selected);b.setAttribute('aria-pressed',b===selected?'true':'false');});
 sel=selected.dataset.product;selId=selected.dataset.adminKey;
 price.disabled=false;
 upd();
}
options=options.filter(function(b){
 var title=b.textContent.trim(), item=prods[b.dataset.adminKey];
 if(!item){b.hidden=true;return false;}
 var override=b.dataset.adminPhoto, photo=override||item.img;
 var thumb=document.createElement('img');thumb.className=item.brand?'pk-thumb pk-official-img':'pk-thumb';thumb.src=photo;thumb.alt='';thumb.loading='lazy';thumb.decoding='async';b.dataset.product=title;
 var label=document.createElement('span');label.textContent=title;if(item.note&&!override){var note=document.createElement('small');note.className='pk-photo-note';note.textContent=item.note;label.append(note);}b.replaceChildren(thumb,label);
 if(item.soon){var stock=document.createElement('small');stock.className='chip pk-stock';stock.textContent='قريب إن شاء الله';label.append(stock);}
 b.setAttribute('aria-haspopup','dialog');
 b.addEventListener('click',function(){
  if(selId!==b.dataset.adminKey)price.value='';
  if(item.soon){
   options.forEach(function(option){option.classList.remove('on');option.setAttribute('aria-pressed','false');});
   sel=null;selId=null;price.value='';price.disabled=true;hint.textContent='اختر منتجًا متوفرًا عشان تحدّد سعرك.';upd();
  }else{show(b);}
  previewUse.hidden=!!item.soon;previewReminder.hidden=!item.soon;previewStatus.hidden=!item.soon;
  if(item.soon){previewReminder.href='https://wa.me/966506037875?text=%D8%B0%D9%83%D8%B1%D9%86%D9%8A+%D9%84%D9%85%D8%A7+%D9%8A%D9%88%D8%B5%D9%84+%D9%87%D8%B0%D8%A7+%D8%A7%D9%84%D9%85%D9%86%D8%AA%D8%AC%3A+'+encodeURIComponent(title);}
  else{previewReminder.removeAttribute('href');}
  previewBrand.hidden=!item.brand||!!override;
  previewPhoto.classList.toggle('pk-official-img',!!item.brand);
  previewPhoto.src=photo;previewPhoto.alt=title;previewTitle.textContent=title;
  previewText.textContent=detailsFor(b);previewText.hidden=!previewText.textContent;
  if(window.tayRenderReviews)window.tayRenderReviews(document.getElementById('tay-picker-reviews'),b.dataset.adminKey,title);
  preview.showModal();
 });
 return true;
});
price.addEventListener('input',upd);

})();
