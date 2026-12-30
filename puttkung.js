// Bortom korgen – Puttkungen: hela gänget puttar från samma ställe och backar en meter i taget. Två missar och man är ute, sist kvar är dagens puttkung.
// Putten är reglerna och räkningen, utan grafik. Puttkung är kortet i fliken, tävlingen och resultatet. Själva putten görs i runda.js, precis som på banan.
const Putten = (() => {
  const { ID, ALLA } = Rivaler, START = 4, LANGST = 10, LIV = 2, VIND = 1.5;
  const VASS = { patrik: .8, sebbe: .76, discking: .74 }; // Patrik siktar längst av alla, och Sebbe och Discking ska vara svåra att slå: så mycket mindre är deras spridning
  const HUM = [.95, 1.5, 1.9]; // Theo puttar som pappa tills han missar
  const hash = t => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 2147483647; return h; };
  const avst = i => Math.min(LANGST, START + i), extra = i => Math.max(0, i - (LANGST - START)) * VIND; // från tio meter blåser det upp i stället, lite mer för varje putt
  // Dagens tävling: banan, vinden och den i gänget som är kung på morgonen
  const dagens = (dag, top) => { const f = Kast.slump(1 + hash('putt' + dag) % 1e9), k = Math.floor(f() * (top + 1)), vind = Math.round(f() * 3), kung = ['patrik', 'sebbe', 'patrik', 'discking', 'dady', 'sebbe', 'theo', 'tobias'][Math.floor(f() * 8)]; return { k, vind, kung, sd: 1 + Math.floor(f() * 1e7) }; };
  const ny = (lvl, d) => ({ lvl, vind: d.vind, i: 0, sp: ['me', ...ALLA.map(r => r.id)].map(id => ({ id, me: id === 'me', liv: LIV, ut: -1, satta: 0, langst: 0, nu: null })) }); // ut: omgången då man åkte ut, nu: hur putten gick i den här omgången
  const jag = T => T.sp[0], inne = T => T.sp.filter(p => p.liv > 0), vind = T => Math.min(12, T.vind + extra(T.i));
  // En i gänget puttar. Ger samma svar som Kast.sink: { inn, tap, var, a, b }
  const putta = (T, p, f = Math.random, C) => { // C: läget på banan, behövs bara när putten ska visas
    const r = ID[p.id], m = avst(T.i), z = r.pu * Rivaler.LVL[T.lvl] * (VASS[p.id] || 1) * (r.hum ? HUM[LIV - p.liv] : 1) * m * (1 + .02 * vind(T)); return Kast.sink(C || { L: { D: m }, pos: [0, 0], g: 1 }, Kast.gauss(f) * z, Kast.gauss(f) * z * .72, { m, rx: Kast.RX, ry: Kast.RY });
  };
  const bokfor = (T, p, inn) => { p.nu = inn ? 1 : 0; if (inn) { p.satta++; p.langst = Math.max(p.langst, avst(T.i)); } else if (!--p.liv) p.ut = T.i; };
  // Omgången är slut. Åkte alla som var kvar ut samtidigt får de putta om. Ger { ut: [de som åkte ut], om, klar }
  const stang = T => { const ut = T.sp.filter(p => p.ut === T.i), kvar = inne(T); let om = false; if (!kvar.length) { om = true; for (const p of ut) { p.liv = 1; p.ut = -1; } } return { ut: om ? [] : ut, om, klar: !om && kvar.length === 1 }; };
  const nasta = T => { T.i++; for (const p of T.sp) p.nu = null; };
  // Är du ute puttar de andra klart utan att du ser på
  const klart = (T, f) => { while (inne(T).length > 1) { nasta(T); for (const p of inne(T)) bokfor(T, p, !!putta(T, p, f).inn); stang(T); } };
  const plats = (T, p) => 1 + T.sp.filter(q => q !== p && (q.liv > 0 || q.ut > p.ut) && !(p.liv > 0)).length;
  const lista = T => T.sp.map(p => ({ ...p, pl: plats(T, p) })).sort((a, b) => a.pl - b.pl || b.me - a.me);
  const sek = p => p.satta * 8; // så många sekunders inkomst är puttarna värda
  const burkar = lvl => 3 + lvl; // färgburkar för dagens första vinst
  const give = (s, T, dag) => {
    const me = jag(T), pl = plats(T, me), vann = pl === 1, forst = vann && s.pud !== dag, sekunder = sek(me) + (vann ? 150 : 0), pots = forst ? burkar(T.lvl) : 0, o = { pl, vann, forst, pots, got: G.earn(s, G.payUnit(s) * sekunder), rek: me.satta > s.pub, upp: 0 };
    s.pun++; s.steps++; s.pots += pots; s.pub = Math.max(s.pub, me.satta); if (vann) { s.puw++; s.pud = dag; s.puh = Math.max(s.puh, T.lvl); if (me.liv === LIV) s.puf++; if (T.lvl === s.pul && s.pul < 4) o.upp = ++s.pul; } return o;
  };
  return { START, LANGST, LIV, avst, vind, dagens, ny, jag, inne, putta, bokfor, stang, nasta, klart, plats, lista, sek, burkar, give };
})();

