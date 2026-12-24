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
| Gadget kiezen | 1 tot 4 | Tik op het gadget |
| Pauze | Esc | II |
| Rondkijken | Slepen op het veld | Eén vinger slepen |
| Zoomen | Scrollen | Twee vingers knijpen |

## Spelregels

- Een ronde telt één beurt per ploeg. De stormvlaag blijft de hele ronde gelijk.
- Per beurt gebruik je één gadget. Daarna heb je nog 3 seconden om weg te lopen.
- Water schakelt een robot meteen uit. Een hoge val kost HP.
- Wie als laatste robots overhoudt, wint. Valt iedereen samen uit, dan is het gelijkspel.
- Bij een rematch begint de andere ploeg.

| Gadget | Voorraad | Werking |
| --- | --- | --- |
| Spijkerbol | onbeperkt | Licht, drijft sterk af, ontploft bij inslag |
| Veerpot | 3 | Zwaar, stuitert, barst na 3 seconden, grote krater |
| Magneetpuls | 3 | Duwt robots weg, geen schade aan HP of terrein |
| Ankerklem | 2 | Dempt je eerstvolgende terugslag met driekwart |

## Arena's

Dok 17, De Kraanwerf, Brugge, Londen, Parijs en Egypte.

## Opbouw

- `js/arenas.js`, `js/terrein.js`: arenagegevens en het terreinraster
- `js/simulatie.js`: fysica en gadgetwaarden; `js/beurten.js`: beurtverloop
- `js/sommen.js`: leerjaren en rekenopgaven
- `js/tekening.js`, `js/weergave.js`: vormen, camera en effecten
- `js/invoer.js`, `js/geluid.js`, `js/hoofd.js`: bediening, klanken, schermen en spellus
- `js/online.js`: online spelen; `js/peerjs.min.js`: PeerJS 1.5.5, MIT-licentie in `js/peerjs.LICENSE.txt`

## Testen (enkel voor wie aan de code werkt)

`node tests/kern.test.js` test fysica, beurten, sommen en online naspelen. `tests/browser.test.js` speelt het spel in Chrome en vereist `playwright-core`.
