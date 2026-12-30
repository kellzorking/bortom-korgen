// Bortom korgen – Claude-versionen: visar vägen till spelet som app. Tar samma plats som webb.js på den egna webbsidan, spelets andra filer är desamma överallt.
const Webb = (() => {
  const SIDA = 'https://kellzorking.github.io/bortom-korgen/', VISAD = 'bortom-korgen-flytt'; let ctx = null;
  const las = n => { try { return localStorage.getItem(n); } catch { return null; } };
  const ruta = () => '<section class="spara webb"><h3>Spelet som app</h3><p>Lägg det på hemskärmen, så öppnas det direkt och fungerar utan nät. Dina framsteg följer med.</p><button class="go alt" type="button" data-flytt>Visa hur</button></section>';
  const visa = () => ctx.show(`<div class="col webb"><img class="webb-ikon" src="ikon/ikon-192.png" width="64" height="64" alt=""><h2>Spelet finns nu som app</h2><p>Det öppnas från hemskärmen och fungerar utan nät. Så här tar du med dig dina framsteg:</p>
    <div class="webb-steg"><ol><li><button class="go wide" type="button" data-kod>Kopiera min sparkod</button></li><li><div><a class="go alt wide" href="${SIDA}" target="_blank" rel="noopener">Öppna appens sida</a><small>${SIDA.slice(8, -1)}</small></div></li><li><span>Lägg spelet på hemskärmen. Sidan visar hur.</span></li><li><span>Öppna det från ikonen, tryck på <b>Jag har ett sparat spel</b> och klistra in koden.</span></li></ol></div>
    <p class="tyst">Skapa gärna ett konto i appen, så sparas spelet på nätet. Spela sedan bara där, för spelen delar inte framsteg.</p><button class="go alt wide" data-close type="button">Stäng</button></div>`, () => { try { localStorage.setItem(VISAD, '1'); } catch { } });
  document.addEventListener('click', async e => {
    if (e.target.closest('[data-flytt]')) { __bk.close(); return visa(); }
    const k = e.target.closest('[data-kod]'); if (!k) return; __bk.s.kop = Date.now(); const kod = btoa(unescape(encodeURIComponent(ctx.spara())));
    try { await navigator.clipboard.writeText(kod); k.textContent = 'Kopierad ✓'; } catch { let t = k.parentElement.querySelector('textarea'); if (!t) { t = document.createElement('textarea'); t.readOnly = true; t.setAttribute('aria-label', 'Sparkod'); k.replaceWith(t); } t.value = kod; t.focus(); t.select(); ctx.toast('Markerad, kopiera själv'); }
  });
  // Rutan kommer en gång, när spelet öppnas, och bara för den som har något att flytta
  const start = c => { ctx = c; let s = null; try { s = JSON.parse(las('bortom-korgen')); } catch { } if (s && s.maxKast >= 5 && !las(VISAD)) visa(); };
  return { app: false, start, ruta, version: () => '' };
})();
