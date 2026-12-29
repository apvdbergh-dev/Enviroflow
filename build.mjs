// Statische sitegenerator voor EnviroFlow. Gebruik: node build.mjs  (output in ./dist)
import { mkdirSync, writeFileSync, rmSync, cpSync, readFileSync, existsSync } from 'node:fs';
import { tablePdf } from './src/lib/pdf-table.mjs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { buildCatalog, isOrderable, hasRealPrice, groupUrl, categoryUrl, productUrl } from './src/lib/catalog.mjs';
import { leadDays, isoDateIn } from './src/lib/catalog-core.mjs';
import { setLang, localizeHtml, localPath, LANGS } from './src/lib/i18n.mjs';
import { translateDeep } from './src/lib/i18n-data.mjs';
import { layout, solutionUrl } from './src/templates/ui.mjs';
import * as shop from './src/templates/pages-shop.mjs';
import * as content from './src/templates/pages-content.mjs';
import { calculatorPage } from './src/templates/pages-tools.mjs';
import { terreinPage, TERREIN } from './src/templates/pages-terrein.mjs';
import { bermSpec } from './src/lib/scene-spec.mjs';
import { legalPages, LEGAL_CHOICES } from './src/content/nl/legal.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, 'dist');
const PDF_LOGO = readFileSync(join(root, 'src/assets/img/enviroflow-logo-pdf.jpg')); // 1040 × 110 px, wit, voor PDF-downloads
const readJson = (f) => JSON.parse(readFileSync(join(root, f), 'utf8'));
const raw = { site: readJson('src/data/site.json'), brands: readJson('src/data/brands.json'), categories: readJson('src/data/categories.json'), products: readJson('src/data/products.json') };
const rawContent = {
  solutions: (await import('./src/content/nl/solutions.mjs')).default,
  sectors: (await import('./src/content/nl/sectors.mjs')).default,
  articles: (await import('./src/content/nl/articles.mjs')).default,
  guides: (await import('./src/content/nl/guides.mjs')).default,
  categoryGuides: (await import('./src/content/nl/category-guides.mjs')).default,
  topics: (await import('./src/content/nl/topics.mjs')).default
};
// Kennisbankartikelen zijn lange teksten: de Engelse versie staat als eigen bestand (zelfde slugs).
const articlesEn = (await import('./src/content/en/articles.mjs')).default;
const guidesEn = (await import('./src/content/en/guides.mjs')).default;
const topicsEn = (await import('./src/content/en/topics.mjs')).default;
const categoryGuidesEn = (await import('./src/content/en/category-guides.mjs')).default;
const enTable = existsSync(join(root, 'src/i18n/en-data.json')) ? readJson('src/i18n/en-data.json') : {};
const version = Date.now().toString(36);
// De stylesheet: paden absoluut, commentaar en overbodige witruimte eruit.
// Standaard als apart bestand met de inhoud in de naam (main.<hash>.css): de browser bewaart het een jaar en
// haalt het alleen opnieuw op als de stylesheet echt verandert. De pagina's zelf blijven daardoor klein.
// Met CSS_MODE=inline gaat de hele stylesheet in elke pagina (geen apart verzoek, maar ruim 90 KB per pagina).
const minCss = ['main.css', 'pages.css'].map((f) => readFileSync(join(root, 'src/assets/css', f), 'utf8')).join('\n')
  .replace(/url\("\.\.\//g, 'url("/assets/')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\s+/g, ' ')
  .replace(/\s*([{};])\s*/g, '$1')
  .trim();
const cssMode = process.env.CSS_MODE || 'external';
const inlineCss = cssMode === 'inline' ? minCss : '';
const cssHref = `/assets/css/main.${createHash('sha1').update(minCss).digest('hex').slice(0, 10)}.css`;

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
cpSync(join(root, 'src/assets'), join(dist, 'assets'), { recursive: true });
writeFileSync(join(dist, cssHref), minCss);
// Iconen: het bestaande favicon ook als .ico in de hoofdmap (browsers en zoekmachines vragen dat adres standaard op),
// en een manifest met de iconen voor Android en 'Zet op beginscherm'.
cpSync(join(root, 'src/assets/img/favicon.ico'), join(dist, 'favicon.ico'));
writeFileSync(join(dist, 'site.webmanifest'), JSON.stringify({
  name: 'EnviroFlow', short_name: 'EnviroFlow', start_url: '/', display: 'browser', lang: 'nl',
  background_color: '#ffffff', theme_color: '#0A3B2C',
  icons: [{ src: '/assets/img/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/assets/img/icon-512.png', sizes: '512x512', type: 'image/png' }]
}) + '\n');
mkdirSync(join(dist, 'assets/data'), { recursive: true });

const sitemap = [];
// Echte wijzigingsdatum per pagina voor de sitemap: alleen een nieuwe datum als de inhoud van de pagina verandert.
const LASTMOD_FILE = join(root, 'src/data/lastmod.json');
const lastmod = existsSync(LASTMOD_FILE) ? JSON.parse(readFileSync(LASTMOD_FILE, 'utf8')) : {};
const today = new Date().toISOString().slice(0, 10);
const stamp = (path, page) => {
  const h = createHash('sha1').update(JSON.stringify([page.title, page.description, page.body, page.jsonld || null])).digest('hex').slice(0, 16);
  if (lastmod[path]?.h !== h) lastmod[path] = { h, d: today };
  return lastmod[path].d;
};
let siteForRobots;
function fitData(ctx, lang) {
  const en = lang === 'en'; const nf = new Intl.NumberFormat(en ? 'en-IE' : 'nl-NL');
  const uses = [{ id: 'ibc', label: en ? 'IBCs' : "IBC's" }, { id: 'drum', label: en ? 'Drums' : 'Vaten' }, { id: 'gen', label: en ? 'Generator' : 'Aggregaat' }, { id: 'rack', label: en ? 'Racking' : 'Stelling' }, { id: 'veh', label: en ? 'Vehicle' : 'Voertuig' }];
  const items = ctx.products.filter((p) => p.category === 'flexibele-opvangbakken' && isOrderable(p) && hasRealPrice(p)).map((p) => {
    const s = bermSpec(p); const use = s.load === 'tank' || s.load === 'truck' ? 'veh' : s.load; const n = p.attributes.ibcCount || p.attributes.drumCount || 0;
    const one = use === 'ibc' ? 1000 : 200; const need = n ? Math.max(one * 1.1, n * one * .1) : 0;
    const what = use === 'ibc' ? (n === 1 ? (en ? 'one IBC' : 'één IBC') : `${n} IBC${en ? 's' : "'s"}`) : (n === 1 ? (en ? 'one drum' : 'één vat') : (en ? `${n} drums` : `${n} vaten`));
    const rule = n ? (en ? `For ${what} the 110% rule (PGS 15) asks for at least ${nf.format(need)} litres. This tray holds ${nf.format(s.cap)} litres.` : `Voor ${what} vraagt de 110%-regel (PGS 15) minimaal ${nf.format(need)} liter. Deze bak vangt ${nf.format(s.cap)} liter op.`) : p.short;
    const short = n ? String(n) : s.l >= 6 || use !== 'rack' ? `${nf.format(s.l)} × ${nf.format(s.w)} m` : `${nf.format(s.l)} × ${nf.format(s.w)} m`;
    return { id: p.id, key: p.id.replace('opvangbak-starter-', '').replace('opvangbak-', ''), name: p.name, url: localPath(ctx.urls.product(p)), price: p.price, use, n, mat: s.mat, l: s.l, w: s.w, h: s.h, cap: s.cap, load: s.load, dim: `${nf.format(s.l)} × ${nf.format(s.w)} × ${nf.format(s.h)} m`, rule, short, label: s.label };
  });
  return { items, uses: uses.filter((u) => items.some((x) => x.use === u.id)) };
}

for (const lang of LANGS) {
  setLang(lang);
  const missing = new Map();
  const tr = (o) => (lang === 'en' ? translateDeep(o, enTable, missing) : o);
  const catalog = buildCatalog({ site: tr(raw.site), brands: tr(raw.brands), categories: tr(raw.categories), products: tr(raw.products) });
  const solutions = tr(rawContent.solutions), sectors = tr(rawContent.sectors), articles = lang === 'en' ? articlesEn : rawContent.articles;
  const guides = lang === 'en' ? guidesEn : rawContent.guides;
  const categoryGuides = lang === 'en' ? categoryGuidesEn : rawContent.categoryGuides;
  const topics = lang === 'en' ? topicsEn : rawContent.topics;
  if (missing.size && process.env.I18N_ALLOW_MISSING === '1') {
    console.warn(`(ontwikkelmodus) ${missing.size} vertaling(en) ontbreken nog`);
  } else if (missing.size) {
    console.error(`\nVERTALING ONTBREEKT voor ${missing.size} tekst(en). Vul ze aan met scripts/i18n-texts.mjs:\n` + [...missing].slice(0, 20).map(([id, nl]) => `  ${id}  ${nl.slice(0, 90)}`).join('\n'));
    process.exit(1);
  }
  const t = readJson(`src/i18n/${lang}.json`);
  const { groupById, categoryById } = catalog;
  const ctx = {
    ...catalog, t, solutions, sectors, articles, categoryGuides, topics, lang, version, inlineCss, cssHref,
    urls: {
      group: (g) => groupUrl(g),
      category: (c) => categoryUrl(c, groupById),
      product: (p) => productUrl(p, categoryById, groupById)
    }
  };
  // Maatkiezer: alle lekbakken met prijs, met maat en lading uit de productgegevens.
  ctx.money = (n) => new Intl.NumberFormat(lang === 'en' ? 'en-IE' : 'nl-NL', { style: 'currency', currency: 'EUR' }).format(n);
  ctx.fit = fitData(ctx, lang);
  const out = lang === 'en' ? join(dist, 'en') : dist;
  if (lang === 'nl') siteForRobots = catalog.site;

  const emit = (page) => {
    // Pagina-paden blijven Nederlands in de templates; voor Engels komt er /en voor en worden links omgezet.
    const localized = { ...page, path: localPath(page.path), altPath: page.path };
    let html = layout(ctx, localized);
    // Geen grote kopfoto op de pagina? Dan staan de eerste kaartfoto's boven de vouw: die niet 'lazy' laden.
    if (!html.includes('fetchpriority="high"')) { let n = 0; html = html.replace(/<main[\s\S]*$/, (m) => m.replace(/ loading="lazy"/g, (x) => (n++ < 3 ? '' : x))); }
    if (lang === 'en') html = localizeHtml(html);
    const file = page.file ? join(out, page.file) : join(out, page.path, 'index.html');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, html);
    if (!page.noindex) {
      // Inhoudsafbeeldingen (producten, artikelen, hero) voor de image-sitemap; logo/iconen niet.
      const imgs = [...new Set([...String(page.body || "").matchAll(/(?:data-)?src="(\/assets\/img\/(?:producten|hero|kennisbank|artikelen|oplossingen)\/[^"]+\.jpg)"/g)].map((m) => m[1]))].slice(0, 20);
      sitemap.push({ path: localized.path, alt: page.path, d: stamp(localized.path, page), imgs });
    }
  };

  // Shop & kernpagina's
  emit(shop.home(ctx));
  emit(shop.productsOverview(ctx));
  ctx.groups.forEach((g) => emit(shop.groupPage(g, ctx)));
  ctx.categories.forEach((c) => emit(shop.categoryPage(c, ctx)));
  topics.forEach((x) => emit(shop.topicPage(x, ctx)));
  ctx.products.forEach((p) => emit(shop.productPage(p, ctx)));
  emit(shop.cartPage(ctx));
  emit(shop.checkoutPage(ctx));
  emit(shop.orderStatusPage(ctx));
  emit(shop.quotePage(ctx));
  emit(shop.customPage(ctx));
  emit(shop.thanksPage(ctx));
  emit(shop.keuzehulpPage(ctx));
  emit(calculatorPage(ctx));
  emit(terreinPage(ctx));

  // Content
  emit(content.solutionsOverview(ctx));
  solutions.filter((s) => !s.href).forEach((s) => emit(content.solutionPage(s, ctx))); // met `href`: samengevoegd, oude adres verwijst door (zie _redirects)
  emit(content.sectorsOverview(ctx));
  sectors.forEach((s) => emit(content.sectorPage(s, ctx)));
  emit(content.projectsPage(ctx));
  // Sjabloon voor projectpagina's: pas publiceren zodra er een echt project is.
  // emit(content.projectTemplatePage(ctx));
  emit(content.knowledgeOverview(ctx));
  articles.forEach((a) => emit(content.articlePage(a, ctx)));
  // Downloadbare maattabel (PDF, één A4) bij artikelen met `download`: gemaakt uit dezelfde tabellen als op de pagina.
  for (const a of articles.filter((x) => x.download)) {
    const tables = a.download.tables.map((h) => { const s = a.sections.find((x) => x.h === h); if (!s?.table) throw new Error(`Tabel "${h}" niet gevonden in ${a.slug}`); return { h, ...s.table }; });
    mkdirSync(join(dist, 'assets/downloads'), { recursive: true });
    writeFileSync(join(dist, 'assets/downloads', a.download.file), tablePdf({ title: a.download.title, intro: a.download.intro, tables, footer: a.download.footer, logo: PDF_LOGO, logoW: 1040, logoH: 110 }));
  }
  guides.forEach((g) => emit(content.articlePage(g, ctx)));
  emit(content.aboutPage(ctx));
  emit(content.partnersPage(ctx));
  ctx.brands.filter((b) => b.active).forEach((b) => emit(content.brandPage(b, ctx)));
  emit(content.contactPage(ctx));
  emit(content.searchPage(ctx));
  emit(content.notFoundPage(ctx));
  const legal = legalPages(catalog.site);
  legal.pages.forEach((l) => emit(content.legalPage({ ...l, draft: LEGAL_CHOICES.draft })));

  // Catalogus voor winkelwagen (prijzen worden server-side opnieuw gecontroleerd) en zoekindex, per taal.
  const suffix = lang === 'en' ? '.en' : '';
  const cartCatalog = Object.fromEntries(catalog.products.filter(isOrderable).map((p) => [p.id, {
    name: p.name, url: localPath(ctx.urls.product(p)), price: hasRealPrice(p) ? p.price : null, pricePlaceholder: hasRealPrice(p) ? null : p.price, image: p.images?.[0] || null
  }]));
  writeFileSync(join(dist, `assets/data/catalog${suffix}.json`), JSON.stringify(cartCatalog));
  const K = lang === 'en' ? { product: 'Product', category: 'Category', solution: 'Solution', sector: 'Sector', knowledge: 'Knowledge base' } : { product: 'Product', category: 'Categorie', solution: 'Oplossing', sector: 'Sector', knowledge: 'Kennisbank' };
  const searchIndex = [
    ...catalog.products.map((p) => ({ t: p.name, u: localPath(ctx.urls.product(p)), d: p.short, k: K.product, x: [p.line, categoryById[p.category].name, ...(p.attributes?.application || [])].filter(Boolean).join(' ') })),
    ...catalog.categories.map((c) => ({ t: c.name, u: localPath(ctx.urls.category(c)), d: c.short, k: K.category, x: (c.applications || []).join(' ') + ' ' + (c.seoTitle || '') })),
    ...solutions.filter((s) => !s.href).map((s) => ({ t: s.title, u: localPath(solutionUrl(s)), d: s.seoDescription, k: K.solution, x: s.tile })),
    ...sectors.map((s) => ({ t: s.name, u: localPath(`/sectoren/${s.slug}/`), d: s.intro, k: K.sector, x: s.liquids.join(' ') })),
    ...articles.map((a) => ({ t: a.title, u: localPath(`/kennisbank/${a.slug}/`), d: a.description, k: K.knowledge, x: '' })),
    ...topics.map((x) => ({ t: x.h1, u: localPath(shop.topicUrl(x)), d: x.seoDescription, k: K.category || K.knowledge, x: x.tile })),
    ...guides.map((a) => ({ t: a.title, u: localPath(a.path), d: a.description, k: K.knowledge, x: '' }))
  ];
  writeFileSync(join(dist, `assets/data/search-index${suffix}.json`), JSON.stringify(searchIndex));

  // Productfeed voor Google Merchant Center (gratis vermeldingen in Google Shopping). Prijzen incl. btw, zoals Google in Nederland vraagt.
  if (lang === 'nl') {
    const S = catalog.site, B = S.baseUrl;
    const x = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const items = catalog.products.filter((p) => isOrderable(p) && hasRealPrice(p) && !p.quoteOnly).map((p) => {
      const imgs = (p.images || []).filter((i) => i.src).map((i) => B + i.src);
      const c = catalog.categories.find((k) => k.id === p.category);
      const incl = (Math.round(p.price * (1 + S.vatRate) * 100) / 100).toFixed(2);
      const desc = [p.short, ...(p.purpose || []), ...(p.benefits || []).map((b) => `• ${b}`)].join(' ');
      // Verzendkosten voor Google: alleen als ze in site.json zijn aangezet (googleShipping.enabled) en een bedrag hebben.
      const gs = S.googleShipping;
      const shipPrice = gs?.enabled ? (p.deliveryIncluded ? 0 : gs.price) : null;
      const shipping = typeof shipPrice === 'number' && shipPrice >= 0 ? `<g:shipping><g:country>${x(gs.country || 'NL')}</g:country><g:service>${x(gs.service || 'Standaard')}</g:service><g:price>${shipPrice.toFixed(2)} EUR</g:price></g:shipping>` : '';
      return `<item><g:id>${x(p.id)}</g:id><g:title>${x(p.feedTitle || (p.seoTitle ? p.seoTitle.split(' | ')[0] : p.name))}</g:title><g:description>${x(desc).slice(0, 4900)}</g:description><g:link>${B}${ctx.urls.product(p)}</g:link>${imgs[0] ? `<g:image_link>${imgs[0]}</g:image_link>` : ''}${imgs.slice(1, 10).map((u) => `<g:additional_image_link>${u}</g:additional_image_link>`).join('')}<g:availability>backorder</g:availability>${leadDays(p) ? `<g:availability_date>${isoDateIn(leadDays(p))}T12:00Z</g:availability_date>` : ''}<g:price>${incl} EUR</g:price>${shipping}<g:condition>new</g:condition><g:brand>${x(catalog.brands.find((b) => b.id === p.brand)?.name || 'EnviroFlow')}</g:brand><g:identifier_exists>no</g:identifier_exists><g:product_type>${x(c ? c.name : '')}</g:product_type>${p.attributes?.material ? `<g:material>${x(p.attributes.material)}</g:material>` : ''}</item>`;
    });
    // Google eist bij backorder een verwachte datum (availability_date). De functie functions/google-shopping.xml.js
    // schuift die datums bij elke ophaling op vanaf de builddatum hieronder, zodat ze nooit in het verleden liggen.
    writeFileSync(join(dist, 'google-shopping.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<!-- gebouwd: ${isoDateIn(0)} -->\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>EnviroFlow</title><link>${B}/</link><description>Producten van EnviroFlow</description>\n${items.join('\n')}\n</channel></rss>\n`);
  }

  // llms.txt: beknopt overzicht van het bedrijf en het aanbod voor AI-assistenten (ChatGPT, Perplexity, Gemini).
  if (lang === 'nl') {
    const S = catalog.site, B = S.baseUrl;
    const eur = (n) => new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' }).format(n);
    const line = (p) => `- [${p.name}](${B}${ctx.urls.product(p)}): ${p.short}${hasRealPrice(p) && !p.quoteOnly ? ` Prijs ${eur(p.price)} excl. btw.` : ' Prijs op aanvraag.'}`;
    const cats = catalog.categories.filter((c) => !c.isCustom).map((c) => {
      const list = catalog.products.filter((p) => p.category === c.id);
      return list.length ? `### [${c.name}](${B}${ctx.urls.category(c)})\n${c.short}\n\n${list.map(line).join('\n')}` : '';
    }).filter(Boolean);
    writeFileSync(join(dist, 'llms.txt'), `# EnviroFlow

> EnviroFlow is een Nederlands bedrijf (Rockanje, Zuid-Holland) dat flexibele lekbakken en opvangbakken levert voor IBC's, vaten, aggregaten en voertuigen, plus wasmatten, decontaminatiematten en flexibele tanks voor water, brandstof en mest. Zakelijke klanten bestellen standaardmaten direct online (prijzen excl. btw); maatwerk en advies op aanvraag.

- Adres: ${S.address.street}, ${S.address.postalCode} ${S.address.city}, Nederland
- KvK: ${S.kvk} · Btw: ${S.vatNumber}
- Telefoon: ${S.phonePrimary.display} · E-mail: ${S.email}
- Website: ${B}/ (Nederlands) en ${B}/en/ (Engels)

## Producten

${cats.join('\n\n')}

## Flexibele lekbak per toepassing

- [Flexibele lekbak: alle maten en prijzen](${B}/flexibele-lekbak/)
${topics.map((x) => `- [${x.h1}](${B}${shop.topicUrl(x)}): ${x.seoDescription}`).join('\n')}

## Kennisbank

${[...articles, ...guides].map((a) => `- [${a.title}](${B}${a.path || `/kennisbank/${a.slug}/`}): ${a.description}`).join('\n')}

## Meer informatie

- [Waarom flexibel? Flexibele, stalen en kunststof lekbakken vergeleken](${B}/waarom-flexibel/)
- [Past een bluswatertank op uw terrein?](${B}${TERREIN}): gratis tool om een tank op schaal op de luchtfoto van een Nederlands adres te leggen
- [Offerte of advies aanvragen](${B}/offerte-aanvragen/)
- [Maatwerk aanvragen](${B}/maatwerk-aanvragen/)
- [Levering en verzending](${B}/levering-en-verzending/)
- [Retourneren](${B}/retourneren/)
- [Over EnviroFlow](${B}/over-ons/)
- [Contact](${B}/contact/)
`);
  }
}
setLang('nl');

// Sitemap & robots
const base = siteForRobots.baseUrl;
writeFileSync(LASTMOD_FILE, JSON.stringify(Object.fromEntries(Object.entries(lastmod).sort()), null, 1) + '\n');
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${sitemap.map((p) => `  <url><loc>${base}${p.path}</loc><lastmod>${p.d}</lastmod><xhtml:link rel="alternate" hreflang="nl" href="${base}${p.alt}"/><xhtml:link rel="alternate" hreflang="en" href="${base}${localPath(p.alt, 'en')}"/>${(p.imgs || []).map((i) => `<image:image><image:loc>${base}${i}</image:loc></image:image>`).join("")}</url>`).join('\n')}
</urlset>
`);
// robots.txt: alles mag gelezen worden behalve de winkelwagen, het afrekenen en de zoekpagina.
// AI-assistenten (ChatGPT, Claude, Perplexity, Gemini, Apple) staan er met naam in: zij mogen de site lezen en aanhalen.
const DISALLOW = ['/api/', '/winkelwagen/', '/afrekenen/', '/bestelling/', '/zoeken/', '/en/winkelwagen/', '/en/afrekenen/', '/en/bestelling/', '/en/zoeken/'].map((p) => `Disallow: ${p}`).join('\n');
const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended'];
writeFileSync(join(dist, 'robots.txt'), `User-agent: *
${DISALLOW}

${AI_BOTS.map((b) => `User-agent: ${b}`).join('\n')}
Allow: /
${DISALLOW}

Sitemap: ${base}/sitemap.xml
`);

// IndexNow-sleutel (Bing, DuckDuckGo, Ecosia): bewijst dat wij eigenaar zijn wanneer we nieuwe pagina's aanmelden.
export const INDEXNOW_KEY = 'd77f590aab0f64846ad9e0ad2b88de5b';
writeFileSync(join(dist, `${INDEXNOW_KEY}.txt`), INDEXNOW_KEY);

// Versie van deze build (Cloudflare geeft de commit mee), zodat te controleren is wat er live staat.
writeFileSync(join(dist, 'version.txt'), `${process.env.CF_PAGES_COMMIT_SHA || 'lokaal'} ${new Date().toISOString()}\n`);

// Beveiligings- en cacheheaders voor Cloudflare Pages (zelfde regels als server.mjs).
// De laatste regels houden de technische adressen *.pages.dev (ook voorbeeldsites per branch) uit de zoekmachines: alleen www.enviroflow.nl hoort gevonden te worden.
// Oude adressen die nog ergens gelinkt kunnen zijn (Cloudflare Pages leest _redirects).
// De lekbakpagina heeft sinds november 2026 een eigen, kort adres (/flexibele-lekbak/); het kennisbankartikel
// "Flexibele lekbak" is daarin opgenomen. Alle oude adressen verwijzen blijvend (301) door, ook de Engelse.
const OLD_CAT = '/producten/opvang-en-spill-containment/flexibele-opvangbakken';
const OLD_ART = '/kennisbank/wat-is-een-flexibele-lekbak';
// December 2026: twee pagina's over hetzelfde onderwerp samengevoegd (één sterke pagina per zoekvraag).
// Het IBC-keuzeartikel staat nu op de lekbakpagina; de oplossing "tijdelijke wateropslag" in het kennisbankartikel.
const MERGED = [
  ['/kennisbank/welke-opvangbak-heb-ik-nodig-voor-ibcs', '/flexibele-lekbak/'],
  ...rawContent.solutions.filter((s) => s.href).map((s) => [`/oplossingen/${s.slug}`, s.href])
];
const redirects = [
  '/assets/datasheets/exflo-opvangbak-chemische-bestendigheid.pdf /assets/datasheets/opvangbak-chemische-bestendigheid.pdf 301',
  ...['', '/en'].flatMap((p) => [
    // Productadressen zonder slot aan het eind: in één stap naar het nieuwe adres (anders twee doorverwijzingen).
    ...raw.products.filter((x) => x.category === 'flexibele-opvangbakken').map((x) => `${p}${OLD_CAT}/${x.slug} ${p}/flexibele-lekbak/${x.slug}/ 301`),
    `${p}${OLD_CAT} ${p}/flexibele-lekbak/ 301`,
    `${p}${OLD_CAT}/* ${p}/flexibele-lekbak/:splat 301`,
    `${p}${OLD_ART} ${p}/flexibele-lekbak/ 301`,
    `${p}${OLD_ART}/ ${p}/flexibele-lekbak/ 301`,
    ...MERGED.flatMap(([from, to]) => [`${p}${from} ${p}${to} 301`, `${p}${from}/ ${p}${to} 301`])
  ])
];
writeFileSync(join(dist, '_redirects'), redirects.join('\n') + '\n');
writeFileSync(join(dist, '_headers'), `/*
  X-Content-Type-Options: nosniff
  Strict-Transport-Security: max-age=31536000
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Cross-Origin-Opener-Policy: same-origin
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://service.pdok.nl; font-src 'self'; connect-src 'self' https://cloudflareinsights.com https://api.pdok.nl; form-action 'self' https://www.mollie.com; frame-src https://www.youtube-nocookie.com; frame-ancestors 'self'; base-uri 'self'
/assets/css/*
  Cache-Control: public, max-age=31536000, immutable
/assets/js/*
  Cache-Control: public, max-age=31536000, immutable
/assets/img/*
  Cache-Control: public, max-age=31536000, immutable
/assets/3d/*
  Cache-Control: public, max-age=31536000, immutable
/assets/fonts/*
  Cache-Control: public, max-age=31536000, immutable
https://:project.pages.dev/*
  X-Robots-Tag: noindex
https://:version.:project.pages.dev/*
  X-Robots-Tag: noindex
`);

console.log(`Build gereed: ${sitemap.length} indexeerbare pagina's (NL + EN) → dist/`);
