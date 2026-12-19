export const categories = Object.freeze({elec:'إلكترونيات', acc:'إكسسوارات وساعات', cloth:'ملابس', car:'السيارة', kitchen:'مطبخ', clean:'تنظيف ومنزل', care:'عناية شخصية', tools:'أدوات'});
export const validId = id => /^owner-[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id);
export const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export const priceText = n => new Intl.NumberFormat('en-US', {maximumFractionDigits:2,useGrouping:false}).format(n / 100);
const productPath = id => '/#tay-product=' + encodeURIComponent(id);
export const storefrontPath = productPath;
const publicOrigin = 'https://tayhnaha.pages.dev';
export function originFor(env) { return env.CATALOG_TEST_ORIGIN || publicOrigin; }
export function card(p) {
  const name = escapeHTML(p.name), price = priceText(p.price_halalas);
  const wa = encodeURIComponent('السلام عليكم، أبغى أطلب ' + p.name);
  return `<div class="card" data-price="${price}" data-cat="${escapeHTML(p.category)}" id="${escapeHTML(p.id)}" data-tay-owner-photo-count="${p.photo_count}"><img src="/product-media/${escapeHTML(p.id)}/1" alt="${name}" loading="lazy" decoding="async"><div class="chips"><span class="chip">${escapeHTML(categories[p.category] || 'أخرى')}</span></div><h3>${name}</h3><div class="price">${price} ريال</div><p>${escapeHTML(p.description)}</p><div class="ord"><a class="btn wa" href="https://wa.me/966506037875?text=${wa}" target="_blank" rel="noopener">اطلب عبر واتساب</a></div></div>`;
}
export async function storefront(context) {
  const base = await context.next();
  if (context.request.method !== 'GET' || !context.env.CATALOG_DB || base.status !== 200 || !base.headers.get('content-type')?.includes('text/html')) return base;
  try {
    const {results} = await context.env.CATALOG_DB.prepare('SELECT id,name,category,price_halalas,description,photo_count FROM owner_products WHERE visible=1 ORDER BY published_at DESC, id DESC').all();
    if (!results.length) return base;
    const headers = new Headers(base.headers);
    headers.delete('etag'); headers.delete('content-length'); headers.set('cache-control','no-cache');
    return new HTMLRewriter().on('#s1grid', {element(el){ el.prepend(results.map(card).join(''), {html:true}); }}).transform(new Response(base.body,{status:200,headers}));
  } catch (error) { console.error('Owner catalog read failed',error.name); return base; }
}
