/* =========================================================
   الصفحات النظامية: رابط الحساب، وتنبيه المسودة (على جهاز التطوير فقط)،
   وإبراز القسم الحالي في الفهرس الجانبي.
   ========================================================= */
(function () {
  const hasAuth = typeof Auth !== 'undefined';

  /* رابط الحساب في الشريط العلوي */
  const acct = document.getElementById('l-acct');
  if (acct && hasAuth && Auth.user) { acct.textContent = 'مكتبتي'; acct.href = 'app.html#/'; }

  /* مسودة: لا تظهر إلا على localhost أو ‎.test */
  const head = document.querySelector('.lg-head');
  if (head && hasAuth && Auth.testMode) {
    const d = document.createElement('p');
    d.className = 'lg-draft';
    d.setAttribute('role', 'note');
    d.innerHTML = '<b>مسودة تحتاج مراجعة مختص قانوني قبل النشر.</b> هذا التنبيه يظهر على جهازك فقط. ' +
      'وبيانات المتجر (الاسم والسجل والبريد) تُكتب مرة واحدة في <code>js/business.js</code>، فتختفي علامات «يُستكمل».';
    head.prepend(d);
  }

  /* الفهرس: إبراز القسم الظاهر */
  const links = [...document.querySelectorAll('.lg-toc a[href^="#"]')];
  if (!links.length || !('IntersectionObserver' in window)) return;
  const byId = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  const seen = new Set();
  const io = new IntersectionObserver(es => {
    es.forEach(e => e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id));
    const first = [...byId.keys()].find(id => seen.has(id));
    if (first) links.forEach(a => a.classList.toggle('on', a === byId.get(first)));
  }, { rootMargin: '-80px 0px -55% 0px' });
  byId.forEach((a, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
})();
