// Bortom korgen – kontot: inloggning och sparning på nätet med Firebase. Finns bara på den egna webbsidan. Spelet sparas alltid på telefonen först, nätet är en kopia.
// spelare/<konto>/spel/nu är spelet, dag-0 till dag-6 en kopia per veckodag och innan det spel som senast fick ge plats åt ett annat.
const Konto = (() => {
  const NYCKEL = '', PROJEKT = ''; // från Firebase. Nyckeln pekar bara ut projektet och är inte hemlig, det är reglerna i moln/firestore.rules som skyddar spelen
  const AUTH = 'https://identitytoolkit.googleapis.com/v1/accounts:', BYTE = 'https://securetoken.googleapis.com/v1/token', LAGER = 'https://firestore.googleapis.com/v1/';
  const pa = !!(NYCKEL && PROJEKT), MINNE = 'bortom-korgen-konto', FRAGAD = 'bortom-korgen-konto-fragad', PLATS = `projects/${PROJEKT}/databases/(default)/documents`, KOPIOR = ['innan', ...[0, 1, 2, 3, 4, 5, 6].map(d => 'dag-' + d)];
  const VER = () => +((document.querySelector('meta[name="version"]') || { content: '0' }).content.split('-')[0]) || 0, esc = x => String(x).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), vila = ms => new Promise(r => setTimeout(r, ms));
  let ctx = null, k = null, bevis = null, senast = null, klar = false, upptagen = null, vantar = false, fraga = false, lage = '', forra = 0, fel = 0, nasta = 0; // k: { uid, epost, fornya, enhet, rev, m, dag }
  const las = n => { try { return localStorage.getItem(n); } catch { return null; } }, skriv = (n, v) => { try { v === null ? localStorage.removeItem(n) : localStorage.setItem(n, v); } catch { } }, minns = () => skriv(MINNE, k && JSON.stringify(k));
  if (pa) try { k = JSON.parse(las(MINNE)); } catch { }

  // ---------- Anropen ----------
  const Fel = (kod, status) => Object.assign(new Error(kod), { kod, status });
  const anrop = async (url, kropp, { metod = 'POST', nyckel, form, kvar } = {}) => {
    const av = new AbortController(), t = setTimeout(() => av.abort(), 15000); let r, j = null;
    try { r = await fetch(url, { method: metod, signal: av.signal, keepalive: !!kvar && JSON.stringify(kropp).length < 6e4, headers: { ...(kropp ? { 'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json' } : {}), ...(nyckel ? { Authorization: 'Bearer ' + nyckel } : {}), ...(/sendOobCode/.test(url) ? { 'X-Firebase-Locale': 'sv' } : {}) }, body: kropp ? form ? new URLSearchParams(kropp) : JSON.stringify(kropp) : undefined }); try { j = await r.json(); } catch { } } catch { throw Fel('NAT', 0); } finally { clearTimeout(t); }
    if (!r.ok) { const e = (Array.isArray(j) ? j[0] : j) || {}, x = e.error || {}; throw Fel((/^[A-Z_]{5,}/.exec(x.message) || [x.status || String(r.status)])[0], r.status); } return j;
  };
  const auth = (vad, kropp) => anrop(`${AUTH}${vad}?key=${NYCKEL}`, kropp);
  let fornyar = null; const nyckel = () => bevis && bevis.till > Date.now() ? Promise.resolve(bevis.id) : fornyar = fornyar || (async () => {
    try { const f = k.fornya, r = await anrop(`${BYTE}?key=${NYCKEL}`, { grant_type: 'refresh_token', refresh_token: f }, { form: true }); if (!k || k.fornya !== f) throw Fel('NAT', 0); bevis = { id: r.id_token, till: Date.now() + (r.expires_in - 120) * 1000 }; if (r.refresh_token !== k.fornya) { k.fornya = r.refresh_token; minns(); } return bevis.id; }
    catch (e) { if (/TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN|INVALID_GRANT/.test(e.kod)) { glom(); ctx.toast('Du är utloggad. Logga in igen i menyn'); } throw e; } finally { fornyar = null; }
  })();
  const ur = d => ({ json: d.fields.json.stringValue, tid: +d.fields.tid.integerValue, enhet: d.fields.enhet.stringValue, ver: +d.fields.ver.integerValue, rev: d.updateTime, namn: d.name.split('/').pop() });
  const hamtaEtt = async namn => { try { return ur(await anrop(`${LAGER}${PLATS}/spelare/${k.uid}/spel/${namn}`, null, { metod: 'GET', nyckel: await nyckel() })); } catch (e) { if (e.status === 404) return null; throw e; } };
  const lista = async () => ((await anrop(`${LAGER}${PLATS}/spelare/${k.uid}/spel?pageSize=20`, null, { metod: 'GET', nyckel: await nyckel() })).documents || []).map(ur);
  const packa = (namn, json, villkor) => ({ update: { name: `${PLATS}/spelare/${k.uid}/spel/${namn}`, fields: { json: { stringValue: json }, tid: { integerValue: String(Date.now()) }, enhet: { stringValue: k.enhet }, ver: { integerValue: String(VER()) } } }, ...(villkor ? { currentDocument: villkor } : {}) });
  const lagg = async (writes, kvar) => (await anrop(`${LAGER}${PLATS}:commit`, { writes }, { nyckel: await nyckel(), kvar })).writeResults;

  // ---------- Hålla ihop telefonen och nätet ----------
  // märket räknar det spelaren själv har gjort, så tid borta avgör aldrig vilket spel som gäller
  const marke = s => [s.resets, s.steps, s.taps, s.rounds].join(), borjat = s => s.maxKast >= 5 || s.rounds > 0 || s.resets > 0, tolka = json => G.load(JSON.parse(json));
  const sag = t => { lage = t; const e = document.getElementById('cl'); if (e && k) e.textContent = text(); };
  const nar = t => { const m = Math.floor((Date.now() - t) / 6e4); return m < 1 ? 'nyss' : m < 60 ? `för ${m} min sedan` : m < 1440 ? `för ${Math.floor(m / 60)} tim sedan` : m < 2880 ? 'i går' : `för ${Math.floor(m / 1440)} dagar sedan`; };
  const text = () => lage || (forra ? `Sparat på nätet ${nar(forra)}.` : 'Kontaktar nätet …');
  const strul = e => { fel++; nasta = Date.now() + Math.min(15, 2 ** fel / 4) * 6e4; sag(e.status === 429 || /EXHAUSTED/.test(e.kod) ? 'Sparas på telefonen. Nätet har fått för många sparningar i dag.' : 'Sparas på telefonen tills nätet svarar.'); };
  const lyckat = (json, rev, m) => { senast = json; k.rev = rev; k.m = m; forra = Date.now(); fel = 0; nasta = 0; minns(); sag(''); };
  const byt = c => { const s = tolka(c.json); ctx.byt(s); ctx.spara(); lyckat(c.json, c.rev, marke(ctx.s)); forra = c.tid; };

  const synka = () => upptagen = upptagen || (async () => {
    try {
      if (!k || fraga) return; const c = await hamtaEtt('nu'), s = ctx.s, m = marke(s); if (!k) return; vantar = false;
      if (c && c.ver > VER()) { klar = false; return sag('Du har spelat i en nyare version på en annan telefon. Uppdatera spelet här, så fortsätter sparningen.'); }
      if (!c) { if (k.rev) { bevis = null; await nyckel(); } klar = true; // borta från nätet: kontot kan vara raderat på en annan telefon, och då svarar inloggningen nej
        k.rev = null; senast = null; return await knuffa(); }
      const min = c.enhet === k.enhet || c.rev === k.rev, orord = k.m === null ? !borjat(s) : k.m === m;
      if (min || marke(tolka(c.json)) === m) { k.rev = c.rev; senast = c.json; klar = true; forra = c.tid; fel = 0; if (k.m === null) k.m = marke(tolka(c.json)); minns(); sag(''); if (k.m !== m || !min) await knuffa(); return; }
      if (!ctx.ledig()) { klar = false; vantar = true; return; } // mitt i en runda eller en ruta: vänta tills det är lugnt
      if (orord) { const forsta = k.m === null; byt(c); klar = true; ctx.toast(forsta ? 'Ditt spel är hämtat' : 'Fortsätter där du var senast'); } else { klar = false; valj(c); }
    } catch (e) { strul(e); } finally { upptagen = null; }
  })();
  // Skickar spelet till nätet. Skrivs bara om ingen annan har hunnit före, annars jämförs spelen först
  const knuffa = async kvar => {
    const json = ctx.spara(), s = ctx.s, m = marke(s), dag = new Date().toDateString(), w = [packa('nu', json, k.rev ? { updateTime: k.rev } : { exists: false })];
    if (k.dag !== dag) w.push(packa('dag-' + new Date().getDay(), json)); if (senast && JSON.parse(senast).resets !== s.resets) w.push(packa('innan', senast));
    try { const r = await lagg(w, kvar); if (!k) return; k.dag = dag; lyckat(json, r[0].updateTime, m); }
    catch (e) { if (e.status === 409 || e.status === 404 || e.kod === 'FAILED_PRECONDITION') { klar = false; vantar = true; nasta = 0; } else throw e; }
  };
  let sist = 0; const push = tvinga => {
    if (!k || !ctx) return; const nu = Date.now(), dolt = document.hidden; if (nu < nasta && !dolt) return; if (vantar || !klar) { if (!fraga && (vantar ? ctx.ledig() : nu - sist > 2e4)) { sist = nu; synka(); } return; }
    const andrat = marke(ctx.s) !== k.m, tak = dolt ? (andrat ? 0 : 6e4) : andrat ? (tvinga ? 1e4 : 3e4) : 3e5; if (upptagen || nu - sist < tak) return; sist = nu;
    upptagen = knuffa(dolt).catch(strul).finally(() => { upptagen = null; });
  };
  const kolla = () => { if (k && !fraga && Date.now() - sist > 3e4) { sist = Date.now(); nasta = 0; synka(); } }; // spelet kom fram igen, kanske efter en stund på en annan telefon
  addEventListener('online', () => { if (k && ctx) { nasta = 0; fel = 0; synka(); } });

  // ---------- Rutorna ----------
  const kort = (s, tid) => `<b>${G.TITLES[G.titleOf(G.level(s))][1]}, nivå ${G.level(s)}</b><span>${G.fmtLen(s.maxKast)} kastkraft, ${s.rounds} ${s.rounds === 1 ? 'runda' : 'rundor'}</span><span>Spelat ${G.fmtT(s.time)}, senast ${nar(tid)}</span>`;
  const valj = c => { fraga = true; const har = ctx.s, dar = tolka(c.json); let val = '';
    ctx.show(`<div class="col konto"><h2>Vilket spel ska gälla?</h2><p>Du har spelat på två ställen. Det andra finns kvar i menyn, under Ditt konto.</p><button class="val" type="button" data-v="har"><em>Den här telefonen</em>${kort(har, Date.now())}</button><button class="val" type="button" data-v="dar"><em>Ditt konto</em>${kort(dar, c.tid)}</button></div>`,
      x => x.querySelectorAll('.val').forEach(b => { b.onclick = () => { val = b.dataset.v; ctx.close(); }; }), async () => { fraga = false; if (!val) { nasta = Date.now() + 6e5; return sag('Välj vilket spel du vill fortsätta med, så sparas det på nätet igen.'); } if (!k) return; if (upptagen) await upptagen;
        upptagen = (async () => { try { if (val === 'dar') { const json = ctx.spara(); byt(c); klar = true; await lagg([packa('innan', json)]); } else { k.rev = c.rev; k.m = ''; senast = c.json; klar = true; await lagg([packa('innan', c.json)]); await knuffa(); } ctx.toast('Klart, spelet sparas på ditt konto'); } catch (e) { strul(e); } finally { upptagen = null; } })(); }); };
  const SVAR = { EMAIL_EXISTS: 'Det finns redan ett konto med den adressen. Välj Logga in.', INVALID_EMAIL: 'E-postadressen ser inte rätt ut.', MISSING_EMAIL: 'Skriv din e-postadress.', WEAK_PASSWORD: 'Välj ett längre lösenord, minst 8 tecken.', PASSWORD_DOES_NOT_MEET_REQUIREMENTS: 'Välj ett längre lösenord med både bokstäver och siffror.', TOO_MANY_ATTEMPTS_TRY_LATER: 'För många försök. Vänta några minuter och prova igen.', USER_DISABLED: 'Kontot är avstängt.', NAT: 'Ingen kontakt. Har du nät?' }, FEL = /INVALID_LOGIN_CREDENTIALS|INVALID_PASSWORD|EMAIL_NOT_FOUND/;
  const svar = e => FEL.test(e.kod) ? 'Fel e-post eller lösenord.' : SVAR[e.kod] || 'Det gick inte just nu. Prova igen om en stund.';
  const inne = r => { k = { uid: r.localId, epost: r.email, fornya: r.refreshToken, enhet: Math.random().toString(36).slice(2, 12) + Date.now().toString(36), rev: null, m: null, dag: '' }; bevis = { id: r.idToken, till: Date.now() + (r.expiresIn - 120) * 1000 }; klar = vantar = fraga = false; senast = null; forra = fel = nasta = sist = 0; lage = ''; skriv(FRAGAD, '1'); minns(); };
  const glom = () => { k = bevis = senast = null; klar = vantar = fraga = false; lage = ''; forra = 0; minns(); };
  const OGA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="3"/></svg>', falt = (id, ny) => `<div class="losen"><input id="${id}" type="password" autocomplete="${ny ? 'new' : 'current'}-password" placeholder="Lösenord" aria-label="Lösenord" ${ny ? 'minlength="8"' : ''} required><button type="button" data-oga aria-label="Visa lösenordet">${OGA}</button></div>`;
  const loggain = (ny = !las(FRAGAD + '-har')) => ctx.show(`<form class="col konto" novalidate><button class="x" data-close type="button" aria-label="Stäng">✕</button><h2>Spara spelet på nätet</h2><p>Då följer det med till en ny telefon.</p><div class="valj2"><button type="button" data-ny="1">Nytt konto</button><button type="button" data-ny="">Logga in</button></div><input id="k-epost" type="email" name="email" autocomplete="username" inputmode="email" autocapitalize="off" spellcheck="false" placeholder="E-post" aria-label="E-post" required><div id="k-l"></div><p class="svar" role="alert"></p><button class="go wide" id="k-ok"></button><button class="lank" type="button" id="k-glomt">Jag har glömt lösenordet</button><p class="tyst"></p></form>`, x => {
    const q = i => x.querySelector(i), f = q('form'), ut = q('.svar'); let gor = false;
    const rita = () => { const v = q('#k-losen') ? q('#k-losen').value : ''; x.querySelectorAll('[data-ny]').forEach(b => b.setAttribute('aria-pressed', !!b.dataset.ny === ny)); q('#k-l').innerHTML = falt('k-losen', ny); q('#k-losen').value = v; if (ny) q('#k-losen').placeholder = 'Lösenord, minst 8 tecken'; q('#k-ok').textContent = ny ? 'Skapa konto' : 'Logga in'; q('#k-glomt').hidden = ny; q('.tyst').textContent = ny ? 'Bara din e-post och ditt spel sparas. Den som har gjort spelet kan se adressen. Du kan ta bort kontot när du vill. Är du under 13 år ska en förälder skapa det.' : ''; ut.textContent = ''; }; rita();
    x.querySelectorAll('[data-ny]').forEach(b => { b.onclick = () => { ny = !!b.dataset.ny; rita(); }; });
    q('#k-glomt').onclick = async () => { const email = q('#k-epost').value.trim(); if (!/.@.+\../.test(email)) { ut.textContent = 'Skriv din e-postadress först.'; return q('#k-epost').focus(); } try { await auth('sendOobCode', { requestType: 'PASSWORD_RESET', email }); ut.textContent = 'Finns kontot får du ett mejl med en länk. Titta i skräpposten också.'; } catch (e) { ut.textContent = FEL.test(e.kod) ? 'Finns kontot får du ett mejl med en länk. Titta i skräpposten också.' : svar(e); } };
    f.onsubmit = async e => { e.preventDefault(); if (gor) return; const email = q('#k-epost').value.trim(), password = q('#k-losen').value; if (!/.@.+\../.test(email)) { ut.textContent = 'Skriv din e-postadress.'; return q('#k-epost').focus(); } if (!password || ny && password.length < 8) { ut.textContent = ny ? 'Lösenordet behöver minst 8 tecken.' : 'Skriv ditt lösenord.'; return q('#k-losen').focus(); }
      gor = true; q('#k-ok').disabled = true; q('#k-ok').textContent = 'Vänta …'; ut.textContent = ''; try { const r = await auth(ny ? 'signUp' : 'signInWithPassword', { email, password, returnSecureToken: true }); inne({ ...r, email: r.email || email }); skriv(FRAGAD + '-har', '1'); if (f.isConnected) ctx.close(); await vila(60); ctx.toast(ny ? 'Kontot är klart' : 'Du är inloggad'); synka(); } catch (e2) { gor = false; q('#k-ok').disabled = false; q('#k-ok').textContent = ny ? 'Skapa konto' : 'Logga in'; ut.textContent = svar(e2); } }; });
  document.addEventListener('click', e => { const b = e.target.closest('[data-oga]'); if (!b) return; const i = b.parentElement.querySelector('input'), v = i.type === 'password'; i.type = v ? 'text' : 'password'; b.setAttribute('aria-label', v ? 'Dölj lösenordet' : 'Visa lösenordet'); b.classList.toggle('pa', v); });

  const mitt = () => ctx.show(`<div class="col konto"><button class="x" data-close type="button" aria-label="Stäng">✕</button><h2>Ditt konto</h2><p><b>${esc(k.epost)}</b></p><p id="cl">${esc(text())}</p>${!klar && lage && /Välj/.test(lage) ? '<button class="go wide" type="button" data-k="valj">Välj spel</button>' : ''}<button class="go alt wide" type="button" data-k="aldre">Hämta en äldre sparning</button><button class="go alt wide" type="button" data-k="losen">Byt lösenord</button><button class="go alt wide" type="button" data-k="ut">Logga ut</button><button class="lank" type="button" data-k="bort">Ta bort kontot</button><p class="svar" role="alert"></p></div>`, x => { const ut = x.querySelector('.svar');
    const G2 = { valj: () => { ctx.close(); nasta = 0; vila(80).then(synka); }, aldre: () => { ctx.close(); aldre(); }, bort: () => { ctx.close(); taBort(); }, losen: async () => { try { await auth('sendOobCode', { requestType: 'PASSWORD_RESET', email: k.epost }); ut.textContent = 'Du får ett mejl med en länk för att byta. Titta i skräpposten också.'; } catch (e) { ut.textContent = svar(e); } },
      ut: async b => { b.disabled = true; b.textContent = 'Sparar först …'; if (klar && !upptagen) try { await knuffa(); } catch { } glom(); ctx.close(); ctx.toast('Du är utloggad. Spelet ligger kvar på telefonen'); } };
    x.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => G2[b.dataset.k](b); }); });
  const DAG = ['Söndag', 'Måndag', 'Tisdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lördag'];
  const aldre = async () => { let l; try { l = (await lista()).filter(d => d.namn !== 'nu').sort((a, b) => b.tid - a.tid); } catch (e) { return ctx.toast(svar(e)); }
    ctx.show(`<div class="col konto"><button class="x" data-close type="button" aria-label="Stäng">✕</button><h2>Äldre sparningar</h2><p>${l.length ? 'Tryck på den du vill fortsätta med. Spelet du har nu sparas som Innan bytet.' : 'Det finns inga än. En kopia sparas varje dag du spelar.'}</p>${l.map((d, i) => { const t = new Date(d.tid), s = tolka(d.json); return `<button class="val" type="button" data-i="${i}"><em>${d.namn === 'innan' ? 'Innan bytet' : `${DAG[t.getDay()]} ${t.getDate()}/${t.getMonth() + 1}`}</em>${kort(s, d.tid)}</button>`; }).join('')}</div>`, x => x.querySelectorAll('.val').forEach(b => { let n = 0; b.onclick = () => { if (!n++) { b.querySelector('em').textContent = 'Säker? Tryck igen'; return; } const d = l[b.dataset.i], s = tolka(d.json); s.resets = ctx.s.resets + 1; ctx.close(); senast = ctx.spara(); ctx.byt(s); ctx.spara(); sist = 0; push(true); ctx.toast('Den äldre sparningen är hämtad'); }; })); };
  const taBort = () => ctx.show(`<form class="col konto" novalidate><h2>Ta bort kontot?</h2><p>Din e-postadress och allt som är sparat på nätet raderas. Spelet på den här telefonen blir kvar.</p><input type="email" name="email" autocomplete="username" value="${esc(k.epost)}" readonly aria-label="E-post">${falt('k-losen')}<p class="svar" role="alert"></p><button class="go red wide" id="k-ok">Ta bort för alltid</button><button class="go alt wide" type="button" data-close>Behåll kontot</button></form>`, x => { const q = i => x.querySelector(i); let gor = false; x.querySelector('form').onsubmit = async e => { e.preventDefault(); if (gor) return; gor = true; q('#k-ok').disabled = true; const v = klar;
      try { const r = await auth('signInWithPassword', { email: k.epost, password: q('#k-losen').value, returnSecureToken: true }); klar = false; fraga = true; if (upptagen) await upptagen; bevis = { id: r.idToken, till: Date.now() + 3e6 }; await lagg(['nu', ...KOPIOR].map(n => ({ delete: `${PLATS}/spelare/${k.uid}/spel/${n}` }))); await auth('delete', { idToken: r.idToken }); glom(); skriv(FRAGAD + '-har', null); ctx.close(); ctx.toast('Kontot är borttaget'); }
      catch (e2) { klar = v; fraga = false; gor = false; q('#k-ok').disabled = false; q('.svar').textContent = svar(e2); } }; });

  // Menyns del om sparningen, i stället för den som bara handlar om telefonen
  const ruta = kopia => k ? `<section class="spara"><h3>Spara spelet</h3><p id="cl">${esc(text())}</p><p class="tyst">Inloggad som ${esc(k.epost)}</p><button class="go alt" type="button" data-konto="mitt">Ditt konto</button><button class="go alt" type="button" id="kop">Kopiera min sparkod</button></section>`
    : `<section class="spara"><h3>Spara spelet</h3><p>Sparas bara på den här telefonen. Logga in, så sparas det på nätet och följer med till en ny telefon.</p><button class="go" type="button" data-konto="in">Logga in eller skapa konto</button><button class="go alt" type="button" id="kop">Kopiera min sparkod</button><p class="tyst">${kopia}</p></section>`;
  document.addEventListener('click', e => { const b = e.target.closest('[data-konto]'); if (!b) return; ctx.close(); b.dataset.konto === 'mitt' ? mitt() : loggain(); });
  const hamta = kod => ctx.show('<div class="col konto"><h2>Hämta ditt spel</h2><p>Har du ett konto följer spelet med när du loggar in. Annars klistrar du in din sparkod.</p><button class="go wide" type="button" id="k-in">Logga in</button><button class="go alt wide" type="button" id="k-kod">Jag har en sparkod</button></div>', x => { x.querySelector('#k-in').onclick = () => { ctx.close(); loggain(false); }; x.querySelector('#k-kod').onclick = () => { ctx.close(); kod(); }; });
  const erbjud = () => { if (k || las(FRAGAD) || !(typeof Webb !== 'undefined' && Webb.app) || !borjat(ctx.s)) return; ctx.show('<div class="col konto"><h2>Nu går det att logga in</h2><p>Då sparas spelet på nätet också, och du fortsätter där du var om du byter telefon.</p><button class="go wide" type="button" id="k-in">Skapa konto</button><button class="go alt wide" data-close type="button">Inte nu</button><p class="tyst">Du hittar det i menyn sedan.</p></div>', x => { skriv(FRAGAD, '1'); x.querySelector('#k-in').onclick = () => { ctx.close(); loggain(true); }; }); };
  const start = async c => { ctx = c; if (k) { sist = Date.now(); await synka(); } else erbjud(); };
  return { pa, start, push, kolla, ruta, hamta, inne: () => !!k };
})();
