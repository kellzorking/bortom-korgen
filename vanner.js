// Bortom korgen – topplistan med vännerna. Listan byggs av korten som följer med i chatten, för spelet har ingen egen server.
// Lista är räkningen, utan grafik. Vanner är kortet under Gänget, rutan där man delar och det som visas när man har klistrat in något.
const Lista = (() => {
  // Grenarna i topplistan. v: värdet, högst är bäst. Bäst får 3 poäng, tvåan 2 och trean 1, lika värden delar plats
  const GREN = [
    { id: 'med', namn: 'Medaljer', v: k => k.med, sort: 'medaljer på banorna' },
    { id: 'mot', namn: 'Gänget', v: k => k.mot, sort: 'nivåer slagna i gänget' },
    { id: 'seg', namn: 'Segrar', v: k => k.lig + k.tur, sort: 'vunna ligor och miniturneringar' },
    { id: 'rek', namn: 'Banrekord', v: (k, L) => L.filter(x => hallare(L, x.b).includes(k)).length, sort: 'banor där man har bästa rekordet' },
    { id: 'kron', namn: 'Kronor', v: k => k.kron, sort: 'vunna puttkronor' },
    { id: 'vt', namn: 'Världstouren', v: (k, L) => Varld.BANOR.filter(b => vhallare(L, b.id).includes(k)).length, sort: 'världsbanor där man har bästa rekordet' }, // bara när vännernas rekord har kommit via nätet
    { id: 'falt', namn: 'Längsta kast', v: k => G.nyarLang(k) ? 0 : k.m, sort: 'meter på öppna fältet' },
  ];
  const BANOR = G.LOCS.map((_, b) => ({ b })), bast = (K, b) => { const a = K.map(k => k.r9[b]).filter(x => x !== undefined); return a.length ? Math.min(...a) : undefined; }, hallare = (K, b) => { const m = bast(K, b); return m === undefined ? [] : K.filter(k => k.r9[b] === m); };
  const vbast = (K, id) => { const a = K.map(k => (k.vt || {})[id]).filter(x => x !== undefined); return a.length ? Math.min(...a) : undefined; }, vhallare = (K, id) => { const m = vbast(K, id); return m === undefined ? [] : K.filter(k => (k.vt || {})[id] === m); };
  const grenar = K => GREN.filter(g => g.id !== 'vt' || K.some(k => !k.me && k.vt));
  const varde = (g, k, K) => g.id === 'vt' ? g.v(k, K) : g.id === 'rek' ? BANOR.filter(({ b }) => hallare(K, b).includes(k)).length : g.v(k);
  const gren = (g, K) => { const a = K.map(k => ({ k, v: varde(g, k, K) })); return a.map(x => ({ ...x, pl: 1 + a.filter(y => y.v > x.v).length })).map(x => ({ ...x, p: x.v > 0 ? Math.max(0, 4 - x.pl) : 0 })).sort((x, y) => y.v - x.v || (y.k.me ? 1 : 0) - (x.k.me ? 1 : 0) || x.k.name.localeCompare(y.k.name)); };
  const total = K => { const p = new Map(K.map(k => [k, 0])); for (const g of grenar(K)) for (const x of gren(g, K)) p.set(x.k, p.get(x.k) + x.p); const a = K.map(k => ({ k, v: p.get(k) })); return a.map(x => ({ ...x, pl: 1 + a.filter(y => y.v > x.v).length })).sort((x, y) => y.v - x.v || (y.k.me ? 1 : 0) - (x.k.me ? 1 : 0) || x.k.name.localeCompare(y.k.name)); };
  // Rekorden på alla arton hålen på Världstouren, som text på nätet: krokhol:-3;maple:2
  const mittVt = s => Object.fromEntries(Varld.BANOR.filter(b => s.vr[b.id + 0] !== undefined).map(b => [b.id, s.vr[b.id + 0]])), packVt = o => Object.entries(o).map(([id, x]) => id + ':' + x).join(';'), lasVt = t => Object.fromEntries(String(t || '').split(';').map(x => x.split(':')).filter(([id, x]) => Varld.ID[id] && /^-?\d{1,3}$/.test(x)).map(([id, x]) => [id, +x]));
  const veckaUr = t => (/(?:^|;)v:([\u4e00-\u8dff]{2,400})(?:;|$)/.exec(String(t || '')) || [])[1] || ''; // rundan på Veckans bana, se vecka.js. Äldre utgåvor hoppar över den
  const alla = s => [{ ...G.mittKort(s), vt: mittVt(s) }, ...G.vanner(s).map(k => s.vnat[k.id] === undefined ? k : { ...k, vt: lasVt(s.vnat[k.id]) })];
  // Hela listan från nätet. Den som inte är med längre försvinner, den man har dolt förblir dold. Räknas inte som något spelaren har gjort. Svarar med det som har hänt sedan sist
  const natet = (s, rader) => {
    const fore = alla(s), kort = new Map(), hant = []; for (const r of rader) { const m = /BT-[0-9A-Z]{8,200}/.exec(r.kort), k = m && G.readKort(m[0]); if (k && k.id !== s.pid && !(kort.has(k.id) && kort.get(k.id).k.tid >= k.tid)) kort.set(k.id, { k, kod: m[0], vt: packVt(lasVt(r.vt)), ve: veckaUr(r.vt) }); }
    for (const id in s.vnat) if (!kort.has(+id) && s.vkort[id] !== 'x') delete s.vkort[id]; s.vnat = {}; const vv = s.vv; s.vv = {}; for (const [id, x] of kort) { s.vnat[id] = x.vt; if (x.ve) s.vv[id] = x.ve; const c = s.vkort[id], h = c && c !== 'x' && G.readKort(c); if (c !== 'x' && !(h && h.tid > x.k.tid)) s.vkort[id] = x.kod; } G.rensaKort(s);
    const nu = alla(s), jag0 = fore[0], jag = nu[0]; if (fore.length > 1) {
      G.LOCS.forEach((_, b) => { const h = hallare(nu, b); if (hallare(fore, b).includes(jag0) && h.length && !h.includes(jag) && fore.some(k => k.id === h[0].id)) hant.push({ typ: 'rek', k: h[0], b, v: bast(nu, b) }); });
      for (const { id } of Varld.BANOR) { const h = vhallare(nu, id); if (vhallare(fore, id).includes(jag0) && h.length && !h.includes(jag) && fore.some(k => k.id === h[0].id && k.vt)) hant.push({ typ: 'vt', k: h[0], b: id, v: vbast(nu, id) }); }
      for (const k of nu.slice(1)) { const f = fore.find(x => x.id === k.id); if (f) for (const g of GREN) if (g.id !== 'rek' && g.id !== 'vt') { const a = g.v(f), c = g.v(k), m = g.v(jag); if (c > m && a <= g.v(jag0)) hant.push({ typ: 'gren', k, g, v: c, jag: m }); } } }
    return { hant, nya: nu.slice(1).filter(k => !fore.some(f => f.id === k.id)), av: nu.length, vecka: Vecka.hant(s, vv) };
  };
  // Läser alla kort i ett meddelande. Det nyaste av varje vinner. Den som man har tagit bort kommer bara tillbaka när kortet är avsändarens eget, alltså det första
  const las = (s, txt) => { const nya = [], upp = []; let egna = 0; const a = G.readKorten(txt), sista = new Map(); a.forEach((x, i) => { if (x.k.id === s.pid) { egna++; return; } const h = sista.get(x.k.id); if (!h || x.k.tid > h.k.tid) sista.set(x.k.id, { ...x, forst: i === 0 || !!(h && h.forst) }); }); for (const x of sista.values()) { const c = s.vkort[x.k.id]; if (c === 'x') { if (x.forst) nya.push(x); } else if (!c) nya.push(x); else if (G.readKort(c).tid < x.k.tid) upp.push(x); } return { nya, upp, egna, antal: a.length }; };
  const ta = (s, txt) => { // lägger in dem och berättar vad som hände. fore: listan som den var
    const r = las(s, txt), fore = alla(s), var2 = new Map(fore.map(k => [k.id, k])); for (const x of [...r.nya, ...r.upp]) s.vkort[x.k.id] = x.kod; G.rensaKort(s); if (r.nya.length + r.upp.length) s.steps++; const nu = alla(s), ids = new Set([...r.nya, ...r.upp].map(x => x.k.id)), handt = [];
    for (const k of nu) { if (!ids.has(k.id)) continue; const f = var2.get(k.id); if (!f) continue; for (const g of GREN) { const jag0 = varde(g, fore[0], fore), jag1 = varde(g, nu[0], nu), a = varde(g, f, fore), b = varde(g, k, nu); if (b > jag1 && a <= jag0) handt.push({ k, g, v: b, jag: jag1 }); } }
    return { ...r, handt, plats: total(nu).find(x => x.k.me).pl, av: nu.length };
  };
  return { GREN, grenar, gren, total, alla, las, ta, natet, mittVt, packVt, veckaUr, bast, hallare, vbast, vhallare, varde };
})();

