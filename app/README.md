# EnviroFlow-app

Klanten, kansen, offertes, bestellingen, facturen, taken, agenda, kosten en uren in één installeerbare webapp (PWA). Gratis te draaien op Cloudflare: Pages, D1 en KV.

## Hoe het werkt
- `public/`: de app zelf. Losse ES-modules met Preact en htm (`js/ui-kern.js`), geen bundelaar. Alles staat ook op het apparaat (IndexedDB), dus hij werkt zonder internet. Wijzigingen gaan als kleine patches naar de server (`js/store.js`).
- `server/`: de API. Draait op Cloudflare via `functions/` en lokaal via `dev.mjs`. Alle gegevens staan als JSON in de tabel `records`; `changes` is het logboek.
- `public/js/calc.js`: bedragen en btw, gebruikt door app, server en offertepagina. Pas berekeningen alleen daar aan.
- De producten komen uit `../src/data/`. Een nieuw product op de website staat na het publiceren ook in de app.
- Aanvragen en bestellingen komen uit de KV-opslag van de website (binding `EF_DATA`). Offertenummers komen uit dezelfde teller.
- Klanten zien offertes op `www.enviroflow.nl/o/<code>`; `functions/o/` van de website geeft die pagina door.
- Mail gaat via `/api/app-mail` van de website, met de gedeelde sleutel `APP_KEY`.

### Kaart
- `views/kaart.js`: klein kaartje op Vandaag en de grote kaart (`#/kaart`, of `#/kaart/<bedrijf>`). Ondergrond: OpenFreeMap met MapLibre in onze eigen kleuren, met Nederlandse plaatsnamen. Geen internet of een oud toestel? Dan tekent de app de landen zelf (`js/wereld.js`, gemaakt met `tools/wereld.mjs`).
- Elk bedrijf krijgt `lat`, `lng` en `geo` (`adres`, `plaats` of `land`: hoe zeker de plek is). Zonder land is het Nederland. Landen en hun namen: `js/landen.js`.

### Relaties die zichzelf aanvullen
- `server/plek.mjs`: staat er geen adres, dan zoekt de server het op de eigen website van het bedrijf (ook via het e-mailadres). Alleen lege velden worden gevuld, `adresBron` onthoudt waar het vandaan komt. Een Nederlands adres telt pas als het Kadaster (PDOK) het kent. Het buitenland gaat via OpenStreetMap (Nominatim, anders Photon).
- Een aanvraag of bestelling van de website wordt vanzelf een relatie met contactpersoon (`koppel` in `server/website.mjs`), behalve als het reclame is.
- Claude en ChatGPT voegen via de koppeling nieuwe relaties toe.
- Een dagelijkse taak in Claude (connectors EnviroFlow en Microsoft 365) loopt de mail na, voegt nieuwe relaties toe en schrijft contactmomenten op. `mail_stand` onthoudt tot waar, en `mailId` voorkomt dat dezelfde mail er twee keer in komt. Staat er bij die klant rond dezelfde tijd al iets zonder kenmerk (zelf opgeschreven met `verslag`), dan slaat de koppeling niets op en vraagt eerst of het dezelfde mail is. Is niet te zien wie van ons een mail uit de gedeelde mailbox stuurde, dan staat er `by: 'mailbox'` in plaats van een gok.

### Chat en praten
- `views/chat.js` en `server/vraag.mjs`: iemand vraagt wat de ander heeft gedaan. `server/weten.mjs` zoekt de feiten erbij, `server/ai.mjs` laat Workers AI daar een antwoord van schrijven, met een link naar elke bron. Staat het er niet in, dan gaat de vraag door naar de ander: melding op de telefoon, en zichtbaar voor zijn of haar Claude of ChatGPT.
- Een medewerker hoort wat een ander voor een klant heeft gedáán, niet wat die nog moet doen. Dat kan alleen die ander zelf aanzetten (Instellingen, Claude en ChatGPT; `deel:<gebruiker>` in `meta`).
- "Wat is mijn belangrijkste taak?" of "waar moet ik beginnen?" gaat over het eigen werk. `opVolgorde` in `weten.mjs` zet taken, wachtende aanvragen, stille offertes en late facturen op volgorde, met bij elk punt waarom het daar staat.
- Praten: `js/spreek.js` neemt op, `/api/spraak` maakt er tekst van (Whisper). De opname wordt niet bewaard. Voorlezen doet het toestel zelf. `js/stilte.js` bepaalt wanneer iemand klaar is met praten: na 3,5 tellen stilte, of 6 als er nog maar een paar woorden zijn gezegd. Komt er toch maar een begin door ("Ik wil"), dan blijft dat in het veld staan om af te maken.
- Workers AI geeft 10.000 'neurons' per dag gratis. De app stopt zelf bij 9.000, dus er ontstaan nooit kosten. Is het op, dan geeft de chat de losse feiten.

