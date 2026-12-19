export const staticId = id => typeof id==='string'&&/^[a-z][a-z0-9-]{0,119}$/.test(id)&&!id.startsWith('owner-');
export const productId = id => staticId(id)||typeof id==='string'&&/^owner-[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id);
export const cleanText = text => String(text??'').replace(/\s+/g,' ').trim();
export const standalone = new Set(['motion-sensor-lamp','blue-teardrop-set','oil-sprayer','tay-p-a1d8367f67','tay-p-62a18ff4e7','tay-p-9f5fa9dba4']);
export const pickerItems=Object.freeze({
 'picker-chatgpt':{photo:'/assets/catalog/chatgpt-ios-official-icon.png'},'picker-webcam':{photo:'/assets/catalog/webcam-slider-single-real.webp'},'picker-ring':{photo:'/assets/catalog/rings-picker-square-mint.webp',stock:'coming-soon'},'picker-earbuds':{photo:'/assets/catalog/d58bb6bbd2084e53.webp'},'picker-sponge':{photo:'/assets/catalog/kitchen-sponge-owner-single.webp'}
});
export const pickerId=id=>Object.hasOwn(pickerItems,id);
export const savedProductsSQL='SELECT p.*, (SELECT COUNT(*) FROM owner_product_photos b WHERE b.product_id=p.id) AS managed_photos, EXISTS(SELECT 1 FROM owner_product_archive a WHERE a.product_id=p.id) AS archived FROM owner_products p';
function displaySrc(request,src){try{const u=new URL(src,request.url);return src&&u.origin===new URL(request.url).origin?u.pathname+u.search:'';}catch{return '';}}
export async function staticCatalog(request, env){
 const res=await env.ASSETS.fetch(new URL('/',request.url));
 if(!res.ok||!res.headers.get('Content-Type')?.includes('text/html'))throw new Error('Catalog asset unavailable');
 const products=[],picker=[]; const root='#s1grid > .card[id][data-price]';
 await new HTMLRewriter().on(root,{element(el){const id=el.getAttribute('id');products.push({id,name:'',description:'',price_halalas:Math.round(Number(el.getAttribute('data-price'))*100),category:el.getAttribute('data-cat'),stock:el.getAttribute('data-stock')||'',photo:'',special:el.getAttribute('data-product-page')||'',managed_photos:0,visible:1});}})
 .on(root+' > h3',{text(t){products.at(-1).name+=t.text;}})
 .on(root+' > p:first-of-type',{text(t){products.at(-1).description+=t.text;}})
 .on(root+' > img',{element(el){products.at(-1).photo=displaySrc(request,el.getAttribute('src'));}})
 .on('#pkprods > .pkchip[data-admin-key]',{element(el){const id=el.getAttribute('data-admin-key');if(!pickerId(id))throw new Error('Picker catalog index unavailable');picker.push({id,name:'',category:'',price_halalas:1,description:cleanText(el.getAttribute('data-default-description')),stock:'',visible:1,managed_photos:0,...pickerItems[id],picker:true});},text(t){picker.at(-1).name+=t.text;}}).transform(res).text();
 if(!products.length||products.some(p=>!staticId(p.id)||!cleanText(p.name)||!Number.isSafeInteger(p.price_halalas)||p.price_halalas<1))throw new Error('Catalog index unavailable');
 for(const p of products){p.name=cleanText(p.name);p.description=cleanText(p.description);}
 return {products,picker:picker.filter(p=>cleanText(p.name))};
}
export function combine(base,override){return {...base,...(override?.name?override:{}),visible:override?.visible??1,archived:Number(override?.archived)||0,managed_photos:Number(override?.managed_photos)||0,original:base};}
