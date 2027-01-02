/*
  Spelvorm: Chatlezer
  Een nagemaakt chatgesprek met twee varianten:
  - keuze: lees het gesprek en kies A, B of C (o.opties, o.juist, o.hints, o.uitleg)
  - tik:   tik op de juiste berichten (o.doel = 'tik', bericht.juist, bericht.waarom)
  In de klasmodus verschijnen de berichten één voor één bij elke klik op Volgende.
*/
(function () {
  'use strict';
  var WW = window.WW;
  var el = WW.el;

  /* Kleuren met genoeg contrast op wit (WCAG AA). */
  var KLEUREN = ['#7A3E9D', '#1F4E8C', '#0F6E78', '#1F7A4D', '#A35A00', '#B23A1E', '#5B4A9E', '#8A2D5C'];

  function leesTekst(b) {
    if (b.scheiding) return b.scheiding + '.';
    if (b.lees) return b.lees;
    var t = WW.zonderEmoji(b.tekst);
    var wie = b.van === 'Jij' ? 'Jij' : b.van;
    var foto = b.foto ? ' Er hoort een foto bij: ' + b.foto.tekst + '.' : '';
    if (!t) return wie + ' stuurt een emoji.' + foto;
    return wie + ' schrijft: ' + t + (foto && !/[.!?…]$/.test(t) ? '.' : '') + foto;
  }

  function telefoon(o, opties) {
    opties = opties || {};
    var kleuren = {};
    var n = 0;
    (o.berichten || []).forEach(function (b) {
      if (b.van && b.van !== 'Jij' && !(b.van in kleuren)) kleuren[b.van] = KLEUREN[n++ % KLEUREN.length];
    });
    var app = o.app || {};
    var items = [];
    var lijst = el('ol', { klas: 'berichten', 'aria-label': 'Berichten in ' + (app.groep || 'de chat') });

    (o.berichten || []).forEach(function (b) {
      var li;
      if (b.scheiding) {
        li = el('li', { klas: 'scheiding' }, el('span', { tekst: b.scheiding }));
      } else {
        var eigen = b.van === 'Jij';
        var kleur = eigen ? null : kleuren[b.van];
        var inhoud = [
          el('span', { klas: 'bericht-naam', stijl: kleur ? 'color:' + kleur : null, tekst: b.van }),
          b.foto ? el('span', { klas: 'bericht-foto', role: 'img', 'aria-label': 'Foto: ' + b.foto.tekst }, [
            el('span', { klas: 'foto-emoji', 'aria-hidden': 'true', tekst: b.foto.emoji }),
            el('span', { klas: 'foto-onderschrift', 'aria-hidden': 'true', tekst: b.foto.tekst })
          ]) : null,
          b.tekst ? el('span', { klas: 'bericht-tekst', tekst: b.tekst }) : null,
          b.tijd ? el('span', { klas: 'bericht-tijd', tekst: b.tijd }) : null,
          opties.tik ? el('span', { klas: 'bericht-merk', 'aria-hidden': 'true' }) : null
        ];
        var bubbel = opties.tik
          ? el('button', { type: 'button', klas: 'bubbel bubbel-knop', 'aria-pressed': 'false' }, inhoud)
          : el('div', { klas: 'bubbel' }, inhoud);
        li = el('li', { klas: 'bericht' + (eigen ? ' eigen' : '') }, [
          eigen ? null : el('span', { klas: 'avatar', stijl: 'background:' + kleur, 'aria-hidden': 'true', tekst: b.van.charAt(0) }),
          bubbel,
          opties.compact ? null : WW.leesKnop(leesTekst(b), { klas: 'klein', label: 'Lees het bericht van ' + b.van + ' voor' })
        ]);
        li._bubbel = bubbel;
      }
      li._bericht = b;
      items.push(li);
      lijst.appendChild(li);
    });

    function zichtbare() { return items.filter(function (li) { return !li.hidden; }); }
    var leesAlles = WW.leesKnop(function () {
      return zichtbare().map(function (li) { return leesTekst(li._bericht); });
    }, {
      tekst: opties.compact ? null : 'Lees voor',
      label: 'Lees het hele gesprek voor',
      bijFragment: function (i) {
        var z = zichtbare();
        items.forEach(function (li) { li.classList.remove('wordt-gelezen'); });
        if (z[i]) {
          z[i].classList.add('wordt-gelezen');
          if (z[i].scrollIntoView) z[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
      },
      bijEinde: function () { items.forEach(function (li) { li.classList.remove('wordt-gelezen'); }); }
    });

    var wrap = el('div', { klas: 'telefoon' + (opties.compact ? ' compact' : '') }, [
      el('div', { klas: 'telefoon-kop' }, [
        el('span', { klas: 'app-icoon', 'aria-hidden': 'true', tekst: app.icoon || '💬' }),
        el('div', { klas: 'telefoon-titels' }, [
          el('span', { klas: 'telefoon-groep', tekst: app.groep || 'Chat' }),
          el('span', { klas: 'telefoon-app', tekst: app.naam ? 'in de app ' + app.naam : '' })
        ]),
        leesAlles
      ]),
      lijst
    ]);
    wrap._items = items;
    return wrap;
  }

  /* Keuzevraag in de leerlingmodus. */
  function keuzeSpel(paneel, o, ctx) {
    var vraagLees = [o.vraag].concat((o.opties || []).map(function (t, i) { return WW.letter(i) + ': ' + t; }));
    var fb = el('div', { klas: 'feedback', hidden: true });
    var knoppen = [];
    var lijst = el('div', { klas: 'keuzes', role: 'group', 'aria-label': 'Antwoorden' });
    (o.opties || []).forEach(function (t, i) {
      var k = el('button', { type: 'button', klas: 'keuze' }, [
        el('span', { klas: 'keuze-letter', 'aria-hidden': 'true', tekst: WW.letter(i) }),
        el('span', { klas: 'keuze-tekst', tekst: t }),
        el('span', { klas: 'keuze-merk', 'aria-hidden': 'true' })
      ]);
      k.addEventListener('click', function () { kies(i, k); });
      knoppen.push(k);
      lijst.appendChild(k);
    });

    function kies(i, k) {
      if (i === o.juist) {
        k.classList.add('juist');
        knoppen.forEach(function (x) { x.disabled = true; });
        WW.feedback(fb, 'goed', o.goed || 'Goed gezien!', o.uitleg);
        ctx.klaar();
      } else {
        k.classList.add('fout');
        k.disabled = true;
        var hint = (o.hints && o.hints[i]) || 'Lees de berichten nog eens goed.';
        WW.feedback(fb, 'bijna', 'Bijna! Probeer nog eens.', hint);
      }
    }

    WW.voegToe(paneel, [
      el('div', { klas: 'met-lees vraag' }, [el('h3', { tekst: o.vraag }), WW.leesKnop(vraagLees, { label: 'Lees de vraag en de antwoorden voor' })]),
      lijst,
      fb
    ]);
  }

  /* Tikvraag: zoek de juiste berichten. */
  function tikSpel(tel, paneel, o, ctx) {
    var doelen = (o.berichten || []).filter(function (b) { return b.juist; }).length;
    var gevonden = 0;
    var teller = el('p', { klas: 'teller', 'aria-live': 'polite' });
    var fb = el('div', { klas: 'feedback', hidden: true });
    function zetTeller() { teller.textContent = gevonden + ' van ' + doelen + ' gevonden'; }
    zetTeller();

    tel._items.forEach(function (li) {
      var b = li._bericht;
      if (!li._bubbel) return;
      li._bubbel.addEventListener('click', function () {
        if (li._klaar) return;
        li._klaar = true;
        li._bubbel.setAttribute('aria-pressed', 'true');
        if (b.juist) {
          li.classList.add('gevonden');
          gevonden++;
          zetTeller();
          if (gevonden === doelen) {
            tel._items.forEach(function (x) { if (x._bubbel) x._bubbel.disabled = true; });
            WW.feedback(fb, 'goed', o.goed || 'Alles gevonden!', o.uitleg);
            ctx.klaar();
          } else {
            WW.feedback(fb, 'goed', 'Gevonden!', b.waarom || '', { focus: false });
          }
        } else {
          li.classList.add('niet');
          WW.feedback(fb, 'bijna', 'Dit bericht niet.', b.waarom || 'Kijk nog eens wie dit schrijft.', { focus: false });
        }
      });
    });

    WW.voegToe(paneel, [
      el('div', { klas: 'met-lees vraag' }, [el('h3', { tekst: o.vraag }), WW.leesKnop(o.vraag)]),
      teller,
      el('p', { klas: 'tip-tekst', tekst: 'Tik op een bericht in de chat.' }),
      fb
    ]);
  }

  /* Klasmodus: berichten één voor één tonen, de vraag volgt in de stemronde. */
  function klasScenario(tel, paneel, o, ctx) {
    var items = tel._items;
    var vraagBlok = el('div', { klas: 'klas-vraag' }, [
      el('p', { klas: 'klas-vraag-label', tekst: 'Vraag voor de stemronde' }),
      WW.tekstBlok('p', o.vraag, { klas: 'klas-vraag-tekst' })
    ]);
    var hulp = WW.tekstBlok('p', 'Lees het gesprek samen. Klik op Volgende voor het volgende bericht.', { klas: 'klas-hulp' });

    function eersteVerborgen() {
      for (var i = 0; i < items.length; i++) { if (items[i].hidden) return i; }
      return -1;
    }
    function toonTot(i) {
      // Toon een scheiding samen met het bericht erna.
      items[i].hidden = false;
      items[i].classList.add('verschijn');
      if (items[i]._bericht.scheiding && items[i + 1]) {
        items[i + 1].hidden = false;
        items[i + 1].classList.add('verschijn');
        i++;
      }
      var li = items[i];
      /* Even wachten: een nieuwe stap scrolt eerst naar boven. */
      if (li.scrollIntoView) setTimeout(function () { li.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 0);
    }
    function klaarMetLezen() {
      vraagBlok.hidden = false;
      hulp.hidden = true;
      ctx.zetVolgendeTekst('Naar de stemronde');
    }

    if (ctx.terug) {
      klaarMetLezen();
    } else {
      items.forEach(function (li) { li.hidden = true; });
      toonTot(0);
      vraagBlok.hidden = true;
      if (eersteVerborgen() === -1) klaarMetLezen();
      else ctx.zetVolgendeTekst('Volgend bericht');
      ctx.bijVolgende = function () {
        var i = eersteVerborgen();
        if (i === -1) return false;
        WW.spraak.stop();
        toonTot(i);
        if (eersteVerborgen() === -1) klaarMetLezen();
        return true;
      };
    }
    WW.voegToe(paneel, [hulp, vraagBlok]);
  }

  function toon(doel, o, ctx) {
    var tik = o.doel === 'tik';
    var tel = telefoon(o, { tik: tik });
    var paneel = el('div', { klas: 'vraag-paneel' });
    if (o.intro) paneel.appendChild(WW.tekstBlok('p', o.intro, { klas: 'opdracht-intro' }));
    doel.appendChild(el('div', { klas: 'opdracht-raster' }, [tel, paneel]));

    if (tik) tikSpel(tel, paneel, o, ctx);
    else if (ctx.modus === 'klas') klasScenario(tel, paneel, o, ctx);
    else keuzeSpel(paneel, o, ctx);
  }

  WW.spellen.chat = { toon: toon, telefoon: telefoon };
})();