const Vanner = ctx => {
  const NB = '\u00a0', rel = G.relTxt, esc = x => String(x).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), och = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' och ' + a[a.length - 1] : a[0] || '', fler = a => a.length > 3 ? `${a.slice(0, 2).join(', ')} och ${a.length - 2} till` : och(a), U = () => ctx.tur(), m1 = x => x.toFixed(1).replace('.', ',');
  const COL = ['#ffb02e', '#4fd0f5', '#8ddb5a', '#c48bff', '#ff8a5c', '#5ee0b8', '#ff8fc4', '#9db7ff'], col = k => k.me ? '#ff4b94' : COL[k.id % COL.length], namn = k => k.me ? 'Du' : esc(k.name), ansikte = k => U().ansikte(k.me ? ctx.look5() : k.look, col(k)), vanner = () => G.vanner(ctx.s);
  const ORD = ['', 'först', 'tvåa', 'trea'], plats = n => ORD[n] || `${n}:a`, visaV = (g, v) => g.id === 'falt' ? v ? m1(v) : '–' : v;
  const NAT = typeof Konto !== 'undefined' && Konto.pa ? Konto.lista : null; // topplistan på nätet, för den som har konto
  let val = 'tot', senast = ''; // val: grenen som visas i kortet

  // ---------- Hur gammalt ett kort är ----------
  const alder = k => { const d = Math.floor((G.minut() - k.tid) / 1440); return d < 1 ? 'i dag' : d === 1 ? 'i går' : `för ${d}${NB}dagar sedan`; };

  // ---------- Kortet under Gänget ----------
  const rad = (x, v, liten = '') => `<button type="button" class="${x.k.me ? 'me' : ''}" data-vk="${x.k.me ? 'jag' : x.k.id}" aria-label="${x.pl}. ${namn(x.k)}, ${v}"><b>${x.pl}</b>${ansikte(x.k)}<u>${namn(x.k)}</u><small>${liten}</small><strong>${v}</strong></button>`;
  const banrekord = K => `<div class="vk-b">${G.LOCS.map((l, b) => { const m = Lista.bast(K, b); if (m === undefined) return ''; const h = Lista.hallare(K, b), jag = h.some(k => k.me); return `<div class="${jag ? 'me' : ''}"><u>${ctx.locName(b)}</u><small>${och(h.slice(0, 2).map(namn))}${h.length > 2 ? ` +${h.length - 2}` : ''}</small><strong>${rel(m)}</strong></div>`; }).join('')}</div>`;
  const varldsrekord = K => `<div class="vk-b">${Varld.BANOR.map(({ id, namn: n }) => { const m = Lista.vbast(K, id); if (m === undefined) return ''; const h = Lista.vhallare(K, id); return `<div class="${h.some(k => k.me) ? 'me' : ''}"><u>${n}</u><small>${och(h.slice(0, 2).map(namn))}${h.length > 2 ? ` +${h.length - 2}` : ''}</small><strong>${rel(m)}</strong></div>`; }).join('')}</div>`;
  const tabell = K => {
    if (val !== 'tot' && !Lista.grenar(K).some(x => x.id === val)) val = 'tot';
    if (val === 'tot') return `<div class="tu-t vk-t">${Lista.total(K).map(x => rad(x, `${x.v}${NB}p`)).join('')}</div><p class="vk-n">Bäst i en gren ger 3 poäng, tvåan får 2 och trean 1.</p>`;
    const g = Lista.GREN.find(x => x.id === val), a = Lista.gren(g, K); return `<div class="tu-t vk-t">${a.map(x => rad(x, visaV(g, x.v), g.id === 'falt' && x.v ? G.DISC[x.k.disc].name : '')).join('')}</div>${g.id === 'rek' ? banrekord(K) : g.id === 'vt' ? varldsrekord(K) : ''}<p class="vk-n">${g.sort[0].toUpperCase() + g.sort.slice(1)}${g.id === 'rek' ? ', 9 hål' : g.id === 'vt' ? ', 18 hål' : ''}.</p>`;
  };
  const nytt = () => { const s = ctx.s; return vanner().length && s.vdel && s.vdel !== G.kortSig(s); }; // man har blivit bättre sedan man delade sist
  // Det som har hänt på listan sedan man tittade sist
  const handelse = x => x.typ === 'rek' ? `<b>${esc(x.namn)} tog ditt rekord på ${ctx.locName(x.b)}</b> med ${rel(x.v)}.` : x.typ === 'vt' ? `<b>${esc(x.namn)} tog ditt rekord på ${Varld.ID[x.b] ? Varld.ID[x.b].namn : ''}</b> med ${rel(x.v)}.` : x.typ === 'ny' ? `<b>${esc(x.namn)} är med på listan.</b>` : `<b>${esc(x.namn)} gick om dig i ${(Lista.GREN.find(g => g.id === x.g) || { namn: '' }).namn.toLowerCase()}.</b> ${visaV({ id: x.g }, x.v)} mot dina ${visaV({ id: x.g }, x.jag)}.`;
  const flikar = K => `<div class="scroll" role="group" aria-label="Välj gren">${[{ id: 'tot', namn: 'Totalt' }, ...Lista.grenar(K)].map(g => `<button type="button" data-vg="${g.id}" aria-pressed="${g.id === val}">${g.namn}</button>`).join('')}</div>`;
  const html = () => {
    const K = Lista.alla(ctx.s), n = K.length - 1;
    if (NAT) { const inne = NAT.inne(), med = NAT.med(), jag = Lista.total(K).find(x => x.k.me), nytt = NAT.nytt(), T = n ? tabell(K) : ''; NAT.sedd();
      const topp = n ? `<div class="bar"><h2>Topplistan</h2><span>Du är ${plats(jag.pl)} av ${K.length}</span></div>${nytt.length ? `<div class="vk-g">${nytt.map(x => `<p>${handelse(x)}</p>`).join('')}</div>` : ''}${flikar(K)}${T}` : `<div class="vk-h">${SPR.icon('cup')}<div><h2>Topplistan</h2><p>${med ? 'Du är först på listan. Bjud in gänget, så har du några att slå.' : 'Se hur du ligger till mot dina vänner. Listan ändras av sig själv när någon spelar.'}</p></div></div>`;
      return `<section class="vkl">${topp}${med ? `<button class="go ${n ? 'alt' : 'tung'}" type="button" data-vn="bjud">Bjud in en vän</button><button class="lank" type="button" data-vn="mitt">Byt namn eller lämna listan</button><p class="vk-n">${NAT.status()}</p>` : `<button class="go tung" type="button" data-vn="${inne ? 'med' : 'in'}">${inne ? 'Gå med på topplistan' : 'Logga in och gå med'}</button><button class="lank" type="button" data-accept>Jag har fått en kod</button>`}</section>`; } if (!n) return `<section class="vkl"><div class="vk-h">${SPR.icon('cup')}<div><h2>Topplistan</h2><p>Se hur du ligger till mot dina vänner. Skicka ditt kort i er chatt, så kan alla som spelar lägga in varandra.</p></div></div><button class="go tung" type="button" data-vk="dela">Skicka mitt kort</button><button class="go alt" type="button" data-accept>Jag har fått ett kort</button></section>`;
    const jag = Lista.total(K).find(x => x.k.me), aldst = vanner().sort((a, b) => a.tid - b.tid)[0];
    return `<section class="vkl"><div class="bar"><h2>Topplistan</h2><span>Du är ${plats(jag.pl)} av ${K.length}</span></div><div class="scroll" role="group" aria-label="Välj gren">${[{ id: 'tot', namn: 'Totalt' }, ...Lista.GREN].map(g => `<button type="button" data-vg="${g.id}" aria-pressed="${g.id === val}">${g.namn}</button>`).join('')}</div>${tabell(K)}
      <button class="go ${nytt() ? '' : 'alt'}" type="button" data-vk="dela">Dela listan i chatten</button><button class="go alt" type="button" data-accept>Jag har fått en lista</button><p class="vk-n">${nytt() ? '<b>Du har nya resultat att visa upp.</b>' : `Listan ändras när någon delar den. ${namn(aldst)} delade senast ${alder(aldst)}.`}</p></section>`;
  };
  const sig = () => JSON.stringify([val, NAT && NAT.sig(), ctx.s.vkort, G.kortSig(ctx.s), ctx.s.vdel, ctx.s.fit, G.dayKey()]);

  // ---------- Dela: eget kort först, sedan alla andras ----------
  const kodade = () => vanner().filter(k => ctx.s.vnat[k.id] === undefined); // de som är med via nätet har bara valt att synas där, så deras kort skickas inte vidare
  const text = () => { const s = ctx.s, K = Lista.alla(s).filter(k => s.vnat[k.id] === undefined || k.me), t = Lista.total(K); return `${K.length > 1 ? `Topplistan i Bortom korgen:\n${t.map(x => `${x.pl}. ${x.k.me ? s.nick : x.k.name}, ${x.v} p`).join('\n')}` : `${s.nick} vill ha med dig på topplistan i Bortom korgen!`}\nKopiera hela meddelandet, öppna menyn i spelet och tryck på Jag har fått en kod.\n${[G.packKort(K[0]), ...kodade().map(k => k.kod)].join('\n')}`; };
  const dela = () => {
    const s = ctx.s, flera = kodade().length; G.nyttId(s); ctx.show(`<div class="sheet"><div class="top"><h2>${flera ? 'Dela topplistan' : 'Skicka ditt kort'}</h2><button class="x" data-close type="button" aria-label="Stäng">✕</button></div><p>${flera ? 'Allas kort följer med. Det räcker att en av er delar, så blir listan lika för alla som klistrar in den.' : 'Klistra in meddelandet i er chatt. När de andra skickar sina kort lägger du in dem här.'}</p><label for="vk-nick"><b>Ditt namn på listan</b></label><input id="vk-nick" maxlength="12" autocomplete="off" placeholder="Skriv ditt namn"><textarea id="vk-msg" readonly aria-label="Meddelandet"></textarea><button class="go" type="button" id="vk-kop">Kopiera meddelandet</button><p>Kortet visar ditt namn, din gubbe och dina resultat i Tävla.</p></div>`, x => {
      const i = x.querySelector('#vk-nick'), m = x.querySelector('#vk-msg'), b = x.querySelector('#vk-kop'); i.value = s.nick; const upd = () => { s.nick = i.value.trim(); m.value = s.nick ? text() : ''; b.disabled = !s.nick; b.textContent = s.nick ? 'Kopiera meddelandet' : 'Skriv ditt namn först'; }; i.oninput = upd; upd();
      b.onclick = async () => { s.vdel = G.kortSig(s); ctx.save(); try { await navigator.clipboard.writeText(m.value); b.textContent = 'Kopierat, klistra in i chatten'; ctx.sfx('up'); } catch { m.focus(); m.select(); b.textContent = 'Markerat, välj Kopiera själv'; } };
    }, () => { ctx.save(); ctx.redraw(); });
  };
  const bifoga = () => { const s = ctx.s; if (!s.nick) return ''; G.nyttId(s); return '\n' + G.packKort(G.mittKort(s)); }; // raden som följer med i utmaningar och gåvor

  // ---------- Ta emot ----------
  const inne = txt => { // det som står i rutan innan man trycker. '' om det inte finns några kort i texten
    const r = Lista.las(ctx.s, txt); if (!r.antal) return null; const n = r.nya.length + r.upp.length, a = [...r.nya, ...r.upp].map(x => x.k.name); return { n, text: n ? `Topplistan får ${n > 1 ? 'kort' : 'ett kort'} från ${fler(a)}.` : r.egna === r.antal ? 'Det där är ditt eget kort. Skicka det till en vän.' : 'Du har redan de här resultaten, eller nyare.' };
  };
  const ta = txt => { const r = Lista.ta(ctx.s, txt); if (r.nya.length + r.upp.length) { ctx.save(); ctx.redraw(); } return r; };
  const efter = r => { // vad som hände på listan
    const f = [...r.nya, ...r.upp].map(x => x.k), h = r.handt.slice(0, 3); let go = false; if (!f.length) return; ctx.sfx('up');
    ctx.show(`<div class="col vk-e"><h2>${r.nya.length ? `${esc(fler(r.nya.map(x => x.k.name)))} är med` : 'Listan är uppdaterad'}</h2><div class="vk-f">${f.slice(0, 5).map(k => `<span>${ansikte(k)}<b>${namn(k)}</b></span>`).join('')}</div>${h.length ? `<div class="vk-g">${h.map(x => `<p><b>${namn(x.k)} gick om dig i ${x.g.namn.toLowerCase()}.</b> ${visaV(x.g, x.v)} mot dina ${visaV(x.g, x.jag)}.</p>`).join('')}</div>` : ''}<p>Du är <b>${plats(r.plats)} av ${r.av}</b> totalt.</p><button class="go wide" type="button" id="vk-se">Visa topplistan</button></div>`, x => { x.querySelector('#vk-se').onclick = () => { go = true; ctx.close(); }; }, () => { if (go) { val = 'tot'; ctx.gang(); } });
  };

  // ---------- En väns kort: ni två sida vid sida, och en bana att ta tillbaka ----------
  const jakt = k => { let b = null; for (let i = 0; i <= G.locOf(ctx.s.maxKast); i++) { const h = k.r9[i], m = ctx.s.r9[i]; if (h === undefined || m !== undefined && m <= h) continue; const d = m === undefined ? 50 + i : m - h; if (!b || d < b.d) b = { i, h, d }; } return b; }; // banan där det är närmast till vännens rekord
  const visa = id => {
    const k = vanner().find(x => x.id === +id); if (!k) return; const K = Lista.alla(ctx.s), jag = K[0], du = K.find(x => x.id === k.id), j = jakt(k); let go = '';
    ctx.show(`<div class="col vk-v"><button class="x" data-close type="button" aria-label="Stäng">✕</button><div class="podium"><span><img src="${Figur.pic(ctx.look5(), 'all', 420)}" alt=""><b>Du</b></span><span><img src="${Figur.pic(k.look, 'all', 420)}" alt=""><b>${namn(k)}</b></span></div><div class="vk-j">${Lista.grenar(K).map(g => { const a = Lista.varde(g, jag, K), b = Lista.varde(g, du, K); return `<div><b class="${a > b ? 'on' : ''}">${visaV(g, a)}</b><span>${g.namn}</span><b class="${b > a ? 'on' : ''}">${visaV(g, b)}</b></div>`; }).join('')}</div>${du.vt ? `<div class="vk-j">${Varld.BANOR.map(v => { const a = jag.vt[v.id], b = du.vt[v.id]; return a === undefined && b === undefined ? '' : `<div><b class="${a !== undefined && !(b <= a) ? 'on' : ''}">${a === undefined ? '–' : rel(a)}</b><span>${v.namn}</span><b class="${b !== undefined && !(a <= b) ? 'on' : ''}">${b === undefined ? '–' : rel(b)}</b></div>`; }).join('')}</div>` : ''}<p>${namn(k)} ${du.vt ? 'fick nya resultat' : 'delade senast'} ${alder(k)}.</p>${j ? `<button class="go wide" type="button" id="vk-ta">Jaga ${rel(j.h)} på ${ctx.locName(j.i)}</button>` : ''}<button class="go alt wide" type="button" id="vk-bort">${du.vt ? 'Dölj på min lista' : 'Ta bort från listan'}</button></div>`, x => {
      const t = x.querySelector('#vk-ta'), b = x.querySelector('#vk-bort'); let n = 0; if (t) t.onclick = () => { go = 'ta'; ctx.close(); }; b.onclick = () => { if (!n++) { b.textContent = 'Säker? Tryck igen'; return; } go = 'bort'; ctx.close(); };
    }, () => { if (go === 'bort') { ctx.s.vkort[k.id] = 'x'; ctx.save(); ctx.redraw(); } else if (go === 'ta') U().fri(() => ctx.play({ k: j.i, n: 9 })); });
  };

  // ---------- Banrekorden på banorna ----------
  const basta = b => { const V = vanner(), m = Lista.bast(V, b); return m === undefined ? null : { m, vem: och(Lista.hallare(V, b).slice(0, 2).map(namn)) }; };
  const rekrad = (b, n) => { const x = n === 9 && basta(b); if (!x) return ''; const m = ctx.s.r9[b]; return m !== undefined && m < x.m ? `Det är bäst av alla på topplistan. ` : m === x.m ? `Det delar du med ${x.vem}. ` : `${x.vem} har ${rel(x.m)}. `; };
  const tog = (b, n, old, nu) => { const x = n === 9 && basta(b); if (!x || nu > x.m || old !== undefined && old < x.m) return ''; return nu < x.m ? `<b>Du tog det från ${x.vem}.</b> ` : old === x.m ? '' : `Nu delar du det med ${x.vem}. `; };

  // Vännernas bästa på en av Världstourens banor, till banans sida
  const vtrad = id => { const V = Lista.alla(ctx.s).slice(1), m = Lista.vbast(V, id); if (m === undefined) return ''; const mitt = Lista.mittVt(ctx.s)[id], vem = och(Lista.vhallare(V, id).slice(0, 2).map(namn)); return mitt !== undefined && mitt < m ? ' Det är bäst av alla på topplistan.' : mitt === m ? ` Det delar du med ${vem}.` : ` ${vem} har ${rel(m)}.`; };
  const bjud = async b => { const t = `${ctx.s.nick || 'Jag'} vill ha med dig på topplistan i Bortom korgen!\n${NAT.SIDA}\nLägg spelet på hemskärmen, skapa ett konto och gå med under Tävla, Gänget.`; try { await navigator.clipboard.writeText(t); b.textContent = 'Kopierat, klistra in i chatten'; ctx.sfx('up'); } catch { ctx.show(`<div class="sheet"><div class="top"><h2>Bjud in en vän</h2><button class="x" data-close type="button" aria-label="Stäng">✕</button></div><p>Kopiera texten och skicka den i er chatt.</p><textarea readonly aria-label="Inbjudan">${esc(t)}</textarea></div>`); } };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-vk],[data-vg],[data-vn]'); if (!b) return; const D = b.dataset;
    if (D.vn) { if (D.vn === 'bjud') bjud(b); else if (D.vn === 'in') NAT.loggain(); else D.vn === 'med' ? NAT.gaMed() : NAT.mitt(); return; }
    if (D.vg) { const o = document.querySelector('.vkl .scroll'), l = o ? o.scrollLeft : 0; val = D.vg; ctx.sfx('good'); ctx.redraw(); const n = document.querySelector('.vkl .scroll'); if (n) { n.scrollLeft = l; const q = n.querySelector('[aria-pressed=true]').getBoundingClientRect(), z = n.getBoundingClientRect(); if (q.left < z.left + 16 || q.right > z.right - 16) n.scrollLeft += q.left - z.left - z.width / 2 + q.width / 2; } } else if (D.vk === 'dela' || D.vk === 'jag') dela(); else visa(D.vk);
  });
  return { html, sig, paint: () => { if (NAT) NAT.titta(); }, get prick() { return !!NAT && NAT.prick(); }, vtrad, dela, bifoga, inne, ta, efter, visa, rekrad, tog, ansikte, col, text };
};
