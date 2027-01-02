// Camera, effecten en het samenstellen van elk beeld. Leest de match, wijzigt ze nooit.
(function (BB) {
  'use strict';
  const T = BB.teken, { b: WB, h: WH, water: WATER } = BB.WERELD, TAU = Math.PI * 2;
  const LETTER = 'Bahnschrift, "DIN Alternate", "Arial Narrow", sans-serif';
  const klem = (v, a, b) => Math.max(a, Math.min(b, v));

  class Weergave {
    constructor(canvas) {
      this.canvas = canvas;
      this.c = canvas.getContext('2d');
      this.rustig = matchMedia('(prefers-reduced-motion: reduce)');
      this.ver = T.skyline(3, '#a4583a', 330);
      this.nabij = T.skyline(11, '#6d3828', 250);
      this.wolk = T.wolken();
      this.tijd = 0;
      this.wolkX = 0;
      this.cam = { x: WB / 2, y: 640, zoom: 1 };   // zoom: factor die de speler kiest
      const rnd = T.toeval(9);
      this.vlagen = Array.from({ length: 70 }, () => ({ x: rnd(), y: rnd(), d: 0.4 + rnd() * 0.6 }));
      this.pasAan();
    }

    pasAan() {
      this.b = innerWidth; this.h = innerHeight;
      this.dpr = Math.min(2, devicePixelRatio || 1);
      this.canvas.width = Math.round(this.b * this.dpr);
      this.canvas.height = Math.round(this.h * this.dpr);
      this.basis = klem(Math.min(this.b / 1100, this.h / 580), 0.55, 1.8);
      this.paneel = this.h > this.b ? klem(this.h - 437, 0, 230) : 0;   // rechtop dekt de bediening de onderkant af; op een lage gsm schuift het beeld minder op, anders staat het figuur achter de klok
      this.lucht = T.verloop(this.c, 0, this.h, '#2e1a1a', '#6b3024', '#bb6636', '#eba461', '#f4c98c');
    }

    nieuweMatch(match) {
      this.match = match;
      this.huid = new T.Terreinbeeld(match.arena, match.wereld.terrein);
      this.achter = T.achterbouw(match.arena);
      this.beelden = new Map(match.wereld.robots.map(r => [r, { knijp: 0, kantel: 0, stap: 0, zwiep: 0, blij: 0, bang: false, mep: 0, doel: null }]));
      this.deeltjes = [];
      this.ringen = [];
      this.teksten = [];
      this.trauma = 0;
      this.vast = null;          // plek waar de camera even blijft hangen na een inslag
      this.vrij = false;         // de speler kijkt zelf rond
      this.cam.x = match.robot.x;
      this.cam.y = match.robot.y - 60;
    }

    // ---------- effecten ----------

    spat(n, x, y, maak) {
      if (this.deeltjes.length > 600) return;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * TAU, v = Math.random();
        this.deeltjes.push({ x, y, t: 0, val: 500, krimp: true, ...maak(a, v) });
      }
    }

    schok(kracht) { if (!this.rustig.matches) this.trauma = Math.min(1, this.trauma + kracht); }

    tekst(x, y, tekst, kleur) { this.teksten.push({ x, y, tekst, kleur, t: 0 }); }

    gebeurtenis(soort, g) {
      const beeld = g.robot && this.beelden.get(g.robot);
      if (soort === 'klap') {
        const r = g.gadget.krater;
        this.schok(r > 40 ? 0.85 : 0.4);
        this.ringen.push({ x: g.x, y: g.y, t: 0, duur: 0.28, r: r * 1.7, vol: true });
        this.spat(r * 0.5, g.x, g.y, (a, v) => ({ vx: Math.cos(a) * v * r * 9, vy: Math.sin(a) * v * r * 9 - 110, duur: 0.7 + v * 0.8, r: 1.5 + v * 3, kleur: v < 0.5 ? '#6b3a26' : '#2b1c16' }));
        this.spat(r * 0.4, g.x, g.y, (a, v) => ({ vx: Math.cos(a) * v * r * 12, vy: Math.sin(a) * v * r * 12, duur: 0.25 + v * 0.35, r: 2, kleur: '#ffd27a', val: 260 }));
        this.spat(r * 0.3, g.x, g.y, (a, v) => ({ vx: Math.cos(a) * v * 60, vy: Math.sin(a) * v * 40 - 34, duur: 1 + v, r: r * (0.2 + v * 0.3), kleur: 'rgba(48,34,30,.5)', val: -30, krimp: false }));
        this.vast = { x: g.x, y: g.y, t: 0.9 };
      } else if (soort === 'puls') {
        this.schok(0.3);
        for (let i = 0; i < 4; i++) this.ringen.push({ x: g.x, y: g.y, t: -i * 0.07, duur: 0.5, r: g.gadget.bereik });
        this.vast = { x: g.x, y: g.y, t: 0.9 };
      } else if (soort === 'schot') {
        this.spat(8, g.x, g.y, (a, v) => ({ vx: Math.cos(a) * v * 90, vy: Math.sin(a) * v * 90, duur: 0.35, r: 3, kleur: 'rgba(235,215,185,.6)', val: 0 }));
      } else if (soort === 'plons') {
        this.plons(g.x);
        this.vast = { x: g.x, y: g.y - 40, t: 0.8 };
      } else if (soort === 'schade') {
        this.tekst(g.robot.x, g.robot.y - 54, '−' + g.punten, '#ffd9a0');
        if (beeld) beeld.zwiep = 9;
        for (const [r, b] of this.beelden) if (r.team !== g.robot.team) b.blij = 1.3;   // de andere ploeg juicht
      } else if (soort === 'uit') {
        const { x, y } = g.robot;
        if (g.reden === 'water') this.plons(x);
        else {
          this.schok(0.3);
          this.spat(26, x, y - 13, (a, v) => ({ vx: Math.cos(a) * v * 260, vy: Math.sin(a) * v * 260 - 120, duur: 0.8 + v * 0.6, r: 2 + v * 3, kleur: v < 0.4 ? BB.FIGUREN[g.robot.figuur].kleur : v < 0.7 ? '#222b26' : BB.PLOEGEN[g.robot.team].kleur }));
        }
        this.tekst(x, Math.min(y, WATER) - 30, g.robot.doelwit ? 'Raak!' : g.robot.naam + ' valt uit', '#f4e6cc');
        this.vast = { x, y: Math.min(y, WATER) - 40, t: 1 };
      } else if (soort === 'landing' && beeld) beeld.knijp = Math.min(0.32, g.kracht / 1500);
      else if (soort === 'sprong' && beeld) beeld.knijp = -0.14;
      else if (soort === 'anker') this.tekst(g.robot.x, g.robot.y - 54, 'Vastgeklemd!', '#dfe8d8');
      else if (soort === 'ankerHoudt') this.tekst(g.robot.x, g.robot.y - 70, 'De klem houdt!', '#dfe8d8');
      else if (soort === 'signaal') {
        for (let i = 0; i < 3; i++) this.ringen.push({ x: g.x, y: g.y, t: -i * 0.15, duur: 0.6, r: 60 });
        this.tekst(g.x, g.y - 40, 'Pakjes onderweg!', '#ffd27a');
        this.vast = { x: g.x, y: g.y - 90, t: 3 };
      } else if (soort === 'mep') {
        this.schok(0.4);
        this.beelden.get(g.door).mep = 1;
        this.tekst(g.robot.x, g.robot.y - 74, 'BOINK!', '#fff1cf');
        this.spat(12, g.robot.x, g.robot.y - 14, (a, v) => ({ vx: Math.cos(a) * (120 + v * 160), vy: Math.sin(a) * (120 + v * 160), duur: 0.4, r: 2.6, kleur: '#ffd27a', val: 0 }));
      } else if (soort === 'mis') {
        beeld.mep = 1;
        this.tekst(g.robot.x, g.robot.y - 60, 'Mis!', '#fff1cf');
      } else if (soort === 'flits') {
        for (const [x, y] of [[g.x, g.y], [g.naarX, g.naarY]]) {
          for (let i = 0; i < 3; i++) this.ringen.push({ x, y: y - 13, t: -i * 0.08, duur: 0.45, r: 44 });
          this.spat(16, x, y - 13, (a, v) => ({ vx: Math.cos(a) * v * 170, vy: Math.sin(a) * v * 170, duur: 0.6, r: 2.6, kleur: v < 0.5 ? '#c58bff' : '#f3e6ff', val: 0 }));
        }
        this.vast = { x: g.naarX, y: g.naarY - 40, t: 0.9 };
      }
      else if (soort === 'fase') { this.vrij = false; if (g.fase !== 'afwikkeling') this.vast = null; }
    }

    plons(x) {
      this.spat(26, x, WATER, (a, v) => ({ vx: Math.cos(a) * v * 90, vy: -120 - v * 260, duur: 0.7 + v * 0.5, r: 1.5 + v * 2.5, kleur: '#9fc0bd', val: 620 }));
      this.ringen.push({ x, y: WATER, t: 0, duur: 0.7, r: 46, plat: true });
    }

    // ---------- tijd en camera ----------

    tik(dt) {
      const m = this.match, wind = m.wereld.wind;
      this.tijd += dt;
      this.wolkX += (4 + wind * 26) * dt;
      for (const v of this.vlagen) {
        v.x += wind * v.d * 0.75 * dt; v.y += 0.045 * v.d * dt;
        v.x -= Math.floor(v.x); v.y -= Math.floor(v.y);
      }
      this.trauma = Math.max(0, this.trauma - 1.5 * dt);
      for (const d of this.deeltjes) { d.t += dt; d.vy += d.val * dt; d.x += d.vx * dt; d.y += d.vy * dt; }
      this.deeltjes = this.deeltjes.filter(d => d.t < d.duur && !(d.val > 0 && d.y > WATER + 6 && d.vy > 0));
      for (const r of this.ringen) r.t += dt;
      this.ringen = this.ringen.filter(r => r.t < r.duur);
      for (const t of this.teksten) { t.t += dt; t.y -= 26 * dt; }
      this.teksten = this.teksten.filter(t => t.t < 1.5);
      for (const p of m.wereld.projectielen) if (p.boort)
        this.spat(2, p.x, p.y, (a, v) => ({ vx: -p.vx * v + Math.cos(a) * 60, vy: -p.vy * v + Math.sin(a) * 60 - 60, duur: 0.5, r: 1.5 + v * 2, kleur: '#6b3a26' }));
      else if (!p.ligt)
        this.spat(1, p.x, p.y, () => ({ vx: 0, vy: 0, duur: 0.4, r: 2.4, kleur: 'rgba(240,222,190,.35)', val: 0 }));
      const demp = Math.exp(-dt * 9);
      for (const [r, b] of this.beelden) {
        b.knijp *= demp; b.zwiep *= Math.exp(-dt * 4); b.mep *= Math.exp(-dt * 7); b.blij = Math.max(0, b.blij - dt);
        b.doel = m.wereld.projectielen[0] || null;    // iedereen volgt het schot, en schrikt als het dichtbij komt
        b.bang = !!b.doel && Math.hypot(b.doel.x - r.x, b.doel.y - r.y) < 230;
        b.stap = r.opGrond && Math.abs(r.vx) > 20 ? b.stap + dt * 17 : 0;
        const doel = r.opGrond ? 0 : klem(r.vx / 700, -0.5, 0.5);
        b.kantel += (doel - b.kantel) * (1 - demp);
      }
      this.volg(dt);
    }

    volg(dt) {
      const m = this.match, p = m.wereld.projectielen.find(q => q.gadget.id !== 'pakje');   // pakjes: het beeld wacht op de landingsplaats
      let doel, tempo = 4;
      if (this.vast) { this.vast.t -= dt; if (this.vast.t <= 0) this.vast = null; }
      if (this.vrij) return;
      if (p) { doel = { x: p.x + p.vx * 0.12, y: p.y + p.vy * 0.06 }; tempo = 8; }
      else if (this.vast) { doel = this.vast; tempo = 6; }
      else {
        const vallend = m.fase === 'afwikkeling' && m.wereld.robots.find(r => r.leeft && Math.hypot(r.vx, r.vy) > 60);
        const r = vallend || m.robot;
        doel = { x: r.x + (vallend ? 0 : r.kijk * 90), y: r.y - 50 };
      }
      const k = 1 - Math.exp(-dt * tempo);
      this.cam.x += (doel.x - this.cam.x) * k;
      this.cam.y += (doel.y + this.paneel / 2 / this.z - this.cam.y) * k;
      this.begrens();
    }

    get z() { return this.basis * this.cam.zoom; }

    begrens() {
      const hb = this.b / 2 / this.z, hh = this.h / 2 / this.z, rand = 160;
      this.cam.x = hb * 2 > WB + rand * 2 ? WB / 2 : klem(this.cam.x, hb - rand, WB + rand - hb);
      this.cam.y = Math.min(this.cam.y, WH + 40 + this.paneel / this.z - hh);
      this.cam.y = Math.max(this.cam.y, -500);
    }

    verschuif(dx, dy) {
      this.vrij = true;
      this.cam.x -= dx / this.z; this.cam.y -= dy / this.z;
      this.begrens();
    }

    zoomBij(factor) { this.cam.zoom = klem(this.cam.zoom * factor, 0.55, 2); this.begrens(); }

    // ---------- tekenen ----------

    teken(metLabels) {
      const { c, b, h, cam, z, tijd, match: m } = this, wind = m.wereld.wind;
      this.huid.werkBij();
      const s = this.trauma * this.trauma, bx = Math.sin(tijd * 51) * 13 * s, by = Math.sin(tijd * 69) * 9 * s;
      c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      c.fillStyle = this.lucht; c.fillRect(0, 0, b, h);
      this.tekenLucht(c, b, h, z);

      c.save();
      c.translate(b / 2 + bx, h / 2 + by); c.scale(z, z); c.translate(-cam.x, -cam.y);
      c.drawImage(this.achter, 0, 0);
      c.drawImage(this.huid.doek, 0, 0, WB, WH);
      if (m.fase === 'sturen') this.tekenBaan(c, m);
      for (const r of m.wereld.robots) if (r.leeft)
        T.robot(c, r, this.beelden.get(r), tijd, wind, r === m.robot && m.fase !== 'einde' ? m.gadget : null);
      for (const p of m.wereld.projectielen) this.tekenProjectiel(c, p);
      this.tekenEffecten(c);
      this.tekenZee(c, cam, b / z, h / z);
      if (metLabels) this.tekenLabels(c, m, z);
      c.restore();
      this.tekenVlaag(c, b, h, wind);
    }

    tekenLucht(c, b, h, z) {
      const { cam } = this;
      const px = f => b / 2 + (WB / 2 - cam.x) * f * z, py = f => h / 2 + (WATER - 40 - 640 + (640 - cam.y) * f) * z;
      const zx = px(0.08) + b * 0.2, zy = py(0.12) - 250 * z, zr = 70 * z;
      const g = c.createRadialGradient(zx, zy, zr * 0.3, zx, zy, zr * 5);
      g.addColorStop(0, 'rgba(255,232,184,.75)'); g.addColorStop(0.25, 'rgba(255,200,130,.3)'); g.addColorStop(1, 'rgba(255,180,110,0)');
      c.fillStyle = g; c.fillRect(0, 0, b, h);
      c.fillStyle = '#ffe9c0'; T.cirkel(c, zx, zy, zr); c.fill();
      const wb = 2400 * z, wx = (px(0.1) + this.wolkX * z) % wb;
      for (let x = wx - wb * 2; x < b; x += wb) c.drawImage(this.wolk, x, py(0.12) - 560 * z, wb, 420 * z);
      for (const [laag, f, a] of [[this.ver, 0.25, 0.55], [this.nabij, 0.5, 0.9]]) {
        c.globalAlpha = a;
        c.drawImage(laag, px(f) - 1600 * z, py(f) - 450 * z, 3200 * z, 460 * z);
      }
      c.globalAlpha = 1;
      const y = py(0.5);
      if (y < h) { c.fillStyle = T.verloop(c, y, Math.max(y + 1, h), '#7d4a35', '#2b2c2c', '#101f24'); c.fillRect(0, y, b, h - y); }
    }

    tekenZee(c, cam, vb, vh) {
      const x0 = cam.x - vb / 2 - 30, x1 = cam.x + vb / 2 + 30, onder = cam.y + vh / 2 + 30, t = this.tijd;
      if (onder < WATER - 10) return;
      const golf = (x, i) => WATER + i * 13 + Math.sin(x * 0.021 + t * (1.3 - i * 0.2) + i * 2) * 3.2 + Math.sin(x * 0.047 - t * 0.9 + i) * 1.8;
      ['rgba(34,66,70,.62)', 'rgba(20,45,51,.72)', 'rgba(11,27,33,.86)'].forEach((kleur, i) => {
        c.beginPath(); c.moveTo(x0, onder);
        for (let x = x0; x <= x1; x += 12) c.lineTo(x, golf(x, i));
        c.lineTo(x1, onder); c.closePath(); c.fillStyle = kleur; c.fill();
        c.strokeStyle = i ? 'rgba(226,150,92,.16)' : 'rgba(246,196,140,.5)'; c.lineWidth = i ? 1.2 : 1.8;
        c.beginPath(); for (let x = x0; x <= x1; x += 12) c.lineTo(x, golf(x, i)); c.stroke();
      });
    }

    tekenBaan(c, m) {
      const laden = m.lading !== null, baan = m.voorspel(laden ? m.lading : 0.6);
      if (m.gadget.slag) {         // bereik van de mep
        const { x, y, kijk } = m.robot;
        c.fillStyle = 'rgba(255,241,207,.22)'; c.strokeStyle = 'rgba(255,241,207,.75)'; c.lineWidth = 1.5;
        c.beginPath(); c.roundRect(kijk > 0 ? x : x - m.gadget.slag, y - 34, m.gadget.slag, 38, 10); c.fill(); c.stroke();
      }
      for (let i = 5; i < baan.length; i += 6) {
        c.fillStyle = laden ? '#fff1cf' : 'rgba(255,241,207,.6)';
        c.globalAlpha = 1 - i / 70;
        T.cirkel(c, baan[i][0], baan[i][1], 2.6 - i / 48); c.fill();
      }
      c.globalAlpha = 1;
      if (laden && !m.gadget.zelf) {   // krachtwig langs de loop
        const r = m.robot, l = 18 + 58 * m.lading;
        c.save(); c.translate(r.x, r.y - 14); c.scale(r.kijk, 1); c.rotate(-r.hoek * Math.PI / 180);
        const g = c.createLinearGradient(26, 0, 102, 0);
        g.addColorStop(0, '#f6d489'); g.addColorStop(0.55, '#ea8a35'); g.addColorStop(1, '#c93a20');
        c.fillStyle = g; c.globalAlpha = 0.88;
        T.pad(c, [[26, -1.5], [26 + l, -2 - 8 * m.lading], [26 + l, 2 + 8 * m.lading], [26, 1.5]]); c.fill();
        c.restore();
      }
    }

    tekenProjectiel(c, p) {
      c.save(); c.translate(p.x, p.y);
      const recht = p.ligt || p.gadget.id === 'pakje' || p.gadget.id === 'stoomketel';
      c.save(); c.rotate(recht ? 0 : p.gadget.boor ? Math.atan2(p.vy, p.vx) : p.x * 0.05); T.gadget(c, p.gadget.id, p.gadget.straal * 1.4); c.restore();
      if (p.gadget.lont) {         // zichtbare lont: aftellend getal en krimpende boog
        c.strokeStyle = '#ffd27a'; c.lineWidth = 2.6; c.beginPath();
        c.arc(0, 0, 14, -Math.PI / 2, -Math.PI / 2 + TAU * p.lont / p.gadget.lont); c.stroke();
        this.schrijf(c, Math.max(0, p.lont).toFixed(1), 0, -21, 15, '#fff1cf');
      }
      c.restore();
    }

    tekenEffecten(c) {
      for (const r of this.ringen) {
        if (r.t < 0) continue;
        const f = r.t / r.duur, uit = 1 - (1 - f) ** 3;
        c.globalAlpha = 1 - f;
        c.beginPath();
        if (r.plat) c.ellipse(r.x, r.y, r.r * uit, r.r * 0.18 * uit, 0, 0, TAU); else c.arc(r.x, r.y, r.r * uit, 0, TAU);
        if (r.vol) { c.fillStyle = f < 0.35 ? '#ffedbd' : '#f09a45'; c.fill(); }
        else { c.strokeStyle = r.plat ? '#c8dcd8' : '#f3c9d3'; c.lineWidth = r.plat ? 2 : 4 * (1 - f) + 1; c.stroke(); }
      }
      for (const d of this.deeltjes) {
        const f = d.t / d.duur;
        c.globalAlpha = 1 - f * f; c.fillStyle = d.kleur;
        T.cirkel(c, d.x, d.y, d.krimp ? d.r * (1 - f * 0.6) : d.r * (0.6 + f)); c.fill();
      }
      c.globalAlpha = 1;
    }

    schrijf(c, tekst, x, y, maat, kleur) {   // maat in schermpixels, los van de zoom
      c.font = `700 ${maat / this.z}px ${LETTER}`;
      c.textAlign = 'center'; c.lineJoin = 'round';
      c.strokeStyle = 'rgba(20,12,10,.85)'; c.lineWidth = 4 / this.z; c.strokeText(tekst, x, y);
      c.fillStyle = kleur; c.fillText(tekst, x, y);
    }

    tekenLabels(c, m, z) {
      for (const r of m.wereld.robots) {
        if (!r.leeft) continue;
        const actief = r === m.robot && m.fase !== 'einde', y = r.y - 54, b = 40 / z, h = 5 / z;
        T.ploegteken(c, r.team, r.x - b / 2 - 8 / z, y + h / 2, 5 / z);
        c.fillStyle = 'rgba(20,12,10,.8)'; c.fillRect(r.x - b / 2 - 1 / z, y - 1 / z, b + 2 / z, h + 2 / z);
        c.fillStyle = BB.PLOEGEN[r.team].kleur; c.fillRect(r.x - b / 2, y, b * r.hp / 100, h);
        this.schrijf(c, r.doelwit ? String(r.hp) : `${r.naam} ${r.hp}`, r.x, y - 5 / z, 13, actief ? '#fff6e0' : '#dccbb0');
        if (actief && m.fase !== 'afwikkeling') {
          const py = y - 26 / z + Math.sin(this.tijd * 5) * 3 / z;
          c.fillStyle = BB.PLOEGEN[r.team].kleur; T.pad(c, [[r.x - 8 / z, py - 9 / z], [r.x + 8 / z, py - 9 / z], [r.x, py]]); c.fill();
        }
      }
      for (const t of this.teksten) { c.globalAlpha = Math.min(1, (1.5 - t.t) * 2); this.schrijf(c, t.tekst, t.x, t.y, 19, t.kleur); }
      c.globalAlpha = 1;
    }

    tekenVlaag(c, b, h, wind) {    // stofstrepen tonen richting en sterkte
      if (!wind) return;
      c.strokeStyle = '#ffe3b8'; c.lineWidth = 1.2;
      for (const v of this.vlagen) {
        c.globalAlpha = 0.07 + 0.17 * v.d * Math.abs(wind);
        const x = v.x * b, y = v.y * h;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x - wind * 70 * v.d, y - 4 * v.d); c.stroke();
      }
      c.globalAlpha = 1;
    }
  }

  BB.Weergave = Weergave;
})(globalThis.BB = globalThis.BB || {});
