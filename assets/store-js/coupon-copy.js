(function(){
  var grid=document.getElementById('tay-coupon-grid');
  if(!grid)return;
  grid.addEventListener('click',async function(event){
    var button=event.target.closest('[data-copy-coupon]');
    if(!button)return;
    var row=button.closest('.tay-coupon-row');
    var code=row.querySelector('code');
    var status=row.querySelector('[role="status"]');
    try{await navigator.clipboard.writeText(code.textContent.trim());status.textContent='تم نسخ الكوبون';}
    catch(_){var range=document.createRange();range.selectNodeContents(code);var selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);status.textContent='انسخ الكود المحدد';}
  });
})();
