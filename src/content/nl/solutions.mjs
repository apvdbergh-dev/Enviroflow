// Oplossingspagina's: probleem → waar let u op → mogelijke oplossingen → passende producten → CTA.
// 'categories' verwijst naar categorie-id's uit src/data/categories.json.
export default [
  {
    slug: 'ibc-en-vaten-veilig-opslaan',
    tile: "Ik wil IBC's of vaten veilig opslaan",
    teaser: "Welke opvangbak past onder 1 tot 10 IBC's of een paar vaten, en hoeveel liter moet hij kunnen opvangen?",
    title: "IBC's en vaten veilig opslaan",
    seoTitle: "IBC's en vaten veilig opslaan: waar let u op? | EnviroFlow",
    seoDescription: "IBC's of vaten met olie of chemicaliën veilig opslaan? Lees waar u op let en welke flexibele opvangbak of lekbak bij uw situatie past.",
    problem: [
      "Een IBC of vat kan lekken door een beschadiging, een losse kraan of een fout bij het aftappen. Zonder opvang komt de vloeistof op de vloer, in de bodem of in het riool.",
      "Voor de opslag van gevaarlijke stoffen in verpakking gelden bovendien regels, bijvoorbeeld uit PGS 15."
    ],
    attention: [
      'Welke vloeistof slaat u op, en is de opvangbak daartegen bestand?',
      "Hoeveel IBC's of vaten staan er, en hoeveel opvangcapaciteit is nodig?",
      'Staat de opslag binnen of buiten (regenwater in de opvangbak)?',
      'Is de opslag tijdelijk of permanent, en moet hij verplaatsbaar zijn?',
      'Hoeveel ruimte is er beschikbaar?'
    ],
    more: "Welke maat u nodig heeft voor 1, 2, 4 of 10 IBC's, met een rekenvoorbeeld, ziet u op de pagina [flexibele lekbak](/flexibele-lekbak/). Staan er vaten? Bekijk de [lekbakken voor vaten](/flexibele-lekbak/voor-vaten/).",
    categories: ['flexibele-opvangbakken', 'maatwerk'],
    sources: [{ label: 'Publicatiereeks Gevaarlijke Stoffen (PGS 15)', url: 'https://publicatiereeksgevaarlijkestoffen.nl/' }]
  },
  {
    slug: 'tijdelijke-wateropslag',
    // Samengevoegd met het kennisbankartikel (december 2026): /oplossingen/tijdelijke-wateropslag/ verwijst daarheen door.
    href: '/kennisbank/tijdelijke-wateropslag-op-de-bouwplaats/',
    tile: 'Ik heb tijdelijke wateropslag nodig',
    teaser: "Water op een bouwplaats, bij een evenement of tijdens een storing: gesloten en open tanks vergeleken.",
    title: 'Tijdelijke wateropslag',
    seoTitle: 'Tijdelijke wateropslag met een flexibele tank | EnviroFlow',
    seoDescription: 'Tijdelijk water opslaan op de bouwplaats, bij een evenement of tijdens een storing? Bekijk de mogelijkheden met flexibele en open tanks.',
    problem: [
      'Bij projecten, evenementen, storingen of droogte is vaak tijdelijk water nodig op een plek zonder (voldoende) aansluiting. Een vaste tank bouwen is dan te duur of te traag.'
    ],
    attention: [
      'Om welk water gaat het: drinkwater, proceswater, regenwater of bluswater?',
      'Hoeveel water heeft u nodig, en hoe snel moet het beschikbaar zijn?',
      'Is de ondergrond vlak en draagkrachtig genoeg voor een gevulde tank?',
      'Moet de tank verplaatsbaar zijn?'
    ],
    categories: ['industriele-water-en-buffertanks', 'open-zelfdragende-tanks', 'mobiele-watertanks', 'drinkwatertanks'],
    sources: []
  },
  {
    slug: 'bluswatervoorziening',
    tile: 'Ik zoek bluswatervoorziening',
    teaser: "Een eigen voorraad van 50 tot 300 m³, of een open tank voor een tijdelijke locatie.",
    title: 'Bluswatervoorziening',
    seoTitle: 'Bluswatervoorziening met een brandwatertank | EnviroFlow',
    seoDescription: 'Onvoldoende bluswater op uw locatie? Lees waar u op let bij een bluswatervoorziening en bekijk flexibele brandwatertanks.',
    problem: [
      'Niet elke locatie heeft voldoende bluswater uit het waterleidingnet of uit open water. De brandweer of veiligheidsregio kan dan een eigen bluswatervoorziening vragen.'
    ],
    attention: [
      'Welke inhoud en aansluitingen vraagt de brandweer of veiligheidsregio?',
      'Is de tank bereikbaar voor brandweervoertuigen?',
      'Is de voorziening tijdelijk (bijvoorbeeld tijdens de bouw) of permanent?',
      'Is er voldoende vlakke ruimte voor de tank?'
    ],
    more: 'Een vaste voorraad bluswater regelt u met een [bluswatertank](/producten/flexibele-tanks/brandwatertanks/) van 50 tot 300 m³. Alleen tijdelijk bluswater nodig, bijvoorbeeld tijdens de bouw? Vergelijk de tanks voor [tijdelijke wateropslag](/kennisbank/tijdelijke-wateropslag-op-de-bouwplaats/).',
    sections: [
      { h: 'Vaste voorraad of tijdelijk bluswater?', p: [
        'Voor een vaste voorraad is er de Waterbase F: een gesloten tank van 50 tot 300 m³ met verwarmingsmatten en isolatie, zodat het water ook bij vorst bruikbaar blijft. Er zijn geen bouwwerkzaamheden nodig; de tank ligt op een vlakke ondergrond, bijvoorbeeld een verdicht zandbed.',
        'Voor een bouwproject, een evenement of de renovatie van een bestaande bluswatertank is een open tank zonder frame vaak praktischer. De Hydronion is er van 5.000 tot 25.000 liter en is volgens de fabrikant in twee minuten opgezet.'] },
      { h: 'Zo pakt u het aan', list: [
        'Vraag de brandweer of veiligheidsregio welke inhoud en aansluitingen nodig zijn, en hoe ver de tank van het gebouw mag staan.',
        'Meet de vlakke ruimte. Een tank van 50 m³ is 8,78 × 7,45 meter, een tank van 300 m³ is 20,50 × 11,86 meter.',
        'Controleer of brandweervoertuigen bij de tank kunnen komen.',
        'Stuur het advies van de brandweer mee met uw aanvraag. Dan zoeken wij de tank die erbij past.'],
        after: 'Wie de eisen bepaalt en hoe de tank vorstvrij blijft, leest u in [Bluswatervoorziening regelen](/kennisbank/bluswatervoorziening-met-een-flexibele-tank/).' }
    ],
    categories: ['brandwatertanks', 'open-zelfdragende-tanks'],
    sources: []
  },
  {
    slug: 'brandstofopslag-op-locatie',
    tile: 'Ik zoek brandstofopslag op locatie',
    teaser: "Diesel bij een aggregaat of project, met opvang voor lekkage bij het tanken.",
    title: 'Brandstofopslag op locatie',
    seoTitle: 'Brandstofopslag op locatie: waar let u op? | EnviroFlow',
    seoDescription: 'Diesel of verwarmingsolie tijdelijk opslaan op een project of bij een aggregaat? Lees waar u op let en bekijk flexibele brandstoftanks.',
    problem: [
      'Op bouwprojecten, bij noodstroom of tijdelijke verwarming moet brandstof dicht bij het gebruik worden opgeslagen. Lekkage van brandstof leidt snel tot bodemverontreiniging.',
      'Voor de opslag van vloeibare brandstoffen gelden regels, bijvoorbeeld uit PGS 30.'
    ],
    attention: [
      'Welke brandstof en hoeveel liter slaat u op?',
      'Is er opvang voor lekkages en morsingen bij het tanken?',
      'Hoe lang blijft de opslag staan?',
      'Welke eisen stelt het bevoegd gezag aan uw situatie?'
    ],
    more: 'Bekijk de [flexibele brandstoftank](/producten/flexibele-tanks/brandstoftanks/fuelbase-brandstoftank/) van 200, 500 of 900 liter. De regels en de benodigde opvang per tankmaat leest u in [Diesel tijdelijk opslaan op locatie](/kennisbank/brandstof-tijdelijk-opslaan-op-locatie/).',
    categories: ['brandstoftanks', 'flexibele-opvangbakken'],
    sources: [{ label: 'Publicatiereeks Gevaarlijke Stoffen (PGS 30)', url: 'https://publicatiereeksgevaarlijkestoffen.nl/' }]
  },
  {
    slug: 'mest-en-meststoffen-opslaan',
    tile: 'Ik wil mest of meststoffen opslaan',
    teaser: "Extra ruimte voor drijfmest, digestaat of UAN, zonder te bouwen.",
    title: 'Mest en meststoffen opslaan',
    seoTitle: 'Mest en meststoffen opslaan: waar let u op? | EnviroFlow',
    seoDescription: 'Extra opslag nodig voor drijfmest, digestaat of UAN? Lees waar u op let en bekijk flexibele mestzakken en UAN-tanks.',
    problem: [
      'Te weinig opslagcapaciteit voor drijfmest of digestaat, of vloeibare meststoffen die u in grotere hoeveelheden inkoopt: een vaste opslag bouwen is duur en kost tijd.'
    ],
    attention: [
      'Welke stof slaat u op: drijfmest, digestaat, slurry of UAN?',
      'Hoeveel kubieke meter extra opslag heeft u nodig?',
      'Is de ondergrond geschikt en is er ruimte op het erf?',
      'Welke regels gelden er bij uw gemeente of omgevingsdienst?'
    ],
    more: 'Voor drijfmest en digestaat is er de [mestzak](/producten/flexibele-tanks/mest-en-slurrytanks/), voor UAN en vloeibare kunstmest de [vloeibare meststoftank](/producten/flexibele-tanks/uan-tanks/).',
    sections: [
      { h: 'Mestzak of meststoftank?', p: [
        'Drijfmest, digestaat en andere natuurlijke meststoffen gaan in een mestzak: de Farmer type S, van 50 tot 300 m³. De zak is gesloten, wat volgens de fabrikant de uitstoot van gas en geur beperkt.',
        'UAN en andere vloeibare minerale meststoffen gaan in de Farmer type U, van 10 tot 265 m³. De fabrikant adviseert die tank in een extra opvangmembraan te zetten, als tweede tankwand.'] },
      { h: 'Zo pakt u het aan', list: [
        'Reken uit hoeveel maanden u moet overbruggen en hoeveel kubieke meter u tekortkomt.',
        'Kies een vlakke plek zonder scherpe stenen, bereikbaar voor de mesttank of pomp. Een mestzak van 50 m³ is 8,78 × 7,20 meter.',
        'Vraag bij uw gemeente of omgevingsdienst welke regels en afstanden voor uw plek gelden.',
        'Vraag naar het certificaat van de folie. Wij zoeken dat voor u uit.'],
        after: 'De officiële regels voor een mestbassin, met de bron erbij, staan in [Extra mestopslag zonder te bouwen](/kennisbank/mest-en-uan-flexibel-opslaan/).' }
    ],
    categories: ['mest-en-slurrytanks', 'uan-tanks'],
    sources: []
  },
  {
    slug: 'bescherming-tegen-wateroverlast',
    tile: 'Ik moet me beschermen tegen wateroverlast',
    teaser: "Een kering van 22, 45 of 89 centimeter hoog, die u ter plaatse met water vult.",
    title: 'Bescherming tegen wateroverlast',
    seoTitle: 'Bescherming tegen wateroverlast | Mobiele waterkering | EnviroFlow',
    seoDescription: 'Uw pand of terrein beschermen tegen wateroverlast? Lees waar u op let en bekijk mobiele waterkeringen en flood sleeves.',
    problem: [
      'Hevige regen, hoog water of een gesprongen leiding kan in korte tijd veel schade veroorzaken aan uw pand, voorraad of installaties.'
    ],
    attention: [
      'Welke ingangen, gevels of installaties wilt u beschermen?',
      'Over welke lengte moet de kering staan?',
      'Hoe snel moet de kering geplaatst kunnen worden, en door wie?',
      'Waar slaat u de kering op als hij niet nodig is?'
    ],
    sections: [
      { h: 'Welke hoogte past bij uw pand?', p: ['Een mobiele waterkering rolt u uit en vult u ter plaatse met water. De Exflooder is er in drie hoogtes:'], list: [
        '22 cm hoog: voor entrees, garagedeuren en andere lage openingen.',
        '45 cm hoog: voor bedrijfspanden en terreinen.',
        '89 cm hoog: voor hoger water. Gestapeld komt u boven de 140 cm.'],
        after: 'De modules zijn aan elkaar te koppelen tot de lengte die u nodig heeft. Leeg neemt de kering maar een paar procent van het volume in.' },
      { h: 'Zo pakt u het aan', list: [
        'Breng in kaart waar water binnenkomt: entrees, laaddeuren, kelderingangen en lage delen van het terrein.',
        'Meet hoeveel meter kering u nodig heeft en hoe hoog het water kan komen.',
        'Leg vast wie de kering plaatst, waar hij ligt opgeslagen en waar het vulwater vandaan komt.',
        'Oefen het één keer. Bij een echte calamiteit staat de kering er dan veel sneller.'],
        after: 'Een vergelijking met zandzakken en het hele stappenplan staan in [Uw bedrijf beschermen tegen wateroverlast](/kennisbank/je-bedrijf-beschermen-tegen-wateroverlast/).' }
    ],
    categories: ['mobiele-waterkeringen'],
    sources: []
  },
  {
    slug: 'oplossingen-voor-de-bouwplaats',
    tile: 'Ik zoek een oplossing voor mijn bouwplaats',
    teaser: "Opvang onder materieel, water en brandstof op locatie, en minder geluid voor de buren.",
    title: 'Oplossingen voor de bouwplaats',
    seoTitle: 'Oplossingen voor de bouwplaats | Opvang, water en geluid | EnviroFlow',
    seoDescription: 'Opvang onder materieel, brandstof en water op locatie of minder geluidsoverlast: bekijk flexibele oplossingen voor de bouwplaats.',
    problem: [
      'Op een bouwplaats komen veel vloeistoffen samen: brandstof voor materieel, olie, bluswater en proceswater. Daarnaast speelt vaak geluidsoverlast voor de omgeving.'
    ],
    attention: [
      'Staat er materieel of een aggregaat dat olie of brandstof kan lekken?',
      'Is er water nodig voor het werk of als bluswatervoorziening?',
      'Moet u geluidsoverlast voor omwonenden beperken?',
      'Hoe vaak verplaatst u de oplossing naar een volgend project?'
    ],
    more: "Water nodig op de bouwplaats? Lees alles over [tijdelijke wateropslag](/kennisbank/tijdelijke-wateropslag-op-de-bouwplaats/). Staan er IBC's met olie of chemicaliën? Bekijk de [flexibele lekbak](/flexibele-lekbak/). Onder een aggregaat of pomp past een [lekbak voor aggregaten](/flexibele-lekbak/voor-aggregaten/).",
    categories: ['flexibele-opvangbakken', 'brandstoftanks', 'industriele-water-en-buffertanks', 'geluidsabsorberende-matten'],
    sources: []
  }
];
