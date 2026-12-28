// Haalt aanvragen en bestellingen van www.enviroflow.nl op (Workers KV van de website). Alleen lezen. Wie iets aanvraagt of bestelt, wordt vanzelf een relatie.
import { meta, applyOps, get } from './data.mjs';
import { yearNl, uid } from './util.mjs';
import { notify } from './push.mjs';
import { domein } from './plek.mjs';
import { addDays, withDiscount } from '../public/js/calc.js';

const FINAL = new Set(['paid', 'failed', 'canceled', 'expired']);
const isTest = (o) => { const c = o.customer || o.data || {}; return /@example\.com$|mail-tester\.com$/i.test(c.email || '') || /\btest\b|controle claude|sitecontrole/i.test(`${c.company || ''} ${c.name || ''} ${c.message || ''}`); };

const vlak = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\b(b\.?v\.?|n\.?v\.?|v\.?o\.?f\.?|gmbh|ltd)(?=\W|$)/g, '').replace(/[^a-z0-9]/g, '');
/** Reclame via het formulier: wel bij de aanvragen laten zien, maar er geen relatie van maken. */
const reclame = (d) => (String(d.message || '').match(/https?:\/\//g) || []).length > 1 || /\b(seo|backlinks?|crypto|casino|viagra|guest post)\b/i.test(`${d.message || ''} ${d.company || ''}`);
/** Wie een aanvraag of bestelling doet, staat meteen bij de relaties. Bestaat het bedrijf of de persoon al (zelfde e-mailadres, naam of maildomein), dan wordt hij gekoppeld.
    Het adres en de plek op de kaart zoekt de app daarna zelf op (plek.mjs). */
function koppel(rel, ops, d, kind) {
  const mail = String(d.email || '').trim().toLowerCase(), dom = domein({ email: mail }); let p = mail ? rel.contact.find((x) => x.email?.toLowerCase() === mail) : null; let c = (p?.companyId && rel.company.find((x) => x.id === p.companyId)) || (d.company && rel.company.find((x) => vlak(x.name) === vlak(d.company))) || null;
  if (!c && dom) { const l = new Set([...rel.company.filter((x) => domein(x) === dom).map((x) => x.id), ...rel.contact.filter((x) => x.companyId && domein({ email: x.email }) === dom).map((x) => x.companyId)]); if (l.size === 1) c = rel.company.find((x) => x.id === [...l][0]) || null; }
  if (!c && d.company) { c = { id: uid(), type: 'company', name: String(d.company).trim().slice(0, 160), kind, source: 'Website', ...(d.street ? { street: d.street, postcode: d.postcode, city: d.city } : {}), ...(d.country ? { country: d.country } : {}), ...(d.vat ? { vat: d.vat } : {}) }; rel.company.push(c); const { id, type, ...patch } = c; ops.push({ op: uid() + 'w', id, type, patch }); }
  else if (c && kind === 'klant' && c.kind === 'prospect') { c.kind = 'klant'; ops.push({ op: uid() + 'w', id: c.id, type: 'company', patch: { kind } }); }
  if (!p && d.name) { p = { id: uid(), type: 'contact', name: String(d.name).trim().slice(0, 120), email: d.email || null, phone: d.phone || null, companyId: c?.id || null, main: c && !rel.contact.some((x) => x.companyId === c.id) ? true : null }; rel.contact.push(p); const { id, type, ...patch } = p; ops.push({ op: uid() + 'w', id, type, patch }); } return { companyId: c?.id || null, contactId: p?.id || null };
}
/** catalog: de producten, om bij een bestelling meteen de inkoopprijs erbij te zetten. */
export async function pullWebsite(env, { force = false, catalog } = {}) {
  const db = env.DB, kv = env.EF_DATA; if (!kv) return { nieuw: 0 };
  const last = Number(await meta.get(db, 'website:at')) || 0; if (!force && Date.now() - last < 15 * 60e3) return { nieuw: 0, wacht: true };
  await meta.set(db, 'website:at', Date.now()); const seen = JSON.parse((await meta.get(db, 'website:seen')) || '{}');
  const names = []; for (const prefix of ['submission:', 'order:']) { let cursor; do { const r = await kv.list({ prefix, cursor }); names.push(...r.keys.map((k) => k.name)); cursor = r.list_complete ? null : r.cursor; } while (cursor); }
  const todo = names.filter((n) => !seen[n]).slice(0, 40); const ops = [], fresh = []; if (!todo.length) return { nieuw: 0 };
  const rel = { company: [], contact: [] }; for (const r of (await db.prepare("SELECT id, type, json_extract(data, '$.name') AS name, json_extract(data, '$.email') AS email, json_extract(data, '$.website') AS website, json_extract(data, '$.kind') AS kind, json_extract(data, '$.companyId') AS companyId FROM records WHERE type IN ('company', 'contact') AND deleted = 0").all()).results) rel[r.type].push(r);
  const korting = (await get(db, 'instellingen'))?.buyDiscount; const inkoop = (id) => { const p = catalog?.products.find((x) => x.id === id); return p ? withDiscount(p, korting).cost ?? null : null; };
  for (const name of todo) {
    const o = await kv.get(name, 'json'); if (!o) { seen[name] = 1; continue; } if (isTest(o)) { seen[name] = 1; continue; }
    if (name.startsWith('submission:')) {
      const d = o.data || {}; ops.push({ op: 'web-' + o.id, id: 'web-' + o.id, type: 'lead', patch: { nr: o.id, kind: o.kind, status: 'nieuw', at: o.createdAt, lang: o.lang || 'nl', company: d.company || '', name: d.name || '', email: d.email || '', phone: d.phone || '', product: d.product || '', productName: d.productName || '', message: d.message || d.wish || d.remarks || '', details: Object.fromEntries(Object.entries(d).filter(([k, v]) => v && !['company', 'name', 'email', 'phone', 'product', 'productName', 'message', 'wish', 'remarks'].includes(k))), files: o.files || [], ...(reclame(d) ? {} : koppel(rel, ops, d, 'prospect')) } });
      fresh.push(`Nieuwe aanvraag${d.company ? ' van ' + d.company : ''}`); seen[name] = 1;
    } else {
      const c = o.customer || {}, age = Date.now() - Date.parse(o.createdAt); const done = FINAL.has(o.status) || age > 21 * 864e5;
      if (o.status === 'paid' || o.status === 'awaiting_payment_request') {
        const dl = o.delivery || {}, b = typeof o.billing === 'object' ? o.billing : null;
        ops.push({ op: 'web-' + o.id + '-' + o.status, id: 'web-' + o.id, type: 'order', patch: { number: o.id, source: 'website', status: 'nieuw', pay: o.status === 'paid' ? 'betaald' : 'open', date: o.createdAt.slice(0, 10), lang: o.lang || 'nl', customer: c, delivery: dl, billing: b, remarks: o.remarks || '', ref: c.reference || '', lines: (o.lines || []).map((l) => ({ productId: l.id, name: l.name, qty: l.qty, price: l.unitPriceExcl, cost: inkoop(l.id), vat: 21 })), shipping: o.totals?.shippingExcl || 0, expected: addDays(o.createdAt.slice(0, 10), 28), ...koppel(rel, ops, { ...c, vat: c.vatNumber, ...((x) => ({ street: x.street, postcode: x.postcode, city: x.city, country: x.country }))(b || dl) }, o.status === 'paid' ? 'klant' : 'prospect') } });
        fresh.push(`Nieuwe bestelling ${o.id}`); seen[name] = 1;
      } else if (done) {
        // Betaling niet afgemaakt: een warme klant om na te bellen.
        ops.push({ op: 'web-' + o.id + '-weg', id: 'web-' + o.id, type: 'lead', patch: { nr: o.id, kind: 'afgebroken', status: 'nieuw', at: o.createdAt, lang: o.lang || 'nl', company: c.company || '', name: c.name || '', email: c.email || '', phone: c.phone || '', message: o.remarks || '', ...koppel(rel, ops, { ...c, ...(o.delivery?.street ? { street: o.delivery.street, postcode: o.delivery.postcode, city: o.delivery.city } : {}) }, 'prospect'), value: o.totals?.subtotalExcl || 0, productName: (o.lines || []).map((l) => `${l.qty} × ${l.name}`).join(', '), details: { delivery: o.delivery ? `${o.delivery.street}, ${o.delivery.postcode} ${o.delivery.city}` : '' } } });
        fresh.push('Bestelling niet afgemaakt'); seen[name] = 1;
      }
    }
  }
  if (ops.length) await applyOps(db, ops, 'website'); await meta.set(db, 'website:seen', JSON.stringify(seen));
  if (fresh.length) await notify(env, { title: fresh.length === 1 ? fresh[0] : `${fresh.length} nieuwe berichten van de website`, url: '/#/aanvragen' });
  return { nieuw: fresh.length };
}

/** Offertenummer uit dezelfde teller als de website (OF260402, …), zodat er nooit dubbele nummers ontstaan. */
export async function quoteNumber(env) {
  const kv = env.EF_DATA, yy = yearNl(), key = `counter:OF:${yy}`; const start = { 26: 395 }; let n = Math.max(Number(await kv.get(key, 'json')) || 0, start[yy] || 0, Number(await meta.get(env.DB, 'nr:OF:' + yy)) || 0); let id;
  do { n += 1; id = `OF${yy}${String(n).padStart(4, '0')}`; } while (await kv.get('submission:' + id)); await kv.put(key, JSON.stringify(n)); await meta.set(env.DB, 'nr:OF:' + yy, n); return id;
}
