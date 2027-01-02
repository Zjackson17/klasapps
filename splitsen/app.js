'use strict';

/* ------------------------------------------------------------------
   Instellingen. Hier pas je figuren, rollen en het getalbereik aan.
   - bestand: pad naar de afbeelding (vervang gerust de SVG's in
     assets/characters/ door eigen afbeeldingen met dezelfde naam).
   - rollen: welk figuur welke taak heeft.
   - getalbereik: kleinste en grootste getal om te splitsen.
   - blokjesPerRij: hoeveel blokjes naast elkaar op het dak en in een kamer.
   ------------------------------------------------------------------ */
const CONFIG = {
  getalbereik: { min: 1, max: 10 },
  blokjesPerRij: { dak: 5, kamer: 5 },
  kansLegeKamer: 0.15, // Zoek het geheel: kans dat een van de twee kamers leeg is (0 + 4); 0 = nooit, behalve bij het geheel 1
  figuren: {
    tientjeTel: { naam: 'Tientje Tel', bestand: 'assets/characters/tientje-tel.svg' },
    mol: { naam: 'Mol', bestand: 'assets/characters/mol.svg' },
    beer: { naam: 'Beer', bestand: 'assets/characters/beer.svg' },
  },
  rollen: {
    presenteert: 'tientjeTel', // presenteert het getal en telt de blokjes
    viert: 'beer', // reageert op een goed of fout antwoord
    linkerkamer: 'mol', // kijkt uit het raam van de linkerkamer
    rechterkamer: 'beer', // kijkt uit het raam van de rechterkamer
  },
};

/* ---------- hulpjes ---------- */
const $ = (id) => document.getElementById(id);
const figuur = (rol) => CONFIG.figuren[CONFIG.rollen[rol]];
const willekeur = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
// Ook met 'minder beweging' (staat op veel schoolcomputers aan) blijft dit even lang: het is het tempo waarin de klas meetelt.
const wacht = (ms) => new Promise((klaar) => setTimeout(klaar, ms));

const el = {
  getallen: $('getallen'),
  getalLabel: $('getal-label'),
  tabSplitsen: $('tab-splitsen'),
  tabZoek: $('tab-zoek'),
  demp: $('demp'),
  dempTekst: $('demp-tekst'),
  volscherm: $('volscherm'),
  bel: $('bel'),
  figPresenteert: $('fig-presenteert'),
  figViert: $('fig-viert'),
  figKamerLinks: $('fig-kamer-links'),
  figKamerRechts: $('fig-kamer-rechts'),
  btnToon: $('btn-toon'),
  btnSamen: $('btn-samen'),
  btnNieuw: $('btn-nieuw'),
  huis: $('huis'),
  dak: $('dak'),
  veldLeeg: $('veld-leeg'),
  huisTotaal: $('huis-totaal'),
  aantalLinks: $('aantal-links'),
  aantalRechts: $('aantal-rechts'),
  zin: $('zin'),
  som: $('som'),
  overzicht: $('overzicht'),
  btnOverzicht: $('btn-overzicht'),
  paneel: $('paneel'),
  paneelTitel: $('paneel-titel'),
  btnSluit: $('btn-sluit'),
  chips: $('chips'),
  invoer: $('invoer'),
  pad: $('pad'),
};

/* ---------- toestand ---------- */
const staat = {
  modus: 'splitsen', // 'splitsen' | 'zoek'
  n: 0, // gekozen getal (0 = nog niets gekozen); bij Zoek het geheel het grootste geheel
  geteld: false, // Tientje Tel is klaar met tellen (bij Zoek het geheel meteen waar)
  blokjes: [], // DOM-elementen
  kant: [], // per blokje: 'd' (op het dak), 'l' (linkerkamer) of 'r' (rechterkamer)
  rang: [], // per blokje: zijn plek in de rij blokjes van die kant (0 = eerste blokje linksboven, daarna rij na rij)
  thuis: [], // zoek-modus, per blokje: de kamer waar het hoort ('l' of 'r'); het mag naar het dak en terug
  thuisRang: [], // zoek-modus, per blokje: zijn eigen plekje in die kamer
  actief: false, // blokjes mogen aangetikt of versleept worden
  vraag: null, // zoek-modus: { totaal, links, rechts, opgelost }; de delen staan in de kamers, het totaal is het antwoord
  vorigeVraag: null,
  andere: null, // Toon een splitsing: de kamer waar de rest van het dak nog heen moet ('l' of 'r'), anders null
  vorigDeel: '', // Toon een splitsing: het vorige deel en zijn kamer (bv. '7l'), zodat de knop niet twee keer hetzelfde toont
  run: 0, // wordt opgehoogd om lopende animatiereeksen te stoppen
  beerTimer: 0,
  vertragingTimer: 0,
};

