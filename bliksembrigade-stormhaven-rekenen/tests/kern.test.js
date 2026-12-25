// Test de spelkern zonder browser:  node tests/kern.test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
for (const f of ['arenas', 'terrein', 'simulatie', 'sommen', 'beurten', 'online', 'computer'])
  vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8'), { filename: f + '.js' });
const BB = globalThis.BB, DT = BB.DT, STIL = {};
const [SPIJKER, VEER, PULS, ANKER, KNIKKERS, KEVER, PAKJES, PAN, KETEL, POORT] = BB.GADGETS.map((_, i) => i);
const VOORRAAD = [Infinity, 3, 3, 2, 2, 2, 1, 3, 1, 2];

const logboek = [];
const nieuw = (opties = {}) => {
  logboek.length = 0;
  return new BB.Match({ arena: BB.ARENAS[0], namen: ['A', 'B'], meld: (s, g) => logboek.push([s, g]), ...opties });
};
const gemeld = s => logboek.filter(([n]) => n === s).length;
function tot(m, klaar, stuur = STIL, max = 60) {
  for (let t = 0; t < max; t += DT) { if (klaar()) return t; m.stap(stuur); }
  assert.fail(`niet bereikt binnen ${max} s, fase ${m.fase}`);
}
const naarSturen = m => tot(m, () => m.fase === 'sturen');
const naarBeurt = m => tot(m, () => m.fase === 'aankondiging' || m.fase === 'einde');
function schiet(m, gadget, hoek, kracht) {
  assert(m.kiesGadget(gadget));
  m.robot.hoek = hoek;
  m.begintLaden(); m.lading = kracht; m.vuur();
  return m.wereld.projectielen[0];
}

const reeks = s => () => { s = (s * 48271) % 2147483647; return (s % 1000003) / 1000003; };
const { STAPPEN, LAAD, STOP, VUUR, WIND, GADGET, ANTWOORD } = BB.opdracht;

// Een speler die maar wat drukt, twee tijdstappen lang.
function rommel(k, rnd, hand) {
  const m = k.match;
  for (let n = 0; n < 2 && k.eigen; n++) {
    if (rnd() < 1 / 40) hand.houdt = Math.floor(rnd() * 32);
    if (m.fase === 'vraag' && rnd() < 1 / 60) k.doe(ANTWOORD + (m.vraag.goed + (rnd() < 0.25 ? 1 : 0)) % 4);
    if (rnd() < 1 / 150) k.doe(GADGET + Math.floor(rnd() * BB.GADGETS.length));
    if (rnd() < 1 / 120) k.doe(LAAD);
    if (m.lading !== null && rnd() < 1 / 60) k.doe(rnd() < 0.1 ? STOP : VUUR);
    k.doe(hand.houdt);
  }
}
const alles = m => JSON.stringify([m.team, m.klok, m.ronde, m.wereld.wind, m.wereld.robots, m.teams.map(t => [t.voorraad, t.gadget])]);

// Ieder voor zich online: toestel 0 is de maker. Die geeft alles door en speelt voor de computers. Toestel `weg` valt midden in een beurt uit.
function ster(arena, zaad, { mensen, n, weg = 0 }) {
  const rnd = reeks(zaad + 7), hand = { houdt: 0 }, lijn = Array.from({ length: mensen }, () => Array.from({ length: mensen }, () => [])), rest = Array(mensen).fill(0);
  let nu = 0, ongelijk = 0, over = false, pcBeurten = 0, wissels = 0;
  const zend = (van, naar, s) => { const l = lijn[van][naar]; l.push([Math.max(l.length ? l[l.length - 1][0] : 0, nu + 0.02 + rnd() * 0.15), JSON.stringify(s)]); };
  const kant = lijn.map((_, i) => {
    const toeval = reeks(zaad), toestel = Array.from({ length: n }, (_, t) => t < mensen ? t : 0);
    const m = new BB.Match({ arena, namen: ['A', 'B', 'C', 'D', 'E', 'F'].slice(0, n), figuren: [0, 1, 2, 3, 4, 5], modus: 'ieder', toeval, ...(BB.sommen && { vraag: BB.sommen.reeks({ jaar: 3, ops: ['+', '×'], tot: 0 }, toeval) }) });
    for (const r of m.wereld.robots) r.hp = 40;
    const k = new BB.Samenspel(m, t => toestel[t] === i, s => { if (i) zend(i, 0, s); else for (let j = 1; j < mensen; j++) zend(0, j, s); }, () => ongelijk++);
    return Object.assign(k, { toestel, leeft: true, computer: toestel.map((_, t) => t >= mensen), brein: new BB.Computer(m, reeks(zaad + 99)) });
  });
  for (; nu < 900 && !ongelijk && kant.some(k => k.leeft && k.match.fase !== 'einde'); nu += 1 / 60) kant.forEach((k, i) => {
    const m = k.match;
    if (!k.leeft) return;
    if (i && i === weg && !over && k.eigen && m.fase !== 'aankondiging' && m.faseTijd > 0.3) {
      over = true; k.leeft = false; lijn[weg][0].length = 0;                    // wat nog onderweg was, is verloren
      kant[0].toestel[weg] = 0; kant[0].computer[weg] = true; kant[0].vult = false;
      return;
    }
    lijn.forEach((l, van) => {
      while (l[i].length && l[i][0][0] <= nu) {
        const s = JSON.parse(l[i].shift()[1]);
        if (!i) for (let j = 1; j < mensen; j++) if (j !== van) zend(0, j, s);
        k.ontvang(s);
      }
    });
    const wens = Math.floor(nu / 7) % 2 === 0;                                    // de wind gaat om de zeven seconden uit of aan, wie er ook speelt
    if (k.eigen && m.metWind !== wens && m.magWind) { k.doe(WIND + wens); k.brein.beurt = ''; wissels++; }
    if (k.eigen && k.computer[m.team]) {
      if (m.fase === 'aankondiging' && !m.faseTijd) pcBeurten++;
      for (let s = 0; s < 2 && k.eigen && k.computer[m.team]; s++) { let c; do k.doe(c = k.brein.volgende()); while (c >= STAPPEN); }
    } else if (k.eigen) rommel(k, rnd, hand);
    else if (m.fase !== 'einde') for (rest[i] += k.tempo() / 60; rest[i] >= DT; rest[i] -= DT) if (!k.volg()) rest[i] = 0;
  });
  return { kant: kant.filter(k => k.leeft), ongelijk, over, pcBeurten, wissels, traagst: Math.max(...kant.map(k => k.voorraad)) };
}

