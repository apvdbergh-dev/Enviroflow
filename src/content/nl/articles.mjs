// Kennisbankartikelen (Nederlands). De Engelse versie staat in src/content/en/articles.mjs met dezelfde slugs.
// Regels altijd met de officiële bron erbij; productgegevens alleen uit src/data/products.json.
//
// Opbouw van een artikel:
//   kicker, title (H1), seoTitle, description, updated, image {src, alt}, intro, takeaways[]
//   sections[]: { h, p[], image {src, alt, caption}, list[], steps[{t, d}], table {head, rows, note}, callout {t, d}, after[] }
//   faq[{q, a}], categories[], products[], sources[{label, url}]
// In tekst mag [linktekst](/pad/) en **vet** staan.

const IMG = '/assets/img/producten/';
const SRC = {
  pgs15: { label: 'IPLO – PGS 15: productopvang in een opslagvoorziening', url: 'https://iplo.nl/thema/externe-veiligheid/handleiding-publicatiereeks-gevaarlijke-stoffen/pgs-15-algemene-voorschriften/pgs-15-opslagvoorzieningen/pgs-15-productopvang-opslagvoorziening/' },
  pgs: { label: 'Publicatiereeks Gevaarlijke Stoffen (officiële PGS-website)', url: 'https://publicatiereeksgevaarlijkestoffen.nl/' },
  pgs30: { label: 'PGS 30:2021 – Vloeibare brandstoffen, bovengrondse tankinstallaties', url: 'https://publicatiereeksgevaarlijkestoffen.nl/publicaties/online/pgs-30/2021/1-1-april-2026' },
  diesel: { label: 'IPLO – Regels bodem: opslaan van diesel in een bovengrondse opslagtank', url: 'https://iplo.nl/regelgeving/regels-voor-activiteiten/opslaan-diesel-oxiderende-bijtende-aquatoxische/regels-bodem/' },
  mestBodem: { label: 'IPLO – Regels bodem: opslaan van drijfmest in een mestbassin (paragraaf 4.86 Bal)', url: 'https://iplo.nl/regelgeving/regels-voor-activiteiten/opslaan-drijfmest-digestaat-dunne-fractie/regels-bodem/' },
  mestRegels: { label: 'IPLO – Opslaan van mest: wanneer welke regels gelden', url: 'https://iplo.nl/thema/toepassing-regels-praktijk/veehouderijen/opslaan-mest-wanneer-welke-regels-gelden/' },
  rvo: { label: 'RVO – Wanneer mest uitrijden 2026 (tabel)', url: 'https://www.rvo.nl/sites/default/files/2026-02/Tabel-1-Wanneer-mest-uitrijden-2026.pdf' },
  lekbak: { label: 'IPLO – Lekbak: definitie en eisen (paragraaf 5.4.2 Bal)', url: 'https://iplo.nl/regelgeving/regels-voor-activiteiten/bodemmodules/bodembeschermende-voorzieningen/lekbak/' },
  voorzieningen: { label: 'IPLO – Bodembeschermende voorzieningen', url: 'https://iplo.nl/regelgeving/regels-voor-activiteiten/bodemmodules/bodembeschermende-voorzieningen/' },
  ondergrenzen: { label: 'IPLO – Opslaan van gevaarlijke stoffen in verpakking (paragraaf 3.2.9 Bal)', url: 'https://iplo.nl/regelgeving/regels-voor-activiteiten/milieubelastende-activiteiten-hoofdstuk-3-bal/activiteiten/opslaan-gevaarlijke/' },
  ondergrenzenNieuws: { label: 'IPLO – Ondergrenzen verpakte gevaarlijke stoffen (artikel 3.27 en 4.1012 Bal)', url: 'https://iplo.nl/thema/externe-veiligheid/nieuws-externe-veiligheid/ondergrenzen-verpakte-gevaarlijke-stoffen/' },
  werkvoorraad: { label: 'IPLO – PGS 15: het opslaan van gevaarlijke en CMR-stoffen (werkvoorraad)', url: 'https://iplo.nl/thema/externe-veiligheid/publicatiereeks-gevaarlijke-stoffen-pgs/handleiding-publicatiereeks-gevaarlijke-stoffen/pgs-15-algemene-voorschriften/pgs-15-opslaan-gevaarlijke-cmr-stoffen/' },
  goederen: { label: 'IPLO – Regels bodem: opslaan van goederen (paragraaf 4.104 Bal)', url: 'https://iplo.nl/regelgeving/regels-voor-activiteiten/opslaan-goederen/regels-bodem/' },
  opslagtank: { label: 'IPLO – Dit valt onder opslagtank voor vloeistoffen (paragraaf 3.2.8 Bal)', url: 'https://iplo.nl/regelgeving/regels-voor-activiteiten/milieubelastende-activiteiten-hoofdstuk-3-bal/activiteiten/opslagtank/' },
  tankcontainer: { label: 'IPLO – Regels bodem: tankcontainer of verpakking als opslagtank (paragraaf 4.95 Bal)', url: 'https://iplo.nl/regelgeving/regels-voor-activiteiten/opslaan-bijtende-aquatoxische-vloeistoffen/regels-bodem/' },
  ibcRegels: { label: 'IPLO – Intermediate bulkcontainer (IBC): verpakking of opslagtank', url: 'https://iplo.nl/thema/bodem/bodembescherming/regels-bodem/intermediate-bulkcontainer-ibc-verpakking/' },
  adblue: { label: 'IPLO – Regels voor het tanken en opslaan van ureum (AdBlue)', url: 'https://iplo.nl/regelgeving/regels-voor-activiteiten/regels-tanken-opslaan-ureum-adblue/' },
  zorgplicht: { label: 'IPLO – Zorgplicht bodem', url: 'https://iplo.nl/thema/bodem/bodembescherming/zorgplicht-bodemverontreiniging/' },
  pgs15Verpakking: { label: 'IPLO – PGS 15: verpakking en etikettering', url: 'https://iplo.nl/thema/externe-veiligheid/publicatiereeks-gevaarlijke-stoffen-pgs/handleiding-publicatiereeks-gevaarlijke-stoffen/pgs-15-algemene-voorschriften/pgs-15-verpakking-etikettering/' },
  schuetz: { label: 'Schütz – datasheet ECOBULK MX 1000 met stalen pallet (maart 2026, Duits)', url: 'https://www.schuetz-packaging.net/downloads/datenblaetter-ibc/datenblatt-ecobulk-mx-1000-mit-3-kufen-stahlpalette/datasheet-schuetz-ecobulk-mx-3-skid-steel-pallet-de.pdf' },
  werit: { label: 'Werit – datasheet IBC TOPline (Duits)', url: 'https://www.werit.eu/sites/default/files/2026-03/datenblatt_topline_de.pdf' }
};
const L = {
  opvang: '/flexibele-lekbak/',
  brandwater: '/producten/flexibele-tanks/brandwatertanks/',
  drinkwater: '/producten/flexibele-tanks/drinkwatertanks/',
  buffer: '/producten/flexibele-tanks/industriele-water-en-buffertanks/',
  afvalwater: '/producten/flexibele-tanks/afvalwatertanks/',
  brandstof: '/producten/flexibele-tanks/brandstoftanks/',
  uan: '/producten/flexibele-tanks/uan-tanks/',
  mest: '/producten/flexibele-tanks/mest-en-slurrytanks/',
  mobiel: '/producten/mobiel-en-calamiteiten/mobiele-watertanks/',
  open: '/producten/mobiel-en-calamiteiten/open-zelfdragende-tanks/',
  kering: '/producten/mobiel-en-calamiteiten/mobiele-waterkeringen/',
  capaciteit: '/kennisbank/hoe-kies-je-de-juiste-opvangcapaciteit/',
  ibc: '/flexibele-lekbak/', // het oude keuzeartikel voor IBC's is samengevoegd met de lekbakpagina
  lekbak: '/flexibele-lekbak/',
  verplicht: '/kennisbank/wanneer-is-een-lekbak-verplicht/',
  ibcMaten: '/kennisbank/ibc-afmetingen/',
  brandstofArtikel: '/kennisbank/brandstof-tijdelijk-opslaan-op-locatie/',
  wateropslag: '/kennisbank/tijdelijke-wateropslag-op-de-bouwplaats/', // hoofdpagina tijdelijke wateropslag en mobiele watervoorziening
  zwembad: '/kennisbank/zwembadwater-tijdelijk-opslaan/',
  fuelbase: '/producten/flexibele-tanks/brandstoftanks/fuelbase-brandstoftank/' // hoofdpagina voor "flexibele brandstoftank"
};
const UPDATED = '2026-10-17';

