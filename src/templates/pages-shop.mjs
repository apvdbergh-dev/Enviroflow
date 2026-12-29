// Home, productoverzichten, productpagina's, winkelwagen, checkout, formulieren en keuzehulp.
import { esc, ph, icon, fmtEUR, media, productMedia, CARD_SIZES, priceBlock, faqBlock, fillPrices, faqWithPrices, sectionHtml, articleCard, adviceBlock, ctaBand, productCard, categoryCard, field, honeypot, formStatus, insightFields, solutionUrl, inclVat } from './ui.mjs';
import { isOrderable, hasRealPrice } from '../lib/catalog.mjs';
import { leadDays, isoDateIn } from '../lib/catalog-core.mjs';
import { T, isEn, getLang, localPath, numberLocale } from '../lib/i18n.mjs';
import { sceneBlock, headScene, headAttr, fitTool, poster } from './scenes.mjs';
import { terreinHint, TERREIN } from './pages-terrein.mjs';
import { sceneFor, applicationsFor, bermSpec, CATEGORY_SCENE, POSE } from '../lib/scene-spec.mjs';


/* ================================================================ HOME */
export function home(ctx) {
  const { site, groups, categories, products, solutions, sectors, urls } = ctx;
  const featured = products.filter((p) => isOrderable(p) && p.featured).slice(0, 4);
  const popular = categories.filter((c) => c.popular).slice(0, 8);
  const minPrice = (catId) => Math.min(...products.filter((p) => p.category === catId && typeof p.price === 'number' && !p.quoteOnly).map((p) => p.price));
  const catUrl = (id) => urls.category(ctx.categoryById[id]);

  // Kennisbank op de homepage: de drie nieuwste artikelen (bovenaan in src/content/<taal>/articles.mjs).
  const kbArticles = (ctx.articles || []).slice(0, 3);
  // Veelgestelde vragen: alleen feiten die elders op de site staan. Betaalwijzen, sectoren, levertijd en capaciteit
  // komen uit de gegevens, zodat de antwoorden meeveranderen.
  const listOf = (items) => (items.length > 1 ? `${items.slice(0, -1).join(', ')} ${T('en', 'and')} ${items[items.length - 1]}` : items.join(''));
  const nf = (n) => new Intl.NumberFormat(numberLocale()).format(n);
  const lekbakken = products.filter((p) => p.category === 'flexibele-opvangbakken');
  const caps = lekbakken.map((p) => p.attributes?.capacityL).filter((n) => typeof n === 'number');
  const lead = lekbakken.find((p) => p.leadTime)?.leadTime || '';
  const leadText = lead ? lead.charAt(0).toLowerCase() + lead.slice(1) : '';
  const homeFaq = [
    { q: T('Wat levert EnviroFlow?', 'What does EnviroFlow supply?'),
      a: T("EnviroFlow levert flexibele lekbakken voor IBC's, vaten, aggregaten en voertuigen, wasmatten en decontaminatiematten, flexibele tanks voor bluswater, drinkwater, brandstof, afvalwater, mest en UAN, mobiele waterkeringen en geluidsabsorberende matten. Standaardmaten bestelt u online; maatwerk is op aanvraag mogelijk.", 'EnviroFlow supplies flexible spill trays for IBCs, drums, generators and vehicles, wash mats and decontamination mats, flexible tanks for fire water, drinking water, fuel, waste water, manure and UAN, mobile flood barriers and sound-absorbing mats. Standard sizes can be ordered online; custom solutions are available on request.') },
    { q: T('Wat is een flexibele lekbak?', 'What is a flexible spill tray?'),
      a: T(`Een flexibele lekbak is een opvouwbare opvangbak van gecoat weefsel met opstaande randen. Hij vangt lekkages op onder IBC's, vaten, machines en voertuigen. Wij leveren hem in PVC en in EVA, met een opvangcapaciteit van ${nf(Math.min(...caps))} tot ${nf(Math.max(...caps))} liter.`, `A flexible spill tray is a foldable containment tray made of coated fabric with raised edges. It catches leaks under IBCs, drums, machines and vehicles. We supply it in PVC and in EVA, with a containment capacity from ${nf(Math.min(...caps))} to ${nf(Math.max(...caps))} litres.`) },
    { q: T('Wanneer is een lekbak verplicht?', 'When is a spill tray mandatory?'),
      a: T('Dat hangt af van wat u opslaat en hoeveel. Voor vloeibare gevaarlijke stoffen in verpakking, voor een bovengrondse dieseltank en voor een IBC die als opslagtank dient, schrijven de regels opvang voor. In de kennisbank staat het per situatie, met de officiële bron erbij.', 'That depends on what you store and how much. For packaged liquid hazardous substances, for an above-ground diesel tank and for an IBC used as a storage tank, the Dutch rules prescribe containment. The knowledge base explains it per situation, with the official source.') },
    { q: T('Kan ik online bestellen en hoe betaal ik?', 'Can I order online and how do I pay?'),
      a: T(`Ja. Producten met een prijs bestelt u direct in de webshop. U kunt betalen met: ${listOf(site.paymentMethods.map((m) => m.label))}. Voor de overige producten vraagt u een offerte aan.`, `Yes. Products with a price can be ordered directly in the webshop. You can pay with: ${listOf(site.paymentMethods.map((m) => m.label))}. For all other products, you request a quote.`) },
    { q: T('Wat zijn de verzendkosten en de levertijd?', 'What are the shipping costs and the delivery time?'),
      a: T(`De verzendkosten hangen af van het product, het formaat en het afleveradres. Na uw bestelling nemen wij contact met u op over de verzendkosten en de levering. De levertijd staat bij elk product.${leadText ? ` Voor de flexibele lekbakken: ${leadText}.` : ''} Wij leveren in Nederland.`, `Shipping costs depend on the product, the size and the delivery address. After your order we contact you about the shipping costs and the delivery. The delivery time is stated with each product.${leadText ? ` For the flexible spill trays: ${leadText}.` : ''} We deliver in the Netherlands.`) },
    { q: T('Leveren jullie ook maatwerk?', 'Do you also supply custom solutions?'),
      a: T('Ja. Past een standaardmaat niet, dan bekijken wij samen met de fabrikant wat mogelijk is. Denk aan een lekbak rond een specifieke machine of een tank voor een ruimte met beperkte hoogte.', 'Yes. If a standard size does not fit, we look at what is possible together with the manufacturer. For example a spill tray around a specific machine or a tank for a space with limited height.') },
    { q: T('Voor welke bedrijven werkt EnviroFlow?', 'Which businesses does EnviroFlow work for?'),
      a: T(`Voor bedrijven en organisaties in Nederland die met vloeistoffen werken. Per sector staan de oplossingen op een rij: ${listOf(sectors.map((x) => x.name))}.`, `For businesses and organisations in the Netherlands that work with liquids. The solutions are listed per sector: ${listOf(sectors.map((x) => x.name))}.`) },
    { q: T('Hoe krijg ik advies over de juiste oplossing?', 'How do I get advice on the right solution?'),
      a: T('Bel of mail ons met uw situatie, of gebruik de keuzehulp: zes korte vragen over uw vloeistof, de hoeveelheid en de locatie. U ziet direct welke oplossingen kunnen passen, en een specialist kijkt op verzoek mee.', 'Call or email us about your situation, or use the selection guide: six short questions about your liquid, the quantity and the location. You immediately see which solutions may fit, and a specialist can review it on request.') }
  ];
  const faq = faqBlock(homeFaq, T('Veelgestelde vragen over EnviroFlow', 'Frequently asked questions about EnviroFlow'));
  // Laagste online prijs van de flexibele lekbakken (uit de productdata, volgt de btw-schakelaar).
  const lekbakFrom = Math.min(...products.filter((p) => p.category === 'flexibele-opvangbakken' && hasRealPrice(p) && !p.quoteOnly).map((p) => p.price));
  const genTray = products.find((p) => p.id === 'opvangbak-aggregaat');
  const genDim = genTray.specs.afmetingen.replace(/\s*\(.*$/, '');
  const water = products.find((p) => p.slug === 'exflo-waterbase-d-plus');
  const tank = sceneFor(water);
  const lekbakUrl = catUrl('flexibele-opvangbakken');
  const cap = (from, to, cls, html) => `<div class="film__cap film__cap--${cls}" data-from="${from}" data-to="${to}">${html}</div>`;
  const reel = categories.filter((c) => c.imageSrc);

  const body = `
<section class="scene scene--pin film on-dark" aria-labelledby="h-hero" data-scene="${esc(JSON.stringify({ kind: 'home', from: 0, spec: { label: [genTray.specs.capaciteit, genDim] } }))}" data-first data-snaps="0,.3,.425,.63,.735,1" style="--len:620;--n:6">
  <div class="scene__pin">
    <picture class="scene__poster"><source media="(max-width: 959px)" srcset="${poster('home-m')}" width="1080" height="900"><img src="${poster('home')}" alt="${T('Aggregaat waaruit een druppel olie valt, boven een flexibele lekbak', 'Generator leaking a drop of oil, above a flexible spill tray')}" width="1600" height="900" fetchpriority="high" decoding="async"></picture>
    <canvas class="scene__cv" aria-hidden="true"></canvas>
    <div class="container">
      <div class="film__intro is-on" data-from="-1" data-to="0.07">
        <h1 id="h-hero">${T('Flexibele lekbakken en tanks voor veilige vloeistofopslag', 'Flexible spill trays and tanks for safe liquid storage')}</h1>
        <p class="lead">${T(`Van een <a href="${lekbakUrl}">lekbak voor IBC's</a> tot <a href="/kennisbank/tijdelijke-wateropslag-op-de-bouwplaats/">tijdelijke wateropslag</a> en brandwater-, brandstof- en mesttanks. Direct online te bestellen of met advies van een specialist.`, `From a <a href="${lekbakUrl}">spill tray for IBCs</a> to <a href="/kennisbank/tijdelijke-wateropslag-op-de-bouwplaats/">temporary water storage</a> and fire water, fuel and manure tanks. Order directly online or with advice from a specialist.`)}</p>
        <div class="btn-row"><a class="btn btn--accent btn--lg" href="#maatkiezer">${T('Vind uw lekbak', 'Find your spill tray')} ${icon('arrow')}</a><a class="btn btn--outline-light btn--lg" href="/offerte-aanvragen/?type=advies">${T('Vraag advies aan', 'Request advice')}</a></div>
        <a class="film__from" href="${lekbakUrl}">${T('Lekbakken vanaf', 'Spill trays from')} <b data-price-excl="${lekbakFrom}">${fmtEUR(lekbakFrom)}</b> <span data-vat-label>${ctx.t.pricesExcl}</span></a>
      </div>
      ${cap(.13, .34, 'open', `<h2>${T('Binnenin zit meer vloeistof dan u denkt', 'There is more liquid inside than you think')}</h2><p>${T('Diesel, motorolie en koelvloeistof. Eén losse slang of versleten pakking is genoeg.', 'Diesel, engine oil and coolant. One loose hose or worn gasket is enough.')}</p>`)}
      ${cap(.365, .445, 'drop', `<h2>${T('Het begint met één druppel', 'It starts with a single drop')}</h2>`)}
      ${cap(.69, .775, 'caught', `<h2>${T('In de lekbak.', 'In the spill tray.')}</h2>`)}
      ${cap(.86, 2, 'end', `<h2>${T('Alles lekt een keer. Wij vangen het op.', 'Everything leaks someday. We catch it.')}</h2><p>${T(`In beeld: de lekbak voor een aggregaat, ${genDim}, met ruimte voor ${genTray.specs.capaciteit}.`, `Shown here: the spill tray for a generator, ${genDim}, with room for ${genTray.specs.capaciteit}.`)}</p><div class="btn-row"><a class="btn btn--accent btn--lg" href="${lekbakUrl}">${T('Alle lekbakken en prijzen', 'All spill trays and prices')} ${icon('arrow')}</a><a class="btn btn--outline-light btn--lg" href="${urls.product(genTray)}">${T('Bekijk deze lekbak', 'View this spill tray')}</a></div>`)}
    </div>
    <p class="film__word" style="--w:0" data-from="0.455" data-to="0.55">${T('Op de vloer?', 'On the floor?')}</p>
    <p class="film__word" style="--w:1" data-from="0.52" data-to="0.615">${T('In de bodem?', 'In the soil?')}</p>
    <p class="film__word" style="--w:2" data-from="0.585" data-to="0.68">${T('In het riool?', 'In the sewer?')}</p>
    <ul class="film__pins" data-from="0.24" data-to="0.35" aria-hidden="true"><li data-pin="0"><span>${T('Brandstoftank', 'Fuel tank')}<small>${T('diesel', 'diesel')}</small></span></li><li data-pin="2"><span>${T('Oliefilter', 'Oil filter')}<small>${T('motorolie', 'engine oil')}</small></span></li><li data-pin="3"><span>${T('Radiateur', 'Radiator')}<small>${T('koelvloeistof', 'coolant')}</small></span></li></ul>
    <p class="film__hint is-on" data-from="-1" data-to="0.04" aria-hidden="true">${T('Scroll en volg de druppel', 'Scroll and follow the drop')}<i></i></p>
    <a class="scene__skip" href="#maatkiezer">${T('Direct naar de lekbakken', 'Straight to the spill trays')}</a>
  </div>
</section>
<section class="ticker" aria-label="${T('Waarom EnviroFlow', 'Why EnviroFlow')}"><div class="strap" aria-hidden="true"></div><div class="ticker__run">${[0, 1].map((k) => `<ul${k ? ' aria-hidden="true"' : ''}>${(isEn() ? ['Business specialist in liquid storage and containment', 'Delivery throughout the Netherlands', 'EVA spill trays: 7-year warranty on material and manufacturing defects', 'Custom-made possible', 'Order online', 'Personal advice'] : ['Zakelijke specialist in vloeistofopslag en opvang', 'Levering in heel Nederland', 'EVA-lekbakken: 7 jaar garantie op materiaal- en productiefouten', 'Maatwerk mogelijk', 'Online bestellen', 'Persoonlijk advies']).map((x) => `<li>${x}</li>`).join('')}</ul>`).join('')}</div><div class="strap" aria-hidden="true"></div></section>

${fitTool(ctx, { title: T('Welke lekbak past onder uw opslag?', 'Which spill tray fits under your storage?'), intro: T(`Kies wat u erin zet. U ziet de bak op ware schaal, met de prijs erbij. Meer weten over de 110%-regel? <a href="/lekbak-berekenen/">Bereken uw lekbak</a>.`, `Choose what you will put in it. You see the tray to scale, with its price. Want to know more about the 110% rule? <a href="/lekbak-berekenen/">Calculate your spill tray</a>.`) })}

<section class="reel reel--pin on-dark" aria-labelledby="h-groups" data-reel>
  <div class="reel__pin">
    <div class="container reel__head"><h2 id="h-groups">${T('Opvangen, opslaan, beschermen', 'Contain, store, protect')}</h2><p>${T('Het hele assortiment. Online te bestellen of op aanvraag, altijd met advies.', 'The full range. Order online or on request, always with advice.')}</p></div>
    <ul class="reel__track">
      ${groups.map((g) => `<li class="reel__item reel__item--sign"><a class="reel__sign" href="${urls.group(g)}">${icon({ opvang: 'tray', tanks: 'tank', mobiel: 'wave', overig: 'grid' }[g.id] || 'grid')}<span><strong>${esc(g.name)}</strong>${esc(g.short)}</span><em>${T(`${reel.filter((c) => c.group === g.id).length} soorten`, `${reel.filter((c) => c.group === g.id).length} types`)}</em></a></li>${reel.filter((c) => c.group === g.id).map((c) => `<li class="reel__item"><a class="reel__card" href="${urls.category(c)}">${media({ src: c.imageSrc, alt: c.image }, '4-3', false, CARD_SIZES)}<span class="reel__body"><strong>${esc(c.name)}</strong><span>${esc(c.short)}</span>${icon('arrow')}</span></a></li>`).join('')}`).join('')}
    </ul>
  </div>
</section>

<section class="section" aria-labelledby="h-problems">
  <div class="container">
    <div class="section-head"><h2 id="h-problems">${T('Waar loopt u tegenaan?', 'What challenge are you facing?')}</h2><p>${T('Kies de situatie die het best bij u past. Wij laten zien waar u op let en welke oplossingen passen.', 'Choose the situation that best matches yours. We show you what to look out for and which solutions fit.')}</p></div>
    <ul class="cases">${solutions.map((s) => `<li><a href="${solutionUrl(s)}"><span>${esc(s.tile)}</span>${icon('arrow')}</a></li>`).join('')}</ul>
  </div>
</section>

${sceneBlock({ ...tank, steps: [
    { from: 0, to: .4, h: T('Eén rol wordt een watertank', 'One roll becomes a water tank'), p: T('Uitrollen, slang eraan en vullen. Een frame is niet nodig.', 'Roll out, connect the hose and fill. No frame needed.') },
    { from: .42, to: .93, h: T(`Van ${tank.readout[0][0]} tot ${tank.readout.at(-1)[0]}`, `From ${tank.readout[0][0]} to ${tank.readout.at(-1)[0]}`), p: T('In beeld: de drinkwatertank Waterbase D Plus, elke maat op ware schaal naast een persoon van 1,80 meter.', 'Shown: the Waterbase D Plus drinking water tank, every size to scale next to a person of 1.80 metres.') },
    { from: .94, to: 2, h: T('Ook voor bluswater, brandstof, mest en afvalwater', 'Also for fire water, fuel, manure and waste water'), p: T('Elke vloeistof heeft een eigen uitvoering.', 'Each liquid has its own version.') }] }, { id: 'tanks', title: T('Flexibele tanks groeien mee', 'Flexible tanks grow with you'), name: water.slug, alt: T('Flexibele drinkwatertank op ware schaal naast een persoon', 'Flexible drinking water tank to scale next to a person'), len: 380, next: '#uitgelicht' })}
<section class="section section--tight on-dark" style="background:var(--deep-900)"><div class="container btn-row"><a class="btn btn--accent btn--lg" href="${urls.group(groups.find((g) => g.id === 'tanks'))}">${T('Bekijk alle flexibele tanks', 'View all flexible tanks')} ${icon('arrow')}</a><a class="btn btn--outline-light btn--lg" href="${urls.product(water)}">${T('Naar de drinkwatertank', 'To the drinking water tank')}</a></div></section>

${featured.length ? `<section class="section" id="uitgelicht" aria-labelledby="h-featured">
  <div class="container">
    <div class="section-head section-head--row"><h2 id="h-featured">${T('Direct online te bestellen', 'Order directly online')}</h2><a class="link-arrow" href="${lekbakUrl}">${T('Alle flexibele lekbakken', 'All flexible spill trays')} ${icon('arrow')}</a></div>
    <div class="product-grid slide">${featured.map((p) => productCard(p, ctx)).join('')}</div>
  </div>
</section>` : ''}

<section class="section guide-cta" aria-labelledby="h-keuze">
  <div class="container guide-cta__grid">
    <div><h2 id="h-keuze">${T('Welke oplossing heeft u nodig?', 'Which solution do you need?')}</h2>
      <p class="lead" style="color:inherit">${T('Zes korte vragen over uw vloeistof, de hoeveelheid en de locatie. U ziet direct welke oplossingen geschikt kunnen zijn. Een specialist kijkt op verzoek mee.', 'Six short questions about your liquid, the quantity and the location. You immediately see which solutions may be suitable. A specialist can review it on request.')}</p>
      <a class="btn btn--lg" href="/keuzehulp/">${T('Start de keuzehulp', 'Start the selection guide')} ${icon('arrow')}</a></div>
    <ol class="slide">${(isEn() ? ['What do you want to do?', 'Which liquid?', 'How much?', 'Indoors or outdoors?', 'Temporary or permanent?', 'Available space'] : ['Wat wilt u doen?', 'Welke vloeistof?', 'Hoeveel?', 'Binnen of buiten?', 'Tijdelijk of permanent?', 'Beschikbare ruimte']).map((q) => `<li>${q}</li>`).join('')}</ol>
  </div>
</section>

<section class="section" aria-labelledby="h-werkwijze">
  <div class="container">
    <div class="section-head"><h2 id="h-werkwijze">${T('Hoe wij werken', 'How we work')}</h2></div>
    ${stepsList()}
  </div>
</section>

<section class="section section--mist" aria-labelledby="h-sectors">
  <div class="container">
    <div class="section-head section-head--row"><h2 id="h-sectors">${T('Voor bedrijven die met vloeistoffen werken', 'For businesses that work with liquids')}</h2><a class="link-arrow" href="/sectoren/">${T('Alle sectoren', 'All sectors')} ${icon('arrow')}</a></div>
    <ul class="sector-grid">${sectors.map((s) => `<li><a href="/sectoren/${s.slug}/"><span>${esc(s.name)}</span>${icon('arrow')}</a></li>`).join('')}</ul>
  </div>
</section>

<section class="section" aria-labelledby="h-maatwerk">
  <div class="container feature">
    <div class="feature__media">${media({ src: categories.find((c) => c.id === 'flexibele-opvangbakken').imageSrc, alt: categories.find((c) => c.id === 'flexibele-opvangbakken').image }, '4-3')}</div>
    <div class="feature__text">
      <h2 id="h-maatwerk">${T('Past een standaardmaat niet?', "Standard size doesn't fit?")}</h2>
      <p>${T('Een opvangbak rond een specifieke machine, een tank voor een ruimte met beperkte hoogte of een afwijkende aansluiting. Vertel ons wat u nodig heeft. Wij bekijken samen met de fabrikant wat mogelijk is.', 'A spill tray around a specific machine, a tank for a space with limited height or a non-standard connection. Tell us what you need. Together with the manufacturer we look at what is possible.')}</p>
      <div class="btn-row"><a class="btn btn--primary" href="/maatwerk-aanvragen/">${T('Vraag maatwerk aan', 'Request custom-made')}</a><a class="btn btn--ghost" href="/contact/">${T('Neem contact op', 'Contact us')}</a></div>
    </div>
  </div>
</section>

${kbArticles.length ? `<section class="section section--mist" aria-labelledby="h-kennis">
  <div class="container">
    <div class="section-head section-head--row"><h2 id="h-kennis">${T("Kennis over lekbakken, IBC's en opslag", 'Knowledge about spill trays, IBCs and storage')}</h2><p class="section-head__aside">${T('Praktische artikelen met rekenvoorbeelden, maten en de regels die gelden. Bij regels verwijzen wij naar de officiële bron, zoals <a href="https://iplo.nl/" target="_blank" rel="noopener">IPLO</a> en de <a href="https://publicatiereeksgevaarlijkestoffen.nl/" target="_blank" rel="noopener">Publicatiereeks Gevaarlijke Stoffen (PGS)</a>.', 'Practical articles with worked examples, sizes and the rules that apply. For rules we refer to the official source, such as <a href="https://iplo.nl/" target="_blank" rel="noopener">IPLO</a> and the <a href="https://publicatiereeksgevaarlijkestoffen.nl/" target="_blank" rel="noopener">Dutch Hazardous Substances Publication Series (PGS)</a>.')}</p></div>
    <div class="kb-grid kb-grid--3 slide">${kbArticles.map((a) => articleCard(a, '', 'h3')).join('')}</div>
    <p class="section-foot"><a class="link-arrow" href="/kennisbank/">${T('Alle artikelen in de kennisbank', 'All articles in the knowledge base')} ${icon('arrow')}</a></p>
  </div>
</section>` : ''}

${faq.html}

${ctaBand({ title: T('Weet u niet welke oplossing u nodig heeft?', "Not sure which solution you need?"), text: T('Bespreek uw situatie met een specialist. Wij denken mee en komen met een passend voorstel.', 'Discuss your situation with a specialist. We think along with you and come up with a suitable proposal.'), buttons: [{ label: T('Vraag advies aan', 'Request advice'), href: '/offerte-aanvragen/?type=advies', cls: 'btn--accent' }, { label: `${T('Bel', 'Call')} ${site.phonePrimary.display}`, href: `tel:${site.phonePrimary.tel}`, cls: 'btn--outline-light', icon: 'phone' }] })}
`;
  const org = {
    '@context': 'https://schema.org', '@type': 'OnlineStore', name: 'EnviroFlow', url: site.baseUrl,
    logo: site.baseUrl + '/assets/img/enviroflow-logo.png', email: site.email,
    telephone: site.phonePrimary.tel,
    // Bewust geen (straat)adres in de gestructureerde data; het adres staat alleen in de footer en op de contactpagina.
    areaServed: { '@type': 'Country', name: site.address.countryName },
    identifier: { '@type': 'PropertyValue', propertyID: 'KvK', value: site.kvk },
    iso6523Code: `0106:${site.kvk}`,
    // Volgens /retourneren/: retour melden binnen 5 werkdagen, terugsturen per post op kosten van de klant.
    hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', applicableCountry: 'NL', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 5, returnMethod: 'https://schema.org/ReturnByMail', returnFees: 'https://schema.org/ReturnShippingFees', merchantReturnLink: site.baseUrl + '/retourneren/' },
    hasOfferCatalog: { '@type': 'OfferCatalog', name: T('Assortiment', 'Range'), itemListElement: categories.filter((c) => !c.isCustom).map((c) => ({ '@type': 'OfferCatalog', name: c.name, url: site.baseUrl + urls.category(c) })) },
    vatID: site.vatNumber,
    sameAs: [site.linkedin],
    foundingDate: site.foundingDate,
    contactPoint: [{ '@type': 'ContactPoint', telephone: site.phonePrimary.tel, contactType: 'sales', areaServed: 'NL', availableLanguage: ['nl', 'en'] }],
    '@id': site.baseUrl + '/#organisatie',
    description: T('EnviroFlow levert flexibele lekbakken en opvangbakken voor IBC\'s, vaten, machines en voertuigen, wasmatten en flexibele tanks voor water, brandstof en mest. Online te bestellen voor bedrijven in Nederland.', 'EnviroFlow supplies flexible spill trays and containment berms for IBCs, drums, machinery and vehicles, wash mats and flexible tanks for water, fuel and manure. Available to order online for businesses in the Netherlands.'),
    knowsAbout: [T('Flexibele lekbakken', 'Flexible spill trays'), T('IBC-opvangbakken', 'IBC containment'), 'PGS 15', T('Flexibele tanks', 'Flexible tanks'), T('Bluswatervoorziening', 'Firefighting water supply'), T('Opvang van gevaarlijke stoffen', 'Spill containment of hazardous substances')]
  };
  const website = { '@context': 'https://schema.org', '@type': 'WebSite', name: 'EnviroFlow', url: site.baseUrl + localPath('/'), inLanguage: T('nl-NL', 'en'), publisher: { '@id': site.baseUrl + '/#organisatie' }, potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: site.baseUrl + '/zoeken/?q={search_term_string}' }, 'query-input': 'required name=search_term_string' } };
  return {
    path: '/',
    title: T('Flexibele lekbakken, wasmatten en flexibele tanks | EnviroFlow', 'Flexible spill trays, wash mats and flexible tanks | EnviroFlow'),
    description: T("Flexibele lekbakken voor IBC's en vaten, wasmatten en flexibele tanks voor water, brandstof en mest. Online bestellen of persoonlijk advies van EnviroFlow.", 'Flexible spill trays for IBCs and drums, wash mats and flexible tanks for water, fuel and manure. Order online or get personal advice from EnviroFlow.'),
    body, jsonld: [org, website, faq.ld], bodyClass: 'page-home',
    scripts: ['/assets/js/fit.js'],
    // Het openingsbeeld is het grootste element: direct laten starten, vóór lettertypes en scripts.
    preload: `<link rel="preload" as="image" href="${poster('home-m')}" media="(max-width: 959px)" fetchpriority="high"><link rel="preload" as="image" href="${poster('home')}" media="(min-width: 960px)" fetchpriority="high">`
  };
}

export function stepsList() {
  const steps = [
    [T('U vertelt uw situatie', 'You tell us your situation'), T('Welke vloeistof, hoeveel, waar en hoe lang. Een foto helpt.', 'Which liquid, how much, where and for how long. A photo helps.'), 'chat'],
    [T('Wij denken mee', 'We think along'), T('Wij kijken welke oplossing past en waar u op moet letten.', 'We look at which solution fits and what you need to pay attention to.'), 'compass'],
    [T('U ontvangt een voorstel', 'You receive a proposal'), T('Een concreet voorstel met product, uitvoering en prijs.', 'A concrete proposal with product, design and price.'), 'clipboard'],
    [T('Wij leveren', 'We deliver'), T('Wij stemmen de levering af op uw locatie en planning.', 'We coordinate the delivery with your location and schedule.'), 'truck']
  ];
  return `<ol class="flow">${steps.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>`;
}

/* ================================================================ LISTINGS */
const FILTERS = () => [
  { key: 'category', label: T('Categorie', 'Category'), type: 'check' },
  { key: 'capacity', label: T('Capaciteit (liter)', 'Capacity (litres)'), type: 'range' },
  { key: 'dimensions', label: T('Afmetingen', 'Dimensions'), type: 'check' },
  { key: 'ibc', label: T("Aantal IBC's", 'Number of IBCs'), type: 'check' },
  { key: 'drums', label: T('Aantal vaten', 'Number of drums'), type: 'check' },
  { key: 'material', label: T('Materiaal', 'Material'), type: 'check' },
  { key: 'application', label: T('Toepassing', 'Application'), type: 'check' },
  { key: 'liquid', label: T('Vloeistoftype', 'Liquid type'), type: 'check' },
  { key: 'location', label: T('Binnen / buiten', 'Indoors / outdoors'), type: 'check' },
  { key: 'duration', label: T('Tijdelijk / permanent', 'Temporary / permanent'), type: 'check' },
  { key: 'orderable', label: T('Bestelwijze', 'How to order'), type: 'check' },
  { key: 'price', label: T('Prijs (excl. btw)', 'Price (excl. VAT)'), type: 'range' }
];

function filterValues(p, key, ctx) {
  const a = p.attributes || {};
  switch (key) {
    case 'category': return [[p.category, ctx.categoryById[p.category].name]];
    case 'ibc': return a.ibcCount ? [[String(a.ibcCount), `${a.ibcCount} IBC${a.ibcCount > 1 ? T("'s", 's') : ''}`]] : [];
    case 'drums': return a.drumCount ? [[String(a.drumCount), `${a.drumCount} ${a.drumCount > 1 ? T('vaten', 'drums') : T('vat', 'drum')}`]] : [];
    case 'dimensions': return a.dimensions ? [[a.dimensions, a.dimensions]] : [];
    case 'material': return a.material ? [[a.material, a.material]] : [];
    case 'application': return (a.application || []).map((v) => [v, v]);
    case 'liquid': return (a.liquids || []).map((v) => [v, v]);
    case 'location': return a.location ? [[a.location, a.location]] : [];
    case 'duration': return a.duration ? [[a.duration, a.duration]] : [];
    case 'orderable': return isOrderable(p) ? [['online', T('Online bestelbaar', 'Order online')]] : [['aanvraag', T('Op aanvraag', 'On request')]];
    case 'capacity': return a.capacityL ? [[a.capacityL]] : [];
    case 'price': return hasRealPrice(p) && !p.quoteOnly ? [[p.price]] : [];
    default: return [];
  }
}

/** Bouwt filters dynamisch op: een filter verschijnt zodra er minimaal twee verschillende waarden in de data staan. */
function filterPanel(list, ctx) {
  const groups = FILTERS().map((f) => {
    const map = new Map();
    list.forEach((p) => filterValues(p, f.key, ctx).forEach(([v, l]) => map.set(String(v), l ?? v)));
    if (map.size < 2) return '';
    if (f.type === 'range') {
      const nums = [...map.keys()].map(Number);
      return `<fieldset class="filter" data-filter-range="${f.key}"><legend>${f.label}</legend><div class="filter__range">
        <label><span class="sr-only">${f.label} ${T('minimaal', 'minimum')}</span><input type="number" inputmode="numeric" placeholder="${Math.min(...nums)}" data-min></label><span aria-hidden="true">–</span>
        <label><span class="sr-only">${f.label} ${T('maximaal', 'maximum')}</span><input type="number" inputmode="numeric" placeholder="${Math.max(...nums)}" data-max></label></div></fieldset>`;
    }
    const opts = [...map.entries()].sort((a, b) => String(a[0]).localeCompare(String(b[0]), isEn() ? 'en' : 'nl', { numeric: true }));
    return `<fieldset class="filter" data-filter="${f.key}"><legend>${f.label}</legend>${opts.map(([v, l], i) => `<label class="check"><input type="checkbox" value="${esc(v)}" id="flt-${f.key}-${i}"><span>${esc(l)}</span></label>`).join('')}</fieldset>`;
  }).join('');
  return groups;
}

export function listingSection(list, ctx, { title = T('Producten', 'Products') } = {}) {
  const filters = filterPanel(list, ctx);
  return `<section class="section listing" aria-labelledby="h-listing" data-listing>
  <div class="container listing__inner ${filters ? '' : 'listing__inner--nofilters'}">
    ${filters ? `<aside class="filters" aria-label="Filters">
      <button class="btn btn--ghost btn--sm filters__toggle" type="button" aria-expanded="false" aria-controls="filters-body" data-filters-toggle>${icon('filter')}Filters</button>
      <form id="filters-body" class="filters__body" data-filters>
        <div class="filters__head"><h2 class="filters__title">Filters</h2><button type="reset" class="linklike">${T('Wis filters', 'Clear filters')}</button></div>
        ${filters}
      </form>
    </aside>` : ''}
    <div class="listing__main">
      <div class="listing__bar">
        <h2 id="h-listing" class="listing__title">${esc(title)} <span class="listing__count" data-count>(${list.length})</span></h2>
        <label class="listing__sort"><span>${T('Sorteren', 'Sort')}</span><select data-sort><option value="default">${T('Relevantie', 'Relevance')}</option><option value="name">${T('Naam (A–Z)', 'Name (A–Z)')}</option><option value="price-asc">${T('Prijs oplopend', 'Price ascending')}</option><option value="price-desc">${T('Prijs aflopend', 'Price descending')}</option></select></label>
      </div>
      <div class="product-grid product-grid--3" data-grid>${list.map((p) => productCard(p, ctx)).join('')}</div>
      <p class="listing__empty" data-empty hidden>${T('Geen producten gevonden met deze filters. <a href="/offerte-aanvragen/?type=advies">Vraag advies aan</a>, dan zoeken wij met u mee.', 'No products found with these filters. <a href="/offerte-aanvragen/?type=advies">Request advice</a> and we will help you search.')}</p>
    </div>
  </div>
</section>`;
}

export function productsOverview(ctx) {
  const { groups, categories, urls } = ctx;
  const body = `
<section class="page-head"><div class="container"><h1>${T('Producten', 'Products')}</h1><p class="lead">${T('Flexibele oplossingen voor het opvangen, opslaan en verplaatsen van vloeistoffen, en voor bescherming tegen water. Online te bestellen of op aanvraag.', 'Flexible solutions for containing, storing and moving liquids, and for protection against water. Order online or on request.')}</p></div></section>
${groups.map((g) => `<section class="section section--tight" aria-labelledby="h-${g.slug}"><div class="container">
  <div class="section-head section-head--row"><h2 id="h-${g.slug}">${esc(g.name)}</h2><a class="link-arrow" href="${urls.group(g)}">${T(`Alle ${esc(g.name.toLowerCase())}`, `All ${esc(g.name.toLowerCase())}`)} ${icon('arrow')}</a></div>
  <div class="cat-grid">${categories.filter((c) => c.group === g.id).map((c) => categoryCard(c, ctx)).join('')}</div>
</div></section>`).join('')}
<div class="container section--tight">${adviceBlock(ctx.site)}</div>`;
  return { path: '/producten/', title: T('Producten: opvangbakken, tanks en waterkeringen | EnviroFlow', 'Products: spill trays, tanks and flood barriers | EnviroFlow'), description: T('Bekijk het assortiment van EnviroFlow: flexibele opvangbakken, wasmatten, brandwater-, drinkwater-, brandstof- en mesttanks, mobiele waterkeringen en maatwerk.', 'View the EnviroFlow range: flexible spill trays, wash mats, fire water, drinking water, fuel and manure tanks, mobile flood barriers and custom solutions.'), body, crumbs: [{ name: 'Home', url: '/' }, { name: T('Producten', 'Products'), url: '/producten/' }] };
}

export function groupPage(g, ctx) {
  const { categories, products, urls } = ctx;
  const cats = categories.filter((c) => c.group === g.id);
  const list = products.filter((p) => cats.some((c) => c.id === p.category));
  const body = `
<section class="page-head"><div class="container page-head__grid"><div><h1>${esc(g.name)}</h1><p class="lead">${esc(g.short)}</p></div>${media({ src: g.imageSrc, alt: g.image }, '16-9')}</div></section>
<section class="section section--tight"><div class="container"><h2 class="subhead">${T('Categorieën', 'Categories')}</h2><div class="cat-grid cat-grid--compact">${cats.map((c) => categoryCard(c, ctx, { compact: true })).join('')}</div></div></section>
${listingSection(list, ctx, { title: T(`Alle producten in ${g.name.toLowerCase()}`, `All products in ${g.name.toLowerCase()}`) })}
<div class="container section--tight">${adviceBlock(ctx.site)}</div>`;
  return { path: urls.group(g), title: `${g.name} | EnviroFlow`, description: `${g.short} ${T('Bekijk de mogelijkheden of vraag advies aan bij EnviroFlow.', 'View the options or request advice from EnviroFlow.')}`, body, crumbs: [{ name: 'Home', url: '/' }, { name: T('Producten', 'Products'), url: '/producten/' }, { name: g.name, url: urls.group(g) }], scripts: ['/assets/js/listing.js'] };
}

// Tekst met **vet** en [link](/pad/), zoals in de kennisbank.
const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');

// Koopgids op de categoriepagina: uitleg die bezoekers helpt kiezen (en zoekmachines laat zien waar de pagina over gaat).
function guideBlock(g) {
  if (!g?.items?.length) return '';
  return `<section class="section section--tight" aria-labelledby="h-gids"><div class="container container--narrow"><h2 id="h-gids">${esc(g.title)}</h2>${g.intro ? `<p class="lead">${md(g.intro)}</p>` : ''}${g.items.map((i) => `<h3>${esc(i.h)}</h3><p>${md(i.p)}</p>`).join('')}</div></section>`;
}

// Maten- en prijstabel op de categoriepagina: één rij per maat met de prijs per uitvoering.
// De rijen komen uit de productgegevens, zodat maten en prijzen altijd gelijk zijn aan de webshop.
function sizeTableBlock(c, list, ctx) {
  const cfg = c.sizeTable;
  if (!cfg) return '';
  const rows = new Map();
  for (const p of list) {
    const key = p.specs?.afmetingen;
    // Offertematen (zonder prijs) staan er ook in, met "Op aanvraag" als link naar het product.
    if (!key || !/\d/.test(key) || (!p.quoteOnly && !hasRealPrice(p))) continue;
    if (!rows.has(key)) rows.set(key, {});
    rows.get(key)[p.line === 'Starter' ? 'starter' : 'plus'] = p;
  }
  if (!rows.size) return '';
  const label = (p) => { const x = p.name.split(/ voor | for /).pop(); return x.charAt(0).toUpperCase() + x.slice(1); };
  const price = (p) => (!p ? '–' : p.quoteOnly ? `<a href="${ctx.urls.product(p)}" aria-label="${esc(p.name)}: ${T('prijs op aanvraag', 'price on request')}">${T('Op aanvraag', 'On request')}</a>` : `<a href="${ctx.urls.product(p)}" aria-label="${esc(p.name)}: ${fmtEUR(p.price)}"><span data-price-excl="${p.price}">${fmtEUR(p.price)}</span></a>`);
  const body = [...rows.values()].map((r) => {
    const p = r.plus || r.starter;
    return `<tr><th scope="row">${esc(label(p))}</th><td>${esc(p.specs.afmetingen.replace(/\s*\([^)]*\)\s*$/, ''))}</td><td>${esc(p.specs.capaciteit || '')}</td><td data-label="Starter (PVC)">${price(r.starter)}</td><td data-label="Plus (EVA)">${price(r.plus)}</td></tr>`;
  }).join('');
  const head = [T('Geschikt voor', 'Suitable for'), T('Afmetingen (l × b × h)', 'Dimensions (l × w × h)'), T('Opvangcapaciteit', 'Containment capacity'), 'Starter (PVC)', 'Plus (EVA)'];
  return `<section class="section section--tight" aria-labelledby="h-maten"><div class="container container--narrow"><h2 id="h-maten">${esc(cfg.title)}</h2>${cfg.intro ? `<p>${md(cfg.intro)}</p>` : ''}
  <div class="table-scroll"><table class="kb-table kb-table--sizes"><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>
  <p class="kb-note">${esc(cfg.note || '')} ${T('Prijzen', 'Prices')} <span data-vat-label>${ctx.t.pricesExcl}</span>.</p></div></section>`;
}

// Maten en uitvoeringen op een categoriepagina (niet bij de lekbakken: die hebben hun eigen tabel).
// Eén product met een tabel met uitvoeringen: die tabel. Meerdere producten: een vergelijking van de belangrijkste gegevens.
// Alles komt uit de productgegevens, dus de tabel loopt altijd gelijk met de productpagina's.
function variantsBlock(c, list, ctx) {
  if (c.sizeTable || c.isCustom || !list.length) return '';
  const table = (head, rows) => `<div class="table-scroll"><table class="kb-table"><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
  if (list.length === 1) {
    const p = list[0];
    if (!p.sizes?.rows?.length) return '';
    const rows = p.sizes.rows.map((r) => `<tr>${r.map((v, i) => (i === 0 ? `<th scope="row">${esc(v)}</th>` : `<td>${esc(v)}</td>`)).join('')}</tr>`);
    return `<section class="section section--tight" aria-labelledby="h-maten"><div class="container container--narrow"><h2 id="h-maten">${esc(T(`${c.name}: alle maten`, `${c.name}: all sizes`))}</h2>
  <p>${T('Standaarduitvoeringen van de', 'Standard versions of the')} <a href="${ctx.urls.product(p)}">${esc(p.name)}</a>${p.quoteOnly || !hasRealPrice(p) ? T('. De prijs ontvangt u op aanvraag.', '. Price on request.') : '.'}</p>
  ${table(p.sizes.head, rows)}${p.sizes.note ? `<p class="kb-note">${esc(p.sizes.note)}</p>` : ''}</div></section>`;
  }
  const cols = [['afmetingen', T('Afmetingen', 'Dimensions')], ['capaciteit', T('Capaciteit', 'Capacity')]].filter(([k]) => list.some((p) => p.specs?.[k]));
  const anyPrice = list.some((p) => hasRealPrice(p) && !p.quoteOnly);
  const head = [T('Uitvoering', 'Version'), ...cols.map(([, l]) => l), ...(anyPrice ? [T('Prijs', 'Price')] : [])];
  const rows = list.map((p) => `<tr><th scope="row"><a href="${ctx.urls.product(p)}">${esc(p.name)}</a></th>${cols.map(([k]) => `<td>${esc(p.specs?.[k] || '–')}</td>`).join('')}${anyPrice ? `<td>${hasRealPrice(p) && !p.quoteOnly ? `<span data-price-excl="${p.price}">${fmtEUR(p.price)}</span>` : T('Op aanvraag', 'On request')}</td>` : ''}</tr>`);
  return `<section class="section section--tight" aria-labelledby="h-maten"><div class="container container--narrow"><h2 id="h-maten">${esc(anyPrice ? T(`${c.name}: maten en prijzen`, `${c.name}: sizes and prices`) : T(`${c.name}: maten en uitvoeringen`, `${c.name}: sizes and versions`))}</h2>
  ${table(head, rows)}${anyPrice ? `<p class="kb-note">${T('Prijzen per stuk, exclusief transport.', 'Prices per unit, excluding transport.')} ${T('Prijzen', 'Prices')} <span data-vat-label>${ctx.t.pricesExcl}</span>.</p>` : ''}</div></section>`;
}

export function categoryPage(c, ctx) {
  const { products, groupById, urls, site } = ctx;
  const g = groupById[c.group];
  const list = products.filter((p) => p.category === c.id);
  // Uitleg onder de producten (src/content/<taal>/category-guides.mjs): secties zoals in een kennisbankartikel, plus extra vragen.
  const guide = ctx.categoryGuides?.[c.id];
  const faq = faqBlock(faqWithPrices([...(c.faq || []), ...(guide?.faq || [])], ctx));
  const explain = guide?.sections?.length ? `<section class="section section--tight" aria-label="${T('Uitleg', 'Explanation')}"><div class="container container--narrow kb-body">${guide.sections.map(sectionHtml).join('\n')}</div></section>` : '';
  // In de meta-beschrijving mogen {aantal} en {vanafprijs} staan; die volgen de actuele productgegevens.
  const priced = list.filter((p) => hasRealPrice(p) && !p.quoteOnly);
  const fill = (x) => String(x || '').replace('{aantal}', list.length).replace('{vanafprijs}', priced.length ? fmtEUR(Math.min(...priced.map((p) => p.price))) : '');
  const crumbs = [{ name: 'Home', url: '/' }, { name: T('Producten', 'Products'), url: '/producten/' }, { name: g.name, url: urls.group(g) }, { name: c.name, url: urls.category(c) }];
  // Knoppen bovenaan: direct naar de maten en prijzen (als er online te bestellen is) en een offerte aanvragen.
  // Staat de maattabel al in het blok onder de kop (category-guides: top.table), dan niet nog een keer onderaan.
  const sizesHtml = c.isCustom ? '' : sizeTableBlock(c, list, ctx) + (guide?.top?.table ? '' : variantsBlock(c, list, ctx));
  const canOrder = sizesHtml && list.some((p) => isOrderable(p));
  const quoteHref = `/offerte-aanvragen/?categorie=${encodeURIComponent(c.name)}`;
  const buttons = c.isCustom
    ? `<a class="btn btn--primary" href="#h-maatwerk-form">${T('Maatwerk aanvragen', 'Request a custom solution')}</a><a class="btn btn--ghost" href="/offerte-aanvragen/?type=advies&amp;categorie=${encodeURIComponent(c.name)}">${T('Advies aanvragen', 'Request advice')}</a>`
    : `<a class="btn btn--primary" href="${canOrder ? '#h-maten' : '#h-listing'}">${canOrder ? T('Direct bestellen', 'Order directly') : T('Bekijk producten', 'View products')}</a><a class="btn btn--ghost" href="${quoteHref}">${T('Offerte aanvragen', 'Request a quote')}</a>`;
  // Optioneel blok direct onder de kop (category-guides: `top`), bijvoorbeeld de maten per aantal IBC's.
  // Prijzen in dit blok schakelen mee met de knop excl./incl. btw ({btw} wordt het label daarvan).
  const livePrices = (html) => html.replace(/\{prijs:([a-z0-9-]+)\}/g, (m, id) => {
    const p = ctx.products.find((x) => x.id === id);
    if (!p || !hasRealPrice(p)) throw new Error(`Onbekende prijsverwijzing ${m}`);
    return `<span data-price-excl="${p.price}">${fmtEUR(p.price)}</span>`;
  }).replace(/\{btw\}/g, `<span data-vat-label>${ctx.t.pricesExcl}</span>`);
  const top = guide?.top ? `<section class="section section--tight" aria-label="${esc(guide.top.h)}"><div class="container container--narrow kb-body">${livePrices(sectionHtml(guide.top))}${guide.top.cta ? `<div class="btn-row"><a class="btn btn--primary" href="${quoteHref}">${T('Offerte aanvragen', 'Request a quote')}</a>${guide.top.cta === 'offerte' ? '' : `<a class="btn btn--ghost" href="#h-maten">${T('Alle maten en prijzen', 'All sizes and prices')}</a>`}</div>` : ''}</div></section>` : '';
  // Kop met een levend beeld van een product uit deze categorie; de foto staat bij de toepassingen.
  const scProduct = ctx.products.find((p) => p.slug === CATEGORY_SCENE[c.id]);
  const sc = scProduct && sceneFor(scProduct);
  const pose = sc ? POSE[sc.kind] : 0;
  const photo = media({ src: c.imageSrc, alt: c.image }, '4-3', !sc);
  const headText = `<p class="eyebrow${sc ? ' eyebrow--light' : ''}">${esc(g.name)}</p><h1>${esc(c.h1 || c.name)}</h1>
    ${c.intro.map((p, i) => `<p class="${i === 0 ? 'lead' : ''}">${esc(fillPrices(p, ctx))}</p>${i === 0 ? `<div class="btn-row">${sc ? buttons.replace(/btn--ghost/g, 'btn--outline-light') : buttons}</div>` : ''}`).join('')}`;
  const apps = c.applications?.length ? `<h2 id="h-toep">${T('Toepassingen', 'Applications')}</h2><ul class="check-list${sc && c.imageSrc ? '' : ' check-list--cols'}">${c.applications.map((a) => `<li>${icon('check')}${esc(a)}</li>`).join('')}</ul>` : '';
  const head = (sc
    ? `<section class="lead-scene lead-scene--${sc.kind} on-dark" ${headAttr(sc, pose)}><div class="container lead-scene__grid"><div class="lead-scene__txt">${headText}</div>${headScene(sc, scProduct.slug)}</div></section><div class="strap" aria-hidden="true"></div>`
    : `<section class="page-head"><div class="container page-head__grid"><div>${headText}</div>${photo}</div></section>`)
  + `
  ${top}
  ${apps ? `<section class="section section--tight section--grey" aria-labelledby="h-toep"><div class="container uses${sc && c.imageSrc ? ' uses--photo' : ''}"><div>${apps}</div>${sc && c.imageSrc ? `<div class="drift">${photo}</div>` : ''}</div></section>` : ''}`;
  const fit = c.id === 'flexibele-opvangbakken' ? fitTool(ctx, { title: T('Bekijk uw lekbak op ware schaal', 'See your spill tray to scale'), intro: T('Kies wat u erin zet en in welk materiaal. Maat, inhoud en prijs veranderen mee.', 'Choose what you will put in it and which material. Size, capacity and price change with it.') }) : '';

  let main;
  if (c.isCustom) {
    main = `<section class="section"><div class="container split split--form"><div>${customForm(ctx)}</div><div>${adviceBlock(site, { title: T('Liever eerst overleggen?', 'Prefer to talk first?'), text: T('Bel of mail ons met uw situatie. Wij denken graag met u mee.', 'Call or email us about your situation. We are happy to think along with you.') })}</div></div></section>`;
  } else {
    main = `${listingSection(list, ctx, { title: `${c.name}` })}
    <section class="section section--tight"><div class="container"><div class="custom-hint">${icon('ruler')}<div><h2>${T('Geen passende maat of uitvoering?', 'No suitable size or version?')}</h2><p>${T('Wij bekijken wat er op maat mogelijk is.', 'We look at what is possible as a custom solution.')}</p></div><a class="btn btn--ghost" href="/maatwerk-aanvragen/">${T('Vraag maatwerk aan', 'Request custom-made')}</a></div></div></section>`;
  }
  // Uit de kennisbank: artikelen over deze categorie (interne links helpen bezoekers en zoekmachines).
  const reads = (ctx.articles || []).filter((a) => (a.categories || []).includes(c.id)).slice(0, 6);
  const kb = reads.length ? `<section class="section section--tight" aria-labelledby="h-kb"><div class="container"><h2 id="h-kb" class="subhead">${T('Uit de kennisbank', 'From the knowledge base')}</h2><ul class="link-list">${c.productPage?.compare ? `<li><a href="/waarom-flexibel/">${T('Waarom flexibel? Flexibele, stalen en kunststof lekbakken vergeleken', 'Why flexible? Flexible, steel and plastic spill trays compared')}</a></li>` : ''}${reads.map((a) => `<li><a href="/kennisbank/${a.slug}/">${esc(a.title)}</a></li>`).join('')}</ul></div></section>` : '';
  const body = `${head}${fit}${c.id === 'flexibele-opvangbakken' ? topicTiles(ctx) : ''}${c.id === 'brandwatertanks' ? terreinHint() : ''}${main}${sizesHtml}${fillPrices(guideBlock(c.guide), ctx)}${fillPrices(explain, ctx)}${faq.html}${kb}<div class="container section--tight">${adviceBlock(site)}</div>`;
  const itemList = list.length ? { '@context': 'https://schema.org', '@type': 'ItemList', name: c.name, itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: site.baseUrl + localPath(urls.product(p)), name: p.name })) } : null;
  return { path: urls.category(c), title: c.seoTitle || `${c.name} | EnviroFlow`, description: fill(c.seoDescription || c.short), ogImage: c.imageSrc || undefined, ogAlt: c.imageSrc ? c.image : undefined, body, crumbs, jsonld: [faq.ld, itemList].filter(Boolean), scripts: c.isCustom ? ['/assets/js/forms.js'] : ['/assets/js/listing.js', ...(fit ? ['/assets/js/fit.js'] : [])] };
}

