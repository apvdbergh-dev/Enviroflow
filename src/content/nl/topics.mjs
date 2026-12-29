// Lekbakken per toepassing: eigen pagina's onder /flexibele-lekbak/. Maten en prijzen komen uit de productgegevens (ids in `products`).
// Zelfde opbouw van secties als een kennisbankartikel. Alleen vaststaande feiten: productgegevens volgens de fabrikant, regels met bron.
const IMG = '/assets/img/producten/';
export default [
  {
    id: 'vaten', slug: 'voor-vaten', tile: 'Lekbak voor vaten', tileText: '1, 2 of 4 vaten van 200 liter', scene: 'opvangbak-4-vaten',
    seoTitle: 'Lekbak voor vaten van 200 liter, 1 t/m 4 vaten | EnviroFlow',
    seoDescription: 'Flexibele lekbak voor 1, 2 of 4 vaten van 200 liter, in PVC of EVA. Bekijk maten, opvangcapaciteit en prijzen en bestel online.',
    h1: 'Lekbak voor vaten van 200 liter',
    image: { src: IMG + 'opvangbak-4-vaten.jpg', alt: 'Vier vaten in een lage flexibele lekbak van zwart EVA met oranje banden' },
    intro: [
      'Een lekbak voor vaten vangt olie of chemicaliën op als een vat lekt of omvalt bij het tappen. Onze flexibele lekbakken voor 1, 2 of 4 vaten vangen 226 tot 412 liter op en kosten vanaf {prijs:opvangbak-starter-1-vat} excl. btw.',
      'De bak is van doek, dus licht en opvouwbaar. U zet hem neer waar het vat staat en ruimt hem weer op als u hem niet nodig heeft.'
    ],
    products: ['opvangbak-1-vat', 'opvangbak-2-vaten', 'opvangbak-4-vaten', 'opvangbak-starter-1-vat', 'opvangbak-starter-2-vaten', 'opvangbak-starter-4-vaten', 'opvangbak-efb-mini'],
    sizesTitle: 'Lekbakken voor vaten: maten en prijzen',
    sections: [
      {
        h: 'Hoeveel liter opvang heeft een vat nodig?',
        p: ['Voor verpakte gevaarlijke vloeistoffen vraagt PGS 15 een opvang van minimaal 110% van de grootste verpakking, of 10% van de totale inhoud als dat meer is. Voor een vol vat van 200 liter is dat 220 liter. Zo werkt dat bij meer vaten:'],
        table: {
          head: ['Aantal volle vaten', 'Totale inhoud', '110% van het grootste vat', '10% van het totaal', 'Minimaal nodig'],
          rows: [['1', '200 liter', '220 liter', '20 liter', '220 liter'], ['2', '400 liter', '220 liter', '40 liter', '220 liter'], ['4', '800 liter', '220 liter', '80 liter', '220 liter'], ['12', '2.400 liter', '220 liter', '240 liter', '240 liter']],
          note: 'Pas vanaf twaalf volle vaten van 200 liter bepaalt de 10%-regel hoeveel opvang nodig is.'
        },
        after: ['Alle maten op deze pagina vangen meer op dan 220 liter. Een andere combinatie van vaten of cans? Reken het uit met [lekbak berekenen](/lekbak-berekenen/). De regel en de officiële bron staan bij [flexibele lekbak: PGS 15 en de 110%-regel](/flexibele-lekbak/#pgs-15-en-de-110-regel).']
      },
      {
        h: 'Welke lekbak kiest u voor uw vaten?',
        list: [
          '**1 vat:** de compacte bak van 1,05 × 0,65 m past naast een werkbank of machine.',
          '**2 vaten:** 1,90 × 0,65 m, met de vaten naast elkaar. Handig langs een wand.',
          '**4 vaten op een rij:** 2,90 × 1,07 m met een rand van maar 14 cm hoog. Door de lage rand tilt u een vat minder hoog.',
          '**Meer vaten, of vaten naast een IBC:** kies een van de grotere maten bij [flexibele lekbakken](/flexibele-lekbak/), of geef door wat er staat. Wij rekenen de maat voor u uit.',
          "**Jerrycans en flessen:** daarvoor is er de lage [EFB Mini](/flexibele-lekbak/opvangbak-efb-mini/)."
        ]
      },
      {
        h: 'PVC of EVA voor olie en chemicaliën?',
        p: ['De **Starter** van PVC is voordelig en bedoeld voor kortdurend contact, bijvoorbeeld met motorolie, antivries en accuzuur. Zitten er diesel of andere brandstoffen in de vaten, of blijft de bak lang staan? Kies dan de **Plus** van EVA. Die is sterker, tegen meer stoffen bestand en heeft 7 jaar garantie op materiaal- en productiefouten. Lees meer over het [verschil tussen PVC en EVA](/kennisbank/verschil-pvc-en-eva-lekbak/).'],
        callout: { t: 'Tip', d: 'Heeft u het veiligheidsinformatieblad van de vloeistof? Stuur het mee, dan controleren wij of het materiaal ertegen kan.' }
      },
      {
        h: 'Zo gebruikt u de lekbak bij het tappen',
        image: { src: IMG + 'opvangbak-vat-detail.jpg', alt: 'Detail van een vat in een flexibele lekbak', caption: 'Gelekte vloeistof blijft in de bak.' },
        list: ['Leg de bak op een vlakke vloer zonder scherpe uitsteeksels.', 'Zet het vat rustig neer en schuif het niet over de bodem.', 'Houd de kraan en de maatbeker boven de bak.', 'Zet stoffen die met elkaar kunnen reageren niet in dezelfde bak.', 'Zuig gelekte vloeistof meteen op. De bak is bedoeld voor lekkage, niet voor opslag.']
      }
    ],
    faq: [
      { q: 'Hoe groot moet een lekbak voor een vat van 200 liter zijn?', a: 'De opvang moet volgens PGS 15 minimaal 220 liter zijn: 110% van 200 liter. De lekbak voor 1 vat vangt 226 liter op en is 1,05 × 0,65 × 0,35 m.' },
      { q: 'Wat kost een lekbak voor een vat?', a: 'Een lekbak voor 1 vat kost {prijs:opvangbak-starter-1-vat} excl. btw in PVC en {prijs:opvangbak-1-vat} excl. btw in EVA. Voor 4 vaten betaalt u {prijs:opvangbak-starter-4-vaten} in PVC of {prijs:opvangbak-4-vaten} in EVA.' },
      { q: 'Kan ik een lekbak voor vaten opvouwen?', a: 'Ja. Leeg en schoon vouwt u de bak op en legt u hem op een stelling. Bij een stalen of kunststof lekbak kan dat niet.' },
      { q: 'Mogen verschillende vaten samen in één lekbak?', a: 'Alleen als de stoffen niet met elkaar kunnen reageren. In het veiligheidsinformatieblad staat welke stoffen u apart moet houden.' }
    ]
  },
  {
    id: 'voertuigen', slug: 'voor-voertuigen', tile: 'Lekbak voor voertuigen', tileText: 'Inrijdbaar, tot 18,40 meter lang', scene: 'opvangbak-voertuigen-tankwagen',
    seoTitle: 'Inrijdbare lekbak voor tankwagen en vrachtwagen | EnviroFlow',
    seoDescription: 'Inrijdbare flexibele lekbak voor tankwagen, vrachtwagen en materieel. Tot 18,40 m lang en 22.575 liter opvang. Bekijk maten en prijzen.',
    h1: 'Inrijdbare lekbak voor voertuigen',
    image: { src: IMG + 'opvangbak-lang-leeg.jpg', alt: 'Lange, lege flexibele lekbak voor voertuigen' },
    intro: [
      'Een inrijdbare lekbak vangt brandstof, olie of lading op die uit een voertuig lekt. U legt de rand plat, rijdt het voertuig erin en zet de rand weer op. De bakken zijn 9,50 tot 18,40 meter lang en vangen 11.655 tot 22.575 liter op.',
      'U gebruikt ze bij het laden en lossen van een tankwagen, bij onderhoud, of als een voertuig met een lekkage veilig moet blijven staan.'
    ],
    products: ['opvangbak-voertuigen-tankwagen', 'opvangbak-voertuigen-lange-tankwagen', 'opvangbak-voertuigen-vrachtwagen', 'opvangbak-starter-voertuigen-tankwagen', 'opvangbak-starter-voertuigen-lange-tankwagen', 'opvangbak-starter-voertuigen-vrachtwagen'],
    sizesTitle: 'Inrijdbare lekbakken: maten en prijzen',
    sections: [
      {
        h: 'Hoe rijdt een voertuig in de lekbak?',
        steps: [
          { t: 'Uitrollen', d: 'Leg de bak op een vlakke ondergrond zonder scherpe stenen.' },
          { t: 'Rand plat leggen', d: 'Haal de steunen aan de inrijzijde weg, zodat de wand plat op de grond ligt.' },
          { t: 'Rustig inrijden', d: 'Rijd recht en stapvoets de bak in. Stuur niet terwijl het voertuig stilstaat.' },
          { t: 'Rand opzetten', d: 'Zet de wand weer omhoog en schuif de steunen terug. Nu is de bak rondom dicht.' }
        ],
        after: ['Volgens de fabrikant kan een vrachtwagen over de bodem rijden als de wand plat ligt. Schade bij het in- en uitrijden valt niet onder de garantie, dus rijd voorzichtig.']
      },
      {
        h: 'Welke lengte heeft u nodig?',
        p: ['Meet het voertuig van bumper tot bumper en tel er aan beide kanten ruimte bij op om erlangs te lopen. Alle maten zijn 3,69 m breed.'],
        table: {
          head: ['Lekbak', 'Lengte × breedte', 'Bedoeld voor', 'Opvang'],
          rows: [
            ['[Tankwagen](/flexibele-lekbak/opvangbak-voertuigen-tankwagen/)', '9,50 × 3,69 m', 'Tankwagen', '11.655 liter'],
            ['[Lange tankwagen](/flexibele-lekbak/opvangbak-voertuigen-lange-tankwagen/)', '15,20 × 3,69 m', 'Lange tankwagen', '18.649 liter'],
            ['[Vrachtwagen](/flexibele-lekbak/opvangbak-voertuigen-vrachtwagen/)', '18,40 × 3,69 m', 'Vrachtwagen met oplegger', '22.575 liter']
          ]
        },
        after: ['Een andere maat nodig, bijvoorbeeld voor een heftruck, een bestelbus of een shovel? [Vraag een lekbak op maat aan](/maatwerk-aanvragen/).']
      },
      {
        h: 'Lekbak of wasmat?',
        p: ['Een inrijdbare lekbak heeft een rand van 35 cm en is gemaakt om een grote lekkage op te vangen. Wilt u een auto, motor of bestelbus wassen en het waswater opvangen? Dan is een [wasmat voor voertuigen](/producten/opvang-en-spill-containment/wasmatten-voertuigen/) met lage randen handiger. Voor het reinigen van voertuigen na een inzet zijn er [decontaminatiematten](/producten/opvang-en-spill-containment/decontaminatiematten-voertuigen/).']
      },
      {
        h: 'Welk materiaal bij brandstof?',
        p: ['Kan er diesel of benzine vrijkomen, kies dan de **Plus** van EVA. De **Starter** van PVC is volgens de fabrikant niet geschikt voor onder meer benzine en diesel. Haal gelekte brandstof zo snel mogelijk weg, uiterlijk binnen 72 uur. De bak is niet bedoeld voor opslag. Voor brandbare vloeistoffen geeft de fabrikant aan dat de Plus geschikt is voor ATEX-zone 2. Welke eisen op uw terrein gelden, bepaalt het bevoegd gezag.', 'Of een opvangvoorziening verplicht is, hangt af van de stof en de activiteit. U leest het in [Wanneer is een lekbak verplicht?](/kennisbank/wanneer-is-een-lekbak-verplicht/).']
      }
    ],
    faq: [
      { q: 'Kan een vrachtwagen over een flexibele lekbak rijden?', a: 'Ja, volgens de fabrikant wel. Haal de steunen weg en leg de wand plat, dan kan het voertuig over de bodem rijden. Vervang een bak met een snee of scheur altijd.' },
      { q: 'Hoe groot is een lekbak voor een vrachtwagen?', a: 'De grootste standaardmaat is 18,40 × 3,69 × 0,35 m en vangt 22.575 liter op. Voor een tankwagen is er een bak van 9,50 m en voor een lange tankwagen een van 15,20 m.' },
      { q: 'Wat kost een inrijdbare lekbak?', a: 'Een lekbak voor een tankwagen kost {prijs:opvangbak-starter-voertuigen-tankwagen} excl. btw in PVC en {prijs:opvangbak-voertuigen-tankwagen} excl. btw in EVA. De prijzen van de andere maten staan in de tabel op deze pagina.' },
      { q: 'Wat doe ik met regenwater in de bak?', a: 'Regenwater gaat af van de opvangcapaciteit. Controleer het water op olie of brandstof en voer het af zoals dat voor uw locatie is toegestaan. Haal de bak leeg voordat u hem weer gebruikt.' }
    ]
  },
  {
    id: 'aggregaten', slug: 'voor-aggregaten', tile: 'Lekbak voor aggregaten', tileText: 'Ook voor pompen en machines', scene: 'opvangbak-aggregaat',
    seoTitle: 'Lekbak voor aggregaat, pomp of machine | EnviroFlow',
    seoDescription: 'Flexibele lekbak voor onder een aggregaat, pomp of machine. Vangt diesel, olie en koelvloeistof op. Twee standaardmaten, ook op maat.',
    h1: 'Lekbak voor aggregaten, pompen en machines',
    image: { src: IMG + 'opvangbak-aggregaat.jpg', alt: 'Blauw aggregaat in een flexibele lekbak van zwart EVA met oranje banden' },
    intro: [
      'In een aggregaat zitten diesel, motorolie en koelvloeistof. Een lekbak eronder houdt een lekkage of gemorste brandstof van de grond. Er zijn twee standaardmaten, met 1.451 en 3.458 liter opvang, vanaf {prijs:opvangbak-starter-aggregaat} excl. btw.',
      'De bak is opvouwbaar, dus u neemt hem met het aggregaat mee naar het volgende project. Hij past ook onder een pomp, koelmachine of ander materieel.'
    ],
    products: ['opvangbak-aggregaat', 'opvangbak-aggregaat-groot', 'opvangbak-starter-aggregaat', 'opvangbak-starter-aggregaat-groot'],
    sizesTitle: 'Lekbakken voor aggregaten: maten en prijzen',
    sections: [
      {
        h: 'Zo kiest u de juiste maat',
        steps: [
          { t: 'Meet het onderstel', d: 'Neem de lengte en breedte van het frame, met uitstekende delen zoals een tankdop of slangaansluiting.' },
          { t: 'Tel ruimte erbij', d: 'Houd rondom ruimte over, zodat ook druppels naast de machine in de bak vallen en u er nog bij kunt.' },
          { t: 'Bekijk de tankinhoud', d: 'Zoek op hoeveel diesel, olie en koelvloeistof erin gaat. De bak moet meer kunnen opvangen dan de grootste tank bevat.' },
          { t: 'Controleer de doorgang', d: 'Is er plek voor de kraan of heftruck die het aggregaat neerzet?' }
        ]
      },
      {
        h: 'Diesel? Kies dan EVA',
        p: ['De meeste aggregaten draaien op diesel. De **Plus** van EVA is daar geschikt voor. De **Starter** van PVC is volgens de fabrikant niet geschikt voor diesel en benzine; die gebruikt u onder machines waar alleen kort contact met bijvoorbeeld motorolie of koelvloeistof mogelijk is. Het hele overzicht staat in [PVC of EVA lekbak](/kennisbank/verschil-pvc-en-eva-lekbak/).'],
        callout: { t: 'Let op de warmte', d: 'Het EVA-doek kan volgens de fabrikant tegen −40 °C tot +70 °C. Houd de uitlaat en andere hete delen uit de buurt van de wand.' }
      },
      {
        h: 'Een aggregaat op de bouwplaats',
        p: ['Op een bouwplaats of evenement staat een aggregaat vaak op onverharde grond. Een lekkage trekt dan direct de bodem in. Met een lekbak blijft de vloeistof op één plek en kunt u die opzuigen.', 'Slaat u ook brandstof op? Lees dan [diesel tijdelijk opslaan op locatie](/kennisbank/brandstof-tijdelijk-opslaan-op-locatie/) en bekijk de [brandstoftanks](/producten/flexibele-tanks/brandstoftanks/). Tegen geluidsoverlast zijn er [geluidsabsorberende matten](/producten/overige-oplossingen/geluidsabsorberende-matten/).']
      },
      {
        h: 'Buiten gebruiken',
        list: ['Kijk na een regenbui of er water in de bak staat. Dat gaat af van de opvangcapaciteit.', 'Pomp water met een oliefilm niet zomaar weg, maar voer het af zoals dat voor uw locatie is toegestaan.', 'Leg de bak op een vlakke ondergrond zonder scherpe stenen.', 'Controleer het doek en de naden bij elke verplaatsing.']
      }
    ],
    faq: [
      { q: 'Welke lekbak past onder mijn aggregaat?', a: 'Er zijn twee standaardmaten: 2,91 × 1,50 m met 1.451 liter opvang en 5,20 × 2,00 m met 3.458 liter opvang. Meet het onderstel en houd rondom ruimte over. Past uw aggregaat er niet in, dan is maatwerk mogelijk.' },
      { q: 'Is een lekbak onder een aggregaat verplicht?', a: 'Dat hangt af van de locatie, de stof en de hoeveelheid. In het artikel "Wanneer is een lekbak verplicht?" staan de regels per situatie, met de officiële bronnen. Bij twijfel beslist het bevoegd gezag.' },
      { q: 'Is de lekbak bestand tegen diesel?', a: 'De Plus van EVA is geschikt voor diesel. De Starter van PVC is dat volgens de fabrikant niet.' },
      { q: 'Kan de lekbak op maat worden gemaakt?', a: 'Ja, een afwijkende maat rond een machine is op aanvraag mogelijk. Geef de lengte, breedte en gewenste randhoogte door.' }
    ]
  }
];
