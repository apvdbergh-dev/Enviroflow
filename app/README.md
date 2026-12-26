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
```

## Online
Pages-project `enviroflow-app`, zelfde repository en productiebranch, root `app`, bouwopdracht `node build.mjs`, map `dist`.
Bindings: `DB` (D1 `enviroflow-app`), `APP_FILES` (KV), `EF_DATA` (KV van de website). Geheimen: `SETUP_CODE` (alleen voor het eerste account) en `APP_KEY` (ook op het websiteproject). Variabelen: `PUBLIC_URL`, `WEBSITE`, `NODE_VERSION`.
De mini-worker `enviroflow-app-klok` roept elke tien minuten `/api/cron` aan: website ophalen, herinneringen, 's nachts een back-up (60 dagen bewaard).
Nieuwe tabel of kolom nodig? Pas `schema.sql` aan en voer hem uit op D1.

## Voor Claude: in de gegevens werken
Gebruik de MCP-koppeling (Instellingen, Claude in de app): `overzicht`, `zoeken`, `lijst`, `bekijk`, `opslaan`, `verwijderen`, `producten`. Schrijf niet rechtstreeks in `records`: gebruik `applyOps` (server/data.mjs), anders komt een wijziging niet op de andere apparaten aan.
Zet nooit klantgegevens, codes of sleutels in deze repository. Verzin geen klantgegevens.

## Licenties
Preact (MIT, © Jason Miller) en htm (Apache-2.0, © Google) zitten in `public/js/ui-kern.js`. Lettertype Archivo: SIL Open Font License. Kaart en adressen: PDOK, Kadaster (CC BY 4.0).
