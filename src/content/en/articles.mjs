// Knowledge base articles (English). Same slugs and structure as src/content/nl/articles.mjs.
// Dutch rules (PGS, Bal) keep their Dutch names; the sources are Dutch-language official pages.

const IMG = '/assets/img/producten/';
const SRC = {
  pgs15: { label: 'IPLO – PGS 15: containment in a storage facility (in Dutch)', url: 'https://iplo.nl/thema/externe-veiligheid/handleiding-publicatiereeks-gevaarlijke-stoffen/pgs-15-algemene-voorschriften/pgs-15-opslagvoorzieningen/pgs-15-productopvang-opslagvoorziening/' },
  pgs: { label: 'Dutch Hazardous Substances Publication Series (official PGS website, in Dutch)', url: 'https://publicatiereeksgevaarlijkestoffen.nl/' },
  pgs30: { label: 'PGS 30:2021 – Liquid fuels, above-ground tank installations (in Dutch)', url: 'https://publicatiereeksgevaarlijkestoffen.nl/publicaties/online/pgs-30/2021/1-1-april-2026' },
  diesel: { label: 'IPLO – Soil rules: storing diesel in an above-ground tank (in Dutch)', url: 'https://iplo.nl/regelgeving/regels-voor-activiteiten/opslaan-diesel-oxiderende-bijtende-aquatoxische/regels-bodem/' },
  mestBodem: { label: 'IPLO – Soil rules: storing liquid manure in a manure basin, section 4.86 Bal (in Dutch)', url: 'https://iplo.nl/regelgeving/regels-voor-activiteiten/opslaan-drijfmest-digestaat-dunne-fractie/regels-bodem/' },
  mestRegels: { label: 'IPLO – Storing manure: which rules apply when (in Dutch)', url: 'https://iplo.nl/thema/toepassing-regels-praktijk/veehouderijen/opslaan-mest-wanneer-welke-regels-gelden/' },
  rvo: { label: 'RVO – When to spread manure 2026 (table, in Dutch)', url: 'https://www.rvo.nl/sites/default/files/2026-02/Tabel-1-Wanneer-mest-uitrijden-2026.pdf' },
  lekbak: { label: 'IPLO – Spill tray (lekbak): definition and requirements, section 5.4.2 Bal (in Dutch)', url: 'https://iplo.nl/regelgeving/regels-voor-activiteiten/bodemmodules/bodembeschermende-voorzieningen/lekbak/' },
  voorzieningen: { label: 'IPLO – Soil-protection provisions (in Dutch)', url: 'https://iplo.nl/regelgeving/regels-voor-activiteiten/bodemmodules/bodembeschermende-voorzieningen/' },
  ondergrenzen: { label: 'IPLO – Storing packaged hazardous substances, section 3.2.9 Bal (in Dutch)', url: 'https://iplo.nl/regelgeving/regels-voor-activiteiten/milieubelastende-activiteiten-hoofdstuk-3-bal/activiteiten/opslaan-gevaarlijke/' },
  ondergrenzenNieuws: { label: 'IPLO – Thresholds for packaged hazardous substances, articles 3.27 and 4.1012 Bal (in Dutch)', url: 'https://iplo.nl/thema/externe-veiligheid/nieuws-externe-veiligheid/ondergrenzen-verpakte-gevaarlijke-stoffen/' },
  werkvoorraad: { label: 'IPLO – PGS 15: storing hazardous and CMR substances, working stock (in Dutch)', url: 'https://iplo.nl/thema/externe-veiligheid/publicatiereeks-gevaarlijke-stoffen-pgs/handleiding-publicatiereeks-gevaarlijke-stoffen/pgs-15-algemene-voorschriften/pgs-15-opslaan-gevaarlijke-cmr-stoffen/' },
  goederen: { label: 'IPLO – Soil rules: storing goods, section 4.104 Bal (in Dutch)', url: 'https://iplo.nl/regelgeving/regels-voor-activiteiten/opslaan-goederen/regels-bodem/' },
  opslagtank: { label: 'IPLO – What falls under storage tank for liquids, section 3.2.8 Bal (in Dutch)', url: 'https://iplo.nl/regelgeving/regels-voor-activiteiten/milieubelastende-activiteiten-hoofdstuk-3-bal/activiteiten/opslagtank/' },
  tankcontainer: { label: 'IPLO – Soil rules: tank container or packaging used as a storage tank, section 4.95 Bal (in Dutch)', url: 'https://iplo.nl/regelgeving/regels-voor-activiteiten/opslaan-bijtende-aquatoxische-vloeistoffen/regels-bodem/' },
  ibcRegels: { label: 'IPLO – Intermediate bulk container (IBC): packaging or storage tank (in Dutch)', url: 'https://iplo.nl/thema/bodem/bodembescherming/regels-bodem/intermediate-bulkcontainer-ibc-verpakking/' },
  adblue: { label: 'IPLO – Rules for dispensing and storing urea (AdBlue) (in Dutch)', url: 'https://iplo.nl/regelgeving/regels-voor-activiteiten/regels-tanken-opslaan-ureum-adblue/' },
  zorgplicht: { label: 'IPLO – Duty of care for soil (in Dutch)', url: 'https://iplo.nl/thema/bodem/bodembescherming/zorgplicht-bodemverontreiniging/' },
  pgs15Verpakking: { label: 'IPLO – PGS 15: packaging and labelling (in Dutch)', url: 'https://iplo.nl/thema/externe-veiligheid/publicatiereeks-gevaarlijke-stoffen-pgs/handleiding-publicatiereeks-gevaarlijke-stoffen/pgs-15-algemene-voorschriften/pgs-15-verpakking-etikettering/' },
  schuetz: { label: 'Schütz – datasheet ECOBULK MX 1000 with steel pallet (March 2026, in German)', url: 'https://www.schuetz-packaging.net/downloads/datenblaetter-ibc/datenblatt-ecobulk-mx-1000-mit-3-kufen-stahlpalette/datasheet-schuetz-ecobulk-mx-3-skid-steel-pallet-de.pdf' },
  werit: { label: 'Werit – datasheet IBC TOPline (in German)', url: 'https://www.werit.eu/sites/default/files/2026-03/datenblatt_topline_de.pdf' }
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
  capaciteit: '/kennisbank/hoe-kies-je-de-juiste-opvangcapaciteit/',
  ibc: '/flexibele-lekbak/',
  verplicht: '/kennisbank/wanneer-is-een-lekbak-verplicht/',
  ibcMaten: '/kennisbank/ibc-afmetingen/',
  brandstofArtikel: '/kennisbank/brandstof-tijdelijk-opslaan-op-locatie/',
  wateropslag: '/kennisbank/tijdelijke-wateropslag-op-de-bouwplaats/',
  zwembad: '/kennisbank/zwembadwater-tijdelijk-opslaan/',
  fuelbase: '/producten/flexibele-tanks/brandstoftanks/fuelbase-brandstoftank/'
};
const UPDATED = '2026-10-17';

