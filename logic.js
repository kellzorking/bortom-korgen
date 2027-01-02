// Bortom korgen – spelets regler och siffror. Ingen grafik här.
// Allt som styr balansen (kostnader, multiplar, trösklar) ligger överst i filen.
const G = (() => {
  const LY = 9.461e15; // meter per ljusår
  const PER_LOC = 10;  // nivåer kastkraft per bana

  // Bannamnen är riktiga svenska banor: Uddetorp och Lundsbrunn, sedan UDiscs topp 8 i Sverige 2026.
  // Båstad ligger före Järva för att den banan ska få havet. Landskap, hål och längder är påhittade.
  const LOCS = [
    { id: 'garden', name: 'Uddetorp', town: 'Skara', place: 'Trädgården', at: 9, text: 'En röd stuga, en häck och nio meter till korgen. Alla börjar någonstans.' },
    { id: 'forest', name: 'Lundsbrunn', town: 'Götene', place: 'Skogen', at: 60, text: 'Rakt in i skogen. Granarna står i vägen, och de flyttar sig inte.' },
    { id: 'coast', name: 'Äppelgården', town: 'Båstad', place: 'Kusten', rank: 7, at: 250, text: 'Båstad, alltså hav. Vattenhindret börjar vid korgen och slutar i Danmark.' },
    { id: 'mountain', name: 'Järva', town: 'Kista', place: 'Fjället', rank: 8, at: 1000, text: 'Någon har ställt ett fjäll i Kista. Från och med nu behöver kastet matsäck.' },
    { id: 'aurora', name: 'Ymergården', town: 'Brämhult', place: 'Norrskenet', rank: 6, at: 8000, text: 'Norrsken över Brämhult. Discen kommer tillbaka med rimfrost på kanten.' },
    { id: 'strato', name: 'Åkeslund', town: 'Hörby', place: 'Stratosfären', rank: 5, at: 35000, text: 'Rakt upp i 35 kilometer över Hörby. Flygledaren har slutat ringa.' },
    { id: 'moon', name: 'Uspastorp', town: 'Nol', place: 'Månen', rank: 4, at: 3.844e8, text: '384 400 kilometer från Nol. Ingen vind, inga träd, inga ursäkter.' },
    { id: 'mars', name: 'Lundbyparken', town: 'Enköping', place: 'Mars', rank: 3, at: 5.6e10, text: 'Enköping när det är som rödast. Dammet sätter sig i kedjorna.' },
    { id: 'saturn', name: 'Ale Gula', town: 'Nol', place: 'Saturnus', rank: 2, at: 1.2e12, text: 'Gula banan, ett varv runt ringarna. Där ligger två miljarder år av borttappade discar. Ungefär.' },
    { id: 'galaxy', name: 'Ale Vita', town: 'Nol', place: 'Vintergatans mitt', rank: 1, at: 26000 * LY, text: 'Etta i hela världen 2026, så det är klart att allt kretsar kring den.' },
  ];
  // ---------- Siffror på svenska ----------
  const SUF = ['', 'k', 'M', 'Md', 'B', 'Bd', 'T', 'Td', 'Kv', 'Kvd', 'Kvi', 'Kvid', 'Sx', 'Sxd', 'Sp', 'Spd', 'Ok', 'Okd', 'No', 'Nod', 'De', 'Ded'];
  const SUFN = ['', 'tusen', 'miljoner', 'miljarder', 'biljoner', 'biljarder', 'triljoner', 'triljarder', 'kvadriljoner', 'kvadriljarder', 'kvintiljoner', 'kvintiljarder', 'sextiljoner', 'sextiljarder', 'septiljoner', 'septiljarder', 'oktiljoner', 'oktiljarder', 'noniljoner', 'noniljarder', 'deciljoner', 'deciljarder'];
  const dec = (x, d) => x.toFixed(d).replace('.', ',');
  const NB = '\u00a0', sp = n => String(n).replace(/\B(?=(\d{3})+$)/g, NB); // hårt mellanslag, så att tal och enhet aldrig hamnar på olika rader
  const fmt = x => {
    if (!isFinite(x)) return '∞';
    if (x < 1e4) return x < 10 && x % 1 >= .05 ? dec(x, 1).replace(',0', '') : sp(Math.floor(x + 1e-6));
    let e = Math.floor(Math.log10(x) / 3 + 1e-9), m = x / 1000 ** e;
    if (m >= 999.5) { m /= 1000; e++; }
    if (e >= SUF.length) { const p = Math.floor(Math.log10(x)); return dec(x / 10 ** p, 2) + 'e' + p; }
    return dec(m, m < 10 ? 2 : m < 100 ? 1 : 0) + NB + SUF[e];
  };
  const fmtLen = m => {
    const r = x => x < 10 ? dec(x, 1).replace(',0', '') : x < 1e4 ? sp(Math.round(x)) : null;
    if (m < 1000) return r(m) + NB + 'm';
    if (m < 1e9) return (m < 1e7 ? r(m / 1000) : sp(Math.round(m / 1000))) + NB + 'km';
    const o = (x, ord, slut) => { const v = r(x); return v + NB + (v === '1' ? ord.replace(/er$/, '') : ord) + slut; }; // 1 miljon, 2 miljoner
    if (m < 1e12) return o(m / 1e9, 'miljoner', ' km');
    if (m < LY / 10) return m < 1e15 ? o(m / 1e12, 'miljarder', ' km') : sp(Math.round(m / 1e12)) + NB + 'miljarder km';
    const y = m / LY;
    if (y < 1e6) return (y < 1e4 ? r(y) : sp(Math.round(y))) + NB + 'ljusår';
    if (y < 1e9) return o(y / 1e6, 'miljoner', ' ljusår');
    if (y < 1e13) return o(y / 1e9, 'miljarder', ' ljusår');
    const e = Math.floor(Math.log10(y) / 3 + 1e-9); if (e < SUFN.length) return o(y / 1000 ** e, SUFN[e], ' ljusår');
    return dec(y / 10 ** Math.floor(Math.log10(y)), 1) + 'e' + Math.floor(Math.log10(y)) + ' ljusår';
  };
  const fmtLenK = m => fmtLen(m).replace(/(\S+(?:er|on|ard)) (?=km|ljusår)/, (x, o) => { const i = SUFN.findIndex(y => y && (y === o || y.replace(/er$/, '') === o)); return i > 0 ? SUF[i] + ' ' : x; }); // kort: 183 Md ljusår
  const fmtT = t => {
    t = Math.max(0, Math.round(t));
    if (t < 60) return t + NB + 's';
    if (t < 3600) return Math.floor(t / 60) + NB + 'min' + (t < 600 && t % 60 ? ' ' + t % 60 + NB + 's' : '');
    if (t < 86400) return Math.floor(t / 3600) + NB + 'h ' + Math.floor(t % 3600 / 60) + NB + 'min';
    return Math.floor(t / 86400) + NB + 'd ' + Math.floor(t % 86400 / 3600) + NB + 'h';
  };

  const GOALS = [ // mål efter sista banan
    { name: 'Andromeda', at: 2.5e6 * LY },
    { name: 'Universums kant', at: 46.5e9 * LY },
    { name: 'Oändligheten', at: Infinity },
  ];

  const CREW = [
    { name: 'Grannungen', text: 'Kastar allt han hittar. Ibland discar.', cost: 15, prod: 0.5 },
    { name: 'Klubbkompisen', text: 'Säger att träd är nittio procent luft.', cost: 900, prod: 2.9 },
    { name: 'Kasttränaren', text: 'Filmar i slow motion och suckar.', cost: 6.8e4, prod: 27 },
    { name: 'Kastmaskinen', text: 'Aldrig trött, aldrig nöjd.', cost: 6.3e6, prod: 260 },
    { name: 'Proffset', text: 'Har egen signaturdisc och egen fysioterapeut.', cost: 7.4e8, prod: 2400 },
    { name: 'Drönarsvärmen', text: 'Fyrtio små propellrar med samma dröm.', cost: 1.1e11, prod: 2.3e4 },
    { name: 'Månkatapulten', text: 'En sjättedels tyngdkraft, sex gånger så kul.', cost: 2e13, prod: 2.2e5 },
    { name: 'Marsrovern', text: 'Kör tolv meter om dagen men kastar fort.', cost: 4.6e15, prod: 2.1e6 },
    { name: 'Ringslungan', text: 'Lånar fart av Saturnus och lämnar aldrig tillbaka.', cost: 1.3e18, prod: 2e7 },
    { name: 'Svarta hålet', text: 'Missar aldrig. Allt hamnar i korgen till slut.', cost: 4.7e20, prod: 1.9e8 },
  ];
  const GROW = 1.15;
  const MILES = [10, 25, 50, 100, 150, 200, 250, 300, 400, 500, 600, 700, 800, 900, 1000, ...Array.from({ length: 40 }, (_, i) => 1100 + 100 * i)];

  // kastkraft
  const KAST0 = 9, KASTG = 1.53, KASTQ = .0226;

  // ---------- Utrustning (engångsköp) ----------
  const UPS = [];
  const tier = k => CREW[k].cost;
  const crewNames = [
    ['Sommarlov', 'Lördagsgodis'], ['Ny ryggsäck', 'Samåkning'], ['Visselpipa', 'Tränarlicens'], ['Smörjfett', 'Dubbel arm'],
    ['Sponsoravtal', 'Egen buss'], ['Större batterier', 'Formationsflygning'], ['Längre arm', 'Månbas'], ['Nya hjul', 'Solpaneler'],
    ['Tätare varv', 'Isfri ring'], ['Händelsehorisont', 'Hål nummer två'],
  ];
  CREW.forEach((c, k) => {
    UPS.push({ id: 'c' + k + 'a', kind: 'crew', k, mul: 3, name: crewNames[k][0], text: c.name + ' ×3', cost: tier(k) * 10, need: s => s.crew[k] >= 5 });
    UPS.push({ id: 'c' + k + 'b', kind: 'crew', k, mul: 3, name: crewNames[k][1], text: c.name + ' ×3', cost: tier(k) * 700, need: s => s.crew[k] >= 35 });
  });
  const special = [
    ['towel', 'Handduk', 'Den gula zonen blir 30 % bredare', 90],
    ['grip', 'Kritpåse', 'Varje kast ger också 1 % av lagets sekund­inkomst', 900],
    ['net', 'Håv', 'Borttappade discar dyker upp 30 % oftare', 1.6e4],
    ['caddie', 'Caddie', 'Kastar åt dig var fjärde sekund', 3.2e5],
    ['lamp', 'Pannlampa', 'Laget jobbar 75 % i stället för 50 % när du är borta', 5e6],
    ['arm', 'Stadig arm', 'Dubbel chans på ace', 9e7],
    ['boots', 'Månskor', 'Sviten kan ge upp till ×3 i stället för ×2', 2e9],
    ['mars', 'Rött damm', 'Varje kast ger 3 % till av lagets sekund­inkomst', 5e10],
    ['ring', 'Ringmärkning', 'Medvinden blåser dubbelt så länge', 1.2e12],
    ['lens', 'Gravitationslins', 'Den gula zonen blir 40 % bredare till', 3e13],
  ];
  special.forEach(([id, name, text, cost], k) => UPS.push({ id, kind: 'special', k, name, text: text.replace(/­/g, ''), cost: tier(k) * 7, need: s => k === 0 ? s.taps >= 8 : s.kast >= k * PER_LOC }));
  const global = [
    ['Fikapaus', 40], ['Klubbtröjor', 40], ['Banskyltar', 40], ['Livesändning', 40], ['Pälsmössor', 40],
    ['Tryckkabin', 40], ['Raketbränsle', 40], ['Marsbränna', 40], ['Isbrytare', 40], ['Krökt rumtid', 40],
  ];
  global.forEach(([name, f], k) => UPS.push({ id: 'g' + k, kind: 'global', k, mul: 1.5, name, text: 'Allt ger ×1,5', cost: tier(k) * f, need: s => s.kast >= k * PER_LOC + 4 }));
  UPS.sort((a, b) => a.cost - b.cost);
  const UP = Object.fromEntries(UPS.map(u => [u.id, u]));

  // ---------- Discar ----------
  // Namn, tillverkare och flygtal (speed, glide, turn, fade) är riktiga. Utseende, texter och sällsynthet är påhittade.
  // slot: d = driver (laget), f = fairwaydriver (medan du är borta), m = midrange (fynd), p = putter (dina kast)
  // x0–x17 fanns före version 4. De måste behålla sort och sällsynthet, annars stämmer inte gamla sparningar. Lägg nya sist.
  const RAR = [
    { name: 'Vanlig', pct: 15, w: 60 }, { name: 'Ovanlig', pct: 35, w: 27 },
    { name: 'Sällsynt', pct: 80, w: 10 }, { name: 'Legendarisk', pct: 200, w: 3 },
  ];
  const BRANDS = { K: 'Kastaplast', L: 'Latitude 64', I: 'Innova', D: 'Discraft', M: 'Discmania', A: 'Axiom och MVP', T: 'Dynamic och Westside', N: 'Nykomlingar', O: 'Nykomlingar 2027' }; // N och O: nykomlingarna, från alla märken
  const DISCS = [
    ['Wraith', 'I', 'd', 0, 11, 5, -1, 3, 18, 'Går långt för alla, även för den som inte orkade värma upp.'],
    ['Grace', 'L', 'd', 0, 11, 6, -1, 2, 205, 'Glider så länge att du hinner ångra kastet.'],
    ['Zeus', 'D', 'd', 1, 12, 5, -1, 3, 190, 'Bestämmer själv var den landar. Du får komma med förslag.'],
    ['Grym', 'K', 'd', 1, 13, 5, -2, 2, 268, 'Heter som den är.'],
    ['Ballista Pro', 'L', 'd', 2, 14, 4, 0, 3, 345, 'Vill ha fart. Får den ingen fart går den hem.'],
    ['Destroyer', 'I', 'd', 3, 12, 5, -1, 3, 38, 'Ligger i varannan bag. Ibland med någon annans namn på.'],
    ['Fuse', 'L', 'm', 0, 5, 6, -1, 0, 140, 'Rak som en linjal, fast roligare.'],
    ['Hex', 'A', 'm', 0, 5, 5, -1, 1, 42, 'Går dit du tittar. Titta inte på dammen.'],
    ['MD3', 'M', 'm', 1, 5, 5, 0, 1, 8, 'Gör samma sak varje gång. Det är därför man har den.'],
    ['Svea', 'K', 'm', 1, 5, 6, -1, 0, 320, 'Moder Svea, men med mer glid.'],
    ['Kaxe', 'K', 'm', 2, 6, 5, 0, 2, 200, 'En midrange som tror att den är en driver.'],
    ['Buzzz', 'D', 'm', 3, 5, 4, -1, 1, 225, 'Flest röster av alla midrangar när UDisc frågade 2026.'],
    ['Aviar', 'I', 'p', 0, 2, 3, 0, 1, 25, 'Puttern som alla har lånat någon gång.'],
    ['Pure', 'L', 'p', 0, 3, 3, -1, 1, 350, 'Slät, mjuk och rak. Som en bra ursäkt.'],
    ['P2', 'M', 'p', 1, 2, 3, 0, 1, 285, 'Går rakt i kedjorna. Resten är du.'],
    ['Reko', 'K', 'p', 1, 3, 3, 0, 1, 95, 'Reko namn, reko disc.'],
    ['Zone', 'D', 'p', 2, 4, 3, 0, 3, 5, 'Stannar där den landar. Nästan artigt.'],
    ['Berg', 'K', 'p', 3, 1, 1, 0, 2, 165, 'Glider inte. Kommer fram ändå.'],
    ['Shryke', 'I', 'd', 0, 13, 6, -2, 2, 120, 'Flyger tills någon säger till.'],
    ['Krut', 'K', 'd', 1, 12, 4, 0, 4, 0, 'Motvind? Den märkte ingenting.'],
    ['Trail', 'A', 'd', 2, 10, 5, -1, 1, 170, 'Flest röster av alla drivers när UDisc frågade 2026.'],
    ['PD', 'M', 'd', 0, 10, 4, 0, 3, 300, 'Rak, bestämd och lite sur på slutet.'],
    ['Leopard', 'I', 'f', 0, 6, 5, -2, 1, 45, 'Snäll mot nya armar. Smyger ut åt höger innan den kommer hem.'],
    ['River', 'L', 'f', 0, 7, 7, -1, 1, 195, 'Sju i glide. Den landar när den själv vill.'],
    ['FD', 'M', 'f', 0, 7, 6, -1, 1, 10, 'Gör som du säger, nästan varje gång.'],
    ['TeeBird', 'I', 'f', 0, 7, 5, 0, 2, 130, 'Fågeln som alltid hittar hem.'],
    ['Diamond', 'L', 'f', 1, 8, 6, -3, 1, 325, 'Svänger villigt. Älskar medvind.'],
    ['Lots', 'K', 'f', 1, 9, 5, -1, 2, 215, 'Visar vägen mellan träden.'],
    ['Undertaker', 'D', 'f', 1, 9, 5, -1, 2, 275, 'Lugn, rak och alldeles tyst.'],
    ['Firebird', 'I', 'f', 2, 9, 3, 0, 4, 355, 'Går vänster, oavsett vad du hade tänkt.'],
    ['Falk', 'K', 'f', 2, 9, 6, -2, 1, 60, 'Ser korgen på långt håll.'],
    ['Crave', 'A', 'f', 3, 6.5, 5, -1, 1, 250, 'Flest röster av alla fairwaydrivers när UDisc frågade 2026.'],
    ['Mako3', 'I', 'm', 0, 5, 5, 0, 0, 180, 'Två femmor och två nollor. Rakt fram.'],
    ['Compass', 'L', 'm', 0, 5, 5, 0, 1, 280, 'Pekar mot korgen, inte mot norr.'],
    ['Göte', 'K', 'm', 1, 4, 5, 0, 1, 70, 'Heter som en farbror och flyger lika lugnt.'],
    ['Roc3', 'I', 'm', 2, 5, 4, 0, 3, 20, 'Tycker om motvind mer än du gör.'],
    ['Envy', 'A', 'p', 0, 3, 3, 0, 2, 145, 'Alla andra vill också ha en.'],
    ['Luna', 'D', 'p', 0, 3, 3, 0, 3, 240, 'Lugn i luften, bestämd på slutet.'],
    ['Järn', 'K', 'p', 1, 4.5, 3, 0, 3, 210, 'Bryr sig inte om vädret.'],
    ['Pixel', 'A', 'p', 2, 2, 4, 0, .5, 310, 'Flest röster av alla puttrar när UDisc frågade 2026.'],
    ['Raider', 'T', 'd', 1, 13, 5, -.5, 3, 12, 'Tar det den vill ha. Oftast en birdie.'],
    ['Escape', 'T', 'f', 0, 9, 5, -1, 2, 156, 'Hittar ut ur skogen även när du inte gör det.'],
    ['Stag', 'T', 'f', 1, 8, 6, -1, 2, 32, 'En kronhjort som springer långt och landar mjukt.'],
    ['Truth', 'T', 'm', 0, 5, 5, -1, 1, 222, 'Säger som det är: det var kastet, inte discen.'],
    ['Tursas', 'T', 'm', 1, 5, 5, -2, 1, 188, 'Finskt sjöodjur. Vill helst inte se vattnet igen.'],
    ['Verdict', 'T', 'm', 2, 5, 4, 0, 3.5, 338, 'Domen faller alltid åt vänster.'],
    ['Judge', 'T', 'p', 0, 2, 4, 0, 1, 50, 'Dömer hårt men rättvist på tio meter.'],
    ['Harp', 'T', 'p', 2, 4, 3, 0, 3, 285, 'Spelar en lugn melodi som slutar i kedjorna.'],
  ].map(([name, brand, slot, rar, speed, glide, turn, fade, hue, text], i) => ({ id: 'x' + i, i, name, brand, slot, rar, fl: [speed, glide, turn, fade], hue, text }));
  // Vinsterna: tre discar i varje motståndares bag, en för varje nivå. De går bara att vinna, eller få av en kompis. Lägg nya sist
  const vinsten = (av, hue, a) => a.forEach(([name, brand, slot, speed, glide, turn, fade, text, kn], n) => DISCS.push({ id: 'x' + DISCS.length, i: DISCS.length, name, brand, slot, rar: n + 1, fl: [speed, glide, turn, fade], hue: (hue + [0, 14, 346][n]) % 360, text, av, niv: n + 1, ...(kn ? { kn } : 0), ...({ dady: { matt: .58 }, discking: { matt: .1, djup: 29 } }[av]) }));
  for (const [av, hue, ...a] of [
    ['patrik', 200, ['Focus', 'D', 'p', 2, 2, -1, 2, 'Kräver att du siktar ordentligt. Monokel ingår inte.'], ['Method', 'M', 'm', 5, 5, 0, 3, 'Har en plan för varje kast och håller sig till den.'], ['Dagger', 'L', 'p', 2, 5, 0, 1, 'Vass på nära håll. Göms bäst i en promenadkäpp.']],
    ['robin', 22, ['Raptor', 'D', 'f', 9, 4, 0, 3, 'Rovfågel som trivs bäst i en forehand.'], ['Toro', 'I', 'm', 4, 2, 1, 3, 'Tjuren. Ser rött så fort någon säger anhyzer.'], ['Flick', 'D', 'd', 12, 3, 1, 5, 'Flick är engelska för forehand. Resten förstår man när den svänger.']],
    ['jonssons', 108, ['Corvette', 'I', 'd', 14, 6, -1, 2, 'Noll till hundra meter på tre sekunder.'], ['Thunderbird', 'I', 'f', 9, 5, 0, 2, 'Hörs innan den syns.'], ['Raketen', 'L', 'd', 15, 4, -2, 3, 'Nedräkning rekommenderas.']],
    ['tobias', 264, ['Saint', 'L', 'f', 9, 7, -1, 2, 'Ett helgon på fairway. Förlåter det mesta.'], ['Reactor', 'A', 'm', 5, 5, -.5, 1.5, 'Jämn effekt, runda efter runda.'], ['Proxy', 'A', 'p', 3, 3, -1, .5, 'Ombudet. Går raka vägen till korgen åt dig.']],
    ['dady', 34, ['Stig', 'K', 'm', 6, 5, -2, 1, 'Götes bästa vän. Har aldrig bråttom.'], ['Sensei', 'M', 'p', 3, 3, 0, 1, 'Mästaren som aldrig höjer rösten.'], ['Idog', 'K', 'f', 7, 5, -.5, 2, 'Ger sig inte. Gör sitt jobb, hål efter hål.']],
    ['hoch', 174, ['Glitch', 'A', 'p', 1, 7, 0, 0, 'Ett fel i systemet som råkade flyga bra.'], ['Magician', 'M', 'f', 6, 4, 0, 2, 'Nu syns den. Nu ligger den vid korgen.'], ['Tilt', 'M', 'f', 9, 1, 1, 6, 'Svänger innan du har bestämt dig.']],
    ['discking', 72, ['Rhyno', 'I', 'p', 2, 1, 0, 3, 'Noshörningen. Det är vinden som flyttar på sig.'], ['Colossus', 'I', 'd', 14, 5, -1, 3, 'Kräver uppvärmning, och helst ett gym.'], ['King', 'T', 'd', 14, 5, -1.5, 3, 'Kungen av långa hål. Vill bli tilltalad med titel.']],
    ['sebbe', 0, ['Gator', 'I', 'm', 5, 2, 0, 4, 'Ligger still i gräset och väntar på sin birdie.'], ['Hades', 'D', 'd', 12, 6, -3, 2, 'Underjordens härskare, men trivs förvånansvärt bra i luften.'], ['Boss', 'I', 'd', 13, 5, -1, 3, 'Den sista. Det finns ingen nivå efter den här.']],
    ['theo', 48, ['Genius', 'M', 'f', 7, 5, -4, 1, 'Lättkastad som få. Geniet får man stå för själv.'], ['Fury', 'L', 'f', 9, 6, -2, 2, 'Räkna till tio innan du kastar.'], ['Prince', 'T', 'd', 13, 5, 0, 3, 'Väntar på att få ärva tronen.']],
    ['lars', 214, ['Meteor', 'D', 'm', 5, 5, -3, 1, 'Glöder hela vägen ner.'], ['Heat', 'D', 'f', 9, 6, -3, 1, 'Varm redan när du tar upp den ur bagen.'], ['Scorch', 'D', 'd', 11, 6, -2, 2, 'Luktar lite bränt. Det är nog inte discen.']],
    ['tommy', 96, ['Hatchet', 'T', 'f', 9, 6, -2, 1, 'Betyder handyxa. Kastas helst som en tomahawk.'], ['Beast', 'I', 'd', 10, 5, -2, 2, 'Odjuret. Vaknar när du öppnar en burk.'], ['Monster', 'I', 'd', 10, 3, 0, 5, 'Den andra handens favorit.']],
  ]) vinsten(av, hue, a);
  // Nykomlingarna: riktiga discar som kom till i version 19. De hittas och köps som vanligt men är en egen serie (nk), så att den som redan har allt från en tillverkare behåller sin bonus. Lägg nya sist
  for (const [name, brand, slot, rar, speed, glide, turn, fade, hue, text] of [
    ['Sync', 'I', 'p', 1, 3, 3, 0, 1, 198, 'Puttern och kedjorna är äntligen i takt.'],
    ['Zone SS', 'D', 'p', 2, 4, 4, -1, 2, 332, 'En Zone som går att resonera med.'],
    ['Archer', 'D', 'm', 1, 5, 4, -4, 1, 82, 'Bågskytten. Går åt höger tills någon säger stopp.'],
    ['Mighty', 'L', 'f', 1, 7, 5, -1, 2, 228, 'Mäktig är ett stort ord. Rak räcker långt.'],
    ['Cicada', 'D', 'f', 2, 7, 6, -1, 1, 112, 'Hörs hela sommaren och går rakare än den låter.'],
    ['Control', 'A', 'd', 1, 10, 5, -.5, 2, 292, 'Har du tappat kontrollen? Titta i bagen.'],
    ['Impa', 'K', 'd', 2, 11, 6, -4, 1, 148, 'Döpt efter det man försöker göra på första utkastet.'],
    ['DD4', 'M', 'd', 3, 13, 5, -1, 3, 8, 'Fjärde försöket att nå nästa kommun.'],
  ]) DISCS.push({ id: 'x' + DISCS.length, i: DISCS.length, name, brand, slot, rar, fl: [speed, glide, turn, fade], hue, text, nk: 1 });
  // Discen som bara finns hos ett proffs, se mötena längre ner. pro: vem man får den av. studs: den studsar vidare från träd, se Kast.studs
  DISCS.push({ id: 'x' + DISCS.length, i: DISCS.length, name: 'Rickoschett', brand: '', slot: 'd', rar: 3, fl: [11, 5, -3, 4], hue: 268, text: 'Svänger åt ena hållet, ångrar sig och svänger åt det andra. Andra discar dör när de träffar ett träd. Den här blir glad.', pro: 'wysocki', studs: 1 });
  // Nykomlingarna i version 23: en egen serie till. kn: kort namn, där det långa inte får plats
  for (const [name, brand, slot, rar, speed, glide, turn, fade, hue, text, kn] of [
    ['PA-3', '', 'p', 0, 3, 3, 0, 1, 232, 'Låter som en hiss i ett kontorshus. Går rakare än hissen.'],
    ['Sockibomb Slammer', 'T', 'p', 2, 3, 1, .5, 4, 352, 'Dunsar i backen och ligger still. Studs är för andra.', 'Slammer'],
    ['Zombee', 'D', 'm', 1, 6, 4, -1, 1, 88, 'Halvt bi, halvt zombie. Surrar ända fram till korgen.'],
    ['Paradox', 'A', 'm', 1, 5, 4, -4, 0, 306, 'Kasta åt vänster så går den rakt. Tänk inte för länge på det.'],
    ['Bokeh', 'A', 'f', 1, 7, 6, 0, 1, 168, 'Fotografens ord för suddig bakgrund. Korgen är skarp.'],
    ['Älva', 'K', 'd', 0, 11, 6, -2, 2, 128, 'Dansar över ängen och landar utan att väcka någon.'],
    ['Vass', 'K', 'd', 1, 12, 5, -1.5, 2, 24, 'Skär genom vinden, och ibland genom vassen.'],
    ['Rask', 'K', 'd', 2, 14, 3, 0, 4, 206, 'Bråttom ut, bråttom hem.'],
    ['Guld', 'K', 'd', 2, 13, 5, -.5, 3, 46, 'Äntligen guld, även de dagar du kommer sist.'],
    ['Sockibomb General', 'T', 'd', 3, 12, 4, 0, 4, 6, 'Ger order till vinden. Vinden lyder.', 'General'],
  ]) DISCS.push({ id: 'x' + DISCS.length, i: DISCS.length, name, brand, slot, rar, fl: [speed, glide, turn, fade], hue, text, nk: 2, ...(kn ? { kn } : 0) });
  // Liams tre, från ett märke som gör lätta discar till barn
  vinsten('liam', 100, [['Triceratops', '', 'p', 3, 3, -3, 1, 'Tre horn och tre i speed. Äter gräs när den missar.'], ['Diplodocus', '', 'f', 8, 5, -2, 1, 'Lång hals, långt glid.'], ['Tyrannosaurus', '', 'd', 14, 5, -3, 2, 'Jättesnabb, men har lite svårt att plocka upp sig själv.', 'T-Rex']]);
  // Nyårsdiscen: fås bara med ett kodord, se nyar.js. xl: meter utöver flygtalen. De första dagarna gick den 185 meter. Sedan utgåva 25 flyger den som de andra långa discarna och står i prisskåpet, och kasten från den tiden räknas inte, se nyarLang
  DISCS.push({ id: 'x' + DISCS.length, i: DISCS.length, name: 'Gott nytt år', kn: 'Nyår', brand: '', slot: 'd', rar: 3, fl: [15, 7, -1, 1], hue: 46, text: 'Smäller av på tolvslaget och landar nästa år.', pro: 'nyar', nyar: 1, xl: -6 });
  // Williams tre, från ett märke som döper sina discar efter godis och annat gott. Läggs efter nyårsdiscen, för platsen i listan får aldrig ändras
  vinsten('william', 318, [['Popcorn', '', 'p', 3, 3, 0, 1, 'Studsar om man inte lägger på locket.'], ['Soda', '', 'f', 7, 5, -2, 1, 'Skaka inte före användning.'], ['Vanilla', '', 'd', 11, 6, -2, 1, 'Len hela vägen ut. Slut innan någon annan hann smaka.']]);
  // Wiggos tre: taktik, instinkt och en lagkapten, som i fotboll
  vinsten('wiggo', 196, [['Tactic', 'M', 'p', 4, 2, 0, 3, 'Går dit den ska, för det är bestämt i omklädningsrummet.'], ['Instinct', 'M', 'f', 7, 5, 0, 2, 'Kastas utan att tänka. Det passar tonåringar.'], ['Captain', 'T', 'd', 13, 5, -2, 2, 'Bär bindeln och tar alla straffar.']]);
  const DISC = Object.fromEntries(DISCS.map(d => [d.id, d])), VANL = DISCS.filter(d => !d.av && !d.pro), VINST = id => DISCS.filter(d => d.av === id); // VANL: discarna som går att hitta och köpa. VINST: motståndarens tre, i nivåordning
  const MAKARE = { 'PA-3': 'Prodigy', Triceratops: 'Dino Discs', Diplodocus: 'Dino Discs', Tyrannosaurus: 'Dino Discs', Popcorn: 'Clash Discs', Soda: 'Clash Discs', Vanilla: 'Clash Discs', Trail: 'MVP', Control: 'MVP', Reactor: 'MVP', Glitch: 'MVP', Stag: 'Westside Discs', Tursas: 'Westside Discs', Harp: 'Westside Discs', King: 'Westside Discs', Prince: 'Westside Discs', Hatchet: 'Westside Discs' }, maker = d => d.nyar ? 'Nyårsdisc 2027' : d.pro ? 'Finns i ett exemplar' : MAKARE[d.name] || { A: 'Axiom', T: 'Dynamic Discs' }[d.brand] || BRANDS[d.brand]; // de som delar på en rad bland tillverkarna
  const COPIES = [1, 2, 4, 8, 16, 32]; // exemplar som krävs för nivå 1..6
  const PLAST = ['basplast', 'premiumplast', 'genomskinlig plast', 'virvlad plast', 'glitterplast', 'en signatur']; // vad discen får på nivå 1..6
  const SLOTS = ['d', 'f', 'm', 'p'];
  const SLOT = { d: { name: 'Driver', eff: 'laget', on: 'på laget' }, f: { name: 'Fairway', eff: 'borta', on: 'medan du är borta' }, m: { name: 'Midrange', eff: 'fynd', on: 'på fynd' }, p: { name: 'Putter', eff: 'dina kast', on: 'på dina kast' } };
  const BAGS = [ // bagen växer med antalet olika discar. per: platser per sort
    { name: 'Plastkassen', at: 0, per: 1 }, { name: 'Axelväskan', at: 10, per: 2 }, { name: 'Ryggsäcken', at: 20, per: 3 }, { name: 'Vagnen', at: 32, per: 4 },
  ];

  // ---------- Säsongsförmåner ----------
  const PERKS = [
    { id: 'house', name: 'Klubbhus', max: 12, text: 'Laget ger ×1,5 per nivå', cost: n => Math.ceil(2 * 1.9 ** n) },
    { id: 'start', name: 'Rutin', max: 6, text: 'Börja säsongen med 8 nivåer kastkraft till', cost: n => Math.ceil(3 * 3.2 ** n) },
    { id: 'gang', name: 'Gamla gänget', max: 5, text: 'Börja med 10 till av de två första, sedan de två nästa', cost: n => Math.ceil(4 * 3.5 ** n) },
    { id: 'auto', name: 'Lagledare', max: 1, text: 'Köper lag åt dig automatiskt', cost: () => 8 },
    { id: 'coach', name: 'Personlig tränare', max: 1, text: 'Köper kastkraft åt dig automatiskt', cost: () => 25 },
    { id: 'eye', name: 'Falkblick', max: 5, text: 'Perfekta kast ger +2 på multipeln', cost: n => Math.ceil(3 * 2.4 ** n) },
    { id: 'night', name: 'Nattskift', max: 4, text: 'Laget orkar 4 timmar längre när du är borta', cost: n => Math.ceil(3 * 2.2 ** n) },
    { id: 'bag', name: 'Större bag', max: 4, text: 'Discarna i bagen ger 50 % mer', cost: n => Math.ceil(5 * 2.8 ** n) },
  ];
  const PERK = Object.fromEntries(PERKS.map(p => [p.id, p]));

  // ---------- Taktik: för varje bana man når under säsongen väljer man ett av tre kort. De gäller säsongen ut ----------
  // Varje kort man har haft när säsongen slutar ger dess stil en poäng. Med tillräckligt många poäng blir stilens kort mästarkort, uppifrån och ner, och gäller sedan alltid utöver dem man väljer
  const STIL = {
    a: { name: 'Kastaren', text: 'För dig som kastar själv.', fok: 'Dina kast', m: [1.3, 1.8] }, l: { name: 'Klubbchefen', text: 'För dig som låter laget jobba.', fok: 'Laget', m: [1.15, 1.35] }, s: { name: 'Skattletaren', text: 'För dig som letar fynd och jagar medvind.', fok: 'Allt', m: [1.1, 1.2] },
  };
  const STILAR = Object.keys(STIL), FOKUS = [3, 6], MAST = [15, 45, 90, 150, 220, 300, 400, 520, 660]; // FOKUS: så många kort av samma stil krävs för de två bonusarna. MAST: poäng per mästarkort
  const KORT = [null,
    { a: ['Stadig hand', 'Den gula zonen blir 40 % bredare'], l: ['Samåkning', 'Laget ger 30 % mer'], s: ['Skarp blick', 'Fynd dyker upp 40 % oftare'] },
    { a: ['Rytm', 'Sviten växer dubbelt så fort och kan ge ett steg till'], l: ['Fadderbarn', 'Varje dubbling i laget gör hela laget 2 % starkare'], s: ['Fulla fickor', 'Varje fynd den här säsongen ger 2 % mer på allt, upp till 25 fynd'] },
    { a: ['Andra chansen', 'En miss halverar sviten i stället för att bryta den'], l: ['Nattpass', 'Laget jobbar för fullt när du är borta, och 6 timmar längre'], s: ['Hunden Disco', 'Springer och hämtar fynden åt dig'] },
    { a: ['Tyngd', 'Dina kast ger dubbelt så mycket'], l: ['Hejarklack', 'Dina kast ger också 5 % av lagets sekundinkomst'], s: ['Lång vind', 'Medvinden blåser 50 % längre'] },
    { a: ['Smittande svit', 'Varje steg i sviten gör laget 3 % starkare, upp till 20 steg'], l: ['Stjärnspelare', 'De som ger mest i laget ger 50 % mer'], s: ['Vindflöjel', 'En knapp som kallar på medvind i 30 sekunder, var femte minut'] },
    { a: ['Acejägare', 'Dubbel chans på ace, och en ace ger dubbelt så mycket'], l: ['Sammanhållning', 'Varje sort det finns minst 50 av gör hela laget 5 % starkare'], s: ['Samlarblick', 'Varje olika disc i samlingen ger en halv procent mer på allt'] },
    { a: ['Femte gången gillt', 'Vart femte perfekta kast ger tre gånger så mycket'], l: ['Storklubb', 'Laget ger 60 % mer, men kastkraften kostar 30 % mer'], s: ['Skattkarta', 'Discväskor innehåller fyra gånger så mycket'] },
    { a: ['Allt eller inget', 'Perfekta kast ger 60 % mer, men bra kast ger ingenting'], l: ['Lång säsong', 'Laget blir 2 % starkare för varje minut av säsongen, upp till en timme'], s: ['Ovädersjägare', 'Medvinden är 50 % starkare'] },
    { a: ['Fritt fall', 'Kastkraften kostar hälften'], l: ['Hela klubben', 'Laget ger 50 % mer'], s: ['Rymdskrot', 'Fynd dyker upp 60 % oftare'] },
  ];
  const mastare = (s, st) => { let n = 0; for (const p of MAST) if (s.stil[st] >= p) n++; return n; }; // så många rader av stilen som alltid gäller
  const kort = (s, st, r) => s.takt[r] === st || s.stil[st] >= MAST[r - 1];
  const antalKort = (s, st) => { let n = 0; for (let r = 1; r < KORT.length; r++) if (kort(s, st, r)) n++; return n; };
  const fokus = (s, st) => { const n = antalKort(s, st); return n >= FOKUS[1] ? STIL[st].m[1] : n >= FOKUS[0] ? STIL[st].m[0] : 1; };
  const radFri = (s, r) => STILAR.filter(st => s.stil[st] < MAST[r - 1]); // korten som går att välja på raden: mästarkorten har man redan
  const valbara = s => { const a = []; for (let r = 1; r <= locOf(s.kast); r++) if (!s.takt[r] && radFri(s, r).length) a.push(r); return a; };
  const taKort = (s, r, st) => { if (s.takt[r] || !(r >= 1 && r <= locOf(s.kast)) || !radFri(s, r).includes(st)) return false; s.takt[r] = st; s.steps++; return true; };
  const somForra = s => { let n = 0; for (const r of valbara(s)) if (s.tforr[r] && taKort(s, r, s.tforr[r])) n++; return n; };
  const stilPoang = s => { const p = { a: 0, l: 0, s: 0 }; for (const r in s.takt) p[s.takt[r]]++; return p; };
  // Ibland kommer någon ur gänget förbi, någon man har mött på banorna. gast: { id, typ, t }, där t är sekunder kvar
  const GAST = { patrik: 'zon', robin: 'vaska', jonssons: 'arm', tobias: 'svit', dady: 'svit', hoch: 'ace', discking: 'arm', sebbe: 'arm', theo: 'ace', lars: 'vind', tommy: 'lag', liam: 'jubel', william: 'vind', wiggo: 'arm' }, GTID = 45;
  const gaster = s => Object.keys(GAST).filter(id => motM(s, id) > 0), gastar = (s, typ) => s.gast.t > 0 && s.gast.typ === typ;
  const taGast = (s, id) => { const typ = GAST[id]; s.gast = { id, typ, t: /zon|arm|svit|ace|lag/.test(typ) ? GTID * (1 + dust(s, 'van')) : 0 }; s.finds++; s.sfynd++; s.steps++; if (typ === 'vind') { const t = Math.round(30 * vindTid(s)); s.rush = Math.max(s.rush, t); return { typ, t }; } if (typ === 'jubel') { s.streak += 5; return { typ }; } if (typ === 'vaska') return { typ, got: earn(s, Math.max(cps(s) * 180, tapBase(s) * 50) * slotMul(s, 'm')) }; return { typ, t: s.gast.t }; };
  const VIND = 300, VINDT = 30; // sekunder mellan två medvindar från Vindflöjeln
  const vinden = s => { if (!kort(s, 's', 5) || s.vind > 0) return 0; s.vind = VIND; s.rush = Math.max(s.rush, VINDT); s.steps++; return VINDT; };

  // ---------- Märken: vart och ett ger +2 % på allt ----------
  const sum = a => a.reduce((x, y) => x + y, 0);
  const BARN = ['liam', 'william', 'wiggo']; // de tre som man bara möter i matcher räknas inte in i hela gänget
  const vunSum = s => sum(Object.values(s.vun)); // discar man har vunnit av motståndarna
  const motM = (s, id) => { const x = s.mot[id] || {}; return (x.w || 0) + (x.l || 0) + (x.t || 0); }, motW = (s, id) => (s.mot[id] || {}).w || 0, motSum = s => sum(Object.values(s.mot).map(x => x.n || 0)), sumW = s => sum(Object.values(s.mot).map(x => x.w || 0)), sumL = s => sum(Object.values(s.mot).map(x => x.l || 0)); // vinster mot en motståndare, och slagna nivåer sammanlagt
  const BADGES = [
    ['I kedjorna', 'Ditt första perfekta kast', s => s.perf >= 1],
    ['Metkrok', '100 perfekta kast', s => s.perf >= 100],
    ['Maskinen', '1 000 perfekta kast', s => s.perf >= 1000],
    ['Svit på 5', '5 perfekta i rad', s => s.bestStreak >= 5],
    ['Svit på 12', '12 perfekta i rad', s => s.bestStreak >= 12],
    ['Svit på 25', '25 perfekta i rad', s => s.bestStreak >= 25],
    ['Ace!', 'Sätt en ace', s => s.aces >= 1],
    ['Ace-klubben', '25 aces', s => s.aces >= 25],
    ['Tusen kast', 'Kasta 1 000 gånger själv', s => s.taps >= 1000],
    ...LOCS.slice(1).map((l, i) => [l.name, 'Kasta ' + fmtLen(l.at), s => s.maxKast >= (i + 1) * PER_LOC]),
    ['Andromeda', 'Kasta 2,5 miljoner ljusår', s => lengthAt(s.maxKast) >= GOALS[0].at],
    ['Universums kant', 'Kasta 46,5 miljarder ljusår', s => lengthAt(s.maxKast) >= GOALS[1].at],
    ['Fullt klubbhus', '100 i laget', s => sum(s.crew) >= 100],
    ['Folkfest', '400 i laget', s => sum(s.crew) >= 400],
    ['Folkvandring', '1 000 i laget', s => sum(s.crew) >= 1000],
    ['Upphittat', 'Plocka upp en borttappad disc', s => s.finds >= 1],
    ['Skallgång', 'Plocka upp 50 borttappade discar', s => s.finds >= 50],
    ['En hylla', 'Samla 9 olika discar', s => nDiscs(s) >= 9],
    ['Halva väggen', 'Samla 18 olika discar', s => nDiscs(s) >= 18],
    ['Omstart', 'Avsluta en säsong', s => s.seasons >= 1],
    ['Veteran', 'Avsluta 5 säsonger', s => s.seasons >= 5],
    ['Legend', 'Avsluta 15 säsonger', s => s.seasons >= 15],
    // tillagda i version 2: lägg alltid nya märken sist, sparningen räknar på platsen i listan
    ['Första stjärnan', 'Vinn en duell', s => starSum(s) >= 1],
    ['Stjärnhimmel', 'Samla 12 stjärnor', s => starSum(s) >= 12],
    ['Banmästare', 'Samla 30 stjärnor', s => starSum(s) >= 30],
    ['Färgfingrar', 'Färga en egen disc', s => s.dyes >= 1],
    ['Inkastad', 'Kasta in en disc till nivå 5', s => Object.keys(s.wear).some(id => wornLevel(s, id) >= 5)],
    ['Dagens tre', 'Klara alla dagens uppdrag', s => s.questDays >= 1],
    ['En hel vecka', 'Klara alla uppdrag 7 olika dagar', s => s.questDays >= 7],
    ['Skarpa ögon', 'Hitta 3 hemligheter', s => secretCount(s) >= 3],
    ['Ser allt', 'Hitta alla 10 hemligheter', s => secretCount(s) >= 10],
    ['Slog dig själv', 'Vinn mot din spegelbild', s => (s.stars[9] || 0) >= 1],
    ['Andra sidan', 'Se vad som finns bortom mitten', s => s.side >= 1],
    // tillagda i version 3
    ['Scorekort', 'Spela en runda', s => s.rounds >= 1],
    ['Under par', 'Gå en runda under par', s => recBest(s) < 0],
    ['Fem under', 'Gå en runda på −5', s => recCount(s) >= 1],
    ['Nio under', 'Gå en runda på −9', s => recBest(s) <= -9],
    ['Banrekordaren', '−5 på alla tio banor', s => recCount(s) >= 10],
    ['Utmanad', 'Spela en kompis utmaning', s => s.chal >= 1],
    ['Skrytläge', 'Slå en kompis', s => s.chalW >= 1],
    // tillagda i version 4
    ['Hela väggen', 'Samla 40 olika discar', s => nDiscs(s) >= 40],
    ['Hela serien', 'Samla allt från en tillverkare', s => setCount(s) >= 1],
    ['Signerad', 'En disc på högsta nivån', s => Object.values(s.discs).some(n => discLevel(n) >= 6)],
    ['Rätt disc', 'Kasta med 6 olika discar i en runda', s => s.mix >= 6],
    ['Hederlig', 'Lämna tillbaka 5 upphittade discar', s => s.back >= 5],
    ['Snäll kompis', 'Ge bort en disc', s => s.gave >= 1],
    // tillagda i version 5
    ['Fin i stassen', 'Ha på dig en hel stass från samma märke', s => wornSet(s) >= 0],
    ['Klädkrok', 'Samla 20 plagg', s => nOwn(s) >= 20],
    ['Klädkammare', 'Samla 40 plagg', s => nOwn(s) >= 40],
    ['Rakt i korgen', 'Sätt en ace i en runda', s => s.races >= 1],
    ['Stammis', 'Spela 25 rundor', s => s.rounds >= 25],
    // tillagda i version 6
    ['Hela varvet', 'Spela 18 hål', s => s.r18n >= 1],
    ['Prispallen', 'Vinn en tävling på 18 hål', s => s.tw >= 1],
    ['Obesegrad', 'Vinn 15 tävlingar', s => s.tw >= 15],
    ['Prickfri', 'En runda utan bogey', s => s.clean >= 1],
    ['Het i handen', '6 birdies i rad', s => s.hot >= 6],
    ['Första guldet', 'Ta guld på en bana', s => golds(s) >= 1],
    ['Medaljskåpet', 'Samla 20 medaljer', s => medCount(s) >= 20],
    ['Skåpet fullt', 'Samla 60 medaljer', s => medCount(s) >= 60],
    ['Slipad', 'Ta en diamant', s => Object.values(s.m9).concat(Object.values(s.m18)).some(x => x >= 4)],
    ['Signaturen', 'Birdie på signaturhålet på 5 banor', s => sigCount(s) >= 5],
    // tillagda i version 7
    ['Sidoarm', 'Gör en birdie med forehand', s => s.fhb >= 1],
    ['Båda sidorna', 'Gör 25 birdies med forehand', s => s.fhb >= 25],
    // tillagda i version 8
    ['Öga mot öga', 'Slå Patrik, Mr. Glasöga', s => motW(s, 'patrik') >= 1],
    ['Samma medicin', 'Slå Robin, Mr. Forehand', s => motW(s, 'robin') >= 1],
    ['Längst räcker inte', 'Slå Jonssonsdiscgolf', s => motW(s, 'jonssons') >= 1],
    ['Jämnare än jämnast', 'Slå Tobias Söderqvist', s => motW(s, 'tobias') >= 1],
    ['Sista bossen', 'Slå Sebbe', s => motW(s, 'sebbe') >= 1],
    ['Hela gänget', 'Slå alla elva på nivå 3', s => motSum(s) - sum(BARN.map(id => (s.mot[id] || {}).n || 0)) >= 33],
    ['Prispall', 'Bli topp tre i miniturneringen', s => s.turb >= 1 && s.turb <= 3],
    ['Mästare', 'Vinn miniturneringen', s => s.turw >= 1],
    ['Dynasti', 'Vinn miniturneringen fem gånger', s => s.turw >= 5],
    ['Rent släpp', 'Gör 50 rena kast i rundor', s => s.rents >= 50],
    // tillagda i version 11
    ['Par räcker inte', 'Slå Dady', s => motW(s, 'dady') >= 1],
    ['Genomskådad', 'Slå Hoch', s => motW(s, 'hoch') >= 1],
    ['Armbrytning', 'Slå Discking', s => motW(s, 'discking') >= 1],
    // tillagda i version 12
    ['Hem med bytet', 'Vinn en disc av en motståndare', s => vunSum(s) >= 1],
    ['Tom bag', 'Vinn alla tre discarna av en motståndare', s => Object.values(s.vun).some(n => n >= 3)],
    ['Hela gängets bagar', 'Vinn alla 33 discar från gänget', s => vunSum(s) - sum(BARN.map(id => s.vun[id] || 0)) >= 33],
    ['Potten är din', 'Vinn Acepotten', s => s.apw >= 1],
    ['Fullt förråd', `Samla alla ${DISCS.filter(d => !d.pro).length} discar`, s => nDiscs(s) >= allaDiscar(s)],
    // tillagd i version 13
    ['Räkna till tio', 'Slå Theo', s => motW(s, 'theo') >= 1],
    // tillagda i version 14
    ['Seriesegrare', 'Vinn Gängligan', s => s.ligw >= 1],
    ['Obesegrad', 'Vinn varenda match i en serie, före slutspelet', s => s.ligo >= 1],
    ['Gängets kung', 'Vinn Gängligan i Öppen klass', s => s.ligt >= 4],
    ['Skitsnack', 'Retas och vinn matchen fem gånger', s => s.ligr >= 5],
    // tillagda i version 15
    ['Krönt', 'Bli dagens puttkung', s => s.puw >= 1],
    ['Iskall', 'Bli puttkung utan en enda miss', s => s.puf >= 1],
    ['Kedjornas herre', 'Vinn Puttkungen på nivå 4', s => s.puh >= 4],
    // tillagda i version 16
    ['Över hundra', 'Kasta 100 meter på öppna fältet', s => faltBest(s) >= 100],
    ['Uppmätt', 'Sätt PB med 15 olika discar på öppna fältet', s => Object.keys(s.fpb).length >= 15],
    ['Längst i gänget', 'Kasta längre än Jonssons på öppna fältet', s => faltBest(s) > FALTREK.jonssons[0]],
    // tillagt i version 17
    ['Sällskap', 'Ha tre vänner på topplistan', s => vanner(s).length >= 3],
    // tillagt i version 18
    ['Klarade röken', 'Slå Lars', s => motW(s, 'lars') >= 1], ['Monsterjägare', 'Slå Tommy', s => motW(s, 'tommy') >= 1],
    ['Iskall', 'Vinn ett särspel i Gängligans slutspel', s => s.ligs >= 1],
    ['Fullt skåp', 'Ta guld, silver och brons i Gängligan', s => [1, 2, 3].every(n => s.ligh.some(h => h[3] === n) || n === 1 && s.ligw > 0)],
    // tillagda i version 20
    ['Utrikes', 'Få en stämpel på Världstouren', s => vtStamps(s) >= 1],
    ['Globetrotter', 'Få tre stämplar i passet', s => vtStamps(s) >= 3],
    ['Bortaguld', 'Ta guld på en bana på Världstouren', s => Object.values(s.vm).some(x => x >= 3)],
    // tillagt i version 23
    ['Lekkamrat', 'Spela tre matcher mot Liam', s => motM(s, 'liam') >= 3],
    // tillagt i version 25
    ['Kvällsöppet', 'Slå Bergman, Fredde och Mullvaden i duell', s => [10, 11, 12].every(k => s.stars[k])],
    // tillagda i version 28
    ['Nio uppgifter', 'Kasta klart en fältkamp', s => s.fkn >= 1],
    ['Fältguld', 'Ta guld i Fältkampen, 800 poäng', s => s.fkb >= 800],
    ['Herre på fältet', 'Slå alla fjorton i gänget i Fältkampen', s => Object.keys(FALTREK).every(id => s.fkw[id])],
    // tillagda i version 29
    ['Stjärnögd', 'Tänd tio stjärnor på himlen', s => tanda(s) >= 10],
    ['Astronom', 'Tänd 40 stjärnor på himlen', s => tanda(s) >= 40],
    ['Önska dig något', 'Fånga tio stjärnfall', s => s.him.f >= 10],
    ['Prövad', 'Klara alla sex prövningar på nivå 1', s => PROV.every(p => provN(s, p.id))],
    ['Orubblig', 'Klara alla prövningar på nivå 5', s => provSum(s) >= PROV.length * PROVP.length],
    ['Ledstjärna', 'Köp tio nivåer av Polstjärnan', s => dust(s, 'pol') >= 10],
    // tillagda i version 30
    ['Full fart', 'Spela tre matcher mot William', s => motM(s, 'william') >= 3],
    ['Falköga', 'Kom på William med att fuska tio gånger', s => (s.seen.wf || 0) >= 10],
    // tillagda i version 31
    ['Hejaklacken', 'Heja på Wiggo tio gånger', s => (s.seen.wh || 0) >= 10],
    ['Familjedag', 'Spela mot Patrik, William och Wiggo', s => ['patrik', 'william', 'wiggo'].every(id => motM(s, id))],
    // tillagda i version 34
    ['Vägvalet', 'Klara en värld du har valt själv', s => minnen(s) >= 1], ['Världsvan', 'Klara alla sju sorters världar', s => SORT.every(x => minne(s, x.id))], ['Ett gott minne', 'Få alla minnen till det sista steget', s => minnen(s) >= 21],
    ['Spaden i jorden', 'Bygg ditt första hål', s => byggda(s) >= 1], ['Halvvägs hem', 'Bygg nio hål på din egen bana', s => byggda(s) >= 9], ['Banarkitekten', 'Bygg alla arton hål', s => byggda(s) >= 18],
    ['Egen signatur', 'Hitta fem signaturhål', s => funna(s) >= 5], ['Mästerritaren', 'Hitta alla signaturhål', s => funna(s) >= Egen.SIGN.length], ['Bland de hundra bästa', 'Ta din bana till plats 100 i världen', s => byggda(s) > 0 && Egen.plats(banP(s)) <= 100], ['Världens bästa bana', 'Ta din bana till plats 1 i världen', s => byggda(s) > 0 && Egen.plats(banP(s)) <= 1],
    // tillagda i version 35
    ['Måndagsbanan', 'Spela Veckans bana', s => s.vecka.sp >= 1], ['Fullt gäng', 'Spela med tre kompisar på Veckans bana', s => s.vecka.m >= 3], ['Veckostammis', 'Spela Veckans bana fem olika veckor', s => s.vecka.sp >= 5], ['Veckans krona', 'Vinn Veckans bana', s => s.vecka.seg >= 1],
  ].map(([name, text, ok], i) => ({ id: 'b' + i, name, text, ok }));

  // ---------- Garderoben: varje plagg är belöningen för en prestation ----------
  // Bästa plagget man äger i varje del räknas alltid, så man kan klä sig som man vill utan att förlora på det.
  // Butikernas och tillverkarnas namn är riktiga, men plaggen och texterna är påhittade.
  const SHOPS = [ // från enklast till finast. perk: det en hel stass ger medan man har den på sig
    { name: 'Lidl', perk: 'Laget och kastkraften kostar 5 % mindre' }, { name: 'Jula', perk: 'Laget orkar 4 timmar längre när du är borta' }, { name: 'Ullared', perk: 'Borttappade saker dyker upp 30 % oftare' },
    { name: 'Stadium', perk: 'Medvinden blåser 50 % längre' }, { name: 'Kastaplast', perk: 'Dina kast ger 40 % mer' }, { name: 'Discraft', perk: 'Allt ger 15 % mer' },
  ];
  const PARTS = ['h', 't', 'b', 's', 'x'];
  const PART = { // pct: vad plagget ger per nivå, need: prestationen per nivå
    h: { name: 'Huvud', how: 'Aces ger huvudbonader', eff: 'chans på ace', pct: [10, 15, 20, 30, 40, 50], need: [5, 20, 45, 90, 160, 250], have: s => s.aces, say: n => `Sätt ${n} aces` },
    t: { name: 'Tröja', how: 'Perfekta kast ger tröjor', eff: 'på dina kast', pct: [5, 10, 15, 20, 30, 40], need: [25, 150, 500, 1200, 2500, 5000], have: s => s.perf, say: n => `Sätt ${sp(n)} perfekta kast` },
    b: { name: 'Byxor', how: 'Fynd på banan ger byxor', eff: 'tätare fynd', pct: [3, 6, 9, 12, 16, 20], need: [2, 8, 20, 40, 70, 120], have: s => s.finds, say: n => `Plocka upp ${n} fynd` },
    s: { name: 'Skor', how: 'Längre kast ger skor, för du måste gå dit också', eff: 'på laget', pct: [3, 5, 7, 9, 12, 15], need: [5, 20, 40, 60, 80, 95], have: s => s.maxKast, say: n => `Kasta ${fmtLen(lengthAt(n))}` },
    x: { name: 'Extra', how: 'Birdies eller bättre i rundor ger extraprylar', eff: 'längre medvind', pct: [5, 10, 15, 20, 30, 40], need: [3, 15, 40, 80, 140, 220], have: s => s.birds, say: n => `Gör ${n} birdies i rundor` },
  };
  const RACKS = { // namn och text, i samma ordning som SHOPS
    h: [['Keps', 'Låg mellan grillkolen och ostbågarna.'], ['Öronlappsmössa', 'Värmer även i juli. Tyvärr.'], ['Fiskarhatt', 'Fem för priset av tre. Du har fyra kvar.'], ['Pannband', 'Håller svetten borta från mätaren.'], ['Rak keps', 'Rak skärm, rak bana.'], ['Turneringskeps', 'Folk viskar när du går förbi.']],
    t: [['T-shirt i trepack', 'De andra två ligger i tvätten.'], ['Varselväst', 'Nu syns du. Det gör missarna också.'], ['Flanellskjorta', 'Köpt på en resa med fyra timmars kö.'], ['Funktionströja', 'Den andas. Det borde du också göra.'], ['Mönstrad tröja', 'Ingen ser att du skakar.'], ['Turneringströja', 'Så här ser en ace ut på två ben.']],
    b: [['Mjukisbyxor', 'Resåren har gett upp. Det har inte du.'], ['Snickarbyxor', 'Fjorton fickor. Discen ligger i den femtonde.'], ['Jeans', 'Satt perfekt i provrummet.'], ['Shorts', 'Kortare byxor, längre kast.'], ['Skogsbyxor', 'Tål ris, törne och tredje varvet runt samma buske.'], ['Turneringsshorts', 'En ficka för två puttrar och en för lugnet.']],
    s: [['Gympaskor', 'Kardborre. Inga frågor.'], ['Skyddsskor', 'Stålhätta, om du skulle tappa en Destroyer på tån.'], ['Plasttofflor', 'Med hål, så att daggen kan rinna ut igen.'], ['Löparskor', 'Först fram till discen, även när den ligger i bäcken.'], ['Kängor', 'Vattentäta ända upp till bäckens yta.'], ['Turneringsskor', 'Greppar på blöt utkastmatta och på dansgolvet.']],
    x: [['Simglasögon', 'Fanns bara i barnstorlek.'], ['Hörselkåpor', 'Nu slipper du kompisens tips.'], ['Halsduk', 'Matchar ingenting. Därför matchar den allt.'], ['Svettband', 'Ett på varje arm och ett i reserv.'], ['Handduk', 'Torkar discar, händer och tårar.'], ['Spegelglasögon', 'I glasen syns korgen. Alltid korgen.']],
  };
  const month = (d, m) => d.getMonth() === m - 1;
  const CLOTHES = [ // [id, del, namn, prestation, hur mycket man har, mål, text]. Lägg nya sist: platsen i listan följer med i spelarkoder
    ['t0', 't', 'Urtvättad tröja', '', null, 0, 'Från ett löparlopp som ingen minns.'], ['b0', 'b', 'Pyjamasbyxor', '', null, 0, 'Du skulle bara ut en sväng.'], ['s0', 's', 'Strumpor i sandaler', '', null, 0, 'Bekvämt går före allt.'],
    ...PARTS.flatMap(k => RACKS[k].map(([name, text], i) => [k + (i + 1), k, name, PART[k].say(PART[k].need[i]), PART[k].have, PART[k].need[i], text, i + 1])),
    ['gul', 'h', 'Gula kepsen', 'Avsluta en säsong', s => s.seasons, 1, 'Originalet. Den såg det första kastet.'], ['vit', 't', 'Vita tröjan', 'Avsluta en säsong', s => s.seasons, 1, 'Originalet, med rosa rand.'], ['bla', 'b', 'Blå byxorna', 'Avsluta en säsong', s => s.seasons, 1, 'Originalet. Gräsfläckarna ingår.'], ['rosa', 's', 'Rosa skorna', 'Avsluta en säsong', s => s.seasons, 1, 'Originalet. Syns på långt håll.'],
    ['tomte', 'h', 'Tomteluva', 'Spela i december', (s, d) => month(d, 12) && s.taps >= 10 ? 1 : 0, 1, 'Fanns det några snälla puttar i år?'], ['krans', 'h', 'Blomsterkrans', 'Spela i juni', (s, d) => month(d, 6) && s.taps >= 10 ? 1 : 0, 1, 'Sju sorters blommor och en putter under kudden.'], ['kraft', 'h', 'Kräfthatt', 'Spela i augusti', (s, d) => month(d, 8) && s.taps >= 10 ? 1 : 0, 1, 'Resåren under hakan är halva upplevelsen.'],
    ['folie', 'h', 'Foliehatt', 'Hitta 5 hemligheter', s => secretCount(s), 5, 'Nu kan de inte läsa din linje.'], ['prop', 'h', 'Propellerkeps', 'Samla 25 olika discar', s => nDiscs(s), 25, 'Ger mer glid. Känns det som.'], ['viking', 'h', 'Vikingahjälm', 'Vinn 20 dueller', s => s.wins, 20, 'Hornen är historiskt fel men taktiskt rätt.'], ['krona', 'h', 'Kungakrona', 'Gå på −5 på alla tio banor', s => recCount(s), 10, 'Kung över tio banor. Gäller inte i skogen.'],
    ['badrock', 't', 'Badrock', 'Var borta i 8 timmar', s => Math.floor(s.longOff / 3600), 8, 'Laget jobbade. Du låg kvar.'], ['lus', 't', 'Lusekofta', 'Nå en svit på 100', s => s.bestStreak, 100, 'Hundra maskor i rad utan att tappa en enda.'], ['hawaii', 't', 'Hawaiiskjorta', 'Klara alla uppdrag 5 olika dagar', s => s.questDays, 5, 'Allt på listan är gjort. Nu är det semester.'], ['smoking', 't', 'Smoking', 'Ha 100 pokaler', s => s.pok, 100, 'Prisutdelningen drog ut på tiden.'],
    ['kalsong', 'b', 'Kalsonger', 'Slå åtta slag på ett hål', s => s.worst, 8, 'Byxorna åkte ner någonstans runt sjätte slaget.'], ['kilt', 'b', 'Kilt', 'Slå en kompis i en runda', s => s.chalW, 1, 'Fri rörlighet i höften.'],
    ['stovel', 's', 'Gummistövlar', 'Kasta OB 10 gånger i rundor', s => s.obs, 10, 'Du hittar i vattnet nu.'], ['toffla', 's', 'Kanintofflor', 'Spela mellan midnatt och fem', (s, d) => d.getHours() < 5 && s.taps >= 10 ? 1 : 0, 1, 'Schh. De andra sover.'], ['guld', 's', 'Guldskor', 'Sätt en ace i en runda', s => s.races, 1, 'Du behöver inte gå och hämta den. Men du går gärna.'],
    ['sol', 'x', 'Solglasögon', 'Nå en svit på 30', s => s.bestStreak, 30, 'Framtiden är ljus.'], ['medalj', 'x', 'Guldmedalj', 'Samla 15 stjärnor', s => starSum(s), 15, 'Skramlar i nedsvinget.'], ['monokel', 'x', 'Monokel', 'Tjäna 1 biljard kedjor', s => s.total, 1e15, 'Åh, en birdie. Så trevligt.'], ['cape', 'x', 'Cape', 'Hoppa till andra sidan', s => s.side, 1, 'Den fladdrar även i vakuum.'], ['lur', 'x', 'Hörlurar', 'Spela i 24 timmar', s => s.time / 3600, 24, 'Samma låt sedan hål ett.'],
    ['skarm', 'h', 'Solskärm', 'Gå en runda utan bogey', s => s.clean, 1, 'Håller solen borta från scorekortet.'], ['ledare', 't', 'Gul ledartröja', 'Vinn en tävling på 18 hål', s => s.tw, 1, 'De andra ser bara ryggen.'], ['kavaj', 't', 'Grön kavaj', 'Ta tio guld på banorna', s => golds(s), 10, 'Lite stor över axlarna. Det är segern också.'],
    ['rutor', 'b', 'Golfbyxor', 'Spela 5 rundor på 18 hål', s => s.r18n, 5, 'Fel sport, rätt byxor.'], ['spik', 's', 'Golfskor', 'Gör 5 birdies i rad', s => s.hot, 5, 'Klapprar på asfalten. Det är hela poängen.'], ['mugg', 'x', 'Kaffemugg', 'Fika tre gånger', s => s.fikor, 3, 'Påtår vid hål tolv.'],
    ['cylinder', 'h', 'Cylinderhatt', 'Slå Patrik i en match', s => motW(s, 'patrik'), 1, 'Lyft på den när någon sätter en lång putt.'], ['arm', 'x', 'Forehandärm', 'Slå Robin i en match', s => motW(s, 'robin'), 1, 'Håller armen varm mellan kasten.'], ['huv', 't', 'Huvtröja', 'Slå Jonssonsdiscgolf i en match', s => motW(s, 'jonssons'), 1, 'Luvan upp när det blåser, luvan ner när du siktar.'],
    ['kamo', 'b', 'Kamobyxor', 'Slå Tobias i en match', s => motW(s, 'tobias'), 1, 'Bra när du letar disc. Sämre när någon letar dig.'], ['mantel', 'x', 'Bossmantel', 'Slå Sebbe i en match', s => motW(s, 'sebbe'), 1, 'Den som slår sista bossen ärver manteln.'],
    ['lager', 'h', 'Lagerkrans', 'Vinn miniturneringen', s => s.turw, 1, 'Grönt, guld och lite kliande.'], ['mastar', 't', 'Mästartröja', 'Vinn miniturneringen tre gånger', s => s.turw, 3, 'Stjärnan på bröstet är du.'],
    ['glas', 'x', 'Runda glasögon', 'Slå Dady i en match', s => motW(s, 'dady'), 1, 'Nu ser du korgen. Linjen får du hitta själv.'], ['ess', 'x', 'Kortlek', 'Slå Hoch i en match', s => motW(s, 'hoch'), 1, 'Tre äss i bakfickan. Det fjärde ligger kvar på hål sju.'], ['linne', 't', 'Linne', 'Slå Discking i en match', s => motW(s, 'discking'), 1, 'Ärmarna gav upp först.'],
    ['krontr', 't', 'Krontröja', 'Slå Theo i en match', s => motW(s, 'theo'), 1, 'Kronan är tryckt. Den riktiga får man vänta på.'],
    ['ledar', 't', 'Ledartröja', 'Vinn Gängligan', s => s.ligw, 1, 'Gul, så att alla ser vem de ska jaga.'],
    ['korghatt', 'h', 'Korghatt', 'Vinn Puttkungen tre gånger', s => s.puw, 3, 'Alla siktar på dig nu.'],
    ['vast', 't', 'Jeansväst', 'Slå Lars i en match', s => motW(s, 'lars'), 1, 'Luktar som Lars. Den går inte att vädra.'], ['burk', 'x', 'Energidryck', 'Slå Tommy i en match', s => motW(s, 'tommy'), 1, 'I vänster hand. Discen håller du i den andra.'],
    ['mattband', 'x', 'Måttband', 'Sätt PB med 10 olika discar på öppna fältet', s => Object.keys(s.fpb).length, 10, 'Om någon tvivlar.'],
    ['dino', 't', 'Dinotröja', 'Spela en match mot Liam', s => motM(s, 'liam'), 1, 'Taggar på ryggen. Liam valde, och Liam har alltid rätt om dinosaurier.'],
    ['pilsner', 't', 'Pilsnertröja', 'Ta tre stjärnor mot Bergman', s => s.stars[10] || 0, 3, 'Skummet sitter där det ska. Till skillnad från i verkligheten.'], ['dart', 't', 'Dartskjorta', 'Ta tre stjärnor mot Fredde', s => s.stars[11] || 0, 3, 'Med lågor. Bullseye sitter på bröstet.'],
    ['ax', 'h', 'Axkeps', 'Ta tre stjärnor mot Mullvaden', s => s.stars[12] || 0, 3, 'Ett ax på framsidan. Det gror inte, men man kan hoppas.'],
    ['godis', 't', 'Godiströja', 'Spela en match mot William', s => motM(s, 'william'), 1, 'Strösslet är tryckt. William har kollat, flera gånger.'],
    ['fotboll', 't', 'Matchtröja', 'Spela en match mot Wiggo', s => motM(s, 'wiggo'), 1, 'Nummer tio. Frågar du Wiggo är det nummer ett.'],
  ].map(([id, slot, name, how, have, goal, text, tier], i) => ({ id, i, slot, name, how, have, goal, text, tier: tier || (how ? .5 : 0), shop: tier ? tier - 1 : -1 }));
  const CLOTH = Object.fromEntries(CLOTHES.map(p => [p.id, p])), BARE = { h: '', t: 't0', b: 'b0', s: 's0', x: '' };
  const owns = (s, id) => !!s.own[id] || CLOTH[id].tier === 0, nOwn = s => Object.keys(s.own).length, extras = s => CLOTHES.filter(p => p.tier === .5 && s.own[p.id]).length;
  const topTier = (s, k) => { for (let i = 6; i; i--) if (s.own[k + i]) return i; return 0; }, cloth = (s, k) => { const i = topTier(s, k); return i ? PART[k].pct[i - 1] / 100 : 0; };
  const wornSet = s => { const a = s.fit && CLOTH[s.fit.h]; return a && a.shop >= 0 && PARTS.every(k => CLOTH[s.fit[k]] && CLOTH[s.fit[k]].shop === a.shop) ? a.shop : -1; }; // vilken hel stass man har på sig, annars −1
  const setHave = (s, b) => PARTS.filter(k => s.own[k + (b + 1)]).length;
  const wearIt = (s, id) => { const p = CLOTH[id]; if (!p || !owns(s, id)) return false; s.fit[p.slot] = s.fit[p.slot] === id ? BARE[p.slot] : id; s.pin[p.slot] = 1; s.steps++; return true; }; // en gång till tar av plagget
  const wearSet = (s, b) => { if (setHave(s, b) < 5) return false; for (const k of PARTS) { s.fit[k] = k + (b + 1); s.pin[k] = 1; } s.steps++; return true; };
  const checkFit = (s, now = new Date()) => { // delar ut plagg. Den som inte har klätt sig själv får finare kläder på sig direkt
    const got = []; for (const p of CLOTHES) { if (owns(s, p.id) || !(p.have(s, now) >= p.goal)) continue; s.own[p.id] = 1; got.push(p); const cur = CLOTH[s.fit[p.slot]]; if (!s.pin[p.slot] && p.tier > (cur ? cur.tier : -1)) s.fit[p.slot] = p.id; }
    if (s.q.day && !(s.q.dress >= 0)) s.q.dress = dressFor(s, s.q.day); return got;
  };
  // Dagens dresskod: minst två plagg från dagens märke ger lite extra. Väljs bland märken man har två plagg från
  const dressFor = (s, day) => { const a = SHOPS.map((_, i) => i).filter(i => setHave(s, i) >= 2); if (!a.length) return -1; let h = 5; for (const ch of day) h = (h * 37 + ch.charCodeAt(0)) % 2147483647; return a[h % a.length]; };
  const wornFrom = (s, b) => PARTS.filter(k => CLOTH[s.fit[k]] && CLOTH[s.fit[k]].shop === b).length, dressed = s => s.q.dress >= 0 && wornFrom(s, s.q.dress) >= 2;
  const wearDress = s => { const b = s.q.dress; if (!(b >= 0)) return false; for (const k of ['t', 'h', 'x', 'b', 's']) if (wornFrom(s, b) < 2 && s.own[k + (b + 1)]) { s.fit[k] = k + (b + 1); s.pin[k] = 1; } s.steps++; return dressed(s); };
  const wearRandom = s => { for (const k of PARTS) { const a = CLOTHES.filter(p => p.slot === k && owns(s, p.id)); s.fit[k] = a.length ? a[Math.floor(Math.random() * a.length)].id : BARE[k]; s.pin[k] = 1; } s.steps++; };
  const nearest = (s, n, now = new Date()) => CLOTHES.filter(p => !owns(s, p.id) && (p.tier < 1 || p.tier === topTier(s, p.slot) + 1)).map(p => ({ p, q: Math.min(.999, p.have(s, now) / p.goal) })).filter(x => x.q > 0).sort((a, b) => b.q - a.q).slice(0, n).map(x => x.p);
  const TITLES = [[0, 'Nybörjare'], [8, 'Motionär'], [20, 'Klubbspelare'], [35, 'Distriktsmästare'], [52, 'Elitspelare'], [72, 'Proffs'], [92, 'Legend']];
  const newTitle = s => { const k = titleOf(level(s)), old = s.rank; if (k <= old) return 0; s.rank = k; if (k > old + 1) return 0; s.pots += 2 * k; return k; }; // en ny titel ger färgburkar. Flera steg på en gång är en gammal sparning, och den får sin titel utan fanfar
  const level = s => nOwn(s) + Object.keys(s.badges).length, titleOf = n => TITLES.reduce((a, x, i) => n >= x[0] ? i : a, 0);
  const lookOf = s => ({ ...s.me, fit: { ...s.fit } });

  // ---------- Dueller: en motståndare per bana, tre stjärnor var ----------
  const RIVALS = [
    { name: 'Farmor Gull', quirk: '', knep: 'Inget knep. Hon är bara bra.', hej: 'Hon virkar mellan kasten.' },
    { name: 'Kott-Kenta', quirk: 'tree', knep: 'Granstammar skymmer delar av mätaren.', hej: 'Han har aldrig missat ett träd.' },
    { name: 'Skeppar Sonja', quirk: 'wave', knep: 'Det gula fältet gungar som en båt.', hej: 'Hon läser vågor som andra läser tidningen.' },
    { name: 'Trollet Tryggve', quirk: 'shrink', knep: 'Det gula krymper medan du väntar.', hej: 'Han är 900 år och har ändå bråttom.' },
    { name: 'Is-Inga', quirk: 'ice', knep: 'Discen glider: snabb i mitten, långsam vid kanterna.', hej: 'Hon kastar utan vantar.' },
    { name: 'Flygledar-Folke', quirk: 'gust', knep: 'Jetströmmen ändrar farten hela tiden.', hej: 'Han ger dig klartecken. Motvilligt.' },
    { name: 'Kapten Krater', quirk: 'moon', knep: 'Allt går långsamt, men fältet är pyttelitet.', hej: 'Han har väntat här sedan 1972.' },
    { name: 'Rost-Robert', quirk: 'dust', knep: 'Sandstormen gömmer mätaren då och då.', hej: 'Han gnisslar när han siktar.' },
    { name: 'Ringmästar Rut', quirk: 'jump', knep: 'Fältet hoppar till en ny plats när du minst anar det.', hej: 'Hon har en hel cirkus runt planeten.' },
    { name: 'Din spegelbild', quirk: 'gravity', knep: 'Mitten drar i discen, och motståndaren kastar precis så bra som du brukar göra.', hej: 'Du känner igen kepsen.' },
    // Kompisarna. bana: var scenen ligger, plats: vad det heter hos dem, fran: hur långt man ska ha nått
    { name: 'Bergman', quirk: 'skal', bana: 2, plats: 'Vid tunnan', fran: 0, knep: 'Varje gång du sätter en bjuder Bergman på öl. Allt blir suddigare och suddigare.', hej: 'Backslicket är spretigt och tunnan är full.' },
    { name: 'Fredde', quirk: 'pil', bana: 0, plats: 'Under solpanelen', fran: 10, knep: 'Mätaren går på solceller: snabbt i sol, långsamt i moln. Det röda i mitten är bullseye och ger 5 poäng.', hej: 'En Guinness i ena handen och en disc i den andra.' },
    { name: 'Mullvaden', quirk: 'mull', bana: 1, plats: 'Ute på åkern', fran: 20, knep: 'Det gula gräver ner sig och kommer upp någon annanstans. Ibland fantombromsar mätaren.', hej: 'Vetet är moget och bilen står på laddning.' },
  ], KOMPISAR = 10;
  const DUEL_THROWS = 5, PTS = { ob: 0, good: 1, perf: 3, ace: 5 };
  const starSum = s => sum(Object.values(s.stars));
  const rivalOpen = (s, k) => s.maxKast >= (k < KOMPISAR ? k * PER_LOC : RIVALS[k].fran);
  const OL = [0, .05, .1, .13, .08, 0, -.09, -.17, -.25, -.3]; // Bergmans träffsäkerhet efter antal öl. Som bäst kring tre
  const rivalThrow = (s, k, lvl, rnd = Math.random, ol = 0) => { // lvl 1..3
    if (k >= KOMPISAR) { const p = [.36, .54, .68][lvl - 1] + (k === 10 ? OL[Math.min(ol, 9)] : 0), x = rnd(); return x < p * (k === 11 ? [.16, .24, .32][lvl - 1] : .07) ? 'ace' : x < p ? 'perf' : x < p + (1 - p) * .78 ? 'good' : 'ob'; }
    let p = [.34, .54, .7][lvl - 1] + k * .012; if (k === 9) p = Math.min(.9, Math.max(.45, s.perf / Math.max(1, s.taps))) + [-.14, 0, .07][lvl - 1];
    const x = rnd(); return x < p * .07 ? 'ace' : x < p ? 'perf' : x < p + (1 - p) * .78 ? 'good' : 'ob';
  };
  const duelZone = lvl => .15 * [.95, .8, .66][lvl - 1];
  const winDuel = (s, k, lvl) => { // ger stjärna första gången, annars en påse kedjor
    s.wins++; s.steps++; if ((s.stars[k] || 0) < lvl) { s.stars[k] = lvl; s.pots += lvl; return { star: true, pots: lvl }; }
    return { star: false, got: earn(s, Math.max(cps(s) * 60, tapBase(s) * 30)) };
  };

  // ---------- Rundor: 9 eller 18 hål. Samma frö ger samma hål för alla, och varje bana har sin egen karaktär ----------
  // p4, p5: hur ofta hålen är längre. l3, l4, l5: längd i meter. böj: hur ofta gatan svänger, hård: hur ofta den svänger skarpt. träd 0–3.
  // hin: hur ofta ett hinder ligger i vägen. ob: hindret kostar ett slag, annars blir nästa kast svårare. sl: uppför och nedför. g: hur långt discen flyger.
  const BANA = [
    { sub: 'De riktiga hålen i Skara. Nio hål är 1–9 eller 10–18.', p4: .15, p5: 0, l3: [44, 88], l4: [122, 160], böj: .45, hård: .15, träd: 1, hin: 0, vind: .5, stop: ['träden', 'I ett träd'] },
    { sub: 'Trång skog. Välj en disc som följer böjen, annars tar granarna den.', p4: .28, p5: 0, l3: [50, 96], l4: [124, 185], böj: .85, hård: .4, träd: 3, hin: 0, vind: .3, stop: ['träden', 'I en gran'] },
    { sub: 'Hav på vartannat hål, och vindpinade tallar i innerkurvan. Stanna före vattnet, eller bär över det.', stop: ['tallen', 'I en tall'], p4: .3, p5: 0, l3: [56, 104], l4: [128, 195], böj: .4, hård: .25, träd: 0, hin: .6, ob: 1, namn: ['vattnet', 'Plask'], vind: 1.1 },
    { sub: 'Uppför når discen kortare, nedför längre. Metrarna på discen räknar med det.', p4: .34, p5: 0, l3: [56, 106], l4: [128, 200], böj: .55, hård: .3, träd: 2, hin: .25, namn: ['stenskravlet', 'Stenskravel'], sl: .8, vind: .8, stop: ['klipporna', 'I ett klippblock'] },
    { sub: 'Isen ger discen tio meter glid. Landa strax före korgen.', p4: .34, p5: .05, l3: [60, 108], l4: [130, 205], l5: [235, 280], böj: .5, hård: .3, träd: 2, hin: 0, is: 1, vind: .6, stop: ['träden', 'I en snötyngd gran'] },
    { sub: 'Hård vind, luftballonger och luckor mellan molnen. Hamnar discen i en lucka är den borta.', stop: ['ballongen', 'I en ballong'], p4: .34, p5: .1, l3: [60, 110], l4: [130, 210], l5: [235, 285], böj: .5, hård: .3, träd: 0, hin: .5, ob: 1, namn: ['luckan', 'Rakt genom molnen'], vind: 1.6 },
    { sub: 'Låg tyngdkraft. Allt flyger halvannan gång så långt, och det finns ingen vind. Runda klipporna.', stop: ['klippan', 'I en månklippa'], p4: .38, p5: .12, l3: [60, 110], l4: [130, 212], l5: [235, 290], böj: .55, hård: .35, träd: 0, hin: .6, namn: ['kratern', 'I en krater'], g: 1.5, vind: 0 },
    { sub: 'Djup sand, och stormar som gömmer siktet.', p4: .38, p5: .14, l3: [62, 112], l4: [130, 215], l5: [236, 292], böj: .6, hård: .35, träd: 1, hin: .55, namn: ['sanden', 'I sanden'], sl: .3, knep: ['dust', .3], vind: .9, stop: ['stenarna', 'I en röd sten'] },
    { sub: 'Långa hål med hopp mellan ringarna.', p4: .4, p5: .2, l3: [64, 114], l4: [132, 218], l5: [238, 298], böj: .75, hård: .45, träd: 1, hin: .6, ob: 1, namn: ['glipan', 'Mellan ringarna'], g: 1.25, vind: .4, stop: ['isblocken', 'I ett isblock'] },
    { sub: 'Allt på en gång, och ett svart hål som är hungrigt.', p4: .4, p5: .22, l3: [66, 116], l4: [132, 220], l5: [240, 300], böj: .8, hård: .5, träd: 2, hin: .55, ob: 1, namn: ['det svarta hålet', 'Uppslukad'], sl: .4, g: 1.25, vind: .7, stop: ['asteroiderna', 'I en asteroid'] },
  ];
  // Knepen på signaturhålen, så som de känns i en runda
  const KNEP = { tree: 'Granstammar skymmer delar av siktet.', wave: 'Siktet gungar som en båt.', shrink: 'Det gula krymper medan du väntar.', ice: 'Siktet svajar fortare och fortare.', gust: 'Vindbyar rycker i siktet.', moon: 'Allt går långsamt, men det gula är litet.', dust: 'Sandstormen gömmer siktet då och då.', jump: 'Siktet hoppar när du minst anar det.', gravity: 'Siktet dras ut mot sidorna och rusar genom mitten.' };
  // Världstouren, se banor.js. R.vt är banan och R.dl vilka hål: 0 alla, 1 de första nio, 2 de sista nio. R.k är terrängen den ritas med
  // s.vr[bana + del]: bästa resultatet mot par, s.vh[bana]: bästa slagen på vart och ett av de arton hålen (0: inte spelat), s.vm[bana]: medaljen på alla arton
  const holesOf = x => x.vk ? Vecka.hal(x.vk) : x.eb ? egHal(x) : x.vt ? Varld.hal(x.vt, x.dl, x.seed) : roundHoles(x.seed, x.k, x.n, x.v), vtOpen = (s, id) => s.maxKast >= Varld.ID[id].krav * PER_LOC, vtSpel = (s, id) => (s.vh[id] || []).filter(Boolean).length, vtStamp = (s, id) => vtSpel(s, id) === 18, vtStamps = s => Object.keys(s.vh).filter(id => vtStamp(s, id)).length, vtMed = (s, id) => s.vm[id] || 0, vtMedSum = s => sum(Object.values(s.vm)), VTX = [.05, .02], VTPOTS = [5, 3, 5, 8, 12]; // VTX: allt ger mer per stämpel och per medalj. VTPOTS: färgburkar för stämpeln och medaljerna
  const HOLES = 9, slump = n => { let h = n % 2147483646 + 1; const f = () => (h = h * 16807 % 2147483647) / 2147483647; f(); f(); return f; };
  // Hålen i utmaningar från äldre versioner: bara par, längd och vind
  const oldHoles = (seed, k) => { const f = slump(seed); return Array.from({ length: HOLES }, (_, i) => { const par = f() < .3 ? 4 : 3, l = f(), w = f(), d = f(); return { i, par, len: Math.round(par === 4 ? 130 + l * 95 : 52 + l * 62), wind: k === 6 ? 0 : Math.round(w * w * 9), dir: d < .5 ? -1 : 1, base: Array.from({ length: 10 }, () => .22 + f() * .56), b: [0, 0], up: 0, tr: 0, g: 1, haz: [], q: '' }; }); };
  // Rundans version, R.v: 1 de allra äldsta, 2 slumpade hål, 3 det riktiga Uddetorp. En pausad runda eller en utmaning med de gamla hålen går att spela klart, men ger varken rekord eller medalj
  const nyV = k => k ? 2 : 3, gamla = R => !R.vt && !R.vk && !R.k && R.v !== 3, ritad = R => R.vk ? Vecka.ritad(R.vk) : R.eb ? Egen.bana(R.eb) : R.vt ? Varld.ID[R.vt] : R.v === 3 && !R.k ? Varld.UDDE : null; // ritad: banan när hålen är riktiga, annars null
  const roundHoles = (seed, k, n = HOLES, v = nyV(k)) => {
    if (v === 1) return oldHoles(seed, k); if (v === 3 && !k) return Varld.udde(seed, n); const T = BANA[k], f = slump(seed * 131 + k * 977 + n), g = T.g || 1, bend = () => { const a = f(), s = f() < .5 ? -1 : 1, x = f(); return a < T.böj ? s * (x < T.hård ? 2 : 1) : 0; };
    return Array.from({ length: n }, (_, i) => {
      const u = f(), par = u < T.p5 ? 5 : u < T.p5 + T.p4 ? 4 : 3, [lo, hi] = T['l' + par], raw = lo + f() * (hi - lo), sig = (i + 1) % 9 === 0, w = f(), d = f(), su = f(), sd = f(), h1 = f(), h2 = f(), h3 = f(), kn = f(), b = [bend(), bend()], haz = [];
      if (h1 < T.hin) { const a = par === 3 ? raw * (.68 + h2 * .12) : 74 + h2 * 22, z = par === 3 ? raw * (.9 + h3 * .03) : a + 13 + h3 * 9; haz.push({ a: Math.round(a * g), b: Math.round(z * g) }); }
      return { i, par, len: Math.round(raw * g), wind: Math.min(12, Math.round(w * w * 9 * T.vind)), dir: d < .5 ? -1 : 1, base: Array.from({ length: 10 }, () => .22 + f() * .56), b: par === 3 ? [b[0], 0] : b, up: su < (T.sl || 0) ? sd < .5 ? -1 : 1 : 0, tr: T.träd, g, is: T.is || 0, haz, sig, q: sig ? RIVALS[k].quirk : T.knep && kn < T.knep[1] ? T.knep[0] : '' };
    });
  };
  // Hur kastet går till finns i kast.js. Nivåer och färg på discarna påverkar inte rundor, så det blir rättvist mellan kompisar
  const reach = (d, w = 0) => Math.round((30 + 6 * d.fl[0] + 3.2 * d.fl[1] - 2.5 * d.fl[2] - d.fl[3] + (d.xl || 0)) * (1 + .013 * w)); // meter. w: medvind är plus, motvind minus
  const LOAN = { d: 'x0', f: 'x23', m: 'x6', p: 'x12' }; // klubbens lånediscar, för den som saknar en sort
  const LOAN2 = { d: 'x1', f: 'x24', m: 'x7', p: 'x13' }; // och en annan, om det är just den som har försvunnit
  const rackFor = (s, R) => SLOTS.flatMap(sl => { const x = borta(R), a = s.bag[sl].filter(id => id !== x); return a.length ? a : [(LOAN[sl] === x ? LOAN2 : LOAN)[sl]]; }).map(id => DISC[id]).sort((a, b) => reach(a) - reach(b));
  const holeOf = R => R.holes[R.h], pk = (R, id) => !!R.pk && R.pk.id === id;
  const roundRel = (card, holes) => card.reduce((a, x, i) => a + x - holes[i].par, 0), relTxt = n => n === undefined ? '' : n > 0 ? '+' + n : n < 0 ? '−' + -n : '±0';
  // Potten räknas i sekunder av lagets inkomst. Birdies i rad höjer den, signaturhålet ger dubbelt
  const PAY = (d, n) => n === 1 ? 400 : d <= -2 ? 90 : d === -1 ? 30 : d === 0 ? 10 : d === 1 ? 3 : 0, hotMul = n => 1 + .25 * Math.min(8, Math.max(0, n - 1)), payUnit = s => Math.max(cps(s), tapBase(s) * .7);
  const roundHole = (R, n) => { // bokför hålet: slag, svit och pott
    const h = holeOf(R), d = n - h.par; R.card[R.h] = n; R.hot = d < 0 ? (R.hot || 0) + 1 : 0; R.top = Math.max(R.top || 0, R.hot); if (h.sig && d < 0) R.sigs = (R.sigs || 0) + 1; if (d < 0 && R.fhu) R.fhb = (R.fhb || 0) + 1; const add = PAY(d, n) * hotMul(R.hot) * (h.sig ? 2 : 1) * (pk(R, 'banan') ? 1.5 : 1); R.pot = (R.pot || 0) + add; if (R.pk && R.pk.n && !--R.pk.n) R.pk = null; return { d, add };
  };
  // Fikapausen efter nio av arton hål: tre val, samma för alla som spelar samma hål
  const FIKA = [
    { id: 'kaffe', name: 'Kaffe', text: 'Siktet svajar långsammare i sex hål', n: 6 }, { id: 'bulle', name: 'Kanelbulle', text: 'Det gula och kedjorna blir 25 % bredare i sex hål', n: 6 }, { id: 'korv', name: 'Korv med bröd', text: 'Nästa kast som hamnar utanför får du göra om' },
    { id: 'choklad', name: 'Varm choklad', text: 'Vinden lägger sig på de nio sista hålen' }, { id: 'dricka', name: 'Energidryck', text: 'Discarna når 12 % längre på de nio sista' }, { id: 'banan', name: 'Banan', text: 'Potten växer 50 % snabbare på de nio sista' },
  ];
  const fikaOf = R => { const f = slump(R.seed * 17 + 5), a = FIKA.filter(x => (x.id !== 'choklad' || R.holes.slice(9).some(h => h.wind > 2)) && !(R.vk && x.id === 'banan')); return [0, 1, 2].map(() => a.splice(Math.floor(f() * a.length), 1)[0]); };
  const eatFika = (R, id) => { const x = FIKA.find(y => y.id === id); if (id === 'korv') R.mull = 1; else R.pk = { id, n: x.n || 0 }; };
  // Medspelarna: en i en match, fem av de elva på 18 hål och i miniturneringen. Ju bättre medaljer man har, desto vassare spelar de på 18 hål. Slagen räknas ut hål för hål av Rivaler
  const matesFor = (s, k, n, o, ms) => { const F = (lvl, ids) => Rivaler.ALLA.map((r, i) => Rivaler.mate(r.id, lvl, ms + i * 997)).filter(m => ids.includes(m.id)); return o.tur ? F(o.tur.lvl, o.tur.mot || o.tur.falt || Rivaler.GAMLA) : o.rv ? [Rivaler.mate(o.rv, o.lvl || Rivaler.level(s, o.rv), ms)] : o.eb ? F([1, 2, 2, 3][klass(s)], Rivaler.falt(ms)) : n === 18 ? F([1, 2, 2, 3, 4][Math.max(o.vt ? vtMed(s, o.vt) : medal(s, k, 18), klass(s))], o.falt || Rivaler.falt(ms)) : []; };
  // Ställningen efter n hål, med bästa placering först. base: resultatet med sig från en tidigare rond
  const standing = (R, n = R.card.length) => { const base = R.tur && R.tur.base || {}, go = (id, c) => ({ id, me: id === 'me', now: roundRel(c.slice(0, n), R.holes), rel: (base[id] || 0) + roundRel(c.slice(0, n), R.holes) }); return [...(R.se ? [] : [go('me', R.card)]), ...(R.mates || []).map(m => go(m.id, m.card))].sort((a, b) => a.rel - b.rel || b.me - a.me).map((x, i, a) => ({ ...x, pl: a.findIndex(y => y.rel === x.rel) + 1 })); };
  // Medaljer: brons, silver, guld och diamant på varje bana, för både 9 och 18 hål. Varje medalj ger allt +2 %
  const MEDAL = ['', 'Brons', 'Silver', 'Guld', 'Diamant'], GOAL = { 9: [0, -1, -3, -5, -8], 18: [0, -2, -6, -10, -15] }, PRIZE = { 9: [0, 2, 3, 4, 6], 18: [0, 3, 5, 8, 12] };
  const medal = (s, k, n) => (s['m' + n][k] || 0), medFor = (rel, n) => { let m = 0; for (let i = 1; i <= 4; i++) if (rel <= GOAL[n][i]) m = i; return m; }, medCount = s => sum(Object.values(s.m9)) + sum(Object.values(s.m18)), golds = s => [s.m9, s.m18].reduce((a, m) => a + Object.values(m).filter(x => x >= 3).length, 0);
  const medGive = (n, m) => { const p = [`${PRIZE[n][m]} färgburkar`]; if (n === 9 && m === 3 || n === 18 && m === 2) p.push('en disc'); if (m === 4) p.push('en sällsynt disc'); if (n === 18 && m === 3) p.push('banans mönster till färgverkstaden'); return p; };
  const STAMPS = [['stuga', 'Stugan'], ['gran', 'Toppar'], ['fyr', 'Fyren'], ['topp', 'Fjället'], ['sken', 'Norrsken'], ['ballong', 'Ballonger'], ['mane', 'Halvmåne'], ['dyner', 'Dyner'], ['ring', 'Ringarna'], ['hal', 'Svarta hålet']].map(([pat, name]) => ({ pat, name }));
  const stampOk = (s, k) => medal(s, k, 18) >= 3;
  const recBest = s => Math.min(...Object.values(s.rec), ...Object.values(s.r9), ...Object.values(s.r18)), recCount = s => LOCS.filter((_, k) => s.rec[k] <= -5 || s.r9[k] <= -5 || s.r18[k] <= -10 || medal(s, k, 9) > 2 || medal(s, k, 18) > 2).length, sigCount = s => Object.keys(s.sig).length;
  // Vinsterna: varje nivå man slår en motståndare på ger en disc ur dennes bag. s.vun[id]: så många man har fått. Är alla tre vunna ger varje ny vinst på nivå 3 ett exemplar till av den man har minst av
  const spelarOm = (s, id) => { const a = VINST(id), n = s.vun[id] || 0; return n < 3 ? a[n] : a.reduce((x, y) => (s.discs[y.id] || 0) < (s.discs[x.id] || 0) ? y : x); };
  const taVinst = (s, id) => { const out = [], a = VINST(id); while (a.length && (s.vun[id] || 0) < Math.min(3, (s.mot[id] || {}).n || 0)) { const d = a[s.vun[id] || 0]; s.vun[id] = d.niv; s.steps++; out.push(giveDisc(s, d)); } return out; };
  const taAlla = s => Object.keys(s.mot).flatMap(id => taVinst(s, id)); // för den som slog dem innan discarna gick att vinna
  // Acepotten: växer för varje spelat hål och går till den som sätter utkastet i en runda. [start, per hål, tak], i färgburkar
  const POTT = [10, 1 / 3, 99], aceVinst = s => { const n = s.ap; s.pots += n; s.ap = POTT[0]; s.apw++; s.steps++; return n; };
  const finishRound = (s, R) => {
    const n = R.holes.length, rel = roundRel(R.card, R.holes), eg = R.eb ? egRunda(s, R, rel) : null, vecka = R.vk ? Vecka.bokfor(s, R, rel) : null, tab = eg || vecka ? {} : R.vt ? s.vr : R.v === 1 ? s.rec : s['r' + n], kk = R.vt ? R.vt + R.dl : R.k, old = eg ? eg.old : vecka ? vecka.old : tab[kk], record = eg ? eg.record : vecka ? vecka.battre : !gamla(R) && (old === undefined || rel < old), won = [], discs = []; let resa = null; if (record) tab[kk] = rel; s.rounds++; s.steps++; s.mix = Math.max(s.mix, Object.keys(R.used || {}).length);
    R.card.forEach((x, i) => { if (x < R.holes[i].par) s.birds++; if (x === 1) s.races++; if (x > s.worst) s.worst = x; if (R.holes[i].sig && !R.vt && !R.vk && x < R.holes[i].par) s.sig[R.k] = 1; }); s.obs += R.obs || 0; s.hot = Math.max(s.hot, R.top || 0); s.fhn += R.fhn || 0; s.fhb += R.fhb || 0; s.rents += R.rents || 0; if (n === 18) s.r18n++; if (R.v !== 1 && n >= 9 && R.card.every((x, i) => x <= R.holes[i].par)) s.clean++;
    if (R.foe) { s.chal++; if (rel < roundRel(R.foe.card, R.holes)) s.chalW++; } let pots = 0; const day = dayKey(); if (s.roundDay !== day) { s.roundDay = day; pots = 2; }
    const place = R.mates && R.mates.length && !R.rv ? standing(R, n).find(x => x.me).pl : 0, win = place === 1 && !R.tur; if (win && n >= 9) s.tw++;
    let match = null; if (R.rv && !R.tur && R.mates[0]) { const m = R.mates[0], his = roundRel(m.card, R.holes), x = s.mot[m.id] = { w: 0, l: 0, n: 0, ...s.mot[m.id] }, w = rel < his, up = w && m.lvl > x.n; match = { id: m.id, lvl: m.lvl, me: rel, his, win: w, tie: rel === his, first: w && !x.w, up }; if (w) x.w++; else if (rel > his) x.l++; else x.t = (x.t || 0) + 1; if (up) { x.n = Math.min(3, m.lvl); pots += 2 + m.lvl; } match.pots = up ? 2 + m.lvl : 0; match.pris = up ? taVinst(s, m.id).pop() || null : w && x.n > 2 && m.lvl > 2 ? giveDisc(s, spelarOm(s, m.id)) : null; }
    if (eg) { if (record && !R.en) pots += 1; } else if (vecka) { pots += vecka.pots; } else if (R.vt) { // stämpeln när alla arton hålen är spelade, medaljen bara när de spelas i samma runda
      const id = R.vt, had = vtStamp(s, id), a = s.vh[id] ? [...s.vh[id]] : Array(18).fill(0), battre = []; R.card.forEach((x, i) => { const j = R.holes[i].i; if (!a[j] || x < a[j]) { if (a[j]) battre.push(j + 1); a[j] = x; } }); s.vh[id] = a; resa = { stamp: !had && vtStamp(s, id), battre, kvar: 18 - vtSpel(s, id), pots: 0, disc: null }; if (resa.stamp) { resa.pots = VTPOTS[0]; s.pots += VTPOTS[0]; resa.disc = giveDisc(s, rollDisc(s)); }
      if (!R.dl) { const m0 = vtMed(s, id); for (let m = m0 + 1; m <= 4 && rel <= Varld.ID[id].mal[m - 1]; m++) { won.push(m); pots += VTPOTS[m]; const rar = m === 4 ? 2 : m === 2 ? 1 : 0; if (rar) { const a = VANL.filter(d => d.rar >= rar && (d.rar < 3 || Math.random() < .3)); discs.push(giveDisc(s, a[Math.floor(Math.random() * a.length)])); } } if (won.length) s.vm[id] = won[won.length - 1]; }
    } else if (R.v !== 1 && !gamla(R)) { const had = medal(s, R.k, n), now = medFor(rel, n); for (let m = had + 1; m <= now; m++) { won.push(m); pots += PRIZE[n][m]; const rar = m === 4 ? 2 : (n === 9 ? m === 3 : m === 2) ? 1 : 0; if (rar) { const a = VANL.filter(d => d.rar >= rar && (d.rar < 3 || Math.random() < .3)); discs.push(giveDisc(s, a[Math.floor(Math.random() * a.length)])); } } if (now > had) s['m' + n][R.k] = now; }
    s.pots += pots; s.rund = {}; s.ap = Math.min(POTT[2], s.ap + Math.round(n * POTT[1])); const sec = ((R.pot || 0) + (R.v === 1 ? 90 : 0)) * (win || match && match.win ? 1.5 : 1); return { rel, record, old, pots, won, discs, place, win, match, resa, vecka, stamp: n === 18 && won.includes(3), sec, got: earn(s, payUnit(s) * Math.max(10, sec)) };
  };
  // ---------- Mötena med proffsen ----------
  // På Världstouren kan man träffa ett proffs mellan två hål: ett per bana och högst en gång per runda. Första rundan på banan händer det alltid, sedan ungefär var fjärde.
  // Här bokförs vad som händer. Vad de säger och hur det ser ut finns i proffs.js.
  // R.pro: { id, h: hålet man är på väg till, st: 0 mötet väntar, 1 Anttila har sprungit med en disc, 2 klart, d: discen han har, b: kraften från Barela, l: de lugna händerna från Salonen }. Den följer med när rundan pausas och försvinner med rundan
  // Discen som Anttila tar ligger kvar i sparningen hela tiden. Den räknas bara bort så länge R.pro säger att han har den, så den kan aldrig försvinna på riktigt
  // s.pro[id]: { n: antal möten, b: 1 när kraften, discen eller leendet är givet, sg: discarna han har signerat }
  const PRO = { barela: 'maple', anttila: 'krokhol', wysocki: 'brewster', salonen: 'alevita' }, PROKRAFT = 1.05, PROLUGN = .85, PRODISC = DISCS.find(d => d.pro), PROCHANS = .25;
  const proAv = (s, id) => s.pro[id] || (s.pro[id] = { n: 0 }), proN = (s, id) => (s.pro[id] || {}).n || 0, borta = R => R && R.pro && R.pro.st === 1 ? R.pro.d : '', egnaDiscar = (s, R) => rackFor(s, R).filter(d => s.discs[d.id]);
  const nyttMote = (s, R, rnd = Math.random) => { const id = Object.keys(PRO).find(k => PRO[k] === R.vt); if (!id || R.foe || R.tur || R.rv || proN(s, id) && rnd() >= PROCHANS) return null; return { id, h: 1 + Math.floor(rnd() * (R.holes.length - ({ anttila: 3, salonen: 5 }[id] || 1))), st: 0 }; }; // Anttila kommer så tidigt att man hinner sakna discen, och Salonen så att man hinner ha nytta av leendet
  const proOk = x => { const p = x && x.pro; return p && x.vt && PRO[p.id] === x.vt && p.h >= 1 && p.h < x.n && [0, 1, 2].includes(p.st) && (p.st !== 1 || p.id === 'anttila' && DISC[p.d]) ? { id: p.id, h: p.h, st: p.st, ...(DISC[p.d] ? { d: p.d } : 0), ...(p.b ? { b: PROKRAFT } : 0), ...(p.l ? { l: PROLUGN } : 0) } : null; };
  const proKlar = (s, R) => { if (R.pro.st) return false; R.pro.st = 2; proAv(s, R.pro.id).n++; s.steps++; return true; };
  const proKraft = (s, R) => { if (!proKlar(s, R) || proAv(s, 'barela').b) return false; s.pro.barela.b = 1; R.pro.b = PROKRAFT; return true; }; // en enda gång
  const proLe = (s, R) => { if (!proKlar(s, R) || proAv(s, 'salonen').b) return false; s.pro.salonen.b = 1; R.pro.l = PROLUGN; return true; }; // en enda gång
  const proTar = (s, R, id) => { if (!proKlar(s, R)) return false; R.pro.st = 1; R.pro.d = id; return true; };
  const signerad = (s, id) => !!((s.pro.anttila || {}).sg || {})[id], proSkriver = (s, id) => { const a = proAv(s, 'anttila'); a.sg = { ...a.sg, [id]: 1 }; s.steps++; };
  const proLamnar = (s, R) => { const id = borta(R); if (!id) return ''; R.pro.st = 2; proSkriver(s, id); return id; };
  const proDisc = (s, R) => { if (!proKlar(s, R) || proAv(s, 'wysocki').b) return null; s.pro.wysocki.b = 1; return s.discs[PRODISC.id] ? null : giveDisc(s, PRODISC); }; // en enda gång
  const allaDiscar = s => DISCS.filter(d => !d.pro || s.discs[d.id]).length; // de räknas först när man har dem
  const NYDISC = DISCS.find(d => d.nyar), nyarLang = k => k.disc === NYDISC.id && k.m > 156, taNyar = s => { if (s.discs[NYDISC.id]) return false; giveDisc(s, NYDISC); if (!inBag(s, NYDISC.id)) bagPut(s, NYDISC.id, [...s.bag.d].sort((a, b) => discPct(s, a) - discPct(s, b) || reach(DISC[a]) - reach(DISC[b]))[0]); s.hand = NYDISC.id; s.steps++; return true; }; // läggs i bagen och i handen direkt, i stället för den sämsta drivern om det är fullt
  // En runda går att pausa och fortsätta en annan gång, även mitt på ett hål. e: 8 är kastet från version 8, äldre sparade rundor börjar om på hålet de stod på
  const STA = Array(12).fill(0); // rundans statistik: utslag på gatan, utslag, puttar inom 10 m satta, puttar inom 10 m, satta från 10–20 m, försök därifrån, längsta satta i meter, släpp i det gula, alla släpp, för tidiga, för sena, tog i träd
  const SIKT = [{ namn: 'Lugn', x: .82 }, { namn: 'Normal', x: 1 }, { namn: 'Snabb', x: 1.24 }]; // siktets fart, som spelaren väljer själv
  const packRun = R => ({ e: 8, v: R.v, k: R.k, n: R.holes.length, seed: R.seed, h: R.h, card: [...R.card], st: R.strokes, sn: R.n, lie: R.lie, left: R.left, pos: [...R.pos], ruff: R.ruff || 0, pot: R.pot || 0, hot: R.hot || 0, top: R.top || 0, pk: R.pk || null, mull: R.mull || 0, used: { ...R.used }, obs: R.obs || 0, sigs: R.sigs || 0, foe: R.foe || null, ate: R.ate || 0, fhn: R.fhn || 0, fhb: R.fhb || 0, fhu: R.fhu || 0, rents: R.rents || 0, sta: [...R.sta], ap: R.ap || 0, ...(R.vt ? { vt: R.vt, dl: R.dl } : 0), ...(R.eb ? { eb: R.eb, en: R.en || '' } : 0), ...(R.vk ? { vk: R.vk, vn: R.vn || 0, sp: R.sp, sd: [...R.sd], ...(R.vb ? { vb: [...R.vb] } : 0) } : 0), ...(R.pro ? { pro: { ...R.pro } } : 0), rv: R.rv || '', tur: R.tur || null, ms: R.ms, mates: R.mates.map(m => ({ id: m.id, lvl: m.lvl, seed: m.seed, card: [...m.card], ...(m.f ? { f: [...m.f] } : 0), ...(m.vk ? { vk: m.vk } : 0) })) });
  const egOk = x => { const b = x.eb; return x.vt === 'egen' && !!b && typeof b === 'object' && typeof b.namn === 'string' && !!Egen.LAGE[b.lage] && !!Egen.TID[b.tid] && Array.isArray(b.h) && b.h.length === 18 && b.h.every(h => h === null || Egen.okHal(h)) && b.h.filter(Boolean).length === x.n; };
  const runOk = x => !!x && x.v >= 1 && x.k >= 0 && x.k < 10 && (x.eb ? egOk(x) : x.n === 9 || x.n === 18 || x.n === 1 && !!x.tur) && (!x.vt || x.eb || !!Varld.ID[x.vt] && [0, 1, 2].includes(x.dl) && x.n === (x.dl ? 9 : 18)) && x.seed > 0 && x.h >= 0 && x.h < x.n && Array.isArray(x.card) && x.card.length === x.h && x.card.every(y => y >= 1 && y <= 12) && (x.e !== 8 || Array.isArray(x.pos) && x.pos.length === 2 && x.pos.every(isFinite) && Array.isArray(x.mates)) && (x.vk === undefined || Vecka.runOk(x));
  const openRun = (x, s) => {
    const R = { v: x.v, k: x.k, ...(x.vt ? { vt: x.vt, dl: x.dl } : 0), ...(x.eb ? { eb: x.eb, en: x.en || '' } : 0), ...(x.vk ? { vk: x.vk, vn: x.vn || 0, sp: Array.isArray(x.sp) ? x.sp : [], sd: Array.isArray(x.sd) ? x.sd : [], ...(x.vb ? { vb: [...x.vb] } : 0) } : 0), pro: proOk(x), seed: x.seed, holes: holesOf(x), h: x.h, card: [...x.card], strokes: 0, n: 0, lie: 'tee', left: 0, pos: [0, 0], ruff: 0, pot: x.pot, hot: x.hot, top: x.top, pk: x.pk, mull: x.mull, used: { ...x.used }, obs: x.obs || 0, sigs: x.sigs || 0, foe: x.foe || null, ate: x.ate || 0, fhn: x.fhn || 0, fhb: x.fhb || 0, fhu: 0, rents: x.rents || 0, sta: STA.map((_, i) => +(x.sta || [])[i] || 0), ap: +x.ap || 0, rv: x.rv || '', tur: x.tur || null, ms: x.ms || x.seed, mates: [] };
    if (pk(R, 'choklad')) for (let i = R.h; i < R.holes.length; i++) R.holes[i].wind = 0; if (x.e === 8) Object.assign(R, { strokes: x.st, n: x.sn, lie: x.lie, left: x.left, pos: [...x.pos], ruff: x.ruff, fhu: x.fhu, mates: x.mates.map(m => ({ ...m, card: [...m.card] })) }); else if (x.n === 18 && !x.foe && x.v !== 1) { R.mates = matesFor(s, x.k, 18, {}, R.ms); for (const m of R.mates) for (let i = 0; i < R.h; i++) m.card.push(Rivaler.play(R, m, i).n); } if (x.e !== 8) Kast.tee(R); return R; };
  const klass = s => { const n = medCount(s); return n >= 36 ? 3 : n >= 16 ? 2 : n >= 6 ? 1 : 0; }; // startfältet blir vassare ju fler medaljer man har
  const newRun = (s, k, n, seed, foe, v, o = {}) => { v = v || (o.vt ? 2 : nyV(k)); const ms = o.tur && o.tur.ms || 1 + Math.floor(Math.random() * 1e6), R = { v, k, ...(o.vt ? { vt: o.vt, dl: o.dl || 0 } : 0), ...(o.eb ? { eb: o.eb, en: o.en || '' } : 0), ...(o.vk ? { vk: o.vk, vn: o.vn || 0, sp: [], sd: [], ...(o.vb ? { vb: [...o.vb] } : 0) } : 0), seed, holes: holesOf({ vk: o.vk, vt: o.vt, dl: o.dl || 0, eb: o.eb, seed, k, n, v }), h: 0, card: [], pot: 0, hot: 0, top: 0, used: {}, foe: foe || null, strokes: 0, n: 0, pos: [0, 0], ruff: 0, lie: 'tee', left: 0, rents: 0, sta: [...STA], rv: foe || o.tur ? '' : o.rv || '', tur: o.tur || null, ms, mates: o.vk ? o.mates || [] : foe || v === 1 ? [] : matesFor(s, k, n, o, ms) }; if (o.tur && o.tur.fika) eatFika(R, o.tur.fika); R.pro = nyttMote(s, R); return R; }; // fikat mellan turneringens ronder gäller från första hålet
  // Koder som skickas i en chatt: BK- är en runda (version, bana och antal hål, frö, slagtal, namn), BD- är en disc (version, disc, löpnummer, namn). Sist en kontrollsiffra.
  const B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', chk = a => a.reduce((x, y) => (x * 31 + y) % 251, 7), nameBytes = n => [...new TextEncoder().encode(String(n).slice(0, 12))], bytesName = b => new TextDecoder().decode(new Uint8Array(b)).trim() || 'Din kompis';
  const enc = (tag, b) => { b = [...b, chk(b)]; let o = '', v = 0, k = 0; for (const x of b) { v = v << 8 | x; k += 8; while (k >= 5) { o += B32[v >> (k - 5) & 31]; k -= 5; } v &= (1 << k) - 1; } if (k) o += B32[v << (5 - k) & 31]; return tag + '-' + o; };
  const decode = (tag, txt) => { const m = new RegExp(tag + `-([0-9A-Z]{8,${tag === 'BT' || tag === 'BB' ? 200 : 90}})`, 'i').exec(String(txt)); if (!m) return null; const b = []; let v = 0, k = 0; for (const ch of m[1].toUpperCase().replace(/[IL]/g, '1').replace(/O/g, '0').replace(/U/g, 'V')) { v = v << 5 | B32.indexOf(ch); k += 5; if (k >= 8) { b.push(v >> (k - 8) & 255); k -= 8; } v &= (1 << k) - 1; } const c = b.pop(); return chk(b) === c && (b[0] === 1 || tag === 'BK' && b[0] >= 2 && b[0] <= 4) ? b : null; };
  const packRound = c => { const d = [...c.card]; if (d.length % 2) d.push(0); const nib = []; for (let i = 0; i < d.length; i += 2) nib.push(Math.min(15, d[i]) << 4 | Math.min(15, d[i + 1])); return enc('BK', c.vt ? [3, Varld.BANOR.indexOf(Varld.ID[c.vt]) | (c.dl === 0 ? 16 : c.dl === 2 ? 32 : 0) | 64, c.seed >> 16 & 255, c.seed >> 8 & 255, c.seed & 255, ...nib, ...nameBytes(c.name)] : [c.v === 1 ? 1 : c.v === 3 ? 4 : 2, c.k | (c.card.length === 18 ? 16 : 0), c.seed >> 16 & 255, c.seed >> 8 & 255, c.seed & 255, ...nib, ...nameBytes(c.name)]); };
  const readRound = txt => { try { const b = decode('BK', txt), v = b && b[0], n = b && b[1] & 16 ? 18 : 9, k = b && b[1] & 15, w = Math.ceil(n / 2); if (!b || k > 9 || v === 1 && n > 9 || v === 4 && k || b.length < 5 + w) return null; const card = b.slice(5, 5 + w).flatMap(x => [x >> 4, x & 15]).slice(0, n); if (card.some(x => x < 1)) return null; if (v === 3) { const B = Varld.BANOR[k]; const dl = n === 18 ? 0 : b[1] & 32 ? 2 : 1; return B ? { v: 2, k: B.k, vt: B.id, dl, seed: b[2] << 16 | b[3] << 8 | b[4], card: b[1] & 64 ? card : Varld.kortom(B.id, dl, card), name: bytesName(b.slice(5 + w)) } : null; } return { v: v === 4 ? 3 : v, k, seed: b[2] << 16 | b[3] << 8 | b[4], card, name: bytesName(b.slice(5 + w)) }; } catch { return null; } };
  // BS- är en spelares utseende: hud, hår, skägg och fem plagg. Skickas bredvid BK-koden, så att äldre versioner bara hoppar över den
  const lookByte = L => [L.sk << 3 | L.hs, L.hc << 3 | L.bd, ...PARTS.map(k => CLOTH[L.fit[k]] ? CLOTH[L.fit[k]].i + 1 : 0)], byteLook = b => { const fit = {}; PARTS.forEach((k, i) => { const p = CLOTHES[b[2 + i] - 1]; fit[k] = p && p.slot === k ? p.id : BARE[k]; }); return { ...cleanMe({ sk: b[0] >> 3, hs: b[0] & 7, hc: b[1] >> 3, bd: b[1] & 7 }), fit }; };
  const packLook = L => enc('BS', [1, ...lookByte(L)]);
  const readLook = txt => { try { const b = decode('BS', txt); if (!b || b.length < 8) return null; return byteLook(b.slice(1)); } catch { return null; } };
  // BT- är en spelares kort till topplistan: id, tid, utseende, längsta kastet och discen, medaljer, slagna nivåer, ligor, miniturneringar, puttkronor, banrekorden på nio hål och namnet. Uddetorps rekord skrivs som 160 och uppåt sedan hålen blev de riktiga, lägre tal är från de gamla. Se vanner.js
  // minut: minuter sedan nyåret 2026, så att det nyaste kortet vinner. vkort i sparningen är koderna som de kom, 'x' för den man har tagit bort
  const minut = () => Math.max(0, Math.min(16777215, Math.floor((Date.now() - Date.UTC(2026, 0, 1)) / 6e4))), nyttId = s => s.pid || (s.pid = 1 + Math.floor(Math.random() * 16777214)), B1 = x => Math.max(0, Math.min(255, Math.round(x) || 0));
  const mittKort = s => { let m = 0, disc = ''; for (const id in s.fpb) if (s.fpb[id] > m) { m = s.fpb[id]; disc = id; } return { id: s.pid, me: true, tid: minut(), look: lookOf(s), m, disc, med: medCount(s), mot: motSum(s), lig: s.ligw, tur: s.turw, kron: s.puw, r9: { ...s.r9 }, name: s.nick || 'Du' }; };
  const kortSig = s => { const { m, med, mot, lig, tur, kron, r9 } = mittKort(s); return [m, med, mot, lig, tur, kron, ...LOCS.map((_, k) => r9[k] === undefined ? '' : r9[k])].join(); };
  const packKort = k => { const dm = Math.round(k.m * 10); return enc('BT', [1, k.id >> 16 & 255, k.id >> 8 & 255, k.id & 255, k.tid >> 16 & 255, k.tid >> 8 & 255, k.tid & 255, ...lookByte(k.look), dm >> 8, dm & 255, k.disc ? DISC[k.disc].i : 0, B1(k.med), B1(k.mot), B1(k.lig), B1(k.tur), B1(k.kron), ...LOCS.map((_, b) => k.r9[b] === undefined ? 0 : b ? Math.max(1, Math.min(255, k.r9[b] + 100)) : Math.max(160, Math.min(255, k.r9[b] + 200))), ...nameBytes(k.name)]); };
  const kortMinne = new Map(), readKort = kod => { if (kortMinne.has(kod)) return kortMinne.get(kod); let k = null; try { const b = decode('BT', kod); if (b && b.length >= 32) { const id = b[1] << 16 | b[2] << 8 | b[3], t = b[4] << 16 | b[5] << 8 | b[6], m = (b[14] << 8 | b[15]) / 10, d = DISCS[b[16]], r9 = {}; for (let i = 0; i < 10; i++) if (i ? b[22 + i] : b[22] >= 160) r9[i] = b[22 + i] - (i ? 100 : 200); if (id && m < 190 && (d || !m)) k = { id, tid: t > minut() + 1440 ? 0 : t, look: byteLook(b.slice(7, 14)), m, disc: m ? d.id : '', med: Math.min(80, b[17]), mot: b[18], lig: b[19], tur: b[20], kron: b[21], r9, name: bytesName(b.slice(32)).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, '').slice(0, 12).trim() || 'Din kompis', kod }; } } catch { } if (kortMinne.size > 300) kortMinne.clear(); kortMinne.set(kod, k); return k; };
  const readKorten = txt => [...String(txt).matchAll(/BT-[0-9A-Z]{8,200}/gi)].slice(0, 60).map(m => ({ kod: m[0].toUpperCase(), k: readKort(m[0].toUpperCase()) })).filter(x => x.k), vanner = s => Object.values(s.vkort).filter(c => c !== 'x').map(readKort).filter(Boolean);
  const rensaKort = s => { for (const id in s.vkort) { const c = s.vkort[id], k = c === 'x' ? 1 : typeof c === 'string' && readKort(c); if (!(+id > 0) || !k || c !== 'x' && k.id !== +id) delete s.vkort[id]; } const v = vanner(s).sort((a, b) => b.tid - a.tid); for (const k of v.slice(30)) delete s.vkort[k.id]; const x = Object.keys(s.vkort).filter(id => s.vkort[id] === 'x'); for (const id of x.slice(0, Math.max(0, x.length - 30))) delete s.vkort[id]; }; // högst trettio vänner, de som senast hörde av sig
  const packGift = g => enc('BD', [1, DISC[g.id].i, g.nr >> 16 & 255, g.nr >> 8 & 255, g.nr & 255, ...nameBytes(g.name)]);
  const readGift = txt => { try { const b = decode('BD', txt); if (!b || !DISCS[b[1]] || DISCS[b[1]].pro || b.length < 5) return null; return { id: DISCS[b[1]].id, nr: b[2] << 16 | b[3] << 8 | b[4], name: bytesName(b.slice(5)) }; } catch { return null; } };
  const welcome4 = s => { if (s.seen.v4) return null; s.seen.v4 = 1; if (!nDiscs(s) || DISCS.some(d => d.slot === 'f' && s.discs[d.id])) return null; return giveDisc(s, DISC.x23); }; // fairwaydrivern är ny i version 4, så den som redan spelar får sin första
  const canGive = (s, id) => (s.discs[id] || 0) >= 2; // den sista behåller man
  const giveAway = (s, id) => { if (!canGive(s, id)) return 0; s.discs[id]--; s.gave++; s.steps++; return 1 + Math.floor(Math.random() * 16777214); };
  const takeGift = (s, g) => { if (s.got[g.nr]) return null; s.got[g.nr] = 1; s.steps++; return giveDisc(s, DISC[g.id]); }; // varje kod går att använda en gång

  // ---------- Dagens uppdrag ----------
  const QUESTS = [
    { id: 'perf', n: [40, 60, 80], text: n => `Sätt ${n} perfekta kast`, get: s => s.perf },
    { id: 'streak', n: [12, 18, 25], text: n => `Nå en svit på ${n}`, get: s => s.q.best, abs: 1 },
    { id: 'ace', n: [2, 3, 4], text: n => `Sätt ${n} aces`, get: s => s.aces },
    { id: 'find', n: [3, 4, 5], text: n => `Plocka upp ${n} borttappade discar`, get: s => s.finds },
    { id: 'hire', n: [60, 100, 150], text: n => `Värva ${n} till laget`, get: s => s.hired },
    { id: 'lift', n: [12, 18, 24], text: n => `Köp ${n} nivåer kastkraft`, get: s => s.lifts },
    { id: 'duel', n: [1, 2, 3], text: n => n === 1 ? 'Vinn en duell' : `Vinn ${n} dueller`, get: s => s.wins },
    { id: 'round', from: '2026-12-29', n: [1, 2, 2], text: n => n === 1 ? 'Spela en runda' : `Spela ${n} rundor`, get: s => s.rounds }, // from: så att dagens uppdrag inte byts mitt på dagen
    { id: 'match', from: '2026-12-30', n: [1, 1, 2], text: n => n === 1 ? 'Vinn en match på banan' : `Vinn ${n} matcher på banan`, get: s => sumW(s) },
  ];
  const dayKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const questsOf = day => { // samma tre hela dagen
    let h = 7; for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) % 2147483647; const nx = () => (h = h * 16807 % 2147483647) / 2147483647; nx(); nx();
    const pool = QUESTS.filter(q => !q.from || day >= q.from); return [0, 1, 2].map(i => { const q = pool.splice(Math.floor(nx() * pool.length), 1)[0]; return { q, n: q.n[Math.floor(nx() * 3)] }; });
  };
  const newDay = s => { const day = dayKey(); if (s.q.day === day) return false; s.q = { day, base: {}, best: 0, done: {}, all: 0 }; for (const x of QUESTS) s.q.base[x.id] = x.abs ? 0 : x.get(s); return true; };
  const questHave = (s, x) => Math.max(0, x.q.get(s) - (x.q.abs ? 0 : s.q.base[x.q.id] || 0));
  const checkQuests = s => { // betalar ut klara uppdrag
    const out = []; if (!s.q.day) return out; const qs = questsOf(s.q.day);
    for (const x of qs) if (!s.q.done[x.q.id] && questHave(s, x) >= x.n) { s.q.done[x.q.id] = 1; s.pots += 2; out.push({ text: x.q.text(x.n) }); }
    if (!s.q.all && qs.every(x => s.q.done[x.q.id])) { s.q.all = 1; s.questDays++; const pool = VANL.filter(d => d.rar >= 1 && (d.rar < 3 || Math.random() < .3)); out.push({ all: true, ...giveDisc(s, pool[Math.floor(Math.random() * pool.length)]) }); }
    return out;
  };

  // ---------- Discen i handen: ju fler perfekta kast desto mer inkastad ----------
  const WORN = [20, 60, 150, 350, 800, 1800, 4000, 9000, 20000, 45000]; // perfekta kast som krävs per nivå
  const wornLevel = (s, id = s.hand) => { let l = 0; for (const w of WORN) if ((s.wear[id] || 0) >= w) l++; return l; };
  // På banan: en inkastad disc och fler exemplar ger ett lite bredare gult fält, men bara i matcher och miniturneringar. I alla andra rundor, även utmaningar mellan vänner, spelar alla på lika villkor
  const VANA = { wear: .03, niv: .02, max: .25 }, vana = (s, id) => s.discs[id] ? Math.min(VANA.max, VANA.wear * wornLevel(s, id) + VANA.niv * Math.max(0, discLevel(s.discs[id]) - 1)) : 0;
  // Kastarmen tränas på öppna fältet. Varje nivå ger en procent längre kast, och räknas i samma rundor som inkastade discar
  const ARM = [20, 60, 130, 240, 400, 620, 920, 1300], armNiva = s => ARM.filter(x => s.fap >= x).length, armMul = s => 1 + .01 * armNiva(s); // poäng som krävs per nivå
  // Gängets längsta kast på fältet: [meter, disc]. Räknade på hur långt var och en kastar i rivaler.js
  const FALTREK = { liam: [80.9, 'x26'], william: [86.3, 'x30'], wiggo: [96.4, 'x0'], dady: [88.4, 'x25'], lars: [94.6, 'x0'], tommy: [104.2, 'x5'], theo: [109.7, 'x5'], tobias: [115.2, 'x0'], patrik: [120.6, 'x5'], robin: [123.9, 'x5'], hoch: [125.8, 'x5'], discking: [133.7, 'x5'], sebbe: [138.5, 'x5'], jonssons: [149.3, 'x18'] }, faltBest = s => Math.max(0, ...Object.values(s.fpb));
  const slit = (s, id, rent) => { if (s.discs[id]) s.wear[id] = (s.wear[id] || 0) + (rent ? 5 : 2); }; // ett släpp i det gula på banan kastar in discen
  const DYE_COST = 3;
  const dyeFree = s => !s.dyes;
  const setDye = (s, id, d) => { if (!s.discs[id]) return false; if (!dyeFree(s)) { if (s.pots < DYE_COST) return false; s.pots -= DYE_COST; } s.dyed[id] = { name: String(d.name || '').slice(0, 14), base: d.base, c1: d.c1, c2: d.c2, pat: d.pat }; s.dyes++; s.steps++; return true; };

  // ---------- Discbutiken: tre discar per dag, samma för alla ----------
  const PRICE = [3, 5, 10, 20]; // färgburkar per sällsynthet
  const shopOf = day => { let h = 11; for (const ch of day) h = (h * 33 + ch.charCodeAt(0)) % 2147483647; const nx = () => (h = h * 16807 % 2147483647) / 2147483647; nx(); nx(); const out = []; for (const r of [0, 1, nx() < .2 ? 3 : 2]) { const pool = VANL.filter(d => d.rar === r && (d.i < 40 || day >= '2026-12-30') && (!d.nk || day >= (d.nk > 1 ? '2027-01-02' : '2026-12-31')) && !out.some(o => o.slot === d.slot)); out.push(pool[Math.floor(nx() * pool.length)]); } return out; };
  const shopSold = (s, id) => s.shop.day === dayKey() && !!s.shop[id];
  const buyDisc = (s, id) => { const day = dayKey(), d = shopOf(day).find(x => x.id === id); if (!d || shopSold(s, id) || s.pots < PRICE[d.rar]) return null; if (s.shop.day !== day) s.shop = { day }; s.shop[id] = 1; s.pots -= PRICE[d.rar]; s.steps++; return giveDisc(s, d); };

  // ---------- Hemligheter: en besökare per bana ----------
  const SECRETS = [
    { name: 'Takkatten', text: 'Hon har bott på taket hela tiden. Ingen har frågat henne varför.', pat: 'paw', patName: 'Tassar' },
    { name: 'Den blyga älgen', text: 'Skogens konung, men helst när ingen tittar.', pat: 'pine', patName: 'Granskog' },
    { name: 'Sjöodjuret', text: 'Fyra pucklar och ett försiktigt leende.', pat: 'scale', patName: 'Fjäll' },
    { name: 'Stenen som blinkade', text: 'Den har legat still i tusen år. Nästan.', pat: 'crack', patName: 'Sprickor' },
    { name: 'Eldräven', text: 'Det sägs att norrskenet är gnistor från hennes svans.', pat: 'flame', patName: 'Eld' },
    { name: 'Fallskärmskon', text: 'Hon vet inte heller.', pat: 'cow', patName: 'Kofläckar' },
    { name: 'Månharen', text: 'Hoppar sex gånger högre än sina kusiner på jorden.', pat: 'crater', patName: 'Kratrar' },
    { name: 'Marsianen', text: 'Hen ville bara se hur det gick för dig.', pat: 'eyes', patName: 'Ögon' },
    { name: 'Rymdvalen', text: 'Sjunger så lågt att bara ringarna hör.', pat: 'wave', patName: 'Vågor' },
    { name: 'Trädgårdstomten', text: 'Hemifrån. Fråga inte hur han kom hit.', pat: 'galaxy', patName: 'Stjärnvirvel' },
  ];
  const secretCount = s => Object.keys(s.secrets).length;
  const findSecret = (s, k) => { if (s.secrets[k]) return { again: true, got: earn(s, Math.max(cps(s) * 45, tapBase(s) * 20)) }; s.secrets[k] = 1; s.pots += 2; s.steps++; return { again: false, ...SECRETS[k] }; };

  // ---------- Andra sidan: hoppet genom svarta hålet ----------
  const jumpFull = s => 95 + 5 * s.side - dust(s, 'genv'), narmare = s => s.side >= 6 || s.vg.t ? Math.floor(s.him.vt / 3600) : 0; // hålet kommer en nivå närmare för varje timme man är i världen, så att ingen fastnar
  const jumpAt = s => Math.max(Math.min(s.vg.t ? 90 : 95, jumpFull(s)), jumpFull(s) - narmare(s));
  const jumpOpen = s => s.side > 0 || s.maxKast >= 90;
  const ranta = (s, x) => s.side >= 18 ? x * s.him.tot / stoftX(s) : 0; // Stoft föder stoft: en andel av allt man har samlat
  const jumpBas = s => ranta(s, .05) + (dust(s, 'resen') ? 1.5 : 1) * (5 + 2 * s.side + 2 * dust(s, 'extra') + Math.floor(Math.max(0, s.kast - jumpFull(s)) / 5) + Math.floor(starSum(s) / 10)), jumpGain = s => stoftFor(s, jumpBas(s));
  const WORLDS = ['', 'Spegelvärlden', 'Neonvärlden', 'Guldvärlden', 'Skuggvärlden'];
  WORLDS[24] = 'Bortom korgen';
  const mir = s => s.side % 2 === 1 && !s.seen.ratt; // varannan värld är spegelvänd, om man inte har bett om att få bilden rättvänd
  const worldName = n => WORLDS[n] || 'Värld ' + (n + 1);
  const SIDEX = 5, WCOST = 60, varldX = n => SIDEX ** n * 4 ** Math.max(0, n - 4) * (n >= 24 ? 5 ** (1 + Math.floor((n - 24) / 5)) : 1); // så mycket ger allt i värld n
  // Varje värld har en egen regel. Den gäller från och med den världen, så reglerna blir fler ju längre man kommer
  const REGEL = [null, ['Grannungarnas värld', 'Varje Grannunge gör hela laget en halv procent starkare.'], ['Vinden vänder', 'Alla fynd ger medvind också.'], ['Allt som glimmar', 'Säsongerna ger dubbelt så många pokaler.'], ['Din skugga kastar med', 'Skuggan sätter ett bra kast i sekunden, även när du är borta.'], ['Ingen botten', 'Härifrån ger varje ny värld ×20 i stället för ×5.']];
  // Längre bort kommer de nya reglerna glesare. Platsen i listan är världen de börjar i, räknat från noll
  REGEL[6] = ['Hålet kommer närmare', 'För varje timme i en värld kräver hoppet en nivå mindre kastkraft. Det räknas även när du är borta.'];
  REGEL[7] = ['Två skuggor', 'Skuggan kastar två bra kast i sekunden i stället för ett.'];
  REGEL[9] = ['Grannungarna växer upp', 'Varje Grannunge gör laget en halv procent till starkare.'];
  REGEL[11] = ['Pokaler i fickan', 'Hoppet tar alltid med sig 10 % av pokalerna till nästa värld.'];
  REGEL[13] = ['Långa vindar', 'Medvinden blåser dubbelt så länge.'];
  REGEL[16] = ['Fritt fall', 'Härifrån stiger priserna mycket långsammare för varje ny värld.'];
  REGEL[18] = ['Stoft föder stoft', 'Hopp, säsonger med full mätare och stjärnfall ger mer stjärnstoft ju mer du har samlat.'];
  REGEL[20] = ['Trångt i hyllan', 'Säsongerna ger dubbelt så många pokaler en gång till.'];
  REGEL[22] = ['Stjärnljus', 'Varje tänd stjärna på himlen gör allt 2 % starkare.'];
  REGEL[24] = ['Bortom korgen', 'Allt ger ×5, och ×5 till för var femte värld härifrån.'];
  const regler = s => REGEL.slice(1, s.side + 1).filter(Boolean);
  const nastaRegel = s => { let n = s.side + 1; while (n < REGEL.length && !REGEL[n]) n++; return { n: REGEL[n] ? n : 29 + 5 * Math.floor((s.side - 24) / 5), ny: !!REGEL[n] }; }; // världen där nästa nya regel börjar, och efter den sista nästa stora lyft
  // ---------- Vägskälet: från det andra hoppet väljer man en av tre världar, och varje sort spelas på sitt eget sätt ----------
  // I de flesta sorterna är kastkraften SKIFT nivåer dyrare än vanligt, och de nivåerna får man på världens sätt. Hoppet kräver lika mycket kastkraft som förut, så tempot sköter sig självt.
  // per: så många poäng per belöning, ger: nivåer per belöning. mper: samma sak genom minnet i alla andra världar, högst en nivå per steg och värld. mtr: så mycket byggmaterial man får med sig hem
  // s.vg: t: sorten, n: nivåer man har fått här, a: poäng mot nästa nivå, i: nivåer från minnena här, p: klarade världar per sort, f: fröet till nästa val, b: räknarna när de senast lästes av, m: materialet man får med sig, r: den man springer mot, l: sekunder tills han är framme, d: så länge man var i förra världen, h: materialet man fick med sig senast, u: minnet som blev starkare senast, g: 1 om man valde väg mitt i en värld när vägskälet kom (då blir ingenting dyrare)
  const SKIFT = 10, VTAK = 12, REA = [60, 15], KAPPT = 600, MINNEN = [1, 3, 6], SORT = [
    { id: 'skatt', namn: 'Skattjakten', gor: 'Leta', regel: 'Fynden kommer fyra gånger så ofta. Vart tredje ger en nivå kastkraft.', minne: 'Vart tionde fynd ger en nivå kastkraft i alla världar', per: 3, ger: 1, mper: 10, mtr: 4 },
    { id: 'prick', namn: 'Skjutbanan', gor: 'Sikta', regel: 'Fem perfekta kast i rad ger en nivå kastkraft. Den gula zonen rör på sig och krymper för varje nivå.', minne: 'Var tjugonde i en svit ger en nivå kastkraft i alla världar', per: 5, ger: 1, mper: 1, mtr: 5 },
    { id: 'tavl', namn: 'Tävlingsveckan', gor: 'Tävla', regel: 'Varje birdie i Tävla ger en nivå kastkraft, och varje vinst ger tre.', minne: 'Var tredje birdie i Tävla ger en nivå kastkraft i alla världar', per: 1, ger: 1, mper: 3, mtr: 6 },
    { id: 'vila', namn: 'Tålamodet', gor: 'Vänta', regel: 'Fem minuter utan ett köp ger en nivå kastkraft, även när du är borta. Ingenting köps av sig självt.', minne: 'Varje timme du är borta ger en nivå kastkraft i alla världar', per: 300, ger: 1, mper: 3600, mtr: 3 },
    { id: 'rea', namn: 'Marknaden', gor: 'Handla', regel: 'En gång i minuten är det rea på kastkraft i femton sekunder. Någon i laget har alltid rea. Ingenting köps av sig självt.', minne: 'Rea på kastkraft femton sekunder varje minut i alla världar', per: 1, ger: 1, mper: 1, mtr: 5 },
    { id: 'krets', namn: 'Karusellen', gor: 'Börja om', regel: 'Varje säsong du avslutar med full mätare ger två nivåer kastkraft som stannar kvar.', minne: 'Var tredje säsong med full mätare ger en nivå kastkraft i alla världar', per: 1, ger: 2, mper: 3, mtr: 4 },
    { id: 'kapp', namn: 'Kapplöpningen', gor: 'Skynda', regel: 'Någon annan är också på väg till hålet. Kommer du först får du dubbelt så mycket med dig hem.', minne: 'Allt ger ×3 i början av varje värld, tio minuter per steg', per: 1, ger: 1, mper: 1, mtr: 4 },
  ], SORTA = Object.fromEntries(SORT.map(x => [x.id, x])), LOPARE = ['patrik', 'robin', 'jonssons', 'tobias', 'dady', 'hoch', 'discking', 'sebbe', 'lars', 'tommy', 'theo', 'liam', 'william', 'wiggo'];
  const typ = s => s.him.nu ? '' : s.vg.t, fria = s => s.him.nu ? 0 : s.vg.n, besokt = (s, id) => s.vg.p[id] || 0, minne = (s, id) => MINNEN.filter(n => besokt(s, id) >= n).length, minnen = s => SORT.reduce((a, x) => a + minne(s, x.id), 0), sjalv = s => !['vila', 'rea'].includes(typ(s)); // sjalv: får laget, tränaren och materialaren köpa själva
  const reaNu = s => !s.him.nu && s.him.vt % REA[0] < REA[1], skift = s => { const t = typ(s); return s.him.nu ? 0 : t === 'rea' ? (reaNu(s) ? 0 : SKIFT) - (s.vg.g ? SKIFT : 0) : (t && t !== 'kapp' ? SKIFT : 0) - (reaNu(s) ? minne(s, 'rea') : 0) - (s.vg.g ? SKIFT : 0); }; // så många nivåer dyrare kastkraften är just nu
  const reaK = s => { const i = Math.floor(s.him.vt / 20), n = locOf(s.kast) + 1; return (i * 7 + i * i + 3) % n; }, reaLag = (s, k) => s && typ(s) === 'rea' && reaK(s) === k ? .01 : 1;
  const KO = [], hander = x => { KO.push(x); if (KO.length > 24) KO.shift(); }, handelser = () => KO.splice(0); // det som har hänt sedan sist, för den som ritar
  const minnesniv = s => sum(Object.values(s.vg.i)), egna = s => s.vg.n - minnesniv(s); // egna: nivåerna man har fått på världens sätt, högst VTAK
  const niva = (s, n) => { n = Math.min(n, jumpAt(s) - s.kast); if (!(n > 0) || s.him.nu) return 0; s.vg.n += n; s.kast += n; s.steps++; if (s.kast > s.maxKast) s.maxKast = s.kast; return n; };
  const poang = (s, id, x) => { // x poäng mot nästa nivå: i sortens egen värld, annars genom minnet
    if (!(x > 0) || s.him.nu || !s.side) return 0; const S = SORTA[id], har = s.vg.t === id, m = har ? 0 : minne(s, id), A = s.vg.a, I = s.vg.i; if (har ? egna(s) >= VTAK : (I[id] || 0) >= m) return 0;
    const per = har ? S.per : S.mper; A[id] = (A[id] || 0) + x; let n = 0; while (A[id] >= per - 1e-9 && (har ? egna(s) < VTAK : (I[id] || 0) < m)) { const g = niva(s, har ? Math.min(S.ger, VTAK - egna(s)) : 1); if (!g) { A[id] = 0; break; } A[id] -= per; n += g; if (!har) I[id] = (I[id] || 0) + 1; }
    if (n) hander({ typ: 'niva', id, n, minne: !har }); return n;
  };
  const vinster = s => s.wins + sumW(s) + s.tw + s.turw + s.ligw + s.puw, lasAv = s => ({ f: s.finds, b: s.birds, w: vinster(s), r: s.rounds, k: s.kst[0] });
  const vagKoll = s => { const b = s.vg.b, n = lasAv(s); s.vg.b = n; if (!b) return; const d = k => Math.max(0, n[k] - b[k]); poang(s, 'skatt', d('f')); poang(s, 'tavl', d('b') + (s.vg.t === 'tavl' ? 3 * d('w') : 0)); if (d('r') || d('w')) dagMat(s, d('r') + d('w')); if (d('k')) skynda(s, d('k')); }; // det som har hänt sedan förra gången, var det än hände
  const kappX = s => !s.him.nu && s.side && s.him.vt < KAPPT * minne(s, 'kapp') ? 3 : 1, kappLage = s => typ(s) === 'kapp' && s.vg.l ? s.him.vt / s.vg.l : 0;
  const vagval = (s, utan) => { // de tre världarna man får välja mellan. Samma frö ger samma val, så att det inte går att ladda om sig till bättre
    const f = Varld.slump(s.vg.f * 31 + s.side * 7919 + 17), a = SORT.filter(x => x.id !== s.vg.t && x.id !== utan).map(x => [f() + (besokt(s, x.id) ? 1 : 0) + .25 * Math.min(4, besokt(s, x.id)) * f(), x]).sort((x, y) => x[0] - y[0]).slice(0, 3).map(x => x[1]), M = [0, 1, 2, 3].map(k => [f(), k]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
    return a.map((x, j) => ({ t: x.id, m: [M[j], x.mtr + (f() < .4 ? 1 : 0) + (s.side >= 20 ? 1 : 0)], r: x.id === 'kapp' ? LOPARE[Math.floor(f() * LOPARE.length)] : '' }));
  };
  const hemMat = s => { const v = s.vg, m = [0, 0, 0, 0]; if (!v.m.length) return m.map(() => s.side ? 2 : 1); m[v.m[0]] = v.m[1] * (v.t === 'kapp' && kappLage(s) < 1 ? 2 : 1); return m; }; // det man tar med sig hem genom hålet
  const flytta = (s, i) => { // från en värld till nästa: materialet, besöket och minnet
    const v = s.vg, o = s.side ? vagval(s)[i] || vagval(s)[0] : { t: '', m: [], r: '' }, h = hemMat(s), m0 = v.t ? minne(s, v.t) : 0, p = { ...v.p }; if (v.t) p[v.t] = (p[v.t] || 0) + 1; for (let k = 0; k < 4; k++) s.eg.m[k] += h[k];
    const d = Math.round(s.him.vt); s.vg = { ...VG0, p, f: 1 + Math.floor(Math.random() * 1e6), t: o.t, a: {}, i: {}, m: o.m, r: o.r, l: o.t === 'kapp' ? Math.round(Math.max(600, Math.min(14400, d ? d * .85 : s.side >= 17 ? 2400 : 5400))) : 0, d, h, b: lasAv(s), u: '' }; if (v.t && minne(s, v.t) > m0) s.vg.u = v.t;
  };
  const gavan = s => !!s.seen.vgift && s.side > 0 && !s.vg.t && !s.him.nu, valjHar = (s, i) => { const o = gavan(s) && vagval(s, 'kapp')[i]; if (!o) return false; Object.assign(s.vg, { t: o.t, m: o.m, g: 1, a: {}, b: lasAv(s) }); s.steps++; return true; }; // den som redan var i en värld när vägskälet kom får välja väg på en gång
  const VG0 = { t: '', n: 0, a: {}, i: {}, p: {}, f: 1, b: null, m: [], r: '', l: 0, d: 0, h: [], u: '', g: 0 };

  // ---------- Din egen bana ----------
  // Hålen, delarna och poängen räknas ut av Egen i banor.js, och det man ser finns i bygge.js. Banan blir kvar i alla världar.
  // s.eg: o: 1 när man har öppnat den, namn, lage och tid: så ser den ut, h: de arton hålen, m: materialet, b: byggen som pågår [{ i: hålet, t: ny, om eller fin, h: så blir det, k: sekunder kvar, x: hela tiden }], q: signaturhålen man har hittat, r: bästa resultatet för varje antal hål, hb: bästa på varje hål, n: rundor, g: sekunder sedan man hämtade greenfeen, d: [dag, material man har fått av tävlingar], v: kompisarnas banor, u: så många byggen som har blivit klara
  const EG0 = () => ({ o: 0, namn: '', lage: 0, tid: 0, h: Array(18).fill(null), m: [0, 0, 0, 0], b: [], q: {}, r: {}, hb: Array(18).fill(0), n: 0, g: 0, d: ['', 0], v: [], u: 0 });
  const BYGGT = [2, 5, 10, 15, 25, 35, 45, 60, 60, 90, 90, 120, 120, 150, 150, 180, 180, 240], FINT = [15, 45, 120, 240, 480], DAGMAX = 6, GTAK = 43200; // minuter för varje nytt hål och för varje finslipning. Ett ombygge tar en tredjedel
  const RITN = { back: 'skatt', port: 'prick', publik: 'tavl', utsikt: 'vila', mando: 'rea', vind: 'krets', klippa: 'kapp' }; // ritningarna man får första gången man klarar en sorts värld. Halvön får man efter nio hål
  const egOppen = s => s.side > 0 || s.rounds >= 5 || s.eg.o > 0, byggda = s => s.eg.h.filter(Boolean).length, ritning = (s, d) => { const id = (Egen.DEL[d] || {}).id; return !d || (id === 'halvo' ? byggda(s) >= 9 : !RITN[id] || besokt(s, RITN[id]) > 0); };
  const EGP = new WeakMap(), banP = s => { let p = EGP.get(s.eg.h); if (p === undefined) EGP.set(s.eg.h, p = Egen.poang(s.eg.h)); return p; }, funna = s => Object.keys(s.eg.q).length, banX = s => s.eg.o ? (1 + banP(s) / 20) ** 2 * 1.1 ** funna(s) : 1;
  const egStart = s => { if (s.eg.o || !egOppen(s)) return 0; const n = 3 + Math.min(9, Math.ceil(s.side / 2)) + Math.min(2, Math.floor(s.rounds / 10)); s.eg.o = 1; for (let k = 0; k < 4; k++) s.eg.m[k] += n; s.steps++; return n; }; // den som redan har rest en bit får mer att börja med
  const lag3 = s => 1 + (byggda(s) >= 6 ? 1 : 0) + (byggda(s) >= 12 ? 1 : 0), jobb = (s, i) => s.eg.b.find(b => b.i === i), nastaHal = s => s.eg.h.findIndex((h, i) => !h && !jobb(s, i)); // lag3: så många byggen som kan pågå samtidigt
  const egPris = (s, i, h, t) => { if (t === 'fin') { const n = s.eg.h[i][5] + 1, m = [0, 0, 0, 0]; m[(i + n) % 4] += n; m[(i + n + 1) % 4] += n; return m; } const ny = Egen.pris(h); if (t === 'ny') return ny; const g = Egen.pris(s.eg.h[i]), d = ny.map((x, k) => Math.max(0, x - g[k])); return d.some(Boolean) ? d : [0, 0, 0, 1]; };
  const egTid = (s, i, t) => 60 * (t === 'fin' ? FINT[s.eg.h[i][5]] : BYGGT[i] / (t === 'om' ? 3 : 1)), rad4 = (s, m) => m.every((x, k) => s.eg.m[k] >= x);
  const egBygg = (s, i, h, t) => { // t: ny, om eller fin. Svarar med det som hindrar, eller ''
    const gam = s.eg.h[i]; if (!s.eg.o || !(i >= 0 && i < 18) || jobb(s, i)) return 'nej'; if (s.eg.b.length >= lag3(s)) return 'lag'; if (t === 'ny' ? gam || i !== nastaHal(s) : !gam) return 'nej'; if (t === 'fin') { if (gam[5] >= FINT.length) return 'nej'; h = [...gam]; h[5]++; } else { h = [...h.slice(0, 5), gam ? gam[5] : 0]; if (h[3] && !h[2]) { h[2] = h[3]; h[3] = 0; } if (!Egen.okHal(h) || !ritning(s, h[2]) || !ritning(s, h[3]) || gam && h.join() === gam.join()) return 'nej'; }
    const m = egPris(s, i, h, t); if (!rad4(s, m)) return 'mat'; m.forEach((x, k) => { s.eg.m[k] -= x; }); const x = egTid(s, i, t); s.eg.b.push({ i, t, h, k: x, x }); s.steps++; return '';
  };
  const egKlar = (s, b) => { const H = [...s.eg.h]; H[b.i] = b.h; s.eg.h = H; s.eg.b = s.eg.b.filter(x => x !== b); s.eg.u++; s.steps++; if (b.t !== 'fin') s.eg.hb[b.i] = 0; const q = Egen.sign(b.h), ny = !!q && !s.eg.q[q.i]; if (ny) s.eg.q[q.i] = 1; hander({ typ: 'bygge', i: b.i, t: b.t, sign: q ? q.i : -1, ny, n: byggda(s) }); };
  const egTick = (s, dt) => { if (!s.eg.o) return; if (banP(s) > 0) s.eg.g = Math.min(GTAK, s.eg.g + dt); for (const b of [...s.eg.b]) { b.k -= dt; if (b.k <= 0) egKlar(s, b); } }, skynda = (s, n) => { for (const b of [...s.eg.b]) { b.k -= 60 * n; if (b.k <= 0) egKlar(s, b); } }; // skynda: varje kast i Tävla gör bygget en minut snabbare
  const slumpMat = (s, rnd = Math.random) => { const w = s.eg.m.map(x => 1 / (2 + x)), T = sum(w); let x = rnd() * T, k = 0; while (k < 3 && x > w[k]) x -= w[k++]; return k; }, taMat = (s, n) => { const o = [0, 0, 0, 0]; for (let i = 0; i < n; i++) { const k = slumpMat(s); s.eg.m[k]++; o[k]++; } return o; }; // oftast det man har minst av
  const dagMat = (s, n) => { if (!s.eg.o) return; const d = dayKey(); if (s.eg.d[0] !== d) s.eg.d = [d, 0]; n = Math.min(n, DAGMAX - s.eg.d[1]); if (n <= 0) return; s.eg.d[1] += n; hander({ typ: 'mat', m: taMat(s, n) }); };
  const egByt = (s, a, b) => { if (a === b || !(s.eg.m[a] >= 3) || !(b >= 0 && b < 4)) return false; s.eg.m[a] -= 3; s.eg.m[b]++; s.steps++; return true; };
  const folk = s => Math.round(banP(s) * 1.2), fee = s => { const h = s.eg.g / 3600, p = banP(s); return { redo: p > 0 && s.eg.g >= 900, full: s.eg.g >= GTAK, folk: Math.round(h * folk(s)), stoft: s.side ? h / 12 * p / 50 * (3 + s.side / 2 + ranta(s, .03)) : 0, burkar: Math.floor(h), mat: p >= 8 ? Math.floor(h / 4) : 0 }; }; // greenfeen: det som besökarna lämnar efter sig, för högst tolv timmar
  const taFee = s => { const f = fee(s); if (!f.redo) return null; s.eg.g = 0; s.pots += f.burkar; s.steps++; return { ...f, stoft: f.stoft ? stoft(s, f.stoft) : 0, mat: taMat(s, f.mat) }; };
  const minBana = s => ({ namn: s.eg.namn || 'Min bana', lage: s.eg.lage, tid: s.eg.tid, h: s.eg.h.map(h => h && [...h]) }), packBana = s => { const H = s.eg.h.filter(Boolean); return enc('BB', [1, s.eg.lage | s.eg.tid << 3, Math.round(banP(s)), H.length, ...H.flatMap(h => [h[0] << 6 | h[1] << 4 | h[2], h[3] << 4 | h[4]]), ...nameBytes(s.eg.namn || 'Min bana')]); };
  const readBana = txt => { try { const b = decode('BB', txt); if (!b || b.length < 4) return null; const n = b[3], h = Array(18).fill(null); if (!(n >= 1 && n <= 18) || b.length < 4 + 2 * n || !Egen.LAGE[b[1] & 7] || !Egen.TID[b[1] >> 3]) return null; for (let i = 0; i < n; i++) { const x = b[4 + 2 * i], y = b[5 + 2 * i]; h[i] = [x >> 6, x >> 4 & 3, x & 15, y >> 4, y & 15, 0]; if (!Egen.okHal(h[i])) return null; } return { namn: bytesName(b.slice(4 + 2 * n)).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, '').trim() || 'Kompisbanan', lage: b[1] & 7, tid: b[1] >> 3, p: Math.min(100, b[2]), n, h }; } catch { return null; } };
  const banKod = txt => { const m = /BB-[0-9A-Z]{8,200}/i.exec(String(txt)); return m && readBana(m[0]) ? m[0].toUpperCase() : ''; }, taBana = (s, txt) => { const k = banKod(txt); if (!k) return null; let x = s.eg.v.find(v => v.k === k); if (!x) { x = { k, n: 0, b: null }; s.eg.v = [x, ...s.eg.v.filter(v => { const n = readBana(k).namn; return n === 'Min bana' || readBana(v.k).namn !== n; })].slice(0, 10); } s.steps++; return x; }; // en ny kod med samma namn ersätter den gamla
  const egHal = x => Egen.hal(x.eb, x.seed); // rundan bär med sig banan som den såg ut när man började, så att ett bygge som blir klart inte ändrar något mitt i
  const egRunda = (s, R, rel) => { const n = R.holes.length, E = s.eg; if (R.en) { const x = E.v.find(v => v.k === R.en); if (!x) return { record: false }; const old = x.b; x.n++; if (old === null || rel < old) x.b = rel; return { record: old === null || rel < old, old: old === null ? undefined : old }; } const old = E.r[n]; E.n++; if (old === undefined || rel < old) E.r[n] = rel; R.card.forEach((x, j) => { const i = R.holes[j].i; if (!E.hb[i] || x < E.hb[i]) E.hb[i] = x; }); return { record: old === undefined || rel < old, old }; };
  const heltal = (x, max = 1e9) => isFinite(+x) && +x > 0 ? Math.min(max, Math.floor(+x)) : 0, text = (x, n) => typeof x === 'string' ? x.slice(0, n) : '', obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
  const lasVg = x => { const o = obj(x), v = { ...VG0, a: {}, i: {}, p: {}, f: Math.max(1, heltal(o.f, 1e6)) || 1 }; if (!o.f) v.f = 1 + Math.floor(Math.random() * 1e6); v.t = SORTA[o.t] ? o.t : ''; v.n = heltal(o.n, VTAK + 3 * SORT.length); for (const { id } of SORT) { if (obj(o.a)[id] > 0) v.a[id] = Math.min(1e5, +o.a[id]) || 0; const i = heltal(obj(o.i)[id], 3), p = heltal(obj(o.p)[id], 1e6); if (i) v.i[id] = i; if (p) v.p[id] = p; } const m = Array.isArray(o.m) ? o.m : []; if (m.length === 2 && [0, 1, 2, 3].includes(m[0])) v.m = [m[0], heltal(m[1], 40)]; v.r = LOPARE.includes(o.r) ? o.r : ''; v.l = heltal(o.l, 1e6); v.d = heltal(o.d); v.h = Array.isArray(o.h) && o.h.length === 4 ? o.h.map(y => heltal(y, 999)) : []; v.u = SORTA[o.u] ? o.u : ''; v.g = o.g ? 1 : 0; const b = obj(o.b); v.b = ['f', 'b', 'w', 'r', 'k'].every(k => isFinite(b[k]) && b[k] !== null) ? { f: +b.f, b: +b.b, w: +b.w, r: +b.r, k: +b.k } : null; return v; };
  const lasEg = x => { const o = obj(x), e = EG0(); e.m = e.m.map((_, k) => heltal((Array.isArray(o.m) ? o.m : [])[k], 99999)); e.v = (Array.isArray(o.v) ? o.v : []).filter(v => v && typeof v.k === 'string' && readBana(v.k)).slice(0, 10).map(v => ({ k: v.k, n: heltal(v.n), b: Number.isInteger(v.b) ? v.b : null })); if (!o.o) return e; e.o = 1; e.namn = text(o.namn, 12); e.lage = Egen.LAGE[o.lage] ? o.lage : 0; e.tid = Egen.TID[o.tid] ? o.tid : 0; let slut = 0; for (let i = 0; i < 18; i++) { const h = (Array.isArray(o.h) ? o.h : [])[i]; if (!slut && Egen.okHal(h)) e.h[i] = [...h]; else slut = 1; } const har = e.h.filter(Boolean).length; for (const b of Array.isArray(o.b) ? o.b : []) if (b && ['ny', 'om', 'fin'].includes(b.t) && Number.isInteger(b.i) && b.i >= 0 && b.i < 18 && Egen.okHal(b.h) && !e.b.some(y => y.i === b.i) && (b.t === 'ny' ? b.i >= har : b.i < har) && e.b.length < 3) e.b.push({ i: b.i, t: b.t, h: [...b.h], k: Math.max(0, Math.min(3e4, +b.k || 0)), x: Math.max(1, Math.min(3e4, +b.x || 1)) });
    for (const k in obj(o.q)) if (Egen.SIGN[k]) e.q[k] = 1; for (const k in obj(o.r)) if (k >= 1 && k <= 18 && Number.isInteger(o.r[k])) e.r[k] = o.r[k]; e.hb = e.hb.map((_, i) => heltal((Array.isArray(o.hb) ? o.hb : [])[i], 12)); e.n = heltal(o.n); e.g = Math.max(0, Math.min(GTAK, +o.g || 0)); e.u = heltal(o.u); e.d = Array.isArray(o.d) ? [text(o.d[0], 10), heltal(o.d[1], 99)] : ['', 0]; return e; };

  // ---------- Stjärnhimlen: trädet av allt man köper för stjärnstoft ----------
  // De sex i mitten går alltid att köpa. En stjärna i en gren går att nå när en granne är tänd (LANK). GRENAR: ut från mitten, två stjärnor per steg
  // [id, namn, nivåer, första priset, text]. Priset växer med 60 % av det första för varje nivå. Nivåerna ligger i s.dusts, så byt aldrig ett id
  const STJ = (id, name, max, bas, text, x = {}) => ({ id, name, max, text, cost: n => max === Infinity ? Math.ceil(bas * 1.25 ** n) : Math.round(bas * (1 + .6 * n)), ...x }), OO = Infinity;
  const MITT = [
    { ...STJ('twin', 'Dubbelkast', 1, 2, 'Du kastar två discar varje gång'), x: 1, y: -1 }, { ...STJ('mag', 'Magnetkorg', 2, 2, 'Den gula zonen blir 20 % bredare per nivå'), cost: n => 2 + n, x: 2.5, y: -1.25 }, { ...STJ('fold', 'Tidsvikning', 6, 1, 'Laget ger ×3 per nivå'), cost: n => n + 1, x: 4, y: -1 },
    { ...STJ('mem', 'Minnen', 1, 1, 'Du får Lagledaren och tränaren direkt, och de följer med till nästa värld'), x: 2.5, y: 0 },
    { ...STJ('gale', 'Storm', 1, 3, 'Medvinden ger ×10 i stället för ×5'), x: 1, y: 1 }, { ...STJ('sun', 'Midnattssol', 1, 3, 'Laget jobbar för fullt när du är borta, i upp till ett dygn'), x: 4, y: 1 },
    { ...STJ('pol', 'Polstjärnan', OO, 8, 'Allt ger ×2 per nivå. Den tar aldrig slut'), x: 2.5, y: 1.25 }], POLKRAV = 10; // Polstjärnan nås när tio andra stjärnor är tända
  const GRENAR = [
    { id: 'arm', name: 'Armen', x: 1, y: -1, st: [
      STJ('jarn', 'Järnarm', 5, 3, 'Dina kast ger ×1,5 per nivå'), STJ('eko', 'Eko', 3, 3, 'Ett perfekt kast kan räknas en gång till, 25 % chans per nivå'),
      STJ('radd', 'Räddningen', 2, 4, 'En miss kan bli ett bra kast och sviten håller, 40 % chans per nivå'), STJ('svit', 'Lång svit', 3, 4, 'Sviten kan ge ett helt steg till per nivå'),
      STJ('cad', 'Pigg caddie', 1, 6, 'Caddien kastar dubbelt så ofta, och är med från säsongens start'), STJ('prec', 'Prickskytt', 4, 6, 'Perfekta kast ger 25 % mer per nivå'),
      STJ('ace', 'Acenäsa', 3, 8, 'Chansen på ace ökar med hälften per nivå'), STJ('varm', 'Varm hand', 3, 8, 'Varje steg i sviten gör laget 2 % starkare per nivå, upp till 20 steg'),
      STJ('ess', 'Ess i ärmen', 3, 11, 'En ace ger hälften till per nivå'), STJ('lang', 'Muskelminne', 3, 11, 'Dina kast ger 1 % mer för varje nivå i kastkraft, per nivå'),
      STJ('trip', 'Trippelkast', 1, 16, 'Du kastar en disc till varje gång'), STJ('tio', 'Vart tionde', 1, 16, 'Vart tionde perfekta kast ger tio gånger så mycket'),
      STJ('kanon', 'Kanonarm', 1, 28, 'Dina kast ger ×8', { mot: 'metro' }), STJ('metro', 'Metronom', 1, 28, 'Varje perfekt kast ger också tre sekunder av lagets inkomst', { mot: 'kanon' }),
      STJ('evA', 'Oändlig arm', OO, 14, 'Dina kast ger ×1,5 per nivå. Den tar aldrig slut')] },
    { id: 'lag', name: 'Laget', x: 3, y: -1, st: [
      STJ('snabb', 'Storköp', 1, 3, 'Lagledaren använder upp till hälften av kedjorna och köper många åt gången'), STJ('folk', 'Folkfest', 4, 3, 'Varje dubbling i laget gör hela laget 1 % starkare per nivå'),
      STJ('bank', 'Lång bänk', 3, 4, 'Varje säsong börjar med tio till av de fem första i laget, per nivå'), STJ('kapt', 'Kaptenen', 3, 4, 'De som ger mest i laget ger dubbelt, sedan tredubbelt, sedan fyrdubbelt'),
      STJ('mat', 'Materialaren', 1, 6, 'Köper utrustning åt dig så fort det finns råd'), STJ('rea', 'Klubbrabatt', 3, 7, 'Allt kostar tio gånger mindre per nivå'),
      STJ('tran', 'Ivrig tränare', 1, 8, 'Tränaren köper kastkraft så fort det finns råd'), STJ('sprid', 'Brett lag', 3, 8, 'Varje sort du har minst 50 av gör laget 10 % starkare per nivå'),
      STJ('vila', 'Lugn och ro', 3, 11, 'Laget ger ×1,5 per nivå när du inte har kastat på en minut'), STJ('hus', 'Klubbkänsla', 3, 11, 'Varje nivå på klubbhuset gör laget 2 % starkare till, per nivå'),
      STJ('utb', 'Bra prylar', 3, 16, 'Utrustningen till laget ger 15 % mer per nivå'), STJ('skug', 'Vass skugga', 1, 16, 'Skuggan, som finns från den femte världen, kastar perfekta kast'),
      STJ('stjl', 'Stjärnlaget', 1, 28, 'De tre nyaste sorterna i laget ger ×5', { mot: 'gemen' }), STJ('gemen', 'Grannfesten', 1, 28, 'Varje Grannunge gör laget 1 % starkare', { mot: 'stjl' }),
      STJ('evL', 'Oändligt lag', OO, 14, 'Laget ger ×1,4 per nivå. Den tar aldrig slut')] },
    { id: 'skog', name: 'Skogen', x: 1, y: 1, st: [
      STJ('vindt', 'Långvind', 3, 3, 'Medvinden blåser 40 % längre per nivå'), STJ('fall', 'Stjärnfall', 1, 2, 'Ibland faller en stjärna över banan. Fångar du den får du stjärnstoft'),
      STJ('bris', 'Evig bris', 3, 4, 'Mellan medvindarna ger allt 50 % mer per nivå'), STJ('nos', 'Bra nos', 2, 5, 'Fynd och stjärnfall kommer 50 % oftare per nivå'),
      STJ('skatt', 'Tung väska', 3, 6, 'Discväskor innehåller tre gånger så mycket per nivå'), STJ('burk', 'Färgburkar', 1, 6, 'Varje fynd ger också en färgburk'),
      STJ('van', 'Kompisar', 1, 8, 'Gänget kommer förbi dubbelt så ofta och stannar dubbelt så länge'), STJ('regn', 'Stjärnregn', 2, 9, 'En fångad stjärna kan vara värd tre, 25 % chans per nivå'),
      STJ('skur', 'Önskning', 1, 11, 'En fångad stjärna ger också en minut medvind'), STJ('vakt', 'Nattvakt', 1, 12, 'Stjärnor faller även när du är borta, en på tre timmar och högst fyra'),
      STJ('saml', 'Samlarlycka', 3, 16, 'Varje olika disc i samlingen gör allt en halv procent starkare per nivå'), STJ('tvad', 'Två i diket', 1, 16, 'En disc du hittar kommer i två exemplar'),
      STJ('orkan', 'Orkanen', 1, 28, 'Medvinden är två och en halv gånger så stark', { mot: 'lugn' }), STJ('lugn', 'Stiltje', 1, 28, 'Allt ger ×3 när det inte blåser medvind', { mot: 'orkan' }),
      STJ('evS', 'Oändlig vind', OO, 14, 'Medvinden blir 30 % starkare per nivå. Den tar aldrig slut')] },
    { id: 'tid', name: 'Tiden', x: 3, y: 1, st: [
      STJ('riv', 'Rivstart', 3, 3, 'Allt ger dubbelt per nivå de första fem minuterna av säsongen'), STJ('vana', 'Provvana', 2, 3, 'Prövningarna kräver fem nivåer mindre kastkraft per nivå'),
      STJ('tavla', 'Taktiktavlan', 1, 5, 'Lägger samma kort som förra säsongen åt dig'), STJ('pok', 'Storpokal', 4, 5, 'Säsongerna ger 25 % fler pokaler per nivå'),
      STJ('pilot', 'Autopilot', 1, 7, 'Avslutar säsongen åt dig när mätaren är full'), STJ('extra', 'Extra fart', 3, 6, 'Hoppet ger två stjärnstoft till per nivå'),
      STJ('morg', 'Morgonpigg', 3, 8, 'Varje säsong börjar med tio nivåer kastkraft till, per nivå'), STJ('kik', 'Stjärnkikare', 4, 9, 'Allt stjärnstoft du får blir 25 % mer per nivå'),
      STJ('uth', 'Uthållig', 3, 11, 'Allt blir 5 % starkare per minut av säsongen, upp till 20 minuter, per nivå'), STJ('genv', 'Genvägen', 5, 11, 'Hoppet kräver en nivå mindre kastkraft per nivå'),
      STJ('lek', 'Kortlek', 1, 16, 'Varje kort ger två poäng till mästarkorten i stället för en'), STJ('arv', 'Arvet', 4, 16, 'Du tar med dig 5 % av pokalerna genom hålet, per nivå'),
      STJ('evig', 'Pokalregn', 1, 28, 'Säsongerna ger dubbelt så många pokaler', { mot: 'resen' }), STJ('resen', 'Resenären', 1, 28, 'Hoppen ger hälften till i stjärnstoft', { mot: 'evig' }),
      STJ('evT', 'Oändlig tid', OO, 14, 'Säsongerna ger 10 % fler pokaler per nivå. Den tar aldrig slut')] },
  ];
  for (const g of GRENAR) g.st.forEach((p, i) => { const r = Math.floor(i / 2); p.gren = g.id; p.x = i === 14 ? g.x + .5 : g.x + i % 2; p.y = g.y * (r + 2.300); }); // x 1–4 och y i steg, mitten är 0
  const DUST = [...MITT, ...GRENAR.flatMap(g => g.st)], DUSTS = Object.fromEntries(DUST.map(p => [p.id, p])), POL = DUSTS.pol;
  const LANK = [...['twin', 'mag', 'fold', 'gale', 'sun', 'pol'].map(x => ['mem', x]), ['twin', 'jarn'], ['twin', 'eko'], ['mag', 'eko'], ['mag', 'snabb'], ['fold', 'snabb'], ['fold', 'folk'], ['gale', 'vindt'], ['gale', 'fall'], ['sun', 'riv'], ['sun', 'vana'],
    ...GRENAR.flatMap(g => { const o = [], a = g.st.map(p => p.id); for (let i = 0; i < 12; i++) if (a[i + 2]) o.push([a[i], a[i + 2]]); return [...o, [a[4], a[5]], [a[8], a[9]], [a[12], a[14]], [a[13], a[14]]]; }), ['svit', 'bank'], ['varm', 'tran'], ['nos', 'tavla'], ['regn', 'morg']]; // mellan grenarna finns två broar upptill och två nedtill
  const GRANN = Object.fromEntries(DUST.map(p => [p.id, []])); for (const [a, b] of LANK) { GRANN[a].push(b); GRANN[b].push(a); }
  const dust = (s, id) => s.dusts[id] || 0, tanda = s => { let n = 0; for (const p of DUST) if (dust(s, p.id)) n++; return n; }, TIOX = 2, tior = s => Math.floor(tanda(s) / 10), grenN = (s, g) => g.st.filter(p => dust(s, p.id)).length;
  const last = (s, p) => !!p.mot && dust(s, p.mot) > 0; // den andra av två är redan vald
  const nas = (s, p) => dust(s, p.id) > 0 || !last(s, p) && (p.id === 'pol' ? tanda(s) >= POLKRAV : !p.gren || GRANN[p.id].some(x => x !== 'pol' && dust(s, x)));
  const vagen = (s, id) => { // billigaste vägen till en stjärna: det man behöver tända, i ordning, eller null om det inte går
    const mal = DUSTS[id]; if (!mal || last(s, mal) || id === 'pol' && !nas(s, mal)) return null; if (nas(s, mal)) return [id]; const d = {}, fr = {}, klar = {}; for (const p of DUST) if (p.id !== 'pol' && nas(s, p)) d[p.id] = dust(s, p.id) ? 0 : p.cost(0);
    for (; ;) { let b = ''; for (const k in d) if (!klar[k] && (!b || d[k] < d[b])) b = k; if (!b || b === id) break; klar[b] = 1; for (const x of GRANN[b]) { const p = DUSTS[x]; if (x === 'pol' || klar[x] || last(s, p) || p.mot && x !== id) continue; const c = d[b] + (dust(s, x) ? 0 : p.cost(0)); if (!(d[x] <= c)) { d[x] = c; fr[x] = b; } } }
    if (d[id] === undefined) return null; const o = []; for (let k = id; k; k = fr[k]) if (!dust(s, k)) o.unshift(k); return o;
  };
  const vagPris = (s, v) => v.reduce((a, id) => a + DUSTS[id].cost(dust(s, id)), 0);
  const buyDust = (s, id) => { const p = DUSTS[id], n = dust(s, id); if (!p || n >= p.max || !nas(s, p) || p.cost(n) > s.dust) return false; s.dust -= p.cost(n); s.dusts[id] = n + 1; if (id === 'mem') { s.perks.auto = 1; s.perks.coach = 1; } s.steps++; return true; };
  const buyVag = (s, id) => { const v = vagen(s, id); if (!v || !v.length || vagPris(s, v) > s.dust) return null; for (const x of v) buyDust(s, x); return v; };
  // Börja om trädet: allt stoft tillbaka, en gång per värld. s.him.o är världen där man senast gjorde det
  const lagt = s => DUST.reduce((a, p) => { for (let i = 0; i < dust(s, p.id); i++) a += p.cost(i); return a; }, 0), farOm = s => s.him.o !== s.side && lagt(s) > 0;
  const omTrad = s => { if (!farOm(s)) return 0; const n = lagt(s); s.dusts = {}; s.dust += n; s.him.o = s.side; s.steps++; return n; };
  // Stjärnstoftet: allt går genom stoft(). Bråkdelarna från Stjärnkikaren sparas i s.him.r tills de blir ett helt
  const stoftX = s => 1 + .25 * dust(s, 'kik'), stoftFor = (s, n) => Math.floor(n * stoftX(s) + s.him.r + 1e-9);
  const stoft = (s, n) => { const x = n * stoftX(s) + s.him.r, g = Math.floor(x + 1e-9); s.him.r = Math.max(0, x - g); s.dust += g; s.him.tot += g; s.steps++; return g; };
  const FALLT = [540, 1080], fallGap = (s, rnd = Math.random) => (FALLT[0] + rnd() * (FALLT[1] - FALLT[0])) / (1 + .5 * dust(s, 'nos')); // sekunder med spelet öppet mellan två stjärnfall
  const taFall = (s, rnd = Math.random) => { s.him.f++; if (dust(s, 'skur')) s.rush = Math.max(s.rush, 60); return stoft(s, (1 + ranta(s, .004)) * (dust(s, 'regn') && rnd() < .25 * dust(s, 'regn') ? 3 : 1)); };
  const fallBorta = (s, sec) => { const n = dust(s, 'vakt') ? Math.min(4, Math.floor(sec / 10800)) : 0; if (n) s.him.f += n; return n ? stoft(s, n * (1 + ranta(s, .004))) : 0; };

  // ---------- Prövningarna: en säsong med en egen regel ----------
  // mal: kastkraften som krävs på nivå 1–5, satt efter hur långt man kommer med ungefär 5, 14, 25, 35 och 50 stjärnor. s.him.nu är prövningen som pågår och s.him.p nivåerna man har klarat. Den spelas i den första världen, utan pokaler och klubbhus. När den är klar eller avbruten börjar en ny säsong
  const PROVP = [3, 6, 10, 15, 22], PROV = [
    { id: 'tee', name: 'Ensam på tee', regel: 'Laget har semester. Bara dina egna kast ger kedjor', far: 'Dina kast ger ×2 per nivå', mal: [40, 55, 75, 95, 115] },
    { id: 'fick', name: 'Händerna i fickorna', regel: 'Du och caddien får inte kasta. Laget sköter allt, och tio Grannungar är redan på plats', far: 'Laget ger ×1,5 per nivå', mal: [75, 95, 110, 125, 145] },
    { id: 'barn', name: 'Barnkalas', regel: 'Bara Grannungarna får vara med i laget', far: 'Varje Grannunge gör laget en halv procent starkare per nivå', mal: [60, 80, 95, 110, 130] },
    { id: 'dyr', name: 'Dyra tider', regel: 'Allt kostar tusen gånger mer', far: 'Allt kostar hälften per nivå', mal: [45, 85, 110, 125, 145] },
    { id: 'vind', name: 'Bara i medvind', regel: 'Utan medvind ger allt en tjugondel. Fynden kommer dubbelt så ofta', far: 'Medvinden blir 50 % starkare per nivå', mal: [75, 105, 120, 135, 155] },
    { id: 'tom', name: 'Tom ryggsäck', regel: 'Ingen utrustning och ingen bag', far: 'Varje säsong börjar med utrustningen för två sorter till i laget, per nivå', mal: [45, 70, 85, 105, 125] },
  ], PROVA = Object.fromEntries(PROV.map(p => [p.id, p]));
  const provar = (s, id) => s.him.nu === id, provN = (s, id) => s.him.p[id] || 0, provSum = s => sum(Object.values(s.him.p)), PROVKRAV = 5, provOppen = s => s.side > 0 && tanda(s) >= PROVKRAV; // prövningarna öppnas när fem stjärnor är tända
  const provSyns = s => { const n = PROV.filter(p => provN(s, p.id)).length; return PROV.slice(0, Math.min(PROV.length, n + 2)); }; // två nya åt gången
  const provMal = (s, id = s.him.nu) => PROVA[id] ? PROVA[id].mal[Math.min(PROVP.length - 1, provN(s, id))] - 5 * dust(s, 'vana') : 0;
  const provStart = (s, id) => { if (!provOppen(s) || !PROVA[id] || provN(s, id) >= PROVP.length || !provSyns(s).includes(PROVA[id])) return false; if (!newSeason(s)) borjaOm(s); s.him.nu = id; if (id === 'barn') s.crew = s.crew.map((n, k) => k ? 0 : n); if (id === 'tom') s.ups = {}; if (id === 'fick') s.crew[0] = Math.max(10, s.crew[0]); s.kast = 0; s.steps++; return true; };
  const provAvbryt = s => { if (!s.him.nu) return false; borjaOm(s); s.steps++; return true; };
  const provKoll = s => { const id = s.him.nu; if (!id || s.kast < provMal(s)) return null; const n = s.him.p[id] = provN(s, id) + 1; borjaOm(s); return { id, n, stoft: stoft(s, PROVP[n - 1]) }; };
  const jump = (s, i = 0) => { // allt börjar om utom samlingar, stjärnor och hemligheter. i: vilken av de tre världarna man valde
    if (s.kast < jumpAt(s) || s.him.nu) return 0; const g = stoft(s, jumpBas(s)); flytta(s, i); s.side++; s.steps++; s.him.vt = 0;
    s.him.nu = ''; s.pok = Math.floor(s.pok * (.05 * dust(s, 'arv') + (s.side > 11 ? .1 : 0))); s.spent = 0; s.perks = dust(s, 'mem') ? { auto: 1, coach: 1 } : {}; s.chains = 0; s.run = 0; s.ups = {}; s.streak = 0; s.rush = 0; s.kast = 0; s.seasonTime = 0; s.crew = CREW.map(() => 0); nySasong(s); starthjalp(s); return g;
  };

  // ---------- Tillstånd ----------
  const ME0 = { sk: 1, hs: 1, hc: 1, bd: 0 }, MEN = { sk: 6, hs: 6, hc: 7, bd: 5 }; // hudfärg, frisyr, hårfärg, skägg och hur många av varje
  const cleanMe = m => Object.fromEntries(Object.keys(ME0).map(k => [k, Number.isInteger(m[k]) && m[k] >= 0 && m[k] < MEN[k] ? m[k] : ME0[k]]));
  const fresh = () => ({
    v: 1, chains: 0, run: 0, total: 0, kast: 0, maxKast: 0, crew: CREW.map(() => 0), ups: {},
    discs: {}, bag: { d: [], f: [], m: [], p: [] }, hand: '', wear: {}, dyed: {}, pok: 0, spent: 0, perks: {}, badges: {},
    taps: 0, perf: 0, aces: 0, streak: 0, bestStreak: 0, finds: 0, seasons: 0, time: 0, seasonTime: 0,
    rush: 0, nextFind: 45, caddie: 0, last: 0, buy: 1, snd: 1, seen: { udde: 1, v22: 1, v23: 1, v24: 1, v25: 1, v26: 1, v27: 1, v28: 1, v29: 1, v30: 1, v31: 1, v33: 1, v34: 1, v35: 1, nylang: 1 }, autoCrew: 1, autoKast: 1, bestRun: 0, resets: 0,
    steps: 0, hired: 0, lifts: 0, stars: {}, wins: 0, q: {}, questDays: 0, pots: 0, dyes: 0, secrets: {}, side: 0, dust: 0, dusts: {}, him: { p: {}, nu: '', f: 0, r: 0, tot: 0, n: 300, ap: 1, tk: 1, o: -1, v: 0, vt: 0, m: '' }, vg: { ...VG0 }, eg: EG0(),
    rec: {}, rounds: 0, chal: 0, chalW: 0, roundDay: '', nick: '', shop: {}, mix: 0, back: 0, gave: 0, got: {},
    own: {}, fit: { ...BARE }, pin: {}, me: { ...ME0 }, birds: 0, races: 0, worst: 0, obs: 0, longOff: 0, rank: 0,
    r9: {}, r18: {}, m9: {}, m18: {}, sig: {}, rund: {}, r18n: 0, tw: 0, clean: 0, hot: 0, fikor: 0, fhn: 0, fhb: 0,
    mot: {}, vun: {}, ap: POTT[0], apw: 0, tur: {}, turn: 0, turw: 0, turb: 0, rents: 0, turf: {}, boss: 0, liga: {}, ligd: 1, ligw: 0, ligb: 0, ligt: 0, lign: 0, ligo: 0, ligr: 0, pun: 0, puw: 0, puf: 0, pub: 0, puh: 0, pul: 1, pud: '', fan: 0, fap: 0, fpb: {}, vecka: Vecka.nytt(), vv: {}, fsd: '', fkn: 0, fkb: 0, fkt: 0, fkw: {}, fkd: {}, ligh: [], lige: {}, ligm: {}, ligs: 0, nytt: {}, vr: {}, vh: {}, vm: {}, vutg: Varld.UTG, pid: 0, vkort: {}, vnat: {}, vdel: '', pro: {}, // turf: startfältet i den senaste turneringen, { k: dag och antal vinster, ids }. boss: 1 när sista bossen öppnades innan gänget växte i version 11, 13 och 18. liga: Gängligan som pågår, se liga.js. ligd: högsta öppna klassen, 1–4, ligw: vunna serier, ligb: bästa placeringen, ligt: högsta klassen man har vunnit i, lign: spelade serier, ligo: serier utan annat än vinster, ligr: vinster efter att ha retats. ligh, lige och ligm: det som står i prisskåpet, se bokfor i liga.js. ligs: vunna särspel i slutspelet. Puttkungen, se puttkung.js: pun: spelade, puw: vunna, puf: vunna utan miss, pub: flest satta puttar, puh: högsta nivån man har vunnit på, pul: högsta öppna nivån, 1–4, pud: dagen man senast blev kung. Öppna fältet, se faltet.js: fan: antal kast, fap: kastarmens poäng, fpb: längsta kastet med varje disc i meter, fsd: discen man kastade med senast. Topplistan, se vanner.js: pid: spelarens nummer på listan, 0 tills man delar första gången, vkort: vännernas kort som koder, vnat: de vänner som kom från topplistan på nätet och deras rekord på Världstouren, vdel: resultaten som de var när man delade senast
    kst: [0, 0, 0, 0, 0, 0, 0, 0, 0], // kasten i rundor: antal, i det gula, rena, summan av hur snett de gick, puttar inom 10 m, satta, försök från 10–20 m, satta, längsta i meter
    slp: [0, 0, 0, 0, 0, 0, 0, 0, 0], sikt: 1, lag: 28, // släppen sedan version 10: antal, i det gula, rena, tog i träd, för tidiga, för sena, antal nära mitten i tid, deras summa i tusendelar (plus 120 för varje) och deras kvadratsumma. sikt: siktets fart, 0 lugn, 1 normal, 2 snabb. lag: användes till och med version 26, då släppet räknades så många tusendelar bakåt
    takt: {}, stil: { a: 0, l: 0, s: 0 }, tforr: {}, sfynd: 0, sakt: 0, tider: {}, sist: {}, vind: 0, gast: {}, // takt: säsongens kort, { rad: stil }. stil: poäng per stil. tforr: förra säsongens kort. sfynd: fynd den här säsongen. sakt: sekunder av säsongen med spelet öppet. tider: snabbaste vägen till varje bana, i sekunder. sist: hur förra säsongen gick. vind: sekunder tills Vindflöjeln går att använda
    kop: 0, // när spelaren senast kopierade sin sparkod
    flyt: [0, 0], // hur jämnt bilden går på telefonen: antal flykter och summan av tusendelar per bildruta
  });
  const rundom = x => { // en pausad runda från utgåva 1 av Världstourens banor: resultatet mot par står kvar och hålet börjar om från utkastet
    if (!x || !x.vt || !Varld.ID[x.vt] || !Array.isArray(x.card) || !Array.isArray(x.mates)) return x; const om = c => Varld.kortom(x.vt, x.dl, c), h = Varld.ID[x.vt].hal[x.h + (x.dl === 2 ? 9 : 0)]; if (!h) return x;
    return { ...x, card: om(x.card), mates: x.mates.map(m => ({ ...m, card: Array.isArray(m.card) ? om(m.card) : [] })), st: 0, sn: 0, lie: 'tee', left: h[1], pos: [0, 0], ruff: 0, fhu: 0, ...(x.foe && Array.isArray(x.foe.card) ? { foe: { ...x.foe, card: om(x.foe.card) } } : 0) };
  };
  const load = raw => { // tål äldre och trasiga sparfiler
    const s = fresh();
    if (!raw || typeof raw !== 'object') return s;
    for (const k in s) if (typeof raw[k] === typeof s[k] && raw[k] !== null) s[k] = raw[k];
    s.vecka = Vecka.ladda(raw.vecka || raw.seen && raw.seen.ve); if (raw.buy === 'max') s.buy = 'max'; if (raw.steps === undefined) s.steps = s.taps;
    s.crew = CREW.map((_, i) => Math.max(0, Math.floor(+(raw.crew || [])[i] || 0)));
    for (const k of ['chains', 'run', 'total', 'pok', 'spent']) if (!isFinite(s[k]) || s[k] < 0) s[k] = 0; for (const k of ['streak', 'bestStreak']) s[k] = Math.max(0, Math.floor(s[k]) || 0);
    for (const k of ['ups', 'discs', 'wear', 'dyed', 'perks', 'badges', 'seen', 'stars', 'q', 'secrets', 'dusts', 'him', 'rec', 'shop', 'got', 'own', 'fit', 'pin', 'me', 'r9', 'r18', 'm9', 'm18', 'sig', 'rund', 'mot', 'vun', 'tur', 'turf', 'liga', 'fpb', 'vkort', 'vnat', 'vv', 'pro', 'nytt', 'vr', 'vh', 'vm']) s[k] = { ...s[k] }; if (!(raw.vutg >= 2)) { for (const id in s.vh) if (Array.isArray(s.vh[id]) && s.vh[id].length === 18) s.vh[id] = Varld.halom(id, s.vh[id]); s.rund = rundom(s.rund); if (s.seen.v20) s.seen.vflytt = 1; } s.vutg = Varld.UTG; for (const id in s.vh) if (!Array.isArray(s.vh[id]) || s.vh[id].length !== 18) delete s.vh[id]; else s.vh[id] = s.vh[id].map(x => x >= 1 && x <= 12 ? Math.floor(x) : 0); for (const id in s.vun) if (!VINST(id).length || !(s.vun[id] >= 1)) delete s.vun[id]; else s.vun[id] = Math.min(3, Math.floor(s.vun[id])); s.ap = s.ap >= POTT[0] ? Math.min(POTT[2], Math.round(s.ap)) : POTT[0];
    if (!s.seen.nylang) { s.seen.nylang = 1; if (s.fpb[NYDISC.id] > 130) delete s.fpb[NYDISC.id]; } for (const id in s.vv) if (typeof s.vv[id] !== 'string' || s.vv[id].length > 420) delete s.vv[id]; // nylang: kasten på 185 meter med nyårsdiscen räknas bort en gång
    if (s.seen.xd && typeof s.seen.xd === 'object') for (const id in s.seen.xd) if (DISC[id] && DISC[id].i >= XD) s.discs[id] = Math.max(+s.discs[id] || 0, Math.floor(+s.seen.xd[id]) || 0); // se minnsNya
    for (const id in s.discs) if (!DISC[id] || !(s.discs[id] >= 1)) delete s.discs[id];
    for (const id in s.pro) { const p = s.pro[id], n = p && Math.floor(+p.n) || 0; if (!PRO[id] || !p || !(n > 0 && n < 1e6)) delete s.pro[id]; else s.pro[id] = { n, ...(p.b ? { b: 1 } : 0), ...(p.sg && typeof p.sg === 'object' ? { sg: Object.fromEntries(Object.keys(p.sg).filter(d => DISC[d]).map(d => [d, 1])) } : 0) }; }
    for (const k of ['kst', 'slp', 'flyt']) s[k] = fresh()[k].map((_, i) => { const x = +(Array.isArray(raw[k]) ? raw[k] : [])[i]; return isFinite(x) && x > 0 ? x : 0; }); if (![0, 1, 2].includes(s.sikt)) s.sikt = 1; if (!(s.lag >= 8 && s.lag <= 70)) s.lag = 28;
    { const h = raw.him && typeof raw.him === 'object' ? raw.him : raw.seen && raw.seen.hi && typeof raw.seen.hi === 'object' ? raw.seen.hi : null, tal = (x, m = 1e9) => isFinite(+x) && +x > 0 ? Math.min(m, +x) : 0; // stjärnhimlen. p: klarade nivåer i prövningarna, nu: prövningen som pågår, f: fångade stjärnfall, r: bråkdelar av stoft, tot: allt stoft man har fått, n: sekunder till nästa stjärnfall, ap och tk: autopiloten och taktiktavlan på eller av, m: stjärnan man har siktat på, o: världen där man senast började om trädet, v: sekunder sedan man kastade själv, vt: sekunder i världen man är i, även borta (den som satt fast längst ut före utgåva 22 får fem timmar tillgodo), g: gåvan när himlen kom
      if (!h) { const n = s.side * (s.side + 2); s.him = { ...fresh().him, tot: n, ...(n ? { g: n } : 0) }; s.dust += n; } // hoppen man redan har gjort ger lika mycket som de ger i dag
      else { const p = h.p && typeof h.p === 'object' ? h.p : {}; s.him = { p: Object.fromEntries(PROV.map(x => [x.id, Math.floor(tal(p[x.id], PROVP.length))]).filter(x => x[1])), nu: PROVA[h.nu] ? h.nu : '', f: Math.floor(tal(h.f)), r: tal(h.r, .999), tot: Math.floor(tal(h.tot, 1e15)), n: tal(h.n, 3600), ap: h.ap ? 1 : 0, tk: h.tk ? 1 : 0, o: h.o >= 0 ? Math.floor(tal(h.o)) : -1, v: 0, vt: h.vt === undefined && s.side >= 16 ? 18000 : tal(h.vt, 1e8), m: DUSTS[h.m] ? h.m : '', ...(h.g ? { g: Math.floor(tal(h.g)) } : 0) }; }
      for (const id in s.dusts) { const n = Math.floor(tal(s.dusts[id], DUSTS[id] ? DUSTS[id].max : 1e4)); if (n) s.dusts[id] = Math.min(n, 1e4); else delete s.dusts[id]; } if (!(s.dust >= 0 && isFinite(s.dust))) s.dust = 0; s.dust = Math.floor(s.dust); }
    { const f = raw.fkn === undefined && raw.seen && Array.isArray(raw.seen.fk) ? raw.seen.fk : [s.fkn, s.fkb, s.fkt, s.fkw, s.fkd], hel = (x, m) => isFinite(+x) && +x > 0 ? Math.min(m, Math.floor(+x)) : 0, d = f[4] && typeof f[4] === 'object' ? f[4] : {}; // Fältkampen, se kampen.js. fkn: spelade, fkb: bästa poängen, fkt: dagar, fkw: vinster mot var och en, fkd: dagens kamp
      [s.fkn, s.fkb, s.fkt] = [hel(f[0], 1e7), hel(f[1], 1000), hel(f[2], 1e6)]; s.fkw = Object.fromEntries(Object.entries(f[3] && typeof f[3] === 'object' ? f[3] : {}).filter(([id, n]) => FALTREK[id] && hel(n, 1e6)).map(([id, n]) => [id, hel(n, 1e6)])); s.fkd = typeof d.dag === 'string' && Array.isArray(d.p) && d.p.length <= 9 && d.p.every(x => typeof x === 'number' && x >= 0 && x <= 100) ? { dag: d.dag.slice(0, 10), p: [...d.p], ...(d.klar ? { klar: 1 } : 0) } : {}; }
    { const f = raw.stil === undefined && raw.seen && Array.isArray(raw.seen.tk) ? raw.seen.tk : []; // se minnsNya
      const tal = x => isFinite(+x) && +x > 0 ? +x : 0, o = (i, k) => ({ ...((f[i] && typeof f[i] === 'object' ? f[i] : raw[k]) || {}) }), st = o(0, 'stil'), rader = x => Object.fromEntries(Object.entries(x).filter(([r, v]) => KORT[+r] && STIL[v]));
      s.stil = Object.fromEntries(STILAR.map(k => [k, Math.min(9999, Math.floor(tal(st[k])))])); s.takt = rader(o(1, 'takt')); for (const r in s.takt) if (+r > locOf(s.kast)) delete s.takt[r]; s.tforr = rader(o(2, 'tforr')); s.tider = Object.fromEntries(Object.entries(o(3, 'tider')).filter(([k, v]) => LOCS[k] && tal(v)).map(([k, v]) => [k, Math.round(v)])); if (f.length) s.sfynd = tal(f[4]); s.sist = { ...s.sist }; for (const k of ['sfynd', 'sakt', 'vind']) s[k] = tal(s[k]); s.gast = GAST[s.gast.id] && s.gast.t > 0 && s.gast.t <= GTID ? { id: s.gast.id, typ: GAST[s.gast.id], t: +s.gast.t } : {}; if (raw.sakt === undefined || raw.sakt < 0) s.sakt = -1; }
    s.vg = lasVg(raw.vg || (raw.seen || {}).vg); s.eg = lasEg(raw.eg || (raw.seen || {}).eg);
    const per = bagTier(s).per; s.bag = Object.fromEntries(SLOTS.map(sl => [sl, [...new Set(Array.isArray((raw.bag || {})[sl]) ? raw.bag[sl] : [])].filter(id => s.discs[id] && DISC[id].slot === sl).slice(0, per)]));
    if (!raw.bag && nDiscs(s)) { // från version 1–3: en disc per sort låg i eq, och en egen färgad disc låg för sig
      packBest(s); s.hand = SLOTS.map(sl => s.bag[sl][0]).find(id => id) || ''; s.wear[s.hand] = Math.max(+raw.worn || 0, s.perf); // alla gamla perfekta kast räknas
      if (raw.dye && raw.dye.base) s.dyed[s.hand] = { ...raw.dye };
    }
    if (!s.discs[s.hand]) s.hand = Object.keys(s.discs)[0] || '';
    for (const id in s.own) if (!CLOTH[id]) delete s.own[id]; for (const k of PARTS) { const p = CLOTH[s.fit[k]]; if (!p || p.slot !== k || !owns(s, p.id)) s.fit[k] = BARE[k]; } s.me = cleanMe(s.me); if (!SHOPS[s.q.dress]) delete s.q.dress; if (!runOk(s.rund)) s.rund = {}; for (const id in s.mot) { const x = s.mot[id] || {}; s.mot[id] = { w: +x.w || 0, l: +x.l || 0, n: Math.min(3, +x.n || 0), ...(x.t > 0 ? { t: Math.floor(+x.t) } : 0) }; }
    for (const id of BARN) { const n = (s.mot[id] || {}).n || 0; let k = s.vun[id] || 0; while (k < n && s.discs[VINST(id)[k].id]) k++; if (k) s.vun[id] = k; } // en telefon med en äldre utgåva känner inte Liam, William eller Wiggo och glömmer hur många discar man har vunnit av dem
    if (raw.boss === undefined && ['patrik', 'robin', 'jonssons', 'tobias'].every(id => (s.mot[id] || {}).n > 0)) s.boss = 1; // den som redan hade öppnat sista bossen har honom kvar
    if (!s.seen.theo && ['patrik', 'robin', 'jonssons', 'tobias', 'dady', 'hoch', 'discking'].every(id => (s.mot[id] || {}).n > 0)) s.boss = 1; // samma sak för den som hade slagit alla innan Theo kom i version 13
    if (!s.seen.lars && ['patrik', 'robin', 'jonssons', 'tobias', 'dady', 'hoch', 'discking', 'theo'].every(id => (s.mot[id] || {}).n > 0)) s.boss = 1; // och innan Lars och Tommy kom i version 18
    if (!Array.isArray(s.turf.ids) || s.turf.ids.length !== 5) s.turf = {};
    if (!Array.isArray(s.liga.mot)) s.liga = {}; s.ligd = Math.max(1, Math.min(4, Math.floor(s.ligd) || 1)); s.ligh = (Array.isArray(s.ligh) ? s.ligh : []).filter(a => Array.isArray(a) && a.length === 10 && a.every((x, i) => i === 8 ? x === 'me' || VINST(x).length > 0 : typeof x === 'number' && x >= 0 && isFinite(x)) && a[1] >= 1 && a[1] <= 4 && a[3] >= 1).slice(-40).map(a => [...a]); for (const [k, n] of [['lige', 5], ['ligm', 3]]) { s[k] = { ...s[k] }; for (const id in s[k]) { const a = s[k][id]; if (id !== 'me' && !VINST(id).length || !Array.isArray(a) || a.length !== n || !a.every(x => typeof x === 'number' && x >= 0 && isFinite(x))) delete s[k][id]; else s[k][id] = [...a]; } } for (const k of ['ligw', 'ligb', 'ligt', 'lign', 'ligo', 'ligr', 'ligs', 'pun', 'puw', 'puf', 'pub', 'puh', 'fan', 'fap']) s[k] = Math.max(0, Math.floor(s[k]) || 0); for (const id in s.fpb) if (!DISC[id] || !(s.fpb[id] > 0 && s.fpb[id] < 190)) delete s.fpb[id]; else s.fpb[id] = Math.round(s.fpb[id] * 10) / 10; if (!DISC[s.fsd]) s.fsd = ''; s.pid = s.pid > 0 && s.pid < 16777216 ? Math.floor(s.pid) : 0; rensaKort(s); s.pul = Math.max(1, Math.min(4, Math.floor(s.pul) || 1));
    if (raw.m9 === undefined) for (const k in s.rec) s.m9[k] = s.rec[k] <= -5 ? 3 : s.rec[k] <= -3 ? 2 : s.rec[k] <= -1 ? 1 : 0; // rekorden från version 3–5 räknas som medaljer
    if (raw.birds === undefined) s.birds = sum(Object.values(s.rec).map(x => Math.max(0, -x))); // rundor från version 3 och 4: minst så många birdies som banrekorden visar
    if (!(raw.seen && raw.seen.udde)) { s.seen.udde = 1; for (const k of ['rec', 'r9', 'r18']) delete s[k][0]; } // Uddetorp fick sina riktiga hål i utgåva 9: rekorden där börjar om, medaljerna är kvar
    if (s.liga.mot && !s.liga.ud && !s.liga.v && !(s.liga.sl && s.liga.sl.t) && !(s.rund.tur && s.rund.tur.liga)) s.liga.ud = 1; // och en liga som pågår byter hål när ingen match är halvspelad, se halv i liga.js
    return s;
  };

  // ---------- Räknare ----------
  const perk = (s, id) => s.perks[id] || 0;
  const locOf = kast => Math.min(LOCS.length - 1, Math.floor(kast / PER_LOC));
  function lengthAt(l) {
    const k = Math.floor(l / PER_LOC), last = LOCS.length - 1;
    if (k >= last) return LOCS[last].at * 2.2 ** (l - last * PER_LOC);
    const f = (l - k * PER_LOC) / PER_LOC, a = LOCS[k].at, b = LOCS[k + 1].at;
    return a * (b / a) ** f;
  }
  const varld = s => s.him.nu ? 0 : s.side; // prövningarna spelas i den första världen, så att de är lika svåra var man än är
  // Allt är dyrare för varje ny värld, 60 gånger i början. Hoppet kräver fem nivåer till varje gång, och de blir allt dyrare, så med fast prisökning tar det till slut stopp.
  // Från Fritt fall räknas ökningen därför ut: 20 (så mycket mer ger världen) gånger a + b / värld (så mycket starkare hinner man bli) delat med det som de fem nivåerna kostar extra
  const FALL = { fran: 16, a: -5, b: 1500 }, DYR = [1];
  const fem = n => { const x = l => l * Math.log(KASTG) + l * l / 20 * Math.log(1 + KASTQ), l = 95 + 5 * n; return Math.exp(x(l) - x(l - 5)); };
  const dyrt = n => { for (let i = DYR.length; i <= n; i++) DYR[i] = DYR[i - 1] * (i < FALL.fran ? WCOST : Math.min(WCOST, 20 * Math.max(6, FALL.a + FALL.b / i) / fem(i))); return DYR[n]; };
  const dear = s => s && varld(s) ? dyrt(varld(s)) : 1;
  const rabatt = s => s ? .1 ** dust(s, 'rea') * .5 ** provN(s, 'dyr') * (provar(s, 'dyr') ? 1000 : 1) : 1;
  const price = s => dear(s) * rabatt(s) * (s && wornSet(s) === 0 ? .95 : 1); // hel stass från Lidl: 5 % billigare lag och kastkraft
  const kastCost = (l0, s) => { const l = s ? Math.max(0, l0 - fria(s) + skift(s)) : l0; return price(s) * (s ? (kort(s, 'a', 9) ? .5 : 1) * (kort(s, 'l', 7) ? 1.3 : 1) : 1) * KAST0 * KASTG ** l * (1 + KASTQ) ** (l * l / 20); }; // nivåerna man har fått gratis i världen gör inte nästa dyrare
  const nextGoal = s => {
    const k = locOf(s.kast);
    if (k < LOCS.length - 1) return { name: LOCS[k + 1].name, at: LOCS[k + 1].at, p: (s.kast - k * PER_LOC) / PER_LOC, left: (k + 1) * PER_LOC - s.kast };
    const len = lengthAt(s.kast), g = GOALS.find(x => len < x.at), i = GOALS.indexOf(g), from = i ? GOALS[i - 1].at : LOCS[k].at;
    return { name: g.name, at: g.at, p: isFinite(g.at) ? Math.log(len / from) / Math.log(g.at / from) : 0, left: 0 };
  };
  const crewCost = (s, k, n = 1) => price(s) * reaLag(s, k) * CREW[k].cost * GROW ** s.crew[k] * (GROW ** n - 1) / (GROW - 1);
  const crewMax = (s, k) => Math.max(0, Math.floor(Math.log(s.chains * (GROW - 1) / (price(s) * reaLag(s, k) * CREW[k].cost * GROW ** s.crew[k]) + 1) / Math.log(GROW) + 1e-9));
  const mileCount = n => { let c = 0; for (const m of MILES) if (n >= m) c++; return c; };
  const nextMile = n => MILES.find(m => m > n) || 0;
  const discLevel = n => { let l = 0; for (const c of COPIES) if (n >= c) l++; return l; };
  const pctAt = (s, d, lvl) => lvl ? RAR[d.rar].pct * (1 + .5 * (lvl - 1)) * (1 + .5 * perk(s, 'bag')) : 0; // varje nivå gör discen 50 % starkare
  const finast = (s, d) => Math.max(1, ...Object.keys(s.discs).map(id => DISC[id].slot === d.slot ? discLevel(s.discs[id]) : 0)); // discen från ett proffs finns bara i ett exemplar, så den är alltid lika fin som spelarens finaste av samma sort
  const discPct = (s, id) => pctAt(s, DISC[id], DISC[id].pro && s.discs[id] ? finast(s, DISC[id]) : discLevel(s.discs[id] || 0));
  const nDiscs = s => Object.keys(s.discs).length;
  // En äldre utgåva slänger discar den inte känner till, men behåller allt i seen. Därför ligger en kopia av de nyare discarna där, så att den som spelar på två enheter inte tappar dem innan båda har uppdaterat
  const XD = 90, minnsNya = s => { const f = s.seen.xd && typeof s.seen.xd === 'object' ? s.seen.xd : {}, x = Object.fromEntries(Object.entries(f).filter(([id]) => !DISC[id])); for (const id in s.discs) if (DISC[id] && DISC[id].i >= XD) x[id] = s.discs[id]; if (Object.keys(x).length) s.seen.xd = x; else delete s.seen.xd; s.seen.tk = [s.stil, s.takt, s.tforr, s.tider, s.sfynd]; s.seen.fk = [s.fkn, s.fkb, s.fkt, s.fkw, s.fkd]; s.seen.hi = { ...s.him, p: { ...s.him.p } }; s.seen.vg = s.vg; s.seen.eg = s.eg; s.seen.ve = s.vecka; }; // och korten på samma sätt
  const bagTier = s => { const n = nDiscs(s); return BAGS.filter(b => n >= b.at).pop(); };
  const bagNext = s => BAGS[BAGS.indexOf(bagTier(s)) + 1];
  const slotSum = (s, sl) => sum(s.bag[sl].map(id => discPct(s, id)));
  const slotMul = (s, sl) => provar(s, 'tom') ? 1 : 1 + slotSum(s, sl) / 100;
  const inBag = (s, id) => s.bag[DISC[id].slot].includes(id);
  const bagPut = (s, id, out) => { // out: discen som får lämna plats när det är fullt
    const sl = DISC[id].slot, b = s.bag[sl]; if (!s.discs[id] || b.includes(id)) return false; if (b.length < bagTier(s).per) { b.push(id); s.steps++; return true; }
    const i = b.indexOf(out); if (i < 0) return false; b[i] = id; s.steps++; return true;
  };
  const bagOut = (s, id) => { const sl = DISC[id].slot; if (!s.bag[sl].includes(id)) return false; s.bag[sl] = s.bag[sl].filter(x => x !== id); s.steps++; return true; };
  const bestIds = (s, sl) => DISCS.filter(d => d.slot === sl && s.discs[d.id]).sort((a, b) => discPct(s, b.id) - discPct(s, a.id) || b.fl[0] - a.fl[0]).slice(0, bagTier(s).per).map(d => d.id);
  const packBest = s => { for (const sl of SLOTS) s.bag[sl] = bestIds(s, sl); };
  const isBest = s => SLOTS.every(sl => slotSum(s, sl) + .5 >= sum(bestIds(s, sl).map(id => discPct(s, id))));
  const brandDiscs = b => VANL.filter(d => d.nk ? b === ' NO'[d.nk] : d.brand === b), brandHave = (s, b) => brandDiscs(b).filter(d => s.discs[d.id]).length;
  const setCount = s => Object.keys(BRANDS).filter(b => brandHave(s, b) === brandDiscs(b).length).length;

  const globalMul = s => {
    let m = 2 ** locOf(s.kast);
    for (let k = 0; k < 10; k++) if (s.ups['g' + k]) m *= 1.5;
    m *= 1 + .02 * Object.keys(s.badges).length;
    m *= (1 + .03 * nDiscs(s)) * (1 + .05 * setCount(s));
    if (!s.him.nu) m *= 1 + POKB * s.pok; // i en prövning räknas varken pokaler eller klubbhus
    m *= 1 + .1 * starSum(s);
    if (!s.him.nu) m *= banX(s) * kappX(s); // den egna banan och minnet från Kapplöpningen
    m *= 1 + .02 * medCount(s); m *= 1 + VTX[0] * vtStamps(s) + VTX[1] * vtMedSum(s);
    m *= (1 + .03 * motSum(s)) * (1 + .05 * Math.min(10, s.turw)) * (1 + .05 * Math.min(10, s.ligw)); // slagna nivåer mot motståndarna, vunna miniturneringar och vunna serier i Gängligan
    m *= 1 + .05 * secretCount(s);
    m *= (1 + .01 * extras(s)) * (wornSet(s) === 5 ? 1.15 : 1) * (dressed(s) ? 1.1 : 1);
    m *= varldX(varld(s)) * (varld(s) >= 22 ? 1 + .02 * tanda(s) : 1);
    m *= 2 ** dust(s, 'pol') * TIOX ** tior(s) * (1 + .005 * dust(s, 'saml') * nDiscs(s)) * (s.sakt >= 0 && s.sakt < 300 ? 2 ** dust(s, 'riv') : 1) * (1 + .05 * dust(s, 'uth') * Math.min(20, Math.max(0, s.sakt) / 60)) * (s.rush > 0 ? 1 : (1 + .5 * dust(s, 'bris')) * (dust(s, 'lugn') ? 3 : 1) * (provar(s, 'vind') ? .05 : 1)); // stjärnhimlen
    if (kort(s, 's', 2)) m *= 1 + .02 * Math.min(25, s.sfynd); if (kort(s, 's', 6)) m *= 1 + .005 * nDiscs(s); m *= fokus(s, 's');
    return m;
  };
  const nyast = s => { let k = CREW.length - 1; while (k > 0 && !s.crew[k]) k--; return k; };
  const crewEach = (s, k) => { const u = 3 * (1 + .15 * dust(s, 'utb')); return CREW[k].prod * 2 ** mileCount(s.crew[k]) * (s.ups['c' + k + 'a'] ? u : 1) * (s.ups['c' + k + 'b'] ? u : 1) * (dust(s, 'stjl') && k > nyast(s) - 3 ? 5 : 1); };
  const dubblingar = s => sum(s.crew.map(mileCount)), sorter = s => s.crew.filter(n => n >= 50).length;
  const laget = s => (kort(s, 'l', 1) ? 1.3 : 1) * (kort(s, 'l', 2) ? 1 + .02 * dubblingar(s) : 1) * (kort(s, 'l', 6) ? 1 + .05 * sorter(s) : 1) * (kort(s, 'l', 7) ? 1.6 : 1) * (kort(s, 'l', 8) ? 1 + .02 * Math.min(60, s.seasonTime / 60) : 1) * (kort(s, 'l', 9) ? 1.5 : 1) * (kort(s, 'a', 5) ? 1 + .03 * Math.min(20, s.streak) : 1) * (gastar(s, 'lag') ? 2 : 1) * fokus(s, 'l') * (1 + .005 * ((varld(s) ? 1 : 0) + (varld(s) >= 9 ? 1 : 0) + provN(s, 'barn')) * s.crew[0]) * (1 + .01 * dust(s, 'folk') * dubblingar(s)) * (1 + .1 * dust(s, 'sprid') * sorter(s)) * (1 + .02 * dust(s, 'varm') * Math.min(20, s.streak)) * (s.him.nu ? 1 : 1 + .02 * dust(s, 'hus') * perk(s, 'house')) * (dust(s, 'gemen') ? 1 + .01 * s.crew[0] : 1) * (s.him.v > 60 ? 1.5 ** dust(s, 'vila') : 1) * 1.4 ** dust(s, 'evL') * 1.5 ** provN(s, 'fick') * (provar(s, 'tee') ? 0 : 1);
  const crewMul = s => slotMul(s, 'd') * (1 + cloth(s, 's')) * (s.him.nu ? 1 : 1.5 ** perk(s, 'house')) * 3 ** dust(s, 'fold') * laget(s);
  const crewCps = (s, k) => s.crew[k] * crewEach(s, k) * (stjarna(s) === k ? stjX(s) : 1) * globalMul(s) * crewMul(s);
  const stjX = s => (kort(s, 'l', 5) ? 1.5 : 1) * (1 + dust(s, 'kapt'));
  const stjarna = s => { let b = -1, m = 0; if (stjX(s) > 1) for (let k = 0; k < CREW.length; k++) { const x = s.crew[k] * crewEach(s, k); if (x > m) { m = x; b = k; } } return b; }; // de som ger mest i laget, när kortet Stjärnspelare gäller eller Kaptenen lyser
  const lagCps = s => { let t = 0, m = 0; for (let k = 0; k < CREW.length; k++) { const x = s.crew[k] * crewEach(s, k); t += x; if (x > m) m = x; } t += m * (stjX(s) - 1); return t * globalMul(s) * crewMul(s); };
  const cps = s => { const l = lagCps(s); return varld(s) < 4 ? l : l + (dust(s, 'skug') ? perfMul(s) : 2) * (varld(s) >= 7 ? 2 : 1) * tapBase(s, l); }; // skuggan i den femte världen kastar ett bra kast i sekunden
  const rushX = s => (dust(s, 'gale') ? 10 : 5) * (kort(s, 's', 8) ? 1.5 : 1) * (1 + .5 * provN(s, 'vind')) * (dust(s, 'orkan') ? 2.5 : 1) * 1.3 ** dust(s, 'evS');
  const vindTid = s => (s.ups.ring ? 2 : 1) * (varld(s) >= 13 ? 2 : 1) * (kort(s, 's', 4) ? 1.5 : 1) * (1 + cloth(s, 'x')) * (wornSet(s) === 3 ? 1.5 : 1) * (1 + .4 * dust(s, 'vindt'));
  const rushMul = s => s.rush > 0 ? rushX(s) : 1;
  const tapBase = (s, l = lagCps(s)) => (1.19 ** s.kast * globalMul(s) + l * ((s.ups.grip ? .01 : 0) + (s.ups.mars ? .03 : 0) + (kort(s, 'l', 4) ? .05 : 0))) * (kort(s, 'a', 4) ? 2 : 1) * (gastar(s, 'arm') ? 3 : 1) * fokus(s, 'a') * slotMul(s, 'p') * (1 + .25 * wornLevel(s)) * (1 + cloth(s, 't')) * (wornSet(s) === 4 ? 1.4 : 1) * ((dust(s, 'twin') ? 2 : 1) + dust(s, 'trip')) * 1.5 ** (dust(s, 'jarn') + dust(s, 'evA')) * (1 + .01 * dust(s, 'lang') * s.kast) * (dust(s, 'kanon') ? 8 : 1) * 2 ** provN(s, 'tee') * (provar(s, 'fick') ? 0 : 1);
  const zone = s => .13 * (s.ups.towel ? 1.3 : 1) * (s.ups.lens ? 1.4 : 1) * (1 + .2 * dust(s, 'mag')) * (kort(s, 'a', 1) ? 1.4 : 1) * (gastar(s, 'zon') ? 1.8 : 1); // gula zonens bredd, andel av mätaren
  const GOOD = .2; // bra-zon på var sida om den gula
  const perfMul = s => (5 + 2 * perk(s, 'eye')) * (1 + .25 * dust(s, 'prec')) * (kort(s, 'a', 8) ? 1.6 : 1);
  const streakMul = s => 1 + Math.min((s.ups.boots ? 2 : 1) + (kort(s, 'a', 2) ? 1 : 0) + dust(s, 'svit'), s.streak * (kort(s, 'a', 2) ? .2 : .1));
  const aceP = s => .04 * (s.ups.arm ? 2 : 1) * (kort(s, 'a', 6) ? 2 : 1) * (gastar(s, 'ace') ? 5 : 1) * (1 + cloth(s, 'h')) * (1 + .5 * dust(s, 'ace')), aceX = s => (kort(s, 'a', 6) ? 12 : 6) * (1 + .5 * dust(s, 'ess'));
  const offRate = s => dust(s, 'sun') || kort(s, 'l', 3) ? 1 : s.ups.lamp ? .75 : .5;
  const offHours = s => Math.max(dust(s, 'sun') ? 24 : 0, 8 + 4 * perk(s, 'night')) + (wornSet(s) === 1 ? 4 : 0) + (kort(s, 'l', 3) ? 6 : 0);

  const TAK = 1e300, earn = (s, x) => { for (const k of ['chains', 'run', 'total']) s[k] = Math.min(TAK, s[k] + x); if (s.run > s.bestRun) s.bestRun = s.run; return x; };

  // q: 0 = OB, 1 = bra, 2 = perfekt
  const doThrow = (s, q, rnd = Math.random, own = true) => {
    let mul = 1, kind = 'ob', eko = 0, radd = 0, till = 0; if (q === 0 && own && dust(s, 'radd') && rnd() < .4 * dust(s, 'radd')) { q = 1; radd = 1; }
    if (q === 2) {
      s.perf++; s.streak++; if (s.streak > s.bestStreak) s.bestStreak = s.streak; if (s.streak > (s.q.best || 0)) s.q.best = s.streak; if (own && s.hand) s.wear[s.hand] = (s.wear[s.hand] || 0) + 1;
      mul = perfMul(s) * streakMul(s); kind = 'perf'; if (kort(s, 'a', 7) && s.perf % 5 === 0) mul *= 3; if (dust(s, 'tio') && s.perf % 10 === 0) mul *= 10; if (own && dust(s, 'metro')) till = 3 * lagCps(s);
      if (rnd() < aceP(s)) { s.aces++; mul *= aceX(s); kind = 'ace'; }
      if (dust(s, 'eko') && rnd() < .25 * dust(s, 'eko')) { mul *= 2; eko = 1; }
    } else if (q === 1) { mul = own && kort(s, 'a', 8) ? 0 : 2; kind = 'good'; }
    else if (own && !gastar(s, 'svit')) s.streak = kort(s, 'a', 3) ? Math.floor(s.streak / 2) : 0;
    if (own) { s.taps++; s.steps++; s.him.v = 0; if (typ(s) === 'prick') { if (q === 2) poang(s, 'prick', 1); else s.vg.a.prick = 0; } else if (q === 2 && s.streak % 20 === 0) poang(s, 'prick', 1); }
    return { kind, eko, radd, got: earn(s, (tapBase(s) * mul + till) * rushMul(s)) };
  };

  const kopt = s => { if (s.vg.t === 'vila') s.vg.a.vila = 0; }; // i Tålamodet börjar klockan om vid varje köp
  const buyCrew = (s, k, n) => {
    const c = crewCost(s, k, n);
    if (n < 1 || c > s.chains * (1 + 1e-12)) return false; kopt(s);
    s.chains = Math.max(0, s.chains - c); s.crew[k] += n; s.hired += n; s.steps++; return true;
  };
  const crewOpen = (s, k) => k <= locOf(s.kast) && !(k && provar(s, 'barn'));
  const kastN = (s, want) => { // hur många nivåer och vad de kostar
    let n = 0, c = 0; const lim = want === 'max' ? 400 : want;
    while (n < lim) { const x = kastCost(s.kast + n, s); if (want === 'max' && c + x > s.chains) break; c += x; n++; }
    return n ? { n, c } : { n: 1, c: kastCost(s.kast, s) };
  };
  const buyKast = (s, n = 1) => {
    let c = 0; for (let i = 0; i < n; i++) c += kastCost(s.kast + i, s);
    if (c > s.chains) return false; kopt(s);
    s.chains -= c; s.kast += n; s.lifts += n; s.steps++; if (s.kast > s.maxKast && !s.him.nu) s.maxKast = s.kast; return true;
  };
  const upCost = (s, u) => u.cost * dear(s) * rabatt(s);
  const upOpen = (s, u) => !s.ups[u.id] && !provar(s, 'tom') && u.need(s);
  const buyUp = (s, id) => { const u = UP[id]; if (!u || !upOpen(s, u) || upCost(s, u) > s.chains) return false; kopt(s); s.chains -= upCost(s, u); s.ups[id] = 1; s.steps++; return true; };

  // ---------- Fynd ----------
  const findGap = (s, rnd = Math.random) => (70 + rnd() * 70) / ((s.ups.net ? 1.3 : 1) * (kort(s, 's', 1) ? 1.4 : 1) * (kort(s, 's', 9) ? 1.6 : 1) * (1 + cloth(s, 'b')) * (wornSet(s) === 2 ? 1.3 : 1) * (1 + .5 * dust(s, 'nos')) * (provar(s, 'vind') ? 2 : 1) * (typ(s) === 'skatt' ? 4 : 1));
  const rollDisc = (s, rnd = Math.random) => {
    const luck = Math.min(3, slotMul(s, 'm')); // midrange höjer chansen på ovanligare discar
    const w = RAR.map((r, i) => i ? r.w * luck : r.w); let x = rnd() * sum(w), r = 0;
    while (x > w[r] && r < 3) x -= w[r++];
    const pool = VANL.filter(d => d.rar === r); return pool[Math.floor(rnd() * pool.length)];
  };
  const giveDisc = (s, d) => {
    const before = discLevel(s.discs[d.id] || 0); s.discs[d.id] = (s.discs[d.id] || 0) + 1;
    const lvl = discLevel(s.discs[d.id]);
    const inn = before === 0 && s.bag[d.slot].length < bagTier(s).per; if (inn) s.bag[d.slot].push(d.id); if (!s.hand) s.hand = d.id; // finns det plats åker den rakt ner i bagen
    return { disc: d, isNew: before === 0, up: lvl > before, lvl, inn };
  };
  const takeFind = (s, rnd = Math.random) => {
    s.finds++; s.sfynd++; if (dust(s, 'burk')) s.pots++; const x = rnd(), vind = () => { const t = Math.round(20 * vindTid(s)); s.rush = Math.max(s.rush, t); return t; }; if (varld(s) >= 2 && (x < .34 || x >= .64)) vind();
    if (s.finds === 1 || x < .34) { const d = rollDisc(s, rnd); if (s.finds > 5 && rnd() < .22) return { type: 'owned', disc: d, who: Math.floor(rnd() * Math.min(9, locOf(s.maxKast) + 1)) }; { const g = giveDisc(s, d); if (dust(s, 'tvad')) { const h = giveDisc(s, d); g.lvl = h.lvl; g.up = g.up || h.up; } return { type: 'disc', ...g }; } } // owned: någon har skrivit sitt namn på den, så spelaren får välja
    if (x < .64) return { type: 'rush', t: vind() };
    return { type: 'bag', got: earn(s, Math.max(cps(s) * 90, tapBase(s) * 25) * slotMul(s, 'm') * (kort(s, 's', 7) ? 4 : 1) * 3 ** dust(s, 'skatt')) };
  };

  const BACK = [2, 3, 5, 9]; // hittelön i färgburkar per sällsynthet
  const returnDisc = (s, d) => { s.back++; s.steps++; s.pots += BACK[d.rar]; const pool = VANL.filter(x => x.rar === 2); return { pots: BACK[d.rar], thanks: s.back % 5 ? null : giveDisc(s, pool[Math.floor(Math.random() * pool.length)]) }; };

  // ---------- Säsong ----------
  const POK0 = 3e6, POKE = .14, POKB = .05;
  const pokM = s => (s.side >= 3 ? 2 : 1) * (s.side >= 20 ? 2 : 1) * (1 + .25 * dust(s, 'pok') + .1 * dust(s, 'evT')) * (dust(s, 'evig') ? 2 : 1), pokGain = s => s.him.nu ? 0 : Math.min(1e200, Math.floor((s.run / (POK0 * dear(s))) ** POKE * pokM(s) + 1e-9));
  const pokNextAt = s => POK0 * dear(s) * ((pokGain(s) + 1) / pokM(s)) ** (1 / POKE);
  const seasonOpen = s => s.seasons > 0 || s.maxKast >= 30;
  const nySasong = s => { s.tforr = { ...s.tforr, ...s.takt }; s.takt = {}; s.sfynd = 0; s.sakt = 0; s.vind = 0; };
  const pokX = (s, g = pokGain(s)) => (1 + POKB * (s.pok + g)) / (1 + POKB * s.pok); // så mycket mer allt ger om man avslutar nu
  // Allt som hör till säsongen nollställs, och sedan läggs det som följer med tillbaka
  const borjaOm = s => { nySasong(s); s.him.nu = ''; s.seasonTime = 0; s.chains = 0; s.run = 0; s.ups = {}; s.streak = 0; s.rush = 0; s.kast = 0; s.crew = CREW.map(() => 0); starthjalp(s); };
  const starthjalp = s => { s.kast = 8 * perk(s, 'start') + 10 * dust(s, 'morg') + fria(s); s.crew = CREW.map((_, k) => (k < 2 * perk(s, 'gang') ? 10 : 0) + (k < 5 ? 10 * dust(s, 'bank') : 0)); if (dust(s, 'cad')) s.ups.caddie = 1; const n = 2 * provN(s, 'tom'); for (let k = 0; k < Math.min(CREW.length, n); k++) for (const id of ['c' + k + 'a', 'c' + k + 'b', 'g' + k, special[k][0]]) s.ups[id] = 1; };
  const sasStoft = s => s.side ? 1 + Math.floor(s.side / 3) + ranta(s, .02) : 0; // för en säsong som avslutas när mätaren är full
  const newSeason = s => {
    const g = pokGain(s); if (g < 1) return 0;
    s.sist = { n: s.seasons + 1, kast: s.kast, tid: Math.max(0, Math.round(s.sakt)), pok: g, lag: sum(s.crew), fynd: s.sfynd }; const p = stilPoang(s), lek = dust(s, 'lek') ? 2 : 1; for (const st of STILAR) s.stil[st] += p[st] * lek; const full = pokX(s, g) >= BRA, n0 = s.vg.n; s.sist.stoft = s.side && full ? stoft(s, sasStoft(s)) : 0; borjaOm(s);
    s.pok += g; if (!s.seasons) s.seen.v27 = 1; s.seasons++; s.steps++; starthjalp(s); if (full) { poang(s, 'krets', 1); if (s.seasons > 1) dagMat(s, 1); } s.sist.niv = s.vg.n - n0;
    return g;
  };
  const buyPerk = (s, id) => {
    const p = PERK[id], n = perk(s, id); if (!p || n >= p.max || p.cost(n) > s.pok - s.spent) return false;
    s.spent += p.cost(n); s.perks[id] = n + 1; s.steps++; return true;
  };

  // Allt i klubben man har råd med just nu, det billigaste först
  const perkPlan = s => { const n = { ...s.perks }, plan = []; let left = s.pok - s.spent; for (;;) { const p = PERKS.filter(x => (n[x.id] || 0) < x.max).sort((a, b) => a.cost(n[a.id] || 0) - b.cost(n[b.id] || 0))[0]; if (!p || p.cost(n[p.id] || 0) > left) return plan; left -= p.cost(n[p.id] || 0); n[p.id] = (n[p.id] || 0) + 1; plan.push(p.id); } };

  const checkBadges = s => { const got = []; for (const b of BADGES) if (!s.badges[b.id] && b.ok(s)) { s.badges[b.id] = 1; got.push(b); } return got; };

  // ett steg av spelet, dt i sekunder
  const tick = (s, dt, ev) => {
    s.him.v += dt; s.him.vt += dt; s.time += dt; s.seasonTime += dt; if (s.sakt >= 0) s.sakt += dt; if (s.vind > 0) s.vind = Math.max(0, s.vind - dt); if (s.gast.t > 0) s.gast.t = Math.max(0, s.gast.t - dt);
    const r = Math.min(dt, s.rush); earn(s, cps(s) * (dt + r * (rushX(s) - 1))); s.rush = Math.max(0, s.rush - dt);
    if (s.ups.caddie) { s.caddie += dt; const ct = dust(s, 'cad') ? 2 : 4; while (s.caddie >= ct) { s.caddie -= ct; const t = doThrow(s, 1, Math.random, false); ev && ev('caddie', t); } }
    vagKoll(s); egTick(s, dt); if (typ(s) === 'vila') poang(s, 'vila', dt); const sj = sjalv(s);
    if (sj && s.perks.coach && s.autoKast) { let n = 0; const iv = dust(s, 'tran'); while (n++ < (iv ? 25 : 5) && kastCost(s.kast, s) < s.chains * (iv ? 1 : .5)) { buyKast(s); ev && ev('kast'); } }
    if (dust(s, 'tavla') && s.him.tk) somForra(s);
    if (sj && dust(s, 'mat')) for (const u of UPS) if (upOpen(s, u) && upCost(s, u) < s.chains * .5) { buyUp(s, u.id); ev && ev('pryl', u); }
    if (sj && s.perks.auto && s.autoCrew) for (let k = CREW.length - 1; k >= 0; k--) { const iv = dust(s, 'snabb'); let n = 0; while (n++ < (iv ? 10 : 1) && crewOpen(s, k) && crewCost(s, k) < s.chains * (iv ? .5 : .12)) buyCrew(s, k, 1); }
  };
  const offline = (s, sec) => { // tid borta → intjänat
    s.rush = 0; s.him.vt += Math.min(sec, 86400); if (sec > 60) s.him.v = Math.max(s.him.v, sec); const sk = s.sakt; if (sec > 300 && sk >= 0) s.sakt = Math.max(sk, 300); // Rivstarten räcker bara i fem minuter, även när man är borta
    const t = Math.min(sec, offHours(s) * 3600), got = cps(s) * t * offRate(s) * slotMul(s, 'f'); s.sakt = sk;
    const fall = fallBorta(s, sec); earn(s, got); s.rush = 0; s.longOff = Math.max(s.longOff, sec); s.time += t; s.seasonTime += t; egTick(s, sec); const niv = s.vg.t === 'vila' ? poang(s, 'vila', Math.min(sec, 86400)) : sec >= 3600 ? poang(s, 'vila', Math.min(sec, 86400)) : 0; return { t, sec, got, fall, niv };
  };

  // ---------- Hur starkt spelaren är: laget och ett eget kast var tredje sekund. Används för att visa vad ett köp eller kort är värt ----------
  const kraft = s => cps(s) + tapBase(s) * perfMul(s) * .33;
  const vinst = (s, prova, tillbaka) => { const a = kraft(s); prova(); const b = kraft(s); tillbaka(); return b / a - 1; };
  const vinstLag = (s, k, n) => vinst(s, () => { s.crew[k] += n; }, () => { s.crew[k] -= n; }), vinstKast = (s, n) => vinst(s, () => { s.kast += n; }, () => { s.kast -= n; });
  const vinstPryl = (s, id) => vinst(s, () => { s.ups[id] = 1; }, () => { delete s.ups[id]; }), vinstKort = (s, r, st) => { const g = s.takt[r]; return vinst(s, () => { s.takt[r] = st; }, () => { if (g) s.takt[r] = g; else delete s.takt[r]; }); };

  // Tiden från säsongens början till en bana, med spelet öppet. sakt är −1 den säsong som pågick när tiderna infördes
  const banTid = (s, k) => { if (s.sakt < 0 || s.him.nu) return null; const t = Math.max(1, Math.round(s.sakt)), b = s.tider[k] || 0; if (!b || t < b) s.tider[k] = t; return { t, b, ny: !!b && t < b }; };
  // Laget letar också medan man är borta: en disc per två timmar, högst fyra, och två till med hunden
  const hittat = (s, sec, rnd = Math.random) => Array.from({ length: Math.min(4, Math.floor(sec / 7200)) + (sec >= 7200 && kort(s, 's', 3) ? 2 : 0) }, () => giveDisc(s, rollDisc(s, rnd)));

  // ---------- Målen: det närmaste, det här säsongen räcker till och det långt fram ----------
  const BRA = 1.5; // allt ger ×1,5: ett bra läge att avsluta säsongen
  const nastaDubbling = s => { let b = null; s.crew.forEach((n, k) => { const m = nextMile(n); if (!n || !m || !crewOpen(s, k)) return; const c = crewCost(s, k, m - n); if (!b || c < b.c) b = { k, c, kvar: m - n, p: (n - (MILES.filter(x => x <= n).pop() || 0)) / (m - (MILES.filter(x => x <= n).pop() || 0)) }; }); return b; };
  const nastaMast = s => { const nu = stilPoang(s); return STILAR.map(st => { const n = mastare(s, st), m = MAST[n]; return m ? { st, r: n + 1, kvar: m - s.stil[st], nu: nu[st], p: (s.stil[st] - (MAST[n - 1] || 0)) / (m - (MAST[n - 1] || 0)) } : null; }).filter(Boolean).sort((a, b) => b.p - a.p || b.nu - a.nu)[0] || null; };
  const malen = s => { // p: hur långt man har kommit, 0–1. klart: går att göra nu
    const L = locOf(s.kast), nu = [], sasong = [], langt = [], at = jumpAt(s), val = valbara(s).length;
    if (s.him.nu) nu.push({ id: 'prov', v: s.him.nu, n: provMal(s), p: Math.min(1, s.kast / provMal(s)) });
    if (val) nu.push({ id: 'kort', n: val, p: 1, klart: 1 });
    if (typ(s)) nu.push({ id: 'vag', p: s.vg.t === 'kapp' ? Math.min(1, kappLage(s)) : s.vg.t === 'rea' ? 0 : egna(s) / VTAK });
    if (L < 9) nu.push({ id: 'bana', k: L + 1, n: (L + 1) * PER_LOC - s.kast, p: s.kast % PER_LOC / PER_LOC }); else if (!s.him.nu) nu.push({ id: 'hopp', n: Math.max(0, at - s.kast), p: Math.min(1, (s.kast - 90) / (at - 90)), klart: s.kast >= at ? 1 : 0 });
    const d = nastaDubbling(s); if (d) nu.push({ id: 'dubbel', ...d });
    if (!seasonOpen(s)) sasong.push({ id: 'oppna', p: s.maxKast / 30 }); else { const g = pokGain(s), x = pokX(s, g); sasong.push({ id: 'pokal', g, x, p: Math.min(1, (x - 1) / (BRA - 1)), klart: g > 0 && x >= BRA ? 1 : 0 }); }
    if (s.q.day) { const q = questsOf(s.q.day), n = q.filter(x => s.q.done[x.q.id]).length; if (n < 3) sasong.push({ id: 'dag', n, p: (n + Math.max(0, ...q.filter(x => !s.q.done[x.q.id]).map(x => Math.min(.99, questHave(s, x) / x.n)))) / 3 }); }
    if (locOf(s.maxKast) < 9) sasong.push({ id: 'ny', k: locOf(s.maxKast) + 1, p: s.kast / ((locOf(s.maxKast) + 1) * PER_LOC) });
    const m = nastaMast(s); if (m && (L > 0 || s.seasons)) langt.push({ id: 'mast', ...m });
    if (L < 9 || s.side) langt.push({ id: 'varld', p: Math.min(1, s.kast / at), n: Math.max(0, at - s.kast) });
    if (s.side) { const pris = x => nas(s, x) ? x.cost(dust(s, x.id)) : vagPris(s, vagen(s, x.id) || []), m = DUSTS[s.him.m], a = m && dust(s, m.id) < m.max && pris(m) ? [m, pris(m)] : DUST.filter(x => nas(s, x) && dust(s, x.id) < x.max).map(x => [x, pris(x)]).sort((x, y) => x[1] - y[1])[0]; if (a) langt.push({ id: 'stjarna', v: a[0].id, n: a[1], p: Math.min(1, s.dust / a[1]) }); }
    const p = nearest(s, 1)[0]; if (p) langt.push({ id: 'plagg', c: p.id, p: Math.min(1, p.have(s, new Date()) / p.goal) });
    return { nu, sasong, langt };
  };

  for (const list of [LOCS, CREW, UPS, PERKS, DUST, BADGES, SHOPS, CLOTHES, RIVALS, SECRETS, FIKA]) for (const o of list) for (const k of ['text', 'how', 'perk']) if (typeof o[k] === 'string') o[k] = o[k].replace(/(\d) (?=[\d%×])/g, '$1' + NB); // 5 % hålls ihop även i texterna
  for (const a of [...REGEL.filter(Boolean), ...KORT.slice(1).flatMap(r => Object.values(r))]) a[1] = a[1].replace(/(\d) (?=[\d%×])/g, '$1' + NB);

  return { GAST, GTID, gaster, gastar, taGast, kraft, vinstLag, vinstKast, vinstPryl, vinstKort, banTid, hittat, BRA, nastaDubbling, nastaMast, malen, STIL, STILAR, FOKUS, MAST, KORT, mastare, kort, antalKort, fokus, radFri, valbara, taKort, somForra, stilPoang, VIND, vinden, vindTid, REGEL, regler, dubblingar, sorter, aceX, pokX, lagCps, minnsNya, LOCS, CREW, UPS, UP, RAR, DISCS, DISC, VANL, VINST, vunSum, spelarOm, taVinst, taAlla, POTT, aceVinst, maker, BRANDS, SLOTS, SLOT, COPIES, PLAST, BAGS, PRICE, PERKS, PERK, BADGES, PER_LOC, GOOD, SUF, SUFN,
    fresh, load, perk, locOf, lengthAt, kastCost, kastN, nextGoal, crewCost, crewMax, crewOpen, nextMile, mileCount, crewEach, crewCps, cps, globalMul, crewMul,
    tapBase, rushMul, earn, zone, perfMul, streakMul, aceP, offRate, offHours, doThrow, buyCrew, buyKast, upOpen, upCost, buyUp,
    findGap, takeFind, discLevel, discPct, pctAt, giveDisc, rollDisc, nDiscs, bagTier, bagNext, slotSum, inBag, bagPut, bagOut, packBest, isBest, brandDiscs, brandHave, setCount, returnDisc, pokGain, pokNextAt, seasonOpen, newSeason, buyPerk, perkPlan, checkBadges, tick, offline,
    PRO, PRODISC, NYDISC, nyarLang, taNyar, proN, borta, egnaDiscar, nyttMote, proKlar, proKraft, proLe, proTar, proLamnar, proSkriver, signerad, proDisc, allaDiscar,
    BANA, KNEP, STA, SIKT, nyV, gamla, ritad, roundHoles, roundHole, reach, rackFor, roundRel, relTxt, recCount, recBest, sigCount, finishRound, PAY, hotMul, payUnit, FIKA, fikaOf, eatFika, standing, motW, motSum, sumW, sumL, MEDAL, GOAL, PRIZE, medal, medFor, medCount, medGive, golds, STAMPS, stampOk, holesOf, vtOpen, vtSpel, vtStamp, vtStamps, vtMed, vtMedSum, VTX, VTPOTS, packRun, openRun, newRun, packRound, readRound, packGift, readGift, minut, nyttId, mittKort, kortSig, packKort, readKort, readKorten, vanner, rensaKort, welcome4, BACK, canGive, giveAway, takeGift, shopOf, shopSold, buyDisc,
    RIVALS, KOMPISAR, DUEL_THROWS, PTS, starSum, rivalOpen, rivalThrow, duelZone, winDuel, dayKey, questsOf, newDay, questHave, checkQuests,
    SHOPS, PARTS, PART, CLOTHES, CLOTH, BARE, owns, nOwn, extras, topTier, cloth, wornSet, wornFrom, dressed, wearDress, wearRandom, newTitle, setHave, wearIt, wearSet, checkFit, nearest, TITLES, level, titleOf, lookOf, packLook, readLook, MEN,
    WORN, wornLevel, vana, slit, ARM, armNiva, armMul, FALTREK, LOAN, DYE_COST, dyeFree, setDye, SECRETS, secretCount, findSecret, jumpAt, jumpOpen, jumpGain, nastaRegel, varldX, narmare, jumpFull, mir, worldName, SIDEX, DUST, DUSTS, GRENAR, MITT, LANK, GRANN, FLEST: DUST.length - GRENAR.length, POL, POLKRAV, TIOX, tior, grenN, last, nas, vagen, vagPris, buyVag, lagt, farOm, omTrad, dust, buyDust, tanda, stoft, stoftFor, stoftX, fallGap, taFall, fallBorta, PROV, PROVA, PROVP, provar, provN, provSum, provOppen, PROVKRAV, sasStoft, provSyns, provMal, provStart, provAvbryt, provKoll, jump, rushX,
    SKIFT, VTAK, egna, REA, KAPPT, MINNEN, SORT, SORTA, typ, fria, besokt, minne, minnen, sjalv, reaNu, skift, reaK, handelser, hander, vagval, hemMat, gavan, valjHar, kappX, kappLage, vagKoll, poang,
    RITN, BYGGT, FINT, DAGMAX, GTAK, egOppen, byggda, ritning, banP, funna, banX, egStart, lag3, jobb, nastaHal, egPris, egTid, rad4, egBygg, egTick, egByt, folk, fee, taFee, minBana, packBana, readBana, banKod, taBana, taMat,
    fmt, fmtLen, fmtLenK, fmtT, POKB };
})();
if (typeof module !== 'undefined') module.exports = G;