// Hoeveel blokjes er op het dak (d) en in de linker- (l) en rechterkamer (r) zitten.
function tel() {
  const t = { d: 0, l: 0, r: 0 };
  staat.kant.forEach((k) => { t[k]++; });
  return t;
}

// Toon een splitsing heeft een deel naar een kamer gestuurd en er ligt nog een rest op het dak voor de andere kamer.
const wachtOpRest = () => Boolean(staat.andere) && tel().d > 0;

/* ---------- geluid (Web Audio, geen bestanden) ---------- */
const TOONLADDER = [262, 294, 330, 349, 392, 440, 494, 523, 587, 659];

const geluid = {
  ctx: null,
  gedempt: false,
  start() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    }
    if (this.ctx.state !== 'running') this.ctx.resume(); // op een iPad ook 'interrupted', bv. na een oproep
  },
  noot(freq, begin, duur, { type = 'sine', vol = 0.18, naar = null } = {}) {
    if (this.gedempt || !this.ctx) return;
    const t0 = this.ctx.currentTime + begin;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (naar) osc.frequency.exponentialRampToValueAtTime(naar, t0 + duur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duur + 0.05);
  },
  tel(i) { this.noot(TOONLADDER[i % TOONLADDER.length], 0, 0.25, { type: 'triangle' }); },
  pop() { this.noot(520, 0, 0.12, { type: 'triangle', naar: 780 }); },
  samen() {
    this.noot(220, 0, 0.3, { type: 'triangle', naar: 330 });
    this.noot(660, 0, 0.3, { type: 'triangle', naar: 440 });
  },
  goed() { [523, 659, 784, 1047].forEach((f, i) => this.noot(f, i * 0.12, 0.3, { type: 'triangle' })); },
  fout() {
    this.noot(330, 0, 0.25, { type: 'sine', vol: 0.12 });
    this.noot(262, 0.18, 0.35, { type: 'sine', vol: 0.12 });
  },
};

// Een iPad laat geluid pas toe bij het loslaten (click), niet bij het neerzetten van de vinger; keydown is voor het toetsenbord.
['pointerdown', 'click', 'keydown'].forEach((soort) => document.addEventListener(soort, () => geluid.start(), { capture: true }));

el.demp.addEventListener('click', () => {
  geluid.gedempt = !geluid.gedempt;
  el.demp.classList.toggle('uit', geluid.gedempt);
  el.dempTekst.textContent = geluid.gedempt ? 'Geluid uit' : 'Geluid aan';
  if (!geluid.gedempt) geluid.tel(4);
});

/* ---------- volledig scherm ---------- */
// De browser zet volledig scherm alleen aan na een tik op een knop; nog eens tikken of Esc zet het weer uit.
el.volscherm.hidden = !document.fullscreenEnabled;
el.volscherm.addEventListener('click', () => {
  const vraag = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  vraag.catch(() => {}); // geweigerd: dan blijft alles gewoon zoals het was
});
document.addEventListener('fullscreenchange', () => {
  const aan = Boolean(document.fullscreenElement);
  el.volscherm.classList.toggle('aan', aan);
  el.volscherm.setAttribute('aria-label', aan ? 'Volledig scherm uit' : 'Volledig scherm');
  el.volscherm.title = el.volscherm.getAttribute('aria-label');
});

/* ---------- Tientje Tel / Beer: tekstballon ---------- */
function zeg(tekst, spreker = 'presenteert', groot = false) {
  el.bel.textContent = tekst;
  el.bel.dataset.spreker = spreker;
  el.bel.classList.toggle('groot', groot);
}

function toonBeer(animatie, tekst, naMs, daarna) {
  clearTimeout(staat.beerTimer);
  el.figViert.classList.remove('feest', 'schud');
  void el.figViert.offsetWidth; // herstart de animatie
  el.figViert.classList.remove('weg');
  el.figViert.classList.add(animatie);
  zeg(tekst, 'viert');
  if (naMs) {
    staat.beerTimer = setTimeout(() => {
      verbergBeer();
      if (daarna) daarna();
    }, naMs);
  }
}

