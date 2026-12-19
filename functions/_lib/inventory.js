import { categories, escapeHTML as e, priceText, validId } from './catalog.js';

const stockLabels = {'coming-soon':'قريب', 'sold-out':'نفد', '':'متاح للطلب'};
const clean = text => text.replace(/\s+/g, ' ').trim();

async function staticCatalog(request, env) {
  const asset = await env.ASSETS.fetch(new URL('/', request.url));
  if (!asset.ok || !asset.headers.get('Content-Type')?.includes('text/html')) throw new Error('Catalog asset unavailable');
  const products = [], picker = [];
  const consumer = new HTMLRewriter()
    .on('#s1grid > .card[id][data-price]', { element(el) {
      products.push({ name:'', price:el.getAttribute('data-price'), category:el.getAttribute('data-cat'), stock:el.getAttribute('data-stock') || '' });
    } })
    .on('#s1grid > .card[id][data-price] > h3', { text(chunk) { products.at(-1).name += chunk.text; } })
    .on('#pkprods > .pkchip', { element() { picker.push({ name:'' }); }, text(chunk) { picker.at(-1).name += chunk.text; } });
  await consumer.transform(asset).text();
  if (!products.length || products.some(p => !clean(p.name) || !/^\d+(?:\.\d{1,2})?$/.test(p.price))) throw new Error('Catalog index unavailable');
  return { products, picker:picker.filter(p => clean(p.name)) };
}

function row(p, state, price, description='') {
  return `<li><div class="inventory-item"><strong>${e(clean(p.name))}</strong><span class="inventory-meta"><span>${e(categories[p.category] || 'المتجر')}</span><span>${e(state)}</span>${price===null?'':`<bdi>${e(price)} ريال</bdi>`}</span>${description?`<details><summary>الوصف المحفوظ</summary><p>${e(description)}</p></details>`:''} ${validId(p.id)?`<a class="link-button inventory-edit" href="/admin/edit/${p.id}" aria-label="تعديل ${e(clean(p.name))}">تعديل</a>`:''}</div></li>`;
}

function section(id, title, rows, empty, open=false) {
  return `<section id="${id}" class="card secondary inventory-section"><details${open?' open':''}><summary><h2>${title} <bdi>${rows.length}</bdi></h2></summary>${rows.length?`<ul>${rows.join('')}</ul>`:`<p>${empty}</p>`}</details></section>`;
}

export async function inventoryView(request, env) {
  const [{products, picker}, {results}] = await Promise.all([
    staticCatalog(request, env),
    env.CATALOG_DB.prepare('SELECT id,name,category,price_halalas,description,visible FROM owner_products ORDER BY published_at DESC, id DESC').all()
  ]);
  const published = results.filter(p => p.visible === 1);
  const retained = results.filter(p => p.visible === 0);
  return `<section class="card inventory-intro"><p class="eyebrow">خاص بصاحب المتجر</p><h1>سجل المنتجات</h1><p>هنا تشوف الموجود في المتجر والمحفوظ بعيد عن الزوار. تقدر تضيف منتج جديد أو تعدّل المنتجات اللي أضفتها من لوحة الإدارة. المنتجات الأصلية تظهر هنا للعرض.</p><nav class="buttons" aria-label="أقسام سجل المنتجات"><a class="primary editor-action" href="/admin/products">أضف منتج</a><a class="link-button" href="/admin/products#owner-products">منتجات أضفتها</a><a class="link-button" href="#retained-records">المحفوظة</a><a class="link-button" href="#store-records">المتجر</a></nav></section>${section('retained-records','المحفوظة وغير الظاهرة للزوار',retained.map(p => row(p,'مخفي',priceText(p.price_halalas),p.description)),'ما فيه منتجات مخفية محفوظة هنا.',true)}${section('store-records','ظاهرة للزوار',[...published.map(p => row(p,'متاح للطلب',priceText(p.price_halalas))),...products.map(p => row(p,stockLabels[p.stock] || 'ظاهر في المتجر',p.price))],'ما فيه منتجات معروضة.',true)}${section('picker-records','العميل يختار السعر',picker.map(p => row(p,'بدون سعر ثابت',null)),'ما فيه منتجات ضمن اختيار السعر.')}`;
}
