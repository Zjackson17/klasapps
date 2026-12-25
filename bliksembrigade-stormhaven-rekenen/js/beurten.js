// Beurtverloop: aankondiging -> vraag -> sturen -> afwikkeling -> volgende beurt of einde.
// Een fout antwoord slaat sturen en afwikkeling over: de volgende is meteen aan de beurt.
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
    // modus: 'duel', 'ieder' (ieder voor zich: elke ploeg is één speler, 3 tot 6) of 'oefenen'; start: index van de ploeg die begint; vraag(ploeg): maakt een som, of niets
    // figuren: per ploeg een plaats in BB.FIGUREN, enkel voor het uiterlijk
    // wind: false speelt zonder stormvlaag, tot zetWind(true)
    // toeval: functie die een getal van 0 tot 1 geeft; online hebben alle toestellen dezelfde
    constructor({ arena, namen, figuren = [0, 1], beurttijd = 30, modus = 'duel', start = 0, vraag = null, wind = true, toeval = Math.random, meld = () => {} }) {
      this.toeval = toeval;
      this.metWind = wind;
      this.arena = arena;
      this.oefenen = modus === 'oefenen';
      this.ieder = modus === 'ieder';
      this.beurttijd = this.oefenen ? Infinity : beurttijd;
      this.start = start;
      this.maakVraag = this.oefenen ? null : vraag;
      this.vraag = null;         // de som van deze beurt
      this.gekozen = null;       // plaats van het gekozen antwoord
      this.meld = meld;
      this.wereld = new BB.Wereld(arena, meld);
      const starts = this.ieder ? this.lossePlaatsen(arena, namen.length) : arena.starts;
      this.teams = starts.map((plaatsen, t) => ({
        naam: namen[t],
        voorraad: BB.GADGETS.map(g => this.oefenen ? Infinity : g.voorraad),
        gadget: 0,
        laatste: -1,             // index van de robot die het laatst aan de beurt was
        robots: plaatsen.map(([x, y], i) => this.wereld.voegRobotToe({
          team: t, nr: this.ieder ? t % 3 : i, figuur: figuren[t], naam: this.ieder ? namen[t] : NAMEN[t][i], x, y,
          kijk: x < BB.WERELD.b / 2 ? 1 : -1, doelwit: this.oefenen && t === 1 }))
      }));
      if (this.oefenen) {        // één robot oefent, op de open startplek
        const [r, ...rest] = this.teams[0].robots;
        this.wereld.robots = this.wereld.robots.filter(q => !rest.includes(q));
        this.teams[0].robots = [r];
      }
      this.ronde = 0;
      this.beurtInRonde = this.teams.length;
      this.lading = null;        // 0..1 terwijl de speler kracht opbouwt
      this.mikDuur = 0;
      this.winnaar = null;       // index van de ploeg, of -1 bij gelijkspel
      this.volgendeBeurt();
    }

    get ploeg() { return this.teams[this.team]; }
    get gadget() { return BB.GADGETS[this.ploeg.gadget]; }
    levend(t) { return this.teams[t].robots.filter(r => r.leeft); }

    // Index van de ploeg die na deze aan de beurt komt.
    get volgende() {
      const n = this.teams.length;
      let t = this.team;
      do t = (t + 1) % n; while (t !== this.team && !this.levend(t).length);
      return t;
    }

    // Ieder voor zich: één startplaats per speler, gespreid over de arena en bij elke match anders verdeeld.
    lossePlaatsen(arena, n) {
      const R = k => Math.floor(this.toeval() * k), links = R(2);
      const vrij = [links ? 1 : 4, links ? 4 : 1, 2 + R(2)].slice(0, 6 - n);   // met minder spelers blijven deze leeg
      const p = arena.starts.flat().sort((a, b) => a[0] - b[0]).filter((_, i) => !vrij.includes(i));
      for (let i = n - 1; i > 0; i--) { const j = R(i + 1); [p[i], p[j]] = [p[j], p[i]]; }
      return p.map(plaats => [plaats]);
    }

    naarFase(fase) {
      this.fase = fase;
      this.faseTijd = 0;
      this.rust = 0;
      this.lading = null;
      this.uitloop = 0;
      this.meld('fase', { fase });
    }

    volgendeBeurt() {
      this.nieuweRonde = false;
      do {
        if (this.beurtInRonde === this.teams.length) {   // iedereen speelde met dezelfde vlaag
          this.beurtInRonde = 0;
          this.ronde++;
          this.vlaag = Math.round(this.toeval() * 20 - 10) / 10;
          this.wereld.wind = this.metWind ? this.vlaag : 0;
          this.nieuweRonde = true;
        }
        this.team = (this.start + this.beurtInRonde++) % this.teams.length;
      } while (!this.levend(this.team).length);          // wie uitgeschakeld is, slaat over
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
      this.vraag = this.maakVraag(this.team);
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

    // De vlaag van de ronde blijft bewaard: uit en weer aan geeft dezelfde wind, dus niemand klikt tot de wind goed zit.
    get magWind() { return this.lading === null && this.fase !== 'afwikkeling'; }   // nooit midden in een schot
    zetWind(aan) {
      this.metWind = aan;
      this.wereld.wind = aan ? this.vlaag : 0;
      this.meld('wind', { aan });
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
      const over = this.teams.map((_, t) => t).filter(t => this.levend(t).length);
      if (over.length > 1) return this.volgendeBeurt();
      this.winnaar = over.length ? over[0] : -1;
      this.naarFase('einde');
    }
  }

  BB.Match = Match;
})(globalThis.BB = globalThis.BB || {});
