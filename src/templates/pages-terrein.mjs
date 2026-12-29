// "Past een bluswatertank op uw terrein?": de klant legt een Waterbase F op schaal op de luchtfoto van zijn terrein.
// De kaart en de tekening staan in src/assets/js/terrein.js, het rekenwerk in src/assets/js/terrein-reken.js.
import { icon, faqBlock, adviceBlock } from './ui.mjs';
import { poster } from './scenes.mjs';
import { T, numberLocale } from '../lib/i18n.mjs';

export const TERREIN = '/bluswatertank-op-uw-terrein/';
const TANK = 'exflo-waterbase-f';

/** Tankmaten uit products.json (sizes.rows, bijv. "8,78 × 7,45 m" en "50 m³"). Is een rij niet te lezen, dan stopt de build. */
export function tankSizes(products) {
  const rows = products.find((p) => p.id === TANK)?.sizes?.rows;
  if (!rows?.length) throw new Error(`${TANK}: geen tankmaten (sizes.rows) gevonden in products.json`);
  return rows.map((row, i) => {
    const dim = /^(\d+(?:[.,]\d+)?)\s*×\s*(\d+(?:[.,]\d+)?)\s*m$/.exec(String(row?.[0]).trim());
    const vol = /^(\d+)\s*m³$/.exec(String(row?.[1]).trim());
    if (!dim || !vol) throw new Error(`${TANK}: rij ${i + 1} van sizes.rows in products.json is niet te lezen: ${JSON.stringify(row)}. Verwacht bijvoorbeeld ["8,78 × 7,45 m", "50 m³"].`);
    return { m3: Number(vol[1]), l: Number(dim[1].replace(',', '.')), b: Number(dim[2].replace(',', '.')) };
  });
}

/** Verwijzing naar de tool, op de categorie- en oplossingspagina over bluswater. */
export const terreinHint = () => `<section class="section section--tight"><div class="container"><div class="custom-hint">${icon('pin')}<div><h2>${T('Past een bluswatertank op uw terrein?', 'Does a fire water tank fit on your site?')}</h2><p>${T('Typ uw adres en leg de tank op schaal op de luchtfoto.', 'Type your address and place the tank to scale on the aerial photo.')}</p></div><a class="btn btn--ghost" href="${TERREIN}">${T('Bekijk het op de luchtfoto', 'See it on the aerial photo')}</a></div></div></section>`;

