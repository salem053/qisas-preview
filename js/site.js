/* =========================================================
   الصفحة التعريفية (index.html): رسم البطل، ونموذج شريحة العرض،
   وبطاقات القصص من الفهرس العام. لا يُحمَّل هنا محتوى أي قصة.
   الرسوم من نفس أدوات T — بلا أي هيئة بشرية.
   ========================================================= */
(function () {
  'use strict';
  const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const saw = s => String(s).replace(/ﷺ/g, '<span class="saw">ﷺ</span>');
  const put = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
  const keepBottom = svg => svg.replace('xMidYMid slice', 'xMidYMax slice');   // اقتصاص من الأعلى لا الأسفل
  const ICON = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5c.6 4.6 2.9 6.9 7.5 7.5-4.6.6-6.9 2.9-7.5 7.5-.6-4.6-2.9-6.9-7.5-7.5 4.6-.6 6.9-2.9 7.5-7.5Z"/></svg>'
  };

  try {
    /* رابط الحساب في الشريط العلوي */
    const acct = document.getElementById('l-acct');
    if (acct && typeof Auth !== 'undefined' && Auth.user) { acct.textContent = 'مكتبتي'; acct.href = 'app.html#/'; }

    /* البطل: ليل هادئ — قمر ونجوم، وكثبان ونخيل، وبحر حلزوني تطفو فيه سفينة */
    const hero = p => T.sky(p, '#0f2a40', '#e9b46a', '#2b5f73') + T.stars(11, 80, 300) + T.moon(p, 790, 120, 40) +
      T.sparkle(690, 70, .6) + T.sparkle(915, 215, .45) + T.cloud(230, 160, .8, .3, 40) +
      T.dune('M0 400 Q180 350 380 392 T760 380 T1000 372 V600 H0Z', '#b98a55') +
      T.palm(110, 432, .72) + T.palm(178, 444, .52) + T.palm(905, 420, .68, true) +
      T.ark(640, 408, .42) +
      T.waves(458, '#2f7898', 12, 10) + T.waves(515, '#245f7b', 10, 12, 1, true);
    put('hero-art', keepBottom(drawArt(hero, 'hero', '')));

    /* نموذج شريحة من وضع العرض: المشهد الأول من قصة آدم */
    const adam = CATALOG.find(m => m.id === 'adam');
    if (adam) put('mock-art', drawArt(adam.cover, 'mk', ''));

    /* خلفية الدعوة الأخيرة: نجوم وهلال */
    put('cta-art', drawArt(p => T.stars(23, 46, 600) + T.moon(p, 120, 290, 30) + T.sparkle(880, 330, .6), 'cta', ''));

    /* بطاقات القصص من الفهرس */
    const grid = document.getElementById('story-grid');
    if (grid) grid.innerHTML = CATALOG.map(m => {
      const href = m.free ? `app.html#/show/${m.id}/1` : `app.html#/story/${m.id}/1`;
      return `<article class="card${m.free ? '' : ' locked'}" data-theme="${m.id}">
        <a class="thumb" href="${href}" aria-label="${m.free ? 'اعرض' : 'تفاصيل'} قصة ${esc(m.full)}">${drawArt(m.cover, 'c-' + m.id, 'رسم رمزي لقصة ' + m.full)}
          <span class="badge ${m.free ? 'free' : 'sub'}">${m.free ? ICON.star + 'مجانية' : ICON.lock + 'ضمن الاشتراك'}</span>
          ${m.free ? `<span class="play" aria-hidden="true">${ICON.play}</span>` : ''}</a>
        <div class="body"><h3>${saw(m.full)}</h3><p>${m.tag}</p>
          <div class="meta"><span class="pill">${AR(m.scenes)} مشاهد</span><span class="pill">${AR(m.quiz)} أسئلة ختامية</span></div>
          ${m.free ? `<div class="card-acts"><a class="btn" href="${href}">جرّبها الآن</a></div>` : ''}
        </div></article>`;
    }).join('');
  } catch (e) { console.error('تعذّر رسم الصفحة:', e); }
})();
