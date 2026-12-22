/*
  Spelvorm: Keuzeverhaal
  Een verhaal met vertakkingen. Elke keuze toont een zichtbaar gevolg.
  Data:
    o.start  : id van de eerste scène
    o.scenes : { id: { beeld, tekst (tekst of lijst), vraag, soort ('goed'|'bijna'|null),
                       doel (id uit o.doelen), keuzes: [{ tekst, naar, doel }], einde: true } }
    o.doelen : optionele checklist [{ id, icoon, tekst }] die oplicht bij goede keuzes
    o.doelenTitel : titel boven de checklist
*/
(function () {
  'use strict';
  var WW = window.WW;
  var el = WW.el;

  function toon(doel, o, ctx) {
    var behaald = {};
    var kaart = el('section', { klas: 'verhaal-kaart', 'aria-live': 'polite' });
    var stappen = 0;
    var sinds = 0;
    var doelLijst = null;
    var doelItems = {};

    if (o.doelen && o.doelen.length) {
      doelLijst = el('ul', { klas: 'doel-lijst' }, o.doelen.map(function (d) {
        var li = el('li', { klas: 'doel' }, [
          el('span', { klas: 'doel-icoon', 'aria-hidden': 'true', tekst: d.icoon || '⭐' }),
          el('span', { klas: 'doel-tekst', tekst: d.tekst }),
          el('span', { klas: 'doel-status' }, [el('span', { klas: 'vh', tekst: 'nog niet gedaan' })])
        ]);
        doelItems[d.id] = li;
        return li;
      }));
    }

    function markeer(id) {
      if (!id || behaald[id] || !doelItems[id]) return;
      behaald[id] = true;
      var li = doelItems[id];
      li.classList.add('behaald', 'verschijn');
      li.querySelector('.doel-status').innerHTML = '';
      li.querySelector('.doel-status').appendChild(el('span', { html: WW.icoon('vink') }));
      li.querySelector('.doel-status').appendChild(el('span', { klas: 'vh', tekst: 'gedaan' }));
    }

    function toonScene(id) {
      var sc = (o.scenes || {})[id];
      if (!sc) return;
      WW.spraak.stop();
      stappen++;
      sinds = Date.now();
      if (sc.soort === 'bijna' && WW.teller) WW.teller.misser();
      if (sc.soort === 'bijna' && WW.geluid) WW.geluid.speel('bijna');
      if (sc.soort === 'goed' && WW.geluid) WW.geluid.speel('goed');
      if (sc.doel) markeer(sc.doel);
      kaart.innerHTML = '';
      kaart.setAttribute('data-scene', id);
      kaart.className = 'verhaal-kaart verschijn' + (sc.soort ? ' verhaal-' + sc.soort : '') + (sc.einde ? ' verhaal-einde' : '');
      var teksten = Array.isArray(sc.tekst) ? sc.tekst : [sc.tekst];
      var label = sc.einde ? 'Einde van het verhaal' : (sc.soort === 'bijna' ? 'Gevolg' : (sc.soort === 'goed' ? 'Goed gekozen' : 'Scène ' + stappen));

      var delen = [
        el('p', { klas: 'verhaal-label', tekst: label }),
        el('div', { klas: 'verhaal-lijf' }, [
          el('div', { klas: 'verhaal-beeld', 'aria-hidden': 'true', tekst: sc.beeld || '📖' }),
          el('div', { klas: 'met-lees verhaal-tekst' }, [
            el('div', {}, teksten.map(function (t) { return el('p', { tekst: t }); })),
            WW.leesKnop(teksten.concat(sc.keuzes ? [sc.vraag || 'Wat doe jij?'].concat(sc.keuzes.map(function (k, i) { return WW.letter(i) + ': ' + k.tekst; })) : []))
          ])
        ])
      ];

      if (sc.keuzes && sc.keuzes.length) {
        delen.push(el('h3', { klas: 'verhaal-vraag', tekst: sc.vraag || 'Wat doe jij?', tabindex: '-1' }));
        delen.push(el('div', { klas: 'keuzes' }, sc.keuzes.map(function (k, i) {
          return el('button', {
            type: 'button', klas: 'keuze',
            bij: { click: function () { if (Date.now() - sinds < WW.DUBBELTIK) return; if (k.doel) markeer(k.doel); toonScene(k.naar); focusKaart(); } }
          }, [
            el('span', { klas: 'keuze-letter', 'aria-hidden': 'true', tekst: WW.letter(i) }),
            el('span', { klas: 'keuze-tekst', tekst: k.tekst })
          ]);
        })));
      }

      kaart.appendChild(el('div', {}, delen));

      if (sc.einde) {
        var fb = el('div', { klas: 'feedback', hidden: true });
        kaart.appendChild(fb);
        WW.feedback(fb, 'goed', o.goed || 'Verhaal opgelost!', o.uitleg, { focus: false });
        ctx.klaar();
      }
    }

    function focusKaart() {
      var doelEl = kaart.querySelector('.verhaal-label');
      if (doelEl) {
        doelEl.setAttribute('tabindex', '-1');
        try { doelEl.focus({ preventScroll: true }); } catch (e) { doelEl.focus(); }
      }
      if (kaart.getBoundingClientRect().top < 0 && kaart.scrollIntoView) kaart.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }

    WW.voegToe(doel, [
      o.intro ? WW.tekstBlok('p', o.intro, { klas: 'opdracht-intro' }) : null,
      el('div', { klas: 'verhaal-raster' + (doelLijst ? ' met-doelen' : '') }, [
        kaart,
        doelLijst ? el('aside', { klas: 'verhaal-doelen' }, [
          el('div', { klas: 'met-lees' }, [
            el('h3', { tekst: o.doelenTitel || 'Jouw stappenplan' }),
            WW.leesKnop(function () { return [o.doelenTitel || 'Jouw stappenplan'].concat(o.doelen.map(function (d) { return d.tekst + (behaald[d.id] ? ', gedaan.' : '.'); })); })
          ]),
          doelLijst
        ]) : null
      ])
    ]);
    toonScene(o.start);
  }

  WW.spellen.verhaal = { toon: toon };
})();
