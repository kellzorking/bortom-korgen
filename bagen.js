// Bortom korgen – fliken Bagen: väskan, discen i handen, butiken, samlingen, tillverkarna och discar som byter ägare.
const Bagen = ctx => {
  const esc = x => String(x).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), pct = x => '+' + Math.round(x) + '\u00a0%', num = x => String(x).replace('.', ',').replace('-', '−'), jars = n => n === 1 ? '1 färgburk' : n + ' färgburkar';
  let sort = 'd';

  // ---------- Hur en disc ser ut: egen färgning går före plasten ----------
  const lvl = id => G.discLevel(ctx.s.discs[id] || 0), look = (id, plain) => { const y = ctx.s.dyed[id]; return y ? Dye.svg(y, plain ? '' : y.name) : SPR.discSvg(G.DISC[id], Math.max(1, lvl(id)), plain); };
  const key = id => id + lvl(id) + JSON.stringify(ctx.s.dyed[id] || 0), hand = (id = ctx.s.hand) => Scene.setDisc(id ? key(id) : '', () => look(id, true));

  // väskan ute på banan: storlek och färgerna på discarna i den
  const kit = () => { const s = ctx.s; return { n: G.nDiscs(s) ? G.BAGS.indexOf(G.bagTier(s)) : -1, hues: G.SLOTS.flatMap(sl => s.bag[sl]).slice(0, 8).map(id => G.DISC[id].hue) }; };

  // ---------- Väskan ----------
  const TOP = [ // handtag och remmar, ritade ovanför varje väska
    '<path d="M70 44 C70 4 142 4 142 44 M194 44 C194 4 266 4 266 44" stroke="#dfe8ef" stroke-width="11"/><path d="M70 44 C70 4 142 4 142 44" stroke="#b9c7d2" stroke-width="3"/>',
    '<path d="M22 44 C40 -8 296 -8 314 44" stroke="#0d5f55" stroke-width="13"/><path d="M22 44 C40 -8 296 -8 314 44" stroke="#ffd33d" stroke-width="2.500" stroke-dasharray="7 6"/><rect x="138" y="1" width="60" height="13" rx="6" fill="#ffd33d" stroke="none"/>',
    '<path d="M138 44 V22 q0-12 12-12 h36 q12 0 12 12 V44" stroke="#ff4b94" stroke-width="9"/><path d="M40 44 C36 14 92 10 96 44 M240 44 C244 10 300 14 296 44" stroke="#141a3a" stroke-width="14"/><path d="M40 44 C36 14 92 10 96 44 M240 44 C244 10 300 14 296 44" stroke="#ff4b94" stroke-width="2.500" stroke-dasharray="6 6"/>',
    '<path d="M262 44 V16 M298 44 V16" stroke="#9aa6b5" stroke-width="6"/><path d="M256 12 H304" stroke="#ffd33d" stroke-width="13"/><rect x="34" y="16" width="120" height="30" rx="9" fill="#ffd33d" stroke="none"/><path d="M34 30 h120" stroke="#c98f10" stroke-width="3"/>',
  ];
  const pocket = sl => { const s = ctx.s, per = G.bagTier(s).per, ids = [...s.bag[sl]].sort((a, b) => G.DISC[a].fl[0] - G.DISC[b].fl[0]); return `<div class="pk">${ids.map(id => `<button type="button" data-disc="${id}" aria-label="${G.DISC[id].name}">${look(id)}</button>`).join('')}${Array.from({ length: per - ids.length }, () => `<button type="button" class="free" data-sort="${sl}" aria-label="Tom plats, ${G.SLOT[sl].name.toLowerCase()}"><i></i></button>`).join('')}</div>`; };
  const tag = sl => { const v = G.slotSum(ctx.s, sl), t = G.SLOT[sl]; return `<span><b>${t.name}</b>${t.eff} ${pct(v)}</span>`; };
  const bag = () => { const s = ctx.s, b = G.bagTier(s), i = G.BAGS.indexOf(b), nx = G.bagNext(s); return `<div class="bagpic b${i}"><svg class="strap" viewBox="0 0 336 44" fill="none" stroke-linecap="round" aria-hidden="true">${TOP[i]}</svg><div class="body"><div class="rw">${pocket('f')}${pocket('d')}</div><div class="lab">${tag('f')}${tag('d')}</div><div class="rw">${pocket('p')}${pocket('m')}</div><div class="lab low">${tag('p')}${tag('m')}</div></div></div><p class="note under"><b>${b.name}.</b> ${nx ? `${nx.name} får du vid ${nx.at} olika discar, med ${['', '', 'två', 'tre', 'fyra'][nx.per]} platser per sort.` : 'Större än så här blir det inte utan bygglov.'}</p>${G.isBest(s) ? '' : '<button class="go" type="button" data-pack>Packa det starkaste</button>'}`; };

  // ---------- I handen ----------
  const wear = id => { const s = ctx.s, l = G.wornLevel(s, id), n = s.wear[id] || 0, nx = G.WORN[l], pv = G.WORN[l - 1] || 0; return { l, nx, p: nx ? (n - pv) / (nx - pv) * 100 : 100, left: nx - n }; };
  const own = () => { const s = ctx.s, id = s.hand; if (!id) return ''; const w = wear(id); return `<div class="bar"><h2>I handen</h2></div><div class="own"><button type="button" data-disc="${id}" aria-label="${G.DISC[id].name}">${look(id)}</button><div><h3>${G.DISC[id].name}</h3><p>Inkastad nivå ${w.l}, dina kast +${w.l * 25}\u00a0%</p><div class="mile"><i id="own-m" style="width:${w.p}%"></i></div><p id="own-t"></p></div><button class="go alt" type="button" data-dye="${id}">${G.dyeFree(s) ? 'Färga den, första är gratis' : 'Färga om'}</button></div>`; };

  // ---------- Butiken ----------
  const shop = () => { const s = ctx.s; return `<div class="bar"><h2>Discbutiken</h2><span class="pots">${SPR.icon('pot')}<b>${jars(s.pots)}</b></span></div><div class="shelf">${G.shopOf(G.dayKey()).map(d => { const sold = G.shopSold(s, d.id), p = G.PRICE[d.rar], n = s.discs[d.id] || 0; return `<div class="r${d.rar}"><button type="button" data-disc="${d.id}" aria-label="${d.name}">${SPR.discSvg(d, Math.max(1, lvl(d.id)))}</button><b>${d.name}</b><span>${n ? `Du har ${n}` : G.RAR[d.rar].name}</span><button type="button" class="buy ${!sold && s.pots >= p ? 'can' : ''}" data-get="${d.id}" ${sold ? 'disabled' : ''} style="--f:${sold ? 0 : Math.min(1, s.pots / p).toFixed(2)}"><span>${sold ? 'Såld' : p + ' burkar'}</span></button></div>`; }).join('')}</div><p class="note under">Tre nya varje dag. Färgburkar får du av uppdrag, dueller och dagens första runda.</p>`; };

  // ---------- Samlingen ----------
  const hos = d => Rivaler.ID[d.av], ens = n => /[sxz]$/.test(n) ? n : n + 's'; // hos: motståndaren som har discen i sin bag. ens: Robins, Tobias
  const cell = d => { const s = ctx.s, n = s.discs[d.id] || 0; return `<button type="button" data-disc="${d.id}" class="${n ? G.inBag(s, d.id) ? 'eq' : '' : 'no'}">${look(d.id)}<span>${d.name}</span><u>${n ? `nivå ${lvl(d.id)}` : d.av ? `hos ${hos(d).short}` : G.RAR[d.rar].name}</u></button>`; };
  const wall = () => { const s = ctx.s, n = G.nDiscs(s), of = (sl, av) => G.DISCS.filter(d => d.slot === sl && !d.av === !av).sort((a, b) => a.fl[0] - b.fl[0] || a.i - b.i), vinst = of(sort, 1); return `<div class="bar" id="wall"><h2>Samlingen</h2><span>${n} av ${G.DISCS.length} discar, allt +${n * 3}\u00a0%</span></div><div class="seg wide" role="group" aria-label="Vilken sort">${G.SLOTS.map(sl => `<button type="button" data-sort="${sl}" aria-pressed="${sl === sort}">${G.SLOT[sl].name}</button>`).join('')}</div><div class="grid">${of(sort).map(cell).join('')}</div><p class="note under">Du hittar discar på banan. Gul ram betyder att den ligger i bagen, och dubbletter höjer nivån.</p><div class="bar low"><h3>Vinner du av gänget</h3><span>${vinst.filter(d => s.discs[d.id]).length} av ${vinst.length}</span></div><div class="grid">${vinst.map(cell).join('')}</div><p class="note under">Varje nivå du slår en motståndare på ger en disc ur dennes bag.</p>`; };
  const brands = () => { const s = ctx.s, n = G.setCount(s); return `<div class="bar"><h2>Tillverkare</h2><span>${n ? `${n} hela serier, allt +${n * 5}\u00a0%` : 'En hel serie: allt +5\u00a0%'}</span></div><div class="quests">${Object.entries(G.BRANDS).map(([b, name]) => { const all = G.brandDiscs(b).length, h = G.brandHave(s, b); return `<div class="${h === all ? 'done' : ''}"><span>${name}</span><b>${h} av ${all}</b><div class="mile"><i style="width:${h / all * 100}%"></i></div></div>`; }).join('')}</div><button class="go alt" type="button" data-accept>Jag har fått en disc</button>`; };
  const VYER = { bag: ['Bagen', () => bag() + own()], butik: ['Butiken', () => shop()], saml: ['Samlingen', () => wall() + brands()] }; let vy = 'bag';
  const html = () => `<div class="flik"><div class="seg wide" role="group" aria-label="Vad vill du se">${Object.entries(VYER).map(([k, [n]]) => `<button type="button" data-bv="${k}" aria-pressed="${k === vy}">${n}</button>`).join('')}</div></div>${VYER[vy][1]()}`;
  const sig = () => { const s = ctx.s; return JSON.stringify([vy, s.discs, s.bag, s.hand, G.wornLevel(s), s.dyed, s.dyes, s.perks.bag, s.pots, s.shop, G.dayKey(), sort]); };
  const paint = () => { const m = document.getElementById('own-m'), t = document.getElementById('own-t'); if (!m) return; const w = wear(ctx.s.hand), x = w.nx ? `${G.fmt(w.left)} perfekta kast till nästa nivå` : 'Färdig inkastad'; m.style.width = w.p + '%'; if (t.textContent !== x) t.textContent = x; };
  const go = sl => { sort = sl; ctx.redraw(); };

  // Bagen är full för den sorten: välj vilken som ska ut
  const byta = (x, id, end) => {
    const s = ctx.s, w = x.querySelector('#swap'), put = x.querySelector('#put'); put.hidden = true; put.parentNode.classList.remove('par'); w.innerHTML = `<p><b>Det är fullt. Vilken ska ut?</b></p><div class="two">${s.bag[G.DISC[id].slot].map(o => `<button type="button" class="out" data-out="${o}">${look(o)}<span>${G.DISC[o].name}<br>${pct(G.discPct(s, o))}</span></button>`).join('')}</div>`;
    w.onclick = e => { const b = e.target.closest('[data-out]'); if (b && G.bagPut(s, id, b.dataset.out)) end(); }; w.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };

  // ---------- En disc: flygtal, flygbana och vad man kan göra med den ----------
  const open = id => {
    const s = ctx.s, d = G.DISC[id], n = s.discs[id] || 0, l = lvl(id), nx = G.COPIES[l], on = n && G.inBag(s, id), t = G.SLOT[d.slot], NAMES = ['Speed', 'Glide', 'Turn', 'Fade'];
    ctx.show(`<div class="sheet disc"><div class="top"><div><h2>${d.name}</h2><p>${G.maker(d)}. ${G.RAR[d.rar].name} ${t.name.toLowerCase()}${d.nk ? ', nykomling' : ''}${d.av && n ? `, ur ${ens(hos(d).short)} bag` : ''}</p></div><button class="x" data-close type="button" aria-label="Stäng">✕</button></div>
      <div class="face ${n ? '' : 'miss'}">${look(id)}<div class="nums">${d.fl.map((x, i) => `<span><b>${num(x)}</b>${NAMES[i]}</span>`).join('')}</div></div>
      <p>${d.text}</p><div class="path">${SPR.flight(d)}<p class="small">Högerhänt backhand. <span><i class="k1"></i> motvind</span> <span><i class="k2"></i> medvind</span></p></div>
      ${n ? `<p><b>${pct(G.discPct(s, id))} ${t.on}</b> när den ligger i bagen. Du har ${n}. ${nx ? `Vid ${nx} får den ${G.PLAST[l]} och ger ${pct(G.pctAt(s, d, l + 1))}.` : 'Finare än så här blir den inte.'}</p>
      <p><b>${G.vana(s, id) ? `Gula fältet ${pct(G.vana(s, id) * 100)} bredare` : 'Ingen fördel än'}</b> i matcher och miniturneringar. ${G.vana(s, id) >= .25 ? 'Bredare blir det inte.' : `Den är inkastad till nivå ${wear(id).l}${wear(id).nx ? `, ${wear(id).left} kvar till nästa` : ''}. Släpp i det gula på banan eller öppna fältet ger 2, rena kast 5.`}</p>
      <div class="flt-b"><p>${s.fpb[id] ? `<b>Ditt PB är ${ctx.ft().m1(s.fpb[id])}\u00a0m.</b>` : '<b>Inget PB än.</b> Hur långt går den?'}</p><button class="go alt" type="button" data-flt="${id}">Till fältet</button></div>
      <div id="swap"></div><button class="go ${on ? 'alt' : ''}" type="button" id="put">${on ? 'Ta ur bagen' : 'Lägg i bagen'}</button><div class="two"><button class="go alt" type="button" id="hold" ${s.hand === id ? 'disabled' : ''}>${s.hand === id ? 'I handen' : 'Kasta med den'}</button><button class="go alt" type="button" id="tint">Färga</button>${G.canGive(s, id) ? '<button class="go alt" type="button" id="give">Ge bort en</button>' : ''}</div>` : d.av ? `<p><b>Den vinner du av ${hos(d).short}.</b> Slå ${hos(d).short} på nivå ${d.niv} så är den din. I bagen ger den ${pct(G.pctAt(s, d, 1))} ${t.on}.</p><button class="go" type="button" id="hos">Visa ${hos(d).short}</button>` : `<p><b>Du har den inte än.</b> ${G.shopOf(G.dayKey()).some(x => x.id === id) && !G.shopSold(s, id) ? 'Den finns i butiken i dag.' : `${G.RAR[d.rar].name === 'Vanlig' ? 'Den brukar dyka upp på banan.' : 'Leta på banan och titta in i butiken.'}`} I bagen ger den ${pct(G.pctAt(s, d, 1))} ${t.on}.</p>`}</div>`, x => {
      const q = i => x.querySelector('#' + i), end = () => { ctx.sfx('buy'); ctx.close(); ctx.redraw(); ctx.save(); }; if (!n) { if (d.av) q('hos').onclick = () => { ctx.close(); ctx.visa(d.av); }; return; }
      q('put').onclick = () => { if (on ? G.bagOut(s, id) : G.bagPut(s, id)) return end(); byta(x, id, end); };
      q('hold').onclick = () => { s.hand = id; s.steps++; hand(); end(); ctx.toast(`Nu kastar du med ${d.name}`, look(id)); }; q('tint').onclick = () => { ctx.close(); ctx.dye(id); }; if (q('give')) q('give').onclick = () => { ctx.close(); give(id); };
    });
  };

  // ---------- Ge bort och ta emot: discen reser som en kod i ett vanligt meddelande ----------
  const give = id => {
    const s = ctx.s, d = G.DISC[id]; let code = ''; ctx.show(`<div class="sheet"><div class="top"><h2>Ge bort en ${d.name}</h2><button class="x" data-close type="button" aria-label="Stäng">✕</button></div><div class="face solo">${SPR.discSvg(d, 1)}</div><p>Du har ${s.discs[id]} och behåller ${s.discs[id] - 1}. Discen reser i ett meddelande som du klistrar in i er chatt, och den går att ta emot en gång.</p><label for="nick"><b>Ditt namn</b></label><input id="nick" maxlength="12" autocomplete="off" placeholder="Så heter du på paketet"><textarea id="msg" readonly aria-label="Meddelandet" hidden></textarea><button class="go" type="button" id="wrap">Slå in och kopiera</button></div>`, x => {
      const nick = x.querySelector('#nick'), m = x.querySelector('#msg'), b = x.querySelector('#wrap'); nick.value = s.nick;
      b.onclick = async () => { if (!code) { const nr = G.giveAway(s, id); if (!nr) return; s.nick = nick.value.trim(); code = G.packGift({ id, nr, name: s.nick || 'Din kompis' }); nick.disabled = true; m.hidden = false; m.value = `${s.nick || 'Din kompis'} skickar en ${d.name} till dig i Bortom korgen!\nKopiera hela meddelandet, öppna menyn i spelet och tryck på Jag har fått en kod.\n${code}${ctx.van().bifoga()}`; ctx.save(); ctx.redraw(); }
        try { await navigator.clipboard.writeText(m.value); b.textContent = 'Kopierat, klistra in i chatten'; ctx.sfx('up'); } catch { m.focus(); m.select(); b.textContent = 'Markerat, välj Kopiera själv'; } };
    });
  };
  // Discen man har vunnit av en motståndare: den snurrar in, och går att lägga direkt i bagen
  const siffror = d => `<div class="nums fyra">${d.fl.map((x, i) => `<span><b>${num(x)}</b>${['Speed', 'Glide', 'Turn', 'Fade'][i]}</span>`).join('')}</div>`;
  const vunnen = (r, over) => {
    const s = ctx.s, d = r.disc, m = hos(d), inne = G.inBag(s, d.id); s.seen.new_bag = 1;
    ctx.show(`<div class="col vinst" style="--c:${m.col}"><p>${over}</p><h2>${r.isNew ? `${d.name} är din!` : `En ${d.name} till`}</h2><div class="snurr"><i></i><div>${look(d.id)}</div><img src="${Figur.pic(m.look, [-20, -95, 42], 170)}" alt=""></div>${siffror(d)}<p>${d.text}</p><p>${r.isNew ? `<b>${G.RAR[d.rar].name} ${G.SLOT[d.slot].name.toLowerCase()}.</b> I bagen ger den ${pct(G.discPct(s, d.id))} ${G.SLOT[d.slot].on}.${inne ? ' Den ligger redan där.' : ''}` : r.up ? `Den når nivå ${r.lvl} och ger ${pct(G.discPct(s, d.id))} ${G.SLOT[d.slot].on}.` : `Nu har du ${s.discs[d.id]}.${G.COPIES[r.lvl] ? ` Vid ${G.COPIES[r.lvl]} når den nivå ${r.lvl + 1}.` : ''}`}</p><div id="swap"></div><div class="fot ${inne ? '' : 'par'}">${inne ? '' : '<button class="go alt" type="button" id="put">Lägg i bagen</button>'}<button class="go" data-close type="button">Ta emot</button></div></div>`, x => {
      const b = x.querySelector('#put'), end = () => { ctx.sfx('buy'); ctx.close(); ctx.save(); }; setTimeout(() => ctx.sfx('find'), 260); if (b) b.onclick = () => { if (G.bagPut(s, d.id)) end(); else byta(x, d.id, end); };
    });
  };
  const present = (r, over, under, btn) => ctx.show(`<div class="col"><p>${over}</p><h2>${r.disc.name}</h2><div class="crewpic">${look(r.disc.id)}</div><p>${r.disc.text}</p><p>${under || (r.isNew ? r.inn ? 'Den ligger redan i bagen.' : 'Ny i samlingen.' : r.up ? `Den når nivå ${r.lvl}.` : `Nu har du ${ctx.s.discs[r.disc.id]}.`)}</p><button class="go wide" data-close type="button">${btn}</button></div>`);
  const take = g => { const r = G.takeGift(ctx.s, g); if (!r) { ctx.toast('Den discen har du redan tagit emot'); return; } ctx.s.seen.new_bag = 1; ctx.save(); ctx.redraw(); ctx.sfx('ace'); Scene.burst(.5, .35, 60, ['#ffd33d', '#fff', '#ff4b94'], 200); present(r, `En present från <b>${esc(g.name)}</b>`, '', 'Tack!'); };

  // ---------- Någon har skrivit sitt namn på discen ----------
  const THANKS = ['Farmor Gull bjuder på fika nästa gång.', 'Kott-Kenta hade letat i rätt träd hela tiden.', 'Skeppar Sonja gör honnör.', 'Trollet Tryggve gömmer den direkt.', 'Is-Inga ler. Det knakar lite.', 'Flygledar-Folke ger dig förtur i luften.', 'Kapten Krater har saknat den sedan 1974.', 'Rost-Robert blir så glad att en skruv lossnar.', 'Ringmästar Rut ber publiken resa sig.'];
  const owned = r => { const s = ctx.s, d = r.disc, who = G.RIVALS[r.who].name; let back = false; ctx.show(`<div class="col"><h2>Den har en ägare</h2><div class="crewpic">${SPR.discSvg(d, 1)}</div><p>Du hittade en ${G.RAR[d.rar].name.toLowerCase()} <b>${d.name}</b>. På undersidan står det <b>${who}</b> med tuschpenna.</p><button class="go wide" type="button" id="back">Lämna tillbaka, få ${jars(G.BACK[d.rar])}</button><button class="go alt wide" data-close type="button">Behåll den</button></div>`, x => { x.querySelector('#back').onclick = () => { back = true; ctx.close(); }; }, () => {
    if (!back) { G.giveDisc(s, d); s.seen.new_bag = 1; ctx.toast(`${d.name} följer med dig. ${who} letar vidare.`, look(d.id)); }
    else { const g = G.returnDisc(s, d); ctx.sfx('up'); ctx.toast(`${THANKS[r.who]} +${jars(g.pots)}`, CAST.rivals[r.who]); if (g.thanks) { s.seen.new_bag = 1; present(g.thanks, `Du har lämnat tillbaka ${s.back} discar, och ryktet går. Den här låg vid din korg i morse:`, '', 'Så snällt'); } } ctx.save(); ctx.redraw();
  }); };

  document.addEventListener('click', e => {
    const c = e.target.closest('[data-bv],[data-pack],[data-sort],[data-get],[data-dye]'); if (!c) return; const s = ctx.s, D = c.dataset;
    if (D.bv) { vy = D.bv; ctx.sfx('good'); ctx.redraw(); document.getElementById('panel').scrollTop = 0; }
    else if (D.pack !== undefined) { G.packBest(s); s.steps++; ctx.sfx('up'); ctx.redraw(); ctx.save(); }
    else if (D.sort) { vy = 'saml'; go(D.sort); if (c.classList.contains('free')) document.getElementById('panel').scrollTop = 0; }
    else if (D.dye) ctx.dye(D.dye);
    else if (D.get) { const r = G.buyDisc(s, D.get); if (!r) { const p = G.PRICE[G.DISC[D.get].rar]; ctx.toast(`Du har ${jars(s.pots)} och den kostar ${p}`); return; } ctx.sfx('find'); ctx.toast(r.isNew ? r.inn ? `${r.disc.name} ligger i bagen` : `Ny disc: ${r.disc.name}` : r.up ? `${r.disc.name} når nivå ${r.lvl}` : `${r.disc.name}, en till`, look(r.disc.id)); ctx.redraw(); ctx.save(); }
  });
  return { html, sig, paint, open, look, kit, hand, take, owned, present, vunnen, siffror, ens, go };
};
