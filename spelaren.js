// Bortom korgen – fliken Spelaren: gubben med statistik, garderoben, hela stassar, prestationer och utseende.
const Spelaren = ctx => {
  const $ = id => document.getElementById(id), esc = x => String(x).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), { fmt, fmtLen, fmtT } = G;
  let view = 'kl', part = 'h', sel = '', thr = -9;
  const look = () => G.lookOf(ctx.s), img = (src, cls = '') => `<img src="${src}" alt="" class="${cls}" draggable="false">`, thumb = p => img(Figur.item({ ...ctx.s.me, fit: {} }, p.slot, p.id));
  const soft = x => x.replace(/(lapps|nell|tions|turnerings|blomster|peller|vikinga|hawaii|kanin|gummi|plast|skydds|snickar|mjukis|pyjamas|spegel|hörsel|sim|sol|guld|skogs|fiskar|varsel|gympa|löpar|kunga|folie|tomte|luse|kräft|ledar|golf|kaffe|cylinder|forehand|mästar|lager|kamo|boss)(?=[a-zåäö]{4})/i, '$1\u00ad'); // här får långa ord delas
  const from = p => p.shop >= 0 ? `${p.name} från ${G.SHOPS[p.shop].name}` : p.name;
  const gives = p => p.shop >= 0 ? `+${G.PART[p.slot].pct[p.shop]}\u00a0% ${G.PART[p.slot].eff}` : p.tier ? 'Specialplagg, allt +1\u00a0%' : 'Ger ingenting alls';
  const have = p => Math.min(p.goal, Math.floor(p.have(ctx.s, new Date()))), prog = p => p.goal > 1 ? p.slot === 's' && p.shop >= 0 ? `hittills ${fmtLen(G.lengthAt(ctx.s.maxKast)).replace(/ /g, '\u00a0')}` : `${fmt(have(p))} av ${fmt(p.goal)}` : '';

  // ---------- Spelarkortet ----------
  const facts = () => { const s = ctx.s, best = G.recBest(s); return [['Längsta kast', G.fmtLenK(G.lengthAt(s.maxKast))], ['Aces', fmt(s.aces)], ['Perfekta kast', !s.taps ? '0' : s.perf > s.taps ? fmt(s.perf) : Math.round(s.perf / s.taps * 100) + '\u00a0%'], ['Längsta svit', fmt(s.bestStreak)], ['Birdies', fmt(s.birds)], ['Bästa runda', isFinite(best) ? G.relTxt(best) : '–']]; };
  const card = () => {
    const s = ctx.s, n = G.level(s), k = G.titleOf(n), nx = G.TITLES[k + 1], [at] = G.TITLES[k], st = facts();
    return `<div class="pcard r${k}"><canvas id="me"></canvas><button type="button" id="me-pic" aria-label="Din gubbe. Tryck för ett kast."></button><div class="pinfo"><button type="button" class="pname" data-face><b>${esc(s.nick || 'Du')}</b>${SPR.icon('pen')}</button><p><b>${G.TITLES[k][1]}</b>, nivå ${n}</p><div class="mile"><i style="width:${nx ? (n - at) / (nx[0] - at) * 100 : 100}%"></i></div><p class="tiny">${nx ? `${nx[0] - n} ${nx[0] - n === 1 ? 'prestation' : 'prestationer'} till ${nx[1]}` : 'Högre än så här kommer ingen'}</p><dl id="me-f">${st.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></div></div>`;
  };

  // ---------- Garderoben ----------
  const cell = p => { const s = ctx.s, own = G.owns(s, p.id), on = s.fit[p.slot] === p.id; return `<button type="button" data-cloth="${p.id}" class="${own ? on ? 'eq' : '' : 'no'} ${p.id === sel ? 'sel' : ''}" aria-pressed="${on}">${thumb(p)}<span>${soft(p.name)}</span><u>${own ? p.shop >= 0 ? G.SHOPS[p.shop].name : p.tier ? 'Special' : 'Hemifrån' : prog(p) && p.slot !== 's' ? prog(p) : p.how}</u></button>`; };
  const info = () => { const s = ctx.s, p = G.CLOTH[sel]; if (!p) return `<div class="tagg"><p><b>${G.PART[part].how}.</b> Ditt bästa plagg räknas alltid, så klä dig som du vill.</p></div>`; const own = G.owns(s, p.id); return `<div class="tagg ${own ? '' : 'no'}">${thumb(p)}<div><h3>${from(p)}</h3><p>${own ? p.text : `${p.how}${prog(p) ? `, ${prog(p)}` : ''}.`}</p>${own ? '' : `<div class="mile"><i style="width:${Math.min(100, p.have(s, new Date()) / p.goal * 100)}%"></i></div>`}<p class="tiny">${gives(p)}</p></div></div>`; };
  const sets = () => { const s = ctx.s, on = G.wornSet(s); return G.SHOPS.map((b, i) => { const n = G.setHave(s, i), fit = Object.fromEntries(G.PARTS.map(k => [k, k + (i + 1)])); return `<div class="row ${n === 5 ? '' : n ? 'two' : 'lock'}"><div class="pic fig ${n < 5 ? 'no' : ''}">${img(Figur.pic({ ...s.me, fit }, 'all', 160))}</div><div><h3>${b.name}</h3><p>${b.perk}${n === 5 ? '' : `. Du har ${n}\u00a0av\u00a05`}</p></div>${n === 5 ? `<button type="button" class="buy ${on === i ? 'done' : 'can'}" data-set="${i}"><span>${on === i ? 'På dig' : 'Ta på allt'}</span></button>` : ''}</div>`; }).join('') + '<p class="note under">En hel stass gäller medan du har alla fem delarna på dig.</p>'; };
  const dress = () => { const s = ctx.s, b = s.q.dress, ok = G.dressed(s); return b >= 0 ? `<div class="dress ${ok ? 'ok' : ''}"><p><b>Dagens dresskod</b><br>${ok ? `Du har två plagg från ${G.SHOPS[b].name}, så allt ger 10\u00a0% mer i dag.` : `Ta på två plagg från ${G.SHOPS[b].name}, så ger allt 10\u00a0% mer i dag.`}</p>${ok ? SPR.icon('check') : '<button type="button" class="buy can" data-dress><span>Ta på</span></button>'}</div>` : ''; };
  const kl = () => { const s = ctx.s, list = G.CLOTHES.filter(p => p.slot === part).sort((a, b) => (a.shop < 0) - (b.shop < 0) || a.i - b.i), own = list.filter(p => G.owns(s, p.id)).length; const val = dress() + `<div class="seg wide sex" role="group" aria-label="Del">${[...G.PARTS.map(k => [k, G.PART[k].name]), ['set', 'Stassar']].map(([k, n]) => `<button type="button" data-part="${k}" aria-pressed="${k === part}">${n}</button>`).join('')}</div>`; if (part === 'set') return val + sets(); return val + `${info()}<div class="grid cl">${list.map(cell).join('')}</div><p class="note under">${own} av ${list.length} plagg. Tryck på ett plagg du äger för att ta på det.</p>` + '<div class="two"><button class="go alt" type="button" data-face>Namn, hår och skägg</button><button class="go alt" type="button" data-dice>Slumpa kläder</button></div>'; };

  // ---------- Prestationer ----------
  const pr = () => {
    const s = ctx.s, near = G.nearest(s, 4), nb = Object.keys(s.badges).length, ns = G.secretCount(s), date = new Date();
    return `<div class="bar"><h2>Närmast</h2><span>${G.nOwn(s)} av ${G.CLOTHES.length - 3} plagg</span></div>` + near.map(p => `<button type="button" class="row near" data-goto="${p.id}"><div class="pic">${thumb(p)}</div><div><h3>${p.how}</h3><p>${from(p)}</p><div class="mile"><i style="width:${Math.min(100, p.have(s, date) / p.goal * 100)}%"></i></div></div><b>${prog(p)}</b></button>`).join('') +
      `<div class="bar"><h2>Medaljer</h2><span>${G.medCount(s)} av 80, allt +${G.medCount(s) * 2}\u00a0%</span></div><div class="skap">${G.LOCS.map((l, k) => { const ok = k <= G.locOf(s.maxKast); return `<div class="${ok ? '' : 'no'}"><b>${ok ? ctx.locName(k) : 'Längre bort'}</b><span>${[9, 18].map(n => { const m = G.medal(s, k, n); return SPR.medal(m || 1, m > 0); }).join('')}</span></div>`; }).join('')}</div><p class="note under">Till vänster 9 hål, till höger 18. Medaljerna tar du i rundorna under Tävla.</p><div class="bar"><h2>Märken</h2><span>${nb} av ${G.BADGES.length}, allt +${nb * 2}\u00a0%</span></div><div class="bad duo">${[...G.BADGES].sort((a, b) => !!s.badges[b.id] - !!s.badges[a.id]).map(b => `<div class="${s.badges[b.id] ? 'on' : ''}"><b>${b.name}</b>${b.text}</div>`).join('')}</div>
      <div class="bar"><h2>Hemligheter</h2><span>${ns} av 10, allt +${ns * 5}\u00a0%</span></div><p class="note under">På varje bana gömmer sig någon som bara visar sig ibland. Tryck på den du ser.</p><div class="bad">${G.SECRETS.map((x, k) => s.secrets[k] ? `<div class="on sec">${CAST.visitors[k]}<span><b>${x.name}</b>${x.text}</span></div>` : '').join('')}</div>`;
  };

  // ---------- Statistik ----------
  const proc = (a, n) => n ? `${Math.round(a / n * 100)}\u00a0%` : 'inga än';
  const numbers = () => {
    const s = ctx.s, st = [['Längsta kast', fmtLen(G.lengthAt(s.maxKast))], ['Egna kast', fmt(s.taps)], ['Perfekta kast', fmt(s.perf) + (s.taps >= s.perf && s.taps ? ` (${Math.round(s.perf / s.taps * 100)}\u00a0%)` : '')], ['Aces', fmt(s.aces)], ['Längsta svit', fmt(s.bestStreak) + ' i rad'], ['Ett perfekt kast ger', fmt(G.tapBase(s) * G.perfMul(s) * G.streakMul(s))], ['Lagets inkomst', fmt(G.cps(s)) + '/s'], ['Kedjor totalt', fmt(s.total)],
      ['Spelade rundor', fmt(s.rounds)], ...[9, 18].map(n => { const a = [...Object.values(s['r' + n]), ...(n === 9 ? Object.values(s.rec) : [])]; return [`Bästa runda, ${n} hål`, a.length ? G.relTxt(Math.min(...a)) : 'ingen än']; }), ['Medaljer', `${G.medCount(s)} av 80`], ['Vunna tävlingar', fmt(s.tw)], ['Vunna matcher', `${G.sumW(s)} av ${G.sumW(s) + G.sumL(s)}`], ['Vunna miniturneringar', `${s.turw} av ${s.turn}`], ['Vunna serier i Gängligan', `${s.ligw} av ${s.lign}`], ['Rena kast', fmt(s.rents)], ['Släpp i det gula', proc(s.kst[1], s.kst[0])], ['Satta puttar inom 10\u00a0m', proc(s.kst[5], s.kst[4])], ['Satta från 10–20\u00a0m', proc(s.kst[7], s.kst[6])], ['Längsta putt', s.kst[8] ? s.kst[8] + '\u00a0m' : 'ingen än'], ['Flest birdies i rad', fmt(s.hot)], ['Rundor utan bogey', fmt(s.clean)], ['Birdies eller bättre', fmt(s.birds)], ['Birdies med forehand', fmt(s.fhb)], ['Aces i rundor', fmt(s.races)], ['OB i rundor', fmt(s.obs)], ['Vunna dueller', fmt(s.wins)], ['Vinster mot kompisar', fmt(s.chalW)], ['Dagar med alla uppdrag', fmt(s.questDays)],
      ['Upphittade saker', fmt(s.finds)], ['Discar i samlingen', `${G.nDiscs(s)} av ${G.allaDiscar(s)}`], ['Återlämnade discar', fmt(s.back)], ['Bortskänkta discar', fmt(s.gave)], ['Plagg i garderoben', `${G.nOwn(s)} av ${G.CLOTHES.length - 3}`], ['Säsonger klara', String(s.seasons)], ['Speltid', fmtT(s.time)]]; if (s.side) st.push(['Värld', G.worldName(s.side)]); return st;
  };
  const stat = () => `<div class="quests"><dl class="stat" id="me-s">${numbers().map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl></div>`;
  const paint = () => { for (const [id, f] of [['me-f', facts], ['me-s', numbers]]) { const e = $(id); if (e) f().forEach(([, v], i) => { const d = e.children[i * 2 + 1]; if (d && d.textContent !== String(v)) d.textContent = v; }); } }; // siffrorna byts på plats
  const down = () => { const p = $('panel'), a = document.querySelector('.top3'); if (a) p.scrollTo({ top: p.scrollTop + a.getBoundingClientRect().top - p.getBoundingClientRect().top - 4, behavior: 'smooth' }); }; // hoppar förbi kortet, så att det man valde syns direkt
  const html = () => card() + `<div class="seg wide top3" role="group" aria-label="Vad vill du se">${[['kl', 'Kläder'], ['pr', 'Prestationer'], ['st', 'Statistik']].map(([k, n]) => `<button type="button" data-view="${k}" aria-pressed="${k === view}">${n}</button>`).join('')}</div>` + (view === 'kl' ? kl() : view === 'pr' ? pr() : stat());
  const sig = () => { const s = ctx.s, now = new Date(), left = p => G.owns(s, p.id) ? '' : Math.floor(p.have(s, now) / p.goal * 100); return JSON.stringify([view, part, sel, s.own, s.fit, s.me, s.nick, Object.keys(s.badges).length, G.dressed(s), s.q.dress, view === 'kl' ? G.CLOTHES.filter(p => p.slot === part).map(left) : view === 'pr' ? [s.secrets, s.m9, s.m18, G.nearest(s, 4).map(p => [p.id, have(p)])] : 0]); };

  // ---------- Den stora gubben, ritad varje bildruta när fliken syns ----------
  let odd = false; const frame = t => {
    const cv = $('me'), box = $('me-pic'); if (!cv || !cv.offsetParent || $('panel').scrollTop > cv.offsetHeight + 20) return; const dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(cv.offsetWidth * dpr), h = Math.round(cv.offsetHeight * dpr), k = box.offsetWidth * dpr / 68, far = w / k - 22, dt = t - thr, j = Scene.joyAt(t); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } else if (dt > .9 && !j.up && (odd = !odd)) return; // står han bara och andas räcker varannan bildruta
    const g = cv.getContext('2d'), im = Scene.disc; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(k, 0, 0, k, box.offsetLeft * dpr + k * 30, box.offsetTop * dpr + k * 96);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(2, .5, 23, 4, 0, 0, 7); g.fill(); g.fillStyle = '#7f8b9c'; g.beginPath(); g.roundRect(-26, 1.200, 57, 2.800, 1.200); g.fill(); g.translate(0, -j.y * .8);
    const dsc = (_, x, y) => { g.save(); g.translate(x, y); g.fillStyle = 'rgba(14,14,32,.75)'; g.beginPath(); g.ellipse(0, 2.200, 11, 4.200, -.12, 0, 7); g.fill(); g.rotate(-.12); g.scale(1, .4); g.rotate(.4 + (dt < .7 ? t * 14 : 0)); if (im) g.drawImage(im, -11, -11, 22, 22); else { g.fillStyle = '#ff4b94'; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill(); } g.restore(); };
    Figur.draw(g, look(), { ...Figur.pose(t, dt), up: j.up, shine: G.wornSet(ctx.s) === 5, disc: dt > .7 || dt < .05 ? dsc : null });
    if (dt > .08 && dt < .7) { const q = (dt - .08) / .62; dsc(0, 24 + q * far, -58 - Math.sin(q * 2.700) * 20 + q * q * 14); } // discen flyger bakom texten och ut genom kortets kant
  };

  // ---------- Utseende ----------
  const face = () => {
    const s = ctx.s, HS = ['Skallig', 'Kort', 'Rufsigt', 'Lockigt', 'Långt', 'Tofs'], BD = ['Inget', 'Stubb', 'Mustasch', 'Helskägg', 'Flätat'];
    const pics = (k, names, view) => `<div class="pats five">${names.map((n, i) => `<button type="button" data-k="${k}" data-v="${i}" aria-pressed="${s.me[k] === i}">${img(Figur.pic({ ...s.me, [k]: i, fit: { t: 't0' } }, view, 110))}${n}</button>`).join('')}</div>`, cols = (k, a, name) => `<div class="sw" style="grid-template-columns:repeat(${a.length},minmax(0,1fr))" role="group" aria-label="${name}">${a.map((c, i) => `<button type="button" data-k="${k}" data-v="${i}" aria-pressed="${s.me[k] === i}" aria-label="${name} ${i + 1}" style="background:${c}"></button>`).join('')}</div>`;
    ctx.show(`<div class="sheet look"><div class="top"><h2>Utseende</h2><button class="x" data-close type="button" aria-label="Stäng">✕</button></div><div class="prev" id="pv"></div><label for="nm"><b>Namn</b></label><input id="nm" maxlength="12" autocomplete="off" placeholder="Vad heter du?"><div id="opts"></div><button class="go" type="button" data-close>Klar</button></div>`, x => {
      const o = x.querySelector('#opts'), nm = x.querySelector('#nm'); nm.value = s.nick; nm.oninput = () => { s.nick = nm.value.trim(); };
      const draw = () => { x.querySelector('#pv').innerHTML = img(Figur.pic(look(), [-24, -98, 48], 320)); o.innerHTML = `<h3>Hudfärg</h3>${cols('sk', Figur.SKIN, 'Hudfärg')}<h3>Frisyr</h3>${pics('hs', HS, [-15, -86, 30])}<h3>Hårfärg</h3>${cols('hc', Figur.HAIR, 'Hårfärg')}<h3>Skägg</h3>${pics('bd', BD, [-10, -78, 24])}`; };
      o.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; s.me[b.dataset.k] = +b.dataset.v; ctx.sfx('good'); draw(); }; draw();
    }, () => { s.steps++; ctx.redraw(); ctx.save(); });
  };

  // ---------- Nya plagg ----------
  const news = got => { // toast för varje plagg, och en egen ruta när en stass blir hel
    const s = ctx.s; s.seen.new_me = 1; for (const p of got.slice(-2)) ctx.toast(`${p.how.replace(/^Sätt |^Gör |^Nå /, '')}: ${from(p)}`, thumb(p)); ctx.sfx('find');
    for (const i of new Set(got.map(p => p.shop))) if (i >= 0 && G.setHave(s, i) === 5 && !s.seen['set' + i]) { s.seen['set' + i] = 1; let go = false; const fit = Object.fromEntries(G.PARTS.map(k => [k, k + (i + 1)])); ctx.show(`<div class="col"><p>Hel stass från</p><h2>${G.SHOPS[i].name}</h2><div class="figpic">${img(Figur.pic({ ...s.me, fit }, 'all', 420))}</div><p><b>${G.SHOPS[i].perk}</b> så länge du har alla fem delarna på dig.</p><button class="go wide" type="button" id="put">Ta på allt</button><button class="go alt wide" data-close type="button">Inte nu</button></div>`, x => { x.querySelector('#put').onclick = () => { go = true; ctx.close(); }; }, () => { if (go) { G.wearSet(s, i); Scene.cheer(.2); ctx.sfx('ace'); ctx.redraw(); ctx.save(); } }); }
    ctx.redraw();
  };

  const title = k => { const s = ctx.s; ctx.sfx('ace'); ctx.show(`<div class="col"><p>Ny titel</p><h2>${G.TITLES[k][1]}</h2><div class="figpic pcard solo r${k}">${img(Figur.pic(look(), 'all', 420))}</div><p>${G.level(s)} prestationer, och du får <b>${2 * k} färgburkar</b>.</p><button class="go wide" data-close type="button">Tack, publiken</button></div>`, null, () => { Scene.cheer(.1); }); ctx.redraw(); };

  document.addEventListener('click', e => {
    const c = e.target.closest('[data-cloth],[data-dress],[data-dice],[data-part],[data-view],[data-set],[data-face],[data-goto],#me-pic'); if (!c) return; const s = ctx.s, D = c.dataset;
    if (c.id === 'me-pic') { thr = performance.now() / 1000; ctx.whoosh(); }
    else if (D.cloth) { const own = G.owns(s, D.cloth); sel = D.cloth; if (own) { const was = s.fit[part] === D.cloth; G.wearIt(s, D.cloth); if (was) sel = ''; ctx.sfx('buy'); ctx.save(); } ctx.redraw(); }
    else if (D.part) { part = D.part; sel = ''; ctx.redraw(); }
    else if (D.view) { view = D.view; ctx.redraw(); down(); }
    else if (D.goto) { const p = G.CLOTH[D.goto]; view = 'kl'; part = p.slot; sel = p.id; ctx.redraw(); down(); }
    else if (D.set !== undefined) { if (G.wornSet(s) !== +D.set && G.wearSet(s, +D.set)) { Scene.cheer(.3); ctx.sfx('ace'); sel = ''; ctx.redraw(); ctx.save(); $('panel').scrollTo({ top: 0, behavior: 'smooth' }); } }
    else if (D.dress !== undefined) { if (G.wearDress(s)) { sel = ''; Scene.cheer(); ctx.sfx('up'); ctx.redraw(); ctx.save(); } }
    else if (D.dice !== undefined) { G.wearRandom(s); sel = ''; ctx.sfx('find'); ctx.redraw(); ctx.save(); $('panel').scrollTo({ top: 0, behavior: 'smooth' }); }
    else if (D.face !== undefined) face();
  });
  return { html, sig, paint, frame, news, title, face, look, from, thumb, open(v, p) { view = v; if (p) part = p; } };
};
