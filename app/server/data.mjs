// Lezen en schrijven van records. Elke wijziging is een 'patch' (alleen de gewijzigde velden), zodat twee mensen tegelijk
// aan dezelfde klant kunnen werken: per veld wint de laatste. Dezelfde wijziging twee keer sturen heeft geen effect.
import { now, uid, Fail } from './util.mjs';

export const TYPES = ['company', 'contact', 'deal', 'quote', 'invoice', 'order', 'task', 'event', 'activity', 'note', 'product', 'expense', 'time', 'trip', 'goal', 'template', 'file', 'lead', 'settings'];
const MAX_PATCH = 900_000;

/** ops = [{ op, id, type, patch, deleted }]; geeft niets terug, gooit een fout bij ongeldige invoer. */
export async function applyOps(db, ops, by) {
  const stmts = []; const at = now();
  for (const o of ops) {
    if (!TYPES.includes(o.type) || !/^[\w.-]{1,64}$/.test(o.id || '') || !/^[\w.-]{6,80}$/.test(o.op || '')) throw new Fail(400, 'Ongeldige wijziging.');
    const patch = JSON.stringify(o.patch && typeof o.patch === 'object' && !Array.isArray(o.patch) ? o.patch : {}); if (patch.length > MAX_PATCH) throw new Fail(413, 'Deze wijziging is te groot.');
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
export async function pull(db, since, limit = 1500) {
  const { results } = await db.prepare('SELECT id, type, data, rev, created_at, created_by, updated_at, updated_by, deleted FROM records WHERE rev > ?1 ORDER BY rev LIMIT ?2').bind(since, limit).all();
  const rev = results.length ? results[results.length - 1].rev : since;
  const list = results.map((r) => `{"id":${JSON.stringify(r.id)},"type":"${r.type}","rev":${r.rev},"ca":"${r.created_at}","cb":${JSON.stringify(r.created_by)},"ua":"${r.updated_at}","ub":${JSON.stringify(r.updated_by)},"x":${r.deleted},"d":${r.deleted ? '{}' : r.data}}`).join(',');
  return { rev, more: results.length === limit, list };
}
export const get = async (db, id) => { const r = await db.prepare('SELECT * FROM records WHERE id = ?1 AND deleted = 0').bind(id).first(); return r ? { ...JSON.parse(r.data), id: r.id, type: r.type } : null; };
export const list = async (db, type) => (await db.prepare('SELECT id, type, data FROM records WHERE type = ?1 AND deleted = 0 ORDER BY rev').bind(type).all()).results.map((r) => ({ ...JSON.parse(r.data), id: r.id, type: r.type }));
export const put = (db, type, id, patch, by) => applyOps(db, [{ op: uid() + 's', id, type, patch }], by);
export const meta = { get: async (db, k) => (await db.prepare('SELECT value FROM meta WHERE key = ?1').bind(k).first())?.value ?? null, set: (db, k, v) => db.prepare('INSERT INTO meta (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(k, String(v)).run() };
