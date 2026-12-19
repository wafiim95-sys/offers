import {probeOpen,probeState,sendProbe,subject as probeSubject,body as probeBody} from '../_lib/formsubmit-check.js';
import {categories,escapeHTML as e,priceText,validId,storefrontPath,originFor} from '../_lib/catalog.js';
import {staticCatalog,staticId,pickerId,productId,combine,savedProductsSQL} from '../_lib/static-products.js';
import {inventoryView,productControls} from '../_lib/inventory.js';
const cookieName='__Host-tay_catalog_session', lifetime=3600, maxPhoto=600*1024;
const encoder=new TextEncoder();
const heads={'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'same-origin','Cross-Origin-Resource-Policy':'same-origin','Permissions-Policy':'camera=(), geolocation=(), microphone=(), payment=(), usb=()','Strict-Transport-Security':'max-age=15552000','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self' blob: data:; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"};
function response(body,status=200,extra={}){return new Response(body,{status,headers:{...heads,...extra}});}
function json(body,status=200){return response(JSON.stringify(body),status,{'Content-Type':'application/json; charset=utf-8'});}
function go(path,extra={}){return response(null,303,{Location:path,...extra});}
function frame(title,body,owner=false,inventory=false){return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${title} | طيحناها</title><link rel="stylesheet" href="/assets/admin-products/panel.css?v=4">${inventory?'<link rel="stylesheet" href="/assets/admin-products/inventory.css">':''}<script src="/assets/admin-products/panel.js?v=4" defer></script></head><body><main><header><div class="brand"><img src="/1-icon-192.png" width="42" height="42" alt=""><span><strong>طيحناها</strong><small>إدارة المتجر</small></span></div>${owner?'<form action="/admin/logout" method="post"><button class="link-button" type="submit">خروج</button></form>':''}</header>${body}<footer><a href="/products/">عرض المتجر</a></footer></main></body></html>`;}
function login(error=''){return frame('دخول صاحب المتجر',`<section class="card"><p class="eyebrow">خاص بصاحب المتجر</p><h1>دخول لوحة المنتجات</h1><p>أدخل كلمة المرور لإضافة منتجاتك وإدارتها.</p><form action="/admin/login" method="post"><label for="password">كلمة المرور</label><input id="password" name="password" type="password" required autocomplete="current-password" maxlength="128" dir="ltr"><p role="alert" class="error" ${error?'':'hidden'}>${error}</p><button class="primary" type="submit">دخول</button></form></section>`);}
const editPath=id=>'/admin/edit/'+id;
const ownerPhoto=(id,position)=>'/admin/photo/'+id+'/'+position;
async function readProduct(request,env,id){
 if(!productId(id))return null;
 const record=await env.CATALOG_DB.prepare(savedProductsSQL+' WHERE p.id=?').bind(id).first();
 if(validId(id))return record;
 const {products,picker}=await staticCatalog(request,env);
 const base=(pickerId(id)?picker:products).find(p=>p.id===id);
 return base?combine(base,record):null;
}
const transitions=Object.freeze({hide:['إخفاء المنتج','بعد التأكيد يختفي المنتج عن الزوار ويبقى في قائمة المخفية في سجلك.','أكّد الإخفاء'],show:['إظهار المنتج','بعد التأكيد يرجع المنتج للزوار بحالة توفره الحالية.','أظهر المنتج'],delete:['حذف المنتج','بعد التأكيد يختفي المنتج وينتقل إلى المحذوفات في سجلك الخاص. تقدر تسترجعه.','أكّد الحذف'],restore:['استرجاع المنتج','بعد التأكيد يرجع المنتج من المحذوفات لحالته قبل الحذف.','استرجع المنتج']});
function visibilityPage(p,action){const [title,description,button]=transitions[action];return frame(title,`<section class="card"><p class="eyebrow">خاص بصاحب المتجر</p><h1>${title}</h1><p><strong>${e(p.name)}</strong></p><p>${description}</p><form class="buttons" action="/admin/${action}" method="post"><input type="hidden" name="id" value="${p.id}"><button type="submit" class="primary ${action==='delete'?'remove-confirm':'editor-action'}">${button}</button><a class="link-button" href="/admin/inventory">إلغاء والرجوع للسجل</a></form></section>`,true);}
async function applyVisibility(db,p,action){
 const id=p.id;
 if(action==='restore'){
  await db.batch([db.prepare('UPDATE owner_products SET visible=(SELECT was_visible FROM owner_product_archive WHERE product_id=?) WHERE id=? AND EXISTS(SELECT 1 FROM owner_product_archive WHERE product_id=?)').bind(id,id,id),db.prepare('DELETE FROM owner_product_archive WHERE product_id=?').bind(id)]);
  return;
 }
 const ops=[];
 if(p.original)ops.push(db.prepare('INSERT INTO owner_products(id,name,category,price_halalas,description,photo_count,published_at,visible) VALUES(?,?,?,?,?,?,?,1) ON CONFLICT(id) DO NOTHING').bind(id,'','',1,'',1,Date.now()));
 if(action==='delete')ops.push(db.prepare('INSERT INTO owner_product_archive(product_id,was_visible) SELECT id,visible FROM owner_products WHERE id=? ON CONFLICT(product_id) DO NOTHING').bind(id),db.prepare('UPDATE owner_products SET visible=0 WHERE id=?').bind(id));
 else ops.push(db.prepare('UPDATE owner_products SET visible=? WHERE id=? AND NOT EXISTS(SELECT 1 FROM owner_product_archive WHERE product_id=?)').bind(action==='show'?1:0,id,id));
 await db.batch(ops);
}
function panel(products,p){
  const editing=!!p, picker=!!p?.picker, title=editing?'تعديل المنتج':'أضف منتج';
  const count=editing?Number(p.managed_photos):0;
  const photos=count?Array.from({length:count},(_,i)=>`<img src="${ownerPhoto(p.id,i+1)}" alt="صورة المنتج ${i+1}">`).join(''):p?.photo?`<img src="${e(p.photo)}" alt="صورة المنتج الحالية">`:'';
  const description=editing?e(p.description):'';
  const visibility=editing?(p.visible?'المنتج ظاهر للزوار. حفظ التعديلات يحدّثه في المتجر بدون تغيير حالة توفره.':'المنتج غير ظاهر للزوار. حفظ التعديلات ما يرجعه للمتجر.'):'عبّ البيانات وراجع المعاينة قبل النشر في المتجر.';
  const options=Object.entries(categories).map(([v,label])=>`<option value="${v}"${p?.category===v?' selected':''}>${e(label)}</option>`).join('');
  const list=products.map(p=>`<li class="managed-row"><div><img src="${ownerPhoto(p.id,1)}" alt="" width="52" height="52" loading="lazy"><span><strong>${e(p.name)}</strong><small><bdi>${priceText(p.price_halalas)} ريال</bdi> · ${p.visible?'ظاهر للزوار':'مخفي عن الزوار'}</small></span></div>${productControls(p)}</li>`).join('');
  return frame(title,`<section class="card"><p class="eyebrow">خاص بصاحب المتجر</p><h1>${title}</h1><p>${visibility}</p><nav class="buttons editor-nav" aria-label="إدارة المنتجات"><a class="link-button" href="/admin/inventory">سجل المنتجات</a><a class="link-button" href="/admin/products#owner-products">منتجات أضفتها</a></nav><noscript><p class="error">فعّل جافاسكربت لاختيار الصور ونشر المنتج.</p></noscript><form id="editor" data-product-id="${editing?e(p.id):''}" data-static="${p?.original?'1':'0'}" data-picker="${picker?'1':'0'}" novalidate><div class="fields">${picker?'<p class="help">تعديل الاسم والوصف والصورة ما يغيّر السعر اللي يختاره العميل ولا طريقة الطلب.</p>':''}<div><label for="name">اسم المنتج</label><input id="name" value="${editing?e(p.name):''}" required maxlength="120" placeholder="مثال: كوب حراري" spellcheck="true"></div><div class="row"${picker?' hidden':''}><div><label for="price">السعر بالريال</label><input id="price" value="${editing?priceText(p.price_halalas):''}" required inputmode="decimal" maxlength="10" placeholder="مثال: ١٢٫٥٠"></div><div><label for="category">القسم</label><select id="category" required><option value="">اختر القسم</option>${options}</select></div></div><div><label for="description">الوصف</label><textarea id="description" required maxlength="1200" rows="4" placeholder="المقاس أو اللون أو محتويات العبوة" spellcheck="true">${description}</textarea></div><div><label for="photos">صور المنتج</label><input id="photos" hidden type="file" accept="image/*"${picker?'':' multiple'}><button class="link-button" id="pick-photos" type="button" aria-describedby="photo-help">${editing?'استبدل الصور':'اختر صور من جهازك'}</button>${editing?'<button class="link-button" id="keep-photos" type="button" hidden>احتفظ بالصور الحالية</button>':''}<p id="photo-help" class="help">${picker?'اختر صورة جديدة واحدة. السعر وطريقة الطلب ما يتغيّران.':editing?'بدون اختيار صور جديدة تبقى الصور الحالية. إذا اخترت صور جديدة تستبدل الصور كلها.':'اختر من صورة إلى ٣ صور. الأولى تظهر على بطاقة المنتج.'}</p><div id="thumbs" aria-live="polite">${photos}</div></div></div><button class="primary editor-action" id="show-preview" type="submit" disabled>معاينة المنتج</button></form><p id="output" role="status" aria-live="polite" tabindex="-1" hidden></p><section id="preview" aria-labelledby="preview-title" hidden><h2 id="preview-title" tabindex="-1">${editing?'معاينة التعديلات':'معاينة قبل النشر'}</h2><div class="example"><div id="preview-images"></div><strong id="preview-name"></strong><strong id="preview-price"${picker?' hidden':''}></strong><span id="preview-category"${picker?' hidden':''}></span><p id="preview-desc"></p></div><p>${editing?visibility:'بعد النشر، يظهر المنتج للزوار ويمكنهم طلبه بالسعر المكتوب.'}</p><div class="buttons"><button id="publish" class="primary editor-action" type="button">${editing?'احفظ التعديلات':'انشر في المتجر'}</button><button id="back" class="link-button" type="button">رجوع للتعديل</button></div></section><div id="done" hidden><p role="status" id="success" tabindex="-1">${editing?'تم حفظ التعديلات.':'تم نشر المنتج في المتجر.'}</p><a class="primary" id="result-link" target="_blank" rel="noopener" hidden>شوف المنتج</a><a class="link-button" href="/admin/products">أضف منتج ثاني</a><a class="link-button" href="/admin/products?updated=1#owner-products">منتجات أضفتها</a><a class="link-button" href="/admin/inventory">سجل المنتجات</a></div></section>${editing?`<section class="card secondary"><h2>ظهور المنتج في المتجر</h2>${productControls(p)}</section>`:`<section id="owner-products" class="card secondary"><h2>منتجات أضفتها من لوحة الإدارة</h2>${list?`<ul>${list}</ul>`:'<p>إذا نشرت منتج من هنا، تلقاه في هذا القسم وتقدر تعدّل بياناته.</p>'}</section>`}`,true);
}
const toHex=buffer=>Array.from(new Uint8Array(buffer),b=>b.toString(16).padStart(2,'0')).join('');
const fromHex=hex=>Uint8Array.from(hex.match(/../g),v=>parseInt(v,16));
const signingKey=env=>crypto.subtle.importKey('raw',encoder.encode('tayhnaha catalog cookie v1:'+env.CATALOG_PASSWORD),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
async function issue(env){const payload=`${Math.floor(Date.now()/1000)+lifetime}.${crypto.randomUUID()}`;return `${payload}.${toHex(await crypto.subtle.sign('HMAC',await signingKey(env),encoder.encode(payload)))}`;}
async function owner(request,env){
  const cookie=(request.headers.get('Cookie')||'').split(/;\s*/).find(c=>c.startsWith(cookieName+'='))?.slice(cookieName.length+1);
  if (!cookie || !/^\d{10}\.[0-9a-f-]{36}\.[0-9a-f]{64}$/.test(cookie)) return false;
  const [expiry,salt,mac]=cookie.split('.'), now=Math.floor(Date.now()/1000);
  return Number(expiry)>now && Number(expiry)<=now+lifetime && crypto.subtle.verify('HMAC',await signingKey(env),fromHex(mac),encoder.encode(`${expiry}.${salt}`));
}
const cookie=(value,life)=>`${cookieName}=${value}; Max-Age=${life}; Path=/; HttpOnly; Secure; SameSite=Strict`;
async function consume(db, bucket, window) {
  const row=await db.prepare('INSERT INTO owner_login_limits(bucket,window,attempts) VALUES(?,?,1) ON CONFLICT(bucket,window) DO UPDATE SET attempts=attempts+1 RETURNING attempts').bind(bucket,window).first();
  return row.attempts;
}
async function allowLogin(request,env){
  const window=Math.floor(Date.now()/600000), db=env.CATALOG_DB, count=await consume(db,'*',window);
  if (count===1) await db.prepare('DELETE FROM owner_login_limits WHERE window<?').bind(window-1).run();
  if (count>40) return false;
  const ip=(request.headers.get('CF-Connecting-IP')||'local').slice(0,80);
  const hashed=toHex(await crypto.subtle.sign('HMAC', await signingKey(env),encoder.encode('rate:'+ip)));
  return (await consume(db,hashed,window))<=8;
}
function normalized(value){return String(value??'').trim().replace(/[٠-٩۰-۹]/g,v=>String(v.charCodeAt(0)-(v.charCodeAt(0)>=1776?1776:1632))).replace('٫','.');}
function webp(bytes){return bytes.length>=30&&bytes[0]===82&&bytes[1]===73&&bytes[2]===70&&bytes[3]===70&&bytes[8]===87&&bytes[9]===69&&bytes[10]===66&&bytes[11]===80&&bytes[12]===86&&bytes[13]===80&&bytes[14]===56&&[32,76,88].includes(bytes[15])&&new DataView(bytes.buffer).getUint32(4,true)+8===bytes.length;}
async function saveProduct(request,env,editing=false){
  if (!request.headers.get('Content-Type')?.startsWith('multipart/form-data;')) return json({error:'نوع الطلب غير صالح.'},415);
  if (Number(request.headers.get('Content-Length'))>3*1024*1024) return json({error:'حجم الصور كبير.'},413);
  // Bound payload size even if the client streams a request without Content-Length.
  const reader=request.body?.getReader(); if (!reader) return json({error:'البيانات ناقصة.'},400);
  let total=0;const chunks=[];
  try{while(true){const {value,done}=await reader.read();if(done)break;total+=value.length;if(total>3*1024*1024){await reader.cancel();return json({error:'حجم الصور كبير.'},413);}chunks.push(value);}}finally{reader.releaseLock();}
  const bytes=new Uint8Array(total);let offset=0;for(const part of chunks){bytes.set(part,offset);offset+=part.length;}
  let form;try{form=await new Response(bytes,{headers:{'Content-Type':request.headers.get('Content-Type')}}).formData();}catch{return json({error:'البيانات ناقصة أو غير صالحة.'},400);}
  const text=key=>typeof form.get(key)==='string'?form.get(key).trim():'';
  const [id,name,category,description]=['id','name','category','description'].map(text), price=normalized(text('price'));
  const isStatic=editing&&staticId(id), isPicker=isStatic&&pickerId(id);
  const priceHal=/^\d{1,5}(\.\d{1,2})?$/.test(price)?Math.round(Number(price)*100):0;
  if (!(validId(id)||isStatic)||!name||name.length>120||(!isPicker&&!Object.hasOwn(categories,category))||(!isStatic&&!description)||description.length>1200||!priceHal) return json({error:'تحقق من الاسم والسعر والقسم والوصف.'},400);
  const photos=form.getAll('photo');if((!editing&&!photos.length)||photos.length>(isPicker?1:3)) return json({error:'اختر من صورة إلى ٣ صور.'},400);
  const values=[];
  for(const file of photos){if(typeof file==='string'||file.size>maxPhoto||file.type!=='image/webp') return json({error:'تعذر قراءة إحدى الصور. اختر صورة أخرى.'},400);const data=new Uint8Array(await file.arrayBuffer());if(!webp(data))return json({error:'تعذر قراءة إحدى الصور. اختر صورة أخرى.'},400);values.push(data.buffer);}
  const db=env.CATALOG_DB;
  if (isStatic){
    const current=await readProduct(request,env,id);
    if(!current||current.archived)return json({error:'المنتج غير متاح للتعديل.'},404);
    const base=current.original;
    const customized=name!==base.name||description!==base.description||(!isPicker&&(category!==base.category||priceHal!==base.price_halalas));
    const changes=[db.prepare('INSERT INTO owner_products(id,name,category,price_halalas,description,photo_count,published_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,category=excluded.category,price_halalas=excluded.price_halalas,description=excluded.description,photo_count=CASE WHEN ?=0 THEN owner_products.photo_count ELSE excluded.photo_count END').bind(id,customized?name:'',customized&&!isPicker?category:'',customized&&!isPicker?priceHal:1,customized?description:'',values.length||1,Date.now(),values.length)];
    if(values.length)changes.push(...values.map((v,i)=>db.prepare('INSERT INTO owner_product_photos VALUES(?,?,?) ON CONFLICT(product_id,position) DO UPDATE SET content=excluded.content').bind(id,i+1,v)),db.prepare('DELETE FROM owner_product_photos WHERE product_id=? AND position>?').bind(id,values.length));
    const results=await db.batch(changes);if(results.some(r=>!r.success))throw new Error('Write failed');
    return json({saved:true});
  }
  if (editing) {
    const current=await readProduct(request,env,id);
    if(!current||current.archived)return json({error:'المنتج غير متاح للتعديل.'},404);
    const changes=values.length?[
      db.prepare('UPDATE owner_products SET name=?,category=?,price_halalas=?,description=?,photo_count=? WHERE id=?').bind(name,category,priceHal,description,values.length,id),
      ...values.map((value,index)=>db.prepare('INSERT INTO owner_product_photos(product_id,position,content) SELECT id,?,? FROM owner_products WHERE id=? ON CONFLICT(product_id,position) DO UPDATE SET content=excluded.content').bind(index+1,value,id)),
      db.prepare('DELETE FROM owner_product_photos WHERE product_id=? AND position>?').bind(id,values.length)
    ]:[db.prepare('UPDATE owner_products SET name=?,category=?,price_halalas=?,description=? WHERE id=?').bind(name,category,priceHal,description,id)];
    const results=await db.batch(changes);
    if (results.some(r=>!r.success)) throw new Error('Write failed');
    if (!results[0].meta.changes) return json({error:'هذا المنتج غير موجود.'},404);
    return json({saved:true});
  }
  const duplicate=()=>db.prepare('SELECT visible FROM owner_products WHERE id=?').bind(id).first();
  const existing=await duplicate();
  if (existing) return existing.visible?json({url:storefrontPath(id)}):json({error:'هذا المنتج مخفي. افتح صفحة الإضافة من جديد.'},409);
  try{
    const results=await db.batch([
      db.prepare('INSERT INTO owner_products(id,name,category,price_halalas,description,photo_count,published_at) VALUES(?,?,?,?,?,?,?)').bind(id,name,category,priceHal,description,values.length,Date.now()),
      ...values.map((value,index)=>db.prepare('INSERT INTO owner_product_photos(product_id,position,content) VALUES(?,?,?)').bind(id,index+1,value))
    ]);
    if (results.some(r=>!r.success)) throw new Error('Write failed');
  }catch(error){if(!(await duplicate())?.visible) throw error;}
  return json({url:storefrontPath(id)},201);
}
export async function onRequest({request,env}){
  const path=new URL(request.url).pathname.replace(/\/$/,'');
  // Do not accept a password on branch previews or an unintended hostname.
  if(new URL(request.url).origin!==originFor(env)) return response(null,404);
  if(!env.CATALOG_DB||typeof env.CATALOG_PASSWORD!=='string'||env.CATALOG_PASSWORD.length<24){
    return response(frame('لوحة المنتجات', '<section class="card"><h1>لوحة المنتجات غير مفعلة</h1><p>المتجر متاح للزوار. ارجع لهذه الصفحة بعد اكتمال الإعداد.</p></section>'),503);
  }
  try{
    if(request.method==='GET'&&path==='/admin') return go('/admin/products');
    if(request.method==='GET'&&path==='/admin/order-relay-check'){
      if(!await owner(request,env)||!probeOpen(Date.now()))return response(null,404);
      const sent=await probeState(env.CATALOG_DB);
      return response(frame('اختبار وصول البريد',`<section class="card"><p class="eyebrow">اختبار المالك فقط</p><h1>اختبار وصول البريد</h1><p>${e(probeSubject)}</p><p>${e(probeBody)}</p>${sent?'<p>سُجّلت المحاولة الوحيدة. لا تعِد الإرسال.</p>':'<form action="/admin/order-relay-check" method="post"><button type="submit" class="primary editor-action">أرسل رسالة الاختبار الوحيدة</button></form>'}</section>`,true));
    }
    if(request.method==='GET'&&path==='/admin/inventory'){
      if(!await owner(request,env)) return response(login(),401);
      return response(frame('سجل المنتجات',await inventoryView(request,env),true,true));
    }
    const manage=path.match(/^\/admin\/(edit|confirm-hide|confirm-show|confirm-delete|confirm-restore)\/([^/]+)$/);
    if(request.method==='GET'&&manage){
      if(!await owner(request,env))return response(login(),401);
      const [,action,id]=manage,p=await readProduct(request,env,id);
      if(!p)return response(frame('المنتج غير موجود','<section class="card"><h1>هذا المنتج غير موجود هنا</h1><a class="link-button" href="/admin/inventory">رجوع للسجل</a></section>',true),404);
      if(action==='edit')return p.archived?go('/admin/inventory#archived-records'):response(panel([],p));
      const change=action.slice(8);
      if(change==='restore'?!p.archived:p.archived||(change==='hide'&&!p.visible)||(change==='show'&&p.visible))return go('/admin/inventory');
      return response(visibilityPage(p,change));
    }
    const photoRoute=path.match(/^\/admin\/photo\/([^/]+)\/([1-3])$/);
    if(request.method==='GET'&&photoRoute){
      if(!await owner(request,env)||!productId(photoRoute[1])) return response(null,404);
      const photo=await env.CATALOG_DB.prepare('SELECT content FROM owner_product_photos WHERE product_id=? AND position=?').bind(photoRoute[1],Number(photoRoute[2])).first();
      return photo?response(Uint8Array.from(photo.content),200,{'Content-Type':'image/webp','Cross-Origin-Resource-Policy':'same-origin'}):response(null,404);
    }
    if(request.method==='GET'&&path==='/admin/products'){
      if(!await owner(request,env)) return response(login());
      const {results}=await env.CATALOG_DB.prepare(savedProductsSQL+' ORDER BY p.published_at DESC,p.id DESC').all();
      return response(panel(results.filter(p=>validId(p.id)&&!p.archived)));
    }
    if(request.method!=='POST') return response(null,404);
    if(request.headers.get('Origin')!==originFor(env)||!['','same-origin'].includes(request.headers.get('Sec-Fetch-Site')||'')) return json({error:'تعذر التحقق من الصفحة. افتح لوحة المتجر من جديد.'},403);
    if(path==='/admin/login'){
      const type=request.headers.get('Content-Type');
      if(!type?.startsWith('application/x-www-form-urlencoded')||!request.headers.has('Content-Length')||Number(request.headers.get('Content-Length'))>1024)return response(login('تعذر تسجيل الدخول.'),400);
      if(!await allowLogin(request,env)) return response(login('محاولات كثيرة. حاول بعد عشر دقائق.'),429,{'Retry-After':'600'});
      const value=new URLSearchParams(await request.text()).get('password')||'';
      const key=await signingKey(env), expected=await crypto.subtle.sign('HMAC',key,encoder.encode(env.CATALOG_PASSWORD));
      if(!await crypto.subtle.verify('HMAC',key,expected,encoder.encode(value))) return response(login('كلمة المرور غير صحيحة.'),401);
      return go('/admin/products',{'Set-Cookie':cookie(await issue(env),lifetime)});
    }
    if(!await owner(request,env)) return json({error:'انتهت جلستك. سجّل الدخول في تبويب جديد ثم ارجع وحاول مرة ثانية.'},401);
    if(path==='/admin/order-relay-check'){const result=await sendProbe(env.CATALOG_DB);return json(result,result.state==='provider-accepted'?200:result.state==='unconfirmed'?502:409);}
    if(path==='/admin/logout') return go('/admin/products',{'Set-Cookie':cookie('',0)});
    if(path==='/admin/publish') return await saveProduct(request,env);
    if(path==='/admin/update') return await saveProduct(request,env,true);
    const action=path.slice('/admin/'.length);
    if(Object.hasOwn(transitions,action)||action==='unpublish'){
      if(!request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded')||!request.headers.has('Content-Length')||Number(request.headers.get('Content-Length'))>512)return json({error:'الطلب غير صالح.'},400);
      const id=new URLSearchParams(await request.text()).get('id'),p=await readProduct(request,env,id);
      if(!p)return response(null,404);
      const change=action==='unpublish'?'hide':action;
      await applyVisibility(env.CATALOG_DB,p,change);
      return go('/admin/inventory#'+(change==='delete'?'archived-records':change==='hide'?'retained-records':p.picker?'picker-records':'store-records'));
    }
    return response(null,404);
  }catch(error){console.error('Owner panel request failed',error.name);return json({error:'صار خلل مؤقت. حاول مرة ثانية.'},503);}
}
