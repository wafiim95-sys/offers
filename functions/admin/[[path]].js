import {categories,escapeHTML as e,priceText,validId,storefrontPath,originFor} from '../_lib/catalog.js';
import {inventoryView} from '../_lib/inventory.js';
const cookieName='__Host-tay_catalog_session', lifetime=3600, maxPhoto=600*1024;
const encoder=new TextEncoder();
const heads={'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'same-origin','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self' blob: data:; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"};
function response(body,status=200,extra={}){return new Response(body,{status,headers:{...heads,...extra}});}
function json(body,status=200){return response(JSON.stringify(body),status,{'Content-Type':'application/json; charset=utf-8'});}
function go(path,extra={}){return response(null,303,{Location:path,...extra});}
function frame(title,body,owner=false,inventory=false){return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${title} | طيحناها</title><link rel="stylesheet" href="/assets/admin-products/panel.css?v=2">${inventory?'<link rel="stylesheet" href="/assets/admin-products/inventory.css">':''}<script src="/assets/admin-products/panel.js?v=2" defer></script></head><body><main><header><div class="brand"><img src="/1-icon-192.png" width="42" height="42" alt=""><span><strong>طيحناها</strong><small>إدارة المتجر</small></span></div>${owner?'<form action="/admin/logout" method="post"><button class="link-button" type="submit">خروج</button></form>':''}</header>${body}<footer><a href="/products/">عرض المتجر</a></footer></main></body></html>`;}
function login(error=''){return frame('دخول صاحب المتجر',`<section class="card"><p class="eyebrow">خاص بصاحب المتجر</p><h1>دخول لوحة المنتجات</h1><p>أدخل كلمة المرور لإضافة منتجاتك وإدارتها.</p><form action="/admin/login" method="post"><label for="password">كلمة المرور</label><input id="password" name="password" type="password" required autocomplete="current-password" maxlength="128" dir="ltr"><p role="alert" class="error" ${error?'':'hidden'}>${error}</p><button class="primary" type="submit">دخول</button></form></section>`);}
const editPath=id=>'/admin/edit/'+id;
const ownerPhoto=(id,position)=>'/admin/photo/'+id+'/'+position;
function panel(products,p){
  const editing=!!p, title=editing?'تعديل المنتج':'أضف منتج';
  const photos=editing?Array.from({length:p.photo_count},(_,i)=>`<img src="${ownerPhoto(p.id,i+1)}" alt="صورة المنتج ${i+1}">`).join(''):'';
  const description=editing?e(p.description):'';
  const visibility=editing?(p.visible?'المنتج ظاهر للزوار. حفظ التعديلات يحدّثه في المتجر.':'المنتج مخفي عن الزوار. حفظ التعديلات ما ينشره.'):'عبّ البيانات وراجع المعاينة قبل النشر في المتجر.';
  const options=Object.entries(categories).map(([v,label])=>`<option value="${v}"${p?.category===v?' selected':''}>${e(label)}</option>`).join('');
  const list=products.map(p=>`<li class="managed-row"><div><img src="${ownerPhoto(p.id,1)}" alt="" width="52" height="52" loading="lazy"><span><strong>${e(p.name)}</strong><small><bdi>${priceText(p.price_halalas)} ريال</bdi> · ${p.visible?'ظاهر للزوار':'مخفي عن الزوار'}</small></span></div><div class="buttons"><a href="${editPath(p.id)}" class="link-button" aria-label="تعديل ${e(p.name)}">تعديل</a>${p.visible?`<form action="/admin/unpublish" method="post" class="unpublish"><input type="hidden" name="id" value="${e(p.id)}"><button type="submit" class="link-button">إخفاء</button></form>`:''}</div></li>`).join('');
  return frame(title,`<section class="card"><p class="eyebrow">خاص بصاحب المتجر</p><h1>${title}</h1><p>${visibility}</p><nav class="buttons editor-nav" aria-label="إدارة المنتجات"><a class="link-button" href="/admin/inventory">سجل المنتجات</a><a class="link-button" href="/admin/products#owner-products">منتجات أضفتها</a></nav><noscript><p class="error">فعّل جافاسكربت لاختيار الصور ونشر المنتج.</p></noscript><form id="editor" data-product-id="${editing?e(p.id):''}" novalidate><div class="fields"><div><label for="name">اسم المنتج</label><input id="name" value="${editing?e(p.name):''}" required maxlength="120" placeholder="مثال: كوب حراري" spellcheck="true"></div><div class="row"><div><label for="price">السعر بالريال</label><input id="price" value="${editing?priceText(p.price_halalas):''}" required inputmode="decimal" maxlength="10" placeholder="مثال: ١٢٫٥٠"></div><div><label for="category">القسم</label><select id="category" required><option value="">اختر القسم</option>${options}</select></div></div><div><label for="description">الوصف</label><textarea id="description" required maxlength="1200" rows="4" placeholder="المقاس أو اللون أو محتويات العبوة" spellcheck="true">${description}</textarea></div><div><label for="photos">صور المنتج</label><input id="photos" hidden type="file" accept="image/*" multiple><button class="link-button" id="pick-photos" type="button" aria-describedby="photo-help">${editing?'استبدل الصور':'اختر صور من جهازك'}</button>${editing?'<button class="link-button" id="keep-photos" type="button" hidden>احتفظ بالصور الحالية</button>':''}<p id="photo-help" class="help">${editing?'بدون اختيار صور جديدة تبقى الصور الحالية. إذا اخترت صور جديدة تستبدل الصور كلها.':'اختر من صورة إلى ٣ صور. الأولى تظهر على بطاقة المنتج.'}</p><div id="thumbs" aria-live="polite">${photos}</div></div></div><button class="primary editor-action" id="show-preview" type="submit" disabled>معاينة المنتج</button></form><p id="output" role="status" aria-live="polite" tabindex="-1" hidden></p><section id="preview" aria-labelledby="preview-title" hidden><h2 id="preview-title" tabindex="-1">${editing?'معاينة التعديلات':'معاينة قبل النشر'}</h2><div class="example"><div id="preview-images"></div><strong id="preview-name"></strong><strong id="preview-price"></strong><span id="preview-category"></span><p id="preview-desc"></p></div><p>${editing?visibility:'بعد النشر، يظهر المنتج للزوار ويمكنهم طلبه بالسعر المكتوب.'}</p><div class="buttons"><button id="publish" class="primary editor-action" type="button">${editing?'احفظ التعديلات':'انشر في المتجر'}</button><button id="back" class="link-button" type="button">رجوع للتعديل</button></div></section><div id="done" hidden><p role="status" id="success" tabindex="-1">${editing?'تم حفظ التعديلات.':'تم نشر المنتج في المتجر.'}</p><a class="primary" id="result-link" target="_blank" rel="noopener" hidden>شوف المنتج</a><a class="link-button" href="/admin/products">أضف منتج ثاني</a><a class="link-button" href="/admin/products?updated=1#owner-products">منتجات أضفتها</a><a class="link-button" href="/admin/inventory">سجل المنتجات</a></div></section>${editing?'':`<section id="owner-products" class="card secondary"><h2>منتجات أضفتها من لوحة الإدارة</h2>${list?`<ul>${list}</ul>`:'<p>إذا نشرت منتج من هنا، تلقاه في هذا القسم وتقدر تعدّل بياناته.</p>'}</section>`}`,true);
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
  const priceHal=/^\d{1,5}(\.\d{1,2})?$/.test(price)?Math.round(Number(price)*100):0;
  if (!validId(id)||!name||name.length>120||!Object.hasOwn(categories,category)||!description||description.length>1200||!priceHal) return json({error:'تحقق من الاسم والسعر والقسم والوصف.'},400);
  const photos=form.getAll('photo');if((!editing&&!photos.length)||photos.length>3) return json({error:'اختر من صورة إلى ٣ صور.'},400);
  const values=[];
  for(const file of photos){if(typeof file==='string'||file.size>maxPhoto||file.type!=='image/webp') return json({error:'تعذر قراءة إحدى الصور. اختر صورة أخرى.'},400);const data=new Uint8Array(await file.arrayBuffer());if(!webp(data))return json({error:'تعذر قراءة إحدى الصور. اختر صورة أخرى.'},400);values.push(data.buffer);}
  const db=env.CATALOG_DB;
  if (editing) {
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
    if(request.method==='GET'&&path==='/admin/inventory'){
      if(!await owner(request,env)) return response(login(),401);
      return response(frame('سجل المنتجات',await inventoryView(request,env),true,true));
    }
    if(request.method==='GET'&&path.startsWith('/admin/edit/')){
      if(!await owner(request,env)) return response(login(),401);
      const id=path.slice('/admin/edit/'.length);
      const p=validId(id)?await env.CATALOG_DB.prepare('SELECT id,name,category,price_halalas,description,photo_count,visible FROM owner_products WHERE id=?').bind(id).first():null;
      if(!p) return response(frame('المنتج غير موجود','<section class="card"><h1>هذا المنتج غير موجود هنا</h1><a class="link-button" href="/admin/products#owner-products">رجوع لمنتجاتك</a></section>',true),404);
      return response(panel([],p));
    }
    const photoRoute=path.match(/^\/admin\/photo\/([^/]+)\/([1-3])$/);
    if(request.method==='GET'&&photoRoute){
      if(!await owner(request,env)||!validId(photoRoute[1])) return response(null,404);
      const photo=await env.CATALOG_DB.prepare('SELECT content FROM owner_product_photos WHERE product_id=? AND position=?').bind(photoRoute[1],Number(photoRoute[2])).first();
      return photo?response(Uint8Array.from(photo.content),200,{'Content-Type':'image/webp','Cross-Origin-Resource-Policy':'same-origin'}):response(null,404);
    }
    if(request.method==='GET'&&path==='/admin/products'){
      if(!await owner(request,env)) return response(login());
      const {results}=await env.CATALOG_DB.prepare('SELECT id,name,price_halalas,visible FROM owner_products ORDER BY published_at DESC,id DESC').all();
      return response(panel(results));
    }
    if(request.method!=='POST') return response(null,404);
    if(request.headers.get('Origin')!==originFor(env)) return json({error:'تعذر التحقق من الصفحة. افتح لوحة المتجر من جديد.'},403);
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
    if(path==='/admin/logout') return go('/admin/products',{'Set-Cookie':cookie('',0)});
    if(path==='/admin/publish') return await saveProduct(request,env);
    if(path==='/admin/update') return await saveProduct(request,env,true);
    if(path==='/admin/unpublish'){
      if(!request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded')||!request.headers.has('Content-Length')||Number(request.headers.get('Content-Length'))>512)return json({error:'الطلب غير صالح.'},400);
      const id=new URLSearchParams(await request.text()).get('id');
      if(!validId(id))return response(null,400);
      await env.CATALOG_DB.prepare('UPDATE owner_products SET visible=0 WHERE id=?').bind(id).run();
      return go('/admin/products');
    }
    return response(null,404);
  }catch(error){console.error('Owner panel request failed',error.name);return json({error:'صار خلل مؤقت. حاول مرة ثانية.'},503);}
}
