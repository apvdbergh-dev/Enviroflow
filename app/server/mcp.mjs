// Koppeling met Claude (Model Context Protocol). In Claude toe te voegen als 'aangepaste connector' met de geheime link uit Instellingen.
import { json, clean, uid, now, todayNl } from './util.mjs';
import { applyOps, handedOver, get, list, TYPES, people, whoIs, seesAll, hiddenSql } from './data.mjs';
import { tellOwners } from './push.mjs';
import { fromText } from '../public/js/wie.js';
import { totals, open, addDays, withDiscount } from '../public/js/calc.js';

const FIELDS = `Voor wie iets is (belangrijk): geef bij elke taak en afspraak "voor" mee, met de naam van degene die het moet doen, of "iedereen". Zegt iemand dat Jan iets moet doen, dan is het "voor": "Jan". Moet je zelf iets met of over Jan doen ("Jan bellen"), dan is het voor jezelf. Twijfel je, vraag het dan na.
Velden per soort (alles is optioneel, tenzij anders vermeld; datums als JJJJ-MM-DD, tijden als UU:MM, bedragen in euro excl. btw):
company (bedrijf): name*, kind (klant|prospect|leverancier|partner), sector, email, phone, website, street, postcode, city, country, kvk, vat, source, tags[], notes, invoiceEmail, payDays, voor (wie contact houdt)
contact (persoon): name*, companyId, role, email, phone, birthday, notes, main (true = eerste contactpersoon)
deal (kans): title*, companyId, contactId, stage (nieuw|contact|offerte|onderhandeling|gewonnen|verloren), value, prob (0-100), expected, source, notes, lostReason, closedAt, voor (wie het oppakt)
quote (offerte): number, status (concept|verstuurd|akkoord|afgewezen), companyId, contactId, dealId, date, validUntil, ref, intro, outro, delivery, payment, shipping, discount (%), lang (nl|en), sentAt, lines[{productId, name*, desc, qty*, price*, discount, vat (21), cost, optional}]
invoice (factuur): number, status (concept|verstuurd), companyId, contactId, date, due, ref, shipping, lines[zelfde als quote], payments[{date, amount incl. btw}]
order (bestelling): number, status (nieuw|bevestigd|ingekocht|onderweg|geleverd|afgerond|geannuleerd), companyId, contactId, date, expected, pay (open|betaald), lines[], track, supplierRef, notes
task (taak): title*, voor*, due, time, prio (laag|normaal|hoog), done, companyId, contactId, dealId, notes, checklist[{t, done}], repeat (dag|week|maand|jaar)
event (afspraak): title*, date*, voor*, time, end, place, companyId, contactId, notes, kind (afspraak|bezoek|bellen|levering)
activity (contactmoment): kind* (bellen|mail|bezoek|notitie|whatsapp), text*, at (ISO-tijd), door (wie het contact had), companyId, contactId, dealId
note (notitie): title, body, tags[], pinned, voor (leeg = voor iedereen)
product: name*, code, price, cost, unit, notes
expense (kosten): date*, supplier, text, amount (incl. btw), vat (%), category
time (uren): date*, minutes*, door, text, companyId · trip (rit): date*, from, to, km*, door, purpose
goal (doel): kind (omzet|kansen|contact), target, period (jaar|kwartaal|maand), year`;
const S = (props, required = []) => ({ type: 'object', properties: props, required });
const str = (description) => ({ type: 'string', description });
const tools = (names, me) => { const who = names.map((n) => `"${n}"`).join(', '); return [
  { name: 'overzicht', description: 'Stand van zaken: open taken, aanvragen, kansen, offertes en facturen van EnviroFlow. Begin hiermee.', inputSchema: S({}) , annotations: { readOnlyHint: true } },
  { name: 'zoeken', description: 'Zoek in alle gegevens op tekst (naam, plaats, e-mail, nummer, …).', inputSchema: S({ tekst: str('Zoekwoorden'), soort: str('Optioneel, bijvoorbeeld company') }, ['tekst']), annotations: { readOnlyHint: true } },
  { name: 'lijst', description: `Alle records van één soort. Soorten: ${TYPES.join(', ')}.`, inputSchema: S({ soort: str('Soort record'), vanaf: { type: 'number', description: 'Sla de eerste zoveel over (per keer maximaal 100)' } }, ['soort']), annotations: { readOnlyHint: true } },
  { name: 'bekijk', description: 'Eén record met alles wat eraan vastzit (contactpersonen, kansen, offertes, contactmomenten).', inputSchema: S({ id: str('Id van het record') }, ['id']), annotations: { readOnlyHint: true } },
  { name: 'opslaan', description: `Records toevoegen of aanpassen, tot 100 tegelijk. Zonder id wordt het een nieuw record; met id worden alleen de meegegeven velden gewijzigd (null = leegmaken). Zoek eerst of een bedrijf al bestaat. Verzin geen gegevens.\nMensen in het bedrijf: ${who}${me ? ` (je werkt nu voor ${me.name.split(' ')[0]})` : ''}. Elke taak en afspraak krijgt "voor": ${who} of "iedereen". Zonder "voor" wordt er niets opgeslagen.\n${FIELDS}`, inputSchema: S({ records: { type: 'array', items: S({ soort: str('Soort record'), id: str('Alleen bij aanpassen'), sleutel: str('Eigen tijdelijke naam, om er in dezelfde aanroep naar te verwijzen, bijvoorbeeld companyId: "@bedrijf1"'), velden: { type: 'object', description: 'De velden met hun waarde' } }, ['soort', 'velden']) } }, ['records']) },
  { name: 'verwijderen', description: 'Verplaats een record naar de prullenbak (kan in de app worden teruggezet).', inputSchema: S({ id: str('Id van het record') }, ['id']), annotations: { destructiveHint: true } },
  { name: 'producten', description: 'De producten van de webshop met verkoopprijs, inkoopprijs en maten.', inputSchema: S({ zoek: str('Optioneel zoekwoord') }), annotations: { readOnlyHint: true } }
]; };

