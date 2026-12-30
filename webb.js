// Bortom korgen – webbsidan: spelet som app på hemskärmen, utan nät, och uppdateringar. Finns bara på den egna webbsidan, spelets andra filer är desamma överallt.
const Webb = (() => {
  const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, UA = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(UA) || /Macintosh/.test(UA) && navigator.maxTouchPoints > 1, android = /Android/.test(UA), inuti = /FBAN|FBAV|FB_IAB|Instagram|Snapchat|musical_ly|TikTok/.test(UA); // inuti: länken öppnades inne i en chattapp, och där går det inte att installera
  const FRAGAD = 'bortom-korgen-hemskarm', las = () => { try { return localStorage.getItem(FRAGAD); } catch { return '1'; } }, skriv = () => { try { localStorage.setItem(FRAGAD, '1'); } catch { } };
  const SKARM = ios ? 'hemskärmen' : 'startskärmen'; let ctx = null, fraga = null; // fraga: webbläsarens egen installationsruta, när den finns
  const DELA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.500M8 7l4-4 4 4M7.500 10.500H6a1.500 1.500 0 0 0-1.500 1.500v7A1.500 1.500 0 0 0 6 20.500h12a1.500 1.500 0 0 0 1.500-1.500v-7a1.500 1.500 0 0 0-1.500-1.500h-1.500"/></svg>', PRICKAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v.01M12 12v.01M12 19v.01"/></svg>';
  const kan = () => !app && (ios || android || !!fraga);
  const steg = () => inuti ? `<p>Du har öppnat länken inne i en annan app. Öppna den i ${ios ? 'Safari' : 'Chrome'} i stället, så går det att lägga till spelet.</p>` : fraga ? '<button class="go wide" type="button" data-inst>Installera spelet</button>'
    : ios ? `<ol><li><span>Tryck på Dela ${DELA} längst ner i Safari. Syns den inte ligger den bakom de tre prickarna.</span></li><li><span>Välj <b>Lägg till på hemskärmen</b>.</span></li><li><span>Öppna spelet från den nya ikonen.</span></li></ol>`
    : `<ol><li><span>Tryck på de tre prickarna ${PRICKAR} i webbläsaren.</span></li><li><span>Välj <b>Lägg till på startskärmen</b> och sedan <b>Installera</b>.</span></li><li><span>Öppna spelet från den nya ikonen.</span></li></ol>`;
  const rita = () => document.querySelectorAll('.webb-steg').forEach(e => { e.innerHTML = kan() ? steg() : ''; });
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); fraga = e; rita(); });
  addEventListener('appinstalled', () => { fraga = null; skriv(); rita(); if (ctx) ctx.toast('Spelet ligger nu bland dina appar'); });
  document.addEventListener('click', async e => { if (!e.target.closest('[data-inst]') || !fraga) return; const f = fraga; fraga = null; f.prompt(); try { await f.userChoice; } catch { } rita(); });

  // Menyns del. På iPhone har appen ett eget sparat spel, så den som redan har börjat behöver ta med sig sparkoden
  const ruta = () => (kan() ? `<section class="spara webb"><h3>Lägg spelet på ${SKARM}</h3><p>Då öppnas det som en app och fungerar utan nät.${ios ? Konto.pa ? ' Logga in här först och sedan i appen, för den börjar från noll.' : ' Kopiera din sparkod först och läs in den i appen, för den börjar från noll.' : ''}</p><div class="webb-steg">${steg()}</div></section>` : '') + fot();
  const valkommen = () => { if (!kan() || las()) return; skriv();
    ctx.show(`<div class="col webb"><img class="webb-ikon" src="ikon/ikon-192.png" width="96" height="96" alt=""><h2>Lägg spelet på ${SKARM}</h2><p>Då öppnas det som en app, fungerar utan nät och sparas säkrare.${ios ? ' <b>Gör det innan du börjar spela</b>, för appen har ett eget sparat spel.' : ''}</p><div class="webb-steg">${steg()}</div><button class="go alt wide" data-close type="button">Spela här i webbläsaren</button></div>`); };

  // Uppdateringar hämtas i bakgrunden och byts in när spelet öppnas eller ligger i bakgrunden, aldrig mitt i en runda
  const sw = navigator.serviceWorker; let reg = null, ny = null, byter = false, kollad = Date.now();
  const VERSION = 'bortom-korgen-version', fanns = (() => { try { return !!localStorage.getItem('bortom-korgen'); } catch { return false; } })(), rutan = () => !!document.querySelector('dialog[open]');
  const meta = () => (document.querySelector('meta[name="version"]') || { content: '' }).content, version = v => { const [n, d] = (v || meta()).split('-'); return d ? `${n}, ${+d.slice(4)} ${['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december'][d.slice(2, 4) - 1]}` : ''; }; // meta: nummer-datum-kontrollsumma
  // En liten knapp ovanför flikarna. Den ligger kvar tills man trycker, eller försvinner efter en stund när inget täcker den
  let pil = null; const visa = (txt, tryck, tid) => { if (pil) pil.remove(); const p = pil = document.createElement('button'); p.type = 'button'; p.id = 'webb-pil'; p.textContent = txt; p.onclick = () => { p.remove(); if (tryck) tryck(); }; document.body.append(p); if (tid) { const t = setInterval(() => { if (!rutan() && !document.hidden && (tid -= 500) <= 0) { p.remove(); clearInterval(t); } }, 500); } };
  const byt = () => { if (!ny || byter || !ctx || !ctx.ledig()) return; byter = true; ctx.spara(); ny.postMessage('byt'); };
  const folj = w => { if (!w) return; const f = () => { if (w.state === 'installed' && sw.controller) { ny = w; if (document.hidden || performance.now() < 9000) byt(); if (!byter) visa('Ny version finns. Tryck för att uppdatera', byt); } }; w.addEventListener('statechange', f); f(); };
  // Menyns andra del: vilken version man har, och en knapp för den som vill se efter själv
  const fot = () => sw && meta() ? `<section class="spara webb"><h3>Version ${version()}</h3><p id="webb-v">${ny ? 'En ny version är hämtad.' : 'Nya versioner hämtas av sig själva när du öppnar spelet.'}</p><button class="go alt" type="button" data-leta>${ny ? 'Uppdatera nu' : 'Leta efter ny version'}</button></section>` : '';
  document.addEventListener('click', async e => { const k = e.target.closest('[data-leta]'); if (!k || k.disabled) return; const d = k.closest('dialog'), sag = (t, namn) => { const p = document.getElementById('webb-v'); if (p) p.textContent = t; if (namn) k.textContent = namn; };
    if (ny) { if (d) d.close(); return setTimeout(byt, 60); } if (!reg) return sag('Det gick inte att leta. Prova igen om en stund.'); k.disabled = true; sag('Letar …'); try { await reg.update(); const w = reg.installing; if (w) await new Promise(r => { w.addEventListener('statechange', r); setTimeout(r, 30000); }); sag(ny || reg.waiting ? 'En ny version är hämtad.' : 'Du har den senaste versionen.', ny || reg.waiting ? 'Uppdatera nu' : ''); } catch { sag('Det gick inte att leta. Har du nät?'); } k.disabled = false; });
  const start = c => { ctx = c; if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
    if (sw && /^https?:$/.test(location.protocol)) { sw.addEventListener('controllerchange', () => { if (byter) location.reload(); }); sw.register('sw.js').then(r => { reg = r; folj(r.waiting || r.installing); r.addEventListener('updatefound', () => folj(r.installing)); }).catch(() => { });
      document.addEventListener('visibilitychange', () => { if (document.hidden) byt(); else if (reg && Date.now() - kollad > 6e5) { kollad = Date.now(); reg.update().catch(() => { }); } }); }
    try { const f = localStorage.getItem(VERSION), v = meta(); if (v && f !== v) { localStorage.setItem(VERSION, v); if (f || fanns) visa(`Spelet är uppdaterat till version ${v.split('-')[0]} ✓`, null, 12000); } } catch { }
    valkommen(); };
  return { app, start, ruta, version: () => version() };
})();
