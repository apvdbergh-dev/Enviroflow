// Productlijst voor de app: verkoopprijs van de website plus de inkoopprijs. Alleen zichtbaar na inloggen.
import { buildCatalog, productUrl } from '../../src/lib/catalog-core.mjs';
import { translateDeep } from '../../src/lib/i18n-data.mjs';
export function appCatalog({ site, brands, categories, products, enTable }) {
  const c = buildCatalog({ site, brands, categories, products }); const en = buildCatalog({ site, brands, categories, products: translateDeep(products, enTable, new Map()) }); const enBy = Object.fromEntries(en.products.map((p) => [p.id, p]));
  const cost = (p) => (typeof p.basePrice === 'number' ? Math.round(p.basePrice * (1 - (site.distributorDiscount || 0)) * 100) / 100 : null);
  const desc = (p) => [p.specs?.afmetingen, p.specs?.capaciteit && `Opvangcapaciteit ${p.specs.capaciteit}`, p.specs?.materiaal].filter((x) => x && !/aanvraag/i.test(x)).join(' · ').slice(0, 220);
  return { discount: Math.round((site.distributorDiscount || 0) * 1000) / 10, products: c.products.map((p) => ({ id: p.id, name: p.name, nameEn: enBy[p.id]?.name, category: c.categoryById[p.category]?.name || '', price: typeof p.price === 'number' ? p.price : null, list: typeof p.basePrice === 'number' ? p.basePrice : null, cost: cost(p), desc: desc(p), descEn: enBy[p.id]?.specs?.afmetingen || '', lead: p.leadTime || '', img: (p.images || []).map((i) => (typeof i === 'string' ? i : i.src)).filter(Boolean)[0] || '', url: productUrl(p, c.categoryById, c.groupById), cap: p.attributes?.capacityL || null, ibc: p.attributes?.ibcCount || null, drum: p.attributes?.drumCount || null, quoteOnly: !!p.quoteOnly })) };
}
