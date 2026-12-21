// Rekenhulp: hoeveel opvang is er nodig en welke lekbak past daarbij (110%-regel uit PGS 15).
import { esc, icon, faqBlock, adviceBlock, fmtEUR } from './ui.mjs';
import { fitTool } from './scenes.mjs';
import { T, isEn, localPath } from '../lib/i18n.mjs';

const IPLO = 'https://iplo.nl/thema/externe-veiligheid/handleiding-publicatiereeks-gevaarlijke-stoffen/pgs-15-algemene-voorschriften/pgs-15-opslagvoorzieningen/pgs-15-productopvang-opslagvoorziening/';

export function calculatorPage(ctx) {
  const { site } = ctx; const path = '/lekbak-berekenen/';
  const row = (id, label, vol, val) => `<div class="calc__row" data-vol="${vol}"><label for="c-${id}">${label}</label><div class="qty"><button type="button" data-step="-1" aria-label="${T('Minder', 'Fewer')}: ${label}">−</button><input id="c-${id}" type="number" min="0" max="99" value="${val}" inputmode="numeric" data-count="${id}"><button type="button" data-step="1" aria-label="${T('Meer', 'More')}: ${label}">+</button></div></div>`;
  const faq = faqBlock([
    { q: T('Hoe bereken ik de inhoud van een lekbak?', 'How do I calculate the capacity of a spill tray?'), a: T('Neem 110% van de inhoud van de grootste verpakking. Neem daarna 10% van alles wat er in de bak staat. Het hoogste van die twee getallen is de opvang die u minimaal nodig heeft volgens PGS 15.', 'Take 110% of the capacity of the largest container. Then take 10% of everything standing in the tray. The higher of the two is the minimum containment you need according to PGS 15, the Dutch guideline.') },
    { q: T('Hoe groot moet de lekbak zijn voor één IBC van 1.000 liter?', 'How large must the spill tray be for one 1,000 litre IBC?'), a: T('Minimaal 1.100 liter: 110% van 1.000 liter. De lekbak voor één IBC vangt 1.149 liter op.', 'At least 1,100 litres: 110% of 1,000 litres. The spill tray for one IBC holds 1,149 litres.') },
    { q: T("Heb ik voor tien IBC's ook tien keer zoveel opvang nodig?", 'Do I need ten times as much containment for ten IBCs?'), a: T("Nee. De regel kijkt naar de grootste verpakking, omdat zelden alles tegelijk lekt. Voor tien volle IBC's van 1.000 liter is 1.100 liter genoeg. Pas vanaf twaalf IBC's telt de 10%-regel zwaarder. De bak moet natuurlijk wel groot genoeg zijn om ze allemaal in te zetten.", 'No. The rule looks at the largest container, because everything rarely leaks at once. For ten full 1,000 litre IBCs, 1,100 litres is enough. Only from twelve IBCs does the 10% rule weigh more. The tray must of course be large enough to hold them all.') },
    { q: T('Geldt de 110%-regel ook voor een IBC die als opslagtank wordt gebruikt?', 'Does the 110% rule also apply to an IBC used as a storage tank?'), a: T('Dan gelden andere eisen: de lekbak moet de volledige inhoud kunnen opvangen. In het artikel over wanneer een lekbak verplicht is staat het per situatie, met de officiële bron.', 'Then other requirements apply: the tray must be able to hold the full contents. The article on when a spill tray is mandatory explains it per situation, with the official source.') }
  ], T('Vragen over het berekenen van een lekbak', 'Questions about calculating a spill tray'));
  const body = `
<section class="page-head page-head--slim"><div class="container"><h1>${T('Lekbak berekenen', 'Calculate your spill tray')}</h1><p class="lead">${T('Vul in wat u opslaat. U ziet direct hoeveel liter opvang u minimaal nodig heeft volgens de 110%-regel, en welke lekbak daarbij past.', 'Enter what you store. You immediately see how many litres of containment you need at minimum under the 110% rule, and which spill tray fits.')}</p></div></section>
<section class="section section--tight" aria-label="${T('Rekenhulp', 'Calculator')}"><div class="container calc" data-calc>
  <form class="calc__in">
    ${row('ibc', T('IBC van 1.000 liter', '1,000 litre IBC'), 1000, 2)}
    ${row('drum', T('Vat van 200 liter', '200 litre drum'), 200, 0)}
    ${row('can', T('Jerrycan van 20 liter', '20 litre jerrycan'), 20, 0)}
    <div class="calc__row"><label for="c-other">${T('Andere verpakking (inhoud in liter)', 'Other container (capacity in litres)')}</label><input id="c-other" class="calc__other" type="number" min="0" max="100000" value="" placeholder="0" inputmode="numeric" data-other></div>
  </form>
  <div class="calc__out" aria-live="polite">
    <div class="calc__tank" aria-hidden="true"><i data-calc-fill></i></div>
    <div><p class="calc__label">${T('U heeft minimaal nodig', 'You need at least')}</p><p class="calc__big"><span data-calc-need>1.100</span> ${T('liter', 'litres')}</p>
    <dl class="calc__sum"><div><dt>${T('110% van de grootste verpakking', '110% of the largest container')}</dt><dd data-calc-a></dd></div><div><dt>${T('10% van alles samen', '10% of everything together')}</dt><dd data-calc-b></dd></div></dl>
    <div class="calc__advice" data-calc-advice></div></div>
  </div>
</div></section>
<section class="section section--tight section--mist"><div class="container container--narrow kb-body">
  <h2>${T('Zo werkt de 110%-regel', 'How the 110% rule works')}</h2>
  <p>${T(`Voor vloeibare gevaarlijke stoffen in verpakking is PGS 15 de richtlijn. De opvang moet minimaal 110% zijn van de inhoud van de grootste verpakking. Is 10% van de totale inhoud meer, dan geldt die 10%. Bron: <a href="${IPLO}" target="_blank" rel="noopener">IPLO, PGS 15 productopvang</a>.`, `For packaged liquid hazardous substances, PGS 15 is the Dutch guideline. The containment must be at least 110% of the capacity of the largest container. If 10% of the total contents is more, that 10% applies. Source: <a href="${IPLO}" target="_blank" rel="noopener">IPLO, PGS 15 containment (in Dutch)</a>.`)}</p>
  <p>${T('Staat de lekbak buiten, dan vult regenwater hem ook. Houd daar ruimte voor vrij of dek de opslag af. Het bevoegd gezag bepaalt welke eisen voor uw opslag gelden.', 'If the spill tray is outdoors, rainwater fills it too. Leave room for that or cover the storage. The competent authority determines which requirements apply to your storage.')}</p>
  <ul class="link-list"><li><a href="/kennisbank/hoe-kies-je-de-juiste-opvangcapaciteit/">${T('Meer rekenvoorbeelden', 'More worked examples')}${icon('arrow')}</a></li><li><a href="/kennisbank/wanneer-is-een-lekbak-verplicht/">${T('Wanneer is een lekbak verplicht?', 'When is a spill tray mandatory?')}${icon('arrow')}</a></li><li><a href="/kennisbank/ibc-afmetingen/">${T('IBC afmetingen', 'IBC dimensions')}${icon('arrow')}</a></li></ul>
</div></section>
${fitTool(ctx, { title: T('Bekijk de lekbak op ware schaal', 'See the spill tray to scale'), intro: T('Wissel van maat en materiaal. Elke bak is direct te bestellen.', 'Switch between sizes and materials. Every tray can be ordered directly.') })}
${faq.html}
<div class="container section--tight">${adviceBlock(site)}</div>`;
  const app = { '@context': 'https://schema.org', '@type': 'WebApplication', name: T('Lekbak berekenen', 'Spill tray calculator'), url: site.baseUrl + path, applicationCategory: 'BusinessApplication', operatingSystem: 'Web', offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' }, publisher: { '@id': site.baseUrl + '/#organisatie' } };
  return { path, title: T('Lekbak berekenen: hoeveel liter opvang heeft u nodig? | EnviroFlow', 'Spill tray calculator: how much containment do you need? | EnviroFlow'), description: T("Bereken gratis hoeveel liter opvang u nodig heeft voor IBC's, vaten en jerrycans met de 110%-regel uit PGS 15. U ziet meteen welke lekbak past, met prijs.", 'Calculate how many litres of containment you need for IBCs, drums and jerrycans with the Dutch 110% rule (PGS 15). See at once which spill tray fits, with price.'), body, crumbs: [{ name: 'Home', url: '/' }, { name: T('Lekbak berekenen', 'Calculate your spill tray'), url: path }], jsonld: [app, faq.ld], scripts: ['/assets/js/fit.js'] };
}
