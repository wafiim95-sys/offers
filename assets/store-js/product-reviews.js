(function () {
  'use strict';
  // Public first-party entries are added only after matching a delivered order
  // and obtaining the buyer's permission to publish the text. No order IDs here.
  const buyers = Object.freeze({});
  const summaries = Object.freeze({
    'philips-s1151-00': {model: 'S1151/00', text: 'أشاد بعض المشترين بسهولة الاستعمال والتنظيف وبالسعر مقابل الأداء. واختلفت التجارب في مدى نعومة الحلاقة: بعضهم وجدها مريحة، وآخرون اضطروا يمررون الماكينة أكثر من مرة، خصوصًا مع اللحية الكثيفة، أو ذكروا تهيّجًا مع الحلاقة الجافة.'},
    'tay-coming-philips-bg3480-15': {model: 'BG3480/15', text: 'مدح عدد من المشترين سهولة استخدام الماكينة وأداءها في تشذيب شعر الجسم. وفي المقابل، وصف أحدهم صوتها بأنه مرتفع، وذكر آخر أن جهازه لم يعمل أو يشحن عند الاستلام.'},
    'philips-bg1024-16': {model: 'BG1024/16', text: 'أشاد بعض المشترين بسهولة الإمساك بالماكينة ودقة التشذيب، وأعجبهم عمر البطارية في تجربتهم. وذكر أحدهم أن مشط التشذيب تكسّر بعدما وضعه في الحقيبة.'},
    'tay-p-62a18ff4e7': {match: ['كومفورت', '1.4', 'مسك', 'كراميل'], text: 'أعجب عدة مشترين بثبات رائحة المسك والكراميل على الملابس بعد الغسيل، وذكر بعضهم أن كمية قليلة كفتهم. وذكر مشترٍ آخر أن الرائحة ما ناسبت ذوقه.'},
    'amzn-b0h8sw5q5l': {model: 'موزع زيوت عطرية خشبي لفتحة تكييف السيارة', text: 'ذكر أحد المشترين أن شكل الموزّع أعجبه، لكن القطعة المثبّتة بالمغناطيس كانت تسقط عند المرور فوق المطبات، وأن الزيت انسكب عندما سقطت.'},
    'amzn-b0gy44mf1k': {model: 'طقم أدوات إصلاح ثقوب الإطارات للسيارة والدراجة النارية', text: 'ذكر أحد المشترين أن إحدى الأدوات انثنت أثناء محاولته إدخالها في الإطار. ما ظهر لنا سوى تجربة مكتوبة واحدة لهذا الطقم.'},
    'amzn-b0hg476d91': {model: 'حامل صابون سيليكون رمادي بتصريف ذاتي', text: 'ذكر أحد المشترين أن للحامل رائحة لم تعجبه، وأنه بدا ثقيلًا مقارنة بحجمه. هذا وصف لتجربة فردية.'},
    "tay-choice-974973104": {"match": ["مصباح ليلي صغير", "USB"], "text": "أعجب عدد من المشترين بصغر المصباح، ووجد بعضهم أن إضاءته قوية بالنسبة لحجمه. وذكر مشترٍ أن إضاءته خافتة، وآخرون قالوا إنه أصغر مما توقعوا."},
    "tay-choice-1254092089": {"match": ["قفازات شتوية", "شاشات اللمس"], "text": "ذكر مشترٍ أن القفازات كانت أكبر مما توقع. ما ظهر لنا سوى تجربة مكتوبة واحدة لهذا المنتج."},
    "tay-choice-1135513665": {"model": "YS-R418", "text": "وصف بعض المشترين القلادة بأنها تشبه الصورة، ووجدها أحدهم مناسبة للبس اليومي. إحدى المشاركات أعجبت بشكلها لكنها قالت إنها لم تلبسها بعد."},
    "tay-choice-1180515343": {"match": ["مجوهرات بالزركون", "خاتم وقلادة وأقراط"], "text": "مدح مشترون شكل الطقم ولمعته، وقال بعضهم إن القطع تشبه الصور. واختلفت الآراء بشأن الخامة واللمعة، وذكر مشترٍ أن طقمه وصل ناقصًا."},
    "tay-p-6a6cc1a940": {"match": ["جهاز تشغيل السيارة 4 في 1", "INABYTE"], "text": "ذكر مشترٍ أنه جرّبه لتشغيل السيارة بنجاح، وأعجب آخرون بسهولة حمله. وفي المقابل، اشتكى بعض المشترين من بطء النفخ أو نفاد شحن البطارية بسرعة، وذكر بعضهم أن الجهاز سخن أثناء النفخ."},
    "motion-sensor-lamp": {"match": ["مصباح LED مغناطيسي", "20 سم"], "text": "أعجب بعض المشترين بالإضاءة وسهولة التركيب، وأشاد أحدهم بمستشعر الحركة. واختلفت الآراء حول قوة الإضاءة، وذكر بعضهم أن المصباح أصغر مما توقعوا أو أن البطارية احتاجت للشحن أسرع مما أرادوا."},
    "tay-p-eac556d65f": {"match": ["240 واط", "مع حامل"], "text": "أعجب بعض المشترين بمتانة الكابل وسرعة الشحن في تجربتهم. وذكر آخرون أن الشحن كان بطيئًا أو أن الكابل توقف عن العمل بعد فترة قصيرة."},
    "tay-p-72e8ab61f6": {"match": ["NAVIFORCE", "بحزام جلدي"], "text": "أعجب عدد من المشترين بتصميم الساعة، ووجد بعضهم أن جودتها مناسبة لسعرها. ونبّه أحد المشترين إلى أن وجهها قد يبدو كبيرًا على المعصم النحيل."},
    "tay-p-d15e8a3591": {"match": ["مقياس التأكسج", "FIREURUS"], "text": "وصف بعض المشترين الجهاز بأنه صغير وسهل الاستخدام. وذكر أحدهم أن جهازه وصل من دون بطاريات."},
    "tay-p-4f13913958": {"match": ["فأرة لاسلكية", "بلوتوث بوضعين"], "text": "أعجب بعض المشترين بالفأرة، ونبّه أحدهم إلى أنها تعمل ببطارية AA وليست قابلة للشحن."},
    "blue-teardrop-set": {"match": ["طقم قلادة وأقراط", "دمعة أزرق"], "text": "أعجب عدد من المشترين باللون الأزرق وشكل الطقم، وقال بعضهم إنه يشبه الصور. وذكر بعضهم أنه خفيف ومناسب للبس أو للإهداء."},
    "tay-p-908d5de3b6": {"match": ["كابل سامسونج", "1.8 متر"], "text": "أشاد بعض المشترين بطول الكابل وسرعة الشحن في تجربتهم. ولم يكن بعضهم متأكدًا إن كان الكابل الذي استلمه من سامسونج."},
    "tay-p-d6d3926a28": {"match": ["ساعة رياضية رقمية", "LED"], "text": "أعجب بعض المشترين بشكل الساعة الرياضي، ووجد بعضهم أنها مناسبة للسعر. وذكر آخرون أنها كبيرة على المعصم أو أن الشاشة باهتة في ضوء النهار."},
    "tay-coming-don-musk-6ml": {"match": ["عطر دون", "المسك", "6 مل"], "text": "وصف عدد من المشترين رائحة العطر بأنها قريبة من رائحة الصابون أو البودرة. وأشاد بعضهم بثباتها، بينما ذكر مشترٍ أنها ما دامت عنده بالقدر الذي توقعه، ووجدها آخر قوية."},
    "tay-coming-alsaif-vetro-pan-16cm": {"match": ["مقلاة السيف", "VETRO", "16 سم"], "text": "مدح بعض المشترين متانة المقلاة ووجدوها عملية للكميات الصغيرة. وقال آخرون إنها أصغر مما توقعوا، وذكر بعضهم أنها لم تثبت جيدًا على الموقد بسبب شكل القاعدة أو ثقل المقبض."},
    "tay-coming-dove-white-blue-75g": {"match": ["صابونة دوف البيضاء", "الأزرق", "75 جم"], "text": "أعجبت بعض المشترين رائحة الصابونة، ووصفوها بأنها لطيفة. وذكر عدد منهم أن قالب الـ75 جم أصغر مما توقعوا."},
    "owner-98a3d18b-c5c8-451d-b09b-6d5a9351c1f2": {"match": ["قفازات بلاستيكية شفافة", "100 حبة"], "text": "ذكر بعض المشترين أن القفازات تفي بالغرض، ووجد أحدهم أن سعرها مناسب. التعليقات المكتوبة عن هذا المنتج قليلة."}
  });
  function element(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }
  function render(root, productId, title, description) {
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
    const titleText = String(title || '').toUpperCase();
    const productText = titleText + ' ' + String(description || '').toUpperCase();
    if (summary && (summary.match ? summary.match.every(part => productText.includes(part)) : titleText.includes(summary.model))) {
      const otherStores = document.createElement('section');
      otherStores.setAttribute('aria-label', 'ملخص تقييمات من متاجر أخرى');
      otherStores.append(element('h2', 'ملخص تقييمات من متاجر أخرى'), element('p', summary.text));
      root.append(otherStores);
    }
  }
  window.tayRenderReviews = render;
  document.querySelectorAll('.tay-product-reviews[data-product-id]').forEach(root => {
    const details = root.parentElement.querySelector('h1');
    render(root, root.dataset.productId, details && details.textContent, details && details.parentElement.textContent);
  });
})();