export default [
  {
    slug: 'wanneer-is-een-lekbak-verplicht',
    kicker: 'Regels en berekenen',
    title: 'Wanneer is een lekbak verplicht? De regels per situatie',
    seoTitle: 'Wanneer is een lekbak verplicht? Regels per situatie | EnviroFlow',
    description: "Wanneer is een lekbak verplicht? Regels voor gevaarlijke stoffen, olie, diesel, IBC's en AdBlue per situatie, met de eisen aan de lekbak en de officiële bron.",
    updated: '2026-11-13',
    image: { src: IMG + 'opvangbak-2-ibc.jpg', alt: "Twee IBC's in een flexibele lekbak" },
    intro: 'Of een lekbak verplicht is, hangt af van wat u opslaat, hoeveel en op welke manier. Voor vloeibare gevaarlijke stoffen in verpakking, voor een bovengrondse dieseltank en voor een IBC die als opslagtank dient, schrijven de regels opvang voor. Voor AdBlue niet. Hieronder staat per situatie wat er geldt, steeds met de officiële bron erbij.',
    takeaways: [
      'Voor **vloeibare gevaarlijke stoffen in verpakking** is productopvang verplicht zodra PGS 15 geldt (voorschrift 3.6.1).',
      'Een **bovengrondse dieseltank** van meer dan 250 liter staat boven of in een lekbak, of is dubbelwandig met lekdetectie.',
      'Een **IBC die als opslagtank dient**, staat boven of in een lekbak die de volledige inhoud opvangt.',
      'Voor **AdBlue** stelt het Bal geen regels aan de opslag. Wel geldt de zorgplicht.',
      'Een lekbak vangt minimaal **110% van de grootste verpakking** op, en minimaal 10% van het totaal.'
    ],
    sections: [
      {
        h: 'Het korte antwoord per situatie',
        p: ['Een lekbak is verplicht als u vloeibare gevaarlijke stoffen in verpakking opslaat en PGS 15 geldt, als u diesel opslaat in een bovengrondse tank van meer dan 250 liter (tenzij die dubbelwandig is met lekdetectie), en als een IBC of tankcontainer als opslagtank dient. Voor oliën en vetten in een geopende verpakking is een lekbak ook voorgeschreven. Voor AdBlue niet.'],
        table: {
          head: ['Wat slaat u op?', 'Lekbak verplicht?', 'Waar staat het?'],
          rows: [
            ["Vloeibare gevaarlijke stoffen in verpakking (vaten, jerrycans, IBC's), boven de ondergrens", 'Ja: productopvang', 'PGS 15, voorschrift 3.6.1 (via paragraaf 4.98 Bal)'],
            ['Werkvoorraad gevaarlijke stoffen van meer dan 50 liter', 'Ja: lekbak of gelijkwaardige voorziening', 'PGS 15'],
            ['Oliën en vetten in een geopende verpakking', 'Ja: een lekbak boven een aaneengesloten vloer', 'Artikel 4.1063a Bal'],
            ['Oliën en vetten in een afgesloten verpakking', 'Nee: een elementenbodemvoorziening is voldoende', 'Artikel 4.1063a Bal'],
            ['Bovengrondse dieseltank van meer dan 250 liter', 'Ja, of een dubbelwandige tank met lekdetectie', 'Paragraaf 4.94 Bal'],
            ['IBC of tankcontainer die als opslagtank dient (meer dan 250 liter)', 'Ja: de lekbak vangt de volledige inhoud op', 'Paragraaf 4.95 Bal'],
            ['AdBlue (ureum)', 'Niet voorgeschreven; wel geldt de zorgplicht', 'Artikel 2.11 Bal']
          ],
          note: 'Dit zijn de landelijke regels uit het Besluit activiteiten leefomgeving (Bal) en PGS 15, stand november 2026. Welke paragraaf voor uw bedrijf geldt, hangt af van uw activiteiten. Een omgevingsvergunning of het omgevingsplan van uw gemeente kan strengere eisen stellen.'
        },
        callout: { t: 'Geen juridisch advies', d: 'Dit artikel vat de regels samen. De officiële teksten en het bevoegd gezag (meestal de gemeente of de omgevingsdienst) zijn leidend. De bronnen staan onderaan.' }
      },
      {
        h: 'Wat is een lekbak volgens de wet?',
        p: ['Het Bal omschrijft een lekbak als **een bodembeschermende voorziening met opstaande randen**. Een lekbak mag niet zijn aangesloten op het vuilwaterriool. Naast de lekbak kent het Bal drie soorten vloeren:'],
        list: [
          '**Vloeistofdichte bodemvoorziening:** een vloer of verharding die door een inspectie-instantie is beoordeeld en goedgekeurd.',
          '**Aaneengesloten bodemvoorziening:** een vloer of verharding die stoffen tijdelijk tegenhoudt en waarvan de naden zijn gedicht.',
          '**Elementenbodemvoorziening:** een vloer of verharding die stoffen tijdelijk tegenhoudt, maar waarvan de naden niet zijn gedicht.'
        ],
        after: ['Per activiteit schrijft het Bal voor welke voorziening minimaal nodig is. Soms is dat alleen een vloer, soms een lekbak, soms allebei.']
      },
      {
        h: 'Gevaarlijke stoffen in verpakking: PGS 15',
        p: ["Slaat u gevaarlijke stoffen op in verpakking, zoals vaten, jerrycans of IBC's? Dan valt dat onder het Bal zodra u boven één van deze ondergrenzen komt:"],
        list: [
          '**1 kg** stoffen van ADR-klasse 5.2, 6.1 (verpakkingsgroep I), 6.2 (categorie I1 of I2) of 8 (verpakkingsgroep I)',
          '**25 kg** vloeibare stoffen van ADR-klasse 3, verpakkingsgroep I of II (brandbare vloeistoffen)',
          '**25 liter** giftige of bijtende gassen van ADR-klasse 2',
          '**125 liter** brandbare gassen van ADR-klasse 2 in gasflessen',
          '**1.000 kg** gevaarlijke stoffen in verpakking in totaal'
        ],
        after: [
          'Komt u boven één van deze grenzen, dan moet de opslag van **alle** verpakte gevaarlijke stoffen voldoen aan PGS 15 (artikel 4.1012 Bal). De werkvoorraad telt niet mee als opslag.',
          'PGS 15 schrijft voor vloeibare gevaarlijke stoffen **productopvang** voor (voorschrift 3.6.1): bij een lekkage mag de vloeistof niet uit de opslagvoorziening stromen. Die opvang mag u voor de hele opslagvoorziening regelen, of met lekbakken per stelling, pallet of verpakking. Voor vaste gevaarlijke stoffen is productopvang niet nodig.'
        ],
        callout: { t: 'Werkvoorraad van meer dan 50 liter', d: 'Staat er buiten de opslagvoorziening een werkvoorraad van meer dan 50 liter, dan hoort de verpakking boven een vloeistofdichte lekbak of een gelijkwaardige voorziening. Daarvan mag worden afgeweken als de vloer van de werkruimte ten minste vloeistofkerend is. Voor brandbare vloeistoffen (ADR-klasse 3) blijft een lekbak of gelijkwaardige voorziening nodig.' }
      },
      {
        h: "Olie en vetten in vaten, jerrycans of IBC's",
        p: [
          'Oliën en vetten die geen brandbare vloeistof van ADR-klasse 3 zijn, vallen niet onder de regels voor gevaarlijke stoffen. Daarvoor gelden de bodemregels voor het opslaan van goederen (paragraaf 4.104 Bal). Die paragraaf geldt voor bedrijven waarvoor het Bal haar aanwijst; dat hangt af van uw bedrijfsactiviteit.',
          'De hoofdregel staat in artikel 4.1063a: oliën, vetten en pekel in verpakking staan boven een **aaneengesloten bodemvoorziening én een lekbak**. Een dubbele bescherming dus. Er zijn twee uitzonderingen:'
        ],
        list: [
          'Staat de olie in een **afgesloten verpakking**, dan is een elementenbodemvoorziening voldoende. Een jerrycan met een dichte dop is daar een voorbeeld van.',
          'Voor **smeervetten** is een elementenbodemvoorziening altijd voldoende, ook als de verpakking geopend is.'
        ],
        after: ['Kort gezegd: een dicht vat op voorraad mag op een verharde vloer staan. Is de verpakking geopend, dan geldt de hoofdregel en hoort er een lekbak onder.']
      },
      {
        h: 'Dieseltank: lekbak of dubbelwandig',
        p: [
          'Een bovengrondse opslagtank van meer dan 250 liter met diesel valt onder het Bal (paragraaf 3.2.8). Voor de bodem geldt paragraaf 4.94: de tank staat **boven of in een lekbak**, of is **dubbelwandig met een lekdetectiesysteem** in de wand.',
          'Het aansluitpunt van de vulleiding hoort boven een vloeistofdichte bodemvoorziening, of boven of in een vulpuntmorsbak. Zit die morsbak op de tank, dan is een inhoud van 5 liter genoeg. Staat hij los, dan is minimaal 65 liter nodig.',
          'Dezelfde paragraaf geldt voor bovengrondse tanks met oxiderende, bijtende of aquatoxische vloeistoffen, oliën, vetten of pekel.',
          `Meer over tanken op locatie leest u in [Diesel tijdelijk opslaan op de bouwplaats of bij een aggregaat](${L.brandstofArtikel}).`
        ]
      },
      {
        h: 'IBC: verpakking of opslagtank?',
        p: ['Een IBC is volgens het Bal altijd een verpakking. Hij kan daarnaast ook een opslagtank zijn. Dat is zo als de IBC **op een vaste plaats staat en door een tankwagen wordt gevuld of geleegd**. Een IBC die u leeg of vol omwisselt, is geen opslagtank. Het verschil bepaalt welke regels gelden:'],
        table: {
          head: ['', 'IBC als verpakking', 'IBC als opslagtank'],
          rows: [
            ['Wanneer', 'U wisselt de IBC om: vol erin, leeg eruit', 'De IBC blijft staan en wordt door een tankwagen gevuld of geleegd'],
            ['Welke regels', 'Gevaarlijke stoffen: paragraaf 4.98 Bal en PGS 15. Oliën en vetten: paragraaf 4.104 Bal', 'Paragraaf 4.95 Bal, bij een inhoud van meer dan 250 liter'],
            ['Opvang', 'Minimaal 110% van de grootste verpakking, of 10% van het totaal als dat meer is', 'Boven of in een lekbak die de volledige inhoud opvangt'],
            ['Keuring van de IBC', 'Volgens de vervoersregels van het ADR', 'ADR hoofdstuk 6.5 is voorgeschreven, met inspecties om de 2,5 en 5 jaar']
          ]
        },
        after: [
          'Paragraaf 4.95 geldt voor diesel, oxiderende, bijtende of aquatoxische vloeistoffen, oliën, vetten en pekel. Na het verplaatsen controleert u de IBC en de aangesloten leidingen op beschadigingen.',
          `De maten en het gewicht van een IBC staan in [IBC afmetingen: maten, inhoud en gewicht](${L.ibcMaten}).`
        ]
      },
      {
        h: 'AdBlue: geen lekbak voorgeschreven',
        p: [
          'Het Bal stelt **geen regels aan de opslag van ureum (AdBlue)**. Een lekbak onder een IBC of tank met AdBlue is dus niet voorgeschreven.',
          'Wel geldt de specifieke zorgplicht uit artikel 2.11 van het Bal: u voorkomt zo veel mogelijk dat de opslag nadelige gevolgen heeft voor de omgeving. Heeft u een omgevingsvergunning, dan kan het bevoegd gezag daarin eigen voorschriften opnemen.',
          'Tankt u AdBlue op dezelfde plek als brandstof, dan gelden daarvoor wel regels (paragrafen 4.39, 4.40, 4.42 en 4.43 Bal).'
        ]
      },
      {
        h: 'Aggregaat, pomp of machine',
        p: [
          'Staat er bij het aggregaat een losse dieseltank van meer dan 250 liter, dan gelden daarvoor de tankregels hierboven: een lekbak, of een dubbelwandige tank met lekdetectie. Dient een IBC met diesel als opslagtank, dan geldt paragraaf 4.95: een lekbak die de volledige inhoud opvangt.',
          'Voor het aggregaat, de pomp of de machine zelf geldt in elk geval de **zorgplicht**: wie een activiteit verricht, treft maatregelen om bodemverontreiniging te voorkomen, voor zover dat redelijkerwijs mogelijk is. Gemorste vloeistof ruimt u op. Een lekbak onder het apparaat vangt lekkende olie of brandstof op voordat die de bodem bereikt.',
          'Werkt u op een bouwplaats of op het terrein van een opdrachtgever? Kijk dan ook in de vergunning en in de regels van de opdrachtgever. Die kunnen een lekbak voorschrijven.'
        ]
      },
      {
        h: 'Aan welke eisen moet een lekbak voldoen?',
        p: ['De eisen staan in paragraaf 5.4.2 van het Bal:'],
        list: [
          'De lekbak vangt **minimaal 110%** op van de inhoud van de grootste verpakking of opslagtank.',
          'Daarnaast vangt hij **minimaal 10%** op van de inhoud van alle opgeslagen stoffen samen.',
          'De lekbak is **bestand tegen de stoffen** die erin of erboven staan.',
          'Er blijven **geen stoffen en geen water** in de lekbak staan.',
          'De lekbak is **niet aangesloten op het vuilwaterriool**.'
        ],
        after: [
          `Rekenvoorbeelden staan in [Opvangcapaciteit berekenen: de 110%-regel uitgelegd](${L.capaciteit}).`,
          'Controleer de lekbak regelmatig, zodat hij niet vol raakt. Voor bodembeschermende voorzieningen houdt u een logboek bij van controles, onderhoud en reparaties. Dat mag digitaal.'
        ]
      },
      {
        h: 'Buiten: wat doet u met regenwater?',
        p: ['Een lekbak mag buiten staan, maar er mag geen water in blijven staan. Regenwater gaat af van de opvangcapaciteit. Het water uit de lekbak mag u niet lozen: u voert het af als afval. U kunt ook voorkomen dat er regen in de lekbak komt, bijvoorbeeld met een overkapping.']
      },
      {
        h: 'Welke lekbak past bij uw opslag?',
        p: [
          `Een [flexibele lekbak](${L.opvang}) is er in standaardmaten voor 1, 2, 4 of 10 IBC's, [voor vaten](/flexibele-lekbak/voor-vaten/), [voor een aggregaat](/flexibele-lekbak/voor-aggregaten/) en [voor voertuigen](/flexibele-lekbak/voor-voertuigen/). De lekbak voor één IBC heeft een opvangcapaciteit van 1.149 liter. Volgens de fabrikant blijft met de IBC erin minimaal 110% van de inhoud van de IBC over.`,
          `Slaat u diesel, benzine of agressieve chemicaliën op, kies dan een lekbak in EVA. De lekbak is alleen voor lekkage: haal gelekte vloeistof binnen 72 uur weg. Het verschil leest u in [PVC of EVA lekbak: wat is het verschil?](/kennisbank/verschil-pvc-en-eva-lekbak/) Welke maat u nodig heeft voor 1, 2, 4 of 10 IBC's, ziet u bij de [lekbakken voor IBC's](${L.ibc}).`
        ]
      }
    ],
    faq: [
      { q: 'Vanaf hoeveel liter is een lekbak verplicht?', a: 'Er is niet één grens. Voor brandbare vloeistoffen (ADR-klasse 3, verpakkingsgroep I of II) gelden de regels vanaf 25 kg, voor alle gevaarlijke stoffen in verpakking samen vanaf 1.000 kg. Voor een werkvoorraad ligt de grens bij 50 liter, voor een opslagtank of een IBC als opslagtank bij 250 liter.' },
      { q: 'Is een lekbak onder een IBC verplicht?', a: 'Dat hangt af van de inhoud en het gebruik. Zit er een vloeibare gevaarlijke stof in en geldt PGS 15, dan is productopvang verplicht. Dient de IBC als opslagtank voor bijvoorbeeld diesel of olie, dan staat hij boven of in een lekbak die de volledige inhoud opvangt. Voor AdBlue is geen lekbak voorgeschreven.' },
      { q: 'Is een lekbak verplicht voor AdBlue?', a: 'Nee. Het Bal stelt geen regels aan de opslag van ureum (AdBlue). Wel geldt de zorgplicht uit artikel 2.11 van het Bal, en in een omgevingsvergunning kunnen eigen voorschriften staan.' },
      { q: 'Is een lekbak onder een dieseltank verplicht?', a: 'Een bovengrondse dieseltank van meer dan 250 liter staat boven of in een lekbak, of is dubbelwandig met een lekdetectiesysteem in de wand. Dat staat in paragraaf 4.94 van het Bal.' },
      { q: 'Hoe groot moet een lekbak zijn?', a: 'Minimaal 110% van de inhoud van de grootste verpakking of tank, en minimaal 10% van alles wat er in totaal staat. Dient een IBC of tankcontainer als opslagtank, dan moet de lekbak de volledige inhoud kunnen opvangen.' },
      { q: 'Mag een lekbak op het riool zijn aangesloten?', a: 'Nee. Volgens het Bal is een lekbak niet aangesloten op het vuilwaterriool. Gelekte vloeistof en regenwater uit de lekbak voert u af als afval.' },
      { q: 'Mag een lekbak buiten staan?', a: 'Ja, maar er mag geen water in blijven staan. Voer regenwater uit de lekbak af als afval, of voorkom dat er regen in komt, bijvoorbeeld met een overkapping.' },
      { q: 'Is een flexibele lekbak ook toegestaan?', a: 'Het Bal omschrijft een lekbak als een bodembeschermende voorziening met opstaande randen, die bestand moet zijn tegen de opgeslagen stoffen. Controleer daarom per stof de bestendigheid. Voor opslag onder PGS 15 of een vergunning kunnen aanvullende eisen gelden. Overleg bij twijfel met het bevoegd gezag.' }
    ],
    categories: ['flexibele-opvangbakken'],
    products: ['opvangbak-1-ibc', 'opvangbak-2-ibc', 'opvangbak-aggregaat'],
    sources: [SRC.lekbak, SRC.voorzieningen, SRC.ondergrenzen, SRC.ondergrenzenNieuws, SRC.pgs15, SRC.werkvoorraad, SRC.goederen, SRC.opslagtank, SRC.diesel, SRC.tankcontainer, SRC.ibcRegels, SRC.adblue, SRC.zorgplicht]
  },

  {
    slug: 'ibc-afmetingen',
    kicker: 'Opvang',
    title: 'IBC afmetingen: maten, inhoud en gewicht van een IBC-container',
    seoTitle: 'IBC afmetingen 1000 liter: tabel, gewicht en passende lekbak',
    description: 'Maten van IBC\'s van 300 tot 1000 liter in één tabel, met maattekening en gewicht leeg en vol. Plus: welke lekbak u nodig heeft voor 1, 2, 4 of 10 IBC\'s.',
    published: '2026-11-13',
    updated: '2026-12-05',
    // Maattekening direct onder "In het kort" (ook in de gestructureerde data). Maten uit dit artikel; zie scripts/make-ibc-drawing.mjs.
    drawing: { src: '/assets/img/kennisbank/ibc-afmetingen-1000-liter.svg', png: '/assets/img/kennisbank/ibc-afmetingen-1000-liter.png', width: 900, height: 640, alt: 'Maattekening van een IBC van 1.000 liter: lengte 120 cm, breedte 100 cm, hoogte ongeveer 116 cm, inclusief pallet en kooi', caption: 'Maten volgens de datasheets van Schütz en Werit.' },
    // Blok met de lekbakken voor 1, 2, 4 en 10 IBC's (opvangcapaciteit en vanaf-prijs uit de productgegevens).
    picker: {
      title: "Welke lekbak past onder uw IBC's?",
      items: [['1 IBC', 'opvangbak-1-ibc', 'opvangbak-starter-1-ibc'], ["2 IBC's", 'opvangbak-2-ibc', 'opvangbak-starter-2-ibc'], ["4 IBC's", 'opvangbak-4-ibc', 'opvangbak-starter-4-ibc'], ["10 IBC's", 'opvangbak-10-ibc', 'opvangbak-starter-10-ibc']],
      text: `Geldt PGS 15, dan moet een lekbak minimaal 110% van de grootste verpakking opvangen: 1.100 liter voor één volle IBC van 1.000 liter. [Zo rekent u de opvangcapaciteit uit](${L.capaciteit}).`
    },
    // Downloadbare PDF (één A4) met de maattabellen; de build maakt hem uit de tabellen hieronder.
    download: { file: 'ibc-afmetingen-tabel.pdf', label: 'Download de tabel (PDF)', below: 'IBC afmetingen in één tabel', tables: ['IBC afmetingen in één tabel', 'Wat zijn de afmetingen van een IBC van 1.000 liter?', 'Afmetingen van een IBC van 300, 600 en 800 liter'], title: 'IBC afmetingen: maten en leeg gewicht', intro: 'Maten van IBC-containers van 300 tot 1.000 liter, inclusief pallet en kooi. Bron: datasheets van Schütz en Werit.', footer: 'EnviroFlow · www.enviroflow.nl/kennisbank/ibc-afmetingen/ · flexibele lekbakken voor IBC\'s: www.enviroflow.nl/flexibele-lekbak/' },
    image: { src: IMG + 'opvangbak-1-ibc.jpg', alt: 'IBC-container van 1.000 liter in een flexibele lekbak' },
    intro: 'Een standaard IBC-container van 1.000 liter is 120 cm lang, 100 cm breed en ongeveer 116 cm hoog. Leeg weegt hij 57 tot 63 kilo. Hieronder staan de maten en gewichten per inhoud en per pallet, rechtstreeks uit de datasheets van fabrikanten. Ook leest u hoe zwaar een volle IBC is, of u mag stapelen en welke lekbak eronder past.',
    takeaways: [
      'Een IBC van **1.000 liter** meet 120 × 100 × 116 cm (lengte × breedte × hoogte).',
      'Leeg weegt hij **57 tot 63 kg**, afhankelijk van de pallet. Gevuld met water ruim **1.050 kg**.',
      "Er zijn ook IBC's van **300, 600 en 800 liter**. Die van 600 liter hebben het grondvlak van een europallet: 120 × 80 cm.",
      'Of u mag **stapelen**, hangt af van de fabrikant en van het gewicht van de inhoud.',
      `Onder één volle IBC hoort minimaal 1.100 liter opvang als PGS 15 geldt. Bekijk de [lekbakken voor IBC's](${L.ibc}).`
    ],
    sections: [
      {
        h: 'IBC afmetingen in één tabel',
        table: {
          head: ['Inhoud', 'Lengte × breedte × hoogte', 'Leeg gewicht'],
          rows: [
            ['1.000 liter', '120 × 100 × 113,5 tot 116,4 cm', '57 tot 63 kg'],
            ['800 liter', '120 × 100 × 100 cm, of 120 × 80 × 117,8 cm (europalletmaat)', 'ca. 51 tot 54 kg'],
            ['600 liter', '120 × 80 × 100,3 tot 101,3 cm', 'ca. 46 tot 50 kg'],
            ['300 liter', '60 × 80 × 100 cm', 'ca. 23 kg']
          ],
          note: 'Inclusief pallet en kooi. Bron: datasheets van Schütz en Werit. De details per fabrikant en pallet staan hieronder.'
        }
      },
      {
        h: "Lekbak voor uw IBC's",
        p: ["Een IBC van 1.000 liter heeft een grondvlak van 1,20 × 1,00 m. Geldt PGS 15, dan is de opvang minimaal 110% van de grootste verpakking: 1.100 liter voor één volle IBC. Dit zijn de standaardmaten van onze flexibele lekbakken voor IBC's. Klik op een prijs om te bestellen:"],
        table: {
          cls: 'kb-table--sizes',
          head: ["Aantal IBC's", 'Afmetingen lekbak (l × b × h)', 'Opvangcapaciteit', 'Starter (PVC)', 'Plus (EVA)'],
          rows: [
            ['[Lekbak voor 1 IBC](/flexibele-lekbak/opvangbak-1-ibc/)', '2,16 × 1,60 × 0,35 m', '1.149 liter', '[{prijs:opvangbak-starter-1-ibc}](/flexibele-lekbak/opvangbak-starter-1-ibc/)', '[{prijs:opvangbak-1-ibc}](/flexibele-lekbak/opvangbak-1-ibc/)'],
            ["[Lekbak voor 2 IBC's](/flexibele-lekbak/opvangbak-2-ibc/)", '2,50 × 2,16 × 0,35 m', '1.795 liter', '[{prijs:opvangbak-starter-2-ibc}](/flexibele-lekbak/opvangbak-starter-2-ibc/)', '[{prijs:opvangbak-2-ibc}](/flexibele-lekbak/opvangbak-2-ibc/)'],
            ["[Lekbak voor 3 IBC's](/flexibele-lekbak/opvangbak-3-ibc/)", '3,69 × 1,75 × 0,35 m', '2.147 liter', '[{prijs:opvangbak-starter-3-ibc}](/flexibele-lekbak/opvangbak-starter-3-ibc/)', '[{prijs:opvangbak-3-ibc}](/flexibele-lekbak/opvangbak-3-ibc/)'],
            ["[Lekbak voor 4 IBC's](/flexibele-lekbak/opvangbak-4-ibc/)", '5,20 × 1,40 × 0,35 m', '2.420 liter', '[{prijs:opvangbak-starter-4-ibc}](/flexibele-lekbak/opvangbak-starter-4-ibc/)', '[{prijs:opvangbak-4-ibc}](/flexibele-lekbak/opvangbak-4-ibc/)'],
            ["[Lekbak voor 6 IBC's](/flexibele-lekbak/opvangbak-6-ibc/)", '3,69 × 2,95 × 0,35 m', '3.619 liter', '[{prijs:opvangbak-starter-6-ibc}](/flexibele-lekbak/opvangbak-starter-6-ibc/)', '[{prijs:opvangbak-6-ibc}](/flexibele-lekbak/opvangbak-6-ibc/)'],
            ["[Lekbak voor 10 IBC's](/flexibele-lekbak/opvangbak-10-ibc/)", '5,95 × 2,95 × 0,35 m', '5.836 liter', '[{prijs:opvangbak-starter-10-ibc}](/flexibele-lekbak/opvangbak-starter-10-ibc/)', '[{prijs:opvangbak-10-ibc}](/flexibele-lekbak/opvangbak-10-ibc/)']
          ],
          note: 'Prijzen per stuk, exclusief btw en transport. De uitvoering in EVA (Plus) is sterker en geschikt om lekkage van diesel en benzine op te vangen.'
        },
        after: [`Het rekenvoorbeeld (110%-regel) en hulp bij het kiezen vindt u op de pagina [lekbak voor IBC's](${L.ibc}).`]
      },
      {
        h: 'Wat zijn de afmetingen van een IBC van 1.000 liter?',
        p: ['De meest gebruikte IBC heeft een inhoud van 1.000 liter en een grondvlak van 120 × 100 cm. De hoogte verschilt een paar centimeter per fabrikant en per soort pallet:'],
        table: {
          head: ['Fabrikant en uitvoering', 'Lengte × breedte × hoogte', 'Leeg gewicht'],
          rows: [
            ['Schütz ECOBULK MX 1000, stalen pallet', '1.200 × 1.000 × 1.160 mm', '59 kg'],
            ['Werit TOPline (1.000 liter), houten pallet', '1.200 × 1.000 × 1.164 mm', 'ca. 63 kg'],
            ['Werit TOPline (1.000 liter), kunststof pallet', '1.200 × 1.000 × 1.163 mm', 'ca. 57 kg'],
            ['Werit TOPline (1.000 liter), combipallet', '1.200 × 1.000 × 1.135 mm', 'ca. 59 kg']
          ],
          note: 'Bron: datasheets van Schütz (maart 2026) en Werit. De maten zijn inclusief pallet en kooi. Is de ruimte krap, kijk dan in de datasheet van uw eigen IBC.'
        }
      },
      {
        h: 'Afmetingen van een IBC van 300, 600 en 800 liter',
        p: ["Kleinere IBC's zijn er met verschillende grondvlakken. Dit zijn de maten uit de datasheet van Werit (TOPline):"],
        table: {
          head: ['Inhoud', 'Pallet', 'Lengte × breedte × hoogte', 'Leeg gewicht'],
          rows: [
            ['300 liter', 'Kunststof', '600 × 800 × 1.000 mm', 'ca. 23 kg'],
            ['600 liter', 'Hout', '1.200 × 800 × 1.003 mm', 'ca. 50 kg'],
            ['600 liter', 'Kunststof', '1.200 × 800 × 1.013 mm', 'ca. 46 kg'],
            ['800 liter, europalletmaat', 'Kunststof', '1.200 × 800 × 1.178 mm', 'ca. 51 kg'],
            ['800 liter', 'Hout', '1.200 × 1.000 × 1.001 mm', 'ca. 54 kg'],
            ['800 liter', 'Kunststof', '1.200 × 1.000 × 1.000 mm', 'ca. 53 kg']
          ],
          note: 'Bron: datasheet Werit TOPline. Andere fabrikanten hebben eigen maten; kijk daarvoor in hun datasheet.'
        }
      },
      {
        h: 'Hoe zwaar is een lege IBC?',
        p: ['Een lege IBC van 1.000 liter weegt 57 tot 63 kg. Het verschil zit in de pallet: met een houten pallet is hij het zwaarst, met een kunststof pallet het lichtst. Een IBC van 600 liter weegt leeg ongeveer 46 tot 50 kg, een IBC van 300 liter ongeveer 23 kg.']
      },
      {
        h: 'Hoe zwaar is een volle IBC?',
        p: ['Het gewicht van een volle IBC is het lege gewicht plus het gewicht van de inhoud. De inhoud weegt het aantal liters maal de dichtheid van de vloeistof. Voor een IBC van 1.000 liter die leeg 59 kg weegt:'],
        table: {
          head: ['Vloeistof', 'Dichtheid', 'Gewicht van 1.000 liter', 'Totaal met IBC'],
          rows: [
            ['Water', '1,00 kg per liter', '1.000 kg', '1.059 kg'],
            ['Diesel (EN 590)', '0,820 tot 0,845 kg per liter bij 15 °C', '820 tot 845 kg', '879 tot 904 kg'],
            ['AdBlue (ISO 22241)', '1,087 tot 1,093 kg per liter bij 20 °C', '1.087 tot 1.093 kg', '1.146 tot 1.152 kg']
          ],
          note: 'De dichtheid van diesel en AdBlue is vastgelegd in de normen EN 590 en ISO 22241.'
        },
        after: ['Let op de **maximale dichtheid** waarvoor de IBC is goedgekeurd. Bij de UN-uitvoeringen van Schütz en Werit is dat 1,9 kg per liter. Reken bij het kiezen van een heftruck of stelling dus op ruim 1.000 kg per volle IBC.']
      },
      {
        h: 'Vulopening en aftapkraan',
        p: ['De vulopening bovenop heeft een schroefdop van 150 of 225 mm (DN 150 of DN 225). De aftapkraan onderaan is er in DN 50 en DN 80. Dat zijn de maten die Schütz en Werit opgeven.']
      },
      {
        h: "Mag u IBC's stapelen?",
        p: ['Dat verschilt per IBC. De fabrikant geeft op hoe hoog u mag stapelen, en dat hangt af van het gewicht van de inhoud. Schütz geeft voor de ECOBULK MX 1000 met stalen pallet het volgende op:'],
        list: [
          '**Bij opslag (stilstaand):** maximaal 4 hoog.',
          '**Bij vervoer:** 2 hoog bij een dichtheid tot 1,5 kg per liter. Daarboven niet stapelen.'
        ],
        after: ['Deze waarden gelden alleen voor dit type. Kijk voor uw eigen IBC op het typeplaatje en in de datasheet.']
      },
      {
        h: 'Hoe lang mag u een IBC gebruiken?',
        p: [
          "Voor gevaarlijke stoffen gelden de regels van het ADR. Voor kunststof IBC's en IBC's met een kunststof binnenvat is de toegestane gebruiksduur **5 jaar**, tenzij de bevoegde autoriteit anders bepaalt. Daarnaast kent het ADR inspecties om de 2,5 en 5 jaar.",
          'Slaat u alleen water op, dan gelden de ADR-regels niet.'
        ]
      },
      {
        h: 'Is een IBC een verpakking of een opslagtank?',
        p: [`Een IBC is volgens de regels altijd een verpakking. Hij telt daarnaast als opslagtank als hij op een vaste plaats staat en door een tankwagen wordt gevuld of geleegd. Dat maakt uit voor de regels en voor de lekbak die eronder hoort. Per situatie staat het in [Wanneer is een lekbak verplicht?](${L.verplicht})`]
      }
    ],
    faq: [
      { q: 'Wat zijn de afmetingen van een IBC-container van 1000 liter?', a: 'Een IBC van 1.000 liter is 120 cm lang, 100 cm breed en ongeveer 116 cm hoog, inclusief pallet en kooi. De hoogte verschilt per fabrikant en pallet: van 113,5 tot 116,4 cm in de datasheets van Schütz en Werit.' },
      { q: 'Hoe zwaar is een lege IBC van 1000 liter?', a: 'Ongeveer 57 tot 63 kg, afhankelijk van de pallet. Met een kunststof pallet weegt hij rond de 57 kg, met een stalen pallet of combipallet 59 kg en met een houten pallet ongeveer 63 kg.' },
      { q: 'Hoe zwaar is een volle IBC met water?', a: 'Ruim 1.050 kg: 1.000 kg water plus 57 tot 63 kg voor de IBC zelf.' },
      { q: 'Past een IBC op een europallet?', a: "Een IBC heeft zijn eigen pallet. De standaard IBC van 1.000 liter heeft een grondvlak van 120 × 100 cm. IBC's van 600 liter, en een deel van de IBC's van 800 liter, hebben het grondvlak van een europallet: 120 × 80 cm." },
      { q: 'Hoeveel liter gaat er in een IBC?', a: "De meest gebruikte IBC heeft een inhoud van 1.000 liter. Er zijn ook IBC's van 300, 600 en 800 liter." },
      { q: 'Wat betekent IBC?', a: 'IBC staat voor Intermediate Bulk Container: een verpakking voor vloeistoffen die groter is dan een vat en kleiner dan een tank. Voor gevaarlijke stoffen moet een IBC voldoen aan hoofdstuk 6.5 van het ADR.' },
      { q: 'Welke lekbak heb ik nodig voor een IBC?', a: 'Voor één volle IBC van 1.000 liter is volgens PGS 15 minimaal 1.100 liter opvang nodig. Onze flexibele lekbak voor 1 IBC meet 2,16 × 1,60 m en heeft een opvangcapaciteit van 1.149 liter.' }
    ],
    categories: ['flexibele-opvangbakken'],
    products: ['opvangbak-starter-1-ibc', 'opvangbak-1-ibc', 'opvangbak-2-ibc'],
    sources: [SRC.schuetz, SRC.werit, SRC.pgs15Verpakking, SRC.ibcRegels, SRC.pgs15]
  },

  {
    slug: 'verschil-pvc-en-eva-lekbak',
    kicker: 'Opvang',
    title: 'PVC of EVA lekbak: wat is het verschil en welke kiest u?',
    seoTitle: 'PVC of EVA lekbak: verschil, prijs en bestendigheid | EnviroFlow',
    description: 'Wat is het verschil tussen een PVC en een EVA lekbak? Vergelijking van materiaal, sterkte, chemische bestendigheid, garantie en prijs, met advies per situatie.',
    updated: '2026-12-29',
    image: { src: IMG + 'opvangbak-pvc-vs-eva.jpg', alt: 'Flexibele opvangbak in oranje PVC (Starter) naast een zwarte opvangbak in EVA (Plus), elk met één IBC' },
    intro: 'Flexibele lekbakken zien er van buiten bijna hetzelfde uit, maar het weefsel maakt een groot verschil. De meeste standaard lekbakken zijn van PVC. Een EVA-lekbak is zwaarder, sterker en tegen veel meer stoffen bestand. Hieronder leest u wat het verschil precies is, wat het kost en welke u kiest voor uw situatie.',
    takeaways: [
      '**PVC** (Starter, 900 g/m²) is voordelig en licht, en bedoeld voor kortdurend contact met chemicaliën.',
      '**EVA** (Plus, 1.365 g/m²) is sterker, tegen veel meer stoffen bestand en heeft 7 jaar garantie op materiaal- en productiefouten.',
      'Voor **benzine, diesel, glycol en oplosmiddelen** is PVC volgens de fabrikant niet geschikt: kies dan EVA.',
      'De Starter is per maat ongeveer 8 tot 30% goedkoper dan de Plus.',
      `Bekijk alle [flexibele lekbakken](${L.opvang}) in PVC en EVA, voor vaten, IBC's, aggregaten en voertuigen.`
    ],
    sections: [
      {
        h: 'Het korte antwoord',
        p: [
          'Kies **PVC** als u een voordelige lekbak zoekt voor vloeistoffen die PVC goed verdraagt, zoals motorolie, antivries of accuzuur, en de bak niet zwaar belast wordt.',
          'Kies **EVA** als er brandstof of een agressieve stof kan lekken, als de bak lang of intensief gebruikt wordt, of als u 7 jaar garantie op materiaal- en productiefouten wilt.'
        ],
        callout: { t: 'Vuistregel', d: 'Twijfelt u over uw vloeistof? Kies EVA, of stuur ons het veiligheidsinformatieblad (VIB). Wij controleren het voor u.' }
      },
      {
        h: 'Wat zijn PVC en EVA?',
        p: [
          'Beide lekbakken zijn gemaakt van **polyesterweefsel met een coating**. Het weefsel geeft de sterkte, de coating maakt de bak vloeistofdicht en bepaalt waartegen hij bestand is.',
          '**PVC** (polyvinylchloride) is de coating die voor de meeste standaard lekbakken wordt gebruikt. Het is betaalbaar, soepel en goed te lassen.',
          '**EVA** (poly(ethyleen-co-vinylacetaat)) is een coating die volgens de fabrikant chemisch breder bestand is dan PVC. In combinatie met een zwaarder weefsel van 1.365 g/m² is de bak ook mechanisch sterker.'
        ],
        image: { src: IMG + 'opvangbak-starter-2-ibc.jpg', alt: "Starter-opvangbak in oranje PVC met twee IBC's", caption: "De Starter in oranje PVC (900 g/m²), hier voor twee IBC's." }
      },
      {
        h: 'PVC en EVA naast elkaar',
        table: {
          head: ['', 'Starter (PVC)', 'Plus (EVA)'],
          rows: [
            ['Coating', 'PVC', 'EVA'],
            ['Gewicht weefsel', '900 g/m²', '1.365 g/m²'],
            ['Kleur', 'Oranje', 'Zwart met oranje banen'],
            ['Bedoeld voor', 'Kortdurend contact met chemicaliën', 'Intensief gebruik als lekopvang, breed chemisch bestendig'],
            ['Benzine en diesel', 'Niet geschikt', 'Geschikt om lekkage op te vangen'],
            ['Temperatuur', 'Niet opgegeven door de fabrikant', '−40 °C tot +70 °C'],
            ['Garantie op materiaal- en productiefouten', '24 maanden', '7 jaar'],
            ['Garantie op chemische bestendigheid', 'Geen', '2 jaar, onder voorwaarden'],
            ['Maten en opbouw', 'Gelijk aan de Plus', 'Gelijk aan de Starter'],
            ['Prijs', 'Voordeliger', 'Hoger']
          ],
          note: 'Gegevens van de fabrikant. Beide uitvoeringen worden op dezelfde manier geplaatst: uitvouwen, steunen in de wand schuiven en klaar.'
        }
      },
      {
        h: 'Hoe zit het met de garantie?',
        p: ['De garantie van de fabrikant gaat in op de **leverdatum**, niet op de aankoopdatum.'],
        list: [
          '**Plus (EVA), 7 jaar:** op materiaal- en productiefouten, ook aan de naden.',
          '**Plus (EVA), 2 jaar:** op chemische bestendigheid. Dit geldt alleen voor één lek van hooguit 72 uur, met een stof die EXFLO vóór de aankoop heeft goedgekeurd. U houdt een logboek van lekkages bij.',
          '**Starter (PVC), 24 maanden:** op materiaal- en productiefouten. Op chemische bestendigheid zit geen garantie.'
        ],
        after: ['Bron: garantievoorwaarden van EXFLO van 10 december 2026.'],
        callout: { t: 'Een lekbak is geen tank', d: 'Een lekbak is niet bedoeld voor opslag. Haal gelekte vloeistof zo snel mogelijk weg, uiterlijk binnen 72 uur, en maak de bak daarna schoon.' }
      },
      {
        h: 'Tegen welke vloeistoffen zijn ze bestand?',
        p: ['Dit is het grootste verschil. De fabrikant geeft per stof aan hoe lang het weefsel ertegen bestand is. **Ja** betekent geschikt, een termijn betekent dat het weefsel er zo lang tegen kan, **Nee** betekent niet geschikt.', '**Let op: dit is geen toegestane bewaartijd.** De tabel gaat alleen over het materiaal. Haal gelekte vloeistof altijd zo snel mogelijk weg, uiterlijk binnen 72 uur.'],
        table: {
          head: ['Vloeistof', 'Starter (PVC)', 'Plus (EVA)'],
          rows: [
            ['Motorolie', 'Ja', 'Ja'],
            ['Antivries', 'Ja', 'Ja'],
            ['Accuzuur', 'Ja', 'Ja'],
            ['Zoutzuur 10%', 'Ja', 'Ja'],
            ['Water-glycoloplossing', 'Ja', 'Ja'],
            ['Calciumchloride-oplossing', 'Ja', 'Ja'],
            ['Ethanol (niet gedenatureerd)', '3 dagen', 'Ja'],
            ['Paraffineolie', '3 dagen', '6 maanden'],
            ['Benzine', 'Nee', '6 maanden'],
            ['Diesel', 'Nee', 'Ja'],
            ['Glycol 100%', 'Nee', 'Ja'],
            ['Isopropanol 100%', 'Nee', 'Ja'],
            ['Oliezuur', 'Nee', 'Ja'],
            ['Zoutzuur 32%', 'Nee', '6 maanden']
          ],
          note: 'De termijnen zijn geen toegestane bewaartijd. Bron: vergelijkingstabel van de fabrikant (EXFLO). Voor de Plus-uitvoering is er een uitgebreide bestendigheidstabel met 53 stoffen: zie de downloads bij de opvangbakken.'
        }
      },
      {
        h: 'Wat kost een PVC lekbak en wat een EVA lekbak?',
        p: ['De maten zijn gelijk, alleen het weefsel verschilt. Zo verhouden de prijzen zich bij ons (excl. btw):'],
        table: {
          head: ['Uitvoering', 'Starter (PVC)', 'Plus (EVA)'],
          rows: [
            ['1 vat', '{prijs:opvangbak-starter-1-vat}', '{prijs:opvangbak-1-vat}'],
            ['2 vaten', '{prijs:opvangbak-starter-2-vaten}', '{prijs:opvangbak-2-vaten}'],
            ['4 vaten', '{prijs:opvangbak-starter-4-vaten}', '{prijs:opvangbak-4-vaten}'],
            ['1 IBC', '{prijs:opvangbak-starter-1-ibc}', '{prijs:opvangbak-1-ibc}'],
            ["2 IBC's", '{prijs:opvangbak-starter-2-ibc}', '{prijs:opvangbak-2-ibc}'],
            ["4 IBC's", '{prijs:opvangbak-starter-4-ibc}', '{prijs:opvangbak-4-ibc}'],
            ["10 IBC's", '{prijs:opvangbak-starter-10-ibc}', '{prijs:opvangbak-10-ibc}'],
            ['[Aggregaat (3 × 1,5 m)](/flexibele-lekbak/voor-aggregaten/)', '{prijs:opvangbak-starter-aggregaat}', '{prijs:opvangbak-aggregaat}'],
            ['[Tankwagen](/flexibele-lekbak/voor-voertuigen/)', '{prijs:opvangbak-starter-voertuigen-tankwagen}', '{prijs:opvangbak-voertuigen-tankwagen}'],
            ['Vrachtwagen', '{prijs:opvangbak-starter-voertuigen-vrachtwagen}', '{prijs:opvangbak-voertuigen-vrachtwagen}']
          ],
          note: 'Prijzen per stuk, exclusief btw en transport. Actuele prijzen staan altijd bij het product in de webshop.'
        }
      },
      {
        h: 'Welke kiest u in uw situatie?',
        table: {
          head: ['Situatie', 'Advies', 'Waarom'],
          rows: [
            ['Vaten of IBC\'s met motorolie, antivries of accuzuur', 'PVC of EVA', 'Beide zijn volgens de fabrikant geschikt'],
            ['Diesel, benzine of andere brandstof', 'EVA', 'PVC is hiervoor niet geschikt'],
            ['Oplosmiddelen, glycol 100% of isopropanol', 'EVA', 'PVC is hiervoor niet geschikt'],
            ['Kort project of eenmalige inzet', 'PVC', 'Voordelig en licht, als de vloeistof past'],
            ['Vaste plek onder vaten of IBC\'s', 'EVA', 'Sterker weefsel en 7 jaar garantie op materiaal- en productiefouten'],
            ['Heftruck of voertuigen rijden in en uit', 'EVA', 'Zwaarder weefsel, beter bestand tegen belasting'],
            ['Onbekende of wisselende stoffen', 'EVA', 'Breder chemisch bestendig']
          ]
        },
        image: { src: IMG + 'opvangbak-2-ibc.jpg', alt: "Plus-opvangbak in EVA met twee IBC's", caption: "De Plus in EVA (1.365 g/m²), hier voor twee IBC's." }
      },
      {
        h: 'Wat hebben ze gemeen?',
        list: [
          'Dezelfde maten en opvangcapaciteit per uitvoering.',
          'Zonder gereedschap in enkele minuten geplaatst: uitvouwen en de steunen in de wand schuiven.',
          'Leeg op te vouwen en klein op te bergen.',
          'Ook geschikt als tijdelijke opvang op locatie, bijvoorbeeld onder een aggregaat.',
          'Voor vloeibare gevaarlijke stoffen in verpakking geldt volgens PGS 15 minimaal 110% van de grootste verpakking. De standaardmaten houden hier rekening mee.'
        ]
      }
    ],
    faq: [
      { q: 'Wat is het verschil tussen een PVC en een EVA lekbak?', a: 'Het verschil zit in de coating van het weefsel. PVC (900 g/m²) is voordelig en licht, en bedoeld voor kortdurend contact met chemicaliën. EVA (1.365 g/m²) is sterker, tegen veel meer stoffen bestand, zoals diesel en glycol, en heeft 7 jaar garantie op materiaal- en productiefouten. Bij PVC is dat 24 maanden.' },
      { q: 'Is een PVC lekbak geschikt voor diesel?', a: 'Nee. Volgens de fabrikant is de PVC-uitvoering niet geschikt voor diesel en benzine. Kies voor brandstoffen een lekbak in EVA.' },
      { q: 'Is een EVA lekbak beter dan PVC?', a: 'Voor de meeste bedrijfssituaties wel: EVA is sterker en breder chemisch bestendig, en heeft langer garantie op materiaal- en productiefouten. PVC is een goede, voordeligere keuze voor vloeistoffen die PVC goed verdraagt, zoals motorolie, antivries en accuzuur.' },
      { q: 'Hoeveel goedkoper is een PVC lekbak?', a: 'Bij dezelfde maat is de Starter in PVC bij ons ongeveer 8 tot 30% goedkoper dan de Plus in EVA. Een opvangbak voor 1 IBC kost in PVC {prijs:opvangbak-starter-1-ibc} en in EVA {prijs:opvangbak-1-ibc} (excl. btw).' },
      { q: 'Kan ik een PVC lekbak buiten gebruiken?', a: 'Dat kan, maar de fabrikant geeft voor PVC geen temperatuurbereik op. EVA blijft volgens de fabrikant bruikbaar van −40 °C tot +70 °C. Staat de bak het hele jaar buiten, dan adviseren wij EVA.' }
    ],
    categories: ['flexibele-opvangbakken'],
    products: ['opvangbak-starter-1-ibc', 'opvangbak-1-ibc', 'opvangbak-starter-2-ibc'],
    sources: [{ label: 'EXFLO – Spill containment berms: STARTER- en PLUS-uitvoering, prijzen en chemische bestendigheid', url: 'https://exflo.eu/products/spill-containment-berm/' }, SRC.pgs15]
  },

  {
    slug: 'hoe-kies-je-de-juiste-opvangcapaciteit',
    kicker: 'Regels en berekenen',
    title: 'Opvangcapaciteit berekenen: de 110%-regel uitgelegd',
    seoTitle: 'Opvangcapaciteit lekbak berekenen (PGS 15: 110%-regel) | EnviroFlow',
    description: 'Hoeveel liter moet een lekbak kunnen opvangen? De 110%- en 10%-regel uit PGS 15 uitgelegd, met rekenvoorbeelden voor IBC’s en vaten.',
    updated: UPDATED,
    image: { src: IMG + 'sfeer-ibc-hal.jpg', alt: "Twee IBC's in een flexibele lekbak in een bedrijfshal" },
    intro: 'De opvangcapaciteit is de hoeveelheid vloeistof die een lekbak kan vasthouden voordat hij overloopt. Te weinig betekent dat een lekkage alsnog op de vloer of in de bodem komt. Voor de opslag van vloeibare gevaarlijke stoffen in verpakking geeft PGS 15 een duidelijke rekenregel. Zo werkt die.',
    takeaways: [
      'Minimaal 110% van de inhoud van de grootste verpakking.',
      'Is 10% van de totale inhoud meer? Dan geldt die 10%.',
      'Lege, niet-gereinigde verpakkingen tellen niet mee.',
      'Voor vaste stoffen is volgens PGS 15 geen productopvang nodig.'
    ],
    sections: [
      {
        h: 'De regel in het kort',
        p: ['In PGS 15 (versie 2021) staat dat de opvangcapaciteit ten minste 110% moet zijn van de inhoud van de grootste verpakking in de opslag. Is 110% van de grootste verpakking minder dan 10% van de totale inhoud, dan moet u die 10% aanhouden. Het uitgangspunt is simpel: er mag geen vloeistof uit de opslag stromen.']
      },
      {
        h: 'Zo rekent u het uit',
        steps: [
          { t: 'Neem de grootste verpakking × 1,1', d: 'Een IBC van 1.000 liter geeft 1.100 liter. Een vat van 200 liter geeft 220 liter.' },
          { t: 'Neem de totale inhoud × 0,1', d: 'Tel alle volle verpakkingen bij elkaar op en neem daar 10% van.' },
          { t: 'Kies het hoogste getal', d: 'Dat is de opvangcapaciteit die u minimaal nodig heeft.' }
        ]
      },
      {
        h: 'Rekenvoorbeelden',
        table: {
          head: ['Wat staat er?', '110% van de grootste', '10% van het totaal', 'Minimaal nodig'],
          rows: [
            ['1 vat van 200 liter', '220 liter', '20 liter', '220 liter'],
            ['4 vaten van 200 liter', '220 liter', '80 liter', '220 liter'],
            ["6 IBC's van 1.000 liter en 8 vaten van 200 liter", '1.100 liter', '760 liter', '1.100 liter'],
            ['40 vaten van 200 liter', '220 liter', '800 liter', '800 liter'],
            ["12 IBC's van 1.000 liter", '1.100 liter', '1.200 liter', '1.200 liter']
          ],
          note: 'Bij een paar grote verpakkingen is meestal de 110%-regel bepalend. Bij veel kleine verpakkingen vaak de 10%-regel.'
        }
      },
      {
        h: 'Eén grote bak of meerdere kleine?',
        p: [
          'Beide mag. Volgens PGS 15 kunt u de opvang voor de hele opslag in één keer regelen, of met kleinere lekbakken per stelling, pallet of verpakking. Elke bak moet dan wel voldoen voor wat erin staat.',
          `Meerdere kleine bakken zijn handig als de opslag verspreid staat of vaak verandert. Eén grote bak is overzichtelijk bij een vaste opslag. Bekijk de maten en prijzen van de [flexibele lekbakken voor IBC's](${L.ibc}) of de [lekbakken voor vaten](/flexibele-lekbak/voor-vaten/).`
        ],
        image: { src: IMG + 'opvangbak-10-ibc.jpg', alt: "Flexibele opvangbak voor tien IBC's", caption: "Eén bak voor tien IBC's: 5.836 liter opvangcapaciteit." }
      },
      {
        h: 'Buiten: reken regenwater mee',
        p: ['De rekenregel gaat uit van een lege bak. Buiten loopt de bak bij regen vol en blijft er minder ruimte over voor een lekkage. Kies daarom een ruimere bak, zet de opslag onder een overkapping of controleer na elke regenbui.']
      },
      {
        h: 'Wanneer geldt PGS 15?',
        p: ['PGS 15 gaat over de opslag van verpakte gevaarlijke stoffen. Of de richtlijn voor uw opslag geldt, hangt af van welke stoffen u opslaat en hoeveel: het Bal kent daarvoor ondergrenzen. Die staan, met de regels per situatie, in [Wanneer is een lekbak verplicht?](/kennisbank/wanneer-is-een-lekbak-verplicht/)'],
        callout: { t: 'Wij rekenen met u mee', d: 'Stuur een lijstje van wat er staat: het aantal verpakkingen, de inhoud en de stof. Wij rekenen uit hoeveel opvang u nodig heeft en welke bak past.' }
      }
    ],
    faq: [
      { q: 'Hoeveel opvang heb ik nodig voor één IBC?', a: 'Voor één volle IBC van 1.000 liter minimaal 1.100 liter.' },
      { q: 'Tellen lege IBC’s en vaten mee?', a: 'Lege, niet-gereinigde verpakkingen tellen volgens PGS 15 niet mee voor de berekening van de opvangcapaciteit.' },
      { q: 'Geldt de 110%-regel ook voor vaste stoffen?', a: 'Nee. Volgens PGS 15 is productopvang niet nodig voor de opslag van vaste gevaarlijke stoffen.' },
      { q: 'Geldt deze regel ook voor diesel in een tank?', a: `Nee. PGS 15 gaat over verpakkingen. Voor diesel in een bovengrondse tank gelden andere regels; die leest u in ons artikel over diesel tijdelijk opslaan op locatie.` }
    ],
    categories: ['flexibele-opvangbakken'],
    products: ['opvangbak-1-vat', 'opvangbak-4-vaten', 'opvangbak-10-ibc'],
    sources: [SRC.pgs15, SRC.pgs]
  },

  {
    slug: 'flexibele-tank-of-stalen-tank',
    kicker: 'Tanks',
    title: 'Flexibele tank of vaste tank: wat past bij uw situatie?',
    seoTitle: 'Flexibele watertank of vaste tank? De verschillen op een rij | EnviroFlow',
    description: 'Flexibele tank of vaste stalen tank voor water, brandstof of mest? Vergelijk plaatsing, ruimte, verplaatsen en toepassingen in één overzicht.',
    updated: UPDATED,
    image: { src: IMG + 'waterbase-f.jpg', alt: 'Flexibele tank op een bedrijfsterrein' },
    intro: 'Moet u water, brandstof of mest opslaan, dan denkt u misschien eerst aan een stalen tank of een betonnen kelder. Een flexibele tank is een kussenvormige tank van technisch textiel die zich vormt naar de inhoud. Leeg is hij compact, en plaatsen gaat snel. Welke van de twee beter past, hangt af van uw situatie.',
    takeaways: [
      'Een flexibele tank heeft geen fundering of hijswerk nodig, alleen een vlakke, schone ondergrond.',
      'Leeg kunt u hem opvouwen en meenemen naar een volgende locatie.',
      'Een vaste tank past beter bij weinig vloeroppervlak en jarenlang dezelfde plek.',
      'Flexibele tanks zijn er van 200 liter tot 300 m³, afhankelijk van de vloeistof.'
    ],
    sections: [
      {
        h: 'Hoe werkt een flexibele tank?',
        p: ['Een flexibele tank ligt plat op de grond en vult zich als een kussen. Hij is gemaakt van meerlaags weefsel met een coating die past bij de vloeistof: PVC voor water en mest, TPU voor drinkwater en brandstof. Vullen en legen gaat via vaste aansluitingen, zoals Storz-koppelingen.'],
        image: { src: IMG + 'waterbase-r.jpg', alt: 'Gevulde flexibele buffertank op een terrein', caption: 'Een flexibele tank vormt zich naar de inhoud. Hij heeft alleen een vlakke ondergrond nodig.' }
      },
      {
        h: 'De verschillen op een rij',
        table: {
          head: ['', 'Flexibele tank', 'Vaste (stalen) tank'],
          rows: [
            ['Plaatsing', 'Uitrollen op een vlakke ondergrond, bijvoorbeeld een verdicht zandbed', 'Fundering, transport en vaak een kraan'],
            ['Ruimte', 'Plat en breed: veel vloeroppervlak, weinig hoogte', 'Hoog en compact: weinig vloeroppervlak'],
            ['Hoogte', 'Laag profiel; een buffertank van 250 m³ is maximaal 1,4 m hoog', 'Afhankelijk van het model, vaak meerdere meters'],
            ['Verplaatsen', 'Leeg op te vouwen en mee te nemen', 'Blijft meestal op dezelfde plek'],
            ['Tijdelijk gebruik', 'Goed geschikt', 'Minder geschikt']
          ]
        }
      },
      {
        h: 'Wanneer kiest u een flexibele tank?',
        list: [
          `U heeft opslag nodig voor een project, een seizoen of een calamiteit. Voor water staan de mogelijkheden bij [tijdelijke wateropslag](${L.wateropslag}).`,
          'Een fundering of hijswerk is niet mogelijk of niet gewenst.',
          'U wilt snel extra capaciteit, zonder bouwwerkzaamheden.',
          'Er is ruimte in de breedte, maar niet in de hoogte.'
        ]
      },
      {
        h: 'Wanneer is een vaste tank logischer?',
        list: [
          'Er is weinig vloeroppervlak beschikbaar.',
          'De opslag blijft tientallen jaren op precies dezelfde plek.',
          'Er rijdt dagelijks zwaar verkeer vlak langs of over de opslagplek.'
        ]
      },
      {
        h: 'Welke flexibele tank voor welke vloeistof?',
        table: {
          head: ['Vloeistof', 'Tank', 'Inhoud'],
          rows: [
            ['Bluswater', `[Waterbase F](${L.brandwater})`, '50 tot 300 m³'],
            ['Drinkwater', `[Waterbase D Plus](${L.drinkwater})`, '500 liter tot 200 m³'],
            ['Regen- en proceswater', `[Waterbase R](${L.buffer})`, '10 tot 250 m³'],
            ['Afvalwater', `[Waterbase W](${L.afvalwater})`, '10 tot 250 m³'],
            ['Diesel en verwarmingsolie', `[Flexibele brandstoftank Fuelbase XSD](${L.fuelbase})`, '200, 500 of 900 liter'],
            ['Drijfmest en digestaat', `[Farmer type S](${L.mest})`, '50 tot 300 m³'],
            ['UAN en vloeibare kunstmest', `[Farmer type U](${L.uan})`, '10 tot 265 m³'],
            ['Snel veel water, open bovenkant', `[Hydronion](${L.open})`, '5.000 tot 25.000 liter']
          ]
        }
      },
      {
        h: 'Waar let u op bij het plaatsen?',
        list: [
          'Een vlakke, schone ondergrond zonder scherpe stenen of uitsteeksels.',
          'Ruimte rondom de tank voor de aansluitingen en om bij te kunnen.',
          'Bereikbaarheid voor de vrachtwagen of pomp die vult of leegt.',
          'Brandstof: volgens de fabrikant moet de tank in een opvangbak staan die minimaal 110% van de tankinhoud opvangt.'
        ]
      }
    ],
    faq: [
      { q: 'Hoe lang gaat een flexibele tank mee?', a: 'Dat verschilt per type. De fabrikant geeft 2 tot 10 jaar garantie, afhankelijk van de tank. Bij de brandwatertank is 2 jaar uit te breiden tot 10 jaar met een jaarlijkse inspectie.' },
      { q: 'Kan een flexibele tank buiten staan?', a: 'Ja. De tanks zijn UV-bestendig, en de meeste blijven volgens de fabrikant flexibel tot −30 °C.' },
      { q: 'Heb ik een vergunning nodig?', a: 'Dat hangt af van de vloeistof, de inhoud en de plek. Vraag het na bij uw gemeente of kijk in het Omgevingsloket.' }
    ],
    categories: ['industriele-water-en-buffertanks', 'brandstoftanks', 'brandwatertanks'],
    products: ['waterbase-r-retentietank', 'exflo-waterbase-f', 'fuelbase-brandstoftank'],
    sources: []
  },

  {
    slug: 'tijdelijke-wateropslag-op-de-bouwplaats',
    kicker: 'Water',
    // Hoofdpagina voor "tijdelijke wateropslag" en "mobiele watervoorziening" (december 2026). De categoriepagina's linken hierheen.
    title: 'Tijdelijke wateropslag en mobiele watervoorziening',
    seoTitle: 'Tijdelijke wateropslag & mobiele watervoorziening | EnviroFlow',
    description: 'Tijdelijk water nodig op de bouwplaats, bij een evenement, in de landbouw of als bluswater? Flexibele en mobiele watertanks van 500 liter tot 300 m³.',
    published: UPDATED,
    updated: '2026-12-03',
    image: { src: IMG + 'waterbase-r-30000.jpg', alt: 'Gevulde flexibele watertank van 30.000 liter op een parkeerterrein' },
    intro: 'Voor tijdelijke wateropslag gebruikt u een flexibele of open watertank: snel geplaatst, en na gebruik leeg en opgevouwen. Moet het water naar de plek van gebruik, dan maakt een mobiele watertank van een aanhanger of pick-up een watervoorziening op wielen. Er zijn tanks van 500 liter tot 300 m³, voor proceswater, regenwater, bluswater en, met een aparte drinkwatertank, drinkwater.',
    cta: [{ label: 'Offerte aanvragen', href: '/offerte-aanvragen/?categorie=Tijdelijke%20wateropslag' }, { label: 'Welke tank past?', href: '#welke-tank-voor-welk-gebruik' }],
    takeaways: [
      'Een mobiele watertank (500 tot 10.000 liter) legt u op een aanhanger, pick-up of oplegger.',
      'Een open tank staat er binnen enkele minuten; een flexibele buffertank slaat tot 250 m³ op.',
      'Voor drinkwater is een aparte drinkwatertank nodig.',
      'Na gebruik maakt u de tank leeg, laat u hem drogen en vouwt u hem op.'
    ],
    sections: [
      {
        h: 'Welke tank voor welk gebruik?',
        table: {
          head: ['Tank', 'Inhoud', 'Afmetingen', 'Gebruik'],
          rows: [
            ['[Mobiele watertank (Flextanker)](/producten/mobiel-en-calamiteiten/mobiele-watertanks/exflo-flextanker/)', '500 tot 10.000 liter', 'Maat afgestemd op uw aanhanger, pick-up of oplegger', 'Water vervoeren naar de plek van gebruik'],
            ['[Open tank (Hydronion)](/producten/mobiel-en-calamiteiten/open-zelfdragende-tanks/exflo-hydronion/)', '5.000 tot 25.000 liter', '2,90 × 2,45 × 1,10 m tot 5,00 × 4,20 × 1,45 m', 'Snel veel water, bluswater, calamiteiten'],
            ['[Buffertank (Waterbase R)](/producten/flexibele-tanks/industriele-water-en-buffertanks/waterbase-r-retentietank/)', '10 tot 250 m³', '6,50 × 2,90 m tot 18,50 × 11,80 m', 'Proces- en regenwater, langere tijd'],
            ['[Industriewatertank 30.000 liter](/producten/flexibele-tanks/industriele-water-en-buffertanks/waterbase-r-30000/)', '30 m³', '8,78 × 4,95 m', 'Industriewater en vuil water, geen drinkwater'],
            ['[Drinkwatertank (Waterbase D Plus)](/producten/flexibele-tanks/drinkwatertanks/exflo-waterbase-d-plus/)', '500 tot 200.000 liter', '1,99 × 1,44 m tot 13,90 × 13,00 m', 'Drinkwater op locatie'],
            ['[Brandwatertank (Waterbase F)](/producten/flexibele-tanks/brandwatertanks/exflo-waterbase-f/)', '50 tot 300 m³', '8,78 × 7,45 m tot 20,50 × 11,86 m', 'Bluswater, ook in de winter']
          ],
          note: 'Afmetingen volgens de fabrikant: lengte × breedte, bij de open tank ook de hoogte. Deze tanks leveren wij op aanvraag; de prijs hangt af van de maat.'
        },
        after: ['Weet u welke tank en welke inhoud u zoekt? [Vraag een offerte aan](/offerte-aanvragen/?categorie=Tijdelijke%20wateropslag). Twijfelt u, bel ons, dan kijken wij met u mee.']
      },
      {
        h: 'Waar gebruikt u tijdelijke wateropslag voor?',
        list: [
          '**Bouwplaats:** water om materieel te reinigen, om stof te beperken of voor de keet, op een plek zonder aansluiting.',
          '**Evenementen:** water voor een paar dagen, bijvoorbeeld om schoon te maken of om stof op het terrein te beperken. Water om te drinken alleen uit een drinkwatertank.',
          '**Landbouw:** regenwater opvangen en hergebruiken in een buffertank, of een bluswatervoorziening op het erf.',
          '**Bluswater:** tijdelijk met een open tank, of voor langere tijd met een [bluswatertank](' + L.brandwater + ') die ook in de winter bruikbaar blijft.',
          '**Storing of droogte:** valt de watervoorziening uit, dan vangt een tank tijdelijk water op en bewaart hij het.',
          '**Zwembad:** water tijdelijk bewaren bij leegmaken of verversen. Lees meer in [zwembadwater tijdelijk opslaan](' + L.zwembad + ').'
        ]
      },
      {
        h: 'Mobiele watervoorziening: de tank op een aanhanger',
        p: ['De Flextanker is een flexibele tank zonder frame. U legt hem op een aanhanger, pick-up of oplegger, vult hem bij een kraan of aansluiting en rijdt het water naar de plek waar het nodig is. Er zijn maten van 500 tot 10.000 liter, en een tank van 300 liter voor quads en ATV-aanhangers. Voor drinkwater is er een drinkwateruitvoering.'],
        image: { src: IMG + 'flextanker.jpg', alt: 'Flexibele mobiele watertank (Flextanker) op een aanhanger', caption: 'Een mobiele watertank maakt van een aanhanger een watervoorziening op wielen.' }
      },
      {
        h: 'Waar let u op?',
        list: [
          'Om welk water gaat het: drinkwater, proceswater, regenwater of bluswater?',
          'Hoeveel water heeft u nodig, en hoe snel moet het er zijn?',
          'Is de ondergrond vlak en sterk genoeg voor een gevulde tank?',
          'Moet de tank verplaatsbaar zijn?'
        ]
      },
      {
        h: 'Snel water nodig: de open tank',
        p: ['Een open, zelfdragende tank heeft geen frame. U legt hem uit, vult hem en hij staat. Volgens de fabrikant is hij in twee minuten opgezet. Via twee aansluitingen met Storz 110-koppeling kunnen meerdere eenheden tegelijk vullen en afnemen.'],
        image: { src: IMG + 'hydronion.jpg', alt: 'Open zelfdragende watertank tijdens een oefening van de brandweer', caption: 'Een open tank is in een paar minuten klaar voor gebruik.' }
      },
      {
        h: 'Veel water, lange tijd: de buffertank',
        p: ['Een flexibele buffertank is gesloten en geschikt voor grote volumes. De tank ligt laag: zelfs de grootste uitvoering van 250 m³ is maximaal 1,4 m hoog. Leeg weegt hij tussen de 63 en 599 kg, afhankelijk van de maat.'],
        image: { src: IMG + 'waterbase-r.jpg', alt: 'Gevulde flexibele buffertank (Waterbase R) naast een bakstenen gebouw', caption: 'Een buffertank ligt laag en slaat tot 250 m³ op.' }
      },
      {
        h: 'Zo pakt u het aan',
        steps: [
          { t: 'Bepaal hoeveel water u nodig heeft', d: 'Per dag en in totaal. Dat bepaalt de inhoud en hoe vaak u moet bijvullen.' },
          { t: 'Kies de plek', d: 'Vlak, bereikbaar voor de vrachtwagen of pomp, en niet in de looproute van zwaar materieel.' },
          { t: 'Maak de ondergrond klaar', d: 'Verwijder stenen en scherpe delen. Een zandbed of een beschermmat onder de tank helpt.' },
          { t: 'Sluit aan en vul', d: 'De tanks hebben Storz-koppelingen, zodat brandweer- en bouwslangen direct passen.' },
          { t: 'Opruimen na gebruik', d: 'Leeg maken, laten drogen en opvouwen. Zo is de tank klaar voor de volgende keer.' }
        ]
      },
      {
        h: 'Drinkwater: alleen in een drinkwatertank',
        p: ['Voor drinkwater gebruikt u een aparte tank van een materiaal dat geschikt is voor contact met drinkwater. De Waterbase D Plus heeft volgens de fabrikant een Pools PZH-certificaat en is gemaakt van weefsel conform BS 6920 met een Brits WRAS-certificaat. Dat zijn geen Nederlandse goedkeuringen; controleer welke eisen voor uw situatie gelden.'],
        after: [`Bekijk de [drinkwatertank voor korte projecten](${L.drinkwater}): van 500 liter tot 200 m³.`],
        callout: { t: 'Goed om te weten', d: 'Volgens de fabrikant moet drinkwater uit een flexibele tank bij 20 °C binnen 24 tot 48 uur worden gebruikt. Daarna kunnen bacteriën snel groeien.' },
        image: { src: IMG + 'waterbase-d-plus-2.jpg', alt: 'Gevulde flexibele drinkwatertank (Waterbase D Plus) op een grasveld', caption: 'Drinkwater bewaart u alleen in een tank die daarvoor bedoeld is.' }
      }
    ],
    faq: [
      { q: 'Hoe snel staat een tijdelijke watertank?', a: 'Een open tank is volgens de fabrikant in twee minuten opgezet. Een gesloten afvalwatertank staat in ongeveer 30 minuten. Daarna volgt het vullen.' },
      { q: 'Hoeveel water past er in een mobiele watertank?', a: 'De Flextanker is er van 500 tot 10.000 liter. Welke maat past, hangt af van uw aanhanger, pick-up of oplegger. Voor quads en ATV-aanhangers is er een tank van 300 liter.' },
      { q: 'Welke tank kies ik voor een evenement van een paar dagen?', a: 'Voor korte inzet is een open tank of een mobiele tank op een aanhanger vaak het handigst: snel opgezet en na afloop weer opgevouwen. Gaat het om drinkwater, kies dan een drinkwatertank.' },
      { q: 'Mag ik drinkwater in elke watertank bewaren?', a: 'Nee. Gebruik een tank die bedoeld is voor drinkwater, zoals de Waterbase D Plus, en gebruik het water op tijd.' },
      { q: 'Kan ik de tank na gebruik hergebruiken?', a: 'Ja. Maak hem leeg, laat hem drogen en vouw hem op. Leeg neemt hij maar een paar procent van zijn volume in.' },
      { q: 'Wat kost tijdelijke wateropslag?', a: 'Dat hangt af van het type tank en de inhoud. Deze tanks leveren wij op aanvraag. Vraag een offerte aan met de hoeveelheid water, het soort water en de plek, dan krijgt u een voorstel.' }
    ],
    categories: ['mobiele-watertanks', 'open-zelfdragende-tanks', 'industriele-water-en-buffertanks', 'drinkwatertanks', 'brandwatertanks'],
    products: ['exflo-flextanker', 'exflo-hydronion', 'waterbase-r-retentietank'],
    sources: []
  },

  {
    slug: 'bluswater-zonder-brandkraan',
    kicker: 'Brandveiligheid',
    // Vraag: "wat moet ik regelen als er geen (goede) brandkraan is?" De tank zelf staat in bluswatervoorziening-met-een-flexibele-tank.
    title: 'Bluswater zonder brandkraan: wat moet u zelf regelen?',
    seoTitle: 'Bluswater zonder brandkraan: wat regelt u zelf? | EnviroFlow',
    description: 'Geen brandkraan in de buurt, of te weinig water? Lees hoeveel bluswater u nodig kunt hebben, welke oplossingen er zijn en hoe u het regelt.',
    published: '2026-12-29',
    updated: '2026-12-29',
    image: { src: IMG + 'waterbase-f-3.jpg', alt: 'Flexibele bluswatertank op een bedrijfsterrein' },
    intro: 'Staat er geen brandkraan bij uw bedrijf, of komt er te weinig water uit? Dan kan de brandweer u vragen om zelf voor bluswater te zorgen. Op deze pagina leest u om hoeveel water het kan gaan, welke oplossingen er zijn en welke stappen u zet.',
    takeaways: [
      'Een brandkraan in de buurt is geen garantie voor genoeg water.',
      'Reken op tientallen tot honderden m³. De veiligheidsregio adviseert hoeveel er nodig is.',
      'Met een tank heeft u een eigen voorraad op uw terrein, vast of tijdelijk.',
      'Vraag eerst advies aan de brandweer en koop daarna pas iets.'
    ],
    sections: [
      {
        h: 'Waarom een brandkraan niet altijd genoeg is',
        p: [
          'Brandkranen zitten op het drinkwaternet. Dat net is gemaakt voor drinkwater, niet voor het blussen van een grote brand. Drinkwaterbedrijf Dunea laat bijvoorbeeld weten dat het niet garandeert hoeveel bluswater er uit een brandkraan komt. Bij het vervangen van leidingen kan een brandkraan ook verdwijnen, of terugkomen met minder water.',
          'In het buitengebied en aan de rand van een bedrijventerrein is de afstand tot een brandkraan vaak groot. Ook dan is een eigen voorziening soms nodig.'
        ]
      },
      {
        h: 'Hoeveel bluswater heeft u nodig?',
        p: ['Dat verschilt per veiligheidsregio en per gebouw. Als voorbeeld ziet u hieronder waar twee adviezen van uitgaan. De voorraad is het aantal m³ per uur keer het aantal uren.'],
        table: {
          head: ['Waar het voor is', 'Water per uur', 'Hoe lang', 'Voorraad'],
          rows: [
            ['Eerste inzet, Groningen', '30 tot 60 m³', '1 uur', '30 tot 60 m³'],
            ['Eerste inzet, zes zuidelijke regio’s', '60 m³', '1 uur', '60 m³'],
            ['Langere inzet, zes zuidelijke regio’s', '60 m³', '4 uur', '240 m³'],
            ['Langere inzet, Groningen', '90 m³', '4 uur', '360 m³']
          ],
          note: 'De zes regio’s zijn Brabant-Noord, Brabant-Zuidoost, Midden- en West-Brabant, Gelderland-Midden, Zeeland en Zuid-Limburg. Voor Zeeland en Zuid-Limburg gelden deels andere waarden. Dit is een voorbeeld, geen advies: uw veiligheidsregio bepaalt wat voor u geldt.'
        }
      },
      {
        h: 'Welke oplossingen zijn er?',
        list: [
          '**Vijver, sloot of kanaal:** goed als er al water dichtbij is. Het moet diep genoeg zijn, ook in een droge zomer, en de brandweerwagen moet erbij kunnen.',
          `**[Bluswatertank](${L.brandwater}):** goed als boren of graven niet kan. U heeft een vlakke plek nodig, en stroom voor de verwarming in de winter.`,
          `**[Open tank](${L.open}):** goed als u tijdelijk water nodig heeft. De voorraad is kleiner: 5 tot 25 m³ per tank.`,
          '**Geboorde put:** een diepe buis waarmee de brandweer grondwater oppompt. Dit doet een boorbedrijf, wij niet.'
        ],
        callout: { t: 'Wanneer is een tank handig?', d: 'Als u niet kunt of wilt boren of graven, als er geen open water dichtbij is, of als het water er maar tijdelijk hoeft te staan. U kunt de tank later leegmaken, opvouwen en ergens anders neerleggen.' }
      },
      {
        h: 'Zo regelt u het in vijf stappen',
        steps: [
          { t: 'Vraag advies', d: 'Bel of mail uw gemeente of veiligheidsregio. Vraag hoeveel m³ per uur er nodig is, hoe lang, en hoe ver het water van het gebouw mag staan.' },
          { t: 'Kijk wat er al is', d: 'Is er een brandkraan, sloot of vijver? Vraag of die meetelt en hoeveel water er echt uitkomt.' },
          { t: 'Kies een plek', d: 'De brandweerwagen moet er dichtbij kunnen komen. Voor een tank is een vlakke ondergrond nodig, zonder scherpe stenen. Leg [de tank op een luchtfoto van uw terrein](/bluswatertank-op-uw-terrein/) en kijk of hij past.' },
          { t: 'Leg uw plan voor', d: 'Laat de brandweer meekijken voordat u iets koopt. Vraag de gemeente ook of u een vergunning nodig heeft.' },
          { t: 'Spreek het onderhoud af', d: 'Op eigen terrein bent u meestal zelf verantwoordelijk. Controleer regelmatig of de tank vol is en de koppelingen goed werken.' }
        ]
      },
      {
        h: 'Wanneer past een flexibele bluswatertank?',
        p: [`Een [flexibele bluswatertank](${L.brandwater}) is een gesloten kussentank van sterk doek. Hij is er van 50 tot 300 m³. Onder de tank liggen verwarmingsmatten, zodat het water ook in de winter bruikbaar blijft. De koppelingen zijn Storz 110.`],
        table: {
          head: ['Voorraad die u nodig heeft', 'Tank die daarbij past'],
          rows: [
            ['50 m³', '1 tank van 50 m³'],
            ['60 m³', '1 tank van 100 m³'],
            ['240 m³', '1 tank van 250 m³'],
            ['360 m³', '2 tanks van 200 m³']
          ]
        },
        after: [
          'Belangrijk om te weten: een flexibele tank staat niet in elk advies als standaardoplossing. Bespreek hem daarom altijd vooraf met uw veiligheidsregio. Het certificaat van de tank is Pools (CNBOP) en geen Nederlandse goedkeuring. Wij sturen u de technische gegevens, zodat u die kunt voorleggen.',
          'Hoe de tank werkt en hoe groot hij is, leest u in [bluswatervoorziening met een flexibele tank](/kennisbank/bluswatervoorziening-met-een-flexibele-tank/).'
        ],
        image: { src: IMG + 'waterbase-f-2.jpg', alt: 'Flexibele bluswatertank naast een bedrijfsgebouw', caption: 'Een vaste voorraad bluswater op eigen terrein.' }
      },
      {
        h: 'Tijdelijk geen bluswater door onderhoud?',
        p: [
          'Wordt uw blusvijver schoongemaakt of uw vaste tank gerepareerd? Dan heeft u een paar weken geen voorraad. Overleg op tijd met de brandweer en uw verzekeraar wat er in die weken moet staan.',
          'Een grote flexibele tank kunt u kopen en later opnieuw gebruiken. Huren is soms ook mogelijk, vanaf vier weken. Vraag ons naar de voorwaarden.'
        ]
      }
    ],
    faq: [
      { q: 'Ben ik verplicht om zelf bluswater te regelen?', a: 'Dat hangt af van uw locatie, uw gebouw en uw vergunning. De gemeente beslist, met advies van de veiligheidsregio. Vraag het daar na voordat u iets koopt.' },
      { q: 'Hoeveel water komt er uit een brandkraan?', a: 'Dat verschilt per plek. Veiligheidsregio Groningen gaat uit van minimaal 30 m³ per uur. Vraag uw gemeente of waterbedrijf naar de brandkraan bij u in de buurt.' },
      { q: 'Mag ik een sloot of vijver gebruiken als bluswater?', a: 'Soms. Er moet het hele jaar genoeg water in staan en de brandweer moet er goed bij kunnen. Veiligheidsregio Groningen vraagt bijvoorbeeld een diepte van minimaal 1 meter.' },
      { q: 'Heb ik een vergunning nodig voor een bluswatertank?', a: 'Dat kan. Het hangt af van de regels van uw gemeente en van hoe lang de tank blijft staan. Doe de Vergunningcheck in het Omgevingsloket of vraag het aan uw gemeente.' },
      { q: 'Wat kost een bluswatertank?', a: 'Dat hangt af van de inhoud, de aansluitingen en het transport. Stuur ons het advies van de brandweer en uw postcode, dan maken wij een voorstel.' }
    ],
    categories: ['brandwatertanks', 'open-zelfdragende-tanks'],
    products: ['exflo-waterbase-f', 'exflo-hydronion'],
    sources: [
      { label: 'Veiligheidsregio Groningen – Beleid bluswatervoorziening en bereikbaarheid 2025', url: 'https://veiligheidsregiogroningen.nl/app/uploads/2025/10/Beleid-bluswatervoorziening-en-bereikbaarheid-veiligheidsregio-Groningen-2025.pdf' },
      { label: 'Interregionale adviesleidraad Bluswatervoorziening en Bereikbaarheid 2025 (zes veiligheidsregio’s)', url: 'https://open.vrmwb.nl/public/download/9219fb89-002c-4ab6-a2ce-69681c05397b/Interregionaal%20adviesleidraad%20Bluswatervoorziening%20en%20Bereikbaarheid%202025.pdf' },
      { label: 'Dunea – Brandkranenbeleid', url: 'https://www.dunea.nl/zakelijk/-/media/bestanden/zakelijk/dunea---folder-brandkranenbeleid.ashx' }
    ]
  },

  {
    slug: 'bluswatervoorziening-met-een-flexibele-tank',
    kicker: 'Brandveiligheid',
    title: 'Bluswatervoorziening regelen met een flexibele brandwatertank',
    seoTitle: 'Bluswatervoorziening regelen: eisen, inhoud en tips | EnviroFlow',
    description: 'Onvoldoende bluswater op uw locatie? Lees wie de eisen bepaalt, hoe een flexibele brandwatertank werkt, welke maten er zijn en hoe hij vorstvrij blijft.',
    updated: UPDATED,
    image: { src: IMG + 'waterbase-f-2.jpg', alt: 'Flexibele brandwatertank naast een bedrijfsgebouw' },
    intro: 'Niet elke locatie heeft genoeg bluswater uit de waterleiding of uit open water in de buurt. Denk aan een bedrijf op een bedrijventerrein aan de rand van het net, een boerderij in het buitengebied of een tijdelijke bouwlocatie. De brandweer kan dan om een eigen bluswatervoorziening vragen. Een flexibele brandwatertank is een snelle manier om die te regelen.',
    takeaways: [
      'De brandweer of veiligheidsregio adviseert over hoeveel bluswater nodig is.',
      `Een [flexibele bluswatertank](${L.brandwater}) is er van 50 tot 300 m³.`,
      'Verwarmingsmatten met sensoren en isolatie houden het water ook in de winter vloeibaar.',
      'Voor tijdelijk bluswater is een open tank in enkele minuten opgezet.'
    ],
    sections: [
      {
        h: 'Wie bepaalt hoeveel bluswater u nodig heeft?',
        p: [
          'Dat doet de brandweer, via de veiligheidsregio. Veel regio’s gebruiken daarbij de Handreiking Bluswatervoorziening en Bereikbaarheid van Brandweer Nederland uit 2019. Dat is geen wet, maar een advieskader. Sommige regio’s hebben er een eigen versie van.',
          'Neem het advies van de brandweer mee in uw aanvraag. Daarin staat meestal hoeveel water er nodig is, welke aansluitingen en hoe ver de voorziening van het gebouw mag staan.'
        ]
      },
      {
        h: 'Zo werkt een flexibele brandwatertank',
        p: ['Een flexibele brandwatertank is een gesloten kussentank van meerlaags weefsel met een interne polyester versterking. Hij ligt op een vlakke ondergrond, bijvoorbeeld een verdicht zandbed. Bouwwerkzaamheden zijn niet nodig.'],
        list: [
          'Twee afnameaansluitingen DN100 met Storz 110-koppeling, met verwarmingskabels en isolatie',
          'Eén vulaansluiting met Storz 110-koppeling',
          'Verwarmingsmatten met regelunit en sensoren',
          'Isolatiematten en een afdekking met spanbanden',
          'Optioneel te koppelen aan een hydrofoorinstallatie of waterstandsbewaking'
        ]
      },
      {
        h: 'Maten en verwarmingsvermogen',
        table: {
          head: ['Inhoud', 'Afmetingen (l × b)', 'Vermogen verwarmingsmatten'],
          rows: [
            ['50 m³', '8,78 × 7,45 m', '7,5 kW'],
            ['100 m³', '11,72 × 9,00 m', '11,5 kW'],
            ['150 m³', '14,70 × 9,85 m', '15,0 kW'],
            ['200 m³', '15,25 × 11,86 m', '18,8 kW'],
            ['225 m³', '16,87 × 11,86 m', '22,5 kW'],
            ['250 m³', '18,85 × 11,86 m', '22,5 kW'],
            ['300 m³', '20,50 × 11,86 m', '26,1 kW']
          ]
        },
        after: ['Past zo’n tank bij u? [Leg hem op schaal op de luchtfoto van uw terrein](/bluswatertank-op-uw-terrein/).']
      },
      {
        h: 'Ook in de winter bruikbaar',
        p: ['Bluswater dat bevroren is, heeft u niets aan. Daarom liggen er verwarmingsmatten met temperatuursensoren onder de tank en zit er isolatie omheen. Het materiaal blijft volgens de fabrikant flexibel tot −30 °C.'],
        callout: { t: 'Energieverbruik', d: 'Volgens de fabrikant hoeft de verwarming van mei tot en met oktober niet aan. In stand-by verbruikt het systeem ongeveer 22 tot 36 kWh per maand. De verwarmingsmatten moeten worden aangesloten door een erkend elektricien.' }
      },
      {
        h: 'Tijdelijk bluswater nodig?',
        p: [`Voor een bouwproject, een evenement of tijdens de renovatie van een vaste bluswatertank is een [open zelfdragende tank](${L.open}) een praktische oplossing. Hij heeft geen frame, is volgens de fabrikant in twee minuten opgezet en is er van 5.000 tot 25.000 liter. De hoogte is geschikt om helikopter-blusemmers te vullen.`, `Alle tanks voor tijdelijk water, ook voor een bouwplaats of evenement, vergelijkt u bij [tijdelijke wateropslag](${L.wateropslag}).`],
        image: { src: IMG + 'hydronion-2.jpg', alt: 'Open bluswatertank naast een brandweerwagen', caption: 'Een open tank zonder frame: snel neergezet en direct te vullen.' }
      }
    ],
    faq: [
      { q: 'Hoeveel bluswater heb ik nodig?', a: 'Dat adviseert de brandweer of veiligheidsregio op basis van uw gebouw en situatie. Neem dat advies mee in uw aanvraag, dan zoeken wij een passende tank. Voorbeelden van hoeveelheden staan bij [bluswater zonder brandkraan](/kennisbank/bluswater-zonder-brandkraan/).' },
      { q: 'Heeft de brandwatertank een certificaat?', a: 'Volgens de fabrikant heeft de Waterbase F een CNBOP-goedkeuringscertificaat (nr. 4983/2023). Dat is een Pools certificaat, geen Nederlandse goedkeuring. Bespreek met de brandweer of dit voor uw situatie voldoet.' },
      { q: 'Hoe lang is de garantie?', a: 'De fabrikant geeft 2 jaar garantie, uit te breiden tot 10 jaar bij een jaarlijkse geautoriseerde inspectie.' },
      { q: 'Wat kost een bluswatertank?', a: 'Dat hangt af van de inhoud, de aansluitingen en de toebehoren. Vraag een offerte aan, dan ontvangt u een voorstel op maat.' }
    ],
    categories: ['brandwatertanks', 'open-zelfdragende-tanks'],
    products: ['exflo-waterbase-f', 'exflo-hydronion'],
    sources: []
  },

  {
    slug: 'mest-en-uan-flexibel-opslaan',
    kicker: 'Landbouw',
    // Gaat over de regels; de hoofdpagina's voor "mestzak" en "vloeibare meststoftank" zijn de categoriepagina's (december 2026).
    title: 'Extra mestopslag zonder te bouwen: regels en tips',
    seoTitle: 'Extra mestopslag: regels voor mestbassin en folie | EnviroFlow',
    description: 'Extra opslag nodig voor drijfmest, digestaat of UAN? Welke regels gelden voor een mestbassin en de folie (met officiële bron), en waar u op let.',
    published: UPDATED,
    updated: '2026-12-03',
    image: { src: IMG + 'farmer-s-2.jpg', alt: 'Mestzak naast een akker, met een trekker en mesttank op de achtergrond' },
    intro: 'In het najaar en de winter mag er geen drijfmest worden uitgereden. De opslag moet die maanden overbruggen, en dan blijkt vaak dat de kelder of het bassin te klein is. Een flexibele mestzak geeft extra ruimte, ook op plekken waar bouwen niet kan of te lang duurt.',
    takeaways: [
      `Een [mestzak](${L.mest}) biedt 50 tot 300 m³ extra opslag, zonder bouwwerkzaamheden.`,
      'De zak is gesloten, wat volgens de fabrikant gas- en geuruitstoot beperkt.',
      'Voor mestbassins moet de folie gecertificeerd zijn en moet het bassin lekdicht zijn.',
      `Voor UAN en vloeibare kunstmest is er een aparte [vloeibare meststoftank](${L.uan}) van 10 tot 265 m³.`
    ],
    sections: [
      {
        h: 'Waarom extra mestopslag?',
        list: [
          'In de wintermaanden mag geen drijfmest worden uitgereden. De exacte perioden per grondsoort en gewas staan in de tabel van RVO.',
          'Een extra buffer bij het land waar de mest wordt uitgereden, scheelt rijden.',
          'Tijdelijke opslag tijdens een verbouwing of bij een calamiteit.',
          'Opslag van digestaat of dunne fractie.'
        ]
      },
      {
        h: 'Zo werkt een mestzak',
        p: ['Een mestzak is een gesloten, flexibele tank van gelakt, PVC-gecoat weefsel van 1.300 g/m². Volgens de fabrikant is het weefsel speciaal bedoeld voor contact met natuurlijke meststoffen en digestaat. U vult en leegt de zak via een 5"-schuifafsluiter met hendel: één bij 50 m³, twee vanaf 100 m³. De zak heeft geen menger.'],
        after: [`Alle maten en afmetingen staan bij de [mestzak voor drijfmest en digestaat](${L.mest}).`, 'Het materiaal is volgens de fabrikant bestand tegen temperaturen van −30 °C tot +70 °C. Op de lekdichtheid zit 10 jaar fabrieksgarantie.']
      },
      {
        h: 'Welke regels gelden?',
        p: [
          'Voor de opslag van drijfmest, digestaat of dunne fractie in een mestbassin staan de regels in paragraaf 4.86 van het Besluit activiteiten leefomgeving (Bal). Voor de bodem komt het hierop neer:'
        ],
        list: [
          'Het bassin moet lekdicht zijn, en de aansluitingen voor vullen, aftappen en roeren zoveel mogelijk ook.',
          'De folie moet gecertificeerd zijn volgens een van de beoordelingsrichtlijnen BRL-K519, BRL-K537, BRL-K538, BRL-K546 of BRL-1149. Gecertificeerde folie herkent u aan een stempel met de code MB.',
          'Sinds 1 januari 2024 is er geen keuringsplicht meer. U moet het bassin wel regelmatig zelf controleren op schade.',
          'Voor een grote mestopslag, meer dan 750 m² of 2.500 m³ drijfmest, is een omgevingsvergunning nodig, tenzij de opslag al onder de vergunningplicht van de veehouderij valt.'
        ],
        callout: { t: 'Ons advies', d: 'Of en hoe deze regels op uw mestzak van toepassing zijn, hangt af van uw bedrijf en de plek. Vraag het na bij uw gemeente of omgevingsdienst. Vraag bij elke mestzak naar het certificaat van de folie. Wij zoeken dat voor u uit.' }
      },
      {
        h: 'UAN en vloeibare kunstmest',
        p: [`Voor UAN en andere vloeibare minerale meststoffen is er een aparte [vloeibare meststoftank](${L.uan}) van 10 tot 265 m³. Volgens de fabrikant is hij geschikt voor meststoffen met een pH van 3 tot 10 en een alcoholgehalte onder 4%. De fabrikant adviseert de tank in een extra opvangmembraan te zetten; dat is als tweede tankwand leverbaar.`],
        image: { src: IMG + 'farmer-u-2.jpg', alt: 'Flexibele UAN-tank in een opvangmembraan', caption: 'Een UAN-tank in een opvangmembraan als tweede tankwand.' }
      },
      {
        h: 'Waar let u op bij plaatsen?',
        list: [
          'Een vlakke ondergrond zonder scherpe stenen.',
          'Bereikbaarheid voor de mesttank of pomp.',
          'Afstanden tot sloten, gebouwen en buren: vraag bij de gemeente na wat voor uw plek geldt.',
          'Regelmatig controleren op schade aan de zak en de aansluitingen.'
        ]
      }
    ],
    faq: [
      { q: 'Moet een mestzak gekeurd worden?', a: 'Sinds 1 januari 2024 is er geen keuringsplicht meer voor mestbassins. Het bassin moet wel lekdicht zijn en u moet het regelmatig zelf controleren.' },
      { q: 'Hoe lang gaat een mestzak mee?', a: 'De fabrikant geeft 10 jaar garantie op de lekdichtheid. De werkelijke levensduur hangt af van gebruik en zon.' },
      { q: 'Kan ik een mestzak verplaatsen?', a: 'Ja. Leeg kan de zak worden opgevouwen en op een andere plek opnieuw worden gebruikt.' },
      { q: 'Heb ik een vergunning nodig?', a: 'Volgens IPLO is voor een grote mestopslag (meer dan 750 m² of 2.500 m³) een omgevingsvergunning nodig, tenzij de opslag al onder de vergunningplicht van de veehouderij valt. Voor kleinere opslag hangt het af van uw situatie: check welke regels voor uw bedrijf gelden bij uw gemeente.' }
    ],
    categories: ['mest-en-slurrytanks', 'uan-tanks'],
    products: ['farmer-s-mestzak', 'farmer-u-uan-tank'],
    sources: [SRC.mestBodem, SRC.mestRegels, SRC.rvo]
  },

  {
    slug: 'brandstof-tijdelijk-opslaan-op-locatie',
    kicker: 'Brandstof',
    title: 'Diesel tijdelijk opslaan op de bouwplaats of bij een aggregaat',
    seoTitle: 'Diesel opslaan op locatie: flexibele brandstoftank en regels | EnviroFlow',
    description: 'Diesel tijdelijk opslaan op een project of bij een aggregaat? De regels voor bovengrondse tanks, een flexibele brandstoftank en de juiste opvangbak.',
    updated: UPDATED,
    image: { src: IMG + 'fuelbase.jpg', alt: 'Flexibele brandstoftank in een opvangbak op een zandondergrond' },
    intro: 'Op een bouwplaats, bij noodstroom of bij een tijdelijke verwarming is brandstof nodig dicht bij het gebruik. Een lek is dan snel een bodemverontreiniging. Met de juiste tank en opvang voorkomt u dat. Dit zijn de regels en de mogelijkheden.',
    takeaways: [
      'Een bovengrondse dieseltank moet in of boven een lekbak staan, of dubbelwandig zijn met lekdetectie.',
      'Het vulpunt hoort boven een vloeistofdichte voorziening of een morsbak.',
      'Een flexibele brandstoftank is er in 200, 500 en 900 liter.',
      'Volgens de fabrikant moet de tank in een opvangbak van minimaal 110% van de tankinhoud staan.'
    ],
    sections: [
      {
        h: 'Wat zeggen de regels?',
        p: ['De bodemregels voor het opslaan van diesel in een bovengrondse tank staan in het Besluit activiteiten leefomgeving (Bal). IPLO vat ze zo samen:'],
        list: [
          'De tank staat boven of in een lekbak, of is dubbelwandig met lekdetectie.',
          'Het vul- of aftappunt zit boven een vloeistofdichte voorziening, of boven of in een vulpuntmorsbak.',
          'Een morsbak op de tank heeft minimaal 5 liter inhoud. Een losse morsbak minimaal 65 liter.'
        ],
        after: ['Daarnaast is er PGS 30 voor vloeibare brandstoffen in bovengrondse tanks tot 150 m³. Die noemt ook mobiele tankinstallaties, zoals een losse tank met pomp op een bouwplaats, en wijst op de risico’s van lekken door verplaatsen en van tanken boven onverharde grond. Welke regels voor uw situatie gelden, bepaalt het bevoegd gezag.', 'Wanneer een lekbak verplicht is voor diesel, olie, IBC’s en AdBlue, leest u in [Wanneer is een lekbak verplicht?](/kennisbank/wanneer-is-een-lekbak-verplicht/)']
      },
      {
        h: 'De flexibele brandstoftank',
        p: ['De Fuelbase XSD is een zelfdragende, flexibele tank voor diesel en verwarmingsolie. Hij is gemaakt van meerlaags weefsel met een antistatische, UV-bestendige TPU-coating. Volgens de fabrikant wordt elke tank op lekdichtheid getest door UDT, een Pools keuringsinstituut. Opgevouwen neemt hij maar een paar procent van zijn volume in.'],
        table: {
          head: ['Inhoud', 'Afmetingen (l × b)', 'Minimale opvang (110%)'],
          rows: [['200 liter', '1,89 × 0,80 m', '220 liter'], ['500 liter', '1,89 × 1,40 m', '550 liter'], ['900 liter', '1,89 × 1,90 m', '990 liter']]
        },
        after: [`Bekijk de [flexibele brandstoftank](${L.fuelbase}) en de [flexibele lekbakken](${L.opvang}) om hem in te zetten.`],
        callout: { t: 'Let op', d: 'De opvangbak moet niet alleen genoeg liters opvangen, de tank moet er ook ruim in passen. Wij stemmen de juiste maat met u af.' }
      },
      {
        h: 'Opvang onder het aggregaat',
        p: [`Een aggregaat kan ook zelf lekken, bijvoorbeeld bij een storing of bij het bijvullen. Een [lekbak voor aggregaten](/flexibele-lekbak/voor-aggregaten/) van 2,91 × 1,50 m vangt 1.451 liter op en neemt u zo mee naar het volgende project.`],
        image: { src: IMG + 'opvangbak-aggregaat.jpg', alt: 'Aggregaat in een flexibele opvangbak', caption: 'Een aggregaat in een flexibele opvangbak: 1.451 liter opvangcapaciteit.' }
      },
      {
        h: 'Tips voor veilig tanken op locatie',
        list: [
          'Tank nooit boven onverharde grond zonder opvang eronder.',
          'Controleer de tank en de slangen na elke verplaatsing op lekkage.',
          'Beveilig de tank en de pomp tegen onbevoegd gebruik.',
          'Houd absorptiemateriaal bij de hand voor kleine morsingen.',
          'Spreek af wie de tank controleert en hoe vaak.'
        ]
      }
    ],
    faq: [
      { q: 'Mag diesel in een flexibele tank?', a: 'Ja. De Fuelbase XSD is bedoeld voor de tijdelijke opslag van diesel en verwarmingsolie. Hij moet volgens de fabrikant in een opvangbak van minimaal 110% van de tankinhoud staan.' },
      { q: 'Mag benzine in de Fuelbase XSD?', a: 'Nee. De XSD-uitvoering is bedoeld voor diesel en verwarmingsolie.' },
      { q: 'Moet ik de opslag melden?', a: 'Dat hangt af van de hoeveelheid en uw situatie. Vraag het na bij uw gemeente of omgevingsdienst, of kijk in het Omgevingsloket.' }
    ],
    categories: ['brandstoftanks', 'flexibele-opvangbakken'],
    products: ['fuelbase-brandstoftank', 'opvangbak-aggregaat'],
    sources: [SRC.diesel, SRC.pgs30]
  },

  {
    slug: 'je-bedrijf-beschermen-tegen-wateroverlast',
    kicker: 'Wateroverlast',
    title: 'Uw bedrijf beschermen tegen wateroverlast: alternatief voor zandzakken',
    seoTitle: 'Mobiele waterkering als alternatief voor zandzakken | EnviroFlow',
    description: 'Hoe beschermt u uw pand tegen wateroverlast? Een plan in vier stappen, zandzakken en mobiele waterkeringen vergeleken, en welke hoogte u nodig heeft.',
    updated: UPDATED,
    image: { src: IMG + 'exflooder-oefening.jpg', alt: 'Hulpverleners vullen een mobiele waterkering met water' },
    intro: 'Hevige regen, hoog water of een gesprongen leiding: water dat uw pand binnenkomt, richt in korte tijd veel schade aan aan de voorraad, de installaties en het gebouw. Wie vooraf een plan heeft, is sneller en beperkt de schade. Een mobiele waterkering helpt daarbij.',
    takeaways: [
      'Maak een plan voordat het water komt: waar, hoeveel meter, wie en waarmee.',
      'Een mobiele waterkering vult u ter plaatse met water. Dat gaat sneller dan zandzakken vullen.',
      'Er zijn keringen van 22, 45 en 89 cm hoog. Gestapeld komt u boven de 140 cm.',
      'Na gebruik maakt u de kering leeg, laat u hem drogen en bergt u hem compact op.'
    ],
    sections: [
      {
        h: 'Een plan in vier stappen',
        steps: [
          { t: 'Breng in kaart waar water binnenkomt', d: 'Entrees, laaddeuren, garagedeuren, kelderingangen en laaggelegen delen van het terrein.' },
          { t: 'Bepaal lengte en hoogte', d: 'Meet hoeveel meter kering u nodig heeft en hoe hoog het water kan komen.' },
          { t: 'Leg vast wie wat doet', d: 'Wie plaatst de kering, waar ligt hij opgeslagen en waar haalt u het water vandaan?' },
          { t: 'Oefen één keer', d: 'Wie het één keer heeft gedaan, staat er bij een echte calamiteit veel sneller.' }
        ]
      },
      {
        h: 'Zandzakken of mobiele waterkering?',
        table: {
          head: ['', 'Zandzakken', 'Mobiele waterkering'],
          rows: [
            ['Vullen', 'Met zand, zak voor zak', 'Ter plaatse met water, met een pomp of brandkraan'],
            ['Plaatsen', 'Veel handwerk', 'Volgens de fabrikant sneller dan een dijk van zandzakken'],
            ['Na gebruik', 'Vaak nat en vervuild, af te voeren', 'Leeg laten lopen, drogen en opbergen'],
            ['Opslag', 'Veel ruimte voor zand en zakken', 'Opgevouwen een paar procent van het volume']
          ]
        }
      },
      {
        h: 'Welke hoogte heeft u nodig?',
        table: {
          head: ['Uitvoering', 'Hoogte na vullen', 'Lengtes', 'Geschikt voor'],
          rows: [
            ['Ø 22 cm', '22 cm', '3, 5, 10 en 15 m', 'Entrees, garagedeuren en andere lage openingen'],
            ['Ø 46 cm', '45 cm', '5, 10 en 15 m', 'Bedrijfspanden en terreinen'],
            ['Ø 94 cm', '89 cm', '5, 10 en 15 m', 'Hoger water; gestapeld meer dan 140 cm']
          ],
          note: 'De Ø 46 cm en Ø 94 cm zijn er ook als Exflooder+, met een zelfdichtende koppelmof om modules aan elkaar te koppelen.'
        },
        image: { src: IMG + 'sfeer-waterkering.jpg', alt: 'Mobiele waterkering langs een waterkant', caption: 'Modules zijn aan elkaar te koppelen tot de lengte die u nodig heeft.' }
      },
      {
        h: 'Zo plaatst u een mobiele waterkering',
        steps: [
          { t: 'Uitrollen', d: 'Leg de kering op de plek waar het water moet worden tegengehouden.' },
          { t: 'Verankeren', d: 'Zet de kering vast met de verankeringsbanden.' },
          { t: 'Vullen met water', d: 'Sluit een slang met Storz-koppeling aan op de vulaansluiting. Via de ontluchting kan de lucht ontsnappen.' },
          { t: 'Na afloop', d: 'Laat de kering leeglopen via de aftapaansluiting, laat hem drogen en berg hem op.' }
        ],
        after: ['Het weefsel is volgens de fabrikant bestand tegen schimmel en bacteriën tijdens de opslag. Op de Exflooder zit 7 jaar fabrieksgarantie.']
      }
    ],
    faq: [
      { q: 'Hoe hoog wordt een mobiele waterkering?', a: 'Na vullen 22, 45 of 89 cm, afhankelijk van de uitvoering. Met de Ø 94 cm-uitvoering in piramidevorm gestapeld komt u boven de 140 cm.' },
      { q: 'Wat heb ik nodig om de kering te vullen?', a: 'Een waterbron, zoals een pomp of brandkraan, en een slang met Storz-koppeling. Vraag ons welke aansluiting bij uw uitvoering hoort.' },
      { q: 'Kan ik de kering vaker gebruiken?', a: 'Ja. Na gebruik laat u hem leeglopen, laat u hem drogen en vouwt u hem op. De fabrikant geeft 7 jaar garantie.' }
    ],
    categories: ['mobiele-waterkeringen'],
    products: ['exflooder-22', 'exflooder-46', 'exflooder-94'],
    sources: []
  },
  {
    slug: 'zwembadwater-tijdelijk-opslaan',
    kicker: 'Water',
    // Eerlijk: wij leveren tanks, geen water en geen tankwagen. Lozen: verwijzen naar gemeente of waterschap.
    title: 'Zwembadwater tijdelijk opslaan bij leegmaken, verversen of vullen',
    seoTitle: 'Zwembad vullen of leegmaken: water tijdelijk opslaan | EnviroFlow',
    description: 'Zwembad leegmaken, verversen of vullen met een tankwagen? Zo bewaart u water tijdelijk in een flexibele tank. Wij leveren tanks, geen water of tankwagen.',
    published: '2026-12-03',
    updated: '2026-12-03',
    image: { src: IMG + 'waterbase-r.jpg', alt: 'Gevulde flexibele buffertank naast een bakstenen gebouw' },
    intro: 'Moet een (buiten)zwembad leeg voor onderhoud, of wilt u het water verversen? Met een flexibele watertank bewaart u het water tijdelijk, in plaats van het meteen weg te laten lopen. Wij leveren die tanks; water en een tankwagen leveren wij niet.',
    cta: [{ label: 'Offerte aanvragen', href: '/offerte-aanvragen/?categorie=Zwembadwater%20opslaan' }, { label: 'Welke tank past?', href: '#welke-tank-past' }],
    takeaways: [
      'Reken eerst uit hoeveel water het is: lengte × breedte × gemiddelde diepte geeft de inhoud in m³.',
      'Een flexibele buffertank bewaart 10 tot 250 m³ en ligt laag: maximaal 1,4 m hoog.',
      'Wij leveren geen water en hebben geen tankwagen. Voor vullen met een tankwagen vraagt u een waterleverancier.',
      'Mag het water weg naar het riool of de sloot? Dat bepaalt uw gemeente of het waterschap.'
    ],
    sections: [
      {
        h: 'Hoeveel water zit er in uw zwembad?',
        p: ['Vermenigvuldig de lengte, de breedte en de gemiddelde diepte in meters. Dan heeft u de inhoud in m³. Eén m³ is 1.000 liter en weegt 1.000 kg.'],
        table: {
          head: ['Zwembad', 'Inhoud', 'In liters'],
          rows: [
            ['8 × 4 m, gemiddeld 1,40 m diep', '44,8 m³', '44.800 liter'],
            ['10 × 5 m, gemiddeld 1,50 m diep', '75 m³', '75.000 liter'],
            ['12 × 6 m, gemiddeld 1,60 m diep', '115,2 m³', '115.200 liter']
          ],
          note: 'Rekenvoorbeelden. Meet uw eigen zwembad op.'
        }
      },
      {
        h: 'Welke tank past?',
        table: {
          head: ['Tank', 'Inhoud', 'Afmetingen', 'Goed om te weten'],
          rows: [
            ['[Buffertank (Waterbase R)](/producten/flexibele-tanks/industriele-water-en-buffertanks/waterbase-r-retentietank/)', '10 tot 250 m³', '6,50 × 2,90 m (10 m³) tot 18,50 × 11,80 m (250 m³)', 'Gesloten; ligt laag, maximaal 1,4 m hoog'],
            ['[Industriewatertank 30.000 liter](/producten/flexibele-tanks/industriele-water-en-buffertanks/waterbase-r-30000/)', '30 m³', '8,78 × 4,95 m', 'Voor industriewater, vuil water en regenwater; geen drinkwater'],
            ['[Open tank (Hydronion)](/producten/mobiel-en-calamiteiten/open-zelfdragende-tanks/exflo-hydronion/)', '5.000 tot 25.000 liter', '2,90 × 2,45 × 1,10 m tot 5,00 × 4,20 × 1,45 m', 'Open bovenkant; volgens de fabrikant in twee minuten opgezet'],
            ['[Mobiele watertank (Flextanker)](/producten/mobiel-en-calamiteiten/mobiele-watertanks/exflo-flextanker/)', '500 tot 10.000 liter', 'Op een aanhanger, pick-up of oplegger', 'Om water zelf te vervoeren']
          ],
          note: 'Afmetingen volgens de fabrikant. Geschiktheid voor gechloreerd water stemmen we af met de fabrikant. Vermeld in uw aanvraag dat het om zwembadwater gaat.'
        },
        after: ['Is uw zwembad groter dan één tank, dan kunt u meerdere tanks naast elkaar zetten. Alle tanks voor water op locatie vergelijkt u bij [tijdelijke wateropslag](/kennisbank/tijdelijke-wateropslag-op-de-bouwplaats/).'],
        image: { src: IMG + 'hydronion.jpg', alt: 'Open zelfdragende watertank tijdens een oefening van de brandweer', caption: 'Een open tank staat er in een paar minuten.' }
      },
      {
        h: 'Zwembad leegmaken of verversen',
        p: [
          'Wilt u het water na onderhoud opnieuw gebruiken? Pomp het in een tank en na het onderhoud weer terug. Laat de waterkwaliteit controleren voordat u het zwembad weer gebruikt.',
          'Zet de tank op een vlakke, stevige ondergrond zonder scherpe stenen. Houd er rekening mee dat een gevulde tank zwaar is: elke m³ water weegt 1.000 kg.'
        ]
      },
      {
        h: 'Zwembad vullen: met een tankwagen of uit de kraan',
        p: [
          'Wij leveren geen water en hebben geen tankwagen. Wilt u uw zwembad laten vullen met een tankwagen, vraag dan een waterleverancier of uw drinkwaterbedrijf naar de mogelijkheden.',
          'Waar een flexibele tank wel helpt: met een mobiele watertank op uw eigen aanhanger vervoert u zelf 500 tot 10.000 liter water. En heeft u het oude water in een tank bewaard, dan kunt u het na controle terugpompen.'
        ]
      },
      {
        h: 'Water lozen: vraag het eerst na',
        p: ['Mag zwembadwater in het riool, in een sloot of in de bodem? Welke regels daarvoor gelden, bepaalt uw gemeente of het waterschap. Vraag het na voordat u het zwembad leegpompt.']
      },
      {
        h: 'Zo pakt u het aan',
        steps: [
          { t: 'Reken de inhoud uit', d: 'Lengte × breedte × gemiddelde diepte in meters geeft de inhoud in m³.' },
          { t: 'Kies de tank en de plek', d: 'Meet de ruimte die u heeft. De tabel hierboven geeft de afmetingen per tank.' },
          { t: 'Maak de ondergrond klaar', d: 'Vlak en stevig, zonder stenen of scherpe delen. Een zandbed of een beschermmat onder de tank helpt.' },
          { t: 'Regel een pomp en slangen', d: 'Controleer welke koppeling uw pomp heeft. De buffertank heeft Storz 75 (inlaat) en Storz 52 (uitlaat), de open tank Storz 110.' },
          { t: 'Opruimen', d: 'Leeg maken, laten drogen en opvouwen. Zo is de tank klaar voor de volgende keer.' }
        ]
      }
    ],
    faq: [
      { q: 'Kunnen jullie mijn zwembad vullen met een tankwagen?', a: 'Nee. Wij leveren geen water en hebben geen tankwagen. Wij leveren flexibele tanks waarin u water tijdelijk bewaart. Voor vullen met een tankwagen kunt u een waterleverancier of uw drinkwaterbedrijf vragen.' },
      { q: 'Kan gechloreerd zwembadwater in een flexibele tank?', a: 'Geschiktheid voor gechloreerd water stemmen we af met de fabrikant. Vermeld in uw aanvraag dat het om zwembadwater gaat.' },
      { q: 'Hoe groot moet de tank zijn?', a: 'Reken lengte × breedte × gemiddelde diepte van het zwembad in meters. Dat is de inhoud in m³. Een flexibele buffertank is er van 10 tot 250 m³.' },
      { q: 'Mag ik zwembadwater lozen op het riool of in de sloot?', a: 'Dat bepaalt uw gemeente of het waterschap. Vraag het na voordat u het zwembad leegpompt.' },
      { q: 'Kan ik de tank daarna opvouwen?', a: 'Ja. Maak hem leeg, laat hem drogen en vouw hem op. Zo is hij klaar voor de volgende keer.' }
    ],
    categories: ['industriele-water-en-buffertanks', 'open-zelfdragende-tanks', 'mobiele-watertanks'],
    products: ['waterbase-r-retentietank', 'waterbase-r-30000', 'exflo-hydronion'],
    sources: []
  }
];
