// Bortom korgen – fliken Tävla: miniturneringen, rundorna på banorna, dagens uppdrag, gänget man möter och de gamla duellerna.
const Tavla = ctx => {
  const $ = id => document.getElementById(id), { fmt } = G, star = (on, cls = '') => SPR.icon('star', (on ? 'on ' : '') + cls);
  const stars = n => `<span class="stars" aria-label="${n} av 3 stjärnor">${[1, 2, 3].map(i => star(i <= n)).join('')}</span>`;
  let D = null, timers = []; const later = (f, ms) => timers.push(setTimeout(f, ms));
  const pts = a => a.reduce((x, k) => x + G.PTS[k], 0);

  // ---------- Resultattavlan ----------
  const pips = a => { const n = Math.max(G.DUEL_THROWS, D.me.length, D.ri.length); return Array.from({ length: n }, (_, i) => `<i class="${a[i] || ''}">${a[i] ? G.PTS[a[i]] : ''}</i>`).join(''); };
  const board = () => { $('duelbar').innerHTML = `<div class="${D.turn === 'me' ? 'now' : ''}"><b>Du</b><span>${pips(D.me)}</span><strong>${pts(D.me)}</strong></div><div class="${D.turn === 'ri' ? 'now' : ''}"><b>${G.RIVALS[D.k].name}</b><span>${pips(D.ri)}</span><strong>${pts(D.ri)}</strong></div>`; };
  const side = () => { const r = G.RIVALS[D.k]; $('live').innerHTML = `<div class="cup"><div class="riv">${ctx.rival(D.k)}</div><h2>${r.name}</h2>${stars(D.lvl)}<p>${r.knep}</p><p class="note" style="padding:0">Perfekt 3 poäng, bra 1, ace 5. Fem kast var.</p><button class="go alt" type="button" id="quit">Ge upp</button></div>`; $('quit').onclick = () => stop(); };

  const start = (k, lvl) => {
    const s = ctx.s; D = { k, lvl, me: [], ri: [], turn: 'me', busy: false }; Scene.setLoc(k); ctx.paintLoc(k);
    Scene.duelStart({ k, lvl, quirk: G.RIVALS[k].quirk, zone: G.duelZone(lvl) }); document.body.classList.add('duel'); $('toasts').innerHTML = ''; board(); side(); Scene.say('Du börjar', .5, .32, 26, '#fff', 1.4);
  };
  const stop = () => { timers.forEach(clearTimeout); timers = []; D = null; Scene.duelEnd(); document.body.classList.remove('duel'); Scene.setLoc(G.locOf(ctx.s.kast)); ctx.paintLoc(); ctx.redraw(); };
  const toss = q => { // spelarens kast i duellen
    if (!D || D.turn !== 'me') return false; const kind = q === 2 ? (Math.random() < .06 ? 'ace' : 'perf') : q ? 'good' : 'ob'; D.me.push(kind); Scene.toss(kind, ['OB', '+1', '+3', '+5'][kind === 'ace' ? 3 : q]); D.turn = 'wait'; Scene.duelTurn('ri'); board();
    later(() => { D.turn = 'ri'; board(); }, 700); later(() => { const r = G.rivalThrow(ctx.s, D.k, D.lvl); D.ri.push(r); ctx.whoosh(); Scene.rivalToss(r); later(next, 1050); board(); }, 1250); return true;
  };
  const next = () => {
    const n = D.me.length; if (n >= G.DUEL_THROWS && pts(D.me) !== pts(D.ri)) return finish(); D.turn = 'me'; Scene.duelTurn('me'); board(); if (n === G.DUEL_THROWS) Scene.say('Särkast!', .5, .32, 32, '#ffd33d', 1.5); else if (n === G.DUEL_THROWS - 1) Scene.say('Sista kastet', .5, .32, 24, '#fff', 1.2);
  };
  const finish = () => {
    const { k, lvl } = D, a = pts(D.me), b = pts(D.ri), r = G.RIVALS[k], won = a > b; D.turn = 'end'; board(); let extra = '';
    if (won) { const w = G.winDuel(ctx.s, k, lvl); ctx.sfx('ace'); Scene.cheer(.1); Scene.burst(.5, .35, 70, ['#ffd33d', '#fff', '#ff4b94'], 210); extra = w.star ? `<p><b>Allt ger 10\u00a0% mer</b> för alltid, och du får ${w.pots} ${w.pots === 1 ? 'färgburk' : 'färgburkar'}.</p>` : `<p>+${fmt(w.got)} kedjor</p>`; ctx.save(); } else ctx.sfx('ob');
    later(() => {
      let go = false; const more = won && lvl < 3; ctx.show(`<div class="col"><h2>${won ? 'Du vann!' : r.name + ' vann'}</h2><div class="riv">${ctx.rival(k)}</div><div class="big" style="font-size:44px">${a}–${b}</div>${won ? stars(lvl) : `<p>${k === 9 ? 'Du förlorade mot dig själv. Det händer de bästa.' : b - a <= 2 ? 'Så nära. En gång till?' : r.knep}</p>`}${extra}<button class="go wide" type="button" id="again">${more ? 'Nästa stjärna' : won ? 'Spela igen' : 'Revansch'}</button><button class="go alt wide" type="button" id="done">Klar</button></div>`, x => {
        x.querySelector('#again').onclick = () => { go = true; ctx.close(); }; x.querySelector('#done').onclick = () => ctx.close();
      }, () => go ? start(k, more ? lvl + 1 : lvl) : stop());
    }, won ? 900 : 700);
  };
  const intro = k => {
    const s = ctx.s, r = G.RIVALS[k], have = s.stars[k] || 0, lvl = Math.min(3, have + 1); ctx.show(`<div class="col"><p>${ctx.locName(k)}</p><h2>${r.name}</h2><div class="riv">${ctx.rival(k)}</div><p>${r.hej}</p><p><b>${r.knep}</b></p>${stars(have)}<button class="go wide" type="button" id="duel">${have >= 3 ? 'Spela igen' : `Tävla om stjärna ${lvl}`}</button><button class="go alt wide" data-close type="button">Inte nu</button></div>`, x => { x.querySelector('#duel').onclick = () => { ctx.close(); start(k, lvl); }; });
  };

  // ---------- Rundorna: välj bana och möt den som spelar där ----------
  const { ID, ALLA, MOT } = Rivaler, rel = G.relTxt, top = () => G.locOf(ctx.s.maxKast), mir = () => ctx.s.side % 2 === 1, tur = () => ctx.tur(), och = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' och ' + a[a.length - 1] : a[0] || ''; let sel = null, size = 9;
  const laste = id => id === 'sebbe' && !Rivaler.bossOpen(ctx.s), forst = () => { const v = Rivaler.kvar(ctx.s); return v.length > 3 ? 'Slå alla andra först.' : `Slå ${och(v.map(q => q.short))} först.`; }; // forst: de som måste slås före sista bossen
  const falt = () => Rivaler.falt(1 + +G.dayKey().replace(/\D/g, '') % 1e6 * 37 + sel * 977 + ctx.s.r18n * 131); // de fem som är med på 18 hål. Nya fem för varje dag, bana och runda
  const niva = (n, nu) => `<span class="tv-n" role="img" aria-label="Slagen på ${n} av 3 nivåer">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : i === nu ? 'nu' : ''}"></i>`).join('')}</span>`;
  const mot = id => { const { w, l, n } = Rivaler.rec(ctx.s, id); return n > 2 ? 'Slagen på alla tre nivåerna' : n ? `Slagen på nivå ${n}` : w + l ? 'Inte slagen än' : 'Ni har inte mötts än'; }; // hur det har gått hittills
  const figur = (id, px = 420) => Figur.pic(ID[id].look, 'all', px);
  const medRow = (k, n) => { const have = G.medal(ctx.s, k, n); return `<div class="meds">${[1, 2, 3, 4].map(m => `<span class="${have >= m ? 'on' : ''}">${SPR.medal(m, have >= m)}<b>${rel(G.GOAL[n][m])}</b></span>`).join('')}</div>`; };
  // Vinsterna: tre discar i varje motståndares bag. Den man spelar om nu syns i färg, de som är kvar är mörka
  const tal = d => d.fl.map(x => String(x).replace('.', ',').replace('-', '−')).join('\u2002'), sort = d => `${G.RAR[d.rar].name} ${G.SLOT[d.slot].name.toLowerCase()}`, vunna = id => ctx.s.vun[id] || 0;
  const trean = id => { const n = vunna(id); return `<button type="button" class="tv-v" data-vem="${id}" aria-label="${n} av 3 discar vunna av ${ID[id].short}">${G.VINST(id).map((d, i) => `<span class="${i < n ? 'on' : i === n ? 'nu' : ''}">${ctx.look(d.id)}</span>`).join('')}</button>`; };
  const pris = (id, ruta) => { const d = G.spelarOm(ctx.s, id), t = ruta ? 'div' : 'button'; return `<${t} class="tv-pr" ${ruta ? '' : `type="button" data-disc="${d.id}"`}>${ctx.look(d.id)}<span><b>${vunna(id) < 3 ? `Ni spelar om ${d.name}` : `Vinn en ${d.name} till`}</b><small>${sort(d)}, <i>${tal(d)}</i></small></span></${t}>`; };
  const acepott = () => { const n = ctx.s.ap; return `<div class="tv-ap"><span>${SPR.icon('pot')}<b>${n}</b></span><p><b>Acepotten</b> går till den som sätter utkastet i en runda. Den växer med 3\u00a0färgburkar för varje nio hål.</p></div>`; };
  const paus = () => { const x = ctx.s.rund, li = x.k !== undefined && x.tur && x.tur.liga; if (x.k === undefined || x.vt || x.tur && !li) return ''; const r = ID[li ? x.tur.mot[0] : x.rv], H = G.roundHoles(x.seed, x.k, x.n, x.v), nu = x.card.length ? `, du är på ${rel(G.roundRel(x.card, H))}` : ''; return `<div class="row paus"><div class="pic ${r ? 'tv-p' : 'hot'}">${r ? tur().face(r.id) : SPR.icon('flag')}</div><div><h3>${li ? 'Gängligan' : ctx.locName(x.k)}</h3><p>Hål\u00a0${H[x.h].i + 1} av\u00a0${G.ritad(x) ? 18 : x.n}${r ? ` mot ${r.short}` : ''}${nu}</p></div><button class="buy can" type="button" data-tv="on"><span>Fortsätt</span></button></div>`; };
  const rundor = () => {
    const s = ctx.s, t = top(); if (sel === null || sel > t) sel = Math.min(t, G.locOf(s.kast)); const n = G.medCount(s), rec = s['r' + size][sel], nx = G.medal(s, sel, size) + 1, id = Rivaler.at(s, sel), r = ID[id], las = laste(id), lvl = Rivaler.level(s, id), nio = size === 9;
    const bild = nio ? `<img class="tv-fig ${las ? 'las' : ''}" src="${figur(id)}" alt="" draggable="false"><div class="tv-sk"><b>${r.name}</b><span>${r.nick || r.stil}</span></div>` : `<div class="tv-fem">${Rivaler.grupp(falt()).map(q => `<img src="${figur(q, 300)}" alt="" draggable="false">`).join('')}</div>`;
    const vem = !nio ? `<p><b>${och(falt().map(q => ID[q].short))} är med.</b> Efter nio hål blir det fika.</p>` : las ? `<p><b>Sebbe väntar här.</b> ${forst()}</p>` : `<div class="tv-vem"><p>${r.nick ? `<b>${r.stil}.</b> ` : ''}${mot(id)}.</p>${niva(Rivaler.rec(s, id).n, lvl)}</div>`;
    const go = nio && !las ? `<button class="go tung" type="button" data-tv="mot">Möt ${r.short} på ${ctx.locName(sel)}</button><div class="two"><button class="go alt" type="button" data-tv="solo">Spela ensam</button><button class="go alt" type="button" data-tv="in">Jag har fått en utmaning</button></div>` : `<button class="go tung" type="button" data-tv="solo">Spela ${size} hål på ${ctx.locName(sel)}</button><button class="go alt" type="button" data-tv="in">Jag har fått en utmaning</button>`;
    return `<div class="bar"><h2>Rundor</h2><span>${n} av 80 medaljer${n ? `, allt +${n * 2}\u00a0%` : ''}</span></div>${paus()}<div class="rounds tv"><div class="scroll" role="group" aria-label="Välj bana">${G.LOCS.map((l, k) => k > t ? '' : `<button type="button" data-bana="${k}" aria-pressed="${k === sel}">${tur().face(Rivaler.at(s, k))}${ctx.locName(k)}<i class="md m${G.medal(s, k, 9)}"></i><i class="md m${G.medal(s, k, 18)}"></i></button>`).join('')}</div>
      <div class="seg wide" role="group" aria-label="Antal hål">${[9, 18].map(q => `<button type="button" data-hal="${q}" aria-pressed="${q === size}">${q} hål</button>`).join('')}</div>
      <div class="tv-b ${mir() ? 'mir' : ''}"><canvas data-bild="${sel}" aria-hidden="true"></canvas>${bild}</div>${vem}${nio && !las ? pris(id) : ''}${go}<p>${G.BANA[sel].sub}</p>${medRow(sel, size)}
      <p>${rec === undefined ? '' : `Ditt rekord är ${rel(rec)}. `}${ctx.van().rekrad(sel, size)}${nx < 5 ? `<b>${G.MEDAL[nx]}</b> kräver ${rel(G.GOAL[size][nx])} och ger ${G.medGive(size, nx).join(' och ')}.` : 'Du har alla fyra medaljerna här.'}</p>${acepott()}</div>`;
  };

  // ---------- Gänget: de elva motståndarna, och Liam ----------
  const staplar = r => `<div class="tv-s">${['Längd', 'Linje', 'Putt'].map((n, i) => `<span role="img" aria-label="${n} ${r.bar[i]} av 5">${n}<u>${[1, 2, 3, 4, 5].map(q => `<i class="${q <= r.bar[i] ? 'on' : ''}"></i>`).join('')}</u></span>`).join('')}</div>`;
  const hist = id => { const { w, l } = Rivaler.rec(ctx.s, id); return mot(id) + (w + l ? `, inbördes\u00a0${w}–${l}` : ''); }; // hela historien i en mening
  const inbordes = id => { const { w, l } = Rivaler.rec(ctx.s, id); return w + l ? `, ${w}–${l}` : ''; };
  const utm = (id, cls = '') => { const s = ctx.s, n = Rivaler.rec(s, id).n; return `<button class="buy ${n > 2 ? '' : 'can'} ${cls}" type="button" data-utm="${id}"><span>Utmana</span><span>${n > 2 ? 'igen' : 'nivå ' + Rivaler.level(s, id)}</span></button>`; };
  const rutan = r => { const s = ctx.s, k = Rivaler.homeFor(s, r.id), n = Rivaler.rec(s, r.id).n; return `<div class="tv-r ${k < 0 ? 'stangd' : ''}"><button class="tv-po" type="button" data-vem="${r.id}" aria-label="Mer om ${r.name}">${tur().face(r.id)}</button><div class="tv-m"><h3>${r.name}</h3><p>${r.nick || r.stil}${inbordes(r.id)}</p>${staplar(r)}</div><div class="tv-h">${k < 0 ? `<p>Finns på ${ctx.locName(r.home[0])}</p>` : utm(r.id)}${trean(r.id)}</div></div>`; };
  const boss = () => { // sista bossen: låst tills alla andra är slagna
    const s = ctx.s, r = ID.sebbe, las = laste('sebbe'), k = Rivaler.homeFor(s, 'sebbe'), v = Rivaler.kvar(s); return `<div class="tv-boss ${las ? 'las' : ''}"><button class="tv-bf" type="button" data-vem="sebbe" aria-label="Mer om Sebbe"><img src="${figur('sebbe', 520)}" alt="" draggable="false"></button><div class="tv-bt"><small>${r.nick}</small><h3>${r.name}</h3>${las ? `<p>${forst()} ${v.length}\u00a0kvar.</p><div class="tv-las">${ALLA.filter(q => q.id !== 'sebbe').map(q => `<span class="${Rivaler.beaten(s, q.id) ? 'on' : ''}">${tur().face(q.id)}${Rivaler.beaten(s, q.id) ? SPR.icon('check') : ''}</span>`).join('')}</div>` : `${staplar(r)}<p>${hist('sebbe')}.</p>${trean('sebbe')}<button class="go tung" type="button" data-utm="sebbe">Möt på ${ctx.locName(k)}</button>`}</div></div>`;
  };
  const ganget = () => { const n = G.motSum(ctx.s); return `<div class="bar"><h2>Gänget</h2><span>${n ? `${n} av ${MOT.length * 3} nivåer, allt +${n * 3}\u00a0%` : 'Varje slagen nivå: allt +3\u00a0%'}</span></div>${MOT.filter(r => r.id !== 'sebbe').map(rutan).join('')}${boss()}`; };
  const utmana = id => { const s = ctx.s, k = Rivaler.homeFor(s, id); if (k < 0) return; tur().fri(() => { sel = k; size = 9; ctx.play({ k, n: 9, rv: id, lvl: Rivaler.level(s, id) }); }); };
  const vinster = id => { const n = vunna(id); return `<div><h3>Discar att vinna</h3><div class="tv-w">${G.VINST(id).map((d, i) => `<div class="${i < n ? 'on' : i === n ? 'nu' : ''}">${ctx.look(d.id)}<b>${d.kn || d.name}</b><small>${i < n ? `${SPR.icon('check')}Vunnen` : `Nivå ${d.niv}`}</small></div>`).join('')}</div>${n > 2 ? '<p class="note under">Du har alla tre. Nya vinster ger ett exemplar till.</p>' : ''}</div>`; };
  const visa = id => { // spelarkortet: figur, text och discarna i bagen
    const s = ctx.s, r = ID[id], k = Rivaler.homeFor(s, id), las = laste(id), { n } = Rivaler.rec(s, id); let go = false; ctx.show(`<div class="sheet tv-k ${id === 'sebbe' ? 'boss' : ''}" style="--c:${r.col}"><button class="x" data-close type="button" aria-label="Stäng">✕</button><div class="tv-kf"><img src="${Figur.pic(r.look, [-36, -104, 70], 600)}" alt=""><div class="tv-sk"><h2>${r.name}</h2><span>${r.nick || r.stil}</span></div></div><p>${r.text}</p>${staplar(r)}<div class="tv-ka">${niva(n, las ? 0 : Rivaler.level(s, id))}${hist(id)}</div>${vinster(id)}
      <div><h3>Kastar med</h3><div class="tv-d">${r.rack.map(d => `<div>${SPR.discSvg(G.DISC[d], 3)}<p><b>${G.DISC[d].name}</b>${tal(G.DISC[d])}</p></div>`).join('')}</div></div>${k < 0 || las ? `<p class="note" style="padding:0">${las ? forst() : `Ni möts på ${ctx.locName(r.home[0])}, som inte är öppen än.`}</p>` : `<div class="fot"><button class="go tung" type="button" id="tv-go">Utmana på ${ctx.locName(k)}</button></div>`}</div>`, x => { const b = x.querySelector('#tv-go'); if (b) b.onclick = () => { go = true; ctx.close(); }; }, () => { if (go) utmana(id); });
  };

  // ---------- Fliken ----------
  const uppdrag = () => { const s = ctx.s, qs = G.questsOf(s.q.day || G.dayKey()); return `<div class="bar"><h2>Dagens uppdrag</h2><span class="pots">${SPR.icon('pot')}<b id="pots"></b></span></div><div class="quests">${qs.map((x, i) => `<div class="${s.q.done[x.q.id] ? 'done' : ''}"><span>${x.q.text(x.n)}</span><b id="q-t${i}"></b><div class="mile"><i id="q-m${i}"></i></div></div>`).join('')}<p>${s.q.all ? 'Alla tre klara. Nya uppdrag efter midnatt.' : 'Varje uppdrag ger 2 färgburkar. Alla tre ger en ovanlig disc.'}</p></div>`; };
  const dueller = () => {
    const s = ctx.s, n = G.starSum(s); let h = `<div class="bar"><h2>Dueller</h2><span>${n} av 30 stjärnor, allt +${n * 10}\u00a0%</span></div>`;
    G.RIVALS.forEach((r, k) => { if (G.rivalOpen(s, k)) { const st = s.stars[k] || 0; h += `<div class="row"><div class="pic riv">${ctx.rival(k)}</div><div><h3>${r.name}</h3>${stars(st)}</div><button class="buy ${st < 3 ? 'can' : ''}" type="button" data-duel="${k}"><span>${st < 3 ? 'Utmana' : 'Spela igen'}</span></button></div>`; } });
    const nx = G.RIVALS.findIndex((_, k) => !G.rivalOpen(s, k)); if (nx > 0) h += `<div class="row lock"><div class="pic riv">${ctx.rival(nx)}</div><div><h3>Någon väntar</h3><p>Nå ${ctx.locName(nx)} för att få se vem.</p></div></div>`; return h;
  };
  // Fyra delar i stället för en lång sida. Knapparna ligger kvar överst när man rullar
  const VYER = { spela: ['Spela', () => ctx.vt().html() + tur().html() + ctx.pk().html() + ctx.ft().html() + rundor()], liga: ['Ligan', () => ctx.lig().html()], gang: ['Gänget', () => ctx.van().html() + ganget()], duell: ['Dueller', () => dueller()], upp: ['Uppdrag', () => uppdrag()] }; let vy = 'spela'; const till = v => { vy = v; };
  const html = () => `<div class="flik"><div class="seg wide fem" role="group" aria-label="Vad vill du se">${Object.entries(VYER).map(([k, [n]]) => `<button type="button" data-vy="${k}" class="${k === 'duell' && canWin() || k === 'liga' && ctx.lig().prick || k === 'gang' && k !== vy && ctx.van().prick ? 'dot' : ''}" aria-pressed="${k === vy}">${n}</button>`).join('')}</div></div>${VYER[vy][1]()}`;
  const paint = () => {
    const s = ctx.s, put = (el, t) => { if (el && el.textContent !== t) el.textContent = t; }; tur().paint(); ctx.vt().paint(); ctx.lig().paint(); if (vy === 'gang') ctx.van().paint(); put($('pots'), `${s.pots} ${s.pots === 1 ? 'färgburk' : 'färgburkar'}`); if (s.q.day) G.questsOf(s.q.day).forEach((x, i) => { const d = s.q.done[x.q.id], have = d ? x.n : Math.min(x.n, G.questHave(s, x)); put($('q-t' + i), d ? 'Klart' : `${fmt(have)} av ${x.n}`); const m = $('q-m' + i); if (m) m.style.width = have / x.n * 100 + '%'; });
    const cv = document.querySelector('.tv-b canvas'); if (!cv || !cv.offsetWidth || cv._k) return; tur().still(cv, sel); const b = document.querySelector('.tv [data-bana][aria-pressed=true]'), sc = b.parentNode, q = b.getBoundingClientRect(), z = sc.getBoundingClientRect(); if (q.left < z.left || q.right > z.right) sc.scrollLeft += q.left - z.left - 24; // den valda banan ska synas i raden
  };
  const keep = f => { const o = document.querySelector('.tv .scroll'), sc = o ? o.scrollLeft : 0; f(); ctx.sfx('good'); ctx.redraw(); const n = document.querySelector('.tv .scroll'); if (n) n.scrollLeft = sc; };
  const sig = () => { const s = ctx.s, x = s.rund; return JSON.stringify([vy, s.q.day, s.q.done, s.stars, top(), s.side, s.r9, s.r18, s.m9, s.m18, s.mot, s.vun, s.ap, G.VINST(Rivaler.at(s, sel || 0)).map(d => s.discs[d.id]), x.k, x.h, x.st, sel, size, tur().sig(), ctx.pk().sig(), ctx.vt().sig(), ctx.ft().sig(), ctx.van().sig(), ctx.lig().sig(), vy !== 'liga' && ctx.lig().prick, vy !== 'gang' && ctx.van().prick]); };
  const canWin = () => { const s = ctx.s; return G.RIVALS.some((_, k) => G.rivalOpen(s, k) && !s.stars[k]); };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-vy],[data-duel],[data-bana],[data-hal],[data-tv],[data-utm],[data-vem]'); if (!b) return; const D = b.dataset, s = ctx.s;
    if (D.vy) { vy = D.vy; ctx.sfx('good'); ctx.redraw(); $('panel').scrollTop = 0; } else if (D.duel) intro(+D.duel); else if (D.bana) keep(() => { sel = +D.bana; }); else if (D.hal) keep(() => { size = +D.hal; }); else if (D.utm) utmana(D.utm); else if (D.vem) visa(D.vem);
    else if (D.tv === 'on') ctx.K().resume(); else if (D.tv === 'in') ctx.K().accept(); else if (D.tv === 'solo') tur().fri(() => ctx.play({ k: sel, n: size, falt: size === 18 ? falt() : undefined })); else if (D.tv === 'mot') tur().fri(() => { const id = Rivaler.at(s, sel); ctx.play({ k: sel, n: 9, rv: id, lvl: Rivaler.level(s, id) }); });
  });
  return { html, paint, sig, till, toss, stop, start, visa, pris, canWin, get on() { return !!D; }, get state() { return D; } };
};
