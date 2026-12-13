/* =========================================================
   التطبيق: التوجيه، العرض، التفاعل، الصوت
   ========================================================= */
(function () {
  'use strict';

  const SURAH = { 2: 'البقرة', 3: 'آل عمران', 4: 'النساء', 5: 'المائدة', 7: 'الأعراف', 9: 'التوبة', 10: 'يونس', 11: 'هود', 15: 'الحجر', 17: 'الإسراء', 19: 'مريم', 20: 'طه', 21: 'الأنبياء', 23: 'المؤمنون', 26: 'الشعراء', 28: 'القصص', 29: 'العنكبوت', 38: 'ص', 43: 'الزخرف', 54: 'القمر', 59: 'الحشر', 61: 'الصف', 68: 'القلم', 71: 'نوح', 96: 'العلق' };
  const BOOK = { bukhari: 'صحيح البخاري', muslim: 'صحيح مسلم' };
  const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const refLabel = r => r[0] === 'q' ? `سورة ${SURAH[r[1]]}: ${AR(r[2])}` : `${BOOK[r[1]]} (${AR(String(r[2]).replace(/[a-z]/g, ''))})`;
  const refUrl = r => r[0] === 'q' ? `https://quran.com/${r[1]}/${r[2]}` : `https://sunnah.com/${r[1]}:${r[2]}`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- أيقونات (على نمط SF Symbols) ---------- */
  const I = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z"/><path d="M12 6.5v13"/></svg>',
    narr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v10H9l-5 4V5Z"/><path d="M8 9h8M8 12h5"/></svg>',
    sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5.5 12.5 4 4 9-9"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14.5 6-6 6 6 6"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>',
    quote: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 6h14M5 10h14M5 14h9M5 18h6"/></svg>',
    ask: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 16.8v.2"/></svg>',
    hand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 12V6.5a1.5 1.5 0 0 1 3 0V11M11 10V5a1.5 1.5 0 0 1 3 0v6M14 10.5V7a1.5 1.5 0 0 1 3 0v6c0 4-2.5 7-6 7-2.5 0-4-1.5-5.5-4L4 13a1.5 1.5 0 0 1 2.5-1.6L8 13"/></svg>',
    puzzle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4H4z"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.6 0l3-3a4 4 0 0 0-5.6-5.6l-1 1M14 10a4 4 0 0 0-5.6 0l-3 3a4 4 0 0 0 5.6 5.6l1-1"/></svg>',
    tap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1" fill="currentColor"/><circle cx="4.5" cy="12" r="1" fill="currentColor"/><circle cx="4.5" cy="18" r="1" fill="currentColor"/></svg>',
    fs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    still: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 12c2.5-4 5.5-4 8 0s5.5 4 8 0"/><path d="M4 4l16 16" opacity=".0"/></svg>',
    show: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M10.5 8.5v5l4-2.5z" fill="currentColor"/><path d="M8 21h8" stroke-linecap="round"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5c.6 4.6 2.9 6.9 7.5 7.5-4.6.6-6.9 2.9-7.5 7.5-.6-4.6-2.9-6.9-7.5-7.5 4.6-.6 6.9-2.9 7.5-7.5Z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="10" r="3.2"/><path d="M6.5 18.5c1.2-2.4 3.2-3.6 5.5-3.6s4.3 1.2 5.5 3.6"/></svg>',
    gauge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="4.5" rx="1.5"/><rect x="13.5" y="11" width="7" height="9.5" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/></svg>'
  };

  /* ---------- الصوت: مؤثرات قصيرة مُولّدة (WebAudio) — لا تشغيل قبل تفاعل ---------- */
  const Sound = {
    ctx: null, master: null, noise: null, muted: false,
    init() {
      if (this.ctx) return this.ctx;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain(); this.master.gain.value = .55; this.master.connect(this.ctx.destination);
        const len = this.ctx.sampleRate * 2, buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        this.noise = buf;
      } catch (e) { console.warn('تعذّر تشغيل الصوت:', e); this.ctx = null; }
      return this.ctx;
    },
    env(g, t, a, peak, dur) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); },
    tone(freq, dur, peak = .18, type = 'sine', delay = 0, slideTo) {
      const c = this.ctx, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t); if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      this.env(g, t, .012, peak, dur); o.connect(g).connect(this.master); o.start(t); o.stop(t + dur + .05);
    },
    hiss(dur, filt, f0, f1, peak = .2, q = 1, lfo = 0) {
      const c = this.ctx, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = this.noise; s.loop = true; f.type = filt; f.Q.value = q;
      f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
      this.env(g, t, Math.min(.35, dur / 3), peak, dur);
      s.connect(f).connect(g);
      if (lfo) { const o = c.createOscillator(), lg = c.createGain(), am = c.createGain(); o.frequency.value = lfo; lg.gain.value = .5; am.gain.value = .5; o.connect(lg).connect(am.gain); g.connect(am).connect(this.master); o.start(t); o.stop(t + dur + .1); }
      else g.connect(this.master);
      s.start(t); s.stop(t + dur + .1);
    },
    fx: {
      click() { Sound.tone(720, .08, .12, 'sine', 0, 520); },
      page() { Sound.hiss(.22, 'bandpass', 1800, 600, .22, .8); },
      chime() { Sound.tone(880, .9, .12); Sound.tone(1320, .9, .07, 'sine', .08); Sound.tone(1760, .7, .04, 'sine', .16); },
      ok() { Sound.tone(660, .25, .14); Sound.tone(990, .5, .12, 'sine', .12); },
      soft() { Sound.tone(392, .3, .09, 'triangle'); },
      water() { Sound.hiss(1.4, 'lowpass', 900, 380, .22, 1, 3); },
      rain() { Sound.hiss(1.6, 'highpass', 2500, 1800, .12, .7, 9); },
      wind() { Sound.hiss(1.8, 'bandpass', 300, 900, .2, 2.5); },
      birds() { [0, .18, .5].forEach((d, i) => Sound.tone(2200 + i * 300, .12, .05, 'sine', d, 3200 + i * 200)); }
    },
    play(name) {
      if (this.muted) return;
      try {
        const c = this.init(); if (!c) return;
        if (c.state === 'suspended') c.resume().catch(() => { });
        (this.fx[name] || this.fx.click)();
      } catch (e) { console.warn('خطأ في الصوت:', e); }
    }
  };

  /* ---------- الحالة ---------- */
  const S = { narrator: false, still: false, seen: {}, found: {}, done: {}, tasks: {} };
  try { S.still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { }
  const byId = id => Qisas.get(id);   // القصة إن كانت محمّلة، وإلا null
  const app = () => document.getElementById('app');

  /* ---------- شريط الأدوات ---------- */
  function syncTools() {
    const n = document.getElementById('t-narr'), m = document.getElementById('t-sound'), v = document.getElementById('t-motion');
    document.body.classList.toggle('narrator', S.narrator);
    document.documentElement.classList.toggle('still', S.still);
    n.setAttribute('aria-pressed', S.narrator);
    m.setAttribute('aria-pressed', Sound.muted);
    m.innerHTML = (Sound.muted ? I.mute : I.sound) + `<span class="lbl">${Sound.muted ? 'الصوت مكتوم' : 'الصوت'}</span>`;
    m.setAttribute('aria-label', Sound.muted ? 'تشغيل المؤثرات الصوتية' : 'كتم المؤثرات الصوتية');
    v.setAttribute('aria-pressed', S.still);
    v.innerHTML = (S.still ? I.play : I.pause) + `<span class="lbl">${S.still ? 'تشغيل الحركة' : 'إيقاف الحركة'}</span>`;
    v.setAttribute('aria-label', S.still ? 'تشغيل الحركة' : 'إيقاف الحركة');
    // الحساب
    const a = document.getElementById('t-acct'), ad = document.getElementById('t-admin'), u = Auth.user;
    a.href = u ? '#/account' : '#/login';
    a.innerHTML = I.user + `<span class="lbl">${u ? 'حسابي' : 'دخول'}</span>`;
    a.setAttribute('aria-label', u ? `حسابي: ${u.name}` : 'تسجيل الدخول');
    a.classList.toggle('on', !!u);
    ad.hidden = !Auth.isAdmin();
    ad.innerHTML = I.gauge + '<span class="lbl">لوحة التحكم</span>';
    ad.setAttribute('aria-label', 'لوحة التحكم');
  }

  /* ---------- التوجيه ----------
     القصص تُحمَّل عند الطلب (Qisas.load)، لذا التوجيه غير متزامن.
     routeSeq يمنع رسم صفحة قديمة إذا تغيّر الرابط أثناء التحميل. */
  let routeSeq = 0;
  async function route() {
    const h = (location.hash || '#/').slice(1).split('/').filter(Boolean), seq = ++routeSeq;
    const load = async (ids, hint) => {
      // إشارة «جارٍ التحميل» فقط إن تأخر التحميل، كي لا تومض الشاشة
      const t = hint ? setTimeout(() => { if (seq === routeSeq) { app().innerHTML = `<p class="loading" role="status">جارٍ التحميل…</p>`; document.getElementById('dock').hidden = true; } }, 250) : 0;
      try { return await Promise.all(ids.map(id => Qisas.load(id))); }
      catch (e) { e.loadFailed = true; throw e; }
      finally { clearTimeout(t); }
    };
    try {
      if ((h[0] === 'show' || h[0] === 'story') && Qisas.meta(h[1])) {
        if (!Qisas.canOpen(h[1])) { Show.close(); return renderLocked(Qisas.meta(h[1])); }
        if (h[0] === 'show' && !app().innerHTML.trim()) renderHome();
        const st = byId(h[1]) || (await load([h[1]], h[0] === 'story'))[0];
        if (seq !== routeSeq) return;
        if (h[0] === 'show') return Show.open(st, parseInt(h[2], 10) || 1);
        Show.close();
        if (h[2] === 'review') return renderQuiz(st);
        let i = parseInt(h[2], 10); if (isNaN(i) || i < 1 || i > st.scenes.length) i = 1;
        return renderScene(st, i - 1);
      }
      Show.close();
      if (h[0] === 'login') return Auth.user ? renderAccount() : renderLogin();
      if (h[0] === 'account') return Auth.user ? renderAccount() : renderLogin();
      if (h[0] === 'sources') {
        await load(Qisas.catalog.map(m => m.id), true);
        if (seq !== routeSeq) return;
        return renderSources();
      }
      renderHome();
    } catch (e) {
      console.error(e);
      if (seq !== routeSeq) return;
      Show.close(); document.getElementById('dock').hidden = true;
      app().innerHTML = e.loadFailed
        ? `<div class="box" style="margin-top:20px"><h3>تعذّر تحميل المحتوى</h3><p>تحقّق من الاتصال ثم <a href="${esc(location.hash || '#/')}" data-act="retry">أعد المحاولة</a>، أو عُد إلى <a href="#/">الصفحة الرئيسية</a>.</p></div>`
        : `<div class="box" style="margin-top:20px"><h3>حدث خطأ غير متوقع</h3><p>يرجى العودة إلى <a href="#/">الصفحة الرئيسية</a>.</p></div>`;
    }
  }
  const go = h => { if (location.hash === h) route(); else location.hash = h; };
  function setTheme(id) { document.body.dataset.theme = id || ''; }
  const saw = html => html.replace(/>([^<]*)</g, (m, t) => '>' + t.replace(/ﷺ/g, '<span class="saw">ﷺ</span>') + '<');
  function mount(html, title) {
    const a = app(); a.innerHTML = saw(html); a.classList.remove('view-enter'); void a.offsetWidth; a.classList.add('view-enter');
    document.title = title ? `${title} — حكايات الأنبياء` : 'حكايات الأنبياء — قصص تفاعلية للأطفال';
    document.getElementById('dock').hidden = true;
  }
  function focusMain() { const h = app().querySelector('h1,h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }

  /* ---------- المكتبة (رئيسية التطبيق) ---------- */
  function renderHome() {
    setTheme('');
    const allOpen = Qisas.catalog.every(m => Qisas.canOpen(m.id)), free = Qisas.catalog.find(m => m.free);
    // البطاقات من الفهرس (لا تحتاج تحميل القصص نفسها)
    const cards = Qisas.catalog.map(st => {
      const open = Qisas.canOpen(st.id);
      const badge = st.free && !allOpen ? `<span class="badge free">${I.star}مجانية</span>` : !open ? `<span class="badge">${I.lock}ضمن الاشتراك</span>` : '';
      return `
      <article class="card${open ? '' : ' locked'}" data-theme="${st.id}">
        <a class="thumb" href="${open ? `#/show/${st.id}/1` : `#/story/${st.id}/1`}" aria-label="${open ? 'اعرض' : 'تفاصيل'} قصة ${esc(st.full)}">${drawArt(st.cover, 'h-' + st.id, 'رسم رمزي لقصة ' + st.full)}${badge}<span class="${open ? 'play' : 'lockmark'}" aria-hidden="true">${open ? I.play : I.lock}</span></a>
        <div class="body"><h3>${st.full}</h3><p>${st.tag}</p>
          <div class="meta"><span class="pill">${AR(st.scenes)} مشاهد</span><span class="pill">${AR(st.quiz)} أسئلة ختامية</span>${S.done[st.id] ? `<span class="pill done-badge">${I.check.replace('<svg', '<svg width="14" height="14"')} أكملتها</span>` : ''}</div>
          <div class="card-acts">${open
            ? `<a class="btn" href="#/show/${st.id}/1">${I.show}اعرض القصة</a><a class="btn sec" href="#/story/${st.id}/1">التحضير</a>`
            : `<a class="btn sec" href="#/story/${st.id}/1">${I.lock}ضمن الاشتراك</a>`}</div>
        </div></article>`;
    }).join('');
    mount(`
      <section class="hero lib" aria-labelledby="hero-t">
        <svg class="sky" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${T.stars(7, 60, 260)}${T.moon('hero', 830, 90, 34)}${T.mountain('M0 400 L180 300 L330 400Z', '#1d3e52')}${T.mountain('M600 400 L800 280 L1000 380 V400Z', '#1d3e52')}</svg>
        <div class="hero-in">
          <h1 id="hero-t">مكتبة القصص</h1>
          <p>اعرض القصة بملء الشاشة، أو افتح صفحة التحضير لتراجع المشاهد قبل الجلسة.</p>
        </div>
      </section>
      <h2 class="sec-title">اختر قصة</h2>
      <p class="sec-sub">لكل قصة ${AR(7)} مشاهد تُعرض شريحةً شريحة، مع سؤال للنقاش ونشاط صغير ومراجعة ختامية.</p>
      ${!allOpen && free ? `<p class="lib-free">${I.star.replace('<svg', '<svg width="15" height="15"')}قصة ${free.full} مجانية كاملة، وباقي القصص ضمن الاشتراك.</p>` : ''}
      <div class="grid">${cards}</div>
      <h2 class="sec-title" id="how">كيف تستخدم الموقع؟</h2>
      <p class="sec-sub">الموقع مساعد للراوي، لا بديل عنه ولا عن المصحف.</p>
      <div class="how">
        <div class="step"><div class="num">١</div><h4>احكِ أنت القصة</h4><p>لا يوجد سرد صوتي آلي ولا موسيقى. اقرأ الملخص، ثم احكِ القصة بأسلوبك، واقرأ الآيات من المصحف.</p></div>
        <div class="step"><div class="num">٢</div><h4>اعرض بسهولة</h4><p>«اعرض القصة» يفتح عرضًا بملء الشاشة: كل مشهد وكل معلومة في شريحة مستقلة بحركة انتقالية. انتقل بالمسافة أو السهم ← أو بلمسة أو بجهاز التحكم، دون النقر على أي علامات.</p></div>
        <div class="step"><div class="num">٣</div><h4>اسأل وناقش</h4><p>في كل مشهد سؤال شفهي ونشاط صغير، وفي نهاية القصة مراجعة من ثلاثة أسئلة.</p></div>
        <div class="step"><div class="num">٤</div><h4>ملاحظات الراوي والتحضير</h4><p>في العرض: زر «ملاحظات الراوي» أو المفتاح N. وصفحة «التحضير» تعرض كل مشهد بتفاصيله ومراجعه قبل الجلسة.</p></div>
      </div>
      <div class="notice" role="note"><b>تنبيه للمربي:</b> لا يُصوَّر في هذا الموقع أيّ نبي أو ملَك أو صحابي، والرسوم رمزية للبيئة والأشياء فقط. والمحتوى مُعدّ بعناية، لكنه يحتاج إلى مراجعة شرعية بشرية قبل الاستخدام التعليمي الرسمي. <a href="#/sources">المصادر والمنهجية</a></div>
      <p class="foot"><a href="index.html">عن حكايات الأنبياء</a> · <a href="privacy.html">الخصوصية</a> · <a href="terms.html">شروط الاستخدام</a> · <a href="refund.html">الاسترجاع</a> · <a href="contact.html">تواصل معنا</a></p>
    `, 'مكتبة القصص');
  }

  /* ---------- قصة ضمن الاشتراك (لم تُفتح لهذا الحساب) ----------
     تُعرض من بيانات الفهرس فقط، دون تحميل محتوى القصة. */
  function renderLocked(m) {
    setTheme(m.id);
    const free = Qisas.catalog.find(x => x.free), ok = I.check;
    mount(`
      <div class="story-top">
        <a class="back" href="#/" aria-label="العودة إلى القصص">${I.prev}</a>
        <h1>${m.full}</h1>
      </div>
      <div class="layout">
        <div class="stage-wrap">
          <div class="stage">${drawArt(m.cover, 'lk-' + m.id, 'رسم رمزي لقصة ' + m.full)}<span class="art-note">رسم رمزي — لا تصوير للأنبياء</span><span class="lockmark big" aria-hidden="true">${I.lock}</span></div>
        </div>
        <div class="panel">
          <div><div class="scene-kicker">${I.lock.replace('<svg', '<svg width="14" height="14" style="vertical-align:-2px"')} ضمن الاشتراك</div><h2 class="scene-title">قصة ${m.full}</h2></div>
          <p class="say" style="margin:0">${m.tag}.</p>
          <section class="box" aria-labelledby="incl-t"><h3 id="incl-t">${I.list}ماذا في القصة؟</h3>
            <ul class="incl">
              <li>${ok}${AR(m.scenes)} مشاهد تُعرض شريحةً شريحة بملء الشاشة</li>
              <li>${ok}ملخص للراوي ومرجع شرعي لكل مشهد</li>
              <li>${ok}سؤال للنقاش ونشاط صغير بعد كل مشهد</li>
              <li>${ok}مراجعة ختامية من ${AR(m.quiz)} أسئلة</li>
            </ul>
          </section>
          <div class="locked-acts">
            <span class="btn" aria-disabled="true">الاشتراك متاح قريبًا</span>
            ${free ? `<a class="btn sec" href="#/show/${free.id}/1">جرّب قصة ${free.full} مجانًا</a>` : ''}
          </div>
          <p class="narr-hint">الاشتراك السنوي يفتح كل القصص، ومعها قصة جديدة كل شهر بإذن الله، مع <a href="refund.html">استرجاع كامل خلال ٧ أيام</a>.${Auth.user ? '' : ' لديك اشتراك؟ <a href="#/login">سجّل الدخول</a>'}</p>
        </div>
      </div>
    `, `${m.name} · ضمن الاشتراك`);
    focusMain();
  }

  /* ---------- الدخول ----------
     الدخول بالبريد يتفعّل مع الخادم (المرحلة ١). في وضع التجربة: حسابات جاهزة بضغطة. */
  function renderLogin() {
    setTheme('');
    mount(`
      <div class="auth">
        <div class="auth-card">
          <h1>تسجيل الدخول</h1>
          <p class="auth-sub">ادخل ببريدك الإلكتروني، ويصلك رمز دخول. بلا كلمة مرور.</p>
          <form class="auth-form" onsubmit="return false" novalidate>
            <label for="em">البريد الإلكتروني</label>
            <input id="em" type="email" inputmode="email" autocomplete="email" placeholder="name@example.com" dir="ltr" disabled>
            <button class="btn" type="submit" disabled>أرسل رمز الدخول</button>
            <p class="auth-note">الدخول بالبريد يتفعّل بعد ربط الخادم في المرحلة الأولى.</p>
          </form>
          <p class="auth-note auth-legal">بتسجيل الدخول، فأنت توافق على <a href="terms.html">شروط الاستخدام</a> و<a href="privacy.html">سياسة الخصوصية</a>.</p>
          ${Auth.testMode ? `
          <section class="test-box" aria-labelledby="tb-t">
            <h2 id="tb-t">وضع التجربة</h2>
            <p>ادخل بحساب تجريبي بضغطة واحدة. هذا القسم يظهر على جهازك فقط، ولن يظهر في الموقع المنشور.</p>
            <div class="test-acts">
              <button class="test-btn" data-act="test-login" data-key="subscriber"><b>مشترك</b><span>كل القصص مفتوحة</span></button>
              <button class="test-btn" data-act="test-login" data-key="free"><b>زائر بلا اشتراك</b><span>قصة آدم فقط</span></button>
              <button class="test-btn" data-act="test-login" data-key="admin"><b>المدير</b><span>لوحة التحكم وكل القصص</span></button>
            </div>
          </section>` : ''}
        </div>
      </div>`, 'تسجيل الدخول');
    focusMain();
  }

  /* ---------- حسابي ---------- */
  const dateFmt = (d, cal) => { try { return new Intl.DateTimeFormat(`ar-SA-u-ca-${cal}-nu-arab`, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d)); } catch (e) { return d; } };
  const fmtDate = d => `${dateFmt(d, 'gregory')} <small>(${dateFmt(d, 'islamic-umalqura')})</small>`;
  function renderAccount() {
    setTheme('');
    const u = Auth.user, sub = Auth.isSubscribed(), p = u.plan;
    const left = sub ? Math.max(0, Math.ceil((new Date(p.end) - Date.now()) / 864e5)) : 0;
    /* الاسترجاع الكامل: ٧ أيام من تاريخ آخر دفعة (refund.html) */
    const lastPay = sub && p.receipts && p.receipts.length ? p.receipts[p.receipts.length - 1].date : null;
    const refundUntil = lastPay ? new Date(lastPay).getTime() + 7 * 864e5 : 0;
    mount(`
      <div class="doc acct">
        <h1>حسابي</h1>
        ${Auth.testMode ? `<p class="test-flag">حساب تجريبي، للتجربة على جهازك فقط</p>` : ''}
        <section class="box" aria-labelledby="ac-u"><h3 id="ac-u">${I.user}الحساب</h3>
          <dl class="kv"><div><dt>الاسم</dt><dd>${esc(u.name)}</dd></div><div><dt>البريد</dt><dd dir="ltr">${esc(u.email)}</dd></div><div><dt>النوع</dt><dd>${esc(u.kind)}</dd></div></dl>
        </section>
        <section class="box" aria-labelledby="ac-p"><h3 id="ac-p">${I.star}الاشتراك</h3>
          ${sub ? `
            <p class="plan-state"><span class="pill done-badge">${I.check.replace('<svg', '<svg width="14" height="14"')} نشط</span> اشتراك سنوي، ${AR(p.price)} ر.س</p>
            <dl class="kv"><div><dt>بدأ في</dt><dd>${fmtDate(p.start)}</dd></div><div><dt>ينتهي في</dt><dd>${fmtDate(p.end)}</dd></div><div><dt>المتبقي</dt><dd>${AR(left)} يومًا</dd></div></dl>
            <p class="auth-note">سيصلك تذكير بالبريد قبل انتهاء الاشتراك بثلاثين يومًا.</p>`
          : `<p>لا يوجد اشتراك نشط. قصة آدم عليه السلام مجانية، والاشتراك السنوي يفتح كل القصص.</p>
            <div class="locked-acts"><span class="btn" aria-disabled="true">الاشتراك متاح قريبًا</span></div>`}
        </section>
        ${sub && p.receipts ? `<section class="box" aria-labelledby="ac-r"><h3 id="ac-r">${I.list}الإيصالات</h3>
          <ul class="receipts">${p.receipts.map(r => `<li><span>${fmtDate(r.date)}</span><span>${esc(r.method)}</span><b>${AR(r.amount)} ر.س</b></li>`).join('')}</ul>
          ${refundUntil && refundUntil > Date.now()
            ? `<p class="auth-note">لك استرجاع المبلغ كاملًا حتى ${fmtDate(refundUntil)}. <a href="refund.html#how">كيف أطلبه؟</a></p>`
            : `<p class="auth-note"><a href="refund.html">سياسة الاسترجاع</a></p>`}</section>` : ''}
        <section class="box" aria-labelledby="ac-d"><h3 id="ac-d">${I.lock}بياناتك</h3>
          <p>لا نحتفظ إلا بما يلزم لحسابك واشتراكك. ولك أن تطلب نسخة من بياناتك أو حذف حسابك في أي وقت.</p>
          <p class="auth-note"><a href="contact.html#data">طلب نسخة أو حذف الحساب</a> · <a href="privacy.html">سياسة الخصوصية</a></p>
        </section>
        <div class="acct-acts">
          ${Auth.isAdmin() ? `<a class="btn" href="admin.html">${I.gauge}لوحة التحكم</a>` : ''}
          <a class="btn sec" href="#/">مكتبة القصص</a>
          <button class="btn sec" data-act="logout">تسجيل الخروج</button>
        </div>
      </div>`, 'حسابي');
    focusMain();
  }

  /* ---------- المشهد ---------- */
  function renderScene(st, i) {
    setTheme(st.id);
    const sc = st.scenes[i], key = `${st.id}-${i}`, p = `s-${key}`, n = st.scenes.length;
    S.seen[key] = true;
    const found = S.found[key] || (S.found[key] = new Set());
    const strip = st.scenes.map((s, k) => `<a class="chip ${S.seen[st.id + '-' + k] ? 'seen' : ''}" href="#/story/${st.id}/${k + 1}" ${k === i ? 'aria-current="step"' : ''}><span class="n">${AR(k + 1)}</span>${s.t}</a>`).join('') +
      `<a class="chip" href="#/story/${st.id}/review"><span class="n">${I.star.replace('<svg', '<svg width="12" height="12"')}</span>المراجعة الختامية</a>`;
    const hs = sc.hs.map((h, k) => `<button class="hs ${found.has(k) ? 'done' : ''}" style="left:${h.x / 10}%;top:${h.y / 6}%" data-hs="${k}" aria-label="اكتشف: ${esc(h.l)}">${found.has(k) ? I.check : I.plus}<span class="tip" aria-hidden="true">${h.l}</span></button>`).join('');
    const refs = sc.refs.map(r => `<a class="ref" href="${refUrl(r)}" target="_blank" rel="noopener noreferrer">${I.link}${refLabel(r)}</a>`).join('');
    mount(`
      <div class="story-top">
        <a class="back" href="#/" aria-label="العودة إلى القصص">${I.prev}</a>
        <h1>${st.full}</h1>
      </div>
      <nav class="strip" aria-label="فهرس مشاهد القصة">${strip}</nav>
      <div class="layout">
        <div class="stage-wrap">
          <div class="stage swap" id="stage">
            ${drawArt(sc.art, p, 'رسم رمزي: ' + sc.t)}
            <span class="art-note">${sc.note || 'رسم رمزي — لا تصوير للأنبياء'}</span>
            <span class="found" id="found" aria-live="polite">${AR(found.size)} / ${AR(sc.hs.length)} اكتشافات</span>
            ${hs}
            <div class="reveal" id="reveal" role="dialog" aria-modal="false" aria-labelledby="rv-t" hidden>
              <button class="x" id="rv-x" aria-label="إغلاق">${I.x}</button>
              <h3 id="rv-t"></h3><p id="rv-p"></p>
            </div>
          </div>
          <p class="stage-hint">${I.tap}صفحة التحضير: اضغط العلامات لتراجع المعاني. <a class="btn" style="margin-inline-start:auto;min-height:38px;padding:8px 16px;font-size:14px" href="#/show/${st.id}/${Show.slideOf(st, i)}">${I.show}اعرض من هذا المشهد</a></p>
        </div>
        <div class="panel">
          <div><div class="scene-kicker">المشهد ${AR(i + 1)} من ${AR(n)}</div><h2 class="scene-title">${sc.t}</h2></div>
          <div class="goal">${I.target}<span><span class="sr">الهدف التربوي: </span>${sc.goal}</span></div>
          <div class="chips" aria-label="المراجع الشرعية للمشهد">${refs}</div>
          <section class="box" aria-labelledby="say-${key}"><h3 id="say-${key}">${I.quote}ما يحكيه الراوي<span class="tag">ملخص بالمعنى — ليس نصًا شرعيًا</span></h3><p class="say">${sc.say}</p></section>
          <section class="box qbox" aria-labelledby="q-${key}"><h3 id="q-${key}">${I.ask}سؤال للطفل (شفهي)</h3><p>${sc.q}</p></section>
          ${sc.task ? renderTask(sc.task, key) : ''}
          <section class="box" aria-labelledby="a-${key}"><h3 id="a-${key}">${I.hand}نشاط صغير</h3><p>${sc.act}</p></section>
          <p class="narr-hint">${I.narr.replace('<svg', '<svg width="16" height="16"')}للمربي: <button data-act="narr-on">أظهر ملاحظات الراوي</button></p>
          <section class="narr" aria-labelledby="n-${key}">
            <div class="nh" id="n-${key}">${I.narr}وضع الراوي</div>
            <dl>
              <div><dt>الهدف التعليمي</dt><dd>${sc.goal}</dd></div>
              <div><dt>تذكير للراوي</dt><dd>${sc.nr.remind}</dd></div>
              <div><dt>المراجع</dt><dd><ul>${sc.refs.map(r => `<li><a href="${refUrl(r)}" target="_blank" rel="noopener noreferrer">${refLabel(r)}</a></li>`).join('')}</ul></dd></div>
              <div><dt>تنبيه: لا تجزم بما يلي</dt><dd class="caution">${sc.nr.caution}</dd></div>
            </dl>
          </section>
        </div>
      </div>
    `, `${sc.t} · ${st.name}`);
    const dock = document.getElementById('dock'); dock.hidden = false;
    document.getElementById('d-prev').disabled = i === 0;
    document.getElementById('d-prev').dataset.go = i === 0 ? '' : `#/story/${st.id}/${i}`;
    const nx = document.getElementById('d-next');
    nx.dataset.go = i === n - 1 ? `#/story/${st.id}/review` : `#/story/${st.id}/${i + 2}`;
    nx.innerHTML = (i === n - 1 ? 'المراجعة الختامية' : 'التالي') + I.next;
    nx.disabled = false;
    document.getElementById('d-t').textContent = `المشهد ${AR(i + 1)} من ${AR(n)}`;
    document.getElementById('d-bar').style.width = `${((i + 1) / (n + 1)) * 100}%`;
    document.getElementById('d-track').setAttribute('aria-valuenow', i + 1);
    document.getElementById('d-track').setAttribute('aria-valuemax', n + 1);
    const cur = app().querySelector('.chip[aria-current]'); if (cur) cur.scrollIntoView({ block: 'nearest', inline: 'center' });
    bindScene(st, i);
    if (sc.task) restoreTask(sc.task, key);
  }

  function bindScene(st, i) {
    const sc = st.scenes[i], key = `${st.id}-${i}`, found = S.found[key];
    const rv = document.getElementById('reveal');
    let last = null;
    const close = () => { rv.classList.remove('on'); setTimeout(() => { if (!rv.classList.contains('on')) rv.hidden = true; }, S.still ? 0 : 350); if (last) last.focus({ preventScroll: true }); };
    app().querySelectorAll('.hs').forEach(b => b.addEventListener('click', () => {
      const k = +b.dataset.hs, h = sc.hs[k]; last = b;
      document.getElementById('rv-t').textContent = h.l; document.getElementById('rv-p').textContent = h.t;
      rv.hidden = false; requestAnimationFrame(() => rv.classList.add('on'));
      Sound.play(h.s || 'click');
      if (!found.has(k)) { found.add(k); b.classList.add('done'); b.innerHTML = I.check + `<span class="tip" aria-hidden="true">${h.l}</span>`; }
      document.getElementById('found').textContent = `${AR(found.size)} / ${AR(sc.hs.length)} اكتشافات` + (found.size === sc.hs.length ? ' — أحسنت!' : '');
      if (found.size === sc.hs.length && !b.dataset.cheered) { b.dataset.cheered = 1; }
      document.getElementById('rv-x').focus({ preventScroll: true });
    }));
    document.getElementById('rv-x').addEventListener('click', close);
    rv.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  /* ---------- مهام المشهد: اختيار / ترتيب ---------- */
  function shuffle(a, seed) { const r = rng(seed); const b = a.map((v, i) => [v, i]); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[b[i], b[j]] = [b[j], b[i]]; } if (b.every((x, i) => x[1] === i)) b.reverse(); return b; }
  function renderTask(t, key) {
    const seed = [...key].reduce((s, c) => s + c.charCodeAt(0), 7);
    if (t.type === 'choice') {
      return `<section class="box task" aria-labelledby="t-${key}"><h3 id="t-${key}">${I.puzzle}فكّر واختر</h3><p>${t.q}</p>
        <div class="opts" role="group" aria-label="${esc(t.q)}">${t.o.map((o, k) => `<button class="opt" data-opt="${k}" data-key="${key}">${o}</button>`).join('')}</div>
        <div class="fb" id="fb-${key}" role="status" aria-live="polite"></div></section>`;
    }
    const sh = shuffle(t.items, seed);
    return `<section class="box task" aria-labelledby="t-${key}"><h3 id="t-${key}">${I.puzzle}رتّب الفكرة</h3><p>${t.q} <span style="color:var(--muted);font-size:14px">(اضغط على العبارات بالترتيب الصحيح)</span></p>
      <div class="order-picked" id="op-${key}" aria-live="polite"></div>
      <div class="opts" id="oo-${key}">${sh.map(([v, k]) => `<button class="opt" data-ord="${k}" data-key="${key}">${v}</button>`).join('')}</div>
      <div class="fb" id="fb-${key}" role="status" aria-live="polite"></div>
      <button class="mini" data-reset="${key}">إعادة الترتيب</button></section>`;
  }
  function restoreTask(t, key) {
    const st = S.tasks[key]; if (!st) return;
    if (t.type === 'choice' && st.solved) { const b = app().querySelector(`[data-opt="${t.a}"][data-key="${key}"]`); if (b) b.classList.add('right'); fb(key, true, t.ok); }
    if (t.type === 'order' && st.step) { for (let k = 0; k < st.step; k++) placeOrder(t, key, k); if (st.step === t.items.length) fb(key, true, t.ok); }
  }
  function fb(key, ok, msg) { const f = document.getElementById('fb-' + key); if (!f) return; f.className = 'fb on ' + (ok ? 'ok' : 'try'); f.textContent = msg; }
  function placeOrder(t, key, k) {
    const b = app().querySelector(`[data-ord="${k}"][data-key="${key}"]`); if (b) b.hidden = true;
    document.getElementById('op-' + key).insertAdjacentHTML('beforeend', `<div class="it"><b>${AR(k + 1)}</b>${t.items[k]}</div>`);
  }
  function taskOf(key) { const [id, i] = key.split('-'); return byId(id).scenes[+i].task; }
  function onChoice(b) {
    const key = b.dataset.key, t = taskOf(key), k = +b.dataset.opt;
    if ((S.tasks[key] || {}).solved) return;
    if (k === t.a) { b.classList.add('right'); S.tasks[key] = { solved: true }; fb(key, true, t.ok); Sound.play('ok'); }
    else { b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); fb(key, false, t.no || 'حاول مرة أخرى.'); Sound.play('soft'); }
  }
  function onOrder(b) {
    const key = b.dataset.key, t = taskOf(key), k = +b.dataset.ord, st = S.tasks[key] || (S.tasks[key] = { step: 0 });
    if (k === st.step) { placeOrder(t, key, k); st.step++; Sound.play(st.step === t.items.length ? 'ok' : 'click'); if (st.step === t.items.length) fb(key, true, t.ok); else { const f = document.getElementById('fb-' + key); f.className = 'fb'; } }
    else { b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); fb(key, false, 'ليست هذه الخطوة التالية، فكّر مرة أخرى.'); Sound.play('soft'); }
  }
  function onReset(key) { delete S.tasks[key]; route(); }

  /* ---------- المراجعة الختامية ---------- */
  function renderQuiz(st, qi = 0, score = 0) {
    setTheme(st.id);
    const n = st.quiz.length;
    if (qi >= n) {
      S.done[st.id] = true;
      const msg = score === n ? 'رائع! أجبت عن كل الأسئلة إجابة صحيحة.' : score >= n - 1 ? 'أحسنت! فهمت القصة فهمًا جميلًا.' : 'جميل أنك حاولت! كل محاولة تعلّمنا شيئًا جديدًا.';
      const nxt = Qisas.next(st.id);
      mount(`<div class="quiz"><div class="qcard result"><div class="big" aria-hidden="true">${score === n ? '★★★' : score >= 1 ? '★★' : '★'}</div>
        <h2 tabindex="-1">${msg}</h2><p>أجبت ${AR(score)} من ${AR(n)} — قصة ${st.full}</p>
        <p style="color:var(--muted)">اختم الجلسة بسؤال الطفل: ما أجمل شيء تعلّمته من هذه القصة؟</p>
        <div class="acts"><a class="btn" href="#/story/${nxt.id}/1">القصة التالية: ${nxt.full}</a><button class="btn sec" data-act="quiz-again">أعد الأسئلة</button><button class="btn sec" data-act="story-again" data-id="${st.id}">أعد القصة من البداية</button><a class="btn sec" href="#/">كل القصص</a></div></div></div>`, `المراجعة · ${st.name}`);
      app().querySelector('[data-act="quiz-again"]').addEventListener('click', () => { Sound.play('page'); renderQuiz(st); });
      Sound.play('chime');
      focusMain(); return;
    }
    const q = st.quiz[qi];
    mount(`<div class="story-top"><a class="back" href="#/story/${st.id}/${st.scenes.length}" aria-label="العودة إلى آخر مشهد">${I.prev}</a><h1>المراجعة الختامية: ${st.full}</h1></div>
      <div class="quiz"><div class="qcard"><div class="qn">السؤال ${AR(qi + 1)} من ${AR(n)}</div><h2 class="qt" tabindex="-1">${q.q}</h2>
      <div class="opts task" role="group" aria-label="${esc(q.q)}">${q.o.map((o, k) => `<button class="opt" data-qa="${k}">${o}</button>`).join('')}</div>
      <div class="fb" id="qfb" role="status" aria-live="polite"></div>
      <div style="margin-top:16px;display:flex;justify-content:flex-end"><button class="btn" id="qnext" hidden>${qi === n - 1 ? 'النتيجة' : 'السؤال التالي'}${I.next}</button></div></div>
      <div class="dots" aria-hidden="true">${st.quiz.map((_, k) => `<i class="${k <= qi ? 'on' : ''}"></i>`).join('')}</div></div>`, `المراجعة · ${st.name}`);
    let answered = false, first = true;
    app().querySelectorAll('[data-qa]').forEach(b => b.addEventListener('click', () => {
      if (answered) return;
      const k = +b.dataset.qa, f = document.getElementById('qfb');
      if (k === q.a) {
        answered = true; b.classList.add('right'); f.className = 'fb on ok'; f.textContent = 'أحسنت! ' + q.why; Sound.play('ok');
        const nb = document.getElementById('qnext'); nb.hidden = false; nb.focus();
        nb.addEventListener('click', () => { Sound.play('page'); renderQuiz(st, qi + 1, score + (first ? 1 : 0)); });
      } else { first = false; b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); b.disabled = true; f.className = 'fb on try'; f.textContent = 'قريب! حاول مرة أخرى بلطف.'; Sound.play('soft'); }
    }));
    focusMain();
  }

  /* ---------- المصادر والمنهجية ---------- */
  function renderSources() {
    setTheme('');
    const per = Qisas.catalog.map(m => byId(m.id)).filter(Boolean).map(st => `<h3>${st.full}</h3><ul class="reflist">${st.scenes.map((sc, k) => `<li><span class="sc">${AR(k + 1)}. ${sc.t}</span>${sc.refs.map(r => `<a class="ref" href="${refUrl(r)}" target="_blank" rel="noopener noreferrer">${refLabel(r)}</a>`).join(' ')}</li>`).join('')}</ul>`).join('');
    mount(`<div class="doc">
      <h1>المصادر والمنهجية</h1>
      <p style="color:var(--muted)">كيف بُني هذا المحتوى، وما الذي تجنّبناه، وأين تجد المراجع.</p>
      <h2>المنهجية</h2>
      <div class="box"><ul>
        <li>أصل الأحداث من <b>القرآن الكريم</b>، ثم <b>السنة الصحيحة</b> (الصحيحان أساسًا)، وفق منهج أهل السنة والجماعة.</li>
        <li>لا تُنقل في الواجهة نصوص قرآنية طويلة؛ الملخصات <b>بالمعنى</b> وموسومة بأنها «ليست نصًا شرعيًا»، والمقصود أن يقرأ الراوي الآيات من المصحف عبر الروابط.</li>
        <li>العبارات القصيرة المقتبسة بين علامتي «» محدودة جدًا (مثل: «اقرأ»، «لا تحزن إن الله معنا»، «كن»، «من لا يَرحم لا يُرحم»).</li>
        <li>لا يُرسم أيّ نبي أو ملَك أو صحابي، ولا يُمثَّل الغيب، ولا توجد أي هيئة بشرية في الرسوم. لا يوجد صوت يمثّل نبيًّا، ولا سرد آلي، ولا موسيقى.</li>
        <li>التفاعلات تكشف معنى أو تطرح سؤالًا، ولا تجعل الطفل «يصنع» المعجزة.</li>
        <li>عُرضت مشاهد الطوفان وغرق فرعون بهدوء ورمزية، دون وصف مخيف.</li>
      </ul></div>
      <h2>ما تجنّبناه عمدًا (لعدم ثبوته)</h2>
      <div class="box"><ul>
        <li>تعيين نوع الشجرة التي أكل منها آدم عليه السلام، ووصف هيئته وطوله.</li>
        <li>اسم ابن نوح، وأبعاد السفينة، وعدد ركّابها، وقصة الغراب والحمامة وقوس قزح.</li>
        <li>أسماء أم موسى وأخته وزوجته، والجزم بأن شيخ مدين هو شعيب عليه السلام، وعدد السحرة وأسماؤهم.</li>
        <li>نوع رزق مريم في المحراب، وأسماء الحواريين وعددهم.</li>
        <li>قصة العنكبوت والحمامتين على غار ثور.</li>
      </ul></div>
      <h2>مراجع كل مشهد</h2>${per}
      <h2>المراجع العامة</h2>
      <div class="box"><ul>
        <li>المصحف الشريف — <a href="https://qurancomplex.gov.sa" target="_blank" rel="noopener noreferrer">مجمع الملك فهد لطباعة المصحف الشريف</a>، و<a href="https://quran.com" target="_blank" rel="noopener noreferrer">Quran.com</a> للتلاوة والتفاسير.</li>
        <li>التفسير الميسر (مجمع الملك فهد)، وتفسير ابن كثير، وتفسير السعدي — للفهم، مع الحذر من الإسرائيليات التي ينبّه عليها ابن كثير نفسه.</li>
        <li>صحيح البخاري وصحيح مسلم — <a href="https://sunnah.com" target="_blank" rel="noopener noreferrer">Sunnah.com</a>.</li>
        <li>للتحقق من درجة الأحاديث: <a href="https://dorar.net/hadith" target="_blank" rel="noopener noreferrer">الموسوعة الحديثية — الدرر السنية</a>.</li>
      </ul></div>
      <h2>نقاط تحتاج مراجعة شرعية بشرية</h2>
      <div class="notice" role="note"><ul style="margin:0">
        <li>مطابقة أرقام الأحاديث وروابطها (ترقيم Sunnah.com) قبل الاستخدام.</li>
        <li>مطابقة العبارات القصيرة المقتبسة حرفيًا مع المصحف والصحيحين.</li>
        <li>صياغة مشهد ابن نوح، ومشهد رفع عيسى عليه السلام، ومشهد نهاية فرعون لعمر الطفل.</li>
        <li>مدى مناسبة الرموز المستخدمة (الضوء البعيد عند الطور، البشارة، رسم الحديقة الرمزية).</li>
      </ul></div>
      <p style="margin-top:24px"><a class="btn" href="#/">العودة إلى القصص</a></p>
    </div>`, 'المصادر والمنهجية');
  }

  /* ---------- الأحداث العامة ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest('button,a'); if (!b) return;
    if (b.dataset.act === 'retry') { e.preventDefault(); route(); return; }
    if (b.dataset.act === 'test-login') {
      if (Auth.isAdmin && b.dataset.key === 'admin') { if (Auth.signInTest('admin')) location.href = 'admin.html'; return; }
      if (Auth.signInTest(b.dataset.key)) Sound.play('ok');   // onChange ينقل إلى المكتبة
      return;
    }
    if (b.dataset.act === 'logout') { Auth.signOut(); Sound.play('click'); return; }
    if (b.matches('.opt[data-opt]')) return onChoice(b);
    if (b.matches('.opt[data-ord]')) return onOrder(b);
    if (b.dataset.reset) return onReset(b.dataset.reset);
    if (b.dataset.act === 'how') { const h = document.getElementById('how'); if (h) h.scrollIntoView({ behavior: S.still ? 'auto' : 'smooth' }); return; }
    if (b.dataset.act === 'narr-on') { S.narrator = true; syncTools(); Sound.play('click'); const n = app().querySelector('.narr'); if (n) n.scrollIntoView({ block: 'nearest' }); return; }
    if (b.dataset.act === 'story-again') { const id = b.dataset.id; Object.keys(S.found).forEach(k => k.startsWith(id + '-') && delete S.found[k]); Object.keys(S.tasks).forEach(k => k.startsWith(id + '-') && delete S.tasks[k]); Sound.play('page'); return go(`#/story/${id}/1`); }
    if (b.id === 'd-prev' || b.id === 'd-next') { if (b.dataset.go) { Sound.play('page'); go(b.dataset.go); window.scrollTo({ top: 0, behavior: S.still ? 'auto' : 'smooth' }); } return; }
    if (b.id === 't-narr') { S.narrator = !S.narrator; syncTools(); Sound.play('click'); return; }
    if (b.id === 't-sound') { Sound.muted = !Sound.muted; syncTools(); if (!Sound.muted) Sound.play('click'); return; }
    if (b.id === 't-motion') { S.still = !S.still; syncTools(); Sound.play('click'); return; }
    if (b.matches('.chip, .card, .back')) Sound.play('page');
  });
  document.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const tag = (e.target.tagName || '').toLowerCase(); if (tag === 'input' || tag === 'textarea') return;
    const dock = document.getElementById('dock'); if (dock.hidden) return;
    if (e.key === 'ArrowLeft') { const b = document.getElementById('d-next'); if (b.dataset.go) { e.preventDefault(); Sound.play('page'); go(b.dataset.go); } }
    if (e.key === 'ArrowRight') { const b = document.getElementById('d-prev'); if (b.dataset.go) { e.preventDefault(); Sound.play('page'); go(b.dataset.go); } }
  });
  window.addEventListener('hashchange', () => { route().then(() => { window.scrollTo(0, 0); focusMain(); }); });
  // تغيّر الحساب (دخول/خروج، أو من صفحة أخرى) يعيد رسم الشريط والصفحة
  Auth.onChange(() => { syncTools(); if (/^#\/(login|account)/.test(location.hash)) go('#/'); else route(); });
  window.addEventListener('storage', e => { if (e.key === 'qisas-test-session') location.reload(); });
  window.addEventListener('error', e => console.error('خطأ:', e.message));

  window.QA = { Sound, S, I, AR, refLabel, refUrl, esc, saw, syncTools };
  document.addEventListener('DOMContentLoaded', () => {
    syncTools();
    route();
  });
})();
