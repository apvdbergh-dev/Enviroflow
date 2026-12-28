// Wat staat er in de app over een vraag? Zoekt de feiten bij elkaar waar de chat en de koppelingen (Claude, ChatGPT) uit antwoorden.
// Elk feit is één regel uit de gegevens, met wie, wanneer en waar het staat. Hier wordt niets bedacht en niets samengevat.
import { hiddenSql, seesAll, people } from './data.mjs';
import { todayNl } from './util.mjs';
import { totals, open as openBedrag, addDays } from '../public/js/calc.js';
import { firstName } from '../public/js/wie.js';

/* ---------- woorden ---------- */
export const plat = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/[^a-z0-9]+/g, ' ').trim();
const LOS = new Set('bv nv vof cv gmbh ltd srl sp zo oo the de het een van der den en in op te aan bij groep group holding nederland gemeente zwembad buitenplaats waterschap stichting firma safety farm'.split(' '));
const STOP = new Set('de het een en of is was zijn heeft hebben had ik jij je hij zij ze wij we die dat dit deze er al nog ook maar met voor van aan op in bij naar om over uit tot door te ten wat wie waar wanneer waarom hoe welke welk kun kan kunnen wil moet moeten mag gaat gaan doen doet deed gedaan iets niets alles niet geen wel dan toen nu even mij me mijn jouw zijn haar hun ons onze als want dus staat stand zaken vertel weet laten laat zien graag precies eigenlijk'.split(' '));
/** Grove stam, zodat "getekend" bij "tekenen" past, "offertes" bij "offerte" en "gestuurd" bij "sturen". */
const vlak = (s) => s.replace(/([aeiou])\1/g, '$1'); const stam = (w) => { let s = w; if (/^ge[a-z]{4,}(d|t|en)$/.test(s)) s = s.slice(2); s = s.replace(/(eren|erde|eerd|ende|end|en|es|de|te|s|t|d|e)$/, ''); return vlak(s.length >= 3 ? s : w); };
const lijkt = (a, b) => { if (a === b) return 1; const m = Math.max(a.length, b.length); if (Math.abs(a.length - b.length) > 3 || m < 5) return 0; let r = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(n[j - 1] + 1, r[j] + 1, r[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); r = n; } return 1 - r[b.length] / m; };

/** Welke bedrijven worden bedoeld? Kan tegen een verkeerd verstaan of los geschreven naam ("doorne hof"). */
export function wieBedoelt(vraag, rijen, team = []) {
  const w = plat(vraag).split(' ').filter(Boolean); const q = [...w, ...w.slice(1).map((x, i) => w[i] + x)]; const eigen = new Set(team.map((n) => plat(n))); const punten = new Map(); const tel = new Map(); const sleutel = (n) => plat(n).split(' ').filter((x) => x.length > 1 && !LOS.has(x));
  for (const r of rijen) if (r.type === 'company') for (const t of new Set(sleutel(r.n))) tel.set(t, (tel.get(t) || 0) + 1);
  const plus = (id, n) => punten.set(id, Math.max(punten.get(id) || 0, n));
  for (const r of rijen) {
    const heel = plat(r.n); if (!heel) continue;
    if (r.type === 'company') {
      if (heel.length > 3 && ` ${w.join(' ')} `.includes(` ${heel} `)) { plus(r.id, 2); continue; }
      // Het eerste woord van de naam telt zwaarder. Een naam die er precies zo staat, gaat boven een naam die er alleen op lijkt.
      const k = [...new Set(sleutel(r.n))]; if (!k.length) continue; let som = 0, tot = 0, precies = false, sterk = false; k.forEach((t, i) => { const g = i ? 1 : 1.5; let b = 0; for (const x of q) b = Math.max(b, STOP.has(x) ? 0 : x === t ? 1 : t.length >= 5 && x.length >= 4 && lijkt(x, t) >= .78 ? .85 : 0); som += b * g; tot += g; if (b === 1) { precies = true; if (t.length >= 4 && tel.get(t) === 1) sterk = true; } });
      const deel = som / tot; if (precies && (deel >= .5 || sterk)) plus(r.id, .8 + deel * .2); else if (deel >= .5) plus(r.id, .7);
    } else if (r.co) {
      // Een voornaam die ook in het eigen team voorkomt, telt alleen met de achternaam erbij.
      const [v, ...a] = heel.split(' '); const achter = a.filter((x) => x.length > 3); const raakA = achter.some((x) => q.some((y) => lijkt(y, x) >= .85)); const raakV = v.length >= 4 && w.includes(v) && !eigen.has(v); if (raakA || raakV) plus(r.co, raakA ? 1 : .8);
    }
  }
  const l = [...punten].sort((a, b) => b[1] - a[1]); return l.filter(([, n]) => n >= .7 && n >= l[0][1] - .25).slice(0, 3).map(([id]) => id);
}

