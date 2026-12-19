
/*v2*/
// روابط الدفع الإلكتروني: ضع رابط ستريم لكل منتج هنا بعد تفعيل الحساب، وبيظهر زر "ادفع الآن" تلقائيا.
const PAY={ /* "شل هيلكس": "https://pay.streampay.sa/..." */ };
const cards=[...document.querySelectorAll('.card')].filter(c=>c.style.display!=='none');
cards.forEach(c=>{
  const t=(c.querySelector('h3')||{}).textContent||'';
  const m=t.match(/بـ\s*([\d,\.]+)\s*ريال/);
  if(m&&!c.dataset.tayOwnerPhotoCount&&c.querySelector('.ord')){const p=document.createElement('div');p.className='price';p.textContent=m[1]+' ريال';c.insertBefore(p,c.querySelector('h3'));}
  const o=c.querySelector('.ord');
  if(o && c.dataset.stock !== 'sold-out'){for(const k in PAY){if(t.includes(k)){const a=document.createElement('a');a.className='btn pay';a.href=PAY[k];a.target='_blank';a.rel='noopener';a.textContent='ادفع الآن';o.appendChild(a);}}}
  c.querySelectorAll('img').forEach(i=>i.loading='lazy');
});
const secs=[...document.querySelectorAll('h2.section')],pills=document.getElementById('pills'),q=document.getElementById('q');
const ownGrid=document.getElementById('s1grid'), ownHeading=document.getElementById('s1'),empty=document.getElementById('empty');
const count=document.getElementById('tay-found'),available=document.getElementById('tay-available'),resetBtn=document.getElementById('tay-reset');
const category=[...document.querySelectorAll('#cats button')],prices=[...document.querySelectorAll('#pcats button')];
const state={section:-1,cat:'all',price:'all'};const sections=[];
function norm(s){return s.normalize('NFKC').toLowerCase().replace(/[٠-٩]/g,function(x){return String(x.charCodeAt(0)-1632)}).replace(/[۰-۹]/g,function(x){return String(x.charCodeAt(0)-1776)}).replace(/[\u0610-\u061a\u064b-\u065f\u0670\u0640]/g,'').replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/(^|[^\p{L}])(?:كيبل|كبل)(?=$|[^\p{L}])/gu,'$1كابل').replace(/[^\p{L}\p{N}]+/gu,' ').trim();}
function groupOf(h){const r=[];let n=h.nextElementSibling;while(n&&n.tagName!=='H2'&&n.tagName!=='FOOTER'){r.push(n);n=n.nextElementSibling;}return r;}
const groups=secs.map(function(s){return groupOf(s)});
const tayCatalogPage=document.documentElement.classList.contains('tay-catalog-page');
const tenCorner=tayCatalogPage&&new URLSearchParams(location.search).get('corner')==='10';
if(tenCorner){
 document.documentElement.classList.add('tay-ten-corner');
 ownHeading.textContent='ركن ابو 10 أو أقل';
 document.getElementById('tay-ten-intro').hidden=false;
 state.price='lo';available.checked=true;
}
if(tayCatalogPage){document.title=tenCorner?'ركن ابو 10 أو أقل | طيحناها':'المنتجات | طيحناها';groups.forEach(function(g,i){if(secs[i]!==ownHeading)g.forEach(function(n){if(n.id!=='empty'&&n.tagName!=='SCRIPT'&&n.tagName!=='STYLE')n.classList.add('tay-catalog-exclude');});});}
const listing=cards.filter(function(c){return !tayCatalogPage||c.parentElement===ownGrid;}).map(function(c){return {card:c,own:c.parentElement===ownGrid,sec:groups.findIndex(function(g){return g.some(function(n){return n.contains(c)})}),words:norm((c.querySelector('h3')?.textContent||'')+' '+[...c.querySelectorAll(':scope>p,.price')].map(function(n){return n.textContent}).join(' '))};});
function expired(c){return !!c.dataset.end&&new Date(c.dataset.end+'T23:59:59+03:00')<new Date();}
function syncButtons(list,predicate){list.forEach(function(b,i){const on=predicate(b,i);b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});}
function apply(){
 const terms=norm(q.value).split(/\s+/).filter(Boolean),ownFacets=state.cat!=='all'||state.price!=='all'||available.checked;
 const narrowed=ownFacets||terms.length>0||state.section>=0;
 if(window.tayShowCatalog&&(ownFacets||terms.length||secs[state.section]===ownHeading))window.tayShowCatalog();
 const totals=secs.map(function(){return 0});let hits=0;
 listing.forEach(function(x){
  const c=x.card,price=Number(c.dataset.price);
  let ok=!expired(c)&&(state.section<0||state.section===x.sec)&&(!ownFacets||x.own)&&terms.every(function(word){return /^\d+$/.test(word)?x.words.split(' ').includes(word):x.words.includes(word);});
  if(ok&&x.own){
   if(state.cat!=='all'&&c.dataset.cat!==state.cat)ok=false;
   if(state.price==='lo'&&!(price>=(tenCorner?.01:1)&&price<=10))ok=false;
   if(state.price==='hi'&&!(price>10&&price<=50))ok=false;
   if(state.price==='hi2'&&!(price>50))ok=false;
   if(available.checked&&(c.dataset.stock||!c.querySelector('.ord a.btn.wa')))ok=false;
  }
  c.hidden=!ok;c.style.display=ok?'':'none';if(ok){c.classList.add('in');hits++;if(x.sec>=0)totals[x.sec]++;}
 });
 secs.forEach(function(s,i){
  const hasListing=listing.some(function(x){return x.sec===i}),show=hasListing?(!narrowed||totals[i]>0||s===ownHeading&&ownFacets):((state.section<0||state.section===i)&&!ownFacets&&(!terms.length||s.id!=='tay-price-tool'));
  s.style.display=show||tayCatalogPage&&s===ownHeading?'':'none';groups[i].forEach(function(g){if(g.id!=='tay-catalog-controls'&&g.tagName!=='SCRIPT'&&g.tagName!=='STYLE')g.style.display=show?'':'none';});
 });
 syncButtons(sections,function(b,i){return i-1===state.section});syncButtons(category,function(b){return b.dataset.cat===state.cat});syncButtons(prices,function(b){return b.dataset.pr===state.price});
 document.body.classList.toggle('tay-single-result',narrowed&&hits===1);
 count.hidden=!narrowed;count.textContent=hits.toLocaleString('ar-SA')+' نتيجة';resetBtn.hidden=!narrowed;
 empty.style.display=!hits&&narrowed?'block':'none';document.getElementById('emptywa').hidden=!q.value.trim();
}
function clearFacets(){state.cat='all';state.price=tenCorner?'lo':'all';available.checked=tenCorner;}
function reset(){state.section=-1;q.value='';clearFacets();apply();}
function selectSection(i){state.section=i;clearFacets();apply();if(i>=0&&secs[i]&&getComputedStyle(secs[i]).display!=='none')secs[i].scrollIntoView({block:'start'});}
function makeSection(label,i){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=function(){selectSection(i);};pills.appendChild(b);sections.push(b);}
makeSection('الكل',-1);secs.forEach(function(s,i){const text=s.textContent.replace(/\(.*?\)/g,'').replace('عرض خاص من صاحب الموقع','منتجاتنا').replace('أكواد خصم وتطبيقات','أكواد خصم').trim();makeSection(text,i);});
function limitToCatalog(){if(state.section!==-1)state.section=secs.indexOf(ownHeading);}
category.forEach(function(b){b.onclick=function(){state.cat=b.dataset.cat;limitToCatalog();apply();}});
prices.forEach(function(b){b.onclick=function(){state.price=b.dataset.pr;limitToCatalog();apply();}});
available.onchange=function(){limitToCatalog();apply();};q.addEventListener('input',apply);resetBtn.onclick=function(){reset();q.focus({preventScroll:true});};
window.tayResetFilters=reset;
apply();
