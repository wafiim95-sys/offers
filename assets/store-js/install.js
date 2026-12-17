
(function(){
var deferredPrompt=null;
var ib=document.getElementById('installbox');
var ibtext=document.getElementById('ibtext');
var ibbtn=document.getElementById('ibbtn');
var fab=null;
function tayIbLift(){ib.style.bottom=(fab&&fab.classList.contains('on'))?'146px':'';}
window.addEventListener('load',function(){fab=document.getElementById('cartfab');if(fab){new MutationObserver(tayIbLift).observe(fab,{attributes:true,attributeFilter:['class']});tayIbLift();}});
function isIOS(){return /iphone|ipad|ipod/i.test(navigator.userAgent);}
function inStandalone(){return (window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||navigator.standalone;}
function show(ios){
 if(inStandalone())return;
 ib.style.display='flex';
 if(ios){ibtext.textContent='للتثبيت على جهازك: اضغط زر المشاركة في سفاري ثم «إضافة إلى الشاشة الرئيسية».';ibbtn.style.display='none';ib.classList.add('ios');}
}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferredPrompt=e;show(false);});
if(isIOS()){setTimeout(function(){show(true);},4000);}
ibbtn.addEventListener('click',function(){
 if(!deferredPrompt)return;
 deferredPrompt.prompt();
 deferredPrompt.userChoice.finally(function(){ib.style.display='none';deferredPrompt=null;});
});
document.getElementById('ibx').addEventListener('click',function(){ib.style.display='none';});
window.addEventListener('appinstalled',function(){ib.style.display='none';});
if('serviceWorker' in navigator){navigator.serviceWorker.register('/sw.js').catch(function(){});}
})();
