// Schermen, bedieningspaneel en de spellus: verbindt invoer, match, weergave en geluid.
(function (BB) {
  'use strict';
  const $ = id => document.getElementById(id);
  const { LAAD, STOP, VUUR, GADGET, masker, voerUit } = BB.opdracht;
  const STANDAARD = ['De Klinknagels', 'De Zoutlopers'];
  const canvas = $('veld');
  const weergave = new BB.Weergave(canvas);
  let match, instelling, scherm = 'menu', terugNaar = 'menu', modus = 'duel', arenaKeus = 0;
  let vorige = 0, rest = 0, stilstand = 0, melding = 0, stil = 0;
  let samen = null;                // online: koppelt deze match aan die op het andere toestel

  const opdracht = c => { if (samen) samen.doe(c); else voerUit(match, c); };
  const magSturen = () => !samen || samen.eigen;

  // ---------- schermen ----------

  function toon(naam) {
    scherm = naam;
    document.querySelectorAll('.scherm').forEach(s => { s.hidden = s.id !== 's-' + naam; });
    $('hud').hidden = !['spel', 'pauze'].includes(naam);
    const knop = document.querySelector(`#s-${naam} [data-eerst]`);
    if (knop) knop.focus({ preventScroll: true });
    else if (document.activeElement) document.activeElement.blur();
  }

  function openInstellen(nieuweModus) {
    modus = nieuweModus;
    $('s-instellen').classList.toggle('oefenen', modus === 'oefenen');
    $('s-instellen').classList.toggle('netspel', modus === 'online');
    $('instel-titel').textContent = { oefenen: 'Oefenen', online: 'Nieuw spel online' }[modus] || 'Nieuwe match';
    $('start-knop').textContent = modus === 'online' ? 'Maak de code' : 'Start';
    toon('instellen');
  }

  function start(keuzes) {
    instelling = keuzes;
    invoer.wis();
    match = samen = null;          // gebeurtenissen tijdens de opbouw horen nog bij niemand
    const toeval = keuzes.zaad ? BB.teken.toeval(keuzes.zaad) : Math.random;   // enkel een online match heeft een zaad
    const nieuw = new BB.Match({ ...keuzes, toeval, meld: gebeurtenis });
    match = nieuw;
    if (keuzes.zaad) samen = new BB.Samenspel(match, BB.online.ploeg, s => BB.online.stuur({ t: 'zet', s }),
      () => stopOnline('De twee computers lopen niet meer gelijk. Maak een nieuw spel.'));
    document.body.classList.toggle('samen', !!samen);
    weergave.nieuweMatch(match);
    rest = stilstand = stil = 0;
    $('reset').hidden = !match.oefenen;
    toon('spel');
    kondigAan();
  }

  function pauzeer() {
    if (scherm !== 'spel') return;
    invoer.wis();
    toon('pauze');
  }

  function escape() {
    if (scherm === 'spel') pauzeer();
    else if (scherm === 'pauze') toon('spel');
    else if (scherm === 'besturing') toon(terugNaar);
    else if (scherm === 'instellen') toon(modus === 'online' ? 'online' : 'menu');
    else if (scherm === 'online') toon('menu');
    else if (scherm === 'wacht') { stopOnline(); toon('online'); }
  }

  const windTekst = w => w ? `${w > 0 ? '→' : '←'} ${Math.abs(w * 10).toFixed(0)}` : 'windstil';

  function kondigAan() {
    const r = match.robot, wind = match.wereld.wind;
    zeg(match.oefenen ? 'Oefenstand: raak de doelwitten' : samen && samen.eigen ? `Jouw beurt: ${r.naam} is aan zet` : `${match.ploeg.naam}: ${r.naam} is aan zet`,
      match.nieuweRonde ? `Stormvlaag ${windTekst(wind)}${wind ? (wind > 0 ? ' naar rechts' : ' naar links') : ''}` : '', 2.6);
    BB.geluid.speel('beurt');
  }

  function zeg(kop, sub = '', duur = 1.6) {
    zet('melding-kop', kop); zet('melding-sub', sub);
    $('melding').classList.add('zicht');
    melding = duur;
  }

  function toonEinde() {
    const w = match.winnaar;
    zet('einde-titel', w < 0 ? 'Gelijkspel' : `${match.teams[w].naam} wint`);
    zet('einde-tekst', w < 0 ? 'De laatste robots vielen samen uit.'
      : `Nog op de been na ${match.ronde} ${match.ronde === 1 ? 'ronde' : 'rondes'}: ` + match.levend(w).map(r => `${r.naam} (${r.hp} HP)`).join(', '));
    $('s-einde').dataset.ploeg = w;
    $('rematch').hidden = false;
    zet('einde-net', '');
    toon('einde');
  }

  // ---------- gebeurtenissen uit de simulatie ----------

  function gebeurtenis(soort, g) {
    if (!match) return;
    weergave.gebeurtenis(soort, g);
    BB.geluid.speel(soort, g);
    if (soort === 'klap' && g.gadget.krater > 26 || soort === 'mep') stilstand = 0.05;
    else if (soort === 'leeg') magSturen() && zeg(`${g.gadget.naam} is op`, 'Kies een ander gadget');
    else if (soort === 'fase') {
      toonKist(false);
      if (g.fase === 'aankondiging') return;
      if (g.fase === 'sturen') invoer.wis();   // de vorige speler houdt niets meer vast
      if (g.fase === 'einde') match.oefenen ? start(instelling) : toonEinde();
    } else if (soort === 'beurt' && !match.oefenen) queueMicrotask(kondigAan);   // pas als de beurt klaarstaat
    else if (soort === 'uit' && match.oefenen && !match.levend(1).length) zeg('Alle doelwitten geraakt', 'Druk op Reset om opnieuw te beginnen', 4);
  }

  const invoer = new BB.Invoer({
    bezig: () => scherm === 'spel',
    vuurIn: () => opdracht(LAAD),
    vuurUit: () => { if (scherm === 'spel') opdracht(VUUR); },
    vuurWeg: () => { if (match) opdracht(STOP); },
    gadget: i => kies(i),
    pauze: escape
  });

  // ---------- bedieningspaneel ----------

  function zet(id, tekst) { const e = $(id); if (e.textContent !== tekst) e.textContent = tekst; }

  function maak(soort, klasse, ouder, tekst) {
    const e = document.createElement(soort);
    e.className = klasse;
    if (tekst !== undefined) e.textContent = tekst;
    ouder.append(e);
    return e;
  }

  // Tekent één keer in een klein doek dat ook op scherpe schermen strak blijft.
  function plaatje(b, h, ouder) {
    const d = maak('canvas', '', ouder), s = Math.min(3, Math.max(2, devicePixelRatio || 1));
    d.width = b * s; d.height = h * s;
    d.style.aspectRatio = `${b} / ${h}`;
    d.setAttribute('aria-hidden', 'true');
    const c = d.getContext('2d');
    c.scale(s, s);
    return c;
  }

  // Kiest een gadget en zegt meteen wat het doet.
  function kies(i) {
    opdracht(GADGET + i);
    if (!magSturen() || match.fase !== 'sturen' || match.ploeg.gadget !== i) return;
    toonKist(false);
    zeg(BB.GADGETS[i].naam, BB.GADGETS[i].uitleg, 3);
  }

  // Op een smal scherm zitten de gadgets in een kist die je open tikt.
  function toonKist(open) {
    $('gadgets').classList.toggle('open', open);
    $('kist').setAttribute('aria-expanded', open);
  }
  const kist = { c: plaatje(40, 34, $('kist')), naam: maak('span', 'naam', $('kist')), n: maak('span', 'voorraad', $('kist')), g: null };
  kist.c.translate(20, 17);

  const gadgetKnoppen = BB.GADGETS.map((g, i) => {
    const k = maak('button', 'gadget', $('gadgets'));
    k.type = 'button'; k.tabIndex = -1; k.title = g.uitleg;
    maak('kbd', '', k, String((i + 1) % 10));
    const c = plaatje(40, 34, k);
    c.translate(20, 17); BB.teken.gadget(c, g.id, 10);
    maak('span', 'naam', k, g.naam);
    const n = maak('span', 'voorraad', k);
    k.addEventListener('pointerdown', e => { e.preventDefault(); if (scherm === 'spel') kies(i); });
    k.addEventListener('click', e => { if (e.detail === 0 && scherm === 'spel') kies(i); });   // hulptechnologie
    const uitleg = maak('li', '', $('gadget-uitleg')), d = plaatje(40, 34, uitleg), tekst = maak('span', '', uitleg);
    d.translate(20, 17); BB.teken.gadget(d, g.id, 11);
    maak('b', '', tekst, g.naam);
    tekst.append(`${g.uitleg} ${g.voorraad === Infinity ? 'Onbeperkt.' : g.voorraad + ' per match.'}`);
    return { k, n, g };
  });
  const zakC = plaatje(120, 44, $('windzak'));

  const ploegRijen = [0, 1].map(t => {
    const p = $('ploeg' + t);
    const naam = maak('div', 'ploegnaam', p);
    maak('span', 'teken', naam, BB.PLOEGEN[t].teken).setAttribute('aria-hidden', 'true');
    const tekst = maak('span', 'tekst', naam);
    const lijst = maak('div', 'robots', p);
    const robots = [0, 1, 2].map(() => {
      const rij = maak('div', 'robot', lijst);
      return { rij, naam: maak('span', 'rnaam', rij), balk: maak('i', '', maak('span', 'balk', rij)), hp: maak('span', 'hp', rij) };
    });
    return { p, tekst, robots };
  });
  const zetIn = (e, tekst) => { if (e.textContent !== tekst) e.textContent = tekst; };

  function werkPaneelBij() {
    const m = match, aanZet = m.fase === 'sturen' && magSturen();
    ploegRijen.forEach(({ p, tekst, robots }, t) => {
      zetIn(tekst, (samen && samen.ploeg === t ? 'Jij: ' : '') + m.teams[t].naam);
      p.classList.toggle('aan', m.team === t);
      robots.forEach(({ rij, naam, balk, hp }, i) => {
        const r = m.teams[t].robots[i];
        rij.hidden = !r;
        if (!r) return;
        zetIn(naam, r.doelwit ? `Doel ${i + 1}` : r.naam); zetIn(hp, r.leeft ? String(r.hp) : '×');
        balk.style.width = r.hp + '%';
        rij.classList.toggle('weg', !r.leeft);
        rij.classList.toggle('actief', r === m.robot);
      });
    });
    zet('klok', m.klok === Infinity ? '∞' : String(Math.ceil(m.klok)));
    $('klok').classList.toggle('krap', aanZet && m.klok <= 5);
    zet('ronde', m.oefenen ? 'Oefenen' : `Ronde ${m.ronde}`);
    zet('wind', windTekst(m.wereld.wind));
    BB.teken.windzak(zakC, 120, 44, m.wereld.wind, weergave.tijd);
    gadgetKnoppen.forEach(({ k, n, g }, i) => {
      const v = m.ploeg.voorraad[i], gekozen = String(m.ploeg.gadget === i);
      zetIn(n, v === Infinity ? '∞' : String(v));
      k.classList.toggle('op', !v);
      if (k.getAttribute('aria-pressed') !== gekozen) k.setAttribute('aria-pressed', gekozen);
      const label = `${g.naam}, ${v === Infinity ? 'onbeperkt' : v + ' over'}. ${g.uitleg}`;
      if (k.getAttribute('aria-label') !== label) k.setAttribute('aria-label', label);
    });
    const g = m.gadget, v = m.ploeg.voorraad[m.ploeg.gadget];
    if (kist.g !== g) { kist.g = g; kist.c.clearRect(-20, -17, 40, 34); BB.teken.gadget(kist.c, g.id, 10); zetIn(kist.naam, g.naam); }
    zetIn(kist.n, v === Infinity ? '∞' : String(v));
    zet('hoek', `${Math.round(m.robot.hoek)}°`);
    zet('kracht', `${Math.round((m.lading || 0) * 100)}%`);
    $('krachtbalk').style.width = (m.lading || 0) * 100 + '%';
    $('hud').classList.toggle('wacht', !aanZet);
  }

  // ---------- knoppen en formulier ----------

  BB.ARENAS.forEach((a, i) => {
    const label = maak('label', 'arena', $('arenas'));
    const keuze = maak('input', '', label);
    keuze.type = 'radio'; keuze.name = 'arena'; keuze.checked = !i;
    keuze.addEventListener('change', () => { arenaKeus = i; });
    BB.teken.kaartje(plaatje(240, 118, label), a, 240, 118);
    maak('strong', '', label, a.naam);
    maak('small', '', label, a.tekst);
  });

  // Rij met alle figuren; geeft een functie terug die de keuze leest. ploeg: null tekent zonder ploegkleur.
  function figuurKeuze(id, ploeg, eerste) {
    BB.FIGUREN.forEach((f, i) => {
      const label = maak('label', 'figuur', $(id)), keuze = maak('input', '', label), c = plaatje(60, 58, label);
      keuze.type = 'radio'; keuze.name = id; keuze.value = i; keuze.checked = i === eerste;
      c.translate(30, 55); c.scale(1.1, 1.1);
      BB.teken.robot(c, { x: 0, y: 0, kijk: 1, hoek: 0, hp: 100, team: ploeg, nr: 0, figuur: i }, { knijp: 0, kantel: 0, stap: 0, zwiep: 0, blij: 0, mep: 0 }, 1, 0, null);
      maak('span', '', label, f.naam);
    });
    return () => Number($(id).querySelector(':checked').value);
  }
  const figuur0 = figuurKeuze('figuren0', 0, 1), figuur1 = figuurKeuze('figuren1', 1, 3), figuurOnline = figuurKeuze('figuren-online', null, 1);
  const isFiguur = i => Number.isInteger(i) && !!BB.FIGUREN[i];

  $('formulier').addEventListener('submit', e => {
    e.preventDefault();
    const namen = modus === 'oefenen' ? ['Oefenploeg', 'Doelwitten'] : ploegnamen($('naam0').value, $('naam1').value);
    const keuzes = { arena: BB.ARENAS[arenaKeus], namen, figuren: [figuur0(), figuur1()], beurttijd: Number($('beurttijd').value), modus, start: 0 };
    if (modus === 'online') maakOnline(keuzes); else start(keuzes);
  });

  function ploegnamen(...namen) {
    const [a, b] = namen.map((n, t) => String(n || '').trim().slice(0, 16) || STANDAARD[t]);
    return [a, a === b ? b + ' 2' : b];
  }

  // ---------- online: twee toestellen, elk één ploeg ----------

  function wacht(titel, tekst, code = '') {
    zet('wacht-titel', titel); zet('code', code); zet('wacht-tekst', tekst);
    toon('wacht');
  }

  // tekst: waarom het ophield; zonder tekst ging je zelf weg.
  function stopOnline(tekst) {
    BB.online.sluit();
    samen = null;
    document.body.classList.remove('samen');
    if (!tekst) return;
    if (scherm === 'einde') { $('rematch').hidden = true; zet('einde-net', tekst); }
    else { zet('online-fout', tekst); toon('online'); }
  }

  // De maker kiest het zaad en start de match op beide toestellen.
  function beginOnline(keuzes) {
    const k = { ...keuzes, zaad: 1 + Math.floor(Math.random() * 1e9), nr: (keuzes.nr || 0) + 1 };
    BB.online.stuur({ t: 'start', ...k, arena: BB.ARENAS.indexOf(k.arena) });
    start(k);
  }

  function maakOnline(keuzes) {
    wacht('Nieuw spel online', 'Even geduld, je krijgt een code.');
    BB.online.maak({
      code: c => wacht('Jullie code', 'Kies op de andere computer “Online tegen elkaar” en typ deze code. Het spel start dan vanzelf.', c),
      mee: (naam, figuur) => beginOnline({ ...keuzes, namen: ploegnamen($('naam-online').value, naam), figuren: [figuurOnline(), isFiguur(figuur) ? figuur : 0] }),
      bericht, weg: stopOnline
    });
  }

  function leesStart({ arena, namen, figuren, beurttijd, start, zaad, nr }) {
    const tijden = [...$('beurttijd').options].map(o => Number(o.value));
    return BB.ARENAS[arena] && Array.isArray(namen) && Array.isArray(figuren) && figuren.length === 2 && figuren.every(isFiguur) && tijden.includes(beurttijd) && [0, 1].includes(start) && Number.isInteger(zaad) && zaad > 0
      ? { arena: BB.ARENAS[arena], namen: [0, 1].map(t => String(namen[t]).slice(0, 18)), figuren, beurttijd, modus: 'online', start, zaad, nr } : null;
  }

  function bericht(d) {
    if (d.t === 'zet' && samen) samen.ontvang(d.s);
    else if (d.t === 'nog' && BB.online.ploeg === 0 && d.nr === instelling.nr) rematch();
    else if (d.t === 'start' && BB.online.ploeg === 1) {
      const k = leesStart(d);
      if (k) start(k); else stopOnline('De twee computers hebben niet dezelfde versie. Herlaad de pagina op allebei.');
    }
  }

  $('meedoen').addEventListener('submit', e => {
    e.preventDefault();
    const code = $('code-in').value;
    wacht('Meespelen', `Ik zoek het spel met code ${code}.`);
    BB.online.doeMee(code, { naam: $('naam-online').value, figuur: figuurOnline() }, { bericht, weg: stopOnline });
  });
  addEventListener('pagehide', () => BB.online.sluit());

  function rematch() {             // de andere ploeg begint
    const k = { ...instelling, start: 1 - instelling.start };
    if (samen) beginOnline(k); else start(k);
  }

  const DOE = {
    spelen: () => openInstellen('duel'),
    online: () => { zet('online-fout', ''); toon('online'); },
    maken: () => openInstellen('online'),
    oefenen: () => openInstellen('oefenen'),
    besturing: () => { terugNaar = scherm; toon('besturing'); },
    terug: escape,
    kist: () => toonKist(!$('gadgets').classList.contains('open')),
    pauze: pauzeer,
    hervat: () => toon('spel'),
    menu: () => { stopOnline(); toon('menu'); },
    reset: () => start(instelling),
    rematch: () => {
      if (!samen || BB.online.ploeg === 0) return rematch();
      BB.online.stuur({ t: 'nog', nr: instelling.nr });   // de maker start voor allebei
      zet('einde-net', 'Even wachten op de andere computer.');
    },
    geluid: () => {
      const aan = BB.geluid.wissel();
      document.querySelectorAll('[data-doe=geluid]').forEach(k => { k.textContent = aan ? 'Geluid aan' : 'Geluid uit'; k.setAttribute('aria-pressed', aan); });
    }
  };
  document.querySelectorAll('[data-doe]').forEach(k => k.addEventListener('click', () => DOE[k.dataset.doe]()));

  // ---------- venster en veldgebaren ----------

  addEventListener('resize', () => weergave.pasAan());
  const vensterWeg = () => samen ? invoer.wis() : pauzeer();   // online kijk je verder, enkel de toetsen gaan los
  addEventListener('blur', vensterWeg);
  document.addEventListener('visibilitychange', () => { if (document.hidden) vensterWeg(); });
  for (const s of ['pointerdown', 'keydown']) addEventListener(s, BB.geluid.wek);

  const vingers = new Map();
  const spreiding = () => { const [a, b] = [...vingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  canvas.addEventListener('pointerdown', e => { toonKist(false); canvas.setPointerCapture(e.pointerId); vingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
  canvas.addEventListener('pointermove', e => {
    const v = vingers.get(e.pointerId);
    if (!v || scherm !== 'spel') return;
    const voor = vingers.size === 2 ? spreiding() : 0, dx = e.clientX - v.x, dy = e.clientY - v.y;
    v.x = e.clientX; v.y = e.clientY;
    if (vingers.size === 1) weergave.verschuif(dx, dy);
    else if (voor) weergave.zoomBij(spreiding() / voor);
  });
  for (const s of ['pointerup', 'pointercancel']) canvas.addEventListener(s, e => vingers.delete(e.pointerId));
  canvas.addEventListener('wheel', e => { e.preventDefault(); if (scherm === 'spel') weergave.zoomBij(Math.exp(-e.deltaY * 0.0012)); }, { passive: false });

  // ---------- spellus ----------

  // Geeft false als er nog niets van de andere ploeg binnen is.
  function tijdstap() {
    if (!magSturen()) return samen.volg();
    const stuur = invoer.stuur();
    if (Object.keys(stuur).length) weergave.vrij = false;
    opdracht(masker(stuur));
    return true;
  }

  function lus(nu) {
    requestAnimationFrame(lus);
    const dt = Math.min(0.1, (nu - vorige) / 1000);
    vorige = nu;
    if (scherm === 'spel') {
      stil = magSturen() || samen.rij.length ? 0 : stil + dt;
      if (stil > 2) zeg(`Wachten op ${match.ploeg.naam}`, '', 0.5);
      if (stilstand > 0) stilstand -= dt;      // korte stop bij een inslag, enkel in beeldtijd
      else for (rest += dt * (magSturen() ? 1 : samen.tempo()); rest >= BB.DT && scherm === 'spel' && stilstand <= 0; rest -= BB.DT)
        if (!tijdstap()) rest = 0;
      if (melding > 0 && (melding -= dt) <= 0) $('melding').classList.remove('zicht');
    }
    if (scherm !== 'pauze') weergave.tik(dt);
    weergave.teken(scherm === 'spel' || scherm === 'pauze');
    if (scherm === 'spel') werkPaneelBij();
  }

  // Achter het menu staat een stille arena.
  match = new BB.Match({ arena: BB.ARENAS[0], namen: STANDAARD });
  weergave.nieuweMatch(match);
  toon('menu');
  requestAnimationFrame(nu => { vorige = nu; lus(nu); });

  BB.app = { get match() { return match; }, get scherm() { return scherm; }, get samen() { return samen; }, invoer, weergave };   // voor de browsertest
})(globalThis.BB = globalThis.BB || {});
