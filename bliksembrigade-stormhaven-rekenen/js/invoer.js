// Vertaalt toetsen en aanraakknoppen naar acties. Houdt bij welke bron welke actie vasthoudt.
(function (BB) {
  'use strict';
  // Op letter én op plaats, zodat zowel WASD (qwerty) als ZQSD (azerty) werkt.
  const LETTERS = { a: 'links', d: 'rechts', w: 'spring' };
  const PLAATSEN = { KeyA: 'links', KeyD: 'rechts', KeyW: 'spring', ArrowLeft: 'links', ArrowRight: 'rechts',
    ArrowUp: 'op', ArrowDown: 'neer', Space: 'vuur' };

  class Invoer {
    // haken: { bezig(), vuurIn(), vuurUit(), vuurWeg(), gadget(i), pauze() }
    constructor(haken) {
      this.haken = haken;
      this.vast = new Map();       // bron (toetscode of aanwijzer) -> actie
      addEventListener('keydown', e => this.toetsIn(e));
      addEventListener('keyup', e => { if (haken.bezig()) this.stopScroll(e); this.los(e.code); });
      document.querySelectorAll('[data-actie]').forEach(k => this.knop(k));
      addEventListener('contextmenu', e => { if (e.target.tagName !== 'INPUT') e.preventDefault(); });   // lang drukken op een aanraakbord; in een naamvak mag je plakken
    }

    houdt(actie) { for (const a of this.vast.values()) if (a === actie) return true; return false; }
    stuur() {
      const s = {};
      for (const a of this.vast.values()) s[a] = true;
      return s;
    }

    druk(bron, actie) {
      const nieuw = !this.houdt(actie);
      this.vast.set(bron, actie);
      if (actie === 'vuur' && nieuw) this.haken.vuurIn();
    }

    los(bron) {
      const actie = this.vast.get(bron);
      this.vast.delete(bron);
      if (actie === 'vuur' && !this.houdt('vuur')) this.haken.vuurUit();
    }

    // Vergeet alles wat ingedrukt is, zonder te schieten.
    wis() {
      this.vast.clear();
      this.haken.vuurWeg();
    }

    stopScroll(e) {
      if (PLAATSEN[e.code] && !(e.ctrlKey || e.metaKey || e.altKey)) e.preventDefault();
    }

    toetsIn(e) {
      if (e.repeat && (e.key === ' ' || e.key === 'Enter')) e.preventDefault();   // een toets die ingedrukt blijft, kiest niets op het volgende scherm
      if (e.code === 'Escape' && !e.repeat) return this.haken.pauze();
      if (!this.haken.bezig() || e.ctrlKey || e.metaKey || e.altKey) return;
      this.stopScroll(e);
      if (e.repeat) return;        // na wis() telt een toets pas weer na opnieuw indrukken
      const cijfer = /^(?:Digit|Numpad)(\d)$/.exec(e.code);
      if (cijfer) return this.haken.gadget((Number(cijfer[1]) + 9) % 10);   // 1 tot 9, en 0 is de tiende
      const actie = PLAATSEN[e.code] || LETTERS[e.key.toLowerCase()];
      if (actie) this.druk(e.code, actie);
    }

    knop(k) {
      const bron = e => 'aanwijzer' + e.pointerId;
      k.addEventListener('pointerdown', e => {
        e.preventDefault();
        k.setPointerCapture(e.pointerId);
        k.classList.add('in');
        if (this.haken.bezig()) this.druk(bron(e), k.dataset.actie);
      });
      k.addEventListener('pointerup', e => { k.classList.remove('in'); this.los(bron(e)); });
      k.addEventListener('pointercancel', e => {   // het toestel breekt af: nooit schieten
        k.classList.remove('in');
        if (this.vast.get(bron(e)) === 'vuur') this.haken.vuurWeg();
        this.vast.delete(bron(e));
      });
    }
  }

  BB.Invoer = Invoer;
})(globalThis.BB = globalThis.BB || {});
