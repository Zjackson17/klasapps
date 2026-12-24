// Beurtverloop: aankondiging -> vraag -> sturen -> afwikkeling -> volgende beurt of einde.
// Een fout antwoord slaat sturen en afwikkeling over: de andere ploeg is meteen aan de beurt.
(function (BB) {
  'use strict';
  const DT = BB.DT;
  const LAADTIJD = 1.5;          // seconden tot volle kracht
  const UITLOOP = 3;             // seconden waarin de schutter na zijn actie nog mag wegkomen
  const RUSTTIJD = 0.8;          // zo lang moet alles stilliggen
  const MAX_AFWIKKELING = 12;    // bovengrens, daarna dwingt de match rust af
  const JUIST_TIJD = 0.8;        // zo lang blijft een juist antwoord in beeld
  const FOUT_TIJD = 3;           // bij een fout antwoord: tijd om de oplossing te lezen
  const NAMEN = [['Bout', 'Ratel', 'Spoel'], ['Moer', 'Wig', 'Klink']];

  class Match {
    // modus: 'duel' of 'oefenen'; start: index van de ploeg die begint; vraag: functie die een som maakt, of niets
    // figuren: per ploeg een plaats in BB.FIGUREN, enkel voor het uiterlijk
    // toeval: functie die een getal van 0 tot 1 geeft; online hebben beide toestellen dezelfde
    constructor({ arena, namen, figuren = [0, 1], beurttijd = 30, modus = 'duel', start = 0, vraag = null, toeval = Math.random, meld = () => {} }) {
      this.toeval = toeval;
      this.arena = arena;
      this.oefenen = modus === 'oefenen';
      this.beurttijd = this.oefenen ? Infinity : beurttijd;
      this.start = start;
      this.maakVraag = this.oefenen ? null : vraag;
      this.vraag = null;         // de som van deze beurt
      this.gekozen = null;       // plaats van het gekozen antwoord
      this.meld = meld;
      this.wereld = new BB.Wereld(arena, meld);
      this.teams = [0, 1].map(t => ({
        naam: namen[t],
        voorraad: BB.GADGETS.map(g => this.oefenen ? Infinity : g.voorraad),
        gadget: 0,
        laatste: -1,             // index van de robot die het laatst aan de beurt was
        robots: arena.starts[t].map(([x, y], i) => this.wereld.voegRobotToe({
          team: t, nr: i, figuur: figuren[t], naam: NAMEN[t][i], x, y, kijk: t ? -1 : 1, doelwit: this.oefenen && t === 1 }))
      }));
      if (this.oefenen) {        // één robot oefent, op de open startplek
        const [r, ...rest] = this.teams[0].robots;
        this.wereld.robots = this.wereld.robots.filter(q => !rest.includes(q));
        this.teams[0].robots = [r];
      }
      this.ronde = 0;
      this.beurtInRonde = 2;
      this.lading = null;        // 0..1 terwijl de speler kracht opbouwt
      this.mikDuur = 0;
      this.winnaar = null;       // 0, 1 of -1 bij gelijkspel
      this.volgendeBeurt();
    }

    get ploeg() { return this.teams[this.team]; }
    get gadget() { return BB.GADGETS[this.ploeg.gadget]; }
    levend(t) { return this.teams[t].robots.filter(r => r.leeft); }

    naarFase(fase) {
      this.fase = fase;
      this.faseTijd = 0;
      this.rust = 0;
      this.lading = null;
      this.uitloop = 0;
      this.meld('fase', { fase });
    }

    volgendeBeurt() {
      if (this.beurtInRonde === 2) {   // beide ploegen speelden met dezelfde vlaag
        this.beurtInRonde = 0;
        this.ronde++;
        this.wereld.wind = Math.round(this.toeval() * 20 - 10) / 10;
      }
      this.nieuweRonde = this.beurtInRonde === 0;
      this.team = (this.start + this.beurtInRonde++) % 2;
      const p = this.ploeg, n = p.robots.length;
      do p.laatste = (p.laatste + 1) % n; while (!p.robots[p.laatste].leeft);
      this.begin(p.robots[p.laatste]);
    }

    begin(robot) {
      this.robot = robot;
      robot.anker = false;             // vervalt uiterlijk bij de eigen volgende beurt
      robot.springVast = false;
      if (!this.ploeg.voorraad[this.ploeg.gadget]) this.ploeg.gadget = 0;
      this.klok = this.beurttijd;
      this.naarFase('aankondiging');
      this.meld('beurt', { robot, nieuweRonde: this.nieuweRonde });
    }

    stelVraag() {
      this.vraag = this.maakVraag();
      this.gekozen = null;
      this.naarFase('vraag');
    }

    // ---------- opdrachten van de speler ----------

    antwoord(i) {
      if (this.fase !== 'vraag' || this.gekozen !== null) return;
      this.gekozen = i;
      this.faseTijd = 0;
      this.meld('antwoord', { goed: i === this.vraag.goed });
    }

    kiesGadget(i) {
      if (this.fase !== 'sturen' || this.lading !== null) return false;
      if (!this.ploeg.voorraad[i]) { this.meld('leeg', { gadget: BB.GADGETS[i] }); return false; }
      this.ploeg.gadget = i;
      return true;
    }

    begintLaden() { if (this.fase === 'sturen' && this.lading === null) this.lading = 0; }
    stopLaden() { this.lading = null; }

    vuur() {
      if (this.fase !== 'sturen' || this.lading === null) return;
      const g = this.gadget, r = this.robot, kracht = g.zelf ? 0 : Math.max(0.06, this.lading);
      this.ploeg.voorraad[this.ploeg.gadget]--;
      if (g.anker) {
        r.anker = true;
        this.meld('anker', { robot: r });
      } else if (g.slag) this.wereld.sla(r, g, kracht);
      else {
        const p = this.wereld.maakProjectiel(r, g, kracht);
        this.wereld.projectielen.push(p);
        this.meld('schot', { x: p.x, y: p.y, gadget: g });
      }
      this.naarFase('afwikkeling');
      this.uitloop = UITLOOP;
    }

    // Eerste stuk van de baan, met exact dezelfde start en stapfunctie als het schot.
    voorspel(kracht, stappen = 66) {
      const g = this.gadget, baan = [];
      if (g.zelf || g.slag) return baan;
      const p = this.wereld.maakProjectiel(this.robot, g, Math.max(0.06, kracht));
      for (let i = 0; i < stappen; i++) {
        this.wereld.integreer(p);
        if (this.wereld.raaktTerrein(p.x, p.y, g.straal)) break;
        baan.push([p.x, p.y]);
      }
      return baan;
    }

    // ---------- één vaste tijdstap ----------

    stap(stuur) {
      if (this.fase === 'einde') return;
      this.faseTijd += DT;
      const sturen = this.fase === 'sturen';
      if (sturen) this.mik(stuur);
      const magLopen = sturen ? this.lading === null : this.faseTijd < this.uitloop;
      this.wereld.stap(this.robot, magLopen ? stuur : null);

      if (this.fase === 'aankondiging') {
        if (this.faseTijd >= (this.nieuweRonde ? 1.8 : 1.1)) this.maakVraag ? this.stelVraag() : this.naarFase('sturen');
      } else if (this.fase === 'vraag') {   // de klok loopt nog niet: nadenken mag
        const goed = this.gekozen === this.vraag.goed;
        if (this.gekozen !== null && this.faseTijd >= (goed ? JUIST_TIJD : FOUT_TIJD)) goed ? this.naarFase('sturen') : this.volgendeBeurt();
      } else if (sturen) {
        if (this.lading !== null && !this.gadget.zelf) this.lading = Math.min(1, this.lading + DT / LAADTIJD);
        const seconde = Math.ceil(this.klok);
        this.klok = Math.max(0, this.klok - DT);
        if (seconde <= 5 && Math.ceil(this.klok) < seconde) this.meld('tik', {});
        if (!this.robot.leeft || this.klok === 0) this.naarFase('afwikkeling');
      } else {
        this.rust = this.wereld.inRust() ? this.rust + DT : 0;
        if (this.faseTijd >= MAX_AFWIKKELING) this.wereld.dwingRust();
        if (this.rust >= RUSTTIJD || this.faseTijd >= MAX_AFWIKKELING) this.rondAf();
      }
    }

    mik(stuur) {
      const richting = (stuur.op ? 1 : 0) - (stuur.neer ? 1 : 0);
      this.mikDuur = richting ? this.mikDuur + DT : 0;
      const tempo = Math.min(90, 20 + this.mikDuur * 110);   // kort tikken = fijn richten
      this.robot.hoek = Math.max(-50, Math.min(88, this.robot.hoek + richting * tempo * DT));
    }

    rondAf() {
      if (this.oefenen) {
        if (this.robot.leeft) { this.nieuweRonde = false; this.begin(this.robot); }
        else this.naarFase('einde');
        return;
      }
      const a = this.levend(0).length, b = this.levend(1).length;
      if (a && b) return this.volgendeBeurt();
      this.winnaar = a ? 0 : b ? 1 : -1;
      this.naarFase('einde');
    }
  }

  BB.Match = Match;
})(globalThis.BB = globalThis.BB || {});
