# Bliksembrigade: Stormhaven Rekenen

Een beurtgebaseerd 2D-artilleriespel met opwindfiguren van blik op een drijvende schroothaven. Speel met twee ploegen van drie figuren, of ieder voor zich met 3 tot 6 spelers: tegen de computer, samen op één computer of online. Dit is de rekenversie van Bliksembrigade: Stormhaven: je mag pas vuren na een juist antwoord.

## Opgaven kiezen

Vóór elke match kies je het leerjaar (1 tot 6), de bewerkingen (plus, min, maal, gedeeld door) en hoe groot de getallen zijn. De keuzes en rekenregels zijn die van Blikschade. Het toestel onthoudt je laatste keuze.

- Elke beurt start met een som en vier antwoorden. Nadenken kost geen beurttijd.
- Juist: je mag lopen, mikken en één gadget gebruiken.
- Fout: de oplossing verschijnt en de volgende is aan de beurt.
- Bij ieder voor zich op één computer kan elke speler opgaven van een eigen leerjaar krijgen. Online krijgt iedereen dezelfde soort opgaven.
- Ook de computer krijgt een som. Hij antwoordt ongeveer 8 keer op 10 juist.
- In de oefenstand komen geen sommen.

## Starten

Dubbelklik op `index.html`. Het spel werkt zonder internet, server of installatie. Enkel online spelen heeft internet nodig.

## Online tegen elkaar

Met twee ploegen speel je op twee computers, elk één ploeg. Ieder voor zich speel je op twee tot zes computers, elk één speler.

1. Computer 1: **Online tegen elkaar**, **Nieuw spel maken**, kies **Twee ploegen** of **Ieder voor zich** en de arena, en druk op **Maak de code**.
2. De andere computers: **Online tegen elkaar**, typ de vier cijfers en druk op **Meespelen**.
3. Met twee ploegen start het spel vanzelf. Bij ieder voor zich drukt computer 1 op **Start het spel** als iedereen er is. De computer speelt de plaatsen die leeg blijven.

- Je eigen beurt rekent volledig op je eigen computer en wacht dus nooit op het netwerk. De andere computers kijken een kwart seconde later mee, of iets meer bij slechte wifi, zodat het beeld vloeiend blijft.
- Pauzeer je tijdens je beurt, dan wachten de anderen. Met twee ploegen stopt de match als een computer weggaat.
- Bij ieder voor zich neemt de computer over van wie weggaat, of van wie 30 seconden lang niet reageert tijdens de eigen beurt. Gaat computer 1 weg, dan stopt de match.
- De openbare server van PeerJS brengt de computers samen. Tussen de computers gaan enkel de namen, de gekozen instellingen en de bediening. Typ geen echte namen.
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

- Een ronde telt één beurt per ploeg, of één per speler bij ieder voor zich. De stormvlaag blijft de hele ronde gelijk.
- Per beurt gebruik je één gadget. Daarna heb je nog 3 seconden om weg te lopen.
- Water schakelt een figuur meteen uit. Een hoge val kost HP.
- Wie als laatste figuren overhoudt, wint. Valt iedereen samen uit, dan is het gelijkspel.
- Bij een rematch begint de andere ploeg, of de volgende speler.

## Ieder voor zich

Kies **Op dezelfde computer** en dan **Ieder voor zich**. Er spelen 3 tot 6 spelers mee, elk met één figuur, een eigen kleur en een eigen voorraad gadgets.

- Kies per speler **mens** of **computer**. Standaard ben jij speler 1 en speelt de computer de rest.
- De computer mikt op alle anderen, niet enkel op jou. Hij begint slordig en mikt elke ronde wat beter.
- Ligt elke mens eruit, dan spelen de computers de match drie keer zo snel uit.
- Wie geen naam typt, heet zoals zijn figuur. Elk figuur komt maar één keer voor.
- Om de beurt, in de volgorde van de spelers. Wie uitgeschakeld is, slaat over.
- De startplaatsen worden bij elke match opnieuw verdeeld.
- Wie als laatste overblijft, wint.

## Wind en volledig scherm

- **Wind** zet je aan of uit bij het instellen van een match, en tijdens de match in de pauze. Uit betekent: windstil.
- Zet je de wind in dezelfde ronde weer aan, dan is het dezelfde vlaag. Tijdens een schot wacht de wissel tot het schot voorbij is.
- Online kiest computer 1, ook tijdens de match. De wind verandert dan op alle computers tegelijk.
- **Volledig scherm** staat in het menu en in de pauze. Een iPhone kan dit niet, daar is de knop er niet.

## Gadgets

| Gadget | Toets | Voorraad | Werking |
| --- | --- | --- | --- |
| Spijkerbol | 1 | onbeperkt | Licht, drijft sterk af, ontploft bij inslag |
| Veerpot | 2 | 3 | Stuitert en ontploft na 3 seconden, grote krater |
| Magneetpuls | 3 | 3 | Duwt figuren weg, geen schade aan HP of terrein |
| Ankerklem | 4 | 2 | Je schiet niet, maar klemt je vast: tot je volgende beurt duwt elke klap je nog maar een kwart zo hard. HP verlies je wel |
| Knikkerton | 5 | 2 | Barst open in vijf knikkers die elk apart ontploffen |
| Boorkever | 6 | 2 | Graaft hoogstens 150 px door muur of grond en ontploft aan de andere kant |
| Pakjesregen | 7 | 1 | Vijf pakjes vallen uit de lucht waar het signaal landt; een dak beschermt |
| Koekenpan | 8 | 3 | Mep van dichtbij: 30 HP en een verre vlucht in de mikrichting |
| Stoomketel | 9 | 1 | Je zet hem neer; na 4 seconden volgt de zwaarste knal |
| Flitspoort | 0 | 2 | Geen schade: je verhuist naar de plek waar hij landt |

## Figuren

Elke ploeg kiest vooraf een figuur: Blikkie, Kwaak, Oehoe, Knip, Slier, Waggel, Vonk of Snor. Online kiest elke computer zijn eigen figuur. Het figuur verandert enkel het uiterlijk. De drie figuren van een ploeg herken je aan helm, muts en pet.

## Arena's

Dok 17, De Kraanwerf, Brugge, Londen, Parijs en Egypte.

## Opbouw

- `js/arenas.js`, `js/terrein.js`: arenagegevens en het terreinraster
- `js/simulatie.js`: fysica en gadgetwaarden; `js/beurten.js`: beurtverloop
- `js/sommen.js`: leerjaren en rekenopgaven
- `js/tekening.js`, `js/figuren.js`, `js/weergave.js`: vormen, figuren, camera en effecten
- `js/invoer.js`, `js/geluid.js`, `js/hoofd.js`: bediening, klanken, schermen en spellus
- `js/computer.js`: de computer als speler
- `js/online.js`: online spelen; `js/peerjs.min.js`: PeerJS 1.5.5, MIT-licentie in `js/peerjs.LICENSE.txt`

## Testen (enkel voor wie aan de code werkt)

`node tests/kern.test.js` test fysica, beurten, sommen en online naspelen. `tests/browser.test.js` speelt het spel in Chrome en vereist `playwright-core`.
