// Fysica van robots en projectielen. Kent geen scherm, geen beurten en geen toetsen.
(function (BB) {
  'use strict';
  const DT = 1 / 120;            // vaste tijdstap in seconden
  const ZWAARTE = 600;           // px/s²
  const WINDKRACHT = 140;        // px/s² bij volle vlaag en windgevoeligheid 1
  const HALF = 10, HOOG = 26;    // botsdoos van een robot; (x, y) is het midden van de voeten
  const LOOP = 95, SPRONG = 294, WRIJVING = 700;
  const VEILIG = 430;            // landingssnelheid zonder schade
  const KLIM = 6;                // hoogteverschil dat een robot al lopend overbrugt

  // sin, cos en hypot mogen per browser in het laatste cijfer verschillen; online moeten twee toestellen exact gelijk uitkomen.
  const rond = v => Math.round(v * 1e9) / 1e9;
  const afstand = (x, y) => Math.sqrt(x * x + y * y);

  // wind: hoe sterk de vlaag het projectiel meeneemt (licht = 1, zwaar = bijna 0)
  BB.GADGETS = [
    { id: 'spijkerbol', naam: 'Spijkerbol', uitleg: 'Licht, ontploft bij inslag', voorraad: Infinity,
      straal: 4, wind: 1, snelheid: 1000, krater: 30, bereik: 60, schade: 42, stoot: 280 },
    { id: 'veerpot', naam: 'Veerpot', uitleg: 'Zwaar, stuitert, lont van 3 s', voorraad: 3,
      straal: 6, wind: 0.3, snelheid: 950, lont: 3, krater: 56, bereik: 105, schade: 62, stoot: 420 },
    { id: 'magneetpuls', naam: 'Magneetpuls', uitleg: 'Duwt weg, spaart het terrein', voorraad: 3,
      straal: 5, wind: 0.6, snelheid: 1000, krater: 0, bereik: 150, schade: 0, stoot: 540 },
    { id: 'ankerklem', naam: 'Ankerklem', uitleg: 'Dempt je volgende terugslag', voorraad: 2, zelf: true }
  ];
  const ANKERDEMPING = 0.25;

  class Wereld {
    constructor(arena, meld) {
      this.terrein = new BB.Terrein(arena);
      this.robots = [];
      this.projectielen = [];
      this.wind = 0;             // -1 (volle vlaag naar links) tot 1 (naar rechts)
      this.meld = meld;          // (soort, gegevens) => void
    }

    voegRobotToe(gegevens) {
      const r = { hp: 100, leeft: true, vx: 0, vy: 0, kijk: 1, hoek: 35, anker: false,
        opGrond: true, geduwd: false, springVast: false, ...gegevens };
      this.robots.push(r);
      return r;
    }

    // bediend: de robot die `stuur` volgt; alle andere ondergaan enkel de fysica.
    stap(bediend, stuur) {
      for (const r of this.robots) if (r.leeft) this.stapRobot(r, r === bediend ? stuur : null);
      for (const p of [...this.projectielen]) this.stapProjectiel(p);
    }

    inRust() {
      return !this.projectielen.length &&
        this.robots.every(r => !r.leeft || (r.vx === 0 && r.vy === 0 && this.staat(r)));
    }

    // ---------- robots ----------

    botst(x, y) {
      const x1 = Math.ceil(x + HALF), y1 = Math.ceil(y);
      for (let j = y1 - HOOG; j < y1; j++)
        for (let i = Math.floor(x - HALF); i < x1; i++)
          if (this.terrein.vast(i, j)) return true;
      return false;
    }

    staat(r) {
      const y = Math.ceil(r.y), x1 = Math.ceil(r.x + HALF);
      for (let i = Math.floor(r.x - HALF); i < x1; i++) if (this.terrein.vast(i, y)) return true;
      return false;
    }

    stapRobot(r, stuur) {
      const richting = stuur ? (stuur.rechts ? 1 : 0) - (stuur.links ? 1 : 0) : 0;
      r.opGrond = r.vy >= 0 && this.staat(r);
      if (r.opGrond) {
        r.y = Math.ceil(r.y);
        r.vy = 0;
        if (richting) r.vx = richting * LOOP;
        else r.vx = Math.sign(r.vx) * Math.max(0, Math.abs(r.vx) - WRIJVING * DT);
        if (stuur && stuur.spring && !r.springVast) {
          r.vy = -SPRONG;
          r.opGrond = false;
          this.meld('sprong', { robot: r });
        }
      } else {
        r.vy += ZWAARTE * DT;
        if (richting && !r.geduwd) r.vx = richting * LOOP;
      }
      if (richting) r.kijk = richting;
      if (stuur) r.springVast = stuur.spring;

      this.schuif(r, r.vx * DT);
      this.val(r, r.vy * DT);
      if (r.y > BB.WERELD.water + 16) this.schakelUit(r, 'water');
    }

    // Verplaatst in stappen van hoogstens 1 px, zodat ook een snelle robot nergens doorheen schiet.
    schuif(r, dx) {
      const kant = Math.sign(dx);
      for (let rest = Math.abs(dx); rest > 0; rest -= 1) {
        const nx = r.x + kant * Math.min(1, rest);
        if (!this.botst(nx, r.y)) {
          r.x = nx;
          if (r.opGrond) this.volgHelling(r);
          continue;
        }
        let k = 1;
        while (r.opGrond && k <= KLIM && this.botst(nx, r.y - k)) k++;
        if (!r.opGrond || k > KLIM) {
          r.vx = Math.abs(r.vx) > 160 ? -r.vx * 0.35 : 0;
          return;
        }
        r.x = nx;
        r.y -= k;
      }
    }

    volgHelling(r) {
      const y = r.y;
      for (let k = 0; k <= KLIM; k++) {
        r.y = y + k;
        if (this.staat(r)) return;
      }
      r.y = y;
    }

    val(r, dy) {
      const kant = Math.sign(dy);
      for (let rest = Math.abs(dy); rest > 0; rest -= 1) {
        const ny = r.y + kant * Math.min(1, rest);
        if (!this.botst(r.x, ny)) { r.y = ny; continue; }
        if (kant > 0) { r.y = Math.ceil(ny) - 1; this.land(r); }
        else r.vy = 0;
        return;
      }
    }

    land(r) {
      const v = r.vy;
      if (v > 150) this.meld('landing', { robot: r, kracht: v });
      if (r.geduwd && v > 220) r.vy = -v * 0.22;
      else { r.vy = 0; r.geduwd = false; }
      if (v > VEILIG) this.beschadig(r, Math.round((v - VEILIG) / 7));
    }

    beschadig(r, punten) {
      if (!r.leeft || punten <= 0) return;
      r.hp = Math.max(0, r.hp - punten);
      this.meld('schade', { robot: r, punten });
      if (r.hp === 0) this.schakelUit(r, 'schade');
    }

    schakelUit(r, reden) {
      r.leeft = false;
      r.hp = 0;
      r.anker = false;
      this.meld('uit', { robot: r, reden });
    }

    // ---------- projectielen ----------

    // De schietbaan en het echte schot vertrekken allebei hier.
    maakProjectiel(r, gadget, kracht) {
      const a = r.hoek * Math.PI / 180, dx = rond(Math.cos(a)) * r.kijk, dy = -rond(Math.sin(a));
      const x = r.x, y = r.y - 14;
      let d = 0;                 // de loop steekt 24 px uit, tenzij er een wand voor staat
      while (d < 24 && !this.raaktTerrein(x + dx * (d + 1), y + dy * (d + 1), gadget.straal)) d++;
      return { gadget, eigenaar: r, x: x + dx * d, y: y + dy * d,
        vx: dx * gadget.snelheid * kracht, vy: dy * gadget.snelheid * kracht,
        lont: gadget.lont || Infinity, vrij: false, ligt: false };
    }

    integreer(p) {
      p.vx += this.wind * WINDKRACHT * p.gadget.wind * DT;
      p.vy += ZWAARTE * DT;
      p.x += p.vx * DT;
      p.y += p.vy * DT;
    }

    raaktTerrein(x, y, straal) {
      const t = this.terrein, s = straal * 0.707, f = Math.floor;
      return t.vast(f(x), f(y)) ||
        t.vast(f(x + straal), f(y)) || t.vast(f(x - straal), f(y)) ||
        t.vast(f(x), f(y + straal)) || t.vast(f(x), f(y - straal)) ||
        t.vast(f(x + s), f(y + s)) || t.vast(f(x - s), f(y + s)) ||
        t.vast(f(x + s), f(y - s)) || t.vast(f(x - s), f(y - s));
    }

    raaktRobot(p, x, y) {
      const s = p.gadget.straal;
      let geraakt = null;
      for (const r of this.robots) {
        if (!r.leeft) continue;
        const binnen = Math.abs(x - r.x) < HALF + s && y > r.y - HOOG - s && y < r.y + s;
        if (r === p.eigenaar && !p.vrij) { if (!binnen) p.vrij = true; }
        else if (binnen) geraakt = r;
      }
      return geraakt;
    }

    stapProjectiel(p) {
      if (p.ligt && !this.raaktTerrein(p.x, p.y + 1, p.gadget.straal)) p.ligt = false;
      if (!p.ligt) {
        const x0 = p.x, y0 = p.y;
        this.integreer(p);
        const dx = p.x - x0, dy = p.y - y0;
        // Controleer de hele afgelegde weg, per pixel: zo mist een snel schot geen dun platform.
        const n = Math.max(1, Math.ceil(afstand(dx, dy)));
        for (let i = 1; i <= n; i++) {
          const x = x0 + dx * i / n, y = y0 + dy * i / n;
          if (y > BB.WERELD.water) return this.verdrink(p, x);
          if (this.raaktTerrein(x, y, p.gadget.straal)) {
            if (!p.gadget.lont) return this.ontplof(p, x, y);
            p.x = x0 + dx * (i - 1) / n;
            p.y = y0 + dy * (i - 1) / n;
            this.stuiter(p);
            break;
          }
          if (!p.gadget.lont && this.raaktRobot(p, x, y)) return this.ontplof(p, x, y);
        }
      }
      p.lont -= DT;
      if (p.lont <= 0) this.ontplof(p, p.x, p.y);
    }

    stuiter(p) {
      const r = p.gadget.straal + 3;
      let nx = 0, ny = 0;        // normaal: weg van de vaste cellen rond het raakpunt
      for (let j = -r; j <= r; j++)
        for (let i = -r; i <= r; i++)
          if (i * i + j * j <= r * r && this.terrein.vast(Math.floor(p.x + i), Math.floor(p.y + j))) { nx -= i; ny -= j; }
      const lengte = afstand(nx, ny);
      if (!lengte) { p.vx *= -0.5; p.vy *= -0.5; return; }
      nx /= lengte; ny /= lengte;
      const vn = p.vx * nx + p.vy * ny;
      if (vn < 0) {
        const tx = p.vx - vn * nx, ty = p.vy - vn * ny;
        p.vx = tx * 0.82 - vn * 0.55 * nx;
        p.vy = ty * 0.82 - vn * 0.55 * ny;
        if (vn < -60) this.meld('stuit', { x: p.x, y: p.y });
      }
      if (afstand(p.vx, p.vy) < 40 && ny < -0.6) { p.vx = p.vy = 0; p.ligt = true; }
    }

    verwijder(p) { this.projectielen = this.projectielen.filter(q => q !== p); }

    verdrink(p, x) {
      this.verwijder(p);
      this.meld('plons', { x, y: BB.WERELD.water });
    }

    ontplof(p, x, y) {
      const g = p.gadget;
      this.verwijder(p);
      if (g.krater) this.terrein.krater(x, y, g.krater);
      this.meld(g.krater ? 'klap' : 'puls', { x, y, gadget: g });
      for (const r of this.robots) {
        if (!r.leeft) continue;
        const dx = r.x - x, dy = r.y - HOOG / 2 - y;
        const f = 1 - Math.max(0, afstand(dx, dy) - HALF) / g.bereik;
        if (f <= 0) continue;
        this.duw(r, dx, dy, g.stoot * (0.35 + 0.65 * f));
        this.beschadig(r, Math.round(g.schade * Math.min(1, f * 1.2)));
      }
    }

    duw(r, dx, dy, stoot) {
      if (r.anker) {
        r.anker = false;
        stoot *= ANKERDEMPING;
        this.meld('ankerHoudt', { robot: r });
      }
      const d = afstand(dx, dy) || 1;
      const ux = dx / d, uy = dy / d - 0.55;   // altijd wat opwaarts, anders schuurt de robot vast
      const l = afstand(ux, uy) || 1;
      r.vx += ux / l * stoot;
      r.vy += uy / l * stoot;
      r.geduwd = true;
      r.opGrond = false;
    }

    // Noodrem voor de afwikkeling: alles meteen naar een geldige rusttoestand.
    dwingRust() {
      this.projectielen = [];
      for (const r of this.robots) {
        if (!r.leeft) continue;
        r.vx = r.vy = 0;
        r.geduwd = false;
        while (!this.staat(r) && r.y <= BB.WERELD.water + 16) r.y = Math.ceil(r.y) + 1;
        if (r.y > BB.WERELD.water + 16) this.schakelUit(r, 'water');
      }
    }
  }

  BB.DT = DT;
  BB.ROBOT = { half: HALF, hoog: HOOG };
  BB.Wereld = Wereld;
})(globalThis.BB = globalThis.BB || {});