export default [
  {
    slug: 'wanneer-is-een-lekbak-verplicht',
    kicker: 'Rules and calculation',
    title: 'When is a spill tray mandatory? The Dutch rules per situation',
    seoTitle: 'When is a spill tray mandatory? Dutch rules explained | EnviroFlow',
    description: 'When is a spill tray mandatory in the Netherlands? The rules for hazardous substances, oil, diesel, IBCs and AdBlue per situation, with the official sources.',
    updated: '2026-11-13',
    image: { src: IMG + 'opvangbak-2-ibc.jpg', alt: 'Two IBCs in a flexible spill tray' },
    intro: 'Whether a spill tray is mandatory depends on what you store, how much and in what way. For packaged liquid hazardous substances, for an above-ground diesel tank and for an IBC used as a storage tank, the Dutch rules prescribe containment. For AdBlue they do not. Below you can read what applies in each situation, always with the official source.',
    takeaways: [
      'For **packaged liquid hazardous substances**, product containment is mandatory as soon as PGS 15 applies (provision 3.6.1).',
      'An **above-ground diesel tank** of more than 250 litres stands above or in a spill tray, or is double-walled with leak detection.',
      'An **IBC used as a storage tank** stands above or in a spill tray that holds its full contents.',
      'For **AdBlue**, the Bal sets no storage rules. The duty of care does apply.',
      'A spill tray holds at least **110% of the largest container**, and at least 10% of the total.'
    ],
    sections: [
      {
        h: 'The short answer per situation',
        p: ['A spill tray is mandatory if you store packaged liquid hazardous substances and PGS 15 applies, if you store diesel in an above-ground tank of more than 250 litres (unless it is double-walled with leak detection), and if an IBC or tank container is used as a storage tank. For oils and greases in opened packaging, a spill tray is also prescribed. For AdBlue it is not.'],
        table: {
          head: ['What do you store?', 'Spill tray mandatory?', 'Where is it stated?'],
          rows: [
            ['Packaged liquid hazardous substances (drums, jerrycans, IBCs), above the threshold', 'Yes: product containment', 'PGS 15, provision 3.6.1 (via section 4.98 Bal)'],
            ['Working stock of hazardous substances of more than 50 litres', 'Yes: spill tray or equivalent provision', 'PGS 15'],
            ['Oils and greases in opened packaging', 'Yes: a spill tray above a continuous floor', 'Article 4.1063a Bal'],
            ['Oils and greases in sealed packaging', 'No: an element floor is sufficient', 'Article 4.1063a Bal'],
            ['Above-ground diesel tank of more than 250 litres', 'Yes, or a double-walled tank with leak detection', 'Section 4.94 Bal'],
            ['IBC or tank container used as a storage tank (more than 250 litres)', 'Yes: the spill tray holds the full contents', 'Section 4.95 Bal'],
            ['AdBlue (urea)', 'Not prescribed; the duty of care applies', 'Article 2.11 Bal']
          ],
          note: 'These are the national rules from the Dutch Environmental Activities Decree (Besluit activiteiten leefomgeving, Bal) and PGS 15, as at November 2026. Which section applies to your business depends on your activities. An environmental permit or the municipal environment plan may set stricter requirements.'
        },
        callout: { t: 'Not legal advice', d: 'This article summarises the rules. The official texts and the competent authority (usually the municipality or the environmental agency) are decisive. The sources are listed at the bottom.' }
      },
      {
        h: 'What is a spill tray according to the law?',
        p: ['The Bal describes a spill tray (lekbak) as **a soil-protection provision with raised edges**. A spill tray may not be connected to the foul sewer. Besides the spill tray, the Bal distinguishes three types of floor:'],
        list: [
          '**Liquid-tight floor (vloeistofdichte bodemvoorziening):** a floor or paving that has been assessed and approved by an inspection body.',
          '**Continuous floor (aaneengesloten bodemvoorziening):** a floor or paving that temporarily retains substances and whose joints have been sealed.',
          '**Element floor (elementenbodemvoorziening):** a floor or paving that temporarily retains substances, but whose joints have not been sealed.'
        ],
        after: ['For each activity, the Bal prescribes which provision is required as a minimum. Sometimes that is only a floor, sometimes a spill tray, sometimes both.']
      },
      {
        h: 'Packaged hazardous substances: PGS 15',
        p: ['Do you store hazardous substances in packaging, such as drums, jerrycans or IBCs? Then this falls under the Bal as soon as you exceed one of these thresholds:'],
        list: [
          '**1 kg** of substances of ADR class 5.2, 6.1 (packing group I), 6.2 (category I1 or I2) or 8 (packing group I)',
          '**25 kg** of liquid substances of ADR class 3, packing group I or II (flammable liquids)',
          '**25 litres** of toxic or corrosive gases of ADR class 2',
          '**125 litres** of flammable gases of ADR class 2 in gas cylinders',
          '**1,000 kg** of packaged hazardous substances in total'
        ],
        after: [
          'If you exceed one of these thresholds, the storage of **all** packaged hazardous substances must comply with PGS 15 (article 4.1012 Bal). Working stock does not count as storage.',
          'For liquid hazardous substances, PGS 15 prescribes **product containment** (provision 3.6.1): in the event of a leak, the liquid must not flow out of the storage facility. You may arrange this containment for the whole storage facility, or with spill trays per rack, pallet or container. Product containment is not required for solid hazardous substances.'
        ],
        callout: { t: 'Working stock of more than 50 litres', d: 'If a working stock of more than 50 litres stands outside the storage facility, the packaging belongs above a liquid-tight spill tray or an equivalent provision. An exception is possible if the floor of the workspace is at least liquid-retaining. For flammable liquids (ADR class 3), a spill tray or equivalent provision remains required.' }
      },
      {
        h: 'Oil and greases in drums, jerrycans or IBCs',
        p: [
          'Oils and greases that are not a flammable liquid of ADR class 3 do not fall under the rules for hazardous substances. They are covered by the soil rules for storing goods (section 4.104 Bal). That section applies to businesses for which the Bal designates it; this depends on your business activity.',
          'The main rule is in article 4.1063a: packaged oils, greases and brine stand above a **continuous floor and a spill tray**. Double protection, in other words. There are two exceptions:'
        ],
        list: [
          'If the oil is in **sealed packaging**, an element floor is sufficient. A jerrycan with a closed cap is an example.',
          'For **lubricating greases**, an element floor is always sufficient, even if the packaging has been opened.'
        ],
        after: ['In short: a sealed drum in stock may stand on a paved floor. If the packaging has been opened, the main rule applies and a spill tray belongs underneath.']
      },
      {
        h: 'Diesel tank: spill tray or double-walled',
        p: [
          'An above-ground storage tank of more than 250 litres containing diesel falls under the Bal (section 3.2.8). For the soil, section 4.94 applies: the tank stands **above or in a spill tray**, or is **double-walled with a leak detection system** in the wall.',
          'The connection point of the fill pipe belongs above a liquid-tight floor, or above or in a fill-point spill container. If that container is mounted on the tank, a capacity of 5 litres is sufficient. If it stands separately, at least 65 litres is required.',
          'The same section applies to above-ground tanks containing oxidising, corrosive or aquatoxic liquids, oils, greases or brine.',
          `Read more about refuelling on site in [Storing diesel temporarily on the construction site or at a generator](${L.brandstofArtikel}).`
        ]
      },
      {
        h: 'IBC: packaging or storage tank?',
        p: ['According to the Bal, an IBC is always packaging. It can also be a storage tank. That is the case if the IBC **stands in a fixed place and is filled or emptied by a tanker**. An IBC that you swap full for empty is not a storage tank. The difference determines which rules apply:'],
        table: {
          head: ['', 'IBC as packaging', 'IBC as storage tank'],
          rows: [
            ['When', 'You swap the IBC: full in, empty out', 'The IBC stays in place and is filled or emptied by a tanker'],
            ['Which rules', 'Hazardous substances: section 4.98 Bal and PGS 15. Oils and greases: section 4.104 Bal', 'Section 4.95 Bal, for a capacity of more than 250 litres'],
            ['Containment', 'At least 110% of the largest container, or 10% of the total if that is more', 'Above or in a spill tray that holds the full contents'],
            ['Inspection of the IBC', 'According to the ADR transport rules', 'ADR chapter 6.5 is prescribed, with inspections every 2.5 and 5 years']
          ]
        },
        after: [
          'Section 4.95 applies to diesel, oxidising, corrosive or aquatoxic liquids, oils, greases and brine. After moving the IBC, you check it and the connected pipes for damage.',
          `The sizes and weight of an IBC are in [IBC dimensions: sizes, capacity and weight](${L.ibcMaten}).`
        ]
      },
      {
        h: 'AdBlue: no spill tray prescribed',
        p: [
          'The Bal sets **no rules for the storage of urea (AdBlue)**. A spill tray under an IBC or tank with AdBlue is therefore not prescribed.',
          'The specific duty of care from article 2.11 of the Bal does apply: you prevent, as far as possible, the storage from having adverse effects on the surroundings. If you have an environmental permit, the competent authority may include its own requirements in it.',
          'If you dispense AdBlue in the same place as fuel, rules do apply to that (sections 4.39, 4.40, 4.42 and 4.43 Bal).'
        ]
      },
      {
        h: 'Generator, pump or machine',
        p: [
          'If there is a separate diesel tank of more than 250 litres next to the generator, the tank rules above apply: a spill tray, or a double-walled tank with leak detection. If an IBC with diesel is used as a storage tank, section 4.95 applies: a spill tray that holds the full contents.',
          'For the generator, pump or machine itself, the **duty of care** applies in any case: anyone carrying out an activity takes measures to prevent soil contamination, as far as reasonably possible. You clean up spilled liquid. A spill tray under the equipment catches leaking oil or fuel before it reaches the soil.',
          'Working on a construction site or on a client’s premises? Then also check the permit and the client’s rules. They may prescribe a spill tray.'
        ]
      },
      {
        h: 'Which requirements must a spill tray meet?',
        p: ['The requirements are in section 5.4.2 of the Bal:'],
        list: [
          'The spill tray holds **at least 110%** of the contents of the largest container or storage tank.',
          'In addition, it holds **at least 10%** of the contents of all stored substances together.',
          'The spill tray is **resistant to the substances** stored in or above it.',
          '**No substances and no water** remain standing in the spill tray.',
          'The spill tray is **not connected to the foul sewer**.'
        ],
        after: [
          `Worked examples are in [Calculating containment capacity: the 110% rule explained](${L.capaciteit}).`,
          'Check the spill tray regularly so that it does not fill up. For soil-protection provisions you keep a logbook of checks, maintenance and repairs. This may be digital.'
        ]
      },
      {
        h: 'Outdoors: what do you do with rainwater?',
        p: ['A spill tray may stand outdoors, but no water may remain in it. Rainwater reduces the containment capacity. You may not discharge the water from the spill tray: you dispose of it as waste. You can also prevent rain from entering the spill tray, for example with a roof.']
      },
      {
        h: 'Which spill tray suits your storage?',
        p: [
          `A [flexible spill tray](${L.opvang}) is available in standard sizes for 1, 2, 4 or 10 IBCs, [for drums](/flexibele-lekbak/voor-vaten/), [for a generator](/flexibele-lekbak/voor-aggregaten/) and [for vehicles](/flexibele-lekbak/voor-voertuigen/). The spill tray for one IBC has a containment capacity of 1,149 litres. According to the manufacturer, with the IBC in place at least 110% of the contents of the IBC remains available.`,
          `If you store diesel, petrol or aggressive chemicals, choose a spill tray in EVA. The tray is for leaks only: remove leaked liquid within 72 hours. The difference is explained in [PVC or EVA spill berm: what is the difference?](/kennisbank/verschil-pvc-en-eva-lekbak/) Which size you need for 1, 2, 4 or 10 IBCs is shown with the [spill trays for IBCs](${L.ibc}).`
        ]
      }
    ],
    faq: [
      { q: 'From how many litres is a spill tray mandatory?', a: 'There is no single threshold. For flammable liquids (ADR class 3, packing group I or II) the rules apply from 25 kg, and for all packaged hazardous substances together from 1,000 kg. For working stock the threshold is 50 litres, and for a storage tank or an IBC used as a storage tank it is 250 litres.' },
      { q: 'Is a spill tray under an IBC mandatory?', a: 'That depends on the contents and the use. If it contains a liquid hazardous substance and PGS 15 applies, product containment is mandatory. If the IBC is used as a storage tank, for diesel or oil for example, it stands above or in a spill tray that holds the full contents. No spill tray is prescribed for AdBlue.' },
      { q: 'Is a spill tray mandatory for AdBlue?', a: 'No. The Bal sets no rules for the storage of urea (AdBlue). The duty of care from article 2.11 of the Bal does apply, and an environmental permit may contain its own requirements.' },
      { q: 'Is a spill tray under a diesel tank mandatory?', a: 'An above-ground diesel tank of more than 250 litres stands above or in a spill tray, or is double-walled with a leak detection system in the wall. This is stated in section 4.94 of the Bal.' },
      { q: 'How large must a spill tray be?', a: 'At least 110% of the contents of the largest container or tank, and at least 10% of everything stored in total. If an IBC or tank container is used as a storage tank, the spill tray must be able to hold the full contents.' },
      { q: 'May a spill tray be connected to the sewer?', a: 'No. According to the Bal, a spill tray is not connected to the foul sewer. You dispose of leaked liquid and rainwater from the spill tray as waste.' },
      { q: 'May a spill tray stand outdoors?', a: 'Yes, but no water may remain in it. Dispose of rainwater from the spill tray as waste, or prevent rain from entering, for example with a roof.' },
      { q: 'Is a flexible spill tray also allowed?', a: 'The Bal describes a spill tray as a soil-protection provision with raised edges that must be resistant to the stored substances. So check the resistance for each substance. For storage under PGS 15 or a permit, additional requirements may apply. If in doubt, consult the competent authority.' }
    ],
    categories: ['flexibele-opvangbakken'],
    products: ['opvangbak-1-ibc', 'opvangbak-2-ibc', 'opvangbak-aggregaat'],
    sources: [SRC.lekbak, SRC.voorzieningen, SRC.ondergrenzen, SRC.ondergrenzenNieuws, SRC.pgs15, SRC.werkvoorraad, SRC.goederen, SRC.opslagtank, SRC.diesel, SRC.tankcontainer, SRC.ibcRegels, SRC.adblue, SRC.zorgplicht]
  },

  {
    slug: 'ibc-afmetingen',
    kicker: 'Containment',
    title: 'IBC dimensions: sizes, capacity and weight of an IBC container',
    seoTitle: 'IBC dimensions 1000 litres: table, weight and spill tray',
    description: 'Sizes of 300 to 1000-litre IBCs in one table, with a dimension drawing and the weight empty and full. Plus: which spill tray you need for 1, 2, 4 or 10 IBCs.',
    published: '2026-11-13',
    updated: '2026-12-05',
    drawing: { src: '/assets/img/kennisbank/ibc-dimensions-1000-litres.svg', png: '/assets/img/kennisbank/ibc-dimensions-1000-litres.png', width: 900, height: 640, alt: 'Dimension drawing of a 1,000-litre IBC: length 120 cm, width 100 cm, height approximately 116 cm, including pallet and cage', caption: 'Dimensions according to the Schütz and Werit datasheets.' },
    picker: {
      title: 'Which spill tray fits under your IBCs?',
      items: [['1 IBC', 'opvangbak-1-ibc', 'opvangbak-starter-1-ibc'], ['2 IBCs', 'opvangbak-2-ibc', 'opvangbak-starter-2-ibc'], ['4 IBCs', 'opvangbak-4-ibc', 'opvangbak-starter-4-ibc'], ['10 IBCs', 'opvangbak-10-ibc', 'opvangbak-starter-10-ibc']],
      text: `If PGS 15 applies, a spill tray must hold at least 110% of the largest container: 1,100 litres for one full 1,000-litre IBC. [How to calculate the containment capacity](${L.capaciteit}).`
    },
    download: { file: 'ibc-dimensions-table.pdf', label: 'Download the table (PDF)', below: 'IBC dimensions in one table', tables: ['IBC dimensions in one table', 'What are the dimensions of a 1,000-litre IBC?', 'Dimensions of a 300, 600 and 800-litre IBC'], title: 'IBC dimensions: sizes and empty weight', intro: 'Sizes of IBC containers from 300 to 1,000 litres, including pallet and cage. Source: Schütz and Werit datasheets.', footer: 'EnviroFlow · www.enviroflow.nl/en/kennisbank/ibc-afmetingen/ · flexible spill trays for IBCs: www.enviroflow.nl/en/flexibele-lekbak/' },
    image: { src: IMG + 'opvangbak-1-ibc.jpg', alt: '1,000-litre IBC container in a flexible spill tray' },
    intro: 'A standard 1,000-litre IBC container is 120 cm long, 100 cm wide and about 116 cm high. Empty, it weighs 57 to 63 kilos. Below are the sizes and weights per capacity and per pallet, taken directly from manufacturers’ datasheets. You can also read how heavy a full IBC is, whether you may stack them and which spill tray fits underneath.',
    takeaways: [
      'A **1,000-litre** IBC measures 120 × 100 × 116 cm (length × width × height).',
      'Empty, it weighs **57 to 63 kg**, depending on the pallet. Filled with water, just over **1,050 kg**.',
      'There are also IBCs of **300, 600 and 800 litres**. The 600-litre ones have the footprint of a Euro pallet: 120 × 80 cm.',
      'Whether you may **stack** them depends on the manufacturer and on the weight of the contents.',
      `Under one full IBC, at least 1,100 litres of containment is required if PGS 15 applies. View the [spill trays for IBCs](${L.ibc}).`
    ],
    sections: [
      {
        h: 'IBC dimensions in one table',
        table: {
          head: ['Capacity', 'Length × width × height', 'Empty weight'],
          rows: [
            ['1,000 litres', '120 × 100 × 113.5 to 116.4 cm', '57 to 63 kg'],
            ['800 litres', '120 × 100 × 100 cm, or 120 × 80 × 117.8 cm (Euro pallet size)', 'approx. 51 to 54 kg'],
            ['600 litres', '120 × 80 × 100.3 to 101.3 cm', 'approx. 46 to 50 kg'],
            ['300 litres', '60 × 80 × 100 cm', 'approx. 23 kg']
          ],
          note: 'Including pallet and cage. Source: datasheets from Schütz and Werit. The details per manufacturer and pallet are below.'
        }
      },
      {
        h: 'Spill tray for your IBCs',
        p: ['A 1,000-litre IBC has a footprint of 1.20 × 1.00 m. If PGS 15 applies, the containment is at least 110% of the largest container: 1,100 litres for one full IBC. These are the standard sizes of our flexible spill trays for IBCs. Click a price to order:'],
        table: {
          cls: 'kb-table--sizes',
          head: ['Number of IBCs', 'Spill tray dimensions (l × w × h)', 'Containment capacity', 'Starter (PVC)', 'Plus (EVA)'],
          rows: [
            ['[Spill tray for 1 IBC](/flexibele-lekbak/opvangbak-1-ibc/)', '2.16 × 1.60 × 0.35 m', '1,149 litres', '[{prijs:opvangbak-starter-1-ibc}](/flexibele-lekbak/opvangbak-starter-1-ibc/)', '[{prijs:opvangbak-1-ibc}](/flexibele-lekbak/opvangbak-1-ibc/)'],
            ['[Spill tray for 2 IBCs](/flexibele-lekbak/opvangbak-2-ibc/)', '2.50 × 2.16 × 0.35 m', '1,795 litres', '[{prijs:opvangbak-starter-2-ibc}](/flexibele-lekbak/opvangbak-starter-2-ibc/)', '[{prijs:opvangbak-2-ibc}](/flexibele-lekbak/opvangbak-2-ibc/)'],
            ['[Spill tray for 3 IBCs](/flexibele-lekbak/opvangbak-3-ibc/)', '3.69 × 1.75 × 0.35 m', '2,147 litres', '[{prijs:opvangbak-starter-3-ibc}](/flexibele-lekbak/opvangbak-starter-3-ibc/)', '[{prijs:opvangbak-3-ibc}](/flexibele-lekbak/opvangbak-3-ibc/)'],
            ['[Spill tray for 4 IBCs](/flexibele-lekbak/opvangbak-4-ibc/)', '5.20 × 1.40 × 0.35 m', '2,420 litres', '[{prijs:opvangbak-starter-4-ibc}](/flexibele-lekbak/opvangbak-starter-4-ibc/)', '[{prijs:opvangbak-4-ibc}](/flexibele-lekbak/opvangbak-4-ibc/)'],
            ['[Spill tray for 6 IBCs](/flexibele-lekbak/opvangbak-6-ibc/)', '3.69 × 2.95 × 0.35 m', '3,619 litres', '[{prijs:opvangbak-starter-6-ibc}](/flexibele-lekbak/opvangbak-starter-6-ibc/)', '[{prijs:opvangbak-6-ibc}](/flexibele-lekbak/opvangbak-6-ibc/)'],
            ['[Spill tray for 10 IBCs](/flexibele-lekbak/opvangbak-10-ibc/)', '5.95 × 2.95 × 0.35 m', '5,836 litres', '[{prijs:opvangbak-starter-10-ibc}](/flexibele-lekbak/opvangbak-starter-10-ibc/)', '[{prijs:opvangbak-10-ibc}](/flexibele-lekbak/opvangbak-10-ibc/)']
          ],
          note: 'Prices per unit, excluding VAT and transport. The EVA version (Plus) is stronger and suitable for catching diesel and petrol leaks.'
        },
        after: [`The worked example (110% rule) and help with choosing are on the page [spill tray for IBCs](${L.ibc}).`]
      },
      {
        h: 'What are the dimensions of a 1,000-litre IBC?',
        p: ['The most widely used IBC has a capacity of 1,000 litres and a footprint of 120 × 100 cm. The height differs by a few centimetres per manufacturer and per type of pallet:'],
        table: {
          head: ['Manufacturer and version', 'Length × width × height', 'Empty weight'],
          rows: [
            ['Schütz ECOBULK MX 1000, steel pallet', '1,200 × 1,000 × 1,160 mm', '59 kg'],
            ['Werit TOPline (1,000 litres), wooden pallet', '1,200 × 1,000 × 1,164 mm', 'approx. 63 kg'],
            ['Werit TOPline (1,000 litres), plastic pallet', '1,200 × 1,000 × 1,163 mm', 'approx. 57 kg'],
            ['Werit TOPline (1,000 litres), combination pallet', '1,200 × 1,000 × 1,135 mm', 'approx. 59 kg']
          ],
          note: 'Source: datasheets from Schütz (March 2026) and Werit. The sizes include pallet and cage. If space is tight, check the datasheet of your own IBC.'
        }
      },
      {
        h: 'Dimensions of a 300, 600 and 800-litre IBC',
        p: ['Smaller IBCs come with different footprints. These are the sizes from the Werit datasheet (TOPline):'],
        table: {
          head: ['Capacity', 'Pallet', 'Length × width × height', 'Empty weight'],
          rows: [
            ['300 litres', 'Plastic', '600 × 800 × 1,000 mm', 'approx. 23 kg'],
            ['600 litres', 'Wood', '1,200 × 800 × 1,003 mm', 'approx. 50 kg'],
            ['600 litres', 'Plastic', '1,200 × 800 × 1,013 mm', 'approx. 46 kg'],
            ['800 litres, Euro pallet size', 'Plastic', '1,200 × 800 × 1,178 mm', 'approx. 51 kg'],
            ['800 litres', 'Wood', '1,200 × 1,000 × 1,001 mm', 'approx. 54 kg'],
            ['800 litres', 'Plastic', '1,200 × 1,000 × 1,000 mm', 'approx. 53 kg']
          ],
          note: 'Source: Werit TOPline datasheet. Other manufacturers have their own sizes; check their datasheet.'
        }
      },
      {
        h: 'How heavy is an empty IBC?',
        p: ['An empty 1,000-litre IBC weighs 57 to 63 kg. The difference is in the pallet: it is heaviest with a wooden pallet and lightest with a plastic pallet. A 600-litre IBC weighs about 46 to 50 kg empty, and a 300-litre IBC about 23 kg.']
      },
      {
        h: 'How heavy is a full IBC?',
        p: ['The weight of a full IBC is the empty weight plus the weight of the contents. The contents weigh the number of litres times the density of the liquid. For a 1,000-litre IBC that weighs 59 kg empty:'],
        table: {
          head: ['Liquid', 'Density', 'Weight of 1,000 litres', 'Total with IBC'],
          rows: [
            ['Water', '1.00 kg per litre', '1,000 kg', '1,059 kg'],
            ['Diesel (EN 590)', '0.820 to 0.845 kg per litre at 15 °C', '820 to 845 kg', '879 to 904 kg'],
            ['AdBlue (ISO 22241)', '1.087 to 1.093 kg per litre at 20 °C', '1,087 to 1,093 kg', '1,146 to 1,152 kg']
          ],
          note: 'The density of diesel and AdBlue is laid down in the standards EN 590 and ISO 22241.'
        },
        after: ['Mind the **maximum density** for which the IBC is approved. For the UN versions from Schütz and Werit this is 1.9 kg per litre. So when choosing a forklift or rack, allow for just over 1,000 kg per full IBC.']
      },
      {
        h: 'Filling opening and outlet valve',
        p: ['The filling opening on top has a screw cap of 150 or 225 mm (DN 150 or DN 225). The outlet valve at the bottom is available in DN 50 and DN 80. These are the sizes stated by Schütz and Werit.']
      },
      {
        h: 'May you stack IBCs?',
        p: ['That differs per IBC. The manufacturer states how high you may stack, and that depends on the weight of the contents. For the ECOBULK MX 1000 with steel pallet, Schütz states the following:'],
        list: [
          '**In storage (stationary):** a maximum of 4 high.',
          '**In transport:** 2 high for a density up to 1.5 kg per litre. Above that, do not stack.'
        ],
        after: ['These values apply to this type only. For your own IBC, check the type plate and the datasheet.']
      },
      {
        h: 'How long may you use an IBC?',
        p: [
          'For hazardous substances, the ADR rules apply. For plastic IBCs and IBCs with a plastic inner receptacle, the permitted period of use is **5 years**, unless the competent authority decides otherwise. The ADR also has inspections every 2.5 and 5 years.',
          'If you only store water, the ADR rules do not apply.'
        ]
      },
      {
        h: 'Is an IBC packaging or a storage tank?',
        p: [`According to the Dutch rules, an IBC is always packaging. It also counts as a storage tank if it stands in a fixed place and is filled or emptied by a tanker. This matters for the rules and for the spill tray that belongs underneath. It is explained per situation in [When is a spill tray mandatory?](${L.verplicht})`]
      }
    ],
    faq: [
      { q: 'What are the dimensions of a 1000-litre IBC container?', a: 'A 1,000-litre IBC is 120 cm long, 100 cm wide and about 116 cm high, including pallet and cage. The height differs per manufacturer and pallet: from 113.5 to 116.4 cm in the datasheets from Schütz and Werit.' },
      { q: 'How heavy is an empty 1000-litre IBC?', a: 'About 57 to 63 kg, depending on the pallet. With a plastic pallet it weighs around 57 kg, with a steel or combination pallet 59 kg and with a wooden pallet about 63 kg.' },
      { q: 'How heavy is a full IBC with water?', a: 'Just over 1,050 kg: 1,000 kg of water plus 57 to 63 kg for the IBC itself.' },
      { q: 'Does an IBC fit on a Euro pallet?', a: 'An IBC has its own pallet. The standard 1,000-litre IBC has a footprint of 120 × 100 cm. 600-litre IBCs, and some 800-litre IBCs, have the footprint of a Euro pallet: 120 × 80 cm.' },
      { q: 'How many litres does an IBC hold?', a: 'The most widely used IBC has a capacity of 1,000 litres. There are also IBCs of 300, 600 and 800 litres.' },
      { q: 'What does IBC stand for?', a: 'IBC stands for Intermediate Bulk Container: packaging for liquids that is larger than a drum and smaller than a tank. For hazardous substances, an IBC must comply with chapter 6.5 of the ADR.' },
      { q: 'Which spill tray do I need for an IBC?', a: 'For one full 1,000-litre IBC, PGS 15 requires at least 1,100 litres of containment. Our flexible spill tray for 1 IBC measures 2.16 × 1.60 m and has a containment capacity of 1,149 litres.' }
    ],
    categories: ['flexibele-opvangbakken'],
    products: ['opvangbak-starter-1-ibc', 'opvangbak-1-ibc', 'opvangbak-2-ibc'],
    sources: [SRC.schuetz, SRC.werit, SRC.pgs15Verpakking, SRC.ibcRegels, SRC.pgs15]
  },

  {
    slug: 'verschil-pvc-en-eva-lekbak',
    kicker: 'Containment',
    title: 'PVC or EVA spill berm: what is the difference and which do you choose?',
    seoTitle: 'PVC or EVA spill berm: difference, price and resistance | EnviroFlow',
    description: 'What is the difference between a PVC and an EVA spill berm? Comparison of material, strength, chemical resistance, warranty and price, with advice per situation.',
    updated: '2026-12-29',
    image: { src: IMG + 'opvangbak-pvc-vs-eva.jpg', alt: 'Flexible spill berm in orange PVC (Starter) next to a black berm in EVA (Plus), each with one IBC' },
    intro: 'Flexible spill berms look almost the same from the outside, but the fabric makes a big difference. Most standard berms are made of PVC. An EVA berm is heavier, stronger and resistant to many more substances. Below you can read exactly what the difference is, what it costs and which one suits your situation.',
    takeaways: [
      '**PVC** (Starter, 900 g/m²) is economical and light, and intended for short-term contact with chemicals.',
      '**EVA** (Plus, 1,365 g/m²) is stronger, resistant to many more substances and has a 7-year warranty on material and manufacturing defects.',
      'According to the manufacturer, PVC is not suitable for **petrol, diesel, glycol and solvents**: choose EVA.',
      'Per size, the Starter is about 8 to 30% cheaper than the Plus.',
      `View all [flexible spill berms](${L.opvang}) in PVC and EVA, for drums, IBCs, generators and vehicles.`
    ],
    sections: [
      {
        h: 'The short answer',
        p: [
          'Choose **PVC** if you want an economical berm for liquids that PVC tolerates well, such as engine oil, antifreeze or battery acid, and the berm is not heavily loaded.',
          'Choose **EVA** if fuel or an aggressive substance could leak, if the berm will be used for a long time or intensively, or if you want a 7-year warranty on material and manufacturing defects.'
        ],
        callout: { t: 'Rule of thumb', d: 'Unsure about your liquid? Choose EVA, or send us the safety data sheet (SDS). We will check it for you.' }
      },
      {
        h: 'What are PVC and EVA?',
        p: [
          'Both berms are made of **polyester fabric with a coating**. The fabric provides the strength; the coating makes the berm liquid-tight and determines what it is resistant to.',
          '**PVC** (polyvinyl chloride) is the coating used for most standard spill berms. It is affordable, flexible and easy to weld.',
          '**EVA** (poly(ethylene-co-vinyl acetate)) is a coating that, according to the manufacturer, is chemically resistant to a wider range of substances than PVC. Combined with a heavier fabric of 1,365 g/m², the berm is also mechanically stronger.'
        ],
        image: { src: IMG + 'opvangbak-starter-2-ibc.jpg', alt: 'Starter berm in orange PVC with two IBCs', caption: 'The Starter in orange PVC (900 g/m²), here for two IBCs.' }
      },
      {
        h: 'PVC and EVA side by side',
        table: {
          head: ['', 'Starter (PVC)', 'Plus (EVA)'],
          rows: [
            ['Coating', 'PVC', 'EVA'],
            ['Fabric weight', '900 g/m²', '1,365 g/m²'],
            ['Colour', 'Orange', 'Black with orange stripes'],
            ['Intended for', 'Short-term contact with chemicals', 'Intensive use for catching leaks, broad chemical resistance'],
            ['Petrol and diesel', 'Not suitable', 'Suitable for catching leaks'],
            ['Temperature', 'Not stated by the manufacturer', '−40 °C to +70 °C'],
            ['Warranty on material and manufacturing defects', '24 months', '7 years'],
            ['Warranty on chemical resistance', 'None', '2 years, conditions apply'],
            ['Sizes and construction', 'Same as the Plus', 'Same as the Starter'],
            ['Price', 'More economical', 'Higher']
          ],
          note: 'Manufacturer’s data. Both versions are set up the same way: unfold, slide the brackets into the wall and you are done.'
        }
      },
      {
        h: 'What about the warranty?',
        p: ['The manufacturer’s warranty starts on the **date of delivery**, not on the date of purchase.'],
        list: [
          '**Plus (EVA), 7 years:** on material and manufacturing defects, including the seams.',
          '**Plus (EVA), 2 years:** on chemical resistance. This only applies to a single leak of no more than 72 hours, with a substance that EXFLO approved before the purchase. You keep a log of leaks.',
          '**Starter (PVC), 24 months:** on material and manufacturing defects. There is no warranty on chemical resistance.'
        ],
        after: ['Source: EXFLO warranty terms of 10 December 2026.'],
        callout: { t: 'A spill berm is not a tank', d: 'A spill berm is not meant for storage. Remove leaked liquid as soon as possible, within 72 hours at the latest, and then clean the berm.' }
      },
      {
        h: 'Which liquids are they resistant to?',
        p: ['This is the biggest difference. The manufacturer states for each substance how long the fabric can resist it. **Yes** means suitable, a period means the fabric can withstand it for that long, **No** means not suitable.', '**Please note: this is not a permitted storage time.** The table is only about the material. Always remove leaked liquid as soon as possible, within 72 hours at the latest.'],
        table: {
          head: ['Liquid', 'Starter (PVC)', 'Plus (EVA)'],
          rows: [
            ['Engine oil', 'Yes', 'Yes'],
            ['Antifreeze', 'Yes', 'Yes'],
            ['Battery acid', 'Yes', 'Yes'],
            ['Hydrochloric acid 10%', 'Yes', 'Yes'],
            ['Water-glycol solution', 'Yes', 'Yes'],
            ['Calcium chloride solution', 'Yes', 'Yes'],
            ['Ethanol (undenatured)', '3 days', 'Yes'],
            ['Paraffin oil', '3 days', '6 months'],
            ['Petrol', 'No', '6 months'],
            ['Diesel', 'No', 'Yes'],
            ['Glycol 100%', 'No', 'Yes'],
            ['Isopropanol 100%', 'No', 'Yes'],
            ['Oleic acid', 'No', 'Yes'],
            ['Hydrochloric acid 32%', 'No', '6 months']
          ],
          note: 'The periods are not a permitted storage time. Source: comparison table of the manufacturer (EXFLO). For the Plus version there is an extended resistance table with 53 substances: see the downloads with the spill berms.'
        }
      },
      {
        h: 'What does a PVC spill berm cost, and what does an EVA one cost?',
        p: ['The sizes are the same; only the fabric differs. This is how our prices compare (excl. VAT):'],
        table: {
          head: ['Version', 'Starter (PVC)', 'Plus (EVA)'],
          rows: [
            ['1 drum', '{prijs:opvangbak-starter-1-vat}', '{prijs:opvangbak-1-vat}'],
            ['2 drums', '{prijs:opvangbak-starter-2-vaten}', '{prijs:opvangbak-2-vaten}'],
            ['4 drums', '{prijs:opvangbak-starter-4-vaten}', '{prijs:opvangbak-4-vaten}'],
            ['1 IBC', '{prijs:opvangbak-starter-1-ibc}', '{prijs:opvangbak-1-ibc}'],
            ['2 IBCs', '{prijs:opvangbak-starter-2-ibc}', '{prijs:opvangbak-2-ibc}'],
            ['4 IBCs', '{prijs:opvangbak-starter-4-ibc}', '{prijs:opvangbak-4-ibc}'],
            ['10 IBCs', '{prijs:opvangbak-starter-10-ibc}', '{prijs:opvangbak-10-ibc}'],
            ['[Generator (3 × 1.5 m)](/flexibele-lekbak/voor-aggregaten/)', '{prijs:opvangbak-starter-aggregaat}', '{prijs:opvangbak-aggregaat}'],
            ['[Tanker truck](/flexibele-lekbak/voor-voertuigen/)', '{prijs:opvangbak-starter-voertuigen-tankwagen}', '{prijs:opvangbak-voertuigen-tankwagen}'],
            ['Truck', '{prijs:opvangbak-starter-voertuigen-vrachtwagen}', '{prijs:opvangbak-voertuigen-vrachtwagen}']
          ],
          note: 'Prices per unit, excluding VAT and transport. Current prices are always shown with the product in the webshop.'
        }
      },
      {
        h: 'Which one do you choose for your situation?',
        table: {
          head: ['Situation', 'Advice', 'Why'],
          rows: [
            ['Drums or IBCs with engine oil, antifreeze or battery acid', 'PVC or EVA', 'Both are suitable according to the manufacturer'],
            ['Diesel, petrol or other fuel', 'EVA', 'PVC is not suitable for this'],
            ['Solvents, glycol 100% or isopropanol', 'EVA', 'PVC is not suitable for this'],
            ['Short project or one-off use', 'PVC', 'Economical and light, if the liquid is suitable'],
            ['Fixed location under drums or IBCs', 'EVA', 'Stronger fabric and 7-year warranty on material and manufacturing defects'],
            ['Forklifts or vehicles drive in and out', 'EVA', 'Heavier fabric, better able to take the load'],
            ['Unknown or changing substances', 'EVA', 'Chemically resistant to a wider range']
          ]
        },
        image: { src: IMG + 'opvangbak-2-ibc.jpg', alt: 'Plus berm in EVA with two IBCs', caption: 'The Plus in EVA (1,365 g/m²), here for two IBCs.' }
      },
      {
        h: 'What do they have in common?',
        list: [
          'The same sizes and containment capacity per version.',
          'Set up in a few minutes without tools: unfold and slide the brackets into the wall.',
          'Fold up when empty and store compactly.',
          'Also suitable as temporary containment on site, for example under a generator.',
          'For liquid hazardous substances in packaging, the Dutch guideline PGS 15 requires at least 110% of the largest container. The standard sizes take this into account.'
        ]
      }
    ],
    faq: [
      { q: 'What is the difference between a PVC and an EVA spill berm?', a: 'The difference is the coating of the fabric. PVC (900 g/m²) is economical and light, and intended for short-term contact with chemicals. EVA (1,365 g/m²) is stronger, resistant to many more substances such as diesel and glycol, and has a 7-year warranty on material and manufacturing defects. For PVC this is 24 months.' },
      { q: 'Is a PVC spill berm suitable for diesel?', a: 'No. According to the manufacturer, the PVC version is not suitable for diesel and petrol. For fuels, choose a berm in EVA.' },
      { q: 'Is an EVA spill berm better than PVC?', a: 'For most business situations, yes: EVA is stronger, chemically resistant to a wider range and has a longer warranty on material and manufacturing defects. PVC is a good, more economical choice for liquids that PVC tolerates well, such as engine oil, antifreeze and battery acid.' },
      { q: 'How much cheaper is a PVC spill berm?', a: 'For the same size, the Starter in PVC is about 8 to 30% cheaper than the Plus in EVA. A berm for 1 IBC costs {prijs:opvangbak-starter-1-ibc} in PVC and {prijs:opvangbak-1-ibc} in EVA (excl. VAT).' },
      { q: 'Can I use a PVC spill berm outdoors?', a: 'You can, but the manufacturer does not state a temperature range for PVC. According to the manufacturer, EVA remains usable from −40 °C to +70 °C. If the berm stays outside all year, we recommend EVA.' }
    ],
    categories: ['flexibele-opvangbakken'],
    products: ['opvangbak-starter-1-ibc', 'opvangbak-1-ibc', 'opvangbak-starter-2-ibc'],
    sources: [{ label: 'EXFLO – Spill containment berms: STARTER and PLUS versions, prices and chemical resistance', url: 'https://exflo.eu/products/spill-containment-berm/' }, SRC.pgs15]
  },

  {
    slug: 'hoe-kies-je-de-juiste-opvangcapaciteit',
    kicker: 'Rules and calculation',
    title: 'Calculating containment capacity: the 110% rule explained',
    seoTitle: 'Calculating spill tray containment capacity (the 110% rule) | EnviroFlow',
    description: 'How many litres must a spill tray hold? The 110% and 10% rules from the Dutch PGS 15 guideline explained, with worked examples for IBCs and drums.',
    updated: UPDATED,
    image: { src: IMG + 'sfeer-ibc-hal.jpg', alt: 'Two IBCs in a flexible spill tray in a company hall' },
    intro: 'Containment capacity is the amount of liquid a spill tray can hold before it overflows. Too little means a leak still ends up on the floor or in the soil. For storing packaged liquid hazardous substances, the Dutch PGS 15 guideline gives a clear calculation rule. This is how it works.',
    takeaways: [
      'At least 110% of the volume of the largest container.',
      'Is 10% of the total volume more? Then that 10% applies.',
      'Empty, uncleaned packaging does not count.',
      'Under PGS 15, no containment is required for solid substances.'
    ],
    sections: [
      {
        h: 'The rule in short',
        p: ['PGS 15 (2021 version) states that the containment capacity must be at least 110% of the volume of the largest container in the storage. If 110% of the largest container is less than 10% of the total volume, you must use that 10%. The principle is simple: no liquid may flow out of the storage.']
      },
      {
        h: 'How to calculate it',
        steps: [
          { t: 'Take the largest container × 1.1', d: 'A 1,000-litre IBC gives 1,100 litres. A 200-litre drum gives 220 litres.' },
          { t: 'Take the total volume × 0.1', d: 'Add up all full containers and take 10% of that.' },
          { t: 'Choose the higher number', d: 'That is the minimum containment capacity you need.' }
        ]
      },
      {
        h: 'Worked examples',
        table: {
          head: ['What is stored?', '110% of the largest', '10% of the total', 'Minimum required'],
          rows: [
            ['1 drum of 200 litres', '220 litres', '20 litres', '220 litres'],
            ['4 drums of 200 litres', '220 litres', '80 litres', '220 litres'],
            ['6 IBCs of 1,000 litres and 8 drums of 200 litres', '1,100 litres', '760 litres', '1,100 litres'],
            ['40 drums of 200 litres', '220 litres', '800 litres', '800 litres'],
            ['12 IBCs of 1,000 litres', '1,100 litres', '1,200 litres', '1,200 litres']
          ],
          note: 'With a few large containers, the 110% rule usually decides. With many small containers, often the 10% rule.'
        }
      },
      {
        h: 'One large tray or several small ones?',
        p: [
          'Both are allowed. Under PGS 15 you can arrange containment for the whole storage at once, or with smaller spill trays per rack, pallet or container. Each tray must then be sufficient for what stands in it.',
          `Several small trays are handy when storage is spread out or changes often. One large tray keeps things simple for fixed storage. View the sizes and prices of the [spill trays for 1, 2, 4 or 10 IBCs](${L.ibc}).`
        ],
        image: { src: IMG + 'opvangbak-10-ibc.jpg', alt: 'Flexible spill tray for ten IBCs', caption: 'One tray for ten IBCs: 5,836 litres of containment capacity.' }
      },
      {
        h: 'Outdoors: allow for rainwater',
        p: ['The calculation assumes an empty tray. Outdoors, the tray fills up with rain and less room is left for a leak. So choose a larger tray, place the storage under a roof or check after every shower.']
      },
      {
        h: 'When does PGS 15 apply?',
        p: ['PGS 15 covers the storage of packaged hazardous substances. Whether the guideline applies to your storage depends on which substances you store and how much: the Bal sets thresholds for this. They are listed, with the rules per situation, in [When is a spill tray mandatory?](/kennisbank/wanneer-is-een-lekbak-verplicht/)'],
        callout: { t: 'We do the maths with you', d: 'Send us a list of what is stored: the number of containers, their volume and the substance. We will calculate how much containment you need and which tray fits.' }
      }
    ],
    faq: [
      { q: 'How much containment do I need for one IBC?', a: 'For one full 1,000-litre IBC, at least 1,100 litres.' },
      { q: 'Do empty IBCs and drums count?', a: 'Under PGS 15, empty, uncleaned packaging does not count towards the containment capacity.' },
      { q: 'Does the 110% rule also apply to solid substances?', a: 'No. Under PGS 15, containment is not required for the storage of solid hazardous substances.' },
      { q: 'Does this rule also apply to diesel in a tank?', a: `No. PGS 15 covers packaging. Different rules apply to diesel in an above-ground tank; see our article on storing diesel temporarily on site.` }
    ],
    categories: ['flexibele-opvangbakken'],
    products: ['opvangbak-1-vat', 'opvangbak-4-vaten', 'opvangbak-10-ibc'],
    sources: [SRC.pgs15, SRC.pgs]
  },

  {
    slug: 'flexibele-tank-of-stalen-tank',
    kicker: 'Tanks',
    title: 'Flexible tank or fixed tank: what suits your situation?',
    seoTitle: 'Flexible water tank or fixed tank? The differences compared | EnviroFlow',
    description: 'A flexible tank or a fixed steel tank for water, fuel or manure? Compare installation, space, moving and applications in one overview.',
    updated: UPDATED,
    image: { src: IMG + 'waterbase-f.jpg', alt: 'Flexible tank on a commercial site' },
    intro: 'If you need to store water, fuel or manure, you may first think of a steel tank or a concrete pit. A flexible tank is a pillow-shaped tank made of technical textile that takes the shape of its contents. Empty, it is compact, and installation is quick. Which of the two suits you better depends on your situation.',
    takeaways: [
      'A flexible tank needs no foundation or lifting work, only a level, clean surface.',
      'When empty, you can fold it and take it to the next location.',
      'A fixed tank suits little floor space and the same location for many years better.',
      'Flexible tanks are available from 200 litres to 300 m³, depending on the liquid.'
    ],
    sections: [
      {
        h: 'How does a flexible tank work?',
        p: ['A flexible tank lies flat on the ground and fills up like a pillow. It is made of multi-layer fabric with a coating that suits the liquid: PVC for water and manure, TPU for drinking water and fuel. Filling and emptying are done via fixed connections, such as Storz couplings.'],
        image: { src: IMG + 'waterbase-r.jpg', alt: 'Filled flexible buffer tank on a site', caption: 'A flexible tank takes the shape of its contents. All it needs is a level surface.' }
      },
      {
        h: 'The differences compared',
        table: {
          head: ['', 'Flexible tank', 'Fixed (steel) tank'],
          rows: [
            ['Installation', 'Rolled out on a level surface, for example a compacted sand bed', 'Foundation, transport and often a crane'],
            ['Space', 'Flat and wide: a lot of floor space, little height', 'Tall and compact: little floor space'],
            ['Height', 'Low profile; a 250 m³ buffer tank is at most 1.4 m high', 'Depends on the model, often several metres'],
            ['Moving', 'Can be folded when empty and taken along', 'Usually stays in the same place'],
            ['Temporary use', 'Well suited', 'Less suited']
          ]
        }
      },
      {
        h: 'When should you choose a flexible tank?',
        list: [
          `You need storage for a project, a season or an emergency. For water, the options are under [temporary water storage](${L.wateropslag}).`,
          'A foundation or lifting work is not possible or not wanted.',
          'You want extra capacity quickly, without construction work.',
          'There is room in width, but not in height.'
        ]
      },
      {
        h: 'When is a fixed tank more logical?',
        list: [
          'Little floor space is available.',
          'The storage will stay in exactly the same place for decades.',
          'Heavy traffic passes close to or over the storage location every day.'
        ]
      },
      {
        h: 'Which flexible tank for which liquid?',
        table: {
          head: ['Liquid', 'Tank', 'Capacity'],
          rows: [
            ['Fire water', `[Waterbase F](${L.brandwater})`, '50 to 300 m³'],
            ['Drinking water', `[Waterbase D Plus](${L.drinkwater})`, '500 litres to 200 m³'],
            ['Rainwater and process water', `[Waterbase R](${L.buffer})`, '10 to 250 m³'],
            ['Waste water', `[Waterbase W](${L.afvalwater})`, '10 to 250 m³'],
            ['Diesel and heating oil', `[Flexible fuel tank Fuelbase XSD](${L.fuelbase})`, '200, 500 or 900 litres'],
            ['Liquid manure and digestate', `[Farmer type S](${L.mest})`, '50 to 300 m³'],
            ['UAN and liquid fertiliser', `[Farmer type U](${L.uan})`, '10 to 265 m³'],
            ['A lot of water fast, open top', `[Hydronion](${L.open})`, '5,000 to 25,000 litres']
          ]
        }
      },
      {
        h: 'What to look out for when installing',
        list: [
          'A level, clean surface without sharp stones or protrusions.',
          'Space around the tank for the connections and for access.',
          'Access for the lorry or pump that fills or empties it.',
          'Fuel: according to the manufacturer, the tank must stand in a spill tray holding at least 110% of the tank volume.'
        ]
      }
    ],
    faq: [
      { q: 'How long does a flexible tank last?', a: 'That differs per type. The manufacturer gives a 2- to 10-year warranty, depending on the tank. For the fire water tank, 2 years can be extended to 10 years with an annual inspection.' },
      { q: 'Can a flexible tank stand outdoors?', a: 'Yes. The tanks are UV-resistant, and according to the manufacturer most remain flexible down to −30 °C.' },
      { q: 'Do I need a permit?', a: 'That depends on the liquid, the volume and the location. In the Netherlands, ask your municipality or check the Omgevingsloket.' }
    ],
    categories: ['industriele-water-en-buffertanks', 'brandstoftanks', 'brandwatertanks'],
    products: ['waterbase-r-retentietank', 'exflo-waterbase-f', 'fuelbase-brandstoftank'],
    sources: []
  },

  {
    slug: 'tijdelijke-wateropslag-op-de-bouwplaats',
    kicker: 'Water',
    title: 'Temporary water storage and mobile water supply',
    seoTitle: 'Temporary water storage & mobile water supply | EnviroFlow',
    description: 'Need water temporarily on a construction site, at an event, in agriculture or as fire water? Flexible and mobile water tanks from 500 litres to 300 m³.',
    published: UPDATED,
    updated: '2026-12-03',
    image: { src: IMG + 'waterbase-r-30000.jpg', alt: 'Filled 30,000-litre flexible water tank in a car park' },
    intro: 'For temporary water storage you use a flexible or open water tank: placed quickly, and emptied and folded up after use. If the water has to go to where it is used, a mobile water tank turns a trailer or pick-up into a water supply on wheels. There are tanks from 500 litres to 300 m³, for process water, rainwater, fire water and, with a separate drinking water tank, drinking water.',
    cta: [{ label: 'Request a quote', href: '/offerte-aanvragen/?categorie=Temporary%20water%20storage' }, { label: 'Which tank fits?', href: '#which-tank-for-which-use' }],
    takeaways: [
      'A mobile water tank (500 to 10,000 litres) is placed on a trailer, pick-up or semi-trailer.',
      'An open tank is up within minutes; a flexible buffer tank stores up to 250 m³.',
      'Drinking water requires a separate drinking water tank.',
      'After use, you empty the tank, let it dry and fold it up.'
    ],
    sections: [
      {
        h: 'Which tank for which use?',
        table: {
          head: ['Tank', 'Capacity', 'Dimensions', 'Use'],
          rows: [
            ['[Mobile water tank (Flextanker)](/producten/mobiel-en-calamiteiten/mobiele-watertanks/exflo-flextanker/)', '500 to 10,000 litres', 'Size matched to your trailer, pick-up or semi-trailer', 'Transporting water to where it is used'],
            ['[Open tank (Hydronion)](/producten/mobiel-en-calamiteiten/open-zelfdragende-tanks/exflo-hydronion/)', '5,000 to 25,000 litres', '2.90 × 2.45 × 1.10 m to 5.00 × 4.20 × 1.45 m', 'Lots of water fast, fire water, emergencies'],
            ['[Buffer tank (Waterbase R)](/producten/flexibele-tanks/industriele-water-en-buffertanks/waterbase-r-retentietank/)', '10 to 250 m³', '6.50 × 2.90 m to 18.50 × 11.80 m', 'Process water and rainwater, for longer periods'],
            ['[Industrial water tank 30,000 litres](/producten/flexibele-tanks/industriele-water-en-buffertanks/waterbase-r-30000/)', '30 m³', '8.78 × 4.95 m', 'Industrial water and dirty water, not drinking water'],
            ['[Drinking water tank (Waterbase D Plus)](/producten/flexibele-tanks/drinkwatertanks/exflo-waterbase-d-plus/)', '500 to 200,000 litres', '1.99 × 1.44 m to 13.90 × 13.00 m', 'Drinking water on location'],
            ['[Fire water tank (Waterbase F)](/producten/flexibele-tanks/brandwatertanks/exflo-waterbase-f/)', '50 to 300 m³', '8.78 × 7.45 m to 20.50 × 11.86 m', 'Fire water, also in winter']
          ],
          note: 'Dimensions according to the manufacturer: length × width, for the open tank also the height. We supply these tanks on request; the price depends on the size.'
        },
        after: ['Do you know which tank and capacity you need? [Request a quote](/offerte-aanvragen/?categorie=Temporary%20water%20storage). Not sure? Call us and we will look at it with you.']
      },
      {
        h: 'What is temporary water storage used for?',
        list: [
          '**Construction site:** water to clean equipment, to limit dust or for the site cabin, at a place without a connection.',
          '**Events:** water for a few days, for example for cleaning or to limit dust on the site. Water for drinking only from a drinking water tank.',
          '**Agriculture:** collecting and reusing rainwater in a buffer tank, or a fire water supply on the farm.',
          '**Fire water:** temporarily with an open tank, or for longer with a [fire water tank](' + L.brandwater + ') that stays usable in winter.',
          '**Outage or drought:** if the water supply fails, a tank collects and holds water temporarily.',
          '**Swimming pool:** keeping water temporarily when emptying or changing a pool. Read more in [storing swimming pool water temporarily](' + L.zwembad + ').'
        ]
      },
      {
        h: 'Mobile water supply: the tank on a trailer',
        p: ['The Flextanker is a flexible tank without a frame. You place it on a trailer, pick-up or semi-trailer, fill it at a tap or connection and drive the water to where it is needed. There are sizes from 500 to 10,000 litres, and a 300-litre tank for quads and ATV trailers. For drinking water there is a drinking water version.'],
        image: { src: IMG + 'flextanker.jpg', alt: 'Flexible mobile water tank (Flextanker) on a trailer', caption: 'A mobile water tank turns a trailer into a water supply on wheels.' }
      },
      {
        h: 'What to look out for',
        list: [
          'What kind of water is it: drinking water, process water, rainwater or fire water?',
          'How much water do you need, and how quickly must it be there?',
          'Is the ground level and strong enough for a full tank?',
          'Does the tank need to be movable?'
        ]
      },
      {
        h: 'Water needed fast: the open tank',
        p: ['An open, self-supporting tank has no frame. You lay it out, fill it and it stands. According to the manufacturer, it is set up in two minutes. Through two connections with a Storz 110 coupling, several units can fill and draw water at the same time.'],
        image: { src: IMG + 'hydronion.jpg', alt: 'Open self-supporting water tank during a fire service exercise', caption: 'An open tank is ready for use in a few minutes.' }
      },
      {
        h: 'A lot of water for a long time: the buffer tank',
        p: ['A flexible buffer tank is closed and suitable for large volumes. The tank lies low: even the largest 250 m³ version is at most 1.4 m high. Empty, it weighs between 63 and 599 kg, depending on the size.'],
        image: { src: IMG + 'waterbase-r.jpg', alt: 'Filled flexible buffer tank (Waterbase R) next to a brick building', caption: 'A buffer tank lies low and stores up to 250 m³.' }
      },
      {
        h: 'How to go about it',
        steps: [
          { t: 'Work out how much water you need', d: 'Per day and in total. That determines the capacity and how often you need to refill.' },
          { t: 'Choose the location', d: 'Level, accessible for the lorry or pump, and not in the path of heavy equipment.' },
          { t: 'Prepare the ground', d: 'Remove stones and sharp objects. A sand bed or a protective mat under the tank helps.' },
          { t: 'Connect and fill', d: 'The tanks have Storz couplings, so fire service and construction hoses fit directly.' },
          { t: 'Clear up after use', d: 'Empty, let dry and fold up. That way the tank is ready for the next time.' }
        ]
      },
      {
        h: 'Drinking water: only in a drinking water tank',
        p: ['For drinking water, use a separate tank made of a material suitable for contact with drinking water. According to the manufacturer, the Waterbase D Plus has a Polish PZH certificate and is made of fabric conforming to BS 6920 with a British WRAS certificate. These are not Dutch approvals; check which requirements apply to your situation.'],
        after: [`See the [drinking water tank for short projects](${L.drinkwater}): from 500 litres to 200 m³.`],
        callout: { t: 'Good to know', d: 'According to the manufacturer, drinking water from a flexible tank must be used within 24 to 48 hours at 20 °C. After that, bacteria can grow quickly.' },
        image: { src: IMG + 'waterbase-d-plus-2.jpg', alt: 'Filled flexible drinking water tank (Waterbase D Plus) on a lawn', caption: 'Keep drinking water only in a tank intended for it.' }
      }
    ],
    faq: [
      { q: 'How quickly is a temporary water tank up?', a: 'According to the manufacturer, an open tank is set up in two minutes. A closed waste water tank is installed in about 30 minutes. Then it is filled.' },
      { q: 'How much water fits in a mobile water tank?', a: 'The Flextanker comes in sizes from 500 to 10,000 litres. Which size fits depends on your trailer, pick-up or semi-trailer. For quads and ATV trailers there is a 300-litre tank.' },
      { q: 'Which tank do I choose for an event lasting a few days?', a: 'For short use, an open tank or a mobile tank on a trailer is often the most practical: quickly set up and folded up again afterwards. If it is drinking water, choose a drinking water tank.' },
      { q: 'Can I keep drinking water in any water tank?', a: 'No. Use a tank intended for drinking water, such as the Waterbase D Plus, and use the water in time.' },
      { q: 'Can I reuse the tank after use?', a: 'Yes. Empty it, let it dry and fold it up. Empty, it takes up only a few per cent of its volume.' },
      { q: 'What does temporary water storage cost?', a: 'That depends on the type of tank and the capacity. We supply these tanks on request. Request a quote with the amount of water, the type of water and the location, and you will receive a proposal.' }
    ],
    categories: ['mobiele-watertanks', 'open-zelfdragende-tanks', 'industriele-water-en-buffertanks', 'drinkwatertanks', 'brandwatertanks'],
    products: ['exflo-flextanker', 'exflo-hydronion', 'waterbase-r-retentietank'],
    sources: []
  },

  {
    slug: 'bluswater-zonder-brandkraan',
    kicker: 'Fire safety',
    title: 'Fire water without a hydrant: what do you need to arrange?',
    seoTitle: 'Fire water without a hydrant: what to arrange | EnviroFlow',
    description: 'No hydrant nearby, or too little water? Read how much fire water you may need in the Netherlands, which solutions there are and how to arrange it.',
    published: '2026-12-29',
    updated: '2026-12-29',
    image: { src: IMG + 'waterbase-f-3.jpg', alt: 'Flexible fire water tank on a business site' },
    intro: 'Is there no hydrant near your business, or does it deliver too little water? Then the Dutch fire service may ask you to provide your own fire water. This page explains how much water it can be, which solutions there are and which steps to take.',
    takeaways: [
      'A hydrant nearby is no guarantee of enough water.',
      'Expect tens to hundreds of m³. The safety region advises how much is needed.',
      'With a tank you have your own supply on site, permanent or temporary.',
      'Ask the fire service for advice first, and only then buy something.'
    ],
    sections: [
      {
        h: 'Why a hydrant is not always enough',
        p: [
          'Hydrants are connected to the drinking water network. That network is built for drinking water, not for fighting a large fire. Water company Dunea, for example, states that it does not guarantee how much fire water a hydrant delivers. When pipes are replaced, a hydrant can also disappear or come back with less water.',
          'In the countryside and at the edge of a business park, the nearest hydrant is often far away. Then too, you may need your own supply.'
        ]
      },
      {
        h: 'How much fire water do you need?',
        p: ['That differs per safety region and per building. As an example, this is what two Dutch guidelines assume. The supply is the number of m³ per hour times the number of hours.'],
        table: {
          head: ['Purpose', 'Water per hour', 'For how long', 'Supply'],
          rows: [
            ['First response, Groningen', '30 to 60 m³', '1 hour', '30 to 60 m³'],
            ['First response, six southern regions', '60 m³', '1 hour', '60 m³'],
            ['Longer response, six southern regions', '60 m³', '4 hours', '240 m³'],
            ['Longer response, Groningen', '90 m³', '4 hours', '360 m³']
          ],
          note: 'The six regions are Brabant-Noord, Brabant-Zuidoost, Midden- en West-Brabant, Gelderland-Midden, Zeeland and Zuid-Limburg. Some values differ for Zeeland and Zuid-Limburg. This is an example, not advice: your safety region determines what applies to you.'
        }
      },
      {
        h: 'Which solutions are there?',
        list: [
          '**Pond, ditch or canal:** a good fit if there is already water nearby. It must be deep enough, also in a dry summer, and within reach of the fire engine.',
          `**[Fire water tank](${L.brandwater}):** a good fit if drilling or digging is not possible. You need a level spot, and electricity for the heating in winter.`,
          `**[Open tank](${L.open}):** a good fit if you need water temporarily. The supply is smaller: 5 to 25 m³ per tank.`,
          '**Drilled well:** a deep pipe through which the fire service pumps up groundwater. This is done by a drilling company, not by us.'
        ],
        callout: { t: 'When is a tank useful?', d: 'If you cannot or do not want to drill or dig, if there is no open water nearby, or if the water only needs to be there temporarily. You can empty the tank later, fold it up and use it somewhere else.' }
      },
      {
        h: 'How to arrange it in five steps',
        steps: [
          { t: 'Ask for advice', d: 'Call or email your municipality or safety region. Ask how many m³ per hour are needed, for how long, and how far from the building the water may be.' },
          { t: 'See what is already there', d: 'Is there a hydrant, ditch or pond? Ask whether it counts and how much water it really delivers.' },
          { t: 'Choose a spot', d: 'The fire engine must be able to get close. A tank needs a level surface without sharp stones. Place [the tank on an aerial photo of your site](/bluswatertank-op-uw-terrein/) and see whether it fits.' },
          { t: 'Present your plan', d: 'Let the fire service look at it before you buy anything. Also ask the municipality whether you need a permit.' },
          { t: 'Agree on maintenance', d: 'On your own site you are usually responsible yourself. Check regularly that the tank is full and the couplings work.' }
        ]
      },
      {
        h: 'When does a flexible fire water tank fit?',
        p: [`A [flexible fire water tank](${L.brandwater}) is a closed pillow tank made of strong fabric. It is available from 50 to 300 m³. Heating mats under the tank keep the water usable in winter. The couplings are Storz 110.`],
        table: {
          head: ['Supply you need', 'Matching tank'],
          rows: [
            ['50 m³', '1 tank of 50 m³'],
            ['60 m³', '1 tank of 100 m³'],
            ['240 m³', '1 tank of 250 m³'],
            ['360 m³', '2 tanks of 200 m³']
          ]
        },
        after: [
          'Good to know: a flexible tank is not listed as a standard solution in every guideline. So always discuss it with your safety region first. The tank certificate is Polish (CNBOP) and not a Dutch approval. We send you the technical data so you can present it.',
          'How the tank works and how large it is, is explained in [fire water supply with a flexible tank](/kennisbank/bluswatervoorziening-met-een-flexibele-tank/).'
        ],
        image: { src: IMG + 'waterbase-f-2.jpg', alt: 'Flexible fire water tank next to a commercial building', caption: 'A fixed supply of fire water on your own site.' }
      },
      {
        h: 'Temporarily no fire water due to maintenance?',
        p: [
          'Is your fire pond being cleaned or your fixed tank being repaired? Then you have no supply for a few weeks. Discuss in good time with the fire service and your insurer what needs to be in place during those weeks.',
          'You can buy a large flexible tank and use it again later. Renting is sometimes possible too, from four weeks. Ask us about the conditions.'
        ]
      }
    ],
    faq: [
      { q: 'Am I obliged to arrange fire water myself?', a: 'That depends on your location, your building and your permit. The municipality decides, with advice from the safety region. Ask them before you buy anything.' },
      { q: 'How much water comes out of a hydrant?', a: 'That differs per place. Safety region Groningen assumes at least 30 m³ per hour. Ask your municipality or water company about the hydrant near you.' },
      { q: 'Can I use a ditch or pond as fire water?', a: 'Sometimes. It must hold enough water all year round and the fire service must be able to reach it. Safety region Groningen, for example, asks for a depth of at least 1 metre.' },
      { q: 'Do I need a permit for a fire water tank?', a: 'Possibly. It depends on the rules of your municipality and on how long the tank stays in place. Use the permit check in the Dutch Omgevingsloket or ask your municipality.' },
      { q: 'What does a fire water tank cost?', a: 'That depends on the capacity, the connections and the transport. Send us the fire service’s advice and your postcode and we will make a proposal.' }
    ],
    categories: ['brandwatertanks', 'open-zelfdragende-tanks'],
    products: ['exflo-waterbase-f', 'exflo-hydronion'],
    sources: [
      { label: 'Safety region Groningen – Fire water supply and accessibility policy 2025 (in Dutch)', url: 'https://veiligheidsregiogroningen.nl/app/uploads/2025/10/Beleid-bluswatervoorziening-en-bereikbaarheid-veiligheidsregio-Groningen-2025.pdf' },
      { label: 'Interregional guideline on fire water supply and accessibility 2025, six safety regions (in Dutch)', url: 'https://open.vrmwb.nl/public/download/9219fb89-002c-4ab6-a2ce-69681c05397b/Interregionaal%20adviesleidraad%20Bluswatervoorziening%20en%20Bereikbaarheid%202025.pdf' },
      { label: 'Dunea – Hydrant policy (in Dutch)', url: 'https://www.dunea.nl/zakelijk/-/media/bestanden/zakelijk/dunea---folder-brandkranenbeleid.ashx' }
    ]
  },

  {
    slug: 'bluswatervoorziening-met-een-flexibele-tank',
    kicker: 'Fire safety',
    title: 'Arranging a fire water supply with a flexible fire water tank',
    seoTitle: 'Arranging a fire water supply: requirements and tips | EnviroFlow',
    description: 'Not enough fire water at your location? Who sets the requirements, how a flexible fire water tank works, which sizes are available and how it stays frost-free.',
    updated: UPDATED,
    image: { src: IMG + 'waterbase-f-2.jpg', alt: 'Flexible fire water tank next to a commercial building' },
    intro: 'Not every location has enough fire water from the mains or from open water nearby. Think of a business on the edge of the network, a farm in the countryside or a temporary construction site. The fire service may then ask for your own fire water supply. A flexible fire water tank is a quick way to arrange it.',
    takeaways: [
      'The fire service or safety region advises on how much fire water is needed.',
      `A [flexible fire water tank](${L.brandwater}) is available from 50 to 300 m³.`,
      'Heating mats with sensors and insulation keep the water liquid in winter too.',
      'For temporary fire water, an open tank is set up within minutes.'
    ],
    sections: [
      {
        h: 'Who decides how much fire water you need?',
        p: [
          'In the Netherlands, the fire service does, via the safety region. Many regions use the 2019 Fire Water Supply and Accessibility Guide (Handreiking Bluswatervoorziening en Bereikbaarheid) from Brandweer Nederland. It is not law but an advisory framework. Some regions have their own version.',
          'Include the fire service’s advice in your request. It usually states how much water is needed, which connections and how far from the building the supply may be.'
        ]
      },
      {
        h: 'How a flexible fire water tank works',
        p: ['A flexible fire water tank is a closed pillow tank made of multi-layer fabric with internal polyester reinforcement. It lies on a level surface, for example a compacted sand bed. No construction work is needed.'],
        list: [
          'Two DN100 outlet connections with Storz 110 couplings, with heating cables and insulation',
          'One filling connection with a Storz 110 coupling',
          'Heating mats with a control unit and sensors',
          'Insulation mats and a cover with tension straps',
          'Optionally connected to a booster pump installation or water level monitoring'
        ]
      },
      {
        h: 'Sizes and heating power',
        table: {
          head: ['Capacity', 'Dimensions (l × w)', 'Heating mat power'],
          rows: [
            ['50 m³', '8.78 × 7.45 m', '7.5 kW'],
            ['100 m³', '11.72 × 9.00 m', '11.5 kW'],
            ['150 m³', '14.70 × 9.85 m', '15.0 kW'],
            ['200 m³', '15.25 × 11.86 m', '18.8 kW'],
            ['225 m³', '16.87 × 11.86 m', '22.5 kW'],
            ['250 m³', '18.85 × 11.86 m', '22.5 kW'],
            ['300 m³', '20.50 × 11.86 m', '26.1 kW']
          ]
        },
        after: ['Does a tank like this fit on your site? [Place it to scale on the aerial photo](/bluswatertank-op-uw-terrein/).']
      },
      {
        h: 'Usable in winter too',
        p: ['Frozen fire water is of no use. That is why there are heating mats with temperature sensors under the tank and insulation around it. According to the manufacturer, the material remains flexible down to −30 °C.'],
        callout: { t: 'Energy use', d: 'According to the manufacturer, the heating does not need to be on from May to October. In standby, the system uses about 22 to 36 kWh per month. The heating mats must be connected by a qualified electrician.' }
      },
      {
        h: 'Need temporary fire water?',
        p: [`For a construction project, an event or during the renovation of a fixed fire water tank, an [open self-supporting tank](${L.open}) is a practical solution. It has no frame, is set up in two minutes according to the manufacturer and is available from 5,000 to 25,000 litres. Its height is suitable for filling helicopter fire buckets.`, `All tanks for temporary water, also for a construction site or event, are compared under [temporary water storage](${L.wateropslag}).`],
        image: { src: IMG + 'hydronion-2.jpg', alt: 'Open fire water tank next to a fire engine', caption: 'An open tank without a frame: put down quickly and filled straight away.' }
      }
    ],
    faq: [
      { q: 'How much fire water do I need?', a: 'The fire service or safety region advises on this based on your building and situation. Include that advice in your request and we will find a suitable tank. Examples of quantities are listed under [fire water without a hydrant](/kennisbank/bluswater-zonder-brandkraan/).' },
      { q: 'Does the fire water tank have a certificate?', a: 'According to the manufacturer, the Waterbase F has a CNBOP approval certificate (no. 4983/2023). That is a Polish certificate, not a Dutch approval. Discuss with the fire service whether it is sufficient for your situation.' },
      { q: 'How long is the warranty?', a: 'The manufacturer gives a 2-year warranty, extendable to 10 years with an annual authorised inspection.' },
      { q: 'What does a fire water tank cost?', a: 'That depends on the capacity, the connections and the accessories. Request a quote and you will receive a tailored proposal.' }
    ],
    categories: ['brandwatertanks', 'open-zelfdragende-tanks'],
    products: ['exflo-waterbase-f', 'exflo-hydronion'],
    sources: []
  },

  {
    slug: 'mest-en-uan-flexibel-opslaan',
    kicker: 'Agriculture',
    title: 'Extra manure storage without building: rules and tips',
    seoTitle: 'Extra manure storage: rules for basin and liner | EnviroFlow',
    description: 'Need extra storage for slurry, digestate or UAN? Which Dutch rules apply to a manure basin and its liner (with official source), and what to look out for.',
    published: UPDATED,
    updated: '2026-12-03',
    image: { src: IMG + 'farmer-s-2.jpg', alt: 'Manure bag next to a field, with a tractor and slurry tanker in the background' },
    intro: 'In the Netherlands, liquid manure may not be spread in autumn and winter. Storage has to bridge those months, and the pit or basin often turns out to be too small. A flexible manure bag gives extra space, even where building is not possible or takes too long.',
    takeaways: [
      `A [manure bag](${L.mest}) offers 50 to 300 m³ of extra storage, without construction work.`,
      'The bag is closed, which according to the manufacturer limits gas and odour emissions.',
      'For manure basins in the Netherlands, the liner must be certified and the basin must be leak-tight.',
      `For UAN and liquid fertiliser there is a separate [liquid fertiliser tank](${L.uan}) of 10 to 265 m³.`
    ],
    sections: [
      {
        h: 'Why extra manure storage?',
        list: [
          'In the winter months, liquid manure may not be spread. The exact periods per soil type and crop are in the RVO table.',
          'An extra buffer near the land where the manure is spread saves driving.',
          'Temporary storage during renovation or an emergency.',
          'Storage of digestate or liquid fraction.'
        ]
      },
      {
        h: 'How a manure bag works',
        p: ['A manure bag is a closed, flexible tank made of lacquered, PVC-coated fabric of 1,300 g/m². According to the manufacturer, the fabric is specifically intended for contact with natural fertilisers and digestate. You fill and empty the bag via a 5" slide valve with lever: one for 50 m³, two from 100 m³. The bag has no mixer.'],
        after: [`All sizes and dimensions are listed with the [manure bag for slurry and digestate](${L.mest}).`, 'According to the manufacturer, the material withstands temperatures from −30 °C to +70 °C. There is a 10-year manufacturer’s warranty on leak-tightness.']
      },
      {
        h: 'Which rules apply?',
        p: ['In the Netherlands, the rules for storing liquid manure, digestate or liquid fraction in a manure basin are in section 4.86 of the Activities (Living Environment) Decree (Bal). For the soil, it comes down to this:'],
        list: [
          'The basin must be leak-tight, and the connections for filling, draining and stirring as far as possible too.',
          'The liner must be certified according to one of the assessment guidelines BRL-K519, BRL-K537, BRL-K538, BRL-K546 or BRL-1149. Certified liner carries a stamp with the code MB.',
          'Since 1 January 2024 there is no longer an inspection obligation. You must, however, check the basin yourself regularly for damage.',
          'Large manure storage, more than 750 m² or 2,500 m³ of liquid manure, requires an environmental permit, unless the storage already falls under the livestock farm permit.'
        ],
        callout: { t: 'Our advice', d: 'Whether and how these rules apply to your manure bag depends on your business and the location. Check with your municipality or environmental agency. Ask for the liner certificate of any manure bag. We will find it out for you.' }
      },
      {
        h: 'UAN and liquid fertiliser',
        p: [`For UAN and other liquid mineral fertilisers there is a separate [liquid fertiliser tank](${L.uan}) of 10 to 265 m³. According to the manufacturer, it is suitable for fertilisers with a pH of 3 to 10 and an alcohol content below 4%. The manufacturer recommends placing the tank in an additional containment membrane; this is available as a second tank wall.`],
        image: { src: IMG + 'farmer-u-2.jpg', alt: 'Flexible UAN tank in a containment membrane', caption: 'A UAN tank in a containment membrane as a second tank wall.' }
      },
      {
        h: 'What to look out for when installing',
        list: [
          'A level surface without sharp stones.',
          'Access for the slurry tanker or pump.',
          'Distances to ditches, buildings and neighbours: check with the municipality what applies to your location.',
          'Regular checks for damage to the bag and the connections.'
        ]
      }
    ],
    faq: [
      { q: 'Does a manure bag need to be inspected?', a: 'Since 1 January 2024, there has been no inspection obligation for manure basins in the Netherlands. The basin must still be leak-tight and you must check it yourself regularly.' },
      { q: 'How long does a manure bag last?', a: 'The manufacturer gives a 10-year warranty on leak-tightness. The actual service life depends on use and sun exposure.' },
      { q: 'Can I move a manure bag?', a: 'Yes. When empty, the bag can be folded and used again in another location.' },
      { q: 'Do I need a permit?', a: 'According to IPLO, large manure storage (more than 750 m² or 2,500 m³) requires an environmental permit, unless the storage already falls under the livestock farm permit. For smaller storage it depends on your situation: check which rules apply to your farm with your municipality.' }
    ],
    categories: ['mest-en-slurrytanks', 'uan-tanks'],
    products: ['farmer-s-mestzak', 'farmer-u-uan-tank'],
    sources: [SRC.mestBodem, SRC.mestRegels, SRC.rvo]
  },

  {
    slug: 'brandstof-tijdelijk-opslaan-op-locatie',
    kicker: 'Fuel',
    title: 'Storing diesel temporarily on the construction site or at a generator',
    seoTitle: 'Storing diesel on site: flexible fuel tank and rules | EnviroFlow',
    description: 'Storing diesel temporarily on a project or at a generator? The Dutch rules for above-ground tanks, a flexible fuel tank and the right spill tray.',
    updated: UPDATED,
    image: { src: IMG + 'fuelbase.jpg', alt: 'Flexible fuel tank in a spill tray on a sandy surface' },
    intro: 'On a construction site, for emergency power or temporary heating, fuel is needed close to where it is used. A leak then quickly becomes soil contamination. The right tank and containment prevent that. These are the rules and the options.',
    takeaways: [
      'An above-ground diesel tank must stand in or above a spill tray, or be double-walled with leak detection.',
      'The filling point belongs above a liquid-tight facility or a drip tray.',
      'A flexible fuel tank is available in 200, 500 and 900 litres.',
      'According to the manufacturer, the tank must stand in a spill tray holding at least 110% of the tank volume.'
    ],
    sections: [
      {
        h: 'What do the rules say?',
        p: ['In the Netherlands, the soil rules for storing diesel in an above-ground tank are in the Activities (Living Environment) Decree (Bal). IPLO summarises them as follows:'],
        list: [
          'The tank stands above or in a spill tray, or is double-walled with leak detection.',
          'The filling or draining point is above a liquid-tight facility, or above or in a filling point drip tray.',
          'A drip tray on the tank holds at least 5 litres. A separate drip tray at least 65 litres.'
        ],
        after: ['There is also PGS 30 for liquid fuels in above-ground tanks up to 150 m³. It also mentions mobile tank installations, such as a separate tank with a pump on a construction site, and points out the risks of leaks from moving the tank and of refuelling over unpaved ground. The competent authority decides which rules apply to your situation.', 'When a spill tray is mandatory for diesel, oil, IBCs and AdBlue is explained in [When is a spill tray mandatory?](/kennisbank/wanneer-is-een-lekbak-verplicht/)']
      },
      {
        h: 'The flexible fuel tank',
        p: ['The Fuelbase XSD is a self-supporting, flexible tank for diesel and heating oil. It is made of multi-layer fabric with an antistatic, UV-resistant TPU coating. According to the manufacturer, every tank is leak-tested by UDT, a Polish inspection body. Folded, it takes up only a few per cent of its volume.'],
        table: {
          head: ['Capacity', 'Dimensions (l × w)', 'Minimum containment (110%)'],
          rows: [['200 litres', '1.89 × 0.80 m', '220 litres'], ['500 litres', '1.89 × 1.40 m', '550 litres'], ['900 litres', '1.89 × 1.90 m', '990 litres']]
        },
        after: [`See the [flexible fuel tank](${L.fuelbase}) and the [flexible spill trays](${L.opvang}) to place it in.`],
        callout: { t: 'Please note', d: 'The spill tray must not only hold enough litres; the tank must also fit in it comfortably. We will agree the right size with you.' }
      },
      {
        h: 'Containment under the generator',
        p: [`A generator can leak itself too, for example during a malfunction or when refilling. A [spill tray for generators](/flexibele-lekbak/voor-aggregaten/) of 2.91 × 1.50 m holds 1,451 litres and moves with you to the next project.`],
        image: { src: IMG + 'opvangbak-aggregaat.jpg', alt: 'Generator in a flexible spill tray', caption: 'A generator in a flexible spill tray: 1,451 litres of containment capacity.' }
      },
      {
        h: 'Tips for safe refuelling on site',
        list: [
          'Never refuel over unpaved ground without containment underneath.',
          'Check the tank and hoses for leaks after every move.',
          'Secure the tank and pump against unauthorised use.',
          'Keep absorbent material at hand for small spills.',
          'Agree who checks the tank and how often.'
        ]
      }
    ],
    faq: [
      { q: 'Can diesel be stored in a flexible tank?', a: 'Yes. The Fuelbase XSD is intended for the temporary storage of diesel and heating oil. According to the manufacturer, it must stand in a spill tray holding at least 110% of the tank volume.' },
      { q: 'Can petrol be stored in the Fuelbase XSD?', a: 'No. The XSD version is intended for diesel and heating oil.' },
      { q: 'Do I need to report the storage?', a: 'That depends on the quantity and your situation. In the Netherlands, check with your municipality or environmental agency, or look in the Omgevingsloket.' }
    ],
    categories: ['brandstoftanks', 'flexibele-opvangbakken'],
    products: ['fuelbase-brandstoftank', 'opvangbak-aggregaat'],
    sources: [SRC.diesel, SRC.pgs30]
  },

  {
    slug: 'je-bedrijf-beschermen-tegen-wateroverlast',
    kicker: 'Flooding',
    title: 'Protecting your business against flooding: an alternative to sandbags',
    seoTitle: 'Mobile flood barrier as an alternative to sandbags | EnviroFlow',
    description: 'How do you protect your building against flooding? A four-step plan, sandbags and mobile flood barriers compared, and which height you need.',
    updated: UPDATED,
    image: { src: IMG + 'exflooder-oefening.jpg', alt: 'Emergency workers filling a mobile flood barrier with water' },
    intro: 'Heavy rain, high water or a burst pipe: water entering your building causes a lot of damage to stock, installations and the building in a short time. If you have a plan in advance, you act faster and limit the damage. A mobile flood barrier helps.',
    takeaways: [
      'Make a plan before the water comes: where, how many metres, who and with what.',
      'You fill a mobile flood barrier with water on site. That is faster than filling sandbags.',
      'Barriers are available 22, 45 and 89 cm high. Stacked, you get above 140 cm.',
      'After use, you empty the barrier, let it dry and store it compactly.'
    ],
    sections: [
      {
        h: 'A plan in four steps',
        steps: [
          { t: 'Map where water can get in', d: 'Entrances, loading doors, garage doors, basement entrances and low-lying parts of the site.' },
          { t: 'Determine length and height', d: 'Measure how many metres of barrier you need and how high the water can rise.' },
          { t: 'Agree who does what', d: 'Who installs the barrier, where is it stored and where do you get the water from?' },
          { t: 'Practise once', d: 'Anyone who has done it once is much faster in a real emergency.' }
        ]
      },
      {
        h: 'Sandbags or mobile flood barrier?',
        table: {
          head: ['', 'Sandbags', 'Mobile flood barrier'],
          rows: [
            ['Filling', 'With sand, bag by bag', 'On site with water, using a pump or hydrant'],
            ['Installing', 'A lot of manual work', 'According to the manufacturer, faster than a sandbag dike'],
            ['After use', 'Often wet and contaminated, to be disposed of', 'Let it drain, dry it and store it'],
            ['Storage', 'A lot of space for sand and bags', 'Folded, a few per cent of its volume']
          ]
        }
      },
      {
        h: 'Which height do you need?',
        table: {
          head: ['Version', 'Height after filling', 'Lengths', 'Suitable for'],
          rows: [
            ['Ø 22 cm', '22 cm', '3, 5, 10 and 15 m', 'Entrances, garage doors and other low openings'],
            ['Ø 46 cm', '45 cm', '5, 10 and 15 m', 'Commercial buildings and sites'],
            ['Ø 94 cm', '89 cm', '5, 10 and 15 m', 'Higher water; stacked more than 140 cm']
          ],
          note: 'The Ø 46 cm and Ø 94 cm are also available as Exflooder+, with a self-sealing coupling sleeve to connect modules.'
        },
        image: { src: IMG + 'sfeer-waterkering.jpg', alt: 'Mobile flood barrier along a waterside', caption: 'Modules can be connected to the length you need.' }
      },
      {
        h: 'How to install a mobile flood barrier',
        steps: [
          { t: 'Roll it out', d: 'Lay the barrier where the water needs to be held back.' },
          { t: 'Anchor it', d: 'Secure the barrier with the anchoring straps.' },
          { t: 'Fill it with water', d: 'Connect a hose with a Storz coupling to the filling connection. Air escapes through the vent.' },
          { t: 'Afterwards', d: 'Let the barrier drain via the drain connection, let it dry and store it.' }
        ],
        after: ['According to the manufacturer, the fabric resists mould and bacteria during storage. The Exflooder comes with a 7-year manufacturer’s warranty.']
      }
    ],
    faq: [
      { q: 'How high does a mobile flood barrier get?', a: 'After filling 22, 45 or 89 cm, depending on the version. Stacking the Ø 94 cm version in a pyramid takes you above 140 cm.' },
      { q: 'What do I need to fill the barrier?', a: 'A water source, such as a pump or hydrant, and a hose with a Storz coupling. Ask us which connection goes with your version.' },
      { q: 'Can I use the barrier more than once?', a: 'Yes. After use, let it drain, dry it and fold it up. The manufacturer gives a 7-year warranty.' }
    ],
    categories: ['mobiele-waterkeringen'],
    products: ['exflooder-22', 'exflooder-46', 'exflooder-94'],
    sources: []
  },
  {
    slug: 'zwembadwater-tijdelijk-opslaan',
    kicker: 'Water',
    title: 'Storing swimming pool water temporarily when emptying, changing or filling',
    seoTitle: 'Filling or emptying a pool: storing water temporarily | EnviroFlow',
    description: 'Emptying, changing or filling a swimming pool with a tanker? How to keep water temporarily in a flexible tank. We supply tanks, not water or a tanker.',
    published: '2026-12-03',
    updated: '2026-12-03',
    image: { src: IMG + 'waterbase-r.jpg', alt: 'Filled flexible buffer tank next to a brick building' },
    intro: 'Does an (outdoor) swimming pool need to be emptied for maintenance, or do you want to change the water? With a flexible water tank you keep the water temporarily instead of letting it run away straight away. We supply those tanks; we do not supply water or a tanker.',
    cta: [{ label: 'Request a quote', href: '/offerte-aanvragen/?categorie=Pool%20water%20storage' }, { label: 'Which tank fits?', href: '#which-tank-fits' }],
    takeaways: [
      'First work out how much water there is: length × width × average depth gives the volume in m³.',
      'A flexible buffer tank holds 10 to 250 m³ and lies low: at most 1.4 m high.',
      'We do not supply water and have no tanker. For filling with a tanker, ask a water supplier.',
      'May the water go into the sewer or a ditch? That is decided by your municipality or the water authority.'
    ],
    sections: [
      {
        h: 'How much water is in your pool?',
        p: ['Multiply the length, the width and the average depth in metres. That gives the volume in m³. One m³ is 1,000 litres and weighs 1,000 kg.'],
        table: {
          head: ['Pool', 'Volume', 'In litres'],
          rows: [
            ['8 × 4 m, average 1.40 m deep', '44.8 m³', '44,800 litres'],
            ['10 × 5 m, average 1.50 m deep', '75 m³', '75,000 litres'],
            ['12 × 6 m, average 1.60 m deep', '115.2 m³', '115,200 litres']
          ],
          note: 'Worked examples. Measure your own pool.'
        }
      },
      {
        h: 'Which tank fits?',
        table: {
          head: ['Tank', 'Capacity', 'Dimensions', 'Good to know'],
          rows: [
            ['[Buffer tank (Waterbase R)](/producten/flexibele-tanks/industriele-water-en-buffertanks/waterbase-r-retentietank/)', '10 to 250 m³', '6.50 × 2.90 m (10 m³) to 18.50 × 11.80 m (250 m³)', 'Closed; lies low, at most 1.4 m high'],
            ['[Industrial water tank 30,000 litres](/producten/flexibele-tanks/industriele-water-en-buffertanks/waterbase-r-30000/)', '30 m³', '8.78 × 4.95 m', 'For industrial water, dirty water and rainwater; not drinking water'],
            ['[Open tank (Hydronion)](/producten/mobiel-en-calamiteiten/open-zelfdragende-tanks/exflo-hydronion/)', '5,000 to 25,000 litres', '2.90 × 2.45 × 1.10 m to 5.00 × 4.20 × 1.45 m', 'Open top; set up in two minutes according to the manufacturer'],
            ['[Mobile water tank (Flextanker)](/producten/mobiel-en-calamiteiten/mobiele-watertanks/exflo-flextanker/)', '500 to 10,000 litres', 'On a trailer, pick-up or semi-trailer', 'To transport water yourself']
          ],
          note: 'Dimensions according to the manufacturer. Suitability for chlorinated water is agreed with the manufacturer. State in your request that it concerns pool water.'
        },
        after: ['If your pool holds more than one tank, you can place several tanks side by side. All tanks for water on location are compared under [temporary water storage](/kennisbank/tijdelijke-wateropslag-op-de-bouwplaats/).'],
        image: { src: IMG + 'hydronion.jpg', alt: 'Open self-supporting water tank during a fire service exercise', caption: 'An open tank is up in a few minutes.' }
      },
      {
        h: 'Emptying or changing the pool water',
        p: [
          'Want to reuse the water after maintenance? Pump it into a tank and back again afterwards. Have the water quality checked before you use the pool again.',
          'Place the tank on a level, firm surface without sharp stones. Keep in mind that a full tank is heavy: every m³ of water weighs 1,000 kg.'
        ]
      },
      {
        h: 'Filling the pool: with a tanker or from the tap',
        p: [
          'We do not supply water and have no tanker. If you want your pool filled by a tanker, ask a water supplier or your drinking water company about the options.',
          'Where a flexible tank does help: with a mobile water tank on your own trailer you transport 500 to 10,000 litres of water yourself. And if you kept the old water in a tank, you can pump it back after it has been checked.'
        ]
      },
      {
        h: 'Discharging water: ask first',
        p: ['May pool water go into the sewer, a ditch or the ground? The rules for that are set by your municipality or the water authority. Ask before you pump the pool empty.']
      },
      {
        h: 'How to go about it',
        steps: [
          { t: 'Work out the volume', d: 'Length × width × average depth in metres gives the volume in m³.' },
          { t: 'Choose the tank and the location', d: 'Measure the space you have. The table above gives the dimensions per tank.' },
          { t: 'Prepare the ground', d: 'Level and firm, without stones or sharp objects. A sand bed or a protective mat under the tank helps.' },
          { t: 'Arrange a pump and hoses', d: 'Check which coupling your pump has. The buffer tank has Storz 75 (inlet) and Storz 52 (outlet), the open tank Storz 110.' },
          { t: 'Clear up', d: 'Empty, let dry and fold up. That way the tank is ready for the next time.' }
        ]
      }
    ],
    faq: [
      { q: 'Can you fill my pool with a tanker?', a: 'No. We do not supply water and have no tanker. We supply flexible tanks in which you keep water temporarily. For filling with a tanker, ask a water supplier or your drinking water company.' },
      { q: 'Can chlorinated pool water go into a flexible tank?', a: 'Suitability for chlorinated water is agreed with the manufacturer. State in your request that it concerns pool water.' },
      { q: 'How big does the tank need to be?', a: 'Calculate length × width × average depth of the pool in metres. That is the volume in m³. A flexible buffer tank is available from 10 to 250 m³.' },
      { q: 'May I discharge pool water into the sewer or a ditch?', a: 'That is decided by your municipality or the water authority. Ask before you pump the pool empty.' },
      { q: 'Can I fold the tank up afterwards?', a: 'Yes. Empty it, let it dry and fold it up. That way it is ready for the next time.' }
    ],
    categories: ['industriele-water-en-buffertanks', 'open-zelfdragende-tanks', 'mobiele-watertanks'],
    products: ['waterbase-r-retentietank', 'waterbase-r-30000', 'exflo-hydronion'],
    sources: []
  }
];
