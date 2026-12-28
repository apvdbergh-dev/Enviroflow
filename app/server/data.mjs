// Lezen en schrijven van records. Elke wijziging is een 'patch' (alleen de gewijzigde velden), zodat twee mensen tegelijk
// aan dezelfde klant kunnen werken: per veld wint de laatste. Dezelfde wijziging twee keer sturen heeft geen effect.
import { now, uid, Fail } from './util.mjs';
import { whoIs as find } from '../public/js/wie.js';

export const TYPES = ['company', 'contact', 'deal', 'quote', 'invoice', 'order', 'task', 'event', 'activity', 'note', 'product', 'expense', 'time', 'trip', 'goal', 'template', 'file', 'lead', 'settings', 'vraag'];
const MAX_PATCH = 900_000;

/* ---------- wie mag wat zien ----------
   De eigenaar (Pieter) ziet alles. Een medewerker krijgt taken, afspraken, notities, uren en ritten van een ander nooit te zien:
   ze worden niet naar zijn apparaat gestuurd en ook niet aan zijn koppelingen (Claude, ChatGPT) of agenda gegeven. Staat er niemand bij, dan is het voor iedereen.
   Een vraag in de chat ziet alleen wie hem stelde, en wie hem kreeg doorgestuurd. */
export const seesAll = (user) => !user || user.role === 'eigenaar';
/** SQL-voorwaarde 'dit is van iemand anders', met het gebruikers-id in parameter ?n. */
export const hiddenSql = (n) => `(CASE WHEN type IN ('task', 'event', 'note', 'activity') THEN COALESCE(json_extract(data, '$.owner'), '') NOT IN ('', ?${n}) WHEN type IN ('time', 'trip') THEN COALESCE(json_extract(data, '$.by'), created_by, '') <> ?${n} WHEN type = 'settings' AND id LIKE 'timer-%' THEN id <> 'timer-' || ?${n} WHEN type = 'vraag' THEN NOT (COALESCE(json_extract(data, '$.owner'), '') = ?${n} OR (COALESCE(json_extract(data, '$.to'), '') = ?${n} AND COALESCE(json_extract(data, '$.state'), '') IN ('open', 'beantwoord'))) ELSE 0 END)`;
/** Wijzigingen van een medewerker op iets wat niet van hem is, gaan niet door. Een taak die hij zelf voor een ander maakte, kan hij nog wel terugnemen. */
async function allowed(db, ops, user) {
  const no = new Set(ops.filter((o) => /^timer-/.test(o.id || '') && o.id !== 'timer-' + user.id).map((o) => o.id)); const ids = [...new Set(ops.map((o) => String(o.id)))];
  for (let i = 0; i < ids.length; i += 50) { const part = ids.slice(i, i + 50); const { results } = await db.prepare(`SELECT id FROM records WHERE id IN (${part.map((_, k) => '?' + (k + 2)).join(',')}) AND ${hiddenSql(1)} AND COALESCE(created_by, '') <> ?1`).bind(user.id, ...part).all(); results.forEach((r) => no.add(r.id)); }
  return ops.filter((o) => !no.has(o.id));
}

/** Wat in deze wijzigingen aan een ander wordt gegeven: { gebruikers-id: [{ type, id, title }] }. Vraag dit op vóór applyOps; een wijziging die twee keer binnenkomt telt één keer. */
export async function handedOver(db, ops, by) {
  const l = ops.filter((o) => ['task', 'event', 'lead'].includes(o.type) && !o.deleted && o.patch?.owner && o.patch.owner !== by && !o.patch.done && /^[\w.-]{6,80}$/.test(o.op || '')).slice(0, 80); if (!l.length) return {}; const q = (n) => Array.from({ length: n }, (_, i) => '?' + (i + 1)).join(',');
  const seen = new Set((await db.prepare(`SELECT op_id FROM changes WHERE op_id IN (${q(l.length)})`).bind(...l.map((o) => o.op)).all()).results.map((r) => r.op_id)); const old = Object.fromEntries((await db.prepare(`SELECT id, data FROM records WHERE id IN (${q(l.length)})`).bind(...l.map((o) => String(o.id))).all()).results.map((r) => [r.id, JSON.parse(r.data)])); const out = {};
  for (const o of l) { const was = old[o.id]; if (seen.has(o.op) || was?.owner === o.patch.owner || was?.done) continue; const x = { ...was, ...o.patch }; const title = x.title || x.company || x.name; if (title) (out[o.patch.owner] ||= []).push({ type: o.type, id: o.id, title: String(title).slice(0, 160) }); } return out;
}

