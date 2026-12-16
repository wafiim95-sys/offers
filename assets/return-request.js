(() => {
  const form=document.getElementById('return-form'), msg=document.getElementById('return-message');
  if(!form||!msg)return;
  form.hidden=false;
  const phone=document.getElementById('return-phone'), details=document.getElementById('return-details'), order=document.getElementById('return-order'), button=form.querySelector('button');
  const say=(text,error=false)=>{msg.classList.toggle('error',error);msg.textContent=text;};
  phone.addEventListener('input',()=>phone.removeAttribute('aria-invalid'));
  form.addEventListener('submit',async(event)=>{
    event.preventDefault();if(button.disabled)return;
    const digits=phone.value.trim().replace(/[٠-٩۰-۹]/g,d=>String('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹'.indexOf(d)%10)).replace(/[\s().-]/g,'');
    const match=digits.match(/^(?:0|\+?966|00966)(5\d{8})$/);
    if(!match){phone.setAttribute('aria-invalid','true');phone.focus();say('اكتب رقم جوال سعودي صحيح.',true);return;}
    const text=details.value.trim(), ref=order.value.trim().replace(/\s+/g,' ');
    if(!text){details.focus();say('اكتب اسم المنتج وسبب الاسترجاع.',true);return;}
    button.disabled=true;say('جاري إرسال الطلب…');
    try{
      const r=await fetch('https://formsubmit.co/ajax/wafiim95@gmail.com',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({_subject:'طلب استرجاع - طيحناها',message:['طلب استرجاع من موقع طيحناها','رقم الطلب: '+(ref||'غير متوفر'),'الجوال: 0'+match[1],'المنتج والسبب: '+text].join('\n')}),signal:AbortSignal.timeout(15000)});
      const response=await r.json();
      if(!r.ok||(response.success!==true&&response.success!=='true'))throw new Error('unconfirmed');
      form.reset();say('وصلنا طلب الاسترجاع. هذا تأكيد الاستلام، مو موافقة على الاسترجاع. بنتواصل معك.');
    }catch{say('ما قدرنا نتأكد من إرسال طلبك. راسلنا عبر واتساب للتأكد.',true);}
    finally{button.disabled=false;}
  });
})();
