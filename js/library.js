/* =========================================================
   مكتبة القصص: تسجيل القصص وتحميلها عند الطلب
   - الفهرس (CATALOG) متاح دائمًا للصفحة الرئيسية.
   - محتوى كل قصة في stories/<id>.js، ولا يُحمَّل إلا عند فتحها.
   - كل ملف قصة يستدعي Qisas.register({...}) عند تحميله.
   - لاحقًا (المرحلة ١): القصص غير المجانية تُطلب من الخادم بعد التحقق
     من الاشتراك، ويبقى شكل الدالة load(id) كما هو.
   ========================================================= */
const Qisas = (function () {
  'use strict';
  const loaded = {}, pending = {};
  const meta = id => CATALOG.find(m => m.id === id) || null;

  /* رسم الغلاف = رسم المشهد الأول، ومكانه في الفهرس */
  function cover(id) {
    const m = meta(id);
    if (!m) throw new Error(`لا يوجد غلاف للقصة: ${id}`);
    return m.cover;
  }

  /* يُستدعى من ملف القصة: يدمج المحتوى مع بيانات الفهرس */
  function register(data) {
    const m = meta(data.id);
    if (!m) { console.error('قصة غير موجودة في الفهرس:', data.id); return; }
    const story = Object.assign({ id: m.id, name: m.name, full: m.full, tag: m.tag }, data);
    if (story.scenes.length !== m.scenes || story.quiz.length !== m.quiz)
      console.warn(`عدد المشاهد أو الأسئلة في «${m.id}» لا يطابق الفهرس (${story.scenes.length}/${m.scenes}، ${story.quiz.length}/${m.quiz}).`);
    loaded[m.id] = story;
  }

  /* يحمّل ملف القصة مرة واحدة، ويعيد القصة الكاملة */
  function load(id) {
    if (loaded[id]) return Promise.resolve(loaded[id]);
    if (pending[id]) return pending[id];
    if (!meta(id)) return Promise.reject(new Error(`قصة غير معروفة: ${id}`));
    pending[id] = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `stories/${encodeURIComponent(id)}.js`;
      s.async = true;
      s.onload = () => { delete pending[id]; loaded[id] ? resolve(loaded[id]) : reject(new Error(`ملف القصة «${id}» لم يسجّل محتواه.`)); };
      s.onerror = () => { delete pending[id]; s.remove(); reject(new Error(`تعذّر تحميل القصة «${id}».`)); };
      document.head.appendChild(s);
    });
    return pending[id];
  }

  /* القصة التالية في ترتيب الفهرس (تعود للأولى بعد الأخيرة) */
  function next(id) {
    const i = CATALOG.findIndex(m => m.id === id);
    return CATALOG[(i + 1) % CATALOG.length];
  }

  /* الوصول — مؤقت في المتصفح فقط، وليس حماية:
     القصة المجانية مفتوحة للجميع، والباقي للمشتركين.
     الحماية الحقيقية في المرحلة ١: الخادم لا يرسل ملف القصة إلا لمشترك ساري.
     للمعاينة أثناء التطوير: أضف ?all=1 إلى رابط app.html لفتح كل القصص. */
  const preview = true; // نسخة المعاينة: كل القصص مفتوحة
  const subscribed = () => typeof Auth !== 'undefined' && Auth.isSubscribed();
  function canOpen(id) { const m = meta(id); return !!m && (m.free || subscribed() || preview); }

  return { catalog: CATALOG, meta, cover, register, load, next, canOpen, get: id => loaded[id] || null };
})();
