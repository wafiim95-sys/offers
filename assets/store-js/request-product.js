
(function(){
var inp=document.getElementById('askq'),mic=document.getElementById('askmic'),ans=document.getElementById('askans');
if(!inp)return;
var lastKey='',timer=null;
function autoSend(){
var t=inp.value.trim();
if(t.length<4)return;
var key=t;
if(key===lastKey)return;
lastKey=key;
fetch('https://formsubmit.co/ajax/wafiim95@gmail.com',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({_subject:'طلب توفير منتج - طيحناها',message:'العميل يطلب توفير: '+t})}).then(function(){if(ans){ans.hidden=false;ans.textContent='✅ وصلنا طلبك.';}}).catch(function(){lastKey='';});
}
function queue(){clearTimeout(timer);timer=setTimeout(autoSend,2200);}
inp.addEventListener('input',queue);
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(mic){if(!SR){mic.style.display='none';}else{mic.onclick=function(){try{var r=new SR();r.lang='ar-SA';mic.textContent='🔴';r.onresult=function(e){inp.value=e.results[0][0].transcript;inp.dispatchEvent(new Event('input'));};r.onend=function(){mic.textContent='🎙';};r.onerror=function(){mic.textContent='🎙';};r.start();}catch(err){mic.textContent='🎙';}};}}
})();
