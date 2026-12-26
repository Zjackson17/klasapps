// Alle vormen: terreinhuid, decor, robots en gadgets. Tekent alleen, beslist niets.
(function (BB) {
  'use strict';
  const { b: WB, h: WH, water: WATER } = BB.WERELD;
  const TAU = Math.PI * 2;

  // Oudere borden en iPads kennen roundRect niet: dan zijn de hoeken recht, maar het spel start wel.
  const C2D = CanvasRenderingContext2D.prototype;
  if (!C2D.roundRect) C2D.roundRect = function (x, y, b, h) { this.rect(x, y, b, h); };

  // Vast toevalspatroon: een arena ziet er bij elke start hetzelfde uit.
  function toeval(zaad) {
    let s = zaad;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function doek(b, h) {
    const d = document.createElement('canvas');
    d.width = b; d.height = h;
    return d;
  }

  function pad(c, punten) {
    c.beginPath();
    punten.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.closePath();
  }

  function verloop(c, y0, y1, ...kleuren) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    kleuren.forEach((k, i) => g.addColorStop(i / (kleuren.length - 1), k));
    return g;
  }

  // Uiterste maten van een stuk; gespiegelde punten staan in omgekeerde volgorde.
  function omtrek(s) {
    const punten = BB.hoekpunten(s), xs = punten.map(p => p[0]), ys = punten.map(p => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  }

  function cirkel(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); }

  // ---------- terreinhuid ----------

  const LAK = ['#a9532f', '#4f6a5c', '#8c7a3e', '#6e3a2c', '#5b6468'];

  function roest(c, rnd, x, y, b, h, n) {
    for (let i = 0; i < n; i++) {
      const rx = x + rnd() * b, ry = y + rnd() * h * 0.5, l = 10 + rnd() * h * 0.6, br = 1 + rnd() * 4;
      c.fillStyle = verloop(c, ry, ry + l, `rgba(58,26,14,${0.2 + rnd() * 0.3})`, 'rgba(58,26,14,0)');
      c.fillRect(rx, ry, br, l);
    }
  }

  function klinknagels(c, x0, x1, y, stap) {
    for (let x = x0; x <= x1; x += stap) {
      c.fillStyle = 'rgba(0,0,0,.4)'; cirkel(c, x, y + 0.7, 1.7); c.fill();
      c.fillStyle = 'rgba(255,214,170,.35)'; cirkel(c, x - 0.3, y - 0.2, 1); c.fill();
    }
  }

  const HUID = {
    ponton(c, s, rnd) { romp(c, s, rnd, ['#6d4331', '#4a2e25', '#2a2020'], true); },
    schip(c, s, rnd) {
      romp(c, s, rnd, ['#4e5d55', '#37443f', '#1f2826'], false);
      const [x0, y0, x1] = omtrek(s);
      for (let x = x0 + 26; x < x1 - 14; x += 30) {
        c.fillStyle = '#15110f'; cirkel(c, x, y0 + 34, 7); c.fill();
        c.strokeStyle = '#a07a4c'; c.lineWidth = 2; c.stroke();
        c.fillStyle = 'rgba(240,183,119,.35)'; cirkel(c, x - 2, y0 + 32, 2.5); c.fill();
      }
    },
    container(c, s, rnd) {
      const { x, y, b, h } = s;
      c.fillStyle = LAK[(s.tint || 0) % LAK.length]; c.fillRect(x, y, b, h);
      for (let i = x + 6; i < x + b - 6; i += 7) {
        c.fillStyle = 'rgba(0,0,0,.24)'; c.fillRect(i, y + 6, 3, h - 11);
        c.fillStyle = 'rgba(255,226,190,.13)'; c.fillRect(i + 3, y + 6, 1.2, h - 11);
      }
      c.fillStyle = 'rgba(20,14,10,.34)'; c.fillRect(x + b / 2 - 25, y + 17, 50, 17);
      c.fillStyle = 'rgba(245,226,196,.72)';
      c.font = '700 13px Bahnschrift, "Arial Narrow", sans-serif'; c.textAlign = 'center';
      c.fillText('SH-' + (10 + Math.floor(rnd() * 89)), x + b / 2, y + 30);
      roest(c, rnd, x, y, b, h, 12);
      kader(c, x, y, b, h, 4);
      c.fillStyle = '#231712';
      for (const [hx, hy] of [[x, y], [x + b - 8, y], [x, y + h - 6], [x + b - 8, y + h - 6]]) c.fillRect(hx, hy, 8, 6);
    },
    krat(c, s, rnd) {
      const { x, y, b, h } = s;
      c.fillStyle = verloop(c, y, y + h, '#8a6a43', '#57402b'); c.fillRect(x, y, b, h);
      c.strokeStyle = 'rgba(28,17,11,.65)'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + b, y + h); c.moveTo(x + b, y); c.lineTo(x, y + h); c.stroke();
      c.strokeStyle = 'rgba(214,160,99,.45)'; c.lineWidth = 1.5; c.stroke();
      roest(c, rnd, x, y, b, h, 5);
      kader(c, x, y, b, h, 4);
    },
    steiger(c, s, rnd) {
      const { x, y, b, h } = s;
      c.fillStyle = '#3b2a22'; c.fillRect(x, y, b, h);
      c.strokeStyle = '#9b5a37'; c.lineWidth = 1.6; c.beginPath();
      for (let i = x; i < x + b; i += h) { c.moveTo(i, y + h); c.lineTo(i + h / 2, y + 2); c.lineTo(i + h, y + h); }
      c.stroke();
      c.fillStyle = '#c0804c'; c.fillRect(x, y, b, 3);
      c.fillStyle = '#6b3f29'; c.fillRect(x, y + h - 2, b, 2);
      for (const k of [x, x + b - 24]) strepen(c, k, y, 24, h);
      klinknagels(c, x + 30, x + b - 30, y + 1.6, 22);
    },
    opbouw(c, s) {
      const { x, y, b, h } = s;
      c.fillStyle = verloop(c, y, y + h, '#cdb692', '#8d7354'); c.fillRect(x, y, b, h);
      c.fillStyle = '#16201f'; c.fillRect(x + 7, y + 12, b - 14, 15);
      c.fillStyle = 'rgba(240,183,119,.5)'; pad(c, [[x + 14, y + 12], [x + 24, y + 12], [x + 16, y + 27], [x + 7, y + 27]]); c.fill();
      c.fillStyle = '#cdb692'; for (let i = 1; i < 4; i++) c.fillRect(x + 7 + i * (b - 14) / 4 - 1.5, y + 12, 3, 15);
      c.fillStyle = '#8f3d24'; c.fillRect(x, y + 36, b, 5);
      kader(c, x, y, b, h, 3);
    },
    schroot(c, s, rnd) {
      const [x0, y0, x1, y1] = omtrek(s);
      c.save(); pad(c, s.punten); c.fillStyle = '#3a2820'; c.fill(); c.clip();
      const tinten = ['#8a4a2d', '#5c6a5f', '#6f6157', '#a4683c', '#41352f', '#7a7469'];
      for (let i = 0; i < 90; i++) {
        c.save();
        c.translate(x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0)); c.rotate(rnd() * TAU);
        c.fillStyle = tinten[Math.floor(rnd() * tinten.length)];
        c.strokeStyle = 'rgba(15,9,7,.6)'; c.lineWidth = 1.2;
        const m = 5 + rnd() * 9;
        if (i % 4 === 0) { cirkel(c, 0, 0, m * 0.7); c.fill(); c.stroke(); c.fillStyle = '#1f1613'; cirkel(c, 0, 0, m * 0.28); c.fill(); }
        else { c.fillRect(-m, -m * 0.3, m * 2, m * 0.6); c.strokeRect(-m, -m * 0.3, m * 2, m * 0.6); }
        c.restore();
      }
      c.restore();
      c.strokeStyle = '#a4683c'; c.lineWidth = 2; pad(c, s.punten); c.stroke();
    }
  };

  // Metselwerk in elke steensoort: lagen in verband, met optionele ramen en torenklok.
  const metsel = (kleuren, bb, bh, voeg) => (c, s, rnd) => {
    const punten = BB.hoekpunten(s), [x0, y0, x1, y1] = omtrek(s);
    c.save(); pad(c, punten); c.clip();
    c.fillStyle = voeg; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let y = y0, rij = 0; y < y1; y += bh, rij++)
      for (let x = x0 - (rij % 2) * bb / 2; x < x1; x += bb) {
        c.fillStyle = kleuren[Math.floor(rnd() * kleuren.length)]; c.fillRect(x, y, bb - 1, bh - 1);
        c.fillStyle = 'rgba(255,232,200,.14)'; c.fillRect(x, y, bb - 1, 1);
      }
    c.fillStyle = verloop(c, y0, y1, 'rgba(255,190,120,.16)', 'rgba(20,8,6,.42)'); c.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (const [x, y, b, h] of s.ramen || []) {
      c.fillStyle = '#d9c39c'; c.beginPath(); c.roundRect(x - 3, y - 3, b + 6, h + 6, [b / 2, b / 2, 0, 0]); c.fill();
      c.fillStyle = verloop(c, y, y + h, '#3a2a22', '#e39a4c'); c.beginPath(); c.roundRect(x, y, b, h, [b / 2, b / 2, 0, 0]); c.fill();
      c.fillStyle = '#2a1c16'; c.fillRect(x + b / 2 - 1, y, 2, h); c.fillRect(x, y + h * 0.55, b, 2);
    }
    if (s.klok) {
      const [x, y, r] = s.klok;
      c.fillStyle = '#2a1c16'; cirkel(c, x, y, r); c.fill();
      c.strokeStyle = '#e0b04f'; c.lineWidth = 3; cirkel(c, x, y, r - 3); c.stroke();
      c.lineWidth = 2; c.beginPath();
      for (let i = 0; i < 12; i++) { const a = i * TAU / 12; c.moveTo(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62); c.lineTo(x + Math.cos(a) * r * 0.76, y + Math.sin(a) * r * 0.76); }
      c.moveTo(x, y - r * 0.55); c.lineTo(x, y); c.lineTo(x + r * 0.36, y + r * 0.2); c.stroke();
    }
    c.restore();
    c.strokeStyle = 'rgba(255,226,184,.5)'; c.lineWidth = 2; pad(c, punten); c.stroke();
  };
  Object.assign(HUID, {
    natuursteen: metsel(['#8b7c6b', '#7d7062', '#95866f', '#84745f'], 26, 14, '#4d4238'),
    baksteen: metsel(['#9c4a30', '#8b3f2a', '#a95639', '#7d3826'], 13, 7, '#5f4236'),
    zandsteen: metsel(['#d0a463', '#c2955a', '#dbb274', '#b98a50'], 30, 15, '#87602f'),
    gevel: metsel(['#cbb48c', '#c1a981', '#d3bd97'], 38, 16, '#9a8362'),
    zink: metsel(['#5d6c72', '#566469', '#66767b'], 12, 60, '#3c474c'),
    zand(c, s, rnd) {
      const [x0, y0, x1, y1] = omtrek(s);
      c.save(); pad(c, s.punten); c.clip();
      c.fillStyle = verloop(c, y0, y1, '#dcb272', '#a87641', '#5b3d26'); c.fillRect(x0, y0, x1 - x0, y1 - y0);
      c.lineWidth = 2;
      for (let y = y0 + 10; y < y1; y += 13) {
        c.strokeStyle = `rgba(80,46,22,${0.12 + rnd() * 0.16})`; c.beginPath();
        const f = rnd() * 9;
        for (let x = x0; x <= x1; x += 14) c.lineTo(x, y + Math.sin(x * 0.03 + f) * 4);
        c.stroke();
      }
      c.fillStyle = '#f0cb8d'; c.fillRect(x0, y0, x1 - x0, 4);
      c.restore();
    },
    ijzer(c, s) {
      const [x0, y0, x1, y1] = omtrek(s), h = y1 - y0;
      c.save(); pad(c, s.punten); c.clip();
      c.fillStyle = '#4b2e22'; c.fillRect(x0, y0, x1 - x0, h);
      c.strokeStyle = '#a9693f'; c.lineWidth = 2.2; c.beginPath();
      for (let x = x0 - h; x < x1; x += 15) { c.moveTo(x, y1); c.lineTo(x + h, y0); c.moveTo(x, y0); c.lineTo(x + h, y1); }
      c.stroke();
      c.strokeStyle = '#7b4a30'; c.lineWidth = 3; c.beginPath();
      for (let y = y0 + 20; y < y1; y += 42) { c.moveTo(x0, y); c.lineTo(x1, y); }
      c.stroke(); c.restore();
      c.strokeStyle = '#c98a55'; c.lineWidth = 4; pad(c, s.punten); c.stroke();
    }
  });

  function kader(c, x, y, b, h, d) {
    c.fillStyle = 'rgba(255,221,180,.34)'; c.fillRect(x, y, b, d * 0.6);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x, y + h - d, b, d); c.fillRect(x + b - d * 0.7, y, d * 0.7, h);
    c.fillStyle = 'rgba(255,221,180,.14)'; c.fillRect(x, y, d * 0.7, h);
  }

  function strepen(c, x, y, b, h) {
    c.save(); c.beginPath(); c.rect(x, y, b, h); c.clip();
    c.fillStyle = '#211a16'; c.fillRect(x, y, b, h);
    c.fillStyle = '#d9a441';
    for (let i = -h; i < b; i += 10) { pad(c, [[x + i, y + h], [x + i + 5, y + h], [x + i + 5 + h, y], [x + i + h, y]]); c.fill(); }
    c.restore();
  }

  function romp(c, s, rnd, kleuren, banden) {
    const [x0, y0, x1, y1] = omtrek(s);
    c.save(); pad(c, s.punten); c.clip();
    c.fillStyle = verloop(c, y0, y1, ...kleuren); c.fillRect(x0, y0, x1 - x0, y1 - y0);
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 1.5;
    for (let y = y0 + 14, rij = 0; y < y1; y += 34, rij++) {
      c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
      for (let x = x0 + (rij % 2 ? 46 : 0); x < x1; x += 92) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 34); c.stroke(); }
      klinknagels(c, x0 + 8, x1, y + 4, 23);
    }
    roest(c, rnd, x0, y0, x1 - x0, y1 - y0, (x1 - x0) / 9);
    c.fillStyle = 'rgba(134,48,28,.6)'; c.fillRect(x0, WATER - 26, x1 - x0, y1);
    c.fillStyle = 'rgba(235,205,164,.4)'; c.fillRect(x0, WATER - 29, x1 - x0, 3);
    c.fillStyle = '#b9764a'; c.fillRect(x0, y0, x1 - x0, 4);
    c.fillStyle = '#33211a'; c.fillRect(x0, y0 + 4, x1 - x0, 5);
    if (banden) for (let x = x0 + 60; x < x1 - 30; x += 150) {
      c.strokeStyle = '#17120f'; c.lineWidth = 8; cirkel(c, x, y0 + 42, 13); c.stroke();
      c.strokeStyle = 'rgba(255,220,180,.14)'; c.lineWidth = 1.5; cirkel(c, x - 1, y0 + 41, 16); c.stroke();
    }
    c.restore();
  }

  // Terreinbeeld op dubbele resolutie. De zichtbare vorm komt volledig uit het botsingsraster.
  const S = 2;
  class Terreinbeeld {
    constructor(arena, terrein) {
      this.terrein = terrein;
      this.doek = doek(WB * S, WH * S);
      this.c = this.doek.getContext('2d', { willReadFrequently: true });
      this.c.scale(S, S);
      const rnd = toeval(17);
      for (const s of arena.stukken) HUID[s.soort](this.c, s, rnd);
      this.masker(0, 0, WB, WH);
    }

    werkBij() {
      const c = this.c;
      for (const { x, y, r } of this.terrein.kraters.splice(0)) {
        const g = c.createRadialGradient(x, y, r - 2, x, y, r + 16);
        g.addColorStop(0, 'rgba(12,7,5,.92)'); g.addColorStop(0.35, 'rgba(24,12,8,.7)'); g.addColorStop(1, 'rgba(24,12,8,0)');
        c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; cirkel(c, x, y, r + 16); c.fill(); c.restore();
        const x0 = Math.max(0, Math.floor(x - r - 2)), y0 = Math.max(0, Math.floor(y - r - 2));
        const x1 = Math.min(WB, Math.ceil(x + r + 2)), y1 = Math.min(WH, Math.ceil(y + r + 2));
        if (x1 > x0 && y1 > y0) this.masker(x0, y0, x1 - x0, y1 - y0);
      }
    }

    // Dekking per beeldpunt = gemiddelde van de vier dichtste rastercellen: rechte kopie met zachte rand.
    masker(x0, y0, b, h) {
      const beeld = this.c.getImageData(x0 * S, y0 * S, b * S, h * S), d = beeld.data, t = this.terrein;
      const cel = t.cellen, tb = t.b, th = t.h;
      for (let j = 0, k = 3; j < h * S; j++) {
        const y = y0 + (j >> 1), yb = Math.min(th - 1, Math.max(0, y + (j & 1 ? 1 : -1)));
        for (let i = 0; i < b * S; i++, k += 4) {
          if (!d[k]) continue;
          const x = x0 + (i >> 1), xb = Math.min(tb - 1, Math.max(0, x + (i & 1 ? 1 : -1)));
          const som = cel[y * tb + x] * 9 + cel[y * tb + xb] * 3 + cel[yb * tb + x] * 3 + cel[yb * tb + xb];
          if (som < 16) d[k] = Math.min(d[k], som * 255 / 16);
        }
      }
      this.c.putImageData(beeld, x0 * S, y0 * S);
    }
  }

  // ---------- achtergrond ----------

  function achterbouw(arena) {
    const d = doek(WB, WH), c = d.getContext('2d');
    for (const { soort, x, y, b, h } of arena.achter) {
      if (soort === 'kabel' || soort === 'muur') { c.fillStyle = soort === 'muur' ? '#2c1b16' : '#4a2c21'; c.fillRect(x, y, b, h); continue; }
      c.strokeStyle = '#4e2f23'; c.lineWidth = 4; c.strokeRect(x, y, b, h);
      c.lineWidth = 2.4; c.beginPath();
      if (soort === 'mast') for (let i = 0; i < h; i += b) { c.moveTo(x, y + i); c.lineTo(x + b, y + Math.min(h, i + b)); c.moveTo(x + b, y + i); c.lineTo(x, y + Math.min(h, i + b)); }
      else for (let i = 0; i < b; i += h) { c.moveTo(x + i, y + h); c.lineTo(x + i + h / 2, y); c.lineTo(x + Math.min(b, i + h), y + h); }
      c.stroke();
    }
    return d;
  }

  // Silhouet van een verre haven: kranen, tanks en schoorstenen.
  function skyline(zaad, kleur, hoogte) {
    const b = 3200, d = doek(b, 460), c = d.getContext('2d'), rnd = toeval(zaad);
    c.fillStyle = c.strokeStyle = kleur;
    c.fillRect(0, 440, b, 20);
    for (let x = 0; x < b;) {
      const keus = rnd(), h = (0.35 + rnd() * 0.65) * hoogte;
      if (keus < 0.3) {          // havenkraan
        c.lineWidth = 7; c.beginPath();
        c.moveTo(x + 10, 450); c.lineTo(x + 28, 450 - h); c.moveTo(x + 70, 450); c.lineTo(x + 48, 450 - h);
        c.moveTo(x - 20, 450 - h * 0.92); c.lineTo(x + 170, 450 - h * 0.98); c.moveTo(x + 38, 450 - h * 1.2); c.lineTo(x + 38, 450 - h);
        c.stroke(); c.lineWidth = 2; c.beginPath();
        c.moveTo(x - 20, 450 - h * 0.92); c.lineTo(x + 38, 450 - h * 1.2); c.lineTo(x + 170, 450 - h * 0.98);
        c.moveTo(x + 140, 450 - h * 0.97); c.lineTo(x + 140, 450 - h * 0.5); c.stroke();
        x += 190;
      } else if (keus < 0.55) {  // tank
        c.fillRect(x, 450 - h * 0.4, 84, h * 0.4); c.beginPath(); c.ellipse(x + 42, 450 - h * 0.4, 42, 12, 0, 0, TAU); c.fill(); x += 104;
      } else if (keus < 0.75) {  // schoorstenen
        c.fillRect(x, 450 - h, 16, h); c.fillRect(x + 28, 450 - h * 0.8, 14, h); c.fillRect(x - 3, 450 - h, 22, 7); x += 70;
      } else {                   // loods
        c.fillRect(x, 450 - h * 0.25, 130, h); pad(c, [[x, 450 - h * 0.25], [x + 30, 450 - h * 0.38], [x + 30, 450 - h * 0.25], [x + 62, 450 - h * 0.38], [x + 62, 450 - h * 0.25], [x + 94, 450 - h * 0.38], [x + 94, 450 - h * 0.25]]); c.fill(); x += 146;
      }
      x += rnd() * 60;
    }
    return d;
  }

  function wolken() {
    const d = doek(2400, 420), c = d.getContext('2d'), rnd = toeval(5);
    for (let i = 0; i < 26; i++) {
      const x = 180 + rnd() * 2040, y = 40 + rnd() * 330, b = 90 + rnd() * 170, licht = rnd() < 0.5;
      c.save(); c.translate(x, y); c.scale(b, 9 + rnd() * 20);
      const g = c.createRadialGradient(0, -0.2, 0, 0, 0, 1);
      g.addColorStop(0, licht ? 'rgba(255,206,150,.34)' : 'rgba(70,32,24,.42)'); g.addColorStop(1, 'rgba(90,40,26,0)');
      c.fillStyle = g; cirkel(c, 0, 0, 1); c.fill(); c.restore();
    }
    return d;
  }

  // ---------- ploegen en gadgets ----------

  BB.PLOEGEN = [
    { kleur: '#f2b13c', donker: '#7a4a12', teken: '▲' },
    { kleur: '#74cbdc', donker: '#1d5566', teken: '●' },
    { kleur: '#93d468', donker: '#2f5f1e', teken: '■' },         // vanaf hier enkel voor ieder voor zich
    { kleur: '#f79ac6', donker: '#7d2a53', teken: '◆' },
    { kleur: '#b7a4ff', donker: '#46348c', teken: '★' },
    { kleur: '#f6f0e2', donker: '#6b6558', teken: '✚' }
  ];
  const ster = Array.from({ length: 10 }, (_, i) => { const a = i * TAU / 10 - TAU / 4, r = i % 2 ? 0.5 : 1.2; return [Math.cos(a) * r, Math.sin(a) * r]; });
  const VORMEN = [[[0, -1], [1, 0.8], [-1, 0.8]], null, [[-0.85, -0.85], [0.85, -0.85], [0.85, 0.85], [-0.85, 0.85]], [[0, -1.15], [1.05, 0], [0, 1.15], [-1.05, 0]], ster,
    [[-0.35, -1], [0.35, -1], [0.35, -0.35], [1, -0.35], [1, 0.35], [0.35, 0.35], [0.35, 1], [-0.35, 1], [-0.35, 0.35], [-1, 0.35], [-1, -0.35], [-0.35, -0.35]]];

  function ploegteken(c, t, x, y, r) {
    c.fillStyle = BB.PLOEGEN[t].kleur;
    if (VORMEN[t]) pad(c, VORMEN[t].map(([a, b]) => [x + a * r, y + b * r]));
    else cirkel(c, x, y, r * 0.9);
    c.fill();
  }

  // Tekent rond (0, 0); r is de straal van het voorwerp.
  function gadget(c, id, r) {
    c.lineWidth = r * 0.22; c.lineJoin = 'round';
    if (id === 'spijkerbol') {
      c.strokeStyle = '#d8cbb4'; c.beginPath();
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8; c.moveTo(0, 0); c.lineTo(Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.35); }
      c.stroke(); c.fillStyle = '#5b6468'; cirkel(c, 0, 0, r * 0.8); c.fill();
      c.fillStyle = 'rgba(255,255,255,.45)'; cirkel(c, -r * 0.25, -r * 0.3, r * 0.22); c.fill();
    } else if (id === 'veerpot') {
      c.fillStyle = '#b6522d'; c.beginPath(); c.roundRect(-r * 0.75, -r * 0.7, r * 1.5, r * 1.4, r * 0.25); c.fill();
      c.fillStyle = '#e8c48c'; c.fillRect(-r * 0.75, -r * 0.2, r * 1.5, r * 0.36);
      c.strokeStyle = '#cfd6d2'; c.beginPath();
      for (const k of [-1, 1]) { c.moveTo(-r * 0.6, k * r * 0.78); c.lineTo(r * 0.6, k * r * 0.95); c.lineTo(-r * 0.6, k * r * 1.12); c.lineTo(r * 0.6, k * r * 1.28); }
      c.stroke();
    } else if (id === 'magneetpuls') {
      c.lineWidth = r * 0.55; c.strokeStyle = '#8f3d55'; c.beginPath(); c.arc(0, r * 0.1, r * 0.65, Math.PI, 0); c.stroke();
      c.beginPath(); c.moveTo(-r * 0.65, r * 0.1); c.lineTo(-r * 0.65, r * 0.6); c.moveTo(r * 0.65, r * 0.1); c.lineTo(r * 0.65, r * 0.6); c.stroke();
      c.strokeStyle = '#e9e2d3'; c.beginPath(); c.moveTo(-r * 0.65, r * 0.6); c.lineTo(-r * 0.65, r); c.moveTo(r * 0.65, r * 0.6); c.lineTo(r * 0.65, r); c.stroke();
    } else if (id === 'knikkerton') {
      c.fillStyle = '#9a6a3a'; c.beginPath(); c.roundRect(-r * 0.8, -r * 0.5, r * 1.6, r * 1.45, r * 0.3); c.fill();
      c.fillStyle = '#d9b06a'; c.fillRect(-r * 0.86, -r * 0.2, r * 1.72, r * 0.2); c.fillRect(-r * 0.86, r * 0.5, r * 1.72, r * 0.2);
      [['#e2574c', -0.5, -0.6], ['#4fa3d9', 0.05, -0.8], ['#8bd05a', 0.55, -0.55]].forEach(([k, x, y]) => { c.fillStyle = k; cirkel(c, x * r, y * r, r * 0.36); c.fill(); });
    } else if (id === 'knikker') {
      c.fillStyle = '#4fa3d9'; cirkel(c, 0, 0, r); c.fill();
      c.strokeStyle = '#ffd65c'; c.lineWidth = r * 0.4; c.beginPath(); c.arc(-r * 0.3, 0, r * 0.65, -0.9, 0.9); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.8)'; cirkel(c, -r * 0.35, -r * 0.4, r * 0.22); c.fill();
    } else if (id === 'boorkever') {   // de boor wijst naar rechts, in de vliegrichting
      c.strokeStyle = '#2b2f33'; c.lineWidth = r * 0.16; c.beginPath();
      for (const x of [-0.6, -0.15, 0.3]) { c.moveTo(x * r, 0); c.lineTo((x - 0.15) * r, r); }
      c.stroke();
      c.fillStyle = '#2f8f7c'; c.beginPath(); c.ellipse(-r * 0.2, 0, r * 0.95, r * 0.68, 0, 0, TAU); c.fill();
      c.strokeStyle = '#175246'; c.beginPath(); c.moveTo(-r * 1.1, -r * 0.05); c.lineTo(r * 0.4, -r * 0.05); c.stroke();
      c.fillStyle = '#d5dbe0'; pad(c, [[r * 0.6, -r * 0.55], [r * 1.65, 0], [r * 0.6, r * 0.55]]); c.fill();
      c.strokeStyle = '#7d878f'; c.beginPath(); c.moveTo(r * 0.85, -r * 0.4); c.lineTo(r * 0.95, r * 0.35); c.moveTo(r * 1.15, -r * 0.25); c.lineTo(r * 1.22, r * 0.2); c.stroke();
    } else if (id === 'pakjesregen') { // signaallamp
      c.fillStyle = '#3d4650'; c.beginPath(); c.roundRect(-r * 0.6, r * 0.25, r * 1.2, r * 0.7, r * 0.15); c.fill();
      c.fillStyle = '#ff5a4a'; c.beginPath(); c.arc(0, r * 0.3, r * 0.55, Math.PI, 0); c.fill();
      c.strokeStyle = '#ffd27a'; c.beginPath();
      for (const a of [-2.5, -2, -1.57, -1.14, -0.64]) { c.moveTo(Math.cos(a) * r * 0.75, r * 0.3 + Math.sin(a) * r * 0.75); c.lineTo(Math.cos(a) * r * 1.25, r * 0.3 + Math.sin(a) * r * 1.25); }
      c.stroke();
    } else if (id === 'pakje') {
      c.fillStyle = '#d99a55'; c.fillRect(-r * 0.85, -r * 0.75, r * 1.7, r * 1.6);
      c.fillStyle = '#d8453a'; c.fillRect(-r * 0.17, -r * 0.75, r * 0.34, r * 1.6); c.fillRect(-r * 0.85, -r * 0.1, r * 1.7, r * 0.3);
      c.strokeStyle = '#d8453a'; c.beginPath(); c.ellipse(-r * 0.32, -r * 0.95, r * 0.32, r * 0.2, 0.4, 0, TAU); c.ellipse(r * 0.32, -r * 0.95, r * 0.32, r * 0.2, -0.4, 0, TAU); c.stroke();
    } else if (id === 'koekenpan') {   // de steel wijst terug naar de hand
      c.strokeStyle = '#7b4a2b'; c.lineWidth = r * 0.36; c.beginPath(); c.moveTo(-r * 1.3, 0); c.lineTo(-r * 0.5, 0); c.stroke();
      c.fillStyle = '#2b3036'; cirkel(c, r * 0.3, 0, r * 0.95); c.fill();
      c.fillStyle = '#59636d'; cirkel(c, r * 0.3, 0, r * 0.72); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; cirkel(c, r * 0.05, -r * 0.28, r * 0.2); c.fill();
    } else if (id === 'stoomketel') {
      c.fillStyle = '#4c565e'; c.fillRect(r * 0.15, -r * 1.3, r * 0.4, r * 0.6);
      c.fillStyle = '#c4452f'; c.beginPath(); c.roundRect(-r * 0.9, -r * 0.8, r * 1.8, r * 1.65, r * 0.6); c.fill();
      c.fillStyle = '#7f2516'; c.fillRect(-r * 0.9, r * 0.35, r * 1.8, r * 0.2);
      c.fillStyle = '#fff6e0'; cirkel(c, 0, -r * 0.18, r * 0.42); c.fill();
      c.strokeStyle = '#1a1d22'; c.lineWidth = r * 0.14; c.beginPath(); c.moveTo(0, -r * 0.18); c.lineTo(r * 0.26, -r * 0.36); c.stroke();
    } else if (id === 'flitspoort') {
      for (const [k, s, a] of [['#7a4fd0', 1, 0], ['#c58bff', 0.68, 2], ['#f3e6ff', 0.36, 4]]) { c.strokeStyle = k; c.lineWidth = r * 0.3; c.beginPath(); c.arc(0, 0, r * s, a, a + 4.7); c.stroke(); }
    } else {
      c.lineWidth = r * 0.32; c.strokeStyle = '#c9d3c6'; c.beginPath();
      c.moveTo(0, -r); c.lineTo(0, r * 0.2);
      c.moveTo(-r * 0.95, r * 0.95); c.lineTo(-r * 0.75, r * 0.2); c.lineTo(r * 0.75, r * 0.2); c.lineTo(r * 0.95, r * 0.95); c.stroke();
      c.fillStyle = '#6c8a63'; c.fillRect(-r * 0.42, -r * 0.45, r * 0.84, r * 0.7);
    }
  }

  // Windzak voor het bedieningspaneel: strekt zich met de sterkte en wijst mee met de vlaag.
  function windzak(c, b, h, wind, tijd) {
    c.clearRect(0, 0, b, h);
    const kant = wind < 0 ? -1 : 1, kracht = Math.abs(wind), n = 5, l = b * 0.085;
    c.save(); c.translate(b / 2 - kant * b * 0.2, 0);
    c.strokeStyle = '#d9c6a4'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, h - 2); c.lineTo(0, 5); c.stroke();
    c.translate(0, 9); c.scale(kant, 1);
    for (let i = 0; i < n; i++) {
      c.rotate((1 - kracht) * (i ? 0.1 : 0.95) + Math.sin(tijd * (3 + kracht * 9) - i) * 0.07 * (0.3 + kracht));
      const d0 = 7 - i * 0.9, d1 = 7 - (i + 1) * 0.9;
      c.fillStyle = i % 2 ? '#e9dcc2' : '#cf5a2c';
      pad(c, [[0, -d0], [l + 0.5, -d1], [l + 0.5, d1], [0, d0]]); c.fill();
      c.translate(l, 0);
    }
    c.restore();
  }

  // Klein overzicht van een arena voor het instelscherm.
  // los: startplaatsen zonder ploegteken, want bij ieder voor zich ligt niet vast wie waar begint.
  function kaartje(c, arena, b, h, los) {
    c.fillStyle = verloop(c, 0, h, '#6b3324', '#e0954f'); c.fillRect(0, 0, b, h);
    const s = b / WB;
    c.save(); c.translate(0, h - 960 * s); c.scale(s, s);
    c.fillStyle = 'rgba(60,30,22,.55)';
    for (const a of arena.achter) c.fillRect(a.x, a.y, Math.max(a.b, 5), a.h);
    for (const st of arena.stukken) { c.fillStyle = st.soort === 'steiger' ? '#f0b777' : '#33211b'; pad(c, BB.hoekpunten(st)); c.fill(); }
    arena.starts.forEach((ploeg, t) => ploeg.forEach(([x, y]) => {
      if (los) { c.fillStyle = '#fff1cf'; cirkel(c, x, y - 26, 19); c.fill(); } else ploegteken(c, t, x, y - 26, 24);
    }));
    c.fillStyle = '#10262b'; c.fillRect(0, WATER, WB, WH);
    c.restore();
  }

  BB.teken = { Terreinbeeld, achterbouw, skyline, wolken, gadget, ploegteken, windzak, kaartje, verloop, cirkel, pad, doek, toeval };
})(globalThis.BB = globalThis.BB || {});
