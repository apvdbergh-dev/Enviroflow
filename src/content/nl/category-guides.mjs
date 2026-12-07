// Uitleg onder de producten op een categoriepagina, per categorie-id.
// Zelfde opbouw als de secties van een kennisbankartikel: { h, p[], image, list[], table, callout }, plus extra veelgestelde vragen.
// De Engelse versie staat in src/content/en/category-guides.mjs. Alleen vaststaande feiten: regels met de officiële bron, productgegevens volgens de fabrikant.

const IMG = '/assets/img/producten/';

export default {
  'industriele-water-en-buffertanks': {
    sections: [
      {
        h: 'Waarvoor gebruikt u een buffertank?',
        p: ['Een flexibele buffertank bewaart proces-, industrie- en regenwater, ook tijdelijk op een project. Alle tanks voor water op locatie vergelijkt u bij [tijdelijke wateropslag](/kennisbank/tijdelijke-wateropslag-op-de-bouwplaats/). Wilt u een zwembad leegmaken of verversen, lees dan [zwembadwater tijdelijk opslaan](/kennisbank/zwembadwater-tijdelijk-opslaan/).']
      }
    ]
  },
  'open-zelfdragende-tanks': {
    sections: [
      {
        h: 'Waarvoor gebruikt u een open tank?',
        p: ['Een open tank is snel opgezet voor bluswater, calamiteiten of tijdelijke wateropslag. Alle tanks voor water op locatie vergelijkt u bij [tijdelijke wateropslag](/kennisbank/tijdelijke-wateropslag-op-de-bouwplaats/). Wilt u een zwembad leegmaken of verversen, lees dan [zwembadwater tijdelijk opslaan](/kennisbank/zwembadwater-tijdelijk-opslaan/).']
      }
    ]
  },
  'mest-en-slurrytanks': {
    // Hoofdpagina voor "mestzak", "mestzakken" en "mestzak kopen" (december 2026). Regels alleen met officiële bron (IPLO).
    top: {
      h: 'Mestzak: inhoud en afmetingen',
      p: ['De Farmer type S is er in zes maten van 50 tot 300 m³. Hij ligt op een vlakke ondergrond; bouwen is niet nodig. U vult en leegt de zak via een 5"-schuifafsluiter met hendel.'],
      table: {
        head: ['Inhoud', 'Afmetingen (l × b)', 'Afsluiters'],
        rows: [
          ['50 m³', '8,78 × 7,20 m', '1 × 5"-schuifafsluiter'],
          ['100 m³', '11,74 × 8,60 m', '2 × 5"-schuifafsluiter'],
          ['150 m³', '14,70 × 9,40 m', '2 × 5"-schuifafsluiter'],
          ['200 m³', '14,70 × 12,10 m', '2 × 5"-schuifafsluiter'],
          ['250 m³', '17,67 × 12,50 m', '2 × 5"-schuifafsluiter'],
          ['300 m³', '20,64 × 12,65 m', '2 × 5"-schuifafsluiter']
        ],
        note: 'Afmetingen volgens de fabrikant. De prijs hangt af van de maat: u ontvangt een offerte.'
      },
      after: ['Bekijk ook de [Farmer type S mestzak](/producten/flexibele-tanks/mest-en-slurrytanks/farmer-s-mestzak/) met alle specificaties. Voor UAN en vloeibare kunstmest is er een aparte [vloeibare meststoftank](/producten/flexibele-tanks/uan-tanks/).'],
      cta: 'offerte'
    },
    sections: [
      {
        h: 'Zo werkt een mestzak',
        p: [
          'Een mestzak is een gesloten, flexibele tank van gelakt, PVC-gecoat weefsel van 1.300 g/m², met een treksterkte van 4.300 N/5 cm. Volgens de fabrikant is het weefsel speciaal bedoeld voor contact met natuurlijke meststoffen en digestaat, en beperkt het de uitstoot van gassen en geur.',
          'De zak heeft een ontluchting en geen menger. Het materiaal is volgens de fabrikant bestand tegen −30 °C tot +70 °C. Op de lekdichtheid zit 10 jaar fabrieksgarantie. Leeg vouwt u de zak op en kunt u hem op een andere plek opnieuw gebruiken.'
        ],
        image: { src: IMG + 'farmer-s-3.jpg', alt: 'Twee mestzakken op het erf, van bovenaf gezien', caption: 'Twee mestzakken op een vlakke ondergrond.' }
      },
      {
        h: 'Waar let u op bij plaatsen?',
        list: [
          'Een vlakke ondergrond zonder scherpe stenen.',
          'Bereikbaarheid voor de mesttank of pomp.',
          'Afstanden tot sloten, gebouwen en buren: vraag bij de gemeente na wat voor uw plek geldt.',
          'Regelmatig controleren op schade aan de zak en de aansluitingen.'
        ]
      },
      {
        h: 'Welke regels gelden voor mestopslag?',
        p: ['Check welke regels voor uw bedrijf gelden bij uw gemeente of omgevingsdienst. De officiële regels gaan over een mestbassin; een mestzak wordt daarin niet apart genoemd. Dit staat op de site van IPLO, het informatiepunt van de overheid:'],
        list: [
          'De regels voor de bodem bij opslag van drijfmest, digestaat of dunne fractie in een mestbassin staan in paragraaf 4.86 van het Besluit activiteiten leefomgeving. Het bassin moet lekdicht zijn, en de aansluitingen voor vullen, aftappen en roeren zoveel mogelijk ook. Bron: [IPLO, regels bodem](https://iplo.nl/regelgeving/regels-voor-activiteiten/opslaan-drijfmest-digestaat-dunne-fractie/regels-bodem/).',
          'Folie voor een mestbassin moet gecertificeerd zijn volgens een beoordelingsrichtlijn zoals BRL-K519, BRL-K537, BRL-K538, BRL-K546 of BRL-1149. U herkent zulke folie aan een stempel met de code MB. Bron: [IPLO, regels bodem](https://iplo.nl/regelgeving/regels-voor-activiteiten/opslaan-drijfmest-digestaat-dunne-fractie/regels-bodem/).',
          'Sinds 1 januari 2024 is er geen keuringsplicht meer voor mestbassins. U moet het bassin wel regelmatig zelf controleren op lekkages en schade. Bron: [IPLO, opslaan van mest](https://iplo.nl/thema/toepassing-regels-praktijk/veehouderijen/opslaan-mest-wanneer-welke-regels-gelden/).',
          'Voor opslag van meer dan 750 m² of 2.500 m³ drijfmest, digestaat of dunne fractie in een mestbassin is een omgevingsvergunning nodig, tenzij de opslag al onder de vergunningplicht van de veehouderij valt. Bron: [IPLO, opslaan van mest](https://iplo.nl/thema/toepassing-regels-praktijk/veehouderijen/opslaan-mest-wanneer-welke-regels-gelden/).'
        ],
        callout: { t: 'Folie en certificaat', d: 'Vraag bij elke mestzak naar het certificaat van de folie. Wij zoeken dat voor u uit bij de fabrikant.' },
        after: ['Meer uitleg leest u in [extra mestopslag: regels en tips](/kennisbank/mest-en-uan-flexibel-opslaan/).']
      }
    ]
  },
  'uan-tanks': {
    // Hoofdpagina voor "vloeibare meststoftank", "opslag vloeibare meststoffen" en "UAN-tank" (december 2026).
    top: {
      h: 'Vloeibare meststoftank: inhoud en afmetingen',
      p: ['De Farmer type U is er in dertien maten van 10 tot 265 m³. Vanaf 100 m³ heeft de tank een extra vulaansluiting.'],
      table: {
        head: ['Inhoud', 'Afmetingen (l × b)', 'Vulaansluitingen'],
        rows: [
          ['10 m³', '5,81 × 3,20 m', '1'], ['20 m³', '5,81 × 5,30 m', '1'], ['25 m³', '8,77 × 4,30 m', '1'], ['30 m³', '8,77 × 5,00 m', '1'],
          ['50 m³', '8,77 × 7,10 m', '1'], ['60 m³', '8,77 × 8,30 m', '1'], ['75 m³', '11,74 × 6,60 m', '1'], ['100 m³', '11,74 × 9,00 m', '2'],
          ['155 m³', '14,70 × 10,40 m', '2'], ['200 m³', '14,70 × 13,50 m', '2'], ['210 m³', '14,70 × 14,10 m', '2'], ['250 m³', '17,67 × 14,00 m', '2'],
          ['265 m³', '17,67 × 14,80 m', '2']
        ],
        note: 'Afmetingen volgens de prijslijst van de fabrikant. De prijs hangt af van de maat: u ontvangt een offerte.'
      },
      after: ['Bekijk ook de [Farmer type U](/producten/flexibele-tanks/uan-tanks/farmer-u-uan-tank/) met alle specificaties. Voor drijfmest en digestaat is er de [mestzak](/producten/flexibele-tanks/mest-en-slurrytanks/).'],
      cta: 'offerte'
    },
    sections: [
      {
        h: 'Zo werkt de tank',
        p: [
          'De tank is gemaakt van polyesterweefsel dat aan beide zijden PVC-gecoat en gelakt is: UV-bestendig en cadmiumvrij, 1.300 g/m², met een treksterkte van 4.400 N/5 cm. Volgens de fabrikant is hij bestand tegen vorst tot −30 °C en tot +70 °C.',
          'U vult en leegt de tank via een 3"-aansluiting; er is een ontluchting van 2". Extra aansluitingen zijn op vrijwel elke plek mogelijk. Volgens de productpagina van de fabrikant geldt 10 jaar garantie op de lekdichtheid.'
        ]
      },
      {
        h: 'Opvangmembraan als tweede tankwand',
        p: ['De fabrikant adviseert de tank in een extra opvangmembraan te plaatsen. Lekt de tank, dan blijft de meststof binnen het membraan. Het membraan is optioneel leverbaar.'],
        image: { src: IMG + 'farmer-u-2.jpg', alt: 'Tank voor vloeibare meststoffen in een groen opvangmembraan', caption: 'De tank in een opvangmembraan als tweede tankwand.' }
      },
      {
        h: 'Waar let u op?',
        list: [
          'Welke meststof: volgens de fabrikant geschikt voor vloeibare minerale meststoffen met een pH van 3 tot 10 en een alcoholgehalte onder 4%.',
          'Een vlakke ondergrond zonder scherpe stenen.',
          'Bereikbaarheid voor het vullen en legen.',
          'Check welke regels voor uw bedrijf gelden bij uw gemeente of omgevingsdienst.'
        ],
        after: ['Meer uitleg leest u in [extra mestopslag: regels en tips](/kennisbank/mest-en-uan-flexibel-opslaan/).']
      }
    ]
  },
  'mobiele-watertanks': {
    sections: [
      {
        h: 'Alle tanks voor water op locatie vergelijken',
        p: ['Moet het water op één plek blijven, of heeft u meer nodig dan op een aanhanger past? Op de pagina [tijdelijke wateropslag en mobiele watervoorziening](/kennisbank/tijdelijke-wateropslag-op-de-bouwplaats/) vergelijkt u alle tanks: van 500 liter tot 300 m³, voor de bouwplaats, evenementen, landbouw en bluswater. Voor een zwembad leest u [zwembadwater tijdelijk opslaan](/kennisbank/zwembadwater-tijdelijk-opslaan/).']
      }
    ]
  },
  'brandstoftanks': {
    sections: [
      {
        h: 'Opvang onder de brandstoftank',
        p: [
          'De [flexibele brandstoftank Fuelbase XSD](/producten/flexibele-tanks/brandstoftanks/fuelbase-brandstoftank/) is er in 200, 500 en 900 liter. Op die pagina staan alle maten en specificaties.',
          'Volgens de fabrikant moet de Fuelbase XSD in een opvangbak staan die minimaal 110% van de tankinhoud kan opvangen: 220 liter voor de tank van 200 liter, 550 liter voor 500 liter en 990 liter voor 900 liter. De tank moet er ook ruim in passen. Wij stemmen de juiste [flexibele lekbak](/flexibele-lekbak/) met u af.',
          'Welke regels gelden voor diesel op een bouwplaats of bij een aggregaat, leest u in [Diesel tijdelijk opslaan op locatie](/kennisbank/brandstof-tijdelijk-opslaan-op-locatie/).'
        ]
      }
    ]
  },
  'wasmatten-voertuigen': {
    sections: [
      {
        h: 'Wasmat voor een vrachtwagen, bus of landbouwvoertuig',
        image: { src: IMG + 'wasmat-met-oprijstroken.jpg', alt: 'Wasmat met rode oprijstroken', caption: 'Standaardwasmat met oprijstroken. Voor grotere voertuigen maakt de fabrikant een wasmat op maat.' },
        p: [
          'De wasmatten van 6 × 3 m en 8 × 4 m zijn bedoeld voor auto\'s, bestelbussen en andere kleine voertuigen. Voor motoren is er de wasmat van 2,6 × 1,5 m.',
          'Wast u vrachtwagens, bussen, trekkers of andere landbouwvoertuigen? Dan laat u een [wasmat op maat](/producten/opvang-en-spill-containment/wasmatten-voertuigen/wasmat-op-maat/) maken. Geef de afmetingen van het grootste voertuig door; u ontvangt een offerte.'
        ]
      }
    ]
  },
  'maatwerk': {
    sections: [
      {
        h: 'Veelgevraagd maatwerk',
        image: { src: IMG + 'opvangbak-aggregaat.jpg', alt: 'Aggregaat in een flexibele lekbak in zwart EVA', caption: 'Een lekbak onder een aggregaat. Een afwijkende maat rond een machine is op aanvraag mogelijk.' },
        p: ['Voor deze producten is een uitvoering op maat mogelijk. Op de productpagina vindt u de gegevens en vraagt u direct een offerte aan.'],
        list: [
          '[Wasmat op maat](/producten/opvang-en-spill-containment/wasmatten-voertuigen/wasmat-op-maat/) voor vrachtwagens, bussen en landbouwvoertuigen',
          '[Dekzeil of hoes op maat](/producten/overige-oplossingen/dekzeilen-en-hoezen/dekzeil-op-maat/) voor machines, installaties en opslag',
          '[Flexibele lekbak](/flexibele-lekbak/) in een afwijkende maat, bijvoorbeeld rond een machine'
        ]
      }
    ]
  },
  'decontaminatiebaden-personen': {
    sections: [
      {
        h: 'Opbouw van het decontaminatiebad',
        p: ['Het bad heeft opblaasbare randen van 20 cm hoog. U vouwt het uit, blaast de randen op en het bad is klaar voor gebruik. Na de inzet laat u het leeglopen, vouwt u het op en neemt u het mee.'],
        image: { src: IMG + 'decontaminatiemat-personen-3.jpg', alt: 'Decontaminatiebad voor personen met opblaasbare randen, leeg', caption: 'Het decontaminatiebad, leeg en met opgeblazen randen.' }
      }
    ]
  },
  'afvalwatertanks': {
    sections: [
      {
        h: 'Afvalwater tijdelijk opslaan',
        p: ['De Waterbase W is een dichte, verplaatsbare tank voor afvalwater en vuil water. Hij heeft geen vaste verankering nodig en staat volgens de fabrikant in ongeveer 30 minuten. Alle tanks voor water op locatie vergelijkt u bij [tijdelijke wateropslag](/kennisbank/tijdelijke-wateropslag-op-de-bouwplaats/).'],
        image: { src: IMG + 'waterbase-w-3.jpg', alt: 'Gevulde flexibele tanks voor afvalwater naast elkaar op een terrein', caption: 'Meerdere gevulde Waterbase W-tanks naast elkaar.' }
      }
    ]
  },
  'geluidsabsorberende-matten': {
    sections: [
      {
        h: 'Zo bouwt u een geluidsscherm',
        p: ['De Exnoiser-matten bevestigt u aan bouwhekken, steigers of andere constructies. Zo bouwt u een tijdelijk geluidsscherm rond een bouwplaats, boorlocatie of installatie.'],
        image: { src: IMG + 'exnoiser-3.jpg', alt: 'Monteur hangt een Exnoiser-geluidsmat op aan een scherm', caption: 'Een Exnoiser-mat wordt opgehangen.' }
      }
    ]
  },
  'flexibele-opvangbakken': {
    // Direct onder de kop: de maten per aantal IBC's (de meest gezochte vraag), met links naar de productpagina's.
    top: {
      h: "Welke maat voor 1, 2, 3, 4, 6 of 10 IBC's?",
      p: ["Een IBC bevat meestal 1.000 liter. Volgens PGS 15 moet de opvang minimaal 110% van de grootste verpakking zijn: voor volle IBC's van 1.000 liter is dat 1.100 liter. Alle maten hieronder vangen meer op. Volgens de fabrikant blijft er ook met de IBC's in de bak minimaal 110% van de grootste IBC over. Hoe u rekent, leest u bij [PGS 15 en de 110%-regel](#pgs-15-en-de-110-regel)."],
      cta: true,
      table: {
        cls: 'kb-table--sizes',
        head: ["Aantal IBC's", 'Afmetingen (l × b × h)', 'Opvangcapaciteit', 'Starter (PVC)', 'Plus (EVA)'],
        rows: [
          ['1 IBC', '2,16 × 1,60 × 0,35 m', '1.149 liter', '[{prijs:opvangbak-starter-1-ibc}](/flexibele-lekbak/opvangbak-starter-1-ibc/)', '[{prijs:opvangbak-1-ibc}](/flexibele-lekbak/opvangbak-1-ibc/)'],
          ["2 IBC's", '2,50 × 2,16 × 0,35 m', '1.795 liter', '[{prijs:opvangbak-starter-2-ibc}](/flexibele-lekbak/opvangbak-starter-2-ibc/)', '[{prijs:opvangbak-2-ibc}](/flexibele-lekbak/opvangbak-2-ibc/)'],
          ["3 IBC's", '3,69 × 1,75 × 0,35 m', '2.147 liter', '[{prijs:opvangbak-starter-3-ibc}](/flexibele-lekbak/opvangbak-starter-3-ibc/)', '[{prijs:opvangbak-3-ibc}](/flexibele-lekbak/opvangbak-3-ibc/)'],
          ["4 IBC's (op een rij)", '5,20 × 1,40 × 0,35 m', '2.420 liter', '[{prijs:opvangbak-starter-4-ibc}](/flexibele-lekbak/opvangbak-starter-4-ibc/)', '[{prijs:opvangbak-4-ibc}](/flexibele-lekbak/opvangbak-4-ibc/)'],
          ["6 IBC's", '3,69 × 2,95 × 0,35 m', '3.619 liter', '[{prijs:opvangbak-starter-6-ibc}](/flexibele-lekbak/opvangbak-starter-6-ibc/)', '[{prijs:opvangbak-6-ibc}](/flexibele-lekbak/opvangbak-6-ibc/)'],
          ["10 IBC's", '5,95 × 2,95 × 0,35 m', '5.836 liter', '[{prijs:opvangbak-starter-10-ibc}](/flexibele-lekbak/opvangbak-starter-10-ibc/)', '[{prijs:opvangbak-10-ibc}](/flexibele-lekbak/opvangbak-10-ibc/)']
        ],
        note: 'Prijzen per stuk, {btw}, exclusief transport. Klik op een prijs om te bestellen.'
      },
      after: [
        '**Starter (PVC)** is voordelig en bedoeld voor kortdurend contact met bijvoorbeeld motorolie, antivries en accuzuur. **Plus (EVA)** is sterker, geschikt voor diesel (benzine: tot 6 maanden contact) en heeft 7 jaar fabrieksgarantie.',
        "Staan de IBC's buiten? Regenwater in de bak gaat af van de opvangcapaciteit. Kies dan een ruimere maat of zet de opslag onder een overkapping. Meer IBC's of een andere maat nodig? [Vraag een offerte aan](/offerte-aanvragen/) of [vraag maatwerk aan](/maatwerk-aanvragen/)."
      ]
    },
    sections: [
      {
        h: 'Hoe werkt een flexibele lekbak?',
        p: [
          'De bodem en de opstaande randen vormen samen één bak. Lekt er iets uit een IBC, een vat of een machine, dan blijft het binnen de randen. Daarna zuigt of pompt u de vloeistof op en voert u die af zoals voor die stof is voorgeschreven.',
          'Wij leveren de lekbakken in twee uitvoeringen. De **Plus** is gemaakt van polyesterweefsel met een EVA-coating van 1.365 g/m². Volgens de fabrikant is dat sterker en chemisch beter bestand dan het PVC-weefsel van 650 tot 900 g/m² dat vaak voor standaard lekbakken wordt gebruikt. De **Starter** is de voordelige uitvoering in PVC-weefsel van 900 g/m², bedoeld voor kortdurend contact met chemicaliën. Meer hierover leest u in [PVC of EVA lekbak: wat is het verschil?](/kennisbank/verschil-pvc-en-eva-lekbak/)'
        ],
        image: { src: IMG + 'opvangbak-leeg.jpg', alt: 'Lege flexibele opvangbak met opstaande randen', caption: 'Een lege opvangbak: de bodem en de opstaande randen vormen samen de bak.' }
      },
      {
        h: 'IBC lekbak kiezen in vijf vragen',
        steps: [
          { t: "Hoeveel IBC's staan er tegelijk?", d: "Tel wat er op het drukste moment staat, niet het gemiddelde. Denk ook aan volle IBC's die bij een levering tijdelijk worden neergezet." },
          { t: 'Welke vloeistof zit erin?', d: 'Pak het veiligheidsinformatieblad erbij. Het materiaal van de bak moet bestand zijn tegen de stof.' },
          { t: 'Hoeveel opvangcapaciteit is nodig?', d: 'Reken met de 110%-regel uit PGS 15. Hoe dat werkt, staat hieronder.' },
          { t: 'Binnen of buiten?', d: 'Buiten komt regenwater in de bak. Dat gaat af van de opvangcapaciteit.' },
          { t: 'Hoeveel ruimte is er?', d: 'Meet de vloer: lengte, breedte en de doorgang voor de palletwagen of heftruck. De maten van de IBC zelf staan in [IBC afmetingen](/kennisbank/ibc-afmetingen/).' }
        ]
      },
      {
        h: 'PGS 15 en de 110%-regel',
        p: [
          'Voor de opslag van vloeibare gevaarlijke stoffen in verpakking is **PGS 15** de richtlijn. Daarin staat dat de opvang minimaal **110% van de inhoud van de grootste verpakking** moet zijn. Is 10% van de totale inhoud meer, dan geldt die 10%. Lege, niet-gereinigde verpakkingen tellen niet mee. Bron: [IPLO, PGS 15 productopvang](https://iplo.nl/thema/externe-veiligheid/handleiding-publicatiereeks-gevaarlijke-stoffen/pgs-15-algemene-voorschriften/pgs-15-opslagvoorzieningen/pgs-15-productopvang-opslagvoorziening/).',
          "Voor volle IBC's van 1.000 liter ziet dat er zo uit:"
        ],
        table: {
          head: ["Aantal IBC's", 'Totale inhoud', '110% van de grootste', '10% van het totaal', 'Minimaal nodig'],
          rows: [
            ['1', '1.000 liter', '1.100 liter', '100 liter', '1.100 liter'],
            ['2', '2.000 liter', '1.100 liter', '200 liter', '1.100 liter'],
            ['4', '4.000 liter', '1.100 liter', '400 liter', '1.100 liter'],
            ['10', '10.000 liter', '1.100 liter', '1.000 liter', '1.100 liter'],
            ['12', '12.000 liter', '1.100 liter', '1.200 liter', '1.200 liter']
          ],
          note: "Pas vanaf twaalf volle IBC's in één opvangvoorziening wordt de 10%-regel bepalend."
        },
        after: [
          'Of een lekbak voor uw opslag verplicht is, hangt af van de stof, de hoeveelheid en de manier van opslaan. In [Wanneer is een lekbak verplicht?](/kennisbank/wanneer-is-een-lekbak-verplicht/) staat het per situatie, met de officiële bronnen.',
          'Meer rekenvoorbeelden, ook met vaten, vindt u in [Opvangcapaciteit berekenen](/kennisbank/hoe-kies-je-de-juiste-opvangcapaciteit/).'
        ],
        callout: { t: 'Let op', d: 'Dit rekenvoorbeeld gaat uit van een bak zonder regenwater. Het bevoegd gezag bepaalt welke eisen voor uw opslag gelden.' }
      },
      {
        h: 'Flexibel of staal: wat past bij uw situatie?',
        p: ['Een stalen lekbak is een prima oplossing voor een vaste plek. Een flexibele bak is sterker in situaties waar het om snelheid, ruimte of verplaatsen gaat.'],
        table: {
          head: ['Situatie', 'Meestal de beste keuze', 'Waarom'],
          rows: [
            ['Tijdelijke opslag of wisselende werkplek', 'Flexibel', 'Snel geplaatst en daarna weer opgeruimd'],
            ['Weinig ruimte of een afwijkende maat', 'Flexibel', 'Op maat te maken, ook rond een machine'],
            ['Onder een aggregaat, pomp of voertuig', 'Flexibel', 'Er zijn uitvoeringen voor aggregaten, tankwagens en vrachtwagens'],
            ['Vaste opslag waar dagelijks een heftruck in en uit rijdt', 'Vaak staal', 'Beter bestand tegen dagelijks stoten en schuren'],
            ['Opslag in een brandwerende kast of ruimte', 'Volgens de eisen van die opslag', 'Bespreek dit met uw adviseur of het bevoegd gezag']
          ]
        }
      },
      {
        h: 'Is de lekbak bestand tegen mijn vloeistof?',
        p: ['Dat verschilt per stof en per uitvoering. Voor de Plus (EVA) heeft de fabrikant een bestendigheidstabel waarin per vloeistof staat hoe het materiaal zich houdt bij twee jaar contact: A (goed), B (matig) of C (niet geschikt). De meeste oliën en veel chemicaliën scoren goed, maar niet alles. Zoutzuur 32% bijvoorbeeld staat op C. De Starter (PVC) is bedoeld voor kortdurend contact en is volgens de fabrikant niet geschikt voor onder meer benzine en diesel.', 'Voor brandbare vloeistoffen: volgens de fabrikant is de Plus (EVA) geschikt voor ATEX-zone 2 (categorie 3G), ook voor stoffen uit subgroep IIA, IIB en IIC. Welke eisen voor uw opslag gelden, bepaalt het bevoegd gezag.'],
        callout: { t: 'Tip', d: 'Houd het veiligheidsinformatieblad (VIB) van de stof bij de hand. Daarin staat precies welke stof het is. Stuur het mee met uw aanvraag, dan controleren wij de bestendigheid voor u.' }
      },
      {
        h: 'Gebruik en controle',
        list: [
          'Leg de bak op een vlakke ondergrond zonder scherpe stenen of uitsteeksels.',
          'Zet IBC’s en vaten voorzichtig neer en schuif ze niet over de bodem.',
          'Houd kranen en aftappunten boven de bak.',
          'Zet stoffen die met elkaar kunnen reageren niet in dezelfde bak. Het veiligheidsinformatieblad zegt welke stoffen u apart moet houden.',
          'Controleer de bak regelmatig op schade en verwijder gelekte vloeistof direct.',
          'Staat de bak buiten, kijk dan na een regenbui of er water in staat.'
        ]
      }
    ]
  }
};
