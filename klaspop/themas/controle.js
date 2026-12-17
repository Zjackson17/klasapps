// Lespakketten bij "Op avontuur met de klaspop": de lijst zelf en de controle ervan.
// Dit bestand wordt als eerste geladen; elk categoriebestand voegt daarna thema's toe met LESTHEMAS.push({...}).
// In alle teksten heet de klaspop "Puk" (zonder hij of zijn): themas.html zet de naam van de gekozen pop in de plaats.
// Nakijken kan op twee manieren: themas.html openen (een rode melding bovenaan toont de fouten), of in deze map met node:
//   node -e "global.window=global;for(const f of ['controle','seizoenen-feesten','ik-en-de-anderen','dieren-natuur','beroepen-buurt','verbeelding','ordening-tijd','diep-seizoenen-feesten','diep-ik-en-de-anderen','diep-dieren-natuur','diep-beroepen-buurt','diep-verbeelding','diep-ordening-tijd','doelen','rijk-seizoenen-feesten','rijk-ik-en-de-anderen','rijk-dieren-natuur','rijk-beroepen-buurt','rijk-verbeelding','rijk-ordening-tijd'])require('./'+f+'.js');console.log(LESTHEMAS.length,Object.keys(LESDIEP).length,Object.keys(LESRIJK).length,Object.keys(LESDOELEN).length,controleer())"
//   De uitkomst moet zijn: 79 79 79 641 []
// De bestanden diep-*.js vullen LESDIEP: per thema extra onderdelen (weekplanning, kijkwijzer ...) en per activiteit, in dezelfde
// volgorde, een beginsituatie, drie vragen, taal, de aanpak bij instappers, een vervolg en een terugblik. controleer() hangt ze aan het thema.
window.LESTHEMAS = [];
window.LESDIEP = {};
// De bestanden rijk-*.js vullen LESRIJK: per thema een tweede versje, een vingerspel, een liedje, twee bewegingsspelletjes,
// drie tips voor anderstalige kleuters en een briefje voor de ouders. doelen.js koppelt elke activiteit aan doelgebieden en leerplannen.
window.LESRIJK = {};
// de wijsjes waarop de liedjes gezongen worden: het aantal regels (van, tot) en hoe de tekst op het wijsje past
window.LESWIJS = {
  'Vader Jakob': { regels: [4, 4], zing: 'Zing elke regel twee keer, zoals in het lied.' },
  'Altijd is Kortjakje ziek': { regels: [4, 4], zing: 'Zing de vier regels en herhaal daarna de eerste twee als slot.' },
  'Alle eendjes zwemmen in het water': { regels: [1, 3], zing: 'Elke regel is een strofe: zing de regel, dan "falderalderiere, falderalderare", opnieuw de regel en het slot van het refrein.' }
};
window.LESCAT = ['seizoenen en feesten', 'ik en de anderen', 'dieren en natuur', 'beroepen en de buurt', 'verbeelding', 'ordening en tijd'];
window.LESDOMEIN = ['taal', 'wiskundige initiatie', 'WO', 'muzische vorming', 'motoriek', 'sociaal-emotioneel']; // een deeldomein mag erachter: 'WO: natuur'
window.LESSOORT = ['kring', 'beweging', 'hoek', 'buiten', 'kleine groep'];
window.hoofddomein = a => LESDOMEIN.find(d => String(a.domein).startsWith(d));

