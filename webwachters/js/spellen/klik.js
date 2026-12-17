/*
  Spelvorm: Klikspeurder
  Tik de verdachte zones aan in een nagemaakt bericht, profiel, foto of scherm.
  Data:
    o.weergave : 'sms' | 'mail' | 'profiel' | 'foto' | 'raster' | 'menu'
    o.kader    : extra gegevens voor de weergave (app, icoon, titel, avatar, bericht, achtergrond)
    o.onderdelen: [{ soort, tekst, icoon, label, verdacht, waarom, x, y, lees }]
    o.merk     : { gevonden: 'verdacht', veilig: 'in orde' }  (korte labels op de zones)
  Alle afzenders, adressen en apps zijn verzonnen.
*/
(function () {
  'use strict';
  var WW = window.WW;
  var el = WW.el;

  function leesTekst(ond) {
    if (ond.lees) return ond.lees;
    var t = WW.zonderEmoji(ond.tekst || '');
    return (ond.label ? ond.label + ': ' : '') + (t || ond.label || '');
  }

  /* ---------- Weergaven ---------- */

  function vensterKop(kader, standaardIcoon, standaardApp, rechts) {
    return el('div', { klas: 'venster-kop' }, [
      el('span', { klas: 'app-icoon', 'aria-hidden': 'true', tekst: kader.icoon || standaardIcoon }),
      el('div', { klas: 'telefoon-titels' }, [
        el('span', { klas: 'telefoon-groep', tekst: kader.titel || standaardApp }),
        el('span', { klas: 'telefoon-app', tekst: kader.app ? 'in de app ' + kader.app : '' })
      ]),
      rechts
    ]);
  }

  var WEERGAVEN = {
    sms: function (o, zone, lees) {
      var k = o.kader || {};
      var afzender = null;
      var delen = [];
      o.onderdelen.forEach(function (ond) {
        if (ond.soort === 'afzender') afzender = zone(ond, 'zone-afzender');
        else delen.push(zone(ond, 'zone-regel' + (ond.soort === 'link' ? ' zone-link' : '')));
      });
      return el('div', { klas: 'telefoon klik-telefoon' }, [
        el('div', { klas: 'telefoon-kop' }, [
          el('span', { klas: 'app-icoon', 'aria-hidden': 'true', tekst: k.icoon || '💬' }),
          el('div', { klas: 'telefoon-titels' }, [
            el('span', { klas: 'telefoon-app', tekst: 'Bericht van' }),
            afzender || el('span', { klas: 'telefoon-groep', tekst: k.titel || 'Onbekend' })
          ]),
          lees
        ]),
        el('div', { klas: 'berichten' }, [
          k.tijd ? el('div', { klas: 'scheiding' }, el('span', { tekst: k.tijd })) : null,
          el('div', { klas: 'bericht' }, el('div', { klas: 'bubbel klik-bubbel' }, delen))
        ])
      ]);
    },

    mail: function (o, zone, lees) {
      var k = o.kader || {};
      var velden = [];
      var lijf = [];
      o.onderdelen.forEach(function (ond) {
        if (ond.soort === 'van' || ond.soort === 'onderwerp') {
          velden.push(el('div', { klas: 'mail-veld' }, [
            el('span', { klas: 'mail-label', tekst: ond.soort === 'van' ? 'Van' : 'Onderwerp' }),
            zone(ond, 'zone-veld')
          ]));
        } else if (ond.soort === 'knop') {
          lijf.push(zone(ond, 'zone-mailknop'));
        } else {
          lijf.push(zone(ond, 'zone-regel' + (ond.soort === 'link' ? ' zone-link' : '')));
        }
      });
      return el('div', { klas: 'venster mail' }, [
        vensterKop(k, '📧', 'Postvak IN', lees),
        el('div', { klas: 'mail-velden' }, velden),
        el('div', { klas: 'mail-lijf' }, lijf)
      ]);
    },

    profiel: function (o, zone, lees) {
      var k = o.kader || {};
      var kop = [], bio = [], info = [], posts = [];
      o.onderdelen.forEach(function (ond) {
        if (ond.soort === 'naam' || ond.soort === 'handle') kop.push(zone(ond, 'zone-' + ond.soort));
        else if (ond.soort === 'info') info.push(zone(ond, 'zone-regel zone-info', [ond.icoon ? el('span', { klas: 'zone-icoon', 'aria-hidden': 'true', tekst: ond.icoon }) : null, el('span', { tekst: ond.tekst })]));
        else if (ond.soort === 'post') posts.push(zone(ond, 'zone-post', [el('span', { klas: 'post-beeld', 'aria-hidden': 'true', tekst: ond.icoon || '🖼️' }), el('span', { klas: 'post-tekst', tekst: ond.tekst })]));
        else bio.push(zone(ond, 'zone-regel'));
      });
      return el('div', { klas: 'venster profiel' }, [
        vensterKop(k, '📸', 'Profiel', lees),
        el('div', { klas: 'profiel-kop' }, [
          el('span', { klas: 'profiel-avatar', 'aria-hidden': 'true', tekst: k.avatar || '🙂' }),
          el('div', { klas: 'profiel-namen' }, kop),
          k.volgers ? el('div', { klas: 'profiel-cijfers', tekst: k.volgers }) : null
        ]),
        bio.length ? el('div', { klas: 'profiel-bio' }, bio) : null,
        info.length ? el('div', { klas: 'profiel-info' }, info) : null,
        posts.length ? el('div', { klas: 'profiel-posts' }, posts) : null
      ]);
    },

    foto: function (o, zone, lees) {
      var k = o.kader || {};
      var scene = el('div', { klas: 'foto-scene foto-' + (k.achtergrond || 'straat') });
      o.onderdelen.forEach(function (ond) {
        var z = zone(ond, 'zone-foto', [
          el('span', { klas: 'foto-ding', 'aria-hidden': 'true', tekst: ond.icoon || '❓' }),
          el('span', { klas: 'foto-label', tekst: ond.tekst })
        ]);
        z.style.left = (ond.x || 50) + '%';
        z.style.top = (ond.y || 50) + '%';
        scene.appendChild(z);
      });
      return el('div', { klas: 'venster foto-venster' }, [
        vensterKop(k, '🖼️', 'Foto', lees),
        scene,
        k.bijschrift ? el('p', { klas: 'foto-bijschrift', tekst: k.bijschrift }) : null
      ]);
    },

    raster: function (o, zone, lees) {
      var k = o.kader || {};
      return el('div', { klas: 'venster raster-venster' }, [
        vensterKop(k, '🔎', 'Kijk rond', lees),
        el('div', { klas: 'raster-tegels' }, o.onderdelen.map(function (ond) {
          return zone(ond, 'zone-tegel', [
            el('span', { klas: 'tegel-icoon', 'aria-hidden': 'true', tekst: ond.icoon || '❓' }),
            el('span', { klas: 'tegel-tekst', tekst: ond.tekst })
          ]);
        }))
      ]);
    },

    menu: function (o, zone, lees) {
      var k = o.kader || {};
      var b = k.bericht || {};
      return el('div', { klas: 'telefoon klik-telefoon' }, [
        el('div', { klas: 'telefoon-kop' }, [
          el('span', { klas: 'app-icoon', 'aria-hidden': 'true', tekst: k.icoon || '💬' }),
          el('div', { klas: 'telefoon-titels' }, [
            el('span', { klas: 'telefoon-groep', tekst: k.titel || 'Chat' }),
            el('span', { klas: 'telefoon-app', tekst: k.app ? 'in de app ' + k.app : '' })
          ]),
          lees
        ]),
        el('div', { klas: 'berichten' }, [
          b.tekst ? el('div', { klas: 'bericht' }, el('div', { klas: 'bubbel' }, [
            el('span', { klas: 'bericht-naam', stijl: 'color:#B23A1E', tekst: b.van || '' }),
            el('span', { klas: 'bericht-tekst', tekst: b.tekst })
          ])) : null,
          el('p', { klas: 'menu-titel', tekst: k.menuTitel || 'Wat wil je doen met dit bericht?' }),
          el('div', { klas: 'menu-lijst' }, o.onderdelen.map(function (ond) {
            return zone(ond, 'zone-menu', [
              el('span', { klas: 'zone-icoon', 'aria-hidden': 'true', tekst: ond.icoon || '•' }),
              el('span', { tekst: ond.tekst })
            ]);
          }))
        ])
      ]);
    }
  };

  /* ---------- Spel ---------- */
  function toon(doel, o, ctx) {
    var zones = [];
    var merk = o.merk || {};
    var gevondenLabel = merk.gevonden || 'verdacht';
    var veiligLabel = merk.veilig || 'in orde';

    function maakZone(ond, klas, inhoud) {
      var z = el('button', { type: 'button', klas: 'zone ' + (klas || ''), 'aria-pressed': 'false' }, inhoud || ond.tekst);
      z._ond = ond;
      zones.push(z);
      return z;
    }

    var lees = WW.leesKnop(function () { return (o.onderdelen || []).map(leesTekst); }, {
      tekst: 'Lees voor', label: 'Lees alles voor',
      bijFragment: function (i) {
        zones.forEach(function (z) { z.classList.remove('wordt-gelezen'); });
        var z = zones.filter(function (x) { return x._ond === o.onderdelen[i]; })[0];
        if (z) z.classList.add('wordt-gelezen');
      },
      bijEinde: function () { zones.forEach(function (z) { z.classList.remove('wordt-gelezen'); }); }
    });

    var bouw = WEERGAVEN[o.weergave] || WEERGAVEN.raster;
    var scene = bouw(o, maakZone, lees);

    var totaal = (o.onderdelen || []).filter(function (x) { return x.verdacht; }).length;
    var gevonden = 0;
    var teller = el('p', { klas: 'teller', 'aria-live': 'polite' });
    var fb = el('div', { klas: 'feedback', hidden: true });
    function zetTeller() { teller.textContent = gevonden + ' van ' + totaal + ' gevonden'; }
    zetTeller();

    zones.forEach(function (z) {
      z.addEventListener('click', function () {
        if (z._klaar) return;
        z._klaar = true;
        z.setAttribute('aria-pressed', 'true');
        var ond = z._ond;
        if (ond.verdacht) {
          z.classList.add('gevonden');
          z.setAttribute('data-merk', '✓ ' + gevondenLabel);
          gevonden++;
          zetTeller();
          if (gevonden === totaal) {
            zones.forEach(function (x) { x.disabled = true; });
            WW.feedback(fb, 'goed', o.goed || 'Alles gevonden, speurder!', o.uitleg);
            ctx.klaar();
          } else {
            WW.feedback(fb, 'goed', 'Gevonden!', ond.waarom || '', { focus: false });
          }
        } else {
          z.classList.add('veilig');
          z.setAttribute('data-merk', veiligLabel);
          WW.feedback(fb, 'bijna', o.nietTitel || 'Dit is in orde.', ond.waarom || 'Zoek verder.', { focus: false });
        }
      });
    });

    var paneel = el('div', { klas: 'vraag-paneel' }, [
      o.intro ? WW.tekstBlok('p', o.intro, { klas: 'opdracht-intro' }) : null,
      el('div', { klas: 'met-lees vraag' }, [el('h3', { tekst: o.vraag }), WW.leesKnop(o.vraag)]),
      teller,
      el('p', { klas: 'tip-tekst', tekst: o.tip || 'Tik op een deel van het scherm. Je krijgt meteen uitleg.' }),
      fb
    ]);
    doel.appendChild(el('div', { klas: 'opdracht-raster klik-raster' }, [scene, paneel]));
  }

  WW.spellen.klik = { toon: toon };
})();
