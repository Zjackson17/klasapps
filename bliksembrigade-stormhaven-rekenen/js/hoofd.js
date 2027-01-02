// Schermen, bedieningspaneel en de spellus: verbindt invoer, match, weergave en geluid.
(function (BB) {
  'use strict';
  const $ = id => document.getElementById(id);
  const { STAPPEN, LAAD, STOP, VUUR, WIND, GADGET, ANTWOORD, masker, voerUit } = BB.opdracht;
  const STANDAARD = ['De Klinknagels', 'De Zoutlopers'];
  const canvas = $('veld');
  const weergave = new BB.Weergave(canvas);
  const SNEL = 3;                  // zo snel spelen de computers verder als er geen mens meer meedoet
  const WEGBLIJF = 30;             // seconden zonder teken van leven: dan neemt de computer een online speler over
  let match, brein, instelling = { computer: [] }, scherm = 'menu', terugNaar = 'menu', modus = 'duel', vorm = 'duel', net = false, arenaKeus = 0;
  let vorige = 0, rest = 0, stilstand = 0, melding = 0, stil = 0;
  let samen = null;                // online: koppelt deze match aan die op de andere toestellen

  const opdracht = c => { if (samen) samen.doe(c); else voerUit(match, c); };
  const hier = () => !samen || samen.eigen;                                       // dit toestel rekent deze beurt uit
  const magSturen = () => hier() && !instelling.computer[match.team];             // en een mens op dit toestel is aan zet
  const mens = c => { if (magSturen()) opdracht(c); };
  const mijn = t => !instelling.computer[t] && (!samen || samen.mijn(t));
  const ikBen = t => mijn(t) && match.teams.filter((_, i) => mijn(i)).length === 1;   // de enige mens op dit toestel
  const mensOver = () => match.teams.some((_, t) => !instelling.computer[t] && match.levend(t).length);

  // ---------- schermen ----------

  // Wie dubbel tikt, koos met de tweede tik meteen iets op het volgende scherm. Die tweede tik op dezelfde plek telt niet.
  let gewisseld = 0, tik = { t: -1e9, x: 0, y: 0 };
  addEventListener('click', e => {
    if (!e.detail) return;         // een toets, geen vinger of muis
    const t = performance.now();
    if (gewisseld >= tik.t && t - tik.t < 500 && Math.hypot(e.clientX - tik.x, e.clientY - tik.y) < 30) { e.preventDefault(); e.stopPropagation(); }
    else tik = { t, x: e.clientX, y: e.clientY };
  }, true);
  addEventListener('keydown', () => { tik.t = -1e9; }, true);   // zat er een toets tussen, dan is het geen dubbele tik

  function toon(naam) {
    gewisseld = performance.now();
    scherm = naam;
    document.querySelectorAll('.scherm').forEach(s => { s.hidden = s.id !== 's-' + naam; });
    $('hud').hidden = !['spel', 'pauze'].includes(naam);
    const knop = document.querySelector(`#s-${naam} [data-eerst]`);
    if (knop) knop.focus({ preventScroll: true });
    else if (document.activeElement) document.activeElement.blur();
  }

  function zetModus(nieuweModus) {
    modus = nieuweModus;
    for (const [klasse, aan] of [['oefenen', modus === 'oefenen'], ['ieder', modus === 'ieder'], ['netspel', net]]) $('s-instellen').classList.toggle(klasse, aan);
    for (const [knop, m] of [['ploegen', 'duel'], ['ieder', 'ieder']]) document.querySelector(`[data-doe=${knop}]`).setAttribute('aria-pressed', vorm === m);
    kaartjes.forEach((c, i) => BB.teken.kaartje(c, BB.ARENAS[i], 240, 118, modus === 'ieder'));
  }

  function openInstellen(nieuweModus, online = false) {
    net = online;
    zetModus(nieuweModus);
    $('instel-titel').textContent = net ? 'Nieuw spel online' : modus === 'oefenen' ? 'Oefenen' : 'Nieuwe match';
    $('start-knop').textContent = net ? 'Maak de code' : 'Start';
    toon('instellen');
  }

  function start(keuzes) {
    instelling = keuzes;
    invoer.wis();
    match = samen = null;          // gebeurtenissen tijdens de opbouw horen nog bij niemand
    const toeval = keuzes.zaad ? BB.teken.toeval(keuzes.zaad) : Math.random;   // enkel een online match heeft een zaad
    const laatste = {}, reeksen = [].concat(keuzes.sommen).map(s => BB.sommen.reeks(s, toeval, laatste));   // ieder voor zich: een eigen reeks per speler
    const nieuw = new BB.Match({ ...keuzes, toeval, vraag: t => reeksen[t % reeksen.length](), meld: gebeurtenis });
    match = nieuw;
    brein = new BB.Computer(match);
    if (keuzes.zaad) samen = new BB.Samenspel(match, t => keuzes.toestel[t] === BB.online.toestel, s => BB.online.stuur({ t: 'zet', s }),
      () => stopOnline('De computers lopen niet meer gelijk. Maak een nieuw spel.'));
    document.body.classList.toggle('samen', !!samen);
    weergave.nieuweMatch(match);
    rest = stilstand = stil = 0;
    $('reset').hidden = !match.oefenen;
    $('hud').classList.toggle('los', match.ieder);
    toonVraag();
    toon('spel');
    kondigAan();
  }

  function pauzeer() {
    if (scherm !== 'spel') return;
    invoer.wis();
    toonWind();
    toon('pauze');
  }

  // Online kiest de eerste computer, net zoals bij het instellen.
  function toonWind() {
    const knop = $('windknop'), gast = !!samen && BB.online.toestel > 0;
    knop.textContent = (instelling.wind ? 'Wind aan' : 'Wind uit') + (gast ? ' (computer 1 kiest)' : '');
    knop.setAttribute('aria-pressed', instelling.wind);
    knop.disabled = gast;
  }

  function escape() {
    if (scherm === 'spel') pauzeer();
    else if (scherm === 'pauze') toon('spel');
    else if (scherm === 'besturing') toon(terugNaar);
    else if (scherm === 'instellen') toon(net ? 'online' : 'menu');
    else if (scherm === 'online') toon('menu');
    else if (scherm === 'wacht') { stopOnline(); toon('online'); }
  }

  const windTekst = w => w ? `${w > 0 ? '→' : '←'} ${Math.abs(w * 10).toFixed(0)}` : 'windstil';

  const wieSpeelt = () => match.ieder ? match.robot.naam : `${match.ploeg.naam}: ${match.robot.naam}`;

  function kondigAan() {
    const r = match.robot, wind = match.wereld.wind;
    zeg(match.oefenen ? 'Oefenstand: raak de doelwitten' : ikBen(match.team) ? `Jouw beurt: ${r.naam} is aan zet` : `${wieSpeelt()} is aan zet`,
      !mensOver() ? 'De computers spelen het snel uit.' : match.nieuweRonde && match.metWind ? `Stormvlaag ${windTekst(wind)}${wind ? (wind > 0 ? ' naar rechts' : ' naar links') : ''}` : '', 2.6);
    BB.geluid.speel('beurt');
  }

  function zeg(kop, sub = '', duur = 1.6) {
    zet('melding-kop', kop); zet('melding-sub', sub);
    $('melding').classList.add('zicht');
    melding = duur;
  }

  function toonVraag() {
    const v = match.fase === 'vraag' ? match.vraag : null, k = match.gekozen, getal = BB.sommen.getal;
    if (v && $('vraag').hidden) gewisseld = performance.now();   // de antwoorden verschijnen net onder een vinger
    $('vraag').hidden = !v;
    $('hud').classList.toggle('vraagt', !!v);
    if (!v) return;
    $('melding').classList.remove('zicht');
    $('vraag').dataset.ploeg = match.team;
    zet('vraag-wie', wieSpeelt());
    zet('vraag-som', `${v.q} = ${k === null ? '?' : getal(v.a)}`);
    const ik = magSturen(), wie = match.ploeg.naam;
    zet('vraag-uitslag', k === null ? (ik ? 'Juist? Dan mag je vuren.' : `${wie} zoekt het antwoord.`)
      : k === v.goed ? (ik ? 'Juist! Je mag vuren.' : `Juist! ${wie} mag vuren.`)
      : `Fout. De beurt gaat naar ${match.teams[match.volgende].naam}.`);
    antwoordKnoppen.forEach(({ knop, tekst }, i) => {
      zetIn(tekst, getal(v.opties[i]));
      knop.disabled = k !== null || !ik;
      knop.dataset.uitslag = k === null ? '' : i === v.goed ? 'goed' : i === k ? 'fout' : 'rest';
    });
  }

  function toonEinde() {
    const w = match.winnaar;
    zet('einde-titel', w < 0 ? 'Gelijkspel' : `${match.teams[w].naam} wint`);
    zet('einde-tekst', w < 0 ? 'De laatste figuren vielen samen uit.'
      : match.ieder ? `Als laatste over na ${match.ronde} ${match.ronde === 1 ? 'ronde' : 'rondes'}, met nog ${match.teams[w].robots[0].hp} HP.`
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
    else if (soort === 'wind') queueMicrotask(() => {   // na een aankondiging van dezelfde tijdstap
      const tekst = g.aan ? `Wind aan: ${windTekst(match.wereld.wind)}` : 'Wind uit';
      if (match.fase === 'aankondiging') zet('melding-sub', tekst); else if (match.fase === 'sturen') zeg(tekst);
    });
    else if (soort === 'leeg') magSturen() && zeg(`${g.gadget.naam} is op`, 'Kies een ander gadget');
    else if (soort === 'antwoord') toonVraag();
    else if (soort === 'fase') {
      toonVraag();
      toonKist(false);
      if (g.fase === 'aankondiging') return;
      if (g.fase === 'sturen') invoer.wis();   // de vorige speler houdt niets meer vast
      if (g.fase === 'einde') match.oefenen ? start(instelling) : toonEinde();
    } else if (soort === 'beurt' && !match.oefenen) queueMicrotask(kondigAan);   // pas als de beurt klaarstaat
    else if (soort === 'uit' && match.oefenen && !match.levend(1).length) zeg('Alle doelwitten geraakt', 'Druk op Reset om opnieuw te beginnen', 4);
  }

  const invoer = new BB.Invoer({
    bezig: () => scherm === 'spel',
    vuurIn: () => mens(LAAD),
    vuurUit: () => { if (scherm === 'spel') mens(VUUR); },
    vuurWeg: () => { if (match) mens(STOP); },
    gadget: i => { if (match.fase !== 'vraag') kies(i); else if (i < 4) mens(ANTWOORD + i); },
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
    mens(GADGET + i);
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
  const antwoordKnoppen = [0, 1, 2, 3].map(i => {
    const knop = maak('button', 'antwoord', $('antwoorden'));
    knop.type = 'button';
    maak('kbd', '', knop, String(i + 1));
    knop.addEventListener('click', () => { if (scherm === 'spel') mens(ANTWOORD + i); });
    return { knop, tekst: maak('span', '', knop) };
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
      return { rij, teken: maak('span', 'teken', rij), naam: maak('span', 'rnaam', rij), balk: maak('i', '', maak('span', 'balk', rij)), hp: maak('span', 'hp', rij) };
    });
    return { p, tekst, robots };
  });
  const zetIn = (e, tekst) => { if (e.textContent !== tekst) e.textContent = tekst; };
  const zetPloeg = (e, t) => { if (e.dataset.ploeg !== String(t)) e.dataset.ploeg = t; };

  function werkPaneelBij() {
    const m = match, aanZet = m.fase === 'sturen' && magSturen(), helft = Math.ceil(m.teams.length / 2);
    ploegRijen.forEach(({ p, tekst, robots }, t) => {
      zetIn(tekst, (ikBen(t) ? 'Jij: ' : '') + m.teams[t].naam);
      // ieder voor zich: de spelers staan verdeeld over de twee panelen, elk met zijn eigen kleur
      const lijst = m.ieder ? m.teams.slice(t * helft, (t + 1) * helft).map(s => s.robots[0]) : m.teams[t].robots, actief = lijst.includes(m.robot);
      p.classList.toggle('aan', actief);
      zetPloeg(p, !m.ieder ? t : actief ? m.team : -1);
      robots.forEach(({ rij, teken, naam, balk, hp }, i) => {
        const r = lijst[i];
        rij.hidden = !r;
        if (!r) return;
        zetPloeg(rij, r.team); zetIn(teken, BB.PLOEGEN[r.team].teken);
        zetIn(naam, r.doelwit ? `Doel ${i + 1}` : m.ieder && ikBen(r.team) ? 'Jij' : r.naam); zetIn(hp, r.leeft ? String(r.hp) : '×');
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

  const kaartjes = BB.ARENAS.map((a, i) => {
    const label = maak('label', 'arena', $('arenas'));
    const keuze = maak('input', '', label);
    keuze.type = 'radio'; keuze.name = 'arena'; keuze.checked = !i;
    keuze.addEventListener('change', () => { arenaKeus = i; });
    const c = plaatje(240, 118, label);
    maak('strong', '', label, a.naam);
    maak('small', '', label, a.tekst);
    return c;
  });

  // ---------- keuze van de opgaven ----------

  const S = BB.sommen, OPSLAG = 'stormhaven-sommen';
  const sommen = { jaar: 1, ops: S.standaard(1), tot: 0 };
  // Leest een keuze uit de opslag of van het andere toestel; geeft null als ze niet klopt.
  function leesSommen(b) {
    if (!b || !Array.isArray(b.ops)) return null;
    const ops = Object.keys(S.BEWERKINGEN).filter(o => b.ops.includes(o));
    return S.LEERJAREN[b.jaar - 1] && ops.length && S.GROOTTES.includes(b.tot) ? { jaar: b.jaar, ops, tot: b.tot } : null;
  }
  try { Object.assign(sommen, leesSommen(JSON.parse(localStorage.getItem(OPSLAG)))); } catch { /* geen of onleesbare opslag: standaardkeuze */ }

  const keuzeKnoppen = [];
  function keuzeKnop(rij, tekst, isAan, kies) {
    const k = maak('button', '', $(rij), tekst);
    k.type = 'button';
    k.addEventListener('click', () => { kies(); werkKeuzeBij(); });
    keuzeKnoppen.push([k, isAan]);
  }
  S.LEERJAREN.forEach((_, i) => keuzeKnop('jaren', String(i + 1), () => sommen.jaar === i + 1,
    () => Object.assign(sommen, { jaar: i + 1, ops: S.standaard(i + 1), tot: 0 })));
  Object.entries(S.BEWERKINGEN).forEach(([o, naam]) => keuzeKnop('bewerkingen', `${o} ${naam}`, () => sommen.ops.includes(o), () => {
    const ops = Object.keys(S.BEWERKINGEN).filter(x => sommen.ops.includes(x) !== (x === o));
    if (ops.length) sommen.ops = ops;   // minstens één soort blijft aan
  }));
  S.GROOTTES.forEach(t => keuzeKnop('groottes', t ? `tot ${t === 1e6 ? '1 miljoen' : S.getal(t)}` : 'zoals leerjaar', () => sommen.tot === t, () => { sommen.tot = t; }));

  function werkKeuzeBij() {
    for (const [k, isAan] of keuzeKnoppen) k.setAttribute('aria-pressed', isAan());
    const { jaar, ops, tot } = sommen, soorten = ops.map(o => S.BEWERKINGEN[o]).join(', ');
    zet('opgave-tekst', !tot && ops.join() === S.standaard(jaar).join() ? `Leerjaar ${jaar}: ${S.LEERJAREN[jaar - 1][7]}.`
      : `${tot ? 'Eigen keuze' : 'Leerjaar ' + jaar}: ${soorten}${tot ? ', getallen tot ' + S.getal(tot) : ''}.`);
    try { localStorage.setItem(OPSLAG, JSON.stringify(sommen)); } catch { /* dan onthouden we het niet */ }
  }
  werkKeuzeBij();

  function tekenFiguur(c, figuur, ploeg, nr = 0) {
    c.save(); c.translate(30, 55); c.scale(1.1, 1.1); c.clearRect(-40, -60, 80, 80);
    BB.teken.robot(c, { x: 0, y: 0, kijk: 1, hoek: 0, hp: 100, team: ploeg, nr, figuur }, { knijp: 0, kantel: 0, stap: 0, zwiep: 0, blij: 0, mep: 0 }, 1, 0, null);
    c.restore();
  }

  // Rij met alle figuren; geeft een functie terug die de keuze leest. ploeg: null tekent zonder ploegkleur.
  function figuurKeuze(id, ploeg, eerste) {
    BB.FIGUREN.forEach((f, i) => {
      const label = maak('label', 'figuur', $(id)), keuze = maak('input', '', label), c = plaatje(60, 58, label);
      keuze.type = 'radio'; keuze.name = id; keuze.value = i; keuze.checked = i === eerste;
      tekenFiguur(c, i, ploeg);
      maak('span', '', label, f.naam);
    });
    return () => Number($(id).querySelector(':checked').value);
  }
  const figuur0 = figuurKeuze('figuren0', 0, 1), figuur1 = figuurKeuze('figuren1', 1, 3), figuurOnline = figuurKeuze('figuren-online', null, 1);
  const isFiguur = i => Number.isInteger(i) && !!BB.FIGUREN[i];

  // ---------- ieder voor zich: 3 tot 6 spelers, elk een eigen kaart ----------

  let aantal = 4;
  const aantalKnoppen = [3, 4, 5, 6].map(n => {
    const knop = maak('button', '', $('aantal'), String(n));
    knop.type = 'button';
    knop.addEventListener('click', () => { aantal = n; werkSpelersBij(); });
    return knop;
  });
  const spelers = BB.PLOEGEN.map(({ teken }, i) => {
    const kaart = maak('div', 'speler', $('spelerkaarten')), wissel = maak('div', 'wissel', kaart), s = { kaart, figuur: [1, 3, 2, 5, 6, 4][i] };
    kaart.dataset.ploeg = i;
    const pijl = (tekst, label, stap) => {
      const knop = maak('button', '', wissel, tekst);
      knop.type = 'button';
      knop.setAttribute('aria-label', `${label} figuur voor speler ${i + 1}`);
      knop.addEventListener('click', () => {
        const n = BB.FIGUREN.length;
        do s.figuur = (s.figuur + stap + n) % n; while (spelers.slice(0, aantal).some(q => q !== s && q.figuur === s.figuur));   // elk figuur één keer
        werkSpelersBij();
      });
    };
    pijl('◀', 'Vorig', -1);
    s.c = plaatje(60, 58, wissel);
    pijl('▶', 'Volgend', 1);
    s.fnaam = maak('span', '', wissel);
    const gegevens = maak('div', 'gegevens', kaart);
    const veld = (klasse, soort, titel) => { const v = maak('label', 'veld ' + klasse, gegevens); maak('span', '', v, titel); return maak(soort, '', v); };
    s.wie = veld('wie', 'select', `${teken} Speler ${i + 1}`);
    for (const tekst of ['mens', 'computer']) maak('option', '', s.wie, tekst);
    s.wie.selectedIndex = i ? 1 : 0;     // standaard: jij tegen de computer
    s.wie.addEventListener('change', () => werkSpelersBij());
    s.naam = veld('mens', 'input', 'Naam');
    s.naam.maxLength = 12; s.naam.autocomplete = 'off';
    s.jaar = veld('mens', 'select', 'Opgaven');
    ['zoals boven', ...S.LEERJAREN.map((_, j) => `leerjaar ${j + 1}`)].forEach((tekst, j) => { maak('option', '', s.jaar, tekst).value = j; });
    return s;
  });

  function werkSpelersBij() {
    aantalKnoppen.forEach((k, i) => k.setAttribute('aria-pressed', aantal === i + 3));
    spelers.forEach((s, i) => {
      s.kaart.hidden = i >= aantal;
      s.kaart.classList.toggle('pc', s.wie.value === 'computer');
      while (i < aantal && spelers.slice(0, i).some(q => q.figuur === s.figuur)) s.figuur = (s.figuur + 1) % BB.FIGUREN.length;
      tekenFiguur(s.c, s.figuur, i, i % 3);
      s.fnaam.textContent = s.naam.placeholder = BB.FIGUREN[s.figuur].naam;
    });
  }
  werkSpelersBij();

  // Elk figuur komt één keer voor. Wie geen naam typt, heet zoals zijn figuur.
  function noem(lijst) {
    const namen = [], figuren = [];
    lijst.forEach(({ naam, figuur }, i) => {
      while (figuren.includes(figuur)) figuur = (figuur + 1) % BB.FIGUREN.length;
      const n = String(naam || '').trim().slice(0, 12).replace(/[\uD800-\uDBFF]$/, '') || BB.FIGUREN[figuur].naam;   // geen halve emoji
      figuren.push(figuur); namen.push(namen.includes(n) ? `${n} ${i + 1}` : n);
    });
    return { namen, figuren };
  }

  function losseSpelers() {
    const mee = spelers.slice(0, aantal), computer = mee.map(s => s.wie.value === 'computer');
    const wie = noem(mee.map((s, i) => ({ naam: computer[i] ? '' : s.naam.value, figuur: s.figuur })));
    const opgaven = mee.map((s, i) => computer[i] ? 0 : Number(s.jaar.value)).map(jaar => jaar ? { jaar, ops: S.standaard(jaar), tot: 0 } : { ...sommen });
    return { ...wie, computer, sommen: opgaven };
  }

  $('formulier').addEventListener('submit', e => {
    e.preventDefault();
    const namen = modus === 'oefenen' ? ['Oefenploeg', 'Doelwitten'] : ploegnamen($('naam0').value, $('naam1').value);
    const keuzes = { arena: BB.ARENAS[arenaKeus], namen, figuren: [figuur0(), figuur1()], beurttijd: Number($('beurttijd').value), wind: $('windkeuze').value === 'aan', computer: [], modus, start: 0, sommen: { ...sommen } };
    if (modus === 'ieder' && !net) Object.assign(keuzes, losseSpelers());
    if (net) maakOnline(keuzes); else start(keuzes);
  });

  function ploegnamen(...namen) {
    const [a, b] = namen.map((n, t) => String(n || '').trim().slice(0, 16) || STANDAARD[t]);
    return [a, a === b ? b + ' 2' : b];
  }

  // ---------- online: elk toestel één ploeg of één speler ----------

  const lobby = { keuzes: null, gasten: new Map() };   // bij de maker: toestel -> { naam, figuur } van wie er al is
  const wieBenIk = () => ({ naam: $('naam-online').value, figuur: figuurOnline() });

  function wacht(titel, tekst, code = '') {
    zet('wacht-titel', titel); zet('code', code); zet('wacht-tekst', tekst);
    toonGasten([]);
    $('begin').hidden = true;
    toon('wacht');
  }

  const toonGasten = namen => { $('wie-mee').textContent = ''; for (const n of namen) maak('li', '', $('wie-mee'), String(n).slice(0, 16)); };

  // Ieder voor zich: wie er al is, met de naam en het figuur waarmee die straks speelt.
  const aanwezig = () => noem([wieBenIk(), ...[...lobby.gasten.keys()].sort().map(t => lobby.gasten.get(t))]);
  function werkLobbyBij() {
    const { namen } = aanwezig();
    toonGasten(namen);
    BB.online.stuur({ t: 'lijst', namen });
    $('begin').hidden = namen.length < 2;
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
    BB.online.begin();
    BB.online.stuur({ t: 'start', ...k, arena: BB.ARENAS.indexOf(k.arena) });
    start(k);
  }

  // De maker drukt op Start: de computer speelt de plaatsen die leeg bleven, op het toestel van de maker.
  function beginIeder() {
    const toestel = [0, ...[...lobby.gasten.keys()].sort()], mensen = toestel.length, { namen, figuren } = aanwezig();
    while (toestel.length < aantal) toestel.push(0);
    const lijst = toestel.map((_, i) => i < mensen ? { naam: namen[i], figuur: figuren[i] } : { figuur: Math.floor(Math.random() * BB.FIGUREN.length) });
    beginOnline({ ...lobby.keuzes, ...noem(lijst), toestel, computer: toestel.map((_, i) => i >= mensen) });
  }

  // Een speler viel weg: vanaf nu speelt de computer voor die speler, op het toestel van de maker.
  function neemOver(t) {
    instelling.toestel[t] = 0; instelling.computer[t] = true;
    if (BB.online.toestel === 0) samen.vult = false;   // speel meteen af wat er nog in de rij staat
    const tekst = `${match.teams[t].naam} is weg`;
    if (scherm === 'einde') zet('einde-net', tekst + '.'); else zeg(tekst, 'De computer speelt verder.', 3);
  }

  function maakOnline(keuzes) {
    const ieder = keuzes.modus === 'ieder', { gasten } = lobby;
    lobby.keuzes = keuzes; gasten.clear();
    wacht('Nieuw spel online', 'Even geduld, je krijgt een code.');
    BB.online.maak(ieder ? aantal : 2, {
      code: c => wacht('Jullie code', ieder ? 'Kies op de andere computers “Online tegen elkaar” en typ deze code. Druk op Start als iedereen er is. De computer speelt de lege plaatsen.'
        : 'Kies op de andere computer “Online tegen elkaar” en typ deze code. Het spel start dan vanzelf.', c),
      mee: (toestel, { naam, figuur }) => {
        const ik = wieBenIk(), gast = { naam, figuur: isFiguur(figuur) ? figuur : 0 };
        gasten.set(toestel, gast);
        if (ieder) werkLobbyBij();
        else beginOnline({ ...keuzes, namen: ploegnamen(ik.naam, naam), figuren: [ik.figuur, gast.figuur], toestel: [0, 1], computer: [false, false] });
      },
      af: toestel => {
        if (!ieder) return stopOnline(BB.online.WEG);
        gasten.delete(toestel);
        if (!samen) return werkLobbyBij();
        const p = instelling.toestel.indexOf(toestel);
        neemOver(p);
        BB.online.stuur({ t: 'over', p });
      },
      bericht, weg: stopOnline
    });
  }

  function leesStart({ arena, namen, figuren, beurttijd, wind, modus: m, start, zaad, nr, toestel, computer, sommen: s }) {
    const tijden = [...$('beurttijd').options].map(o => Number(o.value)), n = m === 'duel' ? 2 : m === 'ieder' && Array.isArray(namen) ? namen.length : 0, keuze = leesSommen(s);
    const klopt = (rij, ok) => Array.isArray(rij) && rij.length === n && rij.every(ok);
    return BB.ARENAS[arena] && n >= (m === 'ieder' ? 3 : 2) && n <= 6 && klopt(namen, x => typeof x === 'string') && klopt(figuren, isFiguur) && klopt(toestel, t => Number.isInteger(t) && t >= 0 && t < n)
      && klopt(computer, c => typeof c === 'boolean') && typeof wind === 'boolean' && tijden.includes(beurttijd) && Number.isInteger(start) && start >= 0 && start < n && Number.isInteger(zaad) && zaad > 0 && keuze
      ? { arena: BB.ARENAS[arena], namen: namen.map(x => x.slice(0, 18)), figuren, beurttijd, wind, modus: m, start, zaad, nr, toestel, computer, sommen: keuze } : null;
  }

  function bericht(d) {
    if (d.t === 'zet' && samen) samen.ontvang(d.s);
    else if (BB.online.toestel === 0) { if (d.t === 'nog' && samen && d.nr === instelling.nr) rematch(); }
    else if (d.t === 'lijst' && Array.isArray(d.namen) && scherm === 'wacht') { zet('wacht-tekst', 'Je doet mee. Het spel begint als de eerste computer op Start drukt.'); toonGasten(d.namen); }
    else if (d.t === 'over' && samen && instelling.toestel[d.p] > 0) neemOver(d.p);
    else if (d.t === 'wind' && samen && typeof d.aan === 'boolean') { instelling.wind = d.aan; toonWind(); }
    else if (d.t === 'start') {
      const k = leesStart(d);
      if (k) start(k); else stopOnline('De computers hebben niet dezelfde versie. Herlaad de pagina op allemaal.');
    }
  }

  $('meedoen').addEventListener('submit', e => {
    e.preventDefault();
    const code = $('code-in').value;
    wacht('Meespelen', `Ik zoek het spel met code ${code}.`);
    BB.online.doeMee(code, wieBenIk(), { bericht, weg: stopOnline });
  });
  addEventListener('pagehide', () => BB.online.sluit());

  function rematch() {             // de volgende begint
    const k = { ...instelling, start: (instelling.start + 1) % instelling.namen.length };
    if (samen) beginOnline(k); else start(k);
  }

  const DOE = {
    spelen: () => openInstellen(vorm),
    ploegen: () => zetModus(vorm = 'duel'),
    ieder: () => zetModus(vorm = 'ieder'),
    online: () => { zet('online-fout', ''); toon('online'); },
    maken: () => openInstellen(vorm, true),
    begin: beginIeder,
    oefenen: () => openInstellen('oefenen'),
    besturing: () => { terugNaar = scherm; toon('besturing'); },
    terug: escape,
    kist: () => toonKist(!$('gadgets').classList.contains('open')),
    pauze: pauzeer,
    hervat: () => toon('spel'),
    menu: () => { stopOnline(); toon('menu'); },
    reset: () => start(instelling),
    rematch: () => {
      if (!samen || BB.online.toestel === 0) return rematch();
      BB.online.stuur({ t: 'nog', nr: instelling.nr });   // de maker start voor iedereen
      zet('einde-net', 'Even wachten op de andere computer.');
    },
    volledig: () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { /* de browser weigert: dan blijft het venster zoals het is */ }),
    wind: () => {
      instelling.wind = !instelling.wind;
      if (samen) BB.online.stuur({ t: 'wind', aan: instelling.wind });
      toonWind();
    },
    geluid: () => {
      const aan = BB.geluid.wissel();
      document.querySelectorAll('[data-doe=geluid]').forEach(k => { k.textContent = aan ? 'Geluid aan' : 'Geluid uit'; k.setAttribute('aria-pressed', aan); });
    }
  };
  document.querySelectorAll('[data-doe]').forEach(k => k.addEventListener('click', () => DOE[k.dataset.doe]()));

  const schermKnoppen = document.querySelectorAll('[data-doe=volledig]');
  schermKnoppen.forEach(k => { k.hidden = !document.fullscreenEnabled; });         // een iPhone kan het niet
  document.addEventListener('fullscreenchange', () => {
    const aan = !!document.fullscreenElement;
    schermKnoppen.forEach(k => { k.textContent = aan ? 'Volledig scherm uit' : 'Volledig scherm'; k.setAttribute('aria-pressed', aan); });
  });

  // ---------- venster en veldgebaren ----------

  addEventListener('resize', () => weergave.pasAan());
  const vensterWeg = () => samen ? invoer.wis() : pauzeer();   // online kijk je verder, enkel de toetsen gaan los
  addEventListener('blur', vensterWeg);
  document.addEventListener('visibilitychange', () => { if (document.hidden) vensterWeg(); });
  for (const s of ['pointerdown', 'click', 'keydown']) addEventListener(s, BB.geluid.wek);   // een iPad laat geluid pas toe bij click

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

  // Geeft false als er nog niets van het andere toestel binnen is.
  function tijdstap() {
    if (!hier()) return samen.volg();
    if (instelling.wind !== match.metWind && match.magWind) {   // wie de beurt uitrekent, schakelt de wind om voor alle toestellen
      opdracht(WIND + instelling.wind);
      brein.beurt = '';                                         // de computer mikt opnieuw
    }
    if (instelling.computer[match.team]) {
      let c;
      do opdracht(c = brein.volgende()); while (c >= STAPPEN);
      return true;
    }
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
      stil = hier() || samen.tempo() ? 0 : stil + dt;      // ook als er nog enkele stappen wachten: te weinig om verder te spelen
      if (stil > 2) zeg(`Wachten op ${match.ploeg.naam}`, '', 0.5);
      if (stil > WEGBLIJF && match.ieder && BB.online.toestel === 0) BB.online.zetUit(instelling.toestel[match.team]);
      if (stilstand > 0) stilstand -= dt;      // korte stop bij een inslag, enkel in beeldtijd
      else for (rest += dt * (!hier() ? samen.tempo() : mensOver() ? 1 : SNEL); rest >= BB.DT && scherm === 'spel' && stilstand <= 0; rest -= BB.DT)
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
