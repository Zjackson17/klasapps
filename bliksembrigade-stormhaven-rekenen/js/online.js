// Online: twee tot zes toestellen, elk één ploeg of speler. Wie aan zet is, rekent meteen zelf en stuurt zijn bediening stap per stap door.
// De andere toestellen spelen exact dezelfde stappen na. Het toeval komt op alle toestellen uit hetzelfde zaad.
(function (BB) {
  'use strict';

  // ---------- opdrachten: één getal per tijdstap of per druk op een knop ----------

  const RICHTING = ['links', 'rechts', 'spring', 'op', 'neer'];   // een tijdstap is 0..31, één bit per richting
  const STAPPEN = 32, LAAD = 32, STOP = 33, VUUR = 34, WIND = 35, GADGET = 40, ANTWOORD = 50;   // dus hoogstens tien gadgets
  const PAK = 6;                 // zoveel stappen gaan er samen in één bericht: 20 berichten per seconde
  const VOORRAAD = 30, MEER = 15, MEEST = 90;   // stappen die de kijker achterloopt: 0,25 s, en meer als de wifi hapert

  const masker = stuur => RICHTING.reduce((m, r, i) => m | (stuur[r] ? 1 << i : 0), 0);
  const geldig = c => Number.isInteger(c) &&
    (c >= 0 && c <= WIND + 1 || c >= GADGET && c < GADGET + BB.GADGETS.length || !!BB.sommen && c >= ANTWOORD && c < ANTWOORD + 4);

  function voerUit(match, c) {
    if (c < STAPPEN) {
      const stuur = {};
      RICHTING.forEach((r, i) => { if (c >> i & 1) stuur[r] = true; });
      match.stap(stuur);
    } else if (c === LAAD) match.begintLaden();
    else if (c === STOP) match.stopLaden();
    else if (c === VUUR) match.vuur();
    else if (c <= WIND + 1) match.zetWind(c > WIND);   // 35 uit, 36 aan
    else if (c < ANTWOORD) match.kiesGadget(c - GADGET);
    else match.antwoord(c - ANTWOORD);
  }

  // Wat na elke beurt op alle toestellen gelijk moet zijn.
  function stand(m) {
    let vast = 0;
    for (const cel of m.wereld.terrein.cellen) vast += cel;
    return JSON.stringify([m.fase, m.team, m.ronde, m.wereld.wind, vast, m.wereld.robots.map(r => [r.x, r.y, r.hp])]);
  }

  class Samenspel {
    // mijn(ploeg): speelt dit toestel die ploeg? stuur(rij): naar de anderen; ongelijk(): de toestellen lopen uiteen
    constructor(match, mijn, stuur, ongelijk) {
      Object.assign(this, { match, mijn, stuur, ongelijk, uit: [], rij: [], voorraad: VOORRAAD, vult: true });
    }

    // Wat nog in de rij staat gaat voor: zo neemt de maker een beurt netjes over van wie wegvalt.
    get eigen() { return !this.rij.length && this.match.fase !== 'einde' && this.mijn(this.match.team); }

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

    // Speelt een ander toestel na, tot en met één tijdstap. Geeft false als er nog niets binnen is.
    // shortcut: lopen de toestellen toch uiteen, dan stopt de match; stuur de hele stand door als dat ooit echt voorkomt
    volg() {
      while (this.rij.length) {
        const c = this.rij.shift(), klaar = typeof c !== 'string' && this.voer(c);
        const fout = typeof c === 'string' ||
          (klaar ? this.rij.shift() !== stand(this.match) || this.rij.length > 0 && this.mijn(this.match.team) : typeof this.rij[0] === 'string');
        if (fout) { this.ongelijk(); return false; }
        if (klaar && !this.rij.length) this.vult = true;   // tussen twee beurten even wachten is geen hapering
        if (c < STAPPEN) return true;
      }
      return false;
    }
  }

  // ---------- verbinding: PeerJS brengt de toestellen samen, daarna praten ze met elkaar ----------

  // Toestel 0 maakt het spel. Alle andere hangen enkel aan toestel 0, dat hun bediening aan de rest doorgeeft.
  const VERSIE = 4, GEDULD = 15000;
  const VOORVOEGSEL = BB.sommen ? 'stormhaven-rekenen-' : 'stormhaven-';   // een code van het ene spel past niet op het andere
  const GEEN_NET = 'Online spelen lukt nu niet. Kijk of dit toestel internet heeft.', WEG = 'De verbinding met de andere computer is weg.';
  const NEE = { vol: 'Dit spel is al vol of al begonnen.', versie: 'De computers hebben niet dezelfde versie. Herlaad de pagina op allemaal.' };
  let net = null;                // { toestel, lijnen: toestel -> verbinding, peer, klok, dicht }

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

  const stuur = (d, behalve) => { if (net) for (const [t, lijn] of net.lijnen) if (t !== behalve && lijn.open) lijn.send(d); };

  // haken: { bericht(d), weg(tekst) }, en voor de maker ook { code(code), mee(toestel, wie), af(toestel) }
  async function open(id, toestel, haken, klaar, fouten) {
    sluit();
    const mijn = net = { toestel, lijnen: new Map(), peer: null, dicht: false };
    mijn.weg = tekst => { if (net === mijn) { sluit(); haken.weg(tekst); } };
    mijn.klok = setTimeout(() => mijn.weg(GEEN_NET), GEDULD);
    try { await laadPeer(); } catch { return mijn.weg(GEEN_NET); }
    if (net !== mijn) return;    // intussen geannuleerd
    mijn.peer = new window.Peer(id);
    mijn.peer.on('open', () => { if (net === mijn) klaar(mijn); });
    mijn.peer.on('error', e => {
      if (net !== mijn || [...mijn.lijnen.values()].some(l => l.open)) return;   // het spel loopt al los van de server
      if (fouten[e.type]) fouten[e.type](mijn); else mijn.weg(GEEN_NET);
    });
  }

  function koppel(mijn, lijn, bericht, weg) {
    lijn.on('data', d => { if (net === mijn && d && typeof d === 'object') bericht(d); });
    for (const s of ['close', 'error']) lijn.on(s, () => { if (net === mijn) weg(); });
    // Een toestel dat plots wegvalt (laptop dicht, wifi weg) meldt zich niet af. PeerJS merkt dat niet, de browser na ongeveer 15 s wel.
    const rtc = lijn.peerConnection;
    rtc.addEventListener('connectionstatechange', () => { if (rtc.connectionState === 'failed') lijn.close(); });
  }

  // plaatsen: hoeveel toestellen er hoogstens meedoen, dat van de maker inbegrepen
  function maak(plaatsen, haken) {
    const code = String(1000 + Math.floor(Math.random() * 9000));
    open(VOORVOEGSEL + code, 0, haken, mijn => {
      clearTimeout(mijn.klok);
      mijn.peer.on('connection', lijn => {
        let toestel = 0;         // 0 zolang het geen plaats heeft
        koppel(mijn, lijn, d => {
          if (toestel) {
            if (d.t === 'zet') stuur(d, toestel);
            return haken.bericht(d);
          }
          if (d.t !== 'hallo') return;
          let vrij = 1;
          while (mijn.lijnen.has(vrij)) vrij++;
          const nee = d.v !== VERSIE ? 'versie' : mijn.dicht || vrij >= plaatsen ? 'vol' : '';
          if (nee) { lijn.send({ t: 'nee', reden: nee }); setTimeout(() => lijn.close(), 1000); return; }
          mijn.lijnen.set(toestel = vrij, lijn);
          lijn.send({ t: 'plaats', toestel });
          haken.mee(toestel, d);
        }, () => { if (toestel && mijn.lijnen.delete(toestel)) haken.af(toestel); });
      });
      haken.code(code);
    }, { 'unavailable-id': () => maak(plaatsen, haken) });   // code al in gebruik: neem een andere
  }

  // wie: { naam, figuur } van de speler of ploeg op dit toestel
  function doeMee(code, wie, haken) {
    open(`${VOORVOEGSEL}gast-${Math.random().toString(36).slice(2)}`, null, haken, mijn => {
      const lijn = mijn.peer.connect(VOORVOEGSEL + code, { reliable: true, serialization: 'json' });
      mijn.lijnen.set(0, lijn);
      koppel(mijn, lijn, d => {
        clearTimeout(mijn.klok);
        if (d.t === 'nee') mijn.weg(NEE[d.reden] || NEE.versie);
        else if (d.t === 'plaats') mijn.toestel = d.toestel;
        else haken.bericht(d);
      }, () => mijn.weg(WEG));
      lijn.on('open', () => lijn.send({ ...wie, t: 'hallo', v: VERSIE }));
    }, { 'peer-unavailable': mijn => mijn.weg(`Er is geen spel met code ${code}. Kijk de code na.`) });
  }

  BB.opdracht = { STAPPEN, LAAD, STOP, VUUR, WIND, GADGET, ANTWOORD, masker, voerUit };
  BB.Samenspel = Samenspel;
  BB.online = { WEG, maak, doeMee, stuur, sluit,
    begin() { net.dicht = true; },                                     // vanaf nu komt er niemand meer bij
    zetUit(toestel) { const lijn = net && net.lijnen.get(toestel); if (lijn) lijn.close(); },
    get toestel() { return net ? net.toestel : null; } };
})(globalThis.BB = globalThis.BB || {});
