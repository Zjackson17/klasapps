# Bliksembrigade: Stormhaven Rekenen

Een beurtgebaseerd 2D-artilleriespel voor twee ploegen, op dezelfde computer of online op twee computers. Twee ploegen van drie onderhoudsrobots strijden op een drijvende schroothaven. Dit is de rekenversie van Bliksembrigade: Stormhaven: je mag pas vuren na een juist antwoord.

## Opgaven kiezen

Vóór elke match kies je het leerjaar (1 tot 6), de bewerkingen (plus, min, maal, gedeeld door) en hoe groot de getallen zijn. De keuzes en rekenregels zijn die van Blikschade. Het toestel onthoudt je laatste keuze.

- Elke beurt start met een som en vier antwoorden. Nadenken kost geen beurttijd.
- Juist: je mag lopen, mikken en één gadget gebruiken.
- Fout: de oplossing verschijnt en de andere ploeg is aan de beurt.
- In de oefenstand komen geen sommen.

## Starten

Dubbelklik op `index.html`. Het spel werkt zonder internet, server of installatie. Enkel online spelen heeft internet nodig.

## Online tegen elkaar

Twee computers volstaan: elke computer heeft één ploeg en om de beurt is een ploeg aan zet.

1. Computer 1: **Online tegen elkaar**, **Nieuw spel maken**, kies de arena en druk op **Maak de code**.
2. Computer 2: **Online tegen elkaar**, typ de vier cijfers en druk op **Meespelen**. Het spel start vanzelf.

- Je eigen beurt rekent volledig op je eigen computer en wacht dus nooit op het netwerk. De andere computer kijkt een kwart seconde later mee, of iets meer bij slechte wifi, zodat het beeld vloeiend blijft.
- Pauzeer je tijdens je beurt, dan wacht de andere ploeg. Gaat een computer weg, dan stopt de match.
- De openbare server van PeerJS brengt de twee computers samen. Tussen de computers gaan enkel de ploegnamen, de gekozen instellingen en de bediening. Typ geen echte namen.
- Blokkeert het netwerk zulke verbindingen, dan lukt online spelen daar niet. Op dezelfde computer spelen werkt altijd.

## Besturing

| Actie | Toetsen | Aanraken |
| --- | --- | --- |
| Lopen | A / D of ← / → (azerty: ook Q) | ◀ ▶ |
| Springen | W (azerty: ook Z) | Spring |
| Mikken | ↑ / ↓, kort tikken is fijner | ▲ ▼ |
| Schieten | Spatie inhouden, dan loslaten | Vuur inhouden, dan loslaten |
| Antwoord kiezen | 1 tot 4 | Tik op het antwoord |
| Gadget kiezen | 1 tot 9 en 0 | Open de kist en tik op het gadget |
| Pauze | Esc | II |
| Rondkijken | Slepen op het veld | Eén vinger slepen |
| Zoomen | Scrollen | Twee vingers knijpen |

## Spelregels

- Een ronde telt één beurt per ploeg. De stormvlaag blijft de hele ronde gelijk.
- Per beurt gebruik je één gadget. Daarna heb je nog 3 seconden om weg te lopen.
- Water schakelt een robot meteen uit. Een hoge val kost HP.
- Wie als laatste robots overhoudt, wint. Valt iedereen samen uit, dan is het gelijkspel.
- Bij een rematch begint de andere ploeg.

| Gadget | Toets | Voorraad | Werking |
| --- | --- | --- | --- |
| Spijkerbol | 1 | onbeperkt | Licht, drijft sterk af, ontploft bij inslag |
| Veerpot | 2 | 3 | Stuitert en ontploft na 3 seconden, grote krater |
| Magneetpuls | 3 | 3 | Duwt robots weg, geen schade aan HP of terrein |
| Ankerklem | 4 | 2 | Je schiet niet, maar klemt je vast: tot je volgende beurt duwt elke klap je nog maar een kwart zo hard. HP verlies je wel |
| Knikkerton | 5 | 2 | Barst open in vijf knikkers die elk apart ontploffen |
| Boorkever | 6 | 2 | Graaft hoogstens 150 px door muur of grond en ontploft aan de andere kant |
| Pakjesregen | 7 | 1 | Vijf pakjes vallen uit de lucht waar het signaal landt; een dak beschermt |
| Koekenpan | 8 | 3 | Mep van dichtbij: 30 HP en een verre vlucht in de mikrichting |
| Stoomketel | 9 | 1 | Je zet hem neer; na 4 seconden volgt de zwaarste knal |
| Flitspoort | 0 | 2 | Geen schade: je verhuist naar de plek waar hij landt |

## Figuren

Elke ploeg kiest vooraf een figuur: Blikkie, Kwaak, Oehoe, Knip, Slier, Waggel, Vonk of Snor. Online kiest elke computer zijn eigen figuur. Het figuur verandert enkel het uiterlijk. De drie robots van een ploeg herken je aan helm, muts en pet.

## Arena's

Dok 17, De Kraanwerf, Brugge, Londen, Parijs en Egypte.

## Opbouw

- `js/arenas.js`, `js/terrein.js`: arenagegevens en het terreinraster
- `js/simulatie.js`: fysica en gadgetwaarden; `js/beurten.js`: beurtverloop
- `js/sommen.js`: leerjaren en rekenopgaven
- `js/tekening.js`, `js/figuren.js`, `js/weergave.js`: vormen, figuren, camera en effecten
- `js/invoer.js`, `js/geluid.js`, `js/hoofd.js`: bediening, klanken, schermen en spellus
- `js/online.js`: online spelen; `js/peerjs.min.js`: PeerJS 1.5.5, MIT-licentie in `js/peerjs.LICENSE.txt`

## Testen (enkel voor wie aan de code werkt)

`node tests/kern.test.js` test fysica, beurten, sommen en online naspelen. `tests/browser.test.js` speelt het spel in Chrome en vereist `playwright-core`.
