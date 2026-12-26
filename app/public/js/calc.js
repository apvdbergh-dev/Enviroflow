// Rekenen met documentregels. Wordt gebruikt in de app, op de offertepagina voor de klant én op de server: één waarheid.
export const r2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
export const lineTotal = (l) => r2((Number(l.qty) || 0) * (Number(l.price) || 0) * (1 - (Number(l.discount) || 0) / 100));
/** Regels die meetellen: gewone regels, en optionele regels alleen als ze gekozen zijn. */
export const counts = (l) => l.kind !== 'text' && (!l.optional || l.chosen);
/** { sub, discount, shipping, vat: { 21: … }, vatTotal, total, cost, margin } – alles excl. btw behalve total. */
export function totals(doc) {
  const lines = (doc.lines || []).filter(counts); const gross = r2(lines.reduce((s, l) => s + lineTotal(l), 0)); const discount = r2(gross * (Number(doc.discount) || 0) / 100); const f = gross ? 1 - discount / gross : 1;
  const shipping = r2(doc.shipping || 0); const base = {}; for (const l of lines) { const v = doc.reverseVat ? 0 : l.vat ?? 21; base[v] = (base[v] || 0) + lineTotal(l) * f; }
  if (shipping) { const v = doc.reverseVat ? 0 : 21; base[v] = (base[v] || 0) + shipping; }
  const vat = {}; for (const [k, b] of Object.entries(base)) if (+k) vat[k] = r2(b * k / 100); const vatTotal = r2(Object.values(vat).reduce((a, b) => a + b, 0)); const sub = r2(gross - discount);
  const cost = r2(lines.reduce((s, l) => s + (Number(l.cost) || 0) * (Number(l.qty) || 0), 0)); const known = lines.filter((l) => l.cost != null && l.cost !== '');
  return { gross, discount, sub, shipping, vat, vatTotal, excl: r2(sub + shipping), total: r2(sub + shipping + vatTotal), cost, margin: known.length ? r2(sub - cost) : null };
}
export const paid = (inv) => r2((inv.payments || []).reduce((s, p) => s + (Number(p.amount) || 0), 0));
export const open = (inv) => r2(totals(inv).total - paid(inv));
export const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
/** Inkoopprijs = lijstprijs van de leverancier min de korting uit Instellingen; zonder instelling blijft de standaard staan. */
export const withDiscount = (p, pct) => (p.list != null && typeof pct === 'number' ? { ...p, cost: r2(p.list * (1 - pct / 100)) } : p);
