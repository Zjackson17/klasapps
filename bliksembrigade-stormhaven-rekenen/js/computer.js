// De computer als speler: bedient een figuur met dezelfde opdrachten als een mens, tijdstap per tijdstap.
(function (BB) {
  'use strict';
  const DT = BB.DT, { LAAD, STOP, VUUR, GADGET, ANTWOORD, masker } = BB.opdracht;
  const SLIM = 0.8;              // kans op een juist antwoord
  const PER_STAP = 10;           // zoveel banen rekent hij per tijdstap door, zodat het beeld vloeiend blijft
  const RAAK = 45, VER = 90;     // px naast een tegenstander: goed genoeg, en te ver om te proberen
  const EIGEN = 95;              // dichter bij zichzelf laat hij niets ontploffen
  const [OP, NEER, LINKS, RECHTS, SPRING] = ['op', 'neer', 'links', 'rechts', 'spring'].map(r => masker({ [r]: true }));
  const [BOL, KNIKKERS, PAKJES, KEVER, PAN, POORT] = ['spijkerbol', 'knikkerton', 'pakjesregen', 'boorkever', 'koekenpan', 'flitspoort'].map(id => BB.GADGETS.findIndex(g => g.id === id));
  const binnen = (v, min, max) => Math.max(min, Math.min(max, v));

  class Computer {
    // lukraak staat los van het toeval van de match: online denkt enkel het toestel van de maker voor de computer
    constructor(match, lukraak = Math.random) { Object.assign(this, { match, lukraak, beurt: '', plan: null }); }

    // De volgende opdracht. Kan ook midden in een beurt beginnen, als een speler online wegvalt.
    volgende() {
      const m = this.match, beurt = `${m.ronde}/${m.team}`;
      if (this.beurt !== beurt) { this.beurt = beurt; this.plan = this.speel(); }
      return this.plan.next().value || 0;
    }

    get stuurt() { return this.match.fase === 'sturen'; }
    kies(rij) { return rij[Math.floor(this.lukraak() * rij.length)]; }
    *wacht(s) { for (; s > 0; s -= DT) yield 0; }
    *rust() { const r = this.match.robot; do yield 0; while (this.stuurt && (r.vx || !r.opGrond)); }

    *speel() {
      const m = this.match, r = m.robot, voorraad = m.ploeg.voorraad, rnd = this.lukraak;
      while (m.fase === 'aankondiging') yield 0;
      if (m.fase === 'vraag') {
        yield* this.wacht(0.9 + rnd() * 0.8);
        yield ANTWOORD + (m.vraag.goed + (rnd() < SLIM ? 0 : 1 + Math.floor(rnd() * 3))) % 4;
        while (m.fase === 'vraag') yield 0;
      }
      if (!this.stuurt) return;
      if (m.lading !== null) yield STOP;
      if (rnd() < 0.4) yield* this.loop(rnd() < 0.5 ? 1 : -1, 0.3 + rnd() * 0.5);
      yield* this.rust();
      const anderen = m.wereld.robots.filter(q => q.leeft && q.team !== r.team);
      const vlakbij = voorraad[PAN] && anderen.find(q => Math.abs(q.x - r.x) < 38 && Math.abs(q.y - r.y) < 24);
      if (vlakbij) return yield* this.schiet(PAN, { kijk: Math.sign(vlakbij.x - r.x) || r.kijk, hoek: 35, kracht: 0.8 });
      let gadget = this.kies([BOL, BOL, KNIKKERS, PAKJES].filter(i => voorraad[i])), schot = yield* this.zoek(gadget);
      if ((!schot || schot.ver > VER) && voorraad[POORT]) schot = yield* this.zoek(gadget = POORT);   // niemand te raken: verhuis naar de anderen toe
      else if (!schot || schot.ver > VER) {   // of ga te voet dichterbij en probeer het desnoods dwars door de muur
        const [q] = anderen.sort((a, b) => Math.abs(a.x - r.x) - Math.abs(b.x - r.x));
        if (q) yield* this.loop(Math.sign(q.x - r.x) || 1, 1.2);
        if (voorraad[KEVER]) gadget = KEVER;
        schot = yield* this.zoek(gadget);
      }
      yield* this.schiet(gadget, schot || { kijk: r.kijk, hoek: 78, kracht: 1 });
    }

    // Stapt opzij zolang er grond voor hem ligt, en springt als hij tegen iets aanloopt.
    *loop(kant, duur) {
      const r = this.match.robot, t = this.match.wereld.terrein;
      let x = NaN, y = r.y;
      const grond = () => { for (let d = -10; d < 70; d++) if (t.vast(Math.round(r.x + kant * 26), Math.round(y) + d)) return true; return false; };
      for (; duur > 0 && this.stuurt && grond(); duur -= DT) {
        const vast = r.opGrond && Math.abs(r.x - x) < 0.01;
        x = r.x;
        if (r.opGrond) y = r.y;
        yield (kant > 0 ? RECHTS : LINKS) | (vast ? SPRING : 0);
      }
      yield* this.rust();
    }

    // Rekent veel banen door en kiest een schot op een tegenstander die hij kan raken, anders het schot dat er het dichtst bij komt.
    *zoek(gadget) {
      const w = this.match.wereld, r = this.match.robot, g = BB.GADGETS[gadget], beste = new Map();
      const ver = (p, q) => Math.hypot(p.x - q.x, p.y - q.y + BB.ROBOT.hoog / 2);
      let n = 0;
      for (const kijk of [1, -1]) for (let hoek = -12; hoek <= 84; hoek += 3) for (let kracht = 0.25; kracht <= 1; kracht += 0.05) {
        if (++n % PER_STAP === 0) yield 0;
        const p = w.maakProjectiel({ x: r.x, y: r.y, kijk, hoek }, g, kracht);
        p.eigenaar = r;
        for (let i = 0; i < 600 && p.y < BB.WERELD.water && !w.raaktTerrein(p.x, p.y, g.straal) && !w.raaktRobot(p, p.x, p.y); i++) w.integreer(p);
        if (p.y >= BB.WERELD.water || ver(p, r) < EIGEN) continue;
        for (const q of w.robots) {
          if (!q.leeft || q.team === r.team || beste.has(q) && beste.get(q).ver <= ver(p, q)) continue;
          beste.set(q, { kijk, hoek, kracht, ver: ver(p, q) });
        }
      }
      const schoten = [...beste.values()].sort((a, b) => a.ver - b.ver), raak = schoten.filter(s => s.ver < RAAK);
      return raak.length ? this.kies(raak) : schoten[0];
    }

    *schiet(gadget, { kijk, hoek, kracht }) {
      const m = this.match, r = m.robot, spreiding = Math.max(2, 8 - m.ronde);   // begint slordig en leert bij
      const mis = () => (this.lukraak() + this.lukraak() - 1) * spreiding;
      if (!this.stuurt) return;
      yield GADGET + gadget;
      if (r.kijk !== kijk) { yield kijk > 0 ? RECHTS : LINKS; yield* this.rust(); }
      const doel = binnen(hoek + mis(), -48, 86), vol = binnen(kracht * (1 + mis() / 100), 0.1, 1);
      while (this.stuurt && Math.abs(r.hoek - doel) > 0.6) yield r.hoek < doel ? OP : NEER;
      yield* this.wacht(0.25);
      yield LAAD;
      while (m.lading !== null && m.lading < vol) yield 0;
      yield VUUR;
    }
  }

  BB.Computer = Computer;
})(globalThis.BB = globalThis.BB || {});
