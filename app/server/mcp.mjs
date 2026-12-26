// Koppeling met Claude (Model Context Protocol). In Claude toe te voegen als 'aangepaste connector' met de geheime link uit Instellingen.
import { json, clean, uid, now, todayNl } from './util.mjs';
import { applyOps, get, list, TYPES } from './data.mjs';
import { totals, open, addDays, withDiscount } from '../public/js/calc.js';

const FIELDS = `Velden per soort (alles is optioneel, tenzij anders vermeld; datums als JJJJ-MM-DD, tijden als UU:MM, bedragen in euro excl. btw):
company (bedrijf): name*, kind (klant|prospect|leverancier|partner), sector, email, phone, website, street, postcode, city, country, kvk, vat, source, tags[], notes, invoiceEmail, payDays, owner
contact (persoon): name*, companyId, role, email, phone, birthday, notes, main (true = eerste contactpersoon)
deal (kans): title*, companyId, contactId, stage (nieuw|contact|offerte|onderhandeling|gewonnen|verloren), value, prob (0-100), expected, source, notes, lostReason, closedAt
quote (offerte): number, status (concept|verstuurd|akkoord|afgewezen), companyId, contactId, dealId, date, validUntil, ref, intro, outro, delivery, payment, shipping, discount (%), lang (nl|en), sentAt, lines[{productId, name*, desc, qty*, price*, discount, vat (21), cost, optional}]
invoice (factuur): number, status (concept|verstuurd), companyId, contactId, date, due, ref, shipping, lines[zelfde als quote], payments[{date, amount incl. btw}]
order (bestelling): number, status (nieuw|bevestigd|ingekocht|onderweg|geleverd|afgerond|geannuleerd), companyId, contactId, date, expected, pay (open|betaald), lines[], track, supplierRef, notes
task (taak): title*, due, time, prio (laag|normaal|hoog), owner, done, companyId, contactId, dealId, notes, checklist[{t, done}], repeat (dag|week|maand|jaar)
event (afspraak): title*, date*, time, end, place, companyId, contactId, notes, kind (afspraak|bezoek|bellen|levering)
activity (contactmoment): kind* (bellen|mail|bezoek|notitie|whatsapp), text*, at (ISO-tijd), companyId, contactId, dealId
note (notitie): title, body, tags[], pinned
product: name*, code, price, cost, unit, notes
expense (kosten): date*, supplier, text, amount (incl. btw), vat (%), category
time (uren): date*, minutes*, text, companyId · trip (rit): date*, from, to, km*, purpose
goal (doel): kind (omzet|kansen|contact), target, period (jaar|kwartaal|maand), year`;
const S = (props, required = []) => ({ type: 'object', properties: props, required });
const str = (description) => ({ type: 'string', description });
const TOOLS = [
  { name: 'overzicht', description: 'Stand van zaken: open taken, aanvragen, kansen, offertes en facturen van EnviroFlow. Begin hiermee.', inputSchema: S({}) , annotations: { readOnlyHint: true } },
  { name: 'zoeken', description: 'Zoek in alle gegevens op tekst (naam, plaats, e-mail, nummer, …).', inputSchema: S({ tekst: str('Zoekwoorden'), soort: str('Optioneel, bijvoorbeeld company') }, ['tekst']), annotations: { readOnlyHint: true } },
  { name: 'lijst', description: `Alle records van één soort. Soorten: ${TYPES.join(', ')}.`, inputSchema: S({ soort: str('Soort record'), vanaf: { type: 'number', description: 'Sla de eerste zoveel over (per keer maximaal 100)' } }, ['soort']), annotations: { readOnlyHint: true } },
  { name: 'bekijk', description: 'Eén record met alles wat eraan vastzit (contactpersonen, kansen, offertes, contactmomenten).', inputSchema: S({ id: str('Id van het record') }, ['id']), annotations: { readOnlyHint: true } },
  { name: 'opslaan', description: `Records toevoegen of aanpassen, tot 100 tegelijk. Zonder id wordt het een nieuw record; met id worden alleen de meegegeven velden gewijzigd (null = leegmaken). Zoek eerst of een bedrijf al bestaat. Verzin geen gegevens.\n${FIELDS}`, inputSchema: S({ records: { type: 'array', items: S({ soort: str('Soort record'), id: str('Alleen bij aanpassen'), sleutel: str('Eigen tijdelijke naam, om er in dezelfde aanroep naar te verwijzen, bijvoorbeeld companyId: "@bedrijf1"'), velden: { type: 'object', description: 'De velden met hun waarde' } }, ['soort', 'velden']) } }, ['records']) },
  { name: 'verwijderen', description: 'Verplaats een record naar de prullenbak (kan in de app worden teruggezet).', inputSchema: S({ id: str('Id van het record') }, ['id']), annotations: { destructiveHint: true } },
  { name: 'producten', description: 'De producten van de webshop met verkoopprijs, inkoopprijs en maten.', inputSchema: S({ zoek: str('Optioneel zoekwoord') }), annotations: { readOnlyHint: true } }
];