### Claude en ChatGPT
- `/mcp/<code>` (`server/mcp.mjs`): koppeling voor Claude en ChatGPT, per persoon, met precies de rechten van die persoon.
- `/lees/<code>` (`server/lees.mjs`): leeslink, een pagina met de laatste stand voor een ChatGPT-abonnement dat geen eigen koppelingen toestaat. Alleen lezen.
- Alle codes staan alleen als hash in de database en zijn in Instellingen in te trekken.

## Lokaal
```
node app/build.mjs                       # maakt app/dist
node --no-warnings app/dev.mjs           # http://localhost:8790, startcode TEST, gegevens alleen in het geheugen
node --no-warnings app/test/api.mjs      # servertests
node --no-warnings app/test/jan.mjs      # wie ziet wat, en taken uit een chat
node --no-warnings app/test/chat.mjs     # chat, spraak, ChatGPT, leeslink, relaties aanvullen en de kaart
```

### Klikrobot
Opent elk scherm en klikt elke link en knop aan, ook in vensters en menu's. Meldt wat niets doet, een fout geeft, bedekt is of buiten het scherm valt. Nodig: Playwright met Chromium.
```
node app/build.mjs && app/test/klik/alles.sh pieter telefoon     # of: jan, en laptop of tablet
```
De gegevens zijn verzonnen (`test/klik/proefdata.mjs`) en de server is nagebootst; er gaat niets naar buiten.

## Wie ziet wat
- `eigenaar` ziet alles. `medewerker` ziet klanten, kansen, offertes en bestellingen, maar geen taken, afspraken, notities, uren en ritten van een ander. De regel staat op één plek: `hiddenSql` in `server/data.mjs`. De server stuurt verborgen gegevens niet mee (`x: 2`), dus ze staan ook nooit op zijn apparaat. Dezelfde regel geldt voor de Claude-koppeling, de agenda-link, de geschiedenis en de back-ups.
- `owner` is degene van wie iets is; leeg betekent voor iedereen.
- Voor wie een taak is, bepaalt één bestand: `public/js/wie.js`. De app, het inlezen van een chat en de Claude-koppeling gebruiken het alle drie. Een nieuwe taak zonder naam, of met een onbekende naam, wordt geweigerd in plaats van gegokt.
- Uitnodigen (Instellingen) maakt meteen een plek voor de ander (`pending`), zodat je al taken kunt klaarzetten. Rechten wijzigen verhoogt `epoch`; het apparaat haalt dan alles opnieuw op.

## Online
Pages-project `enviroflow-app`, zelfde repository en productiebranch, root `app`, bouwopdracht `node build.mjs`, map `dist`.
Bindings: `DB` (D1 `enviroflow-app`), `APP_FILES` (KV), `EF_DATA` (KV van de website), `AI` (Workers AI). Geheimen: `SETUP_CODE` (alleen voor het eerste account) en `APP_KEY` (ook op het websiteproject). Variabelen: `PUBLIC_URL`, `WEBSITE`, `NODE_VERSION`.
De mini-worker `enviroflow-app-klok` roept elke tien minuten `/api/cron` aan: website ophalen, herinneringen, 's nachts een back-up (60 dagen bewaard). Daarna `/api/cron?plek`: één relatie aanvullen en op de kaart zetten.
Nieuwe tabel of kolom nodig? Pas `schema.sql` aan en voer hem uit op D1.

## Voor Claude: in de gegevens werken
Gebruik de MCP-koppeling (Instellingen, Claude en ChatGPT in de app): `overzicht`, `gedaan`, `verslag`, `zoeken`, `lijst`, `bekijk`, `opslaan`, `vraag_collega`, `antwoord`, `verwijderen`, `producten`, `mail_stand` (alleen de eigenaar). Is er iets voor een klant gedaan, schrijf dat dan op met `verslag`: daar antwoordt de chat uit. Geef bij elke taak en afspraak `voor` mee. Schrijf niet rechtstreeks in `records`: gebruik `applyOps` (server/data.mjs), anders komt een wijziging niet op de andere apparaten aan.
Zet nooit klantgegevens, codes of sleutels in deze repository. Verzin geen klantgegevens.

## Licenties
Preact (MIT, © Jason Miller) en htm (Apache-2.0, © Google) zitten in `public/js/ui-kern.js`. De pdf-lezer pdf.js 4.10.38 (Apache-2.0, © Mozilla) staat in `public/pdfjs/`. Lettertype Archivo: SIL Open Font License. Kaart en adressen: PDOK, Kadaster (CC BY 4.0). MapLibre GL JS 6.22.0 (BSD-3-Clause, © MapLibre contributors) staat in `public/maplibre/`; de naam van de worker is aangepast naar `.js`. Kaartgegevens: OpenFreeMap, OpenMapTiles en OpenStreetMap (ODbL), met bronvermelding op de kaart. Landgrenzen in `js/wereld.js`: Natural Earth (vrij van rechten).
