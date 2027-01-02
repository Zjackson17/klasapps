/*
  Webwachters: kern van de app
  Navigatie tussen de modi, voortgang (localStorage), voorlezen (opnames, anders Web Speech API)
  en de missiespeler. Spelvormen staan in js/spellen/, inhoud in data/missies.js.
*/
(function () {
  'use strict';

  var CFG = window.WW_CONFIG || {};
  var WW = window.WW = window.WW || {};
  WW.spellen = WW.spellen || {};
  WW.config = CFG;

  function missies() { return window.WW_MISSIES || []; }
  function vindMissie(nr) {
    var lijst = missies();
    for (var i = 0; i < lijst.length; i++) { if (String(lijst[i].nummer) === String(nr)) return lijst[i]; }
    return null;
  }
  WW.vindMissie = vindMissie;

  /* ------------------------------------------------------------------ */
  /* DOM-hulp                                                            */
  /* ------------------------------------------------------------------ */
  function voegToe(ouder, kinderen) {
    if (!Array.isArray(kinderen)) kinderen = [kinderen];
    kinderen.forEach(function (k) {
      if (k === null || k === undefined || k === false) return;
      if (typeof k === 'string' || typeof k === 'number') ouder.appendChild(document.createTextNode(String(k)));
      else ouder.appendChild(k);
    });
    return ouder;
  }

  function el(tag, opties, kinderen) {
    var e = document.createElement(tag);
    if (opties) {
      Object.keys(opties).forEach(function (k) {
        var v = opties[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'klas') e.className = v;
        else if (k === 'tekst') e.textContent = v;
        else if (k === 'html') e.innerHTML = v;
        else if (k === 'stijl') e.setAttribute('style', v);
        else if (k === 'bij') { Object.keys(v).forEach(function (ev) { e.addEventListener(ev, v[ev]); }); }
        else e.setAttribute(k, v === true ? '' : v);
      });
    }
    if (kinderen !== undefined) voegToe(e, kinderen);
    return e;
  }
  WW.el = el;
  WW.voegToe = voegToe;

  WW.husselen = function (lijst) {
    var a = lijst.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };

  /* Een tweede tik binnen deze tijd (ms) is een dubbele tik, geen nieuwe keuze. */
  WW.DUBBELTIK = 350;

  /* De tweede tik van een dubbele tik komt soms op een nieuw scherm terecht. Op dezelfde plek telt hij dan niet.
     timeStamp is het moment van de tik zelf, ook als een traag toestel de tik pas later verwerkt. */
  var nieuwScherm = false;
  var vorigeTik = null;
  document.addEventListener('click', function (e) {
    var v = vorigeTik;
    if (nieuwScherm && v && e.timeStamp - v.t < WW.DUBBELTIK && Math.abs(v.x - e.clientX) + Math.abs(v.y - e.clientY) < 40) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    nieuwScherm = false;
    vorigeTik = { t: e.timeStamp, x: e.clientX, y: e.clientY };
  }, true);

  /* Enter ingedrukt houden is één keuze, geen reeks. */
  document.addEventListener('keydown', function (e) { if (e.repeat && e.key === 'Enter') e.preventDefault(); }, true);

  /* Wie de muis verschuift tijdens het klikken, versleept anders de link en dan telt de klik niet. */
  document.addEventListener('dragstart', function (e) { e.preventDefault(); });

  /* Lang drukken op een aanraakbord opent geen menu over het spel. In de leerkrachtenhoek en het invulvak wel. */
  document.addEventListener('contextmenu', function (e) {
    if (e.target.tagName !== 'INPUT' && !document.documentElement.classList.contains('modus-leerkracht')) e.preventDefault();
  });

  WW.letter = function (i) { return 'ABCDEFGH'.charAt(i); };

  /* ------------------------------------------------------------------ */
  /* Iconen (inline SVG)                                                 */
  /* ------------------------------------------------------------------ */
  var SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" class="ic">';
  var ICONEN = {
    luid: SVG + '<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.6 8.6 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    stop: SVG + '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>',
    huis: SVG + '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="currentColor"/></svg>',
    rechts: SVG + '<path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    links: SVG + '<path d="M19 12H6M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    slot: SVG + '<rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
    vink: SVG + '<path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    kruis: SVG + '<path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    boek: SVG + '<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-5a2 2 0 0 0-2 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M13 7v13a2 2 0 0 1 2-2h5V4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    noot: SVG + '<path d="M9 18V6l10-2v11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="2.6" fill="currentColor"/><circle cx="16.5" cy="15.5" r="2.6" fill="currentColor"/></svg>',
    nootUit: SVG + '<path d="M9 18V6l10-2v11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/><circle cx="6.5" cy="18" r="2.6" fill="currentColor" opacity=".55"/><circle cx="16.5" cy="15.5" r="2.6" fill="currentColor" opacity=".55"/><path d="M4 3.5 20 20.5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    auto: SVG + '<path d="M4 4.5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-7.5L7 20.5v-4H4a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M10 7.8v5.4l4.6-2.7z" fill="currentColor"/></svg>',
    ster: SVG + '<path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5L2.6 9.4l6.5-.8z" fill="currentColor"/></svg>'
  };
  WW.icoon = function (naam) { return ICONEN[naam] || ''; };

  /* Logo: schild met vergrootglas. Elk exemplaar krijgt een eigen id voor het verloop. */
  var logoTeller = 0;
  function logoSvg() {
    var id = 'ww-verloop-' + (++logoTeller);
    return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" class="logo">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#3EE6FF"/><stop offset=".55" stop-color="#5CFFB0"/><stop offset="1" stop-color="#B79BFF"/>' +
      '</linearGradient></defs>' +
      '<path class="logo-schild" fill="url(#' + id + ')" d="M32 3 56 11v19c0 15.5-10.3 26.6-24 31C18.3 56.6 8 45.5 8 30V11z"/>' +
      '<circle class="logo-lens" cx="29" cy="28" r="10.5" fill="none" stroke-width="4.5"/>' +
      '<path class="logo-lens" d="m36.5 35.5 9 9" stroke-width="6" stroke-linecap="round"/>' +
      '<circle class="logo-glans" cx="25.5" cy="24.5" r="3"/></svg>';
  }
  WW.logo = logoSvg;

  /* ------------------------------------------------------------------ */
  /* Melding (toast)                                                     */
  /* ------------------------------------------------------------------ */
  var meldingTimer = null;
  WW.melding = function (tekst) {
    var m = document.getElementById('melding');
    if (!m) return;
    m.textContent = tekst;
    m.classList.add('zichtbaar');
    clearTimeout(meldingTimer);
    meldingTimer = setTimeout(function () { m.classList.remove('zichtbaar'); }, 3200);
  };

  /* ------------------------------------------------------------------ */
  /* Opslag (localStorage, altijd in try/catch)                          */
  /* ------------------------------------------------------------------ */
  var SLEUTEL = CFG.opslagSleutel || 'webwachters-v1';

  function standaardStaat() {
    return { versie: 1, niveau: CFG.standaardNiveau || 'junior', agent: null, agenten: {}, geluid: true, autoLees: false };
  }
  function geldigeAgent(naam) {
    var lijst = CFG.agentnamen || [];
    for (var i = 0; i < lijst.length; i++) { if (lijst[i].naam === naam) return true; }
    return false;
  }
  function isObject(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function laadStaat() {
    var s = null;
    try {
      var ruw = window.localStorage.getItem(SLEUTEL);
      if (ruw) s = JSON.parse(ruw);
    } catch (e) { s = null; }
    var d = standaardStaat();
    if (!isObject(s)) return d;
    if (s.niveau !== 'junior' && s.niveau !== 'senior') s.niveau = d.niveau;
    if (!isObject(s.agenten)) s.agenten = {};
    Object.keys(s.agenten).forEach(function (n) {
      if (!geldigeAgent(n) || !isObject(s.agenten[n])) delete s.agenten[n];
      else if (!isObject(s.agenten[n].missies)) s.agenten[n].missies = {};
    });
    if (s.agent && !geldigeAgent(s.agent)) s.agent = null;
    if (typeof s.geluid !== 'boolean') s.geluid = true;
    if (typeof s.autoLees !== 'boolean') s.autoLees = false;
    s.versie = 1;
    return s;
  }
  var staat = laadStaat();

  function bewaarStaat() {
    try { window.localStorage.setItem(SLEUTEL, JSON.stringify(staat)); return true; }
    catch (e) { return false; }
  }

  /* Hoogste aantal sterren van een missie: drie per opdracht, ook voor de extra uitdaging. */
  function maxVoorMissie(m, niveau) {
    var d = (m.niveaus || {})[niveau] || { opdrachten: [] };
    var aantal = (d.opdrachten || []).filter(function (o) { return o.type !== 'kaart'; }).length + (d.uitdaging ? 1 : 0);
    return aantal * 3;
  }

  var voortgang = {
    niveau: function () { return staat.niveau; },
    zetNiveau: function (n) { if (n === 'junior' || n === 'senior') { staat.niveau = n; bewaarStaat(); } },
    agent: function () { return staat.agent; },
    zetAgent: function (naam) {
      if (!geldigeAgent(naam)) return;
      staat.agent = naam;
      if (!staat.agenten[naam]) staat.agenten[naam] = { missies: {} };
      bewaarStaat();
    },
    agentInfo: function (naam) {
      var lijst = CFG.agentnamen || [];
      for (var i = 0; i < lijst.length; i++) { if (lijst[i].naam === naam) return lijst[i]; }
      return { naam: naam, icoon: '🕵️' };
    },
    isKlaar: function (naam, nr) {
      var a = staat.agenten[naam];
      return !!(a && a.missies && a.missies[nr] && a.missies[nr].klaar);
    },
    /* Bewaart de missie. Bij opnieuw spelen blijft de beste sterrenscore staan. */
    markeerKlaar: function (naam, nr, niveau, sterren, max) {
      if (!naam) return;
      if (!staat.agenten[naam]) staat.agenten[naam] = { missies: {} };
      var oud = staat.agenten[naam].missies[nr];
      var nieuw = { klaar: true, niveau: niveau, datum: new Date().toISOString().slice(0, 10), sterren: sterren || 0, max: max || 0 };
      if (oud && oud.klaar && oud.max && (!nieuw.max || (oud.sterren / oud.max) > (nieuw.sterren / nieuw.max))) {
        nieuw.sterren = oud.sterren; nieuw.max = oud.max; nieuw.niveau = oud.niveau;
      }
      staat.agenten[naam].missies[nr] = nieuw;
      bewaarStaat();
    },
    /* Sterren van één missie: { sterren, max } of null als de missie nog niet gespeeld is. */
    sterren: function (naam, nr) {
      var a = staat.agenten[naam];
      var m = a && a.missies ? a.missies[nr] : null;
      if (!m || !m.klaar) return null;
      return { sterren: m.sterren || 0, max: m.max || 0 };
    },
    totaalSterren: function (naam) {
      return missies().reduce(function (som, m) {
        var s = voortgang.sterren(naam, m.nummer);
        return som + (s ? s.sterren : 0);
      }, 0);
    },
    maxSterren: function (naam) {
      return missies().reduce(function (som, m) {
        var s = voortgang.sterren(naam, m.nummer);
        return som + (s && s.max ? s.max : maxVoorMissie(m, staat.niveau));
      }, 0);
    },
    /* Rang volgens het aandeel verdiende sterren. De rangen staan in data/config.js. */
    rang: function (naam) {
      var rangen = (CFG.rangen && CFG.rangen.length) ? CFG.rangen : [{ naam: 'Agent', icoon: '🕵️', vanaf: 0 }];
      var sterren = voortgang.totaalSterren(naam);
      var max = voortgang.maxSterren(naam) || 1;
      var index = 0;
      rangen.forEach(function (r, i) { if (sterren >= Math.ceil((r.vanaf || 0) * max)) index = i; });
      var volgende = rangen[index + 1] || null;
      var start = Math.ceil((rangen[index].vanaf || 0) * max);
      var doel = volgende ? Math.ceil(volgende.vanaf * max) : max;
      return {
        index: index, naam: rangen[index].naam, icoon: rangen[index].icoon, sterren: sterren, max: max,
        volgende: volgende ? { naam: volgende.naam, icoon: volgende.icoon, nodig: Math.max(0, doel - sterren) } : null,
        deel: volgende ? Math.max(0, Math.min(1, (sterren - start) / Math.max(1, doel - start))) : 1
      };
    },
    isOpen: function (naam, nr) {
      var lijst = missies();
      for (var i = 0; i < lijst.length; i++) {
        if (String(lijst[i].nummer) === String(nr)) {
          return i === 0 || voortgang.isKlaar(naam, lijst[i - 1].nummer);
        }
      }
      return false;
    },
    allesKlaar: function (naam) {
      var lijst = missies();
      return !!naam && lijst.length > 0 && voortgang.aantalKlaar(naam) === lijst.length;
    },
    laatsteDatum: function (naam) {
      var a = staat.agenten[naam];
      if (!a) return null;
      var data = Object.keys(a.missies || {}).map(function (k) { return a.missies[k].datum; }).filter(Boolean).sort();
      return data.length ? data[data.length - 1] : null;
    },
    aantalKlaar: function (naam) {
      return missies().filter(function (m) { return voortgang.isKlaar(naam, m.nummer); }).length;
    },
    agentenMetVoortgang: function () {
      return Object.keys(staat.agenten).filter(function (n) { return voortgang.aantalKlaar(n) > 0; });
    },
    wisAlles: function () {
      staat.agenten = {};
      staat.agent = null;
      return bewaarStaat();
    }
  };
  WW.voortgang = voortgang;

  /* Instellingen van dit toestel: geluid en automatisch voorlezen. */
  WW.instellingen = {
    geluid: function () { return staat.geluid; },
    zetGeluid: function (aan) { staat.geluid = !!aan; bewaarStaat(); },
    autoLees: function () { return staat.autoLees; },
    zetAutoLees: function (aan) { staat.autoLees = !!aan; bewaarStaat(); }
  };
  WW.teller = null; // telt missers en reeksen tijdens een missie

  /* ------------------------------------------------------------------ */
  /* Voorlezen: eerst de opnames uit de map stem, anders de stem van het */
  /* toestel (Web Speech API, nl-BE met terugval nl-NL)                  */
  /* ------------------------------------------------------------------ */
  var EMOJI_RE;
  try {
    EMOJI_RE = new RegExp('[\\p{Extended_Pictographic}\\u{FE0F}\\u{200D}\\u{1F3FB}-\\u{1F3FF}\\u{1F1E6}-\\u{1F1FF}]', 'gu');
  } catch (e) {
    EMOJI_RE = /[☀-➿️‍]|[\uD83C-\uD83E][\uDC00-\uDFFF]/g;
  }
  WW.zonderEmoji = function (t) {
    return String(t || '').replace(EMOJI_RE, ' ').replace(/[▸◂•]/g, ' ').replace(/\s+/g, ' ').trim();
  };

  /* Een los teken heeft een naam nodig om voorgelezen te worden. */
  var TEKENNAMEN = { '!': 'uitroepteken', '?': 'vraagteken', '#': 'hekje', '-': 'streepje', '*': 'sterretje', '&': 'en-teken',
    '+': 'plusteken', '%': 'procent', '@': 'apenstaartje', '$': 'dollarteken', '=': 'is gelijk aan' };
  WW.leesTeken = function (t) { return TEKENNAMEN[t] || t; };

  /* De opnames in de map stem, met hun namen in data/stem.js. */
  var OPNAMES = {};
  String(window.WW_STEM || '').split(' ').forEach(function (n) { if (n) OPNAMES[n] = true; });
  var GEEN_LETTER = null;
  try { GEEN_LETTER = new RegExp('[^\\p{L}\\d?]', 'gu'); } catch (e) { /* oude browser: dan leest het toestel voor */ }

  /* De naam van een opname volgt uit de letters en cijfers van de zin. Hoofdletters en leestekens tellen niet mee, een vraagteken wel. */
  function opnameNaam(t) {
    var kaal = t.toLowerCase().replace(GEEN_LETTER, '');
    var h = 5381;
    for (var i = 0; i < kaal.length; i++) h = ((h * 33) ^ kaal.charCodeAt(i)) >>> 0;
    return kaal ? h.toString(36) : '';
  }

  /* Knipt een tekst in opnames, telkens de langste die past. Geeft null als er een stuk ontbreekt. */
  WW.opnamesVan = function (t) {
    if (!GEEN_LETTER) return null;
    var z = t.match(/.+?[.!?…:]+["'’”»)]*(?=\s|$)|.+$/g) || [];
    var uit = [];
    for (var i = 0, j = 0; i < z.length; i = j) {
      var naam = '';
      for (j = z.length; j > i; j--) {
        naam = opnameNaam(z.slice(i, j).join(''));
        if (!naam || OPNAMES[naam]) break;
      }
      if (j === i) return null;
      if (naam) uit.push({ opname: naam, tekst: z.slice(i, j).join(' ').trim() });
    }
    return uit;
  };

  var spraak = (function () {
    var synth = ('speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function') ? window.speechSynthesis : null;
    var clip = typeof window.Audio === 'function' ? new window.Audio() : null;
    var stem = null;
    var token = 0;
    var actief = null; // { knop, bijEinde }

    function norm(l) { return String(l || '').toLowerCase().replace('_', '-'); }
    function kiesStem() {
      if (!synth) return null;
      var stemmen = [];
      try { stemmen = synth.getVoices() || []; } catch (e) { stemmen = []; }
      var cfg = CFG.spraak || {};
      function zoek(taal) {
        taal = norm(taal);
        for (var i = 0; i < stemmen.length; i++) { if (norm(stemmen[i].lang) === taal) return stemmen[i]; }
        return null;
      }
      var eerste = null;
      for (var i = 0; i < stemmen.length; i++) { if (norm(stemmen[i].lang).indexOf('nl') === 0) { eerste = stemmen[i]; break; } }
      stem = zoek(cfg.taal || 'nl-BE') || zoek(cfg.terugval || 'nl-NL') || eerste;
      return stem;
    }
    if (synth) {
      kiesStem();
      try {
        if (typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', kiesStem);
        else synth.onvoiceschanged = kiesStem;
      } catch (e) { /* oudere browser */ }
    }

    function splits(t) {
      var stukken = t.match(/[^.!?…]+[.!?…]*\s*/g) || [t];
      var uit = [];
      var huidig = '';
      stukken.forEach(function (s) {
        if ((huidig + s).length > 180 && huidig) { uit.push(huidig.trim()); huidig = s; }
        else huidig += s;
      });
      if (huidig.trim()) uit.push(huidig.trim());
      return uit;
    }

    function zetKnop(knop, aan) {
      if (!knop) return;
      knop.classList.toggle('leest', aan);
      knop.setAttribute('aria-pressed', aan ? 'true' : 'false');
      var icoon = knop.querySelector('.lees-icoon');
      if (icoon) icoon.innerHTML = aan ? ICONEN.stop : ICONEN.luid;
    }

    function rondAf() {
      if (actief) {
        zetKnop(actief.knop, false);
        if (typeof actief.bijEinde === 'function') { try { actief.bijEinde(); } catch (e) { /* negeer */ } }
      }
      actief = null;
    }

    function stop() {
      token++;
      if (clip) { clip.onended = clip.onerror = null; clip.pause(); }
      if (synth) { try { synth.cancel(); } catch (e) { /* negeer */ } }
      rondAf();
    }

    /* De stem van het toestel, voor een zin zonder opname. */
    function zegToestel(tekst, mijn, door) {
      if (!synth) { setTimeout(door, 0); return; }
      if (!stem) kiesStem();
      var cfg = CFG.spraak || {};
      var u = new window.SpeechSynthesisUtterance(tekst);
      u.lang = stem ? stem.lang : (cfg.taal || 'nl-BE');
      if (stem) { try { u.voice = stem; } catch (e) { /* stem niet bruikbaar, taal volstaat */ } }
      u.rate = cfg.tempo || 1;
      u.onend = u.onerror = door;
      actief.zin = u; // vasthouden: anders ruimt Chrome de zin soms op voor het einde
      setTimeout(function () { if (mijn === token) synth.speak(u); }, 60);
    }

    function speelOpname(stuk, erna, mijn, door) {
      function reserve() { if (mijn === token) { clip.onended = clip.onerror = null; zegToestel(stuk.tekst, mijn, door); } }
      clip.onended = door;
      clip.onerror = reserve; // de map stem ontbreekt
      clip.src = 'stem/' + stuk.opname + '.mp3';
      var start = clip.play();
      if (start && start.catch) start.catch(function (e) { if (e && e.name === 'NotAllowedError') reserve(); });
      if (erna && erna.opname) { var klaar = new window.Audio(); klaar.preload = 'auto'; klaar.src = 'stem/' + erna.opname + '.mp3'; }
    }

    function lees(fragmenten, opties) {
      opties = opties || {};
      var lijst = [];
      fragmenten.forEach(function (f, i) {
        var schoon = WW.zonderEmoji(f);
        if (!schoon) return;
        var opnames = clip ? WW.opnamesVan(schoon) : null;
        (opnames || splits(schoon)).forEach(function (s) {
          lijst.push(opnames ? { tekst: s.tekst, opname: s.opname, i: i } : { tekst: s, i: i });
        });
      });
      if (!synth && !lijst.some(function (s) { return s.opname; })) {
        WW.melding('Voorlezen werkt niet in deze browser. Probeer Chrome, Edge of Safari.');
        return false;
      }
      stop();
      var mijn = ++token;
      if (!lijst.length) return false;
      actief = { knop: opties.knop, bijEinde: opties.bijEinde };
      zetKnop(opties.knop, true);
      var vorige = -1;
      function zeg(n) {
        if (mijn !== token) return;
        var stuk = lijst[n];
        if (!stuk) { rondAf(); return; }
        if (stuk.i !== vorige) {
          vorige = stuk.i;
          if (typeof opties.bijFragment === 'function') opties.bijFragment(stuk.i);
        }
        var gedaan = false;
        function door() { if (!gedaan) { gedaan = true; zeg(n + 1); } }
        if (stuk.opname) speelOpname(stuk, lijst[n + 1], mijn, door);
        else zegToestel(stuk.tekst, mijn, door);
      }
      zeg(0);
      return true;
    }

    return { lees: lees, stop: stop, actieveKnop: function () { return actief ? actief.knop : null; } };
  })();
  WW.spraak = spraak;

  /*
    Voorleesknop. bron: tekst, lijst van teksten of een functie die er een geeft.
    opties: label, klas, tekst (zichtbaar label), bijFragment(i), bijEinde()
  */
  WW.leesKnop = function (bron, opties) {
    opties = opties || {};
    var label = opties.label || 'Lees voor';
    var knop = el('button', {
      type: 'button',
      klas: 'lees-knop' + (opties.tekst ? ' met-tekst' : '') + (opties.klas ? ' ' + opties.klas : ''),
      'aria-label': opties.tekst ? null : label,
      title: label,
      'aria-pressed': 'false'
    }, [
      el('span', { klas: 'lees-icoon', html: ICONEN.luid }),
      opties.tekst ? el('span', { tekst: opties.tekst }) : null
    ]);
    knop.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.detail > 1) return; // dubbelklik: niet meteen weer stoppen
      if (spraak.actieveKnop() === knop) { spraak.stop(); return; }
      var t = typeof bron === 'function' ? bron() : bron;
      var lijst = (Array.isArray(t) ? t : [t]).filter(Boolean);
      spraak.lees(lijst, { knop: knop, bijFragment: opties.bijFragment, bijEinde: opties.bijEinde });
    });
    return knop;
  };

  /* Tekstblok met voorleesknop ernaast. */
  WW.tekstBlok = function (tag, tekst, opties) {
    opties = opties || {};
    return el('div', { klas: 'met-lees' + (opties.klas ? ' ' + opties.klas : '') }, [
      el(tag, { klas: opties.tekstKlas || null, tekst: tekst }),
      WW.leesKnop(opties.lees || tekst, { label: opties.label })
    ]);
  };

  /* Feedbackpaneel. soort: goed | bijna | info */
  WW.feedback = function (doel, soort, titel, tekst, opties) {
    opties = opties || {};
    doel.innerHTML = '';
    doel.hidden = false;
    doel.className = 'feedback feedback-' + soort;
    doel.setAttribute('tabindex', '-1');
    var icoon = soort === 'goed' ? '✅' : (soort === 'bijna' ? '💡' : '🔎');
    var inhoud = el('div', { klas: 'feedback-inhoud' }, [
      el('p', { klas: 'feedback-titel' }, [
        el('span', { klas: 'feedback-icoon', 'aria-hidden': 'true', tekst: icoon }),
        el('span', { tekst: titel })
      ]),
      tekst ? el('p', { klas: 'feedback-tekst', tekst: tekst }) : null
    ]);
    var leesFb = WW.leesKnop([titel, tekst].filter(Boolean));
    doel.appendChild(el('div', { klas: 'met-lees' }, [inhoud, leesFb]));
    doel.classList.remove('verschijn');
    void doel.offsetWidth;
    doel.classList.add('verschijn');
    if (opties.teller !== false && WW.teller) {
      if (soort === 'bijna') WW.teller.misser();
      else if (soort === 'goed') WW.teller.goed();
    }
    if (WW.geluid) WW.geluid.speel(soort === 'goed' ? 'goed' : (soort === 'bijna' ? 'bijna' : 'tik'));
    if (soort === 'goed' && WW.fx) WW.fx.vonk(doel);
    if (staat.autoLees) setTimeout(function () { if (document.body.contains(leesFb)) leesFb.click(); }, 150);
    if (opties.focus !== false) {
      try { doel.focus({ preventScroll: true }); } catch (e) { doel.focus(); }
      if (doel.scrollIntoView) {
        var r = doel.getBoundingClientRect();
        if (r.bottom > window.innerHeight - 90 || r.top < 0) doel.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    }
  };

  /* Ollie de mascotte met tekstballon. */
  WW.mascotte = function (teksten, opties) {
    opties = opties || {};
    var m = CFG.mascotte || { naam: 'Ollie', icoon: '🦉', titel: '' };
    var lijst = Array.isArray(teksten) ? teksten : [teksten];
    var ballon = el('div', { klas: 'ballon' }, [
      el('p', { klas: 'ballon-naam' }, [el('span', { klas: 'ballon-sein', 'aria-hidden': 'true' }), m.naam + (m.titel ? ', ' + m.titel : '')]),
      el('div', { klas: 'ballon-tekst' }, lijst.map(function (t) { return el('p', { tekst: t }); }))
    ]);
    return el('div', { klas: 'mascotte' + (opties.klas ? ' ' + opties.klas : '') }, [
      el('div', { klas: 'mascotte-avatar', 'aria-hidden': 'true', tekst: m.icoon }),
      el('div', { klas: 'mascotte-rechts' }, [ballon, WW.leesKnop(lijst, { tekst: 'Lees voor', label: 'Lees de tekst van ' + m.naam + ' voor' })])
    ]);
  };

  WW.leerkrachtNoot = function (titel, inhoud) {
    var lijst = Array.isArray(inhoud) ? inhoud : [inhoud];
    return el('aside', { klas: 'leerkrachtnoot' }, [
      el('p', { klas: 'noot-label', tekst: titel }),
      el('div', { klas: 'met-lees' }, [
        el('div', {}, lijst.map(function (t) { return el('p', { tekst: t }); })),
        WW.leesKnop(lijst)
      ])
    ]);
  };

  WW.badge = function (missie, behaald) {
    var b = missie.badge || { naam: missie.titel, icoon: '⭐' };
    return el('div', {
      klas: 'badge' + (behaald ? ' behaald' : ' leeg'),
      stijl: '--missie:' + (missie.kleur || '#1F4E8C')
    }, [
      el('div', { klas: 'badge-munt', 'aria-hidden': 'true' }, behaald ? b.icoon : el('span', { html: ICONEN.slot })),
      el('p', { klas: 'badge-naam', tekst: behaald ? b.naam : 'Nog te verdienen' })
    ]);
  };

  WW.hulplijnen = function () {
    var lijnen = CFG.hulplijnen || [];
    var intro = 'Zit je ergens mee? Praat erover met een volwassene die je vertrouwt. Je kan ook gratis bellen of chatten.';
    return el('section', { klas: 'hulplijnen', 'aria-label': 'Hulplijnen' }, [
      el('div', { klas: 'met-lees' }, [
        el('div', {}, [el('h3', { tekst: 'Hulp nodig?' }), el('p', { tekst: intro })]),
        WW.leesKnop(function () {
          return [intro].concat(lijnen.map(function (h) {
            return h.naam + '. Bel ' + h.telefoon + '. Of surf naar ' + h.website + '. ' + h.tekst;
          }));
        })
      ]),
      el('ul', { klas: 'hulplijn-lijst' }, lijnen.map(function (h) {
        return el('li', { klas: 'hulplijn' }, [
          el('p', { klas: 'hulplijn-naam', tekst: h.naam }),
          el('p', { klas: 'hulplijn-nummer' }, [el('span', { klas: 'vh', tekst: 'Telefoon: ' }), h.telefoon]),
          el('p', { klas: 'hulplijn-web' }, [el('span', { klas: 'vh', tekst: 'Website: ' }), h.website]),
          el('p', { klas: 'hulplijn-tekst', tekst: h.tekst })
        ]);
      }))
    ]);
  };

  /* ------------------------------------------------------------------ */
  /* Schermopbouw                                                        */
  /* ------------------------------------------------------------------ */
  var MODUS_LABEL = { klas: 'Klasmodus', leerling: 'Leerlingmodus', leerkracht: 'Leerkrachtenhoek' };
  var speler = null; // actieve missiespeler (voor toetsenbord in klasmodus)

  function niveauNaam(n) { var x = (CFG.niveaus || {})[n]; return x ? x.naam : n; }
  function niveauKlassen(n) { var x = (CFG.niveaus || {})[n]; return x ? x.klassen : ''; }

  /* Sterren als pictogrammen. aantal: gevulde sterren, van: totaal aantal sterren. */
  WW.sterren = function (aantal, van, klas) {
    var lijst = [];
    for (var i = 0; i < van; i++) lijst.push(el('span', { klas: 'ster' + (i < aantal ? ' vol' : ''), html: ICONEN.ster }));
    return el('span', { klas: 'sterren' + (klas ? ' ' + klas : ''), role: 'img', 'aria-label': aantal + ' van ' + van + ' sterren' }, lijst);
  };

  /* Schakelaar voor geluid of automatisch voorlezen. metTekst: toon ook een label (leerkrachtenhoek). */
  function schakelKnop(soort, metTekst) {
    var isGeluid = soort === 'geluid';
    var naam = isGeluid ? 'Geluid' : 'Automatisch voorlezen';
    var icoon = el('span', { klas: 'schakel-icoon' });
    var stand = metTekst ? el('span', { klas: 'schakel-stand', 'aria-hidden': 'true' }) : null;
    var knop = el('button', { type: 'button', klas: 'kop-schakel' + (metTekst ? ' met-tekst' : ''), 'aria-label': metTekst ? null : naam }, [
      icoon, metTekst ? el('span', { klas: 'schakel-naam', tekst: naam }) : null, stand
    ]);
    function teken() {
      var aan = isGeluid ? staat.geluid : staat.autoLees;
      knop.classList.toggle('aan', aan);
      knop.setAttribute('aria-pressed', aan ? 'true' : 'false');
      knop.title = naam + (aan ? ' staat aan' : ' staat uit');
      icoon.innerHTML = isGeluid ? (aan ? ICONEN.noot : ICONEN.nootUit) : ICONEN.auto;
      if (stand) stand.textContent = aan ? 'Aan' : 'Uit';
    }
    knop.addEventListener('click', function () {
      if (isGeluid) {
        WW.instellingen.zetGeluid(!staat.geluid);
        if (staat.geluid && WW.geluid) WW.geluid.speel('goed');
        WW.melding(staat.geluid ? 'Geluid staat aan.' : 'Geluid staat uit.');
      } else {
        WW.instellingen.zetAutoLees(!staat.autoLees);
        if (!staat.autoLees) spraak.stop();
        WW.melding(staat.autoLees ? 'Ollie leest elk nieuw scherm zelf voor.' : 'Automatisch voorlezen staat uit.');
      }
      Array.prototype.forEach.call(document.querySelectorAll('.kop-schakel'), function (k) { if (k._teken) k._teken(); });
    });
    knop._teken = teken;
    teken();
    return knop;
  }

  function bouwKop(modus) {
    var kop = document.getElementById('kop');
    kop.innerHTML = '';
    var rechts = el('div', { klas: 'kop-rechts' });
    if (MODUS_LABEL[modus]) rechts.appendChild(el('span', { klas: 'chip chip-modus', tekst: MODUS_LABEL[modus] }));
    if (modus === 'klas' || modus === 'leerling') {
      rechts.appendChild(el('span', { klas: 'chip', title: niveauKlassen(staat.niveau) }, [
        el('span', { klas: 'vh', tekst: 'Niveau: ' }), niveauNaam(staat.niveau)
      ]));
    }
    if (modus === 'leerling' && staat.agent) {
      var a = voortgang.agentInfo(staat.agent);
      rechts.appendChild(el('span', { klas: 'chip chip-agent' }, [el('span', { 'aria-hidden': 'true', tekst: a.icoon + ' ' }), a.naam]));
    }
    rechts.appendChild(el('div', { klas: 'kop-schakelaars', role: 'group', 'aria-label': 'Geluid en voorlezen' }, [schakelKnop('geluid'), schakelKnop('lees')]));
    if (modus !== 'start') {
      rechts.appendChild(el('a', { href: '#/', klas: 'knop knop-kop', 'aria-label': 'Startscherm' }, [
        el('span', { html: ICONEN.huis }), el('span', { klas: 'kop-knop-tekst', tekst: 'Startscherm' })
      ]));
    }
    voegToe(kop, [
      el('a', { href: '#/', klas: 'kop-merk', 'aria-label': (CFG.appNaam || 'Webwachters') + ', naar het startscherm' }, [
        el('span', { klas: 'kop-logo', html: logoSvg() }),
        el('span', { klas: 'kop-naam', tekst: CFG.appNaam || 'Webwachters' })
      ]),
      rechts
    ]);
  }

  function bouwVoet() {
    var voet = document.getElementById('voet');
    voet.innerHTML = '';
    voegToe(voet, [
      el('p', { tekst: (CFG.licentie && CFG.licentie.kort) || '' }),
      el('p', { klas: 'voet-web', tekst: (CFG.merk && CFG.merk.website) || '' })
    ]);
  }

  function scherm(modus, titel, bouw) {
    spraak.stop();
    speler = null;
    WW.teller = null;
    if (WW.fx) WW.fx.wis();
    document.documentElement.className = 'modus-' + modus;
    document.title = (titel ? titel + ' · ' : '') + (CFG.appNaam || 'Webwachters');
    bouwKop(modus);
    var main = document.getElementById('scherm');
    main.innerHTML = '';
    var binnen = el('div', { klas: 'inhoud' });
    main.appendChild(binnen);
    bouw(binnen);
    window.scrollTo(0, 0);
    var kop = main.querySelector('h1');
    if (kop) {
      kop.setAttribute('tabindex', '-1');
      try { kop.focus({ preventScroll: true }); } catch (e) { kop.focus(); }
    }
    nieuwScherm = true;
  }

  function paginaKop(titel, tekst) {
    return el('header', { klas: 'pagina-kop' }, [
      el('h1', { tekst: titel }),
      tekst ? WW.tekstBlok('p', tekst, { klas: 'pagina-intro' }) : null
    ]);
  }

  /* ---------- Startscherm ---------- */
  function modusKaart(href, icoon, titel, tekst, voor, kleur) {
    return el('div', { klas: 'modus-kaart-wrap', stijl: '--kaart:' + kleur }, [
      el('a', { href: href, klas: 'modus-kaart' }, [
        el('span', { klas: 'modus-icoon', 'aria-hidden': 'true', tekst: icoon }),
        el('span', { klas: 'modus-titel', tekst: titel }),
        el('span', { klas: 'modus-tekst', tekst: tekst }),
        el('span', { klas: 'modus-voet' }, [
          el('span', { klas: 'modus-voor', tekst: voor }),
          el('span', { klas: 'modus-pijl', html: ICONEN.rechts })
        ])
      ]),
      WW.leesKnop([titel, tekst, voor], { klas: 'hoek', label: 'Lees voor: ' + titel })
    ]);
  }

  function toonStart() {
    scherm('start', '', function (m) {
      voegToe(m, [
        el('section', { klas: 'held' }, [
          el('div', { klas: 'held-logo', html: logoSvg() }),
          el('div', { klas: 'held-tekst' }, [
            el('h1', { tekst: CFG.appNaam || 'Webwachters' }),
            el('p', { klas: 'held-onder', tekst: CFG.ondertitel || '' })
          ])
        ]),
        WW.mascotte([
          'Welkom bij de academie, agent in opleiding!',
          'Hier leer je hoe je veilig en vriendelijk online bent. Kies hoe je vandaag speelt.'
        ], { klas: 'start-mascotte' }),
        el('nav', { klas: 'modus-keuzes', 'aria-label': 'Kies een modus' }, [
          modusKaart('#/klas', '🖥️', 'Klasmodus', 'Samen spelen op het digibord. De leerkracht klikt door.', 'Voor de hele klas', '#3EE6FF'),
          modusKaart('#/leerling', '📱', 'Leerlingmodus', 'Zelf spelen op een tablet. Verdien een badge per missie.', 'Voor één leerling', '#5CFFB0'),
          modusKaart('#/leerkracht', '🧑‍🏫', 'Leerkrachtenhoek', 'Lesfiches, niveau kiezen en voortgang wissen.', 'Voor de leerkracht', '#B79BFF')
        ])
      ]);
    });
  }

  /* ---------- Dossierkaart voor een missie ---------- */
  function dossierKaart(missie, opties) {
    opties = opties || {};
    var nr = missie.nummer;
    var inhoud = [
      el('span', { klas: 'dossier-tab', tekst: 'Dossier ' + (nr < 10 ? '0' + nr : nr) }),
      el('span', { klas: 'dossier-icoon', 'aria-hidden': 'true', tekst: missie.icoon || '🔎' }),
      el('span', { klas: 'dossier-titel', tekst: 'Missie ' + nr + ': ' + missie.titel }),
      el('span', { klas: 'dossier-tekst', tekst: missie.omschrijving || '' })
    ];
    if (opties.status === 'klaar') {
      inhoud.push(el('span', { klas: 'dossier-status status-klaar' }, [el('span', { html: ICONEN.vink }), 'Badge verdiend: ' + (missie.badge ? missie.badge.naam : '')]));
      if (opties.sterren && opties.sterren.max) {
        inhoud.push(el('span', { klas: 'dossier-sterren' }, [
          el('span', { klas: 'ster vol', html: ICONEN.ster }),
          opties.sterren.sterren + ' van ' + opties.sterren.max + ' sterren',
          opties.sterren.sterren < opties.sterren.max ? el('span', { klas: 'dossier-opnieuw', tekst: ' · speel opnieuw voor meer' }) : null
        ]));
      } else {
        inhoud.push(el('span', { klas: 'dossier-sterren' }, [el('span', { klas: 'ster', html: ICONEN.ster }), el('span', { klas: 'dossier-opnieuw', tekst: 'Speel opnieuw voor sterren' })]));
      }
    } else if (opties.status === 'open') {
      inhoud.push(el('span', { klas: 'dossier-status status-open' }, ['Start de missie', el('span', { html: ICONEN.rechts })]));
    } else if (opties.status === 'slot') {
      inhoud.push(el('span', { klas: 'dossier-status status-slot' }, [el('span', { html: ICONEN.slot }), 'Op slot: los eerst de vorige missie op']));
    } else {
      inhoud.push(el('span', { klas: 'dossier-status status-open' }, ['Speel samen', el('span', { html: ICONEN.rechts })]));
    }
    var hoofd = opties.status === 'slot'
      ? el('div', { klas: 'dossier dossier-slot', 'aria-disabled': 'true' }, inhoud)
      : el('a', { klas: 'dossier', href: opties.href }, inhoud);
    return el('li', { klas: 'dossier-wrap', stijl: '--missie:' + (missie.kleur || '#1F4E8C') }, [
      hoofd,
      WW.leesKnop(['Missie ' + nr + ': ' + missie.titel, missie.omschrijving || '',
        opties.status === 'klaar' ? 'Badge verdiend: ' + (missie.badge ? missie.badge.naam : '') + '.' : '',
        (opties.sterren && opties.sterren.max) ? 'Je verdiende ' + opties.sterren.sterren + ' van de ' + opties.sterren.max + ' sterren.' : ''
      ].filter(Boolean), { klas: 'hoek', label: 'Lees missie ' + nr + ' voor' })
    ]);
  }

  /* ---------- Klasmodus: overzicht ---------- */
  function toonKlasOverzicht() {
    scherm('klas', 'Klasmodus', function (m) {
      voegToe(m, [
        paginaKop('Klasmodus', 'Kies een missie en speel samen op het digibord. Na elke opdracht volgt een stemronde.'),
        el('p', { klas: 'niveau-info' }, [
          'Niveau: ', el('strong', { tekst: niveauNaam(staat.niveau) + ' (' + niveauKlassen(staat.niveau) + ')' }),
          '. Je wijzigt het niveau in de ', el('a', { href: '#/leerkracht', tekst: 'leerkrachtenhoek' }), '.'
        ]),
        el('ul', { klas: 'dossiers' }, missies().map(function (mi) {
          return dossierKaart(mi, { href: '#/klas/missie/' + mi.nummer });
        })),
        WW.leerkrachtNoot('Tip voor de leerkracht', 'Klik door met de knop Volgende, de pijltjestoetsen of een presenter. Laat de klas bij elke stemronde kiezen met handen of kaartjes A, B en C.')
      ]);
    });
  }

  /* ---------- Leerlingmodus ---------- */
  function toonAgentKiezen() {
    scherm('leerling', 'Kies je agentnaam', function (m) {
      voegToe(m, [
        paginaKop('Kies je agentnaam', 'Online gebruik je nooit je echte naam. Daarom kies je een geheime agentnaam.'),
        el('ul', { klas: 'agenten' }, (CFG.agentnamen || []).map(function (a) {
          var aantal = voortgang.aantalKlaar(a.naam);
          return el('li', {}, el('button', {
            type: 'button',
            klas: 'agent-knop' + (staat.agent === a.naam ? ' gekozen' : ''),
            bij: { click: function () { voortgang.zetAgent(a.naam); gaNaar('#/leerling'); } }
          }, [
            el('span', { klas: 'agent-icoon', 'aria-hidden': 'true', tekst: a.icoon }),
            el('span', { klas: 'agent-naam', tekst: a.naam }),
            aantal ? el('span', { klas: 'agent-badges', tekst: aantal + (aantal === 1 ? ' badge' : ' badges') }) : null
          ]));
        }))
      ]);
    });
  }

  function toonLeerling() {
    if (!staat.agent) { toonAgentKiezen(); return; }
    var a = voortgang.agentInfo(staat.agent);
    var lijst = missies();
    var aantal = voortgang.aantalKlaar(a.naam);
    var rang = voortgang.rang(a.naam);
    var rangTekst = rang.volgende
      ? 'Nog ' + rang.volgende.nodig + (rang.volgende.nodig === 1 ? ' ster' : ' sterren') + ' tot ' + rang.volgende.naam + '.'
      : 'Je hebt de hoogste rang!';
    scherm('leerling', 'Mijn missies', function (m) {
      var pas = el('section', { klas: 'agentenpas', 'aria-label': 'Agentenpas' }, [
        el('p', { klas: 'pas-kop', tekst: 'Agentenpas · ' + (CFG.appNaam || 'Webwachters') + '-academie' }),
        el('div', { klas: 'pas-lijf' }, [
          el('span', { klas: 'pas-avatar', 'aria-hidden': 'true', tekst: a.icoon }),
          el('div', { klas: 'pas-info' }, [
            el('h1', { tekst: 'Welkom, ' + a.naam + '!' }),
            el('p', { klas: 'pas-gegevens' }, [
              el('span', {}, [el('span', { klas: 'pas-label', tekst: 'Niveau ' }), niveauNaam(staat.niveau)]),
              el('span', {}, [el('span', { klas: 'pas-label', tekst: 'Badges ' }), aantal + ' van ' + lijst.length]),
              el('span', {}, [el('span', { klas: 'pas-label', tekst: 'Sterren ' }), String(rang.sterren)])
            ]),
            el('div', { klas: 'pas-rang' }, [
              el('span', { klas: 'rang-icoon', 'aria-hidden': 'true', tekst: rang.icoon }),
              el('div', { klas: 'rang-info' }, [
                el('p', { klas: 'rang-naam' }, [el('span', { klas: 'pas-label', tekst: 'Rang ' }), rang.naam]),
                el('div', { klas: 'rang-balk', 'aria-hidden': 'true' }, el('span', { klas: 'rang-vulling', stijl: 'width:' + Math.round(rang.deel * 100) + '%' })),
                el('p', { klas: 'rang-tekst', tekst: rangTekst })
              ])
            ]),
            el('a', { href: '#/leerling/agent', klas: 'pas-wissel', tekst: 'Niet jouw naam? Kies een andere agentnaam.' })
          ]),
          WW.leesKnop(['Welkom, ' + a.naam + '!', 'Je verdiende ' + aantal + ' van de ' + lijst.length + ' badges.', 'Je hebt ' + rang.sterren + (rang.sterren === 1 ? ' ster.' : ' sterren.'), 'Jouw rang is ' + rang.naam + '.']
            .concat(rang.volgende ? ['Nog ' + rang.volgende.nodig + (rang.volgende.nodig === 1 ? ' ster.' : ' sterren.'), 'Dan word je ' + rang.volgende.naam + '.'] : [rangTekst], 'Kies een missie. Los ze op in volgorde.'))
        ])
      ]);
      var klaarPaneel = voortgang.allesKlaar(a.naam) ? el('section', { klas: 'certificaat-wenk' }, [
        el('span', { klas: 'certificaat-wenk-icoon', 'aria-hidden': 'true', tekst: '🏅' }),
        el('div', {}, [
          el('h2', { tekst: 'Alle missies volbracht!' }),
          WW.tekstBlok('p', 'Je bent nu een echte Webwachter. Bekijk en druk je eindcertificaat af.')
        ]),
        el('a', { href: '#/leerling/certificaat', klas: 'knop knop-groot' }, ['Mijn certificaat', el('span', { html: ICONEN.rechts })])
      ]) : null;
      voegToe(m, [
        pas,
        klaarPaneel,
        el('h2', { klas: 'sectie-titel', tekst: 'Jouw missies' }),
        el('ul', { klas: 'dossiers' }, lijst.map(function (mi) {
          var status = voortgang.isKlaar(a.naam, mi.nummer) ? 'klaar' : (voortgang.isOpen(a.naam, mi.nummer) ? 'open' : 'slot');
          return dossierKaart(mi, { href: '#/leerling/missie/' + mi.nummer, status: status, sterren: voortgang.sterren(a.naam, mi.nummer) });
        })),
        el('h2', { klas: 'sectie-titel', tekst: 'Jouw badgekast' }),
        el('ul', { klas: 'badgekast' }, lijst.map(function (mi) {
          return el('li', {}, WW.badge(mi, voortgang.isKlaar(a.naam, mi.nummer)));
        }))
      ]);
    });
  }

  /* ---------- Leerkrachtenhoek ---------- */
  /* ---------- Eindcertificaat (afdrukbaar) ---------- */
  function getalWoord(n) {
    var woorden = ['nul', 'één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien'];
    return woorden[n] || String(n);
  }
  WW.getalWoord = getalWoord;

  function datumTekst(iso) {
    var d = iso ? new Date(iso + 'T12:00:00') : new Date();
    try { return d.toLocaleDateString('nl-BE', { day: 'numeric', month: 'long', year: 'numeric' }); }
    catch (e) { return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(); }
  }

  function toonCertificaat() {
    if (!staat.agent) { gaNaar('#/leerling'); return; }
    if (!voortgang.allesKlaar(staat.agent)) {
      gaNaar('#/leerling');
      WW.melding('Los eerst alle ' + getalWoord(missies().length) + ' missies op. Dan krijg je je certificaat.');
      return;
    }
    var a = voortgang.agentInfo(staat.agent);
    var lijst = missies();
    var datum = datumTekst(voortgang.laatsteDatum(a.naam));
    var m = CFG.mascotte || { naam: 'Ollie', titel: 'hoofd van de academie' };
    scherm('leerling', 'Certificaat', function (doel) {
      var tekst = [
        'Certificaat Webwachter.',
        'Dit certificaat is voor ' + a.naam + '.',
        'Je volbracht alle ' + getalWoord(lijst.length) + ' missies van de ' + (CFG.appNaam || 'Webwachters') + '-academie. Je weet hoe je veilig en vriendelijk online bent.',
        'Jouw rang is ' + voortgang.rang(a.naam).naam + '.',
        'Je hebt ' + voortgang.totaalSterren(a.naam) + ' sterren.',
        'Verdiende badges: ' + lijst.map(function (mi) { return mi.badge ? mi.badge.naam : mi.titel; }).join(', ') + '.'
      ];
      voegToe(doel, [
        el('div', { klas: 'certificaat-acties' }, [
          el('h1', { tekst: 'Jouw eindcertificaat' }),
          el('div', { klas: 'certificaat-knoppen' }, [
            WW.leesKnop(tekst, { tekst: 'Lees voor', label: 'Lees het certificaat voor' }),
            el('button', { type: 'button', klas: 'knop knop-groot', bij: { click: function () { window.print(); } } }, 'Druk af'),
            el('a', { href: '#/leerling', klas: 'knop knop-licht' }, 'Naar mijn missies')
          ]),
          el('p', { klas: 'tip-tekst', tekst: 'Tip: schrijf je echte naam pas op het papier, nadat je het certificaat hebt afgedrukt.' })
        ]),
        el('article', { klas: 'certificaat', 'aria-label': 'Certificaat' }, [
          el('div', { klas: 'cert-kader' }, [
            el('div', { klas: 'cert-kop' }, [
              el('span', { klas: 'cert-logo', html: logoSvg() }),
              el('div', {}, [
                el('p', { klas: 'cert-academie', tekst: (CFG.appNaam || 'Webwachters') + '-academie' }),
                el('p', { klas: 'cert-titel', tekst: 'Certificaat Webwachter' })
              ])
            ]),
            el('p', { klas: 'cert-voor', tekst: 'Dit certificaat is voor' }),
            el('p', { klas: 'cert-agent' }, [el('span', { 'aria-hidden': 'true', tekst: a.icoon + ' ' }), a.naam]),
            el('p', { klas: 'cert-naamlijn', tekst: 'Naam: ................................................................' }),
            el('p', { klas: 'cert-tekst', tekst: 'volbracht alle ' + getalWoord(lijst.length) + ' missies van de academie en weet hoe je veilig en vriendelijk online bent.' }),
            el('p', { klas: 'cert-rang' }, [
              el('span', { 'aria-hidden': 'true', tekst: voortgang.rang(a.naam).icoon + ' ' }),
              'Rang: ' + voortgang.rang(a.naam).naam + ' · ' + voortgang.totaalSterren(a.naam) + ' sterren'
            ]),
            el('ul', { klas: 'cert-badges', stijl: '--aantal:' + lijst.length }, lijst.map(function (mi) {
              return el('li', { klas: 'cert-badge' }, [
                el('span', { klas: 'cert-badge-icoon', 'aria-hidden': 'true', tekst: mi.badge ? mi.badge.icoon : '⭐' }),
                el('span', { klas: 'cert-badge-naam', tekst: mi.badge ? mi.badge.naam : mi.titel })
              ]);
            })),
            el('div', { klas: 'cert-voet' }, [
              el('div', {}, [el('p', { klas: 'cert-lijn', tekst: datum }), el('p', { klas: 'cert-onder', tekst: 'Datum' })]),
              el('div', {}, [el('p', { klas: 'cert-lijn cert-ollie', tekst: m.naam + ' 🦉' }), el('p', { klas: 'cert-onder', tekst: m.naam + ', ' + (m.titel || '') })]),
              el('div', {}, [el('p', { klas: 'cert-lijn', tekst: ' ' }), el('p', { klas: 'cert-onder', tekst: 'Handtekening juf of meester' })])
            ]),
            el('p', { klas: 'cert-merk', tekst: (CFG.licentie && CFG.licentie.kort) || '' })
          ])
        ])
      ]);
    });
  }

  function toonLeerkracht() {
    scherm('leerkracht', 'Leerkrachtenhoek', function (m) {
      var niveauMelding = el('p', { klas: 'opgeslagen', 'aria-live': 'polite' });
      var niveaus = el('div', { klas: 'niveau-keuze', role: 'group', 'aria-label': 'Niveau' }, ['junior', 'senior'].map(function (n) {
        var aan = staat.niveau === n;
        return el('button', {
          type: 'button', 'aria-pressed': aan ? 'true' : 'false',
          klas: 'niveau-knop' + (aan ? ' gekozen' : ''),
          bij: {
            click: function () {
              voortgang.zetNiveau(n);
              Array.prototype.forEach.call(niveaus.children, function (k) {
                var ja = k === this;
                k.classList.toggle('gekozen', ja);
                k.setAttribute('aria-pressed', ja ? 'true' : 'false');
              }, this);
              niveauMelding.textContent = 'Opgeslagen: niveau ' + niveauNaam(n) + '.';
            }
          }
        }, [
          el('span', { klas: 'niveau-naam', tekst: niveauNaam(n) }),
          el('span', { klas: 'niveau-klassen', tekst: niveauKlassen(n) }),
          el('span', { klas: 'niveau-uitleg', tekst: n === 'junior' ? 'Korte zinnen, 4 opdrachten per missie, veel beeld.' : 'Langere scenario’s, 6 opdrachten per missie en een extra uitdaging.' })
        ]);
      }));

      var tabel = el('table', { klas: 'missie-tabel' }, [
        el('caption', { klas: 'vh', tekst: 'Overzicht van de missies' }),
        el('thead', {}, el('tr', {}, ['Missie', 'Lesdoel', 'Spelvormen', 'Duur', 'Lesfiche'].map(function (t) { return el('th', { scope: 'col', tekst: t }); }))),
        el('tbody', {}, missies().map(function (mi) {
          var lk = mi.leerkracht || {};
          return el('tr', { stijl: '--missie:' + (mi.kleur || '#1F4E8C') }, [
            el('th', { scope: 'row' }, [el('span', { klas: 'tabel-icoon', 'aria-hidden': 'true', tekst: mi.icoon + ' ' }), mi.nummer + '. ' + mi.titel]),
            el('td', { tekst: lk.doel || '' }),
            el('td', { tekst: (lk.spelvormen || []).join(', ') }),
            el('td', { tekst: lk.duur || '' }),
            el('td', {}, el('a', { href: 'leerkracht/handleiding.html#missie-' + mi.nummer, klas: 'tabel-link', tekst: 'Lesfiche ' + mi.nummer }))
          ]);
        }))
      ]);

      var resetMelding = el('p', { klas: 'opgeslagen', 'aria-live': 'polite' });
      var agentenLijst = el('ul', { klas: 'voortgang-lijst' });
      function vulAgenten() {
        agentenLijst.innerHTML = '';
        var namen = voortgang.agentenMetVoortgang();
        if (!namen.length) { agentenLijst.appendChild(el('li', { tekst: 'Nog geen voortgang op dit toestel.' })); return; }
        namen.forEach(function (n) {
          var info = voortgang.agentInfo(n);
          var k = voortgang.aantalKlaar(n);
          var st = voortgang.totaalSterren(n);
          agentenLijst.appendChild(el('li', {}, [el('span', { 'aria-hidden': 'true', tekst: info.icoon + ' ' }), n + ': ' + k + (k === 1 ? ' badge' : ' badges') + ', ' + st + (st === 1 ? ' ster' : ' sterren') + ', rang ' + voortgang.rang(n).naam]));
        });
      }
      vulAgenten();
      var resetKnop = el('button', {
        type: 'button', klas: 'knop knop-gevaar',
        bij: {
          click: function () {
            var ok = window.confirm('Alle voortgang en agentnamen op dit toestel worden gewist. Doorgaan?');
            if (!ok) return;
            var gelukt = voortgang.wisAlles();
            vulAgenten();
            resetMelding.textContent = gelukt ? 'De voortgang is gewist.' : 'Wissen lukte niet. De browser blokkeert de opslag.';
          }
        }
      }, 'Wis alle voortgang');

      voegToe(m, [
        paginaKop('Leerkrachtenhoek', 'Kies het niveau, bekijk de lesfiches en beheer de voortgang op dit toestel.'),
        el('section', { klas: 'paneel' }, [
          el('h2', { tekst: 'Niveau' }),
          el('p', { tekst: 'Het niveau geldt voor de klasmodus en de leerlingmodus op dit toestel.' }),
          niveaus, niveauMelding
        ]),
        el('section', { klas: 'paneel' }, [
          el('h2', { tekst: 'Geluid en voorlezen' }),
          el('p', { tekst: 'Deze keuzes gelden voor dit toestel. Leerlingen wijzigen ze ook zelf, met de twee ronde knoppen bovenaan.' }),
          el('div', { klas: 'schakel-rij' }, [schakelKnop('geluid', true), schakelKnop('lees', true)]),
          el('p', { klas: 'tip-tekst', tekst: 'Automatisch voorlezen: Ollie leest elk nieuw scherm zelf voor. Handig voor zwakke lezers.' })
        ]),
        el('section', { klas: 'paneel' }, [
          el('h2', { tekst: 'Missies en lesfiches' }),
          el('div', { klas: 'tabel-wrap' }, tabel),
          el('p', {}, el('a', { href: 'leerkracht/handleiding.html', klas: 'knop knop-licht' }, [el('span', { html: ICONEN.boek }), 'Open de volledige handleiding (afdrukbaar)']))
        ]),
        el('section', { klas: 'paneel' }, [
          el('h2', { tekst: 'Voortgang op dit toestel' }),
          el('p', { tekst: 'De voortgang staat enkel in deze browser. Er gaat niets naar het internet.' }),
          agentenLijst,
          resetKnop, resetMelding
        ]),
        el('section', { klas: 'paneel paneel-licentie' }, [
          el('h2', { tekst: 'Licentie' }),
          el('p', { tekst: (CFG.licentie && CFG.licentie.lang) || '' })
        ])
      ]);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Missiespeler                                                        */
  /* ------------------------------------------------------------------ */
  function stemVan(o) {
    if (o.stem) return o.stem;
    if (o.opties && o.opties.length && typeof o.juist === 'number') {
      return { vraag: o.vraag, opties: o.opties, juist: o.juist, uitleg: o.uitleg };
    }
    return null;
  }
  WW.stemVan = stemVan;

  /* Husselt de antwoorden, zodat het juiste niet altijd op dezelfde plaats staat. Hints en juist verhuizen mee. */
  function husselAntwoorden(v) {
    var volgorde = WW.husselen(v.opties.map(function (_, i) { return i; }));
    return Object.assign({}, v, {
      opties: volgorde.map(function (i) { return v.opties[i]; }),
      hints: v.hints && volgorde.map(function (i) { return v.hints[i]; }),
      juist: volgorde.indexOf(v.juist)
    });
  }
  function husselOpdracht(o) {
    if (o.opties) o = husselAntwoorden(o);
    if (o.stem) o = Object.assign({}, o, { stem: husselAntwoorden(o.stem) });
    if (o.scenes) {
      var scenes = {};
      Object.keys(o.scenes).forEach(function (id) {
        var sc = o.scenes[id];
        scenes[id] = sc.keuzes ? Object.assign({}, sc, { keuzes: WW.husselen(sc.keuzes) }) : sc;
      });
      o = Object.assign({}, o, { scenes: scenes });
    }
    return o;
  }

  function bouwStappen(data, modus) {
    var stappen = [{ soort: 'briefing' }];
    var echte = (data.opdrachten || []).filter(function (o) { return o.type !== 'kaart'; });
    var nr = 0;
    function voegOpdrachtToe(o, uitdaging) {
      o = husselOpdracht(o);
      var basis = { o: o, nr: nr, totaal: echte.length, uitdaging: !!uitdaging };
      stappen.push(Object.assign({ soort: 'opdracht' }, basis));
      if (modus === 'klas') {
        if (stemVan(o)) stappen.push(Object.assign({ soort: 'stem' }, basis));
        if (o.gesprek && o.gesprek.length) stappen.push(Object.assign({ soort: 'gesprek' }, basis));
      }
    }
    (data.opdrachten || []).forEach(function (o) {
      if (o.type === 'kaart') { stappen.push({ soort: 'kaart', o: o }); return; }
      nr++;
      voegOpdrachtToe(o, false);
    });
    if (data.uitdaging) voegOpdrachtToe(data.uitdaging, true);
    stappen.push({ soort: 'einde' });
    return stappen;
  }

  function stapLabel(stap, modus) {
    var wat = stap.uitdaging ? 'Extra uitdaging' : 'Opdracht ' + stap.nr + ' van ' + stap.totaal;
    switch (stap.soort) {
      case 'briefing': return 'Briefing';
      case 'kaart': return 'Speurderskaart';
      case 'opdracht': return wat;
      case 'stem': return 'Stemronde · ' + wat.toLowerCase();
      case 'gesprek': return 'Praat erover · ' + wat.toLowerCase();
      case 'einde': return modus === 'klas' ? 'Afronding' : 'Missie geslaagd';
    }
    return '';
  }

  function speelMissie(modus, nr) {
    var missie = vindMissie(nr);
    var terugHash = modus === 'klas' ? '#/klas' : '#/leerling';
    if (!missie) { gaNaar(terugHash); return; }
    if (modus === 'leerling' && (!staat.agent || !voortgang.isOpen(staat.agent, missie.nummer))) { gaNaar('#/leerling'); return; }

    var niveau = staat.niveau;
    var data = (missie.niveaus || {})[niveau] || { opdrachten: [] };
    var stappen = bouwStappen(data, modus);
    var huidige = 0;
    var ctx = null;
    var token = 0;
    var laatsteStap = Date.now();
    var score = {};   // stapnummer -> verdiende sterren (leerlingmodus)
    var missers = 0;  // foute pogingen in de huidige opdracht
    var reeks = 0;    // juiste antwoorden op rij
    var rangVoor = modus === 'leerling' ? voortgang.rang(staat.agent) : null;

    scherm(modus, 'Missie ' + missie.nummer, function (m) {
      WW.teller = {
        misser: function () { missers++; reeks = 0; },
        goed: function () {
          reeks++;
          if ((reeks === 3 || (reeks > 3 && reeks % 5 === 0)) && WW.fx) {
            WW.fx.juich(reeks + ' op rij! ' + (modus === 'klas' ? 'Knap, klas!' : 'Sterk speurwerk!'));
            if (WW.geluid) setTimeout(function () { WW.geluid.speel('reeks'); }, 280);
          }
        }
      };
      m.classList.add('missie-scherm');
      document.documentElement.classList.add('in-missie');
      m.setAttribute('style', '--missie:' + (missie.kleur || '#1F4E8C'));

      var label = el('p', { klas: 'missie-stap' });
      var balkVulling = el('span', { klas: 'voortgang-vulling' });
      var stopKnop = el('button', {
        type: 'button', klas: 'knop knop-licht knop-klein',
        bij: {
          click: function () {
            if (modus === 'leerling' && stappen[huidige].soort !== 'einde') {
              if (!window.confirm('Wil je stoppen? Je begint deze missie dan later opnieuw.')) return;
            }
            gaNaar(terugHash);
          }
        }
      }, [el('span', { html: ICONEN.kruis }), modus === 'klas' ? 'Naar de missies' : 'Stoppen']);

      var balk = el('div', { klas: 'missie-balk' }, [
        el('div', { klas: 'missie-balk-tekst' }, [
          el('span', { klas: 'missie-balk-icoon', 'aria-hidden': 'true', tekst: missie.icoon }),
          el('div', {}, [
            el('h1', { klas: 'missie-titel', tekst: 'Missie ' + missie.nummer + ': ' + missie.titel }),
            label
          ])
        ]),
        stopKnop,
        el('div', { klas: 'voortgang-balk', 'aria-hidden': 'true' }, balkVulling)
      ]);

      var inhoud = el('div', { klas: 'stap-inhoud' });
      var vorige = el('button', { type: 'button', klas: 'knop knop-licht', bij: { click: function () { naar(-1); } } }, [el('span', { html: ICONEN.links }), 'Vorige']);
      var volgendeTekst = el('span', { tekst: 'Volgende' });
      var volgende = el('button', { type: 'button', klas: 'knop knop-groot', bij: { click: function () { naar(1); } } }, [volgendeTekst, el('span', { html: ICONEN.rechts })]);
      var navHint = el('p', { klas: 'nav-hint', tekst: 'Los de opdracht op om verder te gaan.' });
      var sterRij = el('p', { klas: 'ster-rij', hidden: true });
      var nav = el('nav', { klas: 'missie-nav', 'aria-label': 'Navigatie in de missie' }, [vorige, navHint, sterRij, volgende]);

      /* Sterren voor een opdracht: 3 zonder misser, 2 met één of twee missers, anders 1. */
      function geefSterren(i) {
        var aantal = missers === 0 ? 3 : (missers <= 2 ? 2 : 1);
        score[i] = Math.max(score[i] || 0, aantal);
        sterRij.innerHTML = '';
        sterRij.hidden = false;
        var tekst = aantal === 3 ? 'Drie sterren! In één keer juist.' : (aantal === 2 ? 'Twee sterren. Goed gedaan!' : 'Eén ster. Je gaf niet op!');
        voegToe(sterRij, [WW.sterren(aantal, 3, 'groot'), el('span', { klas: 'ster-tekst', tekst: tekst }), WW.leesKnop(tekst, { klas: 'klein', label: 'Lees voor hoeveel sterren je verdiende' })]);
        for (var n = 0; n < aantal; n++) {
          (function (k) { setTimeout(function () { if (WW.geluid) WW.geluid.speel('ster', k); }, 520 + k * 240); })(n);
        }
      }

      voegToe(m, [balk, inhoud, nav]);

      function zetVolgende(zichtbaar, tekst) {
        volgende.hidden = !zichtbaar;
        navHint.hidden = zichtbaar;
        if (tekst) volgendeTekst.textContent = tekst;
      }

      function naar(richting) {
        if (Date.now() - laatsteStap < WW.DUBBELTIK) return;
        laatsteStap = Date.now();
        if (richting > 0) {
          if (ctx && typeof ctx.bijVolgende === 'function' && ctx.bijVolgende()) return;
          if (stappen[huidige].soort === 'einde') { gaNaar(terugHash); return; }
          if (huidige < stappen.length - 1) toonStap(huidige + 1, 1);
        } else if (huidige > 0 && modus === 'klas') {
          toonStap(huidige - 1, -1);
        }
      }

      function toonStap(i, richting) {
        spraak.stop();
        huidige = i;
        var mijnToken = ++token;
        var stap = stappen[i];
        inhoud.innerHTML = '';
        inhoud.className = 'stap-inhoud stap-' + stap.soort + (stap.o && stap.o.type ? ' type-' + stap.o.type : '');
        label.textContent = stapLabel(stap, modus);
        balkVulling.style.width = Math.round(((i + 1) / stappen.length) * 100) + '%';

        ctx = {
          modus: modus,
          niveau: niveau,
          missie: missie,
          terug: richting < 0,
          bijVolgende: null,
          klaar: function () {
            if (mijnToken !== token) return;
            if (modus === 'leerling') zetVolgende(true);
            volgende.classList.add('pulseer');
            if (stap.soort === 'opdracht' && !ctx.afgerond) {
              ctx.afgerond = true;
              if (WW.geluid) setTimeout(function () { WW.geluid.speel('klaar'); }, 240);
              if (modus === 'leerling') geefSterren(i);
            }
          },
          zetVolgendeTekst: function (t) { if (mijnToken === token) volgendeTekst.textContent = t; }
        };

        volgende.classList.remove('pulseer');
        missers = 0;
        sterRij.hidden = true;
        sterRij.innerHTML = '';
        vorige.hidden = !(modus === 'klas' && i > 0);
        var eindTekst = modus === 'klas' ? 'Terug naar de missies' : 'Naar mijn missies';
        var wachten = modus === 'leerling' && stap.soort === 'opdracht';
        zetVolgende(!wachten, stap.soort === 'einde' ? eindTekst : 'Volgende');

        switch (stap.soort) {
          case 'briefing': toonBriefing(inhoud); break;
          case 'kaart': toonKaart(inhoud, stap.o); break;
          case 'opdracht': toonOpdracht(inhoud, stap, ctx); break;
          case 'stem': toonStem(inhoud, stap); break;
          case 'gesprek': toonGesprek(inhoud, stap); break;
          case 'einde': toonEinde(inhoud); break;
        }

        window.scrollTo(0, 0);
        var kop = inhoud.querySelector('h2');
        if (kop) {
          kop.setAttribute('tabindex', '-1');
          try { kop.focus({ preventScroll: true }); } catch (e) { kop.focus(); }
        }
        nieuwScherm = true;
        if (richting !== 0 && WW.geluid && i > 0) WW.geluid.speel('tik');
        if (staat.autoLees) {
          setTimeout(function () {
            if (mijnToken !== token || !staat.autoLees) return;
            var eerste = inhoud.querySelector('.lees-knop');
            if (eerste && !spraak.actieveKnop()) eerste.click();
          }, 450);
        }
      }

      function toonBriefing(doel) {
        var tekst = (missie.briefing || {})[niveau] || [];
        voegToe(doel, [
          el('h2', { klas: 'stap-titel', tekst: 'Briefing' }),
          el('div', { klas: 'briefing' }, [
            el('div', { klas: 'briefing-dossier', 'aria-hidden': 'true' }, [
              el('span', { klas: 'briefing-icoon', tekst: missie.icoon }),
              el('span', { klas: 'briefing-nr', tekst: 'Dossier ' + (missie.nummer < 10 ? '0' + missie.nummer : missie.nummer) })
            ]),
            WW.mascotte(tekst, { klas: 'groot' })
          ]),
          modus === 'klas' && missie.leerkracht ? WW.leerkrachtNoot('Voor de leerkracht', [
            'Lesdoel: ' + (missie.leerkracht.doel || ''),
            'Duur: ' + (missie.leerkracht.duur || '') + '. Niveau: ' + niveauNaam(niveau) + '.'
          ]) : null
        ]);
      }

      function toonKaart(doel, o) {
        var items = (o.items || []).map(function (it) {
          return el('li', { klas: 'speurkaart' }, [
            el('span', { klas: 'speurkaart-icoon', 'aria-hidden': 'true', tekst: it.icoon }),
            el('h3', { klas: 'speurkaart-naam', tekst: it.naam }),
            el('p', { klas: 'speurkaart-uitleg', tekst: it.tekst }),
            WW.leesKnop([it.naam, it.tekst], { label: 'Lees voor: ' + it.naam })
          ]);
        });
        voegToe(doel, [
          el('h2', { klas: 'stap-titel', tekst: o.titel || 'Speurderskaart' }),
          o.intro ? WW.tekstBlok('p', o.intro, { klas: 'stap-intro' }) : null,
          el('ul', { klas: 'speurkaarten aantal-' + items.length }, items)
        ]);
      }

      function toonOpdracht(doel, stap, c) {
        var o = stap.o;
        voegToe(doel, [
          stap.uitdaging ? el('p', { klas: 'uitdaging-label' }, [el('span', { 'aria-hidden': 'true', tekst: '⭐ ' }), 'Extra uitdaging']) : null,
          el('h2', { klas: 'stap-titel', tekst: o.titel || 'Opdracht' })
        ]);
        var spel = WW.spellen[o.type];
        var spelDoel = el('div', { klas: 'spel spel-' + o.type + (o.doel ? ' ' + o.doel : '') });
        doel.appendChild(spelDoel);
        if (!spel) {
          spelDoel.appendChild(el('p', { tekst: 'Deze spelvorm ontbreekt nog: ' + o.type + '.' }));
          c.klaar();
          return;
        }
        spel.toon(spelDoel, o, c);
      }

      function toonStem(doel, stap) {
        var o = stap.o;
        var s = stemVan(o);
        var metChat = o.type === 'chat' && !o.stem && WW.spellen.chat && WW.spellen.chat.telefoon;
        var raster = el('div', { klas: 'stem-raster' + (metChat ? ' met-chat' : '') });
        if (metChat) raster.appendChild(WW.spellen.chat.telefoon(o, { compact: true }));

        var kaarten = el('ol', { klas: 'stem-kaarten' }, s.opties.map(function (t, i) {
          return el('li', { klas: 'stem-kaart' }, [
            el('span', { klas: 'stem-letter', 'aria-hidden': 'true', tekst: WW.letter(i) }),
            el('span', { klas: 'stem-tekst' }, [el('span', { klas: 'vh', tekst: 'Antwoord ' + WW.letter(i) + ': ' }), t])
          ]);
        }));
        var uitleg = el('div', { klas: 'feedback', hidden: true });
        var toonKnop = el('button', {
          type: 'button', klas: 'knop knop-accent knop-groot',
          bij: {
            click: function () {
              Array.prototype.forEach.call(kaarten.children, function (k, i) {
                k.classList.add(i === s.juist ? 'juist' : 'gedimd');
              });
              toonKnop.hidden = true;
              WW.feedback(uitleg, 'goed', 'Juist antwoord: ' + WW.letter(s.juist) + '. ' + s.opties[s.juist], s.uitleg, { teller: false });
            }
          }
        }, 'Toon het antwoord');

        var vraagTekst = [s.vraag].concat(s.opties.map(function (t, i) { return WW.letter(i) + ': ' + t; }));
        var paneel = el('div', { klas: 'stem-paneel' }, [
          el('p', { klas: 'stem-label' }, [el('span', { 'aria-hidden': 'true', tekst: '✋ ' }), 'Stemronde']),
          el('div', { klas: 'met-lees' }, [el('h2', { klas: 'stem-vraag', tekst: s.vraag }), WW.leesKnop(vraagTekst)]),
          WW.tekstBlok('p', 'Kies met je hand of met je kaartje: A, B of C.', { klas: 'stem-instructie' }),
          kaarten,
          toonKnop,
          uitleg
        ]);
        raster.appendChild(paneel);
        doel.appendChild(raster);
        /* Op een laag scherm vallen de antwoorden onder de onderste balk. Even wachten: een nieuwe stap scrolt eerst naar boven. */
        setTimeout(function () {
          var wat = paneel.scrollHeight > paneel.clientHeight + 1 ? kaarten : paneel; // op een groter scherm scrolt het paneel zelf
          if (wat.scrollIntoView) wat.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }, 0);
      }

      function toonGesprek(doel, stap) {
        var o = stap.o;
        voegToe(doel, [
          el('h2', { klas: 'stap-titel', tekst: 'Praat erover' }),
          WW.tekstBlok('p', 'Gespreksstarters voor de leerkracht. Kies er één of meer.', { klas: 'stap-intro' }),
          el('ul', { klas: 'gesprek-lijst' }, (o.gesprek || []).map(function (g) {
            return el('li', { klas: 'gesprek-item' }, [
              el('span', { klas: 'gesprek-icoon', 'aria-hidden': 'true', tekst: '💬' }),
              el('p', { tekst: g }),
              WW.leesKnop(g)
            ]);
          })),
          o.tip ? WW.leerkrachtNoot('Tip voor de leerkracht', o.tip) : null
        ]);
      }

      function toonEinde(doel) {
        var kern = missie.kernzin || '';
        var delen = [];
        if (modus === 'leerling') {
          var totaal = 0;
          var max = 0;
          stappen.forEach(function (s, idx) {
            if (s.soort === 'opdracht') { max += 3; totaal += score[idx] || 1; }
          });
          voortgang.markeerKlaar(staat.agent, missie.nummer, niveau, totaal, max);
          var a = voortgang.agentInfo(staat.agent);
          var rangNa = voortgang.rang(staat.agent);
          var sterTekst = 'Je verdiende ' + totaal + ' van de ' + max + ' sterren.' + (totaal < max ? ' Speel de missie later opnieuw voor meer sterren.' : ' Dat is het hoogste aantal!');
          delen.push(el('div', { klas: 'einde-kop' }, [
            WW.badge(missie, true),
            el('div', {}, [
              el('h2', { klas: 'stap-titel', tekst: 'Missie geslaagd, ' + a.naam + '!' }),
              WW.tekstBlok('p', 'Je verdiende de badge ' + (missie.badge ? missie.badge.naam : '') + '. Knap speurwerk!', { klas: 'einde-tekst' })
            ])
          ]));
          delen.push(el('section', { klas: 'einde-sterren' }, [
            el('span', { klas: 'einde-ster', 'aria-hidden': 'true', html: ICONEN.ster }),
            el('div', { klas: 'met-lees' }, [
              el('div', {}, [
                el('p', { klas: 'einde-ster-getal' }, [el('strong', { tekst: String(totaal) }), ' van ' + max + ' sterren']),
                el('p', { tekst: totaal < max ? 'Speel de missie later opnieuw voor meer sterren.' : 'Dat is het hoogste aantal!' })
              ]),
              WW.leesKnop(sterTekst)
            ])
          ]));
          if (rangVoor && rangNa.index > rangVoor.index) {
            delen.push(el('section', { klas: 'einde-rang' }, [
              el('span', { klas: 'rang-icoon', 'aria-hidden': 'true', tekst: rangNa.icoon }),
              el('div', { klas: 'met-lees' }, [
                el('div', {}, [el('h3', { tekst: 'Nieuwe rang: ' + rangNa.naam + '!' }), el('p', { tekst: 'Je klimt hoger in de academie.' })]),
                WW.leesKnop(['Nieuwe rang: ' + rangNa.naam + '!', 'Je klimt hoger in de academie.'])
              ])
            ]));
            rangVoor = rangNa;
          }
        } else {
          delen.push(el('div', { klas: 'einde-kop' }, [
            WW.badge(missie, true),
            el('div', {}, [
              el('h2', { klas: 'stap-titel', tekst: 'Missie afgerond!' }),
              WW.tekstBlok('p', 'Knap gedaan, klas. Jullie verdienden samen de badge ' + (missie.badge ? missie.badge.naam : '') + '.', { klas: 'einde-tekst' })
            ])
          ]));
        }
        delen.push(el('figure', { klas: 'kernzin' }, [
          el('figcaption', { tekst: 'Kernzin om te onthouden' }),
          el('div', { klas: 'met-lees' }, [el('blockquote', { tekst: kern }), WW.leesKnop(kern, { klas: 'op-donker' })])
        ]));
        if (modus === 'leerling' && voortgang.allesKlaar(staat.agent)) {
          delen.push(el('section', { klas: 'certificaat-wenk' }, [
            el('span', { klas: 'certificaat-wenk-icoon', 'aria-hidden': 'true', tekst: '🏅' }),
            el('div', {}, [
              el('h3', { tekst: 'Alle ' + getalWoord(missies().length) + ' missies volbracht!' }),
              WW.tekstBlok('p', 'Je verdiende je eindcertificaat. Druk het af en hang het op.')
            ]),
            el('a', { href: '#/leerling/certificaat', klas: 'knop knop-groot' }, ['Mijn certificaat', el('span', { html: ICONEN.rechts })])
          ]));
        }
        delen.push(WW.hulplijnen());
        voegToe(doel, delen);
        if (WW.fx) WW.fx.confetti();
        if (WW.geluid) setTimeout(function () { WW.geluid.speel('badge'); }, 200);
      }

      speler = { volgende: function () { naar(1); }, vorige: function () { naar(-1); }, modus: modus };
      toonStap(0, 1);
    });
  }

  /* Toetsenbord in klasmodus: pijltjes en presenter-knoppen. */
  document.addEventListener('keydown', function (e) {
    if (!speler || speler.modus !== 'klas') return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); if (!e.repeat) speler.volgende(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); if (!e.repeat) speler.vorige(); }
  });

  /* ------------------------------------------------------------------ */
  /* Router (hash, werkt ook via file://)                                */
  /* ------------------------------------------------------------------ */
  function gaNaar(hash) {
    if (location.hash === hash) route();
    else location.hash = hash;
  }

  function route() {
    var hash = location.hash || '';
    if (hash && hash.indexOf('#/') !== 0) return; // geen route, bv. een anker
    var delen = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    var modus = delen[0] || '';
    if (modus === 'klas') {
      if (delen[1] === 'missie' && delen[2]) speelMissie('klas', delen[2]);
      else toonKlasOverzicht();
    } else if (modus === 'leerling') {
      if (delen[1] === 'agent') toonAgentKiezen();
      else if (delen[1] === 'certificaat') toonCertificaat();
      else if (delen[1] === 'missie' && delen[2]) speelMissie('leerling', delen[2]);
      else toonLeerling();
    } else if (modus === 'leerkracht') {
      toonLeerkracht();
    } else {
      toonStart();
    }
  }

  function zetKleuren() {
    var k = CFG.kleuren || {};
    var r = document.documentElement.style;
    var koppel = {
      achtergrond: '--nacht', paneel: '--paneel', primair: '--cyaan', secundair: '--mint',
      accent: '--geel', extra: '--violet', roze: '--roze', tekst: '--tekst', inkt: '--inkt'
    };
    Object.keys(koppel).forEach(function (sleutel) { if (k[sleutel]) r.setProperty(koppel[sleutel], k[sleutel]); });
  }

  WW.start = function () {
    zetKleuren();
    bouwVoet();
    var skip = document.querySelector('.naar-inhoud');
    if (skip) {
      skip.addEventListener('click', function (e) {
        e.preventDefault();
        var doel = document.querySelector('#scherm h1') || document.getElementById('scherm');
        try { doel.focus(); } catch (x) { /* negeer */ }
      });
    }
    window.addEventListener('hashchange', route);
    route();
  };

  document.addEventListener('DOMContentLoaded', WW.start);
})();
