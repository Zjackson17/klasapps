/*
  Spelvorm: Wachtwoordbouwer met sterktemeter
  De leerling bouwt een wachtwoordzin met woordtegels of typt zelf.
  Het wachtwoord wordt nergens bewaard en verlaat de pagina nooit.
  Data:
    o.opdracht, o.tegels [{ tekst, icoon }], o.tekens ['7', '!', ...]
    o.doel: 'sterk' of 'zeer sterk'
*/
(function () {
  'use strict';
  var WW = window.WW;
  var el = WW.el;

  var BEKEND = ['123456', '12345', '1234', '123456789', 'wachtwoord', 'password', 'qwerty', 'azerty', 'abc123',
    '000000', '111111', 'welkom', 'geheim', 'voetbal', 'iloveyou', 'admin', 'letmein', 'paswoord'];
  var NIVEAUS = ['Leeg', 'Zwak', 'Matig', 'Sterk', 'Zeer sterk'];

  function analyse(pw) {
    var lengte = pw.length;
    var woorden = pw.replace(/([a-zà-ÿ])([A-ZÀ-Þ])/g, '$1 $2').split(/[^A-Za-zÀ-ÿ]+/).filter(function (w) { return w.length >= 2; }).length;
    var cijfer = /\d/.test(pw);
    var teken = /[^A-Za-zÀ-ÿ0-9\s]/.test(pw);
    var mix = /[a-zà-ÿ]/.test(pw) && /[A-ZÀ-Þ]/.test(pw);
    var laag = pw.toLowerCase().replace(/\s+/g, '');
    var bekend = BEKEND.some(function (b) { return laag === b || (lengte < 12 && laag.indexOf(b) !== -1); });
    var jaartal = /(19|20)\d\d/.test(pw);
    var punten = 0;
    if (lengte >= 12) punten++;
    if (lengte >= 16) punten++;
    if (woorden >= 3) punten++;
    if (cijfer) punten++;
    if (teken) punten++;
    if (mix) punten++;
    if (jaartal) punten--;
    var niveau;
    if (!lengte) niveau = 0;
    else if (bekend || lengte < 8 || punten <= 2) niveau = 1;
    else if (punten === 3) niveau = 2;
    else if (punten === 4) niveau = 3;
    else niveau = 4;
    var checks = [
      { tekst: 'Minstens 12 tekens', ok: lengte >= 12 },
      { tekst: 'Minstens 4 woorden', ok: woorden >= 4 },
      { tekst: 'Hoofdletters en kleine letters', ok: mix },
      { tekst: 'Een cijfer', ok: cijfer },
      { tekst: 'Een teken, zoals ! of ?', lees: 'Een teken, zoals een uitroepteken of een vraagteken', ok: teken },
      { tekst: 'Geen bekend wachtwoord en geen jaartal', ok: lengte > 0 && !bekend && !jaartal }
    ];
    /* Zeer sterk is hetzelfde als alles op de lijst in orde. */
    if (niveau === 4 && !checks.every(function (c) { return c.ok; })) niveau = 3;
    return { niveau: niveau, checks: checks };
  }
  WW.analyseWachtwoord = analyse;

  function toon(doel, o, ctx) {
    var doelNiveau = o.doel === 'zeer sterk' ? 4 : 3;
    var gelukt = false;
    var brokken = [];

    var veld = el('input', {
      type: 'text', id: 'ww-veld-' + Date.now(), klas: 'ww-veld',
      autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
      'aria-describedby': 'ww-meter-label', maxlength: '64',
      placeholder: 'Bouw of typ je wachtwoordzin'
    });
    var kluis = el('div', { klas: 'kluis', 'aria-hidden': 'true' }, [
      el('span', { klas: 'kluis-icoon', tekst: '🔓' })
    ]);
    var kluisTekst = el('p', { klas: 'kluis-tekst', tekst: 'De kluis staat nog open.' });
    var segmenten = [1, 2, 3, 4].map(function () { return el('span', { klas: 'meter-deel' }); });
    var meterLabel = el('p', { klas: 'meter-label', id: 'ww-meter-label', 'aria-live': 'polite', tekst: 'Sterkte: leeg' });
    var checkLijst = el('ul', { klas: 'ww-checks' });
    var fb = el('div', { klas: 'feedback', hidden: true });

    function werkBij() {
      var a = analyse(veld.value);
      segmenten.forEach(function (s, i) { s.classList.toggle('aan', i < a.niveau); });
      doel.setAttribute('data-niveau', String(a.niveau));
      meterLabel.textContent = 'Sterkte: ' + NIVEAUS[a.niveau].toLowerCase();
      checkLijst.innerHTML = '';
      a.checks.forEach(function (c) {
        checkLijst.appendChild(el('li', { klas: c.ok ? 'ok' : '' }, [
          el('span', { klas: 'check-merk', 'aria-hidden': 'true', tekst: c.ok ? '✓' : '○' }),
          el('span', { tekst: c.tekst }),
          el('span', { klas: 'vh', tekst: c.ok ? ': in orde' : ': nog niet' })
        ]));
      });
      var dicht = a.niveau >= doelNiveau;
      kluis.classList.toggle('dicht', dicht);
      kluis.firstChild.textContent = dicht ? '🔐' : '🔓';
      kluisTekst.textContent = dicht ? 'De kluis is vergrendeld. Je wachtwoord is ' + NIVEAUS[a.niveau].toLowerCase() + '!' : 'De kluis staat nog open.';
      fb.hidden = !dicht;
      if (dicht && !gelukt) {
        gelukt = true;
        WW.feedback(fb, 'goed', o.goed || 'Sterk wachtwoord!', o.uitleg, { focus: false });
        ctx.klaar();
      }
      return a;
    }

    function voegToeAanVeld(stuk) {
      if ((veld.value + stuk).length > 64) return;
      veld.value += stuk;
      brokken.push(stuk);
      werkBij();
    }

    veld.addEventListener('input', function () { brokken = []; werkBij(); });

    var tegels = el('div', { klas: 'tegels' }, (o.tegels || []).map(function (t) {
      return el('button', { type: 'button', klas: 'tegel', bij: { click: function () { voegToeAanVeld(t.tekst); } } }, [
        t.icoon ? el('span', { klas: 'tegel-icoon', 'aria-hidden': 'true', tekst: t.icoon }) : null,
        el('span', { tekst: t.tekst })
      ]);
    }));
    var tekens = el('div', { klas: 'tegels tekens' }, (o.tekens || []).map(function (t) {
      return el('button', { type: 'button', klas: 'tegel tegel-teken', 'aria-label': 'Voeg ' + t + ' toe', bij: { click: function () { voegToeAanVeld(t); } } }, t);
    }));

    var wisLaatste = el('button', {
      type: 'button', klas: 'knop knop-licht knop-klein',
      bij: {
        click: function () {
          var laatste = brokken.pop();
          if (laatste && veld.value.slice(-laatste.length) === laatste) veld.value = veld.value.slice(0, -laatste.length);
          else veld.value = veld.value.slice(0, -1);
          werkBij();
        }
      }
    }, 'Wis het laatste stuk');
    var opnieuw = el('button', {
      type: 'button', klas: 'knop knop-licht knop-klein',
      bij: { click: function () { veld.value = ''; brokken = []; werkBij(); veld.focus(); } }
    }, 'Begin opnieuw');

    var waarschuwing = 'Oefen hier met een verzonnen wachtwoord. Typ nooit je echte wachtwoord.';
    WW.voegToe(doel, [
      el('div', { klas: 'met-lees opdracht-intro' }, [
        el('p', { klas: 'sorteer-opdracht', tekst: o.opdracht }),
        WW.leesKnop([o.opdracht, waarschuwing])
      ]),
      el('div', { klas: 'ww-raster' }, [
        el('section', { klas: 'ww-kluis', 'aria-label': 'Wachtwoordkluis' }, [
          el('div', { klas: 'kluis-rij' }, [kluis, el('div', { klas: 'met-lees' }, [kluisTekst, WW.leesKnop(function () {
            var a = analyse(veld.value);
            return [kluisTekst.textContent, 'Sterkte: ' + NIVEAUS[a.niveau].toLowerCase() + '.'].concat(a.checks.map(function (c) { return (c.lees || c.tekst) + (c.ok ? ': in orde.' : ': nog niet.'); }));
          }, { label: 'Lees de sterkte voor' })])]),
          el('label', { klas: 'ww-label', 'for': veld.id, tekst: 'Jouw oefenwachtwoord' }),
          veld,
          el('div', { klas: 'ww-knoppen' }, [wisLaatste, opnieuw]),
          el('div', { klas: 'meter', 'aria-hidden': 'true' }, segmenten),
          meterLabel,
          checkLijst,
          fb
        ]),
        el('section', { klas: 'ww-blokken', 'aria-label': 'Bouwblokken' }, [
          el('div', { klas: 'met-lees' }, [
            el('div', {}, [el('h3', { tekst: 'Woorden' }), el('p', { klas: 'tip-tekst', tekst: 'Tik op woorden om een wachtwoordzin te bouwen. Typen mag ook.' })]),
            WW.leesKnop(function () { return ['Woorden: ' + (o.tegels || []).map(function (t) { return t.tekst; }).join(', ') + '.', 'Tik op woorden om een wachtwoordzin te bouwen. Typen mag ook.']; })
          ]),
          tegels,
          el('h3', { tekst: 'Cijfers en tekens' }),
          tekens,
          el('p', { klas: 'ww-waarschuwing' }, [el('span', { 'aria-hidden': 'true', tekst: '🤫 ' }), waarschuwing])
        ])
      ])
    ]);
    werkBij();
  }

  WW.spellen.wachtwoord = { toon: toon };
})();
