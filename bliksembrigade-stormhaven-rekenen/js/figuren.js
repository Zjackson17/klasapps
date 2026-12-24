// Figuren: opwindbare blikken dieren. Elke tekening kijkt naar rechts, (0, 0) is het midden van de voeten.
(function (BB) {
  'use strict';
  const { cirkel, pad, verloop, ploegteken, gadget } = BB.teken, TAU = Math.PI * 2, LIJN = '#1a1d22';

  function vlak(c, kleur) { c.fillStyle = kleur; c.fill(); c.strokeStyle = LIJN; c.lineWidth = 1.4; c.stroke(); }
  function ei(c, x, y, rx, ry, kleur, draai = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, draai, 0, TAU); vlak(c, kleur); }
  function vlek(c, x, y, rx, ry, kleur) { c.fillStyle = kleur; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }
  function blok(c, x, y, b, h, r, kleur) { c.beginPath(); c.roundRect(x, y, b, h, r); vlak(c, kleur); }
  function punt(c, punten, kleur) { pad(c, punten); vlak(c, kleur); }
  function streep(c, dikte, kleur, teken) { c.beginPath(); teken(); c.lineCap = 'round'; c.strokeStyle = LIJN; c.lineWidth = dikte + 2.6; c.stroke(); c.strokeStyle = kleur; c.lineWidth = dikte; c.stroke(); c.lineCap = 'butt'; }

  // s: { kx, ky: kijkrichting, dicht, blij, bang, moe }
  function oog(c, x, y, r, s, lijn = LIJN) {
    if (s.blij || s.dicht) {
      c.strokeStyle = lijn; c.lineWidth = 1.9; c.beginPath();
      if (s.blij) c.arc(x, y + r * 0.45, r * 0.85, Math.PI * 1.1, Math.PI * 1.9); else { c.moveTo(x - r * 0.8, y + 0.5); c.lineTo(x + r * 0.8, y + 0.5); }
      c.stroke(); return;
    }
    const R = s.bang ? r * 1.2 : r, px = x + s.kx * R * 0.4, py = y + s.ky * R * 0.4;
    cirkel(c, x, y, R); vlak(c, '#fffdf4');
    c.fillStyle = '#14181a'; cirkel(c, px, py, R * (s.bang ? 0.32 : 0.54)); c.fill();
    c.fillStyle = '#fff'; cirkel(c, px - R * 0.17, py - R * 0.2, R * 0.19); c.fill();
    if (s.moe) { c.beginPath(); c.arc(x, y, R, Math.PI, 0); c.closePath(); vlak(c, s.lid); }
  }

  function mond(c, x, y, b, s, lijn = LIJN) {
    c.beginPath();
    if (s.bang) { c.ellipse(x, y + 0.8, b * 0.32, b * 0.42, 0, 0, TAU); c.fillStyle = '#5b1f24'; c.fill(); }
    else if (s.blij) { c.arc(x, y - 0.5, b * 0.5, 0, Math.PI); c.closePath(); c.fillStyle = '#7a262c'; c.fill(); }
    else if (s.moe) c.arc(x, y + b * 0.5, b * 0.5, Math.PI * 1.15, Math.PI * 1.85);
    else c.arc(x, y - b * 0.45, b * 0.55, Math.PI * 0.15, Math.PI * 0.85);
    c.strokeStyle = lijn; c.lineWidth = 1.3; c.stroke();
  }

  function voeten(c, s, x, kleur, b = 5) { for (const k of [-1, 1]) ei(c, k * x + 1 + k * s.pas * 2.2, -2 - Math.max(0, k * s.pas) * 2, b, 2.4, kleur); }

  // ---------- de acht figuren ----------
  // hoed: [x, y, breedte] van de kruin; sjaal: [y, breedte]

  BB.FIGUREN = [
    { naam: 'Blikkie', kleur: '#8fb07c', donker: '#55744f', hoed: [0, -26.5, 20], sjaal: [-8, 25],
      lijf(c, s) {
        voeten(c, s, 6, '#3a4640');
        blok(c, -12, -27, 24, 23, 4.5, verloop(c, -27, -4, '#a9c795', '#7fa06f', '#55744f'));
        c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-9, -25.4, 18, 1.6);
        blok(c, -8, -24, 19, 13, 4, '#16211e');
        for (const x of [-9.6, 9.6]) vlek(c, x, -6, 0.9, 0.9, '#33463a');
        oog(c, -2.4, -18, 3.8, s, '#ffe7ae'); oog(c, 6, -18, 3.8, s, '#ffe7ae');
        mond(c, 1.8, -13, 5, s, '#ffe7ae');
      } },
    { naam: 'Kwaak', kleur: '#74c447', donker: '#3f8a2d', hoed: [1, -30.5, 14], sjaal: [-9.5, 21],
      lijf(c, s) {
        ei(c, -9, -5, 5.5, 4.6, '#5aa838', -0.5);
        voeten(c, s, 7.5, '#f0b13a', 6);
        ei(c, 0, -9, 10.5, 8, verloop(c, -17, -1, '#8bd75c', '#4f9b33'));
        vlek(c, 2.5, -7, 6, 5, '#dff2a8');
        for (const x of [-5.2, 7.4]) ei(c, x, -26, 5.6, 5.4, '#74c447');
        ei(c, 1, -19.5, 13, 8, verloop(c, -27, -11, '#8bd75c', '#5fae3a'));
        vlek(c, 1, -25, 6, 3, '#83d052');
        oog(c, -4.8, -26, 4.4, s); oog(c, 7.8, -26, 4.4, s);
        mond(c, 3, -16, 13, s);
        for (const x of [-8, 11]) vlek(c, x, -18, 1.8, 1.2, 'rgba(255,130,110,.6)');
      } },
    { naam: 'Oehoe', kleur: '#9c74c4', donker: '#5f3f88', hoed: [1, -28, 15], sjaal: [-9.5, 22],
      lijf(c, s) {
        voeten(c, s, 4.5, '#f0a53a', 4);
        punt(c, [[-10, -22], [-11.5, -34], [-3, -27]], '#7d57a6'); punt(c, [[12, -22], [13.5, -34], [5, -27]], '#7d57a6');
        ei(c, 0.5, -15, 12.2, 13.6, verloop(c, -29, -2, '#b08ad6', '#8a62b4', '#6a4794'));
        vlek(c, 3, -8.5, 7.5, 6.5, '#ead9f2');
        c.strokeStyle = '#a584c4'; c.lineWidth = 1.1; c.beginPath();
        for (const [x, y] of [[0, -6], [5, -6], [2.5, -3.4]]) { c.moveTo(x - 1.4, y - 1); c.lineTo(x, y + 0.6); c.lineTo(x + 1.4, y - 1); }
        c.stroke();
        for (const x of [-4.2, 6.6]) vlek(c, x, -20, 6.4, 6.4, '#e6cff0');
        oog(c, -3.8, -20, 5, s); oog(c, 6.6, -20, 5, s);
        punt(c, [[-0.4, -17.5], [4, -17.5], [2, s.bang ? -10.5 : -12.5]], '#f0a53a');
        ei(c, -9.5, -11, 3.6, 7.4, '#7d57a6', 0.25 + s.zwaai);
      } },
    { naam: 'Knip', kleur: '#e8573d', donker: '#99291d', hoed: [0.8, -29.5, 13], sjaal: [-6.5, 25],
      lijf(c, s) {
        for (const k of [-1, 1]) for (let i = 0; i < 3; i++) streep(c, 1.8, '#c23f2a', () => {
          const x = k * (6 + i * 4), stap = Math.sin(s.loop + i * 2 + k) * (s.loop ? 1.8 : 0);
          c.moveTo(k * (4 + i * 2.4), -6); c.lineTo(x + k * 1.5, -6.5); c.lineTo(x + stap, -0.8);
        });
        for (const x of [-4.6, 6.2]) streep(c, 1.8, '#e8573d', () => { c.moveTo(x, -16); c.lineTo(x, -23); });
        ei(c, 0, -11, 14, 8.6, verloop(c, -20, -3, '#ff8261', '#e0482f', '#b5321f'));
        for (const [x, y] of [[-8, -14], [-10, -10.5], [9.5, -14.5]]) vlek(c, x, y, 1.2, 1, 'rgba(255,220,190,.7)');
        for (const x of [-4.6, 6.2]) { ei(c, x, -24.5, 4.7, 4.7, '#e8573d'); oog(c, x, -24.5, 4.7, s); }
        mond(c, 1.5, -11.5, 8, s);
        const open = 0.35 + 0.25 * Math.sin(s.tijd * (s.bang ? 14 : 3));
        for (const [x, y, a] of [[-15.5, -17, Math.PI * 1.35], [15.5, -16, -0.9]]) {
          c.beginPath(); c.moveTo(x, y); c.arc(x, y, 5.6, a + open, a - open + TAU); c.closePath(); vlak(c, '#f0694c');
        }
      } },
    { naam: 'Slier', kleur: '#ec7fae', donker: '#a33f70', hoed: [0, -31, 17], sjaal: [-9.5, 22],
      lijf(c, s) {
        for (let i = 0; i < 4; i++) streep(c, 3.6, i % 2 ? '#ec7fae' : '#d8659a', () => {
          const x = -8 + i * 5.4, z = Math.sin(s.tijd * 3.2 + i * 1.4 + s.loop) * 2;
          c.moveTo(x, -9); c.quadraticCurveTo(x + z, -4, x + (i - 1.5) * 2 - z, -1.6);
        });
        blok(c, -12, -31, 24, 23.5, [12, 12, 7, 7], verloop(c, -31, -8, '#ffa9cb', '#ec7fae', '#cf5a90'));
        for (const [x, y, r] of [[-7.5, -25, 1.9], [-8.6, -20, 1.2], [-3.5, -28, 1.3]]) vlek(c, x, y, r, r, 'rgba(255,235,245,.7)');
        oog(c, -2.6, -19.5, 4.9, s); oog(c, 7, -19.5, 4.9, s);
        mond(c, 2.4, -12.6, 6, s);
        for (const x of [-7.5, 10.3]) vlek(c, x, -14.6, 1.7, 1.1, 'rgba(200,50,90,.45)');
      } },
    { naam: 'Waggel', kleur: '#41536f', donker: '#1f2a3d', hoed: [0.8, -29, 17], sjaal: [-12, 20],
      lijf(c, s) {
        voeten(c, s, 4.6, '#f2a03a', 5);
        ei(c, 0, -15, 11.4, 14, verloop(c, -29, -2, '#566b8c', '#36465f', '#232f44'));
        vlek(c, 3, -8.8, 7.4, 7.6, '#fbf6ea'); vlek(c, 0.8, -20.5, 4.8, 5.4, '#fbf6ea'); vlek(c, 6.4, -20.5, 4.4, 5.4, '#fbf6ea');
        oog(c, 0.2, -21.6, 3.9, s); oog(c, 7.4, -21.6, 3.7, s);
        if (s.bang || s.blij) punt(c, [[1.6, -16], [9, -12.4], [3, -13]], '#d9822a');
        punt(c, [[1, -18], [11.8, -16 - (s.bang ? 1.4 : 0)], [2, -14.6]], '#f2a03a');
        ei(c, -8.6, -12, 3.2, 7.8, '#2b384f', 0.3 + s.zwaai);
      } },
    { naam: 'Vonk', kleur: '#6a78dd', donker: '#363f8f', hoed: [0.5, -29, 14], sjaal: [-12.5, 19],
      lijf(c, s) {
        const zw = Math.sin(s.tijd * 2.6) * 2;
        streep(c, 4, '#5563c4', () => { c.moveTo(-6, -5); c.quadraticCurveTo(-16, -1, -18, -9 + zw); });
        punt(c, [[-21.5, -8 + zw], [-14.5, -9 + zw], [-18.5, -16 + zw]], '#ff9a4a');
        c.save(); c.translate(-7, -15); c.rotate(-s.zwaai * 0.9);
        punt(c, [[0, 0], [-13, -11], [-12, -3], [-8, -3.6], [-6, 2]], '#ff9a4a'); c.restore();
        voeten(c, s, 5, '#5563c4', 4.6);
        ei(c, -0.5, -9.5, 10, 8.4, verloop(c, -18, -1, '#7f8cf0', '#4a56b8'));
        vlek(c, 2.6, -7.4, 5.8, 5.6, '#ffe2b8');
        c.strokeStyle = '#e0ae72'; c.lineWidth = 1; c.beginPath(); for (const y of [-9, -6.2, -3.6]) { c.moveTo(-1, y); c.lineTo(6.6, y); } c.stroke();
        for (const x of [-7.4, 6.8]) punt(c, [[x - 1, -26], [x + (x < 0 ? -4 : 5), -35], [x + 4, -28]], '#fff0cf');
        blok(c, -10, -29, 20, 15.5, 7.5, verloop(c, -29, -14, '#8d99f5', '#5d6ad0'));
        ei(c, 9.4, -17.2, 6.4, 4.4, '#7986ea');
        vlek(c, 12.6, -18.8, 0.9, 0.9, LIJN); vlek(c, 9.4, -19.2, 0.9, 0.9, LIJN);
        mond(c, 9, -15.4, 6, s);
        oog(c, -2, -22.8, 4.4, s); oog(c, 6.4, -23.4, 4.4, s);
      } },
    { naam: 'Snor', kleur: '#b8aea4', donker: '#6d635b', hoed: [1, -29, 11], sjaal: [-11, 18],
      lijf(c, s) {
        const zw = Math.sin(s.tijd * 2) * 3;
        streep(c, 3.4, '#9a9087', () => { c.moveTo(-7, -4); c.bezierCurveTo(-17, -3, -12 + zw, -14, -18 + zw, -19); });
        voeten(c, s, 5, '#efe8df', 4);
        ei(c, 0, -8.5, 9.4, 7.8, verloop(c, -16, -1, '#c9c0b6', '#8f857b'));
        vlek(c, 2.6, -6.8, 5, 5, '#f6f0e6');
        for (const [a, b, d] of [[-10, -9.5, -2], [12, 12, 4]]) punt(c, [[a, -22], [b, -36], [d, -28]], '#a89e94');
        for (const [a, b, d] of [[-8, -8.4, -4.4], [10.2, 10.8, 6.4]]) { c.fillStyle = '#f0a0a0'; pad(c, [[a, -26], [b, -32.4], [d, -28]]); c.fill(); }
        ei(c, 1, -20.6, 12.6, 9.2, verloop(c, -30, -12, '#d2c9bf', '#a89e94'));
        c.strokeStyle = '#6d635b'; c.lineWidth = 1.7; c.beginPath(); for (const y of [-22, -19]) { c.moveTo(-11, y); c.lineTo(-7.6, y + 0.6); } c.stroke();
        vlek(c, 3, -16, 5.6, 3.6, '#f6f0e6');
        oog(c, -2.6, -22, 4.4, s); oog(c, 7.6, -22, 4.4, s);
        punt(c, [[1.4, -18.2], [4.8, -18.2], [3.1, -16.2]], '#f07f86');
        mond(c, 3.1, -14.6, 5, s);
        c.strokeStyle = LIJN; c.lineWidth = 0.9; c.beginPath();
        for (const [x, k] of [[-3, -1], [9, 1]]) for (const y of [-1.4, 0.8]) { c.moveTo(x, -16 + y * 0.5); c.lineTo(x + k * 8, -16 + y * 1.8); }
        c.stroke();
      } }
  ];

  // ---------- wat elk figuur draagt ----------

  // De drie leden van een ploeg herken je aan hun hoofddeksel, de ploeg aan kleur en teken.
  function hoed(c, nr, team, [x, y, b]) {
    const { kleur, donker } = BB.PLOEGEN[team], h = b / 2;
    c.save(); c.translate(x, y);
    if (nr === 1) {              // muts met bol
      c.beginPath(); c.moveTo(-h, 0); c.bezierCurveTo(-h, -h * 1.7, h, -h * 1.7, h, 0); c.closePath(); vlak(c, kleur);
      ei(c, 0, -h * 1.3, 3, 3, '#fffdf4');
      blok(c, -h - 1, -2.4, b + 2, 4.4, 2, '#fffdf4');
    } else if (nr === 2) {       // pet met klep
      blok(c, h - 3, -2.6, 9, 3.2, 1.6, donker);
      c.beginPath(); c.arc(0, 0.4, h, Math.PI, 0); c.closePath(); vlak(c, kleur);
      vlek(c, 0, -h, 1.3, 1, donker);
    } else {                     // werkhelm
      c.beginPath(); c.arc(0, 0, h, Math.PI, 0); c.closePath(); vlak(c, kleur);
      blok(c, -2, -h - 1.4, 4, h, 1.6, donker);
      blok(c, -h - 2.6, -1.4, b + 6, 3, 1.5, kleur);
    }
    c.restore();
  }

  // De sjaal wappert mee met de stormvlaag.
  function sjaal(c, team, [y, b], vlaag, tijd) {
    const { kleur, donker } = BB.PLOEGEN[team], h = b / 2, golf = Math.sin(tijd * (4 + Math.abs(vlaag) * 12)) * (0.8 + Math.abs(vlaag) * 1.6);
    const ex = -h - 3 + vlaag * 7, ey = y + 8 - Math.abs(vlaag) * 7 + golf;
    punt(c, [[-h + 1, y - 1], [ex - 1.5, ey - 1], [ex + 1.5, ey + 2.4], [-h + 3, y + 2]], donker);
    blok(c, -h, y - 2.2, b, 4.6, 2.3, kleur);
  }

  function sleutel(c, draai) {   // opwindsleutel op de rug
    const w = 0.3 + 0.7 * Math.abs(Math.cos(draai));
    c.fillStyle = '#c9a659'; c.strokeStyle = LIJN; c.lineWidth = 1.3;
    c.beginPath(); c.rect(-15.5, -14.6, 6, 2.2); c.fill(); c.stroke();
    for (const k of [-1, 1]) { c.beginPath(); c.ellipse(-16.5, -13.5 + k * 3.6 * w, 2.4, 3.4 * w, 0, 0, TAU); c.fill(); c.stroke(); }
  }

  // ---------- een robot in het veld ----------

  // beeld: { knijp, kantel, stap, zwiep, blij, bang, mep, doel }: alleen uiterlijk, de simulatie weet hier niets van.
  function robot(c, r, beeld, tijd, wind, actief) {
    c.save();
    c.translate(r.x, r.y); c.scale(1.2, 1.2);   // zo valt de omtrek samen met de botsdoos plus een projectiel
    if (r.anker) {                 // klemmen grijpen in de grond
      streep(c, 2.6, '#c9d3c6', () => { for (const k of [-1, 1]) { c.moveTo(k * 9, -10); c.lineTo(k * 19, -7); c.lineTo(k * 16, 4); } });
      ei(c, 0, -10, 13, 3, '#8b978c');
    }
    const adem = Math.sin(tijd * 2.6 + r.x) * 0.016, juich = beeld.blij > 0 ? Math.abs(Math.sin(tijd * 11 + r.x)) * 6 : 0;
    c.translate(0, -juich);
    c.scale(1 + beeld.knijp * 0.5 - adem, 1 - beeld.knijp + adem);
    const pas = Math.sin(beeld.stap);
    c.translate(0, -13); c.rotate(beeld.kantel + pas * 0.07 + beeld.zwiep * 0.02); c.translate(0, 13);
    if (r.doelwit) return doelwit(c);

    c.scale(r.kijk, 1);
    const f = BB.FIGUREN[r.figuur], moe = r.hp < 35, d = beeld.doel;
    const kx = d ? (d.x - r.x) * r.kijk : 1, ky = d ? d.y - r.y + 20 : -Math.sin(r.hoek * Math.PI / 180), l = Math.hypot(kx, ky) || 1;
    sleutel(c, tijd * (beeld.stap ? 9 : 0.7));
    f.lijf(c, { tijd, pas, loop: beeld.stap, kx: kx / l, ky: ky / l, lid: f.kleur, moe, bang: beeld.bang, blij: beeld.blij > 0,
      dicht: (tijd * 0.6 + r.x * 0.013) % 3 < 0.07 || beeld.knijp > 0.12, zwaai: r.opGrond === false || beeld.blij > 0 ? Math.sin(tijd * 24) * 0.6 : 0 });
    if (r.team !== null) { sjaal(c, r.team, f.sjaal, wind * r.kijk, tijd + r.x); hoed(c, r.nr, r.team, f.hoed); }
    if (moe) { c.save(); c.translate(-6, -13); c.rotate(-0.5); blok(c, -4, -1.6, 8, 3.2, 1.4, '#f3d9b4'); c.restore(); }   // pleister

    if (actief) {                  // arm met het gekozen gadget
      const pan = actief.slag ? 1 : 0;
      c.translate(0, -12); c.rotate(-r.hoek * Math.PI / 180 - beeld.mep * 2.2);
      streep(c, 3.6, f.kleur, () => { c.moveTo(5, 0); c.lineTo(15, 0); });
      ei(c, 16.5, 0, 3, 3, f.donker);
      c.translate(21 + pan * 9, 0); gadget(c, actief.id, 5.4 + pan * 4);
    }
    c.restore();
  }

  function doelwit(c) {
    c.fillStyle = '#3b2a22'; c.fillRect(-2, -8, 4, 8); c.fillRect(-9, -3, 18, 3);
    for (const [r, k] of [[12, '#e9dcc2'], [8.5, '#a9432a'], [5, '#e9dcc2'], [2, '#a9432a']]) { c.fillStyle = k; cirkel(c, 0, -15, r); c.fill(); }
    c.strokeStyle = '#231712'; c.lineWidth = 1.3; cirkel(c, 0, -15, 12); c.stroke();
    c.restore();
  }

  BB.teken.robot = robot;
})(globalThis.BB = globalThis.BB || {});
