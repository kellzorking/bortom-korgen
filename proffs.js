// Bortom korgen – mötena med proffsen mellan hålen på Världstouren: Anthony Barela på Maple Hill, Niklas Anttila på Krokhol, Ricky Wysocki på Brewster Ridge och Eveliina Salonen på Ale Vita.
// Proffsen finns på riktigt, men mötena och allt de säger är påhittat. Håll det snällt. Reglerna för när de kommer och vad de ger finns i logic.js, under Mötena med proffsen.
const Proffs = ctx => {
  const NB = '\u00a0', esc = x => String(x).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), lugn = matchMedia('(prefers-reduced-motion:reduce)');
  const VEM = {
    barela: { namn: 'Anthony Barela', kort: 'Anthony', land: 'USA', col: '#e5383b', look: { sk: 1, hs: 1, hc: 0, bd: 3, fit: { h: 'blixt', t: 'blixt', b: 'b4', s: 's4', x: 'sol' } } },
    anttila: { namn: 'Niklas Anttila', kort: 'Niklas', land: 'Finland', col: '#2f6fd8', look: { sk: 1, hs: 4, hc: 3, bd: 0, fit: { h: '', t: 'kors', b: 'b3', s: 's0', x: '' } } },
    wysocki: { namn: 'Ricky Wysocki', kort: 'Ricky', land: 'USA', col: '#8b5cf0', look: { sk: 1, hs: 1, hc: 2, bd: 1, fit: { h: 'rick', t: 'rick', b: 'b6', s: 's6', x: '' } } },
    salonen: { namn: 'Eveliina Salonen', kort: 'Eveliina', land: 'Finland', col: '#16b3a7', look: { sk: 1, hs: 5, hc: 3, bd: 0, glad: 1, fit: { h: 'sol', t: 'sol', b: 'b4', s: 's6', x: '' } } },
  };
  const ansikte = id => `<img src="${Figur.pic(VEM[id].look, [-16, -91, 34], 102)}" alt="" draggable="false">`;

  // ---------- Samtalen efter det första mötet: [proffset säger, du svarar, proffset säger, du svarar …]. Lägg gärna till fler ----------
  const PRAT = {
    barela: [
      ['Du igen! Har du sett en blå disc? Den borde ha landat i går.', 'Nej, tyvärr', 'Då är den nog kvar där uppe. Ett tips så länge: i motvind kastar du lågt och med en stabilare disc. Den andra sorten kommer tillbaka till dig.', 'Lågt och stabilt'],
      ['Vet du vad som är jobbigast med att kasta långt?', 'Vadå?', 'Promenaden.', 'Rimligt', 'På riktigt nu: håll blicken på samma punkt tills discen har lämnat handen. Huvudet vill alltid iväg först.', 'Det ska jag tänka på'],
      ['Jag har övat på att kasta kort i dag. Det gick sådär. Någon ringde från Worcester.', 'Om discen?', 'Den låg i deras fontän. När du lägger upp mot korgen: ta en kortare ansats, men bromsa inte armen. Det är benen som är gasen.', 'Kort ansats, hel arm'],
      ['Får jag fråga en sak? Var tittar du när du puttar?', 'På korgen', 'Hela korgen? Den är ju jättestor. Välj en enda länk i kedjan. Siktar man på allt träffar man ungefär.', 'En länk. Okej'],
      ['Jag skulle ge dig mer kraft, men min läkare säger att det bara går en gång per person.', 'Synd', 'Du får ett tips i stället. Vinkla ner nosen på discen en aning. Pekar den uppåt stannar den i luften och tittar på utsikten.', 'Nosen ner'],
      ['Dammarna här på Maple Hill är vackra. Jag har ungefär fyra discar i varje.', 'Jag har fler', 'Då är vi nästan ett dykarlag. Vid vatten: ta en disc du litar på. Inte en som du hoppas på.', 'Klokt'],
      ['Jag räknade mina steg i ansatsen i dag. Det var fyra. Sedan började jag tänka på det, och då blev det elva.', 'Elva?', 'Jag kom fram till korgen före discen. Räkna inte. Börja lugnt och låt sista steget vara det snabba.', 'Lugnt först'],
    ],
    wysocki: [
      ['Hur mår Rickoschett? Äter den ordentligt?', 'Den äter bark', 'Duktig disc.', 'Den hälsar'],
      ['Jag har räknat träden här. Det blev sjuhundra. Sedan kom en ekorre och jag tappade bort mig.', 'Börja om?', 'Jag har redan börjat om två gånger. Ekorren gör det med flit.', 'Lycka till'],
      ['Alla frågar hur jag puttar. Hundra puttar om dagen, säger jag. Då blir de besvikna.', 'Varför då?', 'De hoppades på en hemlighet. Det där var hemligheten.', 'Den är bra ändå'],
      ['Vet du vad jag gör när en runda går dåligt?', 'Vadå?', 'Jag går långsammare till nästa utkast och äter något. Fråga mig inte i vilken ordning.', 'Jag har en bulle'],
      ['Jag tänkte ge dig en disc till, men jag har redan gett bort den bästa.', 'Jag vet', 'Så nu står jag här med två bananer. Det är inte samma sak. Vill du ha en?', 'Ja tack'],
      ['Säg något på svenska.', 'Lagom', 'Lagom. Fint ord. Jag vet inte riktigt vad jag ska ha det till.', 'Till lunch, kanske'],
      ['Det är en skidort på vintern, det här. Jag provade en gång.', 'Hur gick det?', 'Jag tog ett träd. Det var så jag kom på din disc.', 'Aha'],
    ],
    salonen: [
      ['Moi! Ler du fortfarande?', 'Nästan hela tiden', 'Nästan räcker. Ett tips: välj disc innan du går fram till utkastet. Ska man vela gör man det bäst på avstånd.', 'Bestäm först'],
      ['Jag satte mig på en stubbe i morse. Efter en stund frågade någon om jag kunde flytta mig. Det var en korg.', 'Så gör de här', 'Upphöjda korgar är luriga. Missar du lågt tar stubben emot. Missar du högt är du i nästa kommun. Sikta mitt i kedjan.', 'Mitt i kedjan'],
      ['Jag har spelat innebandy. Går det fel där får man springa ikapp bollen.', 'Det får man här med', 'Ja, men här ligger den still och väntar på en. Det är nästan jobbigare.', 'Den dömer en', 'Låt den. Nästa kast vet ingenting om det förra.', 'Det ska jag säga till det'],
      ['Snabb fråga! Vad tänker du på mellan kasten?', 'Nästa kast', 'Fel svar! Rätt svar är glass. Eller en hund du har träffat. Huvudet behöver rast, precis som benen.', 'Glass. Okej'],
      ['Vet du vad ett bra uppspel är?', 'Ett som är vackert?', 'Ett som ligger nära. Fula uppspel får sätta puttar de också. Kedjorna frågar aldrig hur det såg ut.', 'Nära räcker'],
      ['Ricky sa att det skulle finnas en kanelbulle här.', 'Den är slut', 'Då förstår jag varför han lät så nöjd. Ett tips, nu när vi båda är hungriga: ät innan du blir det. På hål sexton är det för sent.', 'Ät i tid'],
      ['Säg att det blåser precis när du ska putta. Vad gör du?', 'Puttar fort?', 'Väntar! Du har trettio sekunder på dig. Så länge orkar vinden sällan vara elak.', 'Vänta ut den'],
    ],
  };
  // Niklas nästa gånger: han frågar, och sedan beror det på. fr: frågan, nej: om du inte vågar, sk: när han signerar som en vanlig människa, sp: när benen tar över, fo: när han kommer tillbaka
  const IGEN = [
    { fr: 'Moi! Kommer du ihåg mig? Jag har gått en kurs. Den hette Att lämna tillbaka saker. Får jag signera en av dina discar?', nej: 'Förståeligt. Jag hade inte heller litat på mig.', sk: 'Så där. Namn, datum och en liten älg. Titta, jag står kvar! Är du inte stolt?', sp: 'Oj. Nu börjar benen. Säg förlåt till kursledaren!', fo: 'Kursen hade tydligen en del två. Den handlade om att inte ta dem från början.' },
    { fr: 'Hej! Titta på mina sandaler. Man kan inte springa i sandaler. En liten autograf?', nej: 'Klokt. Tårna hade redan börjat röra på sig.', sk: 'Klart! Jag skrev hela mitt namn. Det brukar jag inte hinna.', sp: 'Det GÅR att springa i sandaler!', fo: 'Jag sprang i sandaler. Jag har skavsår på fötterna och på samvetet.' },
    { fr: 'Moi. Du får hålla i min ryggsäck medan jag skriver. Där ligger allt jag äger. Får jag signera?', nej: 'Jag respekterar det. Jag gråter lite, men jag respekterar det.', sk: 'Varsågod. Nu tar jag ryggsäcken och går. Går, alltså. Långsamt.', sp: 'Ryggsäcken är tom! Kiitos!', fo: 'I ryggsäcken låg det en lapp. Läste du den? Det stod förlåt på förhand.' },
    { fr: 'Hej hej! Min psykolog säger att jag måste öva. Får jag hålla i en disc i tio sekunder?', nej: 'Hon sa att du skulle säga så. Hon är väldigt bra.', sk: 'Åtta. Nio. Tio! Här är den. Jag skrev på den också, medan jag ändå räknade.', sp: 'Ett, två … TIO!', fo: 'Vi får börja om på två sekunder, säger hon. Och hon hälsar till dig.' },
  ];
  const GLIMT = [
    d => `Något blåvitt rusar mellan granarna. Det är Niklas. Han vinkar med din ${d}.`, () => 'En hundägare hälsar från en glad finländare som sprang förbi.', d => `PERFEKTI! ropar någon långt borta. Din ${d} verkar flyga bra.`,
    () => 'Det sitter en lapp på utkastet: Snart klar. /N', () => 'En orienterare undrar om det är din finländare. Han har tydligen varit vid tre kontroller.', () => 'Någon snyftar bakom en gran. Det låter finskt.',
  ];

  // ---------- Scenen: hålet i bakgrunden, du till vänster och proffset till höger ----------
  const img = id => ctx.img(id), mjuk = q => q * q * (3 - 2 * q), G2 = 1.98; // G2: gubbens storlek på bilden, i bildpunkter per mått. På en låg bild krymper den, se S.K
  const scen = (x, R) => {
    const bg = x.querySelector('.pf-bg'), cv = x.querySelector('.pf-fg'), g = cv.getContext('2d'), D = Math.min(2, window.devicePixelRatio || 1), S = { folk: [], moln: [], W: 0, H: 0, K: 1, pa: true, sol: 0, ljus: 0, t: 0 }; let t0 = 0, sist = 0, ritad = false;
    const matt = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || w === S.W && h === S.H) return; S.W = w; S.H = h; S.K = Math.min(1.1, h / 232); cv.width = Math.round(w * D); cv.height = Math.round(h * D); ritad = false; };
    const bakgrund = () => { ritad = true; try { const b = Varld.ID[R.vt]; Banvy.still(bg, b.k, false, { h: R.holes[R.h], sc: b.sc }); } catch { bg.hidden = true; } };
    const skiva = (im, r) => (c, X, Y, q) => { c.save(); c.translate(X, Y); c.rotate(q); c.scale(1, .5); if (im.complete && im.naturalWidth) c.drawImage(im, -r, -r, r * 2, r * 2); else { c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = '#ff4b94'; c.fill(); } c.restore(); };
    const damm = (X, Y, n = 3) => { for (let i = 0; i < n; i++) S.moln.push({ x: X + (Math.random() - .5) * 14, y: Y - Math.random() * 5, vx: (Math.random() - .5) * 26, vy: -12 - Math.random() * 18, r: 3 + Math.random() * 5, l: .5 + Math.random() * .3, c: '232,224,204' }); };
    const gnistor = (X, Y, n, cols) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 40 + Math.random() * 130; S.moln.push({ x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, r: 1.6 + Math.random() * 2.4, l: .5 + Math.random() * .5, c: cols[i % cols.length], g: 220 }); } };
    const POS = { std: t => Figur.pose(t), lop: (t, a) => Figur.lop(t, a.disc ? 1 : 0), ga: t => Figur.lop(t * .8, 0, .55), trott: t => Figur.lop(t, 0, 1), hang: t => ({ ...Figur.lop(1.23, 0, 1), t, bob: Math.sin(t * 9) * .5 }), jubel: t => ({ ...Figur.sving(t, 'vila'), up: Math.min(1, .82 + Math.sin(t * 6) * .12), bob: Math.abs(Math.sin(t * 6)) * -3 }), nave: t => ({ ...Figur.pose(t), a: .02 }) };
    const rita = ms => {
      if (!S.pa) return; if (!cv.isConnected) { S.pa = false; return; } requestAnimationFrame(rita); matt(); if (!S.W) return; if (!ritad) bakgrund(); if (!t0) t0 = sist = ms; const dt = Math.min(.05, (ms - sist) / 1000); sist = ms; const t = S.t = (ms - t0) / 1000 + 1; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, S.W, S.H);
      for (const a of S.folk) { for (const m of a.mal) { const q = Math.min(1, (ms - m.t0) / m.d); for (const k in m.till) a[k] = m.fran[k] + (m.till[k] - m.fran[k]) * (m.jamn ? q : mjuk(q)); if (q >= 1) { m.klar = 1; m.f(); } } a.mal = a.mal.filter(m => !m.klar); }
      if (S.sol) { // solen går upp bakom den som ler
        S.ljus = Math.min(1, S.ljus + dt * 1.600); const X = S.sol.x * S.W, Y = S.H - 13 - 78 * S.K, r = Math.max(S.W, S.H) * (.4 + S.ljus * .8), q = g.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, `rgba(255,236,150,${.95 * S.ljus})`); q.addColorStop(.3, `rgba(255,214,70,${.5 * S.ljus})`); q.addColorStop(1, 'rgba(255,214,70,0)'); g.fillStyle = q; g.fillRect(0, 0, S.W, S.H); g.beginPath();
        for (let i = 0; i < 14; i++) { const v = i * 6.2832 / 14 + (lugn.matches ? 0 : t * .22); g.moveTo(X, Y); g.lineTo(X + Math.cos(v - .1) * r, Y + Math.sin(v - .1) * r); g.lineTo(X + Math.cos(v + .1) * r, Y + Math.sin(v + .1) * r); } g.globalAlpha = .62; g.fill(); g.globalAlpha = 1;
      }
      for (const a of [...S.folk].sort((p, q) => p.s - q.s)) {
        if (a.x < -.4 || a.x > 1.4) continue; const X = a.x * S.W, Y = S.H - 13 - a.y * S.K, s = G2 * S.K * a.s; g.fillStyle = 'rgba(6,14,20,.28)'; g.beginPath(); g.ellipse(X, Y + 1, 21 * s * .9, 4.200 * s, 0, 0, 7); g.fill(); if (a.p === 'lop' && Math.random() < dt * 22 * a.s) damm(X - a.v * 12 * a.s, Y, 1);
        if (a.glod > 0) { const r = 86 * s / G2, q = g.createRadialGradient(X, Y - 34 * s, 0, X, Y - 34 * s, r * 1.700); q.addColorStop(0, `rgba(255,214,70,${.75 * a.glod})`); q.addColorStop(1, 'rgba(255,214,70,0)'); g.fillStyle = q; g.fillRect(X - r * 2, Y - 34 * s - r * 2, r * 4, r * 4); }
        g.save(); g.translate(X, Y); g.scale(a.v * s, s); Figur.draw(g, a.L, { ...(POS[a.p] || POS.std)(t + a.f, a), disc: a.disc ? skiva(a.disc, 9) : null }); g.restore(); if (a.L.tar) { g.fillStyle = 'rgba(120,205,255,.55)'; g.beginPath(); g.ellipse(X + a.v * 17, Y + 3, Math.min(26, (t - (a.t0 || t)) * 6), Math.min(5, (t - (a.t0 || t)) * 1.200), 0, 0, 7); g.fill(); }
      }
      if (S.flyg) { const F = S.flyg, q = Math.min(1, (ms - F.t0) / F.d), X = (F.a + (F.b - F.a) * mjuk(q)) * S.W, Y = S.H - 13 - 88 * S.K - Math.sin(q * Math.PI) * 42; g.save(); g.translate(X, Y); g.rotate(Math.sin(q * 6) * .15); g.scale(1, .5); g.rotate(t * 16); const r = 21; if (F.im.complete && F.im.naturalWidth) g.drawImage(F.im, -r, -r, r * 2, r * 2); g.restore(); if (q >= 1) { const f = F.f; S.flyg = null; f(); } }
      S.moln = S.moln.filter(m => { m.l -= dt; if (m.l <= 0) return false; m.x += m.vx * dt; m.y += m.vy * dt; if (m.g) m.vy += m.g * dt; g.fillStyle = `rgba(${m.c},${Math.min(1, m.l * 2).toFixed(2)})`; g.beginPath(); g.arc(m.x, m.y, m.g ? m.r : m.r * (1.500 - m.l), 0, 7); g.fill(); return true; });
    };
    const ny = o => { const a = { x: 0, y: 0, s: 1, v: 1, p: 'std', f: 0, glod: 0, disc: null, mal: [], ...o }; S.folk.push(a); return a; };
    const till = (a, mal, ms, jamn) => { const { p, ...z } = mal; return new Promise(f => { if (lugn.matches || !S.pa) { Object.assign(a, z); return f(); } a.mal.push({ till: z, fran: Object.fromEntries(Object.keys(z).map(k => [k, a[k]])), t0: performance.now(), d: ms, jamn, f }); }); };
    const kasta = (im, a, b, ms) => new Promise(f => { if (lugn.matches || !S.pa) return f(); S.flyg = { im, a, b, d: ms, t0: performance.now(), f }; });
    requestAnimationFrame(rita); return { S, ny, till, kasta, damm, gnistor, slut: () => { S.pa = false; } };
  };

  // ---------- Rutan: scenen, pratbubblan och knapparna ----------
  const ruta = (R, id, spel, efter) => {
    const V = VEM[id], vt = Varld.ID[R.vt]; let M = null, spar = null;
    ctx.show(`<div class="pf" style="--c:${V.col}"><div class="pf-sc"><canvas class="pf-bg" aria-hidden="true"></canvas><canvas class="pf-fg" role="img" aria-label="Du och ${V.namn}"></canvas><p class="pf-var">På väg till hål ${R.holes[R.h].i + 1}</p><div class="pf-namn"><h2>${V.namn}</h2>${ctx.vt().flagga(V.land)}</div></div>
      <div class="pf-b" aria-live="polite"><p></p></div><div class="pf-k"></div><p class="pf-not">Mötet är påhittat</p></div>`, x => {
      const b = x.querySelector('.pf-b'), p = b.firstChild, k = x.querySelector('.pf-k'), sc = scen(x, R); spar = e => { if (e.target === x) e.stopImmediatePropagation(); }; x.addEventListener('click', spar, true); // ett tryck utanför rutan ska inte avbryta mötet
      M = { x, sc, V, pa: true, vanta: ms => new Promise(f => setTimeout(f, lugn.matches ? Math.min(ms, 250) : ms)),
        text(t, c = '') { if (!M.pa) return; b.className = 'pf-b ' + c; p.innerHTML = t; b.classList.remove('ny'); void b.offsetWidth; b.classList.add('ny'); k.innerHTML = ''; x.scrollTop = 0; },
        val(a) { return new Promise(f => { if (!M.pa) return; const t = performance.now(); k.innerHTML = [].concat(a).map((y, i, z) => `<button class="go ${i ? 'alt' : ''}" type="button" data-i="${i}">${y}</button>`).join(''); k.className = 'pf-k n' + [].concat(a).length; k.onclick = e => { const q = e.target.closest('[data-i]'); if (!q || performance.now() - t < 220) return; k.onclick = null; ctx.sfx('good'); f(+q.dataset.i); }; k.firstChild.focus({ preventScroll: true }); }); },
        async sag(t, a, c) { M.text(t, c); return M.val(a); },
        discar(rack) { return new Promise(f => { if (!M.pa) return; k.className = 'pf-k pf-d' + (rack.length > 9 ? ' tat' : ''); k.innerHTML = rack.map(d => `<button type="button" data-d="${d.id}">${ctx.look(d.id)}<span>${d.name}</span></button>`).join(''); k.onclick = e => { const q = e.target.closest('[data-d]'); if (!q) return; k.onclick = null; ctx.sfx('good'); f(G.DISC[q.dataset.d]); }; }); },
      };
      spel(M).then(() => { if (M.pa) ctx.close(); });
    }, () => { $dlg().removeEventListener('click', spar, true); if (M) { M.pa = false; M.sc.slut(); } efter(); });
  };
  const $dlg = () => document.getElementById('dlg'), spara = R => { ctx.s.rund = G.packRun(R); ctx.save(); }, jag = () => ctx.look5();
  const prata = async (M, rad) => { for (let i = 0; i < rad.length; i += 2) await M.sag(rad[i], rad[i + 1] || 'Vi ses!'); };
  const infor = async (M, rad, o = {}) => { M.text(rad, 'berattare'); const du = M.du = M.sc.ny({ L: jag(), x: .24, f: .7 }), han = M.han = M.sc.ny({ L: M.V.look, x: 1.300, v: -1, p: 'ga', ...o }); await M.sc.till(han, { x: .75 }, o.p === 'lop' ? 620 : 1150, 1); han.p = 'std'; return [du, han]; };

  // ---------- Anthony Barela på Maple Hill: tre tips och mer kraft i armen resten av rundan ----------
  const barela = R => async M => {
    const s = ctx.s, gang = G.proN(s, 'barela'), i = R.h - 1, d = R.card[i] - R.holes[i].par, [du, han] = await infor(M, gang ? 'Du känner igen skägget på långt håll.' : 'Någon står och letar i gräset vid utkastet.');
    if (gang) { await prata(M, PRAT.barela[(gang - 1) % PRAT.barela.length]); return; }
    await M.sag(`Ursäkta, är det här hål ${R.holes[R.h].i + 1}? Jag skulle bara hämta en disc. Den blev lite längre än jag tänkte.`, 'Är du … Anthony Barela?');
    await M.sag('Det beror på. Är det din bil som står på parkeringen?', 'Vilken bil?');
    await M.sag('Ingen bil. Glöm bilen.', 'Okej …');
    await M.sag(d < 0 ? `Jag såg din ${R.card[i] === 1 ? 'ace' : 'birdie'} nyss! Jag klappade, men jag stod 160 meter bort.` : d === 0 ? 'Jag såg förra hålet. Snyggt par. Ett par är bara en birdie som vilar.' : 'Jag såg förra hålet. Vi pratar inte om det. Jag har gjort värre, och då filmade de.', 'Tack, tror jag');
    await M.sag('Vill du ha tre saker som jag önskar att någon hade sagt till mig?', 'Gärna!');
    await M.sag('<b>Ett.</b> Kraften kommer från benen och höften. Armen är bara passagerare. Ungefär som du i en bil. Inte din bil.', 'Höften först', 'tips');
    await M.sag('<b>Två.</b> Börja långsamt och avsluta snabbt. Och krama discen hårdast precis när den ska iväg.', 'Långsamt, sedan snabbt', 'tips');
    await M.sag('<b>Tre.</b> Full kraft är till för filmklipp. Med åttio procent hittar man gatan.', 'Åttio procent', 'tips');
    await M.sag('Bra. Fram med näven, så ska du få känna på något.', 'Näven fram');
    M.text('Tre, två, ett …'); du.p = han.p = 'nave'; await Promise.all([M.sc.till(du, { x: .4 }, 420), M.sc.till(han, { x: .6 }, 420)]);
    G.proKraft(s, R); spara(R); ctx.sfx('trad'); ctx.sfx('ace'); ctx.buzz([30, 40, 90]); M.sc.gnistor(M.sc.S.W / 2, M.sc.S.H - 78 * M.sc.S.K, 46, ['255,214,70', '255,255,255', '229,56,59']); du.glod = 1; await M.sc.till(du, { glod: .8 }, 500); du.p = 'jubel'; han.p = 'std'; M.sc.till(han, { x: .75 }, 500); M.sc.till(du, { x: .26, glod: .45 }, 700);
    await M.sag(`<b class="pf-p">+5${NB}% kastkraft</b>Känner du? Det där räcker rundan ut. Sedan får du bygga din egen.`, 'Nu kastar vi!', 'vinst'); du.p = 'std';
  };

  // ---------- Niklas Anttila på Krokhol: han ska bara signera en disc ----------
  const springer = async (M, d, rop) => { // iväg till höger, tillbaka längre bort och en gång till, nästan vid skogen
    const { du, han, sc } = M, W = () => sc.S.W, lat = () => { ctx.sfx('lopp'); }; han.disc = img(d.id); han.p = 'lop'; han.v = 1; M.text(rop, 'rop'); ctx.sfx('slapp'); lat(); ctx.buzz([20, 40, 20, 40, 20]); await sc.till(han, { x: .715 }, 520); lat(); await sc.till(han, { x: 1.320 }, 720, 1); // först springer benen på stället
    du.p = 'std'; await M.vanta(260); Object.assign(han, { v: -1, s: .56, y: 40 }); lat(); await sc.till(han, { x: -.300 }, 1150, 1); du.v = -1; await M.vanta(200); Object.assign(han, { v: 1, s: .3, y: 60 }); lat(); await sc.till(han, { x: 1.250 }, 1500, 1); du.v = 1; await M.vanta(250);
  };
  const signerar = async (M, d) => { const { han, du, sc } = M; await sc.kasta(img(d.id), .3, .7, 520); han.disc = img(d.id); ctx.sfx('good'); };
  const anttila = (R, o) => async M => {
    const s = ctx.s, gang = G.proN(s, 'anttila'), rack = G.egnaDiscar(s, R), [du, han] = await infor(M, gang ? 'Du hör sandaler i gruset. Snabba sandaler.' : 'Du hör snabba steg bakom dig.', { p: 'lop' }); ctx.sfx('good');
    if (!gang) {
      await M.sag('Moi moi! Vänta! Är det du som är du?', 'Ja, det är jag');
      await M.sag('Perfekt! Niklas Anttila. Jag har köpt en ny penna och den måste provas. Får jag signera en av dina discar?', 'Självklart!');
      M.text('Åh! Vilken? Ta en du tycker om. En du tycker mycket om.'); const d = await M.discar(rack); G.proTar(s, R, d.id); spara(R); o.d = d; M.text('…', 'tyst'); await signerar(M, d);
      await M.sag(`En ${d.name}! Den är fin. Den är väldigt fin. Den är … jättefin.`, 'Du skulle signera den');
      await M.sag('Ja. Ja, just det. Kan du hålla i pennan en sekund?', 'Okej');
      await springer(M, d, 'KIITOS! HEJ DÅ!');
      await M.sag('Du står kvar på utkastet med en penna.', `Min ${d.name}!`, 'berattare'); return;
    }
    const I = IGEN[(gang - 1) % IGEN.length], ja = await M.sag(I.fr, ['Okej då, här', 'Nej, inte en chans']);
    if (ja === 1) { G.proKlar(s, R); spara(R); await M.sag(I.nej, 'Hej då, Niklas'); return; }
    M.text('Tack! Vilken får jag låna? Hålla i. Vilken får jag hålla i?'); const d = await M.discar(rack);
    if (Math.random() < .5) { G.proKlar(s, R); G.proSkriver(s, d.id); spara(R); M.text('…', 'tyst'); await signerar(M, d); M.text('*skriver med tungan rätt i munnen*', 'berattare'); await M.vanta(1300); han.disc = null; await M.sc.kasta(img(d.id), .7, .3, 520); ctx.sfx('up'); await M.sag(I.sk, 'Jag är jättestolt'); return; }
    G.proTar(s, R, d.id); spara(R); o.d = d; M.text('…', 'tyst'); await signerar(M, d); await M.sag('Så ja. Nu skriver jag. Här kommer pennan.', 'Niklas …'); await springer(M, d, I.sp); await M.sag(`Där försvann ${d.name}. Han är förvånansvärt snabb.`, 'Inte nu igen', 'berattare');
  };
  // Sista hålet: han kommer tillbaka med discen och gråter
  const tillbaka = (R, o) => async M => {
    const s = ctx.s, d = o.d, gang = G.proN(s, 'anttila') - 1; ctx.sfx('snyft'); const [du, han] = await infor(M, 'Någon snyftar vid utkastet till sista hålet.', { p: 'trott', L: { ...VEM.anttila.look, tar: 1 }, disc: img(d.id) }); han.p = 'hang'; han.t0 = M.sc.S.t;
    await M.sag('… hej.', 'Niklas?!'); ctx.sfx('snyft');
    if (!gang) { await M.sag('Förlåt. Förlåt, förlåt, förlåt. Jag vet inte vad som hände. Den låg så bra i handen.', `Du tog min ${d.name}`); await M.sag('Jag kastade den en enda gång. Den flög helt perfekt. Och då började jag gråta, för jag såg på den att den längtade hem.', 'Såg du det på discen?'); await M.sag('Det syntes på faden. Kan du förlåta mig?', ['Du är förlåten', 'Jag har haft en fin penna']).then(v => { o.v = v; }); }
    else { ctx.sfx('snyft'); o.v = await M.sag(`Förlåt. Igen. ${IGEN[(gang - 1) % IGEN.length].fo} Här är din ${d.name}.`, ['Du är förlåten igen', 'Jag har slutat räkna']); }
    han.disc = null; M.text('*snörvlar*', 'berattare'); await M.sc.kasta(img(d.id), .72, .28, 760); G.proLamnar(s, R); spara(R); ctx.sfx('up'); ctx.buzz([20, 40, 60]); M.sc.gnistor(M.sc.S.W * .28, M.sc.S.H - 110 * M.sc.S.K, 26, ['255,214,70', '255,255,255', '120,205,255']); du.p = 'jubel'; han.L = VEM.anttila.look; han.p = 'std';
    await M.sag(`<b class="pf-p">${esc(d.name)} är tillbaka i bagen</b>${o.v ? gang ? 'Och jag är tillbaka på rätt köl. Tack för att du är du.' : 'Behåll pennan. Den luktar blåbär. Och titta på undersidan av discen, där har jag skrivit förlåt.' : gang ? 'Du är en bättre människa än jag. Och jag är ändå ganska trevlig.' : 'Tack! Du är en bättre människa än jag. Jag har signerat den nu. Det står förlåt på undersidan.'}`, 'Ett hål kvar!', 'vinst');
  };

  // ---------- Ricky Wysocki på Brewster Ridge: en disc som inte går att få på något annat sätt ----------
  const wysocki = R => async M => {
    const s = ctx.s, gang = G.proN(s, 'wysocki'), z = G.roundRel(R.card, R.holes), [du, han] = await infor(M, gang ? 'En lila keps sticker upp bakom ett träd.' : 'Någon har följt efter dig genom skogen.'); if (gang) { await prata(M, PRAT.wysocki[(gang - 1) % PRAT.wysocki.length]); return; }
    await M.sag('Psst. Du där. Ja, du med korgen i blicken.', 'Ricky Wysocki?!');
    await M.sag(z < 0 ? 'Schh, inte så högt. Jag har gått bakom dig ett tag. Under par på Brewster Ridge, det ser man inte varje dag.' : 'Schh, inte så högt. Jag har gått bakom dig ett tag. Du letar aldrig efter ursäkter. Bara efter discar.', 'Tack!');
    await M.sag('Vi har något gemensamt, du och jag. Jag har också spelat i Sverige.', 'Ale Open i Nol!');
    await M.sag('Precis. Fin bana, fina människor, och en kanelbulle som jag fortfarande tänker på. Nu till saken.', 'Jag lyssnar');
    await M.sag('Jag har en disc här som inte finns. Ingen butik har den och ingen har sett den. Jag provkastade den i skogen, och den kom ut på andra sidan tre träd.', 'Tre träd?');
    han.disc = img(G.PRODISC.id); M.sc.gnistor(M.sc.S.W * .66, M.sc.S.H - 100 * M.sc.S.K, 34, ['199,155,255', '126,240,255', '255,215,106', '255,75,148']); ctx.sfx('rent');
    await M.sag('Andra discar ger upp när de träffar ett träd. Den här blir glad och studsar vidare.', 'Vad heter den?');
    await M.sag('Rickoschett. Det var det eller Barkborren.', 'Rätt val');
    await M.sag('Det finns bara en, och nu är den din. Säg inget till Anthony.', 'På riktigt?!'); ctx.sfx('loc');
  };

  // ---------- Eveliina Salonen på Ale Vita: tre råd, och ett leende som gör händerna lugna resten av rundan ----------
  const salonen = R => async M => {
    const s = ctx.s, gang = G.proN(s, 'salonen'), i = R.h - 1, d = R.card[i] - R.holes[i].par, ler = (a, n) => { a.L = { ...a.L, glad: n }; }, [du, hon] = await infor(M, gang ? 'Du ser leendet långt innan du ser vem det är.' : 'Någon kommer gående och ler. Hela vägen fram. Det är en lång väg.');
    if (gang) { await prata(M, PRAT.salonen[(gang - 1) % PRAT.salonen.length]); return; }
    await M.sag('Moi! Går det bra om jag följer med en bit?', 'Eveliina Salonen?!');
    await M.sag('Ja! Jag vann här i somras, men jag hann aldrig titta på utsikten. Så nu är jag tillbaka.', 'Du vann med femton slag!');
    ler(hon, 2); await M.sag('Femton, ja. Det var ganska ensamt där framme. Fint väder, men ensamt.', 'Det problemet har jag aldrig haft'); ler(hon, 1);
    await M.sag(d < 0 ? `Jag såg ${R.card[i] === 1 ? 'ditt ess' : 'din birdie'} nyss! Så varför ser du ut som om du deklarerar?` : d === 0 ? 'Jag såg förra hålet. Ett fint par! Så varför ser du ut som om du deklarerar?' : 'Jag såg förra hålet. Det är över nu. Så varför ser du ut som om det fortfarande pågår?', 'Jag koncentrerar mig');
    await M.sag('En hel runda? Det orkar ingen. Inte jag heller. Vill du veta hur jag gör?', 'Gärna!');
    await M.sag('<b>Ett.</b> Var skärpt i tjugo sekunder, när det är din tur. Resten av tiden är du på promenad.', 'Tjugo sekunder', 'tips');
    await M.sag('<b>Två.</b> Gör likadant före varje putt. Samma fot, samma andetag. Då hinner huvudet inte hitta på något.', 'Samma varje gång', 'tips');
    await M.sag('<b>Tre.</b> Le innan du puttar. Det är svårt att spänna axlarna och le på samma gång. Prova!', 'Så här?', 'tips');
    ler(du, 1); ctx.sfx('good'); await M.sag('Det där är ett passfoto. En gång till! Tänk på något roligt. Jag tänker på hål ett hemma. Där gjorde jag ungefär tjugo ess innan jag fyllde sexton.', 'TJUGO?!');
    M.text('Till slut hejade korgen först.'); await M.vanta(1500); if (!M.pa) return;
    G.proLe(s, R); spara(R); ler(du, 3); ler(hon, 3); du.p = 'jubel'; M.sc.S.sol = du; ctx.sfx('up'); ctx.sfx('ace'); ctx.buzz([20, 40, 20, 40, 90]); M.sc.gnistor(M.sc.S.W * du.x, M.sc.S.H - 96 * M.sc.S.K, 40, ['255,214,70', '255,255,255', '22,179,167', '255,160,190']); await M.vanta(700);
    await M.sag('<b class="pf-p">Lugna händer</b>DÄR satt det! Behåll det där leendet, så rör sig siktet lugnare resten av rundan.', 'Nu kastar vi!', 'vinst');
  };

  // ---------- Mötet börjar. klar körs när allt är bokfört och rutan är stängd ----------
  const mote = (R, klar) => {
    const s = ctx.s, id = R.pro.id, retur = R.pro.st === 1, forsta = !retur && !G.proN(s, id), o = { d: retur ? G.DISC[R.pro.d] : null, v: 0 }, slut = () => { spara(R); if (forsta && G.proN(s, id)) ctx.lig().proffs(id); klar(); };
    if (!retur && id === 'anttila' && !G.egnaDiscar(s, R).length) { R.pro.st = 2; return klar(); } // inget att signera
    ctx.sfx('loc'); ctx.buzz([15, 50, 15]);
    ruta(R, id, retur ? tillbaka(R, o) : id === 'barela' ? barela(R) : id === 'anttila' ? anttila(R, o) : id === 'salonen' ? salonen(R) : wysocki(R), () => { // stängs rutan i förtid bokförs samma sak som om man hade pratat klart
      if (retur) { if (G.proLamnar(s, R)) ctx.toast(`${o.d.name} är tillbaka i bagen`, ctx.look(o.d.id)); return slut(); }
      if (id === 'barela') { G.proKraft(s, R); return slut(); }
      if (id === 'salonen') { G.proLe(s, R); return slut(); }
      if (id === 'wysocki') { const r = G.proDisc(s, R); if (!r) return slut(); spara(R); return ctx.vunnen(r, 'En gåva från Ricky Wysocki', slut); }
      if (!R.pro.st) R.pro.st = 2; if (o.d) ctx.toast(`${o.d.name} är inte i bagen längre`, ansikte(id)); slut();
    });
  };
  // Medan discen är borta syns Niklas till då och då
  const glimt = R => { const n = R.h - R.pro.h; if (n < 1 || (n + 1) % 2) return false; const i = (n + 1) / 2 - 1; if (i >= GLIMT.length) return false; const sista = R.h >= R.holes.length - 3; ctx.toast((sista ? GLIMT[GLIMT.length - 1] : GLIMT[i % (GLIMT.length - 1)])(G.DISC[R.pro.d].name), ansikte('anttila')); return true; };
  // Mötet eller glimten som väntar på det här hålet, om det finns något. Ger true när en ruta har öppnats
  const vidHalet = (R, klar) => { const p = R && R.pro; if (!p || R.n || R.strokes) return false; const sist = R.h === R.holes.length - 1; if (!p.st && R.h >= p.h) { if (p.id === 'anttila' && sist) { p.st = 2; return false; } mote(R, klar); return true; } if (p.st === 1) { if (sist) { mote(R, klar); return true; } glimt(R); } return false; };
  // Raden på banans sida, när man har träffat proffset
  const rad = vt => { const id = Object.keys(VEM).find(k => G.PRO[k] === vt), n = id && G.proN(ctx.s, id); return n ? `<div class="pf-rad" style="--c:${VEM[id].col}">${ansikte(id)}<p><b>${VEM[id].namn}</b>${n === 1 ? 'Ni har träffats en gång här.' : `Ni har träffats ${n} gånger här.`}</p></div>` : ''; };
  return { VEM, PRAT, IGEN, vidHalet, rad, ansikte };
};
