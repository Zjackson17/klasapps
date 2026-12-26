// Speelt het echte spel in een browser, rechtstreeks vanaf file://.
// Vereist playwright-core en Chrome:  NODE_PATH=<map met playwright-core> node tests/browser.test.js [map voor schermbeelden] [filter op testnaam]
'use strict';
const path = require('path'), assert = require('assert'), { pathToFileURL } = require('url');
const { chromium } = require('playwright-core');
const PAGINA = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;
const BEELD = process.argv[2], FILTER = new RegExp(process.argv[3] || '');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  let fout = 0, aantal = 0;
  const fouten = [], open = [];
  async function verse(opties = {}, vooraf = async () => {}) {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, ...opties });
    open.push(ctx);
    const p = await ctx.newPage();
    p.on('pageerror', e => fouten.push(e.message));
    p.on('console', m => { if (m.type() === 'error') fouten.push(m.text()); });
    p.on('request', r => { if (!/^(file|data):/.test(r.url())) fouten.push('extern verzoek: ' + r.url()); });
    await vooraf(p);
    await p.goto(PAGINA);
    p.foto = async naam => { if (BEELD) await p.screenshot({ path: path.join(BEELD, naam + '.png') }); };
    p.lees = f => p.evaluate(new Function('return (' + f + ')(BB.app.match, BB.app)'));
    p.fase = fase => p.waitForFunction(f => BB.app.match.fase === f, fase, { timeout: 30000 });
    return p;
  }
  async function antwoord(p, goed = true) {
    await p.fase('vraag');
    await p.keyboard.press(String((await p.lees('m => m.vraag.goed') + (goed ? 0 : 1)) % 4 + 1));
    if (goed) await p.fase('sturen');
  }
  async function match(p, arena = 0, seconden = '30') {
    await p.click('[data-doe=spelen]');
    await p.fill('#naam0', 'Roest'); await p.fill('#naam1', 'Zout');
    await p.selectOption('#beurttijd', seconden);
    await p.locator('.arena').nth(arena).click();
    await p.click('#formulier [type=submit]');
    await antwoord(p);
  }
  async function test(naam, f) {
    if (!FILTER.test(naam)) return;
    aantal++;
    try { await f(); console.log('geslaagd  ' + naam); }
    catch (e) { fout++; console.log('MISLUKT   ' + naam + '\n          ' + String(e.stack || e).split('\n').slice(0, 5).join('\n          ')); }
    await Promise.all(open.splice(0).map(c => c.close()));   // open tabbladen vertragen de volgende test
  }

  await test('menu, instellen en besturing openen; alle arena’s starten', async () => {
    const p = await verse();
    await p.waitForTimeout(400); await p.foto('01-menu');
    await p.click('[data-doe=besturing]'); await p.foto('02-besturing'); await p.keyboard.press('Escape');
    assert.strictEqual(await p.lees('(m, a) => a.scherm'), 'menu');
    await p.click('[data-doe=spelen]'); await p.foto('03-instellen'); await p.keyboard.press('Escape');
    const n = await p.locator('.arena').count();
    for (let i = 0; i < n; i++) {
      await match(p, i);
      assert(await p.lees('m => m.wereld.robots.length === 6 && m.wereld.robots.every(r => r.hp === 100 && m.wereld.staat(r))'));
      await p.waitForTimeout(700); await p.foto('10-arena-' + i);
      await p.evaluate(() => { BB.app.weergave.zoomBij(0.6); BB.app.weergave.cam.x = 1000; BB.app.weergave.vrij = true; BB.app.weergave.cam.y = 600; });
      await p.waitForTimeout(150); await p.foto('11-overzicht-' + i);
      await p.evaluate(() => BB.app.weergave.zoomBij(1 / 0.6));
      await p.keyboard.press('Escape'); await p.click('#s-pauze [data-doe=menu]');
    }
  });

  await test('toetsen: lopen, springen, mikken, gadget kiezen, laden en schieten', async () => {
    const p = await verse(); await match(p);
    const x0 = await p.lees('m => m.robot.x');
    await p.keyboard.down('d'); await p.waitForTimeout(400); await p.keyboard.up('d');
    const x1 = await p.lees('m => m.robot.x'); assert(x1 > x0 + 15, `${x0} -> ${x1}`);
    await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(300); await p.keyboard.up('ArrowLeft');
    assert(await p.lees('m => m.robot.x') < x1);
    await p.keyboard.press('w', { delay: 60 });
    assert(await p.lees('m => m.robot.vy < 0'));
    await p.waitForFunction(() => BB.app.match.robot.opGrond);
    // azerty: de toets op de plaats van A geeft "q"
    const xq = await p.lees('m => m.robot.x');
    await p.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyA', key: 'q' }))); await p.waitForTimeout(200);
    await p.evaluate(() => dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyA', key: 'q' })));
    assert(await p.lees('m => m.robot.x') < xq);
    const h0 = await p.lees('m => m.robot.hoek');
    await p.keyboard.down('ArrowUp'); await p.waitForTimeout(400); await p.keyboard.up('ArrowUp');
    assert(await p.lees('m => m.robot.hoek') > h0 + 5);
    await p.keyboard.press('Digit2'); assert.strictEqual(await p.lees('m => m.gadget.id'), 'veerpot');
    await p.keyboard.down('Space'); await p.waitForFunction(() => BB.app.match.lading > 0.2);   // niet op echte tijd: een drukke pc speelt trager
    await p.foto('20-laden');
    await p.keyboard.up('Space');
    assert.strictEqual(await p.lees('m => m.fase'), 'afwikkeling');
    assert.strictEqual(await p.lees('m => m.teams[0].voorraad[1]'), 2);
    assert.strictEqual(await p.evaluate(() => scrollX + scrollY), 0);
    await p.waitForTimeout(1200); await p.foto('21-veerpot');
    await p.waitForFunction(() => !BB.app.match.wereld.projectielen.length); await p.waitForTimeout(120); await p.foto('22-klap');
    await p.waitForFunction(() => BB.app.match.team === 1);
  });

  await test('pauze bevriest klok en simulatie; focusverlies pauzeert zonder schot of vaste toets', async () => {
    const p = await verse(); await match(p);
    await p.keyboard.press('Escape');
    const stand = () => p.lees('m => JSON.stringify([m.klok, m.robot.x, m.faseTijd])');
    const a = await stand(); await p.waitForTimeout(500); assert.strictEqual(await stand(), a);
    await p.foto('30-pauze');
    await p.keyboard.press('Space');                      // knop "Verder spelen" heeft de focus
    assert.strictEqual(await p.lees('(m, a) => a.scherm'), 'spel');
    await p.waitForTimeout(200); assert.strictEqual(await p.lees('m => m.fase + m.lading'), 'sturennull');
    await p.keyboard.down('Space'); await p.keyboard.down('d'); await p.waitForTimeout(300);
    await p.evaluate(() => dispatchEvent(new Event('blur')));
    assert.deepStrictEqual(await p.lees('(m, a) => [a.scherm, m.lading, a.invoer.vast.size]'), ['pauze', null, 0]);
    await p.keyboard.up('Space'); await p.keyboard.up('d');
    if (await p.lees('(m, a) => a.scherm') === 'pauze') await p.click('[data-doe=hervat]');
    const x = await p.lees('m => m.robot.x'); await p.waitForTimeout(300);
    assert.deepStrictEqual(await p.lees('m => [m.fase, m.wereld.projectielen.length, m.robot.x]'), ['sturen', 0, x]);
  });

  await test('volledige match met toetsen tot het eindscherm, daarna rematch met alles hersteld', async () => {
    const p = await verse(); await match(p, 0, '15');
    let beurten = 0;
    while (await p.lees('(m, a) => a.scherm') === 'spel' && beurten++ < 60) {
      await antwoord(p);
      // De test zoekt een baan; het schot zelf gaat via echte toetsaanslagen.
      const kracht = await p.evaluate(() => {
        const m = BB.app.match, r = m.robot;
        const doel = m.levend(1 - m.team).sort((a, b) => Math.abs(a.x - r.x) - Math.abs(b.x - r.x))[0];
        doel.hp = Math.min(doel.hp, 30);                  // kortere match, zelfde verloop
        r.kijk = Math.sign(doel.x - r.x) || 1;
        let beste = [Infinity];
        for (let hoek = 0; hoek <= 84; hoek += 4) for (let k = 0.2; k <= 1; k += 0.04) {
          r.hoek = hoek;
          const [x, y] = m.voorspel(k, 600).pop() || [r.x, r.y], d = Math.hypot(x - doel.x, y - doel.y + 13);
          if (d < beste[0]) beste = [d, hoek, k];
        }
        r.hoek = beste[1];
        return beste[2];
      });
      await p.keyboard.down('Space');
      await p.waitForFunction(k => BB.app.match.lading === null || BB.app.match.lading >= k, kracht, { polling: 'raf' });
      await p.keyboard.up('Space');
      await p.waitForFunction(() => BB.app.match.fase !== 'afwikkeling' && BB.app.match.fase !== 'sturen', null, { timeout: 20000 });
    }
    assert.strictEqual(await p.lees('(m, a) => a.scherm'), 'einde', `na ${beurten} beurten`);
    await p.waitForTimeout(300); await p.foto('40-einde');
    const w = await p.lees('m => m.winnaar');
    assert.strictEqual(await p.textContent('#einde-titel'), ['Roest', 'Zout'][w] + ' wint');
    await p.click('[data-doe=rematch]');
    assert.deepStrictEqual(await p.lees('m => [m.teams.map(t => t.naam), m.wereld.robots.map(r => r.hp), m.teams[0].voorraad.slice(1), m.klok, m.ronde, m.team, m.wereld.terrein.cellen.reduce((s, c) => s + c, 0) === new BB.Terrein(m.arena).cellen.reduce((s, c) => s + c, 0)]'),
      [['Roest', 'Zout'], [100, 100, 100, 100, 100, 100], [3, 3, 2, 2, 2, 1, 3, 1, 2], 15, 1, 1, true]);
    console.log(`          (${beurten} beurten gespeeld)`);
  });

  await test('opgaven: kiezen, onthouden, fout geeft de beurt door, juist laat vuren', async () => {
    const p = await verse(), aan = () => p.$$eval('#opgaven [aria-pressed=true]', k => k.map(e => e.textContent));
    const kies = tekst => p.locator('#opgaven').getByRole('button', { name: tekst, exact: true }).click();
    await p.click('[data-doe=spelen]');
    assert.deepStrictEqual(await aan(), ['1', '+ plus', '− min', 'zoals leerjaar']);
    await kies('4'); assert.deepStrictEqual(await aan(), ['4', '+ plus', '− min', '× maal', ': gedeeld door', 'zoals leerjaar']);
    for (const t of ['+ plus', '− min', ': gedeeld door', '× maal', 'tot 100']) await kies(t);   // de laatste soort blijft aan
    assert.deepStrictEqual(await aan(), ['4', '× maal', 'tot 100']);
    assert.strictEqual(await p.textContent('#opgave-tekst'), 'Eigen keuze: maal, getallen tot 100.');
    await p.waitForTimeout(300); await p.foto('70-opgaven-kiezen');
    await p.reload(); await p.click('[data-doe=spelen]');
    assert.deepStrictEqual(await aan(), ['4', '× maal', 'tot 100']);
    await p.click('#formulier [type=submit]'); await p.fase('vraag');
    await p.waitForTimeout(250); await p.foto('71-vraag');
    const q = await p.lees('m => m.vraag');
    assert(q.q.includes('×') && q.a <= 100);
    assert.strictEqual(await p.textContent('#vraag-som'), q.q + ' = ?');
    assert.deepStrictEqual(await p.$$eval('.antwoord span', k => k.map(e => e.textContent)), q.opties.map(String));
    await p.keyboard.press('Space', { delay: 200 });
    assert.deepStrictEqual(await p.lees('m => [m.fase, m.klok, m.wereld.projectielen.length]'), ['vraag', 30, 0]);
    await p.keyboard.press('Escape'); await p.keyboard.press('1'); await p.click('[data-doe=hervat]');
    assert.strictEqual(await p.lees('m => m.gekozen'), null);                    // in pauze telt een toets niet
    await antwoord(p, false); await p.waitForTimeout(250); await p.foto('72-fout');
    assert.strictEqual(await p.textContent('#vraag-som'), `${q.q} = ${q.a}`);
    assert(/^Fout\. De beurt gaat naar De Zoutlopers\.$/.test(await p.textContent('#vraag-uitslag')));
    await p.waitForFunction(() => BB.app.match.team === 1);
    assert(!(await p.isVisible('#vraag')));
    await p.fase('vraag');
    await p.locator('.antwoord').nth(await p.lees('m => m.vraag.goed')).click();
    await p.waitForTimeout(150); await p.foto('73-juist');
    await p.fase('sturen');
    assert(!(await p.isVisible('#vraag')) && await p.isVisible('#gadgets'));
    await p.keyboard.press('Space', { delay: 300 }); await p.fase('afwikkeling');
    await p.fase('vraag'); await p.keyboard.press('Escape'); await p.click('#s-pauze [data-doe=reset]');
    assert.deepStrictEqual(await p.lees('m => [m.fase, m.team, m.ronde]'), ['aankondiging', 0, 1]);
    assert(!(await p.isVisible('#vraag')));                                      // opnieuw beginnen midden in een vraag
    await p.fase('vraag'); assert((await p.lees('m => m.vraag.q')).includes('×'));
  });

  await test('figuren: elke ploeg kiest er een, een rematch behoudt ze', async () => {
    const p = await verse(), figuren = () => p.lees('m => m.wereld.robots.map(r => r.figuur)');
    await p.click('[data-doe=spelen]');
    assert.strictEqual(await p.locator('#figuren0 .figuur').count(), 8);
    await p.locator('#figuren0 .figuur').nth(4).click(); await p.locator('#figuren1 .figuur').nth(6).click();
    await p.waitForTimeout(200); await p.foto('04-figuren-gekozen');
    await p.click('#formulier [type=submit]');
    assert.deepStrictEqual(await figuren(), [4, 4, 4, 6, 6, 6]);
    await p.evaluate(() => { const m = BB.app.match; m.teams[1].robots.forEach(r => m.wereld.schakelUit(r, 'schade')); });
    await antwoord(p); await p.keyboard.press('Space', { delay: 150 });
    await p.waitForFunction(() => BB.app.scherm === 'einde', null, { timeout: 20000 });
    await p.click('[data-doe=rematch]');
    assert.deepStrictEqual(await figuren(), [4, 4, 4, 6, 6, 6]);
  });

  await test('ieder voor zich: spelers kiezen, om de beurt, uitvallen, winnaar en rematch', async () => {
    const p = await verse(), uit = (...wie) => p.evaluate(w => { const m = BB.app.match; w.forEach(t => m.wereld.schakelUit(m.teams[t].robots[0], 'schade')); }, wie);
    const namen = () => p.$$eval('.speler .wissel span', k => k.filter(e => e.offsetParent).map(e => e.textContent));
    const rijen = () => p.$$eval('#hud .robot', k => k.filter(e => e.offsetParent).map(e => [e.dataset.ploeg, e.querySelector('.rnaam').textContent, e.classList.contains('actief')].join()));
    const schiet = async () => { await antwoord(p); await p.keyboard.press('Digit4'); await p.keyboard.press('Space', { delay: 80 }); };
    await p.click('[data-doe=spelen]'); assert(await p.isVisible('#naam0') && !(await p.isVisible('#spelers')));
    await p.click('[data-doe=ieder]'); assert(!(await p.isVisible('#naam0')) && !(await p.isVisible('#figuren0')) && await p.isVisible('#beurttijd'));
    const knop = n => p.locator('#aantal button').nth(n - 3);
    for (const n of [3, 6]) { await knop(n).click(); assert.strictEqual(new Set(await namen()).size, n); }
    await p.waitForTimeout(150); await p.foto('100-ieder-zes'); await p.locator('#arenas').scrollIntoViewIfNeeded(); await p.foto('101-ieder-arenas');
    for (let i = 0; i < 9; i++) { await p.locator('.speler').nth(i % 6).locator('button').nth(i % 2).click(); assert.strictEqual(new Set(await namen()).size, 6); }
    await knop(4).click();
    const kies = await namen();
    assert.deepStrictEqual(await p.$$eval('.wie select', k => k.map(e => e.value)), ['mens', ...Array(5).fill('computer')]);
    assert(await p.locator('.speler input').nth(0).isVisible() && !(await p.locator('.speler input').nth(2).isVisible()));
    for (const i of [1, 2, 3]) await p.locator('.wie select').nth(i).selectOption('mens');   // vier mensen op één computer
    await p.locator('.speler input').nth(0).fill('Noor'); await p.locator('.speler input').nth(2).fill('Noor');
    await p.locator('#jaren button').nth(0).click(); await p.locator('.speler').nth(1).locator('.mens select').selectOption('3');
    await p.click('[data-doe=ploegen]'); assert(await p.isVisible('#naam0') && !(await p.isVisible('#spelers'))); await p.click('[data-doe=ieder]');
    await p.click('#formulier [type=submit]');
    const wie = ['Noor', kies[1], 'Noor 3', kies[3]];
    assert.deepStrictEqual(await p.lees('m => [m.teams.map(t => t.naam), m.wereld.robots.map(r => BB.FIGUREN[r.figuur].naam)]'), [wie, kies]);
    await p.waitForTimeout(100); assert.strictEqual(await p.textContent('#melding-kop'), 'Noor is aan zet');
    await p.fase('vraag'); assert(Math.max(...(await p.lees('m => m.vraag.opties'))) < 40); assert.strictEqual(await p.textContent('#vraag-wie'), 'Noor');
    await p.waitForTimeout(150); await p.foto('102-ieder-vraag'); await antwoord(p, false);
    assert.strictEqual(await p.textContent('#vraag-uitslag'), `Fout. De beurt gaat naar ${wie[1]}.`); await p.waitForFunction(() => BB.app.match.team === 1);
    await p.fase('vraag'); assert(/[×:]|\d0 [+−] \d+0/.test(await p.lees('m => m.vraag.q')), 'speler 2 krijgt leerjaar 3');
    assert.deepStrictEqual(await rijen(), wie.map((n, i) => [i, n, i === 1].join()));
    await antwoord(p); await p.waitForTimeout(2700); await p.foto('103-ieder-spel');
    await uit(2); await p.keyboard.press('Digit4'); await p.keyboard.press('Space', { delay: 80 });
    await p.waitForFunction(() => BB.app.match.team === 3);                      // speler 3 ligt eruit en slaat over
    await schiet(); await p.waitForFunction(() => BB.app.match.team === 0);
    assert.strictEqual(await p.lees('m => m.ronde'), 2);
    await uit(1, 3); await antwoord(p); await p.keyboard.press('Digit4'); await p.keyboard.press('Space', { delay: 80 });
    await p.waitForFunction(() => BB.app.scherm === 'einde', null, { timeout: 20000 });
    await p.waitForTimeout(200); await p.foto('104-ieder-einde');
    assert.deepStrictEqual([await p.textContent('#einde-titel'), await p.textContent('#einde-tekst')], ['Noor wint', 'Als laatste over na 2 rondes, met nog 100 HP.']);
    await p.click('[data-doe=rematch]');
    assert.deepStrictEqual(await p.lees('m => [m.ieder, m.team, m.ronde, m.teams.map(t => t.naam), m.wereld.robots.every(r => r.hp === 100)]'), [true, 1, 1, wie, true]);
    await p.keyboard.press('Escape'); await p.click('#s-pauze [data-doe=menu]');   // terug naar twee ploegen: niets blijft hangen
    await p.click('[data-doe=spelen]'); await p.click('[data-doe=ploegen]'); await p.click('#formulier [type=submit]'); await p.waitForTimeout(100);
    assert.deepStrictEqual((await rijen()).map(r => r.split(',')[0]), ['0', '0', '0', '1', '1', '1']); assert(await p.isVisible('.ploegnaam'));
  });

  for (const [naam, viewport] of [['liggend', { width: 740, height: 360 }], ['staand', { width: 390, height: 780 }]])
    await test(`ieder op telefoon ${naam}: zes spelers passen in beeld`, async () => {
      const p = await verse({ viewport, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
      await p.tap('[data-doe=spelen]'); await p.tap('[data-doe=ieder]'); await p.locator('#aantal button').nth(3).tap();
      for (let i = 1; i < 6; i++) await p.locator('.wie select').nth(i).selectOption('mens');
      await p.locator('#spelers').scrollIntoViewIfNeeded(); await p.waitForTimeout(100); await p.foto('105-ieder-kaarten-' + naam);
      for (const [l, r, h, breed] of await p.$$eval('.speler, .speler button, .speler input, .speler select', k => k.map(e => { const v = e.getBoundingClientRect(); return [v.left, v.right, v.height, e.scrollWidth > e.clientWidth + 1]; })))
        assert(l >= 0 && r <= viewport.width && h >= 44 && !breed, 'spelerkaart: ' + [l, r, h, breed]);
      assert(await p.$eval('#s-instellen', e => e.scrollWidth <= e.clientWidth));
      assert(await p.$$eval('.speler select', k => k.every(e => { const c = document.createElement('canvas').getContext('2d'); c.font = getComputedStyle(e).font; return c.measureText(e.selectedOptions[0].text).width + 34 <= e.clientWidth; })), 'keuze van het leerjaar afgesneden');
      await p.locator('.speler input').nth(5).fill('Maximiliaan!');
      await p.locator('#formulier [type=submit]').scrollIntoViewIfNeeded(); await p.tap('#formulier [type=submit]');
      await antwoord(p); await p.waitForTimeout(2700); await p.foto('106-ieder-spel-' + naam);
      const vak = await p.$$eval('#hud .robot', k => k.map(e => { const v = e.getBoundingClientRect(), o = e.closest('.ploeg').getBoundingClientRect(); return v.width > 20 && v.left >= o.left && v.right <= o.right + 1 && v.bottom <= o.bottom + 1 && !!e.querySelector('.teken').offsetWidth; }));
      assert.deepStrictEqual(vak, Array(6).fill(true));
    });

  await test('gadgets: elk van de tien werkt met zijn eigen toets en legt zichzelf uit', async () => {
    const p = await verse();
    await p.click('[data-doe=oefenen]'); await p.locator('#figuren0 .figuur').nth(7).click(); await p.foto('05-oefenen-instellen');
    await p.click('#formulier [type=submit]');
    for (const [i, id] of (await p.evaluate(() => BB.GADGETS.map(g => g.id))).entries()) {
      await p.fase('sturen');
      await p.evaluate(() => { const m = BB.app.match, [r] = m.teams[0].robots; Object.assign(r, { hp: 100, hoek: 45, kijk: 1 }); });
      if (id === 'koekenpan') await p.evaluate(() => { const m = BB.app.match, [d] = m.levend(1); Object.assign(d, { x: m.robot.x + 30, y: m.robot.y }); });
      await p.keyboard.press('Digit' + (i + 1) % 10);
      assert.deepStrictEqual(await p.lees('m => [m.gadget.id, document.getElementById("melding-sub").textContent === m.gadget.uitleg]'), [id, true]);
      await p.keyboard.down('Space'); await p.waitForTimeout(650); await p.foto(`90-${i}-${id}-a`); await p.keyboard.up('Space');
      if (id !== 'ankerklem' && id !== 'koekenpan') await p.waitForFunction(() => { const l = BB.app.match.wereld.projectielen; return !l.length || l[0].boort || l[0].gadget.id === 'pakje' && l[0].y > 200 || l[0].gadget.id === 'knikker'; }, null, { polling: 'raf', timeout: 12000 });
      await p.waitForTimeout(id === 'pakjesregen' ? 250 : 90); await p.foto(`90-${i}-${id}-b`);
      if (await p.lees('m => !m.levend(0).length || !m.levend(1).length')) { await p.fase('aankondiging'); await p.click('#reset'); }
    }
  });

  await test('gelijkspel en tijdverlies tonen het juiste gevolg', async () => {
    const p = await verse(); await match(p);
    await p.evaluate(() => { BB.app.match.klok = 0.2; });
    await p.waitForFunction(() => BB.app.match.team === 1);
    await antwoord(p);
    await p.evaluate(() => { const m = BB.app.match; m.wereld.robots.forEach(r => m.wereld.schakelUit(r, 'schade')); });
    await p.waitForFunction(() => BB.app.scherm === 'einde');
    assert.strictEqual(await p.textContent('#einde-titel'), 'Gelijkspel');
  });

  await test('oefenstand: doelwitten, vrije keuze, reset herstelt terrein', async () => {
    const p = await verse();
    await p.click('[data-doe=oefenen]'); assert(!(await p.isVisible('#naam0')));
    await p.click('#formulier [type=submit]'); await p.fase('sturen');
    assert.strictEqual(await p.lees('m => m.teams[1].robots.filter(r => r.doelwit).length'), 3);
    await p.keyboard.press('3'); await p.keyboard.press('Space', { delay: 300 });
    await p.fase('afwikkeling'); await p.fase('sturen');
    await p.evaluate(() => BB.app.match.wereld.terrein.krater(400, 760, 50));
    await p.waitForTimeout(200); await p.foto('50-oefenen');
    await p.click('#reset');
    assert(await p.lees('m => m.wereld.terrein.vast(400, 760) && m.levend(1).length === 3'));
  });

  for (const [naam, viewport] of [['liggend', { width: 740, height: 360 }], ['staand', { width: 390, height: 780 }]])
    await test(`aanraken ${naam}: knoppen in beeld, geen overlap, lopen, schieten en afbreken`, async () => {
      const p = await verse({ viewport, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
      await p.foto(`60-menu-${naam}`);
      await p.tap('[data-doe=spelen]'); await p.waitForTimeout(150); await p.foto(`61-instellen-${naam}`);
      await p.locator('#formulier [type=submit]').scrollIntoViewIfNeeded(); await p.tap('#formulier [type=submit]');
      await p.fase('vraag'); await p.waitForTimeout(250); await p.foto(`63-vraag-${naam}`);
      const kaart = await p.locator('#vraag').boundingBox(), top = await p.locator('.boven').boundingBox();
      assert(kaart.x >= 0 && kaart.y >= top.y + top.height && kaart.x + kaart.width <= viewport.width && kaart.y + kaart.height <= viewport.height, 'opgave buiten beeld of over het paneel');
      for (const b of await p.$$eval('.antwoord', k => k.map(e => { const r = e.getBoundingClientRect(); return [r.width, r.height, e.scrollWidth > e.clientWidth]; }))) assert(b[0] >= 44 && b[1] >= 44 && !b[2], 'antwoordknop: ' + b);
      await p.locator('.antwoord').nth(await p.lees('m => m.vraag.goed')).tap();
      await p.fase('sturen'); await p.waitForTimeout(2700); await p.foto(`62-spel-${naam}`);
      await p.tap('#kist'); await p.waitForTimeout(80); await p.foto(`64-kist-${naam}`);
      const lade = await p.$$eval('#gadgets .gadget', k => k.map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom, document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2).closest('.gadget') === e, e.scrollWidth > e.clientWidth]; }));
      assert.strictEqual(lade.length, 10);
      for (const [l, t, r, b, vrij, breed] of lade) assert(l >= 0 && t >= 0 && r <= viewport.width && b <= viewport.height && r - l >= 44 && b - t >= 44 && vrij && !breed, 'gadget in de kist: ' + [l, t, r, b, vrij, breed]);
      await p.locator('#gadgets .gadget').nth(5).tap();
      assert.strictEqual(await p.lees('m => m.gadget.id'), 'boorkever'); assert(!(await p.isVisible('#gadgets')));
      const vakken = await p.evaluate(() => [...document.querySelectorAll('#hud button')].filter(e => e.offsetParent).map(e => { const r = e.getBoundingClientRect(); return [e.dataset.actie || e.dataset.doe || e.title, r.left, r.top, r.right, r.bottom]; }));
      for (const [n, l, t, r, b] of vakken) assert(l >= 0 && t >= 0 && r <= viewport.width && b <= viewport.height && r - l >= 40 && b - t >= 40, `${n} buiten beeld of te klein: ${[l, t, r, b]}`);
      vakken.forEach((a, i) => vakken.slice(i + 1).forEach(b => assert(a[3] <= b[1] + 1 || b[3] <= a[1] + 1 || a[4] <= b[2] + 1 || b[4] <= a[2] + 1, `${a[0]} overlapt ${b[0]}`)));
      const cdp = await p.context().newCDPSession(p);
      const raak = async (type, sel) => {
        const v = sel && await p.locator(sel).boundingBox();
        await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: v ? [{ x: v.x + v.width / 2, y: v.y + v.height / 2 }] : [] });
      };
      const x = await p.lees('m => m.robot.x');
      await raak('touchStart', '[data-actie=rechts]'); await p.waitForTimeout(350); await raak('touchEnd');
      const na = await p.lees('m => m.robot.x'); assert(na > x + 10);
      await p.waitForTimeout(300); assert(Math.abs(await p.lees('m => m.robot.x') - na) < 12, 'loopt door na loslaten');
      await raak('touchStart', '[data-actie=vuur]'); await p.waitForTimeout(250);
      assert(await p.lees('m => m.lading > 0')); await raak('touchCancel'); await p.waitForTimeout(80);
      assert.deepStrictEqual(await p.lees('(m, a) => [m.fase, m.lading, a.invoer.vast.size]'), ['sturen', null, 0]);
      await raak('touchStart', '[data-actie=vuur]'); await p.waitForTimeout(400); await raak('touchEnd');
      await p.fase('afwikkeling');
    });

  // Een nagebouwde PeerJS-server en wifi die elk bericht tot `hapering` ms te laat aflevert. Zo gebruikt de test geen internet.
  function netwerk(hapering) {
    const wie = new Map();
    return async p => {
      await p.addInitScript(h => {
        const Echt = window.RTCPeerConnection, zend = RTCDataChannel.prototype.send, rij = [];
        window.RTCPeerConnection = class extends Echt { constructor(c) { super({ ...c, iceServers: [] }); } };
        let laatste = 0;
        RTCDataChannel.prototype.send = function (d) {
          const nu = performance.now();
          laatste = Math.max(laatste, nu + 20 + Math.random() * h);
          rij.push([this, d]);
          setTimeout(() => { const [k, b] = rij.shift(); if (k.readyState === 'open') zend.call(k, b); }, laatste - nu);
        };
      }, hapering);
      await p.routeWebSocket(/^wss:\/\/0\.peerjs\.com\//, ws => {
        const id = new URL(ws.url()).searchParams.get('id');
        wie.set(id, ws);
        ws.onClose(() => wie.delete(id));
        ws.onMessage(t => {
          const b = JSON.parse(t);
          if (!b.dst) return;
          if (wie.has(b.dst)) wie.get(b.dst).send(JSON.stringify({ ...b, src: id }));
          else ws.send(JSON.stringify({ type: 'EXPIRE', src: b.dst, dst: id }));
        });
        ws.send(JSON.stringify({ type: 'OPEN' }));
      });
    };
  }

  await test('online: twee computers, om de beurt, vloeiend bij slechte wifi, pauze, rematch en vertrek', async () => {
    const net = netwerk(150), a = await verse({}, net), b = await verse({ viewport: { width: 1024, height: 700 } }, net);
    const meedoen = async (p, code) => { await p.fill('#code-in', code); await p.click('#meedoen [type=submit]'); };
    const reken = await a.evaluate(() => !!BB.sommen), team = (p, t) => p.waitForFunction(t => BB.app.match.team === t && BB.app.scherm === 'spel', t, { timeout: 30000 });
    await a.click('[data-doe=online]'); await a.fill('#naam-online', 'Roest'); await a.locator('#figuren-online .figuur').nth(5).click(); await a.foto('80-online');
    await a.click('[data-doe=maken]'); assert(!(await a.isVisible('#naam0'))); await a.foto('81-online-instellen');
    await a.locator('.arena').nth(4).click(); await a.selectOption('#beurttijd', '60'); await a.click('#formulier [type=submit]');
    await a.waitForFunction(() => /^\d{4}$/.test(document.getElementById('code').textContent)); await a.foto('82-online-code');
    const code = await a.textContent('#code');
    await b.click('[data-doe=online]'); await b.fill('#naam-online', 'Zout'); await b.locator('#figuren-online .figuur').nth(6).click();
    await meedoen(b, code === '1234' ? '1235' : '1234'); await b.waitForSelector('#online-fout:not(:empty)');
    assert(/^Er is geen spel met code \d{4}\./.test(await b.textContent('#online-fout'))); await b.foto('83-online-foute-code');
    await meedoen(b, code); await team(a, 0); await team(b, 0);
    for (const p of [a, b]) assert.deepStrictEqual(await p.lees('m => [m.teams[0].naam, m.teams[1].naam, m.arena === BB.ARENAS[4], m.beurttijd, m.wereld.robots.map(r => r.figuur).join("")]'), ['Roest', 'Zout', true, 60, '555666']);
    assert.strictEqual(await a.lees('m => m.wereld.wind'), await b.lees('m => m.wereld.wind'));
    const c = await verse({}, net);                                           // een derde computer raakt er niet bij
    await c.click('[data-doe=online]'); await meedoen(c, code); await c.waitForSelector('#online-fout:not(:empty)');
    assert.strictEqual(await c.textContent('#online-fout'), 'Dit spel is al vol of al begonnen.'); await c.context().close();

    if (reken) {
      await b.fase('vraag'); await b.waitForTimeout(200); await b.foto('84-online-kijken-vraag');
      assert.strictEqual(await b.textContent('#vraag-uitslag'), 'Roest zoekt het antwoord.');
      assert(await b.$$eval('.antwoord', k => k.every(e => e.disabled)));
      assert.strictEqual(await b.textContent('#vraag-som'), await a.textContent('#vraag-som'));
      await b.keyboard.press('1'); assert.strictEqual(await b.lees('m => m.gekozen'), null);
    }
    await antwoord(a); await b.fase('sturen');
    await b.keyboard.press('Space', { delay: 150 }); await b.keyboard.press('2');  // wie kijkt, kan niets doen
    assert.deepStrictEqual(await b.lees('m => [m.fase, m.lading, m.ploeg.gadget]'), ['sturen', null, 0]);
    const film = b.evaluate(() => new Promise(klaar => {                        // plaats van de robot in elk beeld bij de kijker
      const x = [], r = BB.app.match.robot, t = performance.now();
      (function f() { x.push(r.x); performance.now() - t < 2600 ? requestAnimationFrame(f) : klaar(x); })();
    }));
    await a.keyboard.down('ArrowLeft'); await a.waitForTimeout(450); await a.keyboard.up('ArrowLeft');
    await a.keyboard.down('ArrowRight'); await a.waitForTimeout(900); await a.keyboard.up('ArrowRight');
    const x = await film, weg = x.slice(1).map((v, i) => Math.abs(v - x[i])), eerste = weg.findIndex(d => d > 0), laatste = weg.length - 1 - [...weg].reverse().findIndex(d => d > 0);
    const stil = weg.slice(eerste, laatste + 1).filter(d => !d).length, sprong = Math.max(...weg);
    console.log(`          (kijker bij wifi tot 170 ms te laat: ${laatste - eerste + 1} beelden met beweging, ${stil} stilstaand, grootste stap ${sprong.toFixed(1)} px)`);
    assert(laatste - eerste > 40 && stil <= 8 && sprong < 14, 'kijker hapert');
    await a.keyboard.down('Space'); await a.waitForTimeout(500); await b.foto('85-online-kijken'); await a.keyboard.up('Space');
    await team(a, 1); await team(b, 1);
    await b.waitForTimeout(300); await b.foto('86-online-jouw-beurt');
    assert(/^Jouw beurt: /.test(await b.textContent('#melding-kop')) && await b.textContent('#ploeg1 .tekst') === 'Jij: Zout');
    await antwoord(b); await b.keyboard.press('ArrowUp', { delay: 200 }); await b.keyboard.press('Space', { delay: 500 });
    await team(a, 0); await team(b, 0);
    assert.strictEqual(await a.lees('m => JSON.stringify([m.ronde, m.wereld.wind, m.wereld.robots.map(r => r.hp)])'), await b.lees('m => JSON.stringify([m.ronde, m.wereld.wind, m.wereld.robots.map(r => r.hp)])'));

    await antwoord(a); await a.keyboard.press('Escape');
    assert.strictEqual(await a.lees('(m, a) => a.scherm'), 'pauze'); assert(!(await a.isVisible('#s-pauze [data-doe=reset]')));
    await b.waitForFunction(() => document.getElementById('melding-kop').textContent === 'Wachten op Roest', null, { timeout: 6000 }); await b.foto('87-online-wachten');
    for (const p of [a, b]) await p.evaluate(() => { for (const r of BB.app.match.teams[1].robots) { r.leeft = false; r.hp = 0; } });
    await a.click('[data-doe=hervat]'); await a.keyboard.press('Space', { delay: 200 });
    for (const p of [a, b]) { await p.waitForFunction(() => BB.app.scherm === 'einde', null, { timeout: 30000 }); assert.strictEqual(await p.textContent('#einde-titel'), 'Roest wint'); }
    await b.click('#rematch'); await team(a, 1); await team(b, 1);              // de andere ploeg begint
    assert.strictEqual(await a.lees('m => m.wereld.wind'), await b.lees('m => m.wereld.wind'));
    await antwoord(b); await b.keyboard.press('Space', { delay: 200 }); await team(a, 0);
    await a.keyboard.press('Escape'); await a.click('#s-pauze [data-doe=menu]');
    await b.waitForSelector('#online-fout:not(:empty)', { timeout: 20000 }); await b.foto('88-online-weg');
    assert.strictEqual(await b.textContent('#online-fout'), 'De verbinding met de andere computer is weg.');
    await match(a);                                                             // daarna werkt spelen op dezelfde computer gewoon
    assert.strictEqual(await a.lees('(m, a) => a.samen'), null);
  });

  await test('tegen de computer: jij bestuurt één figuur, de computer speelt de rest', async () => {
    const p = await verse();
    await p.click('[data-doe=spelen]'); await p.click('[data-doe=ieder]'); await p.locator('#aantal button').nth(0).click();
    await p.selectOption('#windkeuze', 'uit'); await p.waitForTimeout(150); await p.foto('110-computer-kiezen');
    await p.click('#formulier [type=submit]'); await p.waitForTimeout(100);
    assert(/^Jouw beurt: /.test(await p.textContent('#melding-kop')) && await p.textContent('#melding-sub') === '');
    assert.deepStrictEqual([await p.lees('m => m.wereld.wind'), await p.textContent('#wind')], [0, 'windstil']);
    assert.deepStrictEqual(await p.$$eval('#hud .rnaam', k => k.filter(e => e.offsetParent).map(e => e.textContent === 'Jij')), [true, false, false]);
    await antwoord(p); await p.keyboard.press('Digit4'); await p.keyboard.press('Space', { delay: 80 });
    for (const t of [1, 2]) {
      await p.waitForFunction(t => BB.app.match.team === t, t);
      const voor = await p.lees('m => m.teams.map(t => t.gadget)');
      assert(/ is aan zet$/.test(await p.textContent('#melding-kop')) && !/^Jouw/.test(await p.textContent('#melding-kop')));
      await p.keyboard.down('Space'); await p.keyboard.press('Digit3'); await p.waitForTimeout(700); await p.keyboard.up('Space');   // jij kunt nu niets doen
      assert.strictEqual(await p.lees('m => m.teams[0].gadget'), voor[0]); assert.notStrictEqual(await p.lees('m => m.ploeg.gadget'), 2);
      if (t === 1) { await p.waitForFunction(() => BB.app.match.team === 2 || BB.app.match.lading > 0.05 || BB.app.match.fase === 'afwikkeling', null, { timeout: 30000 }); await p.foto('111-computer-speelt'); }
    }
    await p.evaluate(() => { const m = BB.app.match; m.wereld.schakelUit(m.teams[0].robots[0], 'schade'); });       // jij ligt eruit: de rest gaat sneller
    await p.waitForFunction(() => BB.app.match.team === 1 && BB.app.match.fase === 'aankondiging', null, { timeout: 30000 }); await p.waitForTimeout(60);
    assert.deepStrictEqual(await p.lees('m => [m.ronde, m.wereld.wind]'), [2, 0]);
    assert.strictEqual(await p.textContent('#melding-sub'), 'De computers spelen het snel uit.');
    const [t0, s0] = await p.evaluate(() => { let n = 0; const m = BB.app.match, stap = m.stap; m.stap = s => { n++; stap.call(m, s); }; window.tel = () => n; return [performance.now(), 0]; });
    await p.waitForTimeout(1500); const tempo = await p.evaluate(([t0]) => tel() / 120 / ((performance.now() - t0) / 1000), [t0, s0]);
    assert(tempo > 2, 'niet sneller: ' + tempo);
    await p.waitForFunction(() => BB.app.scherm === 'einde', null, { timeout: 90000 }); await p.click('#rematch');
    assert.deepStrictEqual(await p.lees('m => [m.ronde, m.team, m.wereld.robots.every(r => r.hp === 100)]'), [1, 1, true]);
  });
  await test('wind tijdens de match: uit en weer aan in de pauze', async () => {
    const p = await verse(); await match(p);
    const stand = () => p.lees('m => [m.metWind, m.wereld.wind]'), [, vlaag] = await stand(), knop = () => p.textContent('#windknop');
    const wissel = async () => { await p.keyboard.press('Escape'); await p.click('#windknop'); };
    await wissel(); assert.strictEqual(await knop(), 'Wind uit'); await p.waitForTimeout(150); await p.foto('130-wind-pauze'); await p.click('[data-doe=hervat]');
    await p.waitForFunction(() => !BB.app.match.metWind); await p.waitForTimeout(100); await p.foto('131-wind-uit');
    assert.deepStrictEqual([await stand(), await p.textContent('#wind'), await p.textContent('#melding-kop')], [[false, 0], 'windstil', 'Wind uit']);
    await wissel(); assert.strictEqual(await knop(), 'Wind aan'); await p.click('[data-doe=hervat]');
    await p.waitForFunction(() => BB.app.match.metWind); assert.deepStrictEqual(await stand(), [true, vlaag]);
    await wissel(); await p.click('#s-pauze [data-doe=reset]'); await p.waitForTimeout(100); assert.strictEqual((await stand())[0], false);   // de keuze blijft
    const klein = await verse({ viewport: { width: 740, height: 360 }, hasTouch: true }); await match(klein); await klein.keyboard.press('Escape'); await klein.waitForTimeout(150); await klein.foto('132-wind-telefoon');
    await klein.click('#windknop'); assert.strictEqual(await klein.textContent('#windknop'), 'Wind uit');
  });
  await test('online wind: computer 1 schakelt om, ook als de ander aan de beurt is', async () => {
    const net = netwerk(120), [a, b] = await Promise.all([verse({}, net), verse({}, net)]), samen = aan => Promise.all([a, b].map(p => p.waitForFunction(aan => BB.app.match.metWind === aan, aan, { timeout: 15000 })));
    await a.click('[data-doe=online]'); await a.click('[data-doe=maken]'); await a.click('#formulier [type=submit]');
    await a.waitForFunction(() => /^\d{4}$/.test(document.getElementById('code').textContent));
    await b.click('[data-doe=online]'); await b.fill('#code-in', await a.textContent('#code')); await b.click('#meedoen [type=submit]');
    await antwoord(a); const vlaag = await a.lees('m => m.wereld.wind');
    await a.keyboard.press('Escape'); await a.click('#windknop'); await a.click('[data-doe=hervat]'); await samen(false);
    await b.keyboard.press('Escape'); assert(await b.isDisabled('#windknop')); assert.strictEqual(await b.textContent('#windknop'), 'Wind uit (computer 1 kiest)'); await b.waitForTimeout(150); await b.foto('133-wind-gast'); await b.click('[data-doe=hervat]');
    await a.keyboard.press('Digit4'); await a.keyboard.press('Space', { delay: 80 });
    await b.waitForFunction(() => BB.app.match.team === 1); await antwoord(b);
    await a.keyboard.press('Escape'); await a.click('#windknop'); await a.click('[data-doe=hervat]'); await samen(true);                      // b is aan de beurt
    for (const p of [a, b]) assert.deepStrictEqual(await p.lees('(m, x) => [m.team, m.wereld.wind, !!x.samen]'), [1, vlaag, true]);
    await b.keyboard.press('Digit4'); await b.keyboard.press('Space', { delay: 80 }); await Promise.all([a, b].map(p => p.waitForFunction(() => BB.app.match.team === 0, null, { timeout: 30000 })));
    assert.strictEqual(await b.lees('m => JSON.stringify(m.wereld.robots.map(r => [r.x, r.y, r.hp]))'), await a.lees('m => JSON.stringify(m.wereld.robots.map(r => [r.x, r.y, r.hp]))'));
  });
  await test('volledig scherm: aan en uit vanuit het menu en de pauze', async () => {
    const p = await verse(), knop = plek => p.textContent(plek + ' [data-doe=volledig]');
    assert(await p.isVisible('#s-menu [data-doe=volledig]')); await p.click('#s-menu [data-doe=volledig]');
    await p.waitForFunction(() => document.fullscreenElement === document.documentElement); await p.waitForTimeout(200);
    assert.deepStrictEqual([await knop('#s-menu'), await knop('#s-pauze')], ['Volledig scherm uit', 'Volledig scherm uit']);
    await match(p); assert.strictEqual(await p.lees('(m, a) => a.scherm'), 'spel');
    await p.keyboard.press('Escape'); if (!(await p.isVisible('#s-pauze'))) await p.keyboard.press('Escape');       // de eerste Esc kan het volledig scherm sluiten
    if (await p.evaluate(() => !!document.fullscreenElement)) await p.click('#s-pauze [data-doe=volledig]');
    await p.waitForFunction(() => !document.fullscreenElement); await p.waitForTimeout(100); assert.strictEqual(await knop('#s-pauze'), 'Volledig scherm');
  });
  await test('online ieder voor zich: drie computers en een lege plaats, wie wegvalt wordt overgenomen', async () => {
    const net = netwerk(120), [a, b, c] = await Promise.all([verse({}, net), verse({}, net), verse({ viewport: { width: 1024, height: 700 } }, net)]);
    const team = (p, t) => p.waitForFunction(t => BB.app.match.team === t && BB.app.scherm === 'spel', t, { timeout: 40000 });
    const stand = p => p.lees('m => JSON.stringify([m.ronde, m.wereld.wind, m.wereld.robots.map(r => [r.hp, r.x, r.y])])');
    await a.click('[data-doe=online]'); await a.fill('#naam-online', 'Ank'); await a.click('[data-doe=maken]');
    await a.click('[data-doe=ieder]'); assert(await a.isVisible('#aantal') && await a.isVisible('#windkeuze') && !(await a.isVisible('#spelerkaarten'))); await a.waitForTimeout(100); await a.foto('120-online-ieder');
    await a.locator('#aantal button').nth(1).click(); await a.click('#formulier [type=submit]');
    await a.waitForFunction(() => /^\d{4}$/.test(document.getElementById('code').textContent)); assert(!(await a.isVisible('#begin')));
    const code = await a.textContent('#code');
    for (const [p, naam] of [[b, 'Bas'], [c, 'Bas']]) {                       // zelfde naam en zelfde figuur: het spel maakt ze verschillend
      await p.click('[data-doe=online]'); await p.fill('#naam-online', naam); await p.fill('#code-in', code); await p.click('#meedoen [type=submit]');
      await p.waitForFunction(() => document.querySelectorAll('#wie-mee li').length > 1);
    }
    await a.waitForFunction(() => document.querySelectorAll('#wie-mee li').length === 3); await a.foto('121-online-lijst'); await c.foto('122-online-gast');
    await a.click('#begin'); await Promise.all([a, b, c].map(p => team(p, 0)));
    const wie = await a.lees('m => m.teams.map(t => t.naam)'); assert.deepStrictEqual(wie.slice(0, 3), ['Ank', 'Bas', 'Bas 3']);
    for (const p of [a, b, c]) assert.deepStrictEqual(await p.lees('m => [m.teams.map(t => t.naam), new Set(m.wereld.robots.map(r => r.figuur)).size, m.ieder]'), [wie, 4, true]);
    assert.deepStrictEqual(await Promise.all([a, b, c].map(p => p.$$eval('#hud .rnaam', k => k.filter(e => e.offsetParent).findIndex(e => e.textContent === 'Jij')))), [0, 1, 2]);
    const schiet = async p => { await antwoord(p); await p.keyboard.press('Digit4'); await p.keyboard.press('Space', { delay: 80 }); };
    await schiet(a); await Promise.all([a, b, c].map(p => team(p, 1))); await b.waitForTimeout(100); assert(/^Jouw beurt: /.test(await b.textContent('#melding-kop')));
    await schiet(b); await Promise.all([a, b, c].map(p => team(p, 2))); await schiet(c);
    await Promise.all([a, b, c].map(p => team(p, 3))); await c.waitForTimeout(2500); await c.foto('123-online-computer');   // de vierde speler is de computer
    await Promise.all([a, b, c].map(p => team(p, 0))); assert.deepStrictEqual([await stand(b), await stand(c)], [await stand(a), await stand(a)]);
    await schiet(a); await team(b, 1); await antwoord(b); await b.context().close();                                          // valt weg midden in de eigen beurt
    await c.waitForFunction(() => document.getElementById('melding-kop').textContent === 'Bas is weg', null, { timeout: 30000 }); await c.foto('124-online-weg');
    await Promise.all([a, c].map(p => team(p, 2))); assert.strictEqual(await stand(c), await stand(a)); await schiet(c);
    await Promise.all([a, c].map(p => team(p, 0))); assert.strictEqual(await stand(c), await stand(a));
    await a.context().close(); await c.waitForSelector('#online-fout:not(:empty)', { timeout: 30000 });
    assert.strictEqual(await c.textContent('#online-fout'), 'De verbinding met de andere computer is weg.');
  });
  await test('online stilgevallen: wie 30 seconden niet reageert in de eigen beurt, wordt overgenomen', async () => {
    const net = netwerk(50), [a, b] = await Promise.all([verse({}, net), verse({}, net)]);
    await a.click('[data-doe=online]'); await a.click('[data-doe=maken]'); await a.click('[data-doe=ieder]'); await a.locator('#aantal button').nth(0).click(); await a.click('#formulier [type=submit]');
    await a.waitForFunction(() => /^\d{4}$/.test(document.getElementById('code').textContent));
    await b.click('[data-doe=online]'); await b.fill('#naam-online', 'Bas'); await b.fill('#code-in', await a.textContent('#code')); await b.click('#meedoen [type=submit]');
    await a.waitForSelector('#begin:not([hidden])'); await a.click('#begin');
    await antwoord(a); await a.keyboard.press('Digit4'); await a.keyboard.press('Space', { delay: 80 });
    // b pauzeert 0,1 s na het begin van zijn beurt: a heeft dan te weinig stappen om verder te spelen, maar moet toch merken dat b stilvalt
    await b.evaluate(() => new Promise(klaar => (function f() { const m = BB.app.match; if (m.team === 1 && m.faseTijd >= 0.1) { document.querySelector('[data-doe=pauze]').click(); klaar(); } else requestAnimationFrame(f); })()));
    await a.waitForTimeout(20000); assert.strictEqual(await a.textContent('#melding-kop'), 'Wachten op Bas');
    await a.waitForFunction(() => document.getElementById('melding-kop').textContent === 'Bas is weg', null, { timeout: 25000 });
    await a.waitForFunction(() => BB.app.match.team === 2, null, { timeout: 30000 });
    await b.waitForSelector('#online-fout:not(:empty)');
  });
  await test('beeldsnelheid', async () => {
    const p = await verse(); await match(p, 3);
    const fps = await p.evaluate(() => new Promise(k => { let n = 0; const t = performance.now(); (function f() { n++; performance.now() - t < 2000 ? requestAnimationFrame(f) : k(n / 2); })(); }));
    console.log(`          (${fps.toFixed(0)} beelden per seconde, headless)`);
    assert(fps > 25, 'te traag: ' + fps);
  });

  if (fouten.length) { fout++; console.log('MISLUKT   fouten in de console of externe verzoeken: ' + [...new Set(fouten)].join(' | ')); }
  console.log(`\n${aantal} tests, ${fout} mislukt, ${fouten.length} consolefouten of externe verzoeken`);
  await browser.close();
  process.exit(fout ? 1 : 0);
})();