async function call(name, a, env, me, catalog, ctx) {
  const db = env.DB; const users = await people(db); const nameOf = (id) => users.find((u) => u.id === id)?.name.split(' ')[0]; const by = me?.id || 'claude';
  /** Laat zien voor wie iets is, met een naam in plaats van een code. */
  const show = (r) => { const o = slim(r); if (['task', 'event', 'note'].includes(r.type)) { o.voor = r.owner ? nameOf(r.owner) || 'onbekend' : 'iedereen'; delete o.owner; } else if (o.owner && nameOf(o.owner)) { o.voor = nameOf(o.owner); delete o.owner; } if (o.by && nameOf(o.by)) { o.door = nameOf(o.by); delete o.by; } return o; };
  if (name === 'producten') { const z = clean(a.zoek).toLowerCase(); const korting = (await get(db, 'instellingen'))?.buyDiscount; return catalog.products.map((p) => withDiscount(p, korting)).filter((p) => !z || `${p.name} ${p.id} ${p.category}`.toLowerCase().includes(z)).slice(0, 60); }
  if (name === 'lijst') { if (!TYPES.includes(a.soort)) throw new Error(`Onbekende soort. Kies uit: ${TYPES.join(', ')}`); const l = await list(db, a.soort, me); const v = Math.max(0, Number(a.vanaf) || 0); return { totaal: l.length, records: l.slice(v, v + 100).map(show) }; }
  if (name === 'zoeken') { const w = clean(a.tekst, 200).toLowerCase().split(/\s+/).filter(Boolean).slice(0, 6); if (!w.length) return []; const cond = w.map((_, i) => `LOWER(data) LIKE ?${i + 1}`).join(' AND '); const { results } = await db.prepare(`SELECT id, type, data FROM records WHERE deleted = 0 ${TYPES.includes(a.soort) ? `AND type = '${a.soort}'` : ''} AND ${cond}${seesAll(me) ? '' : ` AND NOT ${hiddenSql(w.length + 1)}`} ORDER BY rev DESC LIMIT 40`).bind(...w.map((x) => `%${x.replace(/[%_]/g, '')}%`), ...(seesAll(me) ? [] : [me.id])).all(); return results.map((r) => show({ ...JSON.parse(r.data), id: r.id, type: r.type })); }
  if (name === 'bekijk') { const r = await get(db, clean(a.id, 64), me); if (!r) throw new Error('Niet gevonden.'); const { results } = await db.prepare(`SELECT id, type, data FROM records WHERE deleted = 0 AND id <> ?1 AND data LIKE ?2${seesAll(me) ? '' : ` AND NOT ${hiddenSql(3)}`} ORDER BY rev DESC LIMIT 80`).bind(r.id, `%"${r.id}"%`, ...(seesAll(me) ? [] : [me.id])).all(); return { ...show(r), gekoppeld: results.map((x) => show({ ...JSON.parse(x.data), id: x.id, type: x.type })) }; }
  if (name === 'opslaan') {
    const recs = Array.isArray(a.records) ? a.records.slice(0, 100) : []; if (!recs.length) throw new Error('Geef minstens één record mee.'); const ids = {}; const rows = recs.map((r) => { if (!TYPES.includes(r.soort)) throw new Error(`Onbekende soort "${r.soort}".`); const id = r.id ? clean(r.id, 64) : uid(); if (r.sleutel) ids['@' + String(r.sleutel).replace(/^@/, '')] = id; return { r, id }; });
    const ops = [], done = []; for (const { r, id } of rows) {
      const old = r.id ? await get(db, id, me) : null; if (r.id && !old) throw new Error(`Record ${id} bestaat niet.`); const patch = {};
      for (const [k, v] of Object.entries(r.velden || {})) { if (['id', 'type', 'voor', 'door', 'owner', 'by'].includes(k)) continue; if (typeof v === 'string' && v.startsWith('@') && /Id$/.test(k)) { if (!ids[v]) throw new Error(`Verwijzing ${v} is niet bekend.`); patch[k] = ids[v]; } else patch[k] = v; }
      // Voor wie is het? Bij een nieuwe taak of afspraak moet dat er altijd bij staan, zodat er niets stilletjes bij de verkeerde belandt.
      const f = r.velden || {}, given = ['voor', 'owner'].find((k) => f[k] !== undefined && f[k] !== ''); if (given) patch.owner = f[given] === null ? null : whoIs(f[given], users, me?.id); else if (!r.id && ['task', 'event'].includes(r.soort)) throw new Error(`Voor wie is "${f.title || r.soort}"? Geef "voor" mee: ${[...users.map((u) => u.name.split(' ')[0]), 'iedereen'].join(', ')}.`);
      // Zegt de titel zelf duidelijk wie het moet doen, dan moet dat kloppen met "voor".
      if (['task', 'event'].includes(r.soort) && f.title && 'owner' in patch) { const t = fromText(f.title, users, me?.id); if (t.sure && t.who !== undefined && t.who !== patch.owner) throw new Error(`De titel "${f.title}" zegt dat dit voor ${t.who ? nameOf(t.who) : 'iedereen'} is, maar bij "voor" staat ${patch.owner ? nameOf(patch.owner) : 'iedereen'}. Kijk na wie het moet doen en pas de titel of "voor" aan.`); }
      const did = ['door', 'by'].find((k) => f[k]); if (did) patch.by = whoIs(f[did], users, me?.id); else if (!r.id && me && ['time', 'trip'].includes(r.soort)) patch.by = me.id; if (!r.id && me && ['deal', 'quote'].includes(r.soort) && !('owner' in patch)) patch.owner = me.id;
      if (r.soort === 'activity' && !r.id && !patch.at) patch.at = now(); if (r.soort === 'deal' && patch.stage) patch.stageSince = now(); ops.push({ op: uid() + 'm', id, type: r.soort, patch }); const own = 'owner' in patch ? patch.owner : old?.owner; done.push({ soort: r.soort, id, naam: f.name || f.title || old?.title || old?.name || undefined, ...(['task', 'event'].includes(r.soort) ? { voor: own ? nameOf(own) || 'onbekend' : 'iedereen' } : {}) });
    }
    const given = await handedOver(db, ops, by); await applyOps(db, ops, by, me); if (Object.keys(given).length) ctx?.waitUntil(tellOwners(env, given, me?.name.split(' ')[0]).catch((e) => console.error('melding', e.message))); return { opgeslagen: done };
  }
  if (name === 'verwijderen') { const r = await get(db, clean(a.id, 64), me); if (!r) throw new Error('Niet gevonden.'); await applyOps(db, [{ op: uid() + 'm', id: r.id, type: r.type, patch: {}, deleted: true }], by, me); return { verwijderd: r.id }; }
  if (name === 'overzicht') {
    const [co, le, de, qu, inv, or, ta] = await Promise.all(['company', 'lead', 'deal', 'quote', 'invoice', 'order', 'task'].map((t) => list(db, t, me))); const t = todayNl(); const nm = Object.fromEntries(co.map((c) => [c.id, c.name]));
    return { vandaag: t, jijWerktVoor: me?.name || 'EnviroFlow', mensen: users.map((u) => u.name.split(' ')[0]), bedrijven: co.length, nieuweAanvragen: le.filter((x) => x.status === 'nieuw').map(show), openKansen: de.filter((d) => !['gewonnen', 'verloren'].includes(d.stage)).map((d) => ({ id: d.id, titel: d.title, bedrijf: nm[d.companyId], fase: d.stage, waarde: d.value })), offertesOpen: qu.filter((q) => ['concept', 'verstuurd'].includes(q.status)).map((q) => ({ id: q.id, nummer: q.number, bedrijf: nm[q.companyId], status: q.status, exclBtw: totals(q).excl, verstuurd: q.sentAt, geopend: q.viewedAt })), facturenOpen: inv.filter((i) => i.status === 'verstuurd' && open(i) > 0).map((i) => ({ id: i.id, nummer: i.number, bedrijf: nm[i.companyId], open: open(i), vervalt: i.due, teLaat: i.due < t })), bestellingenLopend: or.filter((o) => !['afgerond', 'geannuleerd'].includes(o.status)).map((o) => ({ id: o.id, nummer: o.number, bedrijf: nm[o.companyId] || o.customer?.company, status: o.status, verwacht: o.expected })), taken: ta.filter((x) => !x.done && (!x.due || x.due <= addDays(t, 7))).map(show), velden: FIELDS };
  }
  throw new Error('Onbekende opdracht.');
}
/** Geen handtekeningen en lege velden meesturen. */
const slim = (r) => Object.fromEntries(Object.entries(r).filter(([k, v]) => k !== 'sign' && v !== null && v !== '' && !(Array.isArray(v) && !v.length)));