/* ---------- tijd ---------- */
const MND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'], DAG = ['maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag', 'zondag'];
const nlDag = (iso) => (String(iso || '').length > 10 ? new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam' }).format(new Date(iso)) : String(iso || '').slice(0, 10)); export const voluit = (iso) => { const d = nlDag(iso); return d ? `${+d.slice(8, 10)} ${MND[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}` : ''; }; const wd = (d) => (new Date(d + 'T12:00:00Z').getUTCDay() + 6) % 7; export const dagNaam = (d) => DAG[wd(d)];
/** "gisteren", "vorige week", "maandag" → van en tot en met. */
export function periode(vraag, t = todayNl()) {
  const v = ` ${plat(vraag)} `, ma = addDays(t, -wd(t)), m1 = t.slice(0, 8) + '01'; const h = (r) => r.test(v);
  if (h(/ eergisteren /)) return { van: addDays(t, -2), tot: addDays(t, -2), naam: 'eergisteren' }; if (h(/ (gisteren|gister|gisteravond|gistermiddag|gisterochtend) /)) return { van: addDays(t, -1), tot: addDays(t, -1), naam: 'gisteren' };
  if (h(/ (vandaag|vanochtend|vanmorgen|vanmiddag|vanavond) /)) return { van: t, tot: t, naam: 'vandaag' }; if (h(/ (vorige|afgelopen|laatste) week /)) return h(/ vorige week /) ? { van: addDays(ma, -7), tot: addDays(ma, -1), naam: 'vorige week' } : { van: addDays(t, -7), tot: t, naam: 'de afgelopen week' };
  if (h(/ (deze|van de) week /)) return { van: ma, tot: t, naam: 'deze week' }; if (h(/ (deze|van de) maand /)) return { van: m1, tot: t, naam: 'deze maand' }; if (h(/ (vorige|afgelopen|laatste) maand /)) { const e = addDays(m1, -1); return h(/ vorige maand /) ? { van: e.slice(0, 8) + '01', tot: e, naam: 'vorige maand' } : { van: addDays(t, -30), tot: t, naam: 'de afgelopen maand' }; }
  if (h(/ (laatste|afgelopen) (paar )?dagen /)) return { van: addDays(t, -4), tot: t, naam: 'de afgelopen dagen' }; const i = DAG.findIndex((d) => v.includes(` ${d} `)); if (i >= 0) { const d = addDays(t, -((wd(t) - i + 7) % 7 || 7)); return { van: d, tot: d, naam: DAG[i] }; } return null;
}

/* ---------- feiten ---------- */
const eur = (n) => '€ ' + (Math.round((n || 0) * 100) / 100).toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); const kort = (s, n = 260) => { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + '…' : t; };
const HOE = { bellen: 'gebeld', mail: 'gemaild', bezoek: 'op bezoek geweest', whatsapp: 'geappt', notitie: 'genoteerd', systeem: 'automatisch' }; const KIND = { klant: 'klant', prospect: 'mogelijke klant', leverancier: 'leverancier', partner: 'partner' }; const FASE = { nieuw: 'nieuw', contact: 'contact gehad', offerte: 'offerte', onderhandeling: 'onderhandeling', gewonnen: 'gewonnen', verloren: 'verloren' };
const SOORT = [[/ offertes? /, 'quote'], [/ (facturen|factuur|betaald|betaling|betalen) /, 'invoice'], [/ (bestellingen|bestelling|levering|leveringen|geleverd) /, 'order'], [/ (kansen|kans) /, 'deal'], [/ (aanvragen|aanvraag) /, 'lead'], [/ (afspraken|afspraak|agenda|bezoek) /, 'event'], [/ (taken|taak|todo|doen|klaar|af|open) /, 'task']];

