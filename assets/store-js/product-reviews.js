(function () {
  'use strict';
  // Public first-party entries are added only after matching a delivered order
  // and obtaining the buyer's permission to publish the text. No order IDs here.
  const buyers = Object.freeze({});
  const summaries = Object.freeze({
    'philips-s1151-00': {model: 'S1151/00', text: 'أشاد بعض المشترين بسهولة الاستعمال والتنظيف وبالسعر مقابل الأداء. واختلفت التجارب في مدى نعومة الحلاقة: بعضهم وجدها مريحة، وآخرون اضطروا يمررون الماكينة أكثر من مرة، خصوصًا مع اللحية الكثيفة، أو ذكروا تهيّجًا مع الحلاقة الجافة.'},
    'tay-coming-philips-bg3480-15': {model: 'BG3480/15', text: 'مدح عدد من المشترين سهولة استخدام الماكينة وأداءها في تشذيب شعر الجسم. وفي المقابل، وصف أحدهم صوتها بأنه مرتفع، وذكر آخر أن جهازه لم يعمل أو يشحن عند الاستلام.'},
    'philips-bg1024-16': {model: 'BG1024/16', text: 'أشاد بعض المشترين بسهولة الإمساك بالماكينة ودقة التشذيب، وأعجبهم عمر البطارية في تجربتهم. وذكر أحدهم أن مشط التشذيب تكسّر بعدما وضعه في الحقيبة.'}
  });
  function element(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }
  function render(root, productId, title) {
    if (!root || !productId) return;
    root.replaceChildren();
    const firstParty = document.createElement('section');
    firstParty.setAttribute('aria-label', 'تجارب عملاء طيحناها');
    firstParty.append(element('h2', 'تجارب عملاء طيحناها'));
    const reviews = Object.hasOwn(buyers, productId) ? buyers[productId] : [];
    if (reviews.length) {
      const list = document.createElement('ul');
      for (const review of reviews) list.append(element('li', review));
      firstParty.append(list);
    } else {
      firstParty.append(element('p', 'ما فيه تقييمات منشورة من عملاء طيحناها لهذا المنتج حتى الآن.'));
    }
    root.append(firstParty);
    const summary = Object.hasOwn(summaries, productId) && summaries[productId];
    if (summary && String(title || '').toUpperCase().includes(summary.model)) {
      const otherStores = document.createElement('section');
      otherStores.setAttribute('aria-label', 'ملخص تقييمات من متاجر أخرى');
      otherStores.append(element('h2', 'ملخص تقييمات من متاجر أخرى'), element('p', summary.text));
      root.append(otherStores);
    }
  }
  window.tayRenderReviews = render;
  document.querySelectorAll('.tay-product-reviews[data-product-id]').forEach(root => render(root, root.dataset.productId));
})();
