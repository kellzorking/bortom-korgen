// Bortom korgen – miniturneringen: två banor, nio hål på varje och sex spelare: du och fem ur gänget. Lägst sammanlagt slagtal vinner.
// Kasten spelas i runda.js. Här finns kortet i fliken Tävla, lottningen, pausen mellan ronderna, särspelet och prisutdelningen.
const Turnering = ctx => {
  const { ALLA, ID } = Rivaler, { fmt } = G, rel = G.relTxt, IDS = t => ['me', ...(t.falt || Rivaler.GAMLA)], sum = a => a.reduce((x, y) => x + y, 0), mir = () => G.mir(ctx.s);
  const TAL = ['noll', 'ett', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio', 'tio', 'elva', 'tolv'], ORD = ['', 'etta', 'tvåa', 'trea', 'fyra', 'femma', 'sexa'];
  const slag = n => (TAL[n] || n) + ' slag', stor = x => x[0].toUpperCase() + x.slice(1), nr = n => n + (n < 3 ? ':a' : ':e'), och = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' och ' + a[a.length - 1] : a[0] || '';
  const namn = id => id === 'me' ? 'Du' : ID[id].name, kort = id => id === 'me' ? 'Du' : ID[id].short, utse = id => id === 'me' ? ctx.look5() : ID[id].look;
  const DRAG = ['De riktiga hålen i Skara', 'Trång skog', 'Hav på vartannat hål', 'Uppför och nedför', 'Is som ger glid', 'Hård vind', 'Låg tyngdkraft', 'Djup sand', 'Hopp mellan ringarna', 'Allt på en gång']; // banans drag i några ord

  // ---------- Banorna: dagens två är desamma hela dagen, och hålen är desamma tills man vinner eller dagen är slut ----------
  const top = () => G.locOf(ctx.s.maxKast), hash = x => { let h = 7; for (const c of String(x)) h = (h * 31 + c.charCodeAt(0)) % 2147483647; return h; };
  const dagens = () => { const f = Kast.slump(hash(G.dayKey())); return G.LOCS.map((_, k) => [f(), k]).sort((a, b) => a[0] - b[0]).map(x => x[1]).filter(k => k <= top()).slice(0, 2).sort((a, b) => a - b); }; // alla tio lottas, de två första som är öppna spelas
  let val = null, nyss = 0, sist = ''; const par = () => val && val.every(k => k <= top()) ? val : dagens(), fro = (...a) => 1 + hash(a.join('|')) % 16777213; // val: banorna man själv har bytt till, nyss: bilderna ska glida in, sist: hålen man spelade senast
  const byt = () => { const n = top() + 1, nu = par().join(); if (n < 3) return; do { const a = Math.floor(Math.random() * n), b = Math.floor(Math.random() * n); val = a === b ? null : [Math.min(a, b), Math.max(a, b)]; } while (!val || val.join() === nu); nyss = 1; ctx.sfx('good'); ctx.redraw(); };

  // Startfältet står fast lika länge som hålen, och de som inte var med i förra turneringen är med i nästa
  const dag = () => G.dayKey() + '|' + ctx.s.turw, falt = () => { const f = ctx.s.turf; return f.k === dag() && f.ids.every(id => ID[id]) ? f.ids : Rivaler.falt(fro('fält', dag()), f.ids || Rivaler.GAMLA); };

  // ---------- Läget ----------
  // s.tur: { del: 1 eller 2 = ronden på tur, 3 = särspel, ks: [bana, bana], falt: [id för de fem], sd: [frö, frö], ms, lvl, ord: startordning, c: [{ par, me, patrik, … } per rond], fika, mot: [id i särspelet], sp: [{ me, robin, … } per särspelshål], ud: 1 när Uddetorp är de riktiga hålen }
  const ver = (t, k) => t.ud ? G.nyV(k) : 2; // en turnering som började med de gamla hålen spelas klart på dem
  const T = () => { const t = ctx.s.tur; return t && t.del >= 1 && t.del <= 3 && Array.isArray(t.ks) && t.ks.length === 2 && t.ks.every(k => G.LOCS[k]) && Array.isArray(t.sd) && Array.isArray(t.c) && t.c.length >= t.del - 1 && (t.del < 3 || Array.isArray(t.mot) && Array.isArray(t.sp)) && IDS(t).every(id => id === 'me' || ID[id]) ? t : null; };
  const pausad = () => { const x = ctx.s.rund, t = T(); return t && x.k !== undefined && x.tur && x.tur.del === t.del ? x : null; };
  const res = (t, d, id) => sum(t.c[d][id]) - sum(t.c[d].par);
  // Ställningen, bäst först. win: de som har vunnit när allt är klart, övriga med samma slagtal får då platsen efter
  const stand = (t, win) => {
    const a = IDS(t).map(id => { const r = t.c.map((_, d) => res(t, d, id)); return { id, me: id === 'me', r, rel: sum(r) }; }), lo = Math.min(...a.map(x => x.rel));
    for (const x of a) x.pl = win && x.rel === lo ? win.includes(x.id) ? 1 : 1 + win.length : 1 + a.filter(y => y.rel < x.rel).length; return a.sort((x, y) => x.pl - y.pl || y.me - x.me || x.r[x.r.length - 1] - y.r[y.r.length - 1]);
  };
  const nu = () => { const x = pausad(); return x && x.tur.del < 3 && x.card.length ? G.standing(G.openRun(x, ctx.s), x.card.length) : stand(T()); }; // ställningen just nu, även mitt i en rond
  const lika = (L, x) => L.filter(y => y.pl === x.pl).length > 1, plats = (L, x) => (lika(L, x) ? 'delad ' : '') + ORD[x.pl];
  const mitt = L => { const me = L.find(x => x.me); return me.pl > 1 ? `Du ligger ${plats(L, me)}` : lika(L, me) ? 'Delad ledning' : 'Du leder'; };
  const lage = L => { const me = L.find(x => x.me), lead = och(L.filter(x => !x.me && x.rel === L[0].rel).map(x => kort(x.id))), nx = L.find(x => !x.me); return me.pl > 1 ? `${slag(me.rel - L[0].rel)} upp till ${lead}` : lead ? `samma slagtal som ${lead}` : `${slag(nx.rel - me.rel)} före ${och(L.filter(x => !x.me && x.rel === nx.rel).map(x => kort(x.id)))}`; };

  // ---------- Delar som används i kortet och i rutorna ----------
  // Ansiktet fyller rutan oavsett hatt: leta upp gubbens högsta punkt och beskär därifrån
  const vyer = new Map(), vy = L => { const key = JSON.stringify(L); if (vyer.has(key)) return vyer.get(key); const cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true }); cv.width = 44; cv.height = 80; g.translate(20, 137); Figur.draw(g, Figur.nar(L), Figur.pose(1.3)); const d = g.getImageData(0, 0, 44, 80).data; let y = 0; while (y < 79) { let n = 0; for (let x = 0; x < 44; x++) if (d[(y * 44 + x) * 4 + 3] > 90) n++; if (n > 1) break; y++; } const w = Math.max(31, Math.min(52, 81 - y)), v = [2 - w / 2, -57.5 - w, w]; vyer.set(key, v); return v; };
  const ansikte = (L, col, cls = '') => `<span class="tu-f ${cls}" style="--c:${col}"><img src="${Figur.pic(L, vy(L), 140)}" alt="" draggable="false"></span>`, face = (id, cls = '') => ansikte(utse(id), id === 'me' ? '#ff4b94' : ID[id].col, cls);
  const glad = L => { const cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = cv.height = 420; g.scale(420 / 106, 420 / 106); g.translate(48, 100); Figur.draw(g, L, { ...Figur.pose(1.3), up: 1 }); return cv.toDataURL(); }; // vinnaren med armarna i luften
  const rad = (L, txt) => `<div class="tu-r">${L.map((x, i) => `<div class="${x.me ? 'me' : ''}" style="--i:${i}">${face(x.id)}<em>${x.pl || i + 1}</em>${txt ? '' : `<b>${rel(x.rel)}</b>`}<span>${kort(x.id)}</span></div>`).join('')}</div>`; // sex ansikten i ordning
  const lista = (L, lead = L[0].rel) => `<div class="tu-t">${L.map((x, i) => `<div class="${x.me ? 'me' : ''}" style="--i:${L.length - i}"><b>${x.pl}</b>${face(x.id)}<u>${namn(x.id)}</u><small>${x.rel === lead ? '' : `${x.rel - lead} efter`}</small><strong>${rel(x.rel)}</strong></div>`).join('')}</div>`;
  const BYT = '<svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 6.800h12.200l-3-3L14 2l6.200 6.200L14 14.400l-1.800-1.800 3-3H3zM21 17.200H8.800l3 3L10 22l-6.200-6.200L10 9.600l1.800 1.800-3 3H21z"/></svg>';
  const konf = (n, d0 = 0, bak) => `<div class="tu-k ${bak ? 'bak' : ''}" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="--x:${((i * 61.8 + Math.random() * 9) % 100).toFixed(1)}%;--d:${(d0 + Math.random() * 1.6).toFixed(2)}s;--t:${(2.2 + Math.random() * 1.8).toFixed(2)}s;--s:${(Math.random() * 90 - 45).toFixed(0)}px;--c:${['#ffd33d', '#ff4b94', '#fff', '#49b8f2', '#6fd65f'][i % 5]}"></i>`).join('')}</div>`;
  // Stillbild av en bana. Varje bild ritas en gång och sparas, så att fliken går fort att rita om
  const bilder = new Map(), still = (cv, k) => {
    const W = cv && cv.offsetWidth, H = cv && cv.offsetHeight; if (!W || !H) return; const key = [k, mir(), W, H].join(); if (cv._k === key) return; cv._k = key; let b = bilder.get(key);
    if (b) { cv.width = b.width; cv.height = b.height; cv.getContext('2d').drawImage(b, 0, 0); return; }
    Banvy.still(cv, k, mir());
    b = document.createElement('canvas'); b.width = cv.width; b.height = cv.height; b.getContext('2d').drawImage(cv, 0, 0); if (bilder.size > 14) bilder.delete(bilder.keys().next().value); bilder.set(key, b);
  };
  const stills = x => { for (const cv of x.querySelectorAll('canvas[data-bild]')) still(cv, +cv.dataset.bild); };
  // En ruta med val: knappar med data-v ger svaret till then. Stängs rutan på annat sätt blir svaret tomt
  const ruta = (html, then, bind) => { let v = ''; ctx.show(html, x => { for (const b of x.querySelectorAll('[data-v]')) b.onclick = () => { v = b.dataset.v; ctx.close(); }; requestAnimationFrame(() => stills(x)); bind && bind(x); }, () => then && then(v)); };
  const huvud = (p, h) => `<div class="top"><div><p>${p}</p><h2>${h}</h2></div><button class="x" data-close type="button" aria-label="Stäng">✕</button></div>`;

  // En pausad runda försvinner när en ny börjar, så fråga först. Hör den till turneringen lämnar man den också
  const fri = f => {
    const s = ctx.s, x = s.rund, t = x.k !== undefined && x.tur; if (x.k === undefined || !t && x.h < 1 && !x.vn) return f();
    if (t && t.liga) { const l = ctx.lig(), m = l.mot; if (!l.pausad) { s.rund = {}; return f(); } return ruta(`<div class="col tu-q"><h2>Lämna matchen?</h2><p>Du är mitt i Gängligan mot ${m}, på hål ${x.h + 1} på ${ctx.locName(x.k)}. Börjar du något annat vinner ${m} på walkover.</p><button class="go wide" type="button" data-close>Spela klart först</button><button class="go alt wide" type="button" data-v="ny">Ge bort matchen</button></div>`, v => { if (v !== 'ny') return; l.wo(); f(); }); }
    ruta(`<div class="col tu-q"><h2>${t ? 'Lämna turneringen?' : 'Börja en ny runda?'}</h2><p>${t ? `Du är mitt i miniturneringen, på hål ${x.h + 1} på ${ctx.locName(x.k)}. Börjar du något annat är den slut.` : `Du har en pausad runda på ${ctx.K().plats(x)}, hål ${x.h + 1} av ${x.n}. ${x.vn ? 'Den är en av dina tre rundor den här veckan. Börjar du en ny är den förbrukad.' : 'Den försvinner om du börjar en ny.'}`}</p><button class="go wide" type="button" data-close>${t ? 'Spela klart först' : 'Behåll den'}</button><button class="go alt wide" type="button" data-v="ny">${t ? 'Lämna turneringen' : 'Börja ny runda'}</button></div>`, v => { if (v !== 'ny') return; if (t) s.tur = {}; s.rund = {}; ctx.save(); f(); });
  };

  // ---------- Lottningen ----------
  const PRIS = [null, { pots: 20, rar: 2, sek: 2700 }, { pots: 10, rar: 1, sek: 1200 }, { pots: 6, sek: 600 }, { pots: 2, sek: 300 }], LVL = w => w > 2 ? 4 : w ? 3 : 2; // rar: discens sällsynthet, sek: sekunder av lagets inkomst. LVL: motståndarnas nivå efter w vinster
  const evig = () => ctx.s.turw < 10 ? ` och allt +5\u00a0% för alltid` : '';
  const start = () => { if (T()) return resume(); if (top() < 1) return; fri(lotta); };
  const lotta = () => {
    const s = ctx.s, ks = par(), fem = falt(), sd = [0, 1].map(i => fro(G.dayKey(), s.turw, ks, i)), ms = 1 + Math.floor(Math.random() * 1e6), f = Kast.slump(ms), ord = IDS({ falt: fem }).map(id => [f(), id]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    ruta(`<div class="col tu-d">${huvud(sd.join() === sist ? 'Revansch på samma hål' : 'Miniturneringen', 'Lottningen')}
      <div class="tu-par">${ks.map((k, i) => `<div><canvas data-bild="${k}" aria-hidden="true"></canvas><small>Rond ${i + 1}</small><b>${ctx.locName(k)}</b><p>${DRAG[k]}</p></div>`).join('')}</div>
      <h3>Startordningen</h3>${rad(ord.map(id => ({ id, me: id === 'me' })), true)}
      <h3>Priserna</h3><div class="tu-p">${[`20 färgburkar, en sällsynt disc${evig()}`, '10 färgburkar och en ovanlig disc', '6 färgburkar'].map((x, i) => `<div>${SPR.trophy(i + 1)}<span>${x}</span></div>`).join('')}</div>
      <button class="go wide tung" type="button" data-v="go">Till första utkastet</button></div>`, v => { if (v !== 'go') return; s.turf = { k: dag(), ids: fem }; s.tur = { del: 1, ks, falt: fem, sd, ms, lvl: LVL(s.turw), ord, c: [], fika: '', mot: [], sp: [], ud: 1 }; s.rund = {}; s.steps++; ctx.save(); spela(); }, () => ctx.sfx('find'));
  };

  // ---------- Spela: ronden eller särspelshålet som står på tur ----------
  const sarfro = (t, i) => fro(t.ms, 'särspel', i), sarms = (t, i) => t.ms + 90001 + i * 7001; // varje särspelshål har eget frö, för hålet och för motståndarnas kast
  const spela = () => {
    const t = T(); if (!t) return; ctx.s.rund = {}; const d = t.del, i = t.sp.length, base = d === 2 ? Object.fromEntries(IDS(t).map(id => [id, res(t, 0, id)])) : {};
    ctx.play(d < 3 ? { k: t.ks[d - 1], n: 9, v: ver(t, t.ks[d - 1]), seed: t.sd[d - 1], tur: { del: d, namn: 'Miniturneringen', base, falt: IDS(t).slice(1), lvl: t.lvl, ms: t.ms + d * 5003, fika: d === 2 ? t.fika : '' } } : { k: t.ks[1], n: 1, v: ver(t, t.ks[1]), seed: sarfro(t, i), tur: { del: 3, namn: 'Särspel', base, lvl: t.lvl, ms: sarms(t, i), mot: [...t.mot] } });
  };
  const resume = () => { const t = T(); if (!t) return; if (pausad()) return ctx.K().resume(); fri(t.del === 1 ? spela : t.del === 2 ? () => paus() : () => sarspel()); };
  const lamna = () => { const K = ctx.K(); if (K.on) K.stop(); ctx.tab ? ctx.tab('duel') : ctx.redraw(); }; // tillbaka till fliken
  const gerUpp = () => ruta(`<div class="col tu-q"><h2>Ge upp?</h2><p>Då är turneringen slut för dig, utan priser. Nästa gång börjar den från rond 1.</p><button class="go wide" type="button" data-close>Spela vidare</button><button class="go alt wide" type="button" data-v="ja">Ge upp</button></div>`, v => { if (v !== 'ja') return; const s = ctx.s; if (s.rund.tur) s.rund = {}; s.tur = {}; s.steps++; ctx.save(); ctx.redraw(); });

  // ---------- En rond eller ett särspelshål är klart ----------
  const fyll = (R, m) => { const a = [...m.card]; while (a.length < R.holes.length) a.push(Rivaler.play(R, { ...m, card: a }, a.length).n); return a; }; // saknas något slag räknas det ut här
  const done = (R, r) => {
    const s = ctx.s, t = T(); if (!t || !R.tur || R.tur.del !== t.del) return lamna(); s.rund = {}; s.steps++; if (t.del === 3) return hal(t, R);
    const c = { par: R.holes.map(h => h.par), me: [...R.card] }; ALLA.forEach((q, i) => { if (IDS(t).includes(q.id)) c[q.id] = fyll(R, R.mates.find(m => m.id === q.id) || Rivaler.mate(q.id, t.lvl, t.ms + i * 997)); }); t.c[t.del - 1] = c;
    if (t.del === 1) { t.del = 2; ctx.save(); return paus(r); }
    const L = stand(t), lead = L.filter(x => x.rel === L[0].rel).map(x => x.id); if (lead.length < 2) return slut(t, lead, r); if (!lead.includes('me')) return slut(t, avgor(t, lead, 0), r, lead);
    t.del = 3; t.mot = lead.filter(id => id !== 'me'); t.sp = []; ctx.save(); sarspel(r);
  };
  const gav = r => { if (!r) return ''; const a = []; if (r.record && r.old !== undefined) a.push(SPR.icon('flag') + 'Nytt banrekord'); if (r.pots && !r.won.length) a.push(SPR.icon('pot') + '+' + r.pots); a.push(SPR.icon('chain') + `+${fmt(r.got)} ur potten`); return `<div class="tu-x pott">${a.map(x => `<span>${x}</span>`).join('')}</div>`; }; // det som ronden gav. Medaljerna har Runda redan visat

  // ---------- Pausen efter nio hål: ställningen och fikat ----------
  const fikor = t => G.fikaOf({ seed: t.sd[1], holes: [...Array(9), ...G.roundHoles(t.sd[1], t.ks[1], 9, ver(t, t.ks[1]))] });
  const paus = r => {
    const t = T(), L = stand(t), me = L.find(x => x.me), tre = fikor(t), k = t.ks[1]; if (!tre.some(x => x.id === t.fika)) t.fika = '';
    ruta(`<div class="col tu-d">${huvud(`Halvvägs. ${stor(lage(L))}.`, mitt(L))}
      ${lista(L)}${gav(r)}
      <div class="tu-n"><canvas data-bild="${k}" aria-hidden="true"></canvas><div><small>Rond 2</small><b>${ctx.locName(k)}</b><p>${DRAG[k]}</p></div></div>
      <div class="tu-fi" role="radiogroup" aria-label="Fika till rond 2">${tre.map(x => `<button type="button" role="radio" aria-checked="${x.id === t.fika}" data-ata="${x.id}">${SPR.food(x.id)}<b>${x.name}</b></button>`).join('')}</div><p class="tu-ft" aria-live="polite"></p>
      <button class="go wide tung" type="button" data-v="go"></button></div>`, v => { if (v === 'go') return spela(); lamna(); }, x => {
      const go = x.querySelector('[data-v=go]'), upd = () => { const f = tre.find(y => y.id === t.fika); go.disabled = !f; go.textContent = f ? `Till ${ctx.locName(k)}` : 'Välj fika först'; x.querySelector('.tu-ft').textContent = f ? f.text.replace(' på de nio sista hålen', ' i hela ronden').replace(' på de nio sista', ' i hela ronden') + '.' : 'Fikat gäller i rond 2.'; for (const b of x.querySelectorAll('[data-ata]')) b.setAttribute('aria-checked', b.dataset.ata === t.fika); };
      for (const b of x.querySelectorAll('[data-ata]')) b.onclick = () => { t.fika = b.dataset.ata; ctx.sfx('buy'); ctx.save(); upd(); }; upd(); ctx.sfx(me.pl < 3 ? 'up' : 'loc');
    });
  };

  // ---------- Särspelet: ett hål i taget tills någon är ensam bäst ----------
  const sarspel = r => {
    const t = T(), n = t.sp.length, nm = och(['du', ...t.mot.map(kort)]), sist = t.sp[n - 1], alla = ['me', ...t.mot], stod = stand(t)[0].rel;
    ruta(`<div class="col tu-d">${huvud(`${ctx.locName(t.ks[1])}, ${n ? `särspelshål ${n + 1}` : 'efter 18 hål'}`, n ? 'Lika igen' : 'Särspel')}
      <div class="tu-vs n${alla.length}">${alla.map((id, i) => `<div style="--c:${id === 'me' ? '#ff4b94' : ID[id].col}"><img class="${i ? 'vand' : ''}" src="${Figur.pic(utse(id), 'all', 420)}" alt=""><b>${kort(id)}</b></div>`).join('')}</div>
      ${n ? `<div class="tu-t sp">${alla.map(id => `<div class="${id === 'me' ? 'me' : ''}">${face(id)}<u>${namn(id)}</u>${t.sp.map(h => `<i>${h[id]}</i>`).join('')}<i class="nu"></i></div>`).join('')}</div>` : ''}
      <p>${n ? `${alla.length === 2 ? 'Båda' : 'Alla'} gjorde ${sist[alla[0]]} på hålet. ${n === 2 ? 'Är det lika en gång till avgör rond 2.' : 'Ett hål till.'}` : `${stor(nm)} slutade på ${rel(stod)}. Ni spelar ett hål i taget tills någon är ensam bäst.`}</p>${gav(r)}
      <button class="go wide tung" type="button" data-v="go">${n ? 'Nästa hål' : 'Till särspelet'}</button></div>`, v => { if (v === 'go') return spela(); lamna(); }, () => ctx.sfx('loc'));
  };
  const hal = (t, R) => { // ett särspelshål är spelat: de med minst slag går vidare
    const h = { me: R.card[0] }; for (const id of t.mot) h[id] = fyll(R, R.mates.find(m => m.id === id) || Rivaler.mate(id, t.lvl, sarms(t, t.sp.length)))[0]; const n = t.sp.push(h), lo = Math.min(...Object.values(h)), kvar = Object.keys(h).filter(id => h[id] === lo), med = ['me', ...t.mot];
    if (kvar.length < 2 || !kvar.includes('me')) return slut(t, avgor(t, kvar, n), null, med); if (n > 2) { const b = Math.min(...kvar.map(id => res(t, 1, id))); return slut(t, kvar.filter(id => res(t, 1, id) === b), null, med); } // efter tre hål avgör rond 2, annars delas segern
    t.mot = kvar.filter(id => id !== 'me'); ctx.save(); sarspel();
  };
  const avgor = (t, ids, i) => { for (const slutar = i + 12; ids.length > 1 && i < slutar; i++) { const holes = G.roundHoles(sarfro(t, i), t.ks[1], 1, ver(t, t.ks[1])), n = ids.map(id => Rivaler.play({ holes, h: 0, k: t.ks[1], card: [] }, Rivaler.mate(id, t.lvl, sarms(t, i) + ALLA.indexOf(ID[id]) * 997), 0).n), lo = Math.min(...n); ids = ids.filter((_, j) => n[j] === lo); } return ids.slice(0, 1); }; // särspel utan dig räknas ut direkt

  // ---------- Prisutdelningen ----------
  const give = (s, pl) => { // delar ut priset för placeringen och räknar upp statistiken
    const p = PRIS[Math.min(4, pl)], o = { pots: p.pots, got: G.earn(s, G.payUnit(s) * p.sek), sek: p.sek, disc: null, win: pl === 1, evig: pl === 1 && s.turw < 10 }; s.pots += p.pots; s.turn++; s.steps++; s.turb = s.turb ? Math.min(s.turb, pl) : pl; if (pl === 1) s.turw++;
    if (p.rar) { const r = p.rar > 1 && Math.random() < .3 ? 3 : p.rar, a = G.VANL.filter(d => d.rar === r); o.disc = G.giveDisc(s, a[Math.floor(Math.random() * a.length)]); s.seen.new_bag = 1; } return o;
  };
  const byte = o => [[SPR.icon('pot'), `${o.pots} färgburkar`], ...(o.disc ? [[ctx.look(o.disc.disc.id), `${o.disc.disc.name}, ${G.RAR[o.disc.disc.rar].name.toLowerCase()}${o.disc.isNew ? ' och ny i samlingen' : ''}`]] : []), [SPR.icon('chain'), `${fmt(o.got)} kedjor`], ...(o.evig ? [[SPR.icon('star'), `Allt ger 5\u00a0% mer för alltid`]] : [])];
  const slut = (t, win, r, med) => { // med: de som var med i särspelet
    const s = ctx.s, L = stand(t, win), me = L.find(x => x.me), won = me.pl === 1, o = give(s, me.pl), n = t.sp.length, tva = L.find(x => !x.me); s.tur = {}; sist = t.sd.join(); ctx.save(); let igen = false;
    const sub = won ? win.length > 1 ? `Du och ${och(win.filter(x => x !== 'me').map(kort))} delar på segern.` : n ? `Efter särspel mot ${och(med.filter(x => x !== 'me').map(kort))}.` : `${stor(slag(tva.rel - me.rel))} före ${och(L.filter(x => x.rel === tva.rel && !x.me).map(x => kort(x.id)))}.` : n ? `Du kom ${plats(L, me)} efter särspel.` : `Du kom ${plats(L, me)}, ${slag(me.rel - L[0].rel)} bakom.`;
    const pall = [L[1], L[0], L[2]], rest = L.slice(3), klass = x => 'p' + Math.min(3, x.pl);
    ruta(`${won ? konf(80, 1.5, 1) + konf(16, 1.7) : ''}<div class="col tu-d tu-s"><h2 class="sen">${won ? win.length > 1 ? 'Delad seger!' : 'Du vann!' : och(win.map(kort)) + ' vann'}</h2>
      <div class="tu-pall">${pall.map((x, i) => `<div class="${klass(x)} s${i}"><img class="${i === 2 ? 'vand' : ''} ${x.pl === 1 ? 'glad' : ''}" src="${x.pl === 1 ? glad(utse(x.id)) : Figur.pic(utse(x.id), 'all', 420)}" alt=""><i>${x.pl}</i></div>`).join('')}</div>
      <div class="tu-pn">${pall.map(x => `<div class="${x.me ? 'me' : ''}"><b>${namn(x.id).replace('sd', 's\u00add')}</b><strong>${rel(x.rel)}</strong></div>`).join('')}</div>
      <p class="sen"><b>${sub}</b></p>${lista(rest, L[0].rel)}
      <div class="facts sen">${t.ks.map((k, d) => `<span><b>${rel(me.r[d])}</b>${ctx.locName(k)}</span>`).join('')}<span class="tot"><b>${rel(me.rel)}</b>Totalt</span></div>
      ${won ? '' : `<div class="tu-x sen"><span>${SPR.icon('pot')}+${o.pots}</span>${o.disc ? `<span>${ctx.look(o.disc.disc.id)}${o.disc.disc.name}</span>` : ''}<span>${SPR.icon('chain')}+${fmt(o.got)}</span></div>`}
      ${won ? '<button class="go wide tung" type="button" data-close>Ta emot pokalen</button>' : '<div class="tu-2"><button class="go alt" type="button" data-close>Klar</button><button class="go tung" type="button" data-v="igen">Revansch</button></div>'}</div>`, v => { igen = v === 'igen'; if (!won) { lamna(); if (igen) start(); } }, () => { for (const [f, ms] of [['good', 500], ['good', 950], [won ? 'ace' : 'up', 1550]]) setTimeout(() => ctx.sfx(f), ms); if (won && ctx.buzz) setTimeout(() => ctx.buzz([30, 80, 30, 80, 200]), 1550); });
    if (won) ruta(`${konf(60, 0, 1)}${konf(10)}<div class="col tu-d tu-v"><p>${s.turw === 1 ? 'Din första vinst' : `Vinst nummer ${s.turw}`}</p><h2>Miniturneringen</h2><div class="tu-po">${SPR.trophy(1)}</div><div class="loot">${byte(o).map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>${LVL(s.turw) > t.lvl ? '<p>Nästa gång spelar de vassare.</p>' : ''}<button class="go wide tung" type="button" data-close>Ta emot</button></div>`, () => { lamna(); }, () => { ctx.sfx('loc'); });
  };

  // ---------- Kortet i fliken ----------
  const html = () => {
    const s = ctx.s, t = T(); if (!t && top() < 1) return `<div class="row lock"><div class="pic">${SPR.icon('cup')}</div><div><h3>Miniturneringen</h3><p>Den spelas på två banor. Nå ${ctx.locName(1)} så öppnar den.</p></div></div>`;
    const ks = t ? t.ks : par(), x = t && pausad(), d = t ? t.del : 0, L = t && nu(), grupp = Rivaler.grupp(falt());
    const skylt = i => { const klar = t && t.c[i]; return `<div class="tu-sk s${i} ${klar ? 'klar' : ''}"><small>Rond ${i + 1}${klar ? ' är klar' : ''}</small><b>${ctx.locName(ks[i])}</b>${klar ? `<strong>${rel(res(t, i, 'me'))}</strong>` : ''}</div>`; };
    const ny = nyss; nyss = 0; const bild = `<div class="tu-a ${t ? 'pa' : ''} ${mir() ? 'mir' : ''} ${ny ? 'ny' : ''}">${ks.map((q, i) => `<canvas class="b${i}" data-bild="${q}" aria-hidden="true"></canvas>`).join('')}${skylt(0)}${skylt(1)}${t ? '' : `<div class="tu-g">${grupp.map(id => `<img src="${Figur.pic(ID[id].look, [-30, -104, 62], 260)}" alt="${ID[id].name}" draggable="false">`).join('')}</div>`}</div>`;
    if (t) return `<section class="tu">${bild}${rad(L)}<div class="tu-b"><div class="tu-h"><h2>Miniturneringen</h2><button class="tu-l" type="button" data-tur="upp">Ge upp</button></div><p>${d === 3 ? `Särspel mot ${och(t.mot.map(kort))}, ett hål i taget.` : t.c.length || x && x.card.length ? `${mitt(L)}, ${lage(L)}.` : 'Alla står på noll.'}</p><button class="go tung" type="button" data-tur="on">${x ? d === 3 ? 'Fortsätt särspelet' : `Fortsätt på hål ${x.h + 1}` : d === 3 ? 'Spela särspelet' : d === 2 && !t.fika ? 'Fika och spela rond 2' : `Spela rond ${d}`}</button></div></section>`;
    const fakta = s.turn ? [[nr(s.turb), 'bästa placering'], [(s.turw ? SPR.trophy(1) : '') + s.turw, s.turw === 1 ? 'vinst' : 'vinster'], [`+${Math.min(10, s.turw) * 5}\u00a0%`, 'på allt']] : [['20', 'färgburkar'], ['1', 'sällsynt disc'], ['+5\u00a0%', 'på allt']];
    return `<section class="tu">${bild}<div class="tu-b"><div class="tu-h"><h2>Miniturneringen</h2>${top() > 1 ? `<button class="tu-l" type="button" data-tur="byt">${BYT}Byt banor</button>` : ''}</div><p>18 hål mot fem ur gänget. Lägst slagtal vinner.</p><button class="go tung" type="button" data-tur="start">Starta turneringen</button>${s.turn ? '' : '<small>Vinnaren får</small>'}<div class="facts">${fakta.map(([a, b]) => `<span><b>${a}</b>${b}</span>`).join('')}</div></div></section>`;
  };
  const sig = () => { const s = ctx.s, x = s.rund; return JSON.stringify([s.tur, s.turf, s.turn, s.turw, s.turb, val, G.dayKey(), x.tur ? [x.k, x.h, x.st] : 0]); };
  const paint = () => { const e = document.querySelector('.tu'); if (e && e.offsetWidth) stills(e); };
  document.addEventListener('click', e => { const b = e.target.closest('[data-tur]'); if (!b) return; const v = b.dataset.tur; v === 'start' ? start() : v === 'byt' ? byt() : v === 'on' ? resume() : gerUpp(); });
  return { html, sig, paint, start, resume, done, give, fri, still, drag: k => DRAG[k], face, ansikte, par, konf, glad, get on() { return !!T(); } };
};
