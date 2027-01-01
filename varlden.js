// Bortom korgen – Världstouren i fliken Tävla: kortet, passet med stämplar och banguiden. Banorna finns i banor.js, reglerna i logic.js
const Varlden = ctx => {
  const { BANOR, ID, DEL } = Varld, NB = '\u00a0', rel = G.relTxt, tal = n => n.toLocaleString('sv-SE').replace(/\s/g, NB), pc = x => Math.round(x * 100), och = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' och ' + a[a.length - 1] : a[0] || '';
  const oppen = b => G.vtOpen(ctx.s, b.id), oppna = () => BANOR.filter(oppen), nasta = () => BANOR.filter(b => !oppen(b)).sort((a, b) => a.krav - b.krav)[0], ordning = [...BANOR].sort((a, b) => a.krav - b.krav);
  let sel = '', del = 0; const vald = () => { const a = oppna(); return a.find(b => b.id === sel) || a.find(b => ctx.s.rund.vt === b.id) || ordning.filter(oppen).find(b => !G.vtStamp(ctx.s, b.id)) || a[a.length - 1]; };

  // ---------- Flaggor och stämplar ----------
  const FLAGG = {
    Norge: '<path fill="#c8202f" d="M0 0h22v16H0z"/><path fill="#fff" d="M6 0h4v16H6zM0 6h22v4H0z"/><path fill="#1d3f8f" d="M7 0h2v16H7zM0 7h22v2H0z"/>',
    Sverige: '<path fill="#1c5fa8" d="M0 0h22v16H0z"/><path fill="#ffcd1f" d="M6.500 0h3v16h-3zM0 6.500h22v3H0z"/>',
    Finland: '<path fill="#fff" d="M0 0h22v16H0z"/><path fill="#17408f" d="M6 0h4.500v16H6zM0 5.700h22v4.600H0z"/>',
    USA: `<path fill="#fff" d="M0 0h22v16H0z"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<path fill="#bf2b3a" d="M0 ${(i * 2.462).toFixed(2)}h22v1.231H0z"/>`).join('')}<path fill="#2b3f78" d="M0 0h10v8.600H0z"/>${[1.7, 4.3, 6.9].map(y => [1.6, 3.9, 6.2, 8.5].map(x => `<circle cx="${x}" cy="${y}" r=".62" fill="#fff"/>`).join('')).join('')}`,
  };
  const flagga = land => `<svg class="vt-f" viewBox="0 0 22 16" role="img" aria-label="${land}">${FLAGG[land] || ''}</svg>`;
  let nr = 0; const stampel = (b, on = true) => { // rund poststämpel i banans färg, lite på sned
    const id = 'vs' + nr++, c = b.black, v = (BANOR.indexOf(b) * 37 % 23) - 11; if (!on) return `<svg class="vt-s" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="7 8" opacity=".5"/><g transform="translate(60 62)" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" opacity=".55"><path d="M0 26V-20M-15-14h30M-12-14q0 16 12 16t12-16M-13 5h26l-3 8h-20z"/></g></svg>`;
    return `<svg class="vt-s on" viewBox="0 0 120 120" role="img" aria-label="Stämpel från ${b.namn}"><defs><path id="${id}" d="M60 60m-41 0a41 41 0 0 1 82 0"/><path id="${id}b" d="M60 60m-49.500 0a49.500 49.500 0 0 0 99 0"/><clipPath id="${id}c"><circle cx="60" cy="60" r="29"/></clipPath></defs><g transform="rotate(${v} 60 60)"><circle cx="60" cy="60" r="56" fill="${c}"/><circle cx="60" cy="60" r="52.500" fill="none" stroke="#fff8e6" stroke-width="1.600"/><circle cx="60" cy="60" r="33" fill="#fff8e6"/><g clip-path="url(#${id}c)"><g transform="translate(31 31) scale(.906)">${Dye.monster(b.monster[0], c, b.black2)}</g></g><g font-family="Lilita One,Arial Rounded MT Bold,sans-serif" fill="#fff8e6" text-anchor="middle"><text font-size="14.500" letter-spacing=".6"><textPath href="#${id}" startOffset="50%">${b.namn}</textPath></text><text font-size="11.500" letter-spacing="1"><textPath href="#${id}b" startOffset="50%">${b.land}</textPath></text></g></g></svg>`;
  };

  // ---------- Kortet ----------
  const laget = b => { const s = ctx.s, n = G.vtSpel(s, b.id), r = s.vr[b.id + 0]; return n === 0 ? 'Inte spelad än' : n < 18 ? `${n} av 18 hål spelade` : r === undefined ? 'Alla arton hål spelade' : `Ditt rekord är ${rel(r)}`; };
  const html = () => {
    const s = ctx.s, b = vald(), st = G.vtStamps(s), nx = nasta(), x = s.rund; if (!b) return `<div class="row lock"><div class="pic">${stampel(BANOR[0], false)}</div><div><h3>Världstouren</h3><p>Riktiga banor från hela världen. Öppnar när du når ${ctx.locName(ordning[0].krav)}.</p></div></div>`;
    const pa = x.vt && ID[x.vt] && !x.tur, bonus = st * G.VTX[0] + G.vtMedSum(s) * G.VTX[1], nu = pa && x.card.length ? `, du är på ${rel(G.roundRel(x.card, G.holesOf(x)))}` : '';
    return `<div class="vt"><div class="vt-a"><canvas data-vtb="${b.id}" aria-hidden="true"></canvas><div class="tu-sk"><b>${b.namn}</b><small>${flagga(b.land)}${b.ort}</small></div><button class="vt-ps" type="button" data-vt="pass" aria-label="Öppna passet">${stampel(b, G.vtStamp(s, b.id))}</button></div>
      <div class="vt-b"><div class="tu-h"><h2>Världstouren</h2><button class="tu-l" type="button" data-vt="pass">${SPR.icon('star')}Passet</button></div>
      <p>${b.kort} ${st ? `${st} av ${BANOR.length} stämplar${bonus ? `, allt +${pc(bonus)}${NB}%` : ''}.` : 'Spela alla arton hål så får du stämpeln.'}</p>
      ${BANOR.length > 1 ? `<div class="vt-c" role="group" aria-label="Välj bana">${ordning.map(q => oppen(q) ? `<button type="button" data-vtv="${q.id}" aria-pressed="${q === b}">${flagga(q.land)}<b>${q.namn}</b>${G.vtMed(s, q.id) ? `<i class="md m${G.vtMed(s, q.id)}"></i>` : ''}</button>` : '').join('')}</div>` : ''}
      ${pa ? `<button class="go tung" type="button" data-vt="on">Fortsätt på ${ID[x.vt].namn}</button><small>Hål${NB}${G.holesOf(x)[x.h].i + 1}${nu}</small>` : `<button class="go tung" type="button" data-vt="se">Till ${b.namn}</button><small>${laget(b)}${nx ? `. ${nx.namn} öppnar när du når ${ctx.locName(nx.krav)}` : ''}.</small>`}</div></div>`;
  };
  const sig = () => { const s = ctx.s; return JSON.stringify([sel, s.vh, s.vm, s.vr, oppna().length, s.rund.vt, s.rund.h]); };

  // ---------- Bilderna ----------
  const bilder = new Map(), still = (cv, id, i) => { // ett hål från utkastet, ritat en gång per storlek
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h || ctx.K().on) return; const nk = [id, i, w, h].join(), g0 = bilder.get(nk); if (cv._k === nk) return; cv._k = nk; if (g0) { cv.width = g0.width; cv.height = g0.height; cv.getContext('2d').drawImage(g0, 0, 0); return; }
    const b = ID[id]; Banvy.still(cv, b.k, false, { h: Varld.hal(id, 0, 1)[i], sc: b.sc }); const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); if (bilder.size > 24) bilder.delete(bilder.keys().next().value); bilder.set(nk, c);
  };
  const affisch = b => b.aff, paint = () => { const cv = document.querySelector('.vt-a canvas[data-vtb]'); if (cv && cv.offsetWidth) { still(cv, cv.dataset.vtb, affisch(ID[cv.dataset.vtb])); const q = document.querySelector('.vt-c [aria-pressed=true]'), sc = q && q.parentNode; if (sc && !sc._r) { sc._r = 1; const a = q.getBoundingClientRect(), z = sc.getBoundingClientRect(); if (a.left < z.left || a.right > z.right) sc.scrollLeft += a.left - z.left - 16; } } };

  // ---------- Passet ----------
  const pass = () => {
    const s = ctx.s, st = G.vtStamps(s); let val = ''; ctx.sfx('good');
    ctx.show(`<div class="sheet vt-p"><div class="top"><h2>Passet</h2><button class="x" data-close type="button" aria-label="Stäng">✕</button></div><div class="vt-sida">${ordning.map(b => { const o = oppen(b), n = G.vtSpel(s, b.id), m = G.vtMed(s, b.id); return `<button type="button" ${o ? `data-vtk="${b.id}"` : 'disabled'}>${stampel(b, G.vtStamp(s, b.id))}<b>${b.namn}</b><small>${o ? n === 18 ? m ? G.MEDAL[m] : 'Stämplad' : `${n} av 18 hål` : `Öppnar på ${ctx.locName(b.krav)}`}</small></button>`; }).join('')}</div>
      <p>${st ? '' : 'Spela alla arton hål på en bana så får du stämpeln. Du kan ta nio hål i taget. '}Varje stämpel ger allt +${pc(G.VTX[0])}${NB}% och varje medalj +${pc(G.VTX[1])}${NB}%.</p><p class="note" style="padding:0">Hålens längd, par och ordning är banornas egna. Fler banor är på väg.</p></div>`, x => { x.querySelector('.vt-sida').onclick = e => { const b = e.target.closest('[data-vtk]'); if (b) { val = b.dataset.vtk; ctx.close(); } }; }, () => { if (val) banan(val); });
  };

  // ---------- Banan: bilden, medaljerna och alla arton hål ----------
  const medaljer = (b, nya = []) => { const h = G.vtMed(ctx.s, b.id); return `<div class="meds">${[1, 2, 3, 4].map(m => `<span class="${h >= m ? 'on' : ''} ${nya.includes(m) ? 'new' : ''}">${SPR.medal(m, h >= m)}<b>${rel(b.mal[m - 1])}</b></span>`).join('')}</div>`; };
  const drom = id => (ctx.s.vh[id] || []).reduce((a, x, i) => a + x - ID[id].hal[i][0], 0); // de bästa slagen på varje hål, ihopräknade
  const banan = id => {
    const s = ctx.s, b = ID[id]; if (!b || !oppen(b)) return; sel = id; const H = Varld.hal(id, 0, 1), V = s.vh[id] || [], n = G.vtSpel(s, id), r = s.vr[id + 0]; let go = false, visar = affisch(b); if (n && n < 18) del = V.slice(0, 9).every(Boolean) ? 2 : V.slice(9).every(Boolean) ? 1 : del;
    const om = i => { const h = H[i], t = b.hal[i][2] && b.hal[i][2].t; return `<b>Hål ${i + 1}, par ${h.par}, ${h.len}${NB}m.</b> ${t || ''}`; }, knapp = () => `<div class="seg wide" role="group" aria-label="Vilka hål">${DEL.map(([t], i) => `<button type="button" data-vtd="${i}" aria-pressed="${i === del}">${t}</button>`).join('')}</div><button class="go tung" type="button" id="vt-go">${del ? `Spela ${DEL[del][0].toLowerCase()}` : 'Spela mot fem ur gänget'}</button>`;
    ctx.show(`<div class="sheet vt-k"><button class="x" data-close type="button" aria-label="Stäng">✕</button><div class="vt-kb"><canvas role="img" aria-label="Hålet från utkastet"></canvas><div class="tv-sk"><h2>${b.namn}</h2><span>${flagga(b.land)}${b.ort}</span></div>${G.vtStamp(s, id) ? stampel(b) : ''}</div><p id="vt-om" aria-live="polite">${om(visar)}</p>
      <p>${b.text}</p><div class="facts"><span><b>18</b>hål</span><span><b>${Varld.par(id)}</b>par</span><span><b>${tal(Varld.langd(id))}</b>meter</span></div>
      ${ctx.pf().rad(id)}<div class="vt-m"><h3>Medaljer på alla arton</h3>${medaljer(b)}<p class="note" style="padding:0">${r === undefined ? n ? `${n} av 18 hål spelade.` : 'Du har inte spelat här än.' : `Ditt rekord är ${rel(r)}.`}${ctx.van().vtrad(id)}${n === 18 ? ` Dina bästa slag på varje hål blir ${rel(drom(id))}.` : ''}</p></div>
      <div><h3>Hål för hål</h3><div class="vt-h">${H.map((h, i) => `<button type="button" data-vth="${i}" aria-pressed="${i === visar}" aria-label="Visa hål ${i + 1}, par ${h.par}, ${h.len} meter"><canvas width="104" height="150" aria-hidden="true"></canvas><span><b>${i + 1}</b><small>par ${h.par}</small><small>${h.len}${NB}m</small>${V[i] ? `<i class="${kl(V[i] - h.par)}">${V[i]}</i>` : ''}</span></button>`).join('')}</div><p class="note" style="padding:10px 0 0">${b.kalla}</p></div><div class="fot">${knapp()}</div></div>`, x => {
      const q = z => x.querySelector(z), stor = q('.vt-kb canvas'), fot = q('.fot'); requestAnimationFrame(() => { still(stor, id, visar); x.querySelectorAll('.vt-h canvas').forEach((cv, i) => ctx.K().uppifran(cv, { L: Kast.layout(H[i], b.k), g: 1, pos: [0, 0] }, { k: b.k, liten: 1, mark: b.sc.mark })); });
      q('.vt-h').onclick = e => { const z = e.target.closest('[data-vth]'); if (!z) return; visar = +z.dataset.vth; for (const y of x.querySelectorAll('[data-vth]')) y.setAttribute('aria-pressed', y === z); still(stor, id, visar); q('#vt-om').innerHTML = om(visar); ctx.sfx('good'); x.closest('dialog').scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
      fot.onclick = e => { const d = e.target.closest('[data-vtd]'); if (d) { del = +d.dataset.vtd; ctx.sfx('good'); fot.innerHTML = knapp(); } else if (e.target.closest('#vt-go')) { go = true; ctx.close(); } };
    }, () => { if (go) spela(id, del); else ctx.redraw(); });
  };
  const kl = d => d < -1 ? 'e' : d < 0 ? 'b' : d === 0 ? 'p' : 'o';
  const spela = (id, d) => ctx.tur().fri(() => ctx.play({ vt: id, dl: d, k: ID[id].k, n: d ? 9 : 18 }));

  // ---------- Efter rundan ----------
  const stamplad = (id, z, efter) => { const b = ID[id], n = G.vtStamps(ctx.s); ctx.sfx('loc'); ctx.buzz([20, 60, 140]); ctx.show(`<div class="col vt-ny"><p>${b.ort}, ${b.land}</p><h2>Stämpel i passet!</h2><div class="vt-slag">${stampel(b)}</div><p>Du har spelat alla arton hål på ${b.namn}. Det är ${n === 1 ? 'din första stämpel' : `stämpel nummer ${n}`}.</p><div class="loot"><div><span>${SPR.icon('star')}</span><b>Allt ger ${pc(G.VTX[0])}${NB}% mer för alltid</b></div><div><span>${SPR.icon('pot')}</span><b>${z.pots} färgburkar</b></div><div><span>${ctx.look(z.disc.disc.id)}</span><b>${z.disc.isNew ? `Ny disc: ${z.disc.disc.name}` : `${z.disc.disc.name}, ett exemplar till`}</b></div></div><button class="go wide" data-close type="button">Ta emot</button></div>`, null, () => { ctx.sfx('up'); efter && efter(); }); };
  const rad = (A, r) => { // raden under scorekortet
    const b = ID[A.vt], z = r.resa, nx = G.vtMed(ctx.s, A.vt) + 1, t = []; if (z.kvar) t.push(`<b>${z.kvar} hål kvar till stämpeln.</b>`); if (z.battre.length) t.push(`Bättre än förut på hål ${och(z.battre)}.`);
    t.push(r.record ? `<b>Nytt rekord${A.dl ? ` på ${DEL[A.dl][0].toLowerCase()}` : ''}.</b>` : `Ditt rekord${A.dl ? ` på ${DEL[A.dl][0].toLowerCase()}` : ''} är ${rel(r.old)}.`); if (!z.kvar) t.push(`Dina bästa slag på varje hål blir ${rel(drom(A.vt))}.`); if (nx < 5) t.push(A.dl ? 'Medaljerna får du när du spelar alla arton i en runda.' : `${G.MEDAL[nx]} kräver ${rel(b.mal[nx - 1])}.`); return t.join(' ');
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-vt],[data-vtv]'); if (!b) return; const D = b.dataset;
    if (D.vtv) { const sc = b.parentNode.scrollLeft; sel = D.vtv; ctx.sfx('good'); ctx.redraw(); const n = document.querySelector('.vt-c'); if (n) { n._r = 1; n.scrollLeft = sc; } } else if (D.vt === 'pass') pass(); else if (D.vt === 'on') ctx.K().resume(); else if (D.vt === 'se') { const v = vald(); if (v) banan(v.id); }
  });
  return { html, sig, paint, pass, banan, valj: id => { sel = id; }, medaljer, stamplad, rad, stampel, flagga, still, get oppna() { return oppna().length; } };
};
