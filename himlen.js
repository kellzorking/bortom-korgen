// Stjärnhimlen: det man köper för stjärnstoft, prövningarna, stjärnfallen och autopiloten. Reglerna står i logic.js under Stjärnhimlen och Prövningarna
const Himlen = ctx => {
  'use strict';
  const $ = id => document.getElementById(id), { GRENAR, MITT, LANK, DUST, DUSTS, PROV, PROVA, PROVP, fmt } = G, OO = Infinity, komma = x => String(Math.round(x * 100) / 100).replace('.', ','), NB = '\u00a0', calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, antal = (n, a, b) => `${fmt(n)}${NB}${n === 1 ? a : b}`;

  // ---------- Trädet i bild. x 1–4 och y i steg från mitten, ett steg är STEG bildpunkter ----------
  const STEG = 92, HOJD = 10.150, X = x => (x - .5) * 25, Y = y => (y + HOJD) * STEG, glans = 'M0-10.500Q1.300-1.300 10.500 0 1.300 1.300 0 10.500-1.300 1.300-10.500 0-1.300-1.300 0-10.500z';
  const FIGUR = { // figurerna som skymtar bakom grenarna: discen, pokalen, hunden Disco och kronan, och korgen i mitten
    arm: 'M30 108Q58 46 150 44Q242 46 270 108Q244 172 150 174Q56 172 30 108zM30 108Q84 140 150 140T270 108M92 84Q150 62 208 84', lag: 'M39 76l57 44 54-56 54 56 57-44-31 98H70zM66 178h168',
    skog: 'M36 46q10 34 44 34h84q22-4 26-34 4-16 24-14 22-6 40 10l18 8q0 14-20 16h-16q-8 30-28 38v56h-16v-42h-84v42h-16v-54Q50 96 28 52zM226 34q-18 6-8 34', tid: 'M80 44h140q0 70-50 84v28h28v16h-96v-16h28v-28Q80 114 80 44zM80 58H46q0 42 46 46M220 58h34q0 42-46 46',
    mitt: 'M76 30h148v11H76zM84 41Q120 88 138 130M112 41Q134 86 144 130M216 41Q180 88 162 130M188 41Q166 86 156 130M80 130h140l-14 36H94zM150 14v176' };
  const prickar = (n, b, h) => { let o = '', r = 91; const v = () => (r = r * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) o += `<circle cx="${(v() * b).toFixed(1)}" cy="${(v() * h).toFixed(1)}" r="${(.5 + v()).toFixed(2)}" opacity="${(.2 + v() * .5).toFixed(2)}"/>`; return o; };
  const mini = (s, alla) => { const x = p => 170 + p.y * 17.500, y = p => p.x * 20 - 2, on = id => alla || G.dust(s, id) > 0; return `<svg class="hi-mini" viewBox="0 0 340 96" aria-hidden="true"><g fill="#fff">${prickar(40, 340, 96)}</g><g class="hi-l">${LANK.map(([a, b]) => { const p = DUSTS[a], q = DUSTS[b]; return `<path d="M${x(p).toFixed(1)} ${y(p)}L${x(q).toFixed(1)} ${y(q)}" class="${on(a) && on(b) ? 'tand' : ''}"/>`; }).join('')}</g>${DUST.map(p => `<path class="hi-m${on(p.id) ? ' on' : ''}" d="${glans}" transform="translate(${x(p).toFixed(1)} ${y(p)}) scale(${p.mot || p.max === OO ? .72 : .54})"/>`).join('')}</svg>`; };

  // ---------- Vad en nivå är värd: står under stjärnan som är vald ----------
  const pc = n => `${n}${NB}%`, ggr = x => `×${x < 100 ? komma(x) : fmt(x)}`, VERKAN = {
    fold: n => `laget ${ggr(3 ** n)}`, mag: n => `gult ${ggr(1.2 ** n)}`, pol: n => `allt ${ggr(2 ** n)}`,
    jarn: n => `dina kast ${ggr(1.5 ** n)}`, eko: n => `${pc(25 * n)} chans`, radd: n => `${pc(40 * n)} chans`, svit: n => `+${n} steg`, prec: n => `perfekta kast ${ggr(1 + .25 * n)}`, ace: n => `chansen ${ggr(1 + .5 * n)}`, varm: n => `${pc(2 * n)} per steg`, ess: n => `en ace ${ggr(1 + .5 * n)}`, lang: n => `dina kast ${ggr(1 + .01 * n * ctx.s.kast)}`, evA: n => `dina kast ${ggr(1.5 ** n)}`,
    folk: n => `laget ${ggr(1 + .01 * n * G.dubblingar(ctx.s))}`, bank: n => `${10 * n} av varje`, kapt: n => ggr(1 + n), rea: n => `priserna ${fmt(10 ** n)} gånger lägre`, sprid: n => `laget ${ggr(1 + .1 * n * G.sorter(ctx.s))}`, vila: n => `laget ${ggr(1.5 ** n)}`, hus: n => `laget ${ggr(1 + .02 * n * G.perk(ctx.s, 'house'))}`, utb: n => `${pc(15 * n)} mer`, evL: n => `laget ${ggr(1.4 ** n)}`,
    vindt: n => `medvinden ${ggr(1 + .4 * n)} så länge`, bris: n => `allt ${ggr(1 + .5 * n)}`, nos: n => `${pc(50 * n)} oftare`, skatt: n => `väskorna ${ggr(3 ** n)}`, regn: n => `${pc(25 * n)} chans`, saml: n => `allt ${ggr(1 + .005 * n * G.nDiscs(ctx.s))}`, evS: n => `medvinden ${ggr(1.3 ** n)}`,
    riv: n => `allt ${ggr(2 ** n)}`, vana: n => `${5 * n} nivåer lägre mål`, pok: n => `${pc(25 * n)} fler`, extra: n => `+${2 * n} per hopp`, morg: n => `${10 * n} nivåer`, kik: n => `${pc(25 * n)} mer`, uth: n => `upp till ${ggr(1 + n)}`, genv: n => `hoppet vid ${G.jumpAt(ctx.s) + G.dust(ctx.s, 'genv') - n}`, arv: n => `${pc(5 * n)} följer med`, evT: n => `${pc(10 * n)} fler`,
  };

  // ---------- Kortet i fliken Säsong ----------
  let vald = '', nyss = [], allaP = false, rull = null, bandT = 0;
  const kan = (s, p) => G.nas(s, p) && G.dust(s, p.id) < p.max, rad = (s, p) => kan(s, p) && p.cost(G.dust(s, p.id)) <= s.dust;
  const html = () => {
    const s = ctx.s; if (!s.side) return ''; const t = G.tanda(s), k = 10 - t % 10, n = DUST.filter(p => rad(s, p)).length, om = G.farOm(s);
    return `<div class="bar"><h2>Stjärnhimlen</h2><span id="s-dust"></span></div><div class="hi">${mini(s)}<p class="hi-m2">${t} av ${G.FLEST} stjärnor tända. ${t + k <= G.FLEST ? `${k === 1 ? 'En' : k} till, så ger allt ×${G.TIOX}.` : t < G.FLEST ? `${G.FLEST - t} kvar.` : 'Hela himlen lyser.'}</p><button class="go wide" type="button" data-hio>${n ? `Välj bland ${antal(n, 'stjärna', 'stjärnor')}` : 'Se trädet'}</button></div>${om ? '<button class="go alt wide" type="button" data-hiom>Börja om trädet</button>' : ''}` + provHtml(s);
  };
  const sig = () => { const s = ctx.s; return JSON.stringify([s.dusts, s.him.p, s.him.nu, s.him.o, s.dust, allaP]); };
  const skriv = (e, t) => { if (e && e.textContent !== t) e.textContent = t; };
  const paint = () => { const s = ctx.s; skriv($('s-dust'), antal(s.dust, 'stjärnstoft', 'stjärnstoft')); const q = $('hi-pk'); if (q && s.him.nu) { q.style.setProperty('--p', Math.min(1, s.kast / G.provMal(s)).toFixed(3)); skriv($('hi-pt'), `Kastkraft ${s.kast} av ${G.provMal(s)}`); } };

  // ---------- Hela trädet ----------
  const valj = s => { if (!DUSTS[vald]) { const a = DUST.filter(p => kan(s, p)).sort((x, y) => x.cost(G.dust(s, x.id)) - y.cost(G.dust(s, y.id))); vald = DUSTS[s.him.m] && G.dust(s, s.him.m) < DUSTS[s.him.m].max ? s.him.m : a.length ? a[0].id : 'mem'; } return DUSTS[vald]; };
  const stjarna = (s, p, v) => { const n = G.dust(s, p.id), nas = G.nas(s, p), last = !n && G.last(s, p); return `<button type="button" class="hi-s${n ? ' on' : nas ? ' nas' : ''}${n >= p.max ? ' full' : ''}${last ? ' last' : ''}${p.mot ? ' stor' : ''}${p.max === OO ? ' ev' : ''}${p.x === 4 ? ' v' : ''}${rad(s, p) ? ' rad' : ''}${v.includes(p.id) ? ' vag' : ''}${nyss.includes(p.id) ? ' ny' : ''}" data-hi="${p.id}" aria-pressed="${vald === p.id}" style="left:${X(p.x)}%;top:${Y(p.y).toFixed(0)}px"><svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="${glans}"/></svg><b>${p.name}</b>${p.max > 1 && (n || p.max !== OO) ? `<em>${p.max === OO ? n : `${n}/${p.max}`}</em>` : ''}</button>`; };
  const karta = (s, v) => { const h = Y(HOJD), on = id => G.dust(s, id) > 0, pv = new Set(v), ny = p => `${(X(p.x) * 4).toFixed(0)} ${Y(p.y).toFixed(0)}`; return `<svg class="hi-t" viewBox="0 0 400 ${h}" preserveAspectRatio="none" aria-hidden="true"><g class="hi-l">${LANK.map(([a, b]) => `<path vector-effect="non-scaling-stroke" d="M${ny(DUSTS[a])}L${ny(DUSTS[b])}" class="${on(a) && on(b) ? 'tand' : pv.has(b) && (pv.has(a) || on(a)) || pv.has(a) && on(b) ? 'vag' : ''}"/>`).join('')}</g></svg>${GRENAR.map(g => `<svg class="hi-f" viewBox="0 0 300 200" aria-hidden="true" style="left:${X(g.x + .5)}%;top:${Y(g.y * 5.600)}px"><path d="${FIGUR[g.id]}"/></svg><h3 class="hi-g g-${g.id}" style="left:${X(g.x + .5)}%;top:${Y(g.y > 0 ? 1.700 : -1.620)}px">${g.name}</h3><span class="hi-e" style="left:${X(g.x + .5)}%;top:${Y(g.y * 8.300)}px">eller</span>`).join('')}<svg class="hi-f" viewBox="0 0 300 200" aria-hidden="true" style="left:50%;top:${Y(0)}px"><path d="${FIGUR.mitt}"/></svg>${DUST.map(p => stjarna(s, p, v)).join('')}`; };
  const panel = (s, p, v) => {
    const n = G.dust(s, p.id), full = n >= p.max, nas = G.nas(s, p), V = VERKAN[p.id], tog = { pilot: 'ap', tavla: 'tk' }[p.id], pris = full ? 0 : nas ? p.cost(n) : v.length ? G.vagPris(s, v) : 0, rd = pris && pris <= s.dust, g = GRENAR.find(x => x.id === p.gren);
    const not = G.last(s, p) && !n ? `Du har valt ${DUSTS[p.mot].name}. Vill du byta kan du börja om trädet.` : p.mot && !n ? `Du kan bara ha en av ${p.name} och ${DUSTS[p.mot].name}.` : p.id === 'pol' && !nas ? `Nås när ${G.POLKRAV} stjärnor är tända. Du har ${G.tanda(s)}.` : !nas && !v.length && g ? `Tänd ${g.st[12].name} eller ${g.st[13].name} först.` : '';
    const vag = !nas && v.length ? `<p class="hi-v">Vägen dit: <b>${antal(v.length, 'stjärna', 'stjärnor')}</b></p>` : '', verk = V ? `<p class="hi-v">${n ? `Nu: <b>${V(n)}</b>` : ''}${full ? '' : `${n ? '. Nästa' : 'Ger'}: <b>${V(n + 1)}</b>`}</p>` : '';
    return `<div><h3>${p.name}</h3><p>${p.text}.</p>${verk}${vag}${not ? `<p class="hi-not">${not}</p>` : ''}</div>${full ? tog ? `<button class="buy ${s.him[tog] ? 'can' : ''}" type="button" data-hit="${tog}" aria-pressed="${!!s.him[tog]}"><span>${s.him[tog] ? 'På' : 'Av'}</span></button>` : '<div class="buy done"><span>Tänd</span></div>' : pris ? `<button class="buy ${rd ? 'can' : ''}" type="button" data-hik="${p.id}" ${rd ? '' : 'disabled'} style="--f:${Math.min(1, s.dust / pris).toFixed(3)}"><span>${nas ? n ? 'Nästa nivå' : 'Tänd' : 'Tänd vägen'}</span><span>${fmt(pris)} stoft</span></button>` : '<div class="buy done"><span>Låst</span></div>'}`;
  };
  const rita = () => { // ritar om trädet i den öppna rutan
    const e = $('hi-k'), s = ctx.s; if (!e) return; const p = valj(s), nas = G.nas(s, p), v = nas ? [] : G.vagen(s, p.id) || [], fokus = e.contains(document.activeElement) && document.activeElement.dataset.hi; e.firstElementChild.innerHTML = karta(s, v); $('hi-d').innerHTML = panel(s, p, v); skriv($('hi-n'), `${fmt(s.dust)}${NB}stoft`); nyss = [];
    for (const b of document.querySelectorAll('.hi-nav [data-hig]')) { const g = GRENAR.find(x => x.id === b.dataset.hig); skriv(b.lastElementChild, `${G.grenN(s, g)}/${g.st.length}`); }
    if (fokus) { const b = e.querySelector(`[data-hi="${fokus}"]`); if (b) b.focus({ preventScroll: true }); }
  };
  const band = t => { const b = $('hi-band'); if (!b) return; b.textContent = t; b.classList.remove('visa'); void b.offsetWidth; b.classList.add('visa'); clearTimeout(bandT); bandT = setTimeout(() => b.classList.remove('visa'), 3200); };
  const oppna = () => { const s = ctx.s; if (!s.side) return; valj(s); ctx.show(`<div class="hit"><div class="hit-h"><h2>Stjärnhimlen</h2><span id="hi-n"></span><button class="x" data-close type="button" aria-label="Stäng">✕</button></div><div class="hi-nav">${GRENAR.map(g => `<button type="button" class="g-${g.id}" data-hig="${g.id}"><b>${g.name}</b><small></small></button>`).join('')}</div><div class="hit-k" id="hi-k"><div style="height:${Y(HOJD)}px"></div></div><div id="hi-band" role="status"></div><div class="hi-d" id="hi-d"></div></div>`, x => { rita(); const k = $('hi-k'), ner = () => { k.scrollTop = rull === null ? Y(0) - k.clientHeight / 2 : rull; }; ner(); requestAnimationFrame(ner); $('hi-k').addEventListener('scroll', () => { rull = $('hi-k') ? $('hi-k').scrollTop : rull; }, { passive: true }); }, () => { ctx.save(); ctx.redraw(); }); };
  const kop = id => {
    const s = ctx.s, fore = G.kraft(s), t0 = G.tior(s), pol0 = G.nas(s, G.POL), p = DUSTS[id], forst = !G.dust(s, id); let v; if (G.nas(s, p)) { if (!G.buyDust(s, id)) return; v = [id]; } else { v = G.buyVag(s, id); if (!v) return; } nyss = v; if (G.dust(s, id) >= p.max && !{ pilot: 1, tavla: 1 }[id]) { const a = G.GRANN[id].map(x => DUSTS[x]).filter(q => kan(s, q) && !G.dust(s, q.id)).sort((x, y) => x.cost(0) - y.cost(0))[0]; if (a) { vald = a.id; s.him.m = vald; } } if (v.includes('fall')) s.him.n = Math.min(s.him.n, 12);
    const x = G.kraft(s) / fore, t1 = G.tior(s); ctx.sfx(t1 > t0 ? 'ace' : forst ? 'find' : 'up'); ctx.buzz(t1 > t0 ? [40, 60, 160] : forst ? [20, 40, 40] : 12); rita(); const e = document.querySelector(`#hi-k [data-hi="${id}"]`); if (e && x > 1.005 && x < 1e6) { const u = document.createElement('u'); u.textContent = `×${x < 10 ? komma(x) : fmt(x)}`; e.append(u); }
    if (t1 > t0) band(`${t1 * 10} stjärnor tända! Allt ger ×${G.TIOX}`); else if (!pol0 && G.nas(s, G.POL)) band('Polstjärnan går att nå nu'); else if (v.length > 1) band(`${v.length} stjärnor tända`);
  };
  const omDlg = () => { const s = ctx.s; if (!G.farOm(s)) return; ctx.show(`<div class="col"><h2>Börja om trädet?</h2><p>Alla stjärnor släcks och du får tillbaka <b>${fmt(G.lagt(s))} stjärnstoft</b> att välja en ny väg för.</p><p>Det går att göra en gång i varje värld.</p><button class="go wide" type="button" id="hi-om">Börja om</button><button class="go alt wide" data-close type="button">Behåll trädet</button></div>`, x => { x.querySelector('#hi-om').onclick = () => { G.omTrad(ctx.s); vald = ''; rull = null; ctx.close(); ctx.sfx('warp'); ctx.save(); ctx.redraw(); oppna(); }; }); };

  // ---------- Prövningarna ----------
  const mal = (s, id) => G.fmtLen(G.lengthAt(G.provMal(s, id))), nivaer = n => `<i class="hi-3" role="img" aria-label="${n} av ${PROVP.length} nivåer klara">${PROVP.map((_, i) => i).map(i => `<u class="${i < n ? 'on' : ''}"></u>`).join('')}</i>`;
  const provHtml = s => {
    if (!G.provOppen(s)) return ''; const syns = G.provSyns(s), klara = PROV.filter(p => G.provN(s, p.id) >= PROVP.length), kvar = syns.filter(p => G.provN(s, p.id) < PROVP.length && p.id !== s.him.nu).sort((a, b) => G.provN(s, a.id) - G.provN(s, b.id)), nu = PROVA[s.him.nu], visa = allaP ? kvar : kvar.slice(0, 2);
    return `<div class="bar"><h2>Prövningar</h2><span>${G.provSum(s)} av ${PROV.length * PROVP.length} klara</span></div>${nu ? `<div class="hi-nu"><p>Prövning, nivå ${G.provN(s, nu.id) + 1} av ${PROVP.length}</p><h3>${nu.name}</h3><p>${nu.regel}.</p><div class="matare" id="hi-pk"><i></i></div><p id="hi-pt"></p><button class="go alt" type="button" data-hip="${nu.id}">Visa prövningen</button></div>` : visa.map(p => { const n = G.provN(s, p.id); return `<div class="row hi-p"><div class="pic hot">${SPR.icon('cup')}</div><div><h3>${p.name}</h3><p>${p.regel}.</p>${nivaer(n)}</div><button class="buy can" type="button" data-hip="${p.id}"><span>Prova</span><span>+${G.stoftFor(s, PROVP[n])} stoft</span></button></div>`; }).join('')}${!nu && kvar.length > 2 ? `<button class="go alt wide" type="button" data-hia>${allaP ? 'Visa färre' : `Visa ${kvar.length - 2} till`}</button>` : ''}${klara.length ? `<div class="chips">${klara.map(p => `<span>${p.name}: klar</span>`).join('')}</div>` : ''}`;
  };
  const provDlg = id => {
    const s = ctx.s, p = PROVA[id]; if (!p) return; const pagar = s.him.nu === id, n = G.provN(s, id), g = G.pokGain(s);
    ctx.show(`<div class="col hi-pd"><p>Prövning, nivå ${n + 1} av ${PROVP.length}</p><h2 tabindex="-1" autofocus>${p.name}</h2><div class="regler"><p><b>Regeln</b> ${p.regel}.</p><p><b>Målet</b> Nå kastkraft ${G.provMal(s, id)}, alltså ${mal(s, id)}.${pagar ? ` Du har ${s.kast}.` : ''}</p><p><b>Belöningen</b> ${G.stoftFor(s, PROVP[n])} stjärnstoft. ${p.far}, för alltid.</p></div>${pagar ? '<button class="go wide" data-close type="button">Kasta vidare</button><button class="go alt wide" type="button" id="hi-av">Avbryt prövningen</button><p class="note">Avbryter du börjar en ny vanlig säsong.</p>' : `<p>${g > 0 ? `Säsongen avslutas och du får ${antal(g, 'pokal', 'pokaler')}.` : 'Säsongen börjar om.'}</p><p>Prövningen spelas i den första världen, utan pokaler och klubbhus. Stjärnorna du har tänt avgör hur långt du kommer.</p><button class="go wide" type="button" id="hi-ja">Börja</button><button class="go alt wide" data-close type="button">Inte än</button>`}</div>`, x => {
      const ja = x.querySelector('#hi-ja'), av = x.querySelector('#hi-av');
      if (ja) ja.onclick = () => { if (!G.provStart(ctx.s, id)) { ctx.close(); return; } ctx.close(); ctx.sfx('warp'); ctx.buzz([40, 60, 120]); ctx.nystart(); ctx.tab('team'); ctx.toast(`${p.name} har börjat`, SPR.icon('cup')); };
      if (av) av.onclick = () => { G.provAvbryt(ctx.s); ctx.close(); ctx.nystart(); };
    });
  };
  const klarat = r => { const s = ctx.s, p = PROVA[r.id]; ctx.nystart(); ctx.sfx('ace'); ctx.buzz([40, 60, 200]); ctx.show(`<div class="col hi-fest"><p>Prövningen är klarad, nivå ${r.n} av ${PROVP.length}</p><h2>${p.name}</h2>${SPR.trophy(1)}<div class="big">+${antal(r.stoft, 'stjärnstoft', 'stjärnstoft')}</div><p><b>${p.far}, för alltid.</b></p><p>En ny säsong börjar nu, med vanliga regler.</p><button class="go wide" data-close type="button">Vidare</button></div>`); };

  // ---------- Stjärnfall över banan ----------
  let faller = null; const bort = () => { if (faller) { clearTimeout(faller._t); faller.remove(); faller = null; } };
  const fall = () => { if (faller) return; const e = document.createElement('button'); e.id = 'fall'; e.type = 'button'; e.setAttribute('aria-label', 'Fånga stjärnfallet'); e.innerHTML = `<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="${glans}"/></svg>`; e.style.setProperty('--x', 48 + Math.random() * 40 + '%'); e.onclick = () => { const b = e.getBoundingClientRect(), h = $('stage').getBoundingClientRect(), n = G.taFall(ctx.s); bort(); ctx.sfx('find'); ctx.buzz([15, 30, 30]); Scene.burst((b.left + 24 - h.left) / h.width, (b.top + 24 - h.top) / h.height, 26, ['#fff', '#ffd33d', '#c9b6ff']); ctx.toast(n ? `Du fångade en stjärna: +${n} stjärnstoft` : 'Du fångade en stjärna. Lite till, så blir det ett helt stoft', SPR.icon('dust')); ctx.redraw(); }; $('stage').insertBefore(e, $('toasts')); faller = e; e._t = setTimeout(bort, calm() ? 9000 : 7500); };

  // ---------- En gång i sekunden, när inget annat pågår ----------
  const puls = dt => {
    const s = ctx.s, r = G.provKoll(s); if (r) { klarat(r); return; }
    if (G.dust(s, 'fall')) { s.him.n -= dt; if (s.him.n <= 0) { s.him.n = G.fallGap(s); fall(); } }
    if (G.dust(s, 'pilot') && s.him.ap && !s.him.nu && s.sakt > 120 && G.seasonOpen(s) && s.kast < G.jumpAt(s) - 5 && G.pokX(s) >= G.BRA) { const g = G.pokGain(s), n = s.seasons + 1; if (G.newSeason(s)) { ctx.sfx('up'); ctx.nystart(); ctx.toast(`Autopiloten avslutade säsong ${n}: +${antal(g, 'pokal', 'pokaler')}${s.sist.stoft ? ` och ${s.sist.stoft} stoft` : ''}`, SPR.trophy(1)); } }
  };
  const mata = () => { const s = ctx.s; return s.side > 0 && DUST.some(p => rad(s, p)); };

  // ---------- Nytt i utgåva 16 ----------
  const nyhet = efter => {
    const s = ctx.s, g = s.him.g || 0; let go = false; delete s.him.g; ctx.save();
    ctx.show(`<div class="col hi-fest"><h2 tabindex="-1" autofocus>Stjärnhimlen</h2><div class="hi">${mini(s)}</div><p><b>Stjärnstoftet har blivit ett helt träd, med ${DUST.length} stjärnor.</b> Du väljer själv väg: Armen, Laget, Skogen eller Tiden.</p><p>Allt du redan har köpt lyser i mitten. Prövningar är också nytt, och de ligger under Säsong.</p>${g ? `<p>Hoppen ger mer nu. För dem du redan har gjort får du <b>${g} stjärnstoft</b>.</p>` : ''}<button class="go wide" type="button" id="see">Välj väg</button></div>`, x => { x.querySelector('#see').onclick = () => { go = true; ctx.close(); }; }, () => { if (go) visa(); else if (efter) efter(); });
  };
  const visa = () => { ctx.tab('season'); oppna(); };

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-hi],[data-hig],[data-hik],[data-hio],[data-hiom],[data-hit],[data-hip],[data-hia]'); if (!b) return; const s = ctx.s, d = b.dataset;
    if (d.hi) { vald = d.hi; if (G.dust(s, vald) < DUSTS[vald].max) s.him.m = vald; ctx.sfx('good'); rita(); }
    else if (d.hig) { const g = GRENAR.find(x => x.id === d.hig), k = $('hi-k'); ctx.sfx('good'); k.scrollTo({ top: g.y < 0 ? Y(-1.300) - k.clientHeight : Y(1.300), behavior: calm() ? 'auto' : 'smooth' }); }
    else if (d.hik) kop(d.hik); else if ('hio' in d) { ctx.sfx('loc'); oppna(); } else if ('hiom' in d) omDlg();
    else if (d.hit) { s.him[d.hit] = s.him[d.hit] ? 0 : 1; s.steps++; ctx.sfx('good'); rita(); } else if (d.hip) provDlg(d.hip); else if ('hia' in d) { allaP = !allaP; ctx.redraw(); }
  });

  return { html, sig, paint, puls, fall, bort, mata, nyhet, visa, provDlg };
};