function verbergBeer() {
  clearTimeout(staat.beerTimer);
  el.figViert.classList.add('weg');
  el.figViert.classList.remove('feest', 'schud');
}

/* ---------- blokjes ---------- */
function bouwBlokjes(n) {
  staat.blokjes.forEach((b) => b.remove());
  staat.blokjes = [];
  staat.kant = [];
  staat.rang = [];
  staat.thuis = [];
  slepen.clear(); // een blokje dat nog werd vastgehouden bestaat niet meer
  for (let i = 0; i < n; i++) {
    const b = document.createElement('div');
    b.className = 'blokje weg';
    b.tabIndex = 0;
    b.setAttribute('role', 'button');
    el.huis.append(b);
    staat.blokjes.push(b);
    staat.kant.push('d');
    staat.rang.push(i);
  }
}

// Na een verdeling in één keer (alle blokjes tegelijk): elke kant begint weer vooraan, in de meegegeven volgorde
// (standaard die van de blokjes zelf).
function herrang(volgorde = staat.kant.map((_, i) => i)) {
  const teller = { d: 0, l: 0, r: 0 };
  staat.rang = [];
  volgorde.forEach((i) => { staat.rang[i] = teller[staat.kant[i]]++; });
}

// Eén blokje gaat naar een andere kant. Het sluit daar achteraan aan op de rest. Wat het achterlaat, vult het laatste
// blokje van die kant aan: zo verdwijnen altijd de onderste blokjes eerst en blijft de rest een mooi gevuld vijfbeeld.
// Bij Zoek het geheel schuift er niets op: het blokje gaat naar het eerste vrije plekje op het dak, of terug naar zijn
// eigen plekje in zijn kamer, en de andere blokjes blijven liggen.
function verplaats(i, k) {
  if (staat.modus === 'zoek') {
    let vrij = 0;
    while (staat.kant.some((x, j) => x === 'd' && staat.rang[j] === vrij)) vrij++;
    staat.rang[i] = k === 'd' ? vrij : staat.thuisRang[i];
    staat.kant[i] = k;
    return;
  }
  const van = staat.kant[i];
  let laatste = -1;
  staat.kant.forEach((x, j) => {
    if (x === van && j !== i && (laatste < 0 || staat.rang[j] > staat.rang[laatste])) laatste = j;
  });
  if (laatste >= 0 && staat.rang[laatste] > staat.rang[i]) staat.rang[laatste] = staat.rang[i];
  staat.rang[i] = tel()[k]; // het volgende vrije plekje, voordat dit blokje er zelf bij komt
  staat.kant[i] = k;
}

// Het midden van het dak en van elke kamer, in % van de breedte van het huis.
const MIDDEN = { d: 50, l: 25, r: 75 };
const PLEKNAAM = { d: 'op het dak', l: 'in de linkerkamer', r: 'in de rechterkamer' };

// Zet elk blokje op zijn plek: rijen van vijf op het dak (CONFIG.blokjesPerRij.dak) en in de kamers (.kamer).
// De vijf plekken van een rij liggen vast in het midden van het dak of de kamer; een rij vult altijd van links, dus het
// zesde blokje sluit aan onder het eerste.
function plaats() {
  // hoeveel rijen er op het dak liggen; bij Zoek het geheel kan er een plekje leeg zijn, dus tel tot de onderste rij
  let dakRijen = 0;
  staat.kant.forEach((k, i) => {
    if (k === 'd') dakRijen = Math.max(dakRijen, Math.floor(staat.rang[i] / CONFIG.blokjesPerRij.dak) + 1);
  });
  staat.blokjes.forEach((b, i) => {
    const k = staat.kant[i];
    const per = k === 'd' ? CONFIG.blokjesPerRij.dak : CONFIG.blokjesPerRij.kamer;
    const rij = Math.floor(staat.rang[i] / per);
    b.style.setProperty('--cx', `${MIDDEN[k]}%`);
    b.style.setProperty('--dx', (staat.rang[i] % per) - (per - 1) / 2);
    // op het dak staan de rijen in het midden; in de kamers beginnen ze bovenaan, zodat het raam vrij blijft
    b.style.setProperty('--dy', k === 'd' ? rij - (dakRijen - 1) / 2 : rij - 1);
    b.dataset.groep = k === 'd' ? 'samen' : k;
    b.setAttribute('aria-label', `Blokje ${PLEKNAAM[k]}`);
  });
}

