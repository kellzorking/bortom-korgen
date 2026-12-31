// Bortom korgen – Fältkampen: nio kast på öppna fältet, och varje kast är en ny uppgift. Högst tusen poäng, sista kastet räknas dubbelt.
// Kamp är uppgifterna, poängen och motståndarna, utan grafik. KampRit ritar sakerna på fältet åt banvy.js. Kampen är det man ser: korten, ställningen och resultatet. Själva kastet görs i runda.js.
const Kamp = (() => {
  const hyp = Math.hypot, { sin, cos, abs, max, min, round, floor, sign } = Math, NB = '\u00a0', m1 = x => x.toFixed(1).replace('.', ','), hel = x => round(x) + NB + 'm';
  const ANTAL = 9, MEDALJ = [450, 650, 800], vikt = i => i === ANTAL - 1 ? 2 : 1, summa = P => P.reduce((a, p, i) => a + p * vikt(i), 0), valor = p => MEDALJ.filter(x => p >= x).length; // valör: 0 ingen, 1 brons, 2 silver, 3 guld
  const zon = (d, Z) => { for (const [r, p] of Z) if (d <= r) return p; return 0; };
  const RING = [[1.7, 100], [3.7, 80], [5.9, 60], [8.2, 40], [11, 20]]; // meter från mitten och poängen där. Ringarna på marken är precis så stora

  // ---------- Fältet under ett kast ----------
  // D: så långt bort målet ligger. sikt: dit siktet pekar från början. trees och haz fungerar som på banorna. En sak med mal är det man ska träffa, och dold betyder att den ritas som något annat än ett träd
  const falt = (D, o = {}) => {
    const h = { ...Falt.bana().h, len: D, par: 3, wind: 0, q: '', ...o.h }, L = { k: 0, D, len: D, g: 1, w: 9, ob: 46, par: 3, trees: [], haz: [], falt: 1, kamp: 1, tom: 1, mid: Array.from({ length: 49 }, (_, i) => [0, D * i / 48]), saker: [], ...o.L }; return { D, h, L, sikt: o.sikt || [0, D] };
  };
  const mal = (y, r, ho) => ({ x: 0, y, r, ho, v: .5, big: false, mal: 1, dold: 1 }), stolpe = (x, y) => ({ x, y, r: .36, ho: 5, v: .5, big: false, dold: 1 });
  const vid = (pts, y) => { for (let i = 1; i < pts.length; i++) { const [a, b, c] = pts[i - 1], [d, e, f] = pts[i]; if (b < y && e >= y) { const k = (y - b) / (e - b); return { x: a + (d - a) * k, z: c + (f - c) * k, u: (i - 1 + k) / (pts.length - 1) }; } } return null; }; // där discen passerar en linje tvärs över fältet
  const narmast = (pts, x, y) => { let b = { d: 1e9, u: 1 }; for (let i = 1; i < pts.length; i++) { const [a, c] = pts[i - 1], vx = pts[i][0] - a, vy = pts[i][1] - c, k = max(0, min(1, ((x - a) * vx + (y - c) * vy) / (vx * vx + vy * vy || 1))), d = hyp(a + vx * k - x, c + vy * k - y); if (d < b.d) b = { d, u: (i - 1 + k) / (pts.length - 1) }; } return b; };
  const strand = (z, x, y) => { let d = 1e9; for (let i = 0; i < 120; i++) { const a = i / 120 * 6.2832; d = min(d, hyp(z.x + cos(a) * z.rx - x, z.y + sin(a) * z.ry - y)); } return d; };
  const fran = r => hyp(r.end[0], r.end[1]);

  // ---------- Uppgifterna ----------
  // Varje sort tar f (slumptal), o.F (så långt man når) och o.mot (motståndaren), och ger fältet, orden, domen och hur det gick för motståndaren.
  // doma(r): { p, rad }. han(s, f): { p, pos }, där s är hans spridning i meter vid målet
  const vid2 = (U, s, f) => [U.D ? Kast.gauss(f) * s : 0, Kast.gauss(f) * s * .8], ett = (f, a, b) => a + f() * (b - a);
  const prickad = (U, Z, e = 1) => ({ doma: r => { const d = hyp(r.end[0], r.end[1] - U.D); return { p: r.hit >= 0 ? 0 : zon(d, Z), d, rad: r.hit >= 0 ? 'Rakt i ett träd' : `${m1(d)}${NB}m från mitten` }; }, han: (s, f) => { const [x, y] = vid2(U, s * e, f); return { p: zon(hyp(x, y), Z), pos: [x, U.D + y] }; } });
  const FALLA = {
    skramma: { namn: 'Fågelskrämman', rad: 'Träffa den så faller den.' },
    burkar: { namn: 'Burktornet', rad: 'Tommy har staplat sina tomburkar. Riv tornet!' },
    papp: { namn: 'Pappfiguren', rad: '' },
  }, NARA = [[.8, 70], [2.2, 50], [4.4, 30], [7.5, 10]];
  const SORT = {
    ring: f => { const U = falt(round(ett(f, 44, 64))); U.L.ring = RING; return Object.assign(U, prickad(U, RING), { namn: 'Mitt i prick', rad: 'Landa så nära mitten du kan.' }); },
    korg: f => {
      const Z = [[2, 90], [4, 70], [6.2, 50], [9, 30], [13, 10]], U = falt(round(ett(f, 38, 54)), { L: { tom: 0, korg: 1 } }), P = prickad(U, Z);
      return Object.assign(U, { namn: 'Närmast korgen', rad: 'Går den i kedjorna får du full pott.', doma: r => r.inn ? { p: 100, d: 0, rad: 'Rakt i kedjorna!' } : { ...P.doma(r), rad: `${m1(hyp(r.end[0], r.end[1] - U.D))}${NB}m från korgen` }, han: (s, f2) => { const o = P.han(s, f2), d = hyp(o.pos[0], o.pos[1] - U.D); return d < .75 ? { p: 100, pos: null, inn: 1 } : o; } });
    },
    fall: (f, o) => {
      const a = f(), stor = o.mot && !Rivaler.ID[o.mot].look.barn, typ = a < .36 ? 'skramma' : a < .68 || !stor ? 'burkar' : 'papp', U = falt(round(ett(f, 38, 52)));
      U.L.trees.push(mal(U.D, 1.95, 2.7)); U.L.saker.push({ typ, x: 0, y: U.D, r: 1.95, h: 3, i: 0, mot: typ === 'papp' ? o.mot : '' }); const T = FALLA[typ];
      return Object.assign(U, { typ2: typ, namn: T.namn, rad: T.rad || `${Rivaler.ID[o.mot].short} har ställt ut sig själv i kartong. Fäll den!`, doma: r => { if (r.hit >= 0) return { p: 100, d: 0, rad: typ === 'burkar' ? 'Hela tornet rasade!' : 'Den föll!' }; const d = max(0, min(r.free, hyp(r.end[0], r.end[1] - U.D) - 1.4)); return { p: zon(d, NARA), d, rad: d < .95 ? 'En hårsmån ifrån!' : `${m1(d)}${NB}m ifrån` }; }, han: (s, f2) => { const x = Kast.gauss(f2) * s * .95, y = Kast.gauss(f2) * s * .6; return abs(x) < 1.65 && y > -1.5 ? { p: 100, pos: [sign(x) * 2.6, U.D + 1.5] } : { p: zon(max(0, hyp(max(0, abs(x) - 1.5), y < 0 ? y : 0)), NARA), pos: [x + sign(x) * 1.6, U.D + y] }; } });
    },
    grind: f => {
      const D = round(ett(f, 62, 74)), U = falt(D), G3 = [[.34, 3], [.61, 3.5], [.87, 4]].map(([q, b]) => ({ y: D * q, b }));
      for (const [i, g] of G3.entries()) { for (const s of [-1, 1]) U.L.trees.push(stolpe(s * (g.b + .3), g.y)); U.L.saker.push({ typ: 'grind', x: 0, y: g.y, b: g.b + .3, r: g.b, h: 5, nr: i }); }
      const igenom = r => G3.map(g => { const v = vid(r.pts, g.y); return v && abs(v.x) < g.b + .3 ? v.u : 0; });
      return Object.assign(U, { namn: 'Tre grindar', rad: 'Kasta rakt genom alla tre.', igenom, doma: r => { const n = igenom(r).filter(Boolean).length; return { p: [0, 30, 60, 100][n], n, rad: r.hit >= 0 ? `Rakt i stolpen${n ? ` efter ${n === 1 ? 'en grind' : 'två grindar'}` : ''}` : ['Ingen grind', 'En grind av tre', 'Två grindar av tre', 'Genom alla tre!'][n] }; }, han: (s, f2) => { const e = Kast.gauss(f2) * s * 1.05 / D; let n = 0; for (const g of G3) if (abs(e * g.y) < g.b) n++; else break; return { p: [0, 30, 60, 100][n], pos: [e * D, D + Kast.gauss(f2) * 2] }; } });
    },
    kant: f => {
      const E = round(ett(f, 42, 60)), Z = [[1, 100], [2.6, 80], [4.8, 60], [7.5, 40], [12, 20]], z = { x: 0, y: E + 10, rx: 19, ry: 10, ob: 1, v: 1, on: 0, st: '' }, U = falt(E + 5, { sikt: [0, E - 4.2], L: { haz: [z] } });
      return Object.assign(U, { namn: 'Nära vattnet', rad: 'Flytta siktet så nära kanten du vågar. En blöt disc ger noll.', visa: E, doma: r => { if (Kast.inHaz(U.L, ...r.end)) return { p: 0, vatt: 1, rad: 'Rakt i vattnet' }; const d = strand(z, ...r.end); return { p: zon(d, Z), d, rad: `${m1(d)}${NB}m från kanten` }; }, han: (s, f2) => { const d = 4.6 + Kast.gauss(f2) * s * .85; return d <= 0 ? { p: 0, pos: null, vatt: 1 } : { p: zon(d, Z), pos: [Kast.gauss(f2) * s * .8, E - d] }; } });
    },
    o: f => {
      const D = round(ett(f, 46, 60)), on = 6.4, z = { x: 0, y: D, rx: 18, ry: 14, ob: 1, v: 1, on, st: 'kant' }, Z = [[2, 100], [4.2, 80], [on, 60]], U = falt(D, { L: { haz: [z] } });
      return Object.assign(U, { namn: 'Ön', rad: 'Landa på ön. Mitten ger mest.', doma: r => { if (Kast.inHaz(U.L, ...r.end)) return { p: 0, vatt: 1, rad: 'Rakt i vattnet' }; const d = hyp(r.end[0], r.end[1] - D); return d < on ? { p: zon(d, Z), d, rad: `På ön, ${m1(d)}${NB}m från mitten` } : { p: 20, d, rad: 'Torr disc, men på fel sida' }; }, han: (s, f2) => { const [x, y] = vid2(U, s, f2), d = hyp(x, y); return d < on ? { p: zon(d, Z), pos: [x, D + y] } : { p: 0, pos: null, vatt: 1 }; } });
    },
    krok: f => {
      const D = round(ett(f, 54, 68)), s = f() < .5 ? -1 : 1, U = falt(D); U.L.ring = RING; for (const x of [-.6, 4, 8.6]) U.L.trees.push({ x: s * x, y: D * (.47 + x * .004), r: 2.6, ho: 11, v: f(), big: true });
      return Object.assign(U, prickad(U, RING, 1.25), { namn: 'Runt träden', rad: 'Målet ligger bakom dem. Välj hand och vinkel.', oppen: -s });
    },
    storm: f => { const v = (f() < .5 ? -1 : 1) * ett(f, .9, 1.15), U = falt(round(ett(f, 42, 56)), { h: { wind: round(ett(f, 9, 12)), dir: f() < .5 ? -1 : 1, base: [...Falt.bana().h.base.slice(0, 9), .22 + .56 * (v / 2.3 + .5), ...Falt.bana().h.base.slice(10)], q: 'gust' } }); U.L.ring = RING; return Object.assign(U, prickad(U, RING, 1.2), { namn: 'Stormkastet', rad: 'Det blåser hårt, och siktet rycker i byarna.' }); },
    langd: (f, o) => {
      const M = floor(o.F * ett(f, .95, .985) * 10) / 10, Z = [[0, 100], [.03, 80], [.07, 60], [.13, 40], [.24, 20]], U = falt(max(70, M), { sikt: [0, Falt.LEN] }), n = o.mot ? Rivaler.ID[o.mot].short : 'linjen'; Object.assign(U.L, { len: Falt.LEN, langd: M, mid: Falt.bana().L.mid });
      return Object.assign(U, { M, full: 1, namn: `Längre än ${n}`, rad: `${m1(M)}${NB}m. Full kraft!`, doma: r => { const m = r.ob ? 0 : fran(r), d = max(0, (M - m) / M); return { p: r.ob ? 0 : zon(d, Z), d, rad: r.ob ? 'Utanför fältet' : d ? `${m1(m)}${NB}m, ${m1(M - m)}${NB}m för kort` : `${m1(m)}${NB}m!` }; }, han: (s, f2) => { const a = Kast.gauss(f2) * .06; return { p: 80, pos: [sin(a) * M, cos(a) * M] }; } });
    },
    klippare: f => {
      const D = round(ett(f, 42, 56)), Z = [[1.8, 100], [3.4, 80], [5.2, 60], [7.6, 40], [10.5, 20]], U = falt(D); U.L.ror = { y: D, amp: 7.5, v: 2.3, r: 1.8 };
      return Object.assign(U, { namn: 'Robotklipparen', rad: 'Pricka den! Skuggan framför visar var den är när discen landar.', doma: (r, x = 0) => { const d = hyp(r.end[0] - x, r.end[1] - D); return { p: zon(d, Z), d, rad: d <= 1.8 ? 'Pang på klipparen!' : `${m1(d)}${NB}m från klipparen` }; }, han: (s, f2) => { const [x, y] = vid2(U, s * 1.1, f2); return { p: zon(hyp(x, y), Z), pos: [x + 3, D + y] }; } });
    },
    ballong: f => {
      const D = round(ett(f, 58, 68)), fh = f() < .5 ? 1 : 0, U = falt(D), P = Kast.fly(Kast.ctx({ holes: [U.h], h: 0, k: 0, L: U.L, pos: [0, 0] }), { d: { id: '', fl: [6, 5, -1, 2] }, fh, an: -1, to: [0, D] }, .86).pts, B = [.28, .54, .78].map((u, i) => { const [x, y, z] = P[round(u * (P.length - 1))]; return { typ: 'ballong', x, y, hojd: max(1.9, z * .6), r: 2.4, h: 6, nr: i }; }); U.L.saker.push(...B);
      const tar = r => B.map(b => { const n = narmast(r.pts, b.x, b.y); return n.d < b.r ? n.u || .01 : 0; });
      return Object.assign(U, { fh, B, tar, namn: 'Tre ballonger', rad: 'Hitta kurvan som spräcker alla tre.', doma: r => { const n = tar(r).filter(Boolean).length; return { p: [0, 30, 60, 100][n], n, rad: ['Ingen ballong', 'En ballong av tre', 'Två ballonger av tre', 'Alla tre sprack!'][n] }; }, han: (s, f2) => { const n = [.7, .95, 1.2].filter(q => abs(Kast.gauss(f2) * s * q * .8) < 2.4).length; return { p: [0, 30, 60, 100][n], pos: [Kast.gauss(f2) * s * 1.2, D + Kast.gauss(f2) * 3] }; } });
    },
  };

  // ---------- Kampen ----------
  // Stegen: gänget på fältet, den lättaste först. Talet är spridningen i meter vid målet
  const STEGE = [['liam', 5.6], ['william', 5.3], ['lars', 5], ['tommy', 4.6], ['wiggo', 4.4], ['robin', 4.2], ['patrik', 3.9], ['dady', 3.6], ['hoch', 3.35], ['tobias', 3.1], ['jonssons', 2.9], ['theo', 2.65], ['discking', 2.35], ['sebbe', 2.1]], VASS = Object.fromEntries(STEGE);
  const hash = t => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 2147483647; return h; }, NYA = { william: '2027-01-02', wiggo: '2027-01-03' }, dagfro = dag => 1 + hash('falt' + dag) % 1e9, dagmot = dag => { const a = STEGE.filter(([id]) => !NYA[id] || dag >= NYA[id]); return a[floor(Kast.slump(dagfro(dag) + 5)() * a.length)][0]; }; // William och Wiggo räknas med från en bestämd dag, så att ingen får en ny motståndare mitt i dagens kamp
  const blanda = (a, f) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Ordningen: ett snällt kast först, längdkastet i mitten och något att nerva sig för sist. Två av de elva sorterna får vila varje gång
  const ordning = f => { const a = blanda(['ring', 'fall', 'korg'], f)[0], z = blanda(['o', 'korg', 'klippare', 'ballong', 'krok'].filter(x => x !== a), f)[0], r = blanda(Object.keys(SORT).filter(x => x !== a && x !== z && x !== 'langd'), f).slice(0, ANTAL - 3); return [a, ...r.slice(0, 3), 'langd', ...r.slice(3), z]; };
  const LJUS = ['day', 'day', 'day', 'day', 'day', 'dusk', 'dusk', 'dusk', 'night']; // det hinner bli kväll
  const ny = (fro, mot, F, dag = '') => { const f = Kast.slump(fro), T = ordning(f); return { fro, mot, dag, U: T.map((t, i) => ({ sort: t, nr: i, ph: LJUS[i], ...SORT[t](Kast.slump(fro + 101 + i * 7919), { F, mot }) })), p: [], m: T.map(() => null) }; };
  const han = (A, i) => A.m[i] || (A.m[i] = A.U[i].han(VASS[A.mot], Kast.slump(A.fro + 57 + i * 4001))); // hans kast är bestämt av fröet, så att alla får samma motstånd på dagens kamp
  const hans = (A, n = A.p.length) => summa(Array.from({ length: n }, (_, i) => han(A, i).p)), mina = A => summa(A.p);
  const slagna = s => STEGE.filter(([id]) => s.fkw[id] > 0).length, nasta = s => (STEGE.find(([id]) => !s.fkw[id]) || [])[0] || ''; // nasta: den lättaste man inte har slagit än
  const LON = .2, BURK = 2; // LON: sekunders inkomst per poäng. BURK: färgburkar första gången man slår någon
  // Kampen är slut. Ger allt som är värt att visa
  const klar = (s, A) => {
    const p = mina(A), h = hans(A, ANTAL), v = valor(p), vann = p > h, forst = vann && !s.fkw[A.mot], rek = p > s.fkb, gammal = s.fkb; let pots = forst ? BURK : 0; if (vann) s.fkw[A.mot] = (s.fkw[A.mot] || 0) + 1; s.fkn++; s.steps++; s.fkb = max(s.fkb, p); if (A.dag) { pots += 1 + v; s.fkt++; s.fkd = { dag: A.dag, p: [...A.p], klar: 1 }; } s.pots += pots;
    return { p, h, v, vann, forst, rek, gammal, pots, alla: forst && slagna(s) === STEGE.length, extra: vann ? G.earn(s, G.payUnit(s) * p * LON * .5) : 0 };
  };
  return { ANTAL, MEDALJ, RING, STEGE, SORT, VASS, LON, vikt, summa, valor, zon, falt, vid, narmast, ordning, ny, han, hans, mina, slagna, nasta, dagfro, dagmot, klar };
})();

