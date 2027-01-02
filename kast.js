// Bortom korgen – kastet: hålens form i meter, discens flykt, kraft, släpp och putt, caddien och motståndarnas spel. Ren räkning, ingen grafik.
// Karta i meter: utkastet ligger i [0, 0] och korgen i [0, D]. y pekar mot korgen, x åt höger sett från utkastet.
const Kast = (() => {
  const hyp = Math.hypot, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), BH = 0, FH = 1;
  const slump = n => { let h = Math.floor(Math.abs(n)) % 2147483646 + 1; const f = () => (h = h * 16807 % 2147483647) / 2147483647; f(); f(); return f; };
  const gauss = f => Math.sqrt(-2 * Math.log(1 - f() * .999999)) * Math.cos(6.283185 * f());

  // ---------- Banornas mått, i meter ----------
  // w: gatans halva bredd. ob: från mittlinjen till gränsen. r och ho: trädens radie och höjd. band: hindret går tvärs över hela hålet, annars är det en fläck
  // stor: ensamma stora hinder på de öppna banorna, [minsta radie, största, lägsta höjd, högsta, hur ofta]. De står där den raka linjen går, så att även de banorna kräver en kurva
  const MARK = [
    { w: 7.5, ob: 25, r: [1.2, 1.9], ho: [2.4, 4], stor: [1.9, 2.6, 9, 12, .55] }, // häckar, låga fruktträd och en och annan stor ek
    { w: 5.6, ob: 27, r: [1.5, 2.4], ho: [12, 18] }, // granskog
    { w: 9, ob: 19, band: 1, stor: [2, 2.9, 9, 13, .85] }, // hav och vindpinade tallar
    { w: 6.6, ob: 24, r: [1.5, 2.6], ho: [4, 8] }, // klippblock, stenskravel
    { w: 6.6, ob: 25, r: [1.5, 2.3], ho: [9, 14] }, // snötyngda granar
    { w: 8.5, ob: 18, band: 1, stor: [2.2, 3, 15, 20, .85] }, // moln med luckor och luftballonger
    { w: 8, ob: 24, stor: [1.8, 2.7, 11, 16, .85] }, // kratrar och höga månklippor
    { w: 7, ob: 24, r: [1.5, 2.8], ho: [4, 7], stor: [1.9, 2.8, 10, 14, .7] }, // röda stenar, stenpelare, djup sand
    { w: 6.6, ob: 22, r: [1.3, 2.2], ho: [6, 10], band: 1, stor: [1.8, 2.6, 12, 16, .5] }, // isblock, istorn, glipor mellan ringarna
    { w: 6.2, ob: 23, r: [1.4, 2.6], ho: [8, 14] }, // asteroider, svart hål
  ];

  // ---------- Kartlagda hål ----------
  // Världstourens hål är avlästa från tävlingarnas banguider, i meter. p: gatans mitt, v och h: gatans bredd åt vänster och höger på sjutton ställen, inne: ytorna innanför OB-linjen, utom: fickor av OB, sjo: vatten
  // hz: hazard, ett slag i plikt men discen ligger kvar: [ytan, ön i mitten där det är fritt, antal punkter i linjen man går in över]. om: missat mando ger omkast från samma plats i stället för droppzonen
  // plan: linjer som discen inte får passera, eller bara under en viss höjd. dz: droppzonen, dit man går efter ett sådant fel eller när discen aldrig har varit innanför linjen
  const par2 = a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; }, yta = a => { const P = par2(a), X = P.map(p => p[0]), Y = P.map(p => p[1]); return { P, x0: Math.min(...X), x1: Math.max(...X), y0: Math.min(...Y), y1: Math.max(...Y) }; };
  const kantd = (P, x, y, sluten = 1) => { let b = 1e9; for (let i = sluten ? 0 : 1, j = sluten ? P.length - 1 : 0; i < P.length; j = i++) { const [a, c] = P[j], vx = P[i][0] - a, vy = P[i][1] - c, t = clamp(((x - a) * vx + (y - c) * vy) / (vx * vx + vy * vy || 1), 0, 1), d = hyp(x - a - vx * t, y - c - vy * t); if (d < b) b = d; } return b; }; // avståndet till en linje
  const inuti = (P, x, y) => { let i = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) { const [x0, y0] = P[a], [x1, y1] = P[b]; if (y0 > y !== y1 > y && x < (x1 - x0) * (y - y0) / (y1 - y0) + x0) i = !i; } return i; };
  const inom = (Y, x, y, a = 0) => { if (x < Y.x0 - a || x > Y.x1 + a || y < Y.y0 - a || y > Y.y1 + a) return false; const i = inuti(Y.P, x, y); return a > 0 ? i || kantd(Y.P, x, y) < a : a < 0 ? i && kantd(Y.P, x, y) > -a : i; }; // a: så många meter större ytan räknas
  const blott = (z, x, y, a = 0) => z.P ? inom(z, x, y, a) : hyp((x - z.x) / (z.rx + a), (y - z.y) / (z.ry + a)) < 1;
  const kurva = P => { const F = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < 40; j++) { const t = j / 40; F.push([0, 1].map(n => .5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t))); } } F.push(P[P.length - 1]); return F; };
  const jamnt = (F, n) => { const S = [0]; for (let i = 1; i < F.length; i++) S.push(S[i - 1] + hyp(F[i][0] - F[i - 1][0], F[i][1] - F[i - 1][1])); const T = S[S.length - 1], o = []; let j = 1; for (let i = 0; i <= n; i++) { const m = i / n * T; while (j < F.length - 1 && S[j] < m) j++; const q = clamp((m - S[j - 1]) / (S[j] - S[j - 1] || 1), 0, 1); o.push([F[j - 1][0] + (F[j][0] - F[j - 1][0]) * q, F[j - 1][1] + (F[j][1] - F[j - 1][1]) * q]); } return o; }; // lika långa bitar
  const bred = (L, m, s) => { if (!L.karta) return L.w; const a = s < 0 ? L.v : L.h, q = clamp(m / L.len, 0, 1) * 16, i = Math.min(15, Math.floor(q)); return a[i] + (a[i + 1] - a[i]) * (q - i); }, utkant = (L, n) => n.d - bred(L, n.m, n.off); // bred: gatans bredd åt ett håll. utkant: meter utanför gatans kant, minus när man står på den
  const torr = (L, x, y, a = 0) => !L.haz.some(z => blott(z, x, y, a)) && !ute(L, near(L, x, y), a);
  const skog = (L, m, s) => { const a = s < 0 ? L.X.sv : L.X.sh; if (!a) return bred(L, m, s); const q = clamp(m / L.len, 0, 1) * 16, i = Math.min(15, Math.floor(q)); return Math.max(bred(L, m, s), a[i] + (a[i + 1] - a[i]) * (q - i)); }; // så långt från mitten skogen börjar, där den inte står längs gatans kant
  const karta = (h, k) => {
    const X = h.x, M = MARK[k], f = slump(h.len * 131 + h.i * 977 + 5), mid = jamnt(kurva(par2(X.p)), 48), D = mid[48][1]; mid[0] = [0, 0]; mid[48] = [0, D];
    const L = { karta: 1, X, k, D, len: h.len, g: 1, w: clamp([...X.v, ...X.h].reduce((a, b) => a + Math.min(b, 14), 0) / 34, 5, 9), ob: X.ob, mid, v: X.v, h: X.h, trees: [], par: h.par, inne: X.inne ? X.inne.map(yta) : null, utom: (X.utom || []).map(yta), plan: X.plan || [], dz: X.dz || null, dzv: X.dzv || 0, port: !!X.port, murar: (X.mur || []).map(par2), hz: X.hz ? X.hz.slice(0, 2).map(yta) : null, om: X.om || 0 };
    L.haz = (X.sjo || []).map(([p, st = '']) => { const Y = yta(p); return { ...Y, x: (Y.x0 + Y.x1) / 2, y: (Y.y0 + Y.y1) / 2, rx: (Y.x1 - Y.x0) / 2, ry: (Y.y1 - Y.y0) / 2, ob: /back/.test(st) ? 0 : 1, v: 1, on: 0, st }; });
    for (const [x, y, r, ho] of X.trad || []) L.trees.push({ x, y, r, ho, v: f(), big: r > 1.9 });
    const vag = (X.vag || []).map(([p, b]) => [par2(p), b]), gran = (X.gran || []).map(yta), rows = [0, 3, 4, 5][h.tr], gap = [0, 12, 8.5, 6.5][h.tr] * Math.max(1, h.len / 210), R = M.r, H = M.ho;
    if (rows) for (const s of [-1, 1]) for (let j = 0; j < rows; j++) for (let m = 2 + f() * gap; m < h.len + 11; m += gap * (j > 2 ? 1.5 : 1) * (.75 + f() * .5)) {
      const r = R[0] + f() * (R[1] - R[0]), b = skog(L, m, s), o = b + r + .5 + j * 4.7 + f() * 2.3, ho = H[0] + f() * (H[1] - H[0]), v = f(); if (o > L.ob + 2) continue; const c = xy(L, m, s * o), n = near(L, c.x, c.y);
      if (utkant(L, n) < r * .9 || hyp(c.x, c.y) < 4.6 + r || hyp(c.x, c.y - D) < 6.4 + r || L.haz.some(z => blott(z, c.x, c.y, r)) || vag.some(([p, b2]) => kantd(p, c.x, c.y, 0) < r + b2) || L.murar.some(p => kantd(p, c.x, c.y, 0) < r * .7) || gran.some(z => inom(z, c.x, c.y, .5)) || (X.flack || []).some(q => hyp((c.x - q[0]) / (q[2] + r), (c.y - q[1]) / (q[3] + r)) < 1) || L.trees.some(t => hyp(t.x - c.x, t.y - c.y) < (t.r + r) * .8)) continue; L.trees.push({ x: c.x, y: c.y, r, ho, v, big: false }); }
    L.trees.sort((a, b) => b.y - a.y); return L;
  };

  // ---------- Hålets form ----------
  const layout = (h, k) => {
    k = h.mk || k; if (h.x && h.x.p) return karta(h, k);
    const EG = h.x || null, M = EG ? { ...MARK[k], ...(EG.w ? { w: EG.w } : 0), ...(EG.ob ? { ob: EG.ob } : 0) } : MARK[k], g = h.g || 1, f = slump(h.len * 131 + h.i * 977 + Math.floor(h.base[0] * 9e5) + Math.floor(h.base[1] * 7e5)), n = 48, P = [[0, 0]], w = M.w * g, ob = M.ob * g; let th = 0;
    const bump = (u, c, q) => { const z = (u - c) / q; return Math.abs(z) < 1 ? (1 + Math.cos(Math.PI * z)) / (2 * q) : 0; };
    for (let i = 0; i < n; i++) { const u = (i + .5) / n; th += EG ? (EG.b || []).reduce((a, [c, gr, q = .3]) => a + gr * Math.PI / 180 * bump(u, c, q), 0) / n : (h.par === 3 ? h.b[0] * .42 * bump(u, .5, .4) : h.b[0] * .46 * bump(u, .3, .25) + h.b[1] * .46 * bump(u, .72, .23)) / n; P.push([P[i][0] + Math.sin(th) * h.len / n, P[i][1] + Math.cos(th) * h.len / n]); }
    const [X, Y] = P[n], D = hyp(X, Y), mid = P.map(([x, y]) => [(x * Y - y * X) / D, (x * X + y * Y) / D]); // vridet så att korgen ligger rakt fram
    const L = { k, D, len: h.len, g, w, ob, mid, trees: [], haz: [], par: h.par };
    const wet = (x, y, a = 0) => L.haz.some(z => z.band ? y > z.a - a && y < z.b + a : hyp((x - z.x) / (z.rx + a), (y - z.y) / (z.ry + a)) < 1);
    for (const z of h.haz) { const a = spot(L, z.a), b = spot(L, z.b), c = spot(L, (z.a + z.b) / 2), q = (z.b - z.a) / 2, off = (f() - .5) * w * .7; L.haz.push(M.band ? { band: 1, a: a.y, b: Math.max(b.y, a.y + 6 * g), ob: 1 } : { x: c.x + c.nx * off, y: c.y + c.ny * off, rx: clamp(q * 1.1, 4.5 * g, w * .95), ry: Math.max(q, 4 * g), ob: k === 9 ? 1 : 0 }); }
    if (EG) { for (const [m, o, rx, ry, on = 0, sand = 0, st = ''] of EG.vat || []) { const c = spot(L, m); L.haz.push({ x: c.x + c.nx * o, y: c.y + c.ny * o, rx, ry, ob: 1, v: sand ? 2 : 1, on, st }); } L.mur = EG.mur || null; L.tv = EG.tv || 0; if (L.mur || L.tv) L.trees = L.trees.filter(t => { const n = near(L, t.x, t.y); return n.m > L.tv + 2 && !(L.mur || []).some(([s, d, a = 0]) => n.off * s > w * .7 && n.m > a - 3 && n.m < L.len - 2); }); L.trees = L.trees.filter(t => !L.haz.some(z => hyp((t.x - z.x) / (z.rx + 1), (t.y - z.y) / (z.ry + 1)) < 1)); } // v: 1 vatten, 2 bunker. on: öns radie. mur: [sida, meter från mitten, från och med meter]. tv: en mur tvärs över hålet med en öppning, allt före den är OB
    const put = (m, off, r, ho, big) => { const c = spot(L, m), x = c.x + c.nx * off, y = c.y + c.ny * off; if (hyp(x, y) < 5 * g + r || hyp(x, y - D) < 7.5 * g + r || wet(x, y, r) || L.trees.some(t => hyp(t.x - x, t.y - y) < (t.r + r) * .8)) return; L.trees.push({ x, y, r, ho, v: f(), big: !!big }); };
    if (M.stor) for (const [b, u] of h.par === 3 ? [[h.b[0], .5]] : [[h.b[0], .28], [h.b[1], .72]]) { // stora hinder: i innerkurvan när gatan svänger, strax bredvid linjen när den är rak
      const S = M.stor, one = (m, off) => put(m, off, (S[0] + f() * (S[1] - S[0])) * g, S[2] + f() * (S[3] - S[2]), 1), on = f() < S[4]; if (!on) continue;
      if (b) for (let i = 0; i <= Math.abs(b); i++) { const m = h.len * (u - .09 + i * .12 + (f() - .5) * .03), c = spot(L, m); one(m, Math.sign(b) * Math.min(h.par === 3 ? Math.abs(c.x) + g * i : w * .8, w * 1.5)); } else one(h.len * (u + (f() - .5) * .24), (f() < .5 ? -1 : 1) * (1.2 + f() * 2.4) * g);
    }
    if (h.tr && M.r) {
      const gap = [0, 13, 8.5, 5][h.tr] * g * Math.max(1, h.len / g / 145), rows = [0, 2, 2, 3][h.tr], R = () => (M.r[0] + f() * (M.r[1] - M.r[0])) * g, T = () => M.ho[0] + f() * (M.ho[1] - M.ho[0]);
      for (const s of [-1, 1]) for (let j = 0; j < rows; j++) for (let m = 3 * g + f() * gap; m < h.len + 9 * g; m += gap * (.75 + f() * .5)) { const r = R(); if (near(L, ...Object.values(xy(L, m, s * (w + r + .6 * g + j * 4.6 * g + f() * 2.6 * g)))).d > w + r * .9) put(m, s * (w + r + .6 * g + j * 4.6 * g + f() * 2.2 * g), r, T()); }
      if (h.tr > 1) for (let i = Math.floor(f() * 2.3); i > 0; i--) put(h.len * (.3 + f() * .42), (f() < .5 ? -1 : 1) * w * (.55 + f() * .35), M.r[0] * g * .85, T()); // en vakt på gatan, så att även raka hål behöver en linje
    }
    if (EG && EG.fri) L.trees = L.trees.filter(t => { const n = near(L, t.x, t.y); return !EG.fri.some(([a, b, s = 0]) => n.m > a && n.m < b && (!s || n.off * s > 0)); }); // fri: [från meter, till meter, sida] utan träd
    L.trees.sort((a, b) => b.y - a.y); return L;
  };
  // Platsen m meter längs mittlinjen. nx, ny: enhetsvektorn åt höger
  const spot = (L, m) => { const n = L.mid.length - 1, q = clamp(m / L.len, 0, 1) * n, i = Math.min(n - 1, Math.floor(q)), [x0, y0] = L.mid[i], [x1, y1] = L.mid[i + 1], d = hyp(x1 - x0, y1 - y0), over = m > L.len ? m - L.len : 0, ux = (x1 - x0) / d, uy = (y1 - y0) / d; return { x: x0 + (x1 - x0) * (q - i) + ux * over, y: y0 + (y1 - y0) * (q - i) + uy * over, nx: uy, ny: -ux }; };
  const xy = (L, m, off) => { const c = spot(L, m); return { x: c.x + c.nx * off, y: c.y + c.ny * off }; };
  const near = (L, x, y) => { let d = 1e9, m = 0, s = 1; const n = L.mid.length - 1; for (let i = 0; i < n; i++) { const [a, b] = L.mid[i], [c, e] = L.mid[i + 1], vx = c - a, vy = e - b, t = clamp(((x - a) * vx + (y - b) * vy) / (vx * vx + vy * vy), 0, 1), q = hyp(x - a - vx * t, y - b - vy * t); if (q < d) { d = q; m = (i + t) / n * L.len; s = (x - a) * vy - (y - b) * vx >= 0 ? 1 : -1; } } return { d, m, off: d * s, x, y }; }; // d: avstånd till mittlinjen, m: hur långt längs den, off: plus åt höger

  // ---------- Läget: var man står och vad som påverkar kastet ----------
  // R är rundan. pos: där discen ligger, ruff: 0 gatan, 1 ruffen, 2 i kratern, sanden eller stenskravlet
  const wind = h => { const v = ((h.base[9] - .22) / .56 - .5) * 2.3; return [h.wind * Math.sin(v), h.wind * Math.cos(v) * h.dir]; }; // meter per sekund, [åt höger, mot korgen]
  const pk = (R, id) => !!R.pk && R.pk.id === id;
  const ctx = R => { const h = R.holes[R.h]; return { h, L: R.L || (R.L = layout(h, R.k)), k: h.mk || R.k, g: h.g || 1, pos: R.pos, ruff: R.ruff || 0, wind: wind(h), mul: (pk(R, 'dricka') ? 1.12 : 1) * (R.arm || 1) * (R.pro && R.pro.b || 1), tol: pk(R, 'bulle') ? 1.25 : 1, lugn: (pk(R, 'kaffe') ? .78 : 1) * (R.pro && R.pro.l || 1), tempo: R.tempo || 1, vana: R.vana || null }; };
  const left = C => hyp(C.pos[0], C.pos[1] - C.L.D); // meter kvar till korgen
  const PUTT = 10, LANG = 20, putting = C => left(C) <= PUTT * C.g; // innanför tiometerscirkeln puttar man stillastående, utanför är det ett kast
  // Mellan tio och tjugo meter får man välja. 0: går inte, 1: putta om man vill, -1: ett träd, en port eller ett mando står i vägen
  const langputt = C => { const d = left(C); if (d <= PUTT * C.g || d > LANG * C.g + .5) return 0; const v = unit(C, [0, C.L.D]), i = C.L.trees.some(t => { const x = t.x - C.pos[0], y = t.y - C.pos[1], a = x * v.x + y * v.y; return a > 0 && a < d && Math.abs(x * v.y - y * v.x) < t.r * .82 + .15 * C.g; }), p = C.L.plan && C.L.plan.length && brott(C.L, [[...C.pos, 1.3], [0, C.L.D, 1.3]]); return i || p ? -1 : 1; };

  // ---------- Discens flykt ----------
  // d: disc, fh: 1 för forehand, an: -1 hyzer, 0 rakt, 1 anhyzer, to: siktet (där discen ska stanna)
  const reach = d => 30 + 6 * d.fl[0] + 3.2 * d.fl[1] - 2.5 * d.fl[2] - d.fl[3] + (d.xl || 0); // meter med full kraft i vindstilla
  // Trickkasten som en motståndare kan ha i bakfickan. k: räckvidd av discens fulla längd, h: höjd av kastets längd, b: båge i sidled, rull: discen rullar på marken och går in under grenarna, d: discarna man helst tar, den bästa först
  const TRIX = { tomahawk: { k: .68, h: .2, b: .14, d: ['x29', 'x19'] }, thumber: { k: .68, h: .2, b: -.14, d: ['x29', 'x19'] }, grenade: { k: .5, h: .46, b: .03, d: ['x16', 'x11'] }, rullare: { k: 1.15, h: 0, b: .16, rull: 1, d: ['x22'] } }, STAM = [2, 1, 1, 0, 1, 0, 0, 0, 0, 0]; // STAM: banor där hindren är träd som en rullare tar sig förbi, 2: bara de stora
  const RUFF = [1, .9, .8], FHR = .9, unit = (C, to) => { const x = to[0] - C.pos[0], y = to[1] - C.pos[1], d = Math.max(.01, hyp(x, y)); return { d, x: x / d, y: y / d }; };
  const blow = (C, v) => ({ y: C.wind[0] * v.x + C.wind[1] * v.y, x: C.wind[0] * v.y - C.wind[1] * v.x }); // vinden i kastets riktning och åt höger
  // Hur mycket discen vill vända i farten och falla tillbaka på slutet. fart: 1 är ungefär full fart, slow: så mycket som saknas. vy: medvinden
  const vander = ([, , T], vy, fart = 1.1) => (T > 0 ? -T : -T * fart) - .1 * vy, faller = ([S, , , F], vy, slow = 0) => Math.max(0, F * (1 + .55 * slow) + .06 * slow * S + .04 * vy);
  // Vinkeln gör olika mycket för olika discar. På hyzer dyker en överstabil disc tidigt, men en understabil reser sig och glider. På anhyzer är det tvärtom: den överstabila rätar upp sig och går långt, och den understabila vänder ner i marken. Rakt är bäst för allt däremellan
  // Procenten är spelets egna. Bara riktningen är hämtad från verkligheten. [vid en neutral disc, per steg understabil, minst, mest]
  const VINKEL = { '-1': [.955, .03, .8, 1.06], 1: [.965, -.03, .82, 1.06] }, vinkel = (d, an, vy = 0) => { const V = VINKEL[an]; return V ? clamp(V[0] + V[1] * (vander(d.fl, vy) - faller(d.fl, vy)), V[2], V[3]) : 1; };
  const full = (C, q, v = unit(C, q.to), vy = blow(C, v).y) => reach(q.d) * (1 + .013 * vy) * C.g * (1 - .1 * C.h.up) * (q.tx ? TRIX[q.tx].k : (q.fh ? FHR : 1) * vinkel(q.d, q.an, vy)) * RUFF[C.ruff] * C.mul * (q.kraft || 1);
  const glide = (C, d) => C.h.is && d > 45 ? 10 : 0; // isen
  // Hur mycket discen har flyttat sig i sidled, i meter per meter framåt, när andelen u av flykten har gått. Plus är åt höger.
  // Mycket fart ger turn, lite fart ger tidig fade. Motvind vänder mer, medvind mindre. Hyzer och anhyzer lutar hela flykten
  const curve = (C, q, p, w) => { const tu = vander(q.d.fl, w.y, clamp((p - .45) / .5, 0, 1.25)), fa = faller(q.d.fl, w.y, 1 - Math.min(1, p)), A = q.an < 0 ? -.3 + .04 * Math.max(0, tu) : q.an ? .21 - .012 * fa : 0, s = q.fh ? -1 : 1; return u => s * (.045 * tu * u * u * (1.6 - .6 * u) - .035 * fa * u ** 4 + A * u * u) + .0045 * w.x * u * u; };
  const STEP = 40, QUICK = 14, MARKEN = .94; // punkter i en flykt: många när den ska ritas, få när caddien och motståndarna räknar
  // tom: hålet har ingen korg, och mal: ett hinder man ska träffa. De finns bara i Fältkampen, se kampen.js
  // Ett kast punkt för punkt. p: kraften (1 = full), e: felet i släppet i radianer (plus åt höger), p0: kraften man siktade med. Discen tar mark vid MARKEN och hasar resten
  const fly = (C, q, p, e = 0, p0 = p, N = STEP) => {
    const v = unit(C, q.to), w = blow(C, v), F = full(C, q, v), s = Math.min(F * (p <= 1 ? p : 1 + (p - 1) * .5), q.d.tak ? q.d.tak * C.g : 1e9), x3 = q.tx ? TRIX[q.tx] : null, rull = x3 && x3.rull, sl = glide(C, F * p0), X = x3 ? u => x3.b * u * u + .0045 * w.x * u * u : curve(C, q, p, w), aim = x3 ? x3.b + .0045 * w.x : curve(C, q, p0, w)(1), H = x3 ? x3.h * s : (.045 + (q.an ? .012 : 0)) * s / Math.sqrt(C.g), pts = [], [px, py] = C.pos, B = C.L.D, kedja = clamp(.36 - (s / C.g - 20) * .005, .16, .36) * C.g, lock = clamp(.55 - (s / C.g - 15) * .008, .25, .55) * C.g; let hit = -1, inn = false, us = 1, free = 99;
    const T = []; C.L.trees.forEach((t, i) => { const x = t.x - px, y = t.y - py, a = x * v.x + y * v.y, l = x * v.y - y * v.x; if (a > 2 && a < s + 4 && Math.abs(l) < s * .17 + 7) T.push([t.x, t.y, rull && (STAM[C.k] === 1 || STAM[C.k] && t.big) ? Math.min(t.r * .82, .5 * C.g) : t.r * .82, t.ho, i]); }); // bara träden i närheten av linjen
    let ax = px, ay = py, az = 1.3; pts.push([px, py, 1.3]);
    for (let i = 1; i <= N && hit < 0 && !inn; i++) {
      const u = i / N, w1 = Math.min(1, u / MARKEN), a = s * u, l = s * (X(u) + (e - aim) * u), z = rull ? Math.max(.12, 1.3 * (1 - u / .13)) : u < MARKEN ? 1.3 * (1 - w1) + 4 * H * w1 * (1 - w1) : .3 * Math.sin(Math.PI * (u - MARKEN) / (1 - MARKEN)), x = px + v.x * a + v.y * l, y = py + v.y * a - v.x * l, dx = x - ax, dy = y - ay, dd = dx * dx + dy * dy || 1; let best = 2, bi = -1;
      for (const t of T) { const k = clamp(((t[0] - ax) * dx + (t[1] - ay) * dy) / dd, 0, 1); if (az + (z - az) * k > t[3]) continue; const d = hyp(ax + dx * k - t[0], ay + dy * k - t[1]) - t[2]; if (d < free) free = d; if (d < 0 && k < best) { best = k; bi = t[4]; } }
      if (bi >= 0) { hit = bi; us = (i - 1 + best) / N; const c = Math.max(0, best - .5 / Math.sqrt(dd)); pts.push([ax + dx * c, ay + dy * c, az + (z - az) * c]); break; }
      if (rull && u > .13) { const z0 = inHaz(C.L, x, y); if (z0) { pts.push([x, y, 0]); us = u; break; } } // en rullare stannar i vatten, sand och kratrar
      if (u > .8 && !rull && !C.L.tom) { const k = clamp(((-ax) * dx + (B - ay) * dy) / dd, 0, 1), zz = az + (z - az) * k; if (zz < 1.9 && hyp(ax + dx * k, ay + dy * k - B) < kedja) { inn = true; us = (i - 1 + k) / N; pts.push([0, B, zz]); break; } }
      pts.push([x, y, z]); ax = x; ay = y; az = z;
    }
    let end = pts[pts.length - 1]; if (hit < 0 && !inn && sl) { const a = pts[pts.length - 2], q2 = Math.max(.01, hyp(end[0] - a[0], end[1] - a[1])), dx = (end[0] - a[0]) / q2, dy = (end[1] - a[1]) / q2; for (let i = 1; i <= 6; i++) { const m = sl * i / 6, P = [end[0] + dx * m, end[1] + dy * m, 0]; pts.push(P); if (!C.L.tom && hyp(P[0], P[1] - B) < kedja) { inn = true; break; } } end = pts[pts.length - 1]; }
    const m = hyp(end[0], end[1] - B); if (!inn && hit < 0 && m < lock && !rull && !C.L.tom) inn = true; return { pts, end: [end[0], end[1]], hit, inn, m, free, s, us, n: near(C.L, end[0], end[1]) };
  };
  // Ett kast som redan är gjort ritas om från sitt slut: samma kurva som i fly, vriden och skalad så att den börjar hos kastaren och slutar där discen slutade. us: andelen av flykten innan den tog i ett träd. Då syns rätt kast även om flykten räknas annorlunda i en senare utgåva
  const igen = (C, q, to, { us = 1, inn = false } = {}) => {
    const v = unit(C, to), w = blow(C, v), W = inn ? .95 : clamp(us, .05, 1), X = curve(C, q, clamp(v.d / W / full(C, { ...q, to }, v), .3, 1.1), w), ex = W, ey = X(W), E = hyp(ex, ey), s = v.d / E, c = ex / E, n = ey / E, H = (.045 + (q.an ? .012 : 0)) * s / Math.sqrt(C.g), pts = [[C.pos[0], C.pos[1], 1.3]], N = Math.max(3, Math.round(STEP * W));
    for (let i = 1; i <= N; i++) { const u = W * i / N, w1 = Math.min(1, u / MARKEN), a = s * (u * c + X(u) * n), l = s * (X(u) * c - u * n); pts.push([C.pos[0] + v.x * a + v.y * l, C.pos[1] + v.y * a - v.x * l, u < MARKEN ? 1.3 * (1 - w1) + 4 * H * w1 * (1 - w1) : .3 * Math.sin(Math.PI * (u - MARKEN) / (1 - MARKEN))]); }
    const e = pts[N]; e[0] = to[0]; e[1] = to[1]; if (inn) e[2] = .9; return pts;
  };
  const inHaz = (L, x, y) => L.haz.find(z => z.P ? inom(z, x, y) : z.band ? y > z.a && y < z.b : hyp((x - z.x) / z.rx, (y - z.y) / z.ry) < 1 && !(z.on && hyp(x - z.x, y - z.y) < z.on)) || null, over = (L, n, a = 0) => L.karta ? L.murar.some(M => kantd(M, n.x, n.y, 0) < 7) && ute(L, n) : !!L.mur && L.mur.some(([s, d, m = 0]) => n.m >= m && n.off * s > d - a) || !!L.tv && n.m < L.tv, ute = (L, n, a = 0) => utan(L, n, a) || risk(L, n.x, n.y, a), utan = (L, n, a = 0) => n.d > L.ob - a || (L.karta ? !!L.inne && !L.inne.some(Y => inom(Y, n.x, n.y, -a)) || L.utom.some(Y => inom(Y, n.x, n.y, a)) : over(L, n, a)), risk = (L, x, y, a = 0) => !!L.hz && inom(L.hz[0], x, y, a) && !inom(L.hz[1], x, y, -a); // utan: utanför gränsen eller bortom en stenmur, risk: i hazard, ute: något av dem
  // Var på flykten discen passerar en linje som är förbjuden. Ger numret på punkten, eller 0
  const brott = (L, pts) => { for (let i = 1; i < pts.length; i++) for (const [a, b, c, d, H = 0] of L.plan) { const [x, y, z] = pts[i - 1], X = pts[i][0] - x, Y = pts[i][1] - y, vx = c - a, vy = d - b, D = X * vy - Y * vx; if (Math.abs(D) < 1e-9) continue; const t = ((a - x) * vy - (b - y) * vx) / D, u = ((a - x) * Y - (b - y) * X) / D; if (t >= 0 && t <= 1 && u >= 0 && u <= 1 && z + (pts[i][2] - z) * t >= H) return i; } return 0; };
  // Samma sak som lands() här nedanför, men på ett kartlagt hål. Discen läggs alltid torrt, innanför linjen och utanför träden
  const landar = (C, r) => {
    const L = C.L, [x, y] = r.end, B = L.plan.length ? brott(L, r.pts) : 0, z0 = B ? null : inHaz(L, x, y), z = z0 && z0.ob ? z0 : null, r2 = { ...r, haz: z, ob: false, ruff: 0, pos: r.end }, bra = (x, y) => (hz ? !L.haz.some(z => blott(z, x, y, .8)) && !utan(L, near(L, x, y), .8) : torr(L, x, y, .8)) && !L.trees.some(t => hyp(x - t.x, y - t.y) < t.r + .9), hz = !B && !z && !r.inn && risk(L, x, y) && !utan(L, r.n);
    if (B) { r2.inn = false; r2.miss = L.port ? 'port' : 'mando'; } else if (r.inn) return { ...r2, pos: [0, L.D] };
    const finn = P => { if (bra(...P)) return P; let b = null; for (const R of [1.2, 2.2, 3.4, 5, 7, 10, 14, 19]) { let d = 1e9; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832, X = P[0] + Math.sin(a) * R, Y = P[1] + Math.cos(a) * R; if (!bra(X, Y)) continue; const q = near(L, X, Y).d; if (q < d) { d = q; b = [X, Y]; } } if (b) return b; } return null; };
    if (hz) { r2.ob = true; r2.hz = 1; r2.pos = finn(r.end) || [...C.pos]; } // hazard: plikt, men man spelar därifrån discen ligger
    else if (B || z || ute(L, r.n)) { r2.ob = true; /* också när ett träd utanför linjen stoppade discen: den ligger ute */ let q = null; if (!B && !(z && L.dzv)) for (const P of r.pts) if (torr(L, P[0], P[1], 1)) q = [P[0], P[1]]; if (B && L.om) q = [...C.pos]; if (!q && L.dz && (B || hyp(L.dz[0], L.dz[1] - L.D) < left(C) - 3)) { q = [...L.dz]; r2.dz = 1; } r2.pos = q || [...C.pos]; if (q && !r2.dz) r2.pos = finn(q) || [...C.pos]; }
    else if (r.hit >= 0) { const T = L.trees[r.hit], a = near(L, T.x, T.y), s = a.off < 0 ? -1 : 1, m = Math.max(0, a.m - .8), b = bred(L, m, s), o = Math.abs(a.off) - T.r - 1.7, P = Object.values(xy(L, m, s * (o > b * .95 ? Math.max(b * .95, o - 2.5) : o))); r2.pos = finn(hyp(P[0] - x, P[1] - y) < 9 ? P : [x, y]) || [...C.pos]; } // discen studsar ut på gatan
    else r2.pos = finn(r.end) || [...C.pos];
    if (C.h.tr && utkant(L, near(L, ...r2.pos)) > 1.2) r2.ruff = 1; r2.m = hyp(r2.pos[0], r2.pos[1] - L.D); return r2;
  };
  // Vad som händer där discen stannar: OB, ruff och var man får stå
  const lands = (C, r) => {
    if (C.L.karta) return landar(C, r); const L = C.L, [x, y] = r.end, z = r.hit < 0 ? inHaz(L, x, y) : null, r2 = { ...r, haz: z, ob: false, ruff: 0, pos: r.end };
    if (r.inn) return { ...r2, pos: [0, L.D] };
    if (z && z.ob || ute(L, r.n)) { r2.ob = true; let q = null; for (const P of r.pts) { const c = near(L, P[0], P[1]); if (!inHaz(L, P[0], P[1]) && !ute(L, c, C.g)) q = P; else if (q && ute(L, c, C.g)) break; } if (z && z.band && C.pos[1] < z.a) { let bx = q ? q[0] : 0; for (const P of r.pts) if (P[1] < z.a) bx = P[0]; const c = near(L, bx, z.a - 2 * C.g); q = c.d > L.w ? Object.values(xy(L, c.m, clamp(c.off, -L.w, L.w))) : [bx, z.a - 2 * C.g]; } r2.pos = q ? [q[0], q[1]] : [...C.pos]; }
    if (r.hit >= 0) { const T = L.trees[r.hit], a = near(L, T.x, T.y), o = Math.abs(a.off) - T.r - 1.7 * C.g; r2.pos = Object.values(xy(L, Math.max(0, a.m - .8 * C.g), (a.off < 0 ? -1 : 1) * (o > L.w * .95 ? Math.max(L.w * .95, o - 2.5 * C.g) : o))); } // discen studsar ut på trädets insida, så att nästa kast går att spela
    const c = near(L, ...r2.pos); if (c.d > L.w + 1.2 * C.g && C.h.tr) r2.ruff = 1; if (z && !z.ob) r2.ruff = 2;
    const stuck = () => L.trees.find(t => hyp(r2.pos[0] - t.x, r2.pos[1] - t.y) < t.r + .9 * C.g); // discen får aldrig ligga inne i ett träd
    for (let i = 0; i < 5; i++) { const t = stuck(); if (!t) break; const m = near(L, r2.pos[0], r2.pos[1]), c1 = spot(L, m.m); if (i === 4) { r2.pos = [c1.x, c1.y]; break; } const d = hyp(r2.pos[0] - t.x, r2.pos[1] - t.y), bx = r2.pos[0] - t.x + (c1.x - t.x) * .25 * i, by = r2.pos[1] - t.y + (c1.y - t.y) * .25 * i, e = Math.max(.01, hyp(bx, by)), q = Math.max(d, t.r + 1.3 * C.g); r2.pos = d < .05 ? [c1.x, c1.y] : [t.x + bx / e * q, t.y + by / e * q]; }
    const w = inHaz(L, r2.pos[0], r2.pos[1]); if (w && w.ob) r2.pos = w.band ? [r2.pos[0], C.pos[1] < w.a ? w.a - 1.5 * C.g : w.b + 1.5 * C.g] : [w.x, w.y - w.ry - 1.5 * C.g];
    if (stuck()) { const c1 = spot(L, near(L, r2.pos[0], r2.pos[1]).m); r2.pos = [c1.x, c1.y]; }
    if (L.mur) { const n = near(L, r2.pos[0], r2.pos[1]), w = L.mur.find(([s, d, m = 0]) => n.m >= m && n.off * s > d - .5 * C.g); if (w) { r2.pos = Object.values(xy(L, n.m, w[0] * (w[1] - 1.5 * C.g))); if (stuck() || inHaz(L, ...r2.pos)) { const c1 = spot(L, n.m); r2.pos = [c1.x, c1.y]; } } } // aldrig på fel sida av muren
    r2.m = hyp(r2.pos[0], r2.pos[1] - L.D); return r2;
  };

  // Rickoschett, discen från Ricky Wysocki, studsar vidare när den tar i ett träd. Caddien och siktet räknar med ett vanligt stopp, så studsen är en bonus. Finns det ingen torr och fri plats att studsa till stannar den som andra discar
  // Ger samma sak som lands(), med stu: numret på punkten där den studsade
  const studs = (C, r, q) => {
    if (r.hit < 0 || r.ob || !q.d.studs || C.L.kamp) return r; const L = C.L, g = C.g, T = L.trees[r.hit], [hx, hy, hz] = r.pts[r.pts.length - 1], n = near(L, hx, hy), rest = r.s * (1 - r.us), s = n.off > 0 ? 1 : -1, c = spot(L, n.m), ut = T.r + .9 * g, W = [T.x - c.nx * s * ut, T.y - c.ny * s * ut]; // W: runt trädet på sidan mot gatan
    for (const k of [.5, .36, .24, .14]) {
      const m = n.m + clamp(rest * k, 5 * g, 26 * g); if (m > L.len - 4 * g) continue; const o = Math.sign(n.off) * Math.min(Math.abs(n.off) * .45, bred(L, m, s) * .6), P = Object.values(xy(L, m, o)), z = 1.6 + Math.min(3, rest * k * .1), B = Array.from({ length: 11 }, (_, i) => { const t = (i + 1) / 11, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t; return [a * hx + b * W[0] + d * P[0], a * hy + b * W[1] + d * P[1], (1 - t) * hz + 4 * z * t * (1 - t)]; });
      if (B.some(([x, y, h]) => L.trees.some(t => t !== T && h < t.ho && hyp(x - t.x, y - t.y) < t.r * .9 + .3 * g)) || L.trees.some(t => hyp(P[0] - t.x, P[1] - t.y) < t.r + .9 * g)) continue;
      const pts = [...r.pts, ...B], r2 = lands(C, { ...r, hit: -1, inn: false, pts, end: [P[0], P[1]], n: near(L, ...P), m: hyp(P[0], P[1] - L.D) }); if (!r2.ob && !r2.haz && !r2.miss && near(L, ...r2.pos).m > n.m) return { ...r2, stu: r.pts.length - 1 };
    } return r; };

  // ---------- Planen: siktet, linjen och det gula ----------
  // Når discen inte fram till siktet flyttas siktet hit på samma linje. p: kraften som behövs, tol: så nära den räknas som rätt kraft. gul, vit, ut, varv, fart: hur siktet svajar, ring: den gula ringens radie på marken i meter
  const plan = (C, q, N) => {
    const v = unit(C, q.to), F = full(C, q, v), sl = glide(C, v.d), p1 = (v.d - sl) / F, p = clamp(p1, .12, 1), dist = F * p + glide(C, F * p), to = p1 > 1 || p1 < .12 ? [C.pos[0] + v.x * dist, C.pos[1] + v.y * dist] : q.to, q2 = { ...q, to }, r = lands(C, fly(C, q2, p, 0, p, N));
    const S = sving(C, q2, p, dist); return { ...r, q: q2, to, p, short: p1 > 1, F, dist, tol: .045, core: .02, ...S, ring: S.gul * dist };
  };
  // Så blir handens drag till kraft. r: hur långt discen är dragen (1 = full kraft). Nära rätt kraft hakar den i, så att det inte hänger på en enda bildpunkt
  const grepp = (P, r) => { const d = r - P.p, a = Math.abs(d), z = P.tol; return P.p + Math.sign(d) * (a < z ? a * .25 : a > .2 ? a : z * .25 + (a - z) * (.2 - z * .25) / (.2 - z)); };
  // Släppet: medan discen dras bakåt svajar siktet från sida till sida, och där det pekar när man släpper går discen. gul, vit: så långt från mitten (i radianer) som räknas som bra och rent, ut: hur långt det svajar, varv: sekunder fram och tillbaka
  // Hårda kast svajar snabbast, och det gör snabba discar, anhyzer och kast ur ruffen också. Därför är 80 procents kraft ofta klokare än full
  const FART = [1, 1.02, 1.04, 1.06, 1.08, 1.1, 1.08, 1.11, 1.13, 1.15]; // tempot på varje bana
  const TID = { v0: 2.45, v1: 1.4, ut: 2.3, vit: .26, ga: .09, gb: 2, lev: .012, levp: .04, tapp: .035, putt: 1.35, gimme: 2, over: 1.08 }; // v0: sekunder fram och tillbaka i ett löst kast, v1: så mycket fortare ett hårt kast går. ut och vit: utslaget och det rena, räknat i gult. ga, gb: det gulas bredd. lev, levp: naturlig spridning i riktning och längd, tapp: så mycket längd ett snett släpp kostar, over: så hårt går det att dra
  const sving = (C, q, p, d) => { const bred = C.tol * (1 + (C.vana && C.vana[q.d.id] || 0)), gul = (TID.ga + TID.gb / Math.max(14, d / C.g)) * bred, ut = gul * TID.ut / bred, varv = (TID.v0 - TID.v1 * clamp(p - .4, 0, .68)) / ((1 + .012 * (q.d.fl[0] - 5)) * (q.an > 0 ? 1.08 : 1) * [1, 1.08, 1.16][C.ruff] * FART[C.k] * C.lugn * C.tempo); return { gul, vit: gul * TID.vit, ut, varv, fart: 2 * Math.PI * ut * BRANT / varv }; };
  const BRANT = 1.54, pendel = fi => (Math.sin(fi) + .12 * Math.sin(3 * fi)) / .882; // svajet vilar en stund vid sidorna och går fort genom mitten. BRANT: så mycket brantare än en ren sinusvåg det är där

  // Kastet på riktigt. dp: fel i kraft, e: åt vilket håll discen släpps, i radianer från linjen (plus åt höger). rnd: slumptal för den naturliga spridningen, som är mindre i ett rent kast
  const shoot = (C, P, dp, e, N, rnd) => { const rent = Math.abs(dp) <= P.core && Math.abs(e) <= P.vit && !(P.fel && P.fel.some(([a, b]) => e > a && e < b)), live = rnd ? rent ? .45 : 1 : 0, p = Math.max(.08, Math.min(TID.over, P.p + dp) * (1 - TID.tapp * Math.min(3, Math.pow(Math.abs(e) / P.gul, 1.5)) + (live ? gauss(rnd) * live * TID.levp : 0))), over = Math.max(0, p - 1); return { ...lands(C, fly(C, P.q, p, clamp(e, -.6, .6) + (live ? gauss(rnd) * live * TID.lev : 0) + over * .5 * (P.q.fh ? -1 : 1), P.p, N)), dp, e, rent }; };

  // Luckan: åt vilka håll discen går fri om kraften är rätt. fel: vinklarna där den tar i något (1) eller hamnar i vattnet eller utanför (2), [från, till, vad] i radianer. fri: så stor del av det gula som går fritt, v och h: hur långt det är fritt åt vänster och höger från mitten
  const zoner = (C, P, n = 23) => {
    const U = P.ut * 1.08, vad = e => { const r = shoot(C, P, 0, e, 24); return r.ob ? 2 : r.hit >= 0 ? C.L.trees[r.hit].mal ? 0 : 1 : r.haz ? 2 : 0; }, fel = []; let e0 = -U, b0 = vad(-U), a = b0 ? -U : null;
    for (let i = 1 - n; i <= n; i++) { const e1 = U * i / n, b1 = vad(e1); if (!b1 !== !b0) { let x = e0, y = e1; for (let j = 0; j < 4; j++) { const m = (x + y) / 2; if (!vad(m) === !b0) x = m; else y = m; } const g = (x + y) / 2; if (b1) a = g; else { fel.push([a, g]); a = null; } } e0 = e1; b0 = b1; } if (a !== null) fel.push([a, U]);
    const M = TID.lev * 1.1, ut = []; for (const [x, y] of fel) { const z = [x - M, y + M, vad(x > 0 ? Math.min(y, x + M) : y < 0 ? Math.max(x, y - M) : 0) || 1], l = ut[ut.length - 1]; if (l && z[0] <= l[1]) { l[1] = z[1]; if (l[1] < 0) l[2] = z[2]; } else ut.push(z); }
    let b = 0, v = P.gul, h = P.gul; for (const [x, y] of ut) { b += Math.max(0, Math.min(P.gul, y) - Math.max(-P.gul, x)); if (x < 0) v = Math.min(v, Math.max(0, -y)); if (y > 0) h = Math.min(h, Math.max(0, x)); } return { fel: ut, fri: 1 - b / (2 * P.gul), v: v / P.gul, h: h / P.gul }; };
  // Var ett släpp hamnar på visaren. 2: rent, 1: i det gula, 0: för snett, -1: mot träden eller utanför
  const omrade = (P, e, w = 1) => (P.fel || []).some(([a, b]) => e > a && e < b) ? -1 : Math.abs(e) <= P.vit * w ? 2 : Math.abs(e) <= P.gul * w ? 1 : 0;

  // Knepen på signaturhålen ändrar hur siktet svajar. fi: läget i svajet (radianer), t: sekunder sedan man började dra. Ger x: −1 till 1 av utslaget, w: bredden på det gula, vis: synlighet, stam: [mitt, halv bredd] som skymmer
  const svaj = (knep, fi, t) => { const o = { x: pendel(fi), w: 1, vis: 1, stam: [] };
    if (knep === 'gust') o.x = o.x * .8 + .27 * Math.sin(t * 5.4 + 1); else if (knep === 'ice') o.x = pendel(fi + t * t * .16); else if (knep === 'moon') { o.x = pendel(fi * .6); o.w = .6; } else if (knep === 'gravity') { const y = Math.sin(fi); o.x = Math.sign(y) * Math.pow(Math.abs(y), .5); }
    else if (knep === 'wave') o.x = o.x * .8 + .34 * Math.sin(t * 1.3); else if (knep === 'shrink') o.w = Math.max(.42, 1.3 - .22 * t); else if (knep === 'jump') o.x = pendel(fi + Math.floor(t / 1.1) * 1.9); else if (knep === 'dust') o.vis = clamp(.55 + 1.1 * Math.sin(t * 2.7 + 1), .05, 1); else if (knep === 'tree') o.stam = [[-.36, .1], [.32, .09], [-.82, .07]]; return o; };

  // ---------- Putten ----------
  // Innanför cirkeln står man stilla och siktar på kedjorna. Allt räknas i korghöjder från kedjornas mitt: a åt höger, b uppåt. Balansen gör att siktet svajar, mer ju längre bort man står och ju mer det blåser
  const LSV = [1.7, .02, 1.1], RX = .3, RY = .21, KANT = 1.3; // kedjornas halva bredd och höjd, och hur långt utanför discen fortfarande tar i korgen
  // lang: en putt utifrån cirkeln. Då får man inte ta sats, så siktet svajar mycket mer och fortare
  const putt = (C, lang) => { const m = left(C) / C.g, v = Math.min(10, C.h.wind); return { m, lang: lang ? 1 : 0, ut: (lang ? LSV[0] + LSV[1] * (m - PUTT) : 1) * .0335 * Math.pow(m, 1.02) * TID.putt * (1 + .028 * v) * (C.ruff ? 1.15 : 1) * C.lugn, rx: RX * C.tol, ry: RY * C.tol, tempo: FART[C.k] * C.tempo * (lang ? LSV[2] : 1) }; };
  // Hur siktet svajar när man har hållit i t sekunder: först lägger sig svajet, efter tre sekunder börjar armen tröttna. fi: tre slumpade vinklar, så att ingen putt är den andra lik
  const oro = t => 1 + .7 * Math.exp(-t * 2.6) + Math.max(0, t - 3.2) * .3, balans = (P, t, fi) => { const u = t * P.tempo, a = P.ut * oro(t); return [a * (.74 * Math.sin(u * 2.7 + fi[0]) + .34 * Math.sin(u * 5.9 + fi[1])), a * .72 * (.7 * Math.sin(u * 3.5 + fi[2]) + .36 * Math.sin(u * 6.7 + fi[0] * 2))]; };
  // Var putten tar: i kedjorna, i kanten av korgen eller förbi
  const sink = (C, a, b, P = putt(C)) => { const r = hyp(a / P.rx, b / P.ry); if (r <= 1) return { inn: true, core: r <= .42, a, b }; const kant = r <= KANT, lag = b < 0 && Math.abs(a) < .55 && Math.abs(b) * 1.1 > Math.abs(a) * .6; if (kant || lag) return { tap: true, kort: lag && !kant, var: Math.abs(a) / P.rx > Math.abs(b) / P.ry ? 'sidan' : b > 0 ? 'band' : 'korg', long: b > 0, a, b };
    const v = unit(C, [0, C.L.D]), d = (1.5 + P.m * .32 * (1 + clamp(b, 0, 1))) * C.g, s = clamp(a, -1.6, 1.6) * (.9 + P.m * .08) * C.g, pos = [v.x * d + v.y * s, C.L.D + v.y * d - v.x * s], ut = [...pos], ob = C.L.karta && (inHaz(C.L, ...pos) || ute(C.L, near(C.L, ...pos))) ? 1 : 0; if (C.L.karta) for (let i = 0; i < 9 && !torr(C.L, pos[0], pos[1], .5); i++) { pos[0] *= .8; pos[1] = C.L.D + (pos[1] - C.L.D) * .8; } const P2 = ob ? { ob, ut } : 0; return hyp(pos[0], pos[1] - C.L.D) <= TID.gimme * C.g ? { tap: true, var: 'nara', long: true, a, b, ...P2 } : { long: true, var: b > .3 ? 'over' : 'sidan', pos, a, b, ...P2 }; }; // ob: putten for förbi och ut, ut: där den stannade

  // ---------- Caddien och motståndarna: vilket kast är bäst härifrån? ----------
  const V = (C, r) => { // ungefär hur många kast som är kvar
    const m = r.m / C.g; if (r.inn) return 0; if (m <= TID.gimme && r.ruff < 2) return 1; const a = m <= 10 ? 1 + .32 * Math.pow(m / 10, 2.1) : m <= 20 ? 1.55 + .33 * Math.pow((m - 10) / 10, .7) : 1.88 + (m - 20) / 170 + Math.max(0, m - 95) / 55; return a + (r.ruff ? r.ruff * .16 : 0) + (C.L.karta && C.L.plan.length && r.pos ? snett(C.L, r.pos) : 0); };
  const snett = (L, [x, y]) => { // vägen till korgen stängs av en port eller ett mandoträd
    const X = -x, Y = L.D - y; let v = 0; for (const [a, b, c, d, H = 0] of L.plan) { const vx = c - a, vy = d - b, D = X * vy - Y * vx; if (Math.abs(D) < 1e-9) continue; const t = ((a - x) * vy - (b - y) * vx) / D, u = ((a - x) * Y - (b - y) * X) / D; if (t <= 0 || t >= 1) continue; if (H) v = Math.max(v, .12 + Math.min(.55, Math.max(0, Math.abs(u - .5) * hyp(vx, vy) - 1) / 9)); else if (!L.port && u >= 0 && u <= 1) v = Math.max(v, .3); } return v; };
  const PROV = [[0, 0, 3], [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [.8, .8, .6], [-.8, -.8, .6], [.8, -.8, .6], [-.8, .8, .6]];
  const worth = (C, P, sp, sa) => { let a = 0, n = 0; for (const [x, y, w] of PROV) { const r = shoot(C, P, x * sp, y * sa * P.fart, QUICK); a += w * (1 + (r.ob ? 1 : 0) + V(C, r)); n += w; } return a / n; }; // sp: spridning i kraft, sa: i släppet (sekunder)
  const spots = (C, F) => { const L = C.L, d = left(C), out = []; if (L.karta) return platser(C, F); if (d <= F * 1.02) out.push([0, L.D]); const N0 = near(L, ...C.pos), m0 = N0.m; for (const q of N0.d > L.w * .85 ? [1, .86, .72, .5, .3] : [1, .86, .72]) { let m = m0; while (m < L.len && hyp(spot(L, m).x - C.pos[0], spot(L, m).y - C.pos[1]) < F * q) m += 3 * C.g; const s = spot(L, Math.min(m, L.len)); if (hyp(s.x, s.y - L.D) > 12 * C.g) out.push([s.x, s.y]); } return out; };
  const platser = (C, F) => { // på ett kartlagt hål: korgen, droppzonen och de torra platserna längs gatan
    const L = C.L, d = left(C), out = [], m0 = near(L, ...C.pos).m, ok = (x, y) => torr(L, x, y, 1.5); if (d <= F * 1.02) out.push([0, L.D]); if (L.dz && hyp(L.dz[0] - C.pos[0], L.dz[1] - C.pos[1]) < F && hyp(L.dz[0], L.dz[1] - L.D) < d - 8 && ok(...L.dz)) out.push([...L.dz]);
    for (const q of [1, .88, .76, .62, .48, .34]) { let m = m0; while (m < L.len && hyp(spot(L, m).x - C.pos[0], spot(L, m).y - C.pos[1]) < F * q) m += 3; const s = spot(L, Math.min(m, L.len)); if (hyp(s.x, s.y - L.D) > 9 && ok(s.x, s.y) && !out.some(p => hyp(p[0] - s.x, p[1] - s.y) < 4)) out.push([s.x, s.y]); }
    if (!out.length) out.push([0, L.D]); return out; };
  const best = (C, rack, o = {}) => { // o: { hands: [0, 1], sp, sa, kraft }. Ger planen med lägst väntevärde: först alla linjer som de är tänkta, sedan de tolv bästa med fel i kraft och släpp
    const sp = o.sp || .025, sa = o.sa || .045, all = []; for (const d of rack) for (const fh of o.hands || [BH, FH]) for (const an of [0, -1, 1]) { const F = full(C, { d, fh, an, to: [0, C.L.D], kraft: o.kraft }); for (const to of spots(C, F)) { const P = plan(C, { d, fh, an, to, kraft: o.kraft }, QUICK); all.push([1 + (P.ob ? 1 : 0) + V(C, P) + (P.free < 1.2 ? .12 : 0) + (an > 0 ? .06 : an ? .02 : 0) + .16 * Math.max(0, .75 - P.p), P]); } }
    all.sort((a, b) => a[0] - b[0]); let bp = null, bv = 1e9; for (const [, P] of all.slice(0, o.n || 12)) { const v = worth(C, P, sp, sa) + (P.q.an ? .03 : 0) + (P.q.fh ? .012 : 0) + .16 * Math.max(0, .75 - P.p); if (v < bv) { bv = v; bp = P; } } return bp && { ...plan(C, bp.q), v: bv }; };
  // Så här står det när man kommer fram till discen: en linje som går fri och har plats för ett släpp som inte är perfekt. Caddien väger luckans bredd mot hur nära korgen discen hamnar. Det är ett säkert kast, inte alltid det bästa
  const fri = p => p.hit < 0 && !p.ob && !p.haz, LINJER = [[0, 0], [0, -1], [1, 0], [1, -1], [0, 1], [1, 1]], GLIPA = [[.3, .27], [.65, .15], [1, .08]];
  const plats = (C, P) => GLIPA.reduce((a, [e, w]) => a + [-1, 1].reduce((b, t) => b + (fri(shoot(C, P, 0, e * t * P.gul, QUICK)) ? w : 0), 0), 0); // hur mycket av luckan som är fri, 0–1
  const first = (C, rack) => { const by = [...rack].sort((a, b) => reach(a) - reach(b)), far = left(C), kv = [];
    for (const z of [0, 1, -1]) for (const [fh, an] of LINJER) { let i = by.findIndex(d => full(C, { d, fh, an, to: [0, C.L.D] }) * .92 + glide(C, 99) >= far); const d = by[i < 0 ? by.length - 1 - Math.abs(z) : i + z]; if (!d) continue; const v = { d, fh, an }; v.to = aim(C, v); const P = plan(C, v, QUICK); if (!fri(P)) continue; const w = P.m / C.g + 25 * (1 - plats(C, P)) + Math.abs(z) * 1.5 + (an > 0 ? 2 : an ? .5 : 0) + fh * .8; kv.push([w, v]); if (w < 3) break; }
    kv.sort((a, b) => a[0] - b[0]); let sm = null, sf = -1; for (const [, v] of kv.slice(0, 6)) { const P = plan(C, v); if (!fri(P)) continue; const Z = zoner(C, P, 12), f = Z.fri - (omrade({ ...P, fel: Z.fel }, 0) < 0 ? 1 : 0); if (f > .45) return v; if (f > sf) { sf = f; sm = v; } } if (sm) return sm; // räkningen ovan är snabb men grov, så de bästa linjerna kontrolleras noga
    const B = best(C, rack, { n: 6 }); return { d: B.q.d, fh: B.q.fh, an: B.q.an, to: B.to }; }; // ingen linje går fri: det bästa som går att göra härifrån
  const aim = (C, q) => { // siktet när man inte har flyttat det: korgen om den går att nå, annars så långt fram på gatan som går med lite kraft över, utan att hamna i vattnet
    const F = full(C, { ...q, to: [0, C.L.D] }) + glide(C, 99), L = C.L; if (left(C) <= F + 1.5 * C.g) return [0, L.D]; const m0 = near(L, ...C.pos).m; let ok = null; for (let m = m0 + 8 * C.g; m < L.len; m += 2 * C.g) { const s = spot(L, m), d = hyp(s.x - C.pos[0], s.y - C.pos[1]); if (d > F * .92) break; if (L.karta ? torr(L, s.x, s.y, 2) : !inHaz(L, s.x, s.y) && !inHaz(L, s.x, s.y + 4 * C.g) && !inHaz(L, s.x, s.y - 3 * C.g)) ok = [s.x, s.y]; } if (!ok && L.karta) return L.dz && hyp(L.dz[0] - C.pos[0], L.dz[1] - C.pos[1]) < F * .95 ? [...L.dz] : [0, L.D]; return ok || [spot(L, m0 + 20).x, spot(L, m0 + 20).y]; };

  // ---------- Rundan: bokför kastet ----------
  const tee = R => { R.n = 0; R.strokes = 0; R.pos = [0, 0]; R.ruff = 0; R.lie = 'tee'; R.fhu = 0; R.L = null; if (pk(R, 'choklad')) R.holes[R.h].wind = 0; const C = ctx(R); R.left = left(C); return C; };
  const book = (R, r, fh) => { // r från shoot. Ger { done, drop, ace, ob, tree, text }
    const h = R.holes[R.h], g = h.g || 1; if ((r.ob || r.hit >= 0) && R.mull) { R.mull = 0; return { redo: true, text: 'Omkast!' }; } R.n++; R.strokes++; if (fh) { R.fhn = (R.fhn || 0) + 1; R.fhu = 1; } if (r.inn) return { done: true, inn: true, ace: R.strokes === 1 };
    if (r.ob) { R.strokes++; R.obs = (R.obs || 0) + 1; } R.pos = r.pos; R.ruff = r.ruff; R.left = r.m; const m = r.m / g; if (m <= TID.gimme && r.ruff < 2) { R.strokes++; return { done: true, drop: true, ob: r.ob }; } R.lie = m <= PUTT ? 'putt' : 'app'; if (R.strokes >= 9) { R.strokes = 10; return { done: true, tap: true, ob: r.ob }; } return { done: false, ob: r.ob, tree: r.hit >= 0, ruff: r.ruff, m }; };
  const bookPutt = (R, r) => { R.n++; R.strokes++; if (r.inn) return { done: true, inn: true }; if (r.ob) { R.strokes++; R.obs = (R.obs || 0) + 1; } if (r.tap || R.strokes >= 9) { R.strokes = Math.min(10, R.strokes + 1); return { done: true, tap: true, long: r.long, ob: r.ob }; } R.pos = r.pos; R.ruff = 0; const C = ctx(R); R.left = left(C); return { done: false, long: r.long, ob: r.ob, m: R.left / C.g }; };

  // ---------- En motståndare spelar ett hål ----------
  // who: { rack: [disc], hands, kraft, sp, sa, pu, heat, trix }. sp: spridning i kraft, sa: i släppet i sekunder, pu: i puttarna, i korghöjder per meter. Samma frö ger samma kast
  // Den som har trix i bakfickan väger dem mot det vanliga kastet och tar dem när de ger ett bättre läge. trix 1: tar det bästa. trix 2: kan alla och blandar dem när flera är ungefär lika bra. trix 3: bara tomahawk, och tar den ofta även när det vanliga kastet är lite bättre
  const LIKA = .06, knep = (C, who, P, z = 0) => { // bästa trickkastet härifrån, eller null. z: tal mellan 0 och 1 som avgör blandningen
    const d0 = left(C) / C.g, all = []; if (d0 < 18) return null;
    for (const tx in TRIX) { if (who.trix > 2 && tx !== 'tomahawk') continue; const X = TRIX[tx], d = X.d.map(id => who.rack.find(y => y.id === id)).find(Boolean); if (!d || tx === 'grenade' && d0 > 42) continue; const q0 = { d, fh: tx === 'thumber' || tx === 'tomahawk' ? 1 : 0, an: 0, tx, kraft: who.kraft, to: [0, C.L.D] }, F = full(C, q0); for (const to of spots(C, F)) { if (tx === 'grenade' && to[1] !== C.L.D) continue; const Q = plan(C, { ...q0, to }, QUICK); if (Q.hit >= 0 || Q.ob || Q.haz) continue; all.push([V(C, Q) + (Q.free < 1 ? .15 : 0), Q]); } }
    all.sort((a, b) => a[0] - b[0]); let bp = null, bv = 1e9; const vag = [], alla = who.trix === 2; for (const [, Q] of alla ? all.filter((a, i) => all.findIndex(b => b[1].q.tx === a[1].q.tx) === i) : all.slice(0, 3)) { const v = worth(C, Q, who.sp, who.sa); vag.push([v, Q]); if (v < bv) { bv = v; bp = Q; } }
    if (!bp || bv >= P.v - .012 + (who.trix > 2 && z < .75 ? .14 : 0)) return null; if (alla) { const lika = vag.filter(a => a[0] < Math.min(bv + LIKA, P.v)); bp = lika[Math.min(lika.length - 1, Math.floor(z * lika.length))][1]; } return plan(C, bp.q); };
  const rival = (h, k, who, seed, press = 0) => {
    const f = slump(seed), R = { holes: [h], h: 0, k, pk: null }, out = []; let C = tee(R); const q = 1 - press * (who.heat || 0);
    for (let i = 0; i < 12; i++) { C = ctx(R); if (putting(C)) { const P = putt(C), z = who.pu * P.m * q * (1 + .02 * C.h.wind), r = sink(C, gauss(f) * z, gauss(f) * z * .72, P), from = [...R.pos], b = bookPutt(R, r); out.push({ putt: 1, from, to: b.done ? [0, C.L.D] : [...R.pos], inn: !!r.inn, ob: !!r.ob, m: P.m, a: r.a, b: r.b, var: r.var || '', kort: !!r.kort, ...(who.trix && who.trix < 3 && P.m > 5.5 && (i + Math.round(P.m * 10)) % 2 ? { tx: 'turboputt' } : {}) }); if (b.done) return { n: R.strokes, shots: out, tap: !!b.tap }; continue; }
      const P0 = !i && who.tee || best(C, who.rack, { hands: who.hands, kraft: who.kraft, sp: who.sp, sa: who.sa, n: 6 }), P = who.trix && knep(C, who, P0, slump(seed + 57 + i * 13)()) || P0; if (!i) who.tee = P0; const r = shoot(C, P, gauss(f) * who.sp * q, gauss(f) * who.sa * q * P.fart, STEP, f), from = [...R.pos], tx = P.q.tx || (who.trix && who.trix < 3 && left(C) < 17 * C.g ? 'hopputt' : ''), b = book(R, r, P.q.fh); out.push({ from, pts: r.pts, to: r.end, pos: r.pos, d: P.q.d.id, fh: P.q.fh, an: P.q.an, ob: r.ob, tree: r.hit >= 0, inn: !!r.inn, drop: !!b.drop, ...(tx ? { tx } : {}) }); if (b.done) return { n: R.strokes, shots: out, ace: !!b.ace }; }
    return { n: R.strokes, shots: out };
  };

  return { layout, spot, near, ctx, left, putting, langputt, wind, reach, vinkel, full, fly, igen, plan, shoot, lands, studs, putt, oro, balans, sink, best, first, fri, aim, svaj, sving, zoner, omrade, grepp, tee, book, bookPutt, rival, knep, TRIX, inHaz, ute, over, bred, utkant, inom, blott, kantd, kurva, torr, par2, curve, slump, gauss, TID, FART, MARK, PUTT, MARKEN, RX, RY, worth, V };
})();
if (typeof module !== 'undefined') module.exports = Kast;
