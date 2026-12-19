// Temporary, single approved synthetic message. No checkout code calls this file.
export const probeOpen=now=>now<Date.UTC(2026,11,19,18,15);
const marker='formsubmit-test:TAY-CHECKOUT-01',window=2147483647;
const recipient='wafiim95@gmail.com';
export const subject='اختبار إرسال طيحناها - ليس طلبًا [TAY-CHECKOUT-01]';
export const body='هذه رسالة اختبار لوصول إشعارات طيحناها إلى بريد المتجر. ليست طلب شراء ولا تحتوي على بيانات أي عميل. رمز الاختبار: TAY-CHECKOUT-01.';
export async function probeState(db){
 const row=await db.prepare('SELECT attempts FROM owner_login_limits WHERE bucket=? AND window=?').bind(marker,window).first();
 return row?.attempts||0;
}
export async function sendProbe(db,outbound=fetch){
 if(!probeOpen(Date.now()))return {state:'expired'};
 const reserved=await db.prepare('INSERT INTO owner_login_limits(bucket,window,attempts) VALUES(?,?,1) ON CONFLICT(bucket,window) DO NOTHING').bind(marker,window).run();
 if(!reserved.meta.changes)return {state:'already-attempted'};
 let code=0, accepted=false;
 try{
  const response=await outbound('https://formsubmit.co/ajax/'+recipient,{method:'POST',redirect:'error',signal:AbortSignal.timeout(9000),headers:{'Content-Type':'application/json',Accept:'application/json',Referer:'https://tayhnaha.pages.dev/'},body:JSON.stringify({_subject:subject,message:body})});
  code=response.status;
  if(response.ok){const result=await response.json();accepted=result?.success===true||result?.success==='true';}
 }catch{}
 // The reservation persists even when upstream delivery is uncertain. Never retry this test.
 try{await db.prepare('UPDATE owner_login_limits SET attempts=? WHERE bucket=? AND window=?').bind(accepted?2:3,marker,window).run();}catch{}
 return {state:accepted?'provider-accepted':'unconfirmed',providerHttp:code||null};
}
