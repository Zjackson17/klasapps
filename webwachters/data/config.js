/*
  Webwachters: instellingen
  Pas hier de merknaam, kleuren, licentietekst en hulplijnen aan.
  Dit bestand wordt geladen met een gewone script-tag, zodat de app werkt vanuit een uitgepakte .zip.
*/
window.WW_CONFIG = {
  appNaam: 'Webwachters',
  ondertitel: 'De speurdersacademie voor veilig online gedrag',

  merk: {
    naam: 'Meesterlijk Digitaal',
    website: 'meesterlijkdigitaal.be'
  },

  licentie: {
    kort: '© Meesterlijk Digitaal, licentie voor één school',
    lang: 'Deze app is een product van Meesterlijk Digitaal. Je licentie geldt voor één school. ' +
          'Je gebruikt de app vrij in alle klassen van die school. ' +
          'Verder verspreiden, doorverkopen of online delen buiten de school is niet toegestaan.'
  },

  /*
    Kleuren van de interface: een donkere agentencentrale met neonaccenten.
    Lichte tekst staat op de donkere kleuren, donkere tekst (inkt) op de neonkleuren.
    Houd genoeg contrast (WCAG AA) als je kleuren wijzigt.
  */
  kleuren: {
    achtergrond: '#0A0F24',
    paneel: '#141D42',
    primair: '#3EE6FF',
    secundair: '#5CFFB0',
    accent: '#FFD24D',
    extra: '#B79BFF',
    roze: '#FF7DB8',
    tekst: '#F2F5FF',
    inkt: '#0B1026'
  },

  /* De mascotte die de missies inleidt. */
  mascotte: {
    naam: 'Ollie',
    titel: 'hoofd van de academie',
    icoon: '🦉'
  },

  /*
    Nagekeken op 22 december 2026 op awel.be en childfocus.be: nummer, website en omschrijving kloppen.
    Kijk ze elk schooljaar opnieuw na.
  */
  hulplijnen: [
    {
      naam: 'Awel',
      telefoon: '102',
      website: 'awel.be',
      tekst: 'Praat gratis en anoniem met iemand die naar je luistert.'
    },
    {
      naam: 'Child Focus',
      telefoon: '116 000',
      website: 'childfocus.be',
      tekst: 'Hulp als je je online onveilig voelt.'
    }
  ],

  /* Vaste lijst van agentnamen. Leerlingen geven nooit hun echte naam in. */
  agentnamen: [
    { naam: 'Agent Vos', icoon: '🦊' },
    { naam: 'Agent Panda', icoon: '🐼' },
    { naam: 'Agent Tijger', icoon: '🐯' },
    { naam: 'Agent Dolfijn', icoon: '🐬' },
    { naam: 'Agent Egel', icoon: '🦔' },
    { naam: 'Agent Wolf', icoon: '🐺' },
    { naam: 'Agent Koala', icoon: '🐨' },
    { naam: 'Agent Leeuw', icoon: '🦁' },
    { naam: 'Agent Pinguïn', icoon: '🐧' },
    { naam: 'Agent Octopus', icoon: '🐙' },
    { naam: 'Agent Arend', icoon: '🦅' },
    { naam: 'Agent Kameleon', icoon: '🦎' },
    { naam: 'Agent Bij', icoon: '🐝' },
    { naam: 'Agent Haai', icoon: '🦈' },
    { naam: 'Agent Eekhoorn', icoon: '🐿️' },
    { naam: 'Agent Schildpad', icoon: '🐢' },
    { naam: 'Agent Olifant', icoon: '🐘' },
    { naam: 'Agent Giraf', icoon: '🦒' },
    { naam: 'Agent Zebra', icoon: '🦓' },
    { naam: 'Agent Kikker', icoon: '🐸' },
    { naam: 'Agent Walvis', icoon: '🐳' },
    { naam: 'Agent Papegaai', icoon: '🦜' },
    { naam: 'Agent Vlinder', icoon: '🦋' },
    { naam: 'Agent Beer', icoon: '🐻' }
  ],

  niveaus: {
    junior: { naam: 'Junior', klassen: '3de en 4de leerjaar' },
    senior: { naam: 'Senior', klassen: '5de en 6de leerjaar' }
  },
  standaardNiveau: 'junior',

  /*
    Agentrangen in de leerlingmodus. Een leerling verdient tot drie sterren per opdracht.
    vanaf: het deel van alle sterren dat nodig is voor de rang (0.4 = 40 procent).
  */
  rangen: [
    { naam: 'Rekruut', icoon: '🔰', vanaf: 0 },
    { naam: 'Speurder', icoon: '🔎', vanaf: 0.15 },
    { naam: 'Agent', icoon: '🕵️', vanaf: 0.4 },
    { naam: 'Topagent', icoon: '🌟', vanaf: 0.65 },
    { naam: 'Meesterwachter', icoon: '👑', vanaf: 0.9 }
  ],

  /* Voorlezen: eerst de opnames uit de map stem. Voor een zin zonder opname leest het toestel: een Vlaamse stem, anders een Nederlandse. */
  spraak: {
    taal: 'nl-BE',
    terugval: 'nl-NL',
    tempo: 0.95
  },

  /* Sleutel voor de voortgang in localStorage. */
  opslagSleutel: 'webwachters-v1'
};
