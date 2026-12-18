(function(){
var groups=[
 {name:'تجهيز الطبخ',items:['oil-sprayer','tay-p-f4537e58fa']},
 {name:'الشاي والحلى',items:['tay-p-ee6021bccd','mero-nougat-caramel-24']},
 {name:'تنظيف المطبخ',items:['tay-p-2fa77848b4','tay-p-9f5fa9dba4']}
];
var waPrefix='https://wa.me/966506037875?text=%D8%A7%D9%84%D8%B3%D9%84%D8%A7%D9%85+%D8%B9%D9%84%D9%8A%D9%83%D9%85%D8%8C+%D8%A3%D8%A8%D8%BA%D9%89+%D8%A3%D8%B7%D9%84%D8%A8+%D9%85%D9%86+%C2%AB%D8%AE%D8%B0%D9%87%D8%A7+%D9%85%D8%B9+%D8%A8%D8%B9%D8%B6%C2%BB%3A%0A';
function el(kind,css,text){var n=document.createElement(kind);if(css)n.className=css;if(text)n.textContent=text;return n;}
function product(root,id){
 var card=root.querySelector('#s1grid > .card#'+id);
 var order=card&&card.querySelector(':scope>.ord .btn.wa[href]');
 if(!card||card.dataset.stock||!order||!waPrefix.startsWith(order.getAttribute('href').split('?')[0]+'?text='))return null;
 var price=card.dataset.price,name=card.querySelector('h3'),img=card.querySelector('img');
 if(!name||!/^\d+(?:\.\d{1,2})?$/.test(price))return null;
 var cents=Math.round(Number(price)*100);
 if(!Number.isSafeInteger(cents)||cents<=0)return null;
 return {name:name.textContent.trim(),cents:cents,img:img&&img.getAttribute('src')};
}
function render(host,id,root){
 host.hidden=true;host.replaceChildren();
 var group=groups.find(function(g){return g.items.includes(id);});
 if(!group)return;
 var items=group.items.map(function(x){return product(root,x);});
 if(items.some(function(x){return !x;}))return;
 var fmt=new Intl.NumberFormat('en-SA',{maximumFractionDigits:2}), list=el('fieldset','tay-bundle-list');
 var ttl=el('h2',null,'خذها مع بعض');ttl.id=host.id+'-title';host.setAttribute('aria-labelledby',ttl.id);
 list.append(el('legend',null,group.name));
 var selections=items.map(function(item){
  var line=el('label','tay-bundle-item'),check=el('input');check.type='checkbox';check.checked=true;
  line.append(check);
  if(item.img){var pic=el('img');pic.src=item.img;pic.alt='';pic.width=44;pic.height=44;line.append(pic);}
  line.append(el('span','tay-bundle-label',item.name),el('span','tay-bundle-price',fmt.format(item.cents/100)+' ريال'));
  list.append(line);return check;
 });
 var footer=el('div','tay-bundle-footer'),sum=el('div','tay-bundle-total'),total=el('strong');
 sum.append(el('span',null,'مجموع المنتجات'),total);total.setAttribute('aria-live','polite');
 var go=el('a','tay-bundle-order','اطلب المختار عبر واتساب');go.target='_blank';go.rel='noopener noreferrer';go.setAttribute('role','link');
 var note=el('p','tay-bundle-note','أسعار المنتجات الحالية، بدون رسوم الاستلام.');
 function update(){
  var picked=items.filter(function(_,i){return selections[i].checked;});
  total.textContent=picked.length?fmt.format(picked.reduce(function(n,x){return n+x.cents;},0)/100)+' ريال':'ما اخترت منتجات';
  if(!picked.length){go.removeAttribute('href');go.setAttribute('aria-disabled','true');return;}
  go.href=waPrefix+encodeURIComponent(picked.map(function(x){return '• '+x.name+' ('+fmt.format(x.cents/100)+' ريال)';}).join('\n'));
  go.removeAttribute('aria-disabled');
 }
 footer.append(sum,go);selections.forEach(function(x){x.addEventListener('change',update);});
 host.append(ttl,el('p','tay-bundle-help','اختر اللي تحتاجه وأرسلها في طلب واحد.'),list,footer,note);update();host.hidden=false;
}
window.tayRenderBundle=function(card){var host=document.getElementById('tay-pd-bundle');if(host)render(host,card.id,document);};
var standalone=document.getElementById('tay-page-bundle');
if(standalone){
 fetch('/products/').then(function(res){if(!res.ok)throw new Error('catalog');return res.text();}).then(function(html){
  var t=document.createElement('template');t.innerHTML=html;render(standalone,standalone.dataset.product,t.content);
 }).catch(function(){});
}
})();