// Laat de blokjes na elkaar vertrekken, zodat je ze van het dak ziet 'vallen'. volgorde[i] is hoeveel blokjes er voor
// blokje i gaan (standaard in volgorde van de blokjes); blokjes zonder waarde blijven niet wachten.
function vertraag(volgorde = staat.blokjes.map((_, i) => i), stap = 30) {
  staat.blokjes.forEach((b, i) => { b.style.transitionDelay = `${(volgorde[i] || 0) * stap}ms`; });
  clearTimeout(staat.vertragingTimer);
  staat.vertragingTimer = setTimeout(() => {
    staat.blokjes.forEach((b) => { b.style.transitionDelay = ''; });
  }, 1500);
}

/* ---------- alles bijwerken vanuit de toestand ---------- */
function werkBij() {
  const n = staat.n;
  const tot = staat.blokjes.length; // het getal in het huis; bij Zoek het geheel kan dat lager zijn dan het gekozen getal
  const { d, l, r } = tel();
  const v = staat.vraag;
  const gezocht = Boolean(v && !v.opgelost); // het totaal is nog niet gevonden
  // Bij Zoek het geheel horen de delen bij de opgave: de blokjes mogen naar het dak om het te laten zien,
  // maar de getallen onder de kamers en de som blijven staan.
  const gesplitst = v ? true : tot > 0 && d === 0;
  const links = v ? v.links : l;
  const rechts = v ? v.rechts : r;
  const klaar = n > 0 && staat.geteld;

  plaats();

  // Zolang er blokjes op het dak liggen, staat er nergens hoeveel: de kinderen tellen zelf.
  el.veldLeeg.hidden = n > 0;
  el.huisTotaal.textContent = klaar && tot > 0 ? (gezocht ? '?' : tot) : '';
  el.aantalLinks.textContent = l > 0 || gesplitst ? links : '';
  el.aantalRechts.textContent = r > 0 || gesplitst ? rechts : '';
  if (!n) el.zin.textContent = 'Kies een getal.';
  else if (!staat.geteld) el.zin.textContent = `${figuur('presenteert').naam} telt…`;
  else if (gesplitst) el.zin.textContent = gezocht ? '' : `${tot} is ${links} en ${rechts}`;
  else el.zin.textContent = staat.modus === 'zoek' ? '' : `Splits de ${n}.`;
  el.som.textContent = gesplitst ? `${links} + ${rechts} = ${gezocht ? '?' : tot}` : '';

  el.btnToon.disabled = !klaar;
  el.btnToon.textContent = wachtOpRest() ? 'Toon de rest' : 'Toon een splitsing';
  el.btnSamen.disabled = !(klaar && l + r > 0);
  el.btnNieuw.disabled = !klaar;
  el.btnOverzicht.disabled = !klaar;
  el.getallen.querySelectorAll('button').forEach((k) => {
    k.setAttribute('aria-pressed', String(Number(k.dataset.getal) === n));
  });
  el.chips.querySelectorAll('button').forEach((k) => {
    k.disabled = !klaar;
    k.setAttribute('aria-pressed', String(gesplitst && Number(k.dataset.a) === l));
  });
  el.pad.querySelectorAll('button').forEach((k) => {
    k.disabled = !gezocht;
  });
  el.huis.classList.toggle('actief', staat.actief);
}

/* ---------- getal kiezen: Tientje Tel telt de blokjes ---------- */
async function kiesGetal(n) {
  const run = ++staat.run;
  Object.assign(staat, { n, geteld: false, actief: false, vraag: null, andere: null });
  verbergBeer();
  wisPad();
  sluitPaneel();
  bouwOverzicht();
  if (staat.modus === 'zoek') {
    // het gekozen getal is hier het grootste geheel; niet tellen, want dat verklapt het antwoord
    staat.geteld = true;
    nieuweVraag();
    return;
  }
  bouwBlokjes(n);
  werkBij();
  el.figPresenteert.classList.add('spring');
  for (let i = 0; i < n; i++) {
    await wacht(i === 0 ? 450 : 400);
    if (run !== staat.run) return;
    staat.blokjes[i].classList.remove('weg');
    geluid.tel(i);
    zeg(String(i + 1), 'presenteert', true);
  }
  await wacht(500);
  if (run !== staat.run) return;
  el.figPresenteert.classList.remove('spring');
  staat.geteld = true;
  staat.actief = true;
  zeg(n === 1 ? 'Dit is er 1! Sleep of tik het blokje naar een kamer.' : `Dit zijn er ${n}! Sleep of tik blokjes naar de kamers.`);
  werkBij();
}

