// Explanation shown below the products on a category page, per category id (English version of src/content/nl/category-guides.mjs).

const IMG = '/assets/img/producten/';

export default {
  'industriele-water-en-buffertanks': {
    sections: [
      {
        h: 'What do you use a buffer tank for?',
        p: ['A flexible buffer tank holds process, industrial and rainwater, also temporarily on a project. All tanks for water on location are compared under [temporary water storage](/kennisbank/tijdelijke-wateropslag-op-de-bouwplaats/). Want to empty or change a swimming pool? Read [storing swimming pool water temporarily](/kennisbank/zwembadwater-tijdelijk-opslaan/).']
      }
    ]
  },
  'open-zelfdragende-tanks': {
    sections: [
      {
        h: 'What do you use an open tank for?',
        p: ['An open tank is quickly set up for fire water, emergencies or temporary water storage. All tanks for water on location are compared under [temporary water storage](/kennisbank/tijdelijke-wateropslag-op-de-bouwplaats/). Want to empty or change a swimming pool? Read [storing swimming pool water temporarily](/kennisbank/zwembadwater-tijdelijk-opslaan/).']
      }
    ]
  },
  'mest-en-slurrytanks': {
    top: {
      h: 'Manure bag: capacity and dimensions',
      p: ['The Farmer type S comes in six sizes from 50 to 300 m³. It lies on a level surface; no construction is needed. You fill and empty the bag through a 5" slide valve with lever.'],
      table: {
        head: ['Capacity', 'Dimensions (l × w)', 'Valves'],
        rows: [
          ['50 m³', '8.78 × 7.20 m', '1 × 5" slide valve'],
          ['100 m³', '11.74 × 8.60 m', '2 × 5" slide valve'],
          ['150 m³', '14.70 × 9.40 m', '2 × 5" slide valve'],
          ['200 m³', '14.70 × 12.10 m', '2 × 5" slide valve'],
          ['250 m³', '17.67 × 12.50 m', '2 × 5" slide valve'],
          ['300 m³', '20.64 × 12.65 m', '2 × 5" slide valve']
        ],
        note: 'Dimensions according to the manufacturer. The price depends on the size: you will receive a quote.'
      },
      after: ['See also the [Farmer type S manure bag](/producten/flexibele-tanks/mest-en-slurrytanks/farmer-s-mestzak/) with all specifications. For UAN and liquid fertiliser there is a separate [liquid fertiliser tank](/producten/flexibele-tanks/uan-tanks/).'],
      cta: 'offerte'
    },
    sections: [
      {
        h: 'How a manure bag works',
        p: [
          'A manure bag is a closed, flexible tank made of lacquered, PVC-coated fabric of 1,300 g/m², with a tensile strength of 4,300 N/5 cm. According to the manufacturer, the fabric is specially designed for contact with natural fertilisers and digestate, and it limits gas and odour emissions.',
          'The bag has a vent and no mixer. According to the manufacturer, the material withstands −30 °C to +70 °C. There is a 10-year factory warranty on leak-tightness. When empty, you fold the bag up and can reuse it somewhere else.'
        ],
        image: { src: IMG + 'farmer-s-3.jpg', alt: 'Two manure bags on a farmyard, seen from above', caption: 'Two manure bags on a level surface.' }
      },
      {
        h: 'What to look out for when installing',
        list: [
          'A level surface without sharp stones.',
          'Access for the slurry tanker or pump.',
          'Distances to ditches, buildings and neighbours: ask the municipality what applies to your location.',
          'Check the bag and the connections regularly for damage.'
        ]
      },
      {
        h: 'Which rules apply to manure storage?',
        p: ['Check which rules apply to your farm with your municipality or environmental service. The official rules are about a manure basin (mestbassin); a manure bag is not mentioned separately. This is what IPLO, the Dutch government information point, states (in Dutch):'],
        list: [
          'The soil rules for storing slurry, digestate or thin fraction in a manure basin are in paragraph 4.86 of the Besluit activiteiten leefomgeving. The basin must be leak-tight, and the connections for filling, draining and stirring as far as possible too. Source: [IPLO, soil rules](https://iplo.nl/regelgeving/regels-voor-activiteiten/opslaan-drijfmest-digestaat-dunne-fractie/regels-bodem/).',
          'Liner for a manure basin must be certified according to an assessment guideline such as BRL-K519, BRL-K537, BRL-K538, BRL-K546 or BRL-1149. Such liner is recognisable by a stamp with the code MB. Source: [IPLO, soil rules](https://iplo.nl/regelgeving/regels-voor-activiteiten/opslaan-drijfmest-digestaat-dunne-fractie/regels-bodem/).',
          'Since 1 January 2024 there is no longer an inspection obligation for manure basins. You must still check the basin regularly yourself for leaks and damage. Source: [IPLO, storing manure](https://iplo.nl/thema/toepassing-regels-praktijk/veehouderijen/opslaan-mest-wanneer-welke-regels-gelden/).',
          'Storing more than 750 m² or 2,500 m³ of slurry, digestate or thin fraction in a manure basin requires an environmental permit, unless the storage already falls under the livestock farm permit. Source: [IPLO, storing manure](https://iplo.nl/thema/toepassing-regels-praktijk/veehouderijen/opslaan-mest-wanneer-welke-regels-gelden/).'
        ],
        callout: { t: 'Liner and certificate', d: 'Ask for the liner certificate with every manure bag. We will check this with the manufacturer for you.' },
        after: ['More explanation is in [extra manure storage: rules and tips](/kennisbank/mest-en-uan-flexibel-opslaan/).']
      }
    ]
  },
  'uan-tanks': {
    top: {
      h: 'Liquid fertiliser tank: capacity and dimensions',
      p: ['The Farmer type U comes in thirteen sizes from 10 to 265 m³. From 100 m³ the tank has an extra filling connection.'],
      table: {
        head: ['Capacity', 'Dimensions (l × w)', 'Filling connections'],
        rows: [
          ['10 m³', '5.81 × 3.20 m', '1'], ['20 m³', '5.81 × 5.30 m', '1'], ['25 m³', '8.77 × 4.30 m', '1'], ['30 m³', '8.77 × 5.00 m', '1'],
          ['50 m³', '8.77 × 7.10 m', '1'], ['60 m³', '8.77 × 8.30 m', '1'], ['75 m³', '11.74 × 6.60 m', '1'], ['100 m³', '11.74 × 9.00 m', '2'],
          ['155 m³', '14.70 × 10.40 m', '2'], ['200 m³', '14.70 × 13.50 m', '2'], ['210 m³', '14.70 × 14.10 m', '2'], ['250 m³', '17.67 × 14.00 m', '2'],
          ['265 m³', '17.67 × 14.80 m', '2']
        ],
        note: 'Dimensions according to the manufacturer\'s price list. The price depends on the size: you will receive a quote.'
      },
      after: ['See also the [Farmer type U](/producten/flexibele-tanks/uan-tanks/farmer-u-uan-tank/) with all specifications. For slurry and digestate there is the [manure bag](/producten/flexibele-tanks/mest-en-slurrytanks/).'],
      cta: 'offerte'
    },
    sections: [
      {
        h: 'How the tank works',
        p: [
          'The tank is made of polyester fabric that is PVC-coated and lacquered on both sides: UV-resistant and cadmium-free, 1,300 g/m², with a tensile strength of 4,400 N/5 cm. According to the manufacturer, it withstands frost down to −30 °C and temperatures up to +70 °C.',
          'You fill and empty the tank through a 3" connection; there is a 2" vent. Extra connections are possible in almost any position. According to the manufacturer\'s product page, there is a 10-year warranty on leak-tightness.'
        ]
      },
      {
        h: 'Containment membrane as a second tank wall',
        p: ['The manufacturer advises placing the tank in an additional containment membrane. If the tank leaks, the fertiliser stays inside the membrane. The membrane is available as an option.'],
        image: { src: IMG + 'farmer-u-2.jpg', alt: 'Liquid fertiliser tank in a green containment membrane', caption: 'The tank in a containment membrane as a second tank wall.' }
      },
      {
        h: 'What to look out for',
        list: [
          'Which fertiliser: according to the manufacturer, suitable for liquid mineral fertilisers with a pH of 3 to 10 and an alcohol content below 4%.',
          'A level surface without sharp stones.',
          'Access for filling and emptying.',
          'Check which rules apply to your farm with your municipality or environmental service.'
        ],
        after: ['More explanation is in [extra manure storage: rules and tips](/kennisbank/mest-en-uan-flexibel-opslaan/).']
      }
    ]
  },
  'mobiele-watertanks': {
    sections: [
      {
        h: 'Compare all tanks for water on location',
        p: ['Does the water need to stay in one place, or do you need more than fits on a trailer? On the page [temporary water storage and mobile water supply](/kennisbank/tijdelijke-wateropslag-op-de-bouwplaats/) you can compare all tanks: from 500 litres to 300 m³, for construction sites, events, agriculture and fire water. For a swimming pool, read [storing swimming pool water temporarily](/kennisbank/zwembadwater-tijdelijk-opslaan/).']
      }
    ]
  },
  'brandstoftanks': {
    sections: [
      {
        h: 'Containment under the fuel tank',
        p: [
          'The [flexible fuel tank Fuelbase XSD](/producten/flexibele-tanks/brandstoftanks/fuelbase-brandstoftank/) comes in 200, 500 and 900 litres. That page lists all sizes and specifications.',
          'According to the manufacturer, the Fuelbase XSD must stand in a spill tray that holds at least 110% of the tank volume: 220 litres for the 200-litre tank, 550 litres for 500 litres and 990 litres for 900 litres. The tank must also fit in it comfortably. We agree the right [flexible spill tray](/flexibele-lekbak/) with you.',
          'Which rules apply to diesel on a construction site or at a generator is explained in [Storing diesel temporarily on site](/kennisbank/brandstof-tijdelijk-opslaan-op-locatie/).'
        ]
      }
    ]
  },
  'wasmatten-voertuigen': {
    sections: [
      {
        h: 'Wash mat for a lorry, bus or agricultural vehicle',
        image: { src: IMG + 'wasmat-met-oprijstroken.jpg', alt: 'Wash mat with red drive-on strips', caption: 'Standard wash mat with drive-on strips. For larger vehicles the manufacturer makes a custom wash mat.' },
        p: [
          'The 6 × 3 m and 8 × 4 m wash mats are intended for cars, vans and other small vehicles. For motorcycles there is the 2.6 × 1.5 m wash mat.',
          'Do you wash lorries, buses, tractors or other agricultural vehicles? Then have a [custom-made wash mat](/producten/opvang-en-spill-containment/wasmatten-voertuigen/wasmat-op-maat/) made. Send us the dimensions of the largest vehicle and you will receive a quote.'
        ]
      }
    ]
  },
  'maatwerk': {
    sections: [
      {
        h: 'Frequently requested custom work',
        image: { src: IMG + 'opvangbak-aggregaat.jpg', alt: 'Generator in a flexible spill tray in black EVA', caption: 'A spill tray under a generator. A non-standard size around a machine is available on request.' },
        p: ['A custom version is possible for these products. The product page has the details and lets you request a quote directly.'],
        list: [
          '[Custom-made wash mat](/producten/opvang-en-spill-containment/wasmatten-voertuigen/wasmat-op-maat/) for lorries, buses and agricultural vehicles',
          '[Custom tarpaulin or cover](/producten/overige-oplossingen/dekzeilen-en-hoezen/dekzeil-op-maat/) for machines, installations and storage',
          '[Flexible spill tray](/flexibele-lekbak/) in a non-standard size, for example around a machine'
        ]
      }
    ]
  },
  'decontaminatiebaden-personen': {
    sections: [
      {
        h: 'How the decontamination bath is set up',
        p: ['The bath has inflatable edges 20 cm high. You unfold it, inflate the edges and the bath is ready for use. After deployment you deflate it, fold it up and take it with you.'],
        image: { src: IMG + 'decontaminatiemat-personen-3.jpg', alt: 'Personnel decontamination bath with inflatable edges, empty', caption: 'The decontamination bath, empty and with inflated edges.' }
      }
    ]
  },
  'afvalwatertanks': {
    sections: [
      {
        h: 'Storing waste water temporarily',
        p: ['The Waterbase W is a closed, portable tank for waste water and dirty water. It needs no fixed anchoring and, according to the manufacturer, can be set up in about 30 minutes. Compare all tanks for water on site under [temporary water storage](/kennisbank/tijdelijke-wateropslag-op-de-bouwplaats/).'],
        image: { src: IMG + 'waterbase-w-3.jpg', alt: 'Filled flexible waste water tanks side by side on a site', caption: 'Several filled Waterbase W tanks side by side.' }
      }
    ]
  },
  'geluidsabsorberende-matten': {
    sections: [
      {
        h: 'How to build a noise barrier',
        p: ['You attach the Exnoiser mats to construction fences, scaffolding or other structures. This creates a temporary noise barrier around a construction site, drilling site or installation.'],
        image: { src: IMG + 'exnoiser-3.jpg', alt: 'Technician hanging an Exnoiser sound mat on a screen', caption: 'An Exnoiser mat being hung up.' }
      }
    ]
  },
  'flexibele-opvangbakken': {
    top: {
      h: 'Which size for 1, 2, 3, 4, 6 or 10 IBCs?',
      p: ['An IBC usually holds 1,000 litres. Under PGS 15, containment must be at least 110% of the largest container: for full 1,000-litre IBCs that is 1,100 litres. All sizes below hold more. According to the manufacturer, at least 110% of the largest IBC remains, even with the IBCs in the tray. How to calculate it is explained under [PGS 15 and the 110% rule](#pgs-15-and-the-110-rule).'],
      cta: true,
      table: {
        cls: 'kb-table--sizes',
        head: ['Number of IBCs', 'Dimensions (l × w × h)', 'Containment capacity', 'Starter (PVC)', 'Plus (EVA)'],
        rows: [
          ['1 IBC', '2.16 × 1.60 × 0.35 m', '1,149 litres', '[{prijs:opvangbak-starter-1-ibc}](/flexibele-lekbak/opvangbak-starter-1-ibc/)', '[{prijs:opvangbak-1-ibc}](/flexibele-lekbak/opvangbak-1-ibc/)'],
          ['2 IBCs', '2.50 × 2.16 × 0.35 m', '1,795 litres', '[{prijs:opvangbak-starter-2-ibc}](/flexibele-lekbak/opvangbak-starter-2-ibc/)', '[{prijs:opvangbak-2-ibc}](/flexibele-lekbak/opvangbak-2-ibc/)'],
          ['3 IBCs', '3.69 × 1.75 × 0.35 m', '2,147 litres', '[{prijs:opvangbak-starter-3-ibc}](/flexibele-lekbak/opvangbak-starter-3-ibc/)', '[{prijs:opvangbak-3-ibc}](/flexibele-lekbak/opvangbak-3-ibc/)'],
          ['4 IBCs (in a row)', '5.20 × 1.40 × 0.35 m', '2,420 litres', '[{prijs:opvangbak-starter-4-ibc}](/flexibele-lekbak/opvangbak-starter-4-ibc/)', '[{prijs:opvangbak-4-ibc}](/flexibele-lekbak/opvangbak-4-ibc/)'],
          ['6 IBCs', '3.69 × 2.95 × 0.35 m', '3,619 litres', '[{prijs:opvangbak-starter-6-ibc}](/flexibele-lekbak/opvangbak-starter-6-ibc/)', '[{prijs:opvangbak-6-ibc}](/flexibele-lekbak/opvangbak-6-ibc/)'],
          ['10 IBCs', '5.95 × 2.95 × 0.35 m', '5,836 litres', '[{prijs:opvangbak-starter-10-ibc}](/flexibele-lekbak/opvangbak-starter-10-ibc/)', '[{prijs:opvangbak-10-ibc}](/flexibele-lekbak/opvangbak-10-ibc/)']
        ],
        note: 'Prices per unit, {btw}, excluding transport. Click a price to order.'
      },
      after: [
        '**Starter (PVC)** is economical and intended for short-term contact with, for example, engine oil, antifreeze and battery acid. **Plus (EVA)** is stronger, suitable for diesel (petrol: up to 6 months of contact) and has a 7-year factory warranty.',
        'Are the IBCs outdoors? Rainwater in the tray reduces the containment capacity. Choose a larger size or place the storage under a roof. Need more IBCs or a different size? [Request a quote](/offerte-aanvragen/) or [request a custom size](/maatwerk-aanvragen/).'
      ]
    },
    sections: [
      {
        h: 'How does a flexible spill tray work?',
        p: [
          'The floor and the raised edges together form one tray. If something leaks from an IBC, a drum or a machine, it stays within the edges. You then vacuum or pump up the liquid and dispose of it as required for that substance.',
          'We supply the spill trays in two versions. The **Plus** is made of polyester fabric with an EVA coating of 1,365 g/m². According to the manufacturer, this is stronger and more chemically resistant than the 650 to 900 g/m² PVC fabric often used for standard spill trays. The **Starter** is the economical version in 900 g/m² PVC fabric, intended for short-term contact with chemicals. Read more in [PVC or EVA spill berm: what is the difference?](/kennisbank/verschil-pvc-en-eva-lekbak/)'
        ],
        image: { src: IMG + 'opvangbak-leeg.jpg', alt: 'Empty flexible spill tray with raised edges', caption: 'An empty spill tray: the floor and the raised edges together form the tray.' }
      },
      {
        h: 'Choosing an IBC spill tray in five questions',
        steps: [
          { t: 'How many IBCs are there at the same time?', d: 'Count what stands there at the busiest moment, not the average. Also think of full IBCs that are put down temporarily during a delivery.' },
          { t: 'Which liquid do they contain?', d: 'Get the safety data sheet. The material of the tray must be resistant to the substance.' },
          { t: 'How much containment capacity is needed?', d: 'Use the 110% rule from PGS 15. How that works is explained below.' },
          { t: 'Indoors or outdoors?', d: 'Outdoors, rainwater gets into the tray. That reduces the containment capacity.' },
          { t: 'How much space is there?', d: 'Measure the floor: length, width and the passage for the pallet truck or forklift. The dimensions of the IBC itself are in [IBC dimensions](/kennisbank/ibc-afmetingen/).' }
        ]
      },
      {
        h: 'PGS 15 and the 110% rule',
        p: [
          'In the Netherlands, the guideline for storing packaged liquid hazardous substances is **PGS 15**. It requires containment of at least **110% of the volume of the largest container**. If 10% of the total volume is more, that 10% applies. Empty, uncleaned packaging does not count. Source: [IPLO, PGS 15 product containment (in Dutch)](https://iplo.nl/thema/externe-veiligheid/handleiding-publicatiereeks-gevaarlijke-stoffen/pgs-15-algemene-voorschriften/pgs-15-opslagvoorzieningen/pgs-15-productopvang-opslagvoorziening/).',
          'For full 1,000-litre IBCs it looks like this:'
        ],
        table: {
          head: ['Number of IBCs', 'Total volume', '110% of the largest', '10% of the total', 'Minimum required'],
          rows: [
            ['1', '1,000 litres', '1,100 litres', '100 litres', '1,100 litres'],
            ['2', '2,000 litres', '1,100 litres', '200 litres', '1,100 litres'],
            ['4', '4,000 litres', '1,100 litres', '400 litres', '1,100 litres'],
            ['10', '10,000 litres', '1,100 litres', '1,000 litres', '1,100 litres'],
            ['12', '12,000 litres', '1,100 litres', '1,200 litres', '1,200 litres']
          ],
          note: 'Only from twelve full IBCs in one containment facility does the 10% rule become decisive.'
        },
        after: [
          'Whether a spill tray is mandatory for your storage depends on the substance, the quantity and how it is stored. [When is a spill tray mandatory?](/kennisbank/wanneer-is-een-lekbak-verplicht/) explains it per situation, with the official sources.',
          'More worked examples, including drums, are in [Calculating containment capacity](/kennisbank/hoe-kies-je-de-juiste-opvangcapaciteit/).'
        ],
        callout: { t: 'Please note', d: 'This worked example assumes a tray without rainwater. The competent authority decides which requirements apply to your storage.' }
      },
      {
        h: 'Flexible or steel: what suits your situation?',
        p: ['A steel spill tray is a fine solution for a fixed location. A flexible tray is stronger where speed, space or moving it around matter.'],
        table: {
          head: ['Situation', 'Usually the best choice', 'Why'],
          rows: [
            ['Temporary storage or a changing workplace', 'Flexible', 'Set up quickly and cleared away again afterwards'],
            ['Little space or a non-standard size', 'Flexible', 'Can be custom-made, even around a machine'],
            ['Under a generator, pump or vehicle', 'Flexible', 'There are versions for generators, tanker trucks and lorries'],
            ['Fixed storage where a forklift drives in and out every day', 'Often steel', 'Better resistant to daily knocks and scraping'],
            ['Storage in a fire-resistant cabinet or room', 'According to the requirements for that storage', 'Discuss this with your adviser or the competent authority']
          ]
        }
      },
      {
        h: 'Is the spill tray resistant to my liquid?',
        p: ['That differs per substance and per version. For the Plus (EVA), the manufacturer has a resistance table stating for each liquid how the material holds up after two years of contact: A (good), B (moderate) or C (not suitable). Most oils and many chemicals score well, but not everything. Hydrochloric acid 32%, for example, is rated C. The Starter (PVC) is intended for short-term contact and, according to the manufacturer, is not suitable for petrol and diesel, among others.', 'For flammable liquids: according to the manufacturer, the Plus (EVA) is suitable for ATEX zone 2 (category 3G), including substances from subgroups IIA, IIB and IIC. The competent authority decides which requirements apply to your storage.'],
        callout: { t: 'Tip', d: 'Keep the safety data sheet (SDS) of the substance to hand. It states exactly which substance it is. Send it with your request and we will check the resistance for you.' }
      },
      {
        h: 'Use and inspection',
        list: [
          'Place the tray on a level surface without sharp stones or protrusions.',
          'Put IBCs and drums down carefully and do not slide them across the floor of the tray.',
          'Keep taps and dispensing points above the tray.',
          'Do not place substances that can react with each other in the same tray. The safety data sheet says which substances to keep apart.',
          'Check the tray regularly for damage and remove leaked liquid immediately.',
          'If the tray is outdoors, check for water after rain.'
        ]
      }
    ]
  }
};
