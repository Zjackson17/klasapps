// Eén raster van vaste en lege cellen: botsingen lezen het, de weergave tekent het.
(function (BB) {
  'use strict';

  class Terrein {
    constructor(arena) {
      this.b = BB.WERELD.b;
      this.h = BB.WERELD.h;
      this.cellen = new Uint8Array(this.b * this.h);
      this.kraters = [];   // nog niet getekende kraters, de weergave haalt ze op
      for (const s of arena.stukken) this.vul(BB.hoekpunten(s));
    }

    vast(x, y) {
      return x >= 0 && y >= 0 && x < this.b && y < this.h && this.cellen[y * this.b + x] === 1;
    }

    // Vult een veelhoek lijn per lijn; een cel telt mee als haar middelpunt binnenin ligt.
    vul(punten) {
      const ys = punten.map(p => p[1]);
      const onder = Math.min(this.h, Math.ceil(Math.max(...ys)));
      for (let y = Math.max(0, Math.floor(Math.min(...ys))); y < onder; y++) {
        const cy = y + 0.5, snij = [];
        punten.forEach(([x1, y1], i) => {
          const [x2, y2] = punten[(i + 1) % punten.length];
          if ((y1 <= cy) !== (y2 <= cy)) snij.push(x1 + (cy - y1) / (y2 - y1) * (x2 - x1));
        });
        snij.sort((a, b) => a - b);
        for (let i = 0; i + 1 < snij.length; i += 2) {
          const van = Math.max(0, Math.ceil(snij[i] - 0.5));
          const tot = Math.min(this.b, Math.ceil(snij[i + 1] - 0.5));
          if (tot > van) this.cellen.fill(1, y * this.b + van, y * this.b + tot);
        }
      }
    }

    krater(mx, my, r) {
      for (let y = Math.max(0, Math.floor(my - r)); y < Math.min(this.h, my + r); y++) {
        const dy = y + 0.5 - my, half = r * r - dy * dy;
        if (half <= 0) continue;
        const dx = Math.sqrt(half);
        const van = Math.max(0, Math.ceil(mx - dx - 0.5));
        const tot = Math.min(this.b, Math.ceil(mx + dx - 0.5));
        if (tot > van) this.cellen.fill(0, y * this.b + van, y * this.b + tot);
      }
      this.kraters.push({ x: mx, y: my, r });
    }
  }

  BB.hoekpunten = s => s.punten ||
    [[s.x, s.y], [s.x + s.b, s.y], [s.x + s.b, s.y + s.h], [s.x, s.y + s.h]];
  BB.Terrein = Terrein;
})(globalThis.BB = globalThis.BB || {});
