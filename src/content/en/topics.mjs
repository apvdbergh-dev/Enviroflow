// English version of src/content/nl/topics.mjs: same order, ids and products.
const IMG = '/assets/img/producten/';
export default [
  {
    id: 'vaten', slug: 'voor-vaten', tile: 'Spill tray for drums', tileText: '1, 2 or 4 drums of 200 litres', scene: 'opvangbak-4-vaten',
    seoTitle: 'Spill tray for 200 litre drums, 1 to 4 drums | EnviroFlow',
    seoDescription: 'Flexible spill tray for 1, 2 or 4 drums of 200 litres, in PVC or EVA. See sizes, containment capacity and prices and order online.',
    h1: 'Spill tray for 200 litre drums',
    image: { src: IMG + 'opvangbak-4-vaten.jpg', alt: 'Four drums in a low flexible spill tray of black EVA with orange bands' },
    intro: [
      'A spill tray for drums catches oil or chemicals when a drum leaks or something is spilled while dispensing. Our flexible spill trays for 1, 2 or 4 drums hold 226 to 412 litres and start at {prijs:opvangbak-starter-1-vat} excl. VAT.',
      'The tray is made of fabric, so it is light and folds up. Put it down where the drum is, and store it when you do not need it.'
    ],
    products: ['opvangbak-1-vat', 'opvangbak-2-vaten', 'opvangbak-4-vaten', 'opvangbak-starter-1-vat', 'opvangbak-starter-2-vaten', 'opvangbak-starter-4-vaten', 'opvangbak-efb-mini'],
    sizesTitle: 'Spill trays for drums: sizes and prices',
    sections: [
      {
        h: 'How much containment does a drum need?',
        p: ['For packaged hazardous liquids, the Dutch PGS 15 guideline asks for containment of at least 110% of the largest container, or 10% of the total volume if that is more. For a full 200 litre drum that is 220 litres. With more drums it works like this:'],
        table: {
          head: ['Number of full drums', 'Total volume', '110% of the largest drum', '10% of the total', 'Minimum needed'],
          rows: [['1', '200 litres', '220 litres', '20 litres', '220 litres'], ['2', '400 litres', '220 litres', '40 litres', '220 litres'], ['4', '800 litres', '220 litres', '80 litres', '220 litres'], ['12', '2,400 litres', '220 litres', '240 litres', '240 litres']],
          note: 'Only from twelve full 200 litre drums does the 10% rule decide how much containment is needed.'
        },
        after: ['All sizes on this page hold more than 220 litres. A different combination of drums or cans? Work it out with [calculate your spill tray](/lekbak-berekenen/). The rule and its official source are on [flexible spill tray: PGS 15 and the 110% rule](/flexibele-lekbak/).']
      },
      {
        h: 'Which spill tray suits your drums?',
        list: [
          '**1 drum:** the compact tray of 1.05 × 0.65 m fits next to a workbench or machine.',
          '**2 drums:** 1.90 × 0.65 m, with the drums side by side. Handy along a wall.',
          '**4 drums in a row:** 2.90 × 1.07 m with a wall of only 14 cm high. The low wall means you lift a drum less high.',
          '**More drums, or drums next to an IBC:** choose one of the larger sizes under [flexible spill trays](/flexibele-lekbak/), or tell us what you store. We will work out the size for you.',
          '**Jerrycans and bottles:** for these there is the low [EFB Mini](/flexibele-lekbak/opvangbak-efb-mini/).'
        ]
      },
      {
        h: 'PVC or EVA for oil and chemicals?',
        p: ['The PVC **Starter** is affordable and meant for short contact, for example with engine oil, antifreeze and battery acid. Do the drums contain diesel or other fuels, or will the tray stay in place for a long time? Then choose the EVA **Plus**. It is stronger, resistant to more substances and has a 7-year warranty on material and manufacturing defects. Read more about the [difference between PVC and EVA](/kennisbank/verschil-pvc-en-eva-lekbak/).'],
        callout: { t: 'Tip', d: 'Do you have the safety data sheet of the liquid? Send it along and we will check whether the material can handle it.' }
      },
      {
        h: 'Using the spill tray while dispensing',
        image: { src: IMG + 'opvangbak-vat-detail.jpg', alt: 'Close-up of a drum in a flexible spill tray', caption: 'Leaked liquid stays in the tray.' },
        list: ['Lay the tray on a flat floor without sharp objects.', 'Put the drum down gently and do not slide it across the base.', 'Keep the tap and the measuring jug above the tray.', 'Do not put substances that can react with each other in the same tray.', 'Remove leaked liquid straight away. The tray is meant for leaks, not for storage.']
      }
    ],
    faq: [
      { q: 'How large should a spill tray for a 200 litre drum be?', a: 'According to PGS 15 the containment must be at least 220 litres: 110% of 200 litres. The spill tray for 1 drum holds 226 litres and measures 1.05 × 0.65 × 0.35 m.' },
      { q: 'What does a spill tray for a drum cost?', a: 'A spill tray for 1 drum costs {prijs:opvangbak-starter-1-vat} excl. VAT in PVC and {prijs:opvangbak-1-vat} excl. VAT in EVA. For 4 drums you pay {prijs:opvangbak-starter-4-vaten} in PVC or {prijs:opvangbak-4-vaten} in EVA.' },
      { q: 'Can I fold up a spill tray for drums?', a: 'Yes. When it is empty and clean you fold the tray and put it on a shelf. That is not possible with a steel or plastic spill tray.' },
      { q: 'Can different drums share one spill tray?', a: 'Only if the substances cannot react with each other. The safety data sheet says which substances must be kept apart.' }
    ]
  },
  {
    id: 'voertuigen', slug: 'voor-voertuigen', tile: 'Spill tray for vehicles', tileText: 'Drive-in, up to 18.40 metres long', scene: 'opvangbak-voertuigen-tankwagen',
    seoTitle: 'Drive-in spill tray for tankers and trucks | EnviroFlow',
    seoDescription: 'Drive-in flexible spill tray for tankers, trucks and equipment. Up to 18.40 m long and 22,575 litres of containment. See sizes and prices.',
    h1: 'Drive-in spill tray for vehicles',
    image: { src: IMG + 'opvangbak-lang-leeg.jpg', alt: 'Long, empty flexible spill tray for vehicles' },
    intro: [
      'A drive-in spill tray catches fuel, oil or cargo leaking from a vehicle. You lay the wall flat, drive the vehicle in and put the wall back up. The trays are 9.50 to 18.40 metres long and hold 11,655 to 22,575 litres.',
      'Use them when loading and unloading a tanker, during maintenance, or when a leaking vehicle has to be parked safely.'
    ],
    products: ['opvangbak-voertuigen-tankwagen', 'opvangbak-voertuigen-lange-tankwagen', 'opvangbak-voertuigen-vrachtwagen', 'opvangbak-starter-voertuigen-tankwagen', 'opvangbak-starter-voertuigen-lange-tankwagen', 'opvangbak-starter-voertuigen-vrachtwagen'],
    sizesTitle: 'Drive-in spill trays: sizes and prices',
    sections: [
      {
        h: 'How does a vehicle drive into the spill tray?',
        steps: [
          { t: 'Roll out', d: 'Lay the tray on a flat surface without sharp stones.' },
          { t: 'Lay the wall flat', d: 'Remove the supports on the entry side so that the wall lies flat on the ground.' },
          { t: 'Drive in slowly', d: 'Drive straight into the tray at walking pace. Do not steer while the vehicle is standing still.' },
          { t: 'Raise the wall', d: 'Put the wall back up and slide the supports back in. The tray is now closed all around.' }
        ],
        after: ['According to the manufacturer a truck can drive over the base when the wall lies flat. Damage caused by driving in and out is not covered by the warranty, so drive carefully.']
      },
      {
        h: 'What length do you need?',
        p: ['Measure the vehicle from bumper to bumper and add space at both ends to walk past. All sizes are 3.69 m wide.'],
        table: {
          head: ['Spill tray', 'Length × width', 'Meant for', 'Containment'],
          rows: [
            ['[Tanker](/flexibele-lekbak/opvangbak-voertuigen-tankwagen/)', '9.50 × 3.69 m', 'Tanker', '11,655 litres'],
            ['[Long tanker](/flexibele-lekbak/opvangbak-voertuigen-lange-tankwagen/)', '15.20 × 3.69 m', 'Long tanker', '18,649 litres'],
            ['[Truck](/flexibele-lekbak/opvangbak-voertuigen-vrachtwagen/)', '18.40 × 3.69 m', 'Truck with semi-trailer', '22,575 litres']
          ]
        },
        after: ['Need a different size, for example for a forklift, a van or a loader? [Request a custom spill tray](/maatwerk-aanvragen/).']
      },
      {
        h: 'Spill tray or wash mat?',
        p: ['A drive-in spill tray has a 35 cm wall and is made to catch a large leak. Do you want to wash a car, motorcycle or van and collect the wash water? Then a [wash mat for vehicles](/producten/opvang-en-spill-containment/wasmatten-voertuigen/) with low edges is more practical. For cleaning vehicles after deployment there are [decontamination mats](/producten/opvang-en-spill-containment/decontaminatiematten-voertuigen/).']
      },
      {
        h: 'Which material for fuel?',
        p: ['If diesel or petrol could leak, choose the EVA **Plus**. According to the manufacturer the PVC **Starter** is not suitable for petrol and diesel, among others. Remove leaked fuel as soon as possible, within 72 hours at the latest. The tray is not meant for storage. For flammable liquids the manufacturer states that the Plus is suitable for ATEX zone 2. The competent authority decides which requirements apply to your site.', 'Whether containment is mandatory depends on the substance and the activity. Read [When is a spill tray mandatory?](/kennisbank/wanneer-is-een-lekbak-verplicht/).']
      }
    ],
    faq: [
      { q: 'Can a truck drive over a flexible spill tray?', a: 'Yes, according to the manufacturer. Remove the supports and lay the wall flat, then the vehicle can drive over the base. Always replace a tray with a cut or tear.' },
      { q: 'How large is a spill tray for a truck?', a: 'The largest standard size is 18.40 × 3.69 × 0.35 m and holds 22,575 litres. For a tanker there is a 9.50 m tray and for a long tanker one of 15.20 m.' },
      { q: 'What does a drive-in spill tray cost?', a: 'A spill tray for a tanker costs {prijs:opvangbak-starter-voertuigen-tankwagen} excl. VAT in PVC and {prijs:opvangbak-voertuigen-tankwagen} excl. VAT in EVA. The prices of the other sizes are in the table on this page.' },
      { q: 'What do I do with rainwater in the tray?', a: 'Rainwater reduces the containment capacity. Check the water for oil or fuel and dispose of it as permitted at your location. Empty the tray before you use it again.' }
    ]
  },
  {
    id: 'aggregaten', slug: 'voor-aggregaten', tile: 'Spill tray for generators', tileText: 'Also for pumps and machines', scene: 'opvangbak-aggregaat',
    seoTitle: 'Spill tray for generator, pump or machine | EnviroFlow',
    seoDescription: 'Flexible spill tray for under a generator, pump or machine. Catches diesel, oil and coolant. Two standard sizes, custom sizes available.',
    h1: 'Spill tray for generators, pumps and machines',
    image: { src: IMG + 'opvangbak-aggregaat.jpg', alt: 'Blue generator in a flexible spill tray of black EVA with orange bands' },
    intro: [
      'A generator contains diesel, engine oil and coolant. A spill tray underneath keeps a leak or spilled fuel off the ground. There are two standard sizes, holding 1,451 and 3,458 litres, from {prijs:opvangbak-starter-aggregaat} excl. VAT.',
      'The tray folds up, so it travels with the generator to the next project. It also fits under a pump, chiller or other equipment.'
    ],
    products: ['opvangbak-aggregaat', 'opvangbak-aggregaat-groot', 'opvangbak-starter-aggregaat', 'opvangbak-starter-aggregaat-groot'],
    sizesTitle: 'Spill trays for generators: sizes and prices',
    sections: [
      {
        h: 'Choosing the right size',
        steps: [
          { t: 'Measure the frame', d: 'Take the length and width of the frame, including protruding parts such as a fuel cap or hose connection.' },
          { t: 'Add space', d: 'Leave room all around, so that drips next to the machine also land in the tray and you can still reach it.' },
          { t: 'Check the tank volume', d: 'Look up how much diesel, oil and coolant it holds. The tray must be able to catch more than the largest tank contains.' },
          { t: 'Check the access', d: 'Is there room for the crane or forklift that puts the generator in place?' }
        ]
      },
      {
        h: 'Diesel? Choose EVA',
        p: ['Most generators run on diesel. The EVA **Plus** is suitable for that. According to the manufacturer the PVC **Starter** is not suitable for diesel and petrol; use it under machines where only short contact with, for example, engine oil or coolant is possible. The full overview is in [PVC or EVA spill tray](/kennisbank/verschil-pvc-en-eva-lekbak/).'],
        callout: { t: 'Mind the heat', d: 'According to the manufacturer the EVA fabric can handle −40 °C to +70 °C. Keep the exhaust and other hot parts away from the wall.' }
      },
      {
        h: 'A generator on the construction site',
        p: ['On a construction site or at an event a generator often stands on unpaved ground. A leak then soaks straight into the soil. With a spill tray the liquid stays in one place and you can pump it up.', 'Do you also store fuel? Read [storing diesel temporarily on site](/kennisbank/brandstof-tijdelijk-opslaan-op-locatie/) and see the [fuel tanks](/producten/flexibele-tanks/brandstoftanks/). Against noise there are [sound-absorbing mats](/producten/overige-oplossingen/geluidsabsorberende-matten/).']
      },
      {
        h: 'Outdoor use',
        list: ['After rain, check whether there is water in the tray. It reduces the containment capacity.', 'Do not simply pump away water with an oil film, but dispose of it as permitted at your location.', 'Lay the tray on a flat surface without sharp stones.', 'Check the fabric and the seams each time you move it.']
      }
    ],
    faq: [
      { q: 'Which spill tray fits under my generator?', a: 'There are two standard sizes: 2.91 × 1.50 m holding 1,451 litres and 5.20 × 2.00 m holding 3,458 litres. Measure the frame and leave room all around. If your generator does not fit, a custom size is possible.' },
      { q: 'Is a spill tray under a generator mandatory?', a: 'That depends on the location, the substance and the quantity. The article "When is a spill tray mandatory?" lists the Dutch rules per situation, with the official sources. In case of doubt the competent authority decides.' },
      { q: 'Is the spill tray resistant to diesel?', a: 'The EVA Plus is suitable for diesel. According to the manufacturer the PVC Starter is not.' },
      { q: 'Can the spill tray be made to measure?', a: 'Yes, a different size around a machine is possible on request. Tell us the length, width and wall height you need.' }
    ]
  }
];
