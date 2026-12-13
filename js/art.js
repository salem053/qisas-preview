/* =========================================================
   أدوات الرسم الرمزي (SVG) — لا تُرسم أي هيئة بشرية إطلاقًا
   كل مشهد في مساحة 1000×600. المعرّفات تُسبق ببادئة فريدة p
   ========================================================= */
const rng = seed => { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647) / 2147483647; };
const f1 = n => Math.round(n * 10) / 10;

const T = {
  sky(p, top, bot, mid) {
    return `<defs><linearGradient id="${p}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/>${mid ? `<stop offset=".6" stop-color="${mid}"/>` : ''}<stop offset="1" stop-color="${bot}"/></linearGradient></defs><rect width="1000" height="600" fill="url(#${p}-sky)"/>`;
  },
  glow(p, id, x, y, r, col, op = .6) {
    return `<defs><radialGradient id="${p}-${id}"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${p}-${id})"/>`;
  },
  sun(p, x, y, r = 46, col = '#ffd46e') {
    return T.glow(p, 'sg' + x, x, y, r * 3.4, col, .55) + `<g class="amb pulse"><circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/><circle cx="${x - r * .25}" cy="${y - r * .25}" r="${r * .55}" fill="#fff" opacity=".22"/></g>`;
  },
  moon(p, x, y, r = 34) {
    return T.glow(p, 'mg', x, y, r * 3, '#fff3c4', .35) +
      `<defs><mask id="${p}-mm"><rect width="1000" height="600" fill="#fff"/><circle cx="${x + r * .5}" cy="${y - r * .25}" r="${r * .88}" fill="#000"/></mask></defs><circle cx="${x}" cy="${y}" r="${r}" fill="#fff3c9" mask="url(#${p}-mm)"/>`;
  },
  stars(seed, n = 40, ymax = 300, xmin = 0, xmax = 1000) {
    const r = rng(seed); let s = '';
    for (let i = 0; i < n; i++) {
      const x = xmin + r() * (xmax - xmin), y = r() * ymax, rr = .9 + r() * 2.1;
      s += `<circle class="amb tw" style="animation-delay:-${f1(r() * 4)}s" cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="#fffbe8"/>`;
    }
    return `<g>${s}</g>`;
  },
  sparkle(x, y, s = 1, col = '#fff6cf') {
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="amb tw"><path d="M0-22 C3-6 6-3 22 0 C6 3 3 6 0 22 C-3 6-6 3-22 0 C-6-3-3-6 0-22Z" fill="${col}"/></g></g>`;
  },
  cloud(x, y, s = 1, op = .92, dur = 26, col = '#fff') {
    return `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}"><g class="amb drift" style="animation-duration:${dur}s"><g fill="${col}"><ellipse cx="0" cy="0" rx="64" ry="24"/><ellipse cx="34" cy="-16" rx="40" ry="30"/><ellipse cx="-30" cy="-10" rx="34" ry="24"/><ellipse cx="72" cy="2" rx="36" ry="18"/></g></g></g>`;
  },
  waves(y, col, amp = 12, dur = 9, op = 1, rev = false) {
    let d = `M-400 ${y}`;
    for (let i = 0, x = -400; x < 1400; x += 100, i++) d += ` q50 ${i % 2 ? amp : -amp} 100 0`;
    d += ' L1400 640 L-400 640Z';
    return `<g class="amb wave" style="animation-duration:${dur}s;${rev ? 'animation-direction:reverse' : ''}"><path d="${d}" fill="${col}" opacity="${op}"/></g>`;
  },
  hill(d, fill, op = 1) { return `<path d="${d}" fill="${fill}" opacity="${op}"/>`; },
  palm(x, y, s = 1, dates = false, h = 200) {
    let fr = '';
    [-178, -148, -118, -88, -58, -28, 2, 158].forEach((a, i) => {
      fr += `<path d="M0 0 Q48 -30 112 -4 Q56 -10 0 0Z" transform="rotate(${a})" fill="${i % 2 ? '#3d8a4c' : '#4f9e57'}"/><path d="M4 -1 Q50 -18 104 -5" transform="rotate(${a})" stroke="#2c6a3a" stroke-width="2" fill="none"/>`;
    });
    let dt = '';
    if (dates) { const r = rng(x + y); for (let i = 0; i < 26; i++) dt += `<circle cx="${f1(-22 + r() * 44)}" cy="${f1(8 + r() * 34)}" r="${f1(5 + r() * 2.5)}" fill="${r() > .5 ? '#c4682a' : '#a24f1e'}"/>`; }
    let rings = '';
    for (let k = 20; k < h - 10; k += 18) rings += `<path d="M-8 ${-k} q8 5 16 0" stroke="#6b4426" stroke-width="2.5" fill="none" opacity=".6"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 C 6 ${-h * .3} -6 ${-h * .65} 6 ${-h}" stroke="#93613a" stroke-width="18" fill="none" stroke-linecap="round"/><g transform="translate(0 0)">${rings}</g><g transform="translate(6 ${-h})"><g class="amb sway-s">${fr}${dt}</g></g></g>`;
  },
  tree(x, y, s = 1, col = '#4f9a55', fruit = null, seed = 1) {
    let fr = '';
    if (fruit) { const r = rng(seed * 7 + 3); for (let i = 0; i < 9; i++) fr += `<circle cx="${f1(-50 + r() * 100)}" cy="${f1(-160 + r() * 90)}" r="6.5" fill="${fruit}"/>`; }
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-10 0 L-7 -95 L7 -95 L10 0Z" fill="#7a4e2d"/><g class="amb sway"><circle cx="0" cy="-125" r="56" fill="${col}"/><circle cx="-42" cy="-98" r="38" fill="${col}"/><circle cx="42" cy="-100" r="40" fill="${col}"/><circle cx="-10" cy="-158" r="34" fill="#fff" opacity=".12"/>${fr}</g></g>`;
  },
  olive(x, y, s = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0 C-10 -30 4 -50 -4 -80 M2 0 C8 -30 -2 -55 10 -78" stroke="#6d5a43" stroke-width="9" fill="none" stroke-linecap="round"/><g class="amb sway"><ellipse cx="0" cy="-105" rx="62" ry="36" fill="#7f9a6a"/><ellipse cx="-34" cy="-86" rx="34" ry="20" fill="#8ea877"/><ellipse cx="30" cy="-120" rx="34" ry="22" fill="#94ad7c"/></g></g>`;
  },
  flower(x, y, col = '#f28aa0', s = 1) {
    let pe = ''; for (let a = 0; a < 360; a += 72) pe += `<ellipse cx="0" cy="-8" rx="5" ry="8" transform="rotate(${a})" fill="${col}"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q3 -14 0 -28" stroke="#4a8a4a" stroke-width="3" fill="none"/><g transform="translate(0 -32)"><g class="amb sway-s">${pe}<circle r="4.5" fill="#ffd45e"/></g></g></g>`;
  },
  flowers(seed, n, x0, x1, y0, y1, cols = ['#f28aa0', '#ffd45e', '#ffffff', '#c59cf0']) {
    const r = rng(seed); let s = '';
    for (let i = 0; i < n; i++) s += T.flower(f1(x0 + r() * (x1 - x0)), f1(y0 + r() * (y1 - y0)), cols[i % cols.length], .8 + r() * .5);
    return s;
  },
  grass(seed, n, x0, x1, y, col = '#3f8a46', h = 22) {
    const r = rng(seed); let d = '';
    for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), hh = h * (.6 + r() * .8); d += `M${f1(x)} ${y} q${f1(-4 + r() * 8)} ${f1(-hh / 2)} ${f1(-6 + r() * 12)} ${f1(-hh)} `; }
    return `<path d="${d}" stroke="${col}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  },
  wheat(seed, n, x0, x1, y, h = 110) {
    const r = rng(seed); let s = '';
    for (let i = 0; i < n; i++) {
      const x = f1(x0 + r() * (x1 - x0)), hh = f1(h * (.75 + r() * .4)), d = f1(-r() * 3);
      s += `<g transform="translate(${x} ${y})"><g class="amb sway" style="animation-delay:${d}s;animation-duration:${f1(3.5 + r() * 2)}s"><path d="M0 0 Q6 ${-hh * .5} 16 ${-hh}" stroke="#c99a3c" stroke-width="3" fill="none"/><ellipse cx="18" cy="${-hh - 8}" rx="6" ry="15" transform="rotate(28 18 ${-hh - 8})" fill="#e2b552"/></g></g>`;
    }
    return s;
  },
  mountain(d, fill, shade) { return `<path d="${d}" fill="${fill}"/>${shade ? `<path d="${shade}" fill="#000" opacity=".12"/>` : ''}`; },
  cave(x, y, w = 80, h = 70, glow = false, p = '') {
    return (glow ? T.glow(p, 'cv', x, y - h / 2, w * 1.3, '#ffe7a6', .5) : '') + `<path d="M${x - w / 2} ${y} Q${x - w / 2} ${y - h} ${x} ${y - h} Q${x + w / 2} ${y - h} ${x + w / 2} ${y}Z" fill="#2b1f17"/><path d="M${x - w / 2 + 8} ${y} Q${x - w / 2 + 8} ${y - h + 14} ${x} ${y - h + 14}" stroke="#000" stroke-width="5" fill="none" opacity=".25"/>`;
  },
  house(x, y, w = 70, h = 56, col = '#e8c79a', lit = false) {
    const win = lit ? '#ffd36b' : '#7a5a3c';
    return `<g transform="translate(${x} ${y})"><rect x="0" y="${-h}" width="${w}" height="${h}" fill="${col}"/><rect x="-3" y="${-h - 6}" width="${w + 6}" height="8" rx="2" fill="#000" opacity=".12"/><rect x="${w * .38}" y="${-h * .55}" width="${w * .24}" height="${h * .55}" rx="${w * .12}" fill="#6b4a30"/><rect x="${w * .1}" y="${-h * .78}" width="${w * .16}" height="${h * .2}" rx="3" fill="${win}"${lit ? ' class="amb glowp"' : ''}/><rect x="${w * .74}" y="${-h * .78}" width="${w * .16}" height="${h * .2}" rx="3" fill="${win}"/></g>`;
  },
  ark(x, y, s = 1, anim = 'bob') {
    let pl = ''; for (let k = 12; k < 64; k += 12) pl += `<path d="M${-160 + k * .5} ${k} Q0 ${k + 16} ${160 - k * .5} ${k}" stroke="#5a3519" stroke-width="2" fill="none" opacity=".5"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="amb ${anim}"><rect x="-74" y="-62" width="148" height="62" rx="6" fill="#b98250"/><path d="M-90 -60 L0 -100 L90 -60Z" fill="#8f5a2e"/><rect x="-54" y="-44" width="22" height="18" rx="4" fill="#5a3519"/><rect x="-10" y="-44" width="22" height="18" rx="4" fill="#5a3519"/><rect x="34" y="-44" width="22" height="18" rx="4" fill="#5a3519"/><path d="M-185 -2 Q0 22 185 -2 L140 70 Q0 88 -140 70Z" fill="#a8703f"/>${pl}<path d="M-185 -2 Q0 22 185 -2" stroke="#6e4220" stroke-width="5" fill="none"/></g></g>`;
  },
  arkFrame(x, y, s = 1) {
    let ribs = ''; for (let i = -150; i <= 150; i += 30) ribs += `<path d="M${i} -6 Q${i * .85} 50 ${i * .75} 68" stroke="#9a6638" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-185 -2 Q0 22 185 -2" stroke="#8a5a30" stroke-width="9" fill="none"/>${ribs}<path d="M-140 70 Q0 88 140 70" stroke="#8a5a30" stroke-width="9" fill="none"/><path d="M-160 30 Q0 50 160 30 L150 50 Q0 66 -150 50Z" fill="#b98250"/><path d="M-120 70 L-110 98 M120 70 L110 98 M0 82 L0 100" stroke="#6e4a2a" stroke-width="8"/></g>`;
  },
  planks(x, y) {
    let s = ''; for (let i = 0; i < 5; i++) s += `<rect x="${x - 70 + i * 4}" y="${y - i * 11}" width="150" height="10" rx="3" fill="${i % 2 ? '#c08a56' : '#a8733f'}"/>`;
    return s + `<g fill="#555"><circle cx="${x + 110}" cy="${y + 4}" r="3"/><circle cx="${x + 120}" cy="${y + 2}" r="3"/><circle cx="${x + 115}" cy="${y - 4}" r="3"/></g>`;
  },
  box(x, y, s = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="amb bob"><rect x="-46" y="-34" width="92" height="40" rx="8" fill="#b77d45"/><rect x="-50" y="-44" width="100" height="14" rx="6" fill="#9a6232"/><path d="M-40 -18 H40 M-40 -6 H40" stroke="#7d4b22" stroke-width="2" opacity=".6"/><circle cx="0" cy="-37" r="4" fill="#e6c07a"/></g></g>`;
  },
  reeds(seed, n, x0, x1, y, h = 120) {
    const r = rng(seed); let s = '';
    for (let i = 0; i < n; i++) {
      const x = f1(x0 + r() * (x1 - x0)), hh = f1(h * (.6 + r() * .6));
      s += `<g transform="translate(${x} ${y})"><g class="amb sway" style="animation-delay:-${f1(r() * 4)}s"><path d="M0 0 Q4 ${-hh / 2} 0 ${-hh}" stroke="#5f8f3e" stroke-width="4" fill="none"/><path d="M0 ${-hh} l-12 -16 M0 ${-hh} l0 -20 M0 ${-hh} l12 -16 M0 ${-hh} l-7 -19 M0 ${-hh} l7 -19" stroke="#7fae55" stroke-width="3" stroke-linecap="round"/></g></g>`;
    }
    return s;
  },
  well(x, y) {
    return `<g transform="translate(${x} ${y})"><path d="M-70 -40 L-70 0 Q0 22 70 0 L70 -40Z" fill="#a48a6a"/><ellipse cx="0" cy="-40" rx="70" ry="16" fill="#8b7254"/><ellipse cx="0" cy="-40" rx="56" ry="10" fill="#3d6b8a"/><ellipse cx="-10" cy="-42" rx="20" ry="3" fill="#9fd0ea" class="amb shimmer"/><path d="M-60 -40 L-60 -130 M60 -40 L60 -130 M-70 -128 H70" stroke="#7a4e2d" stroke-width="9" stroke-linecap="round"/><path d="M0 -128 V-80" stroke="#5a4030" stroke-width="2.5"/><path d="M-12 -82 h24 l-4 22 h-16z" fill="#8a5a30"/><g fill="#8b7a62" opacity=".7"><rect x="-56" y="-30" width="26" height="10" rx="3"/><rect x="-20" y="-24" width="26" height="10" rx="3"/><rect x="18" y="-28" width="26" height="10" rx="3"/></g></g>`;
  },
  sheep(x, y, s = 1, flip = false) {
    return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><path d="M-18 0 v14 M14 0 v14 M-8 2 v14 M6 2 v14" stroke="#4a3a30" stroke-width="4" stroke-linecap="round"/><g fill="#fbf7ee"><circle cx="-16" cy="-6" r="13"/><circle cx="0" cy="-12" r="15"/><circle cx="16" cy="-6" r="13"/><circle cx="0" cy="0" r="14"/></g><ellipse cx="-30" cy="-10" rx="9" ry="7" fill="#4a3a30"/><circle cx="-33" cy="-12" r="1.6" fill="#fff"/></g>`;
  },
  camel(x, y, s = 1, col = '#7a5638') {
    return `<g transform="translate(${x} ${y}) scale(${s})" fill="${col}"><ellipse cx="0" cy="-48" rx="40" ry="18"/><ellipse cx="-4" cy="-64" rx="20" ry="16"/><path d="M34 -52 Q52 -60 52 -86 L60 -88 Q66 -60 42 -40Z"/><ellipse cx="60" cy="-90" rx="12" ry="7"/><path d="M-30 -40 l-3 40 M-16 -38 l1 38 M20 -38 l-1 38 M32 -40 l3 40" stroke="${col}" stroke-width="7" stroke-linecap="round"/></g>`;
  },
  birds(x, y, n = 3, dur = 24, col = '#3b3b3b', s = 1) {
    let b = '';
    for (let i = 0; i < n; i++) b += `<g transform="translate(${i * 34} ${(i % 2) * 16})"><g class="amb flap" style="animation-delay:-${i * .3}s"><path d="M0 0 q9 -9 18 0 q9 -9 18 0" stroke="${col}" stroke-width="3" fill="none" stroke-linecap="round"/></g></g>`;
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="amb fly" style="animation-duration:${dur}s">${b}</g></g>`;
  },
  column(x, y, h = 260, col = '#e3c58f') {
    return `<g transform="translate(${x} ${y})"><rect x="-26" y="${-h}" width="52" height="${h}" fill="${col}"/><rect x="-20" y="${-h}" width="6" height="${h}" fill="#000" opacity=".06"/><rect x="8" y="${-h}" width="6" height="${h}" fill="#000" opacity=".06"/><path d="M-40 ${-h} Q0 ${-h - 46} 40 ${-h}Z" fill="#c9a46a"/><rect x="-42" y="${-h - 2}" width="84" height="10" rx="3" fill="#b88f54"/><rect x="-34" y="-12" width="68" height="12" fill="#b88f54"/></g>`;
  },
  arch(x, y, w, h, fill, inner) {
    return `<path d="M${x - w / 2} ${y} V${y - h + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${y - h + w / 2} V${y}Z" fill="${fill}"/>` + (inner ? `<path d="M${x - w / 2 + 22} ${y} V${y - h + w / 2 + 6} A${w / 2 - 22} ${w / 2 - 22} 0 0 1 ${x + w / 2 - 22} ${y - h + w / 2 + 6} V${y}Z" fill="${inner}"/>` : '');
  },
  lamp(p, x, y, chain = 60) {
    return `<path d="M${x} ${y - chain} V${y - 14}" stroke="#8a6a3a" stroke-width="2"/>` + T.glow(p, 'lp' + x, x, y + 10, 90, '#ffd88a', .6) +
      `<g class="amb glowp"><path d="M${x - 18} ${y - 14} h36 l-8 34 h-20z" fill="#e8b452"/><path d="M${x - 10} ${y + 20} h20 l-10 14z" fill="#c98f32"/><ellipse cx="${x}" cy="${y + 4}" rx="7" ry="10" fill="#fff4c4"/></g>`;
  },
  lantern(p, x, y) {
    return T.glow(p, 'ln' + x, x, y, 70, '#ffd27a', .55) + `<g transform="translate(${x} ${y})"><path d="M-4 -46 h8 v10 h-8z" fill="#6a4d2a"/><path d="M-16 -36 h32 l-4 50 h-24z" fill="#3d2f22"/><rect x="-11" y="-30" width="22" height="38" rx="3" fill="#ffd57e" class="amb glowp"/><path d="M-18 14 h36 v6 h-36z" fill="#3d2f22"/></g>`;
  },
  post(p, x, y) { return `<path d="M${x} ${y} V${y - 120}" stroke="#6a4d2a" stroke-width="8" stroke-linecap="round"/><path d="M${x} ${y - 112} h24" stroke="#6a4d2a" stroke-width="5"/>` + T.lantern(p, x + 24, y - 66); },
  book(x, y, s = 1) {
    let ln = ''; for (let k = 0; k < 5; k++) ln += `<path d="M${-108 + k * 2} ${-48 + k * 16} Q-60 ${-56 + k * 16} -14 ${-44 + k * 16}" stroke="#b99a6a" stroke-width="3" fill="none"/><path d="M${108 - k * 2} ${-48 + k * 16} Q60 ${-56 + k * 16} 14 ${-44 + k * 16}" stroke="#b99a6a" stroke-width="3" fill="none"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -60 Q-60 -80 -130 -62 L-130 50 Q-60 34 0 54 Q60 34 130 50 L130 -62 Q60 -80 0 -60Z" fill="#7a5a36"/><path d="M0 -54 Q-60 -72 -120 -58 L-120 40 Q-60 26 0 44Z" fill="#fff8e6"/><path d="M0 -54 Q60 -72 120 -58 L120 40 Q60 26 0 44Z" fill="#fdf2d8"/>${ln}<path d="M0 -54 V44" stroke="#d9c39a" stroke-width="2"/></g>`;
  },
  pen(x, y, s = 1, rot = -35) {
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-6" y="-90" width="12" height="150" rx="5" fill="#b0874e"/><path d="M-6 60 L0 86 L6 60Z" fill="#3b2a1a"/><path d="M-6 -60 h12 M-6 -20 h12 M-6 20 h12" stroke="#8a6436" stroke-width="2"/></g>`;
  },
  inkwell(x, y) { return `<g transform="translate(${x} ${y})"><path d="M-22 0 Q-26 -28 -12 -34 H12 Q26 -28 22 0Z" fill="#33424f"/><rect x="-10" y="-44" width="20" height="12" rx="3" fill="#4a5a68"/></g>`; },
  kaaba(x, y, s = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40 0 V-62 L-14 -74 V-12Z" fill="#1b1b1b"/><rect x="-14" y="-74" width="66" height="74" fill="#262626"/><rect x="-14" y="-60" width="66" height="9" fill="#c9a24a"/><path d="M-40 -50 L-14 -62 V-53 L-40 -41Z" fill="#a8873c"/></g>`;
  },
  mosque(x, y) {
    let cols = ''; for (let i = 0; i < 6; i++) cols += `<rect x="${-190 + i * 72}" y="-150" width="16" height="150" fill="#8a5a32"/><path d="M${-190 + i * 72} -130 h16 M${-190 + i * 72} -90 h16 M${-190 + i * 72} -50 h16" stroke="#6b4426" stroke-width="2"/>`;
    return `<g transform="translate(${x} ${y})"><rect x="-240" y="-170" width="480" height="170" fill="#d9b27a"/><rect x="-220" y="-152" width="440" height="152" fill="#7d5a3a" opacity=".55"/>${cols}<path d="M-250 -168 Q0 -188 250 -168 L246 -150 Q0 -168 -246 -150Z" fill="#6f8a43"/><path d="M-250 -168 Q0 -188 250 -168" stroke="#4f6a2a" stroke-width="5" fill="none"/><g opacity=".35"><path d="M-230 -164 l20 -10 M-170 -168 l20 -10 M-110 -172 l20 -10 M-50 -174 l20 -10 M10 -174 l20 -10 M70 -172 l20 -10 M130 -170 l20 -10 M190 -166 l20 -10" stroke="#3d5520" stroke-width="3"/></g></g>`;
  },
  bricks(x, y) {
    let s = ''; const rows = [[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1], [1, 2]];
    rows.forEach(([c, r]) => s += `<rect x="${x + c * 44}" y="${y - r * 22}" width="42" height="20" rx="3" fill="${r % 2 ? '#c2925c' : '#b07f49'}"/>`);
    return s;
  },
  heart(x, y, s = 1, col = '#ee7d8c', cls = 'pulse') {
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="amb ${cls}"><path d="M0 18 C-30 -4 -26 -26 -12 -26 C-4 -26 0 -18 0 -14 C0 -18 4 -26 12 -26 C26 -26 30 -4 0 18Z" fill="${col}"/></g></g>`;
  },
  staff(x, y, h = 180, rot = 0) {
    return `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0 V${-h} q0 -26 22 -26 q16 0 16 16" stroke="#8a5a30" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M-2 ${-h * .3} v-20 M-2 ${-h * .6} v-20" stroke="#6b4426" stroke-width="3"/></g>`;
  },
  rays(p, x, y, col = '#fff3c2', n = 9, len = 380, op = .35) {
    let s = ''; for (let i = 0; i < n; i++) { const a = (-90 + (i - (n - 1) / 2) * 13) * Math.PI / 180, b = a + .07; s += `<path d="M${x} ${y} L${f1(x + Math.cos(a) * len)} ${f1(y + Math.sin(a) * len)} L${f1(x + Math.cos(b) * len)} ${f1(y + Math.sin(b) * len)}Z" fill="url(#${p}-ray)"/>`; }
    return `<defs><radialGradient id="${p}-ray" cx="${x}" cy="${y}" r="${len}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><g class="amb glowp">${s}</g>`;
  },
  scroll(x, y, w, text, s = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="${-w / 2}" y="-44" width="${w}" height="88" fill="#fbf0d6"/><path d="M${-w / 2} -44 h${w} M${-w / 2} 44 h${w}" stroke="#d9bf8a" stroke-width="2"/><rect x="${-w / 2 - 16}" y="-54" width="18" height="108" rx="9" fill="#c49a5a"/><rect x="${w / 2 - 2}" y="-54" width="18" height="108" rx="9" fill="#c49a5a"/><text x="0" y="12" text-anchor="middle" font-size="38" font-weight="700" fill="#5a3d1c" direction="rtl">${text}</text></g>`;
  },
  rain(seed, n = 70, op = .6) {
    const r = rng(seed); let s = '';
    for (let i = 0; i < n; i++) { const x = f1(r() * 1040), y = f1(r() * 520); s += `<path class="amb rain" style="animation-delay:-${f1(r() * 1.1)}s" d="M${x} ${y} l-6 26" stroke="#d8ecfa" stroke-width="2" stroke-linecap="round" opacity="${op}"/>`; }
    return s;
  },
  sprout(x, y, s = 1) { return `<g transform="translate(${x} ${y}) scale(${s})"><g class="amb sway"><path d="M0 0 V-26" stroke="#4a8a3a" stroke-width="3"/><path d="M0 -18 Q-16 -30 -22 -14 Q-10 -12 0 -18Z M0 -24 Q14 -38 22 -22 Q10 -18 0 -24Z" fill="#62ad4d"/></g></g>`; },
  rock(x, y, s = 1) { return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-90 0 L-70 -70 L-10 -110 L60 -90 L95 -30 L90 0Z" fill="#8d8478"/><path d="M-10 -110 L60 -90 L95 -30 L90 0 L20 0 Z" fill="#000" opacity=".12"/><path d="M-70 -70 L-10 -110 L-20 -60Z" fill="#fff" opacity=".1"/></g>`; },
  dune(d, fill) { return `<path d="${d}" fill="${fill}"/>`; },
  path(d, fill = '#e6cf9f', op = 1) { return `<path d="${d}" fill="${fill}" opacity="${op}"/>`; },
  veil(x, y) {
    return `<g transform="translate(${x} ${y})"><path d="M-80 0 V-200 M80 0 V-200" stroke="#8a6a4a" stroke-width="8" stroke-linecap="round"/><path d="M-84 -196 H84" stroke="#8a6a4a" stroke-width="6"/><g class="amb sway-s"><path d="M-78 -192 Q-40 -170 0 -192 Q40 -170 78 -192 L74 -40 Q40 -20 0 -40 Q-40 -20 -74 -40Z" fill="#c7b6e6" opacity=".9"/><path d="M-30 -186 Q-26 -110 -34 -36 M28 -186 Q34 -110 26 -36" stroke="#a894d0" stroke-width="3" fill="none"/></g></g>`;
  },
  rug(x, y) { return `<g transform="translate(${x} ${y})"><path d="M-110 0 L-80 -40 H80 L110 0Z" fill="#a8443a"/><path d="M-92 -6 L-70 -34 H70 L92 -6Z" fill="none" stroke="#e8c27a" stroke-width="3"/></g>`; },
  plate(x, y) { return `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="56" ry="14" fill="#c9a46a"/><g><circle cx="-24" cy="-10" r="12" fill="#e48a3a"/><circle cx="0" cy="-16" r="13" fill="#c94a3a"/><circle cx="22" cy="-10" r="12" fill="#8fbf4a"/><circle cx="-6" cy="-4" r="10" fill="#f2c14a"/><circle cx="12" cy="-2" r="9" fill="#7a3a6a"/></g></g>`; },
  stream(d) { return `<path d="${d}" fill="#7cc3e6"/><path d="${d}" fill="none" stroke="#bfe6f7" stroke-width="3" stroke-dasharray="14 18" class="amb shimmer"/>`; },
  card(x, y, w, h, icon, label, col) {
    return `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="26" fill="#fff" opacity=".92"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="26" fill="none" stroke="${col}" stroke-width="2" opacity=".35"/><g transform="translate(0 -14)">${icon}</g><text x="0" y="${h / 2 - 20}" text-anchor="middle" font-size="22" font-weight="700" fill="#4a3a6a" direction="rtl">${label}</text></g>`;
  },
  butterfly(x, y, col = '#f2a65a') { return `<g transform="translate(${x} ${y})"><g class="amb flap" style="transform-origin:50% 50%"><path d="M0 0 C-18 -22 -30 -6 -18 6 C-26 16 -10 22 0 6 C10 22 26 16 18 6 C30 -6 18 -22 0 0Z" fill="${col}"/></g><path d="M0 -6 V10" stroke="#3b2a1a" stroke-width="2.5"/></g>`; },
  nest(x, y) { return `<g transform="translate(${x} ${y})"><path d="M-50 0 Q0 40 50 0 Q0 18 -50 0Z" fill="#8a6036"/><path d="M-48 2 Q0 30 48 2" stroke="#6b4426" stroke-width="3" fill="none"/><ellipse cx="-14" cy="-2" rx="10" ry="8" fill="#cfe6f2"/><ellipse cx="6" cy="-4" rx="10" ry="8" fill="#e8f2f7"/><ellipse cx="22" cy="0" rx="9" ry="7" fill="#cfe6f2"/></g>`; },
  hearts(seed, n, x0, x1, y) { const r = rng(seed); let s = ''; for (let i = 0; i < n; i++) s += `<g transform="translate(${f1(x0 + r() * (x1 - x0))} ${y})"><g class="amb rise" style="animation-delay:-${f1(r() * 7)}s">${T.heart(0, 0, .5 + r() * .4, '#f29aa8', '')}</g></g>`; return s; },
  leaf(x, y, col = '#c9873a') { return `<g transform="translate(${x} ${y})"><g class="amb fall"><path d="M0 0 Q14 -14 28 0 Q14 14 0 0Z" fill="${col}"/><path d="M0 0 H28" stroke="#8a5a20" stroke-width="1.5"/></g></g>`; },
  fence(x, y, w) { let s = ''; for (let i = 0; i <= w; i += 22) s += `<rect x="${x + i}" y="${y - 34}" width="8" height="34" rx="3" fill="#c9a46a"/>`; return s + `<rect x="${x - 4}" y="${y - 24}" width="${w + 16}" height="5" rx="2" fill="#a8844a"/>`; },
  ripple(x, y) { return `<g class="amb shimmer"><ellipse cx="${x}" cy="${y}" rx="60" ry="8" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/><ellipse cx="${x}" cy="${y}" rx="90" ry="12" fill="none" stroke="#fff" stroke-width="1.5" opacity=".35"/></g>`; },
  badge(x, y, r, text, col = '#fff', tcol = '#1a4a66', size = 40) { return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${col}" opacity=".92"/><circle r="${r - 6}" fill="none" stroke="${tcol}" stroke-width="2" opacity=".3"/><text y="${size * .35}" text-anchor="middle" font-size="${size}" font-weight="800" fill="${tcol}">${text}</text></g>`; },
};
const svgWrap = (inner, label) => `<svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;

/* =========================================================
   الطبقة الأسلوبية: أمواج حلزونية، غيوم ملتفّة، زخارف شعبية
   (تستبدل بعض أدوات T وتضيف أدوات جديدة) — بلا أي هيئة بشرية
   ========================================================= */
const hex2 = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
const mix = (a, b, t) => { const A = hex2(a), B = hex2(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const lite = (c, t = .45) => mix(c, '#ffffff', t), dark = (c, t = .25) => mix(c, '#000000', t);

/* حلزون وحدوي (نصف قطر 1) يُعاد استخدامه */
const SPIRAL = (() => { let d = '', N = 46, turns = 2.2; for (let i = 0; i <= N; i++) { const th = i / N * turns * 2 * Math.PI, r = .86 * i / N; d += (i ? 'L' : 'M') + f1(r * Math.cos(th) * 100) / 100 + ' ' + f1(r * Math.sin(th) * 100) / 100; } return d; })();

const _orig = { house: T.house, column: T.column, hill: T.hill, mountain: T.mountain, dune: T.dune };
T.P = 'x';

Object.assign(T, {
  /* دوّامة: فص دائري بخطوط حلزونية */
  curl(x, y, R, fill, line, flip = false) {
    const sw = f1(.075 * 100) / 100;
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${flip ? -R : R} ${R})"><circle r="1" fill="${fill}" stroke="${dark(fill, .18)}" stroke-width=".035"/><circle r=".9" fill="none" stroke="${line}" stroke-width=".05" opacity=".75"/><path d="${SPIRAL}" fill="none" stroke="${line}" stroke-width="${sw}" stroke-linecap="round" transform="rotate(${flip ? 40 : -140})"/></g>`;
  },
  curlRow(y, R, fill, line, off = 0, x0 = -120, x1 = 1120) {
    const s = R * 1.55; let out = '', k = 0;
    for (let x = x0 + off; x < x1 + R; x += s, k++) out += T.curl(x, y + (k % 2 ? R * .12 : 0), R, fill, line, k % 2 === 1);
    return out;
  },
  /* أمواج حلزونية (بديل waves) */
  waves(y, col, amp = 12, dur = 9, op = 1, rev = false) {
    const R = 24 + amp * 1.5, s = R * 1.55, line = lite(col, .5);
    let stripes = ''; for (let k = 1; k < 5; k++) stripes += `<path d="M-400 ${y + R * .6 + k * 30} q60 -12 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0" stroke="${line}" stroke-width="3" fill="none" opacity=".35"/>`;
    return `<g opacity="${op}"><g class="amb wave2" style="--d:${f1(rev ? -2 * s : 2 * s)}px;animation-duration:${dur * 2.2}s"><rect x="-400" y="${y + R * .3}" width="1800" height="${620 - y}" fill="${col}"/>${stripes}${T.curlRow(y, R, col, line, rev ? s / 2 : 0, -400, 1400)}</g></g>`;
  },
  /* غيمة ملتفّة */
  cloud(x, y, s = 1, op = .92, dur = 26, col = '#fff') {
    const ln = mix(col, '#9fc3d8', .45);
    return `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}"><g class="amb drift" style="animation-duration:${dur}s"><rect x="-62" y="-6" width="150" height="26" rx="13" fill="${col}"/>${T.curl(-34, -2, 24, col, ln, true)}${T.curl(6, -16, 32, col, ln)}${T.curl(50, -4, 26, col, ln, true)}${T.curl(80, 6, 16, col, ln)}</g></g>`;
  },
  /* شمس زخرفية */
  sun(p, x, y, r = 46, col = '#ffd46e') {
    let rays = ''; for (let i = 0; i < 16; i++) { const a = i * 22.5; rays += `<path d="M${-r * .22} ${-r * 1.18} L0 ${-r * (i % 2 ? 1.5 : 1.75)} L${r * .22} ${-r * 1.18}Z" transform="rotate(${a})" fill="${i % 2 ? lite(col, .3) : dark(col, .12)}"/>`; }
    let dots = ''; for (let i = 0; i < 12; i++) dots += `<circle cx="0" cy="${-r * .72}" r="${r * .07}" transform="rotate(${i * 30})" fill="${dark(col, .3)}"/>`;
    return T.glow(p, 'sg' + x, x, y, r * 3.2, col, .5) + `<g transform="translate(${x} ${y})"><g class="amb spin">${rays}</g><circle r="${r * 1.05}" fill="${dark(col, .1)}"/><circle r="${r * .92}" fill="${col}"/>${dots}<circle r="${r * .48}" fill="${lite(col, .35)}"/><path d="${SPIRAL}" transform="scale(${r * .44})" fill="none" stroke="${dark(col, .25)}" stroke-width=".07"/></g>`;
  },
  hill(d, fill, op = 1) {
    return `<g opacity="${op}"><path d="${d}" fill="${fill}"/><path d="${d}" fill="url(#${T.P}-dots)" opacity=".5"/><path d="${d}" fill="none" stroke="${lite(fill, .35)}" stroke-width="4" opacity=".7"/></g>`;
  },
  dune(d, fill) { return `<path d="${d}" fill="${fill}"/><path d="${d}" fill="url(#${T.P}-sand)" opacity=".55"/><path d="${d}" fill="none" stroke="${lite(fill, .3)}" stroke-width="4" opacity=".7"/>`; },
  mountain(d, fill, shade) {
    return `<path d="${d}" fill="${fill}"/><path d="${d}" fill="url(#${T.P}-diag)" opacity=".5"/>${shade ? `<path d="${shade}" fill="#000" opacity=".14"/>` : ''}<path d="${d}" fill="none" stroke="${lite(fill, .25)}" stroke-width="3" opacity=".6"/>`;
  },
  tree(x, y, s = 1, col = '#4f9a55', fruit = null, seed = 1) {
    let fr = '';
    if (fruit) { const r = rng(seed * 7 + 3); for (let i = 0; i < 9; i++) fr += `<circle cx="${f1(-50 + r() * 100)}" cy="${f1(-160 + r() * 90)}" r="6.5" fill="${fruit}" stroke="${dark(fruit, .3)}" stroke-width="1.5"/>`; }
    const ln = lite(col, .3);
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-10 0 L-7 -95 L7 -95 L10 0Z" fill="#7a4e2d"/><path d="M-4 -10 V-85 M3 -20 V-80" stroke="#5e3a20" stroke-width="2"/><g class="amb sway">${T.curl(-42, -98, 38, col, ln, true)}${T.curl(42, -100, 40, col, ln)}${T.curl(0, -128, 54, col, ln)}${fr}</g></g>`;
  },
  house(x, y, w = 70, h = 56, col = '#e8c79a', lit = false) {
    let zz = ''; for (let i = 0; i < w; i += 10) zz += `<path d="M${i} ${-h + 4} l5 7 l5 -7" fill="none" stroke="${dark(col, .35)}" stroke-width="2"/>`;
    return _orig.house(x, y, w, h, col, lit) + `<g transform="translate(${x} ${y})">${zz}</g>`;
  },
  column(x, y, h = 260, col = '#e3c58f') {
    let band = (yy) => { let s = `<rect x="-26" y="${yy}" width="52" height="22" fill="#2b2622"/>`; for (let i = -26; i < 26; i += 8) s += `<rect x="${i}" y="${yy}" width="4" height="22" fill="#d9a93a"/>`; return s; };
    let ch = ''; for (let i = -26; i < 26; i += 13) ch += `<path d="M${i} ${-h + 52} l6.5 -9 l6.5 9" fill="none" stroke="#b8862a" stroke-width="2.5"/>`;
    return _orig.column(x, y, h, col) + `<g transform="translate(${x} ${y})">${band(-h + 14)}${ch}${band(-60)}<rect x="-26" y="-34" width="52" height="6" fill="#d9a93a"/></g>`;
  },
  band(x0, x1, y, h = 14, c1 = '#d9a93a', c2 = '#2b2622') {
    let s = `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="${h}" fill="${c2}"/>`;
    for (let x = x0; x < x1; x += h) s += `<path d="M${x} ${y + h} L${x + h / 2} ${y} L${x + h} ${y + h}Z" fill="${c1}"/>`;
    return s;
  },
  ark(x, y, s = 1, anim = 'bob') {
    let pl = ''; for (let k = 12; k < 64; k += 12) pl += `<path d="M${-160 + k * .5} ${k} Q0 ${k + 16} ${160 - k * .5} ${k}" stroke="#5a3519" stroke-width="2" fill="none" opacity=".45"/>`;
    let tri = ''; for (let i = -160; i < 160; i += 16) tri += `<path d="M${i} 30 L${i + 8} 19 L${i + 16} 30Z" fill="#e2b44a"/>`;
    let roof = ''; for (let i = -80; i < 80; i += 16) roof += `<path d="M${i} -62 L${i + 8} -72 L${i + 16} -62" fill="none" stroke="#e2b44a" stroke-width="3"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="amb ${anim}"><rect x="-74" y="-62" width="148" height="62" rx="6" fill="#c4874c" stroke="#5a3519" stroke-width="3"/><path d="M-90 -60 L0 -102 L90 -60Z" fill="#8f5a2e" stroke="#5a3519" stroke-width="3"/>${roof}<rect x="-54" y="-44" width="22" height="18" rx="4" fill="#3d2614"/><rect x="-10" y="-44" width="22" height="18" rx="4" fill="#3d2614"/><rect x="34" y="-44" width="22" height="18" rx="4" fill="#3d2614"/><path d="M-185 -2 Q0 22 185 -2 L140 70 Q0 88 -140 70Z" fill="#a8703f" stroke="#5a3519" stroke-width="3"/>${pl}<path d="M-172 18 Q0 40 172 18 L166 32 Q0 54 -166 32Z" fill="#2b2622"/><g clip-path="none">${tri}</g><path d="M-185 -2 Q0 22 185 -2" stroke="#6e4220" stroke-width="6" fill="none"/></g></g>`;
  },
  box(x, y, s = 1) {
    let tri = ''; for (let i = -46; i < 46; i += 12) tri += `<path d="M${i} -10 L${i + 6} -18 L${i + 12} -10Z" fill="#e2b44a"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="amb bob"><rect x="-46" y="-34" width="92" height="40" rx="8" fill="#b77d45" stroke="#5a3519" stroke-width="2.5"/><rect x="-46" y="-20" width="92" height="12" fill="#2b2622"/>${tri}<rect x="-50" y="-44" width="100" height="14" rx="6" fill="#9a6232" stroke="#5a3519" stroke-width="2.5"/><circle cx="0" cy="-37" r="4" fill="#e6c07a"/></g></g>`;
  },
  /* حقل من الدوّامات داخل شكل (لجداري البحر) */
  curlField(p, id, d, rows) {
    let s = `<defs><clipPath id="${p}-${id}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${p}-${id})"><path d="${d}" fill="${rows[rows.length - 1][1]}"/>`;
    rows.forEach(([y, c, R], k) => { s += `<g class="amb drift" style="animation-duration:${14 + k * 3}s">${T.curlRow(y, R, c, lite(c, .5), (k % 2) * R * .8, -100, 1100)}</g>`; });
    return s + '</g>';
  },
  defs(p) {
    return `<defs>
<pattern id="${p}-dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.7" fill="#000" opacity=".16"/><circle cx="13" cy="13" r="1.7" fill="#000" opacity=".1"/></pattern>
<pattern id="${p}-sand" width="60" height="22" patternUnits="userSpaceOnUse"><path d="M0 14 q15 -8 30 0 t30 0" stroke="#fff" stroke-width="2" fill="none" opacity=".35"/><circle cx="48" cy="5" r="1.6" fill="#000" opacity=".15"/></pattern>
<pattern id="${p}-diag" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="3" height="16" fill="#000" opacity=".09"/></pattern>
</defs>`;
  }
});

/* ارسم مشهدًا: يضبط البادئة ثم يلفّ الرسم بالـ SVG مع الأنماط */
function drawArt(fn, p, label) {
  T.P = p;
  const inner = fn(p);
  return `<svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${T.defs(p)}${inner}</svg>`;
}

/* ملمس حبيبي يُولَّد مرة واحدة (بلا ملفات خارجية) */
(function () { try { const c = document.createElement('canvas'); c.width = c.height = 180; const x = c.getContext('2d'), im = x.createImageData(180, 180);
  for (let i = 0; i < im.data.length; i += 4) { const v = 200 + Math.random() * 55; im.data[i] = v; im.data[i + 1] = v * .98; im.data[i + 2] = v * .94; im.data[i + 3] = 255; }
  x.putImageData(im, 0, 0); document.documentElement.style.setProperty('--noise', `url(${c.toDataURL()})`); } catch (e) { } })();
