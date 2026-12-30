// Bortom korgen – färgverkstaden: där spelaren färgar vilken disc som helst i samlingen.
const Verkstad = ctx => {
  const patterns = s => [...Dye.FREE.map(([id, name]) => ({ id, name, ok: true })), ...G.SECRETS.map((x, k) => ({ id: x.pat, name: x.patName, ok: !!s.secrets[k] })), ...G.STAMPS.map((x, k) => ({ id: x.pat, name: x.name, ok: G.stampOk(s, k), gold: k })), ...Varld.BANOR.map(b => ({ id: b.monster[0], name: b.monster[1], ok: G.vtMed(s, b.id) >= 3, gold: 1, kr: b.namn }))];
  const open = id => {
    ctx.s.seen.shop = 1; const s = ctx.s, D = G.DISC[id], old = s.dyed[id], free = G.dyeFree(s), rnd = a => a[Math.floor(Math.random() * a.length)], C = Dye.COLORS, pats = patterns(s);
    let d = old ? { ...old } : { name: D.name, base: C[0][0], c1: C[9][0], c2: C[11][0], pat: 'spiral' }, role = 'base'; const ROLES = [['base', 'Botten'], ['c1', 'Mönster'], ['c2', 'Detaljer']];
    ctx.show(`<div class="sheet shop"><div class="top"><h2>Färga ${D.name}</h2><button class="x" data-close type="button" aria-label="Stäng">✕</button></div><div class="prev" id="prev"></div>
      <label for="dname">Text på discen</label><input id="dname" maxlength="14" autocomplete="off">
      <div class="seg wide" role="group" aria-label="Vilken färg">${ROLES.map(([id, n]) => `<button type="button" data-role="${id}">${n}</button>`).join('')}</div>
      <div class="sw">${C.map(([c, n]) => `<button type="button" data-col="${c}" style="background:${c}" aria-label="${n}"></button>`).join('')}</div>
      <h3>Mönster</h3><div class="pats">${pats.map(p => `<button type="button" data-pat="${p.id}" ${p.ok ? '' : 'disabled'}><span></span><u>${p.ok ? p.name : p.gold === undefined ? 'Hemligt' : p.kr ? `Guld, ${p.kr}` : 'Guld, 18 hål'}</u></button>`).join('')}</div>
      <button class="go alt" type="button" id="mix">Slumpa fram en</button><button class="go" type="button" id="dye"></button></div>`, x => {
      const q = z => x.querySelector(z), all = z => [...x.querySelectorAll(z)], name = q('#dname'); name.value = d.name;
      const same = () => old && ['name', 'base', 'c1', 'c2', 'pat'].every(k => d[k] === old[k]);
      const draw = () => { q('#prev').innerHTML = Dye.svg(d, d.name); for (const b of all('[data-role]')) b.setAttribute('aria-pressed', b.dataset.role === role); for (const b of all('[data-col]')) b.setAttribute('aria-pressed', b.dataset.col === d[role]); for (const b of all('[data-pat]')) { b.setAttribute('aria-pressed', b.dataset.pat === d.pat); b.firstChild.innerHTML = b.disabled ? '<div class="hole">?</div>' : Dye.svg({ ...d, pat: b.dataset.pat }); }
        const g = q('#dye'), can = free || s.pots >= G.DYE_COST; g.disabled = !can || same(); g.textContent = free ? 'Färga den, första är gratis' : can ? `Färga den för ${G.DYE_COST} färgburkar` : `Kräver ${G.DYE_COST} färgburkar, du har ${s.pots}`; };
      name.oninput = () => { d.name = name.value; draw(); };
      q('.shop').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.role) role = b.dataset.role; else if (b.dataset.col) d[role] = b.dataset.col; else if (b.dataset.pat) d.pat = b.dataset.pat; else if (b.id === 'mix') { const cs = [...C].sort(() => Math.random() - .5); Object.assign(d, { base: cs[0][0], c1: cs[1][0], c2: cs[2][0], pat: rnd(pats.filter(p => p.ok)).id }); } else return; draw(); });
      q('#dye').onclick = () => { d.name = name.value.trim(); if (!G.setDye(s, id, d)) return; ctx.hand(); ctx.sfx('ace'); ctx.close(); ctx.redraw(); ctx.save(); Scene.burst(.18, .5, 50, [d.base, d.c1, d.c2], 180); ctx.toast(`${D.name} är färgad`, Dye.svg(s.dyed[id], d.name)); }; draw();
    });
  };
  return { open };
};