// ---------- Sakerna på fältet ----------
// Banvy ger plats och skala: x, y är foten på skärmen och q bildpunkter per meter. Allt ritas lite större än på riktigt, precis som korgen, men lika brett som det är att träffa
const KampRit = (() => {
  const { sin, cos, abs, max, min, PI } = Math, TAU = PI * 2, clamp = (x, a, b) => max(a, min(b, x)), FARG = { 100: '#ffd33d', 80: '#ff4b94', 60: '#49a8ec', 40: '#26407c', 20: '#ffffff', 30: '#26407c', 70: '#ff4b94', 50: '#49a8ec', 90: '#ffd33d', 10: '#ffffff' };
  const oval = (g, x, y, a, b, f, v = 0) => { g.beginPath(); g.ellipse(x, y, max(.1, a), max(.1, b), v, 0, TAU); g.fillStyle = f; g.fill(); }, poly = (g, P, f) => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = f; g.fill(); }, line = (g, x, y, X, Y, w, f) => { g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.lineWidth = w; g.lineCap = 'round'; g.strokeStyle = f; g.stroke(); };
  const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647, fall = (s, d = .55) => { if (s === undefined || s < 0) return 0; const u = s / d; return u < 1 ? u * u : 1 - max(0, sin((u - 1) * 9)) * .09 * Math.exp(-(u - 1) * 4); }; // fall: 0 står, 1 ligger, med en liten studs
  // En fågelskrämma med hatt, halm och rutig skjorta
  const skramma = (g, o, x, y, q, c) => {
    const T = c.T, H = 26 + 5.6 * q, a = fall(c.s) * 1.42 * (o.hall || 1), u = H / 100; oval(g, x + 3 * u, y, 26 * u, 5 * u, 'rgba(8,20,16,.28)'); g.save(); g.translate(x, y); g.rotate(a); g.scale(u, u); line(g, 0, 0, 0, -78, 5, T('#7a5434')); line(g, -34, -58, 34, -58, 4.5, T('#8a6240'));
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) line(g, s * 33, -58, s * (40 + i % 2 * 4), -66 + i * 4.5, 1.8, T('#e8c65a')); poly(g, [[-33, -65], [33, -65], [32, -52], [16, -51], [15, -24], [-15, -24], [-16, -51], [-32, -52]], T('#d0453a')); g.fillStyle = T('#8f2430'); for (const X of [-10, 0, 10]) g.fillRect(X - 1.4, -65, 2.8, 41); for (const Y of [-59, -44, -33]) g.fillRect(-15, Y, 30, 2.4); for (let i = 0; i < 7; i++) line(g, -13 + i * 4.3, -25, -15 + i * 5, -16 - i % 2 * 3, 2, T('#e8c65a'));
    oval(g, 0, -78, 13.5, 13, T('#e7b872')); oval(g, -5, -79, 1.9, 2.4, '#2a1c12'); oval(g, 5, -79, 1.9, 2.4, '#2a1c12'); g.beginPath(); g.arc(0, -76, 7, .4, PI - .4); g.lineWidth = 1.8; g.strokeStyle = '#2a1c12'; g.stroke(); poly(g, [[-2, -76], [2, -76], [0, -71]], T('#e8742c'));
    if (!(c.s > .1)) hatt(g, 0, -88, 0, T); g.restore(); if (c.s > .1) { const s = min(1.05, c.s - .1), h = max(0, (1 + 1.7 * s - 2.6 * s * s)) * 88; g.save(); g.translate(x - 46 * s * u * (o.hall || 1), y - h * u); g.scale(u, u); hatt(g, 0, 0, -s * 5.4, T); g.restore(); } };
  const hatt = (g, x, y, v, T) => { g.save(); g.translate(x, y); g.rotate(v); oval(g, 0, 0, 21, 4.6, T('#a8763c')); poly(g, [[-12, -1], [-8, -19], [8, -19], [12, -1]], T('#bd8a4a')); g.fillStyle = T('#5b3b22'); g.fillRect(-12, -5.5, 24, 4.5); g.restore(); };
  // Tio tomburkar i en pyramid
  const burk = (g, x, y, w, h, v, T) => { g.save(); g.translate(x, y); g.rotate(v); g.beginPath(); g.roundRect(-w / 2, -h, w, h, w * .16); g.fillStyle = T('#1c2230'); g.fill(); g.fillStyle = T('#8ff04a'); g.fillRect(-w * .5, -h * .66, w, h * .3); g.fillStyle = T('#c9d2df'); g.fillRect(-w * .42, -h, w * .84, h * .09); g.fillRect(-w * .42, -h * .08, w * .84, h * .08); g.fillStyle = 'rgba(255,255,255,.26)'; g.fillRect(-w * .36, -h * .92, w * .16, h * .84); g.restore(); };
  const burkar = (g, o, x, y, q, c) => {
    const w = 4 + .84 * q, h = w * 1.28, r = rng(77 + Math.round(o.y * 7)), s = c.s; if (!(s >= 0)) oval(g, x + w * .3, y, w * 2.5, w * .42, 'rgba(8,20,16,.28)'); const A = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 4 - i; j++) A.push([(j - (3 - i) / 2) * w * 1.03, -i * h, r() - .5, r(), r()]);
    for (const [X, Y, a, b, d] of A) { if (!(s >= 0)) { burk(g, x + X, y + Y, w, h, 0, c.T); continue; } const t0 = .02 + d * .08, t = max(0, s - t0), vx = (X / w * 1.5 + a * 9 + (o.hall || 1) * 1.4) * w, vy = (-3 - b * 7) * w, G2 = 26 * w, mark = (d - .5) * w * 1.5, y0 = Y - mark, tl = (-vy + Math.sqrt(max(0, vy * vy - 2 * G2 * (y0 + w * .3)))) / G2, u = min(t, tl); burk(g, x + X + vx * u * .8, y + mark + y0 + vy * u + G2 * u * u / 2, w, h, t >= tl ? 1.57 : a * 14 * u, c.T); } };
  // Motståndaren i kartong
  const PAPP = new Map(), papp = id => { let o = PAPP.get(id); if (o) return o; const mk = () => { const e = document.createElement('canvas'); e.width = 260; e.height = 290; return e; }, a = mk(), b = mk(), ga = a.getContext('2d'), gb = b.getContext('2d'); ga.setTransform(2.4, 0, 0, 2.4, 130, 274); Figur.draw(ga, Rivaler.ID[id].look, { ...Figur.pose(1.3), disc: null }); for (let i = 0; i < 20; i++) gb.drawImage(a, cos(i / 20 * TAU) * 9, sin(i / 20 * TAU) * 9); gb.globalCompositeOperation = 'source-in'; gb.fillStyle = '#f1dfba'; gb.fillRect(0, 0, 260, 290); gb.globalCompositeOperation = 'source-over'; gb.drawImage(a, 0, 0); PAPP.set(id, b); return b; };
  const pappfigur = (g, o, x, y, q, c) => { const H = 30 + 5.8 * q, w = H * 260 / 290, a = fall(c.s, .5), z = max(.13, cos(a * 1.5)); oval(g, x, y, w * .3, w * .05 + a * H * .06, 'rgba(8,20,16,.28)'); poly(g, [[x + w * .05, y - H * .4 * z], [x + w * .2, y - a * 3], [x + w * .05, y]], c.T('#b98f55')); g.drawImage(papp(o.mot), x - w / 2, y - H * z * .945, w, H * z); };
  // En grind: två stolpar och vimplar emellan. Blir grön när discen har gått igenom
  const grind = (g, o, x, y, q, c) => {
    const A = c.P(o.x - o.b, o.y), B = c.P(o.x + o.b, o.y); if (!A || !B) return; const klar = c.s >= 0, T = c.T, hf = k => 12 + 4.1 * k, f = klar ? ['#8bf07a', '#4ccf5c'] : ['#ffffff', '#ff4b94'], svaj = klar ? sin(min(1, c.s) * 14) * (1 - min(1, c.s)) * 4 : 0;
    const top = ([X, Y, k]) => [X, Y - hf(k)], [ax, ay] = top(A), [bx, by] = top(B), n = 9; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + hf(q) * .2 + svaj, bx, by); g.lineWidth = max(1, q * .07); g.strokeStyle = '#f5f7fb'; g.stroke();
    for (let i = 0; i < n; i++) { const u = (i + .5) / n, v = 1 - u, Y = v * v * ay + 2 * v * u * ((ay + by) / 2 + hf(q) * .2 + svaj) + u * u * by, X = ax + (bx - ax) * u, w = abs(bx - ax) / n * .4; poly(g, [[X - w, Y], [X + w, Y], [X, Y + w * 1.9]], T(f[i % 2])); }
    for (const [X, Y, k] of [A, B]) { const h = hf(k), w = max(2.4, k * .3); oval(g, X + w, Y, w * 2, w * .6, 'rgba(8,20,16,.28)'); for (let i = 0; i < 6; i++) { g.fillStyle = T(f[(i + 1) % 2]); g.fillRect(X - w / 2, Y - h * (i + 1) / 6, w, h / 6 + .5); } oval(g, X, Y - h, w * .85, w * .85, T(klar ? '#d8ffd0' : '#ffd33d')); } };
  // En stor ballong i ett snöre
  const ballong = (g, o, x, y, q, c) => {
    const F = ['#ff4b94', '#ffd33d', '#49b8f2'][o.nr], R = c.P(o.x, o.y, o.hojd); if (!R) return; const [X, Y, k] = R, r = 1.75 * k, s = c.s; oval(g, x + r * .3, y, r * .75, r * .17, 'rgba(8,20,16,.24)'); poly(g, [[x - k * .34, y], [x - k * .22, y - k * .5], [x + k * .22, y - k * .5], [x + k * .34, y]], c.T('#5b6478'));
    if (s >= 0) { const u = min(1, s / .5), h = max(0, (y - Y) * (1 - u * u)); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 9 * sin(s * 9) * (1 - u) + r * .4, y - h * .5, x + r * .3 * u, y - h); g.lineWidth = 1.2; g.strokeStyle = 'rgba(255,255,255,.8)'; g.stroke(); if (s < .16) { g.globalAlpha = 1 - s / .16; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r0 = r * (.7 + s * 5), r1 = r * (1.05 + s * 7); line(g, X + cos(a) * r0, Y + sin(a) * r0, X + cos(a) * r1, Y + sin(a) * r1, 2.6, i % 2 ? '#fff' : F); } g.globalAlpha = 1; } return; }
    line(g, x, y, X, Y + r, 1.2, 'rgba(255,255,255,.8)'); poly(g, [[X, Y + r * .98], [X - r * .16, Y + r * 1.2], [X + r * .16, Y + r * 1.2]], F); oval(g, X, Y, r * .92, r * 1.04, F); oval(g, X + r * .16, Y + r * .2, r * .72, r * .8, 'rgba(10,16,40,.1)'); oval(g, X - r * .34, Y - r * .42, r * .2, r * .3, 'rgba(255,255,255,.72)', .5); };
  const R = { skramma, burkar, papp: pappfigur, grind, ballong };
  // Robotgräsklipparen. dx: åt vilket håll den kör, s: sekunder sedan den blev träffad
  const klippare = (g, x, y, q, dx, s, t, T) => {
    const w = 3.3 * q, h = w * .42, tr = s >= 0, u = tr ? min(1, s / .55) : 0, hopp = tr ? sin(min(1, u) * PI) * h * 1.7 : 0; oval(g, x, y, w * .54, w * .13, 'rgba(8,20,16,.32)'); g.save(); g.translate(x, y - hopp - (u >= 1 ? h * .55 : 0)); g.rotate(u * PI * (dx < 0 ? -1 : 1)); if (u >= 1) g.translate(0, h * .5); g.scale(dx < 0 ? -w / 100 : w / 100, w / 100); if (!tr) g.translate(0, sin(t * 31) * .5);
    for (const X of [-30, 30]) { oval(g, X, -9, X < 0 ? 13 : 9, X < 0 ? 13 : 9, T('#1a1f2b')); oval(g, X, -9, 4, 4, T('#7d879b')); } g.beginPath(); g.moveTo(-48, -10); g.quadraticCurveTo(-50, -34, -22, -39); g.quadraticCurveTo(22, -46, 44, -22); g.quadraticCurveTo(51, -13, 47, -8); g.closePath(); g.fillStyle = T('#ff8a2c'); g.fill(); g.beginPath(); g.moveTo(-34, -33); g.quadraticCurveTo(4, -42, 27, -30); g.lineTo(16, -25); g.lineTo(-28, -25); g.closePath(); g.fillStyle = T('#2a3145'); g.fill(); poly(g, [[-46, -12], [47, -12], [46, -8], [-47, -8]], T('#2a3145'));
    oval(g, 39, -20, 5, 4, tr ? '#ff5a4d' : '#eafff0'); oval(g, -12, -40, 3, 3, tr ? '#ff5a4d' : sin(t * 7) > 0 ? '#7be07a' : '#2f6b3a'); g.restore(); if (tr && s > .5) for (let i = 0; i < 3; i++) { const v = (s * .8 + i / 3) % 1; oval(g, x + sin(i * 3 + s * 2) * w * .1, y - h * (1 + v * 2.4), w * (.06 + v * .12), w * (.05 + v * .1), `rgba(225,230,238,${(1 - v) * .55})`); } };
  return { FARG, sak: (g, o, x, y, q, c) => R[o.typ](g, o, x, y, q, c), klippare, REGN: { skramma: ['#e8c65a', '#d0453a', '#f6e3a0'], burkar: ['#8ff04a', '#c9d2df', '#ffffff'], papp: ['#f1dfba', '#c9a468', '#ffffff'] } };
})();

