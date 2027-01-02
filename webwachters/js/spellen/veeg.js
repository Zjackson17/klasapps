/*
  Spelvorm: Veegkaarten
  Eén kaart per keer. Veeg de kaart naar links of rechts, of tik op een van de twee knoppen.
  Toetsenbord: Tab naar een knop en Enter. In de leerlingmodus werken ook de pijltjes op de kaart.
  Data (zelfde opbouw als het sorteerspel, met precies twee categorieën):
    o.opdracht, o.categorieen [{id, naam, icoon, tekst}] (eerste = links, tweede = rechts),
    o.kaartjes [{tekst, icoon, categorie, hint, goed, lees}], o.goed, o.uitleg
*/
(function () {
  'use strict';
  var WW = window.WW;
  var el = WW.el;

  function toon(doel, o, ctx) {
    var cats = (o.categorieen || []).slice(0, 2);
    var kaarten = WW.husselen(o.kaartjes || []);
    var totaal = kaarten.length;
    var index = 0;
    var bezig = false;
    var sinds = 0;
    var kaart = null;
    var tellers = {};

    var fb = el('div', { klas: 'feedback', hidden: true, 'aria-live': 'polite' });
    var teller = el('p', { klas: 'teller', 'aria-live': 'polite' });
    var stapel = el('div', { klas: 'veeg-stapel' });
    var veld = el('div', { klas: 'veeg-veld' });

    function catVan(id) { return cats.filter(function (c) { return c.id === id; })[0]; }
    function kantVan(id) { return cats[0] && cats[0].id === id ? 'links' : 'rechts'; }

    function catKnop(c, kant) {
      var aantal = el('span', { klas: 'veeg-aantal', tekst: '0' });
      tellers[c.id] = { el: aantal, n: 0 };
      var knop = el('button', { type: 'button', klas: 'veeg-knop veeg-' + kant }, [
        el('span', { klas: 'veeg-pijl', html: WW.icoon(kant) }),
        el('span', { klas: 'veeg-knop-icoon', 'aria-hidden': 'true', tekst: c.icoon || '' }),
        el('span', { klas: 'veeg-knop-naam', tekst: c.naam }),
        c.tekst ? el('span', { klas: 'veeg-knop-uitleg', tekst: c.tekst }) : null,
        el('span', { klas: 'veeg-telling' }, [el('span', { klas: 'vh', tekst: 'Kaarten hier: ' }), aantal])
      ]);
      knop.addEventListener('click', function () { if (Date.now() - sinds >= WW.DUBBELTIK) kies(c.id); });
      return knop;
    }

    function zetTeller() {
      teller.textContent = index >= totaal ? 'Alle ' + totaal + ' kaarten gedaan' : 'Kaart ' + (index + 1) + ' van ' + totaal;
    }

    function toonKaart(metFocus) {
      stapel.innerHTML = '';
      stapel.classList.toggle('laatste', index >= totaal - 1);
      zetTeller();
      if (index >= totaal) {
        stapel.classList.add('leeg');
        stapel.appendChild(el('div', { klas: 'veeg-kaart veeg-klaar' }, [
          el('span', { klas: 'veeg-kaart-icoon', 'aria-hidden': 'true', tekst: '🎉' }),
          el('p', { klas: 'veeg-kaart-tekst', tekst: 'Alle kaarten liggen juist!' })
        ]));
        kaart = null;
        return;
      }
      var k = kaarten[index];
      kaart = el('div', {
        klas: 'veeg-kaart verschijn', tabindex: '0', role: 'group',
        'aria-label': 'Kaart ' + (index + 1) + ' van ' + totaal + ': ' + WW.zonderEmoji(k.tekst)
      }, [
        k.icoon ? el('span', { klas: 'veeg-kaart-icoon', 'aria-hidden': 'true', tekst: k.icoon }) : null,
        el('p', { klas: 'veeg-kaart-tekst', tekst: k.tekst }),
        WW.leesKnop(k.lees || k.tekst, { label: 'Lees de kaart voor' })
      ]);
      maakVeegbaar(kaart);
      stapel.appendChild(kaart);
      if (metFocus) { try { kaart.focus({ preventScroll: true }); } catch (e) { kaart.focus(); } }
    }

    function kies(catId) {
      if (bezig || index >= totaal || !kaart) return;
      var k = kaarten[index];
      var cat = catVan(catId);
      var kant = kantVan(catId);
      var hadFocus = document.activeElement === kaart;
      veld.classList.remove('naar-links', 'naar-rechts');
      if (k.categorie === catId) {
        bezig = true;
        var weg = kaart;
        weg.style.transition = 'transform .3s ease-in, opacity .3s ease-in';
        weg.style.transform = 'translateX(' + (kant === 'links' ? '-130%' : '130%') + ') rotate(' + (kant === 'links' ? '-18deg' : '18deg') + ')';
        weg.style.opacity = '0';
        if (WW.geluid) WW.geluid.speel('veeg');
        tellers[catId].n++;
        tellers[catId].el.textContent = String(tellers[catId].n);
        index++;
        var laatste = index >= totaal;
        if (laatste) WW.feedback(fb, 'goed', o.goed || 'Alle kaarten juist!', o.uitleg);
        else WW.feedback(fb, 'goed', 'Juist!', k.goed || ('Dit hoort bij ' + cat.naam + '.'), { focus: false });
        setTimeout(function () {
          bezig = false;
          toonKaart(hadFocus && !laatste);
          if (laatste) ctx.klaar();
        }, 320);
      } else {
        kaart.style.transition = '';
        kaart.style.transform = '';
        kaart.classList.remove('schud', 'verschijn');
        void kaart.offsetWidth;
        kaart.classList.add('schud');
        WW.feedback(fb, 'bijna', 'Nog niet juist. Probeer de andere kant.', k.hint || 'Lees de kaart nog eens.', { focus: false });
        sinds = Date.now();
      }
    }

    /* Vegen met pointer events (muis, pen en touch) en pijltjes in de leerlingmodus. */
    function maakVeegbaar(k) {
      var start = null;
      var sleept = false;
      var dx = 0;

      k.addEventListener('pointerdown', function (e) {
        if (sleept || bezig || (e.pointerType === 'mouse' && e.button !== 0)) return; // sleept: een tweede vinger
        if (e.target.closest && e.target.closest('.lees-knop')) return;
        try { k.setPointerCapture(e.pointerId); } catch (x) { /* negeer */ }
        start = { x: e.clientX, id: e.pointerId };
        sleept = false;
        dx = 0;
      });
      k.addEventListener('pointermove', function (e) {
        if (!start || e.pointerId !== start.id) return;
        dx = e.clientX - start.x;
        if (!sleept && Math.abs(dx) > 10) {
          sleept = true;
          k.classList.remove('verschijn', 'schud');
          k.style.transition = 'none';
        }
        if (sleept) {
          e.preventDefault();
          k.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 22) + 'deg)';
          veld.classList.toggle('naar-links', dx < -50);
          veld.classList.toggle('naar-rechts', dx > 50);
        }
      });
      function einde() {
        if (!start) return;
        var ver = dx;
        var was = sleept;
        start = null;
        sleept = false;
        if (!was) return;
        var grens = Math.min(110, k.offsetWidth * 0.3);
        if (Math.abs(ver) >= grens && cats.length === 2) {
          kies(ver < 0 ? cats[0].id : cats[1].id);
        } else {
          veld.classList.remove('naar-links', 'naar-rechts');
          k.style.transition = 'transform .2s ease-out';
          k.style.transform = '';
        }
      }
      k.addEventListener('pointerup', einde);
      k.addEventListener('pointercancel', einde);

      k.addEventListener('keydown', function (e) {
        if (ctx.modus !== 'leerling' || cats.length !== 2) return;
        if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) kies(cats[0].id); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) kies(cats[1].id); }
      });
    }

    var uitlegTekst = 'Veeg de kaart naar links of naar rechts. Of tik op een knop.';
    var kanten = cats.length === 2 ? 'Links: ' + cats[0].naam + '. Rechts: ' + cats[1].naam + '.' : '';
    WW.voegToe(veld, [
      cats[0] ? catKnop(cats[0], 'links') : null,
      stapel,
      cats[1] ? catKnop(cats[1], 'rechts') : null
    ]);
    WW.voegToe(doel, [
      el('div', { klas: 'met-lees opdracht-intro' }, [
        el('div', {}, [el('p', { klas: 'sorteer-opdracht', tekst: o.opdracht }), el('p', { klas: 'tip-tekst', tekst: uitlegTekst })]),
        WW.leesKnop([o.opdracht, uitlegTekst, kanten].filter(Boolean))
      ]),
      veld,
      teller,
      fb
    ]);
    toonKaart(false);
  }

  WW.spellen.veeg = { toon: toon };
})();