/* ---------- splitsen ---------- */
// De blokjes gaan één voor één van het dak naar kamer k, telkens het onderste: eerst de onderste rij van achter naar
// voren, dan de rij erboven, tot er nog `blijft` op het dak liggen. Elk blokje sluit in de kamer achteraan aan.
// Geeft false als er intussen iets anders begon (een andere knop, een ander getal).
async function eenVoorEen(k, blijft, run) {
  while (tel().d > blijft) {
    const dak = staat.blokjes.map((_, i) => i).filter((i) => staat.kant[i] === 'd');
    verplaats(dak.reduce((a, b) => (staat.rang[b] > staat.rang[a] ? b : a)), k);
    werkBij();
    geluid.pop();
    await wacht(500); // één blokje per halve seconde, zodat de klas kan meetellen
    if (run !== staat.run) return false;
  }
  return true;
}

// Alle blokjes gaan eerst terug naar het dak (als ze daar nog niet liggen), zodat de klas het geheel ziet. Daarna gaan
// er p één voor één naar kamer k, het onderste eerst; de rest blijft op het dak. Geeft false als er intussen iets
// anders begon.
async function eersteDeel(p, k) {
  const run = ++staat.run;
  staat.actief = false;
  staat.andere = null;
  zeg('Kijk goed…');
  if (!staat.kant.every((x) => x === 'd')) {
    staat.kant.fill('d');
    herrang();
    werkBij();
    geluid.samen();
    await wacht(1500); // 0,7 s terugvliegen en dan even het geheel laten zien
    if (run !== staat.run) return false;
  }
  return eenVoorEen(k, staat.n - p, run);
}

// Een splitsing uit het overzicht: a blokjes links en de rest rechts. Het kleinste deel gaat eerst, naar de kamer met dat
// aantal (bij evenveel links als rechts kiest het toeval); daarna gaat de rest naar de andere kamer.
async function splitsNaar(a) {
  if (!staat.geteld || staat.modus !== 'splitsen') return;
  const n = staat.n;
  const klein = Math.min(a, n - a);
  const eerst = a < n - a || (a === n - a && Math.random() < 0.5) ? 'l' : 'r';
  if (!(await eersteDeel(klein, eerst))) return;
  if (!(await eenVoorEen(eerst === 'l' ? 'r' : 'l', 0, staat.run))) return;
  staat.actief = true;
  werkBij();
  zeg(`${n} is ${a} en ${n - a}!`);
}

// Toon een splitsing: de klas ziet het geheel op het dak, een deel gaat naar een kamer en de rest blijft op het dak.
// De klas zegt hoeveel er naar de andere kamer gaan. Daarna toont dezelfde knop de rest, of je sleept of tikt de blokjes
// zelf naar die kamer (een tik op het dak gaat er dan meteen heen).
async function toonSplitsing() {
  // Zolang er blokjes onderweg zijn doet de knop niets: anders wist een dubbeltik op 'Toon de rest' de splitsing meteen weer.
  if (!staat.actief || staat.modus !== 'splitsen') return;
  const n = staat.n;
  if (wachtOpRest()) {
    const run = ++staat.run;
    const k = staat.andere;
    staat.andere = null;
    staat.actief = false;
    if (!(await eenVoorEen(k, 0, run))) return;
  } else {
    let p;
    let k;
    do {
      p = n > 1 ? willekeur(1, n - 1) : 1; // er blijft altijd een rest op het dak, behalve bij 1
      k = Math.random() < 0.5 ? 'l' : 'r';
    } while (n > 1 && p + k === staat.vorigDeel);
    staat.vorigDeel = p + k;
    if (!(await eersteDeel(p, k))) return;
    if (p < n) staat.andere = k === 'l' ? 'r' : 'l';
  }
  staat.actief = true;
  werkBij();
  zeg(wachtOpRest() ? 'Hoeveel blokjes gaan er naar de andere kamer?' : `${n} is ${tel().l} en ${tel().r}!`);
}

const samenIs = (n) => (n === 1 ? 'Samen is het' : 'Samen zijn het');

function voegSamen() {
  const { l, r } = tel();
  if (l + r === 0) return;
  staat.run++;
  staat.andere = null;
  staat.kant.fill('d');
  herrang();
  staat.actief = true;
  werkBij();
  geluid.samen();
  zeg(`${samenIs(staat.n)} weer ${staat.n}.`);
}

