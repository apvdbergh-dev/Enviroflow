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

## Lokaal
```
node app/build.mjs                       # maakt app/dist
node --no-warnings app/dev.mjs           # http://localhost:8790, startcode TEST, gegevens alleen in het geheugen
node --no-warnings app/test/api.mjs      # servertests
node --no-warnings app/test/jan.mjs      # wie ziet wat, en taken uit een chat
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
Bindings: `DB` (D1 `enviroflow-app`), `APP_FILES` (KV), `EF_DATA` (KV van de website). Geheimen: `SETUP_CODE` (alleen voor het eerste account) en `APP_KEY` (ook op het websiteproject). Variabelen: `PUBLIC_URL`, `WEBSITE`, `NODE_VERSION`.
De mini-worker `enviroflow-app-klok` roept elke tien minuten `/api/cron` aan: website ophalen, herinneringen, 's nachts een back-up (60 dagen bewaard).
Nieuwe tabel of kolom nodig? Pas `schema.sql` aan en voer hem uit op D1.

## Voor Claude: in de gegevens werken
Gebruik de MCP-koppeling (Instellingen, Claude in de app): `overzicht`, `zoeken`, `lijst`, `bekijk`, `opslaan`, `verwijderen`, `producten`. Geef bij elke taak en afspraak `voor` mee. Schrijf niet rechtstreeks in `records`: gebruik `applyOps` (server/data.mjs), anders komt een wijziging niet op de andere apparaten aan.
Zet nooit klantgegevens, codes of sleutels in deze repository. Verzin geen klantgegevens.

## Licenties
Preact (MIT, © Jason Miller) en htm (Apache-2.0, © Google) zitten in `public/js/ui-kern.js`. De pdf-lezer pdf.js 4.10.38 (Apache-2.0, © Mozilla) staat in `public/pdfjs/`. Lettertype Archivo: SIL Open Font License. Kaart en adressen: PDOK, Kadaster (CC BY 4.0).
