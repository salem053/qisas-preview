/* =========================================================
   الحساب — طبقة واحدة يتبدّل ما تحتها دون تغيير بقية الموقع:
   - الآن: «وضع التجربة» بحسابات تجريبية جاهزة، بلا كلمات مرور.
     يعمل فقط على جهاز التطوير (localhost أو ‎.test)، ولا يظهر في الموقع المنشور.
   - المرحلة ١: Supabase (رمز دخول يصل إلى البريد) بنفس الدوال.
   الجلسة تُحفظ في المتصفح (localStorage) لراحة التجربة فقط.
   ========================================================= */
const Auth = (function () {
  'use strict';
  const KEY = 'qisas-test-session';
  const host = (typeof location !== 'undefined' && location.hostname) || '';
  const TEST_MODE = /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(host) || /\.(localhost|test)$/.test(host);

  const day = 864e5, iso = t => new Date(t).toISOString().slice(0, 10);
  const now = Date.now(), start = now - 11 * day;
  const plan = { status: 'active', start: iso(start), end: iso(start + 365 * day), price: 49, receipts: [{ id: 'test-0001', date: iso(start), amount: 49, method: 'مدى (تجريبي)' }] };

  /* حسابات التجربة (لا كلمات مرور ولا بيانات حقيقية) */
  const TEST_USERS = {
    subscriber: { id: 'test-subscriber', name: 'مشترك تجريبي', email: 'subscriber@qisas.test', role: 'user', kind: 'أسرة', plan },
    free: { id: 'test-free', name: 'زائر تجريبي بلا اشتراك', email: 'free@qisas.test', role: 'user', kind: 'أسرة', plan: null },
    admin: { id: 'test-admin', name: 'المدير (تجريبي)', email: 'admin@qisas.test', role: 'admin', kind: 'إدارة', plan }
  };

  let user = null;
  try { const k = JSON.parse(localStorage.getItem(KEY) || 'null'); if (TEST_MODE && TEST_USERS[k]) user = TEST_USERS[k]; } catch (e) { }

  const listeners = [];
  function set(key) {
    user = key ? TEST_USERS[key] : null;
    try { key ? localStorage.setItem(KEY, JSON.stringify(key)) : localStorage.removeItem(KEY); } catch (e) { }
    listeners.forEach(f => { try { f(user); } catch (e) { console.error(e); } });
  }

  return {
    testMode: TEST_MODE,
    testUsers: TEST_MODE ? TEST_USERS : {},
    get user() { return user; },
    isSubscribed() { return !!(user && user.plan && user.plan.status === 'active' && new Date(user.plan.end) > new Date()); },
    isAdmin() { return !!(user && user.role === 'admin'); },
    signInTest(key) { if (!TEST_MODE || !TEST_USERS[key]) return false; set(key); return true; },
    signOut() { set(null); },
    onChange(f) { listeners.push(f); }
  };
})();
