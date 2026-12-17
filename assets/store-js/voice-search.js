
(function(){
var q=document.getElementById('q'),qmic=document.getElementById('qmic');
if(qmic){var SR2=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!SR2){qmic.style.display='none';}else{qmic.onclick=function(){try{var r2=new SR2();r2.lang='ar-SA';qmic.classList.add('rec');r2.onresult=function(e){q.value=e.results[0][0].transcript;q.dispatchEvent(new Event('input'));};r2.onend=function(){qmic.classList.remove('rec');};r2.onerror=function(){qmic.classList.remove('rec');};r2.start();}catch(err){qmic.classList.remove('rec');}};}}
})();
