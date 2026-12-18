(function(){
  var old=new Set(['#tay-p-421bdba295','#tay-product=tay-p-421bdba295','#tay-add=tay-p-421bdba295']);
  function route(){if(old.has(location.hash))location.replace('/#tay-price-tool');}
  route();addEventListener('hashchange',route);
})();
