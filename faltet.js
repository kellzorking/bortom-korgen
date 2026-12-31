// Bortom korgen – öppna fältet: kasta så långt det går med vilken disc som helst, få PB på varje disc och träna armen.
// Falt är fältet och räkningen, utan grafik. Faltet är kortet i fliken, listorna och det som visas efter kastet. Själva kastet görs i runda.js, precis som på banan, och ritas av banvy.js.
const Falt = (() => {
  const { ID } = Rivaler, LEN = 190, BRED = 13, KANT = 42, NARA = .1; // meter: så långt fältet räcker, halva bredden på det klippta och till gränsen
  // Gängets längsta kast på fältet, kortast först. Siffrorna finns i logic.js, för märkena behöver dem också
  const REK = Object.entries(G.FALTREK).map(([id, [m, disc]]) => ({ id, m, disc })).sort((a, b) => a.m - b.m);
  const rek = s => [...REK, ...G.vanner(s).filter(k => k.m > 0).map(k => ({ id: 'v' + k.id, m: k.m, disc: k.disc, van: k }))].sort((a, b) => a.m - b.m); // gänget i spelet och vännerna på topplistan
  const bana = () => { // ett rakt fält utan träd och vind, med samma mått som banorna har i kast.js
    const h = { ...G.roundHoles(4, 0, 9, 2)[0], len: LEN, par: 5, b: [0, 0], haz: [], tr: 0, up: 0, wind: 0, q: '', sig: 0, is: 0, g: 1 }; return { h, L: { k: 0, D: LEN, len: LEN, g: 1, w: BRED, ob: KANT, par: 5, trees: [], haz: [], falt: 1, mid: Array.from({ length: 49 }, (_, i) => [0, LEN * i / 48]) } };
  };
  const discar = s => [...new Set([...Object.keys(s.discs).filter(id => id !== G.borta(s.rund)), ...G.SLOTS.filter(sl => !Object.keys(s.discs).some(id => G.DISC[id].slot === sl)).map(sl => G.LOAN[sl])])].map(id => G.DISC[id]).sort((a, b) => G.reach(a) - G.reach(b) || a.i - b.i); // allt man äger, och klubbens lånedisc för en sort man saknar. Inte discen som Niklas Anttila har sprungit iväg med
  const matt = r => r.ob ? 0 : Math.floor(Math.hypot(r.end[0], r.end[1]) / NARA + 1e-6) * NARA; // hela decimetrar från utkastet
  const langst = s => { let m = 0, id = ''; for (const k in s.fpb) if (s.fpb[k] > m) { m = s.fpb[k]; id = k; } return { m, id }; }, nasta = s => { const { m } = langst(s); return rek(s).find(x => x.m >= m) || null; }; // nasta: den i gänget man ska kasta längre än nu
  // Kastet bokförs. gult: 1 om släppet var i det gula. matta: 0 i Fältkampen, där kasten inte är till för att gå långt. Ger allt som är värt att visa
  const bokfor = (s, id, r, gult, matta = 1) => {
    const m = +matt(r).toFixed(1), old = s.fpb[id] || 0, pb = !!matta && m > old, top = langst(s).m, a = G.armNiva(s), w = G.wornLevel(s, id); s.fan++; s.steps++; s.fap += r.rent ? 4 : gult ? 2 : 1; if (gult) G.slit(s, id, r.rent); if (pb) s.fpb[id] = m;
    return { m, old, pb, ut: !!r.ob, rent: r.rent, gult, x: r.end[0], slagen: pb ? rek(s).filter(x => x.m >= top && x.m < m) : [], langst: pb && m > top, arm: G.armNiva(s) > a ? G.armNiva(s) : 0, niv: G.wornLevel(s, id) > w ? G.wornLevel(s, id) : 0, got: G.earn(s, G.payUnit(s) * ((r.rent ? 6 : gult ? 3 : 0) + (pb ? 20 : 0))) };
  };
  return { LEN, REK, rek, bana, discar, matt, langst, nasta, bokfor };
})();

