// Explanation shown below the products on a category page, per category id (English version of src/content/nl/category-guides.mjs).

const IMG = '/assets/img/producten/';

export default {
  'brandstoftanks': {
    sections: [
      {
        h: 'Containment under the fuel tank',
        p: [
          'According to the manufacturer, the Fuelbase XSD must stand in a spill tray that holds at least 110% of the tank volume: 220 litres for the 200-litre tank, 550 litres for 500 litres and 990 litres for 900 litres. The tank must also fit in it comfortably. We agree the right [flexible spill tray](/flexibele-lekbak/) with you.',
          'Which rules apply to diesel on a construction site or at a generator is explained in [Storing diesel temporarily on site](/kennisbank/brandstof-tijdelijk-opslaan-op-locatie/).'
        ]
      }
    ]
  },
  'flexibele-opvangbakken': {
    top: {
      h: 'Which size for 1, 2, 4 or 10 IBCs?',
      p: ['An IBC usually holds 1,000 litres. Under PGS 15, containment must be at least 110% of the largest container: for full 1,000-litre IBCs that is 1,100 litres. All sizes below hold more. According to the manufacturer, at least 110% of the largest IBC remains, even with the IBCs in the tray.'],
      table: {
        cls: 'kb-table--sizes',
        head: ['Number of IBCs', 'Dimensions (l × w × h)', 'Containment capacity', 'Starter (PVC)', 'Plus (EVA)'],
        rows: [
          ['1 IBC', '2.16 × 1.60 × 0.35 m', '1,149 litres', '[{prijs:opvangbak-starter-1-ibc}](/flexibele-lekbak/opvangbak-starter-1-ibc/)', '[{prijs:opvangbak-1-ibc}](/flexibele-lekbak/opvangbak-1-ibc/)'],
          ['2 IBCs', '2.50 × 2.16 × 0.35 m', '1,795 litres', '[{prijs:opvangbak-starter-2-ibc}](/flexibele-lekbak/opvangbak-starter-2-ibc/)', '[{prijs:opvangbak-2-ibc}](/flexibele-lekbak/opvangbak-2-ibc/)'],
          ['4 IBCs (in a row)', '5.20 × 1.40 × 0.35 m', '2,420 litres', '[{prijs:opvangbak-starter-4-ibc}](/flexibele-lekbak/opvangbak-starter-4-ibc/)', '[{prijs:opvangbak-4-ibc}](/flexibele-lekbak/opvangbak-4-ibc/)'],
          ['10 IBCs', '5.95 × 2.95 × 0.35 m', '5,836 litres', '[{prijs:opvangbak-starter-10-ibc}](/flexibele-lekbak/opvangbak-starter-10-ibc/)', '[{prijs:opvangbak-10-ibc}](/flexibele-lekbak/opvangbak-10-ibc/)']
        ],
        note: 'Prices per unit, {btw}, excluding transport. Click a price to order.'
      },
      after: [
        '**Starter (PVC)** is economical and intended for short-term contact with, for example, engine oil, antifreeze and battery acid. **Plus (EVA)** is stronger, also suitable for diesel and petrol, and has a 7-year factory warranty.',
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
          { t: 'How much containment capacity is needed?', d: 'Use the 110% rule from PGS 15. The worked example is below.' },
          { t: 'Indoors or outdoors?', d: 'Outdoors, rainwater gets into the tray. That reduces the containment capacity.' },
          { t: 'How much space is there?', d: 'Measure the floor: length, width and the passage for the pallet truck or forklift. The dimensions of the IBC itself are in [IBC dimensions](/kennisbank/ibc-afmetingen/).' }
        ]
      },
      {
        h: 'Worked example: how much containment do you need for your IBCs?',
        p: ['Under PGS 15, containment must be at least 110% of the volume of the largest container. If 10% of the total volume is more, that 10% applies. For full 1,000-litre IBCs it looks like this:'],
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
        after: ['More examples, including drums, are in [Calculating containment capacity](/kennisbank/hoe-kies-je-de-juiste-opvangcapaciteit/).'],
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
        p: ['That differs per substance and per version. For the Plus (EVA), the manufacturer has a resistance table stating for each liquid how the material holds up after two years of contact: A (good), B (moderate) or C (not suitable). Most oils and many chemicals score well, but not everything. Hydrochloric acid 32%, for example, is rated C. The Starter (PVC) is intended for short-term contact and, according to the manufacturer, is not suitable for petrol and diesel, among others.'],
        callout: { t: 'Tip', d: 'Keep the safety data sheet (SDS) of the substance to hand. It states exactly which substance it is. Send it with your request and we will check the resistance for you.' }
      },
      {
        h: 'What do the rules say?',
        p: [
          'In the Netherlands, the guideline for storing packaged liquid hazardous substances is **PGS 15**. It requires containment of at least **110% of the volume of the largest container**. If 10% of the total volume is more, that 10% applies. Empty, uncleaned packaging does not count. Source: [IPLO, PGS 15 product containment (in Dutch)](https://iplo.nl/thema/externe-veiligheid/handleiding-publicatiereeks-gevaarlijke-stoffen/pgs-15-algemene-voorschriften/pgs-15-opslagvoorzieningen/pgs-15-productopvang-opslagvoorziening/).',
          'Whether a spill tray is mandatory for your storage depends on the substance, the quantity and how it is stored. [When is a spill tray mandatory?](/kennisbank/wanneer-is-een-lekbak-verplicht/) explains it per situation, with the official sources. Worked examples are in [Calculating containment capacity](/kennisbank/hoe-kies-je-de-juiste-opvangcapaciteit/).'
        ]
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
    ],
    faq: [
      { q: 'What else is a flexible spill tray called?', a: 'A flexible spill tray is also called a foldable spill tray, portable spill tray, flexible containment berm or spill containment berm.' },
      { q: 'How long does a flexible spill tray last?', a: 'The manufacturer gives a 7-year warranty on the Plus version in EVA. How long a spill tray lasts in practice depends on use, the liquid and whether it is indoors or outdoors.' },
      { q: 'How many litres must an IBC spill tray hold?', a: 'For one full 1,000-litre IBC at least 1,100 litres (110% of the largest container, under PGS 15). The spill tray for 1 IBC holds 1,149 litres.' },
      { q: 'Can I put several IBCs in one spill tray?', a: 'Yes, if the tray is large enough: at least 110% of the largest IBC, or 10% of the total volume if that is more. For 2 to 11 full 1,000-litre IBCs that is 1,100 litres.' },
      { q: 'Can I put IBCs with different substances in one tray?', a: 'Only if the substances do not react with each other. Check the safety data sheet or ask us.' },
      { q: 'Can a flexible spill tray stand outdoors?', a: 'Yes. According to the manufacturer, the EVA fabric of the Plus version remains usable from −40 °C to +70 °C. Keep in mind that rainwater reduces the available containment capacity.' },
      { q: 'Is a flexible spill tray suitable for flammable liquids?', a: 'According to the manufacturer, the Plus version in EVA is suitable for ATEX zone 2 (category 3G), including substances from subgroups IIA, IIB and IIC. The Starter in PVC is not suitable for petrol and diesel. The competent authority decides which requirements apply to your storage.' }
    ]
  }
};