// Twee toestellen met elk een eigen match en daartussen onregelmatige wifi. Een willekeurige speler bedient wie aan zet is.
function tweeToestellen(arena, zaad, { hapering = 0, hp = 100, max = 900 } = {}) {
  const rnd = reeks(zaad + 7), hand = { houdt: 0 };
  const uit = { ongelijk: 0, beurten: 0, leeg: 0, traagst: 0 }, onderweg = [[], []];
  let nu = 0;
  uit.kant = [0, 1].map(i => {
    const toeval = reeks(zaad), m = new BB.Match({ arena, namen: ['A', 'B'], toeval, meld: s => { if (!i && s === 'beurt') uit.beurten++; },
      ...(BB.sommen && { vraag: BB.sommen.reeks({ jaar: 3, ops: ['+', '×'], tot: 0 }, toeval) }) });
    for (const r of m.wereld.robots) r.hp = hp;
    const lijn = onderweg[1 - i];
    return new BB.Samenspel(m, t => t === i, s => lijn.push([Math.max(lijn.length ? lijn[lijn.length - 1][0] : 0, nu + 0.02 + rnd() * hapering), JSON.stringify(s)]), () => uit.ongelijk++);
  });
  const rest = [0, 0];
  for (; nu < max && !uit.ongelijk && uit.kant.some(k => k.match.fase !== 'einde'); nu += 1 / 60) uit.kant.forEach((k, i) => {
    const m = k.match;
    while (onderweg[i].length && onderweg[i][0][0] <= nu) k.ontvang(JSON.parse(onderweg[i].shift()[1]));
    if (k.eigen) rommel(k, rnd, hand);
    else if (m.fase !== 'einde') {
      const vulde = k.vult, tempo = k.tempo();
      if (!vulde && k.vult) uit.leeg++;            // midden in een beurt zonder stappen gevallen: dat zie je als een hapering
      for (rest[i] += tempo / 60; rest[i] >= DT; rest[i] -= DT) if (!k.volg()) rest[i] = 0;
      uit.traagst = Math.max(uit.traagst, k.voorraad);
    }
  });
  uit.tijd = nu;
  return uit;
}