const Faltet = ctx => {
  const { ID } = Rivaler, { fmt } = G, NB = '\u00a0', m1 = x => x.toFixed(1).replace('.', ','), pc = x => Math.round(x * 100), och = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' och ' + a[a.length - 1] : a[0] || '', U = () => ctx.tur(), K = () => ctx.K(), pb = id => ctx.s.fpb[id] || 0;
  // Det de säger när du kastar längre än de har gjort. Påhittat, som allt annat de säger
  const RAD = { liam: 'WOW! Kan du lära mig det där? Nu? Kan vi göra det nu?', william: 'Jag springer och hämtar den! Jag är redan på väg!', wiggo: 'Jag kunde också, men jag är trött i armen.', dady: 'Långt är bra. Rakt är bättre.', lars: 'Den hann längre än röken. Snyggt.', tommy: 'Hoppsan! Då får jag öppna en burk till!', theo: 'Vänta bara tills jag har vuxit klart.', tobias: 'Jag mätte tre gånger. Det stämmer.', patrik: 'Jag såg inte ens var den landade.', robin: 'Kasta om det där med forehand så snackar vi.', hoch: 'Snyggt. Nu gör du om det upp och ner.', discking: 'Då får jag väl ta ut Shryken i morgon.', sebbe: 'Okej. Det där kände jag ända hit.', jonssons: 'Då vet jag vad jag gör i kväll. Grattis!' };
  const heter = x => x.van ? x.van.name : ID[x.id].short, esc = x => String(x).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), ansikte = x => x.van ? ctx.van().ansikte(x.van) : U().face(x.id);
  let kasse = 0, senast = null, flik = 'disc', vald = ''; // kasse: kedjorna från det här besöket, senast: det förra kastet

  // ---------- Kastarmen och discen man tränar ----------
  const arm = () => { const s = ctx.s, l = G.armNiva(s), a = G.ARM[l - 1] || 0, b = G.ARM[l]; return { l, p: b ? (s.fap - a) / (b - a) * 100 : 100, full: !b }; };
  const slitage = id => { const n = ctx.s.wear[id] || 0, l = G.wornLevel(ctx.s, id), a = G.WORN[l - 1] || 0, b = G.WORN[l]; return { l, p: b ? (n - a) / (b - a) * 100 : 100 }; };
  const stapel = p => `<i class="ft-m"><u style="width:${p.toFixed(1)}%"></u></i>`;

  // ---------- Kortet i fliken ----------
  const html = () => {
    const s = ctx.s, a = arm(), L = Falt.langst(s), n = Falt.nasta(s), alla = Falt.discar(s), matta = alla.filter(d => pb(d.id)).length;
    return `${ctx.fk().kort()}<section class="flt"><div class="flt-t"><span class="flt-d">${ctx.look(L.id || s.hand || G.LOAN.d)}</span><div><h2>Fri träning</h2><p>${L.m ? `Ditt längsta kast är <b>${m1(L.m)}${NB}m</b> med ${G.DISC[L.id].name}.` : 'Kasta så långt du kan och se vad varje disc går för. Du får ett PB på var och en.'}</p></div></div>
      <div class="flt-a"><span><b>Kastarm nivå ${a.l}</b>${a.l ? `<em>+${pc(G.armMul(s) - 1)}${NB}% längd i matcher</em>` : '<em>Varje kast tränar armen</em>'}</span>${stapel(a.p)}</div>
      <button class="go alt" type="button" data-flt="">Till fältet</button><p class="flt-n">${L.m ? `${matta} av ${alla.length} discar har PB.${n ? ` Nästa att slå: ${esc(heter(n))}, ${m1(n.m)}${NB}m.` : ' Du kastar längst av alla.'}` : 'Träningen märks i matcher, miniturneringen och ligan.'}</p></section>`;
  };
  const sig = () => { const s = ctx.s; return JSON.stringify([s.fan, s.fap, s.hand, Object.keys(s.discs).length, s.vkort, ctx.fk().sig()]); };

  // ---------- Ute på fältet ----------
  const start = id => {
    if (K().on) return; const s = ctx.s, rack = Falt.discar(s), d = rack.find(x => x.id === id) || rack.find(x => x.id === s.fsd) || rack.find(x => x.id === s.hand) || rack[rack.length - 1], B = Falt.bana(); kasse = 0; senast = null; flik = 'disc'; s.fsd = d.id;
    K().falt({ ...vy, rack, d, ...B, flaggor: Falt.rek(s).map(x => ({ m: x.m, col: x.van ? ctx.van().col(x.van) : ID[x.id].col, namn: heter(x), van: !!x.van })) }); K().ropa(`<b>Öppna fältet</b><i>${s.fan ? 'Välj disc och kasta så långt du kan' : 'Dra ända bak och släpp i det gula'}</i>`, 'info', 2200);
  };
  const vy = { // det som skiljer sig från en runda. runda.js frågar när något ska ritas och säger till när discen har landat
    falt: 1, plats: 'Öppna fältet', ut: 'Lämna fältet', fraga: 'Alla PB och all träning sparas efter varje kast.', pottord: 'Kedjor från det här besöket',
    skylt: d => { vald = d.id; return `<b class="ft-pb">PB</b><span><i>${d.kn || d.name}</i><strong>${pb(d.id) ? m1(pb(d.id)) + NB + 'm' : 'inget än'}</strong></span>`; },
    skyltord: d => `${d.name}, ${pb(d.id) ? `PB ${m1(pb(d.id))} meter` : 'inget PB än'}. Visa alla discar`,
    stall: (_, d) => { const a = arm(), w = slitage(d.id), v = G.vana(ctx.s, d.id); return `<span class="ft-r"><b>Arm ${a.l}</b>${stapel(a.p)}<strong>+${pc(G.armMul(ctx.s) - 1)}${NB}%</strong></span><span class="ft-r"><b>Disc ${w.l}</b>${stapel(w.p)}<strong>+${pc(v)}${NB}%</strong></span>`; },
    stallord: 'Kastarmen och discen. Visa vad träningen ger',
    pott: () => kasse ? `<b>${SPR.icon('chain')}${fmt(kasse)}</b>` : '',
    lapp: d => pb(d.id) ? m1(pb(d.id)) : 'ny', // under discen i raden
    cad: P => P.p > .995 ? `Full kraft ger ungefär ${Math.round(P.dist)}${NB}m` : `${Math.round(P.dist)}${NB}m, ${Math.round(P.p * 100)}${NB}% kraft`,
    linje: d => [pb(d.id), (n => n ? heter(n) : '')(Falt.nasta(ctx.s))], // den rosa linjen, och flaggan som ska synas tydligast
    tavlan: hur => lista(hur || 'disc'),
    kastat: (r, gult, d) => { ctx.s.fsd = d.id; senast = { d, ...Falt.bokfor(ctx.s, d.id, r, gult) }; kasse += senast.got; ctx.save(); },
    landat: () => {
      const o = senast, sid = Math.round(Math.abs(o.x)), hall = o.x > 0 !== G.mir(ctx.s) ? 'höger' : 'vänster', v = o.slagen[o.slagen.length - 1]; let t = '', ms = 1500;
      if (o.ut) t = 'Utanför fältet, så det mäts inte'; else if (o.pb) { ms = 2400; t = o.old ? `PB med ${o.d.name}, ${m1(o.m - o.old)}${NB}m längre` : `Första PB med ${o.d.name}`; } else t = `${m1(o.old - o.m)}${NB}m från ditt PB${sid > 5 ? `, ${sid}${NB}m åt ${hall}` : ''}`;
      if (v) ms = 4200; if (o.pb && (o.old || v)) { ctx.sfx(v ? 'ace' : 'perf'); ctx.buzz([20, 40, 30]); K().fest(!!v); } else if (!o.ut) ctx.sfx('good');
      K().facit(`<b>${o.ut ? 'Utanför' : `${m1(o.m)}${NB}m`}</b><i>${t}</i>${v ? `<i class="ft-s">${ansikte(v)}<span><b>Längre än ${o.slagen.length > 2 ? `${v.van ? esc(heter(v)) + ' och ' : ''}${o.slagen.length - (v.van ? 1 : 0)} ${v.van ? 'till' : 'andra'}` : och(o.slagen.map(x => esc(heter(x))))}!</b>${v.van ? 'Dela listan, så ser alla det.' : `”${RAD[v.id]}”`}</span></i>` : ''}`, 'ft' + (o.pb ? ' fest' : o.ut ? ' aj' : ''), 'Kasta igen', ms, () => { K().igen(); if (o.arm) { ctx.toast(`Kastarmen nådde nivå ${o.arm}: ${o.arm}${NB}% längre kast i matcher`); ctx.sfx('up'); } if (o.niv) ctx.toast(`${o.d.name} är inkastad till nivå ${o.niv}`, ctx.look(o.d.id)); }); // nivåerna visas när resultatet har försvunnit
    },
  };

  // ---------- Listorna: PB på varje disc, gängets längsta kast och träningen ----------
  const discrad = d => `<button type="button" data-ftd="${d.id}" class="${d.id === vald ? 'nu' : ''}"><span>${ctx.look(d.id)}</span><b>${d.name}</b><strong>${pb(d.id) ? m1(pb(d.id)) : '–'}</strong></button>`;
  const FL = {
    disc: ['Discar', () => { const a = Falt.discar(ctx.s).sort((x, y) => pb(y.id) - pb(x.id) || G.reach(y) - G.reach(x)); return `<div class="ft-g">${a.map(discrad).join('')}</div><p>PB i meter. Tryck på en disc för att kasta med den.</p>`; }],
    gang: ['Gänget', () => { const L = Falt.langst(ctx.s), a = [...Falt.rek(ctx.s).map(x => ({ ...x, namn: esc(heter(x)) })), ...(L.m ? [{ id: 'me', m: L.m, disc: L.id, namn: 'Du' }] : [])].sort((x, y) => y.m - x.m || (x.id === 'me' ? 1 : -1)); return `<div class="tu-t ft-t">${a.map((x, i) => `<div class="${x.id === 'me' ? 'me' : ''}"><b>${i + 1}</b>${ansikte(x)}<u>${x.namn}</u><small>${G.DISC[x.disc].name}</small><strong>${m1(x.m)}</strong></div>`).join('')}</div>${L.m ? '' : '<p>Kasta ett kast så är du med på listan.</p>'}`; }],
    arm: ['Träning', () => { const s = ctx.s, a = arm(), d = G.DISC[vald], w = slitage(vald); return `<div class="ft-x"><div><h3>Kastarm nivå ${a.l} av ${G.ARM.length}</h3>${stapel(a.p)}<p>${a.l ? `Dina kast går <b>${pc(G.armMul(s) - 1)}${NB}% längre</b>.` : 'Första nivån ger 1\u00a0% längre kast.'}${a.full ? ' Starkare än så blir den inte.' : ` ${G.ARM[a.l] - s.fap} poäng till nästa nivå.`}</p></div><div><h3>${d.name} nivå ${w.l}</h3>${stapel(w.p)}<p>Det gula är <b>${pc(G.vana(s, vald))}${NB}% bredare</b> med den här discen.</p></div></div><p>Varje kast ger armen 1 poäng, i det gula 2 och ett rent kast 4. Discen kastas in i samma takt som på banan.</p><p>Träningen räknas i matcher mot gänget, i miniturneringen och i ligan. I andra rundor och i utmaningar mellan vänner är det lika för alla.</p>`; }],
  };
  const lista = hur => { // hur: vilken flik som ska vara öppen
    if (hur) flik = hur; let val = ''; const inne = () => `<div class="seg wide" role="group" aria-label="Vad vill du se">${Object.entries(FL).map(([k, [n]]) => `<button type="button" data-ftf="${k}" aria-pressed="${k === flik}">${n}</button>`).join('')}</div><div class="ft-l">${FL[flik][1]()}</div>`;
    ctx.show(`<div class="col ft-d"><h2>Öppna fältet</h2><div id="ft-i">${inne()}</div><div class="fot"><button class="go wide" data-close type="button">Tillbaka</button></div></div>`, x => { const i = x.querySelector('#ft-i'); i.onclick = e => { const b = e.target.closest('[data-ftf],[data-ftd]'); if (!b) return; if (b.dataset.ftf) { flik = b.dataset.ftf; ctx.sfx('good'); i.innerHTML = inne(); } else { val = b.dataset.ftd; ctx.close(); } }; }, () => { if (val && K().on) K().valj(val); });
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-flt]'); if (!b || b.disabled) return; const id = b.dataset.flt; if (document.getElementById('dlg').open) ctx.close(); start(id); });
  return { html, sig, start, m1, get senast() { return senast; } };
};
