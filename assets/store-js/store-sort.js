
(() => {
  const grid = document.getElementById('s1grid');
  if (!grid) return;
  const price = card => {
    const data = card.dataset.price;
    const value = data && data.trim() ? Number(data) : NaN;
    return Number.isFinite(value) && value >= 0 ? value : Number.POSITIVE_INFINITY;
  };
  const out = card => card.dataset.stock === 'sold-out' ? 2 : card.dataset.stock === 'coming-soon' ? 1 : 0;
  const products = [...grid.children].filter(card => card.classList.contains('card'));
  // Saudi marketplace evidence shortlist; all other cards keep their existing relative order.
  const demandKeys = ["philips-bg1024-16", "بخاخ زيت للطبخ 2 في 1 (رش وصب)", "كابل Type-C شحن سريع 240 واط مع حامل", "كابل سامسونج Type-C أصلي 1.8 متر", "كيبل Type-C إلى Type-C (60 واط)", "قطاعة خضار وفواكه متعددة", "طقم عناية بالأظافر 10 في 1", "طقم مانيكير ستانلس ستيل", "حامل ثلاثي القوائم للجوال", "إسفنج تنظيف مطبخ (15 حبة)", "هرّاسة ثوم يدوية بوعاء شفاف", "ممسحة دوارة مع جردل عصر"];
  const demand = new Map(demandKeys.map((key, index) => [key, index]));
  const rank = card => out(card) ? demandKeys.length : (demand.get(card.id) ?? demand.get(card.querySelector('h3')?.textContent.trim()) ?? demandKeys.length);
  products.sort((a,b) => out(a) - out(b) || rank(a) - rank(b) || price(a) - price(b));
  grid.append(...products);
})();