// Tik of sleep van één blokje naar een andere plek.
function zetKant(i, k) {
  const n = staat.n;
  if (staat.kant[i] === k) {
    werkBij();
    return;
  }
  verplaats(i, k);
  const { d, l, r } = tel();
  if (d === 0 || l + r === 0) staat.andere = null; // de splitsing is af of alles ligt weer samen: geen rest meer te tonen
  werkBij();
  if (staat.modus === 'zoek') {
    // alleen laten zien: de vraag, de getallen en de som blijven zoals ze zijn
    geluid.pop();
    return;
  }
  if (d === 0) {
    geluid.pop();
    zeg(`${n} is ${l} en ${r}!`);
  } else if (l + r === 0) {
    geluid.samen();
    zeg(`${samenIs(n)} ${n}.`);
  } else {
    geluid.pop();
    zeg('Hoeveel blokjes liggen er nog op het dak?'); // de kinderen tellen zelf
  }
}

/* ---------- alle splitsingen (verborgen achter een knop) ---------- */
function bouwOverzicht() {
  el.chips.textContent = '';
  el.paneelTitel.textContent = staat.n ? `Alle splitsingen van ${staat.n}` : 'Alle splitsingen';
  for (let a = 0; a <= staat.n; a++) {
    const knop = document.createElement('button');
    knop.type = 'button';
    knop.className = 'knop chip';
    knop.dataset.a = a;
    knop.textContent = `${a} + ${staat.n - a}`;
    el.chips.append(knop);
  }
}

// Zolang het paneel open is, kan het toetsenbord niet bij de rest van de pagina.
function zetPaneel(open) {
  el.paneel.hidden = !open;
  document.querySelectorAll('body > :not(#paneel)').forEach((deel) => { deel.inert = open; });
}

function openPaneel() {
  if (!staat.geteld) return;
  zetPaneel(true);
  el.btnSluit.focus();
}

function sluitPaneel() {
  if (el.paneel.hidden) return;
  zetPaneel(false);
  el.btnOverzicht.focus();
}

el.btnOverzicht.addEventListener('click', openPaneel);
el.btnSluit.addEventListener('click', sluitPaneel);
el.paneel.addEventListener('click', (e) => {
  if (e.target === el.paneel) sluitPaneel(); // naast de kaart tikken sluit ook
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') sluitPaneel();
});

// Een splitsing kiezen sluit het paneel en laat die splitsing in het huis zien.
el.chips.addEventListener('click', (e) => {
  const knop = e.target.closest('button');
  if (!knop) return;
  sluitPaneel();
  splitsNaar(Number(knop.dataset.a));
});

/* ---------- zoek het geheel ---------- */
// Twee delen staan in de kamers, het dak is leeg en toont een '?': het kind zegt hoeveel het geheel is.
// Het gekozen getal (staat.n) is het grootste geheel; het geheel van elke opgave is willekeurig daaronder.
const VRAAG = 'Hoeveel zijn het samen?';

// Hoeveel blokjes in de linkerkamer. Een lege kamer (0 + 4) hoort erbij, maar komt maar af en toe voor;
// bij het geheel 1 kan het niet anders.
function kiesLinks(totaal) {
  if (totaal < 2 || Math.random() < CONFIG.kansLegeKamer) return willekeur(0, 1) * totaal;
  return willekeur(1, totaal - 1);
}

async function nieuweVraag() {
  const run = ++staat.run;
  staat.actief = false;
  staat.vraag = null;
  verbergBeer();
  wisPad();
  bouwBlokjes(0); // de vorige opgave verdwijnt
  werkBij();
  zeg('Kijk goed naar de twee delen…');
  await wacht(600);
  if (run !== staat.run) return;

  let totaal;
  let links;
  do {
    totaal = willekeur(CONFIG.getalbereik.min, staat.n);
    links = kiesLinks(totaal);
  } while (staat.vorigeVraag && staat.vorigeVraag.totaal === totaal && staat.vorigeVraag.links === links);
  staat.vorigeVraag = { totaal, links };
  staat.vraag = { totaal, links, rechts: totaal - links, opgelost: false };

  // de blokjes staan meteen in de kamers (nog onzichtbaar) en verschijnen dan één voor één
  bouwBlokjes(totaal);
  staat.kant = staat.blokjes.map((_, i) => (i < links ? 'l' : 'r'));
  staat.thuis = staat.kant.slice();
  herrang();
  staat.thuisRang = staat.rang.slice();
  plaats();
  void el.huis.offsetWidth; // eerst de plek vastleggen, dan pas verschijnen
  vertraag();
  staat.blokjes.forEach((b) => b.classList.remove('weg'));
  staat.actief = true; // de blokjes mogen naar het dak om de som te laten zien
  werkBij();
  geluid.pop();
  zeg(VRAAG);
}