const Kampen = ctx => {
  const { ID } = Rivaler, { fmt } = G, { ANTAL } = Kamp, NB = '\u00a0', U = () => ctx.tur(), K = () => ctx.K(), kort = id => ID[id].short, idag = () => G.dayKey(), VAL = ['', 'Brons', 'Silver', 'Guld'], TAL = ['ingen', 'ett', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio'], M2 = ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december'], datum = d => { const [, m, x] = d.split('-').map(Number); return `${x} ${M2[m - 1]}`; };
  // Det de säger när du har slagit dem på fältet (f) och när de har vunnit (v). Påhittat, som allt annat de säger
  const RAD = {
    liam: { v: 'JAG VANN! Får jag välja glass nu?', f: 'Du är ju nästan lika bra som Robin!' }, william: { v: 'VANN! Jag flyttade ingen ring. Nästan ingen.', f: 'En gång till! Jag hinner sju gånger före maten!' }, wiggo: { v: 'Lätt som en straff utan målvakt.', f: 'Jag tröttnade. Annars hade jag vunnit.' }, lars: { v: 'Jag askade mitt i ringen. Räknas det?', f: 'Bra kastat. Jag tar en rökpaus och tänker.' }, tommy: { v: 'Och jag spillde inte en droppe.', f: 'Du får bygga upp mitt torn igen.' }, robin: { v: 'Allt med forehand. Nu går jag och lägger mig.', f: 'Jag var trött redan vid första ringen.' },
    patrik: { v: 'Var det där ringen? Jag siktade på en ko.', f: 'Vilken klippare? Jag såg ingen klippare.' }, dady: { v: 'Ordningen är återställd.', f: 'Bra. Gör om det i morgon också.' }, hoch: { v: 'Jag kastade två av dem upp och ner. Märkte du?', f: 'Snyggt. Jag provade ett nytt grepp på alla nio.' }, tobias: { v: 'Jämnt och fint. Precis som jag vill ha det.', f: 'Jag har räknat om poängen. Det stämmer tyvärr.' },
    jonssons: { v: 'Inte ens max. Jag sparade på armen.', f: 'Får vi inte bara kasta långt?' }, theo: { v: 'Ha! Säg till pappa att jag vann.', f: 'Klipparen fuskade. Jag vill köra om.' }, discking: { v: 'Nära. Kom tillbaka när du har tränat.', f: 'Okej. Det där var riktigt bra.' }, sebbe: { v: 'Fältet är mitt. Banan också.', f: 'Hm. Berätta inte för de andra.' },
  };
  let A = null, res = null, kasse = 0, senast = null; // A: kampen som pågår, res: hur den slutade, senast: det förra kastet

  const huvud = L => `<img src="${Figur.pic(L, [-16, -91, 34], 102)}" alt="" draggable="false">`, cell = (p, i = 0) => `<i class="fk-c p${p}">${p * Kamp.vikt(i)}</i>`, rad = P => `<span class="fk-r">${Array.from({ length: ANTAL }, (_, i) => i < P.length ? cell(P[i], i) : '<i class="fk-c tom"></i>').join('')}</span>`;
  const medalj = v => v ? `<span class="fk-m v${v}">${VAL[v]}</span>` : '', langst = () => { const s = ctx.s, B = Falt.bana(), C = Kast.ctx({ holes: [B.h], h: 0, k: 0, L: B.L, pos: [0, 0], arm: G.armMul(s) }); return Math.max(...Falt.discar(s).map(d => Kast.full(C, { d, fh: 0, an: 0, to: [0, Falt.LEN] }))); };
  const dagens = () => { const d = ctx.s.fkd; return d.dag === idag() ? d : null; }; // det som är kastat av dagens kamp

  // ---------- Kortet i fliken ----------
  const kort2 = () => {
    const s = ctx.s, d = dagens(), n = Kamp.nasta(s), dm = Kamp.dagmot(idag()), v = Kamp.valor(s.fkb), p = d ? Kamp.summa(d.p) : 0;
    return `<section class="flt fk"><div class="flt-t"><span class="flt-d">${MALTAVLA}</span><div><h2>Fältkampen</h2><p>Nio kast på öppna fältet, och varje kast är en ny uppgift. Högst 1000 poäng.</p></div></div>
      ${s.fkn ? `<div class="fk-s"><span>Rekord <b>${s.fkb}</b></span>${medalj(v)}<span>Slagna <b>${Kamp.slagna(s)} av ${Kamp.STEGE.length}</b></span></div>` : ''}
      <div class="fk-v"><button type="button" data-fk="dag"${K().on ? ' disabled' : ''}>${U().face(dm)}<span><b>Dagens kamp</b><small>${d && d.klar ? `Du fick ${p} poäng. Tryck och dela` : d ? `Fortsätt på kast ${d.p.length + 1} av ${ANTAL}` : `Mot ${kort(dm)}. Samma för alla i dag`}</small></span></button><button type="button" data-fk="ny">${n ? U().face(n) : `<span class="tu-f fk-q">?</span>`}<span><b>Ny kamp</b><small>${n ? `Mot ${kort(n)}${s.fkw[n] ? '' : `, ${G.fmt(2)} färgburkar`}` : 'Mot vem som helst'}</small></span></button></div></section>`;
  };
  const MALTAVLA = `<svg viewBox="0 0 60 60" aria-hidden="true"><ellipse cx="30" cy="40" rx="28" ry="15" fill="#0c1b2e" opacity=".35"/>${[[27, 14, '#fff'], [21.5, 11.2, '#26407c'], [16, 8.3, '#49a8ec'], [10.5, 5.5, '#ff4b94'], [5, 2.7, '#ffd33d']].map(([a, b, f]) => `<ellipse cx="30" cy="38" rx="${a}" ry="${b}" fill="${f}"/>`).join('')}<path d="M8 8C24 6 34 14 31 33" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="1 5"/><ellipse cx="31" cy="36" rx="7" ry="3" fill="#0c1b2e"/><ellipse cx="31" cy="34.600" rx="7" ry="3" fill="#ff8a3c"/></svg>`;
  const sig = () => { const s = ctx.s; return [s.fkn, s.fkb, idag(), s.fkd, Object.keys(s.fkw).length]; };

  // ---------- Ett kast ----------
  const nr = () => A.p.length, nu = () => A.U[Math.min(nr(), ANTAL - 1)], fler = n => ['ingen', 'en', 'två', 'alla tre'][n];
  // Discen man börjar med: den kortaste som når fram utan att man behöver ta i. Hand och vinkel väljer man själv
  const valj = C => { const T = nu(), a = Falt.discar(ctx.s).map(d => [d, Kast.full(C, { d, fh: 0, an: 0, to: T.sikt })]).sort((x, y) => x[1] - y[1]), d = T.full ? a[a.length - 1] : a.find(x => x[1] * .88 >= Math.hypot(...T.sikt)) || a[a.length - 1]; return { d: d[0], fh: 0, an: 0 }; };
  const spec = () => { const T = nu(), i = nr(), sist = i === ANTAL - 1; T.L.sikt = T.sikt; return { pt: vy, h: T.h, L: T.L, ph: T.ph, valj, flaggor: T.L.langd ? [{ m: T.L.langd, col: ID[A.mot].col, namn: kort(A.mot), van: 0 }] : [], sen: () => K().ropa(`<b${T.namn.length > 15 ? ' class="fk-l"' : ''}>${T.namn}</b><i>${sist ? 'Sista kastet, dubbla poäng! ' : ''}${T.rad}</i>`, 'info fk-i', 1500 + (T.rad.length + (sist ? 26 : 0)) * 36) }; };
  const vy = {
    falt: 1, kamp: 1, pottord: 'Kedjor från kampen', ut: 'Lämna kampen', get rack() { return Falt.discar(ctx.s); }, get plats() { return A && A.dag ? 'Dagens fältkamp' : 'Fältkampen'; }, get fraga() { return A.dag ? 'Poängen är sparade. Du kan fortsätta när du vill i dag.' : 'Lämnar du nu räknas inte den här kampen. Träningen sparas ändå.'; },
    ord: () => ({ stop: nu().sort === 'grind' ? ['stolpen', 'I stolpen'] : ['träden', 'I ett träd'], namn: nu().L.haz.length ? ['vattnet', 'I vattnet'] : undefined, ob: 1 }),
    skylt: () => { const T = nu(), i = Math.min(nr(), ANTAL - 1); return `<b class="fk-n">${i + 1}</b><span><i>Kast ${i + 1} av ${ANTAL}, ${Math.round(T.visa || T.D)}${NB}m</i><strong class="fk-t${T.namn.length > 15 ? ' xl' : T.namn.length > 11 ? ' l' : ''}">${T.namn}</strong></span>`; },
    skyltord: () => `Kast ${Math.min(nr() + 1, ANTAL)} av ${ANTAL}, ${nu().namn}. Visa ställningen`,
    stall: h => { const i = nr(), k = Math.min(i + (landat ? 0 : 1), ANTAL), o = Kamp.han(A, k - 1); return `<span class="du">${h(ctx.look5())}<b class="fk-nm">Du</b><i>${landat && senast ? '+' + senast.p * Kamp.vikt(senast.i) : ''}</i><strong>${Kamp.mina(A)}</strong></span><span>${h(ID[A.mot].look)}<b class="fk-nm">${kort(A.mot)}</b><i>+${o.p * Kamp.vikt(k - 1)}</i><strong>${Kamp.hans(A, k)}</strong></span>`; },
    stallord: 'Visa ställningen', pott: () => `${kasse ? `<b>${SPR.icon('chain')}${fmt(kasse)}</b>` : ''}${nr() === ANTAL - 1 && !landat ? '<em>Dubbla poäng</em>' : ''}`,
    lapp: () => '', linje: () => [0, ''], tavlan: () => stallning(),
    mates: () => { if (landat || nr() >= ANTAL) return []; const o = Kamp.han(A, nr()), r = ID[A.mot]; return o.pos ? [{ id: r.id, look: r.look, col: r.col, name: r.short, pos: o.pos, in: false }] : []; }, // motståndaren har redan kastat, och discen ligger där den landade
    cad: P => {
      const T = nu(), d = Math.round(P.dist) + NB + 'm', T3 = { grind: 'grindar', ballong: 'ballonger' }; if (P.hit >= 0 && !T.L.trees[P.hit].mal) return [T.sort === 'grind' ? 'Linjen går i stolpen. Prova en annan disc.' : 'Linjen går i träden. Byt hand eller vinkel.', 'ajs']; if (P.haz) return ['Linjen landar i vattnet.', 'ajs'];
      if (P.short && !T.full) return ['Discen når inte fram. Välj en som går längre.', 'sa']; if (T3[T.sort]) { const n = T.doma(P).n; return [n === 3 ? `Linjen tar alla tre ${T3[T.sort]}.` : n ? `Linjen tar ${fler(n)} av tre. Byt vinkel.` : 'Linjen missar alla. Byt hand eller vinkel.', n === 3 ? 'bra' : 'sa']; }
      if (T.sort === 'kant') return [`Linjen stannar ${T.doma(P).d.toFixed(1).replace('.', ',')}${NB}m från kanten.`, 'bra']; if (T.sort === 'klippare') return ['Släpp när den gula skuggan är vid siktet.', 'bra']; return [P.p > .995 ? `Full kraft ger ungefär ${d}.` : `${d}, ${Math.round(P.p * 100)}${NB}% kraft.`, 'bra'];
    },
    vid: r => { const T = nu2(), L = T.igenom ? T.igenom(r) : T.tar ? T.tar(r) : []; return L.map((u, i) => ({ u, f: () => { Banvy.hand(i); ctx.sfx(T.tar ? 'tock' : 'good'); ctx.buzz(8); } })).filter(x => x.u).sort((a, b) => a.u - b.u); },
    get regn() { return KampRit.REGN[nu2().typ2]; },
    nere: r => { const T = nu2(); if (r.hit >= 0 && T.typ2) { Banvy.hand(0, r.end[0] > 0 ? -1 : 1); ctx.sfx(T.typ2 === 'burkar' ? 'skal' : 'trad'); if (T.typ2 === 'burkar') ctx.sfx('lopp'); ctx.buzz([16, 30, 16]); return true; } if (T.sort === 'klippare' && senast.p === 100) { Banvy.krock(); ctx.sfx('trad'); ctx.buzz([20, 30, 20]); return true; } return false; },
    kastat: (r, gult, d) => { // poängen skrivs in redan när discen lämnar handen, så att ett dåligt kast inte går att pausa bort
      const s = ctx.s, i = nr(), T = A.U[i], x = T.sort === 'klippare' ? Banvy.lyft(r.pts) : 0, o = T.doma(r, x), b = Falt.bokfor(s, d.id, r, gult, T.full ? 1 : 0), got = b.got + G.earn(s, G.payUnit(s) * o.p * Kamp.vikt(i) * Kamp.LON); kasse += got; senast = { ...o, i, T, d, b, r }; A.p.push(o.p); landat = 1;
      if (A.dag) s.fkd = { dag: A.dag, p: [...A.p] }; if (A.p.length === ANTAL) res = Kamp.klar(s, A); ctx.save();
    },
    landat: () => {
      const { p, rad: t, i, b, d, vatt } = senast, v = Kamp.vikt(i), h = Kamp.han(A, i).p, sist = i === ANTAL - 1, bra = p >= 90; if (bra) { ctx.sfx('ace'); ctx.buzz([20, 40, 30]); K().fest(p === 100); } else if (p >= 70) { ctx.sfx('perf'); K().fest(false); } else if (p) ctx.sfx('good'); else if (!vatt) ctx.sfx('ob');
      K().facit(`<b>${p ? '+' + p * v : '0'}</b><i>${t}${v > 1 && p ? '. Dubbla poäng!' : ''}</i>${b.pb && b.old ? `<i>PB med ${d.name}</i>` : ''}<div class="sp-fac fk-f"><span>${huvud(ctx.look5())}${cell(p, i)}</span><span>${huvud(ID[A.mot].look)}${cell(h, i)}</span></div>`, 'ft fk' + (bra ? ' fest' : p ? '' : ' aj'), sist ? 'Visa resultatet' : 'Nästa kast', bra ? 2900 : 2500, () => { if (b.arm) ctx.toast(`Kastarmen nådde nivå ${b.arm}: ${b.arm}${NB}% längre kast i matcher`); if (b.niv) ctx.toast(`${d.name} är inkastad till nivå ${b.niv}`, ctx.look(d.id)); if (sist) return slut(); landat = 0; K().nytt(spec()); });
    },
  };
  let landat = 0; const nu2 = () => senast && landat ? senast.T : nu(); // landat: 1 från att discen har lämnat handen tills nästa uppgift börjar

  // ---------- Kampen börjar och slutar ----------
  const borja = (mot, dag) => {
    if (K().on) return; const s = ctx.s, d = dag ? dagens() : null, f = () => { A = Kamp.ny(dag ? Kamp.dagfro(dag) : 1 + Math.floor(Math.random() * 1e9), mot, langst(), dag); if (d) A.p = [...d.p]; res = senast = null; kasse = landat = 0; K().nytt(spec(), 1); }; if (d && d.p.length) return f(); let go = 0;
    const r = ID[mot], w = s.fkw[mot] || 0; ctx.show(`<div class="sp-mot fk-d" style="--mot:${r.col}"><div class="sp-duo"><span><img src="${Figur.pic(ctx.look5(), 'all', 420)}" alt=""></span><b>mot</b><span><img src="${Figur.pic(r.look, 'all', 420)}" alt=""></span></div><h2>Du mot ${r.short}</h2><p class="sp-nick">${dag ? `Dagens fältkamp, ${datum(dag)}` : 'Fältkampen'}</p><p>Nio kast och nio olika uppgifter. ${r.short} kastar först varje gång. <b>Sista kastet räknas dubbelt.</b></p>${w ? '' : `<p>Första vinsten mot ${r.short} ger 2 färgburkar.</p>`}<div class="fot two"><button class="go alt" data-close type="button">Inte nu</button><button class="go" type="button" id="fk-go">Kör</button></div></div>`, x => { x.querySelector('#fk-go').onclick = () => { go = 1; ctx.close(); }; }, () => { if (go) { ctx.sfx('up'); f(); } });
  };
  const start = dag => { if (K().on) return; const d = dagens(); if (dag && d && d.klar) return visaDag(); if (dag) return borja(Kamp.dagmot(idag()), idag()); const n = Kamp.nasta(ctx.s), a = Kamp.STEGE; borja(n || a[Math.floor(Math.random() * a.length)][0], ''); };
  const slut = () => { const B = A, r = res; K().sluta(); A = null; resultat(B, r); };
  const tabell = (P, H, mot) => `<div class="fk-tab"><div class="me">${huvud(ctx.look5())}${rad(P)}<strong>${Kamp.summa(P)}</strong></div><div>${huvud(ID[mot].look)}${rad(H)}<strong>${Kamp.summa(H)}</strong></div></div>`;
  const resultat = (B, r) => {
    const x = ID[B.mot], H = B.U.map((_, i) => Kamp.han(B, i).p), n = Kamp.nasta(ctx.s); let val = ''; ctx.sfx(r.vann ? 'ace' : 'loc');
    ctx.show(`<div class="col fk-slut"><p>${B.dag ? `Dagens fältkamp, ${datum(B.dag)}` : 'Fältkampen'}</p><h2>${r.vann ? `Du slog ${x.short}!` : r.p === r.h ? 'Lika!' : `${x.short} vann`}</h2><div class="fk-stor"><b>${r.p}</b><span>av 1000 poäng</span>${medalj(r.v)}</div>${tabell(B.p, H, B.mot)}
      <p class="fk-ord">${U().face(B.mot)}<span>”${RAD[B.mot][r.vann ? 'f' : 'v']}”</span></p>
      <div class="chips">${r.rek && r.gammal ? `<span>Nytt rekord, ${r.p - r.gammal} bättre</span>` : ''}<span>${fmt(kasse + r.extra)} kedjor</span>${r.vann ? '<span>50 % extra för vinsten</span>' : ''}${r.pots ? `<span>${r.pots} ${r.pots === 1 ? 'färgburk' : 'färgburkar'}</span>` : ''}</div>${r.alla ? '<p><b>Du har slagit hela gänget på fältet.</b></p>' : r.forst && n ? `<p>Näst på tur: <b>${ID[n].name}</b></p>` : !r.vann && r.v < 3 ? `<p>${Kamp.MEDALJ[r.v] - r.p} poäng till ${VAL[r.v + 1].toLowerCase()}.</p>` : ''}
      <div class="fot">${B.dag ? '<button class="go wide" type="button" id="fk-dela">Dela resultatet</button>' : ''}<div class="two"><button class="go alt" data-close type="button">Klar</button><button class="go${B.dag ? ' alt' : ''}" type="button" id="fk-om">${B.dag ? 'Ny kamp' : 'En gång till'}</button></div></div></div>`, d => { d.querySelector('#fk-om').onclick = () => { val = 'om'; ctx.close(); }; const b = d.querySelector('#fk-dela'); if (b) b.onclick = () => dela(b, B.dag, B.p, r.h, B.mot); }, () => { if (val) start(''); });
  };
  const visaDag = () => { const d = dagens(), B = Kamp.ny(Kamp.dagfro(d.dag), Kamp.dagmot(d.dag), langst(), d.dag), H = B.U.map((_, i) => Kamp.han(B, i).p); ctx.show(`<div class="col fk-slut"><p>Dagens fältkamp, ${datum(d.dag)}</p><h2>${Kamp.summa(d.p)} poäng</h2>${medalj(Kamp.valor(Kamp.summa(d.p)))}${tabell(d.p, H, B.mot)}<p>I morgon väntar nio nya kast.</p><div class="fot"><button class="go wide" type="button" id="fk-dela">Dela resultatet</button><button class="go alt wide" data-close type="button">Klar</button></div></div>`, x => { const b = x.querySelector('#fk-dela'); b.onclick = () => dela(b, d.dag, d.p, Kamp.summa(H), B.mot); }); };
  const stallning = () => { if (!A || /ladda|sving|flyg/.test(K().prov.fas)) return; const n = nr(), k = Math.min(ANTAL, n + (landat ? 0 : 1)); ctx.show(`<div class="col fk-slut"><p>${vy.plats}, kast ${Math.min(n + 1, ANTAL)} av ${ANTAL}</p><h2>${nu2().namn}</h2><p>${nu2().rad}</p>${tabell(A.p, Array.from({ length: k }, (_, i) => Kamp.han(A, i).p), A.mot)}<div class="fk-l2">${[[100, 'Fullträff'], [80, ''], [60, ''], [40, ''], [20, ''], [0, 'Bom']].map(([p, t]) => `<span>${cell(p)}${t}</span>`).join('')}</div><p>Sista kastet räknas dubbelt.</p><button class="go wide" data-close type="button">Tillbaka</button></div>`); };
  // Texten man skickar till gänget: poängen kast för kast som färgade rutor, utan att avslöja uppgifterna
  const RUTA = p => p >= 90 ? '🟨' : p >= 70 ? '🟥' : p >= 50 ? '🟦' : p > 0 ? '⬜' : '⬛', text = (dag, P, h, mot) => `Fältkampen ${datum(dag)}\n${Kamp.summa(P)} av 1000 poäng\n${P.map(RUTA).join('')}\n${Kamp.summa(P) > h ? 'Slog' : 'Förlorade mot'} ${kort(mot)} (${h})\nhttps://kellzorking.github.io/bortom-korgen/`;
  const dela = async (b, dag, P, h, mot) => { const t = text(dag, P, h, mot); if (navigator.share) try { await navigator.share({ text: t }); return; } catch (e) { if (e && e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(t); b.textContent = 'Kopierat, klistra in i chatten'; ctx.sfx('up'); } catch { const m = document.createElement('textarea'); m.className = 'fk-txt'; m.readOnly = true; m.value = t; b.before(m); m.focus(); m.select(); b.textContent = 'Markerat, välj Kopiera själv'; b.onclick = null; } };

  // Nyheten, en gång, med en bild av fältet
  const nyhet = () => {
    let go = 0; const T = Kamp.falt(44); T.L.ring = Kamp.RING; T.L.saker.push(...[[-6.4, 25], [6.6, 30], [-8.6, 46]].map(([x, y], nr) => ({ typ: 'ballong', x, y, hojd: 2.3, r: 2.4, h: 6, nr })), { typ: 'grind', x: 0, y: 19, b: 3.6, r: 3.3, h: 5, nr: 0 }, { typ: 'burkar', x: 8.4, y: 40, r: 1.5, h: 4 }); ctx.show(`<div class="col fk-ny"><h2>Fältkampen</h2><canvas id="fk-bild" role="img" aria-label="En måltavla, en grind, ballonger och ett torn av burkar på det öppna fältet"></canvas><p><b>Nio kast på öppna fältet, och varje kast är en ny uppgift.</b> Pricka ringar, spräck ballonger, riv torn och våga dig nära vattnet.</p><p>Någon i gänget är med varje gång. Dagens kamp är likadan för alla, så ni kan jämföra poängen med varandra.</p><div class="fot"><button class="go wide" type="button" id="fk-go">Prova nu</button><button class="go alt wide" data-close type="button">Senare</button></div></div>`, x => { x.querySelector('#fk-go').onclick = () => { go = 1; ctx.close(); }; const cv = x.querySelector('#fk-bild'); requestAnimationFrame(() => Banvy.still(cv, 0, false, { h: T.h, L: T.L, i: 0 })); }, () => { if (go) { ctx.tillFalt(); start(''); } });
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-fk]'); if (!b || b.disabled || document.getElementById('dlg').open) return; start(b.dataset.fk === 'dag'); });
  const prova = (fro, mot, i, ph) => { A = Kamp.ny(fro, mot, langst(), ''); A.p = Array(i).fill(60); if (ph) A.U[i].ph = ph; res = senast = null; kasse = landat = 0; K().nytt(spec(), 1); }; // för prov: hoppar rakt till ett visst kast
  return { kort: kort2, sig, start, nyhet, visaDag, text, prova, get A() { return A; }, get senast() { return senast; }, get res() { return res; } };
};
