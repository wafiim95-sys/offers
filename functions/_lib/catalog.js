import {staticId,pickerId,savedProductsSQL,standalone} from './static-products.js';
export const categories=Object.freeze({elec:'إلكترونيات',acc:'إكسسوارات وساعات',cloth:'ملابس',car:'السيارة',kitchen:'مطبخ',clean:'تنظيف ومنزل',care:'عناية شخصية',tools:'أدوات'});
export const validId=id=>/^owner-[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id);
export const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export const priceText=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:2,useGrouping:false}).format(n/100);
const productPath=id=>'/#tay-product='+encodeURIComponent(id);
export const storefrontPath=productPath;
const publicOrigin='https://tayhnaha.pages.dev';
export function originFor(env){return env.CATALOG_TEST_ORIGIN||publicOrigin;}
const publicPhoto=(id,i)=>'/product-media/'+encodeURIComponent(id)+'/'+i;
const whatsapp=(name,wait=false)=>'https://wa.me/966506037875?text='+encodeURIComponent((wait?'ذكّرني لما يوصل هذا المنتج: ':'السلام عليكم، أبغى أطلب ')+name);
export function card(p){
 const name=escapeHTML(p.name),price=priceText(p.price_halalas);
 return `<div class="card" data-price="${price}" data-cat="${escapeHTML(p.category)}" id="${p.id}" data-tay-owner-photo-count="${p.managed_photos}"><img src="${publicPhoto(p.id,1)}" alt="${name}" loading="lazy" decoding="async"><div class="chips"><span class="chip">${escapeHTML(categories[p.category]||'أخرى')}</span></div><h3>${name}</h3><div class="price">${price} ريال</div><p>${escapeHTML(p.description)}</p><div class="ord"><a class="btn wa" href="${whatsapp(p.name)}" target="_blank" rel="noopener">اطلب عبر واتساب</a></div></div>`;
}
function changeStatic(r,p){
 const scope='#s1grid > #'+p.id;
 if(!p.visible){r.on(scope,{element(el){el.remove();}});return;}
 if(!p.name&&!p.managed_photos)return;
 r.on(scope,{element(el){if(p.name){el.setAttribute('data-price',priceText(p.price_halalas));el.setAttribute('data-cat',p.category);}if(p.managed_photos)el.setAttribute('data-tay-owner-photo-count',String(p.managed_photos));if(standalone.has(p.id)){const alias=el.getAttribute('data-product-page');if(alias)el.setAttribute('data-managed-alias',alias);el.removeAttribute('data-product-page');}}});
 if(p.name){
  r.on(scope+' > h3',{element(el){el.setInnerContent(p.name);if(p.description)el.after('<p>'+escapeHTML(p.description)+'</p>',{html:true});}});
  let first=true;
  r.on(scope+' > p',{element(el){if(first){first=false;el.remove();}}});
  r.on(scope+' > .price',{element(el){el.setInnerContent(priceText(p.price_halalas)+' ريال');}});
  r.on(scope+' > .ord a.wa',{element(el){el.setAttribute('href',whatsapp(p.name));}});
  r.on(scope+' > .src a[href]',{element(el){if(/^https:\/\/wa\.me\/966506037875\?/.test(el.getAttribute('href')||'')&&/ذك[ّ]?رني|ذكرني/.test(decodeHref(el.getAttribute('href'))))el.setAttribute('href',whatsapp(p.name,true));}});
 }
 if(p.managed_photos){
  r.on(scope+' > img',{element(el){el.remove();}});
  r.on(scope,{element(el){el.prepend(`<img src="${publicPhoto(p.id,1)}" alt="${escapeHTML(p.name)}" class="full-product-photo" loading="lazy" decoding="async">`,{html:true});}});
 }
}

function decodeHref(u){try{return decodeURIComponent(u);}catch{return '';}}
export async function standaloneProduct({request,env,next},id){
 if(!env.CATALOG_DB||!standalone.has(id))return next();
 const p=await env.CATALOG_DB.prepare(savedProductsSQL+' WHERE p.id=?').bind(id).first();
 if(p&&!p.visible)return new Response('هذا المنتج غير متاح حاليًا.',{status:404,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
 if(p&&(p.name||p.managed_photos))return new Response(null,{status:302,headers:{Location:'/products/#tay-product='+encodeURIComponent(id),'Cache-Control':'no-store'}});
 return next();
}
export async function storefront(context){
 const base=await context.next();
 if(context.request.method!=='GET'||!context.env.CATALOG_DB||base.status!==200||!base.headers.get('content-type')?.includes('text/html'))return base;
 try{
  const {results}=await context.env.CATALOG_DB.prepare(savedProductsSQL+' ORDER BY p.published_at DESC,p.id DESC').all();
  const published=results.filter(p=>validId(p.id)&&p.visible), overlays=results.filter(p=>staticId(p.id)&&(p.name||!p.visible||p.managed_photos));
  if(!published.length&&!overlays.length)return base;
  const r=new HTMLRewriter();if(published.length)r.on('#s1grid',{element(el){el.prepend(published.map(card).join(''),{html:true});}});
  for(const p of overlays){
   if(pickerId(p.id)){r.on(`#pkprods > [data-admin-key="${p.id}"]`,{element(el){if(!p.visible){el.remove();return;}if(p.name){el.setInnerContent(p.name);el.setAttribute('data-admin-description',encodeURIComponent(p.description));}if(p.managed_photos)el.setAttribute('data-admin-photo',publicPhoto(p.id,1));}});}
   else changeStatic(r,p);
  }
  const headers=new Headers(base.headers);headers.delete('etag');headers.delete('content-length');headers.set('cache-control','no-store');
  return r.transform(new Response(base.body,{status:200,headers}));
 }catch(error){console.error('Owner catalog read failed',error.name);return new Response('المتجر غير متاح مؤقتًا.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});}
}
