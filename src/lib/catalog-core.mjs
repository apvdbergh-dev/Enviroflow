// Catalogus-logica zonder bestandstoegang, zodat build, Node-server én Cloudflare dezelfde regels gebruiken.

export function buildCatalog({ site, brands, categories: { groups, categories }, products }) {
  const activeGroups = groups.filter((g) => g.active);
  const activeCategories = categories.filter((c) => c.active && activeGroups.some((g) => g.id === c.group));
  const groupById = Object.fromEntries(groups.map((g) => [g.id, g]));
  const categoryById = Object.fromEntries(categories.map((c) => [c.id, c]));
  const brandById = Object.fromEntries(brands.map((b) => [b.id, b]));
  // Verkoopprijs = EXFLO-lijstprijs (products.json) min de distributeurskorting, plus de marge op die inkoopprijs
  // (beide uit site.json), afgerond op centen. Overal (website, winkelwagen, afrekenen, Mollie) wordt deze verkoopprijs gebruikt.
  const discount = typeof site.distributorDiscount === 'number' ? site.distributorDiscount : 0;
  const margin = typeof site.marginOnPurchase === 'number' ? site.marginOnPurchase : 0;
  const cents = (n) => Math.round(n * 100) / 100;
  // Vaste verkoopprijs (fixedPrice, excl. btw) in products.json gaat vóór deze berekening. Standaard bij geen enkel product ingevuld.
  // Zet bij een vaste prijs met levering inbegrepen ook deliveryIncluded: true (dan 0 verzendkosten in de Google-feed).
  const isFixed = (p) => typeof p.fixedPrice === 'number' && Number.isFinite(p.fixedPrice) && p.fixedPrice > 0;
  const withSalePrice = (p) => (isFixed(p)
    ? { ...p, basePrice: typeof p.price === 'number' ? p.price : null, price: cents(p.fixedPrice) }
    : typeof p.price === 'number' && Number.isFinite(p.price) && p.price > 0
      ? { ...p, basePrice: p.price, price: cents(cents(p.price * (1 - discount)) * (1 + margin)) }
      : p);
  const activeProducts = products.filter((p) => categoryById[p.category]?.active).map(withSalePrice);

  return { site, brands, groups: activeGroups, categories: activeCategories, products: activeProducts, groupById, categoryById, brandById };
}

/** Levertijd in dagen uit de levertekst ("Ca. 4 weken" → 28), of null als die niet bekend is. Voor de verwachte verzenddatum. */
export const leadDays = (p) => {
  const m = /(\d+)\s*(weken|week|weeks|werkdagen|dagen|days)/i.exec(p?.leadTime || '');
  if (!m) return null;
  return Number(m[1]) * (/^we/i.test(m[2]) ? 7 : 1);
};
/** Datum over n dagen als JJJJ-MM-DD (UTC). */
export const isoDateIn = (days, from = Date.now()) => new Date(from + days * 86400000).toISOString().slice(0, 10);

/** Een numerieke prijs is ingevuld (bestelbaar en afrekenbaar). */
export const hasRealPrice = (p) => typeof p.price === 'number' && Number.isFinite(p.price) && p.price > 0;
/** Prijs is nog een placeholder zoals "[PRIJS]": bestelknoppen tonen, afrekenen geblokkeerd. */
export const hasPlaceholderPrice = (p) => typeof p.price === 'string' && p.price.trim() !== '';
/** Online bestelbaar volgens de webshopregels. */
export const isOrderable = (p) => !p.quoteOnly && (hasRealPrice(p) || hasPlaceholderPrice(p));

export const groupUrl = (g) => `/producten/${g.slug}/`;
// Een categorie kan een eigen, kort adres hebben (path), bijvoorbeeld /flexibele-lekbak/.
export const categoryUrl = (c, groupById) => c.path || `/producten/${groupById[c.group].slug}/${c.slug}/`;
export const productUrl = (p, categoryById, groupById) => `${categoryUrl(categoryById[p.category], groupById)}${p.slug}/`;
