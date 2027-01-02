// Rekenopgaven: zelfde leerjaren, bewerkingen, getalgroottes en rekenregels als in Blikschade.
(function (BB) {
  'use strict';
  // plus en min tot, per stap van, tafels tot, andere factor van, tot, per stap van, ook delen, omschrijving
  const LEERJAREN = [
    [20, 1, 0, 0, 0, 1, false, 'plus en min tot 20'],
    [100, 1, 10, 1, 10, 1, false, 'plus en min tot 100, maaltafels'],
    [1000, 10, 10, 1, 10, 1, true, 'maal- en deeltafels, plus en min met tientallen tot 1000'],
    [10000, 100, 10, 10, 100, 10, true, 'maal en delen met tientallen, plus en min met honderdtallen tot 10 000'],
    [1000, 1, 10, 11, 99, 1, true, 'maal en delen tot 99, plus en min tot 1000'],
    [10000, 10, 12, 11, 199, 1, true, 'maal en delen tot 199, plus en min met tientallen tot 10 000']
  ];
  const BEWERKINGEN = { '+': 'plus', '−': 'min', '×': 'maal', ':': 'gedeeld door' };
  const GROOTTES = [0, 10, 20, 100, 1000, 10000, 100000, 1000000];   // 0 = zoals het leerjaar

  const getal = n => n >= 10000 ? n.toLocaleString('nl-BE') : String(n);

  function standaard(jaar) {
    const [, , tafels, , , , delen] = LEERJAREN[jaar - 1];
    return Object.keys(BEWERKINGEN).slice(0, delen ? 4 : tafels ? 3 : 2);
  }

  // keuze: { jaar, ops, tot }; geeft { q, a, opties, goed } met goed = plaats van het juiste antwoord
  function maak({ jaar, ops, tot }, toeval = Math.random) {
    const R = (a, b) => a + Math.floor(toeval() * (b - a + 1));
    let [plusTot, plusStap, tafels, van, naar, stap] = LEERJAREN[jaar - 1];
    if (!tafels) { tafels = 5; van = 1; naar = 5; }      // leerjaar 1 met maal of delen: tafels tot 5
    const op = ops[R(0, ops.length - 1)];
    let klein = R(2, tafels), factor = stap * R(van / stap, naar / stap);
    if (tot) {                                           // grote getallen blijven rond, zodat je uit het hoofd rekent
      plusTot = tot;
      plusStap = stap = tot <= 1000 ? 1 : tot / 1000;
      klein = R(2, Math.min(10, tot / 2));
      factor = stap * R(Math.ceil(2 / stap), Math.max(2, Math.floor(tot / klein / stap)));
    }
    const delen = plusTot / plusStap;
    let a, b, uit;
    if (op === '×') { a = klein; b = factor; uit = a * b; }
    else if (op === ':') { b = klein; uit = factor; a = b * uit; }
    else {
      stap = plusStap;
      if (op === '+') { a = R(1, delen - 1); b = R(1, delen - a); uit = a + b; }
      else { a = R(2, delen); b = R(1, a - 1); uit = a - b; }
      a *= stap; b *= stap; uit *= stap;
    }
    const goed = R(0, 3), opties = [];
    for (let i = 0; i < 4; i++) {
      let o = uit;
      while (i !== goed && (o === uit || o < 0 || opties.includes(o))) o = uit + stap * R(-10, 10);
      opties.push(o);
    }
    return { q: `${getal(a)} ${op} ${getal(b)}`, a: uit, opties, goed };
  }

  // Geeft een functie die telkens een nieuwe som maakt en de laatste acht liefst niet herhaalt.
  // laatste: gedeeld door de spelers, want de som van net ervoor komt nooit terug (maal tot 10 heeft maar 8 sommen)
  function reeks(keuze, toeval, laatste = {}) {
    const net = [];
    return () => {
      let s, poging = 0;
      do s = maak(keuze, toeval); while (s.q === laatste.q || net.includes(s.q) && poging++ < 60);
      net.push(laatste.q = s.q);
      if (net.length > 8) net.shift();
      return s;
    };
  }

  BB.sommen = { LEERJAREN, BEWERKINGEN, GROOTTES, getal, standaard, maak, reeks };
})(globalThis.BB = globalThis.BB || {});
