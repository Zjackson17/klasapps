/*
  Webwachters: alle inhoud van de missies
  ---------------------------------------
  Pas teksten hier aan. De code leest dit bestand in via een gewone script-tag.

  Opbouw van een missie:
    nummer, titel, icoon, kleur, omschrijving, badge {naam, icoon}, kernzin,
    leerkracht {doel, duur, spelvormen},
    briefing {junior: [...], senior: [...]},
    niveaus {
      junior: { opdrachten: [...] },               4 opdrachten
      senior: { opdrachten: [...], uitdaging: {} } 6 opdrachten + extra uitdaging
    }

  Soorten stappen in 'opdrachten' (veld type):
    kaart   : speurderskaart met uitleg (telt niet als opdracht)
    chat    : chatlezer. Met opties/juist = keuzevraag. Met doel: 'tik' = tik op de juiste berichten.
    sorteer : sorteerspel met categorieen en kaartjes
    veeg    : veegkaarten. Zelfde opbouw als sorteer, met precies twee categorieen (links en rechts).
    klik    : klikspeurder in een nagemaakt bericht, profiel of scherm
    zoekplaat : getekende plaat met voorwerpen (prop, x, y, b, opschrift). De voorwerpen staan in js/spellen/zoekplaat.js.
    verhaal : keuzeverhaal met scenes
    wachtwoord : wachtwoordbouwer
    kraak   : kraakduel in beurten. Kraakbot toont een truc, de leerling kiest een stap (rondes met stappen).
  In de leerlingmodus levert elke opdracht 1 tot 3 sterren op. Daarvoor hoef je hier niets in te stellen.
  Elke opdracht heeft 'gesprek' (gespreksstarters voor de klasmodus).
  Opdrachten zonder A/B/C-vraag krijgen een 'stem' {vraag, opties, juist, uitleg} voor de stemronde.

  Alle personen, apps en berichten zijn fictief.
*/
window.WW_MISSIES = [

  /* ================================================================== */
  /* MISSIE 1: PESTER OF PLAGER                                         */
  /* ================================================================== */
  {
    nummer: 1,
    id: 'pester-of-plager',
    titel: 'Pester of plager',
    icoon: '💬',
    kleur: '#B79BFF',
    omschrijving: 'Grap, plagen of cyberpesten? Lees de chats en ontdek wie welke rol speelt.',
    badge: { naam: 'Rollenspeurder', icoon: '🛡️' },
    kernzin: 'Een grap is pas een grap als iedereen meelacht.',
    leerkracht: {
      doel: 'Het verschil zien tussen een grap, plagen en cyberpesten. De rollen dader, slachtoffer, meeloper en verdediger herkennen.',
      duur: '50 minuten',
      spelvormen: ['Chatlezer', 'Veegkaarten', 'Sorteerspel']
    },
    briefing: {
      junior: [
        'Welkom, agent! Ik ben Ollie, hoofd van de academie.',
        'In de klasgroep gebeurt van alles.',
        'Soms is het een grap. Soms is het plagen. En soms is het cyberpesten.',
        'Jouw missie: lees de berichten en ontdek wat er gebeurt.'
      ],
      senior: [
        'Welkom, agent. Ik ben Ollie, hoofd van de Webwachters-academie.',
        'Online lachen we veel samen. Maar niet elk bericht is onschuldig.',
        'Het verschil tussen een grap, plagen en cyberpesten is soms klein. Een goede speurder let op de details: wie lacht er mee, hoe vaak gebeurt het en wat doet de rest van de groep.',
        'Jouw missie: onderzoek de chats, herken de rollen en ontdek hoe jij het verschil maakt.'
      ]
    },
    niveaus: {

      /* ---------------------------- JUNIOR ---------------------------- */
      junior: {
        opdrachten: [
          {
            type: 'kaart',
            titel: 'Speurderskaart: grap, plagen of pesten',
            intro: 'Lees de kaart goed. Je hebt ze straks nodig.',
            items: [
              { icoon: '😄', naam: 'Grap', tekst: 'Iedereen lacht mee. Ook de persoon over wie het gaat.' },
              { icoon: '😜', naam: 'Plagen', tekst: 'Een beetje lastig doen voor de lol. Zeg je stop, dan stopt het.' },
              { icoon: '😢', naam: 'Cyberpesten', tekst: 'Iemand online steeds opnieuw kwetsen. Het stopt niet.' }
            ]
          },
          {
            type: 'chat',
            titel: 'De kattenfoto',
            app: { naam: 'Babbelbox', groep: 'Klas 4B 🎒', icoon: '💬' },
            berichten: [
              { van: 'Milan', tijd: '16:02', tekst: 'Kijk, mijn kat met een zonnebril! 😎', foto: { emoji: '🐱', tekst: 'Kat met zonnebril' } },
              { van: 'Lotte', tijd: '16:03', tekst: 'Hahaha, wat een filmster! 😂' },
              { van: 'Noah', tijd: '16:03', tekst: 'Die kat is stoerder dan wij allemaal 😎' },
              { van: 'Milan', tijd: '16:04', tekst: 'Haha, ze wil nu een eigen tv-show 😂' }
            ],
            vraag: 'Is dit een grap, plagen of cyberpesten?',
            opties: ['Een grap', 'Plagen', 'Cyberpesten'],
            juist: 0,
            hints: [null, 'Kijk of iemand lastig doet tegen een ander.', 'Kijk of Milan zelf meelacht.'],
            uitleg: 'Iedereen lacht, ook Milan zelf. Niemand voelt zich slecht. Dit is een grap.',
            gesprek: [
              'Hoe weet je dat Milan het grappig vindt?',
              'Wanneer is een grapje niet meer leuk?'
            ]
          },
          {
            type: 'veeg',
            titel: 'Plagen of pesten?',
            opdracht: 'Lees elke kaart. Is het plagen of cyberpesten?',
            categorieen: [
              { id: 'plagen', naam: 'Plagen', icoon: '😜', tekst: 'Samen en voor de lol' },
              { id: 'pesten', naam: 'Cyberpesten', icoon: '😢', tekst: 'Steeds opnieuw kwetsen' }
            ],
            kaartjes: [
              { icoon: '😄', tekst: 'Jullie lachen allebei.', categorie: 'plagen', hint: 'Bij pesten lacht maar één kant.' },
              { icoon: '✋', tekst: 'Iemand zegt stop. Het stopt meteen.', categorie: 'plagen', hint: 'Bij pesten gaat het door, ook na stop.' },
              { icoon: '🤝', tekst: 'Het gebeurt af en toe, tussen vrienden.', categorie: 'plagen', hint: 'Pesten gebeurt steeds opnieuw.' },
              { icoon: '🔁', tekst: 'Het gebeurt elke dag opnieuw.', categorie: 'pesten', hint: 'Plagen gebeurt maar af en toe.' },
              { icoon: '😢', tekst: 'Eén kind staat alleen tegen een groep.', categorie: 'pesten', hint: 'Bij plagen zijn jullie even sterk.' },
              { icoon: '📢', tekst: 'Iemand stuurt een gemene foto rond.', categorie: 'pesten', hint: 'Rondsturen kwetst nog meer.' }
            ],
            uitleg: 'Goed zo! Plagen is samen en stopt bij stop. Cyberpesten gaat door en kwetst.',
            stem: {
              vraag: 'Je plaagt een vriend. Hij zegt stop. Wat doe je?',
              opties: ['Gewoon doorgaan', 'Meteen stoppen en sorry zeggen', 'Het in de klasgroep zetten'],
              juist: 1,
              uitleg: 'Bij plagen stop je als de ander stop zegt.'
            },
            gesprek: [
              'Wanneer is plagen nog leuk?',
              'Hoe merk je dat iemand het niet meer leuk vindt?'
            ]
          },
          {
            type: 'chat',
            titel: 'Elke dag opnieuw',
            app: { naam: 'Babbelbox', groep: 'Klas 4B 🎒', icoon: '💬' },
            berichten: [
              { scheiding: 'Maandag' },
              { van: 'Kobe', tijd: '15:40', tekst: 'Yasmine heeft weer die gekke jas aan 🤡' },
              { van: 'Elif', tijd: '15:41', tekst: '😂😂😂', lees: 'Elif stuurt drie lachende emoji’s.' },
              { scheiding: 'Dinsdag' },
              { van: 'Kobe', tijd: '16:05', tekst: 'Niemand wil naast Yasmine zitten in de bus 😂' },
              { scheiding: 'Woensdag' },
              { van: 'Kobe', tijd: '13:20', tekst: 'Yasmine praat altijd zo raar 🙄' },
              { van: 'Yasmine', tijd: '13:25', tekst: 'Stop alsjeblieft. Dit is niet leuk.' },
              { van: 'Kobe', tijd: '13:26', tekst: 'Haha, ze is boos 😂' }
            ],
            vraag: 'Is dit een grap, plagen of cyberpesten?',
            opties: ['Een grap', 'Plagen', 'Cyberpesten'],
            juist: 2,
            hints: ['Lees het bericht van Yasmine nog eens.', 'Bij plagen stopt het als iemand stop zegt. Kijk wat Kobe doet.', null],
            uitleg: 'Kobe kwetst Yasmine elke dag opnieuw. Yasmine zegt stop, maar Kobe gaat door. Dat is cyberpesten.',
            gesprek: [
              'Hoe voelt Yasmine zich, denk je?',
              'Wat is het verschil met plagen?'
            ]
          },
          {
            type: 'kaart',
            titel: 'Speurderskaart: de rollen',
            intro: 'Bij pesten speelt iedereen een rol. Ook wie niets zegt.',
            items: [
              { icoon: '🗯️', naam: 'Dader', tekst: 'Die pest. Die schrijft gemene dingen.' },
              { icoon: '😟', naam: 'Slachtoffer', tekst: 'Die wordt gepest. Het is nooit de schuld van het slachtoffer.' },
              { icoon: '👥', naam: 'Meeloper', tekst: 'Die pest niet zelf, maar lacht wel mee.' },
              { icoon: '🛡️', naam: 'Verdediger', tekst: 'Die komt op voor het slachtoffer of haalt hulp.' }
            ]
          },
          {
            type: 'sorteer',
            titel: 'Wie is wie?',
            opdracht: 'Denk aan de chat over Yasmine. Zet elk kaartje bij de juiste rol.',
            categorieen: [
              { id: 'dader', naam: 'Dader', icoon: '🗯️', tekst: 'Die pest' },
              { id: 'slachtoffer', naam: 'Slachtoffer', icoon: '😟', tekst: 'Die wordt gepest' },
              { id: 'meeloper', naam: 'Meeloper', icoon: '👥', tekst: 'Die lacht mee' },
              { id: 'verdediger', naam: 'Verdediger', icoon: '🛡️', tekst: 'Die helpt' }
            ],
            kaartjes: [
              { icoon: '🧒', tekst: 'Kobe schrijft gemene berichten over Yasmine.', categorie: 'dader', hint: 'Kobe begint met de gemene berichten.' },
              { icoon: '👧', tekst: 'Yasmine krijgt elke dag gemene berichten.', categorie: 'slachtoffer', hint: 'Yasmine wordt gepest. Het is niet haar schuld.' },
              { icoon: '👧', tekst: 'Elif stuurt lachende emoji’s.', categorie: 'meeloper', hint: 'Elif pest niet zelf. Maar ze lacht wel mee.' },
              { icoon: '🧒', tekst: 'Amira schrijft: “Stop Kobe, dit is gemeen!”', categorie: 'verdediger', hint: 'Amira komt op voor Yasmine.' }
            ],
            uitleg: 'Goed gesorteerd! Een meeloper maakt pesten groter. Een verdediger helpt het stoppen.',
            stem: {
              vraag: 'Elif stuurt lachende emoji’s. Welke rol heeft Elif?',
              opties: ['Dader', 'Meeloper', 'Verdediger'],
              juist: 1,
              uitleg: 'Elif pest niet zelf. Maar door mee te lachen, maakt ze het pesten groter.'
            },
            gesprek: [
              'Wat kan Elif doen om verdediger te worden?',
              'Waarom is verdediger zijn soms moeilijk?'
            ]
          }
        ]
      },

      /* ---------------------------- SENIOR ---------------------------- */
      senior: {
        opdrachten: [
          {
            type: 'kaart',
            titel: 'Speurderskaart: grap, plagen of pesten',
            intro: 'Deze kaart helpt je bij elke opdracht. Lees ze goed.',
            items: [
              { icoon: '😄', naam: 'Grap', tekst: 'Iets grappigs waar iedereen om lacht, ook de persoon over wie het gaat. Niemand wordt gekwetst.' },
              { icoon: '😜', naam: 'Plagen', tekst: 'Iemand een beetje voor de gek houden. Jullie zijn aan elkaar gewaagd en lachen samen. Zegt iemand stop, dan stopt het.' },
              { icoon: '😢', naam: 'Cyberpesten', tekst: 'Iemand online steeds opnieuw kwetsen, uitlachen of buitensluiten. Het slachtoffer staat alleen en kan zich moeilijk verweren. Het stopt niet.' }
            ]
          },
          {
            type: 'chat',
            titel: 'Het hondenfilter',
            app: { naam: 'Babbelbox', groep: 'De vriendinnen 🌟', icoon: '💬' },
            berichten: [
              { van: 'Hanne', tijd: '19:02', tekst: 'Mijn nieuwe look voor morgen 🐶', foto: { emoji: '🐶', tekst: 'Selfie van Hanne met hondenoren' } },
              { van: 'Ines', tijd: '19:03', tekst: 'Woef woef! 😂🐶' },
              { van: 'Aya', tijd: '19:03', tekst: 'Je moet die oren dragen in de klas 😂' },
              { van: 'Hanne', tijd: '19:04', tekst: 'Haha, deal! Ik doe ze op tijdens de rekenles 🤣' },
              { van: 'Ines', tijd: '19:05', tekst: 'Juf Sarah gaat lachen 😂' }
            ],
            vraag: 'Is dit een grap, plagen of cyberpesten?',
            opties: ['Een grap', 'Plagen', 'Cyberpesten'],
            juist: 0,
            hints: [null, 'Plagen is iemand anders voor de gek houden. Kijk wie de foto stuurde.', 'Kijk wie de foto stuurde en of Hanne meelacht.'],
            uitleg: 'Hanne stuurde zelf de grappige foto en lacht hard mee. Niemand wordt gekwetst. Dit is een grap.',
            gesprek: [
              'Is het nog een grap als iemand anders deze foto van Hanne doorstuurt naar een andere groep?',
              'Hoe merk je in een chat of iemand echt meelacht?'
            ]
          },
          {
            type: 'chat',
            titel: 'De gemiste penalty',
            app: { naam: 'Babbelbox', groep: 'Voetbal U12 ⚽', icoon: '💬' },
            berichten: [
              { van: 'Jonas', tijd: '20:15', tekst: 'Wout, jouw penalty vliegt nog altijd ergens boven de kerktoren 🚀😂' },
              { van: 'Wout', tijd: '20:16', tekst: 'Haha, ik mikte op de maan 🌙' },
              { van: 'Jonas', tijd: '20:16', tekst: 'Volgende keer mik je op het doel, oké? 😜' },
              { van: 'Wout', tijd: '20:17', tekst: 'En jij stond vorige week naast de bal bij de corner 😝' },
              { van: 'Jonas', tijd: '20:18', tekst: 'Touché 😂 Zaterdag scoren we er samen drie!' },
              { van: 'Wout', tijd: '20:18', tekst: 'Deal! ⚽💪' }
            ],
            vraag: 'Is dit een grap, plagen of cyberpesten?',
            opties: ['Een grap', 'Plagen', 'Cyberpesten'],
            juist: 1,
            hints: ['Een grap gaat niet over de fout van iemand anders. Hier draait alles rond de penalty van Wout.', null, 'Kijk hoe Wout reageert en of hij gewoon iets terugzegt.'],
            uitleg: 'Jonas plaagt Wout met zijn gemiste penalty. Wout plaagt gewoon terug. Ze zijn aan elkaar gewaagd en lachen samen. Dat is plagen.',
            gesprek: [
              'Waaraan merk je dat Wout het nog leuk vindt?',
              'Wanneer slaat plagen in een groepschat om in pesten?'
            ]
          },
          {
            type: 'chat',
            titel: 'De bewerkte foto',
            app: { naam: 'Babbelbox', groep: 'Klas 6A 📚', icoon: '💬' },
            berichten: [
              { van: 'Rayan', tijd: '18:30', tekst: 'Kijk wat ik met de klasfoto gedaan heb 😂', foto: { emoji: '🐷', tekst: 'Bewerkte foto: Ilias met een varkensneus' } },
              { van: 'Matteo', tijd: '18:31', tekst: 'HAHAHA 😂 Ik stuur hem door naar de andere klas' },
              { van: 'Sofia', tijd: '18:31', tekst: '👍', lees: 'Sofia stuurt een duimpje.' },
              { van: 'Ilias', tijd: '18:35', tekst: 'Wie heeft dat gemaakt? Haal het weg aub.' },
              { van: 'Rayan', tijd: '18:36', tekst: 'Relax, het is maar een grapje 😂' },
              { van: 'Matteo', tijd: '18:40', tekst: 'Hij staat al in drie groepen 😎' }
            ],
            vraag: 'Is dit een grap, plagen of cyberpesten?',
            opties: ['Een grap', 'Plagen', 'Cyberpesten'],
            juist: 2,
            hints: ['Rayan zegt dat het een grapje is. Kijk of Ilias meelacht.', 'Ilias vraagt om te stoppen. Kijk of de anderen stoppen.', null],
            uitleg: 'Een foto bewerken om iemand uit te lachen en verder te sturen is cyberpesten. Ilias vraagt om te stoppen, maar de foto gaat steeds verder rond. “Het is maar een grapje” maakt het niet minder erg.',
            gesprek: [
              'Waarom is een foto online zo moeilijk weg te krijgen?',
              'Rayan zegt: “Het is maar een grapje.” Wat vind jij daarvan?'
            ]
          },
          {
            type: 'kaart',
            titel: 'Speurderskaart: de rollen',
            intro: 'Pesten draait nooit om één persoon. Iedereen in de groep speelt een rol, ook wie niets zegt.',
            items: [
              { icoon: '🗯️', naam: 'Dader', tekst: 'Pest, schrijft gemene berichten of deelt foto’s om iemand te kwetsen.' },
              { icoon: '😟', naam: 'Slachtoffer', tekst: 'Wordt gepest. Het is nooit de schuld van het slachtoffer.' },
              { icoon: '👥', naam: 'Meeloper', tekst: 'Pest niet zelf, maar lacht mee, geeft een like of stuurt het door.' },
              { icoon: '🛡️', naam: 'Verdediger', tekst: 'Komt op voor het slachtoffer, steunt, zegt stop of haalt hulp bij een volwassene.' }
            ]
          },
          {
            type: 'sorteer',
            titel: 'Wie speelt welke rol?',
            opdracht: 'Denk aan de bewerkte foto van Ilias. Zet elk kaartje bij de juiste rol.',
            categorieen: [
              { id: 'dader', naam: 'Dader', icoon: '🗯️', tekst: 'Pest' },
              { id: 'slachtoffer', naam: 'Slachtoffer', icoon: '😟', tekst: 'Wordt gepest' },
              { id: 'meeloper', naam: 'Meeloper', icoon: '👥', tekst: 'Lacht mee, liket of stuurt door' },
              { id: 'verdediger', naam: 'Verdediger', icoon: '🛡️', tekst: 'Komt op of haalt hulp' }
            ],
            kaartjes: [
              { icoon: '🧑', tekst: 'Rayan bewerkt de foto van Ilias en deelt hem in de groep.', categorie: 'dader', hint: 'Rayan maakte de foto om Ilias uit te lachen.' },
              { icoon: '🧑', tekst: 'Ilias vraagt om de foto weg te halen.', categorie: 'slachtoffer', hint: 'Ilias wordt uitgelachen. Het is niet zijn schuld.' },
              { icoon: '🧑', tekst: 'Matteo stuurt de foto door naar andere groepen.', categorie: 'meeloper', hint: 'Matteo bedacht de foto niet zelf, maar helpt hem wel verspreiden.' },
              { icoon: '👧', tekst: 'Sofia zet een duimpje onder de foto.', categorie: 'meeloper', hint: 'Een duimpje lijkt klein, maar zo doet Sofia mee.' },
              { icoon: '👧', tekst: 'Aya schrijft in de groep: “Haal die foto weg. Dit is gemeen.”', categorie: 'verdediger', hint: 'Aya zegt duidelijk stop.' },
              { icoon: '🧑', tekst: 'Finn stuurt Ilias een lief berichtje en vertelt het aan meester Bart.', categorie: 'verdediger', hint: 'Finn steunt Ilias en haalt hulp.' }
            ],
            uitleg: 'Goed gesorteerd! De meelopers maken het pesten groter. De verdedigers helpen het stoppen.',
            stem: {
              vraag: 'Matteo stuurt de foto door naar andere groepen. Welke rol speelt hij?',
              opties: ['Slachtoffer', 'Meeloper', 'Verdediger'],
              juist: 1,
              uitleg: 'Matteo bedacht de foto niet, maar hij helpt hem verspreiden. Zo maakt hij het pesten groter. Doorsturen is meedoen.'
            },
            gesprek: [
              'Waarom sturen mensen zoiets door, denk je?',
              'Wat kon Sofia doen in plaats van een duimpje te geven?'
            ]
          },
          {
            type: 'chat',
            doel: 'tik',
            titel: 'Zoek de verdedigers',
            intro: 'De volgende ochtend gaat het gesprek verder.',
            app: { naam: 'Babbelbox', groep: 'Klas 6A 📚', icoon: '💬' },
            berichten: [
              { scheiding: 'Donderdag' },
              { van: 'Rayan', tijd: '07:50', tekst: 'Iedereen heeft de foto van Ilias al gezien 😂', waarom: 'Rayan blijft pesten. Hij is de dader.' },
              { van: 'Aya', tijd: '07:52', tekst: 'Rayan, dit is niet grappig. Haal die foto weg.', juist: true, waarom: 'Aya zegt duidelijk stop. Zo komt ze op voor Ilias.' },
              { van: 'Matteo', tijd: '07:53', tekst: '😂😂', lees: 'Matteo stuurt twee lachende emoji’s.', waarom: 'Matteo lacht mee. Hij is een meeloper.' },
              { van: 'Finn', tijd: '07:55', tekst: 'Ilias, gaat het? Ik ga mee naar meester Bart als je wil.', juist: true, waarom: 'Finn steunt Ilias en helpt hem hulp te zoeken.' },
              { van: 'Sofia', tijd: '07:56', tekst: 'Ik heb mijn duimpje weggehaald. Sorry Ilias.', juist: true, waarom: 'Sofia was eerst een meeloper. Nu kiest ze de kant van Ilias. Een rol kan veranderen!' },
              { van: 'Ines', tijd: '07:58', tekst: 'Wat is er gebeurd? Ik was er gisteren niet.', waarom: 'Ines weet nog niet wat er gebeurde. Ze kiest nog geen kant.' }
            ],
            vraag: 'Tik op elk bericht van een verdediger.',
            uitleg: 'Je vond alle verdedigers. Aya zegt stop, Finn zoekt hulp en Sofia verandert van meeloper in verdediger. Iedereen kan verdediger worden.',
            stem: {
              vraag: 'Sofia haalt haar duimpje weg en zegt sorry. Wat laat dat zien?',
              opties: ['Je rol kan veranderen', 'Sofia is nu de dader', 'Sorry zeggen helpt niets'],
              juist: 0,
              uitleg: 'Sofia was een meeloper. Nu kiest ze voor Ilias. Iedereen kan op elk moment verdediger worden.'
            },
            gesprek: [
              'Welke verdediger vind jij het moedigst? Waarom?',
              'Hoe ben je verdediger als je zelf bang bent om iets te zeggen in de groep?'
            ],
            tip: 'Benadruk dat hulp halen bij een volwassene ook verdedigen is. Een leerling hoeft niet alleen in te grijpen.'
          },
          {
            type: 'veeg',
            titel: 'Plagen of pesten?',
            opdracht: 'Lees elk kenmerk. Hoort het bij plagen of bij cyberpesten?',
            categorieen: [
              { id: 'plagen', naam: 'Plagen', icoon: '😜', tekst: 'Samen en voor de lol' },
              { id: 'pesten', naam: 'Cyberpesten', icoon: '😢', tekst: 'Steeds opnieuw kwetsen' }
            ],
            kaartjes: [
              { tekst: 'Het gebeurt één keer of af en toe.', categorie: 'plagen', hint: 'Pesten gebeurt steeds opnieuw. Dit gebeurt maar af en toe.' },
              { tekst: 'Iemand zegt stop en het stopt meteen.', categorie: 'plagen', hint: 'Bij pesten gaat het door, ook na stop.' },
              { tekst: 'Allebei lachen ze en zeggen ze iets terug.', categorie: 'plagen', hint: 'Hier zijn ze aan elkaar gewaagd.' },
              { tekst: 'Jullie zijn vrienden en aan elkaar gewaagd.', categorie: 'plagen', hint: 'Bij pesten staat het slachtoffer alleen.' },
              { tekst: 'Het gebeurt steeds opnieuw.', categorie: 'pesten', hint: 'Plagen gebeurt af en toe. Dit gaat maar door.' },
              { tekst: 'Eén kind staat alleen tegenover een groep.', categorie: 'pesten', hint: 'Bij plagen zijn jullie aan elkaar gewaagd.' },
              { tekst: 'Berichten of foto’s gaan rond in andere groepen.', categorie: 'pesten', hint: 'Doorsturen maakt het groter en kwetst meer.' },
              { tekst: 'Het doel is iemand uitlachen of pijn doen.', categorie: 'pesten', hint: 'Plagen is voor de lol, samen. Dit is om te kwetsen.' }
            ],
            uitleg: 'Goed gezien! Plagen is samen, voor de lol, en het stopt bij stop. Cyberpesten gaat door en kwetst.',
            stem: {
              vraag: 'Welk kenmerk hoort altijd bij cyberpesten?',
              opties: ['Iedereen lacht mee', 'Het gebeurt steeds opnieuw en kwetst', 'Het stopt als iemand stop zegt'],
              juist: 1,
              uitleg: 'Cyberpesten gebeurt steeds opnieuw en kwetst. Het slachtoffer staat alleen.'
            },
            gesprek: [
              'Geef zelf een voorbeeld van plagen dat goed afloopt.',
              'Wat doe je als je merkt dat jouw plagen niet meer leuk is voor de ander?'
            ]
          }
        ],

        uitdaging: {
          type: 'chat',
          titel: 'Van plagen naar pesten',
          app: { naam: 'Babbelbox', groep: 'Klas 6A 📚', icoon: '💬' },
          berichten: [
            { scheiding: 'Twee weken geleden' },
            { van: 'Bilal', tijd: '12:10', tekst: 'Senne, kabouter! Kan jij wel aan de kapstok? 😜' },
            { van: 'Senne', tijd: '12:11', tekst: 'Haha, kleine mensen, grote ideeën 😎' },
            { scheiding: 'Vorige week' },
            { van: 'Bilal', tijd: '16:20', tekst: 'Kabouter Senne past in de boekentas van de juf 😂' },
            { van: 'Lena', tijd: '16:21', tekst: '😂😂 kabouter!' },
            { scheiding: 'Vandaag' },
            { van: 'Senne', tijd: '08:05', tekst: 'Kunnen jullie stoppen met dat kabouter? Ik vind het niet meer grappig.' },
            { van: 'Bilal', tijd: '08:06', tekst: 'Haha, de kabouter is boos 😂' },
            { van: 'Lena', tijd: '08:06', tekst: 'Kabouter, kabouter 🍄😂' },
            { van: 'Bilal', tijd: '08:07', tekst: 'Nieuwe groepsnaam: Klas 6A en de kabouter 😂' }
          ],
          vraag: 'Wat is dit nu geworden?',
          opties: ['Nog altijd een grap', 'Gewoon plagen', 'Cyberpesten'],
          juist: 2,
          hints: ['Lees het bericht van Senne van vandaag.', 'In het begin leek het plagen. Kijk wat er gebeurt nadat Senne stop zegt.', null],
          uitleg: 'In het begin leek het plagen. Senne lachte mee en zei iets terug. Maar het gebeurt steeds opnieuw, er doen meer mensen mee en Senne zegt duidelijk stop. Toch gaan ze door. Zo wordt plagen cyberpesten.',
          gesprek: [
            'Op welk moment werd het pesten, denk je?',
            'Wat moest de groep doen toen Senne stop zei?'
          ]
        }
      }
    }
  },

  /* ================================================================== */
  /* MISSIE 2: JOUW STAPPENPLAN                                          */
  /* ================================================================== */
  {
    nummer: 2,
    id: 'jouw-stappenplan',
    titel: 'Jouw stappenplan',
    icoon: '🧭',
    kleur: '#5CFFB0',
    omschrijving: 'Wat doe je bij cyberpesten? Kies slim en bouw je eigen stappenplan.',
    badge: { naam: 'Stappenplanner', icoon: '🧭' },
    kernzin: 'Schrijf niet terug, maak een screenshot, blokkeer, meld en vertel het aan een volwassene.',
    leerkracht: {
      doel: 'De vijf stappen bij cyberpesten kennen en toepassen: niet terugschrijven, screenshot maken, blokkeren, melden en een volwassene inlichten.',
      duur: '50 minuten',
      spelvormen: ['Keuzeverhaal', 'Veegkaarten', 'Chatlezer', 'Klikspeurder']
    },
    briefing: {
      junior: [
        'Hallo agent! Fijn dat je er weer bent.',
        'Soms krijg je online gemene berichten.',
        'Dat is nooit jouw schuld.',
        'Gelukkig bestaat er een stappenplan.',
        'Jouw missie: ontdek de vijf stappen en kies slim.'
      ],
      senior: [
        'Welkom terug, agent.',
        'Cyberpesten overkomt veel kinderen. Het is nooit de schuld van wie gepest wordt.',
        'Wie weet wat te doen, staat sterker. Daarom krijg je vandaag een stappenplan met vijf stappen.',
        'Jouw missie: maak keuzes in situaties uit het dagelijkse leven en ontdek welke stappen helpen.'
      ]
    },
    niveaus: {

      /* ---------------------------- JUNIOR ---------------------------- */
      junior: {
        opdrachten: [
          {
            type: 'kaart',
            titel: 'Speurderskaart: het stappenplan',
            intro: 'Vijf stappen helpen je bij cyberpesten.',
            items: [
              { icoon: '🛑', naam: 'Niet terugschrijven', tekst: 'Reageer niet. Terugschelden maakt het erger.' },
              { icoon: '📸', naam: 'Screenshot maken', tekst: 'Bewaar wat er gebeurde. Zo kan je het later tonen.' },
              { icoon: '🚫', naam: 'Blokkeren', tekst: 'Blokkeer wie pest. Dan kan die je niet meer bereiken.' },
              { icoon: '🚩', naam: 'Melden', tekst: 'Meld het in de app met de meldknop.' },
              { icoon: '🗣️', naam: 'Vertel het', tekst: 'Vertel het aan een volwassene die je vertrouwt.' }
            ]
          },
          {
            type: 'verhaal',
            titel: 'Gemene berichten in de game',
            intro: 'Jij speelt het spel Blokkenrijk. Kies wat jij doet.',
            doelenTitel: 'Jouw stappenplan',
            doelen: [
              { id: 'stop', icoon: '🛑', tekst: 'Niet terugschrijven' },
              { id: 'screenshot', icoon: '📸', tekst: 'Screenshot maken' },
              { id: 'blokkeer', icoon: '🚫', tekst: 'Blokkeren' },
              { id: 'meld', icoon: '🚩', tekst: 'Melden' },
              { id: 'vertel', icoon: '🗣️', tekst: 'Vertel het aan een volwassene' }
            ],
            start: 's1',
            scenes: {
              s1: {
                beeld: '🎮',
                tekst: ['Je speelt Blokkenrijk met je klas.', 'Plots schrijft Speler_X: “Jij bent de slechtste speler ooit!”', 'Er komen nog meer gemene berichten.'],
                vraag: 'Wat doe je eerst?',
                keuzes: [
                  { tekst: 'Ik schrijf iets gemeens terug.', naar: 's1b' },
                  { tekst: 'Ik schrijf niet terug.', naar: 's2', doel: 'stop' },
                  { tekst: 'Ik wis meteen alle berichten.', naar: 's1c' }
                ]
              },
              s1b: { soort: 'bijna', beeld: '🔥', tekst: ['Speler_X lacht en schrijft nog gemenere dingen.', 'Terugschrijven maakt het erger.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 's1' }] },
              s1c: { soort: 'bijna', beeld: '🗑️', tekst: ['De berichten zijn weg.', 'Nu kan je niet meer tonen wat er gebeurde.', 'Wacht met wissen tot je een screenshot hebt.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 's1' }] },
              s2: {
                soort: 'goed', beeld: '🛑',
                tekst: ['Slim! Je reageert niet.', 'Speler_X stuurt toch nog een bericht.'],
                vraag: 'Wat doe je nu?',
                keuzes: [
                  { tekst: 'Ik maak een screenshot van de berichten.', naar: 's3', doel: 'screenshot' },
                  { tekst: 'Ik doe alsof er niets gebeurt.', naar: 's2b' }
                ]
              },
              s2b: { soort: 'bijna', beeld: '😔', tekst: ['Je voelt je niet goed.', 'Het pesten stopt niet vanzelf.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 's2' }] },
              s3: {
                soort: 'goed', beeld: '📸',
                tekst: ['Klik! Je screenshot is bewaard.', 'Je wil Speler_X niet meer horen.'],
                vraag: 'Wat doe je?',
                keuzes: [
                  { tekst: 'Ik blokkeer Speler_X.', naar: 's4', doel: 'blokkeer' },
                  { tekst: 'Ik stuur de screenshot naar de hele klas.', naar: 's3b' }
                ]
              },
              s3b: { soort: 'bijna', beeld: '📢', tekst: ['Nu ziet iedereen de gemene berichten.', 'Dat maakt het groter, niet kleiner.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 's3' }] },
              s4: {
                soort: 'goed', beeld: '🚫',
                tekst: ['Speler_X is geblokkeerd.', 'Er komen geen berichten meer.', 'Maar Speler_X kan ook andere kinderen pesten.'],
                vraag: 'Wat doe je nog?',
                keuzes: [
                  { tekst: 'Ik meld Speler_X met de meldknop in de game.', naar: 's5', doel: 'meld' },
                  { tekst: 'Niets, het is opgelost.', naar: 's4b' }
                ]
              },
              s4b: { soort: 'bijna', beeld: '🤔', tekst: ['Voor jou is het even stil.', 'Maar andere kinderen krijgen nu de gemene berichten.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 's4' }] },
              s5: {
                soort: 'goed', beeld: '🚩',
                tekst: ['De makers van de game krijgen je melding.', 'Je hebt al vier stappen gezet!'],
                vraag: 'Welke stap ontbreekt nog?',
                keuzes: [
                  { tekst: 'Ik vertel het aan mama, papa of de juf.', naar: 'einde', doel: 'vertel' },
                  { tekst: 'Ik hou het geheim.', naar: 's5b' }
                ]
              },
              s5b: { soort: 'bijna', beeld: '🤐', tekst: ['Een geheim kan zwaar wegen.', 'Een volwassene kan je helpen en troosten.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 's5' }] },
              einde: { einde: true, beeld: '🌈', tekst: ['Je vertelt het aan mama.', 'Ze is blij dat je het zegt. Samen bekijken jullie de screenshot.', 'Je voelt je opgelucht.'] }
            },
            uitleg: 'Super! Je volgde alle vijf de stappen. Niet terugschrijven, screenshot, blokkeren, melden en vertellen.',
            stem: {
              vraag: 'Speler_X stuurt je een gemeen bericht. Wat doe je eerst?',
              opties: ['Iets gemeens terugschrijven', 'Niet terugschrijven en een screenshot maken', 'Alles meteen wissen'],
              juist: 1,
              uitleg: 'Eerst niet reageren en bewaren wat er gebeurde. Daarna blokkeren, melden en vertellen.'
            },
            gesprek: [
              'Welke stap vind jij het moeilijkst? Waarom?',
              'Aan welke volwassene zou jij het vertellen?'
            ]
          },
          {
            type: 'veeg',
            titel: 'Slim of niet slim?',
            opdracht: 'Wat doe je bij cyberpesten? Kies: slim of niet slim.',
            categorieen: [
              { id: 'slim', naam: 'Slim', icoon: '👍', tekst: 'Dit helpt' },
              { id: 'niet', naam: 'Niet slim', icoon: '👎', tekst: 'Dit maakt het erger' }
            ],
            kaartjes: [
              { icoon: '📸', tekst: 'Een screenshot maken.', categorie: 'slim', hint: 'Zo bewaar je wat er gebeurde.' },
              { icoon: '🚫', tekst: 'Wie pest blokkeren.', categorie: 'slim', hint: 'Blokkeren houdt de pester weg.' },
              { icoon: '🗣️', tekst: 'Het aan de juf vertellen.', categorie: 'slim', hint: 'Een volwassene kan je helpen.' },
              { icoon: '🚩', tekst: 'Melden met de meldknop.', categorie: 'slim', hint: 'Melden helpt ook andere kinderen.' },
              { icoon: '😡', tekst: 'Terugschelden.', categorie: 'niet', hint: 'Terugschelden maakt de ruzie groter.' },
              { icoon: '📢', tekst: 'De gemene berichten doorsturen.', categorie: 'niet', hint: 'Dan zien nog meer mensen het.' }
            ],
            uitleg: 'Goed gesorteerd! Slimme stappen helpen je. Terugschelden en doorsturen maken het erger.',
            stem: {
              vraag: 'Je bent boos en wil terugschelden. Wat is slim?',
              opties: ['Toch terugschelden', 'Even stoppen en het aan een volwassene vertellen', 'Het bericht naar je vrienden sturen'],
              juist: 1,
              uitleg: 'Boos zijn is normaal. Even stoppen en hulp vragen werkt beter.'
            },
            gesprek: [
              'Wat kan je doen als je heel boos bent?',
              'Waarom is doorsturen geen goed idee?'
            ]
          },
          {
            type: 'chat',
            titel: 'Amira vraagt raad',
            app: { naam: 'Babbelbox', groep: 'Amira', icoon: '💬' },
            berichten: [
              { van: 'Amira', tijd: '18:10', tekst: 'Hé, mag ik je iets vragen? 😟' },
              { van: 'Jij', tijd: '18:11', tekst: 'Tuurlijk!' },
              { van: 'Amira', tijd: '18:12', tekst: 'Iemand stuurt me elke dag gemene berichten.' },
              { van: 'Amira', tijd: '18:12', tekst: 'Ik weet niet wat ik moet doen.' }
            ],
            vraag: 'Wat zeg jij tegen Amira?',
            opties: ['Schrijf iets gemeens terug!', 'Maak een screenshot en vertel het aan een volwassene.', 'Zeg het tegen niemand.'],
            juist: 1,
            hints: ['Terugschrijven maakt het erger. Denk aan het stappenplan.', null, 'Een geheim helpt Amira niet. Wie kan haar helpen?'],
            uitleg: 'Goed geholpen! Je geeft Amira het stappenplan. Zo ben jij een verdediger.',
            gesprek: [
              'Hoe kan je een vriend helpen die gepest wordt?',
              'Wat zeg je om iemand te troosten?'
            ]
          },
          {
            type: 'verhaal',
            titel: 'Je ziet het gebeuren',
            intro: 'Nu wordt iemand anders gepest. Wat doe jij?',
            doelenTitel: 'Zo help jij',
            doelen: [
              { id: 'niet-mee', icoon: '🙅', tekst: 'Doe niet mee' },
              { id: 'steun', icoon: '💛', tekst: 'Steun Noah' },
              { id: 'vertel', icoon: '🗣️', tekst: 'Vertel het aan een volwassene' }
            ],
            start: 'v1',
            scenes: {
              v1: {
                beeld: '📱',
                tekst: ['In de klasgroep lachen kinderen met Noah.', 'Iemand stuurt een gemene sticker over hem.'],
                vraag: 'Wat doe je?',
                keuzes: [
                  { tekst: 'Ik stuur ook een lachende emoji.', naar: 'v1b' },
                  { tekst: 'Ik doe niet mee.', naar: 'v2', doel: 'niet-mee' }
                ]
              },
              v1b: { soort: 'bijna', beeld: '😂', tekst: ['Nu lacht er nog iemand mee.', 'Noah voelt zich nog slechter.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'v1' }] },
              v2: {
                soort: 'goed', beeld: '🙅',
                tekst: ['Goed zo, je doet niet mee.', 'Noah zegt niets meer in de groep.'],
                vraag: 'Hoe help je Noah?',
                keuzes: [
                  { tekst: 'Ik stuur Noah een lief berichtje.', naar: 'v3', doel: 'steun' },
                  { tekst: 'Ik zeg niets. Het is mijn zaak niet.', naar: 'v2b' }
                ]
              },
              v2b: { soort: 'bijna', beeld: '😶', tekst: ['Noah denkt dat niemand om hem geeft.', 'Een klein berichtje doet veel.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'v2' }] },
              v3: {
                soort: 'goed', beeld: '💛',
                tekst: ['Je schrijft: “Gaat het? Ik vind dat niet oké.”', 'Noah stuurt een duimpje terug.'],
                vraag: 'Wat doe je nog?',
                keuzes: [
                  { tekst: 'Ik vertel het aan de meester.', naar: 'einde', doel: 'vertel' },
                  { tekst: 'Ik scheld de pester uit in de groep.', naar: 'v3b' }
                ]
              },
              v3b: { soort: 'bijna', beeld: '🔥', tekst: ['Er komt ruzie in de groep.', 'Iedereen roept. Noah wordt er niet beter van.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'v3' }] },
              einde: { einde: true, beeld: '🤝', tekst: ['De meester praat met de klas.', 'Het pesten stopt. Noah lacht weer.'] }
            },
            uitleg: 'Jij was een verdediger. Je deed niet mee, steunde Noah en haalde hulp.',
            stem: {
              vraag: 'Wat doet een verdediger niet?',
              opties: ['Iemand steunen', 'Meelachen met de pester', 'Hulp halen bij een volwassene'],
              juist: 1,
              uitleg: 'Meelachen maakt het pesten groter. Een verdediger steunt en haalt hulp.'
            },
            gesprek: [
              'Hoe voelt Noah zich na jouw berichtje?',
              'Waarom is hulp halen geen klikken?'
            ]
          }
        ]
      },

      /* ---------------------------- SENIOR ---------------------------- */
      senior: {
        opdrachten: [
          {
            type: 'kaart',
            titel: 'Speurderskaart: het stappenplan',
            intro: 'Deze vijf stappen helpen bij elke vorm van cyberpesten. De volgorde helpt je om rustig te blijven.',
            items: [
              { icoon: '🛑', naam: 'Niet terugschrijven', tekst: 'Reageer niet op de pester. Terugschrijven geeft de pester net wat die wil en maakt het groter.' },
              { icoon: '📸', naam: 'Screenshot maken', tekst: 'Bewaar berichten, namen en datums. Zo toon je later precies wat er gebeurde.' },
              { icoon: '🚫', naam: 'Blokkeren', tekst: 'Blokkeer het account. Dan kan die persoon je niet meer bereiken.' },
              { icoon: '🚩', naam: 'Melden', tekst: 'Meld het bericht of het account in de app. De makers kunnen het verwijderen.' },
              { icoon: '🗣️', naam: 'Vertel het', tekst: 'Vertel het aan een volwassene die je vertrouwt. Je staat er niet alleen voor.' }
            ]
          },
          {
            type: 'verhaal',
            titel: 'Het nepaccount',
            intro: 'Iemand maakte een account met jouw naam. Kies wat jij doet.',
            doelenTitel: 'Jouw stappenplan',
            doelen: [
              { id: 'stop', icoon: '🛑', tekst: 'Niet terugschrijven' },
              { id: 'screenshot', icoon: '📸', tekst: 'Screenshot maken' },
              { id: 'blokkeer', icoon: '🚫', tekst: 'Blokkeren' },
              { id: 'meld', icoon: '🚩', tekst: 'Melden' },
              { id: 'vertel', icoon: '🗣️', tekst: 'Vertel het aan een volwassene' }
            ],
            start: 'n1',
            scenes: {
              n1: {
                beeld: '🕵️',
                tekst: ['Je klasgenoot Lena stuurt je een bericht: “Ben jij dit?”', 'Op Kiekje staat een account met jouw naam en jouw foto.', 'Het account plaatst gemene grappen over kinderen uit je klas.'],
                vraag: 'Wat doe je eerst?',
                keuzes: [
                  { tekst: 'Ik reageer onder elke post: “Dit ben ik niet, jullie zijn dom!”', naar: 'n1b' },
                  { tekst: 'Ik reageer niet en hou mijn hoofd koel.', naar: 'n2', doel: 'stop' },
                  { tekst: 'Ik maak zelf een nepaccount van de dader.', naar: 'n1c' }
                ]
              },
              n1b: { soort: 'bijna', beeld: '🔥', tekst: ['Je reactie zorgt voor nog meer commentaar.', 'Sommigen denken nu dat jij boos en gemeen bent.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'n1' }] },
              n1c: { soort: 'bijna', beeld: '🎭', tekst: ['Nu doe jij hetzelfde als de dader.', 'Je weet niet eens zeker wie het was. Zo raakt een onschuldige gekwetst.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'n1' }] },
              n2: {
                soort: 'goed', beeld: '🧊',
                tekst: ['Je reageert niet. Goed zo.', 'Je wil wel kunnen tonen wat er gebeurt.'],
                vraag: 'Wat doe je nu?',
                keuzes: [
                  { tekst: 'Ik maak screenshots van het profiel en de posts, met de datum.', naar: 'n3', doel: 'screenshot' },
                  { tekst: 'Ik vraag Lena om alles te wissen.', naar: 'n2b' }
                ]
              },
              n2b: { soort: 'bijna', beeld: '🤷', tekst: ['Lena kan niets wissen. Het is niet haar account.', 'En jij hebt geen screenshots om te tonen wat er gebeurde.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'n2' }] },
              n3: {
                soort: 'goed', beeld: '📸',
                tekst: ['Je hebt vijf screenshots met de datum en de naam van het account.', 'Het nepaccount volgt jou nu ook en stuurt je berichtjes.'],
                vraag: 'Wat doe je?',
                keuzes: [
                  { tekst: 'Ik blokkeer het nepaccount.', naar: 'n4', doel: 'blokkeer' },
                  { tekst: 'Ik vraag het nepaccount om te stoppen.', naar: 'n3b' }
                ]
              },
              n3b: { soort: 'bijna', beeld: '💬', tekst: ['Het account lacht je uit: “Haha, wie ben jij?”', 'Met de dader praten werkt zelden.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'n3' }] },
              n4: {
                soort: 'goed', beeld: '🚫',
                tekst: ['Het account kan je geen berichten meer sturen.', 'Maar het staat nog online en iedereen ziet het.'],
                vraag: 'Hoe krijg je het account weg?',
                keuzes: [
                  { tekst: 'Ik meld het account bij Kiekje als nepaccount.', naar: 'n5', doel: 'meld' },
                  { tekst: 'Ik wacht tot de dader het zelf verwijdert.', naar: 'n4b' }
                ]
              },
              n4b: { soort: 'bijna', beeld: '⏳', tekst: ['Een week later staat het account er nog.', 'Er staan nu nog meer gemene posts op.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'n4' }] },
              n5: {
                soort: 'goed', beeld: '🚩',
                tekst: ['Je melding is verstuurd.', 'Toch blijft het door je hoofd spoken. Je slaapt slecht.'],
                vraag: 'Wat doe je?',
                keuzes: [
                  { tekst: 'Ik vertel het aan mijn ouders en toon de screenshots.', naar: 'einde', doel: 'vertel' },
                  { tekst: 'Ik los het alleen op. Ik ben al groot.', naar: 'n5b' }
                ]
              },
              n5b: { soort: 'bijna', beeld: '🎒', tekst: ['Je draagt alles alleen. Dat is zwaar.', 'Hulp vragen is geen teken van zwakte. Het is slim.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'n5' }] },
              einde: { einde: true, beeld: '🌈', tekst: ['Je ouders luisteren en helpen je. Samen melden jullie het ook op school.', 'Twee dagen later is het nepaccount verwijderd.', 'Je voelt je opgelucht en sterk.'] }
            },
            uitleg: 'Sterk gespeeld! Je volgde alle vijf de stappen: niet reageren, screenshots maken, blokkeren, melden en een volwassene inlichten.',
            stem: {
              vraag: 'Waarom maak je screenshots met de datum erbij?',
              opties: ['Om ze in de klasgroep te zetten', 'Om later precies te tonen wat er gebeurde', 'Om de dader bang te maken'],
              juist: 1,
              uitleg: 'Met screenshots toon je aan een volwassene of aan de app wat er gebeurde. Deel ze niet rond.'
            },
            gesprek: [
              'Waarom is zelf een nepaccount maken geen goede wraak?',
              'Welke volwassenen kan jij in vertrouwen nemen?'
            ]
          },
          {
            type: 'veeg',
            titel: 'Slim of niet slim?',
            opdracht: 'Wat helpt bij cyberpesten en wat niet? Kies bij elke kaart.',
            categorieen: [
              { id: 'slim', naam: 'Slim', icoon: '👍', tekst: 'Dit beschermt je' },
              { id: 'niet', naam: 'Niet slim', icoon: '👎', tekst: 'Dit maakt het moeilijker' }
            ],
            kaartjes: [
              { icoon: '📸', tekst: 'Een screenshot maken met de datum erbij.', categorie: 'slim', hint: 'Zo toon je later precies wat er gebeurde.' },
              { icoon: '🚫', tekst: 'Het account blokkeren.', categorie: 'slim', hint: 'Blokkeren houdt de pester op afstand.' },
              { icoon: '🚩', tekst: 'Het bericht melden in de app.', categorie: 'slim', hint: 'De makers van de app kunnen het verwijderen.' },
              { icoon: '🗣️', tekst: 'Praten met een ouder, een leerkracht of de zorgjuf.', categorie: 'slim', hint: 'Een volwassene helpt je verder.' },
              { icoon: '🔒', tekst: 'Je account even op privé zetten.', categorie: 'slim', hint: 'Dan zien minder mensen je posts.' },
              { icoon: '😡', tekst: 'Terugschelden in de groepschat.', categorie: 'niet', hint: 'Terugschelden maakt de ruzie groter.' },
              { icoon: '📢', tekst: 'De gemene berichten doorsturen naar anderen.', categorie: 'niet', hint: 'Doorsturen verspreidt het pesten.' },
              { icoon: '🗑️', tekst: 'Alles wissen voor je een screenshot hebt.', categorie: 'niet', hint: 'Dan kan je niet meer tonen wat er gebeurde.' }
            ],
            uitleg: 'Goed gesorteerd! Slimme stappen beschermen je. Terugschelden, doorsturen en meteen wissen maken het moeilijker om hulp te krijgen.',
            stem: {
              vraag: 'Waarom wis je gemene berichten niet meteen?',
              opties: ['Omdat je ze later nog wil lezen', 'Omdat je eerst een screenshot nodig hebt', 'Omdat wissen verboden is'],
              juist: 1,
              uitleg: 'Eerst bewaren, dan blokkeren en melden. Zo kan een volwassene je beter helpen.'
            },
            gesprek: [
              'Wie is de zorgjuf of de vertrouwenspersoon op onze school?',
              'Waarom helpt het om je account op privé te zetten?'
            ]
          },
          {
            type: 'chat',
            titel: 'De groep wil wraak',
            app: { naam: 'Babbelbox', groep: 'Klas 6B 🚀', icoon: '💬' },
            berichten: [
              { van: 'Bilal', tijd: '19:30', tekst: 'Heb je gezien wat Jonas over jou schreef? 😮' },
              { van: 'Aya', tijd: '19:31', tekst: 'Laat je niet doen! Schrijf iets nog gemeners terug 😤' },
              { van: 'Bilal', tijd: '19:31', tekst: 'Ja! Wij helpen je wel 😈' },
              { van: 'Aya', tijd: '19:34', tekst: 'Kom op, durf jij niet? 😏' }
            ],
            vraag: 'De groep wil dat je terugscheldt. Wat doe je?',
            opties: ['Ik schrijf iets gemeens terug, anders lachen ze mij uit', 'Ik reageer niet, maak een screenshot en praat erover met een volwassene', 'Ik maak een nieuwe groep om Jonas uit te lachen'],
            juist: 1,
            hints: ['Terugschelden maakt het groter. Je hoeft niet te doen wat de groep wil.', null, 'Een nieuwe groep tegen Jonas is ook pesten.'],
            uitleg: 'Sterk! Nee zeggen tegen groepsdruk is moedig. Je volgt je stappenplan en blijft jezelf.',
            gesprek: [
              'Waarom is nee zeggen tegen de groep zo moeilijk?',
              'Wat kan je zeggen om rustig nee te zeggen?'
            ]
          },
          {
            type: 'verhaal',
            titel: 'Je ziet het gebeuren',
            intro: 'Deze keer word jij niet gepest. Maar je ziet het wel gebeuren.',
            doelenTitel: 'Zo ben jij verdediger',
            doelen: [
              { id: 'niet-mee', icoon: '🙅', tekst: 'Doe niet mee' },
              { id: 'steun', icoon: '💛', tekst: 'Steun het slachtoffer' },
              { id: 'screenshot', icoon: '📸', tekst: 'Bewaar wat er gebeurt' },
              { id: 'vertel', icoon: '🗣️', tekst: 'Haal hulp bij een volwassene' }
            ],
            start: 'b1',
            scenes: {
              b1: {
                beeld: '📊',
                tekst: ['In de groepschat van de klas verschijnt een poll: “Wie is de saaiste van de klas?”', 'Bij Elif staan de meeste stemmen.', 'Iedereen stemt mee. Ook je beste vriend.'],
                vraag: 'Wat doe jij?',
                keuzes: [
                  { tekst: 'Ik stem ook, anders val ik op.', naar: 'b1b' },
                  { tekst: 'Ik stem niet en doe niet mee.', naar: 'b2', doel: 'niet-mee' }
                ]
              },
              b1b: { soort: 'bijna', beeld: '📈', tekst: ['Elif krijgt nog een stem. Ze ziet jouw naam bij de stemmers.', 'Meedoen maakt het pesten groter, ook als je het niet zo bedoelt.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'b1' }] },
              b2: {
                soort: 'goed', beeld: '🙅',
                tekst: ['Jij stemt niet. Dat is al een sterke keuze.', 'Elif verlaat de groepschat.'],
                vraag: 'Wat doe je nu?',
                keuzes: [
                  { tekst: 'Ik stuur Elif een privéberichtje: “Ik vond die poll gemeen. Gaat het?”', naar: 'b3', doel: 'steun' },
                  { tekst: 'Elif is weg, dus het probleem is opgelost.', naar: 'b2b' }
                ]
              },
              b2b: { soort: 'bijna', beeld: '🌧️', tekst: ['Elif zit thuis alleen met haar verdriet.', 'Ze denkt dat de hele klas tegen haar is.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'b2' }] },
              b3: {
                soort: 'goed', beeld: '💛',
                tekst: ['Elif antwoordt: “Dank je. Ik dacht dat iedereen me saai vond.”', 'De poll staat nog in de groep.'],
                vraag: 'Wat doe je met de poll?',
                keuzes: [
                  { tekst: 'Ik maak een screenshot van de poll.', naar: 'b4', doel: 'screenshot' },
                  { tekst: 'Ik deel de poll in een andere groep om te tonen hoe erg het is.', naar: 'b3b' }
                ]
              },
              b3b: { soort: 'bijna', beeld: '📢', tekst: ['Nu zien nog meer kinderen de poll.', 'Doorsturen maakt het groter, ook met goede bedoelingen.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'b3' }] },
              b4: {
                soort: 'goed', beeld: '📸',
                tekst: ['Je hebt een screenshot met de datum.', 'Je twijfelt. Ben je een klikspaan als je het vertelt?'],
                vraag: 'Wat doe je?',
                keuzes: [
                  { tekst: 'Ik vertel het aan de juf en toon de screenshot.', naar: 'einde', doel: 'vertel' },
                  { tekst: 'Ik zwijg. Niemand houdt van een klikspaan.', naar: 'b4b' }
                ]
              },
              b4b: { soort: 'bijna', beeld: '🤐', tekst: ['De poll blijft staan. Er komen nieuwe stemmen bij.', 'Klikken brengt iemand in de problemen. Hulp halen helpt iemand eruit.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'b4' }] },
              einde: { einde: true, beeld: '🤝', tekst: ['De juf praat met de klas over de poll. De poll verdwijnt.', 'Elif zit de volgende dag naast jou op de speelplaats.', 'Jij maakte het verschil.'] }
            },
            uitleg: 'Jij was een sterke verdediger. Je deed niet mee, steunde Elif, bewaarde wat er gebeurde en haalde hulp.',
            stem: {
              vraag: 'Wat is het verschil tussen klikken en hulp halen?',
              opties: ['Er is geen verschil', 'Klikken brengt iemand in de problemen, hulp halen helpt iemand eruit', 'Hulp halen doe je alleen als je zelf gepest wordt'],
              juist: 1,
              uitleg: 'Hulp halen beschermt iemand. Dat is moedig en nooit fout.'
            },
            gesprek: [
              'Waarom stemmen kinderen mee met zo een poll?',
              'Hoe zou jij je voelen als Elif?'
            ]
          },
          {
            type: 'klik',
            titel: 'De juiste knoppen',
            weergave: 'menu',
            kader: {
              app: 'Babbelbox', titel: 'Chat met Gamer_99', icoon: '💬',
              bericht: { van: 'Gamer_99', tekst: 'Jij kan echt niets. Stop gewoon met spelen 😂' },
              menuTitel: 'Je houdt het bericht ingedrukt. Wat kies je?'
            },
            vraag: 'Tik op de knoppen die bij het stappenplan horen.',
            merk: { gevonden: 'slim', veilig: 'geen stap' },
            nietTitel: 'Dit hoort niet bij het stappenplan.',
            onderdelen: [
              { icoon: '📸', tekst: 'Screenshot maken', verdacht: true, waarom: 'Zo bewaar je wat er gebeurde.' },
              { icoon: '↩️', tekst: 'Antwoorden', verdacht: false, waarom: 'Niet terugschrijven. Reageren maakt het groter.' },
              { icoon: '🚫', tekst: 'Gamer_99 blokkeren', verdacht: true, waarom: 'Na het blokkeren stuurt Gamer_99 je niets meer.' },
              { icoon: '📤', tekst: 'Doorsturen', verdacht: false, waarom: 'Doorsturen laat nog meer mensen het bericht zien.' },
              { icoon: '🚩', tekst: 'Melden', verdacht: true, waarom: 'Met melden laat je de makers van de app weten wat er gebeurt.' },
              { icoon: '👍', tekst: 'Duimpje geven', verdacht: false, waarom: 'Met een duimpje lijkt het alsof je het goed vindt.' },
              { icoon: '🗑️', tekst: 'Meteen verwijderen', verdacht: false, waarom: 'Maak eerst een screenshot. Pas daarna wis je het.' }
            ],
            uitleg: 'Je koos de drie slimme knoppen: screenshot, blokkeren en melden. Vertel het daarna ook aan een volwassene.',
            stem: {
              vraag: 'Welke knop gebruik je beter niet bij een gemeen bericht?',
              opties: ['Melden', 'Doorsturen', 'Blokkeren'],
              juist: 1,
              uitleg: 'Doorsturen verspreidt het pesten verder.'
            },
            gesprek: [
              'Waar vind je de meldknop in een app?',
              'Wat gebeurt er nadat je iets meldt, denk je?'
            ]
          },
          {
            type: 'chat',
            titel: 'Nore durft het niet te zeggen',
            app: { naam: 'Babbelbox', groep: 'Nore', icoon: '💬' },
            berichten: [
              { van: 'Nore', tijd: '20:05', tekst: 'Ik krijg al weken gemene berichten 😞' },
              { van: 'Nore', tijd: '20:05', tekst: 'Maar ik durf het niet aan mijn ouders te zeggen.' },
              { van: 'Nore', tijd: '20:06', tekst: 'Straks pakken ze mijn gsm af.' },
              { van: 'Jij', tijd: '20:07', tekst: 'Oei, wat vervelend 😟' }
            ],
            vraag: 'Wat raad jij Nore aan?',
            opties: ['Zwijg maar, anders ben je je gsm kwijt', 'Vertel het toch aan een volwassene die je vertrouwt, zoals een ouder of de juf', 'Wacht tot het vanzelf stopt'],
            juist: 1,
            hints: ['Zwijgen lost het pesten niet op. Wie kan Nore wel helpen?', null, 'Pesten stopt zelden vanzelf. Kijk naar de laatste stap van het stappenplan.'],
            uitleg: 'Goede raad! Nore doet niets fout. Een volwassene wil vooral helpen. Is ze bang, dan kan ze ook Awel bellen.',
            gesprek: [
              'Waarom zijn kinderen soms bang om iets te vertellen?',
              'Wat kan een volwassene doen om je te helpen?'
            ],
            tip: 'Benoem dat een leerling nooit gestraft wordt omdat hij of zij gepest wordt. Verwijs naar de hulplijnen onderaan de missie.'
          }
        ],

        uitdaging: {
          type: 'chat',
          titel: 'Oeps, toch teruggeschreven',
          app: { naam: 'Babbelbox', groep: 'Klas 6B 🚀', icoon: '💬' },
          berichten: [
            { van: 'Jonas', tijd: '21:00', tekst: 'Jij bent de grootste loser van de klas 😂' },
            { van: 'Jij', tijd: '21:01', tekst: 'En jij bent een dikke nul!! 😡😡' },
            { van: 'Jonas', tijd: '21:02', tekst: 'Haha, ik zet dit in alle groepen 😈' }
          ],
          vraag: 'Je schreef in je boosheid toch terug. Wat doe je nu?',
          opties: ['Alles snel wissen zodat niemand het ziet', 'Stoppen met reageren, screenshots maken en eerlijk aan een volwassene vertellen wat er gebeurde', 'Blijven ruziën tot Jonas stopt'],
          juist: 1,
          hints: ['Wissen helpt niet: Jonas heeft je bericht al. En je verliest wat er gebeurde.', null, 'Ruziën maakt het alleen groter.'],
          uitleg: 'Iedereen maakt weleens een fout. Stop met reageren, bewaar wat er gebeurde en vertel eerlijk wat er gebeurde. Zo krijg je nog altijd hulp.',
          gesprek: [
            'Waarom is het goed om ook je eigen fout te vertellen?',
            'Hoe kalmeer je jezelf voor je iets typt?'
          ]
        }
      }
    }
  },

  /* ================================================================== */
  /* MISSIE 3: NEPBERICHT ONTMASKEREN                                    */
  /* Alle adressen eindigen op .vb: een verzonnen extensie die niet bestaat. */
  /* ================================================================== */
  {
    nummer: 3,
    id: 'nepbericht-ontmaskeren',
    titel: 'Nepbericht ontmaskeren',
    icoon: '🎣',
    kleur: '#FF7DB8',
    omschrijving: 'Te mooi om waar te zijn? Speur naar de signalen van nepberichten. Dit heet phishing.',
    badge: { naam: 'Nepberichtjager', icoon: '🎣' },
    kernzin: 'Klik niet op vreemde links en geef nooit je wachtwoord of code.',
    leerkracht: {
      doel: 'Phishing herkennen in sms, e-mail en chat aan vier signalen: een valse winactie, een vreemde link, een dringende toon en een vraag naar je wachtwoord of code.',
      duur: '50 minuten',
      spelvormen: ['Klikspeurder', 'Veegkaarten', 'Chatlezer']
    },
    briefing: {
      junior: [
        'Agent, er komen vreemde berichten binnen!',
        'Sommige berichten zijn nep.',
        'Ze willen je wachtwoord of je code stelen.',
        'Zo een nepbericht heet phishing. Je zegt: fisjing.',
        'Jouw missie: ontmasker de nepberichten.'
      ],
      senior: [
        'Agent, ons alarm gaat af. Er gaan nepberichten rond.',
        'Oplichters sturen sms’jes, mails en chatberichten die er echt uitzien. Ze willen je wachtwoord, een code of geld.',
        'Zo een nepbericht heet phishing. Het woord komt van het Engelse fishing: vissen. De oplichter gooit een hengel uit en hoopt dat jij toehapt.',
        'Wie de signalen kent, trapt er niet in.',
        'Jouw missie: speur naar de signalen en ontmasker elk phishingbericht.'
      ]
    },
    niveaus: {

      /* ---------------------------- JUNIOR ---------------------------- */
      junior: {
        opdrachten: [
          {
            type: 'kaart',
            titel: 'Speurderskaart: signalen van phishing',
            intro: 'Een nepbericht dat je wachtwoord wil stelen, heet phishing. Zie je een van deze signalen? Pas dan op.',
            items: [
              { icoon: '🎁', naam: 'Te mooi', tekst: 'Je wint zomaar iets gratis.' },
              { icoon: '🔗', naam: 'Vreemde link', tekst: 'Het adres van de link klopt niet.' },
              { icoon: '⏰', naam: 'Haast', tekst: 'Je moet het nu meteen doen.' },
              { icoon: '🔑', naam: 'Wachtwoord of code', tekst: 'Ze vragen je wachtwoord of een code.' }
            ]
          },
          {
            type: 'klik',
            titel: 'De gratis gsm',
            weergave: 'sms',
            kader: { titel: 'Onbekend nummer', icoon: '💬', tijd: 'Vandaag 15:42' },
            vraag: 'Tik op de signalen van een nepbericht.',
            onderdelen: [
              { soort: 'afzender', tekst: 'Onbekend nummer', verdacht: true, waarom: 'Je kent deze afzender niet.' },
              { soort: 'tekst', tekst: 'Hoera! 🎉 Je wint een gratis gsm!', verdacht: true, waarom: 'Je deed nergens aan mee. Dit is te mooi om waar te zijn.' },
              { soort: 'tekst', tekst: 'Klik binnen 1 uur, anders is je prijs weg!', verdacht: true, waarom: 'Haast is een trucje. Je moet klikken zonder na te denken.' },
              { soort: 'link', tekst: 'gratis-gsm-winnen.vb/prijs', verdacht: true, waarom: 'Een vreemde link. Klik er nooit op.' },
              { soort: 'tekst', tekst: 'Veel plezier ermee!', verdacht: false, waarom: 'Dit zinnetje is niet verdacht. Kijk naar de rest.' }
            ],
            uitleg: 'Goed gespeurd! Onbekende afzender, gratis prijs, haast en een vreemde link. Dit is phishing.',
            stem: {
              vraag: 'Je krijgt deze sms. Wat doe je?',
              opties: ['Snel op de link klikken', 'Niet klikken en het aan een volwassene tonen', 'De sms naar je vrienden sturen'],
              juist: 1,
              uitleg: 'Klik nooit op een vreemde link. Toon het aan een volwassene en wis het bericht.'
            },
            gesprek: [
              'Waarom willen oplichters dat je snel klikt?',
              'Kreeg jij al eens zo een bericht? Wat deed je?'
            ]
          },
          {
            type: 'veeg',
            titel: 'Veilig of nep?',
            opdracht: 'Lees elk bericht. Is het veilig of nep?',
            categorieen: [
              { id: 'veilig', naam: 'Veilig', icoon: '✅', tekst: 'Een gewoon bericht' },
              { id: 'nep', naam: 'Nep', icoon: '🎣', tekst: 'Pas op!' }
            ],
            kaartjes: [
              { icoon: '👩', tekst: 'Mama: Ik sta om 4 uur aan de schoolpoort.', categorie: 'veilig', hint: 'Mama vraagt niets geheims. Dit is gewoon.' },
              { icoon: '👴', tekst: 'Opa: Fijne verjaardag, schat!', categorie: 'veilig', hint: 'Een lieve wens is niet verdacht.' },
              { icoon: '🎁', tekst: 'Je wint 1000 munten! Klik hier.', categorie: 'nep', hint: 'Zomaar iets winnen? Dat is te mooi.' },
              { icoon: '🔑', tekst: 'Je account wordt gewist! Stuur nu je wachtwoord.', categorie: 'nep', hint: 'Niemand mag je wachtwoord vragen.' },
              { icoon: '⚽', tekst: 'Coach: De training is morgen om 2 uur.', categorie: 'veilig', hint: 'De coach vraagt niets. Dit is gewoon.' },
              { icoon: '⏰', tekst: 'Laatste kans!! Klik binnen 5 minuten!', categorie: 'nep', hint: 'Haast is een signaal van nep.' }
            ],
            uitleg: 'Goed gesorteerd! Phishingberichten beloven iets gratis, maken haast of vragen je wachtwoord.',
            stem: {
              vraag: 'Welk bericht is nep?',
              opties: ['Coach: De training is morgen om 2 uur.', 'Stuur nu je wachtwoord, anders wordt je account gewist!', 'Opa: Fijne verjaardag!'],
              juist: 1,
              uitleg: 'Wie je wachtwoord vraagt, is altijd verdacht.'
            },
            gesprek: [
              'Hoe weet je dat een bericht van mama komt?',
              'Wat doe je als je twijfelt?'
            ]
          },
          {
            type: 'klik',
            titel: 'Gratis munten in Blokkenrijk',
            weergave: 'mail',
            kader: { app: 'Postduif', titel: 'Postvak IN', icoon: '📧' },
            vraag: 'Tik op de signalen van een nepbericht.',
            onderdelen: [
              { soort: 'van', tekst: 'cadeau@gratis-munten-blokkenrijk.vb', verdacht: true, waarom: 'Dit adres is vreemd. Het is niet van de game zelf.' },
              { soort: 'onderwerp', tekst: 'GRATIS 5000 MUNTEN VOOR JOU!!! 🎁', verdacht: true, waarom: 'Zomaar gratis munten? Te mooi om waar te zijn.' },
              { soort: 'tekst', tekst: 'Hallo speler,', verdacht: false, waarom: 'Een groet is niet verdacht.' },
              { soort: 'tekst', tekst: 'Vul je gebruikersnaam en wachtwoord in om je munten te krijgen.', verdacht: true, waarom: 'Een game vraagt nooit je wachtwoord via mail.' },
              { soort: 'tekst', tekst: 'Doe het snel! Nog maar 10 minuten!', verdacht: true, waarom: 'Haast is een trucje om je te laten klikken.' },
              { soort: 'knop', tekst: 'Claim je munten', verdacht: true, waarom: 'Deze knop leidt naar een nepsite. Klik er niet op.' },
              { soort: 'tekst', tekst: 'Veel speelplezier!', verdacht: false, waarom: 'Dit is een gewone groet.' }
            ],
            uitleg: 'Knap gespeurd! Vreemd adres, gratis munten, wachtwoord vragen, haast en een nepknop. Deze phishingmail wis je.',
            stem: {
              vraag: 'Wat is het doel van deze mail?',
              opties: ['Je gratis munten geven', 'Je wachtwoord stelen', 'Je helpen met de game'],
              juist: 1,
              uitleg: 'Met je wachtwoord kan de oplichter in je account. Geef het nooit.'
            },
            gesprek: [
              'Wat kan iemand doen met jouw wachtwoord?',
              'Waarom gebruiken oplichters de naam van een game?'
            ]
          },
          {
            type: 'chat',
            titel: 'Een vreemde vraag van Noah',
            app: { naam: 'Babbelbox', groep: 'Noah', icoon: '💬' },
            berichten: [
              { van: 'Noah', tijd: '16:20', tekst: 'Hoi! Je krijgt zo een code per sms.' },
              { van: 'Noah', tijd: '16:20', tekst: 'Stuur die code snel naar mij? 🙏' },
              { van: 'Noah', tijd: '16:21', tekst: 'Het is dringend!!' }
            ],
            vraag: 'Wat doe je?',
            opties: ['Ik stuur de code. Noah is mijn vriend.', 'Ik stuur niets en bel Noah om het te vragen.', 'Ik stuur de code naar iedereen.'],
            juist: 1,
            hints: ['Een code geef je nooit door. Ook niet aan een vriend.', null, 'Een code deel je met niemand.'],
            uitleg: 'Slim! Iemand anders kan Noahs account gebruiken. Vraag het Noah op een andere manier. Geef nooit een code door.',
            gesprek: [
              'Waarom vraagt iemand om jouw code?',
              'Hoe check je of het Noah zelf is?'
            ]
          }
        ]
      },

      /* ---------------------------- SENIOR ---------------------------- */
      senior: {
        opdrachten: [
          {
            type: 'kaart',
            titel: 'Speurderskaart: signalen van phishing',
            intro: 'Phishing is een nepbericht dat je wachtwoord, een code of geld wil stelen. Hoe meer signalen, hoe groter de kans op phishing. Eén signaal is al genoeg om op te letten.',
            items: [
              { icoon: '🎁', naam: 'Valse winactie', tekst: 'Je wint een prijs voor een wedstrijd waar je nooit aan meedeed.' },
              { icoon: '🔗', naam: 'Vreemde link', tekst: 'Het adres lijkt echt, maar er staat een rare letter, een cijfer of een extra woord in.' },
              { icoon: '⏰', naam: 'Dringende toon', tekst: 'Snel! Binnen het uur! Anders wordt je account gewist. Haast maakt je onvoorzichtig.' },
              { icoon: '🔑', naam: 'Wachtwoord of code', tekst: 'Een echt bedrijf vraagt nooit je wachtwoord of een sms-code via een bericht.' },
              { icoon: '👤', naam: 'Vreemde afzender', tekst: 'Een raar nummer, een vreemd adres of een vriend die opeens anders schrijft.' }
            ]
          },
          {
            type: 'klik',
            titel: 'Het pakketje',
            weergave: 'sms',
            kader: { titel: 'PAKKETDIENST', icoon: '📦', tijd: 'Vandaag 09:14' },
            vraag: 'Tik op alle signalen van een nepbericht.',
            onderdelen: [
              { soort: 'afzender', tekst: 'Onbekend nummer +00 98 76 54 32', verdacht: true, waarom: 'Een onbekend en raar nummer. Echte bedrijven sturen berichten onder hun eigen naam.' },
              { soort: 'tekst', tekst: 'Beste klant,', verdacht: true, waarom: 'Ze kennen je naam niet. Een onpersoonlijke aanhef is een signaal.' },
              { soort: 'tekst', tekst: 'je pakket kan niet geleverd worden.', verdacht: false, waarom: 'Dit kan echt zijn. Maar wacht je wel op een pakket? Kijk naar de rest.' },
              { soort: 'tekst', tekst: 'Betaal binnen 2 uur €1,99 extra verzendkosten.', verdacht: true, waarom: 'Haast en geld vragen via sms is een klassiek trucje.' },
              { soort: 'link', tekst: 'pakketdienst-betalen.vb/xr7k', verdacht: true, waarom: 'Een vreemde link met rare tekens. Klik er niet op.' },
              { soort: 'tekst', tekst: 'Anders gaat je pakket terug.', verdacht: true, waarom: 'Een dreigement zorgt voor stress. Zo klik je sneller.' }
            ],
            uitleg: 'Sterk gespeurd! Onbekend nummer, onpersoonlijke aanhef, haast, geld vragen, een dreigement en een vreemde link. Oplichters willen je betaalgegevens.',
            stem: {
              vraag: 'Je ouders wachten op een pakket. Wat doen ze best?',
              opties: ['Snel betalen via de link', 'Zelf naar de echte website of app van de winkel gaan', 'De sms doorsturen naar familie'],
              juist: 1,
              uitleg: 'Klik niet in het bericht. Ga zelf naar de echte app of website om iets na te kijken.'
            },
            gesprek: [
              'Waarom vraagt de oplichter maar €1,99?',
              'Hoe kijk je na of een pakket onderweg is?'
            ]
          },
          {
            type: 'klik',
            titel: 'Je account wordt geblokkeerd',
            weergave: 'mail',
            kader: { app: 'Postduif', titel: 'Postvak IN', icoon: '📧' },
            vraag: 'Tik op alle signalen van een nepbericht.',
            onderdelen: [
              { soort: 'van', tekst: 'Kiekje Support <veiligheid@kiekje-acount-check.vb>', verdacht: true, waarom: 'Het adres is niet van Kiekje zelf. Kijk ook naar de schrijffout: acount.' },
              { soort: 'onderwerp', tekst: '⚠️ Je account wordt VANDAAG geblokkeerd', verdacht: true, waarom: 'Een dreigend onderwerp met hoofdletters. Zo raak je in paniek.' },
              { soort: 'tekst', tekst: 'Beste gebruiker,', verdacht: true, waarom: 'Kiekje kent je gebruikersnaam. Een onpersoonlijke aanhef is een signaal.' },
              { soort: 'tekst', tekst: 'We zagen een vreemde login op je account.', verdacht: false, waarom: 'Dit klinkt normaal. Juist daarom werkt het trucje zo goed. Kijk naar de rest.' },
              { soort: 'tekst', tekst: 'Log binnen 24 uur in en vul je wachtwoord en de code uit de sms in.', verdacht: true, waarom: 'Een echt bedrijf vraagt nooit je wachtwoord of sms-code via mail.' },
              { soort: 'knop', tekst: 'Inloggen', verdacht: true, waarom: 'De knop leidt naar een nagemaakte inlogpagina.' },
              { soort: 'tekst', tekst: 'Met vriendelijke groeten, het Kiekje-team', verdacht: false, waarom: 'Een nette groet zegt niets. Oplichters schrijven ook vriendelijk.' }
            ],
            uitleg: 'Knap! Vals adres met schrijffout, dreigend onderwerp, onpersoonlijke aanhef, wachtwoord en code vragen en een nepknop. Dit is phishing. Twijfel je? Open zelf de app en kijk daar.',
            stem: {
              vraag: 'Wat doe je bij twijfel over zo een mail?',
              opties: ['Op de knop klikken om het na te kijken', 'Zelf de app openen of het aan een volwassene vragen', 'De mail beantwoorden met je wachtwoord'],
              juist: 1,
              uitleg: 'Gebruik nooit de link in het bericht. Ga zelf naar de echte app of vraag hulp.'
            },
            gesprek: [
              'Welke signalen zag je het eerst?',
              'Waarom werkt een dreigement zo goed bij oplichters?'
            ]
          },
          {
            type: 'veeg',
            titel: 'Veilig of nep?',
            opdracht: 'Lees elk bericht. Is het veilig of een nepbericht?',
            categorieen: [
              { id: 'veilig', naam: 'Veilig', icoon: '✅', tekst: 'Een gewoon bericht' },
              { id: 'nep', naam: 'Nep', icoon: '🎣', tekst: 'Een trucje van oplichters' }
            ],
            kaartjes: [
              { icoon: '🏫', tekst: 'De school: Morgen is er geen zwemles door een defecte pomp.', categorie: 'veilig', hint: 'Er wordt niets gevraagd. Dit is gewone info.' },
              { icoon: '👨', tekst: 'Papa: Ik ben wat later, eet al maar.', categorie: 'veilig', hint: 'Een gewoon bericht van papa.' },
              { icoon: '🏀', tekst: 'Club: Wedstrijd zaterdag om 10 uur. Vergeet je sportzak niet.', categorie: 'veilig', hint: 'Geen link, geen vraag naar gegevens.' },
              { icoon: '🎮', tekst: 'In de game zelf: Nieuw level vrijgespeeld!', categorie: 'veilig', hint: 'Een melding in de game zelf, zonder link.' },
              { icoon: '🎁', tekst: 'Proficiat! Jij bent de 1.000.000ste bezoeker. Claim je prijs!', categorie: 'nep', hint: 'Een prijs voor iets waar je niet aan meedeed.' },
              { icoon: '🔑', tekst: 'Stuur je wachtwoord om je account te bevestigen.', categorie: 'nep', hint: 'Niemand heeft je wachtwoord nodig.' },
              { icoon: '😱', tekst: 'OMG ben jij dit in deze video?? Kijk snel!', categorie: 'nep', hint: 'Zo maken oplichters je nieuwsgierig of bang.' },
              { icoon: '💸', tekst: 'Je won €500. Betaal eerst €5 administratiekosten.', categorie: 'nep', hint: 'Eerst betalen om iets te winnen is altijd nep.' }
            ],
            uitleg: 'Goed gesorteerd! Phishing speelt met prijzen, schrik, haast en geld. Echte berichten vragen nooit je wachtwoord.',
            stem: {
              vraag: 'Je krijgt: “OMG ben jij dit in deze video??” met een link. Wat doe je?',
              opties: ['Klikken, je wil het weten', 'Niet klikken en de afzender op een andere manier contacteren', 'Doorsturen naar de klas'],
              juist: 1,
              uitleg: 'Nieuwsgierigheid is een trucje. Vraag de afzender op een andere manier of het bericht van hem komt.'
            },
            gesprek: [
              'Waarom trappen ook volwassenen in nepberichten?',
              'Welke prijs zou jou het meest verleiden?'
            ]
          },
          {
            type: 'chat',
            doel: 'tik',
            titel: 'Gratis skins in de game',
            intro: 'Je speelt Blokkenrijk. In de chat van de server verschijnen berichten.',
            app: { naam: 'Blokkenrijk', groep: 'Server Kasteelwereld ⚔️', icoon: '🎮' },
            berichten: [
              { van: 'Lotte', tijd: '17:01', tekst: 'Wie helpt mee met het kasteel bouwen? 🏰', waarom: 'Een gewone vraag om samen te spelen.' },
              { van: 'GratisSkins', tijd: '17:02', tekst: '🎁 GRATIS skins voor de eerste 10 spelers!!', juist: true, waarom: 'Gratis voor de eerste 10? Te mooi om waar te zijn, en het maakt haast.' },
              { van: 'GratisSkins', tijd: '17:02', tekst: 'Log in via blokkenrijk-skins.vb', juist: true, waarom: 'Een vreemde link buiten de game.' },
              { van: 'Milan', tijd: '17:03', tekst: 'Ik bouw de toren wel 💪', waarom: 'Gewoon samenspelen.' },
              { van: 'GratisSkins', tijd: '17:04', tekst: 'Stuur me ook je wachtwoord, dan zet ik de skins klaar 😉', juist: true, waarom: 'Niemand heeft je wachtwoord nodig.' },
              { van: 'Hanne', tijd: '17:05', tekst: 'Niet doen, dat is nep! 🚩', waarom: 'Hanne waarschuwt de anderen. Zij is een goede speurder.' }
            ],
            vraag: 'Tik op elk bericht met een signaal van oplichting.',
            uitleg: 'Goed gespeurd! Gratis skins, een vreemde link en een vraag naar je wachtwoord. Meld GratisSkins in de game.',
            stem: {
              vraag: 'Wat doe je met het account GratisSkins?',
              opties: ['Je wachtwoord sturen', 'Het account melden en blokkeren', 'Op de link klikken om te kijken'],
              juist: 1,
              uitleg: 'Melden en blokkeren beschermt jou en de andere spelers.'
            },
            gesprek: [
              'Waarom bieden oplichters juist skins of munten aan?',
              'Wat deed Hanne goed?'
            ]
          },
          {
            type: 'chat',
            titel: 'Oei, ik heb geklikt',
            app: { naam: 'Babbelbox', groep: 'Wout', icoon: '💬' },
            berichten: [
              { van: 'Wout', tijd: '19:40', tekst: 'Help! Ik klikte op een link van gratis munten 😰' },
              { van: 'Wout', tijd: '19:40', tekst: 'Ik vulde ook mijn wachtwoord in…' },
              { van: 'Wout', tijd: '19:41', tekst: 'Nu durf ik het thuis niet te zeggen 😬' }
            ],
            vraag: 'Wat raad je Wout aan?',
            opties: ['Niets zeggen en hopen dat het goed komt', 'Meteen een volwassene inlichten en samen het wachtwoord veranderen', 'Een nieuw account maken en het oude vergeten'],
            juist: 1,
            hints: ['Hoe langer je wacht, hoe meer de oplichter met het account doet.', null, 'De oplichter gebruikt het oude account dan om anderen op te lichten.'],
            uitleg: 'Goede raad! Iedereen vergist zich weleens. Snel hulp vragen en het wachtwoord veranderen beperkt de schade.',
            gesprek: [
              'Waarom schamen mensen zich als ze in een nepbericht trapten?',
              'Wat doe je als je hetzelfde wachtwoord op meer plaatsen gebruikt?'
            ]
          },
          {
            type: 'klik',
            titel: 'Een vreemd bericht van Ines',
            weergave: 'sms',
            kader: { titel: 'Ines', icoon: '💬', tijd: 'Vandaag 22:47' },
            intro: 'Ines is je vriendin. Ze schrijft meestal over de turnles en stuurt veel hartjes.',
            vraag: 'Tik op alle signalen dat dit bericht niet klopt.',
            onderdelen: [
              { soort: 'afzender', tekst: 'Ines', verdacht: false, waarom: 'Je kent Ines. Toch kan iemand anders haar account gebruiken. Let op de rest.' },
              { soort: 'tekst', tekst: 'OMG!!! 😱😱 ben jij dit??', verdacht: true, waarom: 'Schrik en nieuwsgierigheid zijn trucjes om je te laten klikken.' },
              { soort: 'tekst', tekst: 'Iedereen van de klas heeft het al gezien.', verdacht: true, waarom: 'Groepsdruk: je wil niet de enige zijn die het niet weet.' },
              { soort: 'link', tekst: 'filmpjes-kijken-nu.vb/video?id=8812', verdacht: true, waarom: 'Een vreemde link die je naar een nepsite stuurt.' },
              { soort: 'tekst', tekst: 'Snel kijken voor het verwijderd wordt!', verdacht: true, waarom: 'Haast is een signaal van oplichting.' }
            ],
            uitleg: 'Goed gezien! Schrik, groepsdruk, haast en een vreemde link. Ines schrijft nooit zo. Haar account is waarschijnlijk overgenomen. Vraag het haar op een andere manier.',
            stem: {
              vraag: 'Waarom is dit bericht extra gevaarlijk?',
              opties: ['Het komt van iemand die je kent', 'Het is te lang', 'Er staan te weinig emoji’s in'],
              juist: 0,
              uitleg: 'Een bericht van een vriend vertrouw je sneller. Daarom gebruiken oplichters overgenomen accounts.'
            },
            gesprek: [
              'Hoe waarschuw je Ines dat haar account overgenomen kan zijn?',
              'Wat doe je als jouw account zo een bericht verstuurde zonder dat je het wist?'
            ]
          }
        ],

        uitdaging: {
          type: 'klik',
          titel: 'De bijna perfecte mail',
          weergave: 'mail',
          kader: { app: 'Postduif', titel: 'Postvak IN', icoon: '📧' },
          intro: 'Extra uitdaging voor topspeurders. Deze mail ziet er heel echt uit. Vind alle signalen.',
          vraag: 'Tik op alle signalen van een nepbericht.',
          onderdelen: [
            { soort: 'van', tekst: 'Blokkenrijk <info@blokkenrijk.account-veilig.vb>', verdacht: true, waarom: 'Kijk naar het einde van het adres. Dat deel hoort niet bij Blokkenrijk.' },
            { soort: 'onderwerp', tekst: 'Bevestig je account voor het nieuwe seizoen', verdacht: false, waarom: 'Een rustig onderwerp. Op zich niet verdacht.' },
            { soort: 'tekst', tekst: 'Hallo Wout_2014,', verdacht: false, waarom: 'Ze kennen je gebruikersnaam. Dat maakt de mail geloofwaardig, maar het zegt niet dat hij echt is.' },
            { soort: 'tekst', tekst: 'Het nieuwe seizoen start volgende week. Alle spelers moeten hun account opnieuw bevestigen.', verdacht: false, waarom: 'Dit klinkt gewoon. Lees verder.' },
            { soort: 'tekst', tekst: 'Accounts die niet bevestigd zijn, worden over 48 uur verwijderd.', verdacht: true, waarom: 'Een verborgen dreigement met een deadline.' },
            { soort: 'tekst', tekst: 'Vul je wachtwoord in op de bevestigingspagina.', verdacht: true, waarom: 'Ook een mail die er echt uitziet, vraagt nooit je wachtwoord.' },
            { soort: 'knop', tekst: 'Account bevestigen', verdacht: true, waarom: 'De knop leidt naar het vreemde adres van de afzender.' },
            { soort: 'tekst', tekst: 'Veel speelplezier, het Blokenrijk-team', verdacht: true, waarom: 'Kijk goed: Blokenrijk met één k. Een kleine schrijffout verraadt de oplichter.' }
          ],
          uitleg: 'Topspeurder! Zelfs een nette mail met je gebruikersnaam kan nep zijn. Vreemd adres, dreigement, wachtwoord, nepknop en een schrijffout.',
          stem: {
            vraag: 'Deze mail kent je gebruikersnaam. Is hij dan te vertrouwen?',
            opties: ['Ja, dan is hij altijd echt', 'Niet zomaar: let op het adres en de vraag naar je wachtwoord', 'Ja, want hij is vriendelijk'],
            juist: 1,
            uitleg: 'Oplichters vinden je gebruikersnaam makkelijk. Het adres en de vraag naar je wachtwoord verraden hen.'
          },
          gesprek: [
            'Welk signaal vond je het moeilijkst?',
            'Wat leer je uit deze mail?'
          ]
        }
      }
    }
  },

  /* ================================================================== */
  /* MISSIE 4: WACHTWOORDKLUIS                                           */
  /* ================================================================== */
  {
    nummer: 4,
    id: 'wachtwoordkluis',
    titel: 'Wachtwoordkluis',
    icoon: '🔐',
    kleur: '#3EE6FF',
    omschrijving: 'Bouw een sterk wachtwoord met een wachtwoordzin en hou het voor jezelf.',
    badge: { naam: 'Kluismeester', icoon: '🔐' },
    kernzin: 'Een sterk wachtwoord is een lange wachtwoordzin die je met niemand deelt, ook niet met je beste vriend.',
    leerkracht: {
      doel: 'Een sterk wachtwoord bouwen met een wachtwoordzin. Weten dat je een wachtwoord nooit deelt, ook niet met je beste vriend.',
      duur: '50 minuten',
      spelvormen: ['Veegkaarten', 'Kraakduel', 'Chatlezer', 'Zoekplaat', 'Keuzeverhaal', 'Wachtwoordbouwer']
    },
    briefing: {
      junior: [
        'Agent, jouw account is een kluis.',
        'Je wachtwoord is de sleutel.',
        'Een zwakke sleutel is snel geraden.',
        'Jouw missie: bouw een sterke sleutel en deel hem met niemand.'
      ],
      senior: [
        'Agent, elk account is een kluis vol persoonlijke spullen: berichten, foto’s en je spelvoortgang.',
        'Je wachtwoord is de sleutel. Computers van oplichters proberen in een seconde duizenden wachtwoorden uit.',
        'Een lange wachtwoordzin houdt ze tegen.',
        'Jouw missie: bouw een ijzersterke wachtwoordzin en leer hoe je hem voor jezelf houdt.'
      ]
    },
    niveaus: {

      /* ---------------------------- JUNIOR ---------------------------- */
      junior: {
        opdrachten: [
          {
            type: 'kaart',
            titel: 'Speurderskaart: de kluisregels',
            intro: 'Met deze regels maak je een sterke sleutel.',
            items: [
              { icoon: '📏', naam: 'Maak het lang', tekst: 'Gebruik minstens drie woorden.' },
              { icoon: '🧩', naam: 'Een wachtwoordzin', tekst: 'Plak woorden aan elkaar tot een grappig beeld.' },
              { icoon: '🙈', naam: 'Niets over jezelf', tekst: 'Geen naam, geen verjaardag, geen huisdier.' },
              { icoon: '🤐', naam: 'Nooit delen', tekst: 'Ook niet met je beste vriend.' }
            ]
          },
          {
            type: 'veeg',
            titel: 'Sterk of zwak?',
            opdracht: 'Welk wachtwoord is sterk? Kies bij elke kaart: sterk of zwak.',
            categorieen: [
              { id: 'zwak', naam: 'Zwak', icoon: '🔓', tekst: 'Snel te raden' },
              { id: 'sterk', naam: 'Sterk', icoon: '🔐', tekst: 'Moeilijk te raden' }
            ],
            kaartjes: [
              { icoon: '🔢', tekst: '123456', lees: '1 2 3 4 5 6', categorie: 'zwak', hint: 'Dit raadt iedereen meteen.' },
              { icoon: '📝', tekst: 'wachtwoord', categorie: 'zwak', hint: 'Dit probeert een dief als eerste.' },
              { icoon: '🧒', tekst: 'Lotte2016', lees: 'Lotte 2016', categorie: 'zwak', hint: 'Een naam en een jaartal zijn snel te raden.' },
              { icoon: '🐶', tekst: 'Bobbie (de naam van de hond)', categorie: 'zwak', hint: 'De naam van je hond kent iedereen.' },
              { icoon: '🐘', tekst: 'OlifantDanstOpDeMaan!', lees: 'Olifant danst op de maan, uitroepteken', categorie: 'sterk', hint: 'Lang, met woorden en een teken.' },
              { icoon: '🍕', tekst: 'PizzaMetBlauweKaas7', lees: 'Pizza met blauwe kaas 7', categorie: 'sterk', hint: 'Lang en niets over jezelf.' }
            ],
            uitleg: 'Goed gesorteerd! Sterke wachtwoorden zijn lang. Ze zeggen niets over jou.',
            stem: {
              vraag: 'Welk wachtwoord is het sterkst?',
              opties: ['Lotte2016', 'GroeneKikkerZingtLuid!', '123456'],
              juist: 1,
              uitleg: 'Een lange zin met woorden en een teken is het sterkst.'
            },
            gesprek: [
              'Waarom is je verjaardag een slecht wachtwoord?',
              'Welk grappig beeld zou jij gebruiken?'
            ]
          },
          {
            type: 'kraak',
            titel: 'Houd Kraakbot buiten',
            intro: 'Kraakbot wil in jouw kluis. Kies bij elke beurt een slimme stap.',
            start: '123',
            vakjes: 4,
            startpositie: 1,
            woorden: [
              { tekst: 'Olifant', icoon: '🐘' }, { tekst: 'Maan', icoon: '🌙' }, { tekst: 'Pizza', icoon: '🍕' },
              { tekst: 'Fiets', icoon: '🚲' }, { tekst: 'Dino', icoon: '🦖' }, { tekst: 'Gitaar', icoon: '🎸' },
              { tekst: 'Blauwe', icoon: '💙' }, { tekst: 'Danst', icoon: '💃' }, { tekst: 'Regenboog', icoon: '🌈' }
            ],
            cijfers: ['7', '3', '5'],
            tekens: ['!', '?', '#'],
            rondes: [
              {
                truc: 'Ik probeer de bekendste wachtwoorden. 123. 123456. Wachtwoord.',
                vraag: 'Jouw wachtwoord is 123. Wat doe je?',
                stappen: [
                  { tekst: 'Ik kies drie eigen woorden.', juist: true, bouw: 'woorden', aantal: 3, slot: { icoon: '🧩', naam: 'Eigen woorden' }, uitleg: 'Jouw woorden staan niet op zijn lijst.' },
                  { tekst: 'Ik maak er 1234 van.', uitleg: 'Ook 1234 staat op zijn lijst.' },
                  { tekst: 'Ik laat het zo.', uitleg: 'Kraakbot raadt 123 in één tel.' }
                ]
              },
              {
                truc: 'Ik probeer je naam, je huisdier en je geboortejaar.',
                vraag: 'Wat doe je?',
                stappen: [
                  { tekst: 'Ik hou mijn woorden gek. Niets over mij.', juist: true, slot: { icoon: '🙈', naam: 'Niets over mij' }, uitleg: 'Zo vindt hij niets over jou.' },
                  { tekst: 'Ik zet mijn naam erbij.', uitleg: 'Je naam raadt hij meteen.' },
                  { tekst: 'Ik gebruik de naam van mijn kat.', uitleg: 'Je huisdier kent hij ook.' }
                ]
              },
              {
                truc: 'Ik probeer alle korte wachtwoorden. Eén voor één.',
                vraag: 'Wat doe je?',
                stappen: [
                  { tekst: 'Ik voeg nog een woord toe.', juist: true, bouw: 'woord', slot: { icoon: '📏', naam: 'Extra lang' }, uitleg: 'Lang duurt veel te lang voor Kraakbot.' },
                  { tekst: 'Ik maak mijn wachtwoord korter.', uitleg: 'Kort is net makkelijk voor hem.' },
                  { tekst: 'Ik typ alles in hoofdletters.', uitleg: 'Hoofdletters maken het niet langer.' }
                ]
              },
              {
                truc: 'Ik probeer alle woorden uit het woordenboek.',
                vraag: 'Wat doe je?',
                stappen: [
                  { tekst: 'Ik voeg een cijfer en een teken toe.', juist: true, bouw: 'tekens', slot: { icoon: '🔣', naam: 'Cijfer en teken' }, uitleg: 'Zo staat je wachtwoord in geen enkel boek.' },
                  { tekst: 'Ik kies één gewoon woord.', uitleg: 'Eén woord vindt hij in zijn boek.' },
                  { tekst: 'Ik typ het achterstevoren.', uitleg: 'Dat trucje kent Kraakbot al.' }
                ]
              },
              {
                truc: 'Ik stal een wachtwoord uit een andere app. Ik probeer het hier.',
                vraag: 'Wat doe je?',
                stappen: [
                  { tekst: 'Elke app krijgt een ander wachtwoord.', juist: true, slot: { icoon: '🔁', naam: 'Overal anders' }, uitleg: 'Zijn gestolen sleutel past hier niet.' },
                  { tekst: 'Ik gebruik overal hetzelfde wachtwoord.', uitleg: 'Dan opent één sleutel al je kluizen.' },
                  { tekst: 'Ik zeg mijn wachtwoord aan een vriend.', uitleg: 'Een wachtwoord deel je met niemand.' }
                ]
              }
            ],
            einde: 'Pfff. Deze kluis krijg ik nooit open!',
            uitleg: 'Lang, gek, geheim en overal anders. Zo blijft je kluis dicht. Gebruik dit oefenwachtwoord nergens anders.',
            stem: {
              vraag: 'Wat maakt een wachtwoord het sterkst?',
              opties: ['Het is kort', 'Het is lang, met meer woorden', 'Het is je naam'],
              juist: 1,
              uitleg: 'Lengte is het belangrijkst. Meer woorden maken een wachtwoord lang en sterk.'
            },
            gesprek: [
              'Welke truc van Kraakbot vond je het slimst?',
              'Hoe onthoud je een lange wachtwoordzin?',
              'Waarom gebruik je dit oefenwachtwoord niet voor je eigen account?'
            ]
          },
          {
            type: 'chat',
            titel: 'Je beste vriend vraagt het',
            app: { naam: 'Babbelbox', groep: 'Noah', icoon: '💬' },
            berichten: [
              { van: 'Noah', tijd: '15:30', tekst: 'Hé, mag ik je wachtwoord van Blokkenrijk?' },
              { van: 'Noah', tijd: '15:30', tekst: 'Dan speel ik je level verder 😃' },
              { van: 'Noah', tijd: '15:31', tekst: 'We zijn toch beste vrienden? 🤝' }
            ],
            vraag: 'Wat antwoord je?',
            opties: ['Oké, hier is het.', 'Nee, mijn wachtwoord deel ik met niemand.', 'Ik geef je een hint.'],
            juist: 1,
            hints: ['Ook beste vrienden krijgen je wachtwoord niet.', null, 'Een hint is bijna hetzelfde als je wachtwoord geven.'],
            uitleg: 'Goed zo! Je wachtwoord is van jou alleen. Ook voor je beste vriend. Zo blijft jullie vriendschap ook veilig.',
            gesprek: [
              'Waarom geef je je wachtwoord niet aan een vriend?',
              'Hoe zeg je vriendelijk nee?'
            ]
          },
          {
            type: 'zoekplaat',
            titel: 'De kamer van Milan',
            kader: { titel: 'De kamer van Milan', icoon: '🏠' },
            achtergrond: 'kamer',
            vraag: 'Tik op wat Milans wachtwoord in gevaar brengt.',
            merk: { gevonden: 'gevaar', veilig: 'veilig' },
            nietTitel: 'Dit is geen gevaar.',
            onderdelen: [
              { prop: 'tablet-briefje', x: 14, y: 46, b: 19, opschrift: 'milan123', tekst: 'Briefje op de tablet: milan123', verdacht: true, waarom: 'Iedereen die langskomt, ziet het wachtwoord.' },
              { prop: 'knuffel', x: 87.5, y: 60, b: 9, tekst: 'Knuffelbeer op het bed', verdacht: false, waarom: 'Een knuffel is geen gevaar.' },
              { prop: 'schrift', x: 31.25, y: 44, b: 13, opschrift: '1 code|voor|alles', tekst: 'Schrift: één wachtwoord voor alle games', verdacht: true, waarom: 'Eén wachtwoord voor alles is niet slim.' },
              { prop: 'bal', x: 70, y: 92, b: 8, tekst: 'Voetbal in de hoek', verdacht: false, waarom: 'Gewoon een bal.' },
              { prop: 'kind', decor: true, x: 43, y: 73, b: 13, kleur: '#5CC8FF' },
              { prop: 'ballon', x: 53, y: 40, b: 30, opschrift: 'Mijn wachtwoord|is milan123!', tekst: 'Milan zegt zijn wachtwoord luidop', verdacht: true, waarom: 'Zeg je wachtwoord nooit luidop.' },
              { prop: 'console-slot', x: 58, y: 91, b: 11, tekst: 'Spelcomputer met een slot op het scherm', verdacht: false, waarom: 'Een slot op het scherm is net goed.' }
            ],
            uitleg: 'Goed gespeurd! Geen briefje, niet overal hetzelfde wachtwoord en nooit luidop zeggen.',
            stem: {
              vraag: 'Waar bewaar je je wachtwoord het best?',
              opties: ['Op een briefje op je tablet', 'In je hoofd, of veilig samen met je ouders', 'In de klasgroep'],
              juist: 1,
              uitleg: 'Onthoud je wachtwoordzin. Je ouders helpen je om het veilig te bewaren.'
            },
            gesprek: [
              'Waarom is een briefje op je tablet gevaarlijk?',
              'Wie helpt jou met je wachtwoorden?'
            ]
          }
        ]
      },

      /* ---------------------------- SENIOR ---------------------------- */
      senior: {
        opdrachten: [
          {
            type: 'kaart',
            titel: 'Speurderskaart: de kluisregels',
            intro: 'Een sterke sleutel volgt deze vijf regels.',
            items: [
              { icoon: '📏', naam: 'Lengte wint', tekst: 'Hoe langer, hoe sterker. Mik op minstens 12 tekens of 3 tot 4 woorden.' },
              { icoon: '🧩', naam: 'Wachtwoordzin', tekst: 'Kies een zin die alleen jij bedenkt, zoals BlauweKoeDanstOpDeMaan. Voeg een cijfer of teken toe.' },
              { icoon: '🙈', naam: 'Niets persoonlijks', tekst: 'Geen naam, verjaardag, huisdier of club. Die info vindt een dief online.' },
              { icoon: '🔁', naam: 'Overal een ander', tekst: 'Elke app krijgt een ander wachtwoord. Lekt er één, dan blijven de andere accounts veilig.' },
              { icoon: '🤐', naam: 'Nooit delen', tekst: 'Je wachtwoord deel je met niemand, ook niet met je beste vriend. Je ouders helpen je om het veilig te bewaren.' }
            ]
          },
          {
            type: 'veeg',
            titel: 'Sterk of zwak?',
            opdracht: 'Sterk of zwak? Let op de trucjes die zwakke wachtwoorden sterk laten lijken.',
            categorieen: [
              { id: 'zwak', naam: 'Zwak', icoon: '🔓', tekst: 'Snel te raden of te kraken' },
              { id: 'sterk', naam: 'Sterk', icoon: '🔐', tekst: 'Lang en uniek' }
            ],
            kaartjes: [
              { icoon: '🔢', tekst: '123456789', lees: '1 2 3 4 5 6 7 8 9', categorie: 'zwak', hint: 'Een van de meest gebruikte wachtwoorden ter wereld.' },
              { icoon: '📝', tekst: 'Wachtwoord1!', lees: 'Wachtwoord 1 uitroepteken', categorie: 'zwak', hint: 'Dit staat in elke lijst met bekende wachtwoorden.' },
              { icoon: '🧒', tekst: 'Senne2013', lees: 'Senne 2013', categorie: 'zwak', hint: 'Een naam en een geboortejaar zijn snel gevonden.' },
              { icoon: '⚽', tekst: 'FC Kruisstraat', categorie: 'zwak', hint: 'Je club staat vaak op je profiel.' },
              { icoon: '⌨️', tekst: 'azerty', categorie: 'zwak', hint: 'Dit zijn gewoon de eerste letters van het toetsenbord.' },
              { icoon: '🐸', tekst: 'GroeneKikkerZingtInDeRegen!', lees: 'Groene kikker zingt in de regen, uitroepteken', categorie: 'sterk', hint: 'Lang, met woorden en een teken.' },
              { icoon: '🍝', tekst: 'MijnFietsEetSpaghetti#4', lees: 'Mijn fiets eet spaghetti, hekje, 4', categorie: 'sterk', hint: 'Een grappige zin die niets over jou zegt.' },
              { icoon: '🐧', tekst: 'DriePinguinsOpEenSkateboard9', lees: 'Drie pinguïns op een skateboard 9', categorie: 'sterk', hint: 'Lang en uniek.' }
            ],
            uitleg: 'Goed gesorteerd! Lange wachtwoordzinnen zijn sterk. Namen, jaartallen, clubs en bekende patronen zijn zwak.',
            stem: {
              vraag: 'Waarom is “Wachtwoord1!” zwak, ook al heeft het een cijfer en een teken?',
              opties: ['Het is te lang', 'Het is een bekend patroon dat dieven eerst proberen', 'Het heeft geen hoofdletter'],
              juist: 1,
              uitleg: 'Dieven gebruiken lijsten met bekende wachtwoorden. Een cijfer en een teken aan het einde redden een zwak woord niet.'
            },
            gesprek: [
              'Waarom is lengte belangrijker dan rare tekens?',
              'Welke info over jou staat online en hoort dus niet in je wachtwoord?'
            ]
          },
          {
            type: 'kraak',
            titel: 'Houd Kraakbot buiten',
            intro: 'Kraakbot wil in jouw kluis. Hij probeert de trucs van echte krakers. Kies bij elke beurt de stap die hem tegenhoudt.',
            start: '123',
            vakjes: 5,
            startpositie: 2,
            woorden: [
              { tekst: 'Kameleon', icoon: '🦎' }, { tekst: 'Spaghetti', icoon: '🍝' }, { tekst: 'Vulkaan', icoon: '🌋' },
              { tekst: 'Skateboard', icoon: '🛹' }, { tekst: 'Paarse', icoon: '💜' }, { tekst: 'Zingt', icoon: '🎤' },
              { tekst: 'Onder', icoon: '⬇️' }, { tekst: 'Raket', icoon: '🚀' }, { tekst: 'Regen', icoon: '🌧️' }, { tekst: 'Pinguin', icoon: '🐧' }
            ],
            cijfers: ['4', '8', '6'],
            tekens: ['!', '#', '?', '-'],
            rondes: [
              {
                truc: 'Ik begin met de lijst van de meest gebruikte wachtwoorden: 123456, wachtwoord, qwerty, welkom01.',
                vraag: 'Jouw wachtwoord is 123. Wat doe je?',
                stappen: [
                  { tekst: 'Ik bouw een wachtwoordzin van drie willekeurige woorden.', juist: true, bouw: 'woorden', aantal: 3, slot: { icoon: '🧩', naam: 'Eigen wachtwoordzin' }, uitleg: 'Drie willekeurige woorden staan op geen enkele lijst.' },
                  { tekst: 'Ik verander 123 in 123456789.', uitleg: 'Ook dat staat op zijn lijst. Langer helpt alleen als het niet voorspelbaar is.' },
                  { tekst: 'Ik kies wachtwoord1.', uitleg: 'Een bekend woord met een cijfer erachter staat ook op de lijst.' }
                ]
              },
              {
                truc: 'Ik zoek je profiel op. Ik probeer je naam, je club, je huisdier en je geboortejaar.',
                vraag: 'Wat doe je?',
                stappen: [
                  { tekst: 'Ik hou mijn woorden willekeurig: niets wat op mijn profiel staat.', juist: true, slot: { icoon: '🙈', naam: 'Niets persoonlijks' }, uitleg: 'Wat niet over jou gaat, vindt hij niet op je profiel.' },
                  { tekst: 'Ik voeg mijn geboortejaar toe.', uitleg: 'Je geboortejaar vindt een kraker zo terug.' },
                  { tekst: 'Ik gebruik de naam van mijn sportclub.', uitleg: 'Je club staat op je profiel. Die probeert hij als eerste.' }
                ]
              },
              {
                truc: 'Ik laat mijn computer alle korte combinaties proberen. Miljoenen per seconde.',
                vraag: 'Wat doe je?',
                stappen: [
                  { tekst: 'Ik maak mijn wachtwoordzin langer met een vierde woord.', juist: true, bouw: 'woord', slot: { icoon: '📏', naam: 'Extra lang' }, uitleg: 'Elk extra woord maakt het kraken duizenden keren langer.' },
                  { tekst: 'Ik vervang een a door een @.', uitleg: 'Die trucjes kent zijn programma. Lengte helpt veel meer.' },
                  { tekst: 'Ik maak het korter. Dan typ ik sneller.', uitleg: 'Een kort wachtwoord vindt zijn computer in een paar tellen.' }
                ]
              },
              {
                truc: 'Ik probeer alle woorden uit het woordenboek, ook met een hoofdletter.',
                vraag: 'Wat doe je?',
                stappen: [
                  { tekst: 'Ik voeg een cijfer en een teken toe aan mijn wachtwoordzin.', juist: true, bouw: 'tekens', slot: { icoon: '🔣', naam: 'Cijfer en teken' }, uitleg: 'Vier woorden, een cijfer en een teken: die combinatie staat in geen enkel woordenboek.' },
                  { tekst: 'Ik kies één moeilijk woord.', uitleg: 'Ook een moeilijk woord staat in het woordenboek.' },
                  { tekst: 'Ik schrijf mijn woord achterstevoren.', uitleg: 'Achterstevoren probeert zijn programma automatisch mee.' }
                ]
              },
              {
                truc: 'In een andere app lekte je wachtwoord uit. Ik probeer het nu overal.',
                vraag: 'Wat doe je?',
                stappen: [
                  { tekst: 'Elke app heeft bij mij een ander wachtwoord.', juist: true, slot: { icoon: '🔁', naam: 'Overal anders' }, uitleg: 'Het gelekte wachtwoord past dan nergens anders.' },
                  { tekst: 'Ik gebruik hetzelfde wachtwoord met een 1 erachter.', uitleg: 'Zo’n kleine aanpassing probeert hij als eerste.' },
                  { tekst: 'Geen probleem. Het was maar een spelletje.', uitleg: 'Met hetzelfde wachtwoord opent hij ook je andere accounts.' }
                ]
              },
              {
                truc: 'Dan vraag ik het gewoon. Ik stuur je een bericht: “Je account wordt geblokkeerd. Vul hier je wachtwoord in.”',
                vraag: 'Wat doe je?',
                stappen: [
                  { tekst: 'Ik vul niets in en toon het bericht aan een volwassene.', juist: true, slot: { icoon: '🎣', naam: 'Niets invullen' }, uitleg: 'Dit is phishing. Een echte app vraagt je wachtwoord nooit in een bericht.' },
                  { tekst: 'Ik vul mijn wachtwoord in. Ik wil mijn account niet kwijt.', uitleg: 'Dan geef je hem zelf de sleutel van je kluis.' },
                  { tekst: 'Ik stuur het bericht door naar mijn vrienden.', uitleg: 'Dan trappen je vrienden er misschien in.' }
                ]
              },
              {
                truc: 'Stel dat ik je wachtwoord toch te pakken krijg. Wat houdt mij dan nog tegen?',
                vraag: 'Wat doe je?',
                stappen: [
                  { tekst: 'Ik zet tweestapsverificatie aan.', juist: true, slot: { icoon: '🔐', naam: 'Tweestapsverificatie' }, uitleg: 'Zonder de code op jouw toestel raakt hij niet verder, ook niet met je wachtwoord.' },
                  { tekst: 'Niets. Dan is het te laat.', uitleg: 'Er bestaat nog een extra slot: tweestapsverificatie.' },
                  { tekst: 'Ik verstop mijn wachtwoord op een briefje onder mijn toetsenbord.', uitleg: 'Een briefje vindt iemand zo.' }
                ]
              }
            ],
            einde: 'Systeemfout... Deze kluis is te sterk voor mij. Ik geef het op!',
            uitleg: 'Een lange, willekeurige wachtwoordzin, overal een ander wachtwoord, niets invullen in berichten en tweestapsverificatie: zo houd je elke kraker buiten. Gebruik dit oefenwachtwoord nergens anders.',
            stem: {
              vraag: 'Welke stap helpt het meest tegen een computer die alles uitprobeert?',
              opties: ['Een a vervangen door een @', 'Je wachtwoordzin langer maken', 'Een hoofdletter vooraan zetten'],
              juist: 1,
              uitleg: 'Lengte maakt het kraken het zwaarst. Elk extra woord telt.'
            },
            gesprek: [
              'Welke truc van Kraakbot gebruiken krakers volgens jou het vaakst?',
              'Welke stap zet jij vandaag nog voor je eigen accounts?'
            ]
          },
          {
            type: 'chat',
            titel: 'Even je streak bewaren',
            app: { naam: 'Babbelbox', groep: 'Aya', icoon: '💬' },
            berichten: [
              { van: 'Aya', tijd: '18:00', tekst: 'Ik ga een week op kamp zonder gsm 😩' },
              { van: 'Aya', tijd: '18:01', tekst: 'Wil jij inloggen op mijn account om mijn streak te bewaren?' },
              { van: 'Aya', tijd: '18:01', tekst: 'Ik stuur je mijn wachtwoord. Jij bent mijn beste vriendin 💕' }
            ],
            vraag: 'Wat doe je?',
            opties: ['Ja, ik log in voor haar', 'Ik zeg dat ze haar wachtwoord beter niet deelt, ook niet met mij', 'Ik vraag haar wachtwoord en geef dat van mij als ruil'],
            juist: 1,
            hints: ['Met haar wachtwoord zie en doe je alles in haar account. Dat is niet veilig, ook niet tussen vrienden.', null, 'Ruilen maakt het dubbel zo riskant.'],
            uitleg: 'Goede vriendin! Je beschermt Aya. Vriendschappen veranderen soms, een gedeeld wachtwoord blijft rondgaan.',
            gesprek: [
              'Wat kan er misgaan als vrienden wachtwoorden delen?',
              'Wat doe je als je je wachtwoord toch al gedeeld hebt?'
            ]
          },
          {
            type: 'zoekplaat',
            titel: 'Lekken in de computerklas',
            kader: { titel: 'Computerklas na de les', icoon: '🏫' },
            achtergrond: 'computerklas',
            vraag: 'Tik op alles wat een wachtwoord in gevaar brengt.',
            merk: { gevonden: 'lek', veilig: 'veilig' },
            nietTitel: 'Dit is geen lek.',
            onderdelen: [
              { prop: 'pc-briefje', x: 12.5, y: 42, b: 20, opschrift: 'geheim|123', tekst: 'Post-it op het scherm met een wachtwoord', verdacht: true, waarom: 'Een wachtwoord op een briefje leest iedereen.' },
              { prop: 'pc-ingelogd', x: 35, y: 42, b: 20, opschrift: 'Rayan', tekst: 'Computer 4 is nog ingelogd op het account van Rayan', verdacht: true, waarom: 'Wie na Rayan komt, kan in zijn account. Log altijd uit.' },
              { prop: 'pc-dialoog', x: 57.5, y: 42, b: 20, opschrift: 'Wachtwoord|opslaan?', tekst: 'Melding: Wachtwoord opslaan op deze computer? Ja', verdacht: true, waarom: 'Op een gedeelde computer bewaar je nooit je wachtwoord.' },
              { prop: 'laptop-slot', x: 33, y: 75, b: 15, tekst: 'Laptop met een vergrendeld scherm', verdacht: false, waarom: 'Goed zo. Een vergrendeld scherm beschermt het account.' },
              { prop: 'koptelefoon', x: 74, y: 22, b: 8, tekst: 'Koptelefoon aan de haak', verdacht: false, waarom: 'Geen gevaar voor je wachtwoord.' },
              { prop: 'schrift', x: 19, y: 73, b: 11, opschrift: 'Overal:|Bilal123', tekst: 'Schrift van Bilal: overal hetzelfde wachtwoord Bilal123', verdacht: true, waarom: 'Overal hetzelfde en ook nog zwak. Lekt het één keer, dan zijn alle accounts open.' },
              { prop: 'kind', decor: true, x: 73, y: 80, b: 11, kleur: '#FF9F43', haar: '#2B1B10' },
              { prop: 'kind-kijkt', x: 83, y: 80, b: 11, kleur: '#7AD67A', tekst: 'Iemand kijkt mee over de schouder van Sofia', verdacht: true, waarom: 'Meekijken bij het typen is een klassiek trucje. Scherm je toetsenbord af.' },
              { prop: 'printer', x: 91, y: 54.5, b: 13, tekst: 'Printer in de hoek', verdacht: false, waarom: 'Niets aan de hand.' }
            ],
            uitleg: 'Lekken gedicht! Log uit, bewaar geen wachtwoorden op gedeelde computers, gebruik niet overal hetzelfde en laat niemand meekijken.',
            stem: {
              vraag: 'Wat doe je altijd als je klaar bent op een gedeelde computer?',
              opties: ['De computer laten aanstaan', 'Uitloggen', 'Je wachtwoord opslaan'],
              juist: 1,
              uitleg: 'Uitloggen sluit je kluis. Anders kan de volgende persoon erin.'
            },
            gesprek: [
              'Welke van deze lekken zie je soms in onze klas?',
              'Hoe scherm je je wachtwoord af tijdens het typen?'
            ]
          },
          {
            type: 'chat',
            titel: 'Iemand zat in je account',
            app: { naam: 'Blokkenrijk', groep: 'Meldingen', icoon: '🎮' },
            berichten: [
              { van: 'Blokkenrijk', tijd: '21:12', tekst: 'Nieuwe login op je account vanaf een onbekend toestel.' },
              { van: 'Blokkenrijk', tijd: '21:13', tekst: 'Je gebruikersnaam werd gewijzigd naar Hacker_Haha.' },
              { van: 'Jij', tijd: '21:15', tekst: 'Huh?! Dat was ik niet 😨' }
            ],
            vraag: 'Wat doe je eerst?',
            opties: ['Niets, het komt wel goed', 'Een volwassene halen en samen meteen het wachtwoord veranderen, overal waar je het gebruikt', 'Een nieuw account maken met hetzelfde wachtwoord'],
            juist: 1,
            hints: ['De indringer doet intussen wat hij wil in je account.', null, 'Met hetzelfde wachtwoord komt de indringer ook in je nieuwe account.'],
            uitleg: 'Snel gehandeld! Verander het wachtwoord meteen, ook in andere apps met hetzelfde wachtwoord. Meld het ook bij de app.',
            gesprek: [
              'Waarom verander je het wachtwoord ook in andere apps?',
              'Hoe merk je dat iemand in je account zat?'
            ]
          },
          {
            type: 'verhaal',
            titel: 'De computer van de bib',
            intro: 'Je maakt een werkstuk op een computer in de bibliotheek.',
            doelenTitel: 'Jouw kluischecklist',
            doelen: [
              { id: 'afschermen', icoon: '🙈', tekst: 'Typen zonder meekijkers' },
              { id: 'niet-opslaan', icoon: '🙅', tekst: 'Wachtwoord niet opslaan' },
              { id: 'uitloggen', icoon: '🚪', tekst: 'Uitloggen' }
            ],
            start: 'c1',
            scenes: {
              c1: {
                beeld: '🖥️',
                tekst: ['Je logt in op je schoolaccount.', 'Er staat een jongen vlak achter je. Hij kijkt naar je scherm.'],
                vraag: 'Wat doe je?',
                keuzes: [
                  { tekst: 'Ik typ gewoon verder.', naar: 'c1b' },
                  { tekst: 'Ik vraag vriendelijk of hij even afstand houdt en scherm het toetsenbord af.', naar: 'c2', doel: 'afschermen' }
                ]
              },
              c1b: { soort: 'bijna', beeld: '👀', tekst: ['De jongen ziet welke toetsen je indrukt.', 'Hij kent nu een deel van je wachtwoord.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'c1' }] },
              c2: {
                soort: 'goed', beeld: '🙈',
                tekst: ['De jongen stapt opzij. Je logt veilig in.', 'De computer vraagt: “Wachtwoord opslaan op deze computer?”'],
                vraag: 'Wat kies je?',
                keuzes: [
                  { tekst: 'Ja, dan hoef ik het de volgende keer niet te typen.', naar: 'c2b' },
                  { tekst: 'Nee, nooit op een gedeelde computer.', naar: 'c3', doel: 'niet-opslaan' }
                ]
              },
              c2b: { soort: 'bijna', beeld: '💾', tekst: ['Je wachtwoord staat nu op de computer van de bib.', 'De volgende gebruiker komt zo in je account.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'c2' }] },
              c3: {
                soort: 'goed', beeld: '📄',
                tekst: ['Je werkstuk is klaar. Je mama wacht buiten.'],
                vraag: 'Wat doe je voor je weggaat?',
                keuzes: [
                  { tekst: 'Ik loop snel naar buiten.', naar: 'c3b' },
                  { tekst: 'Ik log uit en sluit alle vensters.', naar: 'einde', doel: 'uitloggen' }
                ]
              },
              c3b: { soort: 'bijna', beeld: '🚪', tekst: ['Je account staat nog open op de computer.', 'Iemand anders leest je berichten of wist je werkstuk.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'c3' }] },
              einde: { einde: true, beeld: '🔐', tekst: ['Je account is veilig afgesloten.', 'Niemand komt erin zonder jouw wachtwoordzin.'] }
            },
            uitleg: 'Kluis veilig! Je schermde af, bewaarde je wachtwoord niet en logde uit.',
            stem: {
              vraag: 'Een gedeelde computer vraagt om je wachtwoord op te slaan. Wat kies je?',
              opties: ['Ja', 'Nee', 'Alleen als niemand kijkt'],
              juist: 1,
              uitleg: 'Op een gedeelde computer bewaar je nooit je wachtwoord.'
            },
            gesprek: [
              'Waar gebruik jij soms een gedeelde computer of tablet?',
              'Waarom is uitloggen zo belangrijk?'
            ]
          }
        ],

        uitdaging: {
          type: 'wachtwoord',
          titel: 'Superkluis',
          opdracht: 'Extra uitdaging voor topspeurders. Bouw een wachtwoordzin die zeer sterk is: lang, minstens 4 woorden, met hoofdletters, een cijfer en een teken. Gebruik geen jaartal.',
          tegels: [
            { tekst: 'Vliegende', icoon: '🛸' },
            { tekst: 'Taart', icoon: '🎂' },
            { tekst: 'Robot', icoon: '🤖' },
            { tekst: 'Dansen', icoon: '🕺' },
            { tekst: 'Paarse', icoon: '💜' },
            { tekst: 'Zebra', icoon: '🦓' },
            { tekst: 'Ruimte', icoon: '🌌' },
            { tekst: 'Kaas', icoon: '🧀' },
            { tekst: 'Op', icoon: '' }
          ],
          tekens: ['2', '5', '9', '!', '#', '&', '?'],
          doel: 'zeer sterk',
          uitleg: 'Superkluis! Een zeer sterke wachtwoordzin houdt zelfs snelle computers tegen. Voor elk account gebruik je een andere zin.',
          stem: {
            vraag: 'Je hebt één zeer sterke wachtwoordzin. Gebruik je die voor al je apps?',
            opties: ['Ja, hij is toch sterk', 'Nee, elke app krijgt een andere', 'Alleen voor games'],
            juist: 1,
            uitleg: 'Lekt hij bij één app, dan zijn al je accounts open. Daarom gebruik je overal een andere.'
          },
          gesprek: [
            'Hoe onthoud je verschillende wachtwoordzinnen?',
            'Wie helpt je om ze veilig te bewaren?'
          ]
        }
      }
    }
  },

  /* ================================================================== */
  /* MISSIE 5: HACKERALARM                                               */
  /* Enkel beveiligen en herkennen. Geen hacktechnieken.                 */
  /* ================================================================== */
  {
    nummer: 5,
    id: 'hackeralarm',
    titel: 'Hackeralarm',
    icoon: '💻',
    kleur: '#6FA8FF',
    omschrijving: 'Hackers zoeken een open deur. Sluit ze allemaal en weet wat je doet na een hack.',
    badge: { naam: 'Hackerstopper', icoon: '🚨' },
    kernzin: 'Sluit je deuren voor hackers en vertel het meteen aan een volwassene als je gehackt bent.',
    leerkracht: {
      doel: 'Uitleggen wat hacken is en dat het verboden is. Herkennen hoe hackers binnenkomen, je account beschermen en weten wat je doet na een hack.',
      duur: '50 minuten',
      spelvormen: ['Veegkaarten', 'Zoekplaat', 'Chatlezer', 'Keuzeverhaal', 'Klikspeurder']
    },
    briefing: {
      junior: [
        'Agent, er gaat een alarm af in de academie!',
        'Iemand probeert in te breken in accounts.',
        'Dat heet hacken. Hacken is verboden.',
        'Jouw missie: hou de hackers buiten.',
        'En leer wat je doet na een hack.'
      ],
      senior: [
        'Agent, het alarm gaat af. Hackers proberen in te breken in accounts van leerlingen.',
        'Hacken is binnendringen in een account of toestel zonder toestemming. Dat is strafbaar, ook als het voor de grap is.',
        'Hackers zoeken een zwakke plek: een makkelijk wachtwoord, een phishingbericht, een vreemde download of een toestel dat openstaat.',
        'Jouw missie: sluit alle deuren, herken een hack en weet hoe je je account terugkrijgt.'
      ]
    },
    niveaus: {

      /* ---------------------------- JUNIOR ---------------------------- */
      junior: {
        opdrachten: [
          {
            type: 'kaart',
            titel: 'Speurderskaart: zo komen hackers binnen',
            intro: 'Hacken is inbreken in een account of toestel. Hackers zoeken een open deur.',
            items: [
              { icoon: '🔑', naam: 'Makkelijk wachtwoord', tekst: 'Een kort of bekend wachtwoord is snel geraden.' },
              { icoon: '🎣', naam: 'Phishing', tekst: 'Een nepbericht steelt je wachtwoord of code.' },
              { icoon: '📥', naam: 'Vreemde downloads', tekst: 'Een gratis spel van een rare site.' },
              { icoon: '📱', naam: 'Open toestel', tekst: 'Een tablet zonder slot of een account dat ingelogd blijft.' }
            ]
          },
          {
            type: 'veeg',
            titel: 'Deur dicht of deur open?',
            opdracht: 'Welke gewoonte houdt hackers buiten? Kies: deur dicht of deur open.',
            categorieen: [
              { id: 'dicht', naam: 'Deur dicht', icoon: '🔒', tekst: 'Hackers blijven buiten' },
              { id: 'open', naam: 'Deur open', icoon: '🚪', tekst: 'Hackers komen binnen' }
            ],
            kaartjes: [
              { icoon: '📱', tekst: 'Je tablet heeft een schermslot.', categorie: 'dicht', hint: 'Met een slot komt niemand zomaar op je tablet.' },
              { icoon: '🔄', tekst: 'Je installeert de updates van je tablet.', categorie: 'dicht', hint: 'Updates maken gaten in je tablet dicht.' },
              { icoon: '🚶', tekst: 'Je logt uit op de computer van de bib.', categorie: 'dicht', hint: 'Uitloggen sluit de deur achter je.' },
              { icoon: '🔢', tekst: 'Je wachtwoord is 1234.', lees: 'Je wachtwoord is 1 2 3 4.', categorie: 'open', hint: 'Dit wachtwoord raadt een hacker meteen.' },
              { icoon: '📥', tekst: 'Je downloadt een gratis spel van een vreemde site.', categorie: 'open', hint: 'Zo een download laat soms een hacker binnen.' },
              { icoon: '🎣', tekst: 'Je vult je wachtwoord in na een phishingbericht.', categorie: 'open', hint: 'Phishing steelt je wachtwoord.' }
            ],
            uitleg: 'Goed gesorteerd! Een slot, updates en uitloggen houden de deur dicht. Zwakke wachtwoorden, vreemde downloads en phishing zetten ze open.',
            stem: {
              vraag: 'Je tablet vraagt om een update. Wat doe je?',
              opties: ['Altijd later doen', 'Samen met een volwassene installeren', 'De melding wegklikken en vergeten'],
              juist: 1,
              uitleg: 'Updates maken gaten dicht. Zo blijven hackers buiten.'
            },
            gesprek: [
              'Welke deur staat bij jou soms open?',
              'Waarom zijn updates belangrijk?'
            ]
          },
          {
            type: 'zoekplaat',
            titel: 'Open deuren in de kamer',
            achtergrond: 'kamer',
            kader: { titel: 'De kamer van Noor', icoon: '🏠' },
            vraag: 'Tik op elke open deur voor hackers.',
            merk: { gevonden: 'open deur', veilig: 'veilig' },
            nietTitel: 'Dit is geen open deur.',
            onderdelen: [
              { prop: 'laptop-open', x: 17.5, y: 44, b: 22, opschrift: 'Noor|ingelogd', tekst: 'Laptop zonder slot, nog ingelogd', verdacht: true, waarom: 'Wie langskomt, zit zo in het account van Noor.' },
              { prop: 'briefje', x: 44, y: 36, b: 11, opschrift: 'noor|2015', tekst: 'Briefje met het wachtwoord noor2015', verdacht: true, waarom: 'Een kort wachtwoord op een briefje is snel gestolen.' },
              { prop: 'usb', x: 36.5, y: 51.5, b: 13, opschrift: 'GRATIS', tekst: 'Gevonden stick met gratis spelletjes', verdacht: true, waarom: 'Op een vreemde stick zit soms een virus.' },
              { prop: 'gsm-bericht', x: 70, y: 56, b: 10.5, opschrift: 'Je won!|Klik', tekst: 'Bericht op de gsm: Je won! Klik hier', verdacht: true, waarom: 'Dit is phishing. Klik er niet op.' },
              { prop: 'tablet-slot', x: 87.5, y: 61, b: 15, tekst: 'Tablet met een slot op het scherm', verdacht: false, waarom: 'Goed zo. Het slot houdt anderen buiten.' },
              { prop: 'plant', x: 12.5, y: 15, b: 8, tekst: 'Plant op de plank', verdacht: false, waarom: 'Een plant is geen open deur.' },
              { prop: 'boeken', x: 27, y: 18.5, b: 11, tekst: 'Boeken op de plank', verdacht: false, waarom: 'Boeken zijn veilig.' },
              { prop: 'knuffel', x: 47, y: 84, b: 9, tekst: 'Knuffelbeer op de mat', verdacht: false, waarom: 'Een knuffel is geen open deur.' }
            ],
            uitleg: 'Alle deuren dicht! Zet een slot op je toestel. Hang je wachtwoord nergens op. Vertrouw geen vreemde stick of prijs.',
            stem: {
              vraag: 'Je vindt een stick op de speelplaats. Wat doe je?',
              opties: ['Ik steek hem in mijn laptop', 'Ik geef hem aan de juf of meester', 'Ik geef hem aan een vriend'],
              juist: 1,
              uitleg: 'Op een vreemde stick zit soms een virus. Geef hem af.'
            },
            gesprek: [
              'Welke open deur zie je soms thuis of in de klas?',
              'Hoe zet je een slot op je tablet of gsm?'
            ]
          },
          {
            type: 'verhaal',
            titel: 'Gehackt! Wat nu?',
            intro: 'Er gebeurt iets vreemds in Blokkenrijk. Kies wat jij doet.',
            doelenTitel: 'Jouw hackplan',
            doelen: [
              { id: 'vertel', icoon: '🗣️', tekst: 'Vertel het aan een volwassene' },
              { id: 'wachtwoord', icoon: '🔑', tekst: 'Maak een nieuw wachtwoord' },
              { id: 'meld', icoon: '🚩', tekst: 'Meld het bij de game' },
              { id: 'waarschuw', icoon: '📣', tekst: 'Waarschuw je vrienden' }
            ],
            start: 'h0',
            scenes: {
              h0: {
                beeld: '🔔',
                tekst: ['Je krijgt twee vreemde meldingen.', '“Je wachtwoord is gewijzigd.”', '“Je gaf 500 munten aan Speler_Z.”', 'Jij deed dat niet.'],
                vraag: 'Wat is er gebeurd?',
                keuzes: [
                  { tekst: 'Iemand heeft mijn account gehackt.', naar: 'h1' },
                  { tekst: 'Niets. De game doet raar.', naar: 'h0b' }
                ]
              },
              h0b: { soort: 'bijna', beeld: '🤔', tekst: ['Je wachtwoord veranderde zonder jou.', 'Dat is geen foutje. Dat is een hack.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'h0' }] },
              h1: {
                soort: 'goed', beeld: '🚨',
                tekst: ['Iemand zit in je account.', 'Je bent boos en een beetje bang.'],
                vraag: 'Wat doe je eerst?',
                keuzes: [
                  { tekst: 'Ik vertel het aan mama.', naar: 'h2', doel: 'vertel' },
                  { tekst: 'Ik zeg niets. Straks krijg ik straf.', naar: 'h1b' }
                ]
              },
              h1b: { soort: 'bijna', beeld: '🤐', tekst: ['De hacker speelt verder met jouw account.', 'Een volwassene helpt je. Je krijgt geen straf.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'h1' }] },
              h2: {
                soort: 'goed', beeld: '🗣️',
                tekst: ['Mama helpt je meteen.', 'Samen openen jullie de instellingen.'],
                vraag: 'Wat doen jullie eerst?',
                keuzes: [
                  { tekst: 'We maken een nieuw, sterk wachtwoord.', naar: 'h3', doel: 'wachtwoord' },
                  { tekst: 'We doen niets en wachten af.', naar: 'h2b' }
                ]
              },
              h2b: { soort: 'bijna', beeld: '⏳', tekst: ['De hacker kent je wachtwoord nog.', 'Hij steelt nog meer munten.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'h2' }] },
              h3: {
                soort: 'goed', beeld: '🔑',
                tekst: ['Je nieuwe wachtwoordzin is lang en sterk.', 'De hacker komt er niet meer in.'],
                vraag: 'Wat doe je nog?',
                keuzes: [
                  { tekst: 'We melden de hack bij de game.', naar: 'h4', doel: 'meld' },
                  { tekst: 'Ik hack zelf het account van de hacker.', naar: 'h3b' }
                ]
              },
              h3b: { soort: 'bijna', beeld: '🙅', tekst: ['Dan ben jij ook een hacker.', 'Hacken is verboden, ook als wraak.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'h3' }] },
              h4: {
                soort: 'goed', beeld: '🚩',
                tekst: ['De game geeft je munten terug.', 'De hacker stuurde ook berichten naar je vrienden.'],
                vraag: 'Wat doe je?',
                keuzes: [
                  { tekst: 'Ik waarschuw mijn vrienden: dat was ik niet.', naar: 'einde', doel: 'waarschuw' },
                  { tekst: 'Ik zeg niets tegen mijn vrienden.', naar: 'h4b' }
                ]
              },
              h4b: { soort: 'bijna', beeld: '😕', tekst: ['Je vrienden denken dat jij die berichten stuurde.', 'Sommigen klikken op een vreemde link.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'h4' }] },
              einde: { einde: true, beeld: '🛡️', tekst: ['Je account is weer van jou.', 'Je vrienden zijn gewaarschuwd.', 'Knap gedaan, agent!'] }
            },
            uitleg: 'Super! Je vertelde het en maakte een nieuw wachtwoord. Je meldde de hack en waarschuwde je vrienden.',
            stem: {
              vraag: 'Je account is gehackt. Wat doe je eerst?',
              opties: ['Niets zeggen', 'Het vertellen aan een volwassene', 'Zelf terughacken'],
              juist: 1,
              uitleg: 'Een volwassene helpt je. Samen maken jullie een nieuw wachtwoord.'
            },
            gesprek: [
              'Waarom is terughacken geen goed idee?',
              'Wie helpt jou als je gehackt bent?'
            ]
          },
          {
            type: 'chat',
            titel: 'Even in het account van Lotte?',
            app: { naam: 'Babbelbox', groep: 'Noah', icoon: '💬' },
            berichten: [
              { van: 'Noah', tijd: '16:00', tekst: 'Ik weet het wachtwoord van Lotte 😏' },
              { van: 'Noah', tijd: '16:00', tekst: 'Zullen we in haar account gaan? Voor de grap 😂' },
              { van: 'Noah', tijd: '16:01', tekst: 'Ze merkt het toch niet.' }
            ],
            vraag: 'Wat zeg je tegen Noah?',
            opties: ['Leuk, we kijken even rond.', 'Nee, dat is hacken. Dat is verboden.', 'We veranderen alleen haar profielfoto.'],
            juist: 1,
            hints: ['In iemands account gaan zonder toestemming is hacken.', null, 'Ook iets kleins veranderen is hacken.'],
            uitleg: 'Goed zo! In een account gaan zonder toestemming is hacken. Ook voor de grap. Zeg Lotte dat ze een nieuw wachtwoord kiest.',
            gesprek: [
              'Waarom is hacken verboden, ook voor de grap?',
              'Hoe voelt Lotte zich als iemand in haar account zit?'
            ]
          }
        ]
      },

      /* ---------------------------- SENIOR ---------------------------- */
      senior: {
        opdrachten: [
          {
            type: 'kaart',
            titel: 'Speurderskaart: de deuren van je account',
            intro: 'Hacken is binnendringen in een account of toestel zonder toestemming. Dat is strafbaar. Hackers zoeken een open deur. Zo sluit je ze.',
            items: [
              { icoon: '🔑', naam: 'Sterk en uniek wachtwoord', tekst: 'Een zwak of overal hetzelfde wachtwoord is de makkelijkste deur. Gebruik per account een andere wachtwoordzin.' },
              { icoon: '🎣', naam: 'Phishing herkennen', tekst: 'Een nepbericht lokt je naar een nagemaakte inlogpagina. Zo vul je zelf je wachtwoord in bij de hacker.' },
              { icoon: '📥', naam: 'Veilige downloads', tekst: 'Cheats, gratis munten en apps van vreemde sites bevatten soms schadelijke software. Haal apps enkel uit de appwinkel van je toestel.' },
              { icoon: '🔄', naam: 'Updates', tekst: 'Updates dichten gaten in apps en toestellen. Wie updates uitstelt, laat een deur open.' },
              { icoon: '🔐', naam: 'Tweestapsverificatie', tekst: 'Een extra code bij het inloggen. Zelfs met je wachtwoord komt een hacker dan niet binnen.' },
              { icoon: '📱', naam: 'Toestel op slot', tekst: 'Gebruik een schermslot en log uit op gedeelde computers.' }
            ]
          },
          {
            type: 'veeg',
            titel: 'Deur dicht of deur open?',
            opdracht: 'Welke gewoonte houdt hackers buiten en welke laat een deur open? Kies bij elke kaart.',
            categorieen: [
              { id: 'dicht', naam: 'Deur dicht', icoon: '🔒', tekst: 'Hackers blijven buiten' },
              { id: 'open', naam: 'Deur open', icoon: '🚪', tekst: 'Hackers komen binnen' }
            ],
            kaartjes: [
              { icoon: '🔐', tekst: 'Tweestapsverificatie aanzetten: een extra code bij het inloggen.', categorie: 'dicht', hint: 'Een tweede slot op de deur.' },
              { icoon: '🔄', tekst: 'Updates meteen installeren.', categorie: 'dicht', hint: 'Updates dichten gaten.' },
              { icoon: '🏪', tekst: 'Apps enkel uit de appwinkel van je toestel halen.', categorie: 'dicht', hint: 'Daar worden apps gecontroleerd.' },
              { icoon: '📱', tekst: 'Een schermslot met code gebruiken.', categorie: 'dicht', hint: 'Niemand opent zomaar je toestel.' },
              { icoon: '🔁', tekst: 'Overal hetzelfde wachtwoord gebruiken.', categorie: 'open', hint: 'Lekt het één keer, dan staan alle accounts open.' },
              { icoon: '🕹️', tekst: 'Cheats downloaden van een vreemde site.', categorie: 'open', hint: 'Cheats bevatten vaak schadelijke software.' },
              { icoon: '⏸️', tekst: 'Updates maandenlang uitstellen.', categorie: 'open', hint: 'De gaten blijven openstaan.' },
              { icoon: '🎣', tekst: 'Inloggen via een link in een onverwachte mail.', categorie: 'open', hint: 'Zo werkt phishing.' }
            ],
            uitleg: 'Goed gesorteerd! Tweestapsverificatie, updates, veilige apps en een schermslot houden hackers buiten. Hetzelfde wachtwoord overal, cheats, uitgestelde updates en phishinglinks zetten de deur open.',
            stem: {
              vraag: 'Een hacker kent je wachtwoord, maar je hebt tweestapsverificatie. Wat gebeurt er?',
              opties: ['De hacker komt meteen binnen', 'De hacker heeft ook de extra code nodig en komt niet binnen', 'Je account wordt gewist'],
              juist: 1,
              uitleg: 'Tweestapsverificatie is een tweede slot op de deur.'
            },
            gesprek: [
              'Welke deur laten kinderen het vaakst open, denk je?',
              'Waarom stellen mensen updates uit?'
            ]
          },
          {
            type: 'klik',
            titel: 'Hacksignalen op je tablet',
            weergave: 'raster',
            kader: { titel: 'Meldingen op je tablet', icoon: '🔔' },
            vraag: 'Tik op elke melding die wijst op een hack.',
            merk: { gevonden: 'hacksignaal', veilig: 'normaal' },
            nietTitel: 'Dit is een normale melding.',
            onderdelen: [
              { icoon: '🌍', tekst: 'Nieuwe login vanuit een land waar je nooit was', verdacht: true, waarom: 'Iemand anders logde in op jouw account.' },
              { icoon: '🎮', tekst: 'Arne is nu online', verdacht: false, waarom: 'Een gewone melding.' },
              { icoon: '🔑', tekst: 'Je wachtwoord werd gewijzigd', verdacht: true, waarom: 'Jij veranderde niets. Iemand anders wel.' },
              { icoon: '🔄', tekst: 'Update geïnstalleerd', verdacht: false, waarom: 'Goed nieuws: er is een gat gedicht.' },
              { icoon: '📤', tekst: 'Berichten verstuurd die jij niet schreef', verdacht: true, waarom: 'De hacker gebruikt je account om anderen op te lichten.' },
              { icoon: '⭐', tekst: 'Nieuw level vrijgespeeld', verdacht: false, waarom: 'Gewoon spelplezier.' },
              { icoon: '📱', tekst: 'Nieuw toestel gekoppeld: onbekend', verdacht: true, waarom: 'Een onbekend toestel heeft toegang tot je account.' },
              { icoon: '🔋', tekst: 'Batterij bijna leeg', verdacht: false, waarom: 'Tijd om op te laden, geen hack.' }
            ],
            uitleg: 'Goed gespeurd! Een vreemde login, een gewijzigd wachtwoord, berichten die je niet schreef en een onbekend toestel zijn hacksignalen.',
            stem: {
              vraag: 'Je ziet een login vanuit een onbekend land. Wat doe je eerst?',
              opties: ['Niets, dat is een foutje', 'Een volwassene halen en meteen je wachtwoord veranderen', 'De melding wissen'],
              juist: 1,
              uitleg: 'Snel handelen houdt de hacker buiten.'
            },
            gesprek: [
              'Welke melding vond je het duidelijkst?',
              'Waar zie je in een app welke toestellen ingelogd zijn?'
            ]
          },
          {
            type: 'chat',
            titel: 'Gratis munten met cheats',
            app: { naam: 'Babbelbox', groep: 'Klas 6B 🚀', icoon: '💬' },
            berichten: [
              { van: 'Bilal', tijd: '17:20', tekst: 'Ik heb een programma voor oneindig veel munten 🤑' },
              { van: 'Bilal', tijd: '17:20', tekst: 'Download het via blokkenrijk-cheats.vb' },
              { van: 'Bilal', tijd: '17:21', tekst: 'Je moet wel je gebruikersnaam en wachtwoord invullen.' },
              { van: 'Aya', tijd: '17:22', tekst: 'Is dat wel veilig? 🤔' }
            ],
            vraag: 'Wat doe je?',
            opties: ['Downloaden en meteen proberen', 'Niet downloaden: cheats van vreemde sites bevatten vaak schadelijke software en willen je wachtwoord', 'Downloaden maar een vals wachtwoord invullen'],
            juist: 1,
            hints: ['Het programma vraagt je wachtwoord. Daarmee neemt iemand je account over.', null, 'Ook zonder wachtwoord zet de download soms schadelijke software op je toestel.'],
            uitleg: 'Slim! Cheats en gratis munten van vreemde sites zijn een bekende deur voor hackers. Ze stelen je wachtwoord of zetten schadelijke software op je toestel. Waarschuw Bilal ook.',
            gesprek: [
              'Waarom zijn cheats zo verleidelijk?',
              'Waar haal je veilig apps en spelletjes?'
            ]
          },
          {
            type: 'verhaal',
            titel: 'Gehackt! Wat nu?',
            intro: 'Op een ochtend kom je niet meer in je account op Kiekje. Je vrienden krijgen vreemde berichten van jou.',
            doelenTitel: 'Jouw hackplan',
            doelen: [
              { id: 'vertel', icoon: '🗣️', tekst: 'Een volwassene inlichten' },
              { id: 'wachtwoord', icoon: '🔑', tekst: 'Account herstellen met een nieuw wachtwoord' },
              { id: 'overal', icoon: '🔁', tekst: 'Hetzelfde wachtwoord elders veranderen' },
              { id: 'tweestaps', icoon: '🔐', tekst: 'Tweestapsverificatie aanzetten' },
              { id: 'waarschuw', icoon: '📣', tekst: 'Vrienden waarschuwen en melden' }
            ],
            start: 'k1',
            scenes: {
              k1: {
                beeld: '🚨',
                tekst: ['Je wachtwoord werkt niet meer.', 'Lena stuurt je: “Waarom vraag jij mij om een code?”'],
                vraag: 'Wat doe je eerst?',
                keuzes: [
                  { tekst: 'Ik vertel het meteen aan mijn ouders.', naar: 'k2', doel: 'vertel' },
                  { tekst: 'Ik maak een nieuw account en vergeet het oude.', naar: 'k1b' }
                ]
              },
              k1b: { soort: 'bijna', beeld: '👻', tekst: ['Het oude account blijft in handen van de hacker.', 'Hij gebruikt het om je vrienden op te lichten.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'k1' }] },
              k2: {
                soort: 'goed', beeld: '🗣️',
                tekst: ['Je papa luistert en helpt.', 'Samen kiezen jullie in de app voor “Wachtwoord vergeten”.'],
                vraag: 'Wat doen jullie?',
                keuzes: [
                  { tekst: 'We herstellen het account via mail en kiezen een nieuwe, sterke wachtwoordzin.', naar: 'k3', doel: 'wachtwoord' },
                  { tekst: 'We kiezen opnieuw het oude wachtwoord, dat is makkelijk.', naar: 'k2b' }
                ]
              },
              k2b: { soort: 'bijna', beeld: '🔓', tekst: ['De hacker kent dat wachtwoord al.', 'Een uur later zit hij er weer in.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'k2' }] },
              k3: {
                soort: 'goed', beeld: '🔑',
                tekst: ['Je bent terug in je account.', 'Je gebruikte hetzelfde wachtwoord ook voor Blokkenrijk en je mail.'],
                vraag: 'Wat doe je?',
                keuzes: [
                  { tekst: 'Ik verander het daar ook. Overal een ander wachtwoord.', naar: 'k4', doel: 'overal' },
                  { tekst: 'Niets, alleen Kiekje was gehackt.', naar: 'k3b' }
                ]
              },
              k3b: { soort: 'bijna', beeld: '🗝️', tekst: ['De hacker probeert hetzelfde wachtwoord bij je andere accounts.', 'Je mail is nu ook in gevaar.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'k3' }] },
              k4: {
                soort: 'goed', beeld: '🔁',
                tekst: ['Al je accounts hebben nu een eigen wachtwoord.', 'In de instellingen zie je de optie tweestapsverificatie.'],
                vraag: 'Zet je ze aan?',
                keuzes: [
                  { tekst: 'Ja, dan heeft een hacker ook een extra code nodig.', naar: 'k5', doel: 'tweestaps' },
                  { tekst: 'Nee, dat is te veel moeite.', naar: 'k4b' }
                ]
              },
              k4b: { soort: 'bijna', beeld: '🚪', tekst: ['Wie je wachtwoord vindt, komt meteen binnen.', 'Een tweede slot houdt hackers tegen.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'k4' }] },
              k5: {
                soort: 'goed', beeld: '🔐',
                tekst: ['Je account heeft nu een tweede slot.', 'Je vrienden zijn nog in de war door de vreemde berichten.'],
                vraag: 'Wat doe je nog?',
                keuzes: [
                  { tekst: 'Ik waarschuw mijn vrienden en meld de hack bij Kiekje.', naar: 'einde', doel: 'waarschuw' },
                  { tekst: 'Ik zoek uit wie het was en hack hem terug.', naar: 'k5b' }
                ]
              },
              k5b: { soort: 'bijna', beeld: '⚖️', tekst: ['Terughacken is ook hacken en dus strafbaar.', 'Laat het zoeken naar de dader over aan Kiekje en aan volwassenen.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'k5' }] },
              einde: { einde: true, beeld: '🛡️', tekst: ['Je vrienden weten nu dat jij die berichten niet stuurde.', 'Kiekje blokkeert de hacker.', 'Je account is weer van jou en beter beveiligd dan voorheen.'] }
            },
            uitleg: 'Sterk hackplan! Je lichtte een volwassene in, herstelde je account, veranderde je wachtwoord overal, zette tweestapsverificatie aan en waarschuwde je vrienden.',
            stem: {
              vraag: 'Je gebruikte hetzelfde wachtwoord voor drie apps. Eén app is gehackt. Wat doe je?',
              opties: ['Enkel de gehackte app aanpassen', 'In alle drie de apps een nieuw en verschillend wachtwoord kiezen', 'Niets doen'],
              juist: 1,
              uitleg: 'Hackers proberen een gestolen wachtwoord overal. Daarom verander je het overal.'
            },
            gesprek: [
              'Waarom is terughacken geen oplossing?',
              'Wat is tweestapsverificatie, in je eigen woorden?'
            ]
          },
          {
            type: 'chat',
            titel: 'Het wachtwoord van de juf',
            app: { naam: 'Babbelbox', groep: 'Klas 6A 📚', icoon: '💬' },
            berichten: [
              { van: 'Rayan', tijd: '15:45', tekst: 'Ik zag het wachtwoord van de juf toen ze inlogde op het digibord 👀' },
              { van: 'Rayan', tijd: '15:45', tekst: 'Zullen we vanavond inloggen en onze punten aanpassen? 😎' },
              { van: 'Matteo', tijd: '15:46', tekst: 'Haha, niemand merkt het 😂' }
            ],
            vraag: 'Wat doe je?',
            opties: ['Meedoen, het is maar één keer', 'Niet doen: inloggen met andermans wachtwoord is hacken en strafbaar. Vertel het aan de juf zodat ze haar wachtwoord verandert.', 'Alleen even kijken, niets aanpassen'],
            juist: 1,
            hints: ['Ook één keer is hacken. En het is strafbaar.', null, 'Ook kijken zonder toestemming is binnendringen. Dat is hacken.'],
            uitleg: 'Goed gekozen! Inloggen met een wachtwoord dat niet van jou is, is hacken. Ook als je niets verandert. Door het te vertellen, help je de juf haar account te beschermen.',
            gesprek: [
              'Waarom is “alleen kijken” ook hacken?',
              'Wat doe je als je per ongeluk iemands wachtwoord ziet?'
            ],
            tip: 'Vertel dat hacken in België strafbaar is, ook voor jongeren. Leg de nadruk op respect voor andermans account, niet op straffen.'
          },
          {
            type: 'klik',
            titel: 'Beveiligingsinstellingen',
            weergave: 'menu',
            kader: { app: 'Kiekje', titel: 'Instellingen', icoon: '⚙️', menuTitel: 'Beveiliging: welke instellingen sluiten een deur?' },
            vraag: 'Tik op elke instelling die hackers buiten houdt.',
            merk: { gevonden: 'deur dicht', veilig: 'deur open' },
            nietTitel: 'Deze instelling laat een deur open.',
            onderdelen: [
              { icoon: '🔐', tekst: 'Tweestapsverificatie aanzetten', verdacht: true, waarom: 'Een extra code houdt hackers tegen, ook als ze je wachtwoord kennen.' },
              { icoon: '👁️', tekst: 'Wachtwoord tonen op het scherm', verdacht: false, waarom: 'Meekijkers zien zo je wachtwoord.' },
              { icoon: '🔄', tekst: 'Automatische updates aan', verdacht: true, waarom: 'Updates dichten gaten in de app.' },
              { icoon: '📥', tekst: 'Apps van onbekende bronnen toestaan', verdacht: false, waarom: 'Zo komen gevaarlijke apps op je toestel.' },
              { icoon: '🚪', tekst: 'Uitloggen op alle andere toestellen', verdacht: true, waarom: 'Zo gooi je een hacker uit je account.' },
              { icoon: '💾', tekst: 'Wachtwoord bewaren op elke computer', verdacht: false, waarom: 'Op gedeelde computers bewaar je nooit je wachtwoord.' },
              { icoon: '🔒', tekst: 'Schermslot met code', verdacht: true, waarom: 'Niemand opent zomaar je toestel.' }
            ],
            uitleg: 'Alle deuren dicht! Tweestapsverificatie, updates, uitloggen op andere toestellen en een schermslot houden hackers buiten.',
            stem: {
              vraag: 'Welke instelling helpt het best als een hacker je wachtwoord kent?',
              opties: ['Wachtwoord tonen', 'Tweestapsverificatie', 'Apps van onbekende bronnen toestaan'],
              juist: 1,
              uitleg: 'Met tweestapsverificatie heeft de hacker ook de extra code nodig.'
            },
            gesprek: [
              'Welke van deze instellingen staan bij jou al aan?',
              'Met wie kijk je je instellingen na?'
            ]
          }
        ],

        uitdaging: {
          type: 'chat',
          doel: 'tik',
          titel: 'Hoe kwam de hacker binnen?',
          intro: 'Extra uitdaging voor topspeurders. Finn werd gehackt. Hij vertelt wat hij de voorbije week deed. Zoek de open deuren.',
          app: { naam: 'Babbelbox', groep: 'Finn', icoon: '💬' },
          berichten: [
            { van: 'Finn', tijd: '18:00', tekst: 'Ik speel vooral ’s avonds Blokkenrijk.', waarom: 'Wanneer je speelt, is geen open deur.' },
            { van: 'Finn', tijd: '18:01', tekst: 'Ik gebruik voor alles hetzelfde wachtwoord, dat is makkelijk 😅', juist: true, waarom: 'Lekt het ergens, dan staan al je accounts open.' },
            { van: 'Finn', tijd: '18:01', tekst: 'Vorige week klikte ik op een mail over gratis skins en logde ik in.', juist: true, waarom: 'Dat was phishing. Zo stal de hacker zijn wachtwoord.' },
            { van: 'Finn', tijd: '18:02', tekst: 'Mijn favoriete level is level 12.', waarom: 'Een favoriet level is geen open deur.' },
            { van: 'Finn', tijd: '18:03', tekst: 'Updates stel ik altijd uit, die duren zo lang.', juist: true, waarom: 'Zonder updates blijven gaten openstaan.' },
            { van: 'Finn', tijd: '18:04', tekst: 'Mijn tablet heeft geen schermslot.', juist: true, waarom: 'Wie je tablet vastneemt, komt overal in.' },
            { van: 'Finn', tijd: '18:05', tekst: 'Ik speel altijd met mijn koptelefoon op.', waarom: 'Een koptelefoon is geen open deur.' }
          ],
          vraag: 'Tik op elk bericht dat een open deur toont.',
          uitleg: 'Topspeurder! Hetzelfde wachtwoord overal, een phishingmail, uitgestelde updates en geen schermslot. Vier open deuren voor de hacker.',
          stem: {
            vraag: 'Langs welke open deur stal de hacker Finns wachtwoord?',
            opties: ['De koptelefoon', 'De phishingmail over gratis skins', 'Level 12'],
            juist: 1,
            uitleg: 'Via de phishingmail vulde Finn zelf zijn wachtwoord in op een nepsite.'
          },
          gesprek: [
            'Welke deur sluit Finn best eerst?',
            'Welke tip geef jij aan Finn?'
          ]
        }
      }
    }
  },

  /* ================================================================== */
  /* MISSIE 6: PRIVACYSPEURDER                                           */
  /* ================================================================== */
  {
    nummer: 6,
    id: 'privacyspeurder',
    titel: 'Privacyspeurder',
    icoon: '🔍',
    kleur: '#FFD24D',
    omschrijving: 'Zoek de privacylekken in profielen en foto’s voor iemand anders ze vindt.',
    badge: { naam: 'Lekkenjager', icoon: '🕶️' },
    kernzin: 'Je adres, je school, je locatie en je volledige naam hou je privé.',
    leerkracht: {
      doel: 'Privacylekken herkennen in een profiel en op een foto: adres, schoolnaam, locatie en volledige naam. Weten welke info je wel en niet deelt.',
      duur: '50 minuten',
      spelvormen: ['Klikspeurder', 'Zoekplaat', 'Veegkaarten', 'Chatlezer', 'Keuzeverhaal']
    },
    briefing: {
      junior: [
        'Agent, sommige info hou je beter voor jezelf.',
        'Je adres, je school en je volledige naam zijn privé.',
        'Soms lekken ze toch uit. Op een profiel of op een foto.',
        'Jouw missie: zoek de lekken en dicht ze.'
      ],
      senior: [
        'Agent, wie jou online niet kent, hoort jou ook niet te kunnen vinden.',
        'Toch lekken kinderen vaak info zonder het te merken. Een schoolnaam in een bio, een huisnummer op een foto, een locatie bij een post.',
        'Losse puzzelstukjes vertellen samen veel over jou.',
        'Jouw missie: speur naar alle privacylekken in profielen en foto’s.'
      ]
    },
    niveaus: {

      /* ---------------------------- JUNIOR ---------------------------- */
      junior: {
        opdrachten: [
          {
            type: 'kaart',
            titel: 'Speurderskaart: dit hou je privé',
            intro: 'Deze vier dingen deel je niet online.',
            items: [
              { icoon: '🏠', naam: 'Je adres', tekst: 'Je straat en je huisnummer.' },
              { icoon: '🏫', naam: 'Je school', tekst: 'De naam van je school of je klas.' },
              { icoon: '📍', naam: 'Je locatie', tekst: 'Waar je nu bent.' },
              { icoon: '🆔', naam: 'Je volledige naam', tekst: 'Je voornaam én je achternaam samen.' }
            ]
          },
          {
            type: 'klik',
            titel: 'Het profiel van Lotte',
            weergave: 'profiel',
            kader: { app: 'Kiekje', titel: 'Profiel', icoon: '📸', avatar: '👧', volgers: '312 volgers' },
            vraag: 'Tik op de privacylekken in dit profiel.',
            merk: { gevonden: 'lek', veilig: 'oké' },
            nietTitel: 'Dit is geen lek.',
            onderdelen: [
              { soort: 'naam', tekst: 'Lotte Peeters', verdacht: true, waarom: 'Voornaam en achternaam samen. Een bijnaam is veiliger.' },
              { soort: 'handle', tekst: '@lotte_danst', verdacht: false, waarom: 'Een bijnaam zegt niet wie je bent.' },
              { soort: 'bio', tekst: 'Ik hou van dansen 💃 en pannenkoeken 🥞', verdacht: false, waarom: 'Wat je leuk vindt, deel je gerust.' },
              { soort: 'info', icoon: '🏫', tekst: 'Klas 4B, basisschool De Regenboog', verdacht: true, waarom: 'Nu weet iedereen waar je elke dag bent.' },
              { soort: 'info', icoon: '🏠', tekst: 'Molenstraat 12', verdacht: true, waarom: 'Je adres hou je altijd privé.' },
              { soort: 'post', icoon: '🐉', tekst: 'Mijn tekening van een draak', verdacht: false, waarom: 'Een tekening is veilig om te delen.' },
              { soort: 'post', icoon: '📍', tekst: 'Nu in de speeltuin van het Molenpark!', verdacht: true, waarom: 'Een vreemde weet nu waar je bent.' }
            ],
            uitleg: 'Alle lekken gevonden! Volledige naam, school, adres en locatie hou je privé. Hobby’s en tekeningen deel je gerust.',
            stem: {
              vraag: 'Welke info deelt Lotte zonder gevaar?',
              opties: ['Haar adres', 'Dat ze graag danst', 'Haar schoolnaam'],
              juist: 1,
              uitleg: 'Hobby’s zijn oké. Adres en school niet.'
            },
            gesprek: [
              'Waarom is een bijnaam veiliger dan je volledige naam?',
              'Wat staat er op jouw profiel?'
            ]
          },
          {
            type: 'veeg',
            titel: 'Delen of privé?',
            opdracht: 'Wat deel je online? Kies: delen of privé.',
            categorieen: [
              { id: 'delen', naam: 'Deel je gerust', icoon: '👍', tekst: 'Niet gevaarlijk' },
              { id: 'prive', naam: 'Hou je privé', icoon: '🔒', tekst: 'Zegt waar of wie je bent' }
            ],
            kaartjes: [
              { icoon: '🎨', tekst: 'Je lievelingskleur', categorie: 'delen', hint: 'Een kleur zegt niet waar je woont.' },
              { icoon: '🏠', tekst: 'Je adres', categorie: 'prive', hint: 'Met je adres vindt iemand je huis.' },
              { icoon: '🐶', tekst: 'Je favoriete dier', categorie: 'delen', hint: 'Dat is geen gevaar.' },
              { icoon: '🏫', tekst: 'De naam van je school', categorie: 'prive', hint: 'Dan weet iemand waar je elke dag bent.' },
              { icoon: '📞', tekst: 'Je gsm-nummer', categorie: 'prive', hint: 'Je nummer geef je enkel aan mensen die je kent.' },
              { icoon: '⚽', tekst: 'Dat je graag voetbalt', categorie: 'delen', hint: 'Een hobby deel je gerust.' }
            ],
            uitleg: 'Goed gesorteerd! Wat je leuk vindt, deel je gerust. Wat zegt waar of wie je bent, hou je privé.',
            stem: {
              vraag: 'Een vreemde vraagt je gsm-nummer. Wat doe je?',
              opties: ['Ik geef het', 'Ik geef het niet', 'Ik geef het nummer van mama'],
              juist: 1,
              uitleg: 'Je nummer en dat van je ouders geef je niet aan vreemden.'
            },
            gesprek: [
              'Wat is het verschil tussen een hobby en je adres?',
              'Aan wie geef je je gsm-nummer?'
            ]
          },
          {
            type: 'zoekplaat',
            titel: 'De foto voor het huis',
            kader: { titel: 'Foto van Kobe', icoon: '🖼️' },
            achtergrond: 'straat',
            bijschrift: 'Kobe wil deze foto posten: “Klaar voor school! 😎”',
            vraag: 'Tik op de privacylekken op de foto.',
            merk: { gevonden: 'lek', veilig: 'oké' },
            nietTitel: 'Dit is geen lek.',
            onderdelen: [
              { prop: 'huisnummer', x: 19, y: 33, b: 8, opschrift: '27', tekst: 'Huisnummer 27', verdacht: true, waarom: 'Met het huisnummer vindt iemand je huis.' },
              { prop: 'straatbord', x: 67.5, y: 62, b: 19, opschrift: 'Kerkstraat', tekst: 'Straatbord: Kerkstraat', verdacht: true, waarom: 'Een straatnaam toont waar je woont.' },
              { prop: 'kind', x: 39, y: 65.5, b: 18, opschrift: 'De|Linde', kleur: '#FFD24D', tekst: 'Trui: Basisschool De Linde', verdacht: true, waarom: 'Je trui verraadt je school.' },
              { prop: 'hond', x: 85, y: 84, b: 11, tekst: 'Hond', verdacht: false, waarom: 'Een hond is geen lek.' },
              { prop: 'boom', x: 89, y: 60, b: 15, tekst: 'Boom', verdacht: false, waarom: 'Een boom zegt niets over jou.' },
              { prop: 'fiets', x: 56, y: 84, b: 14, tekst: 'Fiets', verdacht: false, waarom: 'Een fiets is geen lek.' }
            ],
            uitleg: 'Goed gezien! Huisnummer, straatnaam en schooltrui. Kies een andere plek voor je foto.',
            stem: {
              vraag: 'Hoe maakt Kobe de foto veiliger?',
              opties: ['Hij zet er nog zijn adres bij', 'Hij neemt een foto zonder huisnummer, straatbord en schooltrui', 'Hij post hem voor iedereen'],
              juist: 1,
              uitleg: 'Zonder die lekken ziet niemand waar Kobe woont of naar school gaat.'
            },
            gesprek: [
              'Waar neem je best een foto die je wil posten?',
              'Waarop let je voor je een foto deelt?'
            ]
          },
          {
            type: 'chat',
            titel: 'Een vreemde vraag in de game',
            app: { naam: 'Blokkenrijk', groep: 'Chat met Speler_77', icoon: '🎮' },
            berichten: [
              { van: 'Speler_77', tijd: '16:40', tekst: 'Jij bouwt supermooie torens! 🏰' },
              { van: 'Speler_77', tijd: '16:41', tekst: 'In welke school zit jij?' },
              { van: 'Speler_77', tijd: '16:41', tekst: 'En in welke straat woon je? 😊' }
            ],
            vraag: 'Wat antwoord je?',
            opties: ['Ik zit in De Regenboog en woon in de Molenstraat.', 'Dat vertel ik niet online.', 'Ik stuur een foto van mijn school.'],
            juist: 1,
            hints: ['Je school en je straat zijn privé.', null, 'Een foto van je school verraadt ook waar je bent.'],
            uitleg: 'Goed zo! Je school en je straat vertel je niet online. Blijft iemand vragen? Vertel het aan een volwassene.',
            gesprek: [
              'Waarom wil een vreemde weten waar je woont?',
              'Wat doe je als iemand blijft aandringen?'
            ]
          }
        ]
      },

      /* ---------------------------- SENIOR ---------------------------- */
      senior: {
        opdrachten: [
          {
            type: 'kaart',
            titel: 'Speurderskaart: dit hou je privé',
            intro: 'Elk van deze puzzelstukjes vertelt iets over jou. Samen vertellen ze heel veel.',
            items: [
              { icoon: '🏠', naam: 'Adres', tekst: 'Straat en huisnummer. Ook een straatnaambord of brievenbus op een foto.' },
              { icoon: '🏫', naam: 'School en klas', tekst: 'Schoolnaam, het logo op je trui of de schoolpoort op de achtergrond.' },
              { icoon: '📍', naam: 'Locatie', tekst: 'Een locatie bij een post of foto. Zeker als je er nu bent.' },
              { icoon: '🆔', naam: 'Volledige naam', tekst: 'Voornaam en achternaam samen. Een bijnaam is veiliger.' },
              { icoon: '📞', naam: 'Gsm-nummer', tekst: 'Je nummer geef je enkel aan mensen die je in het echt kent.' },
              { icoon: '🎂', naam: 'Geboortedatum', tekst: 'Samen met je naam is dat een puzzelstuk voor oplichters.' }
            ]
          },
          {
            type: 'klik',
            titel: 'Het profiel van Rayan',
            weergave: 'profiel',
            kader: { app: 'Kiekje', titel: 'Profiel', icoon: '📸', avatar: '🧑', volgers: '1.204 volgers · openbaar' },
            vraag: 'Tik op alle privacylekken in dit profiel.',
            merk: { gevonden: 'lek', veilig: 'oké' },
            nietTitel: 'Dit is geen lek.',
            onderdelen: [
              { soort: 'naam', tekst: 'Rayan El Amrani', verdacht: true, waarom: 'Met voor- en achternaam vindt iemand je snel.' },
              { soort: 'handle', tekst: '@rayan.skate', verdacht: false, waarom: 'Een bijnaam is oké.' },
              { soort: 'bio', tekst: 'Skaten 🛹 | Gamen 🎮 | Pizza 🍕', verdacht: false, waarom: 'Hobby’s delen is oké.' },
              { soort: 'info', icoon: '🎂', tekst: 'Jarig op 14 maart 2014', verdacht: true, waarom: 'Geboortedatum en volledige naam samen zijn een puzzelstuk voor oplichters.' },
              { soort: 'info', icoon: '🏫', tekst: '6A Sint-Jozefschool', verdacht: true, waarom: 'Je school en klas tonen waar je elke dag bent.' },
              { soort: 'info', icoon: '📞', tekst: 'Gsm: 04xx xx xx xx', verdacht: true, waarom: 'Je gsm-nummer geef je enkel aan mensen die je in het echt kent.' },
              { soort: 'post', icoon: '🛹', tekst: 'Nieuwe trick geleerd!', verdacht: false, waarom: 'Een hobbyfoto zonder lekken is oké.' },
              { soort: 'post', icoon: '📍', tekst: 'Skatepark Zuid, elke woensdag om 14 uur', verdacht: true, waarom: 'Een vaste plek en tijd: een vreemde weet waar hij je vindt.' },
              { soort: 'post', icoon: '🎫', tekst: 'Mijn concertticket met naam en zitplaats', verdacht: true, waarom: 'Op het ticket staan je naam en waar je zit.' }
            ],
            uitleg: 'Alle lekken gevonden! Volledige naam, geboortedatum, school, gsm-nummer, een vaste plek en een ticket. Zet je profiel op privé en deel minder.',
            stem: {
              vraag: 'Welke instelling helpt Rayan het meest?',
              opties: ['Profiel op openbaar', 'Profiel op privé, alleen voor vrienden die hij kent', 'Meer volgers zoeken'],
              juist: 1,
              uitleg: 'Met een privéprofiel zien alleen mensen die je kent je posts.'
            },
            gesprek: [
              'Welke puzzelstukjes vertellen samen het meest over Rayan?',
              'Waarom is een vaste plek en tijd gevaarlijk?'
            ]
          },
          {
            type: 'zoekplaat',
            titel: 'Wat verraadt deze selfie?',
            kader: { titel: 'Selfie van Ines', icoon: '🖼️' },
            achtergrond: 'school',
            bijschrift: 'Ines wil posten: “Eerste dag in het 6de! 🎒” met locatie aan.',
            vraag: 'Tik op alle privacylekken op de foto.',
            merk: { gevonden: 'lek', veilig: 'oké' },
            nietTitel: 'Dit is geen lek.',
            onderdelen: [
              { prop: 'naambord', x: 50, y: 36, b: 30, opschrift: 'VBS Het Kompas', tekst: 'Naambord: VBS Het Kompas', verdacht: true, waarom: 'Het naambord verraadt je school.' },
              { prop: 'wolk', x: 82, y: 8, b: 14, tekst: 'Wolken', verdacht: false, waarom: 'Wolken zeggen niets over jou.' },
              { prop: 'kind', x: 50, y: 71, b: 17, kleur: '#B79BFF', haar: '#2B1B10', tekst: 'Ines lacht', verdacht: false, waarom: 'Een vrolijke selfie is oké.' },
              { prop: 'boekentas', x: 30, y: 85, b: 14, opschrift: 'Ines|Claes', tekst: 'Naamlabel op boekentas: Ines Claes', verdacht: true, waarom: 'Een naamlabel toont je volledige naam.' },
              { prop: 'jas', x: 73, y: 74, b: 13, opschrift: 'HK', tekst: 'Jas met schoollogo', verdacht: true, waarom: 'Een logo verraadt ook je school.' },
              { prop: 'locatie', x: 80, y: 93, b: 30, opschrift: 'Kompasstraat 3', tekst: 'Locatie aan: Kompasstraat 3', verdacht: true, waarom: 'Met locatie aan toont de foto precies waar je bent.' },
              { prop: 'bloemen', x: 11, y: 88, b: 11, tekst: 'Bloemen', verdacht: false, waarom: 'Geen lek.' }
            ],
            uitleg: 'Goed gezien! Naambord, naamlabel, schoollogo en locatie. Zet je locatie uit en kies een achtergrond zonder lekken.',
            stem: {
              vraag: 'Ines wil toch een foto van haar eerste schooldag delen. Wat is het veiligst?',
              opties: ['Met locatie aan, voor iedereen', 'Zonder locatie, zonder naambord en alleen voor vrienden', 'Met haar volledige naam in de tekst'],
              juist: 1,
              uitleg: 'Minder lekken en een kleiner publiek maken een post veiliger.'
            },
            gesprek: [
              'Welke lekken zie je pas als je goed kijkt?',
              'Hoe zet je de locatie uit bij een foto?'
            ]
          },
          {
            type: 'veeg',
            titel: 'Delen of privé?',
            opdracht: 'Wat deel je online gerust en wat hou je privé? Kies bij elke kaart.',
            categorieen: [
              { id: 'delen', naam: 'Deel je gerust', icoon: '👍', tekst: 'Zegt niet waar of wie je bent' },
              { id: 'prive', naam: 'Hou je privé', icoon: '🔒', tekst: 'Een puzzelstuk over jou' }
            ],
            kaartjes: [
              { icoon: '🎵', tekst: 'Je favoriete muziek', categorie: 'delen', hint: 'Muzieksmaak vertelt niet waar je bent.' },
              { icoon: '🎨', tekst: 'Een tekening die je maakte', categorie: 'delen', hint: 'Een tekening zonder naam is oké.' },
              { icoon: '🍳', tekst: 'Dat je graag kookt', categorie: 'delen', hint: 'Een hobby deel je gerust.' },
              { icoon: '🌅', tekst: 'Een foto van een zonsondergang', categorie: 'delen', hint: 'Geen huis, geen naam, geen school: oké.' },
              { icoon: '🆔', tekst: 'Je volledige naam met je geboortedatum', categorie: 'prive', hint: 'Samen een belangrijk puzzelstuk voor oplichters.' },
              { icoon: '🏠', tekst: 'Een foto van je huis met huisnummer', categorie: 'prive', hint: 'Zo vindt iemand je huis.' },
              { icoon: '✈️', tekst: 'Je locatie terwijl je op vakantie bent', categorie: 'prive', hint: 'Iedereen weet dan dat je huis leegstaat.' },
              { icoon: '🗓️', tekst: 'Het rooster van je sportclub met plaats en uur', categorie: 'prive', hint: 'Dan weet iemand wanneer je waar bent.' }
            ],
            uitleg: 'Goed gesorteerd! Interesses delen is oké. Info over wie je bent, waar je bent of wanneer je ergens bent, hou je privé.',
            stem: {
              vraag: 'Waarom post je vakantiefoto’s beter na je vakantie?',
              opties: ['Omdat ze dan mooier zijn', 'Omdat iedereen anders weet dat je huis leegstaat en waar je bent', 'Omdat het verboden is'],
              juist: 1,
              uitleg: 'Achteraf posten verraadt niet waar je nu bent.'
            },
            gesprek: [
              'Welke puzzelstukjes over jou staan online?',
              'Hoe kijk je samen met je ouders je instellingen na?'
            ]
          },
          {
            type: 'chat',
            doel: 'tik',
            titel: 'Lekken in de groepschat',
            intro: 'Dit is een openbare groep. Iedereen leest mee, ook mensen die je niet kent.',
            app: { naam: 'Babbelbox', groep: 'Openbare groep: Fans van Robo-Race 🤖', icoon: '💬' },
            berichten: [
              { van: 'Milan', tijd: '14:00', tekst: 'Wie heeft het nieuwe level al gehaald? 🤖', waarom: 'Een gewone vraag zonder lek.' },
              { van: 'Sofia', tijd: '14:02', tekst: 'Ik! Ik woon trouwens in de Lindelaan 8, kom gerust spelen 😄', juist: true, waarom: 'Een adres in een openbare groep leest iedereen.' },
              { van: 'Arne', tijd: '14:03', tekst: 'Cool! Mijn level 12 is ook gelukt 🎉', waarom: 'Over het spel praten is oké.' },
              { van: 'Jonas', tijd: '14:05', tekst: 'Ik zit nu alleen in de bib van Heidedorp. Wie komt battelen?', juist: true, waarom: 'Je deelt met vreemden waar je nu bent, en dat je alleen bent.' },
              { van: 'Aya', tijd: '14:06', tekst: 'Mijn gsm-nummer is 04xx xx xx xx, stuur me een berichtje!', juist: true, waarom: 'Je nummer deel je niet in een openbare groep.' },
              { van: 'Finn', tijd: '14:08', tekst: 'Tip: in level 13 moet je links springen 😉', waarom: 'Een speltip is oké.' }
            ],
            vraag: 'Tik op elk bericht met een privacylek.',
            uitleg: 'Goed gespeurd! Een adres, een locatie en een gsm-nummer horen niet in een openbare groep.',
            stem: {
              vraag: 'Wie leest mee in een openbare groep?',
              opties: ['Alleen je vrienden', 'Iedereen, ook mensen die je niet kent', 'Niemand'],
              juist: 1,
              uitleg: 'Openbaar betekent: voor iedereen. Deel daar nooit privé-info.'
            },
            gesprek: [
              'Hoe zie je of een groep openbaar is?',
              'Wat doe je als je per ongeluk iets privé deelde?'
            ]
          },
          {
            type: 'chat',
            titel: 'De vakantiefoto',
            app: { naam: 'Babbelbox', groep: 'Familie 🏖️', icoon: '💬' },
            berichten: [
              { van: 'Mama', tijd: '10:15', tekst: 'We zijn net aangekomen op de camping! ☀️' },
              { van: 'Jij', tijd: '10:16', tekst: 'Ik wil een foto van het zwembad posten op mijn profiel 😎' },
              { van: 'Mama', tijd: '10:17', tekst: 'Goed idee, maar denk eerst even na 😉' }
            ],
            vraag: 'Wat doe je met de foto?',
            opties: ['Nu posten met locatie aan, voor iedereen', 'Na de vakantie posten, zonder locatie en alleen voor vrienden', 'De naam van de camping en ons adres erbij zetten'],
            juist: 1,
            hints: ['Nu posten toont waar je bent en dat je huis leegstaat.', null, 'Een campingnaam en een adres zijn twee lekken.'],
            uitleg: 'Slim! Na de vakantie posten, zonder locatie en voor vrienden, houdt je familie veilig.',
            gesprek: [
              'Waarom wacht je beter met posten?',
              'Wie ziet jouw posts?'
            ]
          },
          {
            type: 'verhaal',
            titel: 'Je nieuwe account instellen',
            intro: 'Je maakt een account op Kiekje. Kies de juiste instellingen.',
            doelenTitel: 'Jouw privacy-instellingen',
            doelen: [
              { id: 'bijnaam', icoon: '🆔', tekst: 'Een bijnaam als gebruikersnaam' },
              { id: 'prive', icoon: '🔒', tekst: 'Profiel op privé' },
              { id: 'locatie', icoon: '📍', tekst: 'Locatie uit' },
              { id: 'volgers', icoon: '👥', tekst: 'Alleen mensen die je kent' }
            ],
            start: 'i1',
            scenes: {
              i1: {
                beeld: '📱',
                tekst: ['Kiekje vraagt: “Kies je gebruikersnaam.”'],
                vraag: 'Wat kies je?',
                keuzes: [
                  { tekst: 'Ines.Claes.2014', naar: 'i1b' },
                  { tekst: 'Ines_tekent', naar: 'i2', doel: 'bijnaam' }
                ]
              },
              i1b: { soort: 'bijna', beeld: '🆔', tekst: ['Nu staan je volledige naam en je geboortejaar in je gebruikersnaam.', 'Iedereen ziet dat bij elke reactie.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'i1' }] },
              i2: {
                soort: 'goed', beeld: '🎨',
                tekst: ['Mooie bijnaam!', 'Kiekje vraagt: “Wie ziet je profiel?”'],
                vraag: 'Wat kies je?',
                keuzes: [
                  { tekst: 'Iedereen (openbaar)', naar: 'i2b' },
                  { tekst: 'Alleen mijn volgers (privé)', naar: 'i3', doel: 'prive' }
                ]
              },
              i2b: { soort: 'bijna', beeld: '🌍', tekst: ['Nu ziet iedereen je foto’s.', 'Ook mensen die je helemaal niet kent.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'i2' }] },
              i3: {
                soort: 'goed', beeld: '🔒',
                tekst: ['Je profiel staat op privé.', 'Kiekje vraagt: “Wil je je locatie delen bij je posts?”'],
                vraag: 'Wat kies je?',
                keuzes: [
                  { tekst: 'Ja, altijd', naar: 'i3b' },
                  { tekst: 'Nee, locatie uit', naar: 'i4', doel: 'locatie' }
                ]
              },
              i3b: { soort: 'bijna', beeld: '📍', tekst: ['Bij elke foto staat nu waar je was.', 'Wie je posts bekijkt, ziet waar je woont en naar school gaat.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'i3' }] },
              i4: {
                soort: 'goed', beeld: '🚫',
                tekst: ['Je locatie staat uit.', 'Je krijgt een volgverzoek van Coole_Jan_12. Je kent hem niet.'],
                vraag: 'Wat doe je?',
                keuzes: [
                  { tekst: 'Accepteren, hoe meer volgers hoe beter.', naar: 'i4b' },
                  { tekst: 'Weigeren. Ik accepteer alleen mensen die ik in het echt ken.', naar: 'einde', doel: 'volgers' }
                ]
              },
              i4b: { soort: 'bijna', beeld: '👤', tekst: ['Een onbekende ziet nu al je privéfoto’s.', 'Je privé-instelling helpt niet meer.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'i4' }] },
              einde: { einde: true, beeld: '🛡️', tekst: ['Je account is klaar en veilig ingesteld!', 'Kijk samen met je ouders af en toe je instellingen na.'] }
            },
            uitleg: 'Topinstellingen! Een bijnaam, een privéprofiel, locatie uit en enkel volgers die je kent.',
            stem: {
              vraag: 'Een onbekende wil je volgen. Wat doe je?',
              opties: ['Accepteren', 'Weigeren', 'Je adres sturen'],
              juist: 1,
              uitleg: 'Accepteer enkel mensen die je in het echt kent.'
            },
            gesprek: [
              'Welke instelling is voor jou het belangrijkst?',
              'Waarom kijk je de instellingen samen met een volwassene na?'
            ]
          }
        ],

        uitdaging: {
          type: 'zoekplaat',
          titel: 'De kamer op de achtergrond',
          kader: { titel: 'Videogesprek van Bilal', icoon: '🖼️' },
          achtergrond: 'kamer',
          bijschrift: 'Bilal deelt deze screenshot in een openbare groep.',
          intro: 'Extra uitdaging voor topspeurders. De lekken zitten in de achtergrond. Kijk goed.',
          vraag: 'Tik op alle privacylekken.',
          merk: { gevonden: 'lek', veilig: 'oké' },
          nietTitel: 'Dit is geen lek.',
          onderdelen: [
            { prop: 'rooster', x: 13, y: 41, b: 17, opschrift: 'Zwemles|di 16 u|De Golf', tekst: 'Rooster: zwemles dinsdag 16 uur, zwembad De Golf', verdacht: true, waarom: 'Een rooster toont waar je wanneer bent.' },
            { prop: 'poster', x: 50, y: 26, b: 12, tekst: 'Poster van een ruimteschip', verdacht: false, waarom: 'Een poster zegt niets over waar je woont.' },
            { prop: 'medaille', x: 29, y: 41, b: 13, opschrift: 'Bilal|Haddad', tekst: 'Medaille: Bilal Haddad, Atletiekclub Zuid', verdacht: true, waarom: 'Volledige naam en club.' },
            { prop: 'kind-zwaait', x: 70, y: 76, b: 16, kleur: '#5CC8FF', haar: '#1E1410', tekst: 'Bilal zwaait', verdacht: false, waarom: 'Zwaaien is geen lek.' },
            { prop: 'brief', x: 45.5, y: 48, b: 17, opschrift: 'B. Haddad|Molenweg 8', tekst: 'Brief op het bureau met adres', verdacht: true, waarom: 'Op een brief staan je naam en je adres.' },
            { prop: 'schoolkaart', x: 88, y: 60, b: 17, opschrift: 'Bilal H.|klas 6B', tekst: 'Schoolkaart met foto en naam', verdacht: true, waarom: 'Een schoolkaart toont je naam, foto en school.' },
            { prop: 'console', x: 38, y: 90, b: 11, tekst: 'Spelcomputer', verdacht: false, waarom: 'Geen lek.' }
          ],
          uitleg: 'Topspeurder! Ook de achtergrond vertelt veel: rooster, medaille, brief en schoolkaart. Kijk altijd achter je voor je iets deelt.',
          stem: {
            vraag: 'Wat check je voor je een screenshot of foto deelt?',
            opties: ['Of je haar goed zit', 'Wat er op de achtergrond te zien is', 'Hoeveel likes je krijgt'],
            juist: 1,
            uitleg: 'Lekken zitten vaak in de achtergrond.'
          },
          gesprek: [
            'Wat zie je op de achtergrond als jij videobelt?',
            'Hoe maak je een achtergrond veiliger?'
          ]
        }
      }
    }
  },

  /* ================================================================== */
  /* MISSIE 7: ACHTER HET SCHERM                                         */
  /* Bewust algemene signalen, geen beangstigende of expliciete inhoud.  */
  /* ================================================================== */
  {
    nummer: 7,
    id: 'achter-het-scherm',
    titel: 'Achter het scherm',
    icoon: '🎭',
    kleur: '#FFA36B',
    omschrijving: 'Wie zit er achter het scherm? Herken nepprofielen en overgenomen accounts.',
    badge: { naam: 'Maskerkenner', icoon: '🎭' },
    kernzin: 'Doet iemand online raar of moet iets geheim blijven, vertel het altijd aan een volwassene die je vertrouwt.',
    leerkracht: {
      doel: 'Nepprofielen en overgenomen accounts herkennen aan algemene signalen: iemand doet zich anders voor, vraagt geheimhouding of wil naar een privéchat. Altijd een vertrouwde volwassene inlichten.',
      duur: '50 minuten',
      spelvormen: ['Chatlezer', 'Veegkaarten', 'Keuzeverhaal', 'Klikspeurder']
    },
    briefing: {
      junior: [
        'Agent, je bent bijna klaar met de opleiding.',
        'Online zie je niet wie er achter het scherm zit.',
        'Soms doet iemand zich anders voor.',
        'Jouw missie: herken de rode vlaggen en weet wie je helpt.'
      ],
      senior: [
        'Agent, dit is een van de belangrijkste missies.',
        'Achter een profiel zit soms iemand anders dan je denkt. Soms is het een nepprofiel. Soms gebruikt iemand het account van een vriend.',
        'Je hoeft niet alles te weten. Je moet wel de rode vlaggen kennen.',
        'Jouw missie: herken de signalen en weet altijd bij wie je terechtkan.'
      ]
    },
    niveaus: {

      /* ---------------------------- JUNIOR ---------------------------- */
      junior: {
        opdrachten: [
          {
            type: 'kaart',
            titel: 'Speurderskaart: rode vlaggen',
            intro: 'Zie je een rode vlag? Stop en vertel het.',
            items: [
              { icoon: '🎭', naam: 'Anders voordoen', tekst: 'Iemand zegt iets over zichzelf dat niet klopt.' },
              { icoon: '🤫', naam: 'Geheimpjes', tekst: 'Iemand zegt: vertel dit aan niemand.' },
              { icoon: '🚪', naam: 'Privéchat', tekst: 'Iemand wil alleen met jou chatten in een andere app.' },
              { icoon: '🗣️', naam: 'Altijd vertellen', tekst: 'Vertel het aan een volwassene die je vertrouwt.' }
            ]
          },
          {
            type: 'chat',
            titel: 'Een nieuwe vriend in de game',
            app: { naam: 'Blokkenrijk', groep: 'Chat met Sam_11', icoon: '🎮' },
            berichten: [
              { van: 'Sam_11', tijd: '17:00', tekst: 'Hoi! Jij speelt supergoed 😃' },
              { van: 'Sam_11', tijd: '17:02', tekst: 'Ik ben ook 9 jaar, net als jij.' },
              { van: 'Sam_11', tijd: '17:05', tekst: 'Zullen we in een andere app verder chatten? Alleen wij twee.' },
              { van: 'Sam_11', tijd: '17:05', tekst: 'Zeg het aan niemand, oké? 🤫' }
            ],
            vraag: 'Welke rode vlaggen zie je?',
            opties: ['Geen, Sam is gewoon vriendelijk.', 'Sam wil een privéchat en een geheim.', 'Sam speelt te goed.'],
            juist: 1,
            hints: ['Lees de laatste twee berichten nog eens.', null, 'Goed spelen is geen rode vlag. Kijk naar wat Sam vraagt.'],
            uitleg: 'Goed gezien! Een privéchat en een geheim zijn rode vlaggen. Stop met chatten en vertel het aan een volwassene.',
            gesprek: [
              'Waarom wil iemand dat je iets geheim houdt?',
              'Een verrassing is leuk. Welk geheim voelt niet goed?'
            ]
          },
          {
            type: 'veeg',
            titel: 'Oké of rode vlag?',
            opdracht: 'Lees elk kaartje. Is het oké of een rode vlag?',
            categorieen: [
              { id: 'oke', naam: 'Oké', icoon: '🟢', tekst: 'Gewoon samen spelen' },
              { id: 'vlag', naam: 'Rode vlag', icoon: '🚩', tekst: 'Vertel het aan een volwassene' }
            ],
            kaartjes: [
              { icoon: '🎮', tekst: 'Iemand zegt: “Goed gespeeld!”', categorie: 'oke', hint: 'Een compliment na een spel is gewoon.' },
              { icoon: '🤫', tekst: 'Iemand zegt: “Vertel dit aan niemand.”', categorie: 'vlag', hint: 'Een geheim dat raar voelt, is een rode vlag.' },
              { icoon: '🚪', tekst: 'Iemand zegt: “Kom naar een andere app, alleen wij twee.”', categorie: 'vlag', hint: 'Een privéchat in een andere app is een rode vlag.' },
              { icoon: '🏫', tekst: 'Je klasgenoot vraagt of je morgen meespeelt.', categorie: 'oke', hint: 'Je kent je klasgenoot in het echt.' },
              { icoon: '🎭', tekst: 'Iemand zegt dat hij 9 is, maar schrijft als een volwassene.', categorie: 'vlag', hint: 'Iets klopt niet. Iemand doet zich anders voor.' },
              { icoon: '👍', tekst: 'Iemand geeft een tip voor het spel.', categorie: 'oke', hint: 'Een speltip is gewoon.' }
            ],
            uitleg: 'Goed gesorteerd! Geheimen, een privéchat en iemand die zich anders voordoet zijn rode vlaggen.',
            stem: {
              vraag: 'Je ziet een rode vlag. Wat doe je?',
              opties: ['Alleen verder chatten', 'Stoppen en het aan een volwassene vertellen', 'Het geheim houden'],
              juist: 1,
              uitleg: 'Bij een rode vlag stop je. En je vertelt het altijd.'
            },
            gesprek: [
              'Welke volwassenen kan jij in vertrouwen nemen?',
              'Wat zeg je als je het wil vertellen?'
            ]
          },
          {
            type: 'verhaal',
            titel: 'Het geheim van Sam',
            intro: 'Sam_11 blijft je berichtjes sturen. Wat doe jij?',
            doelenTitel: 'Zo blijf je veilig',
            doelen: [
              { id: 'stop', icoon: '✋', tekst: 'Stop met chatten' },
              { id: 'vertel', icoon: '🗣️', tekst: 'Vertel het aan een volwassene' },
              { id: 'blokkeer', icoon: '🚫', tekst: 'Blokkeer en meld samen' }
            ],
            start: 'g1',
            scenes: {
              g1: {
                beeld: '🎮',
                tekst: ['Sam_11 schrijft: “Waarom antwoord je niet? We zijn toch vrienden?”', 'Je voelt je een beetje raar.'],
                vraag: 'Wat doe je?',
                keuzes: [
                  { tekst: 'Ik chat verder. Sam is toch lief?', naar: 'g1b' },
                  { tekst: 'Ik stop met chatten.', naar: 'g2', doel: 'stop' }
                ]
              },
              g1b: { soort: 'bijna', beeld: '😕', tekst: ['Sam vraagt opnieuw om een privéchat.', 'Het rare gevoel wordt groter.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'g1' }] },
              g2: {
                soort: 'goed', beeld: '✋',
                tekst: ['Goed zo. Je chat niet meer.', 'Maar je blijft eraan denken.'],
                vraag: 'Wat doe je nu?',
                keuzes: [
                  { tekst: 'Ik vertel het aan papa.', naar: 'g3', doel: 'vertel' },
                  { tekst: 'Ik zeg niets. Sam vroeg om het geheim te houden.', naar: 'g2b' }
                ]
              },
              g2b: { soort: 'bijna', beeld: '🤐', tekst: ['Een geheim dat raar voelt, hoef je niet te bewaren.', 'Vertellen is altijd goed.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'g2' }] },
              g3: {
                soort: 'goed', beeld: '🗣️',
                tekst: ['Papa luistert rustig.', 'Hij zegt: “Goed dat je het vertelt. Jij doet niets fout.”'],
                vraag: 'Wat doen jullie samen?',
                keuzes: [
                  { tekst: 'We blokkeren en melden Sam_11 in de game.', naar: 'einde', doel: 'blokkeer' },
                  { tekst: 'We sturen Sam een boos bericht.', naar: 'g3b' }
                ]
              },
              g3b: { soort: 'bijna', beeld: '💬', tekst: ['Dan blijft het contact bestaan.', 'Blokkeren en melden werkt beter.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'g3' }] },
              einde: { einde: true, beeld: '🛡️', tekst: ['Sam_11 is geblokkeerd en gemeld.', 'Je voelt je veilig en opgelucht.'] }
            },
            uitleg: 'Super! Je stopte en vertelde het aan papa. Samen blokkeerden jullie Sam.',
            stem: {
              vraag: 'Iemand zegt: “Vertel dit aan niemand.” Wat doe je?',
              opties: ['Het geheim houden', 'Het toch vertellen aan een volwassene', 'Het aan de hele klas vertellen'],
              juist: 1,
              uitleg: 'Een raar geheim vertel je altijd aan een volwassene.'
            },
            gesprek: [
              'Hoe voel je je als je een raar geheim moet bewaren?',
              'Wat zei papa goed in het verhaal?'
            ]
          },
          {
            type: 'chat',
            titel: 'Is dit Ines wel?',
            app: { naam: 'Babbelbox', groep: 'Ines', icoon: '💬' },
            berichten: [
              { van: 'Ines', tijd: '20:00', tekst: 'Hey. Kun je me 20 euro sturen?' },
              { van: 'Ines', tijd: '20:00', tekst: 'Het is dringend!!' },
              { van: 'Ines', tijd: '20:01', tekst: 'Zeg het niet tegen je ouders.' }
            ],
            vraag: 'Ines schrijft nooit zo. Wat doe je?',
            opties: ['Ik stuur het geld.', 'Ik stuur niets en vraag het aan Ines in het echt.', 'Ik stuur mijn wachtwoord zodat zij kan betalen.'],
            juist: 1,
            hints: ['Ines vraagt nooit zo om geld. Iemand anders gebruikt haar account.', null, 'Je wachtwoord geef je nooit.'],
            uitleg: 'Slim! Iemand anders gebruikt het account van Ines. Vraag het Ines in het echt en vertel het aan een volwassene.',
            gesprek: [
              'Hoe merk je dat een vriend anders schrijft dan normaal?',
              'Hoe waarschuw je Ines?'
            ]
          }
        ]
      },

      /* ---------------------------- SENIOR ---------------------------- */
      senior: {
        opdrachten: [
          {
            type: 'kaart',
            titel: 'Speurderskaart: rode vlaggen',
            intro: 'Eén rode vlag is genoeg om te stoppen en het te vertellen.',
            items: [
              { icoon: '🎭', naam: 'Anders voordoen', tekst: 'Iemand zegt dat hij 11 is, maar zijn verhaal klopt niet. Of een nieuw profiel zonder vrienden die je kent.' },
              { icoon: '🤫', naam: 'Geheimhouding', tekst: 'Iemand zegt: “Dit blijft tussen ons.” Een echte vriend vraagt je nooit om geheimen voor je ouders.' },
              { icoon: '🚪', naam: 'Privéchat', tekst: 'Iemand wil weg uit de groep of de game, naar een privéchat in een andere app.' },
              { icoon: '🔄', naam: 'Overgenomen account', tekst: 'Een vriend schrijft opeens anders, vraagt een code of geld, of heeft haast.' },
              { icoon: '🗣️', naam: 'Altijd vertellen', tekst: 'Voelt iets raar? Vertel het aan een volwassene. Jij krijgt nooit de schuld.' }
            ]
          },
          {
            type: 'klik',
            titel: 'Wie is Jens_12?',
            weergave: 'profiel',
            kader: { app: 'Kiekje', titel: 'Vriendschapsverzoek', icoon: '📸', avatar: '😎', volgers: '3 volgers' },
            vraag: 'Tik op de rode vlaggen in dit profiel.',
            merk: { gevonden: 'rode vlag', veilig: 'oké' },
            nietTitel: 'Dit is geen rode vlag.',
            onderdelen: [
              { soort: 'naam', tekst: 'Jens', verdacht: false, waarom: 'Een voornaam is normaal.' },
              { soort: 'handle', tekst: '@jens_12_voetbal', verdacht: false, waarom: 'Een gewone gebruikersnaam.' },
              { soort: 'bio', tekst: 'Ik ben 12 | voetbal ⚽', verdacht: false, waarom: 'Een leeftijd en een hobby zeggen niet of het klopt. Kijk naar de andere signalen.' },
              { soort: 'info', icoon: '🗓️', tekst: 'Account gemaakt: 2 dagen geleden', verdacht: true, waarom: 'Een gloednieuw account dat meteen veel kinderen toevoegt, is een signaal.' },
              { soort: 'info', icoon: '👥', tekst: '0 gemeenschappelijke vrienden', verdacht: true, waarom: 'Niemand die jij kent, kent Jens.' },
              { soort: 'info', icoon: '📨', tekst: 'Stuurde vandaag 40 vriendschapsverzoeken', verdacht: true, waarom: 'Iemand die zomaar veel onbekende kinderen toevoegt, is verdacht.' },
              { soort: 'post', icoon: '🖼️', tekst: 'Profielfoto lijkt van internet geplukt', verdacht: true, waarom: 'Een foto van internet zegt niets over wie er achter het scherm zit.' },
              { soort: 'post', icoon: '⚽', tekst: 'Voetbalfilmpje', verdacht: false, waarom: 'Een gewone post.' }
            ],
            uitleg: 'Goed gespeurd! Nieuw account, geen gemeenschappelijke vrienden, veel verzoeken en een foto van internet. Accepteer niet en vertel het aan een volwassene.',
            stem: {
              vraag: 'Jens wil je vriend worden. Wat doe je?',
              opties: ['Accepteren, hij lijkt leuk', 'Weigeren en het aan een volwassene tonen', 'Hem je gsm-nummer sturen'],
              juist: 1,
              uitleg: 'Accepteer alleen mensen die je in het echt kent.'
            },
            gesprek: [
              'Waarom zegt een profiel niet altijd de waarheid?',
              'Hoe weet je zeker wie iemand is?'
            ]
          },
          {
            type: 'chat',
            titel: 'Veel complimentjes',
            app: { naam: 'Blokkenrijk', groep: 'Chat met Lucas_Pro', icoon: '🎮' },
            berichten: [
              { van: 'Lucas_Pro', tijd: '18:10', tekst: 'Jij bent de beste bouwer die ik ken 🤩' },
              { van: 'Lucas_Pro', tijd: '18:12', tekst: 'Ik geef je gratis munten omdat je zo cool bent.' },
              { van: 'Lucas_Pro', tijd: '18:15', tekst: 'Jouw ouders snappen games toch niet. Dit blijft tussen ons 🤫' },
              { van: 'Lucas_Pro', tijd: '18:16', tekst: 'Kom naar mijn privéchat in een andere app, daar is het rustiger.' }
            ],
            vraag: 'Welke rode vlaggen zie je?',
            opties: ['Geen, Lucas is gewoon vrijgevig', 'Geheimhouding tegenover je ouders en een privéchat in een andere app', 'Hij gebruikt te veel emoji’s'],
            juist: 1,
            hints: ['Cadeautjes en complimentjes lijken lief. Kijk naar wat Lucas daarna vraagt.', null, 'Emoji’s zijn geen signaal. Lees de laatste twee berichten.'],
            uitleg: 'Goed gezien! Iemand die je bij je ouders weghaalt en een privéchat wil, is een rode vlag. Stop het gesprek en vertel het aan een volwassene.',
            gesprek: [
              'Waarom geeft iemand je eerst complimentjes en cadeautjes?',
              'Waarom wil iemand je weghalen uit een groep of game?'
            ],
            tip: 'Blijf bij algemene signalen. Benadruk dat een kind nooit schuld heeft en dat vertellen altijd goed is, ook later.'
          },
          {
            type: 'veeg',
            titel: 'Oké of rode vlag?',
            opdracht: 'Lees elk kaartje. Is het oké of een rode vlag?',
            categorieen: [
              { id: 'oke', naam: 'Oké', icoon: '🟢', tekst: 'Gewoon contact' },
              { id: 'vlag', naam: 'Rode vlag', icoon: '🚩', tekst: 'Stop en vertel het' }
            ],
            kaartjes: [
              { icoon: '🏫', tekst: 'Een klasgenoot vraagt in de klasgroep wie meedoet met de quiz.', categorie: 'oke', hint: 'Je kent je klasgenoot en de vraag is open voor iedereen.' },
              { icoon: '🎮', tekst: 'Een speler zegt “gg” na de wedstrijd.', categorie: 'oke', hint: 'Gg betekent goed gespeeld. Dat is gewoon sportief.' },
              { icoon: '👦', tekst: 'Je neef vraagt hoe het met je gaat.', categorie: 'oke', hint: 'Je kent je neef in het echt.' },
              { icoon: '💡', tekst: 'Iemand geeft een speltip in de openbare chat.', categorie: 'oke', hint: 'Een tip voor iedereen is gewoon.' },
              { icoon: '🤫', tekst: 'Iemand zegt: “Vertel je ouders niets over onze gesprekken.”', categorie: 'vlag', hint: 'Geheimen voor je ouders zijn een rode vlag.' },
              { icoon: '🚪', tekst: 'Iemand zegt: “Zullen we verder praten in een andere app? Alleen wij.”', categorie: 'vlag', hint: 'Een privéchat in een andere app is een rode vlag.' },
              { icoon: '🎭', tekst: 'Iemand zegt dat hij 11 is, maar weet niets over school.', categorie: 'vlag', hint: 'Zijn verhaal klopt niet.' },
              { icoon: '🔄', tekst: 'Je beste vriend vraagt opeens om de code die je per sms kreeg.', categorie: 'vlag', hint: 'Een vriend vraagt nooit om een code. Zijn account is misschien overgenomen.' }
            ],
            uitleg: 'Goed gesorteerd! Geheimhouding, een privéchat, iemand die zich anders voordoet of een vriend die opeens codes vraagt: rode vlaggen.',
            stem: {
              vraag: 'Welke zin is een rode vlag?',
              opties: ['“Goed gespeeld!”', '“Dit blijft tussen ons, zeg niets tegen je ouders.”', '“Wie doet mee met de quiz?”'],
              juist: 1,
              uitleg: 'Iemand die wil dat je iets verzwijgt voor je ouders, is een rode vlag.'
            },
            gesprek: [
              'Wat is een goed geheim en wat is een slecht geheim?',
              'Wat doe je als je twijfelt?'
            ]
          },
          {
            type: 'chat',
            doel: 'tik',
            titel: 'Een overgenomen account',
            intro: 'Ines is je vriendin. Ze schrijft altijd met veel uitroeptekens en hartjes.',
            app: { naam: 'Babbelbox', groep: 'Ines', icoon: '💬' },
            berichten: [
              { scheiding: 'Gisteren' },
              { van: 'Ines', tijd: '16:00', tekst: 'Hiii!!! Zie ik je morgen op de speelplaats?? 💕💕', waarom: 'Zo schrijft Ines altijd.' },
              { van: 'Jij', tijd: '16:02', tekst: 'Ja, tot morgen!', waarom: 'Dit is jouw eigen bericht.' },
              { scheiding: 'Vandaag' },
              { van: 'Ines', tijd: '02:13', tekst: 'Hallo. Ik heb een vraag.', juist: true, waarom: 'Om 2 uur ’s nachts en zonder hartjes. Zo schrijft Ines niet.' },
              { van: 'Ines', tijd: '02:14', tekst: 'Stuur mij de code die je zo per sms krijgt.', juist: true, waarom: 'Een vriend vraagt nooit om een code. Daarmee neemt iemand jouw account over.' },
              { van: 'Ines', tijd: '02:14', tekst: 'Snel. En zeg het tegen niemand.', juist: true, waarom: 'Haast en geheimhouding zijn rode vlaggen.' }
            ],
            vraag: 'Tik op elk bericht dat niet bij Ines past.',
            uitleg: 'Goed gespeurd! Het tijdstip, de schrijfstijl, de code, de haast en het geheim passen niet bij Ines. Haar account is waarschijnlijk overgenomen.',
            stem: {
              vraag: 'Wat doe je eerst?',
              opties: ['De code sturen', 'Niets sturen en Ines op een andere manier waarschuwen', 'Ines uitschelden'],
              juist: 1,
              uitleg: 'Waarschuw Ines in het echt of via iemand anders. Vertel het ook aan een volwassene.'
            },
            gesprek: [
              'Hoe krijgt Ines haar account terug?',
              'Wat doe jij als jouw account overgenomen wordt?'
            ]
          },
          {
            type: 'verhaal',
            titel: 'Het nieuwe online vriendje',
            intro: 'Je speelt al een week online met Mila_10. Ze is grappig en lief.',
            doelenTitel: 'Jouw veiligheidsplan',
            doelen: [
              { id: 'twijfel', icoon: '🧐', tekst: 'Let op rode vlaggen' },
              { id: 'stop', icoon: '✋', tekst: 'Stop het gesprek' },
              { id: 'vertel', icoon: '🗣️', tekst: 'Vertel het aan een volwassene' },
              { id: 'meld', icoon: '🚩', tekst: 'Blokkeer en meld samen' }
            ],
            start: 'm1',
            scenes: {
              m1: {
                beeld: '🎮',
                tekst: ['Mila_10 schrijft: “Jij bent mijn beste online vriendin.”', '“Kom naar een andere app. Daar kunnen we privé praten.”'],
                vraag: 'Wat denk je?',
                keuzes: [
                  { tekst: 'Leuk, een beste vriendin! Ik ga meteen.', naar: 'm1b' },
                  { tekst: 'Hm, een privéchat in een andere app is een rode vlag.', naar: 'm2', doel: 'twijfel' }
                ]
              },
              m1b: { soort: 'bijna', beeld: '🚪', tekst: ['In de andere app kijkt niemand mee.', 'Daar is het moeilijker om hulp te krijgen of iemand te melden.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'm1' }] },
              m2: {
                soort: 'goed', beeld: '🧐',
                tekst: ['Goed opgemerkt.', 'Mila schrijft: “Je ouders hoeven dit niet te weten. Dit blijft tussen ons, oké?”'],
                vraag: 'Wat doe je?',
                keuzes: [
                  { tekst: 'Ik beloof het geheim te houden.', naar: 'm2b' },
                  { tekst: 'Ik stop het gesprek.', naar: 'm3', doel: 'stop' }
                ]
              },
              m2b: { soort: 'bijna', beeld: '🤐', tekst: ['Mila vraagt steeds meer geheimpjes.', 'Je voelt je er niet goed bij.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'm2' }] },
              m3: {
                soort: 'goed', beeld: '✋',
                tekst: ['Je antwoordt niet meer.', 'Toch blijf je eraan denken. Je twijfelt of je het moet vertellen.'],
                vraag: 'Wat doe je?',
                keuzes: [
                  { tekst: 'Ik vertel het aan mijn mama, ook al vroeg Mila om niets te zeggen.', naar: 'm4', doel: 'vertel' },
                  { tekst: 'Ik vertel het niet. Straks mag ik niet meer gamen.', naar: 'm3b' }
                ]
              },
              m3b: { soort: 'bijna', beeld: '🎒', tekst: ['Je draagt alles alleen.', 'Een volwassene wil helpen, niet straffen. Jij doet niets fout.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'm3' }] },
              m4: {
                soort: 'goed', beeld: '🗣️',
                tekst: ['Mama luistert. Ze is blij dat je het vertelt.', 'Ze zegt: “Wie jou om geheimen voor ons vraagt, is geen echte vriend.”'],
                vraag: 'Wat doen jullie samen?',
                keuzes: [
                  { tekst: 'We blokkeren en melden Mila_10 in de game.', naar: 'einde', doel: 'meld' },
                  { tekst: 'We wachten af wat Mila nog stuurt.', naar: 'm4b' }
                ]
              },
              m4b: { soort: 'bijna', beeld: '⏳', tekst: ['Mila blijft berichtjes sturen.', 'Blokkeren en melden beschermt jou en andere kinderen.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'm4' }] },
              einde: { einde: true, beeld: '🛡️', tekst: ['Mila_10 is geblokkeerd en gemeld.', 'Mama en jij spreken af: bij een raar gevoel praten jullie erover.', 'Je voelt je veilig.'] }
            },
            uitleg: 'Je volgde je veiligheidsplan: rode vlaggen zien, stoppen, vertellen en samen blokkeren en melden.',
            stem: {
              vraag: 'Waarom is vertellen altijd goed, ook als iemand om een geheim vroeg?',
              opties: ['Omdat je dan in de problemen komt', 'Omdat een volwassene je helpt en jij nooit de schuld hebt', 'Omdat het niet uitmaakt'],
              juist: 1,
              uitleg: 'Je doet nooit iets fout door hulp te vragen.'
            },
            gesprek: [
              'Waarom vroeg Mila om een geheim?',
              'Met wie praat jij als je je raar voelt over iets online?'
            ]
          },
          {
            type: 'chat',
            titel: 'Hanne durft het niet',
            app: { naam: 'Babbelbox', groep: 'Hanne', icoon: '💬' },
            berichten: [
              { van: 'Hanne', tijd: '19:00', tekst: 'Mag ik je iets vertellen?' },
              { van: 'Hanne', tijd: '19:01', tekst: 'Iemand online stuurt me rare berichten. Ik vond het eerst leuk.' },
              { van: 'Hanne', tijd: '19:01', tekst: 'Nu durf ik het niet meer te zeggen. Ik ben bang dat ik op mijn kop krijg 😟' }
            ],
            vraag: 'Wat zeg je tegen Hanne?',
            opties: ['“Je hebt zelf geantwoord, dus het is jouw fout.”', '“Het is nooit jouw schuld. Vertel het aan een volwassene die je vertrouwt. Ik ga mee als je wil.”', '“Wis gewoon alles en vergeet het.”'],
            juist: 1,
            hints: ['Het is nooit de schuld van het kind. Wat helpt Hanne?', null, 'Wissen helpt niet. Een volwassene helpt Hanne beter met de berichten erbij.'],
            uitleg: 'Wat een goede vriend ben jij! Hanne doet niets fout. Samen naar een volwassene gaan maakt het makkelijker. Ze kan ook Awel of Child Focus bellen.',
            gesprek: [
              'Waarom durven kinderen soms niets te zeggen?',
              'Hoe help jij een vriend om iets te vertellen?'
            ],
            tip: 'Herhaal dat leerlingen altijd bij jou terechtkunnen. Volg het kader in de handleiding als een leerling iets persoonlijks meldt.'
          }
        ],

        uitdaging: {
          type: 'chat',
          doel: 'tik',
          titel: 'Vind alle rode vlaggen',
          intro: 'Extra uitdaging voor topspeurders. Dit gesprek lijkt onschuldig. Vind alle rode vlaggen.',
          app: { naam: 'Blokkenrijk', groep: 'Chat met Max_Gamer', icoon: '🎮' },
          berichten: [
            { van: 'Max_Gamer', tijd: '15:00', tekst: 'Hey! Goed gespeeld daarnet 👍', waarom: 'Een compliment na een spel is normaal.' },
            { van: 'Jij', tijd: '15:01', tekst: 'Dank je! Jij ook.', waarom: 'Dit is jouw eigen bericht.' },
            { van: 'Max_Gamer', tijd: '15:03', tekst: 'Ik ben ook 11. In welk leerjaar zit jij?', waarom: 'Dit is op zich een gewone vraag. Let op wat volgt.' },
            { van: 'Max_Gamer', tijd: '15:05', tekst: 'Ik ga niet meer naar school, ik werk al.', juist: true, waarom: 'Een kind van 11 werkt niet. Zijn verhaal klopt niet.' },
            { van: 'Max_Gamer', tijd: '15:06', tekst: 'Grapje haha. Zullen we even op een andere app videobellen?', juist: true, waarom: 'Weg uit de game naar een andere app is een rode vlag.' },
            { van: 'Max_Gamer', tijd: '15:07', tekst: 'Wis dit gesprek straks, oké? Dat is beter voor ons allebei.', juist: true, waarom: 'Vragen om sporen te wissen is geheimhouding.' },
            { van: 'Max_Gamer', tijd: '15:08', tekst: 'Ik moet nu eten, tot straks!', waarom: 'Een gewoon bericht.' }
          ],
          vraag: 'Tik op elk bericht met een rode vlag.',
          uitleg: 'Topspeurder! Een verhaal dat niet klopt, een andere app en een vraag om te wissen. Stop het gesprek, wis niets en vertel het aan een volwassene.',
          stem: {
            vraag: 'Max vraagt om het gesprek te wissen. Wat doe je?',
            opties: ['Wissen, zoals hij vraagt', 'Niets wissen en het aan een volwassene tonen', 'Het gesprek naar de klas sturen'],
            juist: 1,
            uitleg: 'Bewaar het gesprek. Een volwassene bekijkt het dan en meldt het.'
          },
          gesprek: [
            'Welke rode vlag vond jij het moeilijkst?',
            'Waarom wil Max dat je het gesprek wist?'
          ]
        }
      }
    }
  },

  /* ================================================================== */
  /* MISSIE 8: DE GROTE ZAAK (slotmissie, alle thema's samen)            */
  /* ================================================================== */
  {
    nummer: 8,
    id: 'de-grote-zaak',
    titel: 'De grote zaak',
    icoon: '🗂️',
    kleur: '#C6F560',
    omschrijving: 'De slotmissie. Alles wat je leerde, komt terug in één grote zaak.',
    badge: { naam: 'Zaakoplosser', icoon: '🏆' },
    kernzin: 'Stop, denk na en praat erover. Zo blijf je veilig en vriendelijk online.',
    leerkracht: {
      doel: 'Alle thema’s herhalen en toepassen in één verhaal: cyberpesten, phishing, wachtwoorden, hacken, privacy en nepprofielen.',
      duur: '50 minuten',
      spelvormen: ['Veegkaarten', 'Zoekplaat', 'Keuzeverhaal', 'Chatlezer', 'Klikspeurder']
    },
    briefing: {
      junior: [
        'Agent, dit is je slotmissie!',
        'Nina zit ook in de academie. Ze beleeft een rare week.',
        'Alles wat je leerde, heb je nu nodig.',
        'Jouw missie: help Nina en los de grote zaak op.'
      ],
      senior: [
        'Agent, dit is de slotmissie van je opleiding.',
        'Nina, een agent van de academie, beleeft een rampweek. Een nepbericht, een lek tijdens een livestream, gemene berichten, een gehackt account en een vreemde nieuwe volger.',
        'Alles wat je in de vorige missies leerde, heb je nu nodig.',
        'Jouw missie: help Nina dag na dag en los de grote zaak op.'
      ]
    },
    niveaus: {

      /* ---------------- JUNIOR: 4 opdrachten ---------------- */
      junior: {
        opdrachten: [
          {
            type: 'kaart',
            titel: 'Speurderskaart: alles op een rij',
            intro: 'Dit leerde je in de academie. Kijk nog eens goed.',
            items: [
              { icoon: '🛡️', naam: 'Pesten', tekst: 'Zeg stop. Blokkeer. Vertel het aan een volwassene.' },
              { icoon: '🎣', naam: 'Phishing', tekst: 'Te mooi om waar te zijn? Klik niet.' },
              { icoon: '🔐', naam: 'Wachtwoord', tekst: 'Lang, geheim en overal anders.' },
              { icoon: '🚨', naam: 'Hacken', tekst: 'Sluit je deuren. Meld een hack meteen.' },
              { icoon: '🕶️', naam: 'Privacy', tekst: 'Adres, school en locatie hou je privé.' },
              { icoon: '🎭', naam: 'Onbekenden', tekst: 'Een geheim dat niet goed voelt? Vertel het.' }
            ]
          },
          {
            type: 'veeg',
            titel: 'Slim of riskant?',
            opdracht: 'Nina twijfelt. Help haar kiezen: slim of riskant?',
            categorieen: [
              { id: 'slim', naam: 'Slim', icoon: '👍', tekst: 'Dit is veilig' },
              { id: 'riskant', naam: 'Riskant', icoon: '⚠️', tekst: 'Dit is gevaarlijk' }
            ],
            kaartjes: [
              { icoon: '🔐', tekst: 'Een lange wachtwoordzin kiezen.', categorie: 'slim', hint: 'Een lang wachtwoord is sterk.' },
              { icoon: '🎁', tekst: 'Klikken op “Je won een gsm!”', categorie: 'riskant', hint: 'Te mooi om waar te zijn. Dat is phishing.' },
              { icoon: '📍', tekst: 'Je locatie delen met iedereen.', categorie: 'riskant', hint: 'Dan weet iedereen waar je bent.' },
              { icoon: '🚫', tekst: 'Een pester blokkeren.', categorie: 'slim', hint: 'Blokkeren houdt de pester weg.' },
              { icoon: '🗝️', tekst: 'Je wachtwoord aan een vriend geven.', categorie: 'riskant', hint: 'Een wachtwoord is alleen van jou.' },
              { icoon: '🧑‍🏫', tekst: 'Een vreemd bericht tonen aan de juf.', categorie: 'slim', hint: 'Een volwassene helpt je verder.' }
            ],
            uitleg: 'Sterk! Jij ziet meteen wat slim is en wat riskant is.',
            stem: {
              vraag: 'Nina twijfelt over een bericht. Wat doet ze best?',
              opties: ['Gewoon klikken', 'Stoppen en het aan een volwassene tonen', 'Het doorsturen naar vrienden'],
              juist: 1,
              uitleg: 'Bij twijfel stop je. Een volwassene kijkt mee.'
            },
            gesprek: [
              'Welke kaart vond je het moeilijkst?',
              'Wat doe jij bij twijfel?'
            ]
          },
          {
            type: 'zoekplaat',
            titel: 'Gevaar in de computerklas',
            achtergrond: 'computerklas',
            kader: { titel: 'De computerklas', icoon: '🏫' },
            vraag: 'Tik op elk gevaar in de computerklas.',
            merk: { gevonden: 'gevaar', veilig: 'veilig' },
            nietTitel: 'Dit is geen gevaar.',
            onderdelen: [
              { prop: 'pc-briefje', x: 12.5, y: 42, b: 20, opschrift: 'nina|2016', tekst: 'Briefje op het scherm met een wachtwoord', verdacht: true, waarom: 'Een wachtwoord op een briefje leest iedereen.' },
              { prop: 'pc-ingelogd', x: 35, y: 42, b: 20, opschrift: 'Nina', tekst: 'Nina is nog ingelogd op deze computer', verdacht: true, waarom: 'Log altijd uit. Anders zit iemand in je account.' },
              { prop: 'pc-dialoog', x: 57.5, y: 42, b: 20, opschrift: 'Je won!|Klik hier', tekst: 'Venster op het scherm: Je won! Klik hier', verdacht: true, waarom: 'Dit is phishing. Klik er niet op.' },
              { prop: 'laptop-slot', x: 33, y: 75, b: 15, tekst: 'Laptop met een slot op het scherm', verdacht: false, waarom: 'Goed zo. Het slot houdt anderen buiten.' },
              { prop: 'boeken', x: 19, y: 78.5, b: 11, tekst: 'Boeken op de tafel', verdacht: false, waarom: 'Boeken zijn veilig.' },
              { prop: 'kind', decor: true, x: 73, y: 80, b: 11, kleur: '#FF7DB8', haar: '#8A5A2B' },
              { prop: 'kind-kijkt', x: 83, y: 80, b: 11, kleur: '#7AD67A', tekst: 'Iemand kijkt mee terwijl Nina typt', verdacht: true, waarom: 'Laat niemand meekijken bij je wachtwoord.' },
              { prop: 'koptelefoon', x: 74, y: 22, b: 8, tekst: 'Koptelefoon aan de haak', verdacht: false, waarom: 'Een koptelefoon is geen gevaar.' },
              { prop: 'printer', x: 91, y: 54.5, b: 13, tekst: 'Printer in de hoek', verdacht: false, waarom: 'Een printer is geen gevaar.' }
            ],
            uitleg: 'Alles gevonden! Geen briefjes, altijd uitloggen, niet klikken en niemand laten meekijken.',
            stem: {
              vraag: 'Je bent klaar op de computer van de klas. Wat doe je?',
              opties: ['Ik laat alles openstaan', 'Ik log uit', 'Ik schrijf mijn wachtwoord op een briefje'],
              juist: 1,
              uitleg: 'Uitloggen sluit je account af.'
            },
            gesprek: [
              'Welk gevaar zie je soms in onze klas?',
              'Waarom log je altijd uit?'
            ]
          },
          {
            type: 'verhaal',
            titel: 'De rare week van Nina',
            intro: 'Nina beleeft een rare week. Kies wat zij doet.',
            doelenTitel: 'Het plan van Nina',
            doelen: [
              { id: 'klik', icoon: '🎣', tekst: 'Niet klikken op een nepbericht' },
              { id: 'vertel', icoon: '🗣️', tekst: 'Het aan een volwassene vertellen' },
              { id: 'wachtwoord', icoon: '🔑', tekst: 'Een nieuw wachtwoord kiezen' },
              { id: 'steun', icoon: '🤝', tekst: 'Een klasgenoot steunen' }
            ],
            start: 'n1',
            scenes: {
              n1: {
                beeld: '🎁',
                tekst: ['Maandag krijgt Nina een bericht.', '“Je won 1000 munten! Klik hier.”'],
                vraag: 'Wat doet Nina?',
                keuzes: [
                  { tekst: 'Ze klikt niet en toont het aan papa.', naar: 'n2', doel: 'klik' },
                  { tekst: 'Ze klikt meteen op de link.', naar: 'n1b' }
                ]
              },
              n1b: { soort: 'bijna', beeld: '😟', tekst: ['De link vraagt haar wachtwoord.', 'Dit is phishing. Zo steelt iemand je account.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'n1' }] },
              n2: {
                soort: 'goed', beeld: '🗣️',
                tekst: ['Papa ziet het meteen: dit is phishing.', 'Woensdag doet het spel van Nina raar.', 'Haar munten zijn weg.'],
                vraag: 'Wat doet Nina nu?',
                keuzes: [
                  { tekst: 'Ze vertelt het aan mama.', naar: 'n3', doel: 'vertel' },
                  { tekst: 'Ze zegt niets en wacht af.', naar: 'n2b' }
                ]
              },
              n2b: { soort: 'bijna', beeld: '⏳', tekst: ['De hacker speelt verder met haar account.', 'Een volwassene helpt haar sneller.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'n2' }] },
              n3: {
                soort: 'goed', beeld: '🧑‍🤝‍🧑',
                tekst: ['Mama helpt Nina meteen.', 'Samen openen ze de instellingen.'],
                vraag: 'Wat doen ze?',
                keuzes: [
                  { tekst: 'Ze kiezen een nieuw, lang wachtwoord.', naar: 'n4', doel: 'wachtwoord' },
                  { tekst: 'Ze houden het oude wachtwoord.', naar: 'n3b' }
                ]
              },
              n3b: { soort: 'bijna', beeld: '🔓', tekst: ['De hacker kent het oude wachtwoord nog.', 'Hij komt zo weer binnen.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'n3' }] },
              n4: {
                soort: 'goed', beeld: '🔑',
                tekst: ['Het account is weer van Nina.', 'Vrijdag lacht de klasgroep met Jules.', 'Jules zegt stop. Maar ze gaan door.'],
                vraag: 'Wat doet Nina?',
                keuzes: [
                  { tekst: 'Ze steunt Jules en vertelt het aan de juf.', naar: 'einde', doel: 'steun' },
                  { tekst: 'Ze stuurt ook een lachende emoji.', naar: 'n4b' }
                ]
              },
              n4b: { soort: 'bijna', beeld: '😢', tekst: ['Jules voelt zich nog meer alleen.', 'Meelachen maakt het pesten groter.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'n4' }] },
              einde: { einde: true, beeld: '🏆', tekst: ['Nina hielp zichzelf en ook Jules.', 'De rare week loopt goed af.', 'Knap gedaan, agent!'] }
            },
            uitleg: 'Goed gekozen! Niet klikken, vertellen, een nieuw wachtwoord en een klasgenoot steunen.',
            stem: {
              vraag: 'Welke stap helpt bijna altijd?',
              opties: ['Alles geheim houden', 'Het aan een volwassene vertellen', 'Zelf wraak nemen'],
              juist: 1,
              uitleg: 'Een volwassene die je vertrouwt, helpt je verder.'
            },
            gesprek: [
              'Welke keuze van Nina vond jij het moeilijkst?',
              'Aan wie vertel jij het als er iets misloopt?'
            ]
          },
          {
            type: 'chat',
            titel: 'Wie is Speler_Max?',
            app: { naam: 'Blokkenrijk', groep: 'Chat met Speler_Max', icoon: '🎮' },
            berichten: [
              { van: 'Speler_Max', tijd: '17:20', tekst: 'Hey Nina! Jij speelt goed 😀' },
              { van: 'Speler_Max', tijd: '17:21', tekst: 'In welke school zit jij?' },
              { van: 'Speler_Max', tijd: '17:22', tekst: 'Zeg het tegen niemand. Dit is ons geheim 🤫' }
            ],
            vraag: 'Wat doet Nina best?',
            opties: ['Ze zegt haar school.', 'Ze stopt en vertelt het aan papa of mama.', 'Ze houdt het geheim.'],
            juist: 1,
            hints: ['Je school hou je privé. Kijk ook naar het geheim.', null, 'Een geheim dat niet goed voelt, vertel je altijd.'],
            uitleg: 'Juist! Max vraagt naar haar school en wil een geheim. Dat zijn rode vlaggen.',
            gesprek: [
              'Welke rode vlaggen zie je in deze chat?',
              'Wat is het verschil tussen een leuk geheim en een slecht geheim?'
            ]
          }
        ]
      },

      /* ---------------- SENIOR: 6 opdrachten + extra uitdaging ---------------- */
      senior: {
        opdrachten: [
          {
            type: 'kaart',
            titel: 'Speurderskaart: alles op een rij',
            intro: 'Zes thema’s, zes kernregels. Je hebt ze deze week allemaal nodig.',
            items: [
              { icoon: '🛡️', naam: 'Cyberpesten', tekst: 'Niet terugschrijven, screenshot maken, blokkeren, melden en een volwassene inlichten.' },
              { icoon: '🎣', naam: 'Phishing', tekst: 'Let op winacties, vreemde links, haast en vragen naar je wachtwoord of code.' },
              { icoon: '🔐', naam: 'Wachtwoorden', tekst: 'Kies een lange wachtwoordzin. Deel hem met niemand en gebruik overal een andere.' },
              { icoon: '🚨', naam: 'Hacken', tekst: 'Sluit je deuren met een schermslot, updates en tweestapsverificatie. Meld een hack meteen.' },
              { icoon: '🕶️', naam: 'Privacy', tekst: 'Adres, school, locatie en volledige naam hou je privé. Kijk ook naar je achtergrond.' },
              { icoon: '🎭', naam: 'Achter het scherm', tekst: 'Doet iemand zich anders voor of vraagt hij een geheim? Stop en vertel het.' }
            ]
          },
          {
            type: 'klik',
            titel: 'Maandag: een verrassing voor Nina',
            weergave: 'sms',
            kader: { titel: 'PRIJZENPOT', icoon: '🎁', tijd: 'Maandag 07:42' },
            vraag: 'Tik op alle signalen van phishing.',
            onderdelen: [
              { soort: 'afzender', tekst: 'Onbekend nummer +00 11 22 33 44', verdacht: true, waarom: 'Nina kent dit nummer niet. Een echte winkel gebruikt zijn eigen naam.' },
              { soort: 'tekst', tekst: 'Proficiat! Jij bent onze 1000ste bezoeker en wint een tablet.', verdacht: true, waarom: 'Een prijs waarvoor je niets deed, is te mooi om waar te zijn.' },
              { soort: 'tekst', tekst: 'Vul binnen 10 minuten je wachtwoord in.', verdacht: true, waarom: 'Haast en een vraag naar je wachtwoord: twee signalen in één zin.' },
              { soort: 'link', tekst: 'prijzenpot-gratis.vb/win99', verdacht: true, waarom: 'Een vreemde link met rare tekens. Klik er niet op.' },
              { soort: 'tekst', tekst: 'Groetjes van het team.', verdacht: false, waarom: 'Een groet is geen signaal. De andere zinnen zijn het wel.' }
            ],
            uitleg: 'Sterk gespeurd! Een onbekend nummer, een valse winactie, haast, een vraag naar je wachtwoord en een vreemde link.',
            stem: {
              vraag: 'Wat doet Nina best met dit bericht?',
              opties: ['Snel haar wachtwoord invullen', 'Niet klikken, het tonen aan een volwassene en het bericht melden', 'Het doorsturen naar de klasgroep'],
              juist: 1,
              uitleg: 'Niet klikken, tonen en melden. Zo trapt ook niemand anders erin.'
            },
            gesprek: [
              'Welk signaal zag je het eerst?',
              'Waarom werkt haast zo goed voor oplichters?'
            ]
          },
          {
            type: 'veeg',
            titel: 'Dinsdag: slim of riskant?',
            opdracht: 'Nina neemt acht beslissingen. Kies bij elke kaart: slim of riskant.',
            categorieen: [
              { id: 'slim', naam: 'Slim', icoon: '👍', tekst: 'Dit houdt haar veilig' },
              { id: 'riskant', naam: 'Riskant', icoon: '⚠️', tekst: 'Dit brengt haar in gevaar' }
            ],
            kaartjes: [
              { icoon: '🔐', tekst: 'Voor elke app een andere wachtwoordzin kiezen.', categorie: 'slim', hint: 'Lekt er één wachtwoord, dan blijven de andere accounts veilig.' },
              { icoon: '📲', tekst: 'Een update uitstellen tot volgende maand.', categorie: 'riskant', hint: 'Een update dicht gaten. Uitstellen laat een deur openstaan.' },
              { icoon: '📍', tekst: 'Een foto posten met de locatie aan.', categorie: 'riskant', hint: 'Zo toont de foto precies waar ze is.' },
              { icoon: '📸', tekst: 'Een screenshot maken van een gemeen bericht.', categorie: 'slim', hint: 'Met een screenshot toon je later wat er gebeurde.' },
              { icoon: '🎮', tekst: 'Een gratis cheat downloaden van een onbekende site.', categorie: 'riskant', hint: 'In zo’n download zit vaak een virus.' },
              { icoon: '🔢', tekst: 'Tweestapsverificatie aanzetten.', categorie: 'slim', hint: 'Met een tweede stap raakt een hacker niet binnen, ook niet met je wachtwoord.' },
              { icoon: '🤫', tekst: 'Een geheim bewaren voor iemand die ze alleen online kent.', categorie: 'riskant', hint: 'Geheimhouding is een rode vlag.' },
              { icoon: '🧑‍🏫', tekst: 'Bij twijfel een volwassene laten meekijken.', categorie: 'slim', hint: 'Twee paar ogen zien meer.' }
            ],
            uitleg: 'Topwerk! Jij weegt elke beslissing af zoals een echte Webwachter.',
            stem: {
              vraag: 'Welke gewoonte beschermt Nina tegen de meeste gevaren?',
              opties: ['Altijd snel klikken', 'Eerst stoppen en nadenken, en bij twijfel hulp vragen', 'Alles geheim houden'],
              juist: 1,
              uitleg: 'Stoppen, nadenken en praten: dat werkt bij elk thema.'
            },
            gesprek: [
              'Welke beslissing neem jij soms te snel?',
              'Over welke kaart was de klas het niet meteen eens?'
            ]
          },
          {
            type: 'zoekplaat',
            titel: 'Woensdag: Nina gaat live',
            achtergrond: 'kamer',
            kader: { titel: 'Livestream van Nina', icoon: '🎥' },
            bijschrift: 'Nina gaat live in de app Kiekje. Iedereen kan meekijken.',
            vraag: 'Tik op alles wat niet in beeld hoort.',
            merk: { gevonden: 'lek', veilig: 'oké' },
            nietTitel: 'Dit mag in beeld.',
            onderdelen: [
              { prop: 'plant', x: 12.5, y: 15, b: 8, tekst: 'Plant op de plank', verdacht: false, waarom: 'Een plant verraadt niets.' },
              { prop: 'rooster', x: 13, y: 41, b: 17, opschrift: 'Turnen|wo 14 u|Sporthal', tekst: 'Rooster: turnen op woensdag om 14 uur in de sporthal', verdacht: true, waarom: 'Een rooster toont waar Nina wanneer is.' },
              { prop: 'briefje', x: 30, y: 40, b: 11, opschrift: 'nina|2014', tekst: 'Briefje met een wachtwoord op de muur', verdacht: true, waarom: 'Elke kijker leest het wachtwoord mee.' },
              { prop: 'poster', x: 50, y: 26, b: 12, tekst: 'Poster van een ruimteschip', verdacht: false, waarom: 'Een poster zegt niets over waar je woont.' },
              { prop: 'brief', x: 45.5, y: 48, b: 17, opschrift: 'N. Peeters|Beukenlaan 5', tekst: 'Brief op het bureau met naam en adres', verdacht: true, waarom: 'Op een brief staan haar naam en haar adres.' },
              { prop: 'boekentas', x: 25, y: 86, b: 12, opschrift: 'Nina|Peeters', tekst: 'Naamlabel op de boekentas: Nina Peeters', verdacht: true, waarom: 'Het label toont haar volledige naam.' },
              { prop: 'kind-zwaait', x: 70, y: 76, b: 16, kleur: '#FF7DB8', haar: '#8A5A2B', tekst: 'Nina zwaait naar de camera', verdacht: false, waarom: 'Zwaaien is geen lek.' },
              { prop: 'schoolkaart', x: 88, y: 60, b: 17, opschrift: 'Nina P.|klas 6C', tekst: 'Schoolkaart met foto en naam', verdacht: true, waarom: 'Een schoolkaart toont haar naam, foto en school.' },
              { prop: 'knuffel', x: 52, y: 88, b: 9, tekst: 'Knuffelbeer op de mat', verdacht: false, waarom: 'Een knuffel verraadt niets.' }
            ],
            uitleg: 'Goed gezien! Wachtwoord, rooster, adres, naamlabel en schoolkaart horen niet in beeld. Kijk altijd eerst naar je achtergrond.',
            stem: {
              vraag: 'Wat doet Nina best voor ze live gaat?',
              opties: ['Niets, live is live', 'Haar achtergrond nakijken en kiezen wie er meekijkt', 'Haar adres in de titel zetten'],
              juist: 1,
              uitleg: 'Een opgeruimde achtergrond en een beperkt publiek maken een livestream veiliger.'
            },
            gesprek: [
              'Wat staat er bij jou thuis in beeld als je een video maakt?',
              'Wie kijkt er allemaal mee met een livestream?'
            ]
          },
          {
            type: 'chat',
            titel: 'Donderdag: de klasgroep',
            app: { naam: 'Babbelbox', groep: 'Klas 6C 🚀', icoon: '💬' },
            berichten: [
              { van: 'Lars', tijd: '16:05', tekst: 'Wie zag de livestream van Nina? Haar kamer is een stort 😂' },
              { van: 'Emma', tijd: '16:06', tekst: '😂😂😂', lees: 'Emma stuurt drie lachende emoji’s.' },
              { van: 'Lars', tijd: '16:07', tekst: 'Ik heb een screenshot. Zal ik hem in alle groepen zetten?' },
              { van: 'Nina', tijd: '16:08', tekst: 'Niet doen, Lars. Ik vind dit niet leuk.' },
              { van: 'Lars', tijd: '16:09', tekst: 'Te laat 😈' }
            ],
            vraag: 'Jij zit ook in deze groep. Wat doe je?',
            opties: ['Ik stuur ook een lachende emoji.', 'Ik steun Nina, vraag Lars om te stoppen en meld het aan de leerkracht.', 'Ik doe niets. Het is mijn ruzie niet.'],
            juist: 1,
            hints: ['Meelachen maakt het pesten groter. Wat doet een verdediger?', null, 'Zwijgen helpt de pester. Wat doet een verdediger?'],
            uitleg: 'Zo doet een verdediger het. Je steunt Nina, je zegt stop en je haalt er een volwassene bij. Nina maakt best ook een screenshot.',
            gesprek: [
              'Welke rollen herken je in deze chat?',
              'Wat houdt mensen tegen om verdediger te zijn?'
            ]
          },
          {
            type: 'verhaal',
            titel: 'Vrijdag: gehackt!',
            intro: 'Vrijdagochtend kan Nina niet meer inloggen in Blokkenrijk. Haar vrienden krijgen vreemde berichten van haar account. Kies wat Nina doet.',
            doelenTitel: 'Het herstelplan van Nina',
            doelen: [
              { id: 'vertel', icoon: '🗣️', tekst: 'Een volwassene inlichten' },
              { id: 'herstel', icoon: '🔑', tekst: 'Het account herstellen met een nieuw wachtwoord' },
              { id: 'tweestaps', icoon: '🔐', tekst: 'Tweestapsverificatie aanzetten' },
              { id: 'waarschuw', icoon: '📣', tekst: 'Vrienden waarschuwen en de hack melden' }
            ],
            start: 'v1',
            scenes: {
              v1: {
                beeld: '🚨',
                tekst: ['Het wachtwoord van Nina werkt niet meer.', 'Twee vriendinnen sturen: “Waarom vraag jij mijn code?”', 'Nina schrikt. Dat bericht kwam niet van haar.'],
                vraag: 'Wat doet Nina eerst?',
                keuzes: [
                  { tekst: 'Ze haalt er meteen haar papa bij.', naar: 'v2', doel: 'vertel' },
                  { tekst: 'Ze probeert het zelf op te lossen en zegt niets.', naar: 'v1b' }
                ]
              },
              v1b: { soort: 'bijna', beeld: '⏳', tekst: ['Nina verliest tijd. De hacker stuurt intussen nog meer berichten.', 'Een volwassene helpt haar sneller. Ze krijgt geen straf.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'v1' }] },
              v2: {
                soort: 'goed', beeld: '🗣️',
                tekst: ['Papa blijft rustig. Samen kiezen ze “Wachtwoord vergeten” in de echte app.'],
                vraag: 'Welk wachtwoord kiest Nina?',
                keuzes: [
                  { tekst: 'Een nieuwe, lange wachtwoordzin die ze nergens anders gebruikt.', naar: 'v3', doel: 'herstel' },
                  { tekst: 'Haar oude wachtwoord met een 1 erachter.', naar: 'v2b' }
                ]
              },
              v2b: { soort: 'bijna', beeld: '🔓', tekst: ['De hacker kent het oude wachtwoord. Een cijfer erachter raadt hij snel.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'v2' }] },
              v3: {
                soort: 'goed', beeld: '🔑',
                tekst: ['Nina is weer binnen. De app stelt een extra beveiliging voor.'],
                vraag: 'Wat doet ze?',
                keuzes: [
                  { tekst: 'Ze zet tweestapsverificatie aan.', naar: 'v4', doel: 'tweestaps' },
                  { tekst: 'Ze slaat het over. Te veel gedoe.', naar: 'v3b' }
                ]
              },
              v3b: { soort: 'bijna', beeld: '🚪', tekst: ['Zonder tweede stap volstaat één gestolen wachtwoord om binnen te raken.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'v3' }] },
              v4: {
                soort: 'goed', beeld: '🔐',
                tekst: ['Nu heeft een hacker ook de code op haar toestel nodig.', 'Er blijft nog één probleem: de berichten aan haar vrienden.'],
                vraag: 'Wat doet Nina?',
                keuzes: [
                  { tekst: 'Ze waarschuwt haar vrienden en meldt de hack bij de app.', naar: 'einde', doel: 'waarschuw' },
                  { tekst: 'Ze hackt uit wraak het account van de dader.', naar: 'v4b' },
                  { tekst: 'Ze zegt niets. Het is nu toch opgelost.', naar: 'v4c' }
                ]
              },
              v4b: { soort: 'bijna', beeld: '🙅', tekst: ['Terughacken is ook hacken. Het is strafbaar, ook als wraak.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'v4' }] },
              v4c: { soort: 'bijna', beeld: '😕', tekst: ['Haar vrienden weten van niets. Eén van hen stuurt zijn code door naar de hacker.'], keuzes: [{ tekst: 'Kies opnieuw', naar: 'v4' }] },
              einde: { einde: true, beeld: '🛡️', tekst: ['Het account is hersteld en beter beveiligd.', 'De vrienden van Nina zijn gewaarschuwd en de app weet ervan.', 'Zo pak je een hack aan, agent.'] }
            },
            uitleg: 'Een volwassene inlichten, een nieuw wachtwoord, tweestapsverificatie en je vrienden waarschuwen. Dat is het volledige herstelplan.',
            stem: {
              vraag: 'Hoe kwam de hacker wellicht binnen bij Nina?',
              opties: ['Via het wachtwoord op het briefje in haar livestream', 'Via de batterij van haar tablet', 'Via een sterke wachtwoordzin'],
              juist: 0,
              uitleg: 'Woensdag was haar wachtwoord in beeld. Een lek van één dag volstaat.'
            },
            gesprek: [
              'Welke gebeurtenissen van deze week hangen samen?',
              'Welke stap van het herstelplan vergeet je het makkelijkst?'
            ]
          },
          {
            type: 'chat',
            doel: 'tik',
            titel: 'Zaterdag: een nieuwe volger',
            intro: 'Na de livestream krijgt Nina een bericht van een onbekende volger.',
            app: { naam: 'Kiekje', groep: 'Chat met Milo_14', icoon: '📷' },
            berichten: [
              { van: 'Milo_14', tijd: '19:02', tekst: 'Hey Nina! Coole livestream 😀', waarom: 'Een compliment van een onbekende is nog geen rode vlag. Blijf wel opletten.' },
              { van: 'Nina', tijd: '19:03', tekst: 'Dank je! Ken ik jou?', waarom: 'Nina stelt een goede vraag.' },
              { van: 'Milo_14', tijd: '19:04', tekst: 'Ik ben ook 11. Ik woon vlak bij jou. In welke straat woon je precies?', juist: true, waarom: 'Hij vraagt naar haar adres. Privégegevens deel je niet met iemand die je alleen online kent.' },
              { van: 'Milo_14', tijd: '19:05', tekst: 'Laten we verder praten in een privéchat op een andere app.', juist: true, waarom: 'Verhuizen naar een privéchat is een rode vlag. Daar kijkt niemand mee.' },
              { van: 'Milo_14', tijd: '19:06', tekst: 'Zeg niets tegen je ouders. Die begrijpen dat toch niet.', juist: true, waarom: 'Geheimhouding voor je ouders is een duidelijke rode vlag.' },
              { van: 'Nina', tijd: '19:07', tekst: 'Ik ga dit eerst aan mijn mama tonen.', waarom: 'Nina reageert precies goed.' }
            ],
            vraag: 'Tik op elk bericht met een rode vlag.',
            uitleg: 'Goed gespeurd! Een vraag naar haar adres, een privéchat en geheimhouding zijn rode vlaggen. Nina stopt en vertelt het. Zij heeft nergens schuld aan.',
            stem: {
              vraag: 'Wat doet Nina na dit gesprek?',
              opties: ['Het gesprek wissen', 'Niets wissen, Milo_14 blokkeren en melden, samen met haar mama', 'Haar adres toch sturen'],
              juist: 1,
              uitleg: 'Bewaar het gesprek, blokkeer en meld. Een volwassene helpt daarbij.'
            },
            gesprek: [
              'Welke rode vlag is het moeilijkst te herkennen?',
              'Waarom is het slim om het gesprek niet te wissen?'
            ]
          }
        ],

        uitdaging: {
          type: 'veeg',
          titel: 'De eindtest van Ollie',
          opdracht: 'Extra uitdaging voor topspeurders. Ollie test je kennis. Is de zin waar of niet waar?',
          categorieen: [
            { id: 'waar', naam: 'Waar', icoon: '✅', tekst: 'Dit klopt' },
            { id: 'nietwaar', naam: 'Niet waar', icoon: '❌', tekst: 'Dit klopt niet' }
          ],
          kaartjes: [
            { tekst: 'Plagen stopt als iemand stop zegt.', categorie: 'waar', hint: 'Gaat het door na stop, dan is het geen plagen meer.' },
            { tekst: 'Een meeloper heeft geen invloed op pesten.', categorie: 'nietwaar', hint: 'Meelachen maakt pesten groter.' },
            { tekst: 'Een echt bedrijf vraagt je wachtwoord nooit via een bericht.', categorie: 'waar', hint: 'Wie je wachtwoord vraagt in een bericht, is een oplichter.' },
            { tekst: 'Een bericht van een vriend is altijd te vertrouwen.', categorie: 'nietwaar', hint: 'Het account van een vriend kan overgenomen zijn.' },
            { tekst: 'Een wachtwoord met je naam en geboortejaar is sterk.', categorie: 'nietwaar', hint: 'Wie jou kent, raadt het zo.' },
            { tekst: 'Een lange wachtwoordzin is sterker dan een kort wachtwoord met tekens.', categorie: 'waar', hint: 'Lengte maakt een wachtwoord het sterkst.' },
            { tekst: 'Hacken voor de grap is toegelaten.', categorie: 'nietwaar', hint: 'Hacken is strafbaar, ook voor de grap of als wraak.' },
            { tekst: 'De achtergrond van een foto kan je adres of school verraden.', categorie: 'waar', hint: 'Denk aan een huisnummer, een naambord of een schooltrui.' },
            { tekst: 'Wie online zegt dat hij 11 is, is ook 11.', categorie: 'nietwaar', hint: 'Online zie je niet wie er achter het scherm zit.' },
            { tekst: 'Vertellen aan een volwassene is altijd een goed idee, ook later.', categorie: 'waar', hint: 'Het is nooit te laat om het te vertellen.' }
          ],
          uitleg: 'Geslaagd voor de eindtest van Ollie! Jij bent klaar voor het eindcertificaat.',
          stem: {
            vraag: 'Welke regel geldt bij elk thema van de academie?',
            opties: ['Los alles alleen op', 'Stop, denk na en praat erover met een volwassene', 'Reageer zo snel mogelijk'],
            juist: 1,
            uitleg: 'Stoppen, nadenken en praten werkt altijd.'
          },
          gesprek: [
            'Welke stelling verraste je?',
            'Welke regel neem jij mee naar huis?'
          ]
        }
      }
    }
  }

];

/*
  Lesfiches voor de handleiding (leerkracht/handleiding.html)
  Opbouw volgens het 5-fasenmodel: Inleiding, Instructie, Inoefening, Verwerking, Afronding.
  Elke lesfiche duurt 50 minuten. Pas tijden en werkvormen gerust aan je klas aan.
  Minimumdoelen: een lesdoel is een tekst, of { tekst: 'De leerlingen ...', code: [...] }.
  De codes komen uit de minimumdoelen lager onderwijs, geldig vanaf 1 september 2025
  (onderwijsdoelen.be/doelen/LO_V2_0). Nagekeken op 17 november 2026.
  Schrijf elke code met vak en leerjaar, want dezelfde code bestaat in het 4de en het 6de leerjaar.
    4de lj. = te bereiken op het einde van het 4de leerjaar
    6de lj. = te bereiken op het einde van het 6de leerjaar
  Zonder code toont de handleiding [CODE MINIMUMDOEL]. Verzin nooit een code.
*/
window.WW_LESFICHES = {

  1: {
    lesdoelen: [
      { tekst: 'De leerlingen maken het onderscheid tussen een grap, plagen en cyberpesten.', code: ['ICT 6de lj. 8.3.4'] },
      { tekst: 'De leerlingen herkennen de rollen dader, slachtoffer, meeloper en verdediger in een online situatie.', code: ['ICT 6de lj. 8.3.4'] },
      { tekst: 'De leerlingen benoemen wat een verdediger kan doen.', code: ['ICT 6de lj. 8.3.3', 'Attitudes 6de lj. 9.3.1'] }
    ],
    materiaal: ['Digibord met Webwachters in de klasmodus', 'Per leerling kaartjes A, B en C (of handen opsteken)', 'Eventueel tablets voor de leerlingmodus'],
    fasen: [
      { fase: 'Inleiding', doel: 'Betrokkenheid wekken en voorkennis ophalen over samen lachen en pesten online.', werkvorm: 'Onderwijsleergesprek bij de briefing van Ollie.', klasschikking: 'Klassikaal, zicht op het digibord.', media: 'Digibord: briefing missie 1.', duur: '5 min' },
      { fase: 'Instructie', doel: 'De begrippen grap, plagen en cyberpesten en de vier rollen kennen.', werkvorm: 'Uitleg met de speurderskaarten. De klas vult aan met eigen voorbeelden.', klasschikking: 'Klassikaal.', media: 'Digibord: speurderskaarten.', duur: '10 min' },
      { fase: 'Inoefening', doel: 'Chats beoordelen en rollen herkennen.', werkvorm: 'Stemronde met A, B en C na elke opdracht, daarna een gespreksstarter. Leerlingen komen om beurt naar het bord bij de veegkaarten en het sorteerspel.', klasschikking: 'Klassikaal, kaartjes A, B en C op de bank.', media: 'Digibord: opdrachten in de klasmodus.', duur: '20 min' },
      { fase: 'Verwerking', doel: 'Het verschil tussen plagen en pesten toepassen.', werkvorm: 'Duowerk: bedenk een korte chat die plagen is en een chat die pesten is. Of speel de missie zelfstandig in de leerlingmodus.', klasschikking: 'Duo’s.', media: 'Papier of tablets (leerlingmodus).', duur: '10 min' },
      { fase: 'Afronding', doel: 'De kernzin vastzetten en de hulplijnen kennen.', werkvorm: 'Kernzin samen lezen. Afsluitende vraag: wat doe jij als verdediger?', klasschikking: 'Klassikaal.', media: 'Digibord: afronding met kernzin en hulplijnen.', duur: '5 min' }
    ],
    differentiatie: {
      ondersteuning: ['Gebruik de voorleesknop bij elke chat.', 'Kies het niveau Junior, ook in het 5de of 6de leerjaar.', 'Laat leerlingen in duo’s overleggen voor de stemronde.'],
      uitdaging: ['Laat sterke leerlingen de extra uitdaging van Senior spelen.', 'Laat hen uitleggen waarom een rol kan veranderen.']
    },
    aandachtspunt: 'Spreek over rollen in situaties, niet over personen in de klas. Vermijd dat leerlingen elkaar labelen als dader of slachtoffer.'
  },

  2: {
    lesdoelen: [
      { tekst: 'De leerlingen kennen de vijf stappen bij cyberpesten: niet terugschrijven, screenshot maken, blokkeren, melden en een volwassene inlichten.', code: ['ICT 6de lj. 8.3.3', 'Attitudes 6de lj. 9.3.1'] },
      { tekst: 'De leerlingen kiezen in een situatie de passende stap en verwoorden het gevolg.', code: ['ICT 6de lj. 8.3.3', 'Attitudes 6de lj. 9.3.1'] },
      { tekst: 'De leerlingen weten bij welke volwassenen en hulplijnen ze terechtkunnen.', code: ['ICT 6de lj. 8.3.3'] }
    ],
    materiaal: ['Digibord met Webwachters in de klasmodus', 'Kaartjes A, B en C', 'Blad of kaartje om een eigen stappenplan te tekenen'],
    fasen: [
      { fase: 'Inleiding', doel: 'Aansluiten bij missie 1 en het probleem voelbaar maken.', werkvorm: 'Kort herhalen van de rollen. Briefing van Ollie lezen.', klasschikking: 'Klassikaal.', media: 'Digibord: briefing missie 2.', duur: '5 min' },
      { fase: 'Instructie', doel: 'De vijf stappen kennen en begrijpen waarom ze helpen.', werkvorm: 'Speurderskaart bespreken. Bij elke stap: wat gebeurt er als je het niet doet?', klasschikking: 'Klassikaal.', media: 'Digibord: speurderskaart het stappenplan.', duur: '10 min' },
      { fase: 'Inoefening', doel: 'De stappen toepassen in keuzeverhalen.', werkvorm: 'De klas stemt bij elke keuze in het verhaal. Bespreek ook de gevolgen van een minder goede keuze.', klasschikking: 'Klassikaal, kaartjes A, B en C.', media: 'Digibord: keuzeverhalen en stemrondes.', duur: '20 min' },
      { fase: 'Verwerking', doel: 'Een persoonlijk stappenplan maken.', werkvorm: 'Elke leerling tekent zijn eigen stappenplan-kaart met vijf stappen en de naam van een vertrouwde volwassene.', klasschikking: 'Individueel aan de bank.', media: 'Papier, kleurpotloden.', duur: '10 min' },
      { fase: 'Afronding', doel: 'De kernzin onthouden.', werkvorm: 'Kernzin samen luidop zeggen met een gebaar per stap.', klasschikking: 'Klassikaal, rechtstaand.', media: 'Digibord: kernzin en hulplijnen.', duur: '5 min' }
    ],
    differentiatie: {
      ondersteuning: ['Laat de speurderskaart zichtbaar hangen tijdens de inoefening.', 'Geef zwakke lezers een voorgedrukt stappenplan met pictogrammen.'],
      uitdaging: ['Laat leerlingen een eigen keuzeverhaal schrijven met een goede en een minder goede afloop.', 'Bespreek groepsdruk aan de hand van de senioropdracht De groep wil wraak.']
    },
    aandachtspunt: 'Sommige leerlingen herkennen hun eigen situatie. Volg het kader Een leerling meldt een pestsituatie achteraan in deze handleiding.'
  },

  3: {
    lesdoelen: [
      { tekst: 'De leerlingen herkennen vier signalen van een nepbericht: een valse winactie, een vreemde link, een dringende toon en een vraag naar wachtwoord of code.', code: ['ICT 6de lj. 8.2.7', 'ICT 6de lj. 8.3.3'] },
      { tekst: 'De leerlingen passen die signalen toe op een sms, een e-mail en een chatbericht.', code: ['ICT 6de lj. 8.2.7', 'ICT 6de lj. 8.3.3'] },
      { tekst: 'De leerlingen reageren gepast op een verdacht bericht: niet klikken, niets invullen en het tonen aan een volwassene.', code: ['ICT 6de lj. 8.3.3'] }
    ],
    materiaal: ['Digibord met Webwachters in de klasmodus', 'Kaartjes A, B en C', 'Eventueel tablets voor de leerlingmodus'],
    fasen: [
      { fase: 'Inleiding', doel: 'Nieuwsgierigheid wekken voor nepberichten.', werkvorm: 'Briefing lezen. Vraag: wie kreeg al eens een bericht dat te mooi was om waar te zijn?', klasschikking: 'Klassikaal.', media: 'Digibord: briefing missie 3.', duur: '5 min' },
      { fase: 'Instructie', doel: 'De signalen van een nepbericht kennen.', werkvorm: 'Speurderskaart bespreken met een voorbeeld per signaal.', klasschikking: 'Klassikaal.', media: 'Digibord: speurderskaart.', duur: '10 min' },
      { fase: 'Inoefening', doel: 'Signalen opsporen in nagemaakte berichten.', werkvorm: 'Klikspeurder: leerlingen wijzen om beurt een signaal aan op het bord. Stemronde na elke opdracht.', klasschikking: 'Klassikaal.', media: 'Digibord: klikspeurder en veegkaarten.', duur: '20 min' },
      { fase: 'Verwerking', doel: 'Signalen zelf toepassen.', werkvorm: 'Duo’s maken op papier een verzonnen nepbericht met minstens drie signalen. Een ander duo speurt ze op.', klasschikking: 'Duo’s, daarna per vier.', media: 'Papier.', duur: '10 min' },
      { fase: 'Afronding', doel: 'De kernzin en de juiste reactie vastzetten.', werkvorm: 'Kernzin lezen. Afspraak: bij twijfel toon je het bericht aan een volwassene.', klasschikking: 'Klassikaal.', media: 'Digibord: kernzin en hulplijnen.', duur: '5 min' }
    ],
    differentiatie: {
      ondersteuning: ['Laat leerlingen per bericht eerst één signaal zoeken.', 'Gebruik de knop Lees voor bij elk bericht.'],
      uitdaging: ['Laat sterke leerlingen de extra uitdaging De bijna perfecte mail oplossen.', 'Bespreek waarom een bericht van een bekende extra gevaarlijk is.']
    },
    aandachtspunt: 'Gebruik geen echte nepberichten of mailboxen van leerlingen. Alle adressen in de app eindigen op .vb en bestaan niet.'
  },

  4: {
    lesdoelen: [
      { tekst: 'De leerlingen bouwen een sterk wachtwoord met een wachtwoordzin.', code: ['ICT 6de lj. 8.3.3'] },
      { tekst: 'De leerlingen leggen uit waarom je een wachtwoord met niemand deelt, ook niet met je beste vriend.', code: ['ICT 4de lj. 8.3.1', 'ICT 6de lj. 8.3.3'] },
      { tekst: 'De leerlingen passen veilige gewoonten toe: uitloggen, niets bewaren op gedeelde toestellen en overal een ander wachtwoord.', code: ['ICT 6de lj. 8.3.3'] }
    ],
    materiaal: ['Digibord met Webwachters in de klasmodus', 'Kaartjes A, B en C', 'Blad en kleurpotloden'],
    fasen: [
      { fase: 'Inleiding', doel: 'Het beeld van een kluis met een sleutel neerzetten.', werkvorm: 'Briefing lezen. Vraag: wat bewaar jij in je online kluis?', klasschikking: 'Klassikaal.', media: 'Digibord: briefing missie 4.', duur: '5 min' },
      { fase: 'Instructie', doel: 'De kluisregels kennen.', werkvorm: 'Speurderskaart bespreken. Voordoen hoe je een wachtwoordzin bedenkt.', klasschikking: 'Klassikaal.', media: 'Digibord: speurderskaart.', duur: '10 min' },
      { fase: 'Inoefening', doel: 'Sterke en zwakke wachtwoorden herkennen en zelf bouwen.', werkvorm: 'Veegkaarten, kraakduel en zoekplaat samen op het bord. In het kraakduel kiest de klas elke stap tegen Kraakbot en de woorden van de wachtwoordzin. Stemronde na elke opdracht.', klasschikking: 'Klassikaal.', media: 'Digibord: opdrachten in de klasmodus.', duur: '20 min' },
      { fase: 'Verwerking', doel: 'Een wachtwoordzin onthouden met een beeld.', werkvorm: 'Elke leerling bedenkt een verzonnen wachtwoordzin en tekent het grappige beeld. De zin zelf schrijven ze niet op.', klasschikking: 'Individueel.', media: 'Papier, kleurpotloden.', duur: '10 min' },
      { fase: 'Afronding', doel: 'De kernzin onthouden.', werkvorm: 'Tekeningen tonen zonder de zin te verklappen. Kernzin samen lezen.', klasschikking: 'Klassikaal.', media: 'Digibord: kernzin en hulplijnen.', duur: '5 min' }
    ],
    differentiatie: {
      ondersteuning: ['Lees de trucs van Kraakbot samen voor of zet automatisch voorlezen aan.', 'Werk in duo’s aan één wachtwoordzin.'],
      uitdaging: ['Laat sterke leerlingen de Superkluis bouwen: zeer sterk met minstens vier woorden.', 'Bespreek waarom elke app een ander wachtwoord krijgt.']
    },
    aandachtspunt: 'Laat leerlingen nooit hun echte wachtwoord typen of zeggen. De app bewaart niets van wat ze typen.'
  },

  5: {
    lesdoelen: [
      { tekst: 'De leerlingen leggen uit wat hacken is: zonder toestemming binnendringen in een account of toestel. Ze weten dat hacken verboden is, ook voor de grap.', code: ['ICT 4de lj. 8.3.1', 'ICT 6de lj. 8.3.4'] },
      { tekst: 'De leerlingen herkennen open deuren voor hackers: zwakke of hergebruikte wachtwoorden, phishing, vreemde downloads, uitgestelde updates en toestellen zonder slot.', code: ['ICT 6de lj. 8.3.3'] },
      { tekst: 'De leerlingen herkennen signalen van een hack en weten wat ze dan doen: een volwassene inlichten, het wachtwoord veranderen, melden en vrienden waarschuwen.', code: ['ICT 6de lj. 8.3.3'] }
    ],
    materiaal: ['Digibord met Webwachters in de klasmodus', 'Kaartjes A, B en C', 'Blad en kleurpotloden'],
    fasen: [
      { fase: 'Inleiding', doel: 'Het begrip hacken neerzetten.', werkvorm: 'Briefing lezen. Vraag: wat betekent hacken volgens jullie? Verzamel de antwoorden op het bord.', klasschikking: 'Klassikaal.', media: 'Digibord: briefing missie 5.', duur: '5 min' },
      { fase: 'Instructie', doel: 'De open deuren voor hackers kennen.', werkvorm: 'Speurderskaart bespreken. Koppel phishing aan missie 3 en wachtwoorden aan missie 4.', klasschikking: 'Klassikaal.', media: 'Digibord: speurderskaart.', duur: '10 min' },
      { fase: 'Inoefening', doel: 'Deuren sluiten en een hack herkennen.', werkvorm: 'Veegkaarten, zoekplaat, keuzeverhaal en chatlezer met stemronde. Bespreek telkens waarom terughacken geen oplossing is.', klasschikking: 'Klassikaal, kaartjes A, B en C.', media: 'Digibord: opdrachten in de klasmodus.', duur: '20 min' },
      { fase: 'Verwerking', doel: 'Een eigen beveiligingsplan maken.', werkvorm: 'Elke leerling tekent een deur met vijf sloten. Op elk slot schrijft hij een gewoonte die hackers buiten houdt.', klasschikking: 'Individueel.', media: 'Papier, kleurpotloden.', duur: '10 min' },
      { fase: 'Afronding', doel: 'De kernzin vastzetten.', werkvorm: 'Kernzin lezen. Afspraak: bij een hack vertel je het meteen aan een volwassene.', klasschikking: 'Klassikaal.', media: 'Digibord: kernzin en hulplijnen.', duur: '5 min' }
    ],
    differentiatie: {
      ondersteuning: ['Speel de missie op niveau Junior.', 'Hang de speurderskaart met de vier deuren zichtbaar op.'],
      uitdaging: ['Laat sterke leerlingen de extra uitdaging Hoe kwam de hacker binnen? oplossen.', 'Laat hen in eigen woorden uitleggen wat tweestapsverificatie is.']
    },
    aandachtspunt: 'Leer geen hacktechnieken aan. Blijf bij beveiligen en herkennen. Spreek leerlingen die zelf iets hackten apart aan, zonder de klas erbij.'
  },

  6: {
    lesdoelen: [
      { tekst: 'De leerlingen herkennen privacylekken in een profiel en op een foto: adres, schoolnaam, locatie en volledige naam.', code: ['ICT 4de lj. 8.3.1', 'ICT 6de lj. 8.3.3'] },
      { tekst: 'De leerlingen maken het onderscheid tussen info die je deelt en info die je privé houdt.', code: ['ICT 4de lj. 8.3.1', 'ICT 6de lj. 8.3.3'] },
      { tekst: 'De leerlingen kennen enkele privacy-instellingen: privéprofiel, locatie uit en alleen volgers die je kent.', code: ['ICT 6de lj. 8.3.3'] }
    ],
    materiaal: ['Digibord met Webwachters in de klasmodus', 'Kaartjes A, B en C', 'Blad voor een fantasieprofiel'],
    fasen: [
      { fase: 'Inleiding', doel: 'Bewust maken dat losse info samen veel vertelt.', werkvorm: 'Briefing lezen. Mini-spel: raad wie het is aan de hand van drie hints.', klasschikking: 'Klassikaal.', media: 'Digibord: briefing missie 6.', duur: '5 min' },
      { fase: 'Instructie', doel: 'Weten welke info privé is.', werkvorm: 'Speurderskaart bespreken met voorbeelden uit het dagelijkse leven.', klasschikking: 'Klassikaal.', media: 'Digibord: speurderskaart.', duur: '10 min' },
      { fase: 'Inoefening', doel: 'Lekken opsporen in profielen en foto’s.', werkvorm: 'Klikspeurder en zoekplaat: leerlingen wijzen lekken aan op het bord. Stemronde na elke opdracht.', klasschikking: 'Klassikaal.', media: 'Digibord: klikspeurder, zoekplaat en veegkaarten.', duur: '20 min' },
      { fase: 'Verwerking', doel: 'Een veilig profiel ontwerpen.', werkvorm: 'Elke leerling ontwerpt op papier een fantasieprofiel met een bijnaam en zonder lekken. De buur controleert.', klasschikking: 'Individueel, daarna in duo.', media: 'Papier.', duur: '10 min' },
      { fase: 'Afronding', doel: 'De kernzin vastzetten.', werkvorm: 'Kernzin lezen. Tip meegeven: kijk thuis samen met je ouders je instellingen na.', klasschikking: 'Klassikaal.', media: 'Digibord: kernzin en hulplijnen.', duur: '5 min' }
    ],
    differentiatie: {
      ondersteuning: ['Laat leerlingen eerst één lek per foto zoeken.', 'Gebruik de voorleesknop bij de profielen.'],
      uitdaging: ['Laat sterke leerlingen de extra uitdaging De kamer op de achtergrond oplossen.', 'Bespreek waarom je vakantiefoto’s beter achteraf post.']
    },
    aandachtspunt: 'Bekijk geen echte profielen of foto’s van leerlingen in de klas.'
  },

  7: {
    lesdoelen: [
      { tekst: 'De leerlingen herkennen algemene signalen van een nepprofiel of een overgenomen account: iemand doet zich anders voor, vraagt geheimhouding of wil naar een privéchat.', code: ['ICT 6de lj. 8.3.3'] },
      { tekst: 'De leerlingen maken het onderscheid tussen een goed geheim en een slecht geheim.', code: ['Attitudes 4de lj. 9.1.14'] },
      { tekst: 'De leerlingen weten dat ze altijd een vertrouwde volwassene inlichten en dat ze nooit schuld hebben.', code: ['ICT 6de lj. 8.3.3', 'Attitudes 6de lj. 9.1.12'] }
    ],
    materiaal: ['Digibord met Webwachters in de klasmodus', 'Kaartjes A, B en C', 'Blad om de eigen hand om te tekenen'],
    fasen: [
      { fase: 'Inleiding', doel: 'Bewust maken dat je online niet ziet wie er achter het scherm zit.', werkvorm: 'Briefing lezen. Vraag: hoe weet je met wie je in een game praat?', klasschikking: 'Klassikaal.', media: 'Digibord: briefing missie 7.', duur: '5 min' },
      { fase: 'Instructie', doel: 'De rode vlaggen kennen.', werkvorm: 'Speurderskaart bespreken. Verschil tussen een leuke verrassing en een geheim dat niet goed voelt.', klasschikking: 'Klassikaal.', media: 'Digibord: speurderskaart.', duur: '10 min' },
      { fase: 'Inoefening', doel: 'Rode vlaggen herkennen in chats en profielen.', werkvorm: 'Chatlezer en keuzeverhaal met stemronde. Leg telkens de nadruk op stoppen en vertellen.', klasschikking: 'Klassikaal.', media: 'Digibord: opdrachten in de klasmodus.', duur: '20 min' },
      { fase: 'Verwerking', doel: 'Weten bij wie je terechtkunt.', werkvorm: 'Vertrouwenshand: elke leerling tekent de omtrek van zijn hand en schrijft in elke vinger een volwassene bij wie hij terechtkan.', klasschikking: 'Individueel.', media: 'Papier, stiften.', duur: '10 min' },
      { fase: 'Afronding', doel: 'De kernzin en de hulplijnen vastzetten.', werkvorm: 'Kernzin lezen. Hulplijnen tonen. Herhalen dat vertellen altijd goed is, ook later.', klasschikking: 'Klassikaal.', media: 'Digibord: kernzin en hulplijnen.', duur: '5 min' }
    ],
    differentiatie: {
      ondersteuning: ['Speel de missie op niveau Junior.', 'Geef de vertrouwenshand mee naar huis.'],
      uitdaging: ['Laat sterke leerlingen de extra uitdaging Vind alle rode vlaggen spelen.', 'Bespreek hoe je een vriend helpt om iets te vertellen.']
    },
    aandachtspunt: 'Blijf bij algemene signalen en ga niet in op details of beangstigende verhalen. Benadruk dat een kind nooit schuld heeft. Volg het meldkader als een leerling iets persoonlijks vertelt.'
  },

  8: {
    lesdoelen: [
      { tekst: 'De leerlingen herhalen de kernregels van de zeven vorige missies en passen ze toe in een nieuw verhaal.', code: ['ICT 6de lj. 8.3.3', 'ICT 6de lj. 8.3.4'] },
      { tekst: 'De leerlingen herkennen in één situatie gevaren uit verschillende thema’s: phishing, zichtbare wachtwoorden, privacylekken en rode vlaggen.', code: ['ICT 4de lj. 8.3.1', 'ICT 6de lj. 8.3.3'] },
      { tekst: 'De leerlingen verwoorden bij welke volwassene ze terechtkunnen en waarom vertellen altijd helpt.', code: ['ICT 6de lj. 8.3.3'] }
    ],
    materiaal: ['Digibord met Webwachters in de klasmodus', 'Kaartjes A, B en C', 'Blad en stiften voor een mini-affiche', 'Eventueel de afgedrukte eindcertificaten'],
    fasen: [
      { fase: 'Inleiding', doel: 'De thema’s van de vorige missies ophalen.', werkvorm: 'Briefing lezen. Speurderskaart overlopen: wie geeft een voorbeeld bij elk thema?', klasschikking: 'Klassikaal.', media: 'Digibord: briefing en speurderskaart van missie 8.', duur: '5 min' },
      { fase: 'Instructie', doel: 'De rode draad verwoorden: stop, denk na en praat erover.', werkvorm: 'Onderwijsleergesprek. Noteer per thema één kernregel op het bord.', klasschikking: 'Klassikaal.', media: 'Bord of flap.', duur: '5 min' },
      { fase: 'Inoefening', doel: 'De kernregels toepassen in de week van Nina.', werkvorm: 'Veegkaarten, zoekplaat, keuzeverhaal en chatlezer met stemronde. Leerlingen komen om beurt naar het bord.', klasschikking: 'Klassikaal, kaartjes A, B en C.', media: 'Digibord: opdrachten in de klasmodus.', duur: '25 min' },
      { fase: 'Verwerking', doel: 'De belangrijkste regel voor jezelf kiezen.', werkvorm: 'Elke leerling maakt een mini-affiche met zijn belangrijkste regel. Of speelt de slotmissie zelfstandig voor sterren.', klasschikking: 'Individueel.', media: 'Papier en stiften, of tablets (leerlingmodus).', duur: '10 min' },
      { fase: 'Afronding', doel: 'De lessenreeks feestelijk afsluiten.', werkvorm: 'Kernzin samen lezen. Certificaten uitdelen of afdrukken. Hulplijnen herhalen.', klasschikking: 'Klassikaal, in een kring.', media: 'Digibord: kernzin en hulplijnen. Afgedrukte certificaten.', duur: '5 min' }
    ],
    differentiatie: {
      ondersteuning: ['Speel de missie op niveau Junior.', 'Zet automatisch voorlezen aan in de leerlingmodus.'],
      uitdaging: ['Laat sterke leerlingen de eindtest van Ollie spelen.', 'Laat hen zelf een dag uit de week van Nina bedenken, met een goede en een minder goede keuze.']
    },
    aandachtspunt: 'Deze les herhaalt alle thema’s. Leerlingen die iets herkennen uit hun eigen leven, vang je apart op volgens het meldkader.'
  }
};

/*
  Officiële doelzinnen bij de codes in de lesfiches hierboven. De handleiding toont ze als legende.
  Gebruik je een nieuwe code in een lesfiche, voeg dan hier de officiële doelzin toe.
  Bron: onderwijsdoelen.be, lager onderwijs, nieuwe minimumdoelen, geldig vanaf 1 september 2025.
*/
window.WW_MINIMUMDOELEN = {
  'ICT 4de lj. 8.3.1': 'De leerlingen kennen de volgende begrippen: de online privacy, de persoonlijke gegevens, de/het account.',
  'ICT 6de lj. 8.2.7': 'De leerlingen kunnen aan de hand van aangereikte criteria digitale bronnen beoordelen op bruikbaarheid, betrouwbaarheid en correctheid.',
  'ICT 6de lj. 8.3.3': 'De leerlingen kennen mogelijkheden om zichzelf en anderen online te beschermen.',
  'ICT 6de lj. 8.3.4': 'De leerlingen kunnen de impact van digitale media op hun eigen leefwereld, fysieke en morele integriteit en die van anderen illustreren waaronder: ethische aspecten; sociale aspecten; regelgevende aspecten; gezondheidsaspecten; veiligheidsaspecten.',
  'Attitudes 4de lj. 9.1.14': 'De leerlingen weten dat het belangrijk is om de eigen grenzen aan te geven en te bewaken en om de grenzen van anderen te respecteren.',
  'Attitudes 6de lj. 9.1.12': 'De leerlingen weten dat ze (seksueel) grensoverschrijdend gedrag moeten melden aan een verantwoordelijke volwassene.',
  'Attitudes 6de lj. 9.3.1': 'De leerlingen weten hoe gepast te reageren op plagen en pesten.'
};
