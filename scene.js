// Bortom korgen – banan som ritas på canvas: landskap, årstid, kastaren, korgen, discarna, besökare och mätaren.
const Scene = (() => {
  const cv = document.getElementById('scene'), c = cv.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  let W = 390, H = 330, D = 1, loc = 0, bg = null, cloudSpr = [], auroraSpr = null, spots = [], gy = 0;
  const TAU = 6.2832, rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;

  // ---------- Penslar ----------
  const lin = (g, y0, y1, ...st) => { const q = g.createLinearGradient(0, y0, 0, y1); st.forEach((x, i) => q.addColorStop(Array.isArray(x) ? x[1] : i / (st.length - 1), Array.isArray(x) ? x[0] : x)); return q; };
  const rad = (g, x, y, r, a, b) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
  const poly = (g, p, f) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = f; g.fill(); };
  const circ = (g, x, y, r, f) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = f; g.fill(); };
  const oval = (g, x, y, rx, ry, f, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fillStyle = f; g.fill(); };
  const line = (g, x, y, x2, y2, w, s) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.lineWidth = w; g.strokeStyle = s; g.lineCap = 'round'; g.stroke(); };
  const hill = (g, y, amp, seed, f, step = 6) => { // mjuk ås
    const r = rng(seed), a = [1, 2, 3, 5].map(k => [k * (.8 + r() * .5), r() * TAU, amp / k]);
    const at = x => y + a.reduce((s, [k, p, m]) => s + Math.sin(x / W * TAU * k * .6 + p) * m, 0) * .5;
    g.beginPath(); g.moveTo(-2, H + 2); for (let x = -2; x <= W + step; x += step) g.lineTo(x, at(x)); g.lineTo(W + step, H + 2); g.closePath(); g.fillStyle = f; g.fill(); return at;
  };
  const pine = (g, x, y, h, a, b, snow) => {
    const w = h * .4; g.fillStyle = '#3d2a1f'; g.fillRect(x - h * .025, y - h * .1, h * .05, h * .12);
    for (let i = 0; i < 4; i++) { const t = y - h * .08 - i * h * .215, ww = w * (1 - i * .22), hh = h * .36; poly(g, [[x - ww / 2, t], [x, t - hh], [x + ww / 2, t]], a); poly(g, [[x - ww / 2, t], [x, t - hh], [x - ww * .02, t]], b); if (snow) poly(g, [[x - ww * .2, t - hh * .6], [x, t - hh], [x + ww * .26, t - hh * .48], [x + ww * .06, t - hh * .56]], snow); }
  };
  const cloud = (g, x, y, s, a, b) => { [[0, 0, 1], [-.9, .25, .7], [.95, .22, .75], [.4, -.3, .75], [-.45, -.12, .7]].forEach(([dx, dy, r]) => circ(g, x + dx * s, y + dy * s + s * .16, r * s * .62, b)); [[0, 0, 1], [-.9, .25, .7], [.95, .22, .75], [.4, -.3, .75], [-.45, -.12, .7]].forEach(([dx, dy, r]) => circ(g, x + dx * s, y + dy * s, r * s * .58, a)); };
  const stars = (g, n, seed, top = 1) => { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * W, y = r() * H * top, s = r(); g.globalAlpha = .35 + s * .65; circ(g, x, y, s > .93 ? 1.6 : .5 + s * .6, s > .8 ? '#ffe9c2' : '#fff'); } g.globalAlpha = 1; };
  const flag = (g, x, y, h) => { line(g, x, y, x, y - h, 1.8, '#f4f4f0'); const w = h * .34, f = h * .2; g.fillStyle = '#1c5fae'; g.fillRect(x + 1, y - h + 2, w, f); g.fillStyle = '#ffcf2d'; g.fillRect(x + 1 + w * .3, y - h + 2, w * .14, f); g.fillRect(x + 1, y - h + 2 + f * .42, w, f * .18); };
  const house = (g, x, y, w, lit) => { // falurött med vita knutar
    const h = w * .5, r = w * .36; g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x - w * .1, y - 2, w * 1.1, 5);
    g.fillStyle = lit ? '#6d2430' : '#a62e22'; g.fillRect(x, y - h, w, h); g.fillStyle = 'rgba(0,0,0,.24)'; g.fillRect(x, y - h, w * .34, h);
    g.fillStyle = lit ? '#cfd9f5' : '#fff'; for (const q of [0, .325, .96]) g.fillRect(x + w * q, y - h, w * .04, h);
    poly(g, [[x - w * .07, y - h], [x + w * .1, y - h - r], [x + w * .9, y - h - r], [x + w * 1.07, y - h]], lit ? '#dfe8ff' : '#4b4a52'); poly(g, [[x - w * .07, y - h], [x + w * .1, y - h - r], [x + w * .3, y - h - r], [x + w * .36, y - h]], lit ? '#a9b9e6' : '#35343b');
    g.fillStyle = lit ? '#8a6a70' : '#7b3a30'; g.fillRect(x + w * .66, y - h - r * 1.35, w * .1, r * .7);
    for (const q of [.1, .47, .74]) { g.fillStyle = '#fff'; g.fillRect(x + w * q, y - h * .72, w * .14, h * .4); g.fillStyle = lit ? '#ffcf5a' : '#7cc0e6'; g.fillRect(x + w * q + 1.2, y - h * .72 + 1.2, w * .14 - 2.4, h * .4 - 2.4); }
  };
  const rock = (g, x, y, w, h, a, b) => { g.beginPath(); g.moveTo(x - w / 2, y); g.bezierCurveTo(x - w * .46, y - h * .9, x - w * .12, y - h * 1.15, x + w * .1, y - h); g.bezierCurveTo(x + w * .36, y - h * .85, x + w * .46, y - h * .4, x + w / 2, y); g.closePath(); g.fillStyle = a; g.fill(); g.save(); g.clip(); g.beginPath(); g.moveTo(x - w / 2, y); g.bezierCurveTo(x - w * .46, y - h * .9, x - w * .12, y - h * 1.15, x + w * .02, y - h); g.quadraticCurveTo(x - w * .16, y - h * .5, x - w * .02, y); g.closePath(); g.fillStyle = b; g.fill(); g.restore(); };
  const crater = (g, x, y, w, a, b) => { oval(g, x, y, w, w * .24, a); oval(g, x + w * .06, y + w * .05, w * .84, w * .17, b); };
  const tee = (g, a, b, s) => { const x = W * .155, y = gy + 5; poly(g, [[x - 40, y + 8], [x - 30, y - 6], [x + 34, y - 6], [x + 42, y + 8]], a); poly(g, [[x - 40, y + 8], [x + 42, y + 8], [x + 42, y + 12], [x - 40, y + 12]], b); for (let i = 0; i < 4; i++) line(g, x - 24 + i * 17, y - 3, x - 28 + i * 18.6, y + 5, 1, s); };

  const off = (w, h, f) => { const o = document.createElement('canvas'); o.width = Math.ceil(w * D); o.height = Math.ceil(h * D); const g = o.getContext('2d'); g.scale(D, D); f(g); return o; };
  // Trädgården, skogen, kusten och fjället följer årstiden och klockan på riktigt (svenska tider).
  const SUNS = [[8.7, 15.6], [7.7, 16.9], [6.4, 18.1], [6, 20.2], [4.7, 21.3], [4, 22.2], [4.4, 21.9], [5.5, 20.7], [6.7, 19.2], [7.7, 17.7], [7.7, 15.9], [8.8, 15.4]];
  let E = { s: 'summer', ph: 'day', m: 5, xmas: false }, forced = null, vader = null; // vader: hos kompisarna är det alltid sommar
  const env = (d = new Date()) => { const m = d.getMonth(), h = d.getHours() + d.getMinutes() / 60, [a, b] = SUNS[m]; return forced || vader || { m, s: m < 2 || m === 11 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn', ph: h < a - .5 || h > b + .6 ? 'night' : h < a + .6 || h > b - .7 ? 'dusk' : 'day', xmas: m === 11 || (m === 0 && d.getDate() < 14) }; };
  const SKY = { dusk: ['#1f3277', '#6d4a94', '#e97f68', '#ffcf8c'], night: ['#050a24', '#0d1b4c', '#203a78', '#3c5c98'], winter: ['#2f6cae', '#7fb3dc', '#d5e5f2', '#fbe6da'] };
  let lamps = [];
  const heaven = (g, y1, day, sx, sy, low = .1) => { // himmel med sol eller måne
    const cols = E.ph === 'day' ? (E.s === 'winter' ? SKY.winter : day) : SKY[E.ph]; g.fillStyle = lin(g, 0, y1, ...cols); g.fillRect(0, 0, W, H);
    if (E.ph === 'night') { stars(g, 120, 31, .6); const x = sx, y = mir ? H * .36 : Math.min(sy, H * .25); circ(g, x, y, 46, rad(g, x, y, 46, 'rgba(210,226,255,.5)', 'rgba(210,226,255,0)')); circ(g, x, y, 15, '#f2f5ff'); circ(g, x - 5, y - 3, 3, '#cdd8f0'); circ(g, x + 4, y + 5, 2.2, '#cdd8f0'); circ(g, x + 5, y - 5, 1.6, '#cdd8f0'); return; }
    const y = E.ph === 'dusk' || E.s === 'winter' ? Math.max(sy, y1 - H * low - 14) : sy, w = E.ph === 'dusk' ? '255,190,120' : '255,244,190'; circ(g, sx, y, 78, rad(g, sx, y, 78, `rgba(${w},.95)`, `rgba(${w},0)`)); circ(g, sx, y, 18, E.ph === 'dusk' ? '#ffe2a8' : '#fffbe0');
  };
  const windows = (x, y, w) => { const h = w * .5; for (const q of [.1, .47, .74]) lamps.push([x + w * q + 1.2, y - h * .72 + 1.2, w * .14 - 2.4, h * .4 - 2.4]); };
  const SKYS = {
    garden: g => heaven(g, gy, ['#1664ba', '#4ba6e4', '#c8ecf3', '#fdf3c4'], W * .87, H * .3, .2),
    forest: g => { heaven(g, gy, ['#0c4a4d', '#2f7f74', '#8fc79a', '#f0dd9a'], W * .62, gy - 60, .22); },
    coast: g => heaven(g, gy - 40, ['#0f5794', '#3c93c6', '#a9cbd2', '#ffd9b0'], W * .6, gy - 54, -.01),
    mountain: g => heaven(g, gy, ['#234f98', '#4f82c2', '#a9c0de', '#f7dccb'], W * .74, H * .17, .3),
  };
  const LANDS = {
    garden(g) {
      const wi = E.s === 'winter', sp = E.s === 'spring', au = E.s === 'autumn', r = rng(5);
      hill(g, gy - 52, 18, 3, wi ? '#c3d6e8' : au ? '#b7a77c' : '#7fbfb6'); hill(g, gy - 34, 20, 9, wi ? '#9db8d2' : au ? '#a88a4a' : '#4f9f7a');
      for (let i = 0; i < 26; i++) circ(g, i * W / 24, gy - 24 + r() * 8, 13 + r() * 7, wi ? (i % 2 ? '#5d7f92' : '#6c90a2') : au ? ['#c9762a', '#d79a34', '#a8542a'][i % 3] : i % 2 ? '#2f7d4d' : '#38895a');
      const hx = W * .33, hy = gy - 8, hw = Math.min(96, W * .24); house(g, hx, hy, hw); windows(hx, hy, hw);
      if (wi) { const h = hw * .5, q = hw * .36; poly(g, [[hx - hw * .08, hy - h + 1], [hx + hw * .1, hy - h - q - 3], [hx + hw * .9, hy - h - q - 3], [hx + hw * 1.08, hy - h + 1], [hx + hw * .98, hy - h - 4], [hx + hw * .8, hy - h + 1], [hx + hw * .6, hy - h - 5], [hx + hw * .4, hy - h], [hx + hw * .2, hy - h - 4]], '#fff'); g.fillStyle = '#fff'; g.fillRect(hx + hw * .65, hy - h - q * 1.42, hw * .12, 4); }
      flag(g, W * .63, hy, H * .3);
      for (let i = 0; i < 40; i++) { circ(g, i * W / 36, gy - 2 + (i % 3), 9, i % 2 ? '#1f6a3d' : '#25774a'); if (wi) oval(g, i * W / 36, gy - 8 + (i % 3), 8.5, 4.5, '#fff'); } g.fillStyle = '#1f6a3d'; g.fillRect(0, gy, W, 9);
      g.fillStyle = wi ? lin(g, gy, H, '#fff', '#bcd2ea') : au ? lin(g, gy, H, '#b9b04a', '#80803a') : lin(g, gy, H, sp ? '#a2da5c' : '#8fd04f', sp ? '#62b345' : '#4fa53c'); g.beginPath(); g.moveTo(0, gy + 3); g.quadraticCurveTo(W / 2, gy - 4, W, gy + 4); g.lineTo(W, H); g.lineTo(0, H); g.fill();
      if (!wi) for (let i = 0; i < 7; i += 2) poly(g, [[W * (.2 + i * .1), gy + 1], [W * (.3 + i * .1), gy + 1], [W * (-.05 + i * .2), H], [W * (-.25 + i * .2), H]], 'rgba(255,255,255,.1)');
      else for (const [y, a] of [[18, .5], [34, .4], [52, .35]]) { g.beginPath(); g.moveTo(0, gy + y); g.bezierCurveTo(W * .3, gy + y - 8, W * .6, gy + y + 9, W, gy + y - 3); g.lineTo(W, gy + y + 5); g.bezierCurveTo(W * .6, gy + y + 15, W * .3, gy + y - 1, 0, gy + y + 7); g.fillStyle = `rgba(140,175,214,${a})`; g.fill(); }
      line(g, W * .955, gy + 4, W * .945, gy - 56, 9, '#6b442a'); const cr = [[.95, -84, 34], [.9, -68, 24], [1, -66, 27], [.965, -92, 23], [.92, -82, 15]];
      if (wi) { for (const [a, b] of [[.885, -92], [.93, -112], [.985, -108], [1.02, -84], [.9, -70]]) { line(g, W * .946, gy - 54, W * a, gy + b, 4, '#6b442a'); line(g, W * .946 - 1, gy - 57, W * a - 1, gy + b - 2, 1.8, '#fff'); } }
      else { const c4 = sp ? ['#f7a8c4', '#f7a8c4', '#e58bad', '#ffd3e2', '#ffd3e2'] : au ? ['#d8702a', '#d8702a', '#b8521f', '#f0a03a', '#f0a03a'] : ['#2c7f3f', '#2c7f3f', '#246a35', '#43a350', '#43a350']; cr.forEach(([x, y, q], i) => circ(g, W * x, gy + y, q, c4[i])); if (!sp) [[.9, -64], [.945, -76], [.985, -60], [.93, -98], [.98, -92]].forEach(([x, y]) => circ(g, W * x, gy + y, 3.6, '#e5382d')); }
      for (let i = 0; i < 26; i++) { const x = r() * W, y = gy + 12 + r() * (H - gy - 14); if (wi) circ(g, x, y, 1.2, 'rgba(150,180,215,.7)'); else if (au) oval(g, x, y, 3, 1.6, ['#d8702a', '#f0a03a', '#a8542a'][i % 3], r() * 3); else circ(g, x, y, sp ? 2 : 1.6, sp ? ['#6b7bea', '#fff', '#ffd33d'][i % 3] : i % 3 ? '#fff' : '#ffe04a'); }
      if (wi) { const x = W * .685, y = gy + 20; oval(g, x, y + 1, 17, 4, 'rgba(60,90,140,.3)'); circ(g, x, y - 11, 12.5, '#fff'); circ(g, x, y - 28, 9, '#fff'); circ(g, x, y - 41, 6.5, '#fff'); g.beginPath(); g.arc(x, y - 11, 12.5, 1.8, 4.4); g.fillStyle = 'rgba(120,155,205,.4)'; g.fill(); circ(g, x + 2, y - 42.5, 1, '#1c140c'); circ(g, x - 2, y - 42.5, 1, '#1c140c'); poly(g, [[x, y - 41], [x + 9, y - 39.5], [x, y - 39]], '#ff8a3c'); g.fillStyle = '#e2362c'; g.fillRect(x - 6.5, y - 36.5, 13, 3.6); g.fillRect(x + 2, y - 36, 3.4, 11); g.fillStyle = '#23293a'; g.fillRect(x - 7, y - 48.5, 14, 2.6); g.fillRect(x - 4.5, y - 57, 9, 9); for (const k of [-31, -26, -13, -7]) circ(g, x + 1, y + k, 1, '#1c140c'); line(g, x - 9, y - 29, x - 20, y - 36, 1.8, '#6b442a'); line(g, x + 9, y - 29, x + 20, y - 33, 1.8, '#6b442a'); }
      if (E.xmas) { pine(g, W * .275, gy + 1, 66, '#1f6a45', '#175236', '#fff'); xmasAt = [W * .275, gy + 1, 66]; }
      tee(g, '#c7ccd0', '#8a9298', '#aab1b6');
    },
    forest(g) {
      const wi = E.s === 'winter', au = E.s === 'autumn', sp = E.s === 'spring', sn = wi ? '#fff' : null, r = rng(17);
      for (let i = 0; i < 22; i++) pine(g, i * W / 21 + r() * 10, gy + 2, 90 + r() * 44, wi ? '#9dbfcb' : '#79b59b', wi ? '#8aafbd' : '#69a68c');
      if (E.ph === 'day') for (const x of [.2, .42, .66, .84]) poly(g, [[W * x, 0], [W * (x + .07), 0], [W * (x - .08), gy], [W * (x - .24), gy]], 'rgba(255,246,196,.13)');
      for (let i = 0; i < 15; i++) { const x = i * W / 14 + r() * 14, h = 116 + r() * 60; if (Math.abs(x - W * .52) > W * .1) pine(g, x, gy + 5, h, wi ? '#4c7f7c' : '#3c8567', wi ? '#3d6c6b' : '#2f7057', wi ? '#e4eff5' : null); }
      const b1 = wi ? '#d5e4ee' : au ? '#7a5a2a' : '#2a6149', b2 = wi ? '#c2d6e4' : au ? '#94702f' : '#245642'; g.fillStyle = b1; g.fillRect(0, gy - 13, W, 24); for (let i = 0; i < 30; i++) circ(g, i * W / 28, gy - 12 + r() * 4, 7 + r() * 4, i % 2 ? b1 : b2);
      g.fillStyle = wi ? lin(g, gy, H, '#fbfdff', '#b4cce2') : au ? lin(g, gy, H, '#a3893a', '#5a4a26') : lin(g, gy, H, '#6d9a3f', '#2c5b34'); g.beginPath(); g.moveTo(0, gy + 2); g.quadraticCurveTo(W * .5, gy + 8, W, gy); g.lineTo(W, H); g.lineTo(0, H); g.fill();
      poly(g, [[W * .3, gy + 5], [W * .78, gy + 5], [W * .95, H], [W * .02, H]], wi ? 'rgba(150,185,220,.3)' : 'rgba(214,214,120,.28)');
      for (const [x, h] of [[-.01, 250], [.06, 210], [.97, 262], [1.05, 220]]) pine(g, W * x, gy + 12, h * H / 330, '#17543f', '#0f3f31', wi && x > .5 ? '#e8f1f8' : null);
      for (let i = 0; i < 34; i++) { const x = r() * W, y = gy + 14 + r() * (H - gy - 16), q = 5 + r() * 6; if (wi) { if (i % 3 === 0) oval(g, x, y, q, 2.4, 'rgba(255,255,255,.9)'); continue; } oval(g, x, y, q, 2.6, au ? ['#c8742a', '#8a4a22', '#d9a03a'][i % 3] : i % 2 ? '#245c36' : '#7fa54a'); if (i % 4 === 0) circ(g, x, y - 2, sp ? 2 : 1.7, sp ? '#fff' : '#3a4bb8'); }
      if (!wi) for (const [x, s] of [[.4, 1], [.435, .7], ...(au ? [[.62, .9], [.655, .6]] : [])]) { const X = W * x, Y = gy + 26; g.fillStyle = '#fff2d8'; g.fillRect(X - 2 * s, Y - 8 * s, 4 * s, 9 * s); g.beginPath(); g.ellipse(X, Y - 8 * s, 8 * s, 6.5 * s, 0, Math.PI, 0); g.fillStyle = x > .6 ? '#f2a522' : '#d8392c'; g.fill(); if (x < .6) { circ(g, X - 3 * s, Y - 11 * s, 1.2 * s, '#fff'); circ(g, X + 3 * s, Y - 10.5 * s, 1.3 * s, '#fff'); } }
      tee(g, '#b98f5f', '#7a5836', '#94703f');
    },
    coast(g) {
      const hz = gy - 40, wi = E.s === 'winter', r = rng(8), dk = E.ph === 'night';
      g.fillStyle = wi ? lin(g, hz, H, '#8fb2c6', '#3f6d8c', '#2b5272') : lin(g, hz, H, '#5fb6cf', '#176a99', '#0e4a78'); g.fillRect(0, hz, W, H);
      for (let i = 0; i < 26; i++) { const y = hz + 2 + i * 1.7, w = 6 + r() * 26; g.fillStyle = dk ? 'rgba(226,236,255,.75)' : 'rgba(255,244,214,.6)'; g.fillRect(W * .6 - w / 2 + (r() - .5) * 26, y, w, 1.1); }
      if (wi) for (let i = 0; i < 9; i++) oval(g, r() * W, hz + 8 + r() * 26, 10 + r() * 18, 2.4, 'rgba(255,255,255,.8)');
      rock(g, W * .18, hz + 5, 110, 15, '#8c96a8', '#737e93'); rock(g, W * .92, hz + 6, 120, 24, '#98838a', '#77666f'); if (wi) { rock(g, W * .18, hz - 4, 70, 6, '#fff', '#d5e2ef'); rock(g, W * .93, hz - 9, 80, 9, '#fff', '#d5e2ef'); }
      const lx = W * .9, ly = hz - 14; poly(g, [[lx - 7, ly], [lx - 4.5, ly - 48], [lx + 4.5, ly - 48], [lx + 7, ly]], '#fff'); poly(g, [[lx - 6.2, ly - 16], [lx - 5.4, ly - 30], [lx + 5.4, ly - 30], [lx + 6.2, ly - 16]], '#d8392c'); poly(g, [[lx - 7, ly], [lx - 4.5, ly - 48], [lx - 1.5, ly - 48], [lx - 2, ly]], 'rgba(30,50,90,.25)'); g.fillStyle = '#2b3345'; g.fillRect(lx - 5.5, ly - 57, 11, 9); g.fillStyle = '#ffe27a'; g.fillRect(lx - 3, ly - 55, 6, 6); poly(g, [[lx - 6.5, ly - 57], [lx, ly - 63], [lx + 6.5, ly - 57]], '#d8392c'); lamps.push([lx - 3, ly - 55, 6, 6, 1]); lightAt = [lx, ly - 52];
      rock(g, W * .42, gy - 8, 128, 20, '#c39a92', '#9a7672'); house(g, W * .36, gy - 23, 42); windows(W * .36, gy - 23, 42); if (wi) poly(g, [[W * .36 - 3, gy - 44], [W * .36 + 4, gy - 60], [W * .36 + 38, gy - 60], [W * .36 + 45, gy - 44], [W * .36 + 36, gy - 47], [W * .36 + 24, gy - 44], [W * .36 + 10, gy - 47]], '#fff'); line(g, W * .49, gy - 20, W * .54, gy - 10, 2.5, '#6b442a');
      if (!wi) { const bx = W * .665, by = gy - 20; poly(g, [[bx - 16, by - 3], [bx + 18, by - 3], [bx + 12, by + 4], [bx - 12, by + 4]], '#fff'); poly(g, [[bx, by - 5], [bx, by - 44], [bx + 17, by - 5]], '#fff'); poly(g, [[bx - 2, by - 5], [bx - 2, by - 36], [bx - 13, by - 5]], '#ff8a5c'); line(g, bx - 1, by - 3, bx - 1, by - 46, 1.4, '#5a3a24'); }
      g.fillStyle = wi ? lin(g, gy, H, '#f4f4f8', '#b3b3c4') : lin(g, gy, H, '#d9aea2', '#96716e'); g.beginPath(); g.moveTo(0, gy + 4); g.bezierCurveTo(W * .3, gy - 6, W * .4, gy + 10, W * .56, gy + 6); g.bezierCurveTo(W * .75, gy, W * .9, gy + 4, W, gy - 2); g.lineTo(W, H); g.lineTo(0, H); g.fill();
      for (let i = 0; i < 7; i++) { const y = gy + 18 + i * 9; g.beginPath(); g.moveTo(r() * W * .4, y); g.quadraticCurveTo(W * (.3 + r() * .4), y - 7, W * (.6 + r() * .5), y + 5); g.lineWidth = 1.3; g.strokeStyle = 'rgba(92,56,62,.28)'; g.stroke(); }
      for (let i = 0; i < 12; i++) { const x = r() * W, y = gy + 18 + r() * (H - gy - 22); oval(g, x, y, 7 + r() * 8, 3, wi ? '#c39a92' : i % 2 ? '#d7b13f' : '#8fa04b'); }
      tee(g, '#b98f5f', '#7a5836', '#94703f');
    },
    mountain(g) {
      const wi = E.s === 'winter', gr = E.s === 'summer' || E.s === 'spring';
      const mt = (x, y, w, h, a, b, s) => { poly(g, [[x - w * .5, y], [x - w * .2, y - h * .52], [x - w * .1, y - h * .5], [x, y - h], [x + w * .13, y - h * .7], [x + w * .22, y - h * .64], [x + w * .5, y]], a); poly(g, [[x - w * .5, y], [x - w * .2, y - h * .52], [x - w * .1, y - h * .5], [x, y - h], [x - w * .03, y - h * .62], [x + w * .05, y - h * .4], [x - w * .06, y]], b); poly(g, [[x - w * .115, y - h * .545], [x, y - h], [x + w * .13, y - h * .7], [x + w * .08, y - h * .62], [x + w * .04, y - h * .69], [x, y - h * .58], [x - w * .04, y - h * .66], [x - w * .07, y - h * .55]], '#fff'); poly(g, [[x - w * .115, y - h * .545], [x, y - h], [x - w * .025, y - h * .64], [x - w * .04, y - h * .66], [x - w * .07, y - h * .55]], s); };
      const far = wi ? ['#c6d6ec', '#a9c0e0', '#dbe6f5'] : ['#8ea6cf', '#7791c2', '#cfdcf2'], near = wi ? ['#a3b9dc', '#7f9ac8', '#c9d8ee'] : ['#6b80b4', '#51659c', '#bccbea'];
      mt(W * .12, gy - 10, W * .62, H * .42, ...far); mt(W * .92, gy - 10, W * .7, H * .46, ...far); mt(W * .5, gy - 6, W * .78, H * .53, ...near);
      hill(g, gy - 30, 22, 12, wi ? '#d3e0f1' : gr ? '#5d9a5a' : '#b7703c'); hill(g, gy - 16, 18, 27, wi ? '#eaf1fa' : gr ? '#7bb254' : '#cf8a33'); const r = rng(33);
      for (let i = 0; i < 30; i++) { const x = r() * W, y = gy - 14 + r() * 14, s = 5 + r() * 5; line(g, x, y + 7, x, y - 2 - (wi ? s : 0), 1.2, wi ? '#8a7a72' : '#efe6da'); if (wi) { line(g, x, y - s * .4, x - 4, y - s, .9, '#8a7a72'); line(g, x, y - s * .2, x + 4, y - s * .9, .9, '#8a7a72'); } else circ(g, x, y - s * .7, s, gr ? ['#4f9f4a', '#6bb556', '#3f8a45'][i % 3] : ['#f2b233', '#e5862a', '#d9542b'][i % 3]); }
      g.fillStyle = wi ? lin(g, gy, H, '#fff', '#b3c9e6') : gr ? lin(g, gy, H, '#86b84c', '#3f7a3c') : lin(g, gy, H, '#d06a35', '#7d3227'); g.beginPath(); g.moveTo(0, gy + 1); g.quadraticCurveTo(W * .5, gy + 9, W, gy + 1); g.lineTo(W, H); g.lineTo(0, H); g.fill();
      g.beginPath(); g.moveTo(W * .54, gy + 5); g.bezierCurveTo(W * .42, gy + 22, W * .74, gy + 30, W * .5, H); g.lineTo(W * .66, H); g.bezierCurveTo(W * .84, gy + 32, W * .52, gy + 22, W * .57, gy + 5); g.fillStyle = wi ? '#cfe6f7' : '#9fd0ec'; g.fill();
      for (let i = 0; i < 46; i++) { const x = r() * W, y = gy + 13 + r() * (H - gy - 14), q = 5 + r() * 8; if (wi) { if (i % 4 === 0) oval(g, x, y, q, 2.2, 'rgba(150,180,220,.45)'); } else oval(g, x, y, q, 2.6, (gr ? ['#5a9a3f', '#a3c95a', '#3f7a3c', '#d9d25a'] : ['#a8432c', '#e39a3b', '#8a3a4a', '#c8572f'])[i % 4]); }
      rock(g, W * .36, gy + 24, 42, 21, '#a7abc0', '#7f84a0'); rock(g, W * .95, gy + 30, 46, 20, '#a7abc0', '#7f84a0'); if (wi) rock(g, W * .95, gy + 15, 30, 6, '#fff', '#d5e2ef');
      line(g, W * .28, gy + 6, W * .28, gy - 26, 2.4, '#7a4a2a'); line(g, W * .28 - 6, gy - 26, W * .28 + 6, gy - 16, 3, '#d8392c'); line(g, W * .28 + 6, gy - 26, W * .28 - 6, gy - 16, 3, '#d8392c');
      tee(g, '#b98f5f', '#7a5836', '#94703f');
    },
  };
  let xmasAt = null, lightAt = null;
  const earth = (g, id) => { // himmel, mark, skymningsfärg och sist de tända fönstren
    lamps = []; xmasAt = lightAt = null; SKYS[id](g); const L = off(W, H, q => { LANDS[id](q); if (E.ph !== 'day') { q.globalCompositeOperation = 'source-atop'; q.fillStyle = E.ph === 'night' ? 'rgba(9,18,66,.62)' : 'rgba(92,34,92,.3)'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'source-over'; } }); g.drawImage(L, 0, 0, W, H);
    if (E.ph !== 'day' || E.xmas) for (const [x, y, w, h, plain] of lamps) { if (E.ph !== 'day') { circ(g, x + w / 2, y + h / 2, w * 2.6, rad(g, x + w / 2, y + h / 2, w * 2.6, 'rgba(255,200,90,.5)', 'rgba(255,200,90,0)')); g.fillStyle = '#ffc94f'; g.fillRect(x, y, w, h); } if (E.xmas && !plain && w > 6) for (let i = -2; i <= 2; i++) { const X = x + w / 2 + i * w * .19, Y = y + h * .55 + Math.abs(i) * h * .12; line(g, X, Y + 1, X, y + h, .7, '#7a4a1c'); circ(g, X, Y, .9, '#fffbe0'); } }
  };

  // ---------- Landskapen som inte har årstider ----------
  const PAINT = {
    aurora(g) {
      g.fillStyle = lin(g, 0, gy, '#0a1440', '#152a69', '#3c5fa3'); g.fillRect(0, 0, W, H); stars(g, 110, 4, .62);
      hill(g, gy - 42, 30, 7, '#3b5b9c'); hill(g, gy - 26, 22, 21, '#6f92cc'); const r = rng(61);
      for (let i = 0; i < 17; i++) pine(g, i * W / 16 + r() * 12, gy + 1, 44 + r() * 34, '#24457c', '#1b3767', '#a9c3ee');
      house(g, W * .43, gy + 2, 58, true); circ(g, W * .52, gy - 12, 50, rad(g, W * .52, gy - 12, 50, 'rgba(255,205,90,.34)', 'rgba(255,205,90,0)'));
      g.fillStyle = lin(g, gy, H, '#dbe7ff', '#7f9fd6'); g.beginPath(); g.moveTo(0, gy + 3); g.bezierCurveTo(W * .3, gy - 5, W * .6, gy + 9, W, gy); g.lineTo(W, H); g.lineTo(0, H); g.fill();
      for (const [y, a] of [[16, .3], [30, .22], [46, .2]]) { g.beginPath(); g.moveTo(0, gy + y); g.bezierCurveTo(W * .3, gy + y - 9, W * .6, gy + y + 10, W, gy + y - 3); g.lineTo(W, gy + y + 6); g.bezierCurveTo(W * .6, gy + y + 17, W * .3, gy + y - 1, 0, gy + y + 8); g.fillStyle = `rgba(74,110,184,${a})`; g.fill(); }
      poly(g, [[W * .475, gy + 4], [W * .53, gy + 4], [W * .6, gy + 34], [W * .44, gy + 34]], 'rgba(255,214,120,.45)');
      pine(g, W * .02, gy + 12, 172 * H / 330, '#1c3a70', '#142d5c', '#d6e4ff'); pine(g, W * 1.0, gy + 12, 190 * H / 330, '#1c3a70', '#142d5c', '#d6e4ff');
      tee(g, '#f3f7ff', '#8aa5da', '#b7c9ec');
    },
    strato(g) {
      g.fillStyle = lin(g, 0, gy, ['#04103a', 0], ['#0e3a94', .45], ['#3f8fe0', .8], ['#c5ecff', 1]); g.fillRect(0, 0, W, H); stars(g, 60, 12, .3);
      circ(g, W * .5, gy + W * 1.62, W * 1.7, '#dff5ff'); circ(g, W * .5, gy + W * 1.655, W * 1.7, '#3f8fc9'); const r = rng(77);
      for (let i = 0; i < 26; i++) oval(g, r() * W, gy - 22 + r() * 22, 16 + r() * 30, 3 + r() * 3, i % 4 ? 'rgba(255,255,255,.75)' : '#5da07c');
      line(g, W * .5, H * .43, W * .74, H * .395, 2.5, 'rgba(255,255,255,.75)'); const px = W * .755, py = H * .392; oval(g, px, py, 13, 2.8, '#fff', -.14); poly(g, [[px - 2, py], [px - 10, py + 9], [px - 5, py + 9], [px + 5, py - 1]], '#c9d7ea'); poly(g, [[px - 12, py + 1], [px - 16, py - 7], [px - 12, py - 7], [px - 7, py]], '#ff4b94');
      const bx = W * .4, by = H * .5; g.beginPath(); g.moveTo(bx, by + 34); g.bezierCurveTo(bx - 27, by + 12, bx - 25, by - 26, bx, by - 27); g.bezierCurveTo(bx + 25, by - 26, bx + 27, by + 12, bx, by + 34); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.moveTo(bx, by + 34); g.bezierCurveTo(bx - 27, by + 12, bx - 25, by - 26, bx, by - 27); g.bezierCurveTo(bx - 9, by - 10, bx - 9, by + 14, bx, by + 34); g.fillStyle = '#b6cdee'; g.fill(); line(g, bx, by + 34, bx, by + 48, 1, '#fff'); g.fillStyle = '#ffd33d'; g.fillRect(bx - 5, by + 48, 10, 7);
      const row = (y, s, a, b, sd) => { const q = rng(sd); for (let x = -10; x < W + 40; x += s * 1.15) { circ(g, x, y + q() * 8 + 3, s * (.8 + q() * .4), b); } const q2 = rng(sd); for (let x = -10; x < W + 40; x += s * 1.15) circ(g, x + 2, y + q2() * 8 - 1, s * (.8 + q2() * .4) - 2, a); g.fillStyle = a; g.fillRect(0, y + s * .5, W, H); };
      row(gy + 14, 15, '#e9f3ff', '#a9c6ee', 5); row(gy + 34, 20, '#fff', '#c4d8f5', 9); row(gy + 62, 26, '#eef5ff', '#b7cff0', 15); g.fillStyle = lin(g, gy + 20, H, 'rgba(90,140,214,0)', 'rgba(70,118,200,.55)'); g.fillRect(0, gy + 20, W, H);
      tee(g, '#ffd33d', '#c98f10', '#e0ab22');
    },
    moon(g) {
      g.fillStyle = lin(g, 0, gy, '#07080f', '#141726'); g.fillRect(0, 0, W, H); stars(g, 150, 23, .74);
      const ex = W * .6, ey = H * .4, er = H * .145; circ(g, ex, ey, er * 1.35, rad(g, ex, ey, er * 1.35, 'rgba(90,170,255,.6)', 'rgba(90,170,255,0)')); circ(g, ex, ey, er, '#2a7bd0'); g.save(); g.beginPath(); g.arc(ex, ey, er, 0, TAU); g.clip();
      g.fillStyle = '#4c9a56'; for (const [x, y, a, b, q] of [[-.3, -.35, .42, .24, .5], [-.12, .12, .22, .42, .3], [.45, -.2, .3, .2, -.4], [.5, .45, .3, .16, .2]]) oval(g, ex + x * er, ey + y * er, a * er, b * er, '#4c9a56', q);
      for (const [x, y, a, b] of [[0, -.84, .5, .14], [-.4, .0, .5, .07], [.3, .2, .5, .07], [0, .86, .55, .14], [.2, -.5, .4, .06]]) oval(g, ex + x * er, ey + y * er, a * er, b * er, 'rgba(255,255,255,.88)', -.2);
      circ(g, ex - er * .55, ey + er * .12, er * 1.12, 'rgba(4,8,30,.0)'); g.beginPath(); g.arc(ex, ey, er * 1.02, Math.PI * .5, Math.PI * 1.5); g.ellipse(ex, ey, er * .45, er * 1.02, 0, Math.PI * 1.5, Math.PI * .5, true); g.fillStyle = 'rgba(4,8,30,.62)'; g.fill(); g.restore();
      hill(g, gy - 18, 26, 31, '#5c6070'); hill(g, gy - 8, 14, 51, '#7d8190');
      const lx = W * .33, ly = gy - 1; poly(g, [[lx - 13, ly - 10], [lx - 9, ly - 22], [lx + 9, ly - 22], [lx + 13, ly - 10]], '#ffd33d'); poly(g, [[lx - 13, ly - 10], [lx - 9, ly - 22], [lx - 3, ly - 22], [lx - 4, ly - 10]], '#c98f10'); poly(g, [[lx - 8, ly - 22], [lx - 5, ly - 34], [lx + 5, ly - 34], [lx + 8, ly - 22]], '#e6eaf0'); line(g, lx - 11, ly - 10, lx - 18, ly + 3, 2, '#c3c8d4'); line(g, lx + 11, ly - 10, lx + 18, ly + 3, 2, '#c3c8d4'); circ(g, lx, ly - 28, 2.6, '#222736');
      g.fillStyle = lin(g, gy, H, '#c3c6d0', '#6e7282'); g.beginPath(); g.moveTo(0, gy + 2); g.quadraticCurveTo(W * .5, gy + 10, W, gy + 1); g.lineTo(W, H); g.lineTo(0, H); g.fill();
      [[.44, 14, 26], [.62, 36, 40], [.3, 44, 30], [.93, 22, 24], [.1, 66, 44], [.82, 62, 34]].forEach(([x, y, w]) => crater(g, W * x, gy + y, w, '#e4e6ee', '#878b9b'));
      for (let i = 0; i < 9; i++) { oval(g, W * .24 + i * 13, gy + 30 + (i % 2) * 4, 3, 1.4, '#7f8393'); }
      flag(g, W * .715, gy + 6, H * .2); tee(g, '#eceff5', '#8c90a0', '#c3c6d0');
    },
    mars(g) {
      g.fillStyle = lin(g, 0, gy, ['#3a1420', 0], ['#8d3b2a', .4], ['#dc8a50', .78], ['#f8cf9a', 1]); g.fillRect(0, 0, W, H);
      circ(g, W * .7, H * .48, 54, rad(g, W * .7, H * .48, 54, 'rgba(225,240,255,.8)', 'rgba(225,240,255,0)')); circ(g, W * .7, H * .48, 9, '#f4faff'); circ(g, W * .46, H * .33, 6, '#e8c4a4'); circ(g, W * .464, H * .332, 5, '#b98a70'); circ(g, W * .56, H * .4, 3, '#e8c4a4');
      const mesa = (x, y, w, h, a, b) => { poly(g, [[x - w * .6, y], [x - w * .42, y - h * .55], [x - w * .36, y - h], [x + w * .34, y - h], [x + w * .4, y - h * .5], [x + w * .6, y]], a); poly(g, [[x - w * .6, y], [x - w * .42, y - h * .55], [x - w * .36, y - h], [x - w * .1, y - h], [x - w * .14, y - h * .5], [x - w * .06, y]], b); line(g, x - w * .36, y - h * .76, x + w * .37, y - h * .76, 1.5, 'rgba(90,30,20,.25)'); };
      mesa(W * .16, gy, W * .34, H * .2, '#c4683f', '#a9512f'); mesa(W * .9, gy, W * .44, H * .26, '#c4683f', '#a9512f'); hill(g, gy - 16, 22, 41, '#b0522f'); mesa(W * .48, gy + 2, W * .2, H * .13, '#94402a', '#7a3122');
      g.fillStyle = lin(g, gy, H, '#d9713f', '#7a2e1d'); g.beginPath(); g.moveTo(0, gy + 1); g.quadraticCurveTo(W * .4, gy + 9, W, gy); g.lineTo(W, H); g.lineTo(0, H); g.fill(); const r = rng(71);
      for (let i = 0; i < 6; i++) { const y = gy + 14 + i * 11; g.beginPath(); g.moveTo(-5, y); g.bezierCurveTo(W * .25, y - 8, W * .5, y + 9, W + 5, y - 4); g.lineWidth = 2; g.strokeStyle = 'rgba(255,190,130,.2)'; g.stroke(); }
      for (let i = 0; i < 13; i++) { const w = 8 + r() * 17; rock(g, r() * W, gy + 18 + r() * (H - gy - 24), w, w * .5, '#a84a2c', '#7c2f1e'); } crater(g, W * .56, gy + 22, 30, '#e58d58', '#96402a');
      flag(g, W * .3, gy + 5, H * .2); tee(g, '#f1f4f7', '#a9705a', '#d7b9a9');
    },
    saturn(g) {
      g.fillStyle = lin(g, 0, gy, '#170b22', '#3b1c3f', '#7a3f56'); g.fillRect(0, 0, W, H); stars(g, 120, 41, .7);
      const x = W * .56, y = H * .37, q = H * .25; g.save(); g.translate(x, y); g.rotate(-.3);
      const ring = (a, b) => { for (const [k, w, f] of [[2.05, .1, '#8d6a5a'], [1.86, .2, '#e8cfa4'], [1.62, .16, '#c79f74'], [1.42, .1, '#8d6a5a']]) { g.beginPath(); g.ellipse(0, 0, q * k, q * k * .24, 0, a, b); g.lineWidth = q * w; g.strokeStyle = f; g.lineCap = 'butt'; g.stroke(); } };
      ring(Math.PI, TAU); circ(g, 0, 0, q, '#eec485'); g.save(); g.beginPath(); g.arc(0, 0, q, 0, TAU); g.clip(); [['#e0a862', -.62, .14], ['#f7dba6', -.36, .16], ['#d39250', -.1, .12], ['#f2cc8c', .16, .2], ['#cf8f52', .44, .13], ['#e4b06e', .7, .2]].forEach(([f, yy, h]) => { g.beginPath(); g.ellipse(0, yy * q, q * 1.1, h * q * .7, 0, 0, TAU); g.fillStyle = f; g.fill(); }); g.beginPath(); g.ellipse(0, -q * .1, q * 1.9, q * .4, 0, .1, Math.PI - .1); g.lineWidth = q * .14; g.strokeStyle = 'rgba(70,25,40,.35)'; g.stroke(); circ(g, -q * .75, q * .1, q * 1.25, 'rgba(0,0,0,0)'); g.beginPath(); g.arc(0, 0, q * 1.05, Math.PI * .55, Math.PI * 1.45); g.ellipse(0, 0, q * .5, q * 1.05, 0, Math.PI * 1.5, Math.PI * .5, true); g.fillStyle = 'rgba(38,10,36,.5)'; g.fill(); g.restore(); ring(0, Math.PI); g.restore();
      circ(g, W * .16, H * .46, 8, '#d9c7d6'); circ(g, W * .154, H * .462, 7, '#8f7690'); circ(g, W * .33, H * .56, 4, '#e8dbe4');
      hill(g, gy - 14, 30, 55, '#8a7aa6'); poly(g, [[W * .2, gy + 3], [W * .245, gy - 40], [W * .275, gy - 24], [W * .31, gy + 3]], '#cfd6f2'); poly(g, [[W * .2, gy + 3], [W * .245, gy - 40], [W * .25, gy + 3]], '#a09fcb'); poly(g, [[W * .6, gy + 3], [W * .64, gy - 28], [W * .69, gy + 3]], '#cfd6f2'); poly(g, [[W * .6, gy + 3], [W * .64, gy - 28], [W * .642, gy + 3]], '#a09fcb');
      g.fillStyle = lin(g, gy, H, '#e6e6fa', '#8d83b4'); g.beginPath(); g.moveTo(0, gy + 3); g.bezierCurveTo(W * .3, gy + 9, W * .6, gy - 5, W, gy + 3); g.lineTo(W, H); g.lineTo(0, H); g.fill(); const r = rng(91);
      for (let i = 0; i < 9; i++) { const a = r() * W, b = gy + 14 + r() * (H - gy - 18); g.beginPath(); g.moveTo(a, b); g.lineTo(a + 20 + r() * 40, b + 6 - r() * 12); g.lineTo(a + 50 + r() * 60, b + 8); g.lineWidth = 1.4; g.strokeStyle = 'rgba(92,120,200,.4)'; g.stroke(); }
      flag(g, W * .7, gy + 5, H * .2); tee(g, '#fff', '#a59ac8', '#d7d2ec');
    },
    galaxy(g) {
      g.fillStyle = lin(g, 0, gy, '#0a0318', '#240a46', '#5a1a63'); g.fillRect(0, 0, W, H); stars(g, 190, 63, .78);
      const x = W * .56, y = H * .37, r = rng(99); g.save(); g.translate(x, y); g.rotate(-.24); g.scale(1, .5); circ(g, 0, 0, W * .5, rad(g, 0, 0, W * .5, 'rgba(255,120,170,.5)', 'rgba(120,60,220,0)'));
      for (let a = 0; a < 2; a++) for (let i = 0; i < 260; i++) { const t = i / 260, th = a * Math.PI + t * 5.4 + (r() - .5) * .5, R = 34 + t * W * .43 + (r() - .5) * 22; g.globalAlpha = .85 - t * .55; circ(g, Math.cos(th) * R, Math.sin(th) * R, .8 + r() * 2.1, ['#ffd9f0', '#a9c8ff', '#ff8fc0', '#fff'][i % 4]); } g.globalAlpha = 1; g.restore();
      const q = H * .085; circ(g, x, y, q * 2.4, rad(g, x, y, q * 2.4, 'rgba(255,190,100,.8)', 'rgba(255,150,60,0)')); circ(g, x, y, q * 1.22, '#ffcf7c'); circ(g, x, y, q, '#05020b'); g.save(); g.translate(x, y); g.rotate(-.24); g.beginPath(); g.ellipse(0, q * .12, q * 2.7, q * .3, 0, 0, TAU); g.fillStyle = '#ffb45a'; g.fill(); g.beginPath(); g.ellipse(0, q * .12, q * 2.1, q * .15, 0, 0, TAU); g.fillStyle = '#fff3d2'; g.fill(); g.restore(); g.save(); g.translate(x, y); g.rotate(-.24); g.beginPath(); g.arc(0, 0, q, Math.PI, 0); g.quadraticCurveTo(0, q * -.12, -q, 0); g.fillStyle = '#05020b'; g.fill(); g.restore();
      hill(g, gy - 10, 30, 13, '#3a1557'); g.fillStyle = lin(g, gy, H, '#6a2c86', '#2a0f49'); g.beginPath(); g.moveTo(0, gy + 2); g.bezierCurveTo(W * .3, gy - 4, W * .6, gy + 11, W, gy + 1); g.lineTo(W, H); g.lineTo(0, H); g.fill();
      g.beginPath(); g.moveTo(0, gy + 2); g.bezierCurveTo(W * .3, gy - 4, W * .6, gy + 11, W, gy + 1); g.lineWidth = 2; g.strokeStyle = '#ff9ac8'; g.stroke(); [[.4, 24, 26], [.66, 40, 36], [.16, 56, 40], [.94, 26, 20]].forEach(([a, b, w]) => crater(g, W * a, gy + b, w, '#9b4fb4', '#34125a'));
      for (const [a, b, s] of [[.3, 8, 1], [.92, 12, 1.3], [.035, 16, 1.4]]) { const X = W * a, Y = gy + b; poly(g, [[X - 6 * s, Y], [X - 2 * s, Y - 26 * s], [X + 5 * s, Y]], '#7ef0ff'); poly(g, [[X - 6 * s, Y], [X - 2 * s, Y - 26 * s], [X - 1 * s, Y]], '#3aa6d8'); poly(g, [[X + 1 * s, Y], [X + 7 * s, Y - 15 * s], [X + 10 * s, Y]], '#b6f7ff'); }
      flag(g, W * .7, gy + 8, H * .2); tee(g, '#ffd33d', '#c98f10', '#e0ab22');
    },
  };
  const CLOUDS = { garden: ['#fff', '#cfe6f3', 3, .2], forest: null, coast: ['#fff6ea', '#e9c3b0', 3, .22], mountain: ['#fff', '#d6d9ee', 3, .3], strato: null };

  // ---------- Bygg om bakgrunden när banan eller storleken ändras ----------
  function build() {
    const id = G.LOCS[loc].id; gy = H * .735; E = env(); lightAt = xmasAt = null;
    bg = off(W, H, g => { if (SKYS[id]) earth(g, id); else PAINT[id](g); if (world) wash(g); });
    const cl = E.ph === 'day' ? CLOUDS[id] : null; cloudSpr = []; if (cl) { const r = rng(19 + loc); for (let i = 0; i < cl[2]; i++) { const s = 11 + r() * 10; cloudSpr.push({ im: off(s * 4, s * 2.6, g => cloud(g, s * 2, s * 1.3, s, cl[0], cl[1])), w: s * 4, h: s * 2.6, x: r() * W, y: H * (cl[3] + r() * .09), v: 2 + r() * 3 }); } }
    const d0 = D; D = 1; auroraSpr = id === 'aurora' ? off(W, H * .5, g => { for (const [y, h, a, b, p] of [[.55, .5, '90,255,170', '60,210,190', 0], [.42, .4, '120,255,200', '110,140,255', 2], [.72, .38, '190,120,255', '80,220,190', 4]]) for (let x = 0; x < W; x += 3) { const t = x / W, yy = H * .5 * (y + Math.sin(t * 7 + p) * .1), hh = H * .5 * h * (.6 + .4 * Math.sin(t * 13 + p)), al = .55 * (.55 + .45 * Math.sin(t * 19 + p * 2)); const q = g.createLinearGradient(0, yy - hh, 0, yy); q.addColorStop(0, `rgba(${b},0)`); q.addColorStop(.75, `rgba(${a},${al})`); q.addColorStop(1, `rgba(${a},0)`); g.fillStyle = q; g.fillRect(x, yy - hh, 3.2, hh); } }) : null; D = d0;
    drift = SKYS[id] || id === 'aurora' ? { winter: 'snow', autumn: 'leaf', spring: 'petal', summer: E.ph === 'night' ? 'fly' : '' }[id === 'aurora' ? 'winter' : E.s] : ''; if (drift === 'petal' && id !== 'garden' || drift === 'leaf' && id === 'coast' || drift === 'fly' && (id === 'coast' || id === 'mountain')) drift = '';
    flakes = drift ? Array.from({ length: drift === 'snow' ? 46 : 16 }, () => [Math.random() * W, Math.random() * H, .5 + Math.random(), Math.random() * TAU]) : [];
    const r = rng(3 + loc); spots = Array.from({ length: 14 }, () => [r() * W, r() * H * .6, r() * TAU]);
  }
  // färgtvätt för världarna bortom mitten: nyansen byts, ljuset är kvar
  const wash = g => { const st = sken ? sken.farg : [null, ['#ff3fae', '#26d9ff'], ['#7c3cff', '#ff2e7e'], ['#ffb52e', '#ff7a1c'], ['#3df0a0', '#2447ff']][(world - 1) % 4 + 1], q = g.createLinearGradient(0, 0, W, H); q.addColorStop(0, st[0]); q.addColorStop(1, st[1]); g.globalCompositeOperation = 'hue'; g.fillStyle = q; g.fillRect(0, 0, W, H); const mork = !sken && world % 2 === 0; g.globalCompositeOperation = mork ? 'multiply' : 'soft-light'; g.globalAlpha = mork ? .4 : .5; g.fillRect(0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
  let world = 0, mir = false, sken = null, glid = null, drift = '', flakes = [], envKey = '', envT = 0;
  // snö, löv, blomblad och eldflugor
  const weather = (t, dt) => { for (const f of flakes) { const k = f[2], still = calm.matches; if (!still) { if (drift === 'fly') { f[0] += Math.sin(t * .7 + f[3]) * dt * 14; f[1] += Math.cos(t * .9 + f[3] * 2) * dt * 9; } else { f[1] += (drift === 'snow' ? 20 : 26) * k * dt; f[0] += (Math.sin(t * 1.1 + f[3]) * 9 + 5) * k * dt * (rush ? 22 : 1); } if (f[1] > H) { f[1] = -5; f[0] = Math.random() * W; } if (f[0] > W + 6) f[0] = -5; if (f[0] < -6) f[0] = W + 5; }
    if (drift === 'snow') circ(c, f[0], f[1], 1 + k, 'rgba(255,255,255,.88)'); else if (drift === 'fly') { c.globalAlpha = .4 + .6 * Math.max(0, Math.sin(t * 2.4 + f[3] * 3)); const y = gy - 40 + f[1] / H * 90; circ(c, f[0], y, 4.5, 'rgba(230,255,120,.25)'); circ(c, f[0], y, 1.6, '#f2ff9a'); c.globalAlpha = 1; } else oval(c, f[0], f[1], 3.6 * k, 1.9 * k, drift === 'leaf' ? ['#d8702a', '#f0a03a', '#a8542a'][Math.floor(f[3]) % 3] : '#ffc4d8', t * 2 + f[3]); } };
  function size() { const b = cv.getBoundingClientRect(); if (!b.width) return; W = b.width; H = b.height; D = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(W * D); cv.height = Math.round(H * D); build(); }

  // ---------- Kastaren ----------
  let thrT = -9, dyeImg = null, want = null, discImgs = new Map(), gx = .15, gxTo = .15, far = 0, farTo = 0, holeNo = 1; // gx: var kastaren står, far: 1 när korgen är långt bort
  // Väskan står bakom kastaren och växer precis som i fliken Bagen, med spelarens egna discar i
  let kit = { n: -1, hues: [] };
  const drawKit = t => {
    const k = kit.n; if (k < 0) return; const w = [18, 27, 23, 25][k], h = [17, 17, 25, 21][k], x = Math.max(-36, w / 2 + 3 - W * gx / (H / 330 * 1.12)), up = k === 3 ? 7 : 0, y0 = -h - up, [a, b, tr] = [['#f4f8fb', '#c6d3de', '#9fb2c2'], ['#1fb3a2', '#118072', '#ffd33d'], ['#3a4688', '#232c5e', '#ff4b94'], ['#4a5162', '#2c313e', '#ffd33d']][k];
    oval(c, x, 0, w * .66, 3.200, 'rgba(0,0,0,.25)'); if (k === 3) { line(c, x - w / 2 + 2.500, y0 + 4, x - w / 2 + .5, y0 - 14, 2.400, '#9aa6b5'); line(c, x - w / 2 - 2, y0 - 14, x - w / 2 + 5, y0 - 14, 3.200, '#ffd33d'); }
    if (k === 0) { c.lineWidth = 1.800; c.strokeStyle = b; for (const s of [-4, 4]) { c.beginPath(); c.arc(x + s, y0, 3.600, Math.PI, 0); c.stroke(); } } else if (k === 1) { c.lineWidth = 2.400; c.strokeStyle = '#0d5f55'; c.beginPath(); c.moveTo(x - w / 2 + 1, y0 + 3); c.quadraticCurveTo(x, y0 - 17, x + w / 2 - 1, y0 + 3); c.stroke(); }
    kit.hues.forEach((q, i, m) => { const X = x + (m.length < 2 ? 0 : (i / (m.length - 1) - .5) * w * .74); c.beginPath(); c.roundRect(X - 1.700, y0 - 5.500 + i % 2 * 1.500, 3.400, 11, 1.700); c.fillStyle = `hsl(${q} 86% 58%)`; c.fill(); c.lineWidth = .6; c.strokeStyle = 'rgba(0,0,0,.35)'; c.stroke(); });
    c.beginPath(); c.roundRect(x - w / 2, y0, w, h, k ? 4.500 : 2.500); c.fillStyle = a; c.fill(); c.save(); c.clip(); c.fillStyle = b; c.fillRect(x - w / 2, y0, w * .3, h); if (k) { c.fillStyle = tr; c.fillRect(x - w / 2, y0 + 4, w, 1.800); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x - w * .28, y0 + h * .48, w * .62, h * .4); } else { line(c, x + 1, y0 + 5, x + 4, y0 + 14, 1, b); line(c, x + 6, y0 + 3, x + 5, y0 + 9, 1, b); } c.restore();
    if (k === 2) { c.beginPath(); c.arc(x, y0, 3.500, Math.PI, 0); c.lineWidth = 2; c.strokeStyle = tr; c.stroke(); } if (k === 3) { circ(c, x + 6, -5.500, 6, '#14161d'); circ(c, x + 6, -5.500, 2.600, '#c9d2dd'); circ(c, x - 8, -5.500, 6, '#14161d'); circ(c, x - 8, -5.500, 2.600, '#c9d2dd'); }
  };
  // Spelarens gubbe med sina egna kläder. I rymden får den hjälm och syrgas utanpå. pal: kompisens gubbe i en utmaning
  let look = { sk: 1, hs: 1, hc: 1, bd: 0, fit: {} }, shine = false, pal = null;
  let joy = -9; const cheer = (t, from = joy) => { const q = t - from; return q > 0 && q < 1.300 ? { up: Math.min(1, q * 9, (1.300 - q) * 7), y: Math.abs(Math.sin(q / 1.300 * TAU)) * 15 * (1 - q * .45) } : { up: 0, y: 0 }; }; // två glädjeskutt
  let fhand = 0; const still = document.createElement('canvas'), sg = still.getContext('2d'); let stT = -9, stL = -1, stQ = [0, 0];
  const golfer = t => {
    const s = H / 330 * 1.12, dt = t - thrT, j = cheer(t); c.save(); c.translate(W * gx, gy + 6); c.scale(s, s); drawKit(t); oval(c, 2, 0, 22 - j.y * .4, 4 - j.y * .08, 'rgba(0,0,0,.26)'); c.translate(0, -j.y);
    const p = { ...Figur.pose(t, dt, fhand), up: j.up, space: loc >= 5, shine }, hand = (_, x, y) => discAt(x, y, dyeImg ? 11 : 10, -.12, COL[0], .4, dyeImg);
    if (dt < 1 || j.up) { Figur.draw(c, look, { ...p, disc: dt > (fhand ? .6 : .32) || dt < .05 ? hand : null }); c.restore(); return; }
    // Står han och väntar räcker 20 bilder i sekunden. Då ritas han på en egen liten duk som kopieras in, och discen läggs i handen efteråt
    const k = s * D, X = Math.round((W * gx - 38 * s) * D), Y = Math.round((gy + 6 - 106 * s) * D), w = Math.ceil(82 * k), h = Math.ceil(114 * k);
    if (still.width !== w || still.height !== h) { still.width = w; still.height = h; stT = -9; }
    if (t - stT > .05 || stL !== loc + fhand * 20) { stT = t; stL = loc + fhand * 20; sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, w, h); sg.setTransform(k, 0, 0, k, W * gx * D - X, (gy + 6) * D - Y); Figur.draw(sg, look, { ...p, disc: (_, x, y) => { const q = p.lean || 0; stQ = [x * Math.cos(q) - (y + p.bob * .5) * Math.sin(q), x * Math.sin(q) + (y + p.bob * .5) * Math.cos(q) - 30]; } }); }
    c.restore(); c.drawImage(still, X / D, Y / D, w / D, h / D); c.save(); c.translate(W * gx, gy + 6); c.scale(s, s); hand(0, ...stQ); c.restore();
  };
  const buddy = t => { const s = H / 330 * .92, x = W * .34, y = gy + 3; c.save(); c.translate(x, y); c.scale(s, s); oval(c, 2, 0, 20, 3.600, 'rgba(0,0,0,.26)'); Figur.draw(c, pal.look, { ...Figur.pose(t + 1.700), space: loc >= 5, disc: (_, X, Y) => discAt(X, Y, 9, -.12, COL[2], .4) }); c.restore(); c.font = '400 15px "Lilita One",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 3.500; c.strokeStyle = 'rgba(12,16,34,.82)'; c.fillStyle = '#fff'; word(pal.name, x, y - s * 100, true); };

  // ---------- Korgen ----------
  let hit = 0, glow = 0; const BX = () => W * (.82 + far * .1), BH = () => H * .275 * (1 - far * .55);
  const basket = (t, front) => {
    const x = BX(), y = gy + 8, h = BH(), w = h * .36, sw = Math.sin(t * 34) * hit * 4;
    if (!front) {
      oval(c, x, y, w * .8, 4, 'rgba(0,0,0,.28)'); if (glow > 0) circ(c, x, y - h * .62, h * .8, rad(c, x, y - h * .62, h * .8, `rgba(255,224,110,${glow * .7})`, 'rgba(255,224,110,0)'));
      line(c, x, y - 1, x, y - h, 4, '#8b95a3'); line(c, x + 1.200, y - 2, x + 1.200, y - h, 1.300, '#e8edf3');
      for (let i = -4; i <= 4; i++) { const tx = x + i / 4 * w * .86, mx = x + i / 4 * w * .5 + sw * (1 - Math.abs(i) / 7); c.beginPath(); c.moveTo(tx, y - h * .94); c.quadraticCurveTo(mx + sw * .5, y - h * .66, x + i * 1.300 + sw * .4, y - h * .46); c.lineWidth = 1.900; c.strokeStyle = i % 2 ? '#cfd8e2' : '#fff'; c.setLineDash([3.200, 1.500]); c.stroke(); } c.setLineDash([]);
    } else {
      c.beginPath(); c.moveTo(x - w, y - h * .47); c.lineTo(x - w * .84, y - h * .25); c.lineTo(x + w * .84, y - h * .25); c.lineTo(x + w, y - h * .47); c.closePath(); c.fillStyle = 'rgba(30,38,52,.28)'; c.fill();
      for (let i = -4; i <= 4; i++) line(c, x + i / 4 * w, y - h * .47, x + i / 4 * w * .84, y - h * .25, 1.500, '#aeb8c6'); line(c, x - w, y - h * .47, x + w, y - h * .47, 3, '#e8edf3'); line(c, x - w * .84, y - h * .25, x + w * .84, y - h * .25, 2.600, '#8b95a3');
      c.beginPath(); c.roundRect(x - w * .98, y - h * 1.06, w * 1.96, h * .15, 3); c.fillStyle = '#ffd33d'; c.fill(); c.beginPath(); c.roundRect(x - w * .98, y - h * 1.06, w * .5, h * .15, 3); c.fillStyle = '#d9a114'; c.fill();
      c.font = '700 ' + Math.round(h * .13) + 'px "Lilita One",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#3a2600'; c.fillText(holeNo, x + w * .12, y - h * .98);
    }
  };

  const svgImg = s => { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(s.replace('<svg ', '<svg width="140" height="140" ')); return i; };

  // ---------- Discar i luften, partiklar, svävande siffror ----------
  let air = [], bits = [], texts = [], wind = [], crewT = 0, crewKinds = [], cpsNow = 0, rush = false, twin = false;
  const discAt = (x, y, r, an, col, spin, im) => { if (im) { oval(c, x, y + r * .2, r, r * .38, 'rgba(14,14,32,.75)', an); c.save(); c.translate(x, y); c.rotate(an); c.scale(1, .4); c.rotate(spin); c.drawImage(im, -r, -r, r * 2, r * 2); c.restore(); return; } oval(c, x, y + r * .16, r, r * .36, col[1], an); oval(c, x, y, r, r * .34, col[0], an); if (r > 5) oval(c, x - 1, y - r * .08, r * .6, r * .16, col[2], an); };
  const COL = [['#ff4b94', '#b81f60', '#ff9cc4'], ['#ffd33d', '#c98f10', '#fff0a8'], ['#49b8f2', '#1f7fb8', '#b2e4ff'], ['#fff', '#aebccb', '#fff'], ['#7be07a', '#3a9a45', '#cbf7c4'], ['#ff8a3c', '#b8520f', '#ffc79c']];
  const flyer = (o, t) => {
    const p = Math.min(1, (t - o.t0) / o.dur); if (p < 0) return true;
    const at = q => { const e = q, x = o.x0 + (o.x1 - o.x0) * e, y = o.y0 + (o.y1 - o.y0) * e - 4 * o.h * e * (1 - e) + Math.sin(e * 6.283) * o.s; return [x, y]; };
    const [x, y] = at(p), [xb, yb] = at(Math.max(0, p - .04)), an = Math.atan2(y - yb, x - xb) * .6 + Math.sin(p * 6.283) * .16;
    if (o.big) for (let i = 6; i > 0; i--) { const [a, b] = at(Math.max(0, p - i * .022)); oval(c, a, b, o.r * (1 - i * .09), o.r * .22, `rgba(255,255,255,${.2 - i * .028})`, an); }
    if (o.rita) o.rita(x, y, p); else discAt(x, y, o.r, an, o.col, t * 16, o.im);
    if (p >= 1) { o.end && o.end(x, y); return false; } return true;
  };
  const burst = (x, y, n, cols, v = 90) => { if (calm.matches) return; for (let i = 0; i < n && bits.length < 130; i++) { const a = Math.random() * TAU, s = v * (.3 + Math.random()); bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - v * .5, l: .5 + Math.random() * .5, m: 1, c: cols[i % cols.length], r: 1.500 + Math.random() * 2.200 }); } };
  const word = (txt, x, y, stroke) => { c.save(); c.translate(x, y); if (mir) c.scale(-1, 1); if (stroke) c.strokeText(txt, 0, 0); c.fillText(txt, 0, 0); c.restore(); };
  const say = (txt, x, y, size, col, life = 1.100) => { texts.push({ txt, x: Math.max(size * .3 * txt.length + 6, Math.min(W - size * .28 * txt.length - 6, x)), y, size, col, l: life, m: life }); if (texts.length > 9) texts.shift(); };

  function toss(kind, label, own = true, at = .7) { // spelarens (eller caddiens) kast
    const t = performance.now() / 1000, x0 = W * gx + 34, y0 = gy - 52 * H / 330, bx = BX(), by = gy + 8 - BH() * .62, r = own ? 10 : 7, col = COL[own ? 0 : 3];
    const im = own ? dyeImg : null; if (own) { thrT = t; if (kind === 'ace') joy = t + .55; } const o = { t0: t + (own ? .05 : 0), dur: .5, x0, y0, r: im ? 12 : r, col, big: true, s: own && fhand ? 7 : -7, h: H * .15, im };
    if (own && twin) air.push({ t0: t + .16, dur: .5, x0, y0, x1: bx - 4, y1: by + 4, r: 9, col: COL[3], big: true, s: 8, h: H * .2, end: () => { hit = Math.max(hit, .6); } });
    if (kind === 'perf' || kind === 'ace') { Object.assign(o, { x1: bx, y1: by, end: (x, y) => { hit = 1; glow = kind === 'ace' ? 1.600 : .8; burst(x, y, kind === 'ace' ? 60 : 14, ['#ffd33d', '#fff', kind === 'ace' ? '#ff4b94' : '#ffe99a'], kind === 'ace' ? 190 : 95); if (kind === 'ace') { const b = duel && duel.quirk === 'pil'; say(b ? 'BULLSEYE!' : 'ACE!', bx - W * .2, by - 30, b ? 32 : 44, '#ffd33d', 1.700); } say(label, bx - 10, by - 34, 20, '#ffd33d'); sfx(kind); } }); }
    else if (kind === 'lay') { const x1 = W * at; Object.assign(o, { x1, y1: at > 1 ? gy - H * .1 : gy + 12, h: H * .17, dur: .6, end: (x, y) => { burst(x, y, 6, ['rgba(255,255,255,.8)'], 45); say(label, Math.min(W * .8, x), gy - H * .2, 20, '#fff', 1); sfx('good'); at <= 1 && air.push({ t0: performance.now() / 1000, dur: .7, x0: x, y0: y, x1: x + 10, y1: y + 1, h: 0, s: 0, r: r * .9, col, im }); } }); }
    else if (kind === 'good') { const side = Math.random() < .6 ? -1 : 1; Object.assign(o, { x1: bx + side * (24 + Math.random() * 12), y1: gy + 10, dur: .55, end: (x, y) => { burst(x, y, 4, ['rgba(255,255,255,.8)'], 40); own && say(label, x - 10, y - 38, 16, '#fff', .9); own && sfx('good'); air.push({ t0: performance.now() / 1000, dur: .5, x0: x, y0: y, x1: x + 9, y1: y + 1, h: 0, s: 0, r: r * .9, col, im }); } }); }
    else { const far = Math.random() < .5; Object.assign(o, { x1: far ? W + 24 : W * (.42 + Math.random() * .14), y1: far ? gy - H * .3 : gy + 14, h: far ? H * .24 : H * .1, dur: .55, end: (x, y) => { !far && burst(x, y, 5, ['rgba(255,255,255,.7)'], 45); say(label, Math.min(x, W - 50), y - 22, 15, '#fff', .8); sfx('ob'); } }); }
    air.push(o); if (air.length > 34) air.shift();
  }

  // ---------- Mätaren ----------
  // I dueller har varje motståndare ett knep som ändrar hur mätaren beter sig.
  const M = { c: .5, to: .5, base: .5, z: .13, eff: .13, t: 0, vis: 1, moved: 0, trunks: [] }; let streak = 0, lastRes = 0, lastResT = -9, duel = null;
  const period = () => duel ? 1.45 : 1.65 - Math.min(.55, streak * .025);
  const reflect = p => { p = ((p % 2) + 2) % 2; return p > 1 ? 2 - p : p; };
  const place = p => { p = reflect(p); return duel && duel.quirk === 'ice' ? (1 - Math.cos(p * Math.PI)) / 2 : p; };
  const rate = t => { let v = 2 / period(); if (!duel) return v; if (duel.quirk === 'skal') return v * (1 + Math.min(.45, ol * .06) * Math.sin(t * 1.7)); if (duel.quirk === 'pil') return v * (.55 + .8 * sol); if (duel.quirk === 'mull') return t < broms ? v * .07 : v; if (duel.fart) v *= duel.fart; const a = duel.lvl; if (duel.quirk === 'gust') v *= Math.max(.35, 1 + (.35 + a * .14) * Math.sin(t * 2.3) + .2 * Math.sin(t * 5.1)); else if (duel.quirk === 'moon') v *= .62; else if (duel.quirk === 'ice') v *= .92 + a * .06; else if (duel.quirk === 'gravity') v *= .5 + (1 + a * .25) * Math.pow(1 - Math.abs(place(M.t) - .5) * 2, 1.4); return v; };
  const judge = () => { // läget nu och 35 ms bakåt, så att skärmens fördröjning inte straffar
    let best = 0; for (const back of [0, .035]) { const p = place(M.t - back * rate(last)), d = Math.abs(p - M.to), z = M.eff; if (d <= z / 2) best = 2; else if (d <= z / 2 + (duel && duel.gray || G.GOOD * (duel ? .7 : 1))) best = Math.max(best, 1); if (M.ner > .5) best = 0; if (!back || d < M.d) M.d = d; } M.p = M.d / Math.max(.001, M.eff / 2); return best;
  };
  const newBase = () => { let n; do n = .18 + Math.random() * .64; while (Math.abs(n - M.base) < .16); M.base = n; M.moved = last; grow(n); };
  const grow = n => { if (duel && duel.quirk === 'tree') { const s = Math.random() < .5 ? -1 : 1; M.trunks = [n + s * (.1 + Math.random() * .05), n - s * (.24 + Math.random() * .1), n + s * .36].slice(0, duel.lvl).filter(x => x > .04 && x < .96); } };
  const moveZone = res => { lastRes = res; lastResT = performance.now() / 1000; newBase(); };
  const quirk = t => { // räknar ut fältets läge, bredd och synlighet just nu
    M.to = M.base; M.eff = M.z; M.vis = 1; M.ner = 0; if (!duel) { if (glid) { M.eff = M.z * glid.z; M.to = Math.max(.08, Math.min(.92, M.base + glid.a * Math.sin(t * glid.f))); } return; } const a = duel.lvl, z = duel.zone, w = t - M.moved; M.eff = z;
    if (duel.quirk === 'skal') M.to = Math.max(.1, Math.min(.9, M.base + Math.min(.06, ol * .008) * Math.sin(t * 1.3)));
    else if (duel.quirk === 'pil') { if (t > solT) { duel.sol = !duel.sol; solT = t + 1.5 + Math.random() * 2; } }
    else if (duel.quirk === 'mull') { // uppe en stund, ner i jorden, en jordhög som vandrar, och upp igen
      const g = w - (2.9 - a * .4); if (g <= 0) M.ner = Math.max(0, 1 - w / .16); else if (g < .22) { M.ner = g / .22; duel.till = 0; } else { M.ner = 1; if (!duel.till) { let n; do n = .16 + Math.random() * .68; while (Math.abs(n - M.base) < .2); duel.till = n; duel.fran = M.base; duel.turn === 'me' && sfx('mull'); } const q = Math.min(1, (g - .22) / .8); M.to = duel.fran + (duel.till - duel.fran) * q; if (q >= 1) { M.base = duel.till; duel.till = 0; M.moved = t; } } M.eff = z * (1 - M.ner);
      if (t > bromsT) { broms = t + .3 + Math.random() * .25; bromsT = t + 6.5 - a * 1.3 + Math.random() * 3; }
    } else if (duel.quirk === 'wind') M.to = Math.max(.08, Math.min(.92, M.base + duel.wind * (.0085 * Math.sin(t * 1.9) + .0045 * Math.sin(t * 4.3 + 1)))); else if (duel.quirk === 'wave') M.to = Math.max(.1, Math.min(.9, M.base + (.05 + a * .035) * Math.sin(t * (1.8 + a * .25)))); else if (duel.quirk === 'shrink') M.eff = z * Math.max(.3, 1.25 - w * (.16 + a * .07)); else if (duel.quirk === 'moon') M.eff = z * .5; else if (duel.quirk === 'dust') M.vis = Math.max(.03, Math.min(1, .55 + (1.5 - a * .22) * Math.sin(t * 2.6))); else if (duel.quirk === 'jump' && w > 2.3 - a * .4) newBase(), M.to = M.base;
  };
  const meter = (t, dt) => {
    M.t += dt * rate(t); quirk(t); M.c = duel && (duel.quirk === 'wave' || duel.quirk === 'wind') && t - M.moved > .25 ? M.to : M.c + (M.to - M.c) * Math.min(1, dt * 22); const x = 18, w = W - 36, h = 20, y = H - h - 30, p = place(M.t), dim = duel && duel.turn !== 'me' ? .35 : 1, gd = duel && duel.gray || G.GOOD * (duel ? .7 : 1);
    if (!M.g || M.g[0] !== y) { const ton = a => { const g = c.createLinearGradient(0, y, 0, y + h); a.forEach(([p, f]) => g.addColorStop(p, f)); return g; }; M.g = [y, ton([[0, '#ffe88f'], [.4, '#ffd642'], [1, '#f2b81d']]), ton([[0, 'rgba(0,0,0,.3)'], [.3, 'rgba(0,0,0,0)'], [.8, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,.13)']])]; }
    c.beginPath(); c.roundRect(x - 4, y - 4, w + 8, h + 8, 14); c.fillStyle = 'rgba(8,14,26,.76)'; c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(255,255,255,.13)'; c.stroke(); c.save(); c.globalAlpha = dim; c.beginPath(); c.roundRect(x, y, w, h, 10); c.clip();
    c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(x, y, w, h); c.globalAlpha = dim * M.vis; const gw = M.eff + gd * 2 * (1 - M.ner); c.fillStyle = 'rgba(255,255,255,.34)'; c.fillRect(x + (M.c - gw / 2) * w, y, gw * w, h); c.fillStyle = M.g[1]; c.fillRect(x + (M.c - M.eff / 2) * w, y, M.eff * w, h); if (duel && duel.core) { const k = M.eff * duel.core; c.fillStyle = '#fffbe0'; c.fillRect(x + (M.c - k / 2) * w, y, k * w, h); } else { c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(x + (M.c - M.eff / 2) * w, y, M.eff * w, 1.5); } c.globalAlpha = dim; c.fillStyle = M.g[2]; c.fillRect(x, y, w, h); c.restore();
    const f = Math.max(0, 1 - (t - lastResT) / .25); if (f > 0) { c.beginPath(); c.roundRect(x - 4, y - 4, w + 8, h + 8, 14); c.lineWidth = 3; c.strokeStyle = lastRes === 2 ? `rgba(255,211,61,${f})` : lastRes ? `rgba(255,255,255,${f * .8})` : `rgba(255,90,80,${f})`; c.stroke(); }
    if (duel && duel.quirk === 'pil') { const k = M.eff * w, X = x + M.c * w; c.globalAlpha = dim; c.fillStyle = '#1f8a45'; c.fillRect(X - k * .18, y, k * .36, h); c.fillStyle = '#e5283c'; c.fillRect(X - k * .14, y, k * .28, h); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(X - k * .18, y, k * .36, 1.5); c.globalAlpha = 1; }
    if (duel && duel.quirk === 'mull') jordhog(t, x + M.c * w, y, h, dim);
    const X = x + 11 + p * (w - 22), Y = y + h / 2; c.globalAlpha = dim * M.vis; circ(c, X, Y + 1.5, 14, 'rgba(0,0,0,.35)');
    if (dyeImg) { c.save(); c.translate(X, Y); c.rotate(t * 3); c.drawImage(dyeImg, -15, -15, 30, 30); c.restore(); }
    else { circ(c, X, Y, 13.5, '#ff4b94'); circ(c, X, Y, 10, '#ff7db2'); circ(c, X, Y, 5, '#ff4b94'); c.beginPath(); c.arc(X, Y, 11.5, 3.5, 4.8); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke(); } c.globalAlpha = 1;
    if (duel && duel.quirk === 'tree') for (const q of M.trunks) { const a = x + q * w, tw = w * .1; c.fillStyle = '#5c3a22'; c.fillRect(a - tw / 2, y - 12, tw, h + 26); c.fillStyle = '#3f2614'; c.fillRect(a - tw / 2, y - 12, tw * .34, h + 26); c.fillStyle = 'rgba(255,220,170,.25)'; c.fillRect(a + tw * .2, y - 6, 2, h + 10); }
    if (duel && duel.quirk === 'dust' && M.vis < .6) { c.globalAlpha = (.6 - M.vis) * .9; c.beginPath(); c.roundRect(x, y, w, h, 10); c.fillStyle = '#d98a50'; c.fill(); c.globalAlpha = 1; }
  };

  // ---------- Kompisarna i duellerna: Bergman bjuder på öl, Fredde kastar pil och Mullvaden gräver ----------
  let ol = 0, sudd = 0, olT = -9, grav = 0, fast = [], sol = 1, solT = 0, broms = 0, bromsT = 0, suddPx = 0; // ol: så många öl det har blivit, sudd: så suddigt det är just nu, grav: hur djupt mullvaden står, fast: pilarna som sitter i korgen, sol 0–1
  const JORD = ['#6b4526', '#4d3018', '#8a5d36'], BIL = new Path2D('M-50 -9 Q-50 -16 -42 -17.500 L-31 -19.500 Q-18 -32.500 1 -32.500 Q21 -32.500 33 -20 Q46 -18.500 49 -13 L49.500 -7 Q49.500 -4 46 -4 H-46.500 Q-50 -4 -50 -9z'), RUTA = new Path2D('M-26 -19.500 Q-15.500 -29.500 0 -29.700 L0 -19.500z M3 -29.700 Q18 -29 28.500 -19.500 L3 -19.500z');
  const kulle = (x, y, r, h) => { c.beginPath(); c.moveTo(x - r, y); c.quadraticCurveTo(x - r * .55, y - h, x - r * .1, y - h * .94); c.quadraticCurveTo(x + r * .5, y - h * 1.05, x + r, y); c.closePath(); c.fillStyle = JORD[0]; c.fill(); c.beginPath(); c.moveTo(x - r, y); c.quadraticCurveTo(x - r * .55, y - h, x - r * .1, y - h * .94); c.quadraticCurveTo(x - r * .35, y - h * .4, x - r * .3, y); c.closePath(); c.fillStyle = JORD[1]; c.fill(); for (const [a, b] of [[.1, .5], [.45, .3], [-.05, .2], [.65, .12]]) circ(c, x + r * a, y - h * b, Math.max(1, h * .09), JORD[2]); };
  const jordhog = (t, X, y, h, dim) => { if (M.ner < .05) return; c.save(); c.globalAlpha = dim; for (let i = 3; i >= 0; i--) { const b = duel.till ? (duel.till > duel.fran ? -1 : 1) * i * 11 : 0, k = M.ner * (1 - i * .2) * (.85 + .15 * Math.sin(t * 22 + i)); if (i && !duel.till) continue; kulle(X + b, y + h + 3, 13 * k, (h + 9) * k * .8); } c.restore(); };
  const vete = (x0, x1, y, h, t, n) => { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + .5) / n, k = h * (.82 + .18 * Math.sin(i * 7.3)), v = calm.matches ? 0 : Math.sin(t * 1.3 + i * .6) * h * .06, X = x + v, Y = y - k; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y - k * .6, X, Y); c.lineWidth = Math.max(1, h * .035); c.strokeStyle = i % 2 ? '#c9982f' : '#dcae45'; c.stroke(); oval(c, X + v * .3, Y - h * .1, h * .055, h * .15, i % 3 ? '#f0c558' : '#e2ae38', v * .02); } };
  const rekvisita = t => { const k = duel.k, u = H / 330;
    if (k === 10) { // tunnan med alla tomma glas
      const x = W * .575, y = gy + 9, h = 46 * u, r = 17 * u; oval(c, x, y, r * 1.35, 4 * u, 'rgba(0,0,0,.28)'); c.beginPath(); c.moveTo(x - r * .82, y); c.quadraticCurveTo(x - r * 1.28, y - h / 2, x - r * .82, y - h); c.lineTo(x + r * .82, y - h); c.quadraticCurveTo(x + r * 1.28, y - h / 2, x + r * .82, y); c.closePath(); c.fillStyle = '#9a6130'; c.fill(); c.save(); c.clip(); c.fillStyle = '#75451d'; c.fillRect(x - r * 1.3, y - h, r * .8, h); for (const q of [-.35, 0, .35, .7]) line(c, x + r * q, y - h, x + r * q * 1.15, y, 1, 'rgba(50,25,8,.45)'); for (const q of [.14, .84]) { c.fillStyle = '#59626f'; c.fillRect(x - r * 1.4, y - h * q - 3 * u, r * 2.8, 5 * u); } c.restore(); oval(c, x, y - h, r * .84, 4 * u, '#c08a4e');
      for (let i = 0; i < Math.min(ol, 9); i++) { const rad = i < 4 ? 0 : i < 7 ? 1 : 2, n = i - [0, 4, 7][rad], b = [4, 3, 2][rad]; c.save(); c.translate(x + (n - (Math.min(b, Math.min(ol, 9) - [0, 4, 7][rad]) - 1) / 2) * 11.5 * u - 1.5 * u, y - h - 4 * u - rad * 13 * u); c.scale(u * .8, u * .8); Figur.ting(c, 'ol', 0, -4, 0, i === Math.min(ol, 9) - 1 && t - olT < 6 ? .82 : .04); c.restore(); }
    } else if (k === 11) { // solpanelen, och solen eller molnet över den
      sol += ((duel.sol ? 1 : 0) - sol) * .07; c.fillStyle = `rgba(16,28,62,${(.34 * (1 - sol)).toFixed(3)})`; c.fillRect(0, 0, W, H); const x = W * .575, y = gy + 8, w = 62 * u, h = 34 * u, lt = 15 * u; oval(c, x, y, w * .55, 4 * u, 'rgba(0,0,0,.24)'); line(c, x - w * .3, y, x - w * .22, y - 22 * u, 3 * u, '#8b95a3'); line(c, x + w * .3, y, x + w * .3, y - 34 * u, 3 * u, '#8b95a3');
      const Q = (a, b) => [x - w / 2 + w * a + lt * (1 - b) * .7, y - 14 * u - h * (1 - b) - a * 6 * u]; poly(c, [Q(-.03, -.05), Q(1.03, -.05), Q(1.03, 1.05), Q(-.03, 1.05)], '#dfe6ee'); poly(c, [Q(0, 0), Q(1, 0), Q(1, 1), Q(0, 1)], '#1c3f8f'); c.save(); c.globalAlpha = .25 + sol * .5; poly(c, [Q(.08, 0), Q(.4, 0), Q(.22, 1), Q(-.02, 1)], '#7fb2ff'); poly(c, [Q(.55, 0), Q(.68, 0), Q(.5, 1), Q(.38, 1)], '#a9ccff'); c.restore(); for (let i = 1; i < 5; i++) line(c, ...Q(i / 5, 0), ...Q(i / 5, 1), 1, 'rgba(210,228,255,.75)'); for (let i = 1; i < 3; i++) line(c, ...Q(0, i / 3), ...Q(1, i / 3), 1, 'rgba(210,228,255,.75)');
      const X = W * .87, Y = H * .305, r = 21 * u; c.save(); c.globalAlpha = .35 + sol * .65; for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + (calm.matches ? 0 : t * .4), b = r * (1.35 + .1 * Math.sin(t * 5 + i)); line(c, X + Math.cos(a) * b, Y + Math.sin(a) * b, X + Math.cos(a) * r * (1.4 + sol * .5), Y + Math.sin(a) * r * (1.4 + sol * .5), 2.6 * u, '#ffd33d'); } circ(c, X, Y, r, '#ffd33d'); circ(c, X - r * .25, Y - r * .25, r * .55, '#ffe88f'); c.restore();
      const m = X + 60 * u * sol, z = 1.75; c.save(); c.globalAlpha = Math.max(0, 1 - sol * .85); for (const [a, b, q] of [[-13, 4, 9], [0, -2, 12], [13, 4, 9], [2, 6, 10]]) circ(c, m + a * u * z, Y + (b + 2) * u * z, q * u * z, '#aeb9c9'); for (const [a, b, q] of [[-12, 2, 8], [0, -4, 11], [12, 2, 8]]) circ(c, m + a * u * z, Y + b * u * z, q * u * z, '#eef2f7'); c.restore();
    } else if (k === 12) { // åkern och bilen på laddning
      const x = W * .575, y = gy + 5, b = 1.13 * u; vete(W * .4, W * .765, gy - 1, 52 * u, t, 26); oval(c, x, y, 54 * b, 4.5 * u, 'rgba(0,0,0,.3)'); c.save(); c.translate(x, y); c.scale(b, b); c.fillStyle = '#f7f9fc'; c.fill(BIL); c.save(); c.clip(BIL); c.fillStyle = 'rgba(120,140,170,.3)'; c.fillRect(-51, -12, 102, 10); c.restore(); c.fillStyle = '#1d2534'; c.fill(RUTA); line(c, 1.500, -30, 1.500, -7, .8, 'rgba(120,140,170,.7)'); line(c, 6, -16, 11, -16, 1.300, '#aeb9c9'); line(c, -20, -16, -15, -16, 1.300, '#aeb9c9'); for (const X of [-31, 31]) { circ(c, X, -5.500, 8, '#1d2534'); circ(c, X, -5.500, 5.200, '#aeb9c9'); circ(c, X, -5.500, 2, '#59626f'); } const br = t < broms; c.fillStyle = br ? '#ff2a2a' : '#b3202c'; c.fillRect(-50, -15.500, 5, 3.500); if (br) circ(c, -49, -13.500, 11, 'rgba(255,40,40,.35)'); c.fillStyle = '#fff6cf'; c.fillRect(44, -15, 4.500, 2.600); c.restore();
      const px = x - 62 * b; line(c, px, y, px, y - 30 * u, 6 * u, '#dfe6ee'); circ(c, px, y - 25 * u, 2 * u, Math.sin(t * 3) > 0 ? '#57e06a' : '#1f8a3f'); c.beginPath(); c.moveTo(px + 2 * u, y - 18 * u); c.quadraticCurveTo(px + 9 * u, y + 2 * u, x - 45 * b, y - 13 * b); c.lineWidth = 2 * u; c.strokeStyle = '#1d2534'; c.stroke(); vete(W * .43, W * .74, gy + 13, 17 * u, t + 2, 17);
    }
  };
  const pilen = (x, y, q, r) => { c.save(); c.translate(x, y); c.rotate(q); oval(c, 0, 0, r, r * .32, COL[2][1]); oval(c, 0, -r * .1, r, r * .28, COL[2][0]); for (const s of [-1, 1]) poly(c, [[-r * .9, 0], [-r * 1.5, s * r * .5], [-r * 1.9, s * r * .5], [-r * 1.45, 0]], s < 0 ? '#e5283c' : '#fff'); line(c, r * .9, 0, r * 1.35, 0, 1.6, '#dfe6ee'); c.restore(); }; // en disc med pilfjädrar
  const pilar = () => { const x = BX(), y = gy + 8, h = BH(); for (const [a, b, q] of fast) pilen(x + a * h, y - h * b, q, 8.5 * H / 330); };
  const kompisen = (t, K) => { const [x0, y, s] = rivalAt(), q = s / 74, dt = t - rivT, k = duel.k, kast = duel.turn !== 'me' && dt > .8 && t - duel.bytt > .25 || dt < .6, f = (t % 3.3) / 3.3, lyft = kast ? 0 : k === 12 ? 0 : Math.max(0, Math.min(1, Math.min((f - .5) / .1, (.9 - f) / .1))), vingel = k === 10 && !calm.matches ? Math.min(1, ol / 7) : 0; // lyft 0–1: glaset vid munnen, vingel: öl i benen
    if (k === 12) { const m = duel.turn === 'me' && dt > .9 ? 1 : 0; if (Math.abs(m - grav) > .25 && !calm.matches && Math.random() < .5) burst(x0 + (Math.random() - .5) * 26 * q, y - 4, 1, JORD, 70); grav += (m - grav) * .12; }
    const x = x0 + Math.sin(t * 1.1) * 5 * vingel, P = k === 11 && (kast || dt < .6) ? { t, a: dt < .07 ? -1.7 + dt / .07 * 1.5 : dt < .6 ? -.2 : -1.62 + Math.sin(t * 9) * .05, lean: dt < .5 ? .2 * (1 - dt / .5) : .05, bob: 0 } : kast ? Figur.pose(t + .6, dt) : { t, a: .42 - lyft * 1.5 + Math.sin(t * 2) * .04, lean: -lyft * .07, bob: Math.sin(t * 2.2) * .7 };
    P.lean = (P.lean || 0) + Math.sin(t * 1.5) * .1 * vingel; P.disc = (_, X, Y) => { if (kast && dt > .6 || dt < .04) k === 11 ? pilen(X, Y, 0, 8) : discAt(X, Y, 9, -.12, COL[2], .4); else if (!kast) Figur.ting(c, K.sak, X - 2.2, Y - 1.5, -.08 - lyft * .95, Math.max(.2, .9 - (t - olT) * .05)); };
    c.save(); if (k === 12) { c.beginPath(); c.rect(x - s, 0, s * 2, y + 1); c.clip(); } else oval(c, x, y, 20 * q, 3.6 * q, 'rgba(0,0,0,.3)'); c.translate(x, y + (k === 12 ? grav * s * .44 : 0)); c.scale(q, q); Figur.draw(c, k === 10 ? { ...K.look, ros: Math.min(1, .2 + ol * .13) } : K.look, P); c.restore(); if (k === 12) kulle(x, y + 5 * q, 27 * q, (6 + 5 * grav) * q); };
  const suddig = (t, dt) => { // världen efter några öl: suddigare, dubbelt och med lite sjögång. Mätaren räknar som vanligt
    const m = duel && duel.quirk === 'skal' ? Math.min(9, ol) : 0; sudd += (m - sudd) * Math.min(1, dt * (m < sudd ? 4 : 1.4)); if (sudd < .03 && !m) sudd = 0; if (sudd > 1.3 && !calm.matches) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = Math.min(.46, (sudd - 1.3) * .14); c.drawImage(cv, Math.sin(t * .9) * Math.min(15, 3 + (sudd - 1.3) * 2.6) * D, Math.sin(t * 1.4 + 1) * Math.min(4, (sudd - 1.3) * .7) * D); c.restore(); }
    const px = Math.round(Math.min(4.2, sudd * .62) * H / 330 * 10) / 10; if (px !== suddPx) { suddPx = px; cv.style.filter = px ? `blur(${px}px)` : ''; } };

  // ---------- Dueller ----------
  let rivT = -9; const rivImgs = CAST.rivals.map(svgImg);
  const rivalAt = () => [W * .335, gy + 9, H * .235];
  const drawRival = t => { const [x, y, s] = rivalAt(), K = CAST.kompis[duel.k]; if (K) { rekvisita(t); return kompisen(t, K); } if (duel.k === 9) { const q = s / 74; c.save(); c.translate(x, y); c.scale(q, q); oval(c, 2, 0, 20, 3.600, 'rgba(0,0,0,.3)'); Figur.draw(c, look, { ...Figur.pose(t + .6, t - rivT), space: true, disc: (_, X, Y) => discAt(X, Y, 9, -.12, COL[2], .4) }); c.restore(); return; } const im = rivImgs[duel.k], dt = t - rivT, a = dt < .12 ? -.32 + dt / .12 * .6 : dt < .5 ? .28 * (1 - (dt - .12) / .38) : Math.sin(t * 2 + 1) * .015; if (!im.complete || !im.naturalWidth) return; c.save(); c.translate(x, y); c.rotate(a); c.drawImage(im, -s * .5, -s * 1.04, s, s * 70 / 64); c.restore(); };
  const rivalToss = kind => { const t = performance.now() / 1000, [x, y, s] = rivalAt(), bx = BX(), by = gy + 8 - BH() * .62; rivT = t; const o = { t0: t + .08, dur: .5, x0: x + s * .42, y0: y - s * .62, r: 9, col: COL[2], big: true, s: 6, h: H * .16 }; const pil = duel && duel.quirk === 'pil'; if (pil) Object.assign(o, { t0: t + .05, dur: .24, s: 0, y0: y - s * .8, big: false, r: 8.5 * H / 330, rita: (X, Y) => pilen(X, Y, Math.atan2(o.y1 - o.y0, o.x1 - o.x0), o.r) });
    if (pil && (kind === 'perf' || kind === 'ace')) { const d = [(Math.random() - .5) * .3, .5 + Math.random() * .34, 0], bh = BH(); Object.assign(o, { x1: bx + d[0] * bh, y1: gy + 8 - bh * d[1], end: (a, b) => { d[2] = Math.atan2(o.y1 - o.y0, o.x1 - o.x0); fast.push(d); hit = .5; burst(a, b, 8, ['#49b8f2', '#fff'], 70); say(kind === 'ace' ? 'Bullseye! +5' : '+3', bx - 8, by - 34, 20, '#9fdcff'); sfx('tock'); } }); }
    else if (kind === 'perf' || kind === 'ace') Object.assign(o, { x1: bx, y1: by, end: (a, b) => { hit = 1; glow = .7; burst(a, b, 12, ['#49b8f2', '#fff'], 90); say(kind === 'ace' ? 'Ace! +5' : '+3', bx - 8, by - 34, 20, '#9fdcff'); sfx(kind === 'ace' ? 'perf' : 'perf'); } }); else if (kind === 'good') Object.assign(o, { x1: bx - 26, y1: gy + 10, end: (a, b) => { say('+1', a, b - 34, 17, '#9fdcff'); sfx('good'); } }); else Object.assign(o, { x1: W + 24, y1: gy - H * .3, h: H * .22, end: () => { say('OB', W - 46, gy - H * .32, 17, '#9fdcff'); sfx('ob'); } }); air.push(o); };

  // ---------- Besökare: en per bana, syns bara korta stunder ----------
  const visImgs = CAST.visitors.map(svgImg); let vis = null, nextVis = 30, found = false;
  const ease = p => p < .22 ? p / .22 : p > .78 ? (1 - p) / .22 : 1, smooth = p => p * p * (3 - 2 * p);
  const VIS = [ // tid i sekunder, sedan läge vid p = 0..1: [x, y (mitt), storlek, lutning, spegelvänd, framför laget]
    [9, (p, t) => { const w = Math.min(96, W * .24), top = gy - 8 - w * .86; return [W * .33 + w * (.08 + .84 * p), top - 11 - Math.abs(Math.sin(t * 9)) * 1.2, 32, 0, 0, 0]; }],
    [8, (p, t) => [W * 1.12 - smooth(ease(p)) * W * .17, gy - 10, H * .27, Math.sin(t * 2) * .03, 0, 1]],
    [11, (p, t) => [W * (.02 + .9 * p), gy - 26 + Math.sin(t * 2.6) * 3, 50, Math.sin(t * 1.7) * .06, 0, 0]],
    [8, () => [W * .37, gy + 13, 27, 0, 0, 1]],
    [6, (p, t) => [-30 + (W + 60) * p, gy + 24 - Math.abs(Math.sin(t * 8)) * 6, 46, Math.sin(t * 16) * .06, 0, 1]],
    [12, (p, t) => [W * .6 + Math.sin(t * 1.2) * 22, -40 + (gy + 10) * p, 66, Math.sin(t * 1.2) * .16, 0, 0]],
    [10, (p, t) => [W * (.98 - .72 * p), gy + 24 - Math.abs(Math.sin(p * 18)) * H * .15, 44, 0, 0, 1]],
    [8, (p, t) => [W * .48, gy + 2 - H * .13 + 22 - smooth(ease(p)) * 36, 42, Math.sin(t * 2.4) * .08, 0, 0]],
    [14, (p, t) => [W * 1.2 - W * 1.45 * p, H * .5 + Math.sin(t * 1.1) * 8, 104, Math.sin(t * 1.1 + 1) * .07, 0, 0]],
    [12, (p, t) => [W * (-.08 + 1.1 * p), H * .55 + Math.sin(t * .9) * 14, 46, t * .5, 0, 0]],
  ];
  const visitor = (t, front) => {
    if (!vis) return; const [dur, at] = VIS[vis.k], p = (t - vis.t0) / dur; if (p >= 1) { vis = null; nextVis = found ? 260 : 45; return; } const q = at(p, t); if (!!q[5] !== front) return; vis.pos = q; const im = visImgs[vis.k], [x, y, s, a] = q; if (!im.complete || !im.naturalWidth) return;
    c.save(); if (vis.k === 7) { c.beginPath(); c.rect(0, 0, W, gy + 3 - H * .13); c.clip(); } c.translate(x, y); c.rotate(a); if (vis.k === 3) { c.scale(1, Math.max(.02, ease(p) * (Math.sin(t * 1.9) > .97 ? .1 : 1))); } c.drawImage(im, -s / 2, -s / 2, s, s); c.restore();
    if (vis.k === 4 && !calm.matches && bits.length < 90) bits.push({ x: x - 20, y: y - 4, vx: -20 - Math.random() * 30, vy: -30 - Math.random() * 30, l: .9, c: Math.random() < .5 ? '#3cf0b0' : '#b8ffe6', r: 1.6 });
  };
  const poke = (px, py) => { if (!vis || !vis.pos || duel) return -1; const x = mir ? W - px : px, [vx, vy, s] = vis.pos; if (Math.hypot(x - vx, py - vy) > Math.max(30, s * .6)) return -1; const k = vis.k; burst(vx, vy, 30, ['#fff', '#ffd33d', '#ff4b94'], 130); vis = null; nextVis = 260 + Math.random() * 160; return k; };

  // ---------- Hoppet genom svarta hålet ----------
  let warpT = -9, warpCb = null; const warp = cb => { warpT = performance.now() / 1000; warpCb = cb; };
  const drawWarp = t => { const p = (t - warpT) / 3.2; if (p < 0 || p > 1) return; const R = Math.hypot(W, H), cx = W * .56, cy = H * .37, r = p < .42 ? R * Math.pow(p / .42, 2.4) : p < .58 ? R : R * (1 - Math.pow((p - .58) / .42, .7)); if (p > .48 && warpCb) { const f = warpCb; warpCb = null; f(); }
    for (let i = 5; i > 0; i--) circ(c, cx, cy, r + i * 7, ['', '#ffcf7c', '#ff8a5c', '#ff4b94', '#8a4be0', '#2447ff'][i]); circ(c, cx, cy, Math.max(0, r), '#04010a');
    if (r > 60) for (let i = 0; i < 46; i++) { const a = i * 2.4 + t * 2.2, d = ((i * 37 % 100) / 100 + t * .6) % 1, q = (1 - d) * r; c.globalAlpha = d; circ(c, cx + Math.cos(a) * q, cy + Math.sin(a) * q, 1 + d * 1.6, ['#fff', '#ffcf7c', '#ff8fc0', '#a9c8ff'][i % 4]); } c.globalAlpha = 1; };

  // ---------- Laget på banan ----------
  const imgs = SPR.crewSvg.map(svgImg);
  let field = null; // startfältet i en tävling på 18 hål står på banan i stället för laget
  const rivals3 = t => field.forEach((k, i) => { const im = rivImgs[k], s = H * .235, x = W * (.33 + i * .12), y = gy + 6 + (i % 2) * 7; if (im.complete && im.naturalWidth) { oval(c, x, y, s * .26, 3, 'rgba(0,0,0,.24)'); c.drawImage(im, x - s * .5, y - s * 1.030 - Math.max(0, Math.sin(t * 2.400 + i * 2)) * 1.500, s, s * 70 / 64); } });
  const crowd = t => { if (field) return rivals3(t); const n = crewKinds.length; crewKinds.forEach((k, i) => { const s = H * (n > 6 ? .115 : .135), row = i % 2, x = W * (.3 + (n < 2 ? .1 : i / Math.max(1, n - 1) * .38)), y = gy + 4 + row * 9, up = k === 5 ? 26 + Math.sin(t * 2 + i) * 4 : k > 7 ? 30 + Math.sin(t * 1.300 + i) * 3 : Math.max(0, Math.sin(t * 5 + i * 2)) * 2.500; const im = imgs[k]; if (im.complete && im.naturalWidth) c.drawImage(im, x - s / 2, y - s - up, s, s); }); };

  // ---------- En bildruta ----------
  let last = 0, onDraw = null, asleep = false, paus = 0, sfx = () => {}; // paus: så lång tid som minst mellan två bilder. Längre när banan knappt syns, det spar batteri
  function frame(ms) {
    const t = ms / 1000, dt = Math.min(Math.max(.05, paus * 1.5), t - last); if (!paus || t - last > paus - .004) last = t;
    if (bg && !asleep && last === t) {
      c.setTransform(mir ? -D : D, 0, 0, D, mir ? W * D : 0, 0); c.drawImage(bg, 0, 0, W, H); const id = G.LOCS[loc].id, still = calm.matches;
      if (auroraSpr) { const st = 10, k = auroraSpr.height / (H * .5); c.globalCompositeOperation = 'lighter'; for (let x = 0; x < W; x += st) c.drawImage(auroraSpr, x * k, 0, Math.min(st, W - x) * k, auroraSpr.height, x, H * .06 + (still ? 0 : Math.sin(x * .02 + t * .7) * 7 + Math.sin(x * .05 - t * .5) * 3), st, H * .5); c.globalCompositeOperation = 'source-over'; }
      for (const q of cloudSpr) { if (!still) q.x += q.v * dt * (rush ? 14 : 1); if (q.x > W + 10) q.x = -q.w; c.globalAlpha = .92; c.drawImage(q.im, q.x, q.y, q.w, q.h); } c.globalAlpha = 1;
      if (loc >= 4 && !still) for (const [x, y, p] of spots) { c.globalAlpha = Math.max(0, Math.sin(t * 1.800 + p)); circ(c, x, y * .7, 1.300, '#fff'); } c.globalAlpha = 1;
      if (id === 'coast' && !still) for (const [x, y, p] of spots) { c.globalAlpha = Math.max(0, Math.sin(t * 2 + p)) * .8; c.fillStyle = '#fff'; c.fillRect(x, gy - 34 + y * .1, 8, 1.200); } c.globalAlpha = 1;
      if (lightAt && E.ph !== 'day') { const a = Math.sin(t * .7), [x, y] = lightAt, L = W * .9 * Math.cos(t * .7); c.globalCompositeOperation = 'lighter'; const q = c.createLinearGradient(x, y, x + L, y); q.addColorStop(0, `rgba(255,236,170,${.42 + a * .1})`); q.addColorStop(1, 'rgba(255,236,170,0)'); poly(c, [[x, y - 2], [x + L, y - 17], [x + L, y + 17], [x, y + 2]], q); c.globalCompositeOperation = 'source-over'; }
      if (xmasAt) { const [x, y, h] = xmasAt; for (let i = 0; i < 15; i++) { const f = (i + .5) / 15, w = h * .17 * (1 - f) + 1.5, on = still || Math.sin(t * 2.2 + i * 2.1) > -.35; if (on) { const X = x + Math.sin(i * 2.4) * w, Y = y - h * .12 - f * h * .78, cc = ['#ffd33d', '#ff4b94', '#7ef0ff', '#ff8a3c'][i % 4]; circ(c, X, Y, 1.5, cc); if (E.ph !== 'day') circ(c, X, Y, 4, 'rgba(255,220,120,.22)'); } } c.save(); c.translate(x, y - h * 1.09); c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? 2.2 : 5.5; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fillStyle = '#ffd33d'; c.fill(); c.restore(); }
      if (sken && !duel) { c.save(); sken.rita(c, t, { W, H, gy, u: H / 330, still, ord: word }); c.restore(); }
      if (!vis && !duel) { nextVis -= dt; if (nextVis <= 0) vis = { k: loc, t0: t }; } visitor(t, false); if (duel && !duel.solo) drawRival(t); else crowd(t); if (pal) buddy(t); visitor(t, true);
      // lagets kast
      if (cpsNow > 0 && !still && !duel) { crewT -= dt * Math.min(9, .8 + Math.log10(cpsNow + 1) * .55) * (rush ? 1.800 : 1); if (crewT <= 0) { crewT = 1; const k = Math.floor(Math.random() * 6), x0 = W * (.28 + Math.random() * .36); air.push({ t0: t, dur: .7 + Math.random() * .35, x0, y0: gy - 18, x1: BX() + (Math.random() - .5) * 12, y1: gy + 8 - BH() * (.5 + Math.random() * .2), h: H * (.1 + Math.random() * .16), s: (Math.random() - .5) * 14, r: 4.600, col: COL[k], end: () => { hit = Math.max(hit, .28); } }); } }
      gx += (gxTo - gx) * Math.min(1, dt * 7); far += (farTo - far) * Math.min(1, dt * 6); if (duel && duel.wind > 0 && !still && Math.random() < dt * duel.wind * 1.3 && wind.length < 22) { const v = (70 + duel.wind * 46) * duel.dir; wind.push({ x: v > 0 ? -50 : W + 10, y: H * (.18 + Math.random() * .52), w: 18 + duel.wind * 6, v }); }
      basket(t, false); if (fast.length) pilar(); golfer(t); air = air.filter(o => flyer(o, t)); basket(t, true); hit *= Math.pow(.02, dt); glow = Math.max(0, glow - dt * 1.700);
      if (rush && !still) { if (wind.length < 16) wind.push({ x: -60 - Math.random() * 100, y: H * (.2 + Math.random() * .5), w: 40 + Math.random() * 70, v: 420 + Math.random() * 380 }); } wind = wind.filter(q => { q.x += q.v * dt; line(c, q.x, q.y, q.x + q.w, q.y, 1.600, 'rgba(255,255,255,.55)'); return q.x < W + 20 && q.x > -140; });
      if (flakes.length) weather(t, dt);
      bits = bits.filter(b => { b.l -= dt; b.vy += 260 * dt; b.x += b.vx * dt; b.y += b.vy * dt; c.globalAlpha = Math.max(0, Math.min(1, b.l * 2.500)); circ(c, b.x, b.y, b.r, b.c); return b.l > 0; }); c.globalAlpha = 1;
      texts = texts.filter(q => { q.l -= dt; const p = 1 - q.l / q.m; c.globalAlpha = Math.min(1, q.l * 3); c.font = '400 ' + q.size * Math.min(1, .6 + p * 5) + 'px "Lilita One","Arial Rounded MT Bold",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = q.size * .2; c.strokeStyle = 'rgba(12,16,34,.82)'; c.fillStyle = q.col; word(q.txt, q.x, q.y - p * 26, true); return q.l > 0; }); c.globalAlpha = 1;
      meter(t, dt); suddig(t, dt); drawWarp(t); if ((envT += dt) > 60) { envT = 0; const k = JSON.stringify(env()); if (envKey && k !== envKey) build(); envKey = k; }
    }
    requestAnimationFrame(frame); onDraw && onDraw(t); // nästa bildruta beställs först, så att ett fel aldrig fryser spelet
  }
  const sizeWatch = new ResizeObserver(size); sizeWatch.observe(cv);
  return {
    start(f, s) { onDraw = f; sfx = s; size(); requestAnimationFrame(ms => { last = ms / 1000; frame(ms); }); },
    setLoc(k) { if (k !== loc) { loc = k; vis = null; nextVis = 18 + Math.random() * 16; build(); } }, get loc() { return loc; }, toss, judge, moveZone, burst: (x, y, n, cs, v) => burst((mir ? 1 - x : x) * W, y * H, n, cs, v), say: (txt, x, y, s, col, l) => say(txt, (mir ? 1 - x : x) * W, y * H, s, col, l),
    sleep(on) { asleep = !!on; }, paus(sek) { paus = sek; }, poke, warp, rivalToss, setDisc(key, make) { if (!key) { want = dyeImg = null; return; } let i = discImgs.get(key); if (!i) { if (discImgs.size > 80) discImgs.clear(); discImgs.set(key, i = svgImg(make())); i.onload = () => { i.ok = 1; if (want === i) dyeImg = i; }; } want = i; if (i.ok) dyeImg = i; }, setWorld(n, m = n % 2 === 1, v = null) { if (n !== world || m !== mir || (v && v.id) !== (sken && sken.id)) { world = n; mir = m; sken = v; build(); } },
    duelStart(o) { duel = { ...o, turn: 'me', bytt: -9, sol: true }; vis = null; const K = CAST.kompis[o.k]; ol = o.ol || 0; olT = last; fast = []; sol = 1; solT = last + 2.5; bromsT = last + 4; broms = 0; grav = 2.4; if (K) { vader = { s: 'summer', ph: K.ph, m: 6, xmas: false }; build(); } newBase(); }, duelTurn(w) { if (duel) { duel.turn = w; duel.bytt = last; if (w === 'me') newBase(); } },
    skal(n, okej) { const [x, y, s] = rivalAt(), q = H / 330 * 1.35; air.push({ t0: last + .05, dur: .62, x0: x + s * .3, y0: y - s * .6, x1: W * gx + 34, y1: gy - 50 * H / 330, h: H * .13, s: 0, r: 9, rita: (X, Y, p) => { c.save(); c.translate(X, Y); c.rotate(Math.sin(p * 6.283) * .3); c.scale(q, q); Figur.ting(c, 'ol', 0, 0, 0, .9); c.restore(); }, end: (X, Y) => { if (!duel) return; ol = n; olT = last; burst(X, Y - 8, 14, ['#fffaf0', '#fff', '#f3a91f'], 90); say('Skål!', X + 6, Y - 40, 22, '#ffe99a'); sfx('skal'); okej && okej(n); } }); }, get ol() { return ol; }, setHand(f) { fhand = f ? 1 : 0; }, duelEnd() { duel = null; pal = null; ol = 0; fast = []; if (vader) { vader = null; build(); } fhand = 0; gxTo = .15; farTo = 0; newBase(); }, setPal(p) { pal = p; }, cheer(d = 0) { joy = performance.now() / 1000 + d; }, joyAt: t => cheer(t), get disc() { return dyeImg; },
    roundStart(k) { duel = { k, lvl: 1, quirk: 'wind', solo: true, wind: 0, dir: 1, zone: .1, turn: 'me' }; vis = null; }, shot(o) { if (!duel) return; Object.assign(duel, { zone: o.zone, gray: o.gray, wind: o.wind, dir: o.dir, turn: 'me', quirk: o.q || 'wind', lvl: o.lvl || 1, fart: o.fart || 1, core: o.core || 0 }); M.base = o.base; M.moved = last; grow(o.base); gxTo = o.at; farTo = o.far ? 1 : 0; },
    flash(q) { lastRes = q; lastResT = performance.now() / 1000; if (duel) duel.turn = 'wait'; }, get miss() { return M.d; }, get prec() { return M.p; }, setField(a) { field = a; }, hole(n) { holeNo = n; },
    get season() { return E.s; }, sync(o) { M.z = o.zone; streak = o.streak; cpsNow = o.cps; rush = o.rush; crewKinds = o.kinds; twin = o.twin; kit = o.kit; look = o.look; shine = o.shine; glid = o.glid || null; if (found !== o.found) { found = o.found; if (!found) nextVis = Math.min(nextVis, 40); } },
    _dbg: { M, reflect, place, get duel() { return duel; }, get vis() { return vis; }, visit() { nextVis = 0; }, env(e) { forced = e; build(); } },
  };
})();