function bouwPad() {
  for (let g = CONFIG.getalbereik.min; g <= CONFIG.getalbereik.max; g++) {
    const knop = document.createElement('button');
    knop.type = 'button';
    knop.className = 'knop pad-knop';
    knop.dataset.waarde = g;
    knop.textContent = g;
    el.pad.append(knop);
  }
}

function wisPad() {
  el.pad.querySelectorAll('button').forEach((k) => k.classList.remove('goed', 'fout'));
}

function antwoord(x, knop) {
  const v = staat.vraag;
  if (!v || v.opgelost) return;
  if (x === v.totaal) {
    v.opgelost = true;
    knop.classList.add('goed');
    werkBij();
    geluid.goed();
    toonBeer('feest', `Super! ${v.totaal} is ${v.links} en ${v.rechts}.`);
  } else {
    knop.classList.add('fout');
    knop.addEventListener('animationend', () => knop.classList.remove('fout'), { once: true });
    geluid.fout();
    toonBeer('schud', 'Bijna! Probeer nog eens.', 3200, () => {
      if (staat.vraag === v && !v.opgelost) zeg(VRAAG);
    });
  }
}

el.pad.addEventListener('click', (e) => {
  const knop = e.target.closest('button');
  if (knop) antwoord(Number(knop.dataset.waarde), knop);
});

/* ---------- versleep- en tikbediening (Pointer Events) ---------- */
const SLEEPDREMPEL = 10; // px; minder dan dit is een tik
const VOLGENDE = { d: 'l', l: 'r', r: 'd' }; // een tik: dak, linkerkamer, rechterkamer, weer dak
const slepen = new Map(); // per vinger het blokje dat hij vasthoudt: aan het bord slepen soms twee kinderen tegelijk

// Bij Zoek het geheel hoort elk blokje in zijn eigen kamer: het gaat naar het dak of terug naar die kamer.
function zoekPlek(i, plek) {
  return plek === 'd' ? 'd' : staat.thuis[i];
}

// Waar gaat blokje i heen na een tik (of Enter en spatie op het toetsenbord).
function tikPlek(i) {
  const k = staat.kant[i];
  if (staat.modus === 'zoek') return zoekPlek(i, k === 'd' ? 'thuis' : 'd');
  // na Toon een splitsing gaat een tik op het dak meteen naar de kamer waar de rest heen moet
  return (k === 'd' && staat.andere) || VOLGENDE[k];
}

// Waar laat je het blokje los: boven de onderkant van het dak, of in de linker- of rechterkamer.
function plekBij(x, y) {
  const r = el.huis.getBoundingClientRect();
  if (y < el.dak.getBoundingClientRect().bottom) return 'd';
  return x < r.left + r.width / 2 ? 'l' : 'r';
}

el.huis.addEventListener('pointerdown', (e) => {
  const b = e.target.closest('.blokje');
  if (!b || !staat.actief) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if ([...slepen.values()].some((s) => s.b === b)) return; // een tweede vinger op hetzelfde blokje telt niet mee
  e.preventDefault();
  b.setPointerCapture(e.pointerId);
  slepen.set(e.pointerId, { b, x: e.clientX, y: e.clientY, bewogen: false });
});

el.huis.addEventListener('pointermove', (e) => {
  const sleep = slepen.get(e.pointerId);
  if (!sleep) return;
  if (!sleep.bewogen && Math.hypot(e.clientX - sleep.x, e.clientY - sleep.y) < SLEEPDREMPEL) return;
  sleep.bewogen = true;
  const r = el.huis.getBoundingClientRect();
  sleep.b.classList.add('sleept');
  sleep.b.style.left = `${e.clientX - r.left - el.huis.clientLeft}px`;
  sleep.b.style.top = `${e.clientY - r.top - el.huis.clientTop}px`;
});

