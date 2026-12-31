// Bortom korgen – nyårsrutan med fyrverkeri, och nyårsdiscen som man får med ett kodord.
// Kodordet står inte här, bara ett tal som räknas fram ur det, så att det går att hålla hemligt fast koden är öppen.
const Nyar = ctx => {
  const TAL = 2491169265158337, { DISCS } = G, D = DISCS.find(d => d.nyar), calm = matchMedia('(prefers-reduced-motion:reduce)');
  const ratt = txt => { const t = String(txt).toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!t || t.length > 40) return false; let a = 0xdeadbeef ^ 2027, b = 0x41c6ce57 ^ 2027; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return 4294967296 * (2097151 & b) + (a >>> 0) === TAL; };

  // ---------- Fyrverkeriet: raketer som stiger, smäller och faller. Ett tryck på himlen skickar upp en till ----------
  const FARG = [['#ffd33d', '#fff3b0'], ['#ff4b94', '#ffc2dc'], ['#49b8f2', '#d4f1ff'], ['#5fe0a0', '#e0ffe9'], ['#b48bff', '#ece0ff'], ['#ff8f4b', '#ffe0c2']], TAU = Math.PI * 2, R = Math.random;
  const himmel = (cv, tyst) => {
    const g = cv.getContext('2d'), q = Math.min(2, devicePixelRatio || 1); let W = 0, H = 0, bits = [], upp = [], prev = 0, nasta = 0, n = 0, ljud = 0, t0 = 0;
    const matt = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * q; cv.height = H * q; g.setTransform(q, 0, 0, q, 0, 0); };
    const small = (x, y, k = n++ % 5) => {
      const [c, c2] = FARG[Math.floor(R() * FARG.length)], [d] = FARG[Math.floor(R() * FARG.length)], v = Math.min(W, H) * (.32 + R() * .16), N = k === 1 ? 44 : 72; if (bits.length > 850) bits.splice(0, 200);
      for (let i = 0; i < N; i++) { const a = i / N * TAU + R() * .08, z = k === 1 ? 1 : k === 2 ? .55 + .45 * Math.abs(Math.cos(a * 2.5)) : Math.sqrt(R()), s = v * z; bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * (k === 1 ? .42 : 1), l: (k === 3 ? 2.3 : 1.5) * (.7 + R() * .4), t: 0, c: k === 3 ? '#ffcf5a' : k === 4 && i % 2 ? d : i % 5 ? c : c2, r: k === 3 ? 1.5 : 1.9, f: k === 3 ? 70 : 48, b: k === 3 ? 1.5 : 1.9 }); }
      const nu = performance.now(); if (!tyst && nu - ljud > 420 && (nu - t0 < 9000 || !k)) { ljud = nu; ctx.sfx('good'); }
    };
    const raket = (x = W * (.12 + R() * .76), y = H * (.08 + R() * .34)) => upp.push({ x0: x + (R() - .5) * 60, x, y, t: 0, d: .75 + R() * .35 });
    const bild = t => {
      if (!cv.isConnected || !cv.closest('dialog[open]')) return; const dt = Math.min(.05, (t - prev) / 1000 || 0); prev = t; if (!t0) t0 = t; if (cv.clientWidth !== W || cv.clientHeight !== H) matt();
      nasta -= dt; if (nasta <= 0) { raket(); if (R() < .35) raket(); nasta = t - t0 < 6000 ? .42 : .75 + R() * .5; }
      g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; g.fillStyle = `rgba(0,0,0,${1 - Math.pow(.0009, dt)})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
      upp = upp.filter(o => { o.t += dt / o.d; const u = Math.min(1, o.t), e = 1 - (1 - u) ** 2, x = o.x0 + (o.x - o.x0) * e, y = H + (o.y - H) * e; g.globalAlpha = 1; g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(x, y, 2.1, 0, TAU); g.fill(); if (o.t < 1) return true; small(o.x, o.y); return false; });
      bits = bits.filter(b => { b.t += dt; if (b.t >= b.l) return false; const k = Math.exp(-b.b * dt); b.vx *= k; b.vy = b.vy * k + b.f * dt; b.x += b.vx * dt; b.y += b.vy * dt; const u = 1 - b.t / b.l; g.globalAlpha = Math.min(1, u * 1.6) * (u < .35 && R() < .3 ? .3 : 1); g.fillStyle = b.c; g.beginPath(); g.arc(b.x, b.y, b.r * (.5 + .6 * u), 0, TAU); g.fill(); return true; });
      requestAnimationFrame(bild);
    };
    matt(); if (calm.matches) { for (const [x, y] of [[.2, .16], [.78, .12], [.5, .3], [.12, .42], [.88, .4]]) for (let i = 0; i < 40; i++) { const [c] = FARG[Math.floor(x * 10) % FARG.length], a = i / 40 * TAU, r = Math.min(W, H) * (i % 2 ? .13 : .08); g.fillStyle = c; g.beginPath(); g.arc(W * x + Math.cos(a) * r, H * y + Math.sin(a) * r, 1.8, 0, TAU); g.fill(); } return; }
    cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(); raket(e.clientX - r.left, e.clientY - r.top); }); raket(W * .5, H * .16); requestAnimationFrame(bild);
  };

  // ---------- Rutan ----------
  const folk = () => ['liam', 'william', '', 'wiggo', 'theo'].map(id => `<img src="${Figur.pic(id ? Rivaler.ID[id].look : ctx.look5(), 'all', 420)}" alt="">`).join('');
  const visa = (disc, after) => ctx.show(`<div class="nyar"><canvas aria-hidden="true"></canvas><div class="ny-t"><h2 tabindex="-1" autofocus>Gott nytt år<b>2027</b></h2>${disc ? `<div class="ny-d">${ctx.look(D.id)}</div><p><b>Nyårsdiscen är din!</b> Den flyger 175 till 185 meter, längre än alla andra. Den ligger i bagen och i din hand.</p>` : '<p>Tryck på himlen, så smäller det!</p>'}</div><div class="ny-f">${disc ? '' : `<div class="ny-g">${folk()}</div>`}${disc ? `<button class="go wide" type="button" data-flt="${D.id}">Kasta den på fältet</button><button class="go alt wide" data-close type="button">Stäng</button>` : '<button class="go wide" data-close type="button">Gott nytt år!</button>'}</div></div>`, x => himmel(x.querySelector('canvas')), after);
  const dags = (d = new Date()) => d >= new Date(2026, 11, 31) && d < new Date(2027, 0, 11);
  const koll = () => { const s = ctx.s; if (s.seen.ny27 || !dags()) return; s.seen.ny27 = 1; ctx.save(); visa(); }; // en gång per spelare, från nyårsafton till och med den tionde januari
  const ta = () => { const s = ctx.s; if (!G.taNyar(s)) { ctx.toast('Du har redan nyårsdiscen', ctx.look(D.id)); return; } s.seen.new_bag = 1; s.seen.ny27 = 1; ctx.nystart(); ctx.sfx('ace'); ctx.buzz([40, 60, 200]); visa(1); };
  return { koll, visa, ratt, ta };
};
