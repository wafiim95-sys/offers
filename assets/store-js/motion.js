
(function(){
try{
var prm=window.matchMedia&&matchMedia('(prefers-reduced-motion: no-preference)');
if(!prm||!prm.matches)return;
document.documentElement.classList.add('tay-motion');
var h1=document.querySelector('.hero h1');
if(h1&&!h1.dataset.taySplit){
  h1.dataset.taySplit='1';
  var nodes=[].slice.call(h1.childNodes),d=0;
  h1.textContent='';
  nodes.forEach(function(n){
    var words=(n.textContent||'').split(/(\s+)/);
    words.forEach(function(w){
      if(!w)return;
      if(/^\s+$/.test(w)){h1.appendChild(document.createTextNode(w));return;}
      var s=document.createElement('span');s.className='tay-w';s.style.setProperty('--tay-wd',(d+=95)+'ms');
      if(n.nodeType===1){var c=n.cloneNode(false);c.textContent=w;s.appendChild(c);}else{s.textContent=w;}
      h1.appendChild(s);
    });
  });
}
var fab=document.getElementById('cartfab'),cnt=document.getElementById('cartcnt');
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('.btn.cart');
  if(!b)return;
  setTimeout(function(){
    if(fab){fab.classList.remove('tay-fab-pop');void fab.offsetWidth;fab.classList.add('tay-fab-pop');}
    if(cnt){cnt.classList.remove('tay-cnt-pop');void cnt.offsetWidth;cnt.classList.add('tay-cnt-pop');}
  },120);
});
document.addEventListener('click',function(e){
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  var a=e.target.closest&&e.target.closest('a[href]');
  if(!a||a.target||a.hasAttribute('download'))return;
  var href=a.getAttribute('href');
  if(!href||href[0]==='#')return;
  var u;
  try{u=new URL(href,location.href);}catch(_){return;}
  if(u.origin!==location.origin)return;
  if(u.pathname===location.pathname&&u.hash)return;
  if(a.matches('.tay-home-browse,.tay-catalog-back'))return;
  e.preventDefault();
  document.documentElement.classList.add('tay-leaving');
  setTimeout(function(){location.href=u.href;},165);
});
}catch(_){}
})();
