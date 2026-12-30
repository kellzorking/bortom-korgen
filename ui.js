// Bortom korgen – knappar, flikar, sparning och ljud. Kopplar ihop logic.js och scene.js.
{
  const $ = id => document.getElementById(id), { fmt, fmtLen, fmtT } = G;
  const esc = x => String(x).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const put = (el, txt) => { if (el && el._t !== txt) { el._t = txt; el.textContent = txt; } };
  const PAL = { garden: ['#1c5a34', '#28703f'], forest: ['#123f36', '#1d5548'], coast: ['#12456c', '#1c5a87'], mountain: ['#672d25', '#7f3c30'], aurora: ['#17285f', '#233a7c'], strato: ['#1b489a', '#285bb4'], moon: ['#2b2e3b', '#3c4051'], mars: ['#6c2918', '#873a24'], saturn: ['#4b2743', '#623659'], galaxy: ['#2c1249', '#401f64'] };
  let s = G.fresh(), tab = 'team', started = false, prev = Date.now();

  // ---------- Ljud ----------
  let ac = null, noise = null;
  const audio = () => { if (!s.snd) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch { return null; } };
  const ping = (f, t, d, v, type = 'triangle', f2) => { const a = audio(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), n = a.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, n); if (f2) o.frequency.exponentialRampToValueAtTime(f2, n + d); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .004); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g).connect(a.destination); o.start(n); o.stop(n + d + .02); };
  const whoosh = () => { const a = audio(); if (!a) return; if (!noise) { noise = a.createBuffer(1, a.sampleRate * .3, a.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const b = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), n = a.currentTime; b.buffer = noise; f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(700, n); f.frequency.exponentialRampToValueAtTime(2600, n + .2); g.gain.setValueAtTime(.09, n); g.gain.exponentialRampToValueAtTime(.0001, n + .24); b.connect(f).connect(g).connect(a.destination); b.start(n); };
  const puff = (f, d, v) => { const a = audio(); if (!a) return; if (!noise) whoosh(); if (!noise) return; const b = a.createBufferSource(), q = a.createBiquadFilter(), g = a.createGain(), n = a.currentTime; b.buffer = noise; b.loop = true; q.type = 'lowpass'; q.frequency.value = f; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0001, n + d); b.connect(q).connect(g).connect(a.destination); b.start(n); b.stop(n + d + .02); }; // dovt brus: löv, vatten
  const chord = (fs, gap = .09, v = .09) => fs.forEach((f, i) => ping(f, i * gap, .4, v));
  const sfx = k => {
    if (k === 'perf' || k === 'ace') { for (let i = 0; i < 9; i++) ping(2100 + Math.random() * 3600, i * .021 + Math.random() * .012, .1 + Math.random() * .13, .028, 'square'); ping(300, 0, .1, .1); if (k === 'ace') chord([523, 659, 784, 1047, 1319], .08, .1); }
    else if (k === 'good') ping(220, 0, .09, .11, 'sine', 120); else if (k === 'ob') ping(150, 0, .09, .07, 'sine', 80);
    else if (k === 'buy') { ping(520, 0, .07, .06); ping(780, .05, .09, .06); } else if (k === 'up') chord([440, 660, 880], .06, .07); else if (k === 'loc') chord([392, 523, 659, 784, 1047], .11, .1); else if (k === 'warp') { ping(60, 0, 2.6, .22, 'sawtooth', 900); ping(1800, .2, 2.4, .05, 'sine', 90); } else if (k === 'find') chord([880, 1175, 1568], .06, .07);
    else if (k === 'ladda') ping(150, 0, .5, .05, 'sine', 330); else if (k === 'slapp') { ping(620, 0, .05, .06, 'square', 240); whoosh(); } else if (k === 'rent') { ping(1320, 0, .12, .07); ping(1980, .06, .22, .07); } else if (k === 'trad') { ping(170, 0, .13, .16, 'triangle', 70); puff(900, .16, .1); } else if (k === 'plask') { puff(500, .5, .14); ping(420, .02, .2, .05, 'sine', 120); } else if (k === 'lopp') { for (let i = 0; i < 9; i++) ping(i % 2 ? 190 : 150, i * .075, .05, .07, 'square', 90); } else if (k === 'snyft') { ping(520, 0, .34, .05, 'sine', 330); ping(470, .42, .3, .045, 'sine', 300); ping(700, .8, .09, .03, 'sine', 900); } // små snabba steg, och någon som gråter
    else if (k === 'kedja') { for (let i = 0; i < 7; i++) ping(2200 + Math.random() * 3200, i * .022, .1, .026, 'square'); }
  };
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch { } };

  // ---------- Sparning: alltid lokalt, och i molnet när det finns ----------
  const KEY = 'bortom-korgen'; let ref = null, cloudOk = false, cloudTxt = 'Hämtar din sparning …', busy = false, lastPush = 0, pushed = '';
  const LOKALT = `Sparas i den här ${typeof Webb !== 'undefined' && Webb.app ? 'appen' : 'webbläsaren'}. Vill du flytta spelet till en annan telefon, kopiera sparkoden.`; // Webb finns bara på den egna webbsidan
  const KONTO = typeof Konto !== 'undefined' && Konto.pa ? Konto : null; // inloggningen, också bara på webbsidan
  const pack = () => { s.last = Date.now(); return JSON.stringify(s); };
  const keep = () => { const j = pack(); try { localStorage.setItem(KEY, j); } catch { } return j; };
  const newer = (a, b) => a.resets > b.resets || (a.resets === b.resets && a.steps > b.steps); // steps räknar det spelaren själv gör, så tid borta avgör aldrig
  let fails = 0; const push = async force => { if (KONTO) return KONTO.push(force); if (fails > 3 || !ref || !cloudOk || busy || (!force && Date.now() - lastPush < 25000)) return; const j = pack(); if (j === pushed) return; busy = true; lastPush = Date.now(); try { await ref.set({ json: j, last: s.last }); pushed = j; fails = 0; cloudTxt = 'Sparat i ditt konto'; } catch { fails++; cloudTxt = LOKALT; } busy = false; };
  const pull = async () => { const sn = await ref.get(); if (sn.exists) { const r = G.load(JSON.parse(sn.data().json)); if (newer(r, s)) adopt(r); cloudOk = true; } else if (!(sn.metadata && sn.metadata.fromCache)) cloudOk = true; };
  const cloud = async () => {
    if (KONTO) return KONTO.start({ get s() { return s; }, show, close, toast, spara: keep, byt: r => adopt(r), ledig });
    try {
      if (!window.claude || !window.claude.use) throw 0; const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !user) throw 0;
      const id = await user.id(); if (!id) throw 0; ref = db.doc('data/users/' + id + '/save'); await pull(); cloudTxt = cloudOk ? 'Sparat i ditt konto' : 'Sparas i den här telefonen'; push(true);
    } catch { cloudTxt = LOKALT; }
  };
  const adopt = r => { if (T.on) T.stop(); if (K.on) K.stop(); s = r; Scene.setWorld(s.side); prev = Date.now(); const sec = (Date.now() - s.last) / 1000; rebuild(); if (s.last && sec > 60) away(sec); if (greeted) news(); };

  // ---------- Dialoger, en i taget ----------
  const dlg = $('dlg'), queue = []; let shownAt = 0;
  let onClose = null; // körs när just den rutan stängs, oavsett hur
  const show = (html, bind, after) => { queue.push([html, bind, after]); if (!dlg.open) nextDlg(); };
  const nextDlg = () => { const q = queue.shift(); if (!q) return; dlg.innerHTML = q[0]; dlg.scrollTop = 0; onClose = q[2] || null; q[1] && q[1](dlg); shownAt = performance.now(); if (!dlg.open) { dlg.showModal(); const f = dlg.querySelector('.go:not(.alt):not(:disabled)') || dlg.querySelector('.go,.x'); f && f.focus({ preventScroll: true }); dlg.scrollTop = 0; } };
  const ended = () => { const f = onClose; onClose = null; f && f(); if (!dlg.open && queue.length) nextDlg(); };
  const close = () => { if (!dlg.open) return; dlg.close(); ended(); };
  dlg.addEventListener('close', () => { if (!dlg.open) ended(); }); // Esc och systemets bakåtknapp
  dlg.addEventListener('click', e => { if ((e.target === dlg && performance.now() - shownAt > 600) || e.target.closest('[data-close]')) close(); });
  const toast = (txt, svg = '') => { const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = svg + '<span>' + esc(txt) + '</span>'; const box = K.on && $('sp-toasts') || $('toasts'); box.append(t); while (box.children.length > 2) box.firstChild.remove(); setTimeout(() => t.remove(), 3200); };
  const away = sec => { const o = G.offline(s, sec); if (o.got < 1 || sec < 120) return; show(`<div class="col"><h2>Välkommen tillbaka</h2><p>Laget kastade vidare i ${fmtT(o.t)} medan du var borta.${o.sec > o.t + 60 ? ' Sedan var de trötta.' : ''}${G.slotSum(s, 'f') ? ` Fairwaydiscarna i bagen gav ${Math.round(G.slotSum(s, 'f'))}\u00a0% extra.` : ''}</p><div class="big" style="font-size:42px;color:var(--yel)">+${fmt(o.got)}</div><p>kedjor</p><button class="go wide" data-close type="button">Tack, laget</button></div>`); };

  // ---------- Köpknappar ----------
  const BUY = {}; // id → funktion som försöker köpa, returnerar sant om det gick
  const buyBtn = id => `<button class="buy" type="button" data-buy="${id}"><span></span><span></span></button>`;
  const setBuy = (el, top, cost, can, have, inc) => { if (!el) return; const [a, b] = el.children; el.classList.toggle('can', can); put(a, top); const w = can || !inc ? '' : (cost - have) / inc; put(b, can || !inc ? fmt(cost) : fmt(cost) + (w < 86400 * 3 ? ' · ' + fmtT(w).replace(/ (min|h) \d+ \w+$/, ' $1') : '')); el.style.setProperty('--f', can ? 1 : Math.min(1, have / cost).toFixed(3)); };
  let holdT = 0, held = false;
  const doBuy = id => { const ok = BUY[id] && BUY[id](); if (ok) { sfx('upz'.includes(id[0]) ? 'up' : 'buy'); buzz(8); paint(true); } return ok; };
  document.addEventListener('pointerdown', e => { const b = e.target.closest('[data-buy]'); held = false; clearInterval(holdT); if (!b) return; const id = b.dataset.buy; if (id[0] !== 'c' && id !== 'kast') return; holdT = setTimeout(() => { holdT = setInterval(() => { held = true; if (!doBuy(id)) clearInterval(holdT); }, 85); }, 380); });
  for (const ev of ['pointerup', 'pointercancel', 'scroll']) document.addEventListener(ev, () => { clearTimeout(holdT); clearInterval(holdT); }, true);
  document.addEventListener('contextmenu', e => { if (e.target.closest('#app')) e.preventDefault(); });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-buy]'); if (b) { if (!held) doBuy(b.dataset.buy); held = false; return; }
    const t = e.target.closest('[data-tab]'); if (t) { setTab(t.dataset.tab); return; }
    if (e.target.closest('[data-accept]')) { close(); K.accept(); return; } // koder från en kompis: utmaningar och discar
    const m = e.target.closest('[data-n]'); if (m) { s.buy = m.dataset.n === 'max' ? 'max' : +m.dataset.n; paint(true); return; }
    const d = e.target.closest('[data-disc]'); if (d) { B.open(d.dataset.disc); return; }
    const g = e.target.closest('[data-tog]'); if (g) { s[g.dataset.tog] = s[g.dataset.tog] ? 0 : 1; drawn = {}; paint(true); }
  });

  // ---------- Flikar ----------
  const TABS = [['team', 'Laget', 'team', () => true], ['gear', 'Utrustning', 'gear', () => s.seen.gear], ['bag', 'Bagen', 'disc', () => s.finds > 0 || Object.keys(s.discs).length > 0], ['me', 'Spelaren', 'shirt', () => G.nOwn(s) > 0], ['duel', 'Tävla', 'star', () => s.maxKast >= 5 || s.chal > 0], ['season', 'Säsong', 'cup', () => G.seasonOpen(s)]];
  const flip = x => { const y = [...x.toLowerCase()].reverse().join(''); return y[0].toUpperCase() + y.slice(1); };
  const locName = k => s.side % 2 ? flip(G.LOCS[k].name) : G.LOCS[k].name; // i spegelvärlden är namnen baklänges
  $('panel').addEventListener('scroll', () => $('goal').classList.toggle('rull', $('panel').scrollTop > 5), { passive: true }); // skuggan under kanten syns bara när något ligger under den
  // I flikarna där man inte kastar är banan bara en remsa, så att menyn får plats. Banan behåller sin storlek och klipps av, så inget behöver ritas om
  const LAG = ['bag', 'me', 'duel', 'season'], SMAL = matchMedia('not all and (min-width:760px) and (min-height:480px)'), lag = () => LAG.includes(tab) && SMAL.matches && !playing(), hojd = () => { const a = $('app'); a.classList.remove('lag'); a.style.setProperty('--sh', $('stage').offsetHeight + 'px'); a.classList.toggle('lag', LAG.includes(tab)); };
  addEventListener('resize', () => { if (LAG.includes(tab)) hojd(); });
  const setTab = t => { tab = t; hojd(); for (const [id] of TABS) $('tab-' + id).hidden = id !== t; $('panel').scrollTop = 0; s.seen['new_' + t] = 0; if (t === 'me') s.seen.dress = s.q.day; if (t === 'bag') s.seen.shop = 1; drawn = {}; paint(true); };
  let drawn = {}, el = {};
  const once = (key, sig, f) => { if (drawn[key] !== sig) { drawn[key] = sig; f(); return true; } };

  const teamHtml = () => {
    const L = G.locOf(s.kast);
    let h = `<div class="bar"><h2>Laget</h2><div class="seg" role="group" aria-label="Antal per köp">${[1, 10, 'max'].map(n => `<button type="button" data-n="${n}" aria-pressed="false">${n === 'max' ? 'Max' : '×' + n}</button>`).join('')}</div></div>
    <div class="row"><div class="pic hot">${SPR.icon('arm')}<em id="k-n"></em></div><div><h3>Kastkraft</h3><p id="k-p"></p></div>${buyBtn('kast')}</div>`;
    G.CREW.forEach((c, k) => { if (k <= L) h += `<div class="row"><div class="pic">${SPR.crewSvg[k]}<em id="c-n${k}"></em></div><div><h3>${c.name}</h3><p id="c-p${k}"></p><div class="mile"><i id="c-m${k}"></i></div></div>${buyBtn('c' + k)}</div>`; });
    if (L < 9) h += `<div class="row lock"><div class="pic">${SPR.crewSvg[L + 1]}</div><div><h3>${locName(L + 1)}</h3><p>${G.LOCS[L + 1].rank ? `Nummer ${G.LOCS[L + 1].rank} i Sverige. ` : ''}Nå ${fmtLen(G.LOCS[L + 1].at)} så ansluter någon ny till laget.</p></div></div>`;
    return h;
  };
  BUY.kast = () => { const { n } = G.kastN(s, s.buy); const before = G.locOf(s.kast), mb = G.locOf(s.maxKast); if (!G.buyKast(s, n)) return false; arrive(before, mb); return true; };
  G.CREW.forEach((_, k) => { BUY['c' + k] = () => { const n = s.buy === 'max' ? Math.max(1, G.crewMax(s, k)) : s.buy, m = G.mileCount(s.crew[k]); if (!G.crewOpen(s, k) || !G.buyCrew(s, k, n)) return false; if (G.mileCount(s.crew[k]) > m) { sfx('up'); toast(`${G.CREW[k].name}: ${s.crew[k]} st, dubbel fart`); } return true; }; });
  const arrive = (b, mb) => {
    const L = G.locOf(s.kast); if (L === b) return; if (!playing()) { Scene.setLoc(L); paintLoc(); } sfx('loc');
    if (L > mb) for (let k = mb + 1; k <= L; k++) { const l = G.LOCS[k], g = G.giveDisc(s, G.rollDisc(s)); show(`<div class="col"><p><b>${l.rank ? `Nummer ${l.rank} i Sverige på UDisc 2026` : l.town}</b><br>${l.place}, ${fmtLen(l.at)}</p><h2>${locName(k)}</h2><div class="crewpic">${SPR.crewSvg[k]}</div><p>${l.text}</p><p><b>${G.CREW[k].name}</b> kan värvas till laget, och allt ger dubbelt så mycket.${k === 3 ? ' Du kan också avsluta säsongen nu, titta under Säsong.' : ''}</p><p>I diket låg en disc: <b>${g.disc.name}</b>${g.isNew ? '' : ', ett exemplar till'}.</p><button class="go wide" data-close type="button">Kasta vidare</button></div>`); }
    else toast('Tillbaka till ' + locName(L) + ': allt ×2');
  };

  const gearList = () => G.UPS.filter(u => G.upOpen(s, u));
  const upPic = u => u.kind === 'crew' ? `<div class="pic">${SPR.crewSvg[u.k]}</div>` : `<div class="pic${u.kind === 'global' ? ' hot' : ''}">${SPR.icon(u.kind === 'global' ? 'team' : 'gear')}</div>`;
  const gearHtml = list => `<div class="bar"><h2>Utrustning</h2></div>` + (list.length ? list.map(u => `<div class="row">${upPic(u)}<div><h3>${u.name}</h3><p>${u.text}</p></div>${buyBtn('u' + u.id)}</div>`).join('') : '<p class="note">Allt är köpt. Nya prylar dyker upp när du når nästa bana eller får fler i laget.</p>') + (Object.keys(s.ups).length ? `<p class="note" style="padding-bottom:0">Köpt den här säsongen</p><div class="chips">${G.UPS.filter(u => s.ups[u.id]).map(u => `<span>${u.name}</span>`).join('')}</div>` : '');
  G.UPS.forEach(u => { BUY['u' + u.id] = () => { if (!G.buyUp(s, u.id)) return false; toast(`${u.name}: ${u.text}`); return true; }; });

  const seasonHtml = () => sideHtml() + `<div class="bar"><h2>Säsong ${s.seasons + 1}</h2><span id="s-have"></span></div><div class="cup"><p>Avsluta säsongen nu och få</p><div class="big" id="s-gain"></div><p id="s-next"></p><button class="go" type="button" id="s-go"></button><p class="note" style="padding:0">Kedjor, kastkraft, lag och utrustning börjar om. Discar, kläder, medaljer, märken och pokaler behåller du. Varje pokal ger 5\u00a0% mer på allt, även om du använder den.</p></div><div class="bar"><h2>Klubben</h2><span id="s-left"></span></div>` +
    G.PERKS.map(p => { const n = G.perk(s, p.id), tog = p.id === 'auto' ? 'autoCrew' : p.id === 'coach' ? 'autoKast' : ''; return `<div class="row"><div class="pic">${SPR.icon('cup')}${p.max > 1 ? `<em>${n}</em>` : ''}</div><div><h3>${p.name}</h3><p>${p.text}</p></div>${n >= p.max ? (tog ? `<button class="buy ${s[tog] ? 'can' : ''}" type="button" data-tog="${tog}"><span>${s[tog] ? 'På' : 'Av'}</span></button>` : '<div class="buy done"><span>Klart</span></div>') : buyBtn('p' + p.id)}</div>`; }).join('');
  G.PERKS.forEach(p => { BUY['p' + p.id] = () => { if (!G.buyPerk(s, p.id)) return false; drawn = {}; return true; }; });
  const sideHtml = () => { if (!G.jumpOpen(s)) return ''; const first = !s.side, at = G.jumpAt(s); return `<div class="cup hole2"><h2>${first ? 'Något drar i discen' : G.worldName(s.side)}</h2><p>${first ? 'Svarta hålet i mitten har en korg på andra sidan också.' : `Här ger allt ×${G.fmt(G.SIDEX ** s.side)}, men priserna är högre. Mitten leder vidare.`}</p><button class="go" type="button" id="s-jump"></button></div>` + (first ? '' : `<div class="bar"><h2>Stjärnstoft</h2><span id="s-dust"></span></div>` + G.DUST.map(p => { const n = G.dust(s, p.id); return `<div class="row"><div class="pic hot">${SPR.icon('dust')}${p.max > 1 ? `<em>${n}</em>` : ''}</div><div><h3>${p.name}</h3><p>${p.text}</p></div>${n >= p.max ? '<div class="buy done"><span>Klart</span></div>' : buyBtn('z' + p.id)}</div>`; }).join('')); };
  G.DUST.forEach(p => { BUY['z' + p.id] = () => { if (!G.buyDust(s, p.id)) return false; drawn = {}; return true; }; });
  const jumpDlg = () => { if (s.kast < G.jumpAt(s)) return; show(`<div class="col"><h2>Hoppa in?</h2><p>Det som börjar om varje säsong börjar om nu, och den här gången även <b>pokalerna och klubben</b>.</p><p>Du behåller discar, kläder, medaljer, stjärnor, hemligheter och märken.</p><div class="big" style="font-size:38px;color:var(--yel)">+${G.jumpGain(s)} stjärnstoft</div><p>På andra sidan ger allt ×${G.SIDEX} mer. Resten får du se själv.</p><button class="go wide" type="button" id="yes">Hoppa</button><button class="go alt wide" data-close type="button">Inte än</button></div>`, x => { x.querySelector('#yes').onclick = () => { close(); $('toasts').innerHTML = ''; sfx('warp'); buzz([40, 60, 40, 60, 300]); Scene.warp(() => { const g = G.jump(s); if (!g) return; rebuild(); setTab('season'); save(); setTimeout(() => { sfx('ace'); show(`<div class="col"><h2>${G.worldName(s.side)}</h2><p>${s.side === 1 ? 'Allt är sig likt. Fast tvärtom.' : 'Korgen står kvar. Allt runt omkring har bytt färg.'}</p><p>Du har <b>${s.dust} stjärnstoft</b> att använda under Säsong.</p><button class="go wide" data-close type="button">Kasta vidare</button></div>`); }, 1700); }); }; }); };
  const save = () => { keep(); push(true); };
  const endSeason = () => { const g = G.pokGain(s); if (g < 1) return; show(`<div class="col"><h2>Avsluta säsongen?</h2><div class="big" style="font-size:42px;color:var(--yel)">+${fmt(g)} ${g === 1 ? 'pokal' : 'pokaler'}</div><p>Du börjar om, men allt ger ×${((1 + G.POKB * (s.pok + g)) / (1 + G.POKB * s.pok)).toFixed(2).replace('.', ',')} jämfört med nu.</p><button class="go wide" type="button" id="yes">Avsluta och börja om</button><button class="go alt wide" data-close type="button">Spela vidare</button></div>`, x => { x.querySelector('#yes').onclick = () => { G.newSeason(s); sfx('ace'); close(); Scene.setLoc(G.locOf(s.kast)); rebuild(); setTab('season'); Scene.burst(.5, .4, 60, ['#ffd33d', '#fff', '#ff4b94'], 200); keep(); push(true); }; }); };

  // ---------- Meny: ljud, koder, säkerhetskopia. Statistik och märken finns under Spelaren ----------
  const reserv = () => { try { return localStorage.getItem(KEY + '-reserv'); } catch { return null; } }, kod = j => btoa(unescape(encodeURIComponent(j)));
  const kopierad = () => { if (!s.kop) return 'Du har inte kopierat sparkoden än.'; const d = Math.floor((Date.now() - s.kop) / 864e5); return `Senaste kopian: ${d < 1 ? 'mindre än ett dygn sedan' : d === 1 ? 'ett dygn sedan' : d + ' dygn sedan'}.`; };
  const menu = () => {
    show(`<div class="sheet"><div class="top"><h2>Bortom korgen</h2><button class="x" data-close type="button" aria-label="Stäng">✕</button></div>
      <div class="two"><button class="go alt" type="button" id="snd"></button><button class="go alt" type="button" data-accept id="m-in">Jag har fått en kod</button></div>${s.maxKast < 5 ? '' : fartval()}
      ${KONTO ? KONTO.ruta(kopierad()) : `<section class="spara"><h3>Spara spelet</h3><p id="cl">${esc(cloudTxt)}</p><button class="go" type="button" id="kop">Kopiera min sparkod</button><p class="tyst">${kopierad()} Klistra in koden i en anteckning, så går spelet att hämta tillbaka.</p></section>`}${typeof Webb !== 'undefined' ? Webb.ruta() : ''}
      <div class="fallen">
      <details id="hamta"><summary>Hämta ett sparat spel</summary><div class="acts"><textarea id="code" aria-label="Sparkod" placeholder="Klistra in en sparkod här"></textarea><button class="go alt" type="button" id="imp">Läs in sparkoden</button>${reserv() ? '<button class="go alt" type="button" id="res">Omgången före uppdateringen</button>' : ''}</div></details>
      <details><summary>Sifferförkortningar</summary><dl class="suf">${G.SUF.slice(1).map((x, i) => `<div><dt>${G.SUFN[i + 1]}</dt><dd>${x}</dd></div>`).join('')}</dl></details>
      <details><summary>Om spelet</summary><p>Banornas namn är lånade från riktiga svenska discgolfbanor, och placeringarna kommer från UDiscs lista 2026. Discarnas namn, tillverkare och flygtal är också riktiga, och klädernas butiker finns på riktigt. Hålen på Världstouren är ritade efter Disc Golf Pro Tours caddieböcker 2025 och 2026. Alla andra hål är påhittade, liksom landskap, tryck, färger, kläder och motståndarnas utseende och spelstil. Spelet hör inte ihop med någon bana, tour, butik eller tillverkare.</p>${typeof Webb !== 'undefined' && Webb.version() ? `<p class="tyst">Version ${esc(Webb.version())}</p>` : ''}</details>
      <details><summary>Börja om från början</summary><div class="acts"><p>Allt du har samlat försvinner. Kopiera sparkoden först om du vill kunna ångra dig.</p><button class="go red" type="button" id="rst">Radera allt och börja om</button></div></details></div></div>`, x => {
      const q = i => x.querySelector('#' + i), lab = () => { q('snd').textContent = s.snd ? 'Ljud: på' : 'Ljud: av'; }; lab();
      q('snd').onclick = () => { s.snd = s.snd ? 0 : 1; lab(); sfx('buy'); }; if (x.querySelector('.sikt')) fartar(x);
      for (const id of ['kop']) q(id).onclick = async () => { s.kop = Date.now(); const c = kod(pack()); keep(); q('code').value = c; try { await navigator.clipboard.writeText(c); q(id).textContent = 'Kopierad'; } catch { q('hamta').open = true; q('code').focus(); q('code').select(); q(id).textContent = 'Markerad, kopiera själv'; } };
      if (q('res')) q('res').onclick = () => { q('code').value = kod(reserv()); q('res').textContent = 'Tryck nu på Läs in sparkoden'; };
      q('imp').onclick = () => { try { const r = JSON.parse(decodeURIComponent(escape(atob(q('code').value.trim())))); if (r.v !== 1) throw 0; const k = s.resets; s = G.load(r); s.resets = k + 1; s.seen.v2 = 1; close(); rebuild(); keep(); push(true); toast('Sparkoden är inläst'); news(); } catch { q('imp').textContent = 'Koden gick inte att läsa'; } };
      let n = 0; q('rst').onclick = () => { if (!n++) { q('rst').textContent = 'Säker? Tryck igen så raderas allt'; return; } const k = s.resets + 1, d = s.snd, kvar = { nick: s.nick, pid: s.pid, vkort: s.vkort }; s = G.fresh(); s.resets = k; s.snd = d; Object.assign(s, kvar); s.seen = { hello: 1, vana: 1, v2: 1, v3: 1, v4: 1, v5: 1, v6: 1, v8: 1, v9: 1, v10: 1, v11: 1, v12: 1 }; G.newDay(s); close(); setTab('team'); rebuild(); keep(); push(true); };
    });
  };
  $('menuBtn').innerHTML = SPR.icon('menu'); $('menuBtn').onclick = menu;

  // ---------- Ritning av siffror ----------
  const digits = t => t.replace(/\d/g, '<i>$&</i>');
  const HUES = [null, [310, 190], [265, 335], [38, 28], [165, 230]];
  const paintLoc = k => { const id = G.LOCS[k === undefined ? G.locOf(s.kast) : k].id, w = Scene.season; let [p, r] = id === 'mountain' && w !== 'autumn' ? (w === 'winter' ? ['#2b3d6b', '#3a4f86'] : ['#2a5c36', '#387545']) : PAL[id]; if (s.side) { const h = HUES[(s.side - 1) % 4 + 1][0]; p = `hsl(${h} 48% 20%)`; r = `hsl(${h} 44% 29%)`; } document.documentElement.style.setProperty('--p', p); document.documentElement.style.setProperty('--r', r); };
  function paint(force) {
    const inc = G.cps(s) * G.rushMul(s), L = G.locOf(s.kast), t = fmt(s.chains);
    if ($('chains')._t !== t) { $('chains')._t = t; $('chains').innerHTML = digits(t); }
    put($('rate'), s.rush > 0 && lag() ? `Medvind, allt ×${G.rushX(s)} i ${Math.ceil(s.rush)} s` : inc > 0 ? `kedjor, +${fmt(inc)}/s` : 'kedjor');
    if (!playing()) { Scene.hole(s.kast % 10 + 1); B.hand(); }
    const g = G.nextGoal(s), rush = s.rush > 0; $('goal').classList.toggle('rush', rush); put($('locName'), rush ? `Medvind, allt ×${G.rushX(s)}` : locName(L));
    put($('goalTxt'), rush ? `${Math.ceil(s.rush)} s kvar` : L < 9 ? `${locName(L + 1)} om ${g.left} ${g.left === 1 ? 'nivå' : 'nivåer'}` : `Nästa mål: ${g.name}`);
    if ($('pips').children.length !== 10) $('pips').innerHTML = '<i></i>'.repeat(10); const on = L < 9 ? s.kast % 10 : Math.floor(g.p * 10); [...$('pips').children].forEach((p, i) => p.classList.toggle('on', i < on));
    $('streak').hidden = s.streak < 2; put($('streak'), `Svit ${s.streak}, ×${G.streakMul(s).toFixed(1).replace('.', ',')}`); $('hint').hidden = s.perf >= 3;
    // flikar
    const open = gearList(); if (!s.seen.gear && open.length) { s.seen.gear = 1; }
    const vis = TABS.filter(x => x[3]()); once('tabs', vis.map(x => x[0]).join() + tab, () => { $('tabs').hidden = vis.length < 2; $('tabs').innerHTML = vis.map(([id, n, i]) => `<button type="button" role="tab" data-tab="${id}" aria-selected="${id === tab}">${SPR.icon(i)}${n}</button>`).join(''); });
    const dots = { gear: open.some(u => G.upCost(s, u) <= s.chains), duel: (!s.rounds && s.maxKast >= 5) || s.rund.k !== undefined || U.on || Lig.prick || Vn.prick, me: !!s.seen.new_me || (s.q.dress >= 0 && !G.dressed(s) && s.seen.dress !== s.q.day), bag: !!s.seen.new_bag || (G.dyeFree(s) && !s.seen.shop && s.maxKast >= 12), season: s.pok - s.spent > 0 ? G.PERKS.some(p => G.perk(s, p.id) < p.max && p.cost(G.perk(s, p.id)) <= s.pok - s.spent) : G.pokGain(s) >= 3 && !s.seasons };
    for (const b of $('tabs').children) b.classList.toggle('dot', !!dots[b.dataset.tab] && b.dataset.tab !== tab);
    // innehåll i vald flik
    if (tab === 'team') {
      once('team', L + '', () => { $('tab-team').innerHTML = teamHtml(); });
      for (const b of document.querySelectorAll('.seg button')) b.setAttribute('aria-pressed', String(s.buy) === b.dataset.n);
      const k = G.kastN(s, s.buy); put($('k-n'), String(s.kast)); put($('k-p'), `${fmtLen(G.lengthAt(s.kast))}. Nästa: ${fmtLen(G.lengthAt(s.kast + k.n))}`); setBuy(document.querySelector('[data-buy=kast]'), k.n > 1 ? `Köp ${k.n}` : 'Köp', k.c, k.c <= s.chains, s.chains, inc);
      for (let i = 0; i <= L; i++) { const n = s.buy === 'max' ? Math.max(1, G.crewMax(s, i)) : s.buy, c = G.crewCost(s, i, n), have = s.crew[i], nx = G.nextMile(have), pv = [0, 10, 25, 50, 100, 150, 200, 250, 300, 400, 500, 600, 700, 800, 900, 1000].filter(m => m <= have).pop();
        put($('c-n' + i), String(have)); put($('c-p' + i), have ? `${fmt(G.crewCps(s, i))}/s. ${nx ? `Dubblas vid\u00a0${nx}` : 'Fullt'}` : G.CREW[i].text); const m = $('c-m' + i); if (m) { m.parentNode.hidden = !have; m.style.width = nx ? (have - pv) / (nx - pv) * 100 + '%' : '100%'; } setBuy(document.querySelector(`[data-buy=c${i}]`), n > 1 ? `Köp ${n}` : 'Köp', c, c <= s.chains, s.chains, inc); }
    } else if (tab === 'gear') {
      once('gear', open.map(u => u.id).join() + Object.keys(s.ups).length, () => { $('tab-gear').innerHTML = gearHtml(open); }); for (const u of open) { const c = G.upCost(s, u); setBuy(document.querySelector(`[data-buy=u${u.id}]`), 'Köp', c, c <= s.chains, s.chains, inc); }
    } else if (tab === 'bag') { once('bag', B.sig(), () => { $('tab-bag').innerHTML = B.html(); }); B.paint(); }
    else if (tab === 'me') { once('me', P.sig(), () => { $('tab-me').innerHTML = P.html(); }); P.paint(); }
    else if (tab === 'duel') { once('duel', T.sig(), () => { $('tab-duel').innerHTML = T.html(); }); T.paint(); }
    else if (tab === 'season') {
      once('season', JSON.stringify([s.perks, s.seasons, s.autoCrew, s.autoKast, s.side, s.dusts, G.jumpOpen(s)]), () => { $('tab-season').innerHTML = seasonHtml(); $('s-go').onclick = endSeason; if ($('s-jump')) $('s-jump').onclick = jumpDlg; });
      if ($('s-jump')) { const at = G.jumpAt(s), ok = s.kast >= at; $('s-jump').disabled = !ok; put($('s-jump'), ok ? 'Hoppa in' : `Kräver kastkraft ${at}, du har ${s.kast}`); put($('s-dust'), `${s.dust} att använda`); for (const p of G.DUST) { const n = G.dust(s, p.id); if (n < p.max) { const c = p.cost(n), b = document.querySelector(`[data-buy=z${p.id}]`); setBuy(b, 'Köp', c, c <= s.dust, s.dust, 0); if (b) put(b.children[1], c + ' stoft'); } } } const gn = G.pokGain(s), left = s.pok - s.spent, at = G.pokNextAt(s);
      put($('s-have'), `${fmt(s.pok)} pokaler, allt +${fmt(s.pok * 5)}\u00a0%`); put($('s-gain'), `${fmt(gn)} ${gn === 1 ? 'pokal' : 'pokaler'}`); put($('s-next'), `Nästa pokal vid ${fmt(at)} intjänade kedjor${inc > 0 ? ', ungefär ' + fmtT((at - s.run) / inc) : ''}`); $('s-go').disabled = gn < 1; put($('s-go'), gn < 1 ? 'Inga pokaler än' : 'Avsluta säsongen'); put($('s-left'), `${fmt(left)} att använda`);
      for (const p of G.PERKS) { const n = G.perk(s, p.id); if (n < p.max) { const c = p.cost(n), b = document.querySelector(`[data-buy=p${p.id}]`); setBuy(b, 'Köp', c, c <= left, left, 0); if (b) put(b.children[1], `${fmt(c)} ${c === 1 ? 'pokal' : 'pokaler'}`); } }
    }
    Scene.sync({ zone: G.zone(s), streak: s.streak, cps: G.cps(s), rush, twin: !!G.dust(s, 'twin'), kit: B.kit(), look: P.look(), shine: G.wornSet(s) === 5, found: !!s.secrets[Scene.loc], kinds: s.crew.map((n, k) => n ? k : -1).filter(k => k >= 0) });
  }
  const rebuild = () => { drawn = {}; if (!playing()) Scene.hole(s.kast % 10 + 1); Scene.setWorld(s.side); B.hand(); Scene.setLoc(G.locOf(s.kast)); paintLoc(); paint(true); };

  // ---------- Kast ----------
  let lastThrow = 0; const NAMES = ['ob', 'good', 'perf'];
  const throwNow = () => { if (lag()) return; const n = performance.now(); if (n - lastThrow < 330) return; lastThrow = n; if (K.on) return; if (T.on) { if (T.state.turn !== 'me') return; const q = Scene.judge(); if (T.toss(q)) { Scene.moveZone(q); whoosh(); buzz(q === 2 ? 18 : 6); } return; } const q = Scene.judge(), before = s.streak, r = G.doThrow(s, q); Scene.moveZone(q); whoosh(); buzz(q === 2 ? 18 : 6); const plus = '+' + fmt(r.got); Scene.toss(r.kind, q === 0 ? (before >= 3 ? 'Sviten bröts ' : 'OB ') + plus : plus); };
  $('scene').addEventListener('pointerdown', e => { e.preventDefault(); audio(); if (lag()) return setTab('team'); const b = e.currentTarget.getBoundingClientRect(), k = Scene.poke(e.clientX - b.left, e.clientY - b.top); if (k >= 0) secret(k); else throwNow(); });
  const secret = k => { const r = G.findSecret(s, k); sfx('find'); buzz(30); if (r.again) { toast(`${G.SECRETS[k].name} igen: +${fmt(r.got)} kedjor`); return; } sfx('ace'); save(); show(`<div class="col"><p>Hemlighet ${G.secretCount(s)} av 10</p><h2>${r.name}</h2><div class="crewpic">${CAST.visitors[k]}</div><p>${r.text}</p><p><b>Allt ger 5\u00a0% mer</b>, du får 2 färgburkar, och mönstret <b>${r.patName}</b> finns nu i färgverkstaden.</p><button class="go wide" data-close type="button">Jag säger inget</button></div>`); drawn = {}; };
  document.addEventListener('keydown', e => { if (e.code === 'Space' && !e.repeat && !dlg.open && !K.on && !/BUTTON|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); throwNow(); } });

  // ---------- Fynd ----------
  let findLeft = 0; const F = $('find');
  const popFind = () => { const d = G.VANL[Math.floor(Math.random() * G.VANL.length)]; F.innerHTML = SPR.discSvg(d, 3, true); F.style.left = 26 + Math.random() * 44 + '%'; F.style.top = 46 + Math.random() * 22 + '%'; F.hidden = false; findLeft = 14; };
  F.onclick = () => { F.hidden = true; const r = G.takeFind(s); sfx('find'); buzz(20); Scene.burst(parseFloat(F.style.left) / 100, parseFloat(F.style.top) / 100, 18, ['#fff', '#ffd33d']);
    if (r.type === 'owned') B.owned(r); else if (r.type === 'disc') { s.seen.new_bag = 1; toast(r.isNew ? r.inn ? `Ny disc i bagen: ${r.disc.name}` : `Ny disc: ${r.disc.name}` : r.up ? `${r.disc.name} når nivå ${r.lvl}` : `${r.disc.name}, en till`, B.look(r.disc.id)); } else if (r.type === 'rush') toast(`Medvind! Allt ×${G.rushX(s)} i ${r.t} s`); else toast(`Borttappad discväska: +${fmt(r.got)} kedjor`); paint(true); };

  // ---------- Siktets fart: samma val i pausen, i menyn och i nyheterna. Nålen under knapparna går i den fart man har valt ----------
  const fartval = () => `<div class="sikt" style="--v:${(.82 / G.SIKT[s.sikt].x).toFixed(2)}s"><b id="sikt-t">Siktets fart</b><div role="group" aria-labelledby="sikt-t">${G.SIKT.map((x, i) => `<button type="button" data-sikt="${i}" aria-pressed="${i === s.sikt}">${x.namn}</button>`).join('')}</div><i aria-hidden="true"><u></u></i></div>`;
  const fartar = (x, f) => { const d = x.querySelector('.sikt'), bs = [...d.querySelectorAll('button')]; for (const b of bs) b.onclick = () => { s.sikt = +b.dataset.sikt; for (const y of bs) y.setAttribute('aria-pressed', y === b); d.style.setProperty('--v', (.82 / G.SIKT[s.sikt].x).toFixed(2) + 's'); sfx('good'); buzz(4); if (f) f(); }; };

  // ---------- Tävla, bagen och färgverkstaden ----------
  const ctx = { get s() { return s; }, show, close, toast, sfx, whoosh, fartval, fartar, locName, paintLoc, save: () => save(), redraw: () => { drawn = {}; paint(true); }, look: id => B.look(id), hand: id => B.hand(id), dye: id => V.open(id), take: g => B.take(g), look5: () => P.look(), rival: k => k === 9 ? `<img src="${Figur.pic(P.look(), [-46, -100, 94], 280)}" alt="">` : CAST.rivals[k] };
  const imgs = new Map(), img = id => { const html = B.look(id, true); let i = imgs.get(html); if (!i) { if (imgs.size > 80) imgs.clear(); i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(html.replace('<svg ', '<svg width="140" height="140" ')); imgs.set(html, i); } return i; }; // discens bild till hålvyn
  const B = Bagen(ctx), P = Spelaren(ctx), K = Runda(ctx), U = Turnering(ctx), Lig = Liga(ctx), Sk = Skap(ctx), Pk = Puttkung(ctx), Ft = Faltet(ctx), Vn = Vanner(ctx), Vt = Varlden(ctx), Pf = Proffs(ctx); Object.assign(ctx, { vt: () => Vt, pf: () => Pf, van: () => Vn, gang: () => { T.till('gang'); setTab('duel'); $('panel').scrollTop = 0; }, lig: () => Lig, sk: () => Sk, pk: () => Pk, ft: () => Ft, ligan: () => { T.till('liga'); setTab('duel'); }, img, buzz, play: o => K.start(o), K: () => K, tur: () => U, turDone: (R, res) => (R.tur.liga ? Lig : U).done(R, res), tab: id => setTab(id), vunnen: (r, over, efter) => B.vunnen(r, over, efter), ens: B.ens, pris: (id, ruta) => T.pris(id, ruta), visa: id => { T.till('gang'); setTab('duel'); T.visa(id); } }); const T = Tavla(ctx), V = Verkstad(ctx), playing = () => T.on || K.on;

  // ---------- Hjärtslag ----------
  let uiT = 0, saveT = 0, badT = 0;
  const beat = () => {
    const now = Date.now(); let dt = (now - prev) / 1000; prev = now; if (dt <= 0) return;
    if (dt > 60) { away(dt); paint(true); return; }
    const kb = G.locOf(s.kast), mb = G.locOf(s.maxKast);
    G.tick(s, dt, (e, r) => { if (e === 'caddie' && dt < 1 && !playing()) Scene.toss('good', '+' + fmt(r.got), false); }); if (G.locOf(s.kast) !== kb) arrive(kb, mb);
    if (!F.hidden) { findLeft -= dt; if (findLeft <= 0) F.hidden = true; } else if (!dlg.open && !playing()) { s.nextFind -= dt; if (s.nextFind <= 0) { s.nextFind = G.findGap(s); popFind(); } }
    if (K.on) K.frame(); else if (tab === 'me') P.frame(performance.now() / 1000);
    if ((uiT += dt) > .1) { uiT = 0; paint(); }
    if ((badT += dt) > 1) { badT = 0; for (const b of G.checkBadges(s)) { toast(`Märke: ${b.name}. Allt +2\u00a0%`); sfx('up'); } if (greeted && !playing()) Lig.nyhet(); if (s.seen.v5 && !playing() && !dlg.open) { const got = G.checkFit(s); if (got.length) { P.news(got); save(); } const k = dlg.open ? 0 : G.newTitle(s); if (k) { P.title(k); save(); } } if (!playing()) { G.newDay(s); for (const q of G.checkQuests(s)) { sfx('up'); if (q.all) { s.seen.new_bag = 1; toast(`Alla uppdrag klara: ${q.disc.name}`, B.look(q.disc.id)); } else toast(`Uppdrag klart: ${q.text}. +2 färgburkar`); } } }
    if ((saveT += dt) > 8) { saveT = 0; keep(); push(); }
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (started) { keep(); push(true); } } else if (KONTO) KONTO.kolla(); else if (cloudOk && ref) pull().catch(() => { }); });
  addEventListener('pagehide', () => started && keep());

  // ---------- Start ----------
  const ledig = () => !K.on && !T.on && !dlg.open && !queue.length; // inget pågår som en ny version eller ett hämtat spel skulle störa
  const start = d => {
    if (started) return; started = true; let raw = null; try { const j = localStorage.getItem(KEY); raw = JSON.parse(j); if (raw && !localStorage.getItem(KEY + '-reserv')) localStorage.setItem(KEY + '-reserv', j); } catch { } // reserv: omgången orörd, så som den var före uppdateringen med inkastade discar
    s = G.load(raw); if (d && d.s) { const h = G.load(d.s); if (newer(h, s)) s = h; }
    const sec = s.last ? (Date.now() - s.last) / 1000 : 0; prev = Date.now(); if (sec > 60) away(sec);
    G.newDay(s); try { Scene.start(beat, sfx); rebuild(); } catch (e) { setTimeout(() => { throw e; }); } /* går något sönder i bilden ska resten ändå starta, annars kommer inga uppdateringar */ if (typeof Webb !== 'undefined') Webb.start({ show, toast, spara: keep, ledig }); Promise.race([cloud(), new Promise(r => setTimeout(r, 2500))]).then(news); // vänta in molnet, så att en gammal spelare inte hälsas välkommen som ny
    setTimeout(() => { if (!pushed && !(KONTO && KONTO.inne()) && s.time > 3600 && Date.now() - s.kop > 7 * 864e5) toast('Säkerhetskopiera spelet: öppna menyn'); }, 25000); // bara för den som inte sparar i ett konto
  };
  const news8 = () => { // rundorna, motståndarna och miniturneringen i version 8
    if (s.seen.v8) return news9(); s.seen.v6 = s.seen.v8 = s.seen.v9 = s.seen.v10 = s.seen.v11 = s.seen.v12 = s.seen.v13 = 1; save(); if (s.maxKast < 5) return; let go = false; show(`<div class="col"><h2>Nya motståndare</h2><div class="gang alla">${Rivaler.ALLA.map(r => `<img src="${Figur.pic(r.look, [-41, -101, 102], 320)}" alt="${r.name}">`).join('')}</div><p><b>Patrik, Robin, Jonssonsdiscgolf, Tobias, Dady, Hoch, Discking, Sebbe, Theo, Lars och Tommy</b> väntar på banorna. Möt dem en och en och vinn deras discar, eller fem åt gången i miniturneringen på två banor.</p><p>Kastet är också nytt: <b>dra discen bakåt och släpp när nålen är i det gula.</b> Innanför tio meter siktar du på kedjorna och puttar.</p><button class="go wide" type="button" id="see">Till banorna</button></div>`, x => { x.querySelector('#see').onclick = () => { go = true; close(); }; }, () => { if (go) setTab('duel'); });
  };
  const news9 = () => { // kastet, putten och terrängen i version 9
    if (s.seen.v9) return news10(); s.seen.v9 = s.seen.v10 = 1; save(); if (s.maxKast < 5) return; let go = false;
    const nal = '<svg viewBox="0 0 150 84" aria-hidden="true"><g fill="none" stroke-width="20"><path d="M15 66A92 92 0 0 1 135 66" stroke="#070d1c" stroke-width="26" stroke-linecap="round"/><path d="M15 66A92 92 0 0 1 135 66" stroke="#33415f"/><path d="M49 47A92 92 0 0 1 101 47" stroke="#ffd33d" stroke-width="25"/><path d="M69 43.500A92 92 0 0 1 81 43.500" stroke="#fff" stroke-width="25"/></g><path d="M80 28L78 56M69 72L78 54 87 73Z" fill="#ff4b94" stroke="#ff4b94" stroke-width="5" stroke-linejoin="round"/></svg>', korg = '<svg viewBox="0 0 150 84" aria-hidden="true"><path d="M75 4V84" stroke="#8b95a3" stroke-width="5"/><g stroke="#e8edf3" stroke-width="3" fill="none"><path d="M46 16Q62 38 69 52M56 16Q66 38 72 52M94 16Q84 38 78 52M104 16Q88 38 81 52"/></g><path d="M41 53H109L103 74H47Z" fill="rgba(30,38,52,.6)" stroke="#cfd8e2" stroke-width="3" stroke-linejoin="round"/><rect x="40" y="3" width="70" height="14" rx="3" fill="#ffd33d"/><g stroke="#0a1020" stroke-width="8" fill="none"><circle cx="80" cy="36" r="12"/></g><g stroke="#ffd33d" stroke-width="4" fill="none" stroke-linecap="round"><circle cx="80" cy="36" r="12"/><path d="M80 18v6M80 48v6M62 36h6M92 36h6"/></g><circle cx="80" cy="36" r="3" fill="#ffd33d"/></svg>';
    show(`<div class="col"><h2>Nytt kast, ny putt</h2><div class="ny9"><div>${nal}<p><b>Kastet.</b> Dra discen bakåt till det gula. Siktet svajar, och dit nålen pekar när du släpper går discen. Rött betyder träd i vägen.</p></div><div>${korg}<p><b>Putten.</b> Innanför tio meter håller du in, för pricken till kedjorna och släpper.</p></div></div><p>Banorna har fått kullar, stigar och skuggor, och efter rundan ser du hur du puttade.</p><button class="go wide" type="button" id="see">Till banorna</button></div>`, x => { x.querySelector('#see').onclick = () => { go = true; close(); }; }, () => { if (go) setTab('duel'); });
  };
  const news10 = () => { // det lugnare siktet och luckan i version 10
    if (s.seen.v10) return news11(); s.seen.v10 = 1; save(); if (s.maxKast < 5) return; let go = false;
    const nal = '<svg viewBox="0 0 150 84" aria-hidden="true"><g fill="none"><path d="M15 66A92 92 0 0 1 135 66" stroke="#070d1c" stroke-width="26" stroke-linecap="round"/><path d="M15 66A92 92 0 0 1 135 66" stroke="#33415f" stroke-width="20"/><path d="M39 50.500A92 92 0 0 1 111 50.500" stroke="#ffd33d" stroke-width="25"/><path d="M69 43.500A92 92 0 0 1 81 43.500" stroke="#fff" stroke-width="25"/><path d="M92 45.200A92 92 0 0 1 135 66" stroke="#a3303a" stroke-width="27"/><path d="M98 43l7 7M105 43l-7 7M114 50l7 7M121 50l-7 7" stroke="#ffd6d0" stroke-width="3" stroke-linecap="round"/></g><path d="M62 29L67 56M61 73L67 54 80 69Z" fill="#ff4b94" stroke="#ff4b94" stroke-width="5" stroke-linejoin="round"/></svg>';
    show(`<div class="col"><h2>Lugnare sikte</h2><div class="ny9"><div>${nal}<p>Nålen går långsammare. <b>Det röda visar var träden står.</b> Släpper du i det gula går discen fri.</p></div></div>${fartval()}<p>Farten går att ändra i pausen. Kameran följer nu också discen ända fram till korgen.</p><button class="go wide" type="button" id="see">Till banorna</button></div>`, x => { fartar(x); x.querySelector('#see').onclick = () => { go = true; close(); }; }, () => { save(); if (go) setTab('duel'); });
  };
  const news11 = () => { // Dady, Hoch och Discking i version 11
    if (s.seen.v11) return news12(); s.seen.v11 = 1; save(); if (s.maxKast < 5) return news12(); let go = false;
    show(`<div class="col"><h2>Tre nya i gänget</h2><div class="gang tre">${['dady', 'discking', 'hoch'].map(id => `<img src="${Figur.pic(Rivaler.ID[id].look, [-41, -101, 102], 420)}" alt="${Rivaler.ID[id].name}">`).join('')}</div><p><b>Dady</b> gör aldrig bogey. <b>Discking</b> är snäppet under Sista bossen. <b>Hoch</b> är stabil och har trickkast i bakfickan.</p><p>De väntar på banorna och kan lottas in i miniturneringen.</p><button class="go wide" type="button" id="see">Visa dem</button></div>`, x => { x.querySelector('#see').onclick = () => { go = true; close(); }; }, () => { if (!go) return; T.till('gang'); setTab('duel'); requestAnimationFrame(() => { const e = document.querySelector('[data-vem="dady"]'); if (e) e.closest('.tv-r').scrollIntoView({ block: 'start' }); }); }); news12();
  };
  const nyVana = () => { // inkastade discar på banan och ett snällare första möte
    if (s.seen.vana) return nyTheo(); s.seen.vana = 1; save(); if (!s.rounds) return nyTheo(); const b = Object.keys(s.discs).filter(id => G.vana(s, id)).sort((a, c) => G.vana(s, c) - G.vana(s, a)).slice(0, 3);
    show(`<div class="col"><h2>Inkastade discar</h2>${b.length ? `<div class="ny12 n${b.length}">${b.map(id => `<div>${B.look(id)}<b>+${Math.round(G.vana(s, id) * 100)}\u00a0%</b></div>`).join('')}</div>` : ''}<p><b>Ju mer du kastar en disc, desto bredare blir det gula</b> i matcher mot gänget och i miniturneringen. Fler exemplar hjälper också.</p><p>I alla andra rundor, även utmaningar mellan vänner, är det lika för alla.</p><p>Patrik är dessutom snällare på nivå\u00a01.</p><button class="go wide" data-close type="button">Då kastar vi</button></div>`); nyTheo();
  };
  const nyUdde = () => { // de riktiga hålen på Uddetorp i utgåva 9. Rekorden där nollställs i load i logic.js
    if (s.seen.v22 || !s.rounds || s.maxKast < 5 || K.on) return; s.seen.v22 = 1; save(); let go = false;
    show(`<div class="col vt-ny"><h2 tabindex="-1" autofocus>Riktiga Uddetorp</h2><div class="vt-kb"><canvas aria-hidden="true"></canvas></div><p><b>Uddetorp har fått sina riktiga 18 hål</b>, ritade efter skylten på banan. Nio hål är 1–9 eller 10–18.</p><p>Banrekorden på Uddetorp börjar om för alla. Dina medaljer och allt annat är kvar.</p><button class="go wide" type="button" id="see">Till Uddetorp</button></div>`, x => { requestAnimationFrame(() => Vt.still(x.querySelector('canvas'), 'uddetorp', 0)); x.querySelector('#see').onclick = () => { go = true; close(); }; }, () => { if (!go) return; T.till('spela'); setTab('duel'); requestAnimationFrame(() => { const e = document.querySelector('[data-bana="0"]'); if (e) { e.click(); requestAnimationFrame(() => { const k = document.querySelector('[data-bana="0"]'); if (k) k.scrollIntoView({ block: 'center', inline: 'nearest' }); }); } }); });
  };
  const nyBanor = () => { // banorna ritades om efter de officiella kartorna i version 21
    if (s.seen.v21 || !Vt.oppna || K.on) return nyUdde(); s.seen.v21 = 1; const flytt = s.seen.vflytt && Object.keys(s.vh).length, mitt = s.seen.vflytt && s.rund.vt; delete s.seen.vflytt; save(); let go = false; const b = [...Varld.BANOR].sort((x, y) => x.krav - y.krav);
    show(`<div class="col vt-ny"><h2 tabindex="-1" autofocus>Banorna är omritade</h2><div class="vt-kb"><canvas aria-hidden="true"></canvas></div><p><b>${b.slice(0, -1).map(x => x.namn).join(', ')} och ${b[b.length - 1].namn}</b> följer nu tourens egna kartor, hål för hål: gatorna, vattnet, murarna, OB-linjerna och portarna.</p>${flytt ? `<p>Dina stämplar, medaljer och rekord ligger kvar${mitt ? ', och hålet du stod på börjar om från utkastet' : ''}.</p>` : ''}<button class="go wide" type="button" id="see">Till Världstouren</button></div>`, x => { requestAnimationFrame(() => Vt.still(x.querySelector('canvas'), 'maple', 0)); x.querySelector('#see').onclick = () => { go = true; close(); }; }, () => { if (go) { T.till('spela'); setTab('duel'); $('panel').scrollTop = 0; } });
  };
  const nyVarld = () => { // Världstouren i version 20. Kommer när man har nått Järva
    if (s.seen.v20) return nyBanor(); if (!Vt.oppna || K.on) return nyUdde(); s.seen.v20 = 1; s.seen.v21 = 1; save(); let go = false; const b = [...Varld.BANOR].sort((x, y) => x.krav - y.krav);
    show(`<div class="col vt-ny"><h2 tabindex="-1" autofocus>Världstouren är här</h2><div class="vt-kb"><canvas aria-hidden="true"></canvas></div><p>Spela riktiga banor, hål för hål: <b>${b.slice(0, -1).map(x => x.namn).join(', ')} och ${b[b.length - 1].namn}</b>. Längderna och paren är banornas egna.</p><div class="vt-tre">${b.map(x => Vt.stampel(x)).join('')}</div><p>Varje bana du spelar klart ger en stämpel i passet.</p><button class="go wide" type="button" id="see">Till Världstouren</button></div>`, x => { requestAnimationFrame(() => Vt.still(x.querySelector('canvas'), b[0].id, b[0].aff)); x.querySelector('#see').onclick = () => { go = true; close(); }; }, () => { if (go) { T.till('spela'); setTab('duel'); $('panel').scrollTop = 0; } });
  };
  const nyDisc = () => { // nykomlingarna och de riktiga nyheterna i version 19. Rutan kommer tillbaka tills man har valt sin disc
    if (s.maxKast < 5) return; if (s.seen.v19) return nyVarld(); const val = ['Sync', 'Archer', 'Mighty', 'Control'].map(n => G.DISCS.find(d => d.nk && d.name === n)), chatt = !!s.liga.nr; let tog = null;
    show(`<div class="col"><h2 tabindex="-1" autofocus>Åtta nya discar</h2><p><b>Välj en, så är den din direkt.</b></p><div class="ny12 n2 valj">${val.map(d => `<button type="button" data-nk="${d.id}">${SPR.discSvg(d, 1)}<b>${d.name}</b><span>${G.maker(d)}<br>speed ${d.fl[0]}</span></button>`).join('')}</div><p>De andra hittar du på banan och i butiken, tillsammans med Zone SS, Cicada, Impa och DD4.</p>${chatt ? '<p>Gänget pratar nu också om vad som händer i discgolfvärlden på riktigt. Sådant är märkt i chatten.</p>' : ''}</div>`, x => { x.querySelector('.valj').onclick = e => { const b = e.target.closest('[data-nk]'); if (!b || s.seen.v19) return; s.seen.v19 = 1; tog = G.giveDisc(s, G.DISC[b.dataset.nk]); s.steps++; s.seen.new_bag = 1; sfx('up'); drawn = {}; save(); close(); }; }, () => { if (tog) toast(`${tog.disc.name} ligger i din samling`, B.look(tog.disc.id)); });
  };
  const nySlut = () => { // Lars och Tommy, slutspelet och prisskåpet i version 18
    if (s.seen.v18) return nyDisc(); if (s.maxKast < 5) return; s.seen.v18 = 1; save(); let go = ''; const liga = G.locOf(s.maxKast) > 0;
    show(`<div class="col"><h2>Två nya i gänget</h2><div class="gang tre">${['lars', 'tommy'].map(id => `<img src="${Figur.pic(Rivaler.ID[id].look, [-41, -101, 102], 420)}" alt="${Rivaler.ID[id].name}">`).join('')}</div><p><b>Lars</b> kastar aldrig utan en cigg i mungipan. <b>Tommy</b> har energidryck i ena handen och kastar gärna tomahawk med den andra. De har tre discar var att vinna.</p>${liga ? `<p><b>Gängligan har fått slutspel.</b> De fyra bästa i tabellen spelar semifinal och final om guldet${s.liga.nr && !s.liga.klar ? ', även i serien du spelar nu. Lars och Tommy är med från nästa serie' : ''}. Pokalerna hamnar i ditt nya prisskåp.</p>` : ''}<button class="go wide" type="button" id="see">${liga ? 'Till ligan' : 'Visa dem'}</button></div>`, x => { x.querySelector('#see').onclick = () => { go = liga ? 'liga' : 'gang'; close(); }; }, () => { if (go === 'liga') ctx.ligan(); else if (go) { T.till('gang'); setTab('duel'); } });
  };
  const nyVan = () => { // topplistan med vännerna i version 17
    if (s.seen.v17) return nySlut(); if (!s.rounds) return; s.seen.v17 = 1; save(); if (Object.keys(s.vkort).length) return; let go = false;
    show(`<div class="col"><h2>Topplista med vännerna</h2><div class="figpic"><img src="${Figur.pic(P.look(), 'all', 420)}" alt="Din gubbe"></div><p><b>Nu kan ni som spelar jämföra er med varandra.</b> Medaljer, banrekord, segrar och längsta kast ger poäng.</p><p>Skicka ditt kort i er chatt och klistra in de andras. Sedan räcker det att en av er delar listan, så är alla uppdaterade. Kortet följer också med när ni utmanar varandra.</p><button class="go wide" type="button" id="see">Till topplistan</button></div>`, x => { x.querySelector('#see').onclick = () => { go = true; close(); }; }, () => { if (go) ctx.gang(); });
  };
  const nyFalt = () => { // öppna fältet i version 16
    if (s.seen.v16) return nyVan(); if (!s.rounds) return; s.seen.v16 = 1; if (s.fan) return; save(); let go = false; const a = Falt.discar(s).slice(-3);
    show(`<div class="col"><h2>Öppna fältet</h2><div class="ny12 n${a.length}">${a.map(d => `<div>${B.look(d.id)}<b>${d.name}</b></div>`).join('')}</div><p><b>Testa dina discar och se hur långt du kastar med var och en.</b> Du får ett PB på varje disc, och gängets längsta kast står utmärkta med flaggor.</p><p>Träningen märks på banan: du får en starkare kastarm och bättre inkastade discar i matcherna.</p><button class="go wide" type="button" id="see">Till fältet</button></div>`, x => { x.querySelector('#see').onclick = () => { go = true; close(); }; }, () => { if (go) { T.till('spela'); setTab('duel'); Ft.start(); } });
  };
  const nyPutt = () => { // Puttkungen i version 15. Den som inte har spelat en runda än får veta det efter den första
    if (s.seen.v15) return nyFalt(); if (!s.rounds) return; s.seen.v15 = 1; if (s.pun) return; save(); let go = false;
    show(`<div class="col"><h2>Vem är puttkung?</h2><div class="gang tre">${['patrik', 'sebbe', 'discking'].map(id => `<img src="${Figur.pic(Rivaler.ID[id].look, [-41, -101, 102], 420)}" alt="${Rivaler.ID[id].name}">`).join('')}</div><p><b>Hela gänget puttar och backar en meter i taget.</b> Två missar och man är ute. Den som är sist kvar är dagens puttkung.</p><p>En tävling tar ungefär en minut, och varje dag finns en ny krona att ta.</p><button class="go wide" type="button" id="see">Till puttkungen</button></div>`, x => { x.querySelector('#see').onclick = () => { go = true; close(); }; }, () => { if (go) { T.till('spela'); setTab('duel'); } });
  };
  const nyLiga = () => { // Gängligan i version 14. Den som inte har kommit till andra banan än får veta det när ligan öppnar
    if (s.seen.v14 || s.seen.liga || G.locOf(s.maxKast) < 1) return nyPutt(); s.seen.v14 = 1; save(); let go = false;
    show(`<div class="col"><h2>Gängligan drar igång</h2><div class="gang alla">${Rivaler.ALLA.map(r => `<img src="${Figur.pic(r.look, [-41, -101, 102], 320)}" alt="${r.name}">`).join('')}</div><p><b>En match mot var och en, tabell och fyra klasser att ta sig upp i.</b> Du spelar när du vill.</p><p>Gänget har också fått en gruppchatt. Där pratar de om det mesta, mest om dig. Du kan vara schysst eller retas.</p><button class="go wide" type="button" id="see">Till ligan</button></div>`, x => { x.querySelector('#see').onclick = () => { go = true; close(); }; }, () => { if (go) ctx.ligan(); });
  };
  const nyTheo = () => { // sista bossens son i version 13
    if (s.seen.v13) return nyLiga(); s.seen.v13 = 1; save(); if (s.maxKast < 5) return; let go = false; const k = Rivaler.homeFor(s, 'theo');
    show(`<div class="col"><h2>Sista bossen har en son</h2><div class="gang tre">${['theo', 'sebbe'].map(id => `<img src="${Figur.pic(Rivaler.ID[id].look, [-41, -101, 102], 420)}" alt="${Rivaler.ID[id].name}">`).join('')}</div><p><b>Theo är en sjujäkla talang.</b> Lugn kastar han lika bra som pappa. Hans värsta fiende är hans eget humör.</p><p>Vinner du hål tappar han det, och då far discarna åt alla håll. Han har tre egna discar att vinna.</p>${k < 0 ? `<p>Ni möts på ${locName(Rivaler.ID.theo.home[0])}, när du kommer dit.</p>` : ''}<button class="go wide" type="button" id="see">Visa Theo</button></div>`, x => { x.querySelector('#see').onclick = () => { go = true; close(); }; }, () => { if (!go) return; T.till('gang'); setTab('duel'); requestAnimationFrame(() => { const e = document.querySelector('.tv-r [data-vem="theo"]'); if (e) e.closest('.tv-r').scrollIntoView({ block: 'center' }); }); });
  };
  const news12 = () => { // discarna som går att vinna och Acepotten i version 12. Den som redan har slagit någon får sina discar direkt
    if (s.seen.v12) return nyVana(); s.seen.v12 = 1; const got = G.taAlla(s), och = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' och ' + a[a.length - 1] : a[0], vem = [...new Set(got.map(r => r.disc.av))]; if (got.length) s.seen.new_bag = 1; drawn = {}; save(); if (s.maxKast < 5) return; let go = false;
    const nivaer = vem.length === 1 ? ` på nivå ${och(got.map(r => r.disc.niv))}` : '', discar = got.length ? got.slice(0, 6).map(r => r.disc) : ['robin', 'hoch', 'sebbe'].map(id => G.VINST(id)[2]);
    show(`<div class="col"><h2>Vinn deras discar</h2><div class="ny12 n${Math.min(3, discar.length)}">${discar.map(d => `<div>${B.look(d.id)}<b>${d.name}</b></div>`).join('')}</div>${got.length ? `<p><b>Du har redan slagit ${och(vem.map(id => Rivaler.ID[id].short))}${nivaer}, så ${got.length > 6 ? `${got.length} discar är dina` : `${och(discar.map(d => d.name))} är ${got.length > 1 ? 'dina' : 'din'}`}.</b></p>` : ''}<p>Alla i gänget har tre discar i bagen som bara går att vinna, en för varje nivå du slår dem på.</p><p><b>Acepotten</b> är också ny. Den växer för varje runda och går till den som sätter utkastet.</p><button class="go wide" type="button" id="see">Visa gänget</button></div>`, x => { x.querySelector('#see').onclick = () => { go = true; close(); }; }, () => { if (!go) return; T.till('gang'); setTab('duel'); requestAnimationFrame(() => { const e = document.querySelector('.tv-r'); if (e) e.scrollIntoView({ block: 'start' }); }); });
  };
  const tillKoden = () => { menu(); const h = $('hamta'); h.open = true; h.scrollIntoView({ block: 'center' }); $('code').focus({ preventScroll: true }); };
  let greeted = false; const news = () => {
    greeted = true; s.seen.theo = s.seen.lars = 1; // från och med nu hör Theo till dem som måste slås före sista bossen
    if (!s.taps && !s.seen.hello) { s.seen.hello = s.seen.v13 = s.seen.vana = s.seen.v2 = s.seen.v3 = s.seen.v4 = s.seen.v5 = s.seen.v6 = s.seen.v8 = s.seen.v9 = s.seen.v10 = s.seen.v11 = s.seen.v12 = 1; show(`<div class="col"><h2>Bortom korgen</h2><div class="trio">${SPR.crewSvg[0]}${CAST.rivals[1]}${SPR.crewSvg[4]}</div><p>Du står på första hålet på Uddetorp med en disc och nio meter till korgen. Målet är Ale Vita. Den ligger i Vintergatans mitt.</p><p><b>Tryck på banan när discen är i det gula.</b></p><button class="go wide" data-close type="button">Kasta</button><button class="go alt wide" type="button" id="hey">Jag har fått en utmaning</button><button class="go alt wide" type="button" id="hem">Jag har ett sparat spel</button></div>`, x => { x.querySelector('#hey').onclick = () => { close(); K.accept(); }; x.querySelector('#hem').onclick = () => { close(); KONTO ? KONTO.hamta(tillKoden) : tillKoden(); }; }); return; }
    if (s.seen.v5) return news8(); const old4 = s.seen.v4; s.seen.v13 = s.seen.v6 = s.seen.v8 = s.seen.v9 = s.seen.v10 = s.seen.v11 = s.seen.v12 = 1; G.welcome4(s); s.seen.v2 = s.seen.v3 = s.seen.v5 = 1; const got = G.checkFit(s), n = got.length; s.rank = G.titleOf(G.level(s)); if (!n) return; for (let i = 0; i < G.SHOPS.length; i++) if (G.setHave(s, i) === 5) s.seen['set' + i] = 1;
    s.seen.new_me = 1; drawn = {}; paint(true); save(); let go = false; const full = G.SHOPS.filter((_, i) => G.setHave(s, i) === 5).map(b => b.name);
    show(`<div class="col"><h2>Klä på gubben</h2><div class="figpic"><img src="${Figur.pic(P.look(), 'all', 420)}" alt="Din gubbe"></div><p>Prestationer ger kläder. <b>Du har redan förtjänat ${n} plagg</b>${full.length ? `, och hela stassen från ${full.join(' och ')}` : ''}.</p><p>Aces ger mössor, perfekta kast ger tröjor, fynd ger byxor, långa kast ger skor och birdies ger extraprylar.</p><p>${old4 ? 'Banorna är också nya, med motståndare att möta, 18 hål och en miniturnering.' : 'Bagen och banorna är också nya, med 89 riktiga discar, motståndare att möta, 18 hål och en miniturnering.'}</p><button class="go wide" type="button" id="see">Öppna garderoben</button></div>`, x => { x.querySelector('#see').onclick = () => { go = true; close(); }; }, () => { if (go) setTab('me'); });
  };
  window.__bk = { B, P, U, ctx, show, close, get s() { return s; }, set s(v) { s = G.load(v); rebuild(); }, paint, rebuild, T, V, K, news }; // för felsökning
  const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => { keep(); return { s }; });
  if (hot && hot.ready) { hot.ready(start); setTimeout(() => start(hot.data), 1500); } else start(hot && hot.data);
}
