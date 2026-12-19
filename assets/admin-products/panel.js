(() => {
 'use strict';
 const $=id=>document.getElementById(id), form=$('editor');
 for(const hide of document.querySelectorAll('.unpublish')) hide.addEventListener('submit',event=>{if(!confirm('تبي تخفي هذا المنتج من المتجر؟'))event.preventDefault();});
 if(!form)return;
 $('show-preview').disabled=false;
 const output=$('output'), picker=$('photos'), done=$('done'), preview=$('preview'), keep=$('keep-photos');
 const productId=form.dataset.productId, editing=!!productId;
 const originalUrls=[...$('thumbs').querySelectorAll('img')].map(img=>img.getAttribute('src'));
 $('pick-photos').addEventListener('click',()=>picker.click());
 let current, photos=[], urls=[], loading=false, generation=0, requestId;
 function discardNew(){urls.forEach(u=>URL.revokeObjectURL(u));urls=[];photos=[];if(keep)keep.hidden=true;showPhotos($('thumbs'));}
 keep?.addEventListener('click',()=>{picker.value='';discardNew();status('تبقى الصور الحالية.');$('pick-photos').focus();});
 function status(msg,error=false){output.textContent=msg;output.hidden=!msg;output.dataset.error=String(error);if(error)output.focus();}
 function showPhotos(target){target.replaceChildren(...(urls.length?urls:originalUrls).map((url,index)=>{const img=document.createElement('img');img.src=url;img.alt='صورة المنتج '+(index+1);return img;}));}
 async function photo(file){
  if(file.size>25*1024*1024)throw new Error('size');
  let img;
  try{img=await createImageBitmap(file);}catch{
   const url=URL.createObjectURL(file);try{img=new Image();img.src=url;await img.decode();}finally{URL.revokeObjectURL(url);}
  }
  const canvas=document.createElement('canvas'), scale=Math.min(1,1100/Math.max(img.width,img.height));
  canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
  const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,canvas.width,canvas.height);img.close?.();
  for(const quality of [.85,.72,.59,.44]){
   const result=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',quality));
   if(result&&result.type==='image/webp'&&result.size<=600*1024)return result;
  }
  throw new Error('format');
 }
 picker.addEventListener('change',async()=>{
   const id=++generation, chosen=[...picker.files]; discardNew();status('');loading=false;$('show-preview').disabled=false;
   if(!chosen.length)return;
   if(chosen.length>3){picker.value='';status('اختر ثلاث صور كحد أقصى.',true);return;}
   loading=true;status('جاري تجهيز الصور…');$('show-preview').disabled=true;
   try{
    const next=[];for(const item of chosen){next.push(await photo(item));if(id!==generation)return;}
    photos=next;urls=photos.map(blob=>URL.createObjectURL(blob));showPhotos($('thumbs'));if(keep)keep.hidden=false;status('تم تجهيز الصور.');
   }catch{if(id===generation){picker.value='';status('تعذر فتح إحدى الصور. جرّب صورة JPG أو PNG أو WebP.',true);}}
   finally{if(id===generation){loading=false;$('show-preview').disabled=false;}}
 });
 function trim(id){return $(id).value.trim();}
 function number(s){return s.replace(/[٠-٩۰-۹]/g,v=>String(v.charCodeAt(0)-(v.charCodeAt(0)>=1776?1776:1632))).replace('٫','.');}
 form.addEventListener('submit',event=>{
  event.preventDefault();if(loading)return;
  const data={name:trim('name'),price:number(trim('price')),category:trim('category'),description:trim('description')};
  const price=Number(data.price);
  const checks=[['name',data.name&&data.name.length<=120,'اكتب اسم المنتج.'],['price',/^\d{1,5}(\.\d{1,2})?$/.test(data.price)&&price>0,'اكتب سعرًا صحيحًا بالريال، مثل ١٢٫٥٠.'],['category',data.category,'اختر القسم.'],['description',data.description&&data.description.length<=1200,'اكتب وصف المنتج.'],['photos',photos.length||originalUrls.length,'اختر صورة واحدة على الأقل.']];
  for(const [field,ok,msg] of checks){if(!ok){status(msg,true);$(field==='photos'?'pick-photos':field).focus();return;}}
  status('');current=data;requestId||=productId||'owner-'+crypto.randomUUID();
  $('preview-name').textContent=data.name;$('preview-price').textContent=new Intl.NumberFormat('ar-SA',{style:'currency',currency:'SAR'}).format(price);$('preview-category').textContent=$('category').selectedOptions[0]?.textContent||'';$('preview-desc').textContent=data.description;showPhotos($('preview-images'));
  form.hidden=true;preview.hidden=false;$('preview-title').focus();
 });
 $('back').addEventListener('click',()=>{preview.hidden=true;form.hidden=false;$('name').focus();status('');});
 $('publish').addEventListener('click',async()=>{
  const publish=$('publish'), back=$('back');if(publish.disabled||!current)return;
  publish.disabled=back.disabled=true;status(editing?'جاري حفظ التعديلات…':'جاري نشر المنتج…');
  try{
   const body=new FormData();for(const [key,val] of Object.entries(current))body.set(key,val);body.set('id',requestId);photos.forEach((blob,index)=>body.append('photo',blob,(index+1)+'.webp'));
   const res=await fetch(editing?'/admin/update':'/admin/publish',{method:'POST',body,credentials:'same-origin'}),result=await res.json();
   if(!res.ok)throw new Error(result.error||(editing?'تعذر حفظ التعديلات. حاول مرة ثانية.':'تعذر النشر. حاول مرة ثانية.'));
   if(editing){
    if(result.saved!==true)throw new Error('تعذر تأكيد الحفظ. حاول مرة ثانية.');
   }else{
    if(!/^\/#tay-product=owner-[a-f0-9-]{36}$/.test(result.url))throw new Error('تعذر تأكيد الرابط. حاول مرة ثانية.');
    $('result-link').href=result.url;$('result-link').hidden=false;
   }
   preview.hidden=true;status('');document.querySelector('.editor-nav').hidden=true;done.hidden=false;$('success').focus();
  }catch(error){status(error.name==='TypeError'||error.name==='SyntaxError'?(editing?'ما قدرنا نؤكد الحفظ. حاول مرة ثانية.':'ما قدرنا نؤكد النشر. حاول مرة ثانية بدون تحديث الصفحة حتى ما يتكرر المنتج.'):error.message,true);}
  finally{publish.disabled=back.disabled=false;}
 });
})();