async function call(name, a, env, token, catalog) {
  const db = env.DB;
  if (name === 'producten') { const z = clean(a.zoek).toLowerCase(); const korting = (await get(db, 'instellingen'))?.buyDiscount; return catalog.products.map((p) => withDiscount(p, korting)).filter((p) => !z || `${p.name} ${p.id} ${p.category}`.toLowerCase().includes(z)).slice(0, 60); }
  if (name === 'lijst') { if (!TYPES.includes(a.soort)) throw new Error(`Onbekende soort. Kies uit: ${TYPES.join(', ')}`); const l = await list(db, a.soort); const v = Math.max(0, Number(a.vanaf) || 0); return { totaal: l.length, records: l.slice(v, v + 100).map(slim) }; }
  if (name === 'zoeken') { const w = clean(a.tekst, 200).toLowerCase().split(/\s+/).filter(Boolean).slice(0, 6); if (!w.length) return []; const cond = w.map((_, i) => `LOWER(data) LIKE ?${i + 1}`).join(' AND '); const { results } = await db.prepare(`SELECT id, type, data FROM records WHERE deleted = 0 ${TYPES.includes(a.soort) ? `AND type = '${a.soort}'` : ''} AND ${cond} ORDER BY rev DESC LIMIT 40`).bind(...w.map((x) => `%${x.replace(/[%_]/g, '')}%`)).all(); return results.map((r) => slim({ ...JSON.parse(r.data), id: r.id, type: r.type })); }
  if (name === 'bekijk') { const r = await get(db, clean(a.id, 64)); if (!r) throw new Error('Niet gevonden.'); const { results } = await db.prepare('SELECT id, type, data FROM records WHERE deleted = 0 AND id <> ?1 AND data LIKE ?2 ORDER BY rev DESC LIMIT 80').bind(r.id, `%"${r.id}"%`).all(); return { ...slim(r), gekoppeld: results.map((x) => slim({ ...JSON.parse(x.data), id: x.id, type: x.type })) }; }
  if (name === 'opslaan') {
    const recs = Array.isArray(a.records) ? a.records.slice(0, 100) : []; if (!recs.length) throw new Error('Geef minstens één record mee.'); const ids = {}; const rows = recs.map((r) => { if (!TYPES.includes(r.soort)) throw new Error(`Onbekende soort "${r.soort}".`); const id = r.id ? clean(r.id, 64) : uid(); if (r.sleutel) ids['@' + String(r.sleutel).replace(/^@/, '')] = id; return { r, id }; });
    const ops = []; for (const { r, id } of rows) { if (r.id && !(await get(db, id))) throw new Error(`Record ${id} bestaat niet.`); const patch = {}; for (const [k, v] of Object.entries(r.velden || {})) { if (['id', 'type'].includes(k)) continue; if (typeof v === 'string' && v.startsWith('@') && /Id$/.test(k)) { if (!ids[v]) throw new Error(`Verwijzing ${v} is niet bekend.`); patch[k] = ids[v]; } else patch[k] = v; } if (r.soort === 'activity' && !r.id && !patch.at) patch.at = now(); if (r.soort === 'deal' && patch.stage) patch.stageSince = now(); ops.push({ op: uid() + 'm', id, type: r.soort, patch }); }
    await applyOps(db, ops, token.user_id); return { opgeslagen: rows.map((x) => ({ soort: x.r.soort, id: x.id, naam: x.r.velden?.name || x.r.velden?.title || undefined })) };
  }
  if (name === 'verwijderen') { const r = await get(db, clean(a.id, 64)); if (!r) throw new Error('Niet gevonden.'); await applyOps(db, [{ op: uid() + 'm', id: r.id, type: r.type, patch: {}, deleted: true }], token.user_id); return { verwijderd: r.id }; }
  if (name === 'overzicht') {
    const [co, le, de, qu, inv, or, ta] = await Promise.all(['company', 'lead', 'deal', 'quote', 'invoice', 'order', 'task'].map((t) => list(db, t))); const t = todayNl(); const nm = Object.fromEntries(co.map((c) => [c.id, c.name])); const users = (await db.prepare('SELECT id, name FROM users WHERE disabled = 0').all()).results;
    return { vandaag: t, gebruikers: users, bedrijven: co.length, nieuweAanvragen: le.filter((x) => x.status === 'nieuw').map(slim), openKansen: de.filter((d) => !['gewonnen', 'verloren'].includes(d.stage)).map((d) => ({ id: d.id, titel: d.title, bedrijf: nm[d.companyId], fase: d.stage, waarde: d.value })), offertesOpen: qu.filter((q) => ['concept', 'verstuurd'].includes(q.status)).map((q) => ({ id: q.id, nummer: q.number, bedrijf: nm[q.companyId], status: q.status, exclBtw: totals(q).excl, verstuurd: q.sentAt, geopend: q.viewedAt })), facturenOpen: inv.filter((i) => i.status === 'verstuurd' && open(i) > 0).map((i) => ({ id: i.id, nummer: i.number, bedrijf: nm[i.companyId], open: open(i), vervalt: i.due, teLaat: i.due < t })), bestellingenLopend: or.filter((o) => !['afgerond', 'geannuleerd'].includes(o.status)).map((o) => ({ id: o.id, nummer: o.number, bedrijf: nm[o.companyId] || o.customer?.company, status: o.status, verwacht: o.expected })), taken: ta.filter((x) => !x.done && (!x.due || x.due <= addDays(t, 7))).map(slim), velden: FIELDS };
  }
  throw new Error('Onbekende opdracht.');
}
/** Geen handtekeningen en lege velden meesturen. */
const slim = (r) => Object.fromEntries(Object.entries(r).filter(([k, v]) => k !== 'sign' && v !== null && v !== '' && !(Array.isArray(v) && !v.length)));