// geeft een lijst met fouten terug; leeg = alles in orde
window.controleer = () => {
  const fout = [], ids = new Set(), NIV = ['instap', 'K1', 'K2', 'K3'];
  const vol = s => typeof s === 'string' && s.trim().length > 0;
  const tussen = (n, a, b) => n >= a && n <= b;
  for (const T of LESTHEMAS) {
    const eis = (ok, wat) => ok || fout.push(`${T.k}: ${wat}`);
    eis(/^[a-z]+$/.test(T.k) && !ids.has(T.k), 'k moet uit kleine letters bestaan en uniek zijn'); ids.add(T.k);
    for (const v of ['e', 'label', 'beschrijving', 'verhaal']) eis(vol(T[v]), v + ' ontbreekt');
    eis(LESCAT.includes(T.cat), 'onbekende categorie');
    eis(Array.isArray(T.woorden) && tussen(T.woorden.length, 12, 15) && T.woorden.every(vol), '12 tot 15 woorden');
    eis(Array.isArray(T.hoeken) && T.hoeken.length >= 4 && T.hoeken.every(h => vol(h.naam) && vol(h.inrichting)), 'minstens 4 hoeken met naam en inrichting');
    eis(Array.isArray(T.versje) && tussen(T.versje.length, 4, 8) && T.versje.every(vol), 'versje van 4 tot 8 regels');
    eis(Array.isArray(T.boeken) && T.boeken.length <= 3 && T.boeken.every(b => vol(b.titel) && vol(b.auteur)), 'hoogstens 3 boeken met titel en auteur');
    const A = Array.isArray(T.activiteiten) ? T.activiteiten : [];
    eis(tussen(A.length, 8, 10), '8 tot 10 activiteiten');
    eis(new Set(A.map(hoofddomein)).size >= 6, 'minstens 6 domeinen');
    for (const s of LESSOORT.slice(0, 4)) eis(A.some(a => a.soort === s), 'geen activiteit van de soort ' + s);
    eis(new Set(A.map(a => a.titel)).size === A.length, 'twee activiteiten met dezelfde titel');
    A.forEach((a, i) => {
      const e = (ok, wat) => eis(ok, `activiteit ${i + 1}: ${wat}`);
      e(a.id === `${T.k}-${i + 1}`, 'id moet ' + `${T.k}-${i + 1}` + ' zijn');
      for (const v of ['titel', 'doel', 'werkvorm', 'schikking', 'materiaal', 'voorbereiding', 'pop', 'observatie']) e(vol(a[v]), v + ' ontbreekt');
      e(hoofddomein(a), 'onbekend domein'); e(LESSOORT.includes(a.soort), 'onbekende soort');
      e(Array.isArray(a.niveau) && a.niveau.length && a.niveau.every(n => NIV.includes(n)), 'niveau: instap, K1, K2 of K3');
      e(Number.isInteger(a.duur) && tussen(a.duur, 5, 60), 'duur in minuten');
      e(/^De kleuter /.test(a.doel), 'het doel begint met "De kleuter"');
      e(a.verloop && vol(a.verloop.inleiding) && vol(a.verloop.afsluiting) && Array.isArray(a.verloop.kern) && a.verloop.kern.length >= 3 && a.verloop.kern.every(vol), 'verloop: inleiding, minstens 3 stappen en afsluiting');
      e(a.verloop && /Puk/.test(a.verloop.inleiding), 'de inleiding gebeurt met Puk');
      e(a.differentiatie && vol(a.differentiatie.makkelijker) && vol(a.differentiatie.moeilijker), 'differentiatie: makkelijker en moeilijker');
    });
    const D = LESDIEP[T.k];
    if (D) { // verdieping: hangt aan het thema (T.diep) en aan elke activiteit (a.diep)
      T.diep = D; A.forEach((a, i) => a.diep = (D.act || [])[i]);
      eis(Array.isArray(D.kennis) && tussen(D.kennis.length, 4, 6) && D.kennis.every(vol), 'verdieping: 4 tot 6 dingen die de kleuters ontdekken');
      eis(vol(D.thematafel) && vol(D.thuis), 'verdieping: thematafel en thuis');
      eis(Array.isArray(D.week) && D.week.length === 5 && ['Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag'].every((d, i) => vol(D.week[i]) && D.week[i].startsWith(d)), 'verdieping: een week van maandag tot vrijdag');
      eis(Array.isArray(D.tussendoor) && D.tussendoor.length === 3 && D.tussendoor.every(vol), 'verdieping: 3 tussendoortjes');
      eis(D.kijkwijzer && NIV.every(n => vol(D.kijkwijzer[n])), 'verdieping: kijkwijzer voor instap, K1, K2 en K3');
      eis(Array.isArray(D.act) && D.act.length === A.length, 'verdieping: evenveel onderdelen als activiteiten');
      (D.act || []).forEach((d, i) => eis(d && ['vooraf', 'taal', 'instap', 'vervolg', 'terugblik'].every(v => vol(d[v])) && Array.isArray(d.vragen) && d.vragen.length === 3 && d.vragen.every(v => vol(v) && v.trim().endsWith('?')),
        `verdieping bij activiteit ${i + 1}: vooraf, drie vragen, taal, instap, vervolg en terugblik`));
    }
    const R = LESRIJK[T.k];
    if (R) { // extra's: hangen aan het thema (T.rijk)
      T.rijk = R;
      const rij = (L, a, b, f) => Array.isArray(L) && tussen(L.length, a, b) && L.every(f);
      eis(rij(R.versje, 4, 6, vol), 'extra: versje van 4 tot 6 regels');
      eis(rij(R.vingerspel, 4, 6, v => Array.isArray(v) && v.length === 2 && v.every(vol)), 'extra: vingerspel van 4 tot 6 zinnen, elk met een gebaar');
      const W = R.lied && LESWIJS[R.lied.wijs];
      eis(W && rij(R.lied.tekst, W.regels[0], W.regels[1], vol), 'extra: lied op een bekend wijsje met het juiste aantal regels');
      eis(rij(R.bewegen, 2, 2, b => b && vol(b.naam) && vol(b.uitleg)), 'extra: twee bewegingsspelletjes met naam en uitleg');
      eis(rij(R.anderstalig, 3, 3, vol), 'extra: drie tips voor anderstalige kleuters');
      eis(vol(R.brief) && R.brief.startsWith('Beste ouders'), 'extra: een briefje dat begint met "Beste ouders"');
    }
    if (window.LESDOELEN) A.forEach((a, i) => { // leerplandoelen: hangen aan de activiteit (a.doelen)
      a.doelen = LESDOELEN[a.id];
      eis(Array.isArray(a.doelen) && tussen(a.doelen.length, 1, 3) && a.doelen.every(d => LESGEBIED[d]), `activiteit ${i + 1}: één tot drie bekende doelgebieden`);
    });
    const tekst = JSON.stringify(T);
    eis(!/\b(hij|hem|Puks)\b|Puk's/i.test(tekst),'gebruik geen hij, hem of Puks: de naam van de pop wordt vervangen');
    eis(!/https?:/.test(tekst), 'geen links naar internet');
  }
  for (const k in LESDIEP) if (!ids.has(k)) fout.push(k + ': verdieping voor een thema dat niet bestaat');
  for (const k in LESRIJK) if (!ids.has(k)) fout.push(k + ': extra onderdelen voor een thema dat niet bestaat');
  if (window.LESDOELEN) {
    const alle = new Set(LESTHEMAS.flatMap(T => (T.activiteiten || []).map(a => a.id)));
    for (const id in LESDOELEN) if (!alle.has(id)) fout.push(id + ': doelgebieden voor een activiteit die niet bestaat');
    for (const [k, g] of Object.entries(LESGEBIED)) if (!vol(g.naam) || !LESNET.every(n => vol(g[n.k]))) fout.push(k + ': doelgebied zonder naam of zonder plaats in elk leerplan');
  }
  return fout;
};
