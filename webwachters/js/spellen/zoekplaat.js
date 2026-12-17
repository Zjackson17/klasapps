/*
  Spelvorm: Zoekplaat
  Een getekende plaat met voorwerpen. De leerling tikt de gevaren of lekken aan.
  Alles is getekend met inline SVG. Er zijn geen afbeeldingsbestanden.
  Data:
    o.achtergrond : 'kamer' | 'computerklas' | 'straat' | 'school'
    o.kader       : { titel, icoon } voor de balk boven de plaat
    o.bijschrift  : tekst onder de plaat
    o.vraag, o.intro, o.tip, o.merk { gevonden, veilig }, o.nietTitel, o.goed, o.uitleg
    o.onderdelen  : [{ prop, x, y, b, opschrift, tekst, verdacht, waarom, decor, kleur, haar }]
       prop      : naam van een voorwerp uit de lijst PROPS hieronder
       x, y      : midden van het voorwerp, in procent van de plaat
       b         : breedte in procent van de plaat
       opschrift : korte tekst op het voorwerp. Gebruik | voor een nieuwe regel.
       tekst     : naam van het voorwerp (voor voorlezen en schermlezers)
       decor     : true = hoort bij de tekening, niet aantikbaar
*/
(function () {
  'use strict';
  var WW = window.WW;
  var el = WW.el;

  var INKT = '#0B1026';
  var LIJN = ' stroke="' + INKT + '" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';

  function esc(t) {
    return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* Eén regel tekst. Te lange tekst wordt samengedrukt tot de breedte max. */
  function regel(x, y, t, maat, opt) {
    opt = opt || {};
    var lengte = String(t).length * maat * 0.58;
    var pas = opt.max && lengte > opt.max ? ' textLength="' + opt.max + '" lengthAdjust="spacingAndGlyphs"' : '';
    return '<text x="' + x + '" y="' + y + '" font-size="' + maat + '" text-anchor="' + (opt.anker || 'middle') +
      '" font-weight="' + (opt.dik || 800) + '" fill="' + (opt.kleur || INKT) + '" font-family="system-ui, sans-serif"' + pas + '>' + esc(t) + '</text>';
  }

  /* Meerdere regels, verticaal gecentreerd rond y. */
  function regels(x, y, opschrift, maat, opt) {
    var lijst = String(opschrift || '').split('|').filter(function (r) { return r !== ''; });
    var hoogte = maat * 1.2;
    var start = y - ((lijst.length - 1) * hoogte) / 2 + maat * 0.35;
    return lijst.map(function (r, i) { return regel(x, start + i * hoogte, r, maat, opt); }).join('');
  }

  function slot(cx, cy, s) {
    return '<g transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')">' +
      '<path d="M-5 -2v-4a5 5 0 0 1 10 0v4" fill="none" stroke="' + INKT + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '<rect x="-8" y="-2" width="16" height="13" rx="2.5" fill="#FFD24D"' + LIJN + '/>' +
      '<circle cx="0" cy="4" r="1.8" fill="' + INKT + '"/></g>';
  }

  /* ------------------------------------------------------------------ */
  /* Voorwerpen. w en h: tekenvlak. teken(o): inhoud van de SVG.         */
  /* ------------------------------------------------------------------ */
  function tabletBasis(scherm) {
    return '<rect x="2" y="4" width="68" height="46" rx="6" fill="#2B3350"' + LIJN + '/>' +
      '<rect x="7" y="9" width="58" height="36" rx="2" fill="' + scherm + '"/><circle cx="67.5" cy="27" r="1.2" fill="#8E97AB"/>';
  }
  function laptopBasis(scherm) {
    return '<rect x="10" y="3" width="64" height="42" rx="4" fill="#2B3350"' + LIJN + '/>' +
      '<rect x="14" y="7" width="56" height="34" rx="1.5" fill="' + scherm + '"/>' +
      '<path d="M3 47h78l-5 11H8z" fill="#C8D0E4"' + LIJN + '/><rect x="34" y="50" width="16" height="4" rx="1" fill="#A9B3CC"/>';
  }
  function pcBasis(scherm) {
    return '<rect x="6" y="3" width="60" height="42" rx="3" fill="#2B3350"' + LIJN + '/>' +
      '<rect x="10" y="7" width="52" height="34" rx="1" fill="' + scherm + '"/>' +
      '<path d="M30 45h12l2 8H28z" fill="#8E97AB"' + LIJN + '/><rect x="18" y="53" width="36" height="4" rx="2" fill="#8E97AB"' + LIJN + '/>' +
      '<rect x="12" y="60" width="48" height="6" rx="2" fill="#C8D0E4"' + LIJN + '/>';
  }
  function gsmBasis(scherm) {
    return '<rect x="3" y="2" width="30" height="56" rx="5" fill="#2B3350"' + LIJN + '/>' +
      '<rect x="6" y="7" width="24" height="44" rx="2" fill="' + scherm + '"/><circle cx="18" cy="54.5" r="1.4" fill="#8E97AB"/>';
  }
  function consoleBasis(scherm) {
    return '<rect x="2" y="6" width="60" height="30" rx="12" fill="#6FA8FF"' + LIJN + '/>' +
      '<rect x="19" y="10" width="26" height="22" rx="2" fill="' + scherm + '"' + LIJN + '/>' +
      '<path d="M8 21h8M12 17v8" stroke="' + INKT + '" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="51" cy="18" r="2.6" fill="#FF7DB8"' + LIJN + '/><circle cx="56" cy="24" r="2.6" fill="#5CFFB0"' + LIJN + '/>';
  }
  function kind(o, zwaait, kijkt) {
    var trui = o.kleur || '#FF9F43';
    var haar = o.haar || '#5B3A1E';
    var huid = o.huid || '#F1C7A1';
    var arm = zwaait
      ? '<path d="M37 47 46 30" stroke="' + INKT + '" stroke-width="10.4" stroke-linecap="round"/><path d="M37 47 46 30" stroke="' + trui + '" stroke-width="7.4" stroke-linecap="round"/><circle cx="47" cy="27" r="3.8" fill="' + huid + '"' + LIJN + '/>'
      : '<rect x="34" y="42" width="8" height="24" rx="4" fill="' + trui + '"' + LIJN + '/><circle cx="38" cy="67" r="3.6" fill="' + huid + '"' + LIJN + '/>';
    var ogen = kijkt
      ? '<ellipse cx="18" cy="21" rx="4" ry="3.4" fill="#fff"' + LIJN + '/><ellipse cx="29" cy="21" rx="4" ry="3.4" fill="#fff"' + LIJN + '/><circle cx="15.6" cy="21" r="1.9" fill="' + INKT + '"/><circle cx="26.6" cy="21" r="1.9" fill="' + INKT + '"/>'
      : '<circle cx="18" cy="21" r="1.7" fill="' + INKT + '"/><circle cx="28" cy="21" r="1.7" fill="' + INKT + '"/>';
    return '<rect x="13" y="64" width="8" height="18" rx="3" fill="#33406B"' + LIJN + '/><rect x="25" y="64" width="8" height="18" rx="3" fill="#33406B"' + LIJN + '/>' +
      '<rect x="10" y="80" width="12" height="6" rx="3" fill="' + INKT + '"/><rect x="24" y="80" width="12" height="6" rx="3" fill="' + INKT + '"/>' +
      '<rect x="4" y="42" width="8" height="24" rx="4" fill="' + trui + '"' + LIJN + '/><circle cx="8" cy="67" r="3.6" fill="' + huid + '"' + LIJN + '/>' + arm +
      '<rect x="10" y="38" width="26" height="30" rx="7" fill="' + trui + '"' + LIJN + '/>' +
      (o.opschrift ? '<rect x="11.5" y="44.500" width="23" height="15" rx="2" fill="#fff"' + LIJN + '/>' + regels(23, 52, o.opschrift, 5.6, { max: 21 }) : '') +
      '<circle cx="23" cy="22" r="15" fill="' + huid + '"' + LIJN + '/>' +
      '<path d="M8.5 20c0-11 7-16 14.5-16s14.5 5 14.5 16c-4-1-7-4-9-8-4 4-12 7-20 8z" fill="' + haar + '"' + LIJN + '/>' +
      ogen + '<path d="M18 28q5 4.5 10 0" fill="none" stroke="' + INKT + '" stroke-width="1.6" stroke-linecap="round"/>';
  }

  var PROPS = {
    briefje: { w: 40, h: 40, teken: function (o) {
      return '<g transform="rotate(-4 20 20)"><path d="M3 5h34v25l-8 7H3z" fill="#FFE26B"' + LIJN + '/><path d="M29 37v-7h8" fill="#F2C744"' + LIJN + '/>' +
        '<rect x="13" y="1.5" width="14" height="7" rx="1" fill="#fff" opacity=".8" stroke="' + INKT + '" stroke-width=".8"/>' + regels(20, 20, o.opschrift, 6.6, { max: 30 }) + '</g>';
    } },
    schrift: { w: 50, h: 62, teken: function (o) {
      var ringen = '';
      for (var y = 10; y <= 52; y += 7) ringen += '<ellipse cx="7" cy="' + y + '" rx="4" ry="1.8" fill="#fff"' + LIJN + '/>';
      return '<rect x="7" y="3" width="40" height="56" rx="3" fill="' + (o.kleur || '#7FB3FF') + '"' + LIJN + '/>' + ringen +
        '<rect x="12" y="10" width="33" height="40" rx="2" fill="#fff"' + LIJN + '/>' + regels(28.500, 30, o.opschrift, 6.4, { max: 29 });
    } },
    'tablet-briefje': { w: 72, h: 54, teken: function (o) {
      return tabletBasis('#BFE9FF') + '<g transform="rotate(-5 36 27)"><rect x="16" y="13" width="40" height="27" fill="#FFE26B"' + LIJN + '/>' + regels(36, 26.5, o.opschrift, 7, { max: 34 }) + '</g>';
    } },
    'tablet-slot': { w: 72, h: 54, teken: function () { return tabletBasis('#1C2756') + slot(36, 25, 1.25); } },
    'laptop-open': { w: 84, h: 62, teken: function (o) {
      return laptopBasis('#E9F7FF') + '<circle cx="27" cy="20" r="6.5" fill="#B79BFF"' + LIJN + '/><circle cx="27" cy="18" r="2.4" fill="#fff"/><path d="M22.5 24.5q4.5-5 9 0" fill="#fff"/>' +
        regels(51, 19, o.opschrift, 6.2, { max: 30 }) + '<rect x="18" y="31" width="48" height="6" rx="3" fill="#5CFFB0"' + LIJN + '/>';
    } },
    'laptop-slot': { w: 84, h: 62, teken: function () { return laptopBasis('#1C2756') + slot(42, 22, 1.2); } },
    'pc-briefje': { w: 72, h: 68, teken: function (o) {
      return pcBasis('#BFE9FF') + '<g transform="rotate(4 36 24)"><rect x="17" y="10" width="38" height="27" fill="#FFE26B"' + LIJN + '/>' + regels(36, 23.5, o.opschrift, 6.2, { max: 33 }) + '</g>';
    } },
    'pc-ingelogd': { w: 72, h: 68, teken: function (o) {
      return pcBasis('#E9F7FF') + '<circle cx="36" cy="16.5" r="6" fill="#FF7DB8"' + LIJN + '/><circle cx="36" cy="15" r="2.2" fill="#fff"/><path d="M32 20.5q4-4.5 8 0" fill="#fff"/>' +
        regels(36, 29, o.opschrift, 6.2, { max: 46 }) + '<circle cx="15" cy="37" r="2" fill="#2FBF71"/>' + regel(19, 39, 'ingelogd', 5, { anker: 'start', dik: 700, max: 30 });
    } },
    'pc-dialoog': { w: 72, h: 68, teken: function (o) {
      return pcBasis('#9CC7F2') + '<rect x="13" y="10" width="46" height="28" rx="2" fill="#fff"' + LIJN + '/>' + regels(36, 19.5, o.opschrift, 5.6, { max: 42 }) +
        '<rect x="24" y="28" width="24" height="8" rx="2" fill="#5CFFB0"' + LIJN + '/>' + regel(36, 34, 'JA', 5.6);
    } },
    'pc-slot': { w: 72, h: 68, teken: function () { return pcBasis('#1C2756') + slot(36, 22, 1.2); } },
    'gsm-bericht': { w: 36, h: 60, teken: function (o) {
      return gsmBasis('#fff') + '<path d="M18 10l2.6 4.6 5.2-1.4-1.4 5.2 4.6 2.6-4.6 2.6 1.4 5.2-5.2-1.4L18 32l-2.6-4.6-5.2 1.4 1.4-5.2L7 21l4.6-2.6-1.4-5.2 5.2 1.4z" fill="#FFD24D"' + LIJN + '/>' +
        regels(18, 41, o.opschrift, 5.4, { max: 22 });
    } },
    usb: { w: 50, h: 26, teken: function (o) {
      return '<rect x="2" y="7" width="12" height="12" rx="1" fill="#C8D0E4"' + LIJN + '/><rect x="5" y="10.5" width="3" height="2" fill="' + INKT + '"/><rect x="5" y="14" width="3" height="2" fill="' + INKT + '"/>' +
        '<rect x="13" y="3" width="35" height="20" rx="5" fill="#FF7DB8"' + LIJN + '/>' + regels(30.5, 13, o.opschrift, 5.6, { max: 29 });
    } },
    console: { w: 64, h: 42, teken: function () { return consoleBasis('#BFE9FF') + '<circle cx="32" cy="21" r="5" fill="#FFD24D"' + LIJN + '/>'; } },
    'console-slot': { w: 64, h: 42, teken: function () { return consoleBasis('#1C2756') + slot(32, 20, 0.8); } },
    knuffel: { w: 46, h: 52, teken: function () {
      return '<circle cx="11" cy="9" r="6" fill="#B98556"' + LIJN + '/><circle cx="35" cy="9" r="6" fill="#B98556"' + LIJN + '/>' +
        '<ellipse cx="23" cy="38" rx="14" ry="12.5" fill="#B98556"' + LIJN + '/><ellipse cx="23" cy="39" rx="7.5" ry="7" fill="#E8C9A0"/>' +
        '<circle cx="8" cy="33" r="5" fill="#B98556"' + LIJN + '/><circle cx="38" cy="33" r="5" fill="#B98556"' + LIJN + '/>' +
        '<circle cx="23" cy="18" r="13" fill="#B98556"' + LIJN + '/><ellipse cx="23" cy="22" rx="6" ry="4.5" fill="#E8C9A0"/>' +
        '<circle cx="18" cy="15" r="1.7" fill="' + INKT + '"/><circle cx="28" cy="15" r="1.7" fill="' + INKT + '"/><ellipse cx="23" cy="20.5" rx="2.2" ry="1.6" fill="' + INKT + '"/>';
    } },
    bal: { w: 38, h: 38, teken: function () {
      return '<circle cx="19" cy="19" r="16" fill="#fff"' + LIJN + '/><path d="M19 11l7 5-2.7 8h-8.6L12 16z" fill="' + INKT + '"/>' +
        '<path d="M19 11V4M26 16l7-3M23.3 24l4.5 6M14.7 24l-4.5 6M12 16l-7-3" stroke="' + INKT + '" stroke-width="1.6" stroke-linecap="round"/>';
    } },
    kind: { w: 48, h: 88, teken: function (o) { return kind(o, false, false); } },
    'kind-zwaait': { w: 50, h: 88, teken: function (o) { return kind(o, true, false); } },
    'kind-kijkt': { w: 48, h: 88, teken: function (o) { return kind(o, false, true); } },
    ballon: { w: 100, h: 46, teken: function (o) {
      return '<path d="M10 3h80a7 7 0 0 1 7 7v19a7 7 0 0 1-7 7H34l-14 8 3-8H10a7 7 0 0 1-7-7V10a7 7 0 0 1 7-7z" fill="#fff"' + LIJN + '/>' + regels(50, 19.5, o.opschrift, 7.6, { max: 86 });
    } },
    plant: { w: 40, h: 56, teken: function () {
      return '<path d="M20 36C8 34 5 22 8 14c8 2 12 10 12 22z" fill="#3FBF7F"' + LIJN + '/><path d="M20 36c12-2 15-14 12-22-8 2-12 10-12 22z" fill="#2FA86A"' + LIJN + '/>' +
        '<path d="M20 36c-3-12 0-24 0-30 5 6 6 20 0 30z" fill="#5CD694"' + LIJN + '/><path d="M9 36h22l-3 17H12z" fill="#D9774A"' + LIJN + '/><rect x="7" y="33" width="26" height="5" rx="2" fill="#E88C5F"' + LIJN + '/>';
    } },
    boeken: { w: 56, h: 36, teken: function () {
      return '<rect x="4" y="24" width="48" height="9" rx="1.5" fill="#FF7DB8"' + LIJN + '/><rect x="8" y="14" width="42" height="10" rx="1.5" fill="#3EE6FF"' + LIJN + '/>' +
        '<rect x="5" y="4" width="44" height="10" rx="1.5" fill="#FFD24D"' + LIJN + '/><path d="M12 9h20M14 19h18M10 28.5h22" stroke="' + INKT + '" stroke-width="1.4" stroke-linecap="round"/>';
    } },
    rooster: { w: 60, h: 48, teken: function (o) {
      return '<rect x="3" y="6" width="54" height="40" rx="2" fill="#fff"' + LIJN + '/><rect x="3" y="6" width="54" height="9" rx="2" fill="#3EE6FF"' + LIJN + '/>' +
        '<circle cx="30" cy="4.5" r="3" fill="#FF7DB8"' + LIJN + '/>' + regel(30, 13, 'ROOSTER', 5, { max: 44 }) + regels(30, 30.5, o.opschrift, 5.6, { max: 48 });
    } },
    poster: { w: 48, h: 60, teken: function () {
      return '<rect x="3" y="3" width="42" height="54" rx="2" fill="#1C2756"' + LIJN + '/><circle cx="12" cy="13" r="1.2" fill="#fff"/><circle cx="36" cy="20" r="1.2" fill="#fff"/><circle cx="10" cy="40" r="1.2" fill="#fff"/><circle cx="38" cy="46" r="1.2" fill="#fff"/>' +
        '<path d="M24 10c7 6 8 18 5 28H19c-3-10-2-22 5-28z" fill="#F4F7FF"' + LIJN + '/><circle cx="24" cy="23" r="3.6" fill="#3EE6FF"' + LIJN + '/>' +
        '<path d="M19 33l-6 7 7-1zM29 33l6 7-7-1z" fill="#FF7DB8"' + LIJN + '/><path d="M21 38h6l-3 10z" fill="#FFD24D"' + LIJN + '/>';
    } },
    medaille: { w: 46, h: 62, teken: function (o) {
      return '<path d="M13 3h8l4 14h-8zM25 3h8l-4 14h-8z" fill="#FF7DB8"' + LIJN + '/><circle cx="23" cy="27" r="12" fill="#FFD24D"' + LIJN + '/><circle cx="23" cy="27" r="7" fill="none" stroke="' + INKT + '" stroke-width="1.2"/>' +
        regel(23, 30, '1', 9) + '<rect x="2" y="43" width="42" height="16" rx="2" fill="#fff"' + LIJN + '/>' + regels(23, 51, o.opschrift, 5, { max: 38 });
    } },
    brief: { w: 64, h: 42, teken: function (o) {
      return '<rect x="3" y="4" width="58" height="34" rx="2" fill="#fff"' + LIJN + '/><rect x="48" y="7" width="10" height="11" fill="#B79BFF"' + LIJN + '/>' + regels(27, 24, o.opschrift, 5.4, { max: 40 });
    } },
    schoolkaart: { w: 64, h: 42, teken: function (o) {
      return '<rect x="3" y="4" width="58" height="34" rx="4" fill="#DDF7E9"' + LIJN + '/><rect x="3" y="4" width="58" height="8" rx="4" fill="#2FBF71"' + LIJN + '/>' + regel(32, 10.2, 'SCHOOLKAART', 4.4, { kleur: '#fff', max: 48 }) +
        '<rect x="7" y="15" width="16" height="19" rx="2" fill="#fff"' + LIJN + '/><circle cx="15" cy="22" r="3.6" fill="#B79BFF"/><path d="M9 33q6-9 12 0z" fill="#B79BFF"/>' + regels(42, 25, o.opschrift, 5.2, { max: 32 });
    } },
    koptelefoon: { w: 44, h: 46, teken: function () {
      return '<path d="M8 28V22a14 14 0 0 1 28 0v6" fill="none" stroke="' + INKT + '" stroke-width="4.4" stroke-linecap="round"/><path d="M8 28V22a14 14 0 0 1 28 0v6" fill="none" stroke="#B79BFF" stroke-width="2.2" stroke-linecap="round"/>' +
        '<rect x="3" y="24" width="10" height="17" rx="4" fill="#B79BFF"' + LIJN + '/><rect x="31" y="24" width="10" height="17" rx="4" fill="#B79BFF"' + LIJN + '/>';
    } },
    printer: { w: 66, h: 48, teken: function () {
      return '<rect x="17" y="3" width="32" height="16" fill="#fff"' + LIJN + '/><rect x="4" y="16" width="58" height="22" rx="4" fill="#C8D0E4"' + LIJN + '/>' +
        '<rect x="14" y="30" width="38" height="15" fill="#fff"' + LIJN + '/><path d="M19 36h28M19 40h20" stroke="#8E97AB" stroke-width="1.4"/><circle cx="54" cy="23" r="2" fill="#2FBF71"/>';
    } },
    huisnummer: { w: 30, h: 22, teken: function (o) {
      return '<rect x="2" y="2" width="26" height="18" rx="3" fill="#163A69"' + LIJN + '/>' + regels(15, 11, o.opschrift, 10, { kleur: '#fff', max: 22 });
    } },
    straatbord: { w: 74, h: 78, teken: function (o) {
      return '<rect x="34" y="18" width="5" height="58" fill="#8E97AB"' + LIJN + '/><rect x="2" y="3" width="70" height="20" rx="3" fill="#1F4E8C"' + LIJN + '/>' +
        '<rect x="5" y="6" width="64" height="14" rx="1.5" fill="none" stroke="#fff" stroke-width="1"/>' + regels(37, 13, o.opschrift, 7.6, { kleur: '#fff', max: 60 });
    } },
    hond: { w: 60, h: 48, teken: function () {
      return '<path d="M12 22q-9-3-8-12" fill="none" stroke="#C98B4E" stroke-width="5" stroke-linecap="round"/><rect x="12" y="34" width="6" height="12" rx="3" fill="#C98B4E"' + LIJN + '/><rect x="32" y="34" width="6" height="12" rx="3" fill="#C98B4E"' + LIJN + '/>' +
        '<rect x="9" y="18" width="34" height="20" rx="10" fill="#C98B4E"' + LIJN + '/><circle cx="44" cy="16" r="11" fill="#C98B4E"' + LIJN + '/>' +
        '<path d="M36 8l-3-7 8 3zM51 7l5-6 1 9z" fill="#8A5A2B"' + LIJN + '/><ellipse cx="50" cy="20" rx="6" ry="4.5" fill="#F1D9B8"/>' +
        '<circle cx="41" cy="13" r="1.6" fill="' + INKT + '"/><circle cx="48" cy="13" r="1.6" fill="' + INKT + '"/><ellipse cx="53" cy="18.5" rx="2.2" ry="1.7" fill="' + INKT + '"/>';
    } },
    boom: { w: 66, h: 98, teken: function () {
      return '<path d="M28 56h10l2 40H26z" fill="#9B6B3D"' + LIJN + '/><circle cx="20" cy="42" r="16" fill="#3FBF7F"' + LIJN + '/><circle cx="46" cy="42" r="16" fill="#3FBF7F"' + LIJN + '/>' +
        '<circle cx="33" cy="24" r="20" fill="#5CD694"' + LIJN + '/><circle cx="33" cy="46" r="15" fill="#3FBF7F"/>';
    } },
    fiets: { w: 86, h: 56, teken: function () {
      return '<circle cx="17" cy="38" r="14" fill="none" stroke="' + INKT + '" stroke-width="3.4"/><circle cx="69" cy="38" r="14" fill="none" stroke="' + INKT + '" stroke-width="3.4"/>' +
        '<path d="M17 38l14-22h26l12 22M31 16l12 22h-26M57 16L43 38M57 16l-2-8h-7M27 12h9" fill="none" stroke="#FF7DB8" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="43" cy="38" r="3.4" fill="' + INKT + '"/>';
    } },
    naambord: { w: 116, h: 26, teken: function (o) {
      return '<rect x="2" y="2" width="112" height="22" rx="4" fill="#163A69"' + LIJN + '/>' + regels(58, 13, o.opschrift, 9, { kleur: '#fff', max: 100 });
    } },
    wolk: { w: 66, h: 32, teken: function () {
      return '<path d="M16 28a11 11 0 0 1 2-21 14 14 0 0 1 26-2 11 11 0 0 1 8 23z" fill="#fff"' + LIJN + '/>';
    } },
    boekentas: { w: 52, h: 60, teken: function (o) {
      return '<path d="M18 8a8 8 0 0 1 16 0" fill="none" stroke="' + INKT + '" stroke-width="3.6" stroke-linecap="round"/><rect x="6" y="8" width="40" height="48" rx="10" fill="#FF7DB8"' + LIJN + '/>' +
        '<rect x="11" y="36" width="30" height="15" rx="4" fill="#E0559A"' + LIJN + '/><rect x="8" y="13" width="36" height="19" rx="2" fill="#fff"' + LIJN + '/>' + regels(26, 22.500, o.opschrift, 7, { max: 32 });
    } },
    jas: { w: 56, h: 64, teken: function (o) {
      return '<path d="M20 4h16l14 10 4 28-9 2-3-16v30H14V28l-3 16-9-2 4-28z" fill="#3EE6FF"' + LIJN + '/><path d="M20 4l8 10 8-10" fill="none"' + LIJN + '/><path d="M28 14v48" stroke="' + INKT + '" stroke-width="1.4"/>' +
        '<circle cx="40" cy="27" r="10" fill="#fff"' + LIJN + '/>' + regels(40, 27, o.opschrift, 8, { max: 16 });
    } },
    locatie: { w: 104, h: 24, teken: function (o) {
      return '<rect x="2" y="2" width="100" height="20" rx="10" fill="#fff"' + LIJN + '/><path d="M14 5.5a5.5 5.5 0 0 1 5.5 5.5c0 4-5.500 8.500-5.500 8.500S8.500 15 8.500 11A5.500 5.500 0 0 1 14 5.500z" fill="#FF5A7A"' + LIJN + '/><circle cx="14" cy="11" r="1.8" fill="#fff"/>' +
        regels(59, 12, o.opschrift, 7.4, { max: 74 });
    } },
    bloemen: { w: 56, h: 38, teken: function () {
      var uit = '<path d="M12 36V20M28 36V16M44 36V20" stroke="#2FA86A" stroke-width="2.6" stroke-linecap="round"/>';
      [[12, 14, '#FF7DB8'], [28, 10, '#FFD24D'], [44, 14, '#B79BFF']].forEach(function (b) {
        uit += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="7" fill="' + b[2] + '"' + LIJN + '/><circle cx="' + b[0] + '" cy="' + b[1] + '" r="2.6" fill="#fff"/>';
      });
      return uit;
    } }
  };

  /* ------------------------------------------------------------------ */
  /* Achtergronden (tekenvlak 160 x 100)                                 */
  /* ------------------------------------------------------------------ */
  var DUN = ' stroke="' + INKT + '" stroke-width=".7" stroke-linejoin="round"';
  var ACHTERGRONDEN = {
    kamer: function () {
      return '<rect width="160" height="100" fill="#E7E0FA"/><rect y="70" width="160" height="30" fill="#DDBE92"/><rect y="68.500" width="160" height="2.500" fill="#B79A6E"/>' +
        '<path d="M0 80h160M0 90h160M30 70v10M90 70v10M60 80v10M130 80v10M20 90v10M100 90v10" stroke="#C9A77C" stroke-width=".6"/>' +
        '<rect x="106" y="8" width="42" height="34" rx="1.5" fill="#BFE6FF"' + DUN + '/><path d="M127 8v34M106 25h42" stroke="#fff" stroke-width="1.6"/><circle cx="138" cy="16" r="4" fill="#FFE26B"/>' +
        '<path d="M103 6h8v38q-6-2-8-8zM151 6h-8v38q6-2 8-8z" fill="#FF9EC4"' + DUN + '/><rect x="101" y="5" width="52" height="2.400" rx="1" fill="#8A5A2B"/>' +
        '<rect x="8" y="24" width="50" height="2.600" rx="1" fill="#B0764A"' + DUN + '/><path d="M12 26.600v4M54 26.600v4" stroke="#8A5A2B" stroke-width="1.2"/>' +
        '<ellipse cx="74" cy="91" rx="34" ry="6.500" fill="#F7A8C4" opacity=".8"/>' +
        '<rect x="5" y="57" width="82" height="4.500" rx="1.5" fill="#B0764A"' + DUN + '/><rect x="9" y="61.500" width="3.500" height="27" fill="#8A5A2B"/><rect x="79.500" y="61.500" width="3.500" height="27" fill="#8A5A2B"/>' +
        '<rect x="13" y="61.500" width="21" height="11" fill="#C98B5A"' + DUN + '/><circle cx="23.500" cy="67" r="1.200" fill="#8A5A2B"/>' +
        '<rect x="98" y="58" width="5" height="30" rx="1.5" fill="#8A5A2B"/><rect x="100" y="68" width="58" height="16" rx="3" fill="#8FD3C8"' + DUN + '/>' +
        '<rect x="103" y="62" width="18" height="9" rx="4" fill="#fff"' + DUN + '/><rect x="124" y="66" width="34" height="18" rx="3" fill="#6FBFB2"' + DUN + '/><rect x="104" y="84" width="3" height="6" fill="#8A5A2B"/><rect x="152" y="84" width="3" height="6" fill="#8A5A2B"/>';
    },
    computerklas: function () {
      return '<rect width="160" height="100" fill="#DDF1EA"/><rect y="76" width="160" height="24" fill="#C9D2E3"/><rect y="74.500" width="160" height="2" fill="#9AA6BF"/>' +
        '<path d="M0 88h160M40 76v12M120 76v12M80 88v12" stroke="#B5C0D6" stroke-width=".6"/>' +
        '<rect x="18" y="3" width="64" height="20" rx="1.5" fill="#fff"' + DUN + '/><rect x="18" y="3" width="64" height="20" rx="1.5" fill="none" stroke="#8E97AB" stroke-width="1.6"/>' +
        '<path d="M26 9h30M26 13h22M26 17h34" stroke="#3EE6FF" stroke-width="1.4" stroke-linecap="round"/>' +
        '<circle cx="136" cy="16" r="8" fill="#fff"' + DUN + '/><path d="M136 16v-5M136 16l4 2" stroke="' + INKT + '" stroke-width="1.2" stroke-linecap="round"/>' +
        '<rect x="2" y="56" width="126" height="4" rx="1.2" fill="#B0764A"' + DUN + '/><rect x="4" y="60" width="122" height="17" fill="#C98B5A"' + DUN + '/><path d="M35 60v17M66 60v17M97 60v17" stroke="#B0764A" stroke-width=".8"/>' +
        '<rect x="134" y="62" width="24" height="26" rx="1.5" fill="#B0764A"' + DUN + '/><path d="M134 75h24" stroke="#8A5A2B" stroke-width=".8"/>' +
        '<rect x="22" y="84" width="44" height="3.500" rx="1.2" fill="#B0764A"' + DUN + '/><rect x="25" y="87.500" width="3" height="12.500" fill="#8A5A2B"/><rect x="60" y="87.500" width="3" height="12.500" fill="#8A5A2B"/>';
    },
    straat: function () {
      var stenen = '';
      for (var y = 22; y < 76; y += 6) stenen += '<path d="M6 ' + y + 'h82" stroke="#E0A988" stroke-width=".5"/>';
      return '<rect width="160" height="100" fill="#BFE6FF"/><circle cx="146" cy="13" r="8" fill="#FFE26B"/>' +
        '<path d="M0 12 47 -6 94 12v6H0z" fill="#C0564B"' + DUN + '/><rect x="6" y="16" width="82" height="60" fill="#F3C9A5"' + DUN + '/>' + stenen +
        '<rect x="20" y="40" width="21" height="36" rx="1.5" fill="#7A4BC2"' + DUN + '/><circle cx="37" cy="59" r="1.300" fill="#FFD24D"/><rect x="23" y="44" width="15" height="10" rx="1" fill="#B79BFF" opacity=".6"/>' +
        '<rect x="54" y="28" width="26" height="22" rx="1" fill="#DDF3FF"' + DUN + '/><path d="M67 28v22M54 39h26" stroke="#fff" stroke-width="1.4"/><rect x="52" y="50" width="30" height="2.400" fill="#fff"' + DUN + '/>' +
        '<path d="M92 76V62q6-6 12 0 6-7 12 0 6-6 12 0 6-7 12 0 6-6 12 0 6-5 8-2v16z" fill="#3FBF7F"' + DUN + '/>' +
        '<rect y="76" width="160" height="16" fill="#DCE1EA"/><path d="M0 76h160M0 84h160M20 76v8M60 76v8M100 76v8M140 76v8M40 84v8M80 84v8M120 84v8" stroke="#B9C2D3" stroke-width=".6"/>' +
        '<rect y="92" width="160" height="8" fill="#8E97AB"/><path d="M6 96h14M34 96h14M62 96h14M90 96h14M118 96h14M146 96h14" stroke="#fff" stroke-width="1"/>';
    },
    school: function () {
      var ramen = '';
      [18, 40, 104, 126].forEach(function (x) {
        [26, 48].forEach(function (y) { ramen += '<rect x="' + x + '" y="' + y + '" width="16" height="14" rx="1" fill="#DDF3FF"' + DUN + '/><path d="M' + (x + 8) + ' ' + y + 'v14" stroke="#fff" stroke-width="1.2"/>'; });
      });
      return '<rect width="160" height="100" fill="#BFE6FF"/><rect x="8" y="18" width="144" height="58" fill="#F7E2B5"' + DUN + '/><rect x="4" y="14" width="152" height="6" rx="1.5" fill="#C0564B"' + DUN + '/>' + ramen +
        '<rect x="66" y="44" width="28" height="32" rx="1.5" fill="#2FA86A"' + DUN + '/><path d="M80 44v32" stroke="' + INKT + '" stroke-width=".7"/><circle cx="77" cy="61" r="1.200" fill="#FFD24D"/><circle cx="83" cy="61" r="1.200" fill="#FFD24D"/>' +
        '<rect x="62" y="76" width="36" height="3" fill="#C9D2E3"' + DUN + '/>' +
        '<rect y="76" width="160" height="24" fill="#D3DAE6"/><path d="M0 84h160M0 92h160M24 76v8M72 84v8M120 76v8M48 92v8M100 92v8M144 84v8" stroke="#B5C0D6" stroke-width=".6"/>' +
        '<path d="M100 68h34M104 60v16M130 60v16" stroke="#8E97AB" stroke-width="1.6" stroke-linecap="round"/>';
    }
  };

  function tekenProp(ond) {
    var p = PROPS[ond.prop];
    if (!p) return '';
    return '<svg viewBox="0 0 ' + p.w + ' ' + p.h + '" aria-hidden="true" focusable="false">' + p.teken(ond) + '</svg>';
  }

  /* ------------------------------------------------------------------ */
  /* Spel                                                                */
  /* ------------------------------------------------------------------ */
  function toon(doel, o, ctx) {
    var merk = o.merk || {};
    var gevondenLabel = merk.gevonden || 'gevaar';
    var veiligLabel = merk.veilig || 'veilig';
    var kader = o.kader || {};
    var zones = [];
    var actief = (o.onderdelen || []).filter(function (x) { return !x.decor; });
    var totaal = actief.filter(function (x) { return x.verdacht; }).length;
    var gevonden = 0;

    var teller = el('p', { klas: 'teller', 'aria-live': 'polite' });
    var fb = el('div', { klas: 'feedback', hidden: true });
    function zetTeller() { teller.textContent = gevonden + ' van ' + totaal + ' gevonden'; }
    zetTeller();

    var bg = ACHTERGRONDEN[o.achtergrond] || ACHTERGRONDEN.kamer;
    var plaat = el('div', { klas: 'plaat plaat-' + (o.achtergrond || 'kamer') });
    plaat.appendChild(el('div', {
      klas: 'plaat-bg', 'aria-hidden': 'true',
      html: '<svg viewBox="0 0 160 100" preserveAspectRatio="none" focusable="false">' + bg() + '</svg>'
    }));

    (o.onderdelen || []).forEach(function (ond) {
      var p = PROPS[ond.prop];
      if (!p) return;
      var stijl = 'left:' + ond.x + '%;top:' + ond.y + '%;width:' + (ond.b || 12) + '%;--verhouding:' + (p.h / p.w).toFixed(3);
      if (ond.decor) {
        plaat.appendChild(el('div', { klas: 'plaat-prop plaat-decor', stijl: stijl, 'aria-hidden': 'true', html: tekenProp(ond) }));
        return;
      }
      var z = el('button', { type: 'button', klas: 'plaat-prop', stijl: stijl, 'aria-label': ond.tekst, 'aria-pressed': 'false', html: tekenProp(ond) });
      z._ond = ond;
      zones.push(z);
      plaat.appendChild(z);
      z.addEventListener('click', function () {
        if (z._klaar) return;
        z._klaar = true;
        z.setAttribute('aria-pressed', 'true');
        if (ond.verdacht) {
          z.classList.add('gevonden');
          z.setAttribute('data-merk', '✓ ' + gevondenLabel);
          z.setAttribute('aria-label', ond.tekst + '. Gevonden: ' + gevondenLabel + '.');
          gevonden++;
          zetTeller();
          if (gevonden === totaal) {
            zones.forEach(function (x) { x.disabled = true; });
            WW.feedback(fb, 'goed', o.goed || 'Alles gevonden, speurder!', o.uitleg);
            ctx.klaar();
          } else {
            WW.feedback(fb, 'goed', 'Gevonden: ' + ond.tekst, ond.waarom || '', { focus: false });
          }
        } else {
          z.classList.add('veilig');
          z.setAttribute('data-merk', veiligLabel);
          z.setAttribute('aria-label', ond.tekst + '. ' + veiligLabel + '.');
          WW.feedback(fb, 'bijna', (o.nietTitel || 'Dit is in orde.') + ' ' + ond.tekst + '.', ond.waarom || 'Zoek verder.', { focus: false });
        }
      });
    });

    var lees = WW.leesKnop(function () { return actief.map(function (x) { return x.tekst; }); }, {
      tekst: 'Lees voor', label: 'Lees alle voorwerpen op de plaat voor',
      bijFragment: function (i) {
        zones.forEach(function (z) { z.classList.remove('wordt-gelezen'); });
        var z = zones.filter(function (x) { return x._ond === actief[i]; })[0];
        if (z) z.classList.add('wordt-gelezen');
      },
      bijEinde: function () { zones.forEach(function (z) { z.classList.remove('wordt-gelezen'); }); }
    });

    var scene = el('div', { klas: 'plaat-venster' }, [
      el('div', { klas: 'plaat-kop' }, [
        el('span', { klas: 'app-icoon', 'aria-hidden': 'true', tekst: kader.icoon || '🔎' }),
        el('span', { klas: 'plaat-titel', tekst: kader.titel || o.titel || 'Zoekplaat' }),
        lees
      ]),
      plaat,
      o.bijschrift ? el('div', { klas: 'met-lees plaat-bijschrift' }, [el('p', { tekst: o.bijschrift }), WW.leesKnop(o.bijschrift, { klas: 'klein' })]) : null
    ]);

    var paneel = el('div', { klas: 'vraag-paneel' }, [
      o.intro ? WW.tekstBlok('p', o.intro, { klas: 'opdracht-intro' }) : null,
      el('div', { klas: 'met-lees vraag' }, [el('h3', { tekst: o.vraag }), WW.leesKnop(o.vraag)]),
      teller,
      el('p', { klas: 'tip-tekst', tekst: o.tip || 'Tik op een voorwerp op de plaat. Je krijgt meteen uitleg.' }),
      fb
    ]);
    doel.appendChild(el('div', { klas: 'opdracht-raster plaat-raster' }, [scene, paneel]));
  }

  WW.spellen.zoekplaat = { toon: toon, props: Object.keys(PROPS), achtergronden: Object.keys(ACHTERGRONDEN) };
})();
