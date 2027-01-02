/*
  Spelvorm: Sorteerspel
  Kaartjes naar de juiste categorie brengen. Tikken (kaartje, dan vak) of slepen.
  Werkt ook met het toetsenbord: Tab naar een kaartje, Enter, Tab naar een vak, Enter.
  Data: o.opdracht, o.categorieen [{id, naam, icoon, tekst}], o.kaartjes [{tekst, icoon, categorie, hint, goed}], o.uitleg
*/
(function () {
  'use strict';
  var WW = window.WW;
  var el = WW.el;

  function toon(doel, o, ctx) {
    var gekozen = null;
    var sinds = 0;
    var geplaatst = 0;
    var totaal = (o.kaartjes || []).length;
    var vakken = {};

    var fb = el('div', { klas: 'feedback', hidden: true, 'aria-live': 'polite' });
    var pool = el('ul', { klas: 'sorteer-pool', 'aria-label': 'Kaartjes om te sorteren' });
    var cats = el('div', { klas: 'sorteer-vakken aantal-' + (o.categorieen || []).length });

    function zetKiesStand() {
      doel.classList.toggle('kiest', !!gekozen);
    }

    function selecteer(li) {
      if (gekozen && gekozen !== li) {
        gekozen.classList.remove('gekozen');
        gekozen._knop.setAttribute('aria-pressed', 'false');
      }
      if (gekozen === li) {
        li.classList.remove('gekozen');
        li._knop.setAttribute('aria-pressed', 'false');
        gekozen = null;
      } else {
        gekozen = li;
        li.classList.add('gekozen');
        li._knop.setAttribute('aria-pressed', 'true');
      }
      zetKiesStand();
    }

    function wisKeuze() {
      if (gekozen) {
        gekozen.classList.remove('gekozen');
        gekozen._knop.setAttribute('aria-pressed', 'false');
      }
      gekozen = null;
      zetKiesStand();
    }

    function volgendKaartje() {
      var k = pool.querySelector('.kaartje-knop:not([disabled])');
      if (k) { try { k.focus({ preventScroll: true }); } catch (e) { k.focus(); } }
    }

    function plaats(li, catId) {
      var k = li._kaart;
      var vak = vakken[catId];
      if (!vak) { wisKeuze(); return; }
      if (k.categorie === catId) {
        wisKeuze();
        li.classList.add('juist');
        li._knop.disabled = true;
        li._knop.setAttribute('aria-label', k.tekst + '. Juist geplaatst bij ' + vak.naam + '.');
        vak.lijst.appendChild(li);
        geplaatst++;
        if (geplaatst === totaal) {
          WW.feedback(fb, 'goed', o.goed || 'Alles juist gesorteerd!', o.uitleg);
          ctx.klaar();
        } else {
          WW.feedback(fb, 'goed', 'Juist!', k.goed || ('Dit hoort bij ' + vak.naam + '.'), { focus: false });
          volgendKaartje();
        }
      } else {
        wisKeuze();
        li.classList.remove('schud');
        void li.offsetWidth;
        li.classList.add('schud');
        WW.feedback(fb, 'bijna', 'Nog niet juist. Probeer een ander vak.', k.hint || 'Lees het kaartje nog eens.', { focus: false });
        try { li._knop.focus({ preventScroll: true }); } catch (e) { li._knop.focus(); }
      }
    }

    /* Vakken (categorieën) */
    (o.categorieen || []).forEach(function (c) {
      var knop = el('button', { type: 'button', klas: 'vak-knop' }, [
        el('span', { klas: 'vak-icoon', 'aria-hidden': 'true', tekst: c.icoon || '' }),
        el('span', { klas: 'vak-tekst' }, [
          el('span', { klas: 'vak-naam', tekst: c.naam }),
          c.tekst ? el('span', { klas: 'vak-uitleg', tekst: c.tekst }) : null
        ])
      ]);
      var lijst = el('ul', { klas: 'vak-lijst', 'aria-label': 'Kaartjes bij ' + c.naam });
      var vak = el('div', { klas: 'vak', 'data-vak': c.id }, [
        el('div', { klas: 'vak-kop' }, [knop, WW.leesKnop(function () {
          var geplaatst = Array.prototype.map.call(lijst.children, function (li) { return li._kaart.lees || li._kaart.tekst; });
          return [c.naam, c.tekst].concat(geplaatst).filter(Boolean);
        }, { label: 'Lees voor: ' + c.naam + ' en de kaartjes in dit vak' })]),
        lijst
      ]);
      knop.addEventListener('click', function () {
        if (gekozen) plaats(gekozen, c.id);
        else WW.melding('Kies eerst een kaartje.');
      });
      vakken[c.id] = { naam: c.naam, lijst: lijst, el: vak };
      cats.appendChild(vak);
    });

    /* Kaartjes */
    WW.husselen(o.kaartjes || []).forEach(function (k) {
      var knop = el('button', { type: 'button', klas: 'kaartje-knop', 'aria-pressed': 'false' }, [
        k.icoon ? el('span', { klas: 'kaartje-icoon', 'aria-hidden': 'true', tekst: k.icoon }) : null,
        el('span', { klas: 'kaartje-tekst', tekst: k.tekst })
      ]);
      var li = el('li', { klas: 'kaartje' }, [knop, WW.leesKnop(k.lees || k.tekst, { klas: 'klein', label: 'Lees het kaartje voor' })]);
      li._kaart = k;
      li._knop = knop;
      knop.addEventListener('click', function () {
        if (knop._wasSlepen) { knop._wasSlepen = false; return; }
        if (gekozen === li && Date.now() - sinds < WW.DUBBELTIK) return; // dubbele tik: het kaartje blijft gekozen
        sinds = Date.now();
        selecteer(li);
      });
      maakSleepbaar(li, knop);
      pool.appendChild(li);
    });

    /* Slepen met pointer events (muis, pen en touch). */
    function maakSleepbaar(li, knop) {
      var start = null;
      var kloon = null;
      var bewogen = false;
      var onder = null;
      var laatsteY = 0;
      var scrollLus = null;

      /* Scrol mee als je het kaartje naar de rand van het scherm sleept. */
      function scrolRand() {
        if (!bewogen) { scrollLus = null; return; }
        if (!document.body.contains(li)) { opruimen(); return; } // er kwam een ander scherm tijdens het slepen
        var rand = 70;
        var stap = 0;
        if (laatsteY > window.innerHeight - rand) stap = 14;
        else if (laatsteY < rand) stap = -14;
        if (stap) window.scrollBy(0, stap);
        scrollLus = window.requestAnimationFrame(scrolRand);
      }

      function vakOnder(x, y) {
        var e = document.elementFromPoint(x, y);
        return e && e.closest ? e.closest('.vak') : null;
      }
      function markeer(v) {
        if (onder && onder !== v) onder.classList.remove('erboven');
        onder = v;
        if (v) v.classList.add('erboven');
      }
      function opruimen() {
        if (kloon && kloon.parentNode) kloon.parentNode.removeChild(kloon);
        kloon = null;
        if (scrollLus) { window.cancelAnimationFrame(scrollLus); scrollLus = null; }
        li.classList.remove('wordt-gesleept');
        markeer(null);
        start = null;
        bewogen = false;
      }

      knop.addEventListener('pointerdown', function (e) {
        if (bewogen || knop.disabled || (e.pointerType === 'mouse' && e.button !== 0)) return; // bewogen: een tweede vinger
        try { knop.setPointerCapture(e.pointerId); } catch (x) { /* negeer */ }
        start = { x: e.clientX, y: e.clientY, id: e.pointerId };
        bewogen = false;
      });
      knop.addEventListener('pointermove', function (e) {
        if (!start || e.pointerId !== start.id) return;
        var dx = e.clientX - start.x;
        var dy = e.clientY - start.y;
        if (!bewogen && (dx * dx + dy * dy) > 100) {
          bewogen = true;
          kloon = knop.cloneNode(true);
          kloon.classList.add('sleep-kloon');
          kloon.setAttribute('aria-hidden', 'true');
          kloon.style.width = knop.offsetWidth + 'px';
          document.body.appendChild(kloon);
          li.classList.add('wordt-gesleept');
          if (gekozen !== li) selecteer(li);
          if (!scrollLus) scrollLus = window.requestAnimationFrame(scrolRand);
        }
        laatsteY = e.clientY;
        if (bewogen && kloon) {
          e.preventDefault();
          kloon.style.left = (e.clientX - kloon.offsetWidth / 2) + 'px';
          kloon.style.top = (e.clientY - kloon.offsetHeight / 2) + 'px';
          markeer(vakOnder(e.clientX, e.clientY));
        }
      });
      knop.addEventListener('pointerup', function (e) {
        if (!start) return;
        if (bewogen) {
          knop._wasSlepen = true;
          setTimeout(function () { knop._wasSlepen = false; }, 400);
          if (kloon) kloon.style.display = 'none';
          var v = vakOnder(e.clientX, e.clientY);
          opruimen();
          if (v) plaats(li, v.getAttribute('data-vak'));
          else wisKeuze();
        } else {
          start = null;
        }
      });
      knop.addEventListener('pointercancel', function () {
        opruimen();
      });
    }

    var uitlegTekst = 'Tik op een kaartje en daarna op een vak. Of sleep het kaartje naar een vak.';
    WW.voegToe(doel, [
      el('div', { klas: 'met-lees opdracht-intro' }, [
        el('div', {}, [el('p', { klas: 'sorteer-opdracht', tekst: o.opdracht }), el('p', { klas: 'tip-tekst', tekst: uitlegTekst })]),
        WW.leesKnop([o.opdracht, uitlegTekst])
      ]),
      el('div', { klas: 'sorteer-raster' }, [
        el('div', { klas: 'sorteer-links' }, [el('h3', { klas: 'sorteer-kop', tekst: 'Kaartjes' }), pool, fb]),
        el('div', { klas: 'sorteer-rechts' }, [el('h3', { klas: 'sorteer-kop', tekst: 'Vakken' }), cats])
      ])
    ]);
  }

  WW.spellen.sorteer = { toon: toon };
})();