const Puttkung = ctx => {
  const { ID } = Rivaler, { fmt } = G, { LIV } = Putten, NB = '\u00a0', TAL = ['noll', 'en', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio', 'tio', 'elva', 'tolv'], ORD = ['', 'etta', 'tvåa', 'trea', 'fyra', 'femma', 'sexa', 'sjua', 'åtta', 'nia', 'tia'];
  const U = () => ctx.tur(), top = () => G.locOf(ctx.s.maxKast), kort = id => id === 'me' ? 'Du' : ID[id].short, och = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' och ' + a[a.length - 1] : a[0] || '', utse = id => id === 'me' ? ctx.look5() : ID[id].look, puttar = n => `${n}${NB}${n === 1 ? 'putt' : 'puttar'}`, stor = x => x[0].toUpperCase() + x.slice(1);
  const D = () => Putten.dagens(G.dayKey(), top()), kung = () => ctx.s.pud === G.dayKey() ? 'me' : D().kung;
  // v: när de vinner, f: när de kom tvåa efter dig. Påhittade, som allt annat de säger
  const RAD = {
    patrik: { v: ['Monokeln ljuger aldrig.', 'Jag såg den i kedjorna innan jag släppte.'], f: ['Jag behöver putsa monokeln.', 'Bra puttat. Får jag känna på puttern?'] },
    robin: { v: ['Och då puttade jag ändå med forehand.', 'Vem sa att det inte går med forehand?'], f: ['Okej, jag kanske ska lära mig en backhandputt.', 'En gång till. Nu värmer jag upp först.'] },
    jonssons: { v: ['Tio meter är knappt ett kast för mig.', 'Kort var det. Men i satt den.'], f: ['Backa till hundra meter så tar vi om det.', 'Jag var redan på väg till nästa utkast.'] },
    tobias: { v: ['Samma putt varje gång. Så enkelt är det.', 'Jag gjorde inget särskilt. Flera gånger om.'], f: ['En enda putt stack iväg. Den räckte visst.', 'Snyggt. Jag har inget att klaga på.'] },
    dady: { v: ['Man måste inte göra det snyggt. Man måste göra det igen.', 'Jag väntade bara på att ni skulle missa.'], f: ['Jag hade glasögonen på mig och allt.', 'Du gjorde det som jag brukar göra. Bra.'] },
    hoch: { v: ['Jag hade en trickputt i bakfickan, men den behövdes inte.', 'Nästa gång puttar jag mellan benen.'], f: ['Jag skulle ha kört trickputten.', 'Gick den in? Okej, respekt.'] },
    discking: { v: ['Det står ju king i namnet.', 'Säg till Sebbe att jag har kronan.'], f: ['En gång är ingen gång.', 'Njut. I morgon är det en ny dag.'] },
    sebbe: { v: ['Kronan sitter där den ska.', 'Ni får gärna öva på det där.'], f: ['Låna den bara. Jag vill ha kronan tillbaka.', 'Bra. Nu vet jag vem jag ska slå i morgon.'] },
    theo: { v: ['Jag är bättre än pappa. Skriv upp det.', 'Jag blev inte ens arg!'], f: ['Pappa sa att jag ska säga grattis. Grattis.', 'Kedjorna var sura i dag. Inte jag.'] },
    lars: { v: ['Jag puttade i takt med askan.', 'Lugnt och fint. Någon som har eld?'], f: ['Jag fick rök i ögat. Bra puttat.', 'En rökpaus till, så hade jag haft det.'] },
    tommy: { v: ['Kung! Burken får bära kronan!', 'Stadig hand. Den andra skakar, men den puttar inte.'], f: ['Jag blev för uppskruvad. Bra puttat!', 'Går det att putta med tomahawk? Jag ska kolla.'] },
  };
  const KRYSS = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  let niv = 0, T = null, dag = '', duell = false; // niv: vald nivå, 0 är den högsta. T: tävlingen som pågår. duell: ni är två kvar och ser varandras puttar
  const niva = () => niv >= 1 && niv <= ctx.s.pul ? niv : ctx.s.pul, kronan = id => `<span class="pk-k">${SPR.icon('crown')}${U().face(id)}</span>`, hjarta = p => `<i class="pk-l" role="img" aria-label="${p.liv} av ${LIV} liv kvar">${Array.from({ length: LIV }, (_, i) => `<u class="${i < p.liv ? '' : 'x'}"></u>`).join('')}</i>`;

  // ---------- Kortet i fliken ----------
  const html = () => {
    const s = ctx.s, k = kung(), d = D(), m = s.pul; return `<section class="puk"><div class="pk-t">${kronan(k)}<div><h2>Puttkungen</h2><p>${k === 'me' ? `<b>Du är dagens puttkung.</b> ${s.puw > 1 ? `${s.puw} segrar totalt.` : 'Första kronan.'}` : `<b>${ID[k].short} är kung i dag.</b> Ta kronan på ${ctx.locName(d.k)}.`}</p></div></div>${s.pun ? '' : `<p>Hela gänget puttar och backar en meter i taget. Två missar och du är ute. Sist kvar vinner.</p>`}${m > 1 ? `<div class="seg wide" role="group" aria-label="Motståndet">${[1, 2, 3, 4].map(n => `<button type="button" data-pkn="${n}" aria-pressed="${n === niva()}" ${n > m ? 'disabled' : ''}>Nivå${NB}${n}</button>`).join('')}</div>` : ''}<button class="go tung" type="button" data-pk="go">${k === 'me' ? 'Putta igen' : `Putta om kronan`}</button><p class="pk-n">${k === 'me' ? `Kronan är din till midnatt.` : `Dagens första vinst ger ${Putten.burkar(niva())}${NB}färgburkar.`}${s.pub ? ` Du har satt som mest ${puttar(s.pub)}.` : ''}</p></section>`;
  };
  const sig = () => { const s = ctx.s; return JSON.stringify([kung(), s.pun, s.puw, s.pul, s.pub, niva(), G.dayKey()]); };

  // ---------- Tävlingen ----------
  const lapp = () => { const m = Putten.avst(T.i); ctx.K().putta({ m, vind: Putten.vind(T), nr: T.i }); }; // ställer upp nästa putt
  const nyTavling = () => { if (ctx.K().on) return; const d = D(); dag = G.dayKey(); T = Putten.ny(niva(), d); duell = false; ctx.K().tavling({ k: d.k, seed: d.sd, vind: d.vind, ...vy }); ctx.K().ropa(`<b>Puttkungen</b><i>Två missar och du är ute</i>`, 'info', 2000); lapp(); };
  const vy = { // det som skiljer sig från en runda. runda.js frågar när något ska ritas och säger till när discen har landat
    skylt: () => `<b>${T.i + 1}</b><span><i>Putt</i><strong>${Putten.avst(T.i)}${NB}m</strong></span>`,
    skyltord: () => `Putt ${T.i + 1} från ${Putten.avst(T.i)} meter. Visa ställningen`,
    stall: huvud => { const me = Putten.jag(T), n = Putten.inne(T), x = n.length === 2 && me.liv && n.find(p => !p.me), rad = p => `<span class="${p.me ? 'du' : ''}">${huvud(utse(p.id))}<b>${kort(p.id)}</b>${hjarta(p)}</span>`; return rad(me) + (x ? rad(x) : `<em>${n.length} av ${T.sp.length} är kvar</em>`); },
    pott: () => `<b>${SPR.icon('chain')}${fmt(Putten.sek(Putten.jag(T)) * G.payUnit(ctx.s))}</b>`,
    cad: () => { const n = Putten.inne(T).length, me = Putten.jag(T); return n === 2 ? 'Ni är två kvar' : me.liv === 1 ? 'Missar du nu är du ute' : Putten.vind(T) > T.vind ? 'Det blåser upp' : Putten.avst(T.i) === Putten.LANGST ? 'Längre bort än så här blir det inte' : `${stor(TAL[n] || n + '')} är kvar`; },
    tavlan: () => ctx.show(`<div class="col tu-d"><p>Putt ${T.i + 1}, ${Putten.avst(T.i)}${NB}meter</p><h2>Ställningen</h2>${lista(T.sp.length, 1)}<p>Alla puttar från samma ställe och backar en meter i taget. Från tio meter blåser det upp i stället. Två missar och man är ute.</p><button class="go wide" data-close type="button">Tillbaka</button></div>`),
    fraga: 'Ger du upp räknas inte tävlingen.',
    satt: r => { const me = Putten.jag(T); duell = Putten.inne(T).length === 2; Putten.bokfor(T, me, !!r.inn); },
    landat: () => { // din putt är klar: de andra puttar, i duellen så att du ser det
      const K = ctx.K(), a = T.sp.filter(p => !p.me && p.liv > 0); if (duell && a.length === 1) return K.visa(a[0].id, C => Putten.putta(T, a[0], Math.random, C), r => { Putten.bokfor(T, a[0], !!r.inn); facit(); }); for (const p of a) Putten.bokfor(T, p, !!Putten.putta(T, p).inn); facit();
    },
  };
  const facit = () => { // allas puttar i den här omgången
    const K = ctx.K(), me = Putten.jag(T), r = Putten.stang(T), inn = me.nu === 1, ut = r.ut.filter(p => !p.me), arg = T.sp.find(p => p.id === 'theo' && p.nu === 0 && p.liv > 0), miss = T.sp.filter(p => p.nu === 0 && !p.me), vann = r.klar && me.liv > 0;
    const t = r.om ? 'Alla missade, så ni puttar om' : vann ? `${och(ut.map(p => kort(p.id)))} är ute. Kronan är din` : ut.length ? `${och(ut.map(p => kort(p.id)))} är ute` : arg ? 'Theo missade och är inte glad' : miss.length ? `${och(miss.map(p => kort(p.id)))} missade` : inn ? 'Alla satte den' : 'Alla andra satte den';
    const rutor = `<div class="pk-r">${T.sp.map(p => `<span class="${p.nu === null ? 'ute' : p.nu ? 'inn' : 'miss'} ${p.me ? 'me' : ''}">${U().face(p.id)}${p.nu === null ? '' : `<em>${p.nu ? SPR.icon('check') : KRYSS}</em>`}${hjarta(p)}</span>`).join('')}</div>`, slut = r.klar || me.liv < 1; if (vann) ctx.sfx('ace');
    K.facit(`<b>${vann ? 'Sist kvar!' : me.liv < 1 ? 'Du är ute' : inn ? 'I kedjorna' : 'Miss'}</b>${rutor}<i>${t}</i>`, 'facit' + (vann ? ' fest' : ''), slut ? 'Visa resultatet' : 'Nästa putt', slut ? 3000 : T.i < 2 && !miss.length ? 1500 : 2300, () => { if (!slut) { Putten.nasta(T); return lapp(); } if (!r.klar) Putten.klart(T); resultat(); });
  };

  // ---------- Resultatet ----------
  const lista = (n, tyst) => { const L = Putten.lista(T), a = L.filter((p, i) => i < n || p.me); return `<div class="tu-t pk-l2">${a.map((p, i) => `<div class="${p.me ? 'me' : ''}" style="--i:${tyst ? 0 : a.length - i}"><b>${p.pl}</b>${U().face(p.id)}<u>${p.me ? 'Du' : ID[p.id].short}</u><small>${p.liv > 0 ? T.klar ? 'puttkung' : hjarta(p) : `ute på ${Putten.avst(p.ut)}${NB}m`}</small><strong>${p.satta}</strong></div>`).join('')}</div>`; };
  const resultat = () => {
    const s = ctx.s, me = Putten.jag(T), L = Putten.lista(T), o = Putten.give(s, T, dag), v = L[0], tva = L.find(p => !p.me); T.klar = 1; ctx.save(); const vem = o.vann ? tva : v, a = RAD[vem.id][o.vann ? 'f' : 'v'], ord = a[s.pun % a.length]; let igen = false; ctx.sfx(o.vann ? 'ace' : 'good');
    const byte = [...(o.got ? [['chain', `${fmt(o.got)} kedjor`]] : []), ...(o.pots ? [['pot', `${o.pots} färgburkar`]] : []), ...(o.upp ? [['crown', `Nivå ${o.upp} är öppen`]] : [])];
    ctx.show(`${o.vann ? U().konf(46, 0, 1) + U().konf(10) : ''}<div class="col tu-d pk-s"><p>${ctx.locName(D().k)}, nivå ${T.lvl}</p><h2>${o.vann ? 'Du är puttkung!' : `${ID[v.id].short} tog hem det`}</h2><div class="pk-b">${SPR.icon('crown')}<img src="${U().glad(utse(v.id))}" alt=""></div><p class="pk-c"><b>${ID[vem.id].short}:</b> ”${ord}”</p>${lista(o.vann ? 4 : 3)}${o.vann ? '' : `<p>${me.pl === 2 || o.pl === 2 ? 'Du var sist ut. Så nära.' : `Du kom ${ORD[o.pl] || o.pl + ':a'} av ${T.sp.length}.`}${o.rek && me.satta > 3 ? ' Fler puttar än någonsin.' : ''}</p>`}${byte.length ? `<div class="tu-x pk-x">${byte.map(([x, y]) => `<span>${SPR.icon(x)}${y}</span>`).join('')}</div>` : ''}<div class="two tu-2"><button class="go alt" type="button" data-close>Klar</button><button class="go tung" type="button" id="pk-igen">${o.upp ? `Till nivå ${o.upp}` : 'En gång till'}</button></div></div>`, x => { x.querySelector('#pk-igen').onclick = () => { igen = true; ctx.close(); }; }, () => { if (o.upp) niv = 0; if (ctx.K().on) ctx.K().stop(); T = null; ctx.redraw(); if (igen) nyTavling(); });
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-pk],[data-pkn]'); if (!b || b.disabled) return; if (b.dataset.pkn) { niv = +b.dataset.pkn; ctx.sfx('good'); ctx.redraw(); } else nyTavling(); });
  return { html, sig, start: nyTavling, get T() { return T; } };
};