export async function mcp(request, env, token, catalog) {
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  const body = await request.json().catch(() => null); if (!body) return json(400, { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Geen geldige JSON' } });
  const one = async (m) => {
    if (m.id === undefined) return null; const ok = (result) => ({ jsonrpc: '2.0', id: m.id, result });
    if (m.method === 'initialize') return ok({ protocolVersion: m.params?.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'EnviroFlow', version: '1.0' }, instructions: 'Dit is het klanten- en bedrijfssysteem van EnviroFlow (lekbakken en flexibele tanks). Antwoord in het Nederlands. Begin met "overzicht". Verzin nooit klantgegevens, bedragen of nummers; vraag het na als iets ontbreekt.' });
    if (m.method === 'ping') return ok({}); if (m.method === 'tools/list') return ok({ tools: TOOLS });
    if (m.method === 'tools/call') { try { return ok({ content: [{ type: 'text', text: JSON.stringify(await call(m.params?.name, m.params?.arguments || {}, env, token, catalog)) }] }); } catch (e) { return ok({ content: [{ type: 'text', text: 'Fout: ' + e.message }], isError: true }); } }
    return { jsonrpc: '2.0', id: m.id, error: { code: -32601, message: 'Onbekende methode' } };
  };
  const out = Array.isArray(body) ? (await Promise.all(body.map(one))).filter(Boolean) : await one(body); return out && (!Array.isArray(out) || out.length) ? json(200, out) : new Response(null, { status: 202 });
}
