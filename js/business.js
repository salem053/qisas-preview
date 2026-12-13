/* =========================================================
   بيانات المتجر — المكان الوحيد الذي تُكتب فيه
   تظهر في الصفحات النظامية والتذييل، ويطلبها نظام التجارة الإلكترونية
   (اسم المتجر، ورقم السجل، ووسيلة التواصل).
   اكتب كل قيمة كما هي في السجل التجاري، ثم احفظ الملف.
   الحقل الفارغ يظهر في الصفحات كعلامة «يُستكمل»، وتعدّه لوحة التحكم ناقصًا.
   ========================================================= */
const BUSINESS = {
  name: '',      // الاسم التجاري كما في السجل
  cr: '',        // رقم السجل التجاري
  city: '',      // المدينة
  email: '',     // بريد التواصل والدعم (مثل support@النطاق)
  vat: '',   // الرقم الضريبي: يبقى فارغًا حتى التسجيل في ضريبة القيمة المضافة، وصفّه يختفي ما دام فارغًا
  mailer: ''     // مزوّد البريد بعد اختياره (Resend أو Brevo)، ويُذكر في سياسة الخصوصية
};

/* الحقول الإلزامية قبل الإطلاق (vat اختياري) */
const BUSINESS_REQUIRED = ['name', 'cr', 'city', 'email', 'mailer'];

(function () {
  const LABEL = { name: 'الاسم التجاري', cr: 'رقم السجل التجاري', city: 'المدينة', email: 'بريد التواصل', vat: 'الرقم الضريبي', mailer: 'مزوّد البريد' };
  /* الأرقام الرسمية (السجل والضريبي) تبقى بالأرقام اللاتينية كما في الوثائق، لأن الصفر العربي «٠» نقطة يصعب عدّها */
  const LTR = ['email', 'cr', 'vat'];
  function fill() {
    document.querySelectorAll('[data-biz]').forEach(el => {
      const k = el.dataset.biz, v = (BUSINESS[k] || '').trim();
      if (v) {
        el.textContent = v;
        el.classList.remove('missing');
        if (LTR.includes(k)) el.dir = 'ltr';
        if (k === 'email' && el.tagName === 'A') el.href = 'mailto:' + v;
      } else {
        el.removeAttribute('dir');
        el.textContent = 'يُستكمل: ' + (LABEL[k] || k);
        el.classList.add('missing');
        if (el.tagName === 'A') el.removeAttribute('href');
      }
    });
    /* صفوف اختيارية تختفي إذا كانت قيمتها فارغة (مثل الرقم الضريبي) */
    document.querySelectorAll('[data-biz-row]').forEach(el => { el.hidden = !(BUSINESS[el.dataset.bizRow] || '').trim(); });
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill); else fill();
  }
})();
