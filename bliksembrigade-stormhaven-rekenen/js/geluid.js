// Korte synthetische klanken, zonder geluidsbestanden.
(function (BB) {
  'use strict';
  let ac = null, ruis = null, aan = true;

  function wek() {                 // browsers laten geluid pas toe na een klik of toets
    const Klasse = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Klasse) return;
    if (!ac) {
      ac = new Klasse();
      ruis = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = ruis.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});   // 'suspended', of op een iPad 'interrupted' na een oproep of een vergrendeld scherm
  }

  function volume(sterkte, duur, na) {
    const g = ac.createGain(), t = ac.currentTime + na;
    g.gain.setValueAtTime(sterkte, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duur);
    g.connect(ac.destination);
    return g;
  }

  function toon(van, naar, duur, sterkte, vorm = 'triangle', na = 0) {
    const o = ac.createOscillator(), t = ac.currentTime + na;
    o.type = vorm;
    o.frequency.setValueAtTime(van, t);
    o.frequency.exponentialRampToValueAtTime(naar, t + duur);
    o.connect(volume(sterkte, duur, na));
    o.start(t); o.stop(t + duur);
  }

  function knal(duur, sterkte, hoogte) {
    const b = ac.createBufferSource(), f = ac.createBiquadFilter(), t = ac.currentTime;
    b.buffer = ruis;
    f.type = 'lowpass';
    f.frequency.setValueAtTime(hoogte, t);
    f.frequency.exponentialRampToValueAtTime(60, t + duur);
    b.connect(f); f.connect(volume(sterkte, duur, 0));
    b.start(t); b.stop(t + duur);
  }

  const klanken = {
    schot() { toon(320, 90, 0.16, 0.2, 'square'); knal(0.12, 0.25, 2400); },
    klap(g) { const groot = g.gadget.krater > 40; knal(groot ? 0.95 : 0.5, groot ? 0.8 : 0.5, groot ? 1300 : 1900); toon(110, 32, groot ? 0.6 : 0.3, 0.5, 'sine'); },
    puls() { toon(180, 760, 0.3, 0.2, 'sine'); toon(760, 120, 0.4, 0.16, 'sine', 0.1); },
    stuit() { toon(520, 300, 0.09, 0.14); },
    sprong() { toon(210, 380, 0.12, 0.08, 'square'); },
    landing() { knal(0.09, 0.2, 700); },
    plons() { knal(0.5, 0.4, 900); toon(420, 90, 0.3, 0.1, 'sine'); },
    anker() { toon(240, 180, 0.07, 0.25, 'square'); toon(150, 120, 0.12, 0.25, 'square', 0.09); },
    signaal() { for (const na of [0, 0.18, 0.36]) toon(700, 1050, 0.14, 0.16, 'square', na); },
    boort() { for (let i = 0; i < 6; i++) toon(150 + i % 2 * 50, 110, 0.14, 0.16, 'sawtooth', i * 0.13); },
    mep() { toon(980, 620, 0.35, 0.3, 'triangle'); toon(1480, 1180, 0.25, 0.14, 'sine'); knal(0.08, 0.5, 3000); },
    mis() { toon(500, 190, 0.18, 0.1, 'sine'); },
    flits() { toon(260, 1300, 0.22, 0.16, 'sine'); toon(1300, 420, 0.3, 0.12, 'triangle', 0.18); },
    ankerHoudt() { toon(900, 500, 0.2, 0.14); },
    uit() { toon(400, 60, 0.5, 0.18, 'sawtooth'); },
    tik() { toon(1000, 900, 0.05, 0.12, 'square'); },
    leeg() { toon(160, 130, 0.12, 0.16, 'square'); },
    antwoord(g) { (g.goed ? [523, 659, 784] : [311, 262, 233]).forEach((f, i) => toon(f, f, 0.2, 0.14, 'triangle', i * 0.1)); },
    beurt() { toon(440, 440, 0.09, 0.1); toon(660, 660, 0.14, 0.1, 'triangle', 0.09); }
  };

  BB.geluid = {
    wek,
    speel(soort, g) { if (aan && ac && klanken[soort]) klanken[soort](g); },
    wissel() { aan = !aan; return aan; }
  };
})(globalThis.BB = globalThis.BB || {});
