// Online: twee toestellen, elk één ploeg. Wie aan zet is, rekent meteen zelf en stuurt zijn bediening stap per stap door.
// Het andere toestel speelt exact dezelfde stappen na. Het toeval komt op beide toestellen uit hetzelfde zaad.
(function (BB) {
  'use strict';

  // ---------- opdrachten: één getal per tijdstap of per druk op een knop ----------

  const RICHTING = ['links', 'rechts', 'spring', 'op', 'neer'];   // een tijdstap is 0..31, één bit per richting
  const STAPPEN = 32, LAAD = 32, STOP = 33, VUUR = 34, GADGET = 40, ANTWOORD = 50;   // dus hoogstens tien gadgets
  const PAK = 6;                 // zoveel stappen gaan er samen in één bericht: 20 berichten per seconde
  const VOORRAAD = 30, MEER = 15, MEEST = 90;   // stappen die de kijker achterloopt: 0,25 s, en meer als de wifi hapert

  const masker = stuur => RICHTING.reduce((m, r, i) => m | (stuur[r] ? 1 << i : 0), 0);
  const geldig = c => Number.isInteger(c) &&
    (c >= 0 && c <= VUUR || c >= GADGET && c < GADGET + BB.GADGETS.length || !!BB.sommen && c >= ANTWOORD && c < ANTWOORD + 4);

  function voerUit(match, c) {
    if (c < STAPPEN) {
      const stuur = {};
      RICHTING.forEach((r, i) => { if (c >> i & 1) stuur[r] = true; });
      match.stap(stuur);
    } else if (c === LAAD) match.begintLaden();
    else if (c === STOP) match.stopLaden();
    else if (c === VUUR) match.vuur();
    else if (c < ANTWOORD) match.kiesGadget(c - GADGET);
    else match.antwoord(c - ANTWOORD);
  }

  // Wat na elke beurt op beide toestellen gelijk moet zijn.
  function stand(m) {
    let vast = 0;
    for (const cel of m.wereld.terrein.cellen) vast += cel;
    return JSON.stringify([m.fase, m.team, m.ronde, m.wereld.wind, vast, m.wereld.robots.map(r => [r.x, r.y, r.hp])]);
  }

  class Samenspel {
    // ploeg: de ploeg van dit toestel; stuur(rij): naar de overkant; ongelijk(): de toestellen lopen uiteen
    constructor(match, ploeg, stuur, ongelijk) {
      Object.assign(this, { match, ploeg, stuur, ongelijk, uit: [], rij: [], voorraad: VOORRAAD, vult: true });
    }

    get eigen() { return this.match.team === this.ploeg && this.match.fase !== 'einde'; }

    voer(c) {                    // geeft true als de beurt hiermee voorbij is
      const m = this.match, team = m.team;
      voerUit(m, c);
      return m.team !== team || m.fase === 'einde';
    }

    // Eigen opdracht: meteen uitvoeren en doorsturen.
    doe(c) {
      if (!this.eigen) return;
      this.uit.push(c);
      const klaar = this.voer(c);
      if (klaar) { this.uit.push(stand(this.match)); this.vult = true; }
      if (klaar || this.uit.length >= PAK) { this.stuur(this.uit); this.uit = []; }
    }

    ontvang(rij) {
      if (!this.eigen && Array.isArray(rij) && rij.every((c, i) => geldig(c) || typeof c === 'string' && i === rij.length - 1)) this.rij.push(...rij);
      else this.ongelijk();
    }

    // Hoe snel de kijker naspeelt; 0 = nog even voorraad opbouwen. Die voorraad vangt berichten op die te laat komen,
    // zodat het beeld vloeiend blijft. Een beurt begint met een aankondiging, dus daar valt het vullen niet op.
    tempo() {
      const n = this.rij.length, compleet = typeof this.rij[n - 1] === 'string', over = n - this.voorraad;
      if (!n && !this.vult) { this.vult = true; this.voorraad = Math.min(MEEST, this.voorraad + MEER); }
      if (this.vult && !compleet && over < 0) return 0;
      this.vult = false;
      return over > 120 ? 1 + over / 60 : over > PAK * 2 ? 1.06 : over < -PAK * 2 && !compleet ? 0.96 : 1;   // na een pauze snel inhalen
    }

    // Speelt de andere ploeg na, tot en met één tijdstap. Geeft false als er nog niets binnen is.
    // shortcut: lopen de toestellen toch uiteen, dan stopt de match; stuur de hele stand door als dat ooit echt voorkomt
    volg() {
      while (this.rij.length) {
        const c = this.rij.shift();
        const fout = typeof c === 'string' ||
          (this.voer(c) ? this.rij.shift() !== stand(this.match) || this.rij.length > 0 : typeof this.rij[0] === 'string');
        if (fout) { this.ongelijk(); return false; }
        if (c < STAPPEN) return true;
      }
      return false;
    }
  }

  // ---------- verbinding: PeerJS brengt de toestellen samen, daarna praten ze met elkaar ----------

  const VERSIE = 2, GEDULD = 15000;
  const VOORVOEGSEL = BB.sommen ? 'stormhaven-rekenen-' : 'stormhaven-';   // een code van het ene spel past niet op het andere
  const GEEN_NET = 'Online spelen lukt nu niet. Kijk of dit toestel internet heeft.';
  const NEE = { vol: 'Met deze code spelen al twee ploegen.', versie: 'De twee toestellen hebben niet dezelfde versie. Herlaad de pagina op allebei.' };
  let net = null;                // { ploeg, haken, peer, conn, klok }

  function laadPeer() {
    return new Promise((ok, nok) => {
      if (window.Peer) return ok();
      const s = document.createElement('script');
      s.src = 'js/peerjs.min.js'; s.onload = ok; s.onerror = nok;
      document.head.append(s);
    });
  }

  function sluit() {
    const n = net;
    net = null;
    if (!n) return;
    clearTimeout(n.klok);
    if (n.peer) n.peer.destroy();
  }

  const stuur = d => { if (net && net.conn && net.conn.open) net.conn.send(d); };

  // haken: { code(code), mee(naam, figuur), bericht(d), weg(tekst) }
  async function open(id, ploeg, haken, klaar, fouten) {
    sluit();
    const mijn = net = { ploeg, haken, peer: null, conn: null };
    mijn.weg = tekst => { if (net === mijn) { sluit(); haken.weg(tekst); } };
    mijn.klok = setTimeout(() => mijn.weg(GEEN_NET), GEDULD);
    try { await laadPeer(); } catch { return mijn.weg(GEEN_NET); }
    if (net !== mijn) return;    // intussen geannuleerd
    mijn.peer = new window.Peer(id);
    mijn.peer.on('open', () => { if (net === mijn) klaar(mijn); });
    mijn.peer.on('error', e => {
      if (net !== mijn || mijn.conn && mijn.conn.open) return;   // het spel loopt al los van de server
      if (fouten[e.type]) fouten[e.type](mijn); else mijn.weg(GEEN_NET);
    });
  }

  function koppel(mijn, conn) {
    mijn.conn = conn;
    conn.on('data', d => { if (net === mijn && d && typeof d === 'object') { clearTimeout(mijn.klok); mijn.haken.bericht(d); } });
    for (const s of ['close', 'error']) conn.on(s, () => mijn.weg('De verbinding met de andere ploeg is weg.'));
  }

  function maak(haken) {
    const code = String(1000 + Math.floor(Math.random() * 9000));
    open(VOORVOEGSEL + code, 0, haken, mijn => {
      clearTimeout(mijn.klok);
      mijn.peer.on('connection', conn => conn.on('data', d => {
        if (net !== mijn || conn === mijn.conn || !d || d.t !== 'hallo') return;
        const nee = mijn.conn ? 'vol' : d.v !== VERSIE ? 'versie' : '';
        if (nee) { conn.send({ t: 'nee', reden: nee }); setTimeout(() => conn.close(), 1000); return; }
        koppel(mijn, conn);
        haken.mee(d.naam, d.figuur);
      }));
      haken.code(code);
    }, { 'unavailable-id': () => maak(haken) });   // code al in gebruik: neem een andere
  }

  // wie: { naam, figuur } van de ploeg op dit toestel
  function doeMee(code, wie, haken) {
    const bericht = d => d.t === 'nee' ? net.weg(NEE[d.reden] || NEE.versie) : haken.bericht(d);
    open(`${VOORVOEGSEL}gast-${Math.random().toString(36).slice(2)}`, 1, { ...haken, bericht }, mijn => {
      const conn = mijn.peer.connect(VOORVOEGSEL + code, { reliable: true, serialization: 'json' });
      koppel(mijn, conn);
      conn.on('open', () => conn.send({ ...wie, t: 'hallo', v: VERSIE }));
    }, { 'peer-unavailable': mijn => mijn.weg(`Er is geen spel met code ${code}. Kijk de code na.`) });
  }

  BB.opdracht = { LAAD, STOP, VUUR, GADGET, ANTWOORD, masker, voerUit };
  BB.Samenspel = Samenspel;
  BB.online = { maak, doeMee, stuur, sluit, get ploeg() { return net ? net.ploeg : null; } };
})(globalThis.BB = globalThis.BB || {});
