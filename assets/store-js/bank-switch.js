
document.addEventListener('click',function(e){
var b=e.target.closest?e.target.closest('.bkb'):null;if(!b)return;
var wasOn=b.classList.contains('on');
document.querySelectorAll('.bkb').forEach(function(x){x.classList.toggle('on',!wasOn&&x===b);});
document.querySelectorAll('.bankbox .bk').forEach(function(k){k.hidden=wasOn||k.getAttribute('data-bk')!==b.getAttribute('data-bk');});
});
