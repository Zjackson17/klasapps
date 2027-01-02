/*
  Spelvorm: Kraakduel
  Kraakbot, een robot, probeert de kluis van de leerling te kraken. Het spel loopt in beurten, zonder klok.
  Elke beurt toont Kraakbot een truc. De leerling kiest een stap. Een goede stap duwt Kraakbot achteruit
  en maakt het wachtwoord sterker. Een minder goede stap brengt hem dichter bij de kluis.
  Niemand verliest: Kraakbot raakt nooit in de kluis.
  De leerling bouwt het wachtwoord met tegels en typt dus nooit een eigen wachtwoord.
  Data:
    o.intro, o.start (beginwachtwoord), o.vakjes (afstand tot de kluis), o.startpositie
    o.woorden [{tekst, icoon}], o.cijfers [...], o.tekens [...]
    o.rondes [{ truc, vraag, stappen: [{ tekst, juist, uitleg, slot {icoon, naam},
                bouw: 'woorden' | 'woord' | 'tekens', aantal }] }]
    o.einde (laatste zin van Kraakbot), o.goed, o.uitleg
*/
(function () {
  'use strict';
  var WW = window.WW;
  var el = WW.el;

  var INKT = '#0B1026';
  var LIJN = ' stroke="' + INKT + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';

  function botSvg() {
    return '<svg viewBox="0 0 64 74" aria-hidden="true" focusable="false">' +
      '<path d="M32 13V5" fill="none"' + LIJN + '/><circle cx="32" cy="5" r="3.6" fill="#FF7DB8"' + LIJN + '/>' +
      '<rect x="4" y="23" width="7" height="11" rx="2.500" fill="#8E97AB"' + LIJN + '/><rect x="53" y="23" width="7" height="11" rx="2.500" fill="#8E97AB"' + LIJN + '/>' +
      '<rect x="10" y="13" width="44" height="31" rx="9" fill="#C8D0E4"' + LIJN + '/><rect x="15" y="18" width="34" height="21" rx="5" fill="#1C2756"/>' +
      '<g class="bot-ogen"><circle cx="25" cy="27" r="4.200" fill="#3EE6FF"/><circle cx="39" cy="27" r="4.200" fill="#3EE6FF"/><path d="M26 34.500h12" stroke="#3EE6FF" stroke-width="2.200" stroke-linecap="round"/></g>' +
      '<g class="bot-moe"><path d="M21.500 24l7 6M28.500 24l-7 6M35.500 24l7 6M42.500 24l-7 6" stroke="#FFD24D" stroke-width="2.200" stroke-linecap="round"/><path d="M25 36q3.500-3 7 0t7 0" fill="none" stroke="#FFD24D" stroke-width="2" stroke-linecap="round"/></g>' +
      '<path d="M17 51 7 58" stroke="' + INKT + '" stroke-width="6.400" stroke-linecap="round"/><path d="M17 51 7 58" stroke="#C8D0E4" stroke-width="3" stroke-linecap="round"/>' +
      '<path class="bot-arm" d="M47 51l10-8" stroke="' + INKT + '" stroke-width="6.400" stroke-linecap="round"/><path class="bot-arm" d="M47 51l10-8" stroke="#C8D0E4" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="16" y="45" width="32" height="18" rx="5" fill="#B79BFF"' + LIJN + '/><circle cx="32" cy="54" r="3.600" fill="#FFD24D"' + LIJN + '/>' +
      '<circle cx="23" cy="67" r="5" fill="#2B3350"' + LIJN + '/><circle cx="41" cy="67" r="5" fill="#2B3350"' + LIJN + '/></svg>';
  }

  function kluisSvg() {
    return '<svg viewBox="0 0 72 72" aria-hidden="true" focusable="false">' +
      '<rect x="12" y="60" width="10" height="8" rx="2" fill="#2B3350"' + LIJN + '/><rect x="50" y="60" width="10" height="8" rx="2" fill="#2B3350"' + LIJN + '/>' +
      '<rect x="5" y="6" width="62" height="56" rx="9" fill="#24316A"' + LIJN + '/><rect x="12" y="13" width="48" height="42" rx="5" fill="#3D4F9E"' + LIJN + '/>' +
      '<circle cx="34" cy="34" r="12" fill="#C8D0E4"' + LIJN + '/><circle cx="34" cy="34" r="4" fill="#FFD24D"' + LIJN + '/>' +
      '<path d="M34 22v5M34 41v5M22 34h5M41 34h5" stroke="' + INKT + '" stroke-width="2" stroke-linecap="round"/>' +
      '<rect x="51" y="26" width="5" height="16" rx="2.500" fill="#FFD24D"' + LIJN + '/></svg>';
  }

  function hoofdletter(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  function toon(doel, o, ctx) {
    var rondes = o.rondes || [];
    var veld = Math.max(3, o.vakjes || 4);
    var pos = Math.min(veld - 1, Math.max(0, o.startpositie === undefined ? 1 : o.startpositie)); // 0 = ver weg, veld = tegen de kluis
    var nr = 0;
    var opgelost = 0;
    var woorden = [];
    var staart = '';
    var bezig = false;
    var sinds = 0;
    var afgelopen = false;

    /* ---------- Baan met Kraakbot en de kluis ---------- */
    var bot = el('div', { klas: 'kraak-bot', html: botSvg() });
    var kluis = el('div', { klas: 'kraak-kluis', html: kluisSvg() });
    var baan = el('div', { klas: 'kraak-baan', 'aria-hidden': 'true' }, [el('div', { klas: 'kraak-spoor' }), bot, kluis]);

    /* ---------- Paneel: jouw kluis ---------- */
    var stand = el('p', { klas: 'kraak-stand', 'aria-live': 'polite' });
    var wachtwoord = el('p', { klas: 'kraak-wachtwoord' });
    var meterVulling = el('span', { klas: 'kraak-meter-vulling' });
    var meterTekst = el('p', { klas: 'kraak-meter-tekst' });
    var sloten = el('ul', { klas: 'kraak-sloten', 'aria-label': 'Sloten op je kluis' });
    var paneelKluis = el('section', { klas: 'kraak-paneel kraak-eigen' }, [
      el('div', { klas: 'met-lees' }, [
        el('div', {}, [
          el('p', { klas: 'ww-label', tekst: 'Jouw wachtwoord' }),
          wachtwoord,
          el('div', { klas: 'kraak-meter' }, meterVulling),
          meterTekst,
          stand
        ]),
        WW.leesKnop(function () {
          var lijst = Array.prototype.map.call(sloten.children, function (li) { return li.textContent; });
          return ['Jouw wachtwoord is nu:'].concat(woorden.length ? woorden.concat(staart.split('').map(WW.leesTeken)) : [huidigWachtwoord()], meterTekst.textContent, stand.textContent)
            .concat(lijst.length ? ['Sloten op je kluis:'].concat(lijst) : []);
        }, { label: 'Lees voor hoe sterk je kluis is' })
      ]),
      sloten
    ]);

    /* ---------- Paneel: de beurt ---------- */
    var rondeLabel = el('p', { klas: 'kraak-ronde' });
    var ballonTekst = el('p', { klas: 'kraak-truc' });
    var ballonLees = WW.leesKnop(function () { return 'Kraakbot zegt: ' + ballonTekst.textContent; }, { label: 'Lees voor wat Kraakbot zegt' });
    var ballon = el('div', { klas: 'kraak-ballon' }, [
      el('span', { klas: 'kraak-ballon-bot', 'aria-hidden': 'true', html: botSvg() }),
      el('div', { klas: 'met-lees' }, [el('div', {}, [el('p', { klas: 'kraak-ballon-naam', tekst: 'Kraakbot' }), ballonTekst]), ballonLees])
    ]);
    var vraag = el('h3', { klas: 'kraak-vraag' });
    var vraagLees = WW.leesKnop(function () {
      return [vraag.textContent].concat(Array.prototype.map.call(keuzes.querySelectorAll('.keuze, .tegel'), function (k) {
        var letter = k.querySelector('.keuze-letter');
        var tekst = k.querySelector('.keuze-tekst, .tegel-tekst');
        return (letter ? letter.textContent + ': ' : '') + WW.leesTeken((tekst || k).textContent);
      }));
    }, { label: 'Lees de vraag en de keuzes voor' });
    var keuzes = el('div', { klas: 'kraak-keuzes' });
    var fb = el('div', { klas: 'feedback', hidden: true });
    var volgendeKnop = el('button', { type: 'button', klas: 'knop knop-accent', hidden: true }, ['Volgende beurt', el('span', { html: WW.icoon('rechts') })]);
    var paneelBeurt = el('section', { klas: 'kraak-paneel kraak-beurt' }, [
      rondeLabel, ballon,
      el('div', { klas: 'met-lees kraak-vraag-rij' }, [vraag, vraagLees]),
      keuzes, fb, volgendeKnop
    ]);

    function huidigWachtwoord() { return woorden.length ? woorden.join('') + staart : (o.start || '123'); }

    function tekenStand() {
      baan.style.setProperty('--deel', String(pos / veld));
      var rest = veld - pos;
      stand.textContent = afgelopen ? 'Kraakbot geeft het op. Je kluis is veilig.'
        : (rest <= 0 ? 'Kraakbot staat aan je kluis!' : 'Kraakbot staat ' + rest + (rest === 1 ? ' stap' : ' stappen') + ' van je kluis.');
      wachtwoord.textContent = huidigWachtwoord();
      var deel = rondes.length ? opgelost / rondes.length : 0;
      meterVulling.style.width = Math.max(6, Math.round(deel * 100)) + '%';
      var niveau = deel >= 1 ? 'Zeer sterk' : (deel >= 0.7 ? 'Sterk' : (deel >= 0.4 ? 'Beter' : (deel > 0 ? 'Zwak' : 'Heel zwak')));
      meterTekst.textContent = 'Sterkte: ' + niveau.toLowerCase() + '.';
      paneelKluis.setAttribute('data-niveau', deel >= 1 ? 'top' : (deel >= 0.7 ? 'sterk' : (deel >= 0.4 ? 'beter' : 'zwak')));
      baan.classList.toggle('gevaar', !afgelopen && rest <= 1);
    }

    function beweeg(klas) {
      bot.classList.remove('botst', 'nadert');
      void bot.offsetWidth;
      bot.classList.add(klas);
    }

    function leesAutomatisch(knop) {
      if (WW.instellingen && WW.instellingen.autoLees()) {
        setTimeout(function () { if (document.body.contains(knop) && !WW.spraak.actieveKnop()) knop.click(); }, 500);
      }
    }

    /* Schuift een onderdeel in beeld als het onder de rand of achter de navigatie zit. */
    function inBeeld(element) {
      if (!element || !element.scrollIntoView || element.hidden) return;
      var r = element.getBoundingClientRect();
      if (r.bottom > window.innerHeight - 100 || r.top < baan.getBoundingClientRect().bottom) { // de baan plakt bovenaan
        try { element.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { element.scrollIntoView(); }
      }
    }

    function focusOp(element) {
      if (!element) return;
      try { element.focus({ preventScroll: true }); } catch (e) { element.focus(); }
    }

    /* ---------- Een beurt ---------- */
    function toonRonde() {
      var r = rondes[nr];
      bezig = false;
      sinds = Date.now();
      fb.hidden = true;
      volgendeKnop.hidden = true;
      rondeLabel.textContent = 'Beurt ' + (nr + 1) + ' van ' + rondes.length;
      ballonTekst.textContent = r.truc;
      vraag.textContent = r.vraag || 'Wat doe je?';
      keuzes.innerHTML = '';
      keuzes.className = 'kraak-keuzes keuzes';
      WW.husselen(r.stappen || []).forEach(function (s, i) {
        var k = el('button', { type: 'button', klas: 'keuze' }, [
          el('span', { klas: 'keuze-letter', 'aria-hidden': 'true', tekst: WW.letter(i) }),
          el('span', { klas: 'keuze-tekst', tekst: s.tekst }),
          el('span', { klas: 'keuze-merk', 'aria-hidden': 'true' })
        ]);
        k.addEventListener('click', function () { kies(s, k); });
        keuzes.appendChild(k);
      });
      tekenStand();
      if (nr > 0) { beweeg('nadert'); if (WW.geluid) WW.geluid.speel('tik'); leesAutomatisch(ballonLees); inBeeld(keuzes); }
    }

    function kies(s, knop) {
      if (bezig || afgelopen || knop.disabled || Date.now() - sinds < WW.DUBBELTIK) return;
      if (s.juist) {
        bezig = true;
        Array.prototype.forEach.call(keuzes.querySelectorAll('.keuze'), function (k) { k.disabled = true; if (k !== knop) k.classList.add('gedimd'); });
        knop.classList.add('juist');
        if (s.bouw) toonBouw(s);
        else rondAf(s);
      } else {
        knop.classList.add('fout');
        knop.disabled = true;
        var stondAanDeur = pos >= veld;
        if (!stondAanDeur) pos++;
        tekenStand();
        beweeg('nadert');
        WW.feedback(fb, 'bijna',
          stondAanDeur ? 'Kraakbot rammelt aan je kluis! Ollie houdt de deur dicht. Kies een andere stap.'
            : (pos >= veld ? 'Kraakbot staat aan je kluis! Kies een andere stap.' : 'Kraakbot komt dichter! Kies een andere stap.'),
          s.uitleg, { focus: false });
        focusOp(keuzes.querySelector('.keuze:not([disabled])'));
        inBeeld(fb);
      }
    }

    /* Tegels kiezen: woorden voor de wachtwoordzin, of een cijfer en een teken. */
    function toonBouw(s) {
      var groepen = [];
      if (s.bouw === 'tekens') {
        groepen.push({ titel: 'Goed idee! Tik op een cijfer.', items: (o.cijfers || ['7', '3']).map(function (t) { return { tekst: t }; }), aantal: 1, teken: true });
        groepen.push({ titel: 'Tik nu op een teken.', items: (o.tekens || ['!', '?']).map(function (t) { return { tekst: t }; }), aantal: 1, teken: true });
      } else {
        var aantal = s.aantal || (s.bouw === 'woord' ? 1 : 3);
        var vrij = (o.woorden || []).filter(function (w) { return woorden.indexOf(hoofdletter(w.tekst)) === -1; });
        groepen.push({
          titel: aantal === 1 ? 'Goed idee! Tik op nog een woord.' : 'Goed idee! Tik op ' + WW.getalWoord(aantal) + ' woorden voor je wachtwoordzin.',
          items: vrij, aantal: aantal
        });
      }
      var g = 0;
      function toonGroep() {
        var groep = groepen[g];
        var gekozen = 0;
        sinds = Date.now();
        vraag.textContent = groep.titel;
        keuzes.innerHTML = '';
        keuzes.className = 'kraak-keuzes tegels';
        groep.items.forEach(function (item) {
          var t = el('button', { type: 'button', klas: 'tegel' + (groep.teken ? ' tegel-teken' : '') }, [
            item.icoon ? el('span', { klas: 'tegel-icoon', 'aria-hidden': 'true', tekst: item.icoon }) : null,
            el('span', { klas: 'tegel-tekst', tekst: item.tekst })
          ]);
          t.addEventListener('click', function () {
            if (t.disabled || Date.now() - sinds < WW.DUBBELTIK) return;
            t.disabled = true;
            t.classList.add('gekozen');
            if (groep.teken) staart += item.tekst;
            else woorden.push(hoofdletter(item.tekst));
            gekozen++;
            if (WW.geluid) WW.geluid.speel('tik');
            tekenStand();
            if (gekozen >= groep.aantal) {
              g++;
              if (g < groepen.length) { toonGroep(); focusOp(keuzes.querySelector('.tegel')); }
              else rondAf(s);
            } else {
              focusOp(keuzes.querySelector('.tegel:not([disabled])'));
            }
          });
          keuzes.appendChild(t);
        });
      }
      fb.hidden = true;
      toonGroep();
      focusOp(keuzes.querySelector('.tegel'));
      leesAutomatisch(vraagLees);
      inBeeld(keuzes);
    }

    function rondAf(s) {
      opgelost++;
      pos = Math.max(0, pos - 1);
      if (s.slot) {
        sloten.appendChild(el('li', { klas: 'kraak-slot verschijn' }, [
          el('span', { 'aria-hidden': 'true', tekst: (s.slot.icoon || '🔒') + ' ' }), s.slot.naam
        ]));
      }
      Array.prototype.forEach.call(keuzes.querySelectorAll('button'), function (k) { k.disabled = true; });
      var laatste = nr >= rondes.length - 1;
      if (laatste) { einde(s); return; }
      tekenStand();
      beweeg('botst');
      WW.feedback(fb, 'goed', 'Tegengehouden!', s.uitleg, { focus: false });
      volgendeKnop.hidden = false;
      focusOp(volgendeKnop);
      inBeeld(volgendeKnop);
    }

    function volgendeRonde() {
      if (volgendeKnop.hidden || afgelopen) return false;
      nr++;
      toonRonde();
      focusOp(keuzes.querySelector('.keuze'));
      return true;
    }
    volgendeKnop.addEventListener('click', volgendeRonde);
    /* Klasmodus: de knop Volgende of de presenter start eerst de volgende beurt. */
    ctx.bijVolgende = function () { return volgendeRonde(); };

    function einde(s) {
      afgelopen = true;
      pos = 0;
      volgendeKnop.hidden = true;
      bot.classList.remove('botst', 'nadert');
      baan.classList.add('veilig');
      bot.classList.add('verslagen');
      ballon.classList.add('verslagen');
      rondeLabel.textContent = 'Kraakbot geeft op';
      ballonTekst.textContent = o.einde || 'Deze kluis krijg ik nooit open!';
      vraag.textContent = 'Je kluis is veilig.';
      keuzes.innerHTML = '';
      keuzes.className = 'kraak-keuzes';
      tekenStand();
      WW.feedback(fb, 'goed', o.goed || 'Kraakbot geeft op!', [s && s.uitleg, o.uitleg].filter(Boolean).join(' '));
      ctx.klaar();
    }

    var uitlegTekst = 'Het spel loopt in beurten. Neem je tijd: Kraakbot wacht op jouw keuze.';
    WW.voegToe(doel, [
      el('div', { klas: 'met-lees opdracht-intro' }, [
        el('div', {}, [el('p', { klas: 'sorteer-opdracht', tekst: o.intro || '' }), el('p', { klas: 'tip-tekst', tekst: uitlegTekst })]),
        WW.leesKnop(function () {
          var eerste = (nr === 0 && !afgelopen && !bezig && rondes.length) ? ['Kraakbot zegt: ' + rondes[0].truc, vraag.textContent] : [];
          return [o.intro, uitlegTekst].concat(eerste).filter(Boolean);
        })
      ]),
      baan,
      el('div', { klas: 'kraak-raster' }, [paneelBeurt, paneelKluis])
    ]);
    if (rondes.length) toonRonde();
  }

  WW.spellen.kraak = { toon: toon };
})();
