# Webwachters

Webwachters is een speurdersacademie over cyberpesten en cybercriminaliteit voor het 3de tot 6de leerjaar. Leerlingen worden agent en lossen acht missies op.

Een product van Meesterlijk Digitaal (meesterlijkdigitaal.be). Licentie voor één school.

## Wat zit erin

- Acht missies: Pester of plager, Jouw stappenplan, Nepbericht ontmaskeren (phishing), Wachtwoordkluis, Hackeralarm (hacken), Privacyspeurder, Achter het scherm en de slotmissie De grote zaak.
- Twee niveaus per missie: Junior (3de en 4de leerjaar, 4 opdrachten) en Senior (5de en 6de leerjaar, 6 opdrachten en een extra uitdaging).
- Drie modi: de klasmodus voor het digibord, de leerlingmodus voor de tablet en de leerkrachtenhoek.
- Acht spelvormen: chatlezer, klikspeurder, veegkaarten, zoekplaat, kraakduel, sorteerspel, keuzeverhaal en wachtwoordbouwer.
- Sterren en rangen in de leerlingmodus: tot drie sterren per opdracht, en vijf rangen van Rekruut tot Meesterwachter.
- Geluidjes, vonkjes en confetti. De app maakt het geluid zelf, zonder geluidsbestanden. Bovenaan staat een knop om het geluid uit te zetten.
- Een voorleesknop bij elke tekst, en een knop waarmee Ollie elk nieuw scherm automatisch voorleest.
- Een afdrukbare handleiding met acht lesfiches en een eindcertificaat voor de leerlingen.

## Openen vanuit de .zip

1. Pak de .zip volledig uit. Open de app niet vanuit het venster van de .zip zelf.
2. Open de map `webwachters`.
3. Dubbelklik op `index.html`. De app opent in je browser.

De app werkt in recente versies van Chrome, Edge en Safari. Internet is niet nodig. Maak een bladwijzer van `index.html`, dan vind je de app de volgende keer meteen terug.

De handleiding open je via de leerkrachtenhoek of rechtstreeks via `leerkracht/handleiding.html`. Druk ze af of bewaar ze als PDF met de knop bovenaan.

## Online zetten

Webwachters is een statische website. Je hebt geen server, database of build-stap nodig. Upload de map `webwachters` zoals ze is.

### Netlify

1. Maak een gratis account op netlify.com.
2. Kies om een site handmatig te uploaden (deploy manually).
3. Sleep de map `webwachters` naar het uploadvak.
4. Netlify geeft je een webadres. Deel dit adres met je klanten, bijvoorbeeld via Gumroad.
5. Voor een nieuwe versie upload je de map opnieuw.

### GitHub Pages

1. Maak een repository op GitHub en zet de map `webwachters` erin.
2. Ga in de repository naar Settings en kies Pages.
3. Kies bij Source de branch `main` en de map `/ (root)`. Bewaar.
4. Na enkele minuten staat de app online op `jouwnaam.github.io/repository/webwachters/`.

Staat de inhoud van `webwachters` rechtstreeks in de hoofdmap van de repository, dan is het adres `jouwnaam.github.io/repository/`.

Elke leerling bewaart zijn voortgang in de browser van zijn eigen toestel. Dit geldt voor de .zip en voor de online versie.

## Inhoud aanpassen

Alle teksten staan los van de code, in twee bestanden.

| Bestand | Wat staat erin |
| --- | --- |
| `data/missies.js` | Missies, briefings, opdrachten, chats, kaartjes, verhalen, kernzinnen, badges, lesfiches en minimumdoelen |
| `data/stem.js` en `stem/` | De ingesproken zinnen voor de voorleesknop |
| `data/config.js` | Appnaam, merknaam, kleuren, licentietekst, hulplijnen, agentnamen en de voorleesstem |

Zo pas je iets aan:

1. Open het bestand in een eenvoudige teksteditor die platte tekst bewaart.
2. Pas de tekst tussen de aanhalingstekens aan. Laat komma's, haakjes en accolades staan.
3. Bewaar het bestand en herlaad `index.html` in je browser.

Tips:

- Schrijf een apostrof in een tekst als ’ (gekrulde apostrof), bijvoorbeeld foto’s. Een rechte apostrof breekt het bestand.
- Hou je bij Junior aan zinnen van hoogstens 12 woorden en 4 opdrachten per missie.
- Senior heeft 6 opdrachten per missie en een `uitdaging`.
- Elke opdracht heeft een `gesprek` met gespreksstarters voor de klasmodus.
- Elke opdracht zonder A-, B- of C-vraag heeft een `stem` voor de stemronde in de klasmodus.
- Toont de app een leeg scherm na je aanpassing, dan staat er een tikfout in het bestand. Druk op F12 en open de console. Daar zie je de regel met de fout.

### Soorten opdrachten