/* ================================================================ LEKBAK PER TOEPASSING */
// Eigen pagina's voor één zoekvraag (src/content/<taal>/topics.mjs): kop met levend beeld, maten en prijzen, producten, uitleg en vragen.
export const topicUrl = (x) => `/flexibele-lekbak/${x.slug}/`;
/** Tegels naar de lekbakken per toepassing; op de hoofdpagina en onder elke toepassingspagina. */
function topicTiles(ctx, current) {
  const tiles = [
    ...(current ? [['/flexibele-lekbak/', T("Lekbak voor IBC's", 'Spill tray for IBCs'), T("1 t/m 10 IBC's van 1.000 liter", '1 to 10 IBCs of 1,000 litres')]] : []),
    ...ctx.topics.filter((x) => x !== current).map((x) => [topicUrl(x), x.tile, x.tileText]),
    ['/flexibele-lekbak/opvangbak-stellingkast/', T('Lekbak voor stellingkast', 'Spill tray for racking'), T('Onder stellingen en magazijnrekken', 'Under shelving and warehouse racks')],
    ['/maatwerk-aanvragen/', T('Lekbak op maat', 'Custom spill tray'), T('Een afwijkende maat, ook rond een machine', 'A different size, also around a machine')]
  ];
  return `<section class="section section--tight section--grey" aria-labelledby="h-per"><div class="container"><h2 id="h-per">${current ? T('Andere flexibele lekbakken', 'Other flexible spill trays') : T('Flexibele lekbak per toepassing', 'Flexible spill tray by application')}</h2><ul class="topic-tiles">${tiles.map(([u, a, b]) => `<li><a href="${u}"><strong>${esc(a)}</strong><span>${esc(b)}</span>${icon('arrow')}</a></li>`).join('')}</ul></div></section>`;
}
export function topicPage(x, ctx) {
  const { site, urls, categoryById, groupById } = ctx; const c = categoryById['flexibele-opvangbakken']; const g = groupById[c.group];
  const list = x.products.map((id) => { const p = ctx.products.find((q) => q.id === id); if (!p) throw new Error(`Onbekend product ${id} in topics`); return p; });
  const crumbs = [{ name: 'Home', url: '/' }, { name: T('Producten', 'Products'), url: '/producten/' }, { name: g.name, url: urls.group(g) }, { name: c.name, url: urls.category(c) }, { name: x.h1, url: topicUrl(x) }];
  const sp = ctx.products.find((p) => p.id === x.scene); const sc = sceneFor(sp); const pose = POSE[sc.kind];
  const head = `<section class="lead-scene lead-scene--${sc.kind} on-dark" ${headAttr(sc, pose)}><div class="container lead-scene__grid"><div class="lead-scene__txt"><p class="eyebrow eyebrow--light">${T('Flexibele lekbakken', 'Flexible spill trays')}</p><h1>${esc(x.h1)}</h1>${x.intro.map((p, i) => `<p class="${i ? '' : 'lead'}">${esc(fillPrices(p, ctx))}</p>${i ? '' : `<div class="btn-row"><a class="btn btn--primary" href="#h-maten">${T('Maten en prijzen', 'Sizes and prices')}</a><a class="btn btn--outline-light" href="/offerte-aanvragen/?categorie=${encodeURIComponent(c.name)}">${T('Offerte aanvragen', 'Request a quote')}</a></div>`}`).join('')}</div>${headScene(sc, sp.slug)}</div></section><div class="strap" aria-hidden="true"></div>`;
  const faq = faqBlock(faqWithPrices(x.faq, ctx));
  const sizes = sizeTableBlock({ sizeTable: { title: x.sizesTitle, note: T('Prijzen per stuk, exclusief transport.', 'Prices per unit, excluding transport.') } }, list, ctx);
  const photo = `<figure class="kb-figure">${media(x.image, '16-9', false, '(max-width: 860px) 100vw, 800px')}</figure>`;
  const body = `${head}${sizes}
  <section class="section section--tight" aria-label="${T('Uitleg', 'Explanation')}"><div class="container container--narrow kb-body">${photo}${fillPrices(x.sections.map(sectionHtml).join('\n'), ctx)}</div></section>
  <section class="section" aria-labelledby="h-listing"><div class="container"><h2 id="h-listing">${T('Direct bestellen', 'Order directly')}</h2><div class="product-grid product-grid--3">${list.map((p) => productCard(p, ctx)).join('')}</div></div></section>
  ${faq.html}${topicTiles(ctx, x)}<div class="container section--tight">${adviceBlock(site)}</div>`;
  const itemList = { '@context': 'https://schema.org', '@type': 'ItemList', name: x.h1, itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: site.baseUrl + localPath(urls.product(p)), name: p.name })) };
  return { path: topicUrl(x), title: x.seoTitle, description: x.seoDescription, ogImage: x.image.src, ogAlt: x.image.alt, body, crumbs, jsonld: [faq.ld, itemList].filter(Boolean), scripts: [] };
}