export async function mcp(request, env, token, catalog, ctx) {
  // De koppeling hoort bij één persoon en ziet precies wat die persoon in de app ziet.
  const me = await env.DB.prepare('SELECT id, name, role FROM users WHERE id = ?1 AND disabled = 0 AND pending = 0').bind(token.user_id || '').first(); if (!me && token.user_id !== 'claude') return new Response('Niet gevonden', { status: 404 });
  const names = (await people(env.DB)).map((u) => u.name.split(' ')[0]);
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  const body = await request.json().catch(() => null); if (!body) return json(400, { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Geen geldige JSON' } });
  const one = async (m) => {
    if (m.id === undefined) return null; const ok = (result) => ({ jsonrpc: '2.0', id: m.id, result });
    if (m.method === 'initialize') return ok({ protocolVersion: m.params?.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'EnviroFlow', version: '1.0' }, instructions: `Dit is het klanten- en bedrijfssysteem van EnviroFlow (lekbakken en flexibele tanks). Je werkt voor ${me?.name || 'EnviroFlow'}; de mensen in het bedrijf zijn ${names.join(' en ')}. Antwoord in het Nederlands. Begin met "overzicht". Verzin nooit klantgegevens, bedragen of nummers; vraag het na als iets ontbreekt. Zet bij elke taak en afspraak "voor" wie hij is: ${names.map((n) => `zegt iemand dat ${n} iets moet doen, dan "voor": "${n}"`).join('; ')}. Meld daarna bij wie de taak staat.` });
    if (m.method === 'ping') return ok({}); if (m.method === 'tools/list') return ok({ tools: tools(names, me) });
    if (m.method === 'tools/call') { try { return ok({ content: [{ type: 'text', text: JSON.stringify(await call(m.params?.name, m.params?.arguments || {}, env, me, catalog, ctx)) }] }); } catch (e) { return ok({ content: [{ type: 'text', text: 'Fout: ' + e.message }], isError: true }); } }
    return { jsonrpc: '2.0', id: m.id, error: { code: -32601, message: 'Onbekende methode' } };
  };
  const out = Array.isArray(body) ? (await Promise.all(body.map(one))).filter(Boolean) : await one(body); return out && (!Array.isArray(out) || out.length) ? json(200, out) : new Response(null, { status: 202 });
}