const tests = {
  'online ieder voor zich: drie tot zes toestellen blijven gelijk, met computers erbij en als er iemand wegvalt'() {
    BB.ARENAS.forEach((arena, i) => {
      const [mensen, n, weg] = [[3, 3, 0], [2, 4, 1], [4, 6, 2], [6, 6, 5], [3, 5, 2], [5, 6, 0]][i];
      const { kant, ongelijk, over, pcBeurten, wissels, traagst } = ster(arena, 31 + i, { mensen, n, weg });
      assert(wissels > 2, 'de wind wisselde maar ' + wissels + ' keer');
      assert.deepStrictEqual([ongelijk, over], [0, weg > 0], arena.id);
      assert(kant.length === mensen - (weg > 0) && kant.every(k => k.match.fase === 'einde'), arena.id + ': niet uitgespeeld');
      assert.strictEqual(new Set(kant.map(k => alles(k.match))).size, 1, arena.id);
      for (const k of kant) assert.strictEqual(Buffer.compare(k.match.wereld.terrein.cellen, kant[0].match.wereld.terrein.cellen), 0, arena.id);
      assert(pcBeurten > 0 === n > mensen || weg, arena.id + ': de computer speelde niet mee');
      assert(traagst <= 75, 'de kijkers lopen te ver achter: ' + traagst);
    });
  },
  'computer: speelt in elke arena een match uit, kiest enkel wat hij heeft en mikt op anderen'() {
    let schoten = 0, raak = 0, eigen = 0, goed = 0, vragen = 0;
    BB.ARENAS.forEach((arena, i) => {
      const toeval = reeks(5 + i), m = nieuw({ arena, modus: 'ieder', namen: ['A', 'B', 'C', 'D'].slice(0, 3 + i % 2), figuren: [0, 1, 2, 3], toeval, ...(BB.sommen && { vraag: BB.sommen.reeks({ jaar: 2, ops: ['+'], tot: 0 }, toeval) }),
        meld: (s, g) => { logboek.push([s, g]); if (s === 'schade') g.robot === m.robot ? eigen++ : raak++; if (s === 'schot') schoten++; if (s === 'antwoord') { vragen++; goed += g.goed; } } });
      const pc = new BB.Computer(m, reeks(50 + i));
      let stappen = 0;
      for (let c; m.fase !== 'einde' && stappen < 900 / DT; stappen++) do BB.opdracht.voerUit(m, c = pc.volgende()); while (c >= STAPPEN);
      assert.strictEqual(m.fase, 'einde', arena.id);
      assert.strictEqual(gemeld('leeg'), 0, arena.id);
      assert(m.teams.every(t => t.voorraad.every(v => v >= 0)));
    });
    assert(raak > schoten * 0.4 && raak > eigen * 4, `${schoten} schoten, ${raak} raak, ${eigen} op zichzelf`);
    if (vragen) assert(goed > vragen * 0.6 && goed < vragen, `${goed} van ${vragen} juist`);
  },
  'wind uit: elke ronde windstil, en online toch gelijk toeval'() {
    const m = nieuw({ wind: false });
    for (let i = 0; i < 6; i++) { naarSturen(m); assert.strictEqual(m.wereld.wind, 0); m.klok = DT; m.stap(STIL); naarBeurt(m); }
    assert.strictEqual(m.ronde, 4);
    const p = nieuw(); let wind = 0;
    for (let i = 0; i < 6; i++) { naarSturen(p); wind += Math.abs(p.wereld.wind); p.klok = DT; p.stap(STIL); naarBeurt(p); }
    assert(wind > 0);
  },
  'wind wisselen tijdens de match: dezelfde vlaag komt terug, nooit midden in een schot'() {
    const m = nieuw({ toeval: reeks(3) }), gelijk = nieuw({ toeval: reeks(3) }), { wind } = m.wereld;
    assert(wind && m.magWind);
    m.zetWind(false); assert.deepStrictEqual([m.wereld.wind, m.metWind, gemeld('wind')], [0, false, 1]);
    m.zetWind(true); assert.strictEqual(m.wereld.wind, wind);
    naarSturen(m); m.begintLaden(); assert(!m.magWind);
    m.stap(STIL); m.vuur(); assert(!m.magWind); naarBeurt(m); assert(m.magWind);
    m.zetWind(false);
    while (m.ronde < 3) { naarSturen(m); m.klok = DT; m.stap(STIL); naarBeurt(m); assert.strictEqual(m.wereld.wind, 0); }
    while (gelijk.ronde < 3) { naarSturen(gelijk); gelijk.klok = DT; gelijk.stap(STIL); naarBeurt(gelijk); }
    if (!BB.sommen) { m.zetWind(true); assert.strictEqual(m.wereld.wind, gelijk.wereld.wind); }   // het toeval loopt gewoon door
  },
  'online: twee toestellen komen in elke arena na elke beurt exact gelijk uit'() {
    let samen = 0;
    BB.ARENAS.forEach((arena, i) => {
      const { kant: [a, b], ongelijk, beurten } = tweeToestellen(arena, 11 + i, { hapering: 0.15, hp: 30 });
      assert.strictEqual(ongelijk, 0, arena.id);
      assert.deepStrictEqual([a.match.fase, b.match.fase, a.match.winnaar], ['einde', 'einde', b.match.winnaar], arena.id);
      assert.strictEqual(alles(a.match), alles(b.match), arena.id);
      assert.deepStrictEqual(Buffer.compare(a.match.wereld.terrein.cellen, b.match.wereld.terrein.cellen), 0, arena.id);
      samen += beurten;
    });
    assert(samen >= 30, 'maar ' + samen + ' beurten over alle arena’s');
  },
  'online: de kijker hapert niet, ook niet bij onregelmatige wifi'() {
    for (const [hapering, mag] of [[0.05, 0], [0.2, 0], [0.5, 4]]) {
      const { leeg, traagst, beurten, tijd } = tweeToestellen(BB.ARENAS[0], 5, { hapering, max: 300 });
      console.log(`          (wifi tot ${hapering * 1000} ms te laat: ${leeg} haperingen in ${beurten} beurten en ${tijd.toFixed(0)} s, kijker hoogstens ${(traagst * DT).toFixed(2)} s achter)`);
      assert(leeg <= mag, `${leeg} haperingen bij ${hapering} s`);
    }
  },
  'online: een afwijking of onzin van de overkant stopt de match, en buiten je beurt doe je niets'() {
    const paar = () => { const uit = []; let fout = 0; const [a, b] = [0, 1].map(i => new BB.Samenspel(nieuw({ toeval: () => 0.3 }), t => t === i, s => uit.push(s), () => fout++)); return { a, b, uit, fout: () => fout }; };
    const speel = ({ a, b, uit }) => { while (a.eigen) a.doe(0); for (const s of uit) b.ontvang(s); while (!b.eigen && b.volg()); };
    let p = paar(); p.a.match.beurttijd = p.b.match.beurttijd = p.a.match.klok = p.b.match.klok = 2;
    speel(p); assert.deepStrictEqual([p.fout(), p.b.eigen, p.a.eigen], [0, true, false]);
    p = paar(); p.a.match.klok = p.b.match.klok = 2; p.b.match.wereld.robots[4].x += 1e-6;
    speel(p); assert.strictEqual(p.fout(), 1);
    for (const onzin of [[37], [39], [54], [-1], [1.5], [null], ['a', 0], 'tekst', null, {}, ...(BB.sommen ? [] : [[50]])]) {
      p = paar(); p.b.ontvang(onzin); assert.deepStrictEqual([p.fout(), p.b.rij.length], [1, 0], JSON.stringify(onzin));
    }
    p = paar(); p.a.ontvang([0]); assert.strictEqual(p.fout(), 1);      // de overkant is niet aan zet
    p = paar(); p.b.doe(0); assert.deepStrictEqual([p.uit.length, p.b.uit.length, p.b.match.faseTijd], [0, 0, 0]);
  },
  'arena’s: elke robot start vrij en op vaste grond, posities zijn gespiegeld'() {
    for (const arena of BB.ARENAS) {
      const m = nieuw({ arena });
      assert.strictEqual(m.wereld.robots.length, 6);
      for (const r of m.wereld.robots) {
        assert(m.wereld.staat(r), `${arena.id}: ${r.naam} staat niet`);
        assert(!m.wereld.botst(r.x, r.y), `${arena.id}: ${r.naam} zit vast`);
      }
      arena.starts[0].forEach(([x, y], i) => assert.deepStrictEqual(arena.starts[1][i], [2000 - x, y]));
      naarSturen(m);
      for (let i = 0; i < 240; i++) m.stap(STIL);
      assert(m.wereld.inRust(), arena.id + ': robots komen niet tot rust');
      assert(m.wereld.robots.every(r => r.hp === 100));
    }
  },
  'volledige match tot een winnaar, daarna herstelt een rematch alles'() {
    let s = 1; const toeval = () => (s = s * 48271 % 2147483647) / 2147483647;   // vaste wind: deze speler loopt niet en raakt bij pech lang niets
    for (const arena of BB.ARENAS) {
      const m = nieuw({ arena, toeval });
      const volgorde = [];
      for (let b = 0; b < 400 && m.fase !== 'einde'; b++) {
        naarSturen(m);
        volgorde.push([m.team, m.robot.naam, m.wereld.wind, m.ronde]);
        // Richt op de dichtste vijand door enkele banen echt door te rekenen.
        const doel = m.levend(1 - m.team).sort((p, q) => Math.abs(p.x - m.robot.x) - Math.abs(q.x - m.robot.x))[0];
        m.robot.kijk = Math.sign(doel.x - m.robot.x) || 1;
        let beste = [Infinity, 45, 0.7];
        for (let hoek = -20; hoek <= 84; hoek += 4) for (let k = 0.2; k <= 1; k += 0.04) {
          m.robot.hoek = hoek;
          const [x, y] = m.voorspel(k, 600).pop() || [m.robot.x, m.robot.y];
          const d = Math.hypot(x - doel.x, y - doel.y + 13);
          if (d < beste[0]) beste = [d, hoek, k];
        }
        schiet(m, SPIJKER, beste[1], beste[2]);
        naarBeurt(m);
      }
      assert.strictEqual(m.fase, 'einde', arena.id);
      assert(m.levend(m.winnaar).length > 0 && m.levend(1 - m.winnaar).length === 0);
      volgorde.forEach(([team, , wind, ronde], i) => {
        assert.strictEqual(team, i % 2);
        if (i % 2) assert.deepStrictEqual([wind, ronde], [volgorde[i - 1][2], volgorde[i - 1][3]]);
      });
      const vast = t => t.cellen.reduce((s, c) => s + c, 0);
      const vers = nieuw({ arena });
      assert(vast(m.wereld.terrein) < vast(vers.wereld.terrein));
      assert(vers.wereld.robots.every(r => r.hp === 100 && r.leeft));
      assert.deepStrictEqual(vers.teams.map(t => t.voorraad), [VOORRAAD, VOORRAAD]);
      assert.strictEqual(vers.klok, 30);
    }
  },
  'beurtvolgorde: ploegen wisselen af en elke ploeg neemt de volgende levende robot'() {
    const m = nieuw(), namen = [];
    for (let i = 0; i < 10; i++) {
      naarSturen(m);
      namen.push(m.robot.naam);
      if (i === 5) m.wereld.schakelUit(m.teams[0].robots[1], 'schade');   // Ratel valt weg
      m.klok = DT;
      m.stap(STIL);
      naarBeurt(m);
    }
    assert.deepStrictEqual(namen, ['Bout', 'Moer', 'Ratel', 'Wig', 'Spoel', 'Klink', 'Bout', 'Moer', 'Spoel', 'Wig']);
  },
  'krater: grond verdwijnt en een robot valt erdoor in het water'() {
    const m = nieuw(); naarSturen(m);
    const r = m.teams[1].robots[1];
    assert(m.wereld.terrein.vast(r.x, r.y));
    for (let y = r.y; y < 980; y += 25) m.wereld.terrein.krater(r.x, y, 40);
    assert(!m.wereld.terrein.vast(r.x, r.y));
    tot(m, () => !r.leeft, STIL, 5);
    assert(logboek.some(([s, g]) => s === 'uit' && g.robot === r && g.reden === 'water'));
  },
  'snel projectiel schiet niet door een dun platform'() {
    const m = nieuw(); naarSturen(m);
    const w = m.wereld;
    w.terrein.cellen.fill(0);
    w.terrein.vul([[400, 500], [900, 500], [900, 502], [400, 502]]);   // slechts 2 px dik
    const g = BB.GADGETS[SPIJKER];
    for (const vy of [1000, 4000, 9000]) {
      const p = { gadget: g, eigenaar: null, x: 650, y: 300, vx: 0, vy, lont: Infinity, vrij: true, ligt: false };
      w.projectielen = [p];
      logboek.length = 0;
      while (w.projectielen.length) w.stapProjectiel(p);
      const klap = logboek.find(([s]) => s === 'klap');
      assert(klap && klap[1].y < 502, `vy ${vy}: ${klap && klap[1].y}`);
      w.terrein.vul([[400, 500], [900, 500], [900, 502], [400, 502]]);
    }
  },
  'wind: licht drijft verder af dan zwaar, voorspelling volgt het echte schot'() {
    const drift = i => {
      const eind = wind => {
        const m = nieuw(); naarSturen(m);
        m.wereld.wind = wind; m.robot.hoek = 60; m.kiesGadget(i);
        return m.voorspel(0.8, 120).pop()[0];
      };
      return eind(1) - eind(0);
    };
    assert(drift(SPIJKER) > drift(PULS) && drift(PULS) > drift(VEER) && drift(VEER) > 0);
    for (const i of [SPIJKER, VEER, PULS]) {
      const m = nieuw(); naarSturen(m);
      m.wereld.wind = -0.7; m.kiesGadget(i); m.robot.hoek = 55;
      const baan = m.voorspel(0.6);
      assert(baan.length > 40);
      const p = schiet(m, i, 55, 0.6);
      for (const [x, y] of baan) { m.stap(STIL); assert(Math.hypot(p.x - x, p.y - y) < 1e-9); }
    }
  },
  'tijdverlies: beurt eindigt zonder schot, ook tijdens het laden'() {
    const m = nieuw({ beurttijd: 5 }); naarSturen(m);
    m.begintLaden();
    tot(m, () => m.fase === 'afwikkeling', STIL, 6);
    m.vuur();
    assert.strictEqual(gemeld('schot'), 0);
    naarBeurt(m);
    assert.strictEqual(m.team, 1);
  },
  'zelfuitschakeling door in het water te lopen'() {
    const m = nieuw(); naarSturen(m);
    const r = m.robot; r.x = 795; r.y = 760;
    tot(m, () => !r.leeft, { rechts: true }, 6);
    assert.strictEqual(m.fase, 'afwikkeling');
    naarBeurt(m);
    assert.strictEqual(m.team, 1);
    assert.strictEqual(m.levend(0).length, 2);
  },
  'laatste uitschakeling: juiste winnaar, en gelijkspel als iedereen tegelijk uitvalt'() {
    for (const [weg, winnaar] of [[[0], 1], [[1], 0], [[0, 1], -1]]) {
      const m = nieuw(); naarSturen(m);
      schiet(m, ANKER, 0, 0);
      for (const t of weg) for (const r of m.teams[t].robots) m.wereld.schakelUit(r, 'schade');
      naarBeurt(m);
      assert.strictEqual(m.fase, 'einde');
      assert.strictEqual(m.winnaar, winnaar);
    }
  },
  'voorraad raakt op: gadget weigert en de volgende beurt valt terug op de Spijkerbol'() {
    const m = nieuw(); naarSturen(m);
    m.teams[0].voorraad[VEER] = 1;
    schiet(m, VEER, 70, 0.3);
    assert.strictEqual(m.teams[0].voorraad[VEER], 0);
    naarBeurt(m); naarSturen(m); schiet(m, ANKER, 0, 0); naarBeurt(m); naarSturen(m);
    assert.strictEqual(m.team, 0);
    assert.strictEqual(m.ploeg.gadget, SPIJKER);
    assert(!m.kiesGadget(VEER));
    assert.strictEqual(m.teams[1].voorraad[ANKER], 1);
  },
  'Veerpot stuitert en barst na 3 s; Magneetpuls spaart terrein en HP'() {
    let m = nieuw(); naarSturen(m);
    schiet(m, VEER, 60, 0.35);
    const t = tot(m, () => gemeld('klap') === 1);
    assert(Math.abs(t - 3) < 0.05, 'lont ' + t);
    assert(gemeld('stuit') >= 1);
    m = nieuw(); naarSturen(m);
    const doel = m.teams[1].robots[1], x = doel.x, voor = m.wereld.terrein.cellen.slice();
    m.wereld.ontplof({ gadget: BB.GADGETS[PULS] }, x - 30, doel.y - 10);
    for (let i = 0; i < 60; i++) m.stap(STIL);
    assert(doel.x > x + 40 && doel.hp === 100);
    assert(voor.every((c, i) => c === m.wereld.terrein.cellen[i]));
  },
  'Ankerklem dempt elke terugslag tot de volgende eigen beurt'() {
    const duw = anker => {
      const m = nieuw(), r = m.teams[1].robots[1]; r.anker = anker;
      m.wereld.ontplof({ gadget: BB.GADGETS[PULS] }, r.x - 30, r.y - 10);
      const v = Math.hypot(r.vx, r.vy);
      r.vx = r.vy = 0;
      m.wereld.ontplof({ gadget: BB.GADGETS[PULS] }, r.x - 30, r.y - 10);
      assert(Math.abs(Math.hypot(r.vx, r.vy) - v) < 1e-9, 'de tweede klap duwt even hard');
      return [v, r.anker];
    };
    const [vrij] = duw(false), [vast, over] = duw(true);
    assert(Math.abs(vast / vrij - 0.25) < 1e-9 && over === true);
    const m = nieuw(); naarSturen(m);
    const r = m.robot; schiet(m, ANKER, 0, 0);
    let beurten = 0;
    while (m.robot !== r || beurten === 0) { naarBeurt(m); if (m.robot !== r) assert(r.anker); beurten++; if (m.robot === r) break; naarSturen(m); schiet(m, SPIJKER, 88, 0.06 + 0.3); m.wereld.projectielen = []; }
    assert.strictEqual(r.anker, false);
  },
  'Knikkerton: vijf knikkers ontploffen elk apart, ook na een voltreffer niet meteen op dezelfde robot'() {
    const m = nieuw(); naarSturen(m);
    schiet(m, KNIKKERS, 60, 0.35);
    tot(m, () => gemeld('klap') === 1);
    assert.strictEqual(m.wereld.projectielen.length, 5);
    tot(m, () => !m.wereld.projectielen.length);
    assert.strictEqual(gemeld('klap') + gemeld('plons'), 6);
    const n = nieuw(), r = n.teams[1].robots[1];
    n.wereld.ontplof({ gadget: BB.GADGETS[KNIKKERS] }, r.x, r.y - 13);
    assert.strictEqual(r.hp, 75);
  },
  'Boorkever graaft door een muur en ontploft erachter; een Spijkerbol blijft ervoor'() {
    const probeer = (gadget, dik) => {
      const m = nieuw(); naarSturen(m);
      const w = m.wereld; w.terrein.cellen.fill(0); w.wind = 0;
      w.terrein.vul([[300, 600], [900, 600], [900, 700], [300, 700]]);
      w.terrein.vul([[500, 300], [500 + dik, 300], [500 + dik, 600], [500, 600]]);
      Object.assign(m.robot, { x: 440, y: 600, kijk: 1 });
      schiet(m, gadget, 10, 0.9);
      tot(m, () => gemeld('klap') === 1);
      return [logboek.find(([s]) => s === 'klap')[1].x, w.terrein];
    };
    assert(probeer(SPIJKER, 60)[0] < 500);
    const [x, t] = probeer(KEVER, 60);
    assert(x > 540 && x < 575, 'ontplofte op ' + x);
    assert(Array.from({ length: 60 }, (_, i) => i).every(i => [...Array(60)].some((_, j) => !t.vast(500 + i, 540 + j))), 'geen doorlopende gang');
    assert(probeer(KEVER, 400)[0] < 700, 'de veer raakt op');
  },
  'Pakjesregen: vijf pakjes vallen rond het signaal, onder een dak ben je veilig'() {
    const m = nieuw(); naarSturen(m);
    const w = m.wereld, r = m.teams[1].robots[1]; w.wind = 0;
    w.terrein.cellen.fill(0);
    w.terrein.vul([[200, 700], [1800, 700], [1800, 760], [200, 760]]);
    w.terrein.vul([[900, 300], [1200, 300], [1200, 380], [900, 380]]);
    Object.assign(r, { x: 1040, y: 700 });
    w.inslag({ gadget: BB.GADGETS[PAKJES] }, 1040, 690);
    assert.deepStrictEqual([w.projectielen.length, gemeld('signaal')], [5, 1]);
    tot(m, () => !w.projectielen.length, STIL, 5);
    const x = logboek.filter(([s]) => s === 'klap').map(([, g]) => g.x);
    assert(x.length === 5 && x.every(v => Math.abs(v - 1040) <= 72.01) && r.hp === 100);
    w.terrein.krater(1040, 340, 150);
    w.inslag({ gadget: BB.GADGETS[PAKJES] }, 1040, 690);
    tot(m, () => !w.projectielen.length, STIL, 5);
    assert(r.hp < 100);
  },
  'Koekenpan raakt enkel wie vlak voor je staat, en slaat in de mikrichting'() {
    const mep = (dx, hoek) => {
      const m = nieuw(); naarSturen(m);
      const r = m.teams[1].robots[1];
      Object.assign(r, { x: m.robot.x + dx, y: m.robot.y }); m.robot.kijk = 1;
      schiet(m, PAN, hoek, 1);
      return [r.hp, r.vx, r.vy, gemeld('mep'), gemeld('mis')];
    };
    const [hp, vx, vy, raak] = mep(30, 45);
    assert(hp === 70 && raak === 1 && vx > 400 && vy < -400);
    assert.deepStrictEqual(mep(70, 45).slice(3), [0, 1]);
    assert.deepStrictEqual(mep(-30, 45).slice(3), [0, 1]);
  },
  'Stoomketel: blijft liggen, wie wegloopt is na 4 s ongedeerd, wie blijft staan niet'() {
    for (const [stuur, veilig] of [[{ links: true }, true], [STIL, false]]) {
      const m = nieuw(); naarSturen(m);
      const w = m.wereld, r = m.robot; w.terrein.cellen.fill(0);
      w.terrein.vul([[100, 700], [1900, 700], [1900, 900], [100, 900]]);
      Object.assign(r, { x: 900, y: 700, vx: 0, vy: 0 });
      const p = schiet(m, KETEL, 20, 1), t = tot(m, () => gemeld('klap') === 1, stuur, 6);
      assert(Math.abs(t - 4) < 0.05 && Math.abs(p.x - 900) < 30, `${t} s op ${p.x}`);
      assert.strictEqual(r.hp === 100, veilig, 'HP ' + r.hp);
    }
  },
  'Flitspoort verhuist de schutter in elke arena naar een vrije plaats, zonder schade'() {
    for (const arena of BB.ARENAS) for (const [hoek, kracht] of [[30, 0.5], [60, 0.9], [80, 0.4], [-20, 0.6], [15, 1]]) {
      const m = nieuw({ arena }); naarSturen(m);
      const r = m.robot, w = m.wereld, voor = w.terrein.cellen.slice();
      schiet(m, POORT, hoek, kracht);
      tot(m, () => !w.projectielen.length, STIL, 12);
      const flits = logboek.find(([s]) => s === 'flits');
      if (flits) assert(!w.botst(r.x, r.y) && r.x === flits[1].naarX, `${arena.id} ${hoek}`);
      else assert(gemeld('plons') + gemeld('mis') === 1);
      assert(r.hp === 100 && voor.every((c, i) => c === w.terrein.cellen[i]));
    }
  },
  'afwikkeling heeft een bovengrens'() {
    const m = nieuw(); naarSturen(m);
    schiet(m, ANKER, 0, 0);
    const r = m.teams[1].robots[0];
    const t = tot(m, () => { r.vx = 5; return m.fase !== 'afwikkeling'; }, STIL, 20);
    assert(t <= 12.1, 'duurde ' + t);
  },
  'springen haalt 56 px hoogte, lopen volgt trapjes niet hoger dan 6 px'() {
    const m = nieuw(); naarSturen(m);
    const r = m.robot; r.x = 300; r.y = 760; r.vx = r.vy = 0;
    tot(m, () => r.y === 704 && r.x < 280, { links: true, spring: true }, 4);
  },
  'opgaven: elke keuze geeft een kloppende som met vier verschillende antwoorden'() {
    const S = BB.sommen, alle = Object.keys(S.BEWERKINGEN), REKEN = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, ':': (a, b) => a / b };
    for (let jaar = 1; jaar <= 6; jaar++) for (let keus = 1; keus < 16; keus++) for (const max of S.GROOTTES) {
      const ops = alle.filter((_, i) => keus >> i & 1), gezien = new Set();
      for (let n = 0; n < 60; n++) {
        const s = S.maak({ jaar, ops, tot: max }), waar = `leerjaar ${jaar}, tot ${max}: ${s.q} = ${s.a}, ${s.opties}`;
        const [x, op, y] = s.q.split(' '), a = Number(x.replace(/\./g, '')), b = Number(y.replace(/\./g, ''));
        gezien.add(op);
        assert(ops.includes(op) && a > 0 && b > 0, waar);
        assert.strictEqual(REKEN[op](a, b), s.a, waar);
        assert.strictEqual(s.opties[s.goed], s.a, waar);
        assert(new Set(s.opties).size === 4 && s.opties.every(o => Number.isInteger(o) && o >= 0), waar);
        if (max) assert(Math.max(a, b, s.a) <= max, waar);
      }
      assert.strictEqual(gezien.size, ops.length);
    }
    assert.deepStrictEqual([1, 2, 3].map(j => S.standaard(j).join('')), ['+−', '+−×', '+−×:']);
    const volgende = S.reeks({ jaar: 2, ops: ['×'], tot: 0 }), acht = Array.from({ length: 8 }, () => volgende().q);
    assert.strictEqual(new Set(acht).size, 8);
  },
  'opgave: juist geeft de beurt, fout geeft ze door zonder schot, nadenken kost geen tijd'() {
    const m = nieuw({ vraag: BB.sommen.reeks({ jaar: 2, ops: ['×'], tot: 0 }) }), naarVraag = () => tot(m, () => m.fase === 'vraag');
    naarVraag();
    const x = m.robot.x;
    for (let i = 0; i < 40 / DT; i++) m.stap({ rechts: true, spring: true });
    m.begintLaden(); m.vuur();
    assert.deepStrictEqual([m.fase, m.klok, m.robot.x, m.lading, m.kiesGadget(VEER)], ['vraag', 30, x, null, false]);
    m.antwoord((m.vraag.goed + 1) % 4);
    m.antwoord(m.vraag.goed);                            // een tweede antwoord telt niet
    naarBeurt(m);
    assert.deepStrictEqual([m.team, m.robot.naam, m.ronde, gemeld('schot'), gemeld('antwoord')], [1, 'Moer', 1, 0, 1]);
    assert.deepStrictEqual(m.teams[0].voorraad, VOORRAAD);
    naarVraag(); m.antwoord(m.vraag.goed); naarSturen(m);
    assert.strictEqual(m.team, 1);
    schiet(m, SPIJKER, 45, 0.3);
    assert.strictEqual(gemeld('schot'), 1);
    naarBeurt(m);
    assert.deepStrictEqual([m.team, m.robot.naam, m.ronde], [0, 'Ratel', 2]);
    const o = nieuw({ modus: 'oefenen', vraag: () => assert.fail('oefenen stelt geen vraag') });
    naarSturen(o);
  },
  'ieder voor zich: 3 tot 6 spelers staan in elke arena apart, vrij en op vaste grond'() {
    for (const arena of BB.ARENAS) for (let n = 3; n <= 6; n++) for (let keer = 0; keer < 12; keer++) {
      const namen = Array.from({ length: n }, (_, i) => 'S' + i), m = nieuw({ arena, namen, figuren: namen.map((_, i) => i), modus: 'ieder' });
      const r = m.wereld.robots, x = r.map(q => q.x), waar = `${arena.id}, ${n} spelers`;
      assert.deepStrictEqual([r.map(q => q.naam), r.map(q => q.team), r.map(q => q.figuur)], [namen, namen.map((_, i) => i), namen.map((_, i) => i)], waar);
      assert(r.every(q => m.wereld.staat(q)) && new Set(x).size === n, waar);
      assert(x.some(v => v < 1000) && x.some(v => v > 1000), waar + ': iedereen op dezelfde helft');
      naarSturen(m);
      assert(r.every(q => q.hp === 100 && q.leeft), waar);
    }
  },
  'ieder voor zich: om de beurt, wie uitvalt slaat over, wind gelijk per ronde, eigen voorraad'() {
    const m = nieuw({ namen: ['A', 'B', 'C', 'D'], figuren: [0, 1, 2, 3], modus: 'ieder', start: 1 }), rij = [], wind = {};
    const speel = () => {
      naarSturen(m);
      rij.push(m.robot.naam + m.ronde);
      (wind[m.ronde] = wind[m.ronde] || new Set()).add(m.wereld.wind);
      const v = m.teams[m.volgende].naam;
      schiet(m, ANKER, 0, 0); naarBeurt(m);
      return v;
    };
    for (let i = 0; i < 4; i++) assert.strictEqual(speel(), 'CDAB'[i]);
    assert.deepStrictEqual(m.teams.map(t => t.voorraad[ANKER]), [1, 1, 1, 1]);
    for (const t of m.teams) t.voorraad[ANKER] = 9;
    speel();                                                       // B2; dan valt C uit bij de aankondiging van zijn beurt
    m.wereld.schakelUit(m.teams[2].robots[0], 'schade'); naarSturen(m);
    schiet(m, ANKER, 0, 0); naarBeurt(m);
    speel(); speel();
    m.wereld.schakelUit(m.teams[1].robots[0], 'schade');
    naarSturen(m); schiet(m, ANKER, 0, 0); naarBeurt(m);            // B begint de ronde en valt ook uit
    speel(); speel(); speel();
    assert.deepStrictEqual(rij, ['B1', 'C1', 'D1', 'A1', 'B2', 'D2', 'A2', 'D3', 'A3', 'D4']);
    assert(Object.values(wind).every(w => w.size === 1));
  },
  'ieder voor zich: de laatste wint, samen uitvallen is gelijkspel, met twee over speel je verder'() {
    for (const [weg, fase, winnaar] of [[[0, 1, 3], 'einde', 2], [[1, 2, 3], 'einde', 0], [[0, 1, 2, 3], 'einde', -1], [[1, 2], 'aankondiging', null]]) {
      const m = nieuw({ namen: ['A', 'B', 'C', 'D'], figuren: [0, 1, 2, 3], modus: 'ieder' }); naarSturen(m);
      schiet(m, ANKER, 0, 0);
      for (const t of weg) m.wereld.schakelUit(m.teams[t].robots[0], 'schade');
      naarBeurt(m);
      assert.deepStrictEqual([m.fase, m.winnaar], [fase, winnaar]);
      if (!winnaar && fase !== 'einde') assert.strictEqual(m.robot.naam, 'D');
    }
  },
  'ieder voor zich: volledige matchen met willekeurige spelers raken in elke arena uitgespeeld'() {
    let s = 5; const rnd = () => { s = (s * 48271) % 2147483647; return (s % 1000003) / 1000003; };
    BB.ARENAS.forEach((arena, a) => { for (const n of [3, 6]) {
      const namen = Array.from({ length: n }, (_, i) => 'S' + i), m = nieuw({ arena, namen, figuren: namen.map(() => 0), modus: 'ieder', start: a % n, toeval: rnd });
      for (const r of m.wereld.robots) r.hp = 40;
      let beurten = 0;
      for (; m.fase !== 'einde' && beurten < 400; beurten++) {
        naarSturen(m);
        assert(m.robot.leeft && m.robot.team === m.team);
        m.kiesGadget(Math.floor(rnd() * 10));
        m.robot.kijk = rnd() < 0.5 ? 1 : -1; m.robot.hoek = rnd() * 80; m.begintLaden(); m.lading = 0.2 + rnd() * 0.8; m.vuur(); naarBeurt(m);
      }
      assert.strictEqual(m.fase, 'einde', `${arena.id}, ${n} spelers`);
      assert.deepStrictEqual(m.teams.flatMap((_, t) => m.levend(t).length ? [t] : []), m.winnaar < 0 ? [] : [m.winnaar]);
    } });
  },
  'ieder voor zich: elke speler krijgt sommen van zijn eigen leerjaar, fout geeft de beurt aan de volgende'() {
    const gevraagd = [], m = nieuw({ namen: ['A', 'B', 'C'], figuren: [0, 1, 2], modus: 'ieder', vraag: t => { gevraagd.push(t); return { q: '1 + 1', a: 2, opties: [2, 3, 4, 5], goed: 0 }; } });
    for (let i = 0; i < 4; i++) { tot(m, () => m.fase === 'vraag'); m.antwoord(1); naarBeurt(m); }
    assert.deepStrictEqual([gevraagd, m.robot.naam, m.ronde, gemeld('schot')], [[0, 1, 2, 0], 'B', 2, 0]);
  },
  'oefenstand: onbeperkte voorraad en tijd, zelfde robot blijft aan zet'() {
    const m = nieuw({ modus: 'oefenen' }); naarSturen(m);
    const r = m.robot;
    for (let i = 0; i < 5; i++) { schiet(m, VEER, 80, 0.5); naarBeurt(m); if (m.fase === 'einde') break; naarSturen(m); assert.strictEqual(m.robot, r); r.x = 210; }
    assert.strictEqual(m.klok, Infinity);
    assert.strictEqual(m.teams[0].voorraad[VEER], Infinity);
    assert.strictEqual(m.teams[1].robots.filter(q => q.doelwit).length, 3);
  }
};

let fout = 0;
for (const [naam, f] of Object.entries(tests)) {
  try { f(); console.log('geslaagd  ' + naam); }
  catch (e) { fout++; console.log('MISLUKT   ' + naam + '\n          ' + (e.stack || e).split('\n').slice(0, 4).join('\n          ')); }
}
console.log(`\n${Object.keys(tests).length - fout}/${Object.keys(tests).length} geslaagd`);
process.exit(fout ? 1 : 0);