| `type` | Spelvorm | Belangrijkste velden |
| --- | --- | --- |
| `kaart` | Speurderskaart met uitleg | `titel`, `intro`, `items` |
| `chat` | Chatlezer met A, B of C | `app`, `berichten`, `vraag`, `opties`, `juist`, `hints`, `uitleg` |
| `chat` met `doel: 'tik'` | Chatlezer: tik op berichten | `berichten` met `juist: true` en `waarom` |
| `sorteer` | Sorteerspel | `categorieen`, `kaartjes` met `categorie` en `hint` |
| `veeg` | Veegkaarten | Zoals `sorteer`, met precies twee `categorieen`: de eerste staat links, de tweede rechts |
| `zoekplaat` | Zoekplaat | `achtergrond` (kamer, computerklas, straat of school), `onderdelen` met `prop`, `x`, `y`, `b`, `opschrift`, `tekst`, `verdacht` en `waarom` |
| `klik` | Klikspeurder | `weergave` (sms, mail, profiel, foto, raster of menu), `onderdelen` met `verdacht` en `waarom` |
| `verhaal` | Keuzeverhaal | `start`, `scenes` met `keuzes`, eventueel `doelen` |
| `wachtwoord` | Wachtwoordbouwer | `tegels`, `tekens`, `doel` (sterk of zeer sterk) |
| `kraak` | Kraakduel in beurten | `start`, `woorden`, `cijfers`, `tekens`, `rondes` met `truc` en drie `stappen` (één met `juist: true`, een `slot` en eventueel `bouw`), `einde` |

Een zoekplaat bestaat uit een getekende achtergrond en voorwerpen. `prop` is de naam van een voorwerp, bijvoorbeeld `briefje`, `laptop-open` of `kind`. De volledige lijst staat bovenaan in `js/spellen/zoekplaat.js`. `x` en `y` zijn het midden van het voorwerp in procent van de plaat, `b` is de breedte in procent. `opschrift` is de korte tekst op het voorwerp. Een `|` begint een nieuwe regel. Met `decor: true` hoort een voorwerp bij de tekening en is het niet aantikbaar.

De rangen en hun drempels staan in `data/config.js` onder `rangen`.

Alle personen, apps, nummers en adressen zijn verzonnen. Webadressen in de opdrachten eindigen op `.vb`, een extensie die niet bestaat. Gebruik geen echte merknamen.

## Voor publicatie controleren

- [ ] De hulplijnen in `data/config.js`: nummer, website en omschrijving (TODO in het bestand).
- [x] De codes van de minimumdoelen bij elk lesdoel in `window.WW_LESFICHES` onderaan `data/missies.js`. Ze komen uit de minimumdoelen lager onderwijs, geldig vanaf 1 september 2025, en zijn nagekeken op onderwijsdoelen.be op 17 november 2026. Een lesdoel ziet er zo uit: `{ tekst: 'De leerlingen ...', code: ['ICT 6de lj. 8.3.3'] }`. Voeg je een nieuwe code toe, zet dan de officiële doelzin in `window.WW_MINIMUMDOELEN`. Verzin nooit een code. Zonder code toont de handleiding [CODE MINIMUMDOEL].
- [x] De link naar de minimumdoelen in `leerkracht/handleiding.html`. Die wijst naar de minimumdoelen lager onderwijs op onderwijsdoelen.be.
- [ ] Merknaam, kleuren en licentietekst in `data/config.js`.

## Privacy

- Geen login, geen server, geen cookies en geen analytics.
- De app laadt niets van het internet. Iconen zijn emoji of inline SVG en het lettertype komt van het toestel.
- Leerlingen kiezen een agentnaam uit een vaste lijst. De app bewaart nooit echte namen. Op het afgedrukte certificaat schrijven ze hun naam met de hand.
- De voortgang staat in de `localStorage` van de browser. Je wist ze in de leerkrachtenhoek.
- De wachtwoordbouwer bewaart niets van wat leerlingen typen.
- Sterren, rangen en de keuze voor geluid en automatisch voorlezen staan ook enkel in de browser van het toestel.

## Voorlezen

De teksten zijn vooraf ingesproken met een Vlaamse computerstem. De opnames staan in de map `stem` en werken zonder internet. `data/stem.js` bevat hun namen. Kopieer je de app, neem dan ook de map `stem` mee.

Wijzig je een zin in `data/missies.js`, dan past de opname niet meer. Het toestel leest die zin dan zelf voor (Web Speech API): met een Vlaamse stem (nl-BE), of anders met een Nederlandse (nl-NL).

## Mapstructuur

```
webwachters/
  index.html                 startscherm met keuze van modus
  LEESMIJ.md                 deze uitleg
  css/stijl.css              opmaak van de app
  js/app.js                  navigatie, voortgang, sterren, voorlezen en missiespeler
  js/effecten.js             geluidjes, vonkjes en confetti
  js/spellen/chat.js         chatlezer
  js/spellen/sorteer.js      sorteerspel
  js/spellen/veeg.js         veegkaarten
  js/spellen/klik.js         klikspeurder
  js/spellen/zoekplaat.js    zoekplaat met getekende voorwerpen
  js/spellen/verhaal.js      keuzeverhaal
  js/spellen/wachtwoord.js   wachtwoordbouwer
  js/spellen/kraak.js        kraakduel met Kraakbot
  data/missies.js            alle inhoud en de lesfiches
  data/config.js             merknaam, kleuren, licentie, hulplijnen
  leerkracht/handleiding.html  afdrukbare handleiding
```

© Meesterlijk Digitaal, licentie voor één school.
