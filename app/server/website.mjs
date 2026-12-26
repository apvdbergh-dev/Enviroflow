// Haalt aanvragen en bestellingen van www.enviroflow.nl op (Workers KV van de website). Alleen lezen.
import { meta, applyOps } from './data.mjs';
import { yearNl } from './util.mjs';
import { notify } from './push.mjs';

const FINAL = new Set(['paid', 'failed', 'canceled', 'expired']);
const isTest = (o) => { const c = o.customer || o.data || {}; return /@example\.com$|mail-tester\.com$/i.test(c.email || '') || /\btest\b|controle claude|sitecontrole/i.test(`${c.company || ''} ${c.name || ''} ${c.message || ''}`); };

export async function pullWebsite(env, { force = false } = {}) {
  const db = env.DB, kv = env.EF_DATA; if (!kv) return { nieuw: 0 };
  const last = Number(await meta.get(db, 'website:at')) || 0; if (!force && Date.now() - last < 15 * 60e3) return { nieuw: 0, wacht: true };
  await meta.set(db, 'website:at', Date.now()); const seen = JSON.parse((await meta.get(db, 'website:seen')) || '{}');
  const names = []; for (const prefix of ['submission:', 'order:']) { let cursor; do { const r = await kv.list({ prefix, cursor }); names.push(...r.keys.map((k) => k.name)); cursor = r.list_complete ? null : r.cursor; } while (cursor); }
  const todo = names.filter((n) => !seen[n]).slice(0, 40); const ops = [], fresh = [];
  for (const name of todo) {
    const o = await kv.get(name, 'json'); if (!o) { seen[name] = 1; continue; } if (isTest(o)) { seen[name] = 1; continue; }
    if (name.startsWith('submission:')) {
      const d = o.data || {}; ops.push({ op: 'web-' + o.id, id: 'web-' + o.id, type: 'lead', patch: { nr: o.id, kind: o.kind, status: 'nieuw', at: o.createdAt, lang: o.lang || 'nl', company: d.company || '', name: d.name || '', email: d.email || '', phone: d.phone || '', product: d.product || '', productName: d.productName || '', message: d.message || d.wish || d.remarks || '', details: Object.fromEntries(Object.entries(d).filter(([k, v]) => v && !['company', 'name', 'email', 'phone', 'product', 'productName', 'message', 'wish', 'remarks'].includes(k))), files: o.files || [] } });
      fresh.push(`Nieuwe aanvraag${d.company ? ' van ' + d.company : ''}`); seen[name] = 1;
    } else {
      const c = o.customer || {}, age = Date.now() - Date.parse(o.createdAt); const done = FINAL.has(o.status) || age > 21 * 864e5;
      if (o.status === 'paid' || o.status === 'awaiting_payment_request') {
        const dl = o.delivery || {}, b = typeof o.billing === 'object' ? o.billing : null;
        ops.push({ op: 'web-' + o.id + '-' + o.status, id: 'web-' + o.id, type: 'order', patch: { number: o.id, source: 'website', status: 'nieuw', pay: o.status === 'paid' ? 'betaald' : 'open', date: o.createdAt.slice(0, 10), lang: o.lang || 'nl', customer: c, delivery: dl, billing: b, remarks: o.remarks || '', ref: c.reference || '', lines: (o.lines || []).map((l) => ({ productId: l.id, name: l.name, qty: l.qty, price: l.unitPriceExcl, vat: 21 })), shipping: o.totals?.shippingExcl || 0 } });
        fresh.push(`Nieuwe bestelling ${o.id}`); seen[name] = 1;
      } else if (done) {
        // Betaling niet afgemaakt: een warme klant om na te bellen.
        ops.push({ op: 'web-' + o.id + '-weg', id: 'web-' + o.id, type: 'lead', patch: { nr: o.id, kind: 'afgebroken', status: 'nieuw', at: o.createdAt, lang: o.lang || 'nl', company: c.company || '', name: c.name || '', email: c.email || '', phone: c.phone || '', message: o.remarks || '', value: o.totals?.subtotalExcl || 0, productName: (o.lines || []).map((l) => `${l.qty} × ${l.name}`).join(', '), details: { delivery: o.delivery ? `${o.delivery.street}, ${o.delivery.postcode} ${o.delivery.city}` : '' } } });
        fresh.push('Bestelling niet afgemaakt'); seen[name] = 1;
      }
    }
  }
  if (ops.length) await applyOps(db, ops, 'website'); if (todo.length) await meta.set(db, 'website:seen', JSON.stringify(seen));
  if (fresh.length) await notify(env, { title: fresh.length === 1 ? fresh[0] : `${fresh.length} nieuwe berichten van de website`, url: '/#/aanvragen' });
  return { nieuw: ops.length };
}

/** Offertenummer uit dezelfde teller als de website (OF260402, …), zodat er nooit dubbele nummers ontstaan. */
export async function quoteNumber(env) {
  const kv = env.EF_DATA, yy = yearNl(), key = `counter:OF:${yy}`; const start = { 26: 395 }; let n = Math.max(Number(await kv.get(key, 'json')) || 0, start[yy] || 0, Number(await meta.get(env.DB, 'nr:OF:' + yy)) || 0); let id;
  do { n += 1; id = `OF${yy}${String(n).padStart(4, '0')}`; } while (await kv.get('submission:' + id)); await kv.put(key, JSON.stringify(n)); await meta.set(env.DB, 'nr:OF:' + yy, n); return id;
}
