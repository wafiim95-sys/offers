
(()=>{
'use strict';
const get=id=>document.getElementById(id);
const form=get('tyh-review-form'), input=get('product'), ready=get('tyh-review-ready'), preview=get('tyh-review-copy'), status=get('tyh-review-copy-status');
const description=get('tyh-review-note');
input.value=(new URL(location.href).searchParams.get('product')||'').trim().slice(0,120);
form.addEventListener('input',()=>{ready.hidden=true;if(input.validity.customError)input.setCustomValidity('');if(description.validity.customError)description.setCustomValidity('');});
form.addEventListener('change',event=>{
 const control=event.target;
 if(control.type!=='radio')return;
 const group=control.closest('fieldset'), value=Number(control.value);
 group.querySelectorAll('input[type=radio]').forEach(r=>{
   const on=Number(r.value)<=value;r.parentElement.classList.toggle('on',on);r.nextElementSibling.textContent=on?'★':'☆';
 });
 group.querySelector('.score').textContent='تقييمك: '+value+'/5';
});
form.addEventListener('submit',async event=>{
 event.preventDefault();
 const title=input.value.trim(), price=Number(form.elements.price.value), experience=Number(form.elements.experience.value);
 if(!title){input.setCustomValidity('اكتب اسم المنتج.');form.reportValidity();return;}
 if(![price,experience].every(v=>Number.isInteger(v)&&v>=1&&v<=5))return;
 const note=description.value.trim();
 if(!note){description.setCustomValidity('اكتب تجربتك مع المنتج.');form.reportValidity();return;}
 const review='تقييم منتج من طيّحناها\nالمنتج: '+title+'\nتقييم السعر: '+price+'/5\nتقييم تجربة المنتج: '+experience+'/5'+'\nأنقل تجربتك: '+note;
 preview.value=review;ready.hidden=false;status.textContent='';
 try {await navigator.clipboard.writeText(review); status.textContent='تم النسخ. افتح واتساب والصق التقييم ثم أرسله.';}
 catch(err){preview.focus();preview.select();status.textContent='انسخ النص المحدد، ثم افتح واتساب والصقه وأرسله.';}
});
})();
