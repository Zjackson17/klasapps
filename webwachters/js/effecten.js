/*
  Webwachters: geluid en effecten
  Geluidjes maakt de browser zelf met de Web Audio API. Er zijn geen geluidsbestanden.
  Effecten: vonkjes bij een juist antwoord, confetti bij een badge en een juichbericht van Ollie.
  Wie op zijn toestel minder beweging instelde, krijgt geen vonkjes en geen confetti.
*/
(function () {
  'use strict';
  var WW = window.WW;
  var el = WW.el;

  /* ------------------------------------------------------------------ */
  /* Geluid                                                              */
  /* ------------------------------------------------------------------ */
  var audio = null;

  function context() {
    if (!audio) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { audio = new AC(); } catch (e) { return null; }
    }
    /* 'suspended', of op een iPad 'interrupted' na de slaapstand */
    if (audio.state !== 'running') { try { audio.resume(); } catch (e) { /* negeer */ } }
    return audio;
  }

  /* Eén toon: frequentie in hertz, start en duur in seconden. */
  function toon(freq, start, duur, vorm, volume, naar) {
    var ac = context();
    if (!ac) return;
    try {
      var osc = ac.createOscillator();
      var gain = ac.createGain();
      var t = ac.currentTime + start;
      osc.type = vorm || 'sine';
      osc.frequency.setValueAtTime(freq, t);
      if (naar) osc.frequency.exponentialRampToValueAtTime(naar, t + duur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(volume || 0.08, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t);
      osc.stop(t + duur + 0.03);
    } catch (e) { /* geluid is een extraatje */ }
  }

  var GELUIDEN = {
    tik: function () { toon(620, 0, 0.06, 'sine', 0.04); },
    goed: function () { toon(659, 0, 0.11, 'triangle', 0.09); toon(880, 0.09, 0.16, 'triangle', 0.09); },
    bijna: function () { toon(330, 0, 0.14, 'sine', 0.07); toon(262, 0.12, 0.2, 'sine', 0.07); },
    veeg: function () { toon(380, 0, 0.14, 'sine', 0.05, 900); },
    klaar: function () { [523, 659, 784, 1047].forEach(function (f, i) { toon(f, i * 0.09, 0.2, 'triangle', 0.08); }); },
    ster: function (n) { toon(880 * Math.pow(1.122, (n || 0) * 2), 0, 0.22, 'sine', 0.08); },
    reeks: function () { [784, 988, 1175].forEach(function (f, i) { toon(f, i * 0.07, 0.16, 'triangle', 0.08); }); },
    badge: function () {
      [392, 523, 659, 784].forEach(function (f, i) { toon(f, i * 0.13, 0.22, 'triangle', 0.09); });
      toon(1047, 0.52, 0.6, 'triangle', 0.1);
      toon(784, 0.52, 0.6, 'sine', 0.06);
    }
  };

  WW.geluid = {
    speel: function (naam, extra) {
      if (!WW.instellingen || !WW.instellingen.geluid()) return;
      var g = GELUIDEN[naam];
      if (g) g(extra);
    }
  };

  /* ------------------------------------------------------------------ */
  /* Effecten                                                            */
  /* ------------------------------------------------------------------ */
  var KLEUREN = ['#3EE6FF', '#5CFFB0', '#FFD24D', '#B79BFF', '#FF7DB8'];
  var laatsteTik = { x: 0, y: 0, tijd: 0 };

  document.addEventListener('pointerdown', function (e) {
    laatsteTik = { x: e.clientX, y: e.clientY, tijd: Date.now() };
  }, true);

  function rustig() {
    try { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
    catch (e) { return false; }
  }

  function laag() {
    var l = document.getElementById('fx-laag');
    if (!l) {
      l = el('div', { id: 'fx-laag', klas: 'fx-laag', 'aria-hidden': 'true' });
      document.body.appendChild(l);
    }
    return l;
  }

  function willekeurig(min, max) { return min + Math.random() * (max - min); }

  WW.fx = {
    /* Vonkjes op de plek van de laatste tik, of midden op een element. */
    vonk: function (element) {
      if (rustig()) return;
      var x, y;
      if (Date.now() - laatsteTik.tijd < 1500) { x = laatsteTik.x; y = laatsteTik.y; }
      else if (element && element.getBoundingClientRect) {
        var r = element.getBoundingClientRect();
        x = r.left + Math.min(r.width / 2, 60);
        y = r.top + Math.min(r.height / 2, 40);
      } else return;
      var l = laag();
      for (var i = 0; i < 12; i++) {
        var hoek = (Math.PI * 2 * i) / 12 + willekeurig(-0.25, 0.25);
        var ver = willekeurig(34, 78);
        var v = el('span', {
          klas: 'vonk',
          stijl: 'left:' + x + 'px;top:' + y + 'px;--dx:' + Math.round(Math.cos(hoek) * ver) + 'px;--dy:' + Math.round(Math.sin(hoek) * ver) + 'px;background:' + KLEUREN[i % KLEUREN.length]
        });
        l.appendChild(v);
        (function (deel) { setTimeout(function () { if (deel.parentNode) deel.parentNode.removeChild(deel); }, 800); })(v);
      }
    },

    confetti: function () {
      if (rustig()) return;
      var l = laag();
      for (var i = 0; i < 80; i++) {
        var c = el('span', {
          klas: 'confetti' + (i % 3 === 0 ? ' rond' : ''),
          stijl: 'left:' + willekeurig(0, 100).toFixed(1) + '%;background:' + KLEUREN[i % KLEUREN.length] +
            ';--duur:' + willekeurig(2.2, 3.8).toFixed(2) + 's;--wacht:' + willekeurig(0, 0.9).toFixed(2) + 's;--zwaai:' + Math.round(willekeurig(-90, 90)) + 'px;--draai:' + Math.round(willekeurig(-540, 540)) + 'deg'
        });
        l.appendChild(c);
        (function (deel) { setTimeout(function () { if (deel.parentNode) deel.parentNode.removeChild(deel); }, 5200); })(c);
      }
    },

    /* Ruimt vonkjes en confetti op, bijvoorbeeld bij een nieuw scherm. */
    wis: function () {
      var l = document.getElementById('fx-laag');
      if (l) l.innerHTML = '';
    },

    /* Juichbericht van Ollie, bovenaan in beeld. */
    juich: function (tekst) {
      var oud = document.querySelector('.juich');
      if (oud && oud.parentNode) oud.parentNode.removeChild(oud);
      var m = (WW.config && WW.config.mascotte) || { icoon: '🦉' };
      var j = el('div', { klas: 'juich', role: 'status' }, [
        el('span', { klas: 'juich-icoon', 'aria-hidden': 'true', tekst: m.icoon }),
        el('span', { tekst: tekst })
      ]);
      document.body.appendChild(j);
      setTimeout(function () { j.classList.add('weg'); }, 2200);
      setTimeout(function () { if (j.parentNode) j.parentNode.removeChild(j); }, 2700);
    }
  };
})();