/** Verandert het adres of de website van een bedrijf, dan zoekt de app de plek op de kaart opnieuw op (plek.mjs). */
const opnieuw = (p) => (['street', 'postcode', 'city', 'country'].some((k) => k in p) && !p.lat ? { ...p, lat: null, lng: null, geo: null, zocht: null, adresBron: p.adresBron || null } : ['website', 'email'].some((k) => k in p) ? { ...p, zocht: null } : p);
/** ops = [{ op, id, type, patch, deleted }]; geeft niets terug, gooit een fout bij ongeldige invoer. */
export async function applyOps(db, ops, by, user) {
  if (!seesAll(user)) ops = await allowed(db, ops, user);
  const stmts = []; const at = now();
  for (const o of ops) {
    if (!TYPES.includes(o.type) || !/^[\w.-]{1,64}$/.test(o.id || '') || !/^[\w.-]{6,80}$/.test(o.op || '')) throw new Fail(400, 'Ongeldige wijziging.', { bad: o.op });
    const p = o.patch && typeof o.patch === 'object' && !Array.isArray(o.patch) ? o.patch : {}; const patch = JSON.stringify(o.type === 'company' && by !== 'app' ? opnieuw(p) : p); if (patch.length > MAX_PATCH) throw new Fail(413, 'Deze wijziging is te groot.', { bad: o.op });
    const del = o.deleted === undefined ? null : o.deleted ? 1 : 0; const when = /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(o.at || '') && o.at < at ? o.at : at;
    stmts.push(db.prepare('INSERT OR IGNORE INTO changes (op_id, record_id, type, patch, deleted, by_user, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)').bind(o.op, o.id, o.type, patch, del, by, when));
    stmts.push(db.prepare(`INSERT INTO records (id, type, data, rev, created_at, created_by, updated_at, updated_by, deleted)
      SELECT ?1, ?2, json_patch('{}', ?3), c.seq, ?4, ?5, ?4, ?5, COALESCE(?6, 0) FROM changes c WHERE c.op_id = ?7
      ON CONFLICT(id) DO UPDATE SET data = json_patch(records.data, ?3), rev = excluded.rev, updated_at = excluded.updated_at, updated_by = excluded.updated_by, deleted = COALESCE(?6, records.deleted)
      WHERE excluded.rev > records.rev`).bind(o.id, o.type, patch, when, by, del, o.op));
  }
  for (let i = 0; i < stmts.length; i += 80) await db.batch(stmts.slice(i, i + 80));
}

/** Alles wat na 'since' is veranderd, als kant-en-klare JSON-tekst (scheelt rekentijd op het gratis pakket). */
export async function pull(db, since, limit = 1500, user) {
  // Wat een medewerker niet mag zien, komt binnen als 'x: 2' zonder inhoud: zijn apparaat gooit het dan weg (bijvoorbeeld als een taak naar een ander gaat).
  const all = seesAll(user); const { results } = await (all ? db.prepare('SELECT id, type, data, rev, created_at, created_by, updated_at, updated_by, deleted FROM records WHERE rev > ?1 ORDER BY rev LIMIT ?2').bind(since, limit) : db.prepare(`SELECT id, type, rev, updated_at, CASE WHEN h THEN '{}' ELSE data END AS data, CASE WHEN h THEN 2 ELSE deleted END AS deleted, CASE WHEN h THEN updated_at ELSE created_at END AS created_at, CASE WHEN h THEN NULL ELSE created_by END AS created_by, CASE WHEN h THEN NULL ELSE updated_by END AS updated_by FROM (SELECT *, ${hiddenSql(3)} AS h FROM records WHERE rev > ?1 ORDER BY rev LIMIT ?2)`).bind(since, limit, user.id)).all();
  const rev = results.length ? results[results.length - 1].rev : since;
  const list = results.map((r) => `{"id":${JSON.stringify(r.id)},"type":"${r.type}","rev":${r.rev},"ca":"${r.created_at}","cb":${JSON.stringify(r.created_by)},"ua":"${r.updated_at}","ub":${JSON.stringify(r.updated_by)},"x":${r.deleted},"d":${r.deleted ? '{}' : r.data}}`).join(',');
  return { rev, more: results.length === limit, list };
}
export const get = async (db, id, user) => { const r = await (seesAll(user) ? db.prepare('SELECT * FROM records WHERE id = ?1 AND deleted = 0').bind(id) : db.prepare(`SELECT * FROM records WHERE id = ?1 AND deleted = 0 AND NOT ${hiddenSql(2)}`).bind(id, user.id)).first(); return r ? { ...JSON.parse(r.data), id: r.id, type: r.type } : null; };
export const list = async (db, type, user) => (await (seesAll(user) ? db.prepare('SELECT id, type, data FROM records WHERE type = ?1 AND deleted = 0 ORDER BY rev').bind(type) : db.prepare(`SELECT id, type, data FROM records WHERE type = ?1 AND deleted = 0 AND NOT ${hiddenSql(2)} ORDER BY rev`).bind(type, user.id)).all()).results.map((r) => ({ ...JSON.parse(r.data), id: r.id, type: r.type }));
export const put = (db, type, id, patch, by) => applyOps(db, [{ op: uid() + 's', id, type, patch }], by);
export const meta = { get: async (db, k) => (await db.prepare('SELECT value FROM meta WHERE key = ?1').bind(k).first())?.value ?? null, set: (db, k, v) => db.prepare('INSERT INTO meta (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(k, String(v)).run() };

/* ---------- mensen ---------- */
/** De eigenaar van de app: daar komt terecht wat van niemand is. */
export const bossId = async (db) => (await db.prepare("SELECT id FROM users WHERE role = 'eigenaar' AND disabled = 0 AND pending = 0 ORDER BY created_at LIMIT 1").first())?.id || null;
export const people = async (db) => (await db.prepare('SELECT id, name, role, pending FROM users WHERE disabled = 0 ORDER BY created_at').all()).results;
/** Naam uit een chat naar het id van die persoon (null = iedereen). De regels staan in public/js/wie.js, want de app zelf gebruikt ze ook. */
export function whoIs(name, users, me) { try { return find(name, users, me); } catch (e) { throw new Fail(400, e.message); } }
