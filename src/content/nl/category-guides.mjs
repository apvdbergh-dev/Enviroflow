// Uitleg onder de producten op een categoriepagina, per categorie-id.
// Zelfde opbouw als de secties van een kennisbankartikel: { h, p[], image, list[], table, callout }, plus extra veelgestelde vragen.
// De Engelse versie staat in src/content/en/category-guides.mjs. Alleen vaststaande feiten: regels met de officiële bron, productgegevens volgens de fabrikant.

const IMG = '/assets/img/producten/';

export default {
  'brandstoftanks': {
    sections: [
      {
        h: 'Opvang onder de brandstoftank',
        p: [
          'Volgens de fabrikant moet de Fuelbase XSD in een opvangbak staan die minimaal 110% van de tankinhoud kan opvangen: 220 liter voor de tank van 200 liter, 550 liter voor 500 liter en 990 liter voor 900 liter. De tank moet er ook ruim in passen. Wij stemmen de juiste [flexibele lekbak](/flexibele-lekbak/) met u af.',
          'Welke regels gelden voor diesel op een bouwplaats of bij een aggregaat, leest u in [Diesel tijdelijk opslaan op locatie](/kennisbank/brandstof-tijdelijk-opslaan-op-locatie/).'
        ]
      }
    ]
  },
  'flexibele-opvangbakken': {
    // Direct onder de kop: de maten per aantal IBC's (de meest gezochte vraag), met links naar de productpagina's.
    top: {
      h: "Welke maat voor 1, 2, 4 of 10 IBC's?",
      p: ["Een IBC bevat meestal 1.000 liter. Volgens PGS 15 moet de opvang minimaal 110% van de grootste verpakking zijn: voor volle IBC's van 1.000 liter is dat 1.100 liter. Alle maten hieronder vangen meer op. Volgens de fabrikant blijft er ook met de IBC's in de bak minimaal 110% van de grootste IBC over."],
      table: {
        cls: 'kb-table--sizes',
        head: ["Aantal IBC's", 'Afmetingen (l × b × h)', 'Opvangcapaciteit', 'Starter (PVC)', 'Plus (EVA)'],
        rows: [
          ['1 IBC', '2,16 × 1,60 × 0,35 m', '1.149 liter', '[{prijs:opvangbak-starter-1-ibc}](/flexibele-lekbak/opvangbak-starter-1-ibc/)', '[{prijs:opvangbak-1-ibc}](/flexibele-lekbak/opvangbak-1-ibc/)'],
          ["2 IBC's", '2,50 × 2,16 × 0,35 m', '1.795 liter', '[{prijs:opvangbak-starter-2-ibc}](/flexibele-lekbak/opvangbak-starter-2-ibc/)', '[{prijs:opvangbak-2-ibc}](/flexibele-lekbak/opvangbak-2-ibc/)'],
          ["4 IBC's (op een rij)", '5,20 × 1,40 × 0,35 m', '2.420 liter', '[{prijs:opvangbak-starter-4-ibc}](/flexibele-lekbak/opvangbak-starter-4-ibc/)', '[{prijs:opvangbak-4-ibc}](/flexibele-lekbak/opvangbak-4-ibc/)'],
          ["10 IBC's", '5,95 × 2,95 × 0,35 m', '5.836 liter', '[{prijs:opvangbak-starter-10-ibc}](/flexibele-lekbak/opvangbak-starter-10-ibc/)', '[{prijs:opvangbak-10-ibc}](/flexibele-lekbak/opvangbak-10-ibc/)']
        ],
        note: 'Prijzen per stuk, {btw}, exclusief transport. Klik op een prijs om te bestellen.'
      },
      after: [
        '**Starter (PVC)** is voordelig en bedoeld voor kortdurend contact met bijvoorbeeld motorolie, antivries en accuzuur. **Plus (EVA)** is sterker, ook geschikt voor diesel en benzine, en heeft 7 jaar fabrieksgarantie.',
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
          { t: 'Hoeveel opvangcapaciteit is nodig?', d: 'Reken met de 110%-regel uit PGS 15. Het rekenvoorbeeld staat hieronder.' },
          { t: 'Binnen of buiten?', d: 'Buiten komt regenwater in de bak. Dat gaat af van de opvangcapaciteit.' },
          { t: 'Hoeveel ruimte is er?', d: 'Meet de vloer: lengte, breedte en de doorgang voor de palletwagen of heftruck. De maten van de IBC zelf staan in [IBC afmetingen](/kennisbank/ibc-afmetingen/).' }
        ]
      },
      {
        h: "Rekenvoorbeeld: hoeveel opvang heeft u nodig voor uw IBC's?",
        p: ["Volgens PGS 15 moet de opvang minimaal 110% zijn van de inhoud van de grootste verpakking. Is 10% van de totale inhoud meer, dan geldt die 10%. Voor volle IBC's van 1.000 liter ziet dat er zo uit:"],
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
        after: ['Meer voorbeelden, ook met vaten, vindt u in [Opvangcapaciteit berekenen](/kennisbank/hoe-kies-je-de-juiste-opvangcapaciteit/).'],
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
        p: ['Dat verschilt per stof en per uitvoering. Voor de Plus (EVA) heeft de fabrikant een bestendigheidstabel waarin per vloeistof staat hoe het materiaal zich houdt bij twee jaar contact: A (goed), B (matig) of C (niet geschikt). De meeste oliën en veel chemicaliën scoren goed, maar niet alles. Zoutzuur 32% bijvoorbeeld staat op C. De Starter (PVC) is bedoeld voor kortdurend contact en is volgens de fabrikant niet geschikt voor onder meer benzine en diesel.'],
        callout: { t: 'Tip', d: 'Houd het veiligheidsinformatieblad (VIB) van de stof bij de hand. Daarin staat precies welke stof het is. Stuur het mee met uw aanvraag, dan controleren wij de bestendigheid voor u.' }
      },
      {
        h: 'Wat zeggen de regels?',
        p: [
          'Voor de opslag van vloeibare gevaarlijke stoffen in verpakking is **PGS 15** de richtlijn. Daarin staat dat de opvang minimaal **110% van de inhoud van de grootste verpakking** moet zijn. Is 10% van de totale inhoud meer, dan geldt die 10%. Lege, niet-gereinigde verpakkingen tellen niet mee. Bron: [IPLO, PGS 15 productopvang](https://iplo.nl/thema/externe-veiligheid/handleiding-publicatiereeks-gevaarlijke-stoffen/pgs-15-algemene-voorschriften/pgs-15-opslagvoorzieningen/pgs-15-productopvang-opslagvoorziening/).',
          'Of een lekbak voor uw opslag verplicht is, hangt af van de stof, de hoeveelheid en de manier van opslaan. In [Wanneer is een lekbak verplicht?](/kennisbank/wanneer-is-een-lekbak-verplicht/) staat het per situatie, met de officiële bronnen. Rekenvoorbeelden vindt u in [Opvangcapaciteit berekenen](/kennisbank/hoe-kies-je-de-juiste-opvangcapaciteit/).'
        ]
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
    ],
    faq: [
      { q: 'Hoe heet een flexibele lekbak nog meer?', a: 'Een flexibele lekbak wordt ook opvouwbare lekbak, mobiele lekbak of flexibele opvangbak genoemd. In het Engels heet hij spill containment berm.' },
      { q: 'Hoe lang gaat een flexibele lekbak mee?', a: 'Op de Plus-uitvoering in EVA geeft de fabrikant 7 jaar garantie. Hoe lang een lekbak in de praktijk meegaat, hangt af van het gebruik, de vloeistof en of hij binnen of buiten staat.' },
      { q: 'Hoeveel liter moet een IBC lekbak kunnen opvangen?', a: 'Voor één volle IBC van 1.000 liter minimaal 1.100 liter (110% van de grootste verpakking, volgens PGS 15). De lekbak voor 1 IBC vangt 1.149 liter op.' },
      { q: "Mag ik meerdere IBC's in één lekbak zetten?", a: "Ja, als de bak groot genoeg is: minimaal 110% van de grootste IBC, of 10% van de totale inhoud als dat meer is. Voor 2 tot 11 volle IBC's van 1.000 liter is dat 1.100 liter." },
      { q: "Kan ik IBC's met verschillende stoffen in één bak zetten?", a: 'Alleen als de stoffen niet met elkaar reageren. Kijk in het veiligheidsinformatieblad of vraag het ons.' },
      { q: 'Kan een flexibele lekbak buiten staan?', a: 'Ja. Het EVA-weefsel van de Plus-uitvoering blijft volgens de fabrikant bruikbaar van −40 °C tot +70 °C. Houd er rekening mee dat regenwater de beschikbare opvangcapaciteit verkleint.' },
      { q: 'Is een flexibele lekbak geschikt voor brandbare vloeistoffen?', a: 'Volgens de fabrikant is de Plus-uitvoering in EVA geschikt voor ATEX-zone 2 (categorie 3G), ook voor stoffen uit subgroep IIA, IIB en IIC. De Starter in PVC is niet geschikt voor benzine en diesel. Welke eisen voor uw opslag gelden, bepaalt het bevoegd gezag.' }
    ]
  }
};