export function terreinPage(ctx) {
  const { site } = ctx; const path = TERREIN;
  const sizes = tankSizes(ctx.products); const small = sizes[0]; const big = sizes[sizes.length - 1];
  const start = Math.max(0, sizes.findIndex((s) => s.m3 === 100));
  const nf = new Intl.NumberFormat(numberLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const dim = (l, b) => `${nf.format(l)} × ${nf.format(b)} m`;
  const title = T('Past een bluswatertank op uw terrein?', 'Does a fire water tank fit on your site?');
  const quote = `/offerte-aanvragen/?product=${TANK}`;
  const slider = (id, label, attrs, out, hint = '') => `<div class="terrein__schuif"><label for="t-${id}">${label}</label><span data-uit="${id}" aria-hidden="true">${out}</span><input id="t-${id}" type="range" ${attrs}${hint ? ` aria-describedby="t-${id}-uitleg"` : ''}>${hint ? `<p id="t-${id}-uitleg">${hint}</p>` : ''}</div>`;
  const fault = (attr, text) => `<div class="terrein-fout" role="alert" ${attr} hidden><p>${text} ${T('Controleer uw internetverbinding en probeer het opnieuw.', 'Check your internet connection and try again.')}</p><div class="btn-row"><button type="button" class="btn btn--primary btn--sm">${T('Opnieuw proberen', 'Try again')}</button><a href="${quote}">${T('Of vraag direct een offerte aan', 'Or request a quote straight away')}</a></div></div>`;
  const num = (key, label) => `<div><dt data-uit="${key}-label">${label}</dt><dd data-uit="${key}"></dd></div>`;

  const faq = faqBlock([
    { q: T('Hoe nauwkeurig is de tekening?', 'How accurate is the drawing?'), a: T('De tank staat op schaal, met de maten van de fabrikant. De luchtfoto kan ouder zijn dan de situatie nu. Meet de plek daarom altijd na op uw terrein.', 'The tank is drawn to scale, with the dimensions of the manufacturer. The aerial photo may be older than the current situation. So always measure the spot on your site.') },
    { q: T('Hoeveel ruimte heeft een bluswatertank nodig?', 'How much space does a fire water tank need?'), a: T(`Een tank van ${small.m3} m³ is ${dim(small.l, small.b)}, een tank van ${big.m3} m³ is ${dim(big.l, big.b)}. De ondergrond moet vlak zijn, bijvoorbeeld een verdicht zandbed. Hoeveel vrije ruimte u rondom wilt, kiest u zelf in de tool. Overleg met de brandweer of dat genoeg is.`, `A tank of ${small.m3} m³ is ${dim(small.l, small.b)}, a tank of ${big.m3} m³ is ${dim(big.l, big.b)}. The surface must be level, for example a compacted sand bed. You choose how much free space you want around it in the tool. Ask the fire service whether that is enough.`) },
    { q: T(`Wat als ik meer dan ${big.m3} m³ nodig heb?`, `What if I need more than ${big.m3} m³?`), a: T('Dan plaatst u twee of drie tanks. Voor een voorraad van 360 m³ zijn bijvoorbeeld twee tanks van 200 m³ nodig. Hoeveel bluswater u nodig heeft, bepaalt de brandweer of veiligheidsregio.', 'Then you place two or three tanks. For a supply of 360 m³, for example, you need two tanks of 200 m³. The fire service or safety region determines how much fire water you need.') },
    { q: T('Wat gebeurt er met het adres dat ik intyp?', 'What happens to the address I type?'), a: T('Het adres en uw IP-adres gaan naar PDOK, de kaartdienst van de overheid. Van PDOK komt ook de luchtfoto. Wij krijgen het adres pas als u een aanvraag verstuurt.', 'The address and your IP address go to PDOK, the map service of the Dutch government. The aerial photo also comes from PDOK. We only receive the address when you send a request.') }
  ], T('Vragen over de tank op uw terrein', 'Questions about the tank on your site'));

  const body = `
<section class="lead-scene on-dark terrein-kop"><div class="container lead-scene__grid"><div class="lead-scene__txt">
  <h1>${title}</h1>
  <p class="lead">${T('Typ uw adres en leg de tank op schaal op een luchtfoto van uw terrein.', 'Type your address and place the tank to scale on an aerial photo of your site.')}</p>
  <div class="terrein-zoek" data-zoek>
    <label for="t-adres">${T('Adres in Nederland', 'Address in the Netherlands')}</label>
    <div class="terrein-zoek__veld">${icon('search')}<input id="t-adres" type="text" role="combobox" placeholder="${T('Bijv. Domplein 1, Utrecht', 'E.g. Domplein 1, Utrecht')}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" aria-autocomplete="list" aria-expanded="false" aria-controls="t-lijst" aria-describedby="t-privacy"><ul id="t-lijst" class="terrein-zoek__lijst" role="listbox" aria-label="${T('Gevonden adressen', 'Addresses found')}" hidden></ul></div>
    <div class="terrein-fout" role="alert" data-leeg hidden><p>${T('Wij vinden dit adres niet. Probeer postcode en huisnummer. Deze tool werkt alleen in Nederland.', 'We cannot find this address. Try the postcode and house number. This tool only works in the Netherlands.')}</p></div>
    ${fault('data-stuk', T('Wij kunnen het adres nu niet opzoeken.', 'We cannot look up the address right now.'))}
    <p id="t-privacy" class="terrein-zoek__hint">${T('Wij zoeken het adres op bij PDOK, de kaartdienst van de overheid. Lees ons <a href="/privacybeleid/">privacybeleid</a>.', 'We look up the address with PDOK, the map service of the Dutch government. Read our <a href="/privacybeleid/">privacy policy</a>.')}</p>
  </div>
  <noscript><p>${T(`Zonder JavaScript werkt de luchtfoto niet. Met de <a href="#maten">maten van de tank</a> kunt u de plek zelf nameten. Of <a href="${quote}">vraag een offerte aan</a>, dan denken wij mee.`, `The aerial photo does not work without JavaScript. With the <a href="#maten">dimensions of the tank</a> you can measure the spot yourself. Or <a href="${quote}">request a quote</a> and we will think along with you.`)}</p></noscript>
</div><div class="lead-scene__view" aria-hidden="true"><img src="${poster(TANK)}" alt="" width="1200" height="900" decoding="async"></div></div></section><div class="strap" aria-hidden="true"></div>

<section class="section section--tight terrein" id="terrein" aria-labelledby="h-terrein" data-terrein hidden><div class="container">
  <h2 id="h-terrein" class="terrein__adres">${icon('pin')}<span data-uit="adres"></span></h2>
  <div class="terrein__grid">
    <div class="terrein__links">
      <div class="terrein__kaart">
        <div class="terrein__vlak" data-vlak tabindex="0" role="application" aria-label="${T('Luchtfoto met de tank', 'Aerial photo with the tank')}" aria-describedby="t-toetsen"><canvas aria-hidden="true"></canvas></div>
        <p class="terrein__tip" data-tip hidden>${T('Sleep de tank naar de goede plek', 'Drag the tank to the right spot')}</p>
        <p class="terrein__tip" data-laad role="status" hidden>${T('Luchtfoto laden…', 'Loading aerial photo…')}</p>
        <p class="terrein__tip" data-wit role="status" hidden>${T('Geen luchtfoto buiten Nederland', 'No photo outside the Netherlands')}</p>
        <div class="terrein__zoom"><button type="button" data-zoom="1" aria-label="${T('Inzoomen', 'Zoom in')}">+</button><button type="button" data-zoom="-1" aria-label="${T('Uitzoomen', 'Zoom out')}">−</button></div>
        <button type="button" class="btn btn--primary btn--sm terrein__hier" data-hier hidden>${T('Zet de tank hier', 'Place the tank here')}</button>
        ${fault('data-fotostuk', T('De luchtfoto laadt niet.', 'The aerial photo does not load.'))}
        <p class="terrein__bron" data-bron>${T('Luchtfoto: Beeldmateriaal Nederland via PDOK, CC BY 4.0', 'Aerial photo: Beeldmateriaal Nederland via PDOK, CC BY 4.0')}</p>
      </div>
      <p class="terrein__toetsen" id="t-toetsen">${T('Met het toetsenbord: pijltjes verschuiven de tank 0,5 m, met Shift 0,1 m. Q en E draaien de tank, + en − zoomen.', 'With the keyboard: arrow keys move the tank 0.5 m, with Shift 0.1 m. Q and E rotate the tank, + and − zoom.')}</p>
    </div>
    <div class="terrein__paneel">
      <fieldset class="fit__opts" data-tabs hidden><legend>${T('Welke tank past u aan?', 'Which tank are you changing?')}</legend><div class="fit__row">${[1, 2, 3].map((n) => `<label class="pick"><input type="radio" name="terrein-tank" value="${n - 1}"><span>Tank ${n}</span></label>`).join('')}</div></fieldset>
      <fieldset class="fit__opts"><legend>${T('Welke maat?', 'Which size?')}</legend><div class="terrein__maten">${sizes.map((s, i) => `<label class="pick"><input type="radio" name="terrein-maat" value="${i}"${i === start ? ' checked' : ''}><span><b>${s.m3} m³</b> <small>${dim(s.l, s.b)}</small></span></label>`).join('')}</div></fieldset>
      ${slider('hoek', T('Draaien', 'Rotate'), 'min="0" max="180" step="1" value="0"', '0°')}
      ${slider('vrij', T('Vrije ruimte rondom', 'Free space around'), 'min="0" max="5" step="0.5" value="1"', '1 m', T('Dit is uw eigen keuze, geen eis.', 'This is your own choice, not a requirement.'))}
      <div class="btn-row terrein__knoppen"><button type="button" class="btn btn--ghost btn--sm" data-erbij>${T('Nog een tank', 'Add a tank')}</button><button type="button" class="btn btn--ghost btn--sm" data-weg disabled>${T('Verwijderen', 'Remove')}</button><button type="button" class="linklike" data-opnieuw>${T('Opnieuw beginnen', 'Start again')}</button></div>
      <div class="terrein__uit on-dark">
        <dl>${num('maat', T('Gekozen maat', 'Chosen size'))}${num('lxb', T('Lengte × breedte', 'Length × width'))}${num('totaal', T('Totale voorraad', 'Total supply'))}${num('vlak', T('Vlakke ruimte nodig', 'Level space needed'))}</dl>
        <button type="button" class="btn btn--primary btn--lg btn--block" data-offerte>${T('Vraag een offerte aan met deze tekening', 'Request a quote with this drawing')}</button>
        <button type="button" class="btn btn--outline-light btn--block" data-opslaan>${icon('download')}${T('Afbeelding opslaan', 'Save image')}</button>
        <p class="terrein__let" role="alert" data-beeldstuk hidden>${T('De afbeelding is niet gelukt, omdat de luchtfoto niet compleet is. Probeer het zo nog eens.', 'The image could not be created because the aerial photo is incomplete. Please try again in a moment.')}</p>
      </div>
      <p class="sr-only" aria-live="polite" data-live></p>
    </div>
  </div>
  <script type="application/json" data-maten>${JSON.stringify(sizes)}</script>
</div></section>

<section class="section section--tight terrein-uitleg"><div class="container">
  <div class="notice">${icon('info')}<p>${T('Dit is een indicatie. De luchtfoto kan ouder zijn dan de situatie nu en laat geen hoogteverschil, kabels of leidingen zien. De brandweer of veiligheidsregio bepaalt of de plek en de tank geschikt zijn.', 'This is an indication. The aerial photo may be older than the current situation and does not show differences in height, cables or pipes. The fire service or safety region determines whether the location and the tank are suitable.')}</p></div>
  <div class="split split--top">
    <div><h2>${T('Zo werkt het', 'How it works')}</h2><ol class="kb-steps">${[
      [T('Typ uw adres', 'Type your address'), T('Kies het adres uit de lijst. U ziet de luchtfoto van uw terrein.', 'Choose the address from the list. You see the aerial photo of your site.')],
      [T('Leg de tank neer', 'Place the tank'), T(`Sleep en draai de tank tot hij goed ligt. Kies een maat van ${small.m3} tot ${big.m3} m³ of plaats meer tanks.`, `Drag and rotate the tank until it is in the right place. Choose a size from ${small.m3} to ${big.m3} m³ or place more tanks.`)],
      [T('Stuur de tekening mee', 'Send the drawing'), T('Met één knop gaat de tekening mee naar het offerteformulier. U kunt de afbeelding ook opslaan, bijvoorbeeld voor overleg met de brandweer.', 'With one button the drawing goes to the quote form. You can also save the image, for example to discuss it with the fire service.')]
    ].map(([t, d], i) => `<li><span class="kb-steps__n" aria-hidden="true">${i + 1}</span><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ol></div>
    <div><h2 id="maten">${T('De maten van de tank', 'The dimensions of the tank')}</h2><div class="table-scroll"><table class="kb-table"><thead><tr><th scope="col">${T('Inhoud', 'Capacity')}</th><th scope="col">${T('Lengte × breedte', 'Length × width')}</th><th scope="col">${T('Met 1 m rondom', 'With 1 m around')}</th></tr></thead><tbody>${sizes.map((s) => `<tr><th scope="row">${s.m3} m³</th><td>${dim(s.l, s.b)}</td><td>${dim(s.l + 2, s.b + 2)}</td></tr>`).join('')}</tbody></table></div></div>
  </div>
  <ul class="link-list"><li><a href="/producten/flexibele-tanks/brandwatertanks/">${T('Flexibele bluswatertank', 'Flexible fire water tank')}${icon('arrow')}</a></li><li><a href="/kennisbank/bluswater-zonder-brandkraan/">${T('Bluswater zonder brandkraan', 'Fire water without a hydrant')}${icon('arrow')}</a></li><li><a href="/kennisbank/bluswatervoorziening-met-een-flexibele-tank/">${T('Bluswatervoorziening regelen', 'Arranging a fire water supply')}${icon('arrow')}</a></li></ul>
</div></section>
${faq.html}
<div class="container section--tight">${adviceBlock(site)}</div>`;

  const app = { '@context': 'https://schema.org', '@type': 'WebApplication', name: title, url: site.baseUrl + path, applicationCategory: 'BusinessApplication', operatingSystem: 'Web', offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' }, publisher: { '@id': site.baseUrl + '/#organisatie' } };
  return {
    path, title: `${title} | EnviroFlow`,
    description: T(`Leg een flexibele bluswatertank van ${small.m3} tot ${big.m3} m³ op schaal op de luchtfoto van uw terrein. Gratis, en met één knop mee te sturen met uw aanvraag.`, `Place a flexible fire water tank of ${small.m3} to ${big.m3} m³ to scale on the aerial photo of your site. Free, and easy to send with your request.`),
    ogImage: '/assets/img/producten/waterbase-f-2.jpg', ogAlt: T('Flexibele brandwatertank naast een bedrijfspand', 'Flexible fire water tank next to a commercial building'),
    body, crumbs: [{ name: 'Home', url: '/' }, { name: title, url: path }], jsonld: [app, faq.ld],
    scripts: ['/assets/js/terrein-reken.js', '/assets/js/terrein.js']
  };
}