function laatLos(e, geannuleerd) {
  const sleep = slepen.get(e.pointerId);
  if (!sleep) return;
  const { b, bewogen } = sleep;
  slepen.delete(e.pointerId);
  const i = staat.blokjes.indexOf(b);
  b.classList.remove('sleept');
  b.style.left = '';
  b.style.top = '';
  if (i < 0) return; // de opgave is ondertussen vervangen
  let nieuw = staat.kant[i];
  // begon er tijdens het slepen een splitsing te lopen, dan gaat het blokje gewoon terug: anders klopt die splitsing niet meer
  if (!geannuleerd && staat.actief) {
    if (!bewogen) nieuw = tikPlek(i);
    else nieuw = staat.modus === 'zoek' ? zoekPlek(i, plekBij(e.clientX, e.clientY)) : plekBij(e.clientX, e.clientY);
  }
  zetKant(i, nieuw);
}

el.huis.addEventListener('pointerup', (e) => laatLos(e, false));
el.huis.addEventListener('pointercancel', (e) => laatLos(e, true));
// een blokje even stil vasthouden op een aanraakbord opent anders het menu van de browser
el.huis.addEventListener('contextmenu', (e) => e.preventDefault());
el.huis.addEventListener('keydown', (e) => {
  const i = staat.blokjes.indexOf(e.target);
  if (i < 0 || (e.key !== 'Enter' && e.key !== ' ')) return;
  e.preventDefault(); // spatie schuift anders de pagina
  if (!staat.actief || e.repeat) return;
  zetKant(i, tikPlek(i));
});

/* ---------- knoppen, modus en opstart ---------- */
function bouwGetallen() {
  for (let g = CONFIG.getalbereik.min; g <= CONFIG.getalbereik.max; g++) {
    const knop = document.createElement('button');
    knop.type = 'button';
    knop.className = 'knop getal';
    knop.dataset.getal = g;
    knop.textContent = g;
    knop.setAttribute('aria-pressed', 'false');
    el.getallen.append(knop);
  }
}

el.getallen.addEventListener('click', (e) => {
  const knop = e.target.closest('button');
  if (knop) kiesGetal(Number(knop.dataset.getal));
});

function zetModus(modus) {
  if (staat.modus === modus) return;
  staat.run++;
  staat.modus = modus;
  document.body.dataset.modus = modus;
  el.tabSplitsen.setAttribute('aria-pressed', String(modus === 'splitsen'));
  el.tabZoek.setAttribute('aria-pressed', String(modus === 'zoek'));
  el.overzicht.hidden = modus !== 'splitsen';
  el.invoer.hidden = modus !== 'zoek';
  verbergBeer();
  sluitPaneel();
  wisPad();
  staat.vraag = null;
  staat.andere = null;
  staat.actief = false;
  el.getalLabel.textContent = modus === 'zoek' ? 'Tot en met:' : 'Kies een getal:';
  el.veldLeeg.textContent = modus === 'zoek' ? 'Kies het grootste getal om te beginnen.' : 'Kies een getal om te beginnen.';

  if (!staat.n) {
    zeg(modus === 'zoek' ? 'Kies eerst het grootste getal.' : `Hoi! Ik ben ${figuur('presenteert').naam}. Kies een getal.`);
    werkBij();
  } else if (!staat.geteld) {
    kiesGetal(staat.n); // telling was nog bezig: opnieuw beginnen in de nieuwe modus
  } else if (modus === 'zoek') {
    nieuweVraag();
  } else {
    // terug bij Splitsen: alle blokjes van het gekozen getal liggen weer op het dak
    bouwBlokjes(staat.n);
    staat.blokjes.forEach((b) => b.classList.remove('weg'));
    staat.actief = true;
    zeg('Sleep of tik blokjes naar de kamers.');
    werkBij();
  }
}

el.tabSplitsen.addEventListener('click', () => zetModus('splitsen'));
el.tabZoek.addEventListener('click', () => zetModus('zoek'));
el.btnToon.addEventListener('click', toonSplitsing);
el.btnSamen.addEventListener('click', voegSamen);
el.btnNieuw.addEventListener('click', nieuweVraag);

function zetFiguur(img, rol) {
  img.src = figuur(rol).bestand;
  img.alt = figuur(rol).naam;
}

function start() {
  zetFiguur(el.figPresenteert, 'presenteert');
  zetFiguur(el.figViert, 'viert');
  zetFiguur(el.figKamerLinks, 'linkerkamer');
  zetFiguur(el.figKamerRechts, 'rechterkamer');
  bouwGetallen();
  bouwPad();
  bouwOverzicht();
  zeg(`Hoi! Ik ben ${figuur('presenteert').naam}. Kies een getal.`);
  werkBij();
}

start();
