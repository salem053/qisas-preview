/* =========================================================
   وضع العرض: كل مشهد وكل معلومة في شريحة مستقلة،
   مع حركة كاميرا وانتقالات، وتنقل سهل بلا نقر على العلامات
   ========================================================= */
const Show = (function () {
  'use strict';
  let Q = null;                    // أدوات مشتركة من app.js
  let st = null, slides = [], idx = 0, layer = null, layerScene = -1, autoT = null;
  const V = { auto: false, notes: false, answered: {} };
  const el = id => document.getElementById(id);

  function build(story) {
    const s = [{ k: 'title' }];
    story.scenes.forEach((sc, i) => { s.push({ k: 'scene', i }); sc.hs.forEach((h, j) => s.push({ k: 'topic', i, j })); s.push({ k: 'ask', i }); });
    story.quiz.forEach((q, j) => s.push({ k: 'quiz', j }));
    s.push({ k: 'end' });
    return s;
  }
  const artOf = sl => sl.k === 'title' ? 0 : (sl.k === 'quiz' || sl.k === 'end') ? st.scenes.length - 1 : sl.i;
  function slideOf(story, sceneIdx) { return build(story).findIndex(x => x.k === 'scene' && x.i === sceneIdx) + 1; }

  /* ---------- هندسة الكاميرا ---------- */
  function geo() {
    const vw = innerWidth, vh = innerHeight, portrait = vw < vh * .95;
    if (portrait) { const H = Math.max(vw * .75, vh * .58), W = H * 5 / 3; return { vw, vh, W, H, L: (vw - W) / 2, T: 0, portrait }; }
    const W = Math.max(vw, vh * 5 / 3), H = W * .6; return { vw, vh, W, H, L: (vw - W) / 2, T: (vh - H) / 2, portrait };
  }
  function camFor(sl) {
    const g = geo();
    if (sl.k !== 'topic') return { g, tr: 'translate(0px,0px) scale(1)' };
    const h = st.scenes[sl.i].hs[sl.j], s = g.portrait ? 1.55 : 1.75;
    const qx = g.vw / 2, qy = g.portrait ? g.H * .5 : g.vh * .36;
    let dx = qx - g.L - s * (h.x / 1000) * g.W, dy = qy - g.T - s * (h.y / 600) * g.H;
    dx = Math.min(-g.L, Math.max(g.vw - g.L - s * g.W, dx));
    if (!g.portrait) dy = Math.min(-g.T, Math.max(g.vh - g.T - s * g.H, dy));
    const sy = g.T + dy + s * (h.y / 600) * g.H;
    return { g, sy, tr: `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${s})` };
  }
  function placeCam(cam, g) { Object.assign(cam.style, { width: g.W + 'px', height: g.H + 'px', left: g.L + 'px', top: g.T + 'px' }); }

  /* ---------- الطبقات والانتقالات ---------- */
  function newLayer(si, sl, dir) {
    const sc = st.scenes[si], p = `sh-${st.id}-${si}-${Date.now() % 100000}`;
    const L = document.createElement('div'); L.className = 'sh-layer';
    L.innerHTML = `<div class="sh-cam">${drawArt(sc.art, p, 'رسم رمزي: ' + sc.t)}<span class="sh-ring" hidden></span></div><div class="grain"></div>`;
    const cam = L.firstChild, c = camFor(sl); placeCam(cam, c.g);
    cam.style.transition = 'none'; cam.style.transform = c.tr;
    const stage = el('sh-stage'), old = layer;
    stage.appendChild(L);
    if (old) {
      const still = document.documentElement.classList.contains('still');
      L.classList.add(dir < 0 ? 'in-back' : 'in-fwd');
      old.classList.add(dir < 0 ? 'out-back' : 'out-fwd');
      setTimeout(() => old.remove(), still ? 0 : 1100);
    }
    layer = L; layerScene = si;
    requestAnimationFrame(() => requestAnimationFrame(() => { cam.style.transition = ''; }));
  }
  function moveCam(sl) {
    const cam = layer.querySelector('.sh-cam'), c = camFor(sl); placeCam(cam, c.g); cam.style.transform = c.tr;
    const ring = layer.querySelector('.sh-ring');
    if (sl.k === 'topic') { const h = st.scenes[sl.i].hs[sl.j]; ring.style.left = h.x / 10 + '%'; ring.style.top = h.y / 6 + '%'; ring.hidden = false; ring.classList.remove('pop'); void ring.offsetWidth; ring.classList.add('pop'); }
    else ring.hidden = true;
    layer.classList.toggle('dim', sl.k === 'ask' || sl.k === 'quiz' || sl.k === 'end' || sl.k === 'title');
  }

  /* ---------- محتوى الشريحة ---------- */
  function caption(sl) {
    const { AR, refLabel, refUrl, esc } = Q, n = st.scenes.length;
    if (sl.k === 'title') return `<div class="cap center title"><span class="kick">قصة</span><h2>${st.full}</h2><p>${st.tag}</p><span class="hint">للانتقال: المسافة أو السهم ← أو المس الشاشة أو اسحب</span></div>`;
    const sc = st.scenes[sl.i];
    if (sl.k === 'scene') return `<div class="cap card scene"><span class="kick">المشهد ${AR(sl.i + 1)} من ${AR(n)}</span><h2>${sc.t}</h2><div class="refs">${sc.refs.map(r => `<a href="${refUrl(r)}" target="_blank" rel="noopener noreferrer">${refLabel(r)}</a>`).join('')}</div></div>`;
    if (sl.k === 'topic') { const h = sc.hs[sl.j]; return `<div class="cap card topic"><span class="kick">معلومة ${AR(sl.j + 1)} من ${AR(sc.hs.length)} — ${sc.t}</span><h2>${h.l}</h2><p>${h.t}</p></div>`; }
    if (sl.k === 'ask') {
      const t = sc.task; let task = '';
      if (t && t.type === 'choice') task = `<div class="opts">${t.o.map((o, k) => `<button class="opt" data-sh-opt="${k}">${o}</button>`).join('')}</div><div class="fb" id="sh-fb" role="status"></div>`;
      if (t && t.type === 'order') { const r = rng(sl.i * 31 + st.id.length); const sh = t.items.map((v, k) => [v, k]).sort(() => r() - .5); task = `<p class="sub">${t.q}</p><div class="picked" id="sh-picked"></div><div class="opts">${sh.map(([v, k]) => `<button class="opt" data-sh-ord="${k}">${v}</button>`).join('')}</div><div class="fb" id="sh-fb" role="status"></div>`; }
      return `<div class="cap center ask"><span class="kick">سؤال للنقاش · ${sc.t}</span><h2>${sc.q}</h2>${t && t.type === 'choice' ? `<p class="sub">${t.q}</p>` : ''}${task}</div>`;
    }
    if (sl.k === 'quiz') { const q = st.quiz[sl.j]; return `<div class="cap center quiz"><span class="kick">المراجعة الختامية · سؤال ${AR(sl.j + 1)} من ${AR(st.quiz.length)}</span><h2>${q.q}</h2><div class="opts">${q.o.map((o, k) => `<button class="opt" data-sh-qa="${k}">${o}</button>`).join('')}</div><div class="fb" id="sh-fb" role="status"></div></div>`; }
    const nx = Qisas.next(st.id);
    return `<div class="cap center end"><div class="stars" aria-hidden="true">★ ★ ★</div><h2>أحسنتم! انتهت قصة ${st.full}</h2><p>اسأل الطفل: ما أجمل شيء تعلّمته من هذه القصة؟</p>
      <div class="acts"><a class="btn" href="#/show/${nx.id}/1">القصة التالية: ${nx.full}</a><button class="btn sec" data-sh="restart">أعد العرض</button><a class="btn sec" href="#/story/${st.id}/1">صفحة التحضير</a><a class="btn sec" href="#/">كل القصص</a></div></div>`;
  }
  function notes(sl) {
    const { refLabel, refUrl } = Q;
    if (sl.k === 'title') return `<h3>${st.full}</h3><p>عدد الشرائح: ${slides.length}. كل مشهد: شريحة عامة، ثم شريحة لكل معلومة، ثم سؤال للنقاش.</p><ol>${st.scenes.map(s => `<li>${s.t}</li>`).join('')}</ol>`;
    if (sl.k === 'quiz' || sl.k === 'end') return `<h3>مفتاح المراجعة</h3><ol>${st.quiz.map(q => `<li>${q.q}<br><b>${q.o[q.a]}</b> — ${q.why}</li>`).join('')}</ol>`;
    const sc = st.scenes[sl.i];
    return `<h3>${sc.t}</h3>
      <h4>ما يحكيه الراوي <small>(بالمعنى — ليس نصًا شرعيًا)</small></h4><p>${sc.say}</p>
      <h4>الهدف التعليمي</h4><p>${sc.goal}</p>
      <h4>تذكير للراوي</h4><p>${sc.nr.remind}</p>
      <h4>تنبيه: لا تجزم بما يلي</h4><p class="caution">${sc.nr.caution}</p>
      <h4>نشاط صغير</h4><p>${sc.act}</p>
      <h4>المراجع</h4><ul>${sc.refs.map(r => `<li><a href="${refUrl(r)}" target="_blank" rel="noopener noreferrer">${refLabel(r)}</a></li>`).join('')}</ul>`;
  }

  /* ---------- الذهاب إلى شريحة ---------- */
  function goTo(n, silent) {
    n = Math.max(0, Math.min(slides.length - 1, n));
    const dir = n >= idx ? 1 : -1, sl = slides[n], si = artOf(sl);
    idx = n;
    if (!layer || si !== layerScene) newLayer(si, sl, dir);
    moveCam(sl);
    const cap = el('sh-cap');
    cap.innerHTML = Q.saw(caption(sl)); const cf = camFor(sl); cap.className = 'sh-cap k-' + sl.k + (sl.k === 'topic' && !cf.g.portrait && cf.sy > innerHeight * .5 ? ' cap-top' : ''); void cap.offsetWidth; cap.classList.add('enter');
    el('sh-notes-body').innerHTML = Q.saw(notes(sl));
    el('sh-count').textContent = `${Q.AR(n + 1)} / ${Q.AR(slides.length)}`;
    el('sh-bar').style.width = ((n + 1) / slides.length * 100) + '%';
    el('sh-ttl').textContent = sl.k === 'title' || sl.k === 'quiz' || sl.k === 'end' ? st.full : `${st.name} · ${st.scenes[sl.i].t}`;
    el('sh-prev').disabled = n === 0; el('sh-next').disabled = n === slides.length - 1;
    document.querySelectorAll('#sh-index [data-to]').forEach(b => b.toggleAttribute('aria-current', +b.dataset.to <= n && (+b.dataset.next || 1e9) > n));
    try { history.replaceState(null, '', `#/show/${st.id}/${n + 1}`); } catch (e) { }
    document.title = `${el('sh-ttl').textContent} — عرض`;
    if (!silent) {
      if (sl.k === 'topic') Q.Sound.play(st.scenes[sl.i].hs[sl.j].s || 'click');
      else if (sl.k === 'end') Q.Sound.play('chime');
      else Q.Sound.play('page');
    }
    if (sl.k === 'ask' || sl.k === 'quiz' || sl.k === 'end') restore(sl);
    schedule();
  }
  const next = () => { if (idx < slides.length - 1) goTo(idx + 1); };
  const prev = () => { if (idx > 0) goTo(idx - 1); };

  /* ---------- مهام الشرائح ---------- */
  function fb(ok, msg) { const f = el('sh-fb'); if (f) { f.className = 'fb on ' + (ok ? 'ok' : 'try'); f.textContent = msg; } }
  function restore(sl) {
    const a = V.answered[st.id + ':' + idx]; if (!a) return;
    if (a.right != null) { const b = el('sh-cap').querySelector(`[data-sh-opt="${a.right}"],[data-sh-qa="${a.right}"]`); if (b) b.classList.add('right'); fb(true, a.msg); }
    if (a.step) { const t = st.scenes[sl.i].task; for (let k = 0; k < a.step; k++) putOrder(t, k); if (a.step === t.items.length) fb(true, t.ok); }
  }
  function putOrder(t, k) { const b = el('sh-cap').querySelector(`[data-sh-ord="${k}"]`); if (b) b.hidden = true; el('sh-picked').insertAdjacentHTML('beforeend', `<div class="it"><b>${Q.AR(k + 1)}</b>${t.items[k]}</div>`); }
  function wrong(b, msg) { b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); fb(false, msg); Q.Sound.play('soft'); }
  function onTask(b) {
    const sl = slides[idx], key = st.id + ':' + idx, a = V.answered[key] || (V.answered[key] = {});
    if (b.dataset.shOpt != null) {
      const t = st.scenes[sl.i].task, k = +b.dataset.shOpt; if (a.right != null) return;
      if (k === t.a) { a.right = k; a.msg = t.ok; b.classList.add('right'); fb(true, t.ok); Q.Sound.play('ok'); } else wrong(b, t.no || 'حاول مرة أخرى.');
    } else if (b.dataset.shQa != null) {
      const q = st.quiz[sl.j], k = +b.dataset.shQa; if (a.right != null) return;
      if (k === q.a) { a.right = k; a.msg = 'أحسنت! ' + q.why; b.classList.add('right'); fb(true, a.msg); Q.Sound.play('ok'); } else { b.disabled = true; wrong(b, 'قريب! حاول مرة أخرى بلطف.'); }
    } else if (b.dataset.shOrd != null) {
      const t = st.scenes[sl.i].task, k = +b.dataset.shOrd; a.step = a.step || 0;
      if (k === a.step) { putOrder(t, k); a.step++; Q.Sound.play(a.step === t.items.length ? 'ok' : 'click'); if (a.step === t.items.length) fb(true, t.ok); else el('sh-fb').className = 'fb'; }
      else wrong(b, 'ليست هذه الخطوة التالية، فكّر مرة أخرى.');
    }
  }

  /* ---------- العرض التلقائي ---------- */
  const DUR = { title: 6000, scene: 7000, topic: 9000 };
  function schedule() {
    clearTimeout(autoT); const bar = el('sh-timer'); bar.classList.remove('run');
    const k = slides[idx].k;
    if (!V.auto || !DUR[k] || idx >= slides.length - 1) return;
    bar.style.animationDuration = DUR[k] + 'ms'; void bar.offsetWidth; bar.classList.add('run');
    autoT = setTimeout(next, DUR[k]);
  }

  /* ---------- أدوات ---------- */
  function syncBtns() {
    const { I, Sound } = Q, still = document.documentElement.classList.contains('still');
    el('sh-auto').setAttribute('aria-pressed', V.auto); el('sh-auto').innerHTML = (V.auto ? I.pause : I.play) + `<span class="lbl">${V.auto ? 'إيقاف التلقائي' : 'عرض تلقائي'}</span>`;
    el('sh-notes-btn').setAttribute('aria-pressed', V.notes); el('sh-notes').hidden = !V.notes;
    el('sh-sound').setAttribute('aria-pressed', Sound.muted); el('sh-sound').innerHTML = (Sound.muted ? I.mute : I.sound) + `<span class="lbl">${Sound.muted ? 'مكتوم' : 'الصوت'}</span>`;
    el('sh-motion').setAttribute('aria-pressed', still); el('sh-motion').innerHTML = I.still + `<span class="lbl">${still ? 'تشغيل الحركة' : 'إيقاف الحركة'}</span>`;
  }
  function fullscreen() {
    try {
      const d = document, r = d.documentElement;
      if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      else { const p = (r.requestFullscreen || r.webkitRequestFullscreen).call(r); if (p && p.catch) p.catch(e => console.warn("ملء الشاشة غير متاح:", e)); }
    } catch (e) { console.warn('ملء الشاشة غير متاح:', e); }
  }
  function toggleIndex(force) { const x = el('sh-index'); x.hidden = force != null ? !force : !x.hidden; if (!x.hidden) { const c = x.querySelector('[aria-current]'); (c || x.querySelector('button')).focus(); } }

  /* ---------- الهيكل ---------- */
  function mountDOM() {
    if (el('show')) return;
    const { I } = Q;
    document.body.insertAdjacentHTML('beforeend', `
    <div class="show" id="show" hidden role="region" aria-roledescription="عرض شرائح" aria-label="عرض القصة">
      <div class="sh-stage" id="sh-stage"></div>
      <div class="sh-shade" aria-hidden="true"></div>
      <div class="sh-cap" id="sh-cap" aria-live="polite"></div>
      <button class="sh-nav sh-prev ctl" id="sh-prev" aria-label="الشريحة السابقة">${I.prev}</button>
      <button class="sh-nav sh-next ctl" id="sh-next" aria-label="الشريحة التالية">${I.next}</button>
      <div class="sh-top ctl">
        <button class="sh-b" id="sh-exit" aria-label="الخروج من العرض">${I.x}<span class="lbl">خروج</span></button>
        <span class="sh-ttl" id="sh-ttl"></span>
        <span class="sh-count" id="sh-count"></span>
        <div class="sh-tools">
          <button class="sh-b" id="sh-index-btn" aria-label="فهرس المشاهد">${I.list}<span class="lbl">الفهرس</span></button>
          <button class="sh-b" id="sh-notes-btn" aria-pressed="false" aria-label="ملاحظات الراوي">${I.narr}<span class="lbl">ملاحظات الراوي</span></button>
          <button class="sh-b" id="sh-auto" aria-pressed="false" aria-label="عرض تلقائي"></button>
          <button class="sh-b" id="sh-sound" aria-label="كتم الصوت"></button>
          <button class="sh-b" id="sh-motion" aria-label="إيقاف الحركة"></button>
          <button class="sh-b" id="sh-fs" aria-label="ملء الشاشة">${I.fs}<span class="lbl">ملء الشاشة</span></button>
        </div>
      </div>
      <div class="sh-prog" aria-hidden="true"><i id="sh-bar"></i><b id="sh-timer"></b></div>
      <aside class="sh-notes" id="sh-notes" hidden aria-label="ملاحظات الراوي"><div class="nh">${I.narr}ملاحظات الراوي <small>(N)</small></div><div id="sh-notes-body"></div></aside>
      <div class="sh-index" id="sh-index" hidden role="dialog" aria-label="فهرس المشاهد"></div>
      <div class="sh-keys ctl" aria-hidden="true">← التالي · → السابق · N الملاحظات · F ملء الشاشة</div>
    </div>`);
    const S = el('show');
    S.addEventListener('click', e => {
      const b = e.target.closest('button,a');
      if (b) {
        e.stopPropagation();
        if (b.id === 'sh-next') return next();
        if (b.id === 'sh-prev') return prev();
        if (b.id === 'sh-exit') return exit();
        if (b.id === 'sh-fs') return fullscreen();
        if (b.id === 'sh-index-btn') return toggleIndex();
        if (b.id === 'sh-notes-btn') { V.notes = !V.notes; syncBtns(); return; }
        if (b.id === 'sh-auto') { V.auto = !V.auto; syncBtns(); schedule(); Q.Sound.play('click'); return; }
        if (b.id === 'sh-sound') { Q.Sound.muted = !Q.Sound.muted; Q.syncTools(); syncBtns(); if (!Q.Sound.muted) Q.Sound.play('click'); return; }
        if (b.id === 'sh-motion') { Q.S.still = !Q.S.still; Q.syncTools(); syncBtns(); return; }
        if (b.dataset.to != null) { toggleIndex(false); return goTo(+b.dataset.to); }
        if (b.dataset.sh === 'restart') { V.answered = {}; Object.keys(V.answered); return goTo(0); }
        if (b.matches('.opt')) return onTask(b);
        return; // روابط عادية
      }
    });
    // اللمس والنقر على الشريحة: التالي، والحافة اليمنى: السابق
    let px = null, py = null, pt = 0;
    const stageArea = e => !e.target.closest('.sh-cap .opts, .sh-cap a, .sh-cap button, .sh-notes, .sh-index, .sh-top, .sh-nav');
    S.addEventListener('pointerdown', e => { if (!stageArea(e)) { px = null; return; } px = e.clientX; py = e.clientY; pt = Date.now(); });
    S.addEventListener('pointerup', e => {
      if (px == null) return; const dx = e.clientX - px, dy = e.clientY - py; px = null;
      if (!el('sh-index').hidden) return toggleIndex(false);
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) return dx < 0 ? next() : prev();
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && Date.now() - pt < 600) return e.clientX > innerWidth * .8 ? prev() : next();
    });
    // إظهار الأدوات عند تحريك المؤشر، وإخفاؤها بعد سكون
    let idleT = null;
    S.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; S.classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(() => S.classList.add('idle'), 2800); });
    window.addEventListener('resize', () => { if (!S.hidden && layer) moveCam(slides[idx]); });
    document.addEventListener('keydown', onKey, true);
  }
  function onKey(e) {
    const S = el('show'); if (!S || S.hidden) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key, c = e.code, onBtn = (e.target.tagName || '') === 'BUTTON' || (e.target.tagName || '') === 'A';
    const stop = () => { e.preventDefault(); e.stopPropagation(); };
    if (!el('sh-index').hidden && k === 'Escape') { stop(); return toggleIndex(false); }
    if (k === 'ArrowLeft' || k === 'PageDown' || k === ' ' || (k === 'Enter' && !onBtn)) { stop(); return next(); }
    if (k === 'ArrowRight' || k === 'PageUp' || k === 'Backspace') { stop(); return prev(); }
    if (k === 'Home') { stop(); return goTo(0); }
    if (k === 'End') { stop(); return goTo(slides.length - 1); }
    if (c === 'KeyN') { stop(); V.notes = !V.notes; return syncBtns(); }
    if (c === 'KeyF') { stop(); return fullscreen(); }
    if (c === 'KeyM') { stop(); Q.Sound.muted = !Q.Sound.muted; Q.syncTools(); return syncBtns(); }
    if (c === 'KeyP') { stop(); V.auto = !V.auto; syncBtns(); return schedule(); }
    if (c === 'KeyG') { stop(); return toggleIndex(); }
    if (k === 'Escape' && V.notes) { stop(); V.notes = false; return syncBtns(); }
  }

  function open(story, n) {
    Q = window.QA; mountDOM();
    if (st !== story) { st = story; slides = build(story); layer = null; layerScene = -1; el('sh-stage').innerHTML = ''; V.answered = {}; }
    const ix = el('sh-index'), sceneStarts = [0, ...story.scenes.map((_, i) => slides.findIndex(x => x.k === 'scene' && x.i === i)), slides.findIndex(x => x.k === 'quiz')];
    const names = ['البداية', ...story.scenes.map(s => s.t), 'المراجعة الختامية'];
    ix.innerHTML = `<h3>فهرس المشاهد</h3>` + names.map((t, k) => `<button data-to="${sceneStarts[k]}" data-next="${sceneStarts[k + 1] || ''}"><span class="n">${k === 0 ? '◆' : k === names.length - 1 ? '★' : Q.AR(k)}</span>${t}</button>`).join('');
    document.body.dataset.theme = story.id;
    const S = el('show'); S.hidden = false; S.dataset.theme = story.id; document.documentElement.classList.add('showing');
    syncBtns();
    goTo(Math.max(0, Math.min(slides.length - 1, (n || 1) - 1)), true);
    S.focus && S.setAttribute('tabindex', '-1'); S.focus({ preventScroll: true });
  }
  function close() {
    const S = el('show'); if (!S || S.hidden) return;
    clearTimeout(autoT); V.auto = false; S.hidden = true; document.documentElement.classList.remove('showing');
    try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { }
  }
  function exit() { const id = st ? st.id : ''; close(); location.hash = '#/'; }
  return { open, close, slideOf, isOpen: () => { const S = el('show'); return !!S && !S.hidden; } };
})();