/** Alles wat past bij de vraag, voor deze gebruiker. over: het id van degene over wie het gaat (als dat vaststaat). per, ruimte en max: hoeveel er mee mag.
    Een medewerker krijgt van een ander wel te horen wat er voor een klant is gedáán, maar niet wat die ander nog moet doen, tenzij die dat zelf aan heeft gezet (deel, in Instellingen; staat in meta zodat niemand het voor een ander kan aanzetten). */
export async function feiten(db, user, { vraag = '', companyId = null, over = null, vorige = [], van = null, tot = null, per = 16, ruimte = 9000, max = 46 } = {}) {
  const users = await people(db), alles = seesAll(user), team = users.map(firstName), t = todayNl(); const naam = (id) => { const u = users.find((x) => x.id === id); return u ? firstName(u) : ''; }; const v = ` ${plat(vraag)} `;
  const mag = (n) => (alles ? '1' : `NOT ${hiddenSql(n)}`), arg = alles ? [] : [user.id]; const lees = (rij) => rij.map((r) => ({ ...JSON.parse(r.data), id: r.id, type: r.type, ca: r.created_at, cb: r.created_by, ua: r.updated_at, ub: r.updated_by }));
  const deel = Object.fromEntries((await db.prepare("SELECT key FROM meta WHERE key LIKE 'deel:%' AND value = '1'").all()).results.map((r) => [r.key.slice(5), true]));

  // 1. Over wie en over welke klant gaat het?
  const namen = (await db.prepare("SELECT id, type, json_extract(data, '$.name') AS n, json_extract(data, '$.companyId') AS co, json_extract(data, '$.kind') AS kind, json_extract(data, '$.city') AS city FROM records WHERE type IN ('company', 'contact') AND deleted = 0").all()).results; const bedrijf = (id) => namen.find((x) => x.id === id)?.n || '';
  const genoemd = users.filter((u) => v.includes(` ${plat(firstName(u))} `) || v.includes(` ${plat(firstName(u))}s `)).map((u) => u.id); const wie = genoemd.length === 1 ? genoemd[0] : / (heb ik|ik heb|moet ik|ik moet|had ik|deed ik|mijn taken|mijn afspraken) /.test(v) ? user.id : over; const p = van || tot ? { van: van || '2000-01-01', tot: tot || t, naam: 'de gevraagde periode' } : periode(vraag, t);
  let co = wieBedoelt(vraag, namen, team); const nr = [...new Set((vraag.match(/\b(?:OF|EF|CT|B|F|C)[\s-]?\d{4,}[\w-]*/gi) || []).map((x) => x.toUpperCase().replace(/\s/g, '')))];
  for (const x of nr) { const r = await db.prepare("SELECT json_extract(data, '$.companyId') AS co FROM records WHERE deleted = 0 AND type IN ('quote', 'invoice', 'order', 'lead') AND UPPER(COALESCE(json_extract(data, '$.number'), json_extract(data, '$.nr'))) = ?1").bind(x).first(); if (r?.co && !co.includes(r.co)) co.unshift(r.co); }
  if (!co.length && companyId && bedrijf(companyId)) co = [companyId];
  const eerder = vorige.at(-1)?.co || []; if (!co.length && !p && eerder.length && (/ (die|dat|deze|dit|hij|zij|ze|hem|haar|hun|daar|daarna|daarmee|toen|er|het|hiermee|ermee) /.test(v) || plat(vraag).split(' ').length <= 5)) co = eerder.filter(bedrijf);

  const F = []; const gezien = new Set(); /** n: tekst van het feit, at: datum om op te sorteren, src: waar het staat. */ const zet = (id, at, tekst, src, w = 1) => { if (gezien.has(id)) return; gezien.add(id); F.push({ at: at || '', tekst, src, w }); };
  const door = (r) => { const id = r.by || r.owner || r.cb; return naam(id) || (id === 'claude' ? 'uit de chats van Pieter' : id === 'website' ? 'via de website' : ''); }; const bijw = (r) => (r.companyId && !(co.length === 1 && co[0] === r.companyId) && bedrijf(r.companyId) ? ` bij ${bedrijf(r.companyId)}` : '');
  const maak = {
    activity: (a) => zet(a.id, a.at, `${voluit(a.at)}: ${a.kind === 'systeem' ? '' : HOE[a.kind] || 'contact'}${bijw(a)}${door(a) ? ` (${door(a)}${a.via ? `, via ${a.via}` : ''})` : ''}: "${kort(a.text, 420)}"`, { type: 'activity', id: a.id, to: a.companyId ? 'relaties/' + a.companyId : a.contactId ? 'personen/' + a.contactId : '', label: `${a.kind === 'mail' ? 'Mail' : a.kind === 'bellen' ? 'Gesprek' : a.kind === 'whatsapp' ? 'WhatsApp' : a.kind === 'bezoek' ? 'Bezoek' : 'Notitie'} ${kortDag(a.at)}` }),
    task: (x) => { const eigen = !x.owner || x.owner === user.id || alles, zicht = eigen || x.cb === user.id; const w = naam(x.owner); const to = zicht ? 'taken/' + x.id : x.companyId ? 'relaties/' + x.companyId : ''; if (x.done) return zet(x.id, x.doneAt, `${voluit(x.doneAt || x.ua)}: ${w || naam(x.ub) || 'iemand'} heeft de taak "${kort(x.title, 160)}"${bijw(x)} afgerond.`, { type: 'task', id: x.id, to, label: `Gedaan: ${kort(x.title, 34)}` }); if (!zicht && !deel[x.owner]) return null; return zet(x.id, x.due || x.ca, `Nog open bij ${w || 'iedereen'}: taak "${kort(x.title, 160)}"${bijw(x)}${x.due ? `, voor ${voluit(x.due)}${x.due < t ? ' (te laat)' : ''}` : ', zonder datum'}, gemaakt op ${voluit(x.ca)}${naam(x.cb) && x.cb !== x.owner ? ` door ${naam(x.cb)}` : ''}.${x.notes ? ` Notitie: "${kort(x.notes, 160)}"` : ''}`, { type: 'task', id: x.id, to, label: `Taak: ${kort(x.title, 34)}` }, 2); },
    quote: (q) => { const s = q.status === 'verstuurd' && q.validUntil && q.validUntil < t ? 'verlopen, geen akkoord' : { concept: 'concept, nog niet verstuurd', verstuurd: 'verstuurd, nog geen akkoord', akkoord: 'akkoord', afgewezen: 'afgewezen' }[q.status] || 'concept'; zet(q.id, q.sentAt || q.date || q.ca, `Offerte ${q.number || '(zonder nummer)'}${bijw(q)}: ${(q.lines || []).filter((l) => l.kind !== 'text').slice(0, 4).map((l) => `${l.qty} × ${kort(l.name, 60)}`).join(', ') || 'nog geen regels'}; ${eur(totals(q).excl)} excl. btw; ${s}${q.sentAt ? `; verstuurd op ${voluit(q.sentAt)}${naam(q.owner || q.cb) ? ` door ${naam(q.owner || q.cb)}` : ''}` : ''}${q.validUntil ? `; geldig tot ${voluit(q.validUntil)}` : ''}${q.viewedAt ? `; klant bekeek hem op ${voluit(q.viewedAt)}` : ''}${q.lastChase ? `; nagevraagd op ${voluit(q.lastChase)}` : ''}.`, { type: 'quote', id: q.id, to: 'offertes/' + q.id, label: `Offerte ${q.number || 'concept'}` }, 2); },
    invoice: (i) => { const o = i.status === 'verstuurd' ? openBedrag(i) : 0; zet(i.id, i.sentAt || i.date, `Factuur ${i.number || '(concept)'}${bijw(i)}: ${eur(totals(i).total)} incl. btw; ${i.status !== 'verstuurd' ? 'concept, nog niet verstuurd' : i.credit ? 'creditfactuur' : o <= 0.005 ? 'betaald' : `${eur(o)} nog open, vervalt ${voluit(i.due)}${i.due < t ? ' (te laat)' : ''}`}.`, { type: 'invoice', id: i.id, to: 'facturen/' + i.id, label: `Factuur ${i.number || 'concept'}` }, 2); },
    order: (o) => zet(o.id, o.date || o.ca, `Bestelling ${o.number || ''}${bijw(o)} van ${voluit(o.date || o.ca)}: ${(o.lines || []).slice(0, 4).map((l) => `${l.qty} × ${kort(l.name, 60)}`).join(', ')}; status ${o.status}${o.expected ? `, verwacht ${voluit(o.expected)}` : ''}${o.pay === 'betaald' ? ', betaald' : ''}.`, { type: 'order', id: o.id, to: 'bestellingen/' + o.id, label: `Bestelling ${o.number || ''}` }, 2),
    deal: (d) => zet(d.id, d.stageSince || d.ca, `Kans "${kort(d.title, 120)}"${bijw(d)}: fase ${FASE[d.stage] || d.stage}${d.value ? `, waarde ${eur(d.value)}` : ''}${naam(d.owner) ? `, opgepakt door ${naam(d.owner)}` : ''}${d.lostReason ? `, reden: ${d.lostReason}` : ''}.${d.notes ? ` Notitie: "${kort(d.notes, 300)}"` : ''}`, { type: 'deal', id: d.id, to: 'kansen/' + d.id, label: 'Kans' }),
    lead: (l) => zet(l.id, l.at, `${voluit(l.at)}: ${l.kind === 'afgebroken' ? 'bestelling op de website niet afgemaakt' : `aanvraag ${l.nr || ''} via de website`}${l.company || l.name ? ` van ${[l.name, l.company].filter(Boolean).join(', ')}` : ''}: "${kort([l.productName, l.message].filter(Boolean).join(' - '), 420)}". Status: ${l.status}.`, { type: 'lead', id: l.id, to: 'aanvragen/' + l.id, label: `Aanvraag ${l.nr || ''}` }),
    event: (e) => zet(e.id, e.date, `Afspraak op ${voluit(e.date)}${e.time ? ` om ${e.time}` : ''}${naam(e.owner) ? ` van ${naam(e.owner)}` : ''}: "${kort(e.title, 140)}"${bijw(e)}${e.place ? `, ${e.place}` : ''}.`, { type: 'event', id: e.id, to: 'agenda/' + e.id, label: `Afspraak ${kortDag(e.date)}` }),
    note: (n) => zet(n.id, n.ua, `Notitie${naam(n.owner) ? ` van ${naam(n.owner)}` : ''}: "${kort([n.title, n.body].filter(Boolean).join(': '), 500)}"`, { type: 'note', id: n.id, to: 'notities/' + n.id, label: 'Notitie' }),
    vraag: (q) => q.reply && zet(q.id, q.replyAt, `${voluit(q.replyAt)}: ${naam(q.replyBy) || 'iemand'} antwoordde op de vraag "${kort(q.text, 200)}": "${kort(q.reply, 420)}"`, { type: 'vraag', id: q.id, to: q.companyId ? 'relaties/' + q.companyId : 'chat', label: `Antwoord van ${naam(q.replyBy)}` }, 2)
  };
  const kolom = 'id, type, data, created_at, created_by, updated_at, updated_by';
  /** Wat een ander voor een klant heeft afgerond, mag een medewerker in de chat wel horen. */
  const klaar = (n) => (alles ? '0' : `(type = 'task' AND json_extract(data, '$.done') = 1 AND COALESCE(json_extract(data, '$.companyId'), '') <> '')`) + (alles || !Object.values(deel).some(Boolean) ? '' : ` OR (type = 'task' AND json_extract(data, '$.owner') IN (${Object.entries(deel).filter(([, x]) => x).map(([id]) => `'${id.replace(/[^\w-]/g, '')}'`).join(',') || "''"}) AND COALESCE(json_extract(data, '$.companyId'), '') <> '')`);

  // 2. Klanten uit de vraag: alles wat er over hen in staat.
  for (const id of co) {
    const b = lees((await db.prepare(`SELECT ${kolom} FROM records WHERE id = ?1`).bind(id).all()).results)[0]; if (!b) continue; const rij = lees((await db.prepare(`SELECT ${kolom} FROM records WHERE deleted = 0 AND json_extract(data, '$.companyId') = ?1 AND type IN ('contact', 'deal', 'quote', 'invoice', 'order', 'lead', 'task', 'event', 'activity', 'note', 'vraag') AND (${mag(2)} OR ${klaar()}) ORDER BY rev DESC LIMIT ${Math.max(90, max)}`).bind(id, ...arg).all()).results); const ps = rij.filter((r) => r.type === 'contact');
    zet(b.id, '', `${b.name} is een ${KIND[b.kind] || 'relatie'}${b.city ? ` in ${b.city}` : ''}${b.country && b.country !== 'Nederland' ? ` (${b.country})` : ''}${ps.length ? `. Contact: ${ps.slice(0, 4).map((x) => [x.name, x.role].filter(Boolean).join(', ')).join('; ')}` : ''}${naam(b.owner) ? `. ${naam(b.owner)} houdt contact` : ''}.${b.notes ? ` Notitie: "${kort(b.notes, 900)}"` : ''}`, { type: 'company', id: b.id, to: 'relaties/' + b.id, label: b.name }, 3);
    for (const r of rij.filter((x) => x.type !== 'contact')) maak[r.type]?.(r);
  }
  // 3. Een periode: wat is er toen gebeurd en door wie?
  if (p) {
    const a = lees((await db.prepare(`SELECT ${kolom} FROM records WHERE deleted = 0 AND type = 'activity' AND SUBSTR(json_extract(data, '$.at'), 1, 10) BETWEEN ?1 AND ?2 AND ${mag(3)} ORDER BY json_extract(data, '$.at') DESC LIMIT ${Math.max(60, max)}`).bind(addDays(p.van, -1), addDays(p.tot, 1), ...arg).all()).results).filter((x) => nlDag(x.at) >= p.van && nlDag(x.at) <= p.tot && (!co.length || co.includes(x.companyId))); for (const x of a) if (!wie || (x.by || x.cb) === wie || !naam(x.by || x.cb)) maak.activity(x);
    for (const r of await logboek(db, user, { van: p.van, tot: p.tot, wie, naam, bedrijf })) if (!co.length || co.includes(r.co)) zet('log' + r.id + r.wat, r.at, r.tekst, r.src);
  }
  // 4. Geen klant genoemd: zoek op woorden, en op het soort dat genoemd wordt.
  if (!co.length) {
    const soort = SOORT.filter(([r]) => r.test(v)).map(([, x]) => x); const woord = [...new Set(plat(vraag).split(' ').filter((x) => x.length > 2 && !STOP.has(x) && !team.some((n) => plat(n) === x)).map(stam))];
    const rij = lees((await db.prepare(`SELECT ${kolom} FROM records WHERE deleted = 0 AND type IN ('task', 'activity', 'deal', 'quote', 'invoice', 'order', 'lead', 'event', 'note', 'vraag') AND (${mag(1)} OR ${klaar()}) ORDER BY rev DESC LIMIT 300`).bind(...arg).all()).results);
    const score = (r) => { const tekst = ' ' + vlak(plat([r.title, r.text, r.notes, r.body, r.number, r.nr, r.message, r.reply, bedrijf(r.companyId)].filter(Boolean).join(' ').slice(0, 1200))); return woord.reduce((n, w) => n + (tekst.includes(' ' + w) || tekst.includes(' ge' + w) ? 1 : 0), 0); };
    const vanWie = (r) => !wie || r.type !== 'task' || r.owner === wie || !r.owner; const raak = rij.map((r) => [score(r), r]).filter(([n, r]) => n > 0 && vanWie(r)).sort((a, b) => b[0] - a[0]).slice(0, 14); for (const [, r] of raak) maak[r.type](r);
    const open = { task: (r) => !r.done, quote: (r) => ['verstuurd', 'concept'].includes(r.status), invoice: (r) => r.status === 'verstuurd' && openBedrag(r) > 0, order: (r) => !['afgerond', 'geannuleerd'].includes(r.status), deal: (r) => !['gewonnen', 'verloren'].includes(r.stage), lead: () => true, event: (r) => r.date >= t };
    for (const s of soort) for (const r of rij.filter((x) => x.type === s && open[s](x) && vanWie(x)).slice(0, per)) maak[s](r);
    if (wie && !p) { for (const r of rij.filter((x) => x.type === 'task' && x.owner === wie && (!x.done || (x.doneAt || '') > addDays(t, -21))).slice(0, 20)) maak.task(r); if (raak.length < 6) for (const r of await logboek(db, user, { van: addDays(t, -14), tot: t, wie, naam, bedrijf })) zet('log' + r.id + r.wat, r.at, r.tekst, r.src); }
    if (F.length < 4) for (const r of rij.filter((x) => x.type === 'activity').sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, 10)) maak.activity(r);
  }
  // 5. Belangrijkste eerst inkorten, daarna op tijd zetten en nummeren.
  const l = F.map((f, i) => ({ ...f, i })).sort((a, b) => b.w - a.w || (a.at < b.at ? 1 : a.at > b.at ? -1 : a.i - b.i)).filter((f) => (ruimte -= f.tekst.length) > 0).slice(0, max).sort((a, b) => (a.w === 3 ? 0 : 1) - (b.w === 3 ? 0 : 1) || (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
  return { feiten: l.map((f, i) => ({ n: i + 1, tekst: f.tekst, src: f.src })), co, bedrijven: co.map(bedrijf), wie, wieNaam: naam(wie), periode: p, vandaag: t, dicht: !alles && !!over && !deel[over] };
}
const kortDag = (iso) => { const d = nlDag(iso); return d ? `${+d.slice(8, 10)} ${MND[+d.slice(5, 7) - 1].slice(0, 3)}` : ''; };

/** Wie heeft wat gedaan? Uit het logboek van wijzigingen, in gewone zinnen. */
export async function logboek(db, user, { van, tot, wie, naam, bedrijf }) {
  const alles = seesAll(user); const { results } = await db.prepare(`SELECT c.seq, c.record_id, c.patch, c.deleted, c.by_user, c.at, r.type, r.data, r.created_at FROM changes c JOIN (SELECT id, type, data, created_at FROM records WHERE deleted = 0 AND (${alles ? '1' : `NOT ${hiddenSql(3)} OR (type = 'task' AND json_extract(data, '$.done') = 1 AND COALESCE(json_extract(data, '$.companyId'), '') <> '')`})) r ON r.id = c.record_id WHERE c.at BETWEEN ?1 AND ?2 ORDER BY c.seq DESC LIMIT 300`).bind(addDays(van, -1) + 'T20:00:00Z', addDays(tot, 1) + 'T04:00:00Z', ...(alles ? [] : [user.id])).all(); const uit = [], had = new Set();
  for (const c of results) {
    if (wie ? c.by_user !== wie : !naam(c.by_user)) continue; const d = nlDag(c.at); if (d < van || d > tot) continue; const p = JSON.parse(c.patch), r = JSON.parse(c.data), nieuw = c.at === c.created_at, w = naam(c.by_user), co = r.companyId || (c.type === 'company' ? c.record_id : null), b = co && c.type !== 'company' && bedrijf(co) ? ` bij ${bedrijf(co)}` : ''; let wat = '', zin = '', to = '';
    if (c.type === 'task') { if (p.done === true && r.done) { wat = 'klaar'; zin = `heeft de taak "${kort(r.title, 140)}"${b} afgerond`; } else if (nieuw && (alles || !r.owner || r.owner === user.id || c.by_user === user.id)) { wat = 'nieuw'; zin = `heeft de taak "${kort(r.title, 140)}"${b} gemaakt${r.owner && r.owner !== c.by_user ? ` voor ${naam(r.owner)}` : ''}`; } to = alles || !r.owner || r.owner === user.id ? 'taken/' + c.record_id : co ? 'relaties/' + co : ''; }
    else if (c.type === 'quote') { if (p.status && p.status !== 'concept') { wat = p.status; zin = `heeft offerte ${r.number || ''}${b} op "${p.status}" gezet`; } else if (nieuw) { wat = 'nieuw'; zin = `is begonnen aan een offerte${b}`; } to = 'offertes/' + c.record_id; }
    else if (c.type === 'invoice') { if (p.status === 'verstuurd') { wat = 'uit'; zin = `heeft factuur ${r.number || ''}${b} verstuurd`; } else if (p.payments?.length) { wat = 'geld'; zin = `heeft een betaling op factuur ${r.number || ''}${b} geboekt`; } to = 'facturen/' + c.record_id; }
    else if (c.type === 'order') { if (p.status) { wat = p.status; zin = `heeft bestelling ${r.number || ''}${b} op "${p.status}" gezet`; } to = 'bestellingen/' + c.record_id; }
    else if (c.type === 'deal') { if (nieuw) { wat = 'nieuw'; zin = `heeft de kans "${kort(r.title, 100)}"${b} toegevoegd`; } else if (p.stage) { wat = p.stage; zin = `heeft de kans "${kort(r.title, 100)}"${b} op "${FASE[p.stage] || p.stage}" gezet`; } to = 'kansen/' + c.record_id; }
    else if (c.type === 'company' || c.type === 'contact') { const veld = Object.keys(p).filter((k) => ['name', 'phone', 'email', 'notes', 'street', 'city', 'website', 'kind', 'role'].includes(k)); if (nieuw) { wat = 'nieuw'; zin = `heeft ${r.name}${b} toegevoegd aan de relaties`; } else if (veld.length) { wat = 'gegevens'; zin = `heeft gegevens van ${r.name} bijgewerkt`; } to = (c.type === 'company' ? 'relaties/' : 'personen/') + c.record_id; }
    else if (c.type === 'event' && nieuw) { wat = 'nieuw'; zin = `heeft de afspraak "${kort(r.title, 100)}"${b} gepland op ${voluit(r.date)}`; to = 'agenda/' + c.record_id; }
    else if (c.type === 'lead' && p.status) { wat = p.status; zin = `heeft de aanvraag van ${r.company || r.name} op "${p.status}" gezet`; to = 'aanvragen/' + c.record_id; }
    if (!wat || had.has(c.record_id + wat)) continue; had.add(c.record_id + wat); uit.push({ id: c.record_id, wat, at: c.at, co, tekst: `${voluit(c.at)}: ${w} ${zin}.`, src: { type: c.type, id: c.record_id, to, label: { task: 'Taak', quote: 'Offerte', invoice: 'Factuur', order: 'Bestelling', deal: 'Kans', company: 'Relatie', contact: 'Persoon', event: 'Afspraak', lead: 'Aanvraag' }[c.type] + ' ' + kortDag(c.at) } });
    if (uit.length >= 40) break;
  } return uit;
}
