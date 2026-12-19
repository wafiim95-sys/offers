import {categories,escapeHTML as e,priceText,validId} from './catalog.js';
import {staticCatalog,combine,savedProductsSQL} from './static-products.js';
const stockLabels={'coming-soon':'قريب','sold-out':'نفد','':'متاح للطلب'};
export function productControls(p){
 const a=(route,text,action='',label=text)=>`<a class="link-button ${action}" href="/admin/${route}/${p.id}" aria-label="${e(label)} ${e(p.name)}">${text}</a>`;
 if(p.archived)return `<div class="buttons item-actions">${a('confirm-restore','استرجاع','','استرجاع')}</div>`;
 return `<div class="buttons item-actions">${a('edit',p.picker?'تغيير الصورة':'تعديل البيانات والصور','','تعديل')}${p.visible?a('confirm-hide','إخفاء'):a('confirm-show','إظهار')}${a('confirm-delete','حذف','remove-action')}</div>`;
}
function row(p,state,price,description=''){
 return `<li><div class="inventory-item"><strong>${e(p.name)}</strong><span class="inventory-meta"><span>${e(categories[p.category]||(p.picker?'العميل يختار السعر':'المتجر'))}</span><span>${e(state)}</span>${price===null?'':`<bdi>${e(price)} ريال</bdi>`}</span>${description?`<details><summary>الوصف المحفوظ</summary><p>${e(description)}</p></details>`:''}${productControls(p)}</div></li>`;
}
function section(id,title,rows,empty,open=false){return `<section id="${id}" class="card secondary inventory-section"><details${open?' open':''}><summary><h2>${title} <bdi>${rows.length}</bdi></h2></summary>${rows.length?`<ul>${rows.join('')}</ul>`:`<p>${empty}</p>`}</details></section>`;}
export async function inventoryView(request,env){
 const [{products,picker},{results}]=await Promise.all([staticCatalog(request,env),env.CATALOG_DB.prepare(savedProductsSQL+' ORDER BY p.published_at DESC,p.id DESC').all()]);
 const saved=new Map(results.map(p=>[p.id,p])),main=[...results.filter(p=>validId(p.id)),...products.map(p=>combine(p,saved.get(p.id)))],picks=picker.map(p=>combine(p,saved.get(p.id))),all=[...main,...picks];
 const cost=p=>p.picker?null:priceText(p.price_halalas),state=p=>stockLabels[p.stock||'']||'ظاهر في المتجر';
 return `<section class="card inventory-intro"><p class="eyebrow">خاص بصاحب المتجر</p><h1>سجل المنتجات</h1><p>عدّل بيانات المنتجات وصورها هنا. الإخفاء يبقي المنتج في سجلك، والحذف ينقله إلى المحذوفات ويمكنك استرجاعه.</p><nav class="buttons" aria-label="أقسام سجل المنتجات"><a class="primary editor-action" href="/admin/products">أضف منتج</a><a class="link-button" href="#store-records">المتجر</a><a class="link-button" href="#retained-records">المخفية</a><a class="link-button" href="#picker-records">العميل يختار السعر</a><a class="link-button" href="#archived-records">المحذوفات</a></nav></section>${section('store-records','ظاهرة للزوار',main.filter(p=>p.visible&&!p.archived).map(p=>row(p,state(p),cost(p))),'ما فيه منتجات معروضة.',true)}${section('retained-records','المخفية عن الزوار',all.filter(p=>!p.visible&&!p.archived).map(p=>row(p,'مخفي',cost(p),p.description)),'ما فيه منتجات مخفية.',true)}${section('picker-records','العميل يختار السعر',picks.filter(p=>p.visible&&!p.archived).map(p=>row(p,'بدون سعر ثابت',null)),'ما فيه منتجات ظاهرة ضمن اختيار السعر.')}${section('archived-records','المحذوفات',all.filter(p=>p.archived).map(p=>row(p,'محذوف من المتجر',cost(p),p.description)),'ما فيه منتجات محذوفة.',true)}`;
}