/* ================================================================ PRODUCT */
const fmtLongDate = (iso) => new Intl.DateTimeFormat(T('nl-NL', 'en-GB'), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z'));
const SPEC_LABELS = () => [
  ['afmetingen', T('Afmetingen', 'Dimensions')], ['capaciteit', T('Capaciteit', 'Capacity')], ['materiaal', T('Materiaal', 'Material')], ['gewicht', T('Gewicht', 'Weight')],
  ['aansluitingen', T('Aansluitingen', 'Connections')], ['temperatuurbereik', T('Temperatuurbereik', 'Temperature range')], ['chemischeBestendigheid', T('Chemische bestendigheid', 'Chemical resistance')],
  ['garantie', T('Garantie', 'Warranty')], ['certificering', T('Certificering', 'Certification')]
];

/* ---------- vaste productblokken: in de praktijk, toepassingen, vergelijking, FAQ ----------
   Video's en foto's komen uit de categorie (productPage) of het product zelf. Zolang er niets is, verschijnt het blok niet. */
const videoHtml = (v) => v.youtube
  ? `<figure class="video"><button type="button" class="video__facade" data-yt="${esc(v.youtube)}" data-title="${esc(v.title)}" aria-label="${T('Video afspelen', 'Play video')}: ${esc(v.title)}">${v.poster ? `<img src="${esc(v.poster)}" alt="" width="1280" height="720" loading="lazy" decoding="async">` : ''}<span class="video__play">${icon('play')}</span></button><figcaption>${esc(v.title)} <span class="muted small">${T('De video wordt pas na klikken geladen via YouTube.', 'The video only loads from YouTube after you click.')}</span></figcaption></figure>`
  : `<figure class="video"><video controls preload="none"${v.poster ? ` poster="${esc(v.poster)}"` : ''} width="1280" height="720"><source src="${esc(v.src)}" type="video/mp4"></video><figcaption>${esc(v.title)}</figcaption></figure>`;

function practiceBlock(p, c) {
  const videos = [...(p.videos || []), ...(c.productPage?.videos || [])];
  const photos = [...(p.photos || []), ...(c.productPage?.photos || [])];
  if (!videos.length && !photos.length) return '';
  return `<section id="praktijk" class="pd-block"><h2>${T('In de praktijk', 'In practice')}</h2>
    ${videos.map(videoHtml).join('')}
    ${photos.length ? `<ul class="practice-grid">${photos.map((im) => `<li><figure>${media(im, '4-3', false, '(max-width: 640px) 92vw, 380px')}${im.caption ? `<figcaption>${esc(im.caption)}</figcaption>` : ''}</figure></li>`).join('')}</ul>` : ''}
  </section>`;
}

// Korte vergelijking voor lekbakken; de uitgebreide versie staat op /waarom-flexibel/.
const compareRows = () => [
  [T('Bestand tegen', 'Resistant to'), T('Veel oliën, brandstoffen, zuren en glycol (per stof in de bestendigheidstabel)', 'Many oils, fuels, acids and glycol (per substance in the resistance table)'), T('Oplosmiddelen en olie', 'Solvents and oil'), T('Zuren en logen', 'Acids and alkalis')],
  [T('Zwakke plek', 'Weak spot'), T('Sneden en scheuren in het weefsel', 'Cuts and tears in the fabric'), T('Corrosie', 'Corrosion'), T('Scheuren', 'Cracks')],
  [T('Niet in gebruik', 'When not in use'), T('Opgevouwen klein, past op een stelling', 'Folds up small, fits on a shelf'), T('Neemt evenveel ruimte in', 'Takes up the same space'), T('Neemt evenveel ruimte in', 'Takes up the same space')],
  [T('Grote of afwijkende maten', 'Large or non-standard sizes'), T('Op maat te maken, ook voor voertuigen', 'Can be made to measure, also for vehicles'), T('Afhankelijk van de leverancier', 'Depends on the supplier'), T('Afhankelijk van de leverancier', 'Depends on the supplier')]
];
function compareBlock(c) {
  if (!c.productPage?.compare) return '';
  return `<section id="vergelijking" class="pd-block"><h2>${T('Flexibel, staal of kunststof?', 'Flexible, steel or plastic?')}</h2>
    <div class="table-scroll"><table class="spec-table spec-table--grid compare-table"><caption class="sr-only">${T('Vergelijking van lekbakken', 'Comparison of spill trays')}</caption>
      <thead><tr><th scope="col"></th><th scope="col">${T('Flexibel (EVA-weefsel)', 'Flexible (EVA fabric)')}</th><th scope="col">${T('Staal', 'Steel')}</th><th scope="col">${T('Kunststof (PE)', 'Plastic (PE)')}</th></tr></thead>
      <tbody>${compareRows().map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <p><a class="link-arrow" href="/waarom-flexibel/">${T('Alle verschillen en wanneer u beter staal of kunststof kiest', 'All the differences, and when steel or plastic is the better choice')} ${icon('arrow')}</a></p>
  </section>`;
}

// Link vanaf de productpagina naar de hoofdpagina van het onderwerp (één hoofdpagina per zoekvraag).
const WATER_CATS = ['mobiele-watertanks', 'open-zelfdragende-tanks', 'industriele-water-en-buffertanks'];
function hubLink(c, p, topicOf) {
  // Bij lekbakken voor IBC's ook een link naar de maten van een IBC (anker "IBC afmetingen").
  const ibcMaten = p?.attributes?.ibcCount ? ` ${T('Hoe groot een IBC is, staat bij', 'How big an IBC is can be found under')} <a href="/kennisbank/ibc-afmetingen/">${T('IBC afmetingen', 'IBC dimensions')}</a>.` : '';
  if (c.id === 'flexibele-opvangbakken') { const x = topicOf?.find((q) => q.products.includes(p?.id)); return `<p>${T('Alle maten, prijzen en de uitleg over de 110%-regel vindt u op de pagina', 'All sizes, prices and the explanation of the 110% rule are on the page')} <a href="/flexibele-lekbak/">${p?.attributes?.ibcCount ? T("flexibele lekbak voor IBC's", 'flexible spill tray for IBCs') : T('flexibele lekbak', 'flexible spill tray')}</a>.${x ? ` ${T('Vergelijk de maten bij', 'Compare the sizes under')} <a href="${topicUrl(x)}">${esc(x.h1.charAt(0).toLowerCase() + x.h1.slice(1))}</a>.` : ''}${ibcMaten}</p>`; }
  if (c.id === 'drinkwatertanks') return `<p>${T('Uitleg, tips en veelgestelde vragen vindt u op de pagina', 'Explanation, tips and frequently asked questions are on the page')} <a href="/producten/flexibele-tanks/drinkwatertanks/">${T('drinkwatertank voor korte projecten', 'drinking water tank for short projects')}</a>. ${T('Alle tanks voor water op locatie vergelijkt u bij', 'All tanks for water on location are compared under')} <a href="/kennisbank/tijdelijke-wateropslag-op-de-bouwplaats/">${T('tijdelijke wateropslag', 'temporary water storage')}</a>.</p>`;
  if (c.id === 'brandwatertanks') return `<p>${T('Uitleg en veelgestelde vragen vindt u op de pagina', 'Explanation and frequently asked questions are on the page')} <a href="/producten/flexibele-tanks/brandwatertanks/">${T('flexibele bluswatertank', 'flexible fire water tank')}</a>. ${T('Hoe u een bluswatervoorziening regelt, leest u in', 'How to arrange a fire water supply is explained in')} <a href="/kennisbank/bluswatervoorziening-met-een-flexibele-tank/">${T('bluswatervoorziening regelen', 'arranging a fire water supply')}</a>.</p><p><a class="link-arrow" href="${TERREIN}">${T('Past de tank op uw terrein? Bekijk het op de luchtfoto', 'Does the tank fit on your site? See it on the aerial photo')} ${icon('arrow')}</a></p>`;
  if (c.id === 'mest-en-slurrytanks') return `<p>${T('Alle maten, de regels voor mestopslag (met bron) en veelgestelde vragen vindt u op de pagina', 'All sizes, the rules for manure storage (with source) and frequently asked questions are on the page')} <a href="/producten/flexibele-tanks/mest-en-slurrytanks/">${T('mestzak voor drijfmest en digestaat', 'manure bag for slurry and digestate')}</a>.</p>`;
  if (c.id === 'uan-tanks') return `<p>${T('Alle maten en veelgestelde vragen vindt u op de pagina', 'All sizes and frequently asked questions are on the page')} <a href="/producten/flexibele-tanks/uan-tanks/">${T('vloeibare meststoftank', 'liquid fertiliser tank')}</a>.</p>`;
  if (WATER_CATS.includes(c.id)) return `<p>${T('Welke tank past bij uw situatie? Vergelijk alle tanks voor', 'Which tank suits your situation? Compare all tanks for')} <a href="/kennisbank/tijdelijke-wateropslag-op-de-bouwplaats/">${T('tijdelijke wateropslag', 'temporary water storage')}</a>.</p>`;
  return '';
}
// Een product kan eigen vragen hebben (bijv. de Starter in PVC); anders gelden de vragen van de categorie.
const productFaq = (c, p) => p.faq?.length ? p.faq : c.productPage?.faq || [];
const productFaqBlock = (c, p) => productFaq(c, p).length ? `<section id="vragen" class="pd-block"><h2>${T('Vragen over dit product', 'Questions about this product')}</h2>${productFaq(c, p).map((f) => `<details class="faq__item"><summary>${esc(f.q)}${icon('chevron', 'faq__chev')}</summary><div class="faq__a"><p>${esc(f.a)}</p></div></details>`).join('')}</section>` : '';

export function productPage(p, ctx) {
  const { t, site, urls, categoryById, groupById, products, brandById } = ctx;
  const c = categoryById[p.category];
  const g = groupById[c.group];
  const brand = brandById[p.brand];
  const orderable = isOrderable(p);
  const crumbs = [{ name: 'Home', url: '/' }, { name: T('Producten', 'Products'), url: '/producten/' }, { name: g.name, url: urls.group(g) }, { name: c.name, url: urls.category(c) }, { name: p.name, url: urls.product(p) }];
  const related = (p.related || []).map((id) => products.find((x) => x.id === id)).filter(Boolean)
    .concat(products.filter((x) => x.category === p.category && x.id !== p.id)).filter((x, i, arr) => arr.indexOf(x) === i).slice(0, 3);
  const images = p.images?.length ? p.images : [{ alt: `${T('Foto', 'Photo')}: ${p.name}` }];

  const practice = practiceBlock(p, c);
  const sc = sceneFor(p);
  const apps = applicationsFor(p, c);
  const scene = sc ? sceneBlock(sc, { title: T('Zo werkt het', 'How it works'), name: p.slug, alt: `${p.name}: ${T('getekend op schaal', 'drawn to scale')}`, len: 300 + sc.steps.length * 20, next: '#toepassing' }) : '';
  const buybar = `<div class="buybar" data-buybar><div class="container buybar__in"><span class="buybar__name">${esc(p.name)}</span>${priceBlock(p, t, '', site.vatRate)}${orderable ? `<button class="btn btn--primary" type="button" data-add-to-cart="${esc(p.id)}" data-name="${esc(p.name)}">${icon('cart')}${t.addToCart}</button>` : `<a class="btn btn--primary" href="/offerte-aanvragen/?product=${encodeURIComponent(p.id)}">${T('Offerte aanvragen', 'Request a quote')}</a>`}</div></div>`;
  const body = `
<section class="product-top">
  <div class="container product-top__grid">
    <div class="gallery" data-gallery>
      <div class="gallery__main" data-gallery-main>${p.images?.length ? media(images[0], '4-3', true) : productMedia(p, '4-3', true)}</div>
      ${images.length > 1 ? `<ul class="gallery__thumbs">${images.map((im, i) => `<li><button type="button" aria-label="${T('Toon afbeelding', 'Show image')} ${i + 1}: ${esc(im.alt)}" data-gallery-thumb="${i}" ${i === 0 ? 'aria-current="true"' : ''}>${media(im, '1-1')}</button></li>`).join('')}</ul>` : ''}
      <template data-gallery-items>${images.map((im) => media(im, '4-3')).join('')}</template>
    </div>
    <div class="buybox" data-buybox>
      ${p.line ? `<p class="buybox__brand">${T('Productlijn', 'Product line')} ${esc(p.line)}</p>` : ''}
      <h1>${esc(p.name)}</h1>
      <p class="buybox__short">${esc(p.short)}</p>
      ${priceBlock(p, t, 'price--lg', site.vatRate)}
      <ul class="buybox__meta">
        <li>${icon('truck')}${p.leadTime ? esc(p.leadTime) : t.leadTimeOnRequest}</li>
        ${orderable && leadDays(p) ? `<li>${icon('check')}<span>${T('Verwachte verzending rond', 'Expected dispatch around')} <time data-ship-days="${leadDays(p)}" datetime="${isoDateIn(leadDays(p))}">${fmtLongDate(isoDateIn(leadDays(p)))}</time></span></li>` : ''}
        ${p.stock ? `<li>${icon('check')}${esc(p.stock)}</li>` : ''}
        ${p.sku ? `<li>${T('Artikelnummer', 'Item number')}: ${esc(p.sku)}</li>` : ''}
      </ul>
      ${orderable ? `<form class="buybox__cart" data-add-form="${esc(p.id)}">
        <label for="qty">${T('Aantal', 'Quantity')}</label>
        <div class="qty"><button type="button" data-qty-step="-1" aria-label="${T('Aantal verlagen', 'Decrease quantity')}">−</button><input id="qty" name="qty" type="number" min="1" max="999" value="1" inputmode="numeric"><button type="button" data-qty-step="1" aria-label="${T('Aantal verhogen', 'Increase quantity')}">+</button></div>
        <button class="btn btn--primary btn--lg" type="submit">${icon('cart')}${t.addToCart}</button>
      </form>` : ''}
      <a class="btn ${orderable ? 'btn--ghost' : 'btn--primary btn--lg'} btn--block" href="/offerte-aanvragen/?product=${encodeURIComponent(p.id)}">${T('Offerte aanvragen', 'Request a quote')}</a>
      ${orderable ? `<p class="buybox__tip">${icon('info')}${t.cartTip}</p>` : `<p class="buybox__tip">${icon('info')}${T('Dit product leveren wij op aanvraag. U ontvangt een voorstel op basis van uw situatie.', 'We supply this product on request. You will receive a proposal based on your situation.')}</p>`}
      <div class="buybox__help">${icon('phone')}<div><strong>${T('Vragen over dit product?', 'Questions about this product?')}</strong><br><a href="tel:${site.phonePrimary.tel}">${site.phonePrimary.display}</a></div></div>
    </div>
  </div>
</section>
${scene}
<nav class="subnav" aria-label="${T('Op deze pagina', 'On this page')}"><div class="container"><ul>
  ${sc ? `<li><a href="#beeld">${T('Zo werkt het', 'How it works')}</a></li>` : ''}  <li><a href="#toepassing">${T('Toepassing', 'Application')}</a></li><li><a href="#voordelen">${T('Voordelen', 'Benefits')}</a></li><li><a href="#specificaties">${T('Specificaties', 'Specifications')}</a></li>${p.sizes ? `<li><a href="#uitvoeringen">${T('Uitvoeringen', 'Versions')}</a></li>` : ''}<li><a href="#geschikt">${T('Geschikt voor', 'Suitable for')}</a></li>${practice ? `<li><a href="#praktijk">${T('In de praktijk', 'In practice')}</a></li>` : ''}${c.productPage?.compare && p.line !== 'Starter' ? `<li><a href="#vergelijking">${T('Vergelijking', 'Comparison')}</a></li>` : ''}${productFaq(c, p).length ? `<li><a href="#vragen">${T('Vragen', 'Questions')}</a></li>` : ''}<li><a href="#downloads">Downloads</a></li>
</ul></div></nav>

<section class="section section--tight"><div class="container product-detail">
  <div class="product-detail__main">
    <section id="toepassing" class="pd-block"><h2>${T('Waarvoor is dit product?', 'What is this product for?')}</h2>${p.purpose.map((x) => `<p>${esc(x)}</p>`).join('')}${hubLink(c, p, ctx.topics)}</section>
    <section id="voordelen" class="pd-block"><h2>${T('Belangrijkste voordelen', 'Key benefits')}</h2><ul class="check-list">${p.benefits.slice(0, 4).map((b) => `<li>${icon('check')}${esc(b)}</li>`).join('')}</ul></section>
    <section id="specificaties" class="pd-block"><h2>${T('Specificaties', 'Specifications')}</h2>
      <table class="spec-table"><caption class="sr-only">${T('Specificaties', 'Specifications')} ${esc(p.name)}</caption><tbody>
        ${/* Alleen bekende gegevens tonen; wat ontbreekt staat niet als losse regel in de tabel. */ ''}${SPEC_LABELS().filter(([k]) => p.specs?.[k]).map(([k, l]) => `<tr><th scope="row">${l}</th><td>${esc(p.specs[k])}${k === 'certificering' ? `<br><span class="small muted">${t.foreignCertNote}</span>` : ''}</td></tr>`).join('')}
        ${p.liquids?.length ? `<tr><th scope="row">${T('Geschikte vloeistoffen', 'Suitable liquids')}</th><td>${esc(p.liquids.join(', '))}</td></tr>` : ''}
      </tbody></table>
      <p class="spec-more">${icon('info')}<span>${T('Meer informatie nodig, bijvoorbeeld over een specificatie of de geschiktheid voor uw vloeistof?', 'Need more information, for example about a specification or the suitability for your liquid?')} <a href="/offerte-aanvragen/?type=advies&amp;product=${encodeURIComponent(p.id)}">${T('Neem contact op', 'Contact us')}</a>.${p.source ? ` <span class="muted">${T('Bron: productinformatie van de fabrikant, wijzigingen voorbehouden.', 'Source: product information from the manufacturer, subject to change.')}</span>` : ''}</span></p>
    </section>
    ${p.sizes ? `<section id="uitvoeringen" class="pd-block"><h2>${T('Uitvoeringen', 'Versions')}</h2><div class="table-scroll"><table class="spec-table spec-table--grid"><caption class="sr-only">${T('Uitvoeringen', 'Versions')} ${esc(p.name)}</caption><thead><tr>${p.sizes.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${p.sizes.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${p.sizes.note ? `<p class="small muted">${esc(p.sizes.note)}</p>` : ''}</section>` : ''}
    <section id="geschikt" class="pd-block"><h2>${T('Geschikt voor', 'Suitable for')}</h2><ul class="check-list">${p.suitableFor.map((b) => `<li>${icon('check')}${esc(b)}</li>`).join('')}</ul></section>
    ${apps?.length ? `<section id="toepassingen" class="pd-block"><h2>${T('Toepassingen', 'Applications')}</h2><ul class="check-list">${apps.map((b) => `<li>${icon('check')}${esc(b)}</li>`).join('')}</ul></section>` : ''}
    ${practice}
    ${p.line === 'Starter' ? '' : compareBlock(c)}
    ${productFaqBlock(c, p)}
    <section id="downloads" class="pd-block"><h2>Downloads</h2>
      ${(p.downloads || []).map((d) => `<a class="download" href="${esc(isEn() && d.hrefEn ? d.hrefEn : d.href)}" download>${icon('download')}<span>${esc(d.label)}</span></a>`).join('')}
      <p class="muted">${T('Een volledige datasheet ontvangt u op aanvraag.', 'A full datasheet is available on request.')} <a href="mailto:${site.email}?subject=${encodeURIComponent(`Datasheet ${p.name}`)}">${T('Vraag de datasheet aan', 'Request the datasheet')}</a>.</p>
    </section>
    <div class="notice">${icon('info')}<p>${t.requirementsNote}</p></div>
  </div>
</div></section>

${related.length ? `<section class="section section--grey" aria-labelledby="h-related"><div class="container"><h2 id="h-related">${T('Gerelateerde producten', 'Related products')}</h2><div class="product-grid product-grid--3">${related.map((r) => productCard(r, ctx)).join('')}</div></div></section>` : ''}
<div class="container section--tight">${adviceBlock(site, { title: T('Hulp nodig bij uw keuze?', 'Need help choosing?'), text: T('Wij controleren of dit product past bij uw vloeistof, hoeveelheid en locatie.', 'We check whether this product suits your liquid, quantity and location.') })}</div>
${buybar}`;

  const ld = {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.short, category: c.name,
    url: site.baseUrl + urls.product(p),
    brand: { '@type': 'Brand', name: brand.name }, manufacturer: { '@type': 'Organization', name: brand.name }
  };
  ld.sku = p.sku || p.id;
  ld.itemCondition = 'https://schema.org/NewCondition';
  // Kenmerken uit de specificaties: helpt zoekmachines en AI-assistenten om maten en capaciteit te begrijpen.
  const props = SPEC_LABELS().filter(([k]) => p.specs?.[k]).map(([k, l]) => ({ '@type': 'PropertyValue', name: l, value: p.specs[k] }));
  if (props.length) ld.additionalProperty = props;
  const realImages = images.filter((i) => i.src).map((i) => site.baseUrl + i.src);
  if (realImages.length) ld.image = realImages;
  if (hasRealPrice(p) && !p.quoteOnly) {
    ld.offers = {
      // Prijs incl. btw (zoals Google in Nederland verwacht en gelijk aan de Merchant Center-feed); die staat ook zichtbaar op de pagina.
      '@type': 'Offer', url: site.baseUrl + urls.product(p), priceCurrency: 'EUR', price: inclVat(p.price, site.vatRate).toFixed(2),
      availability: 'https://schema.org/BackOrder',
      priceSpecification: { '@type': 'UnitPriceSpecification', price: inclVat(p.price, site.vatRate).toFixed(2), priceCurrency: 'EUR', valueAddedTaxIncluded: true },
      seller: { '@type': 'Organization', name: 'EnviroFlow' },
      // Volgens /retourneren/: retour melden binnen 5 werkdagen, terugsturen per post op kosten van de klant.
      hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', applicableCountry: 'NL', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 5, returnMethod: 'https://schema.org/ReturnByMail', returnFees: 'https://schema.org/ReturnShippingFees', merchantReturnLink: site.baseUrl + localPath('/retourneren/') }
    };
  }
  const faqLd = productFaq(c, p).length ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: productFaq(c, p).map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) } : null;
  return { path: urls.product(p), title: p.seoTitle || `${p.name} | EnviroFlow`, description: (orderable ? T(`${p.short} Online te bestellen of vraag een offerte aan bij EnviroFlow.`, `${p.short} Order online or request a quote from EnviroFlow.`) : T(`${p.short} Prijs op aanvraag. Vraag een offerte aan bij EnviroFlow.`, `${p.short} Price on request. Request a quote from EnviroFlow.`)).replace(/\s+/g, ' '), ogImage: images.find((i) => i.src)?.src, body, crumbs, jsonld: faqLd ? [ld, faqLd] : [ld], scripts: ['/assets/js/product.js'] };
}

/* ================================================================ CART & CHECKOUT */
const langField = () => `<input type="hidden" name="lang" value="${getLang()}">`;

export function cartPage(ctx) {
  const { t } = ctx;
  const body = `
<section class="page-head page-head--slim"><div class="container"><h1>${T('Winkelwagen', 'Shopping cart')}</h1></div></section>
<section class="section section--tight"><div class="container cart" data-cart-page>
  <div class="cart__main">
    <div data-cart-items><noscript><p>${T('Schakel JavaScript in om uw winkelwagen te bekijken, of <a href="/offerte-aanvragen/">vraag een offerte aan</a>.', 'Please enable JavaScript to view your shopping cart, or <a href="/offerte-aanvragen/">request a quote</a>.')}</p></noscript></div>
    <div class="cart__tip">${icon('info')}<p>${t.cartTip} <a href="/offerte-aanvragen/?bron=winkelwagen" data-cart-to-quote>${T('Vraag een offerte aan', 'Request a quote')}</a></p></div>
  </div>
  <aside class="cart__summary" aria-labelledby="h-summary">
    <h2 id="h-summary">${T('Overzicht', 'Summary')}</h2>
    <div data-cart-summary></div>
    <a class="btn btn--primary btn--block btn--lg" href="/afrekenen/" data-checkout-link>${T('Verder naar afrekenen', 'Proceed to checkout')}</a>
    <a class="btn btn--ghost btn--block" href="/offerte-aanvragen/?bron=winkelwagen" data-cart-to-quote>${T('Offerte aanvragen voor deze producten', 'Request a quote for these products')}</a>
    <p class="small muted">${T('Alle prijzen zijn exclusief btw, tenzij anders aangegeven.', 'All prices exclude VAT unless stated otherwise.')}</p>
  </aside>
</div></section>`;
  return { path: '/winkelwagen/', title: T('Winkelwagen | EnviroFlow', 'Shopping cart | EnviroFlow'), description: T('Uw winkelwagen bij EnviroFlow.', 'Your shopping cart at EnviroFlow.'), body, noindex: true, crumbs: [{ name: 'Home', url: '/' }, { name: T('Winkelwagen', 'Shopping cart'), url: '/winkelwagen/' }], scripts: ['/assets/js/cart.js'] };
}

export function checkoutPage(ctx) {
  const { site } = ctx;
  const countries = [['NL', T('Nederland', 'Netherlands')]];
  const addr = (prefix, required) => `
    ${field({ name: `${prefix}_street`, label: T('Straat en huisnummer', 'Street and house number'), required, autocomplete: `${prefix === 'delivery' ? 'shipping' : 'billing'} street-address`, full: true })}
    ${field({ name: `${prefix}_postcode`, label: T('Postcode', 'Postcode'), required, autocomplete: `${prefix === 'delivery' ? 'shipping' : 'billing'} postal-code` })}
    ${field({ name: `${prefix}_city`, label: T('Plaats', 'City'), required, autocomplete: `${prefix === 'delivery' ? 'shipping' : 'billing'} address-level2` })}
    ${field({ name: `${prefix}_country`, label: T('Land', 'Country'), type: 'select', options: countries, required, value: 'NL' })}`;
  const body = `
<section class="page-head page-head--slim"><div class="container"><h1>${T('Afrekenen', 'Checkout')}</h1><ol class="checkout-steps" aria-label="${T('Stappen', 'Steps')}"><li>${T('Winkelwagen', 'Shopping cart')}</li><li aria-current="step">${T('Gegevens &amp; betaling', 'Details &amp; payment')}</li><li>${T('Bevestiging', 'Confirmation')}</li></ol></div></section>
<section class="section section--tight"><div class="container checkout">
  <form class="checkout__form form" action="/api/order" method="post" data-checkout-form novalidate>
    ${honeypot()}
    ${langField()}
    <fieldset class="form-section"><legend>${T('Bedrijfsgegevens', 'Company details')}</legend><div class="form-grid">
      ${field({ name: 'company', label: T('Bedrijfsnaam', 'Company name'), required: true, autocomplete: 'organization' })}
      ${field({ name: 'vat_number', label: T('Btw-nummer', 'VAT number'), autocomplete: 'off', hint: T('Bijvoorbeeld NL123456789B01', 'For example NL123456789B01') })}
      ${field({ name: 'name', label: T('Contactpersoon', 'Contact person'), required: true, autocomplete: 'name' })}
      ${field({ name: 'reference', label: T('Uw referentie / inkoopordernummer', 'Your reference / purchase order number') })}
      ${field({ name: 'email', label: T('E-mailadres', 'Email address'), type: 'email', required: true, autocomplete: 'email' })}
      ${field({ name: 'phone', label: T('Telefoonnummer', 'Phone number'), type: 'tel', required: true, autocomplete: 'tel' })}
    </div></fieldset>
    <fieldset class="form-section"><legend>${T('Afleveradres', 'Delivery address')}</legend><div class="form-grid">${addr('delivery', true)}</div></fieldset>
    <fieldset class="form-section"><legend>${T('Factuuradres', 'Billing address')}</legend>
      <label class="check"><input type="checkbox" name="billing_same" value="1" checked data-billing-same><span>${T('Factuuradres is gelijk aan afleveradres', 'Billing address is the same as the delivery address')}</span></label>
      <div class="form-grid" data-billing-fields hidden>${addr('billing', false)}</div>
    </fieldset>
    <fieldset class="form-section"><legend>${T('Levering', 'Delivery')}</legend>
      ${field({ name: 'remarks', label: T('Opmerkingen voor de levering', 'Delivery notes'), type: 'textarea', hint: T('Bijvoorbeeld lostijden, bereikbaarheid voor een vrachtwagen, laadperron of heftruck aanwezig.', 'For example unloading times, access for a lorry, whether a loading dock or forklift is available.'), full: true })}
    </fieldset>
    <fieldset class="form-section"><legend>${T('Betaalmethode', 'Payment method')}</legend>
      <div class="pay-methods">${site.paymentMethods.map((m, i) => `<label class="pay-method"${m.appleOnly ? ' data-apple-only hidden' : ''}><input type="radio" name="payment_method" value="${m.id}" ${i === 0 ? 'checked' : ''} required><span>${esc(m.label)}</span></label>`).join('')}</div>
    </fieldset>
    <div class="form-section">
      <label class="check"><input type="checkbox" name="terms" value="1" required><span>${T('Ik ga akkoord met de <a href="/algemene-voorwaarden/" target="_blank" rel="noopener">algemene voorwaarden</a> en heb het <a href="/privacybeleid/" target="_blank" rel="noopener">privacybeleid</a> gelezen.', 'I agree to the <a href="/algemene-voorwaarden/" target="_blank" rel="noopener">terms and conditions</a> and have read the <a href="/privacybeleid/" target="_blank" rel="noopener">privacy policy</a>.')} <span class="req" aria-hidden="true">*</span></span></label>
    </div>
    <input type="hidden" name="items" data-items-field>
    ${formStatus()}
    <button class="btn btn--primary btn--lg" type="submit" data-submit>${T('Bestelling plaatsen en betalen', 'Place order and pay')}</button>
    <p class="small muted">${T('U wordt doorgestuurd naar een beveiligde betaalpagina.', 'You will be redirected to a secure payment page.')}</p>
  </form>
  <aside class="checkout__summary" aria-labelledby="h-order">
    <h2 id="h-order">${T('Uw bestelling', 'Your order')}</h2>
    <div data-checkout-summary></div>
    <a class="small" href="/winkelwagen/">${T('Winkelwagen aanpassen', 'Edit shopping cart')}</a>
  </aside>
</div></section>`;
  return { path: '/afrekenen/', title: T('Afrekenen | EnviroFlow', 'Checkout | EnviroFlow'), description: T('Rond uw bestelling bij EnviroFlow af.', 'Complete your order with EnviroFlow.'), body, noindex: true, crumbs: [{ name: 'Home', url: '/' }, { name: T('Winkelwagen', 'Shopping cart'), url: '/winkelwagen/' }, { name: T('Afrekenen', 'Checkout'), url: '/afrekenen/' }], scripts: ['/assets/js/cart.js'] };
}

export function orderStatusPage() {
  const body = `<section class="section"><div class="container container--narrow" data-order-status>
  <h1>${T('Uw bestelling', 'Your order')}</h1>
  <p data-order-message>${T('Wij controleren de status van uw betaling…', 'We are checking the status of your payment…')}</p>
  <div class="btn-row"><a class="btn btn--ghost" href="/">${T('Naar de homepage', 'To the homepage')}</a><a class="btn btn--ghost" href="/contact/">Contact</a></div>
</div></section>`;
  return { path: '/bestelling/', title: T('Bestelling | EnviroFlow', 'Order | EnviroFlow'), description: T('Status van uw bestelling bij EnviroFlow.', 'Status of your order with EnviroFlow.'), body, noindex: true, scripts: ['/assets/js/cart.js'] };
}

/* ================================================================ FORMULIEREN */
function contactFields() {
  return `${field({ name: 'company', label: T('Bedrijfsnaam', 'Company name'), required: true, autocomplete: 'organization' })}
  ${field({ name: 'name', label: T('Naam', 'Name'), required: true, autocomplete: 'name' })}
  ${field({ name: 'email', label: T('E-mailadres', 'Email address'), type: 'email', required: true, autocomplete: 'email' })}
  ${field({ name: 'phone', label: T('Telefoonnummer', 'Phone number'), type: 'tel', required: true, autocomplete: 'tel' })}`;
}

const uploadField = (label = T('Bestanden of foto\'s', 'Files or photos')) => field({ name: 'files', label, type: 'file', accept: '.jpg,.jpeg,.png,.webp,.heic,.pdf', multiple: true, hint: T('Maximaal 10 bestanden van elk 10 MB (jpg, png, webp, heic of pdf).', 'Up to 10 files of 10 MB each (jpg, png, webp, heic or pdf).'), full: true });

const privacyCheck = () => `<label class="check"><input type="checkbox" name="privacy" value="1" required><span>${T('Ik ga akkoord dat EnviroFlow mijn gegevens gebruikt om contact met mij op te nemen over deze aanvraag (zie <a href="/privacybeleid/">privacybeleid</a>).', 'I agree that EnviroFlow may use my details to contact me about this request (see <a href="/privacybeleid/">privacy policy</a>).')} <span class="req" aria-hidden="true">*</span></span></label>`;

// Keuzelijsten: de waarde blijft Nederlands (voor de interne e-mail), het label volgt de taal.
const UNKNOWN = () => ['Weet ik nog niet', T('Weet ik nog niet', "Don't know yet")];

export function quoteForm(ctx) {
  const { products } = ctx;
  return `<form class="form" action="/api/quote" method="post" enctype="multipart/form-data" data-form="quote" novalidate>
  ${honeypot()}
  ${langField()}
  <fieldset class="form-section"><legend>${T('Soort aanvraag', 'Type of request')}</legend>
    <div class="radio-row"><label class="check"><input type="radio" name="request_type" value="offerte" checked><span>${T('Offerte', 'Quote')}</span></label><label class="check"><input type="radio" name="request_type" value="advies"><span>${T('Advies', 'Advice')}</span></label></div>
  </fieldset>
  <fieldset class="form-section"><legend>${T('Uw gegevens', 'Your details')}</legend><div class="form-grid">${contactFields()}</div></fieldset>
  <fieldset class="form-section"><legend>${T('Uw aanvraag', 'Your request')}</legend><div class="form-grid">
    ${field({ name: 'product', label: 'Product', type: 'select', options: [['', T('Kies een product (optioneel)', 'Choose a product (optional)')], ...products.map((p) => [p.id, p.name]), ['anders', T('Anders / weet ik nog niet', "Other / don't know yet")]] })}
    ${field({ name: 'quantity', label: T('Aantal', 'Quantity'), type: 'number', attrs: 'min="1" inputmode="numeric"' })}
    ${field({ name: 'liquid', label: T('Type vloeistof', 'Type of liquid'), hint: T('Bijvoorbeeld diesel, bluswater, drijfmest of een chemische stof', 'For example diesel, fire water, liquid manure or a chemical') })}
    ${field({ name: 'application', label: T('Toepassing', 'Application') })}
    ${field({ name: 'delivery_date', label: T('Gewenste leverdatum', 'Preferred delivery date'), type: 'date' })}
    ${field({ name: 'remarks', label: T('Opmerkingen', 'Remarks'), type: 'textarea', rows: 5, full: true, hint: T('Vertel zo veel mogelijk over uw situatie: locatie, afmetingen, binnen of buiten, tijdelijk of permanent.', 'Tell us as much as possible about your situation: location, dimensions, indoors or outdoors, temporary or permanent.') })}
    ${uploadField()}
    ${insightFields()}
  </div></fieldset>
  <input type="hidden" name="source" value="">
  ${privacyCheck()}
  ${formStatus()}
  <button class="btn btn--primary btn--lg" type="submit" data-submit>${T('Aanvraag versturen', 'Send request')}</button>
</form>`;
}

export function customForm() {
  return `<form class="form" action="/api/custom" method="post" enctype="multipart/form-data" data-form="custom" novalidate>
  ${honeypot()}
  ${langField()}
  <h2 class="form-title" id="h-maatwerk-form">${T('Maatwerk aanvragen', 'Request a custom solution')}</h2>
  <fieldset class="form-section"><legend>${T('Uw gegevens', 'Your details')}</legend><div class="form-grid">${contactFields()}</div></fieldset>
  <fieldset class="form-section"><legend>${T('Uw situatie', 'Your situation')}</legend><div class="form-grid">
    ${field({ name: 'liquid', label: T('Type vloeistof', 'Type of liquid') })}
    ${field({ name: 'volume', label: T('Volume', 'Volume'), hint: T("Bijvoorbeeld 2 IBC's, 5.000 liter of 50 m³", 'For example 2 IBCs, 5,000 litres or 50 m³') })}
    ${field({ name: 'dimensions', label: T('Afmetingen (beschikbare ruimte)', 'Dimensions (available space)'), hint: T('Lengte × breedte × hoogte in meters', 'Length × width × height in metres') })}
    ${field({ name: 'application', label: T('Toepassing', 'Application') })}
    ${field({ name: 'location', label: T('Locatie', 'Location'), type: 'select', options: [['', T('Maak een keuze', 'Make a choice')], ['Binnen', T('Binnen', 'Indoors')], ['Buiten', T('Buiten', 'Outdoors')], ['Binnen en buiten', T('Binnen en buiten', 'Indoors and outdoors')], UNKNOWN()] })}
    ${field({ name: 'duration', label: T('Tijdelijk of permanent', 'Temporary or permanent'), type: 'select', options: [['', T('Maak een keuze', 'Make a choice')], ['Tijdelijk', T('Tijdelijk', 'Temporary')], ['Permanent', T('Permanent', 'Permanent')], UNKNOWN()] })}
    ${field({ name: 'wish', label: T('Gewenste oplossing', 'Desired solution'), type: 'textarea', rows: 5, full: true, hint: T('Beschrijf wat u nodig heeft. Een schets of foto helpt.', 'Describe what you need. A sketch or photo helps.') })}
    ${uploadField(T("Foto's of tekeningen", 'Photos or drawings'))}
    ${insightFields()}
  </div></fieldset>
  ${privacyCheck()}
  ${formStatus()}
  <button class="btn btn--primary btn--lg" type="submit" data-submit>${T('Maatwerkaanvraag versturen', 'Send custom request')}</button>
</form>`;
}

function formAside(site) {
  return `<aside class="form-aside">
  <div class="card"><h2>${T('Wat gebeurt er na uw aanvraag?', 'What happens after your request?')}</h2>${stepsMini()}</div>
  <div class="card"><h2>${T('Liever direct contact?', 'Prefer direct contact?')}</h2>
    <p><a href="tel:${site.phonePrimary.tel}">${icon('phone')} ${site.phonePrimary.display}</a><br><a href="mailto:${site.email}">${icon('mail')} ${site.email}</a></p>
  </div>
</aside>`;
}
const stepsMini = () => T(
  `<ol class="steps-mini"><li>Wij bekijken uw aanvraag.</li><li>Wij nemen contact op om uw situatie te bespreken.</li><li>U ontvangt een voorstel.</li></ol>`,
  `<ol class="steps-mini"><li>We review your request.</li><li>We contact you to discuss your situation.</li><li>You receive a proposal.</li></ol>`
);

export function quotePage(ctx) {
  const body = `
<section class="page-head page-head--slim"><div class="container"><h1 data-quote-title>${T('Offerte of advies aanvragen', 'Request a quote or advice')}</h1><p class="lead">${T('Vertel ons wat u nodig heeft. Wij denken mee en sturen u een passend voorstel.', 'Tell us what you need. We will think along with you and send you a suitable proposal.')}</p><div class="prefill-note" data-prefill-note hidden></div></div></section>
<section class="section section--tight"><div class="container split split--form">${quoteForm(ctx)}${formAside(ctx.site)}</div></section>`;
  return { path: '/offerte-aanvragen/', title: T('Offerte aanvragen | EnviroFlow', 'Request a quote | EnviroFlow'), description: T('Vraag een offerte of advies aan voor flexibele opvangbakken, tanks, waterkeringen of maatwerk. EnviroFlow denkt mee en stuurt een passend voorstel.', 'Request a quote or advice for flexible spill trays, tanks, flood barriers or custom solutions. EnviroFlow thinks along with you and sends a suitable proposal.'), body, crumbs: [{ name: 'Home', url: '/' }, { name: T('Offerte aanvragen', 'Request a quote'), url: '/offerte-aanvragen/' }], scripts: ['/assets/js/forms.js'] };
}

export function customPage(ctx) {
  const body = `
<section class="page-head page-head--slim"><div class="container"><h1>${T('Maatwerk aanvragen', 'Request a custom solution')}</h1><p class="lead">${T('Staat uw oplossing er niet tussen? Beschrijf uw situatie. Wij bekijken samen met de fabrikant wat mogelijk is.', "Can't find your solution? Describe your situation. Together with the manufacturer, we will look at what is possible.")}</p></div></section>
<section class="section section--tight"><div class="container split split--form">${customForm(ctx)}${formAside(ctx.site)}</div></section>`;
  return { path: '/maatwerk-aanvragen/', title: T('Maatwerk aanvragen | EnviroFlow', 'Request a custom solution | EnviroFlow'), description: T('Opvangbak, tank, mat of hoes op maat nodig? Beschrijf uw situatie en ontvang een voorstel van EnviroFlow.', 'Need a custom spill tray, tank, mat or cover? Describe your situation and receive a proposal from EnviroFlow.'), body, crumbs: [{ name: 'Home', url: '/' }, { name: T('Maatwerk aanvragen', 'Custom solutions'), url: '/maatwerk-aanvragen/' }], scripts: ['/assets/js/forms.js'] };
}

export function thanksPage(ctx) {
  const body = `<section class="section"><div class="container container--narrow thanks">${icon('check', 'thanks__icon')}<h1>${T('Bedankt voor uw aanvraag', 'Thank you for your request')}</h1><p class="lead">${ctx.t.formThanks}</p><p data-request-nr hidden></p><script>(function(){var n=new URLSearchParams(location.search).get('nr');if(!n||!/^Enviroflow OF\\d{6,}$/.test(n))return;var p=document.querySelector('[data-request-nr]'),b=document.createElement('strong');b.textContent=n;p.append(${JSON.stringify(T('Uw aanvraag ', 'Your request '))},b,${JSON.stringify(T(' is ontvangen. Vermeld dit nummer als u contact met ons opneemt.', ' has been received. Please quote this number when you contact us.'))});p.hidden=false;})();</script><div class="btn-row"><a class="btn btn--primary" href="/producten/">${T('Verder kijken', 'Continue browsing')}</a><a class="btn btn--ghost" href="/">${T('Naar de homepage', 'To the homepage')}</a></div></div></section>`;
  return { path: '/bedankt/', title: T('Bedankt | EnviroFlow', 'Thank you | EnviroFlow'), description: T('Bedankt voor uw aanvraag bij EnviroFlow.', 'Thank you for your request to EnviroFlow.'), body, noindex: true };
}

/* ================================================================ KEUZEHULP */
export function keuzehulpPage(ctx) {
  const { categories, urls, products } = ctx;
  const catData = categories.map((c) => ({ id: c.id, name: c.name, short: c.short, url: localPath(urls.category(c)) }));
  const prodData = products.filter(isOrderable).map((p) => ({ id: p.id, name: p.name, url: localPath(urls.product(p)), category: p.category, ibc: p.attributes?.ibcCount || null, drums: p.attributes?.drumCount || null }));
  const radio = (name, opts) => `<div class="choice-grid">${opts.map(([v, l]) => `<label class="choice"><input type="radio" name="${name}" value="${v}" required><span>${l}</span></label>`).join('')}</div>`;
  const dunno = T('Weet ik nog niet', "Don't know yet");
  const steps = [
    ['doel', T('Wat wilt u doen?', 'What do you want to do?'), radio('doel', [['opvangen', T('Vloeistof opvangen (lekkages, morsingen)', 'Contain liquid (leaks, spills)')], ['opslaan', T('Vloeistof opslaan', 'Store liquid')], ['beschermen', T('Beschermen tegen water', 'Protect against water')], ['anders', T('Iets anders', 'Something else')]])],
    ['vloeistof', T('Om welke vloeistof gaat het?', 'Which liquid is involved?'), radio('vloeistof', [['olie-chemicalien', T('Olie of chemicaliën', 'Oil or chemicals')], ['brandstof', T('Brandstof', 'Fuel')], ['drinkwater', T('Drinkwater', 'Drinking water')], ['bluswater', T('Bluswater', 'Fire water')], ['proceswater', T('Proces- of regenwater', 'Process water or rainwater')], ['afvalwater', T('Afvalwater', 'Waste water')], ['mest', T('Mest', 'Manure')], ['uan', T('UAN / vloeibare meststof', 'UAN / liquid fertiliser')], ['anders', T('Anders', 'Other')]])],
    ['hoeveelheid', T('Om hoeveel gaat het?', 'How much is involved?'), `<div class="form-grid form-grid--tight"><div class="field"><label for="kh-aantal">${T('Hoeveelheid', 'Quantity')}</label><input id="kh-aantal" name="aantal" type="number" min="0" step="any" inputmode="decimal"></div><div class="field"><label for="kh-eenheid">${T('Eenheid', 'Unit')}</label><select id="kh-eenheid" name="eenheid"><option value="IBC's">${T("IBC's", 'IBCs')}</option><option value="vaten">${T('Vaten', 'Drums')}</option><option value="liter">${T('Liter', 'Litres')}</option><option value="m³">m³</option></select></div></div><p class="field__hint">${T('Weet u het niet precies? Een schatting is voldoende, of laat het veld leeg.', 'Not sure exactly? An estimate is fine, or leave the field empty.')}</p>`],
    ['locatie', T('Staat de oplossing binnen of buiten?', 'Will the solution be indoors or outdoors?'), radio('locatie', [['binnen', T('Binnen', 'Indoors')], ['buiten', T('Buiten', 'Outdoors')], ['beide', T('Beide / wisselend', 'Both / varying')], ['onbekend', dunno]])],
    ['duur', T('Tijdelijk of permanent? Vast of mobiel?', 'Temporary or permanent? Fixed or mobile?'), `<p class="choice-label" id="kh-duur-l">${T('Duur', 'Duration')}</p>${radio('duur', [['tijdelijk', T('Tijdelijk', 'Temporary')], ['permanent', T('Permanent', 'Permanent')], ['onbekend', dunno]])}<p class="choice-label">${T('Plaatsing', 'Placement')}</p><div class="choice-grid">${[['vast', T('Vaste plek', 'Fixed location')], ['mobiel', T('Mobiel / verplaatsbaar', 'Mobile / movable')], ['onbekend', dunno]].map(([v, l]) => `<label class="choice"><input type="radio" name="mobiliteit" value="${v}"><span>${l}</span></label>`).join('')}</div>`],
    ['ruimte', T('Hoeveel ruimte is er beschikbaar?', 'How much space is available?'), `<div class="form-grid form-grid--tight"><div class="field"><label for="kh-l">${T('Lengte (m)', 'Length (m)')}</label><input id="kh-l" name="lengte" type="number" min="0" step="any" inputmode="decimal"></div><div class="field"><label for="kh-b">${T('Breedte (m)', 'Width (m)')}</label><input id="kh-b" name="breedte" type="number" min="0" step="any" inputmode="decimal"></div><div class="field"><label for="kh-h">${T('Hoogte (m)', 'Height (m)')}</label><input id="kh-h" name="hoogte" type="number" min="0" step="any" inputmode="decimal"></div></div><p class="field__hint">${T('Optioneel. Laat leeg als u het niet weet.', "Optional. Leave empty if you don't know.")}</p>`]
  ];
  const body = `
<section class="page-head page-head--slim"><div class="container container--narrow"><h1>${T('Welke oplossing heb ik nodig?', 'Which solution do I need?')}</h1><p class="lead">${T('Beantwoord zes korte vragen. U ziet direct welke oplossingen geschikt kunnen zijn.', 'Answer six short questions. You will immediately see which solutions may be suitable.')}</p></div></section>
<section class="section section--tight"><div class="container container--narrow">
  <form class="wizard" action="/offerte-aanvragen/" method="get" data-wizard novalidate>
    <input type="hidden" name="bron" value="keuzehulp">
    <div class="wizard__progress" aria-hidden="true"><div class="wizard__bar" data-wizard-bar></div></div>
    <p class="wizard__count" data-wizard-count aria-live="polite">${T('Vraag', 'Question')} 1 ${T('van', 'of')} ${steps.length}</p>
    ${steps.map(([key, q, inner], i) => `<fieldset class="wizard__step" data-step="${key}" ${i ? 'data-hidden' : ''}><legend><h2 class="wizard__q" tabindex="-1">${q}</h2></legend>${inner}</fieldset>`).join('')}
    <div class="wizard__nav">
      <button class="btn btn--ghost" type="button" data-wizard-prev hidden>${T('Vorige', 'Previous')}</button>
      <button class="btn btn--primary" type="button" data-wizard-next>${T('Volgende', 'Next')} ${icon('arrow')}</button>
      <noscript><button class="btn btn--primary" type="submit">${T('Verstuur naar een specialist', 'Send to a specialist')}</button></noscript>
    </div>
    <p class="wizard__error" role="alert" data-wizard-error hidden>${T('Maak een keuze om verder te gaan.', 'Please make a choice to continue.')}</p>
  </form>
  <section class="wizard-result" data-wizard-result hidden aria-labelledby="h-result">
    <h2 id="h-result" tabindex="-1">${T('Op basis van uw antwoorden kunnen deze oplossingen geschikt zijn', 'Based on your answers, these solutions may be suitable')}</h2>
    <div data-result-summary class="result-summary"></div>
    <div class="cat-grid cat-grid--compact" data-result-cats></div>
    <div data-result-products></div>
    <div class="notice">${icon('info')}<p>${T('Dit is een eerste indicatie.', 'This is a first indication.')} ${ctx.t.requirementsNote}</p></div>
    <div class="btn-row"><a class="btn btn--primary btn--lg" href="/offerte-aanvragen/?bron=keuzehulp" data-result-cta>${T('Laat een specialist meekijken', 'Have a specialist take a look')}</a><button class="btn btn--ghost" type="button" data-wizard-restart>${T('Opnieuw beginnen', 'Start again')}</button></div>
  </section>
</div></section>
<script type="application/json" id="kh-data">${JSON.stringify({ categories: catData, products: prodData }).replace(/</g, '\\u003c')}</script>`;
  return { path: '/keuzehulp/', title: T('Keuzehulp: welke oplossing heb ik nodig? | EnviroFlow', 'Selection guide: which solution do I need? | EnviroFlow'), description: T('Beantwoord zes korte vragen over uw vloeistof, hoeveelheid en locatie en zie welke opvangbak, tank of waterkering geschikt kan zijn.', 'Answer six short questions about your liquid, quantity and location and see which spill tray, tank or flood barrier may be suitable.'), body, crumbs: [{ name: 'Home', url: '/' }, { name: T('Keuzehulp', 'Selection guide'), url: '/keuzehulp/' }], scripts: ['/assets/js/keuzehulp.js'] };
}
