// Alle gegevens staan op het apparaat zelf (IndexedDB) en dus altijd meteen klaar, ook zonder internet.
// Wijzigingen gaan in een wachtrij naar de server en komen binnen enkele seconden op je andere apparaten.
import { id as newId } from './util.js';

const recs = new Map(); let out = []; let rev = 0; let epoch; let idb = null; let version = 0; const cache = {}; const subs = new Set();
export const app = { user: null, users: [], online: navigator.onLine, busy: false, error: '', synced: null, ready: false, catalog: { products: [] } };
export const onChange = (f) => { subs.add(f); return () => subs.delete(f); };
let queued = false; export const bump = (type) => { version++; if (type) delete cache[type]; else for (const k in cache) delete cache[k]; if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; subs.forEach((f) => f(version)); }); } };

/* ---------- opslag op het apparaat ---------- */
const open = () => new Promise((ok, no) => { const r = indexedDB.open('enviroflow', 1); r.onupgradeneeded = () => { r.result.createObjectStore('rec', { keyPath: 'id' }); r.result.createObjectStore('out', { keyPath: 'op' }); r.result.createObjectStore('kv'); }; r.onsuccess = () => { const d = r.result; d.onversionchange = () => d.close(); ok(d); }; r.onerror = () => no(r.error); });
const once = (stores, mode, f) => new Promise((ok, no) => { const t = idb.transaction(stores, mode); const v = f(t); t.oncomplete = () => ok(v instanceof IDBRequest ? v.result : v); t.onerror = () => no(t.error); t.onabort = () => no(t.error); });
// Een iPhone verbreekt de opslag soms als de app lang op de achtergrond stond: dan opnieuw openen en nog één keer proberen.
const tx = async (stores, mode, f) => { if (!idb) return undefined; try { return await once(stores, mode, f); } catch (e) { try { idb = await open(); return await once(stores, mode, f); } catch { console.warn('opslag', e); return undefined; } } };
export const kv = { get: (k) => tx(['kv'], 'readonly', (t) => t.objectStore('kv').get(k)), set: (k, v) => tx(['kv'], 'readwrite', (t) => { t.objectStore('kv').put(v, k); }) };
export async function load() {
  try { idb = await open(); } catch { idb = null; } if (idb) { const [r, o, m] = await Promise.all([tx(['rec'], 'readonly', (t) => t.objectStore('rec').getAll()), tx(['out'], 'readonly', (t) => t.objectStore('out').getAll()), Promise.all(['rev', 'user', 'users', 'catalog', 'epoch'].map((k) => kv.get(k)))]); for (const x of r || []) recs.set(x.id, x); out = (o || []).sort((a, b) => (a.n || 0) - (b.n || 0)); rev = m[0] || 0; app.user = m[1] || null; app.users = m[2] || []; app.catalog = m[3] || app.catalog; epoch = m[4]; }
  navigator.storage?.persist?.().catch(() => {}); app.ready = true; bump();
}
export async function wipe() { recs.clear(); out = []; rev = 0; epoch = undefined; app.user = null; app.users = []; await tx(['rec', 'out', 'kv'], 'readwrite', (t) => { for (const s of ['rec', 'out', 'kv']) t.objectStore(s).clear(); }); bump(); }

/* ---------- lezen ---------- */
const flat = (r) => (r._f && r._f._d === r.d ? r._f : (r._f = Object.defineProperties({ ...r.d, id: r.id, type: r.type, createdAt: r.ca, createdBy: r.cb, updatedAt: r.ua, updatedBy: r.ub }, { _d: { value: r.d } })));
export const all = (type) => (cache[type] ||= [...recs.values()].filter((r) => r.type === type && !r.x).map(flat));
export const get = (id) => { const r = id && recs.get(id); return r && !r.x ? flat(r) : null; };
export const trash = () => [...recs.values()].filter((r) => r.x).map((r) => ({ ...flat(r), at: r.ua })); export const count = () => recs.size;
/** De eigenaar ziet alles; een medewerker alleen zijn eigen taken, afspraken, notities en uren (de server stuurt de rest niet eens). */
export const seesAll = () => app.user?.role === 'eigenaar'; export const others = () => app.users.filter((u) => u.id !== app.user?.id);
/** Van mij: staat op mijn naam, of op niemand en ik ben de eigenaar. */
export const isMine = (x) => (x.owner ? x.owner === app.user?.id : true);
export const userName = (id) => app.users.find((u) => u.id === id)?.name?.split(' ')[0] || { website: 'Website', klant: 'De klant', claude: 'Claude', mailbox: 'Mailbox', ontvangen: 'Ontvangen' }[id] || '';
export const settings = () => { const d = get('instellingen') || {}; return { stages: DEFAULT_STAGES, quoteDays: 30, payDays: 14, kmRate: 0.23, rotDays: 14, ...d }; };
export const DEFAULT_STAGES = [{ id: 'nieuw', name: 'Nieuw', prob: 10 }, { id: 'contact', name: 'Contact gehad', prob: 25 }, { id: 'offerte', name: 'Offerte', prob: 50 }, { id: 'onderhandeling', name: 'Onderhandeling', prob: 75 }, { id: 'gewonnen', name: 'Gewonnen', prob: 100 }, { id: 'verloren', name: 'Verloren', prob: 0 }];

/* ---------- schrijven ---------- */
const merge = (a, p) => { const o = { ...a }; for (const [k, v] of Object.entries(p)) { if (v === null) delete o[k]; else if (v && typeof v === 'object' && !Array.isArray(v)) o[k] = merge(o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) ? o[k] : {}, v); else o[k] = v; } return o; };
let n = Date.now();
function op(type, id, patch, deleted) {
  const at = new Date().toISOString(); const clean = {}; for (const [k, v] of Object.entries(patch || {})) if (!['id', 'type', 'createdAt', 'createdBy', 'updatedAt', 'updatedBy'].includes(k)) clean[k] = v === undefined ? null : v;
  const old = recs.get(id); const r = { id, type, rev: old?.rev || 0, ca: old?.ca || at, cb: old?.cb || app.user?.id, ua: at, ub: app.user?.id, x: deleted === undefined ? old?.x || 0 : deleted ? 1 : 0, d: merge(old?.d || {}, clean) }; recs.set(id, r);
  const o = { op: newId() + '-' + Math.random().toString(36).slice(2, 8), n: ++n, id, type, patch: clean, at, ...(deleted === undefined ? {} : { deleted }) }; out.push(o); const { _f, ...save } = r; tx(['rec', 'out'], 'readwrite', (t) => { t.objectStore('rec').put(save); t.objectStore('out').put(o); }); bump(type); soon();
}
export const save = (rec, patch) => { op(rec.type, rec.id, patch); return get(rec.id); };
export const add = (type, data, id = newId()) => { op(type, id, data); return get(id); };
export const remove = (rec) => op(rec.type, rec.id, {}, true); export const restore = (id) => { const r = recs.get(id); if (r) op(r.type, id, {}, false); };
export const setSettings = (patch) => op('settings', 'instellingen', patch); export const pending = () => out.length;

/* ---------- server ---------- */
export class ApiError extends Error { constructor(m, s) { super(m); this.status = s; } }
export async function api(path, body, { raw, type, headers = {}, wait = 60 } = {}) {
  // Met slecht bereik blijft een verzoek soms eindeloos hangen; daarna gewoon opnieuw proberen.
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), wait * 1000);
  try {
    let r; try { r = await fetch('/api/' + path, { signal: stop.signal, ...(body === undefined ? { headers: { 'x-ef': '1' } } : { method: 'POST', headers: { 'x-ef': '1', 'Content-Type': type || 'application/json', ...headers }, body: raw ? body : JSON.stringify(body) }) }); } catch { throw new ApiError('Geen internet. Probeer het zo nog eens.', 0); }
    const j = (r.headers.get('content-type') || '').includes('json') ? await r.json().catch(() => { if (stop.signal.aborted) throw new ApiError('Geen internet. Probeer het zo nog eens.', 0); return {}; }) : {}; if (!r.ok) throw Object.assign(new ApiError(j.error || `De server antwoordt niet goed (${r.status}).`, r.status), { bad: j.bad, gone: j.gone }); return j;
  } finally { clearTimeout(t); }
}
let timer, running = false, again = false; const soon = () => { clearTimeout(timer); timer = setTimeout(sync, 250); };
export async function sync() {
  if (!app.user) return; if (running) { again = true; return; } running = true; clearTimeout(timer); let more = true;
  try {
    while (more) {
      const ops = out.slice(0, 80); const r = await api('sync', { since: rev, epoch, ops: ops.map(({ n: _, ...o }) => o) }, { wait: 25 }); if (ops.length) { const done = new Set(ops.map((o) => o.op)); out = out.filter((o) => !done.has(o.op)); await tx(['out'], 'readwrite', (t) => { for (const k of done) t.objectStore('out').delete(k); }); }
      if (r.records.length) { const put = [], gone = []; const types = new Set(); for (const x of r.records) { types.add(x.type); if (x.x === 2) { recs.delete(x.id); gone.push(x.id); continue; } let y = x; for (const o of out) if (o.id === x.id) y = { ...y, d: merge(y.d, o.patch), x: o.deleted === undefined ? y.x : +o.deleted }; recs.set(x.id, y); put.push(y); } await tx(['rec'], 'readwrite', (t) => { for (const x of put) t.objectStore('rec').put(x); for (const id of gone) t.objectStore('rec').delete(id); }); types.forEach((t) => bump(t)); }
      if (r.rev !== rev) { rev = r.rev; await kv.set('rev', rev); } if (r.epoch !== epoch) { const first = epoch === undefined; epoch = r.epoch; await kv.set('epoch', epoch); if (!first) hello().catch(() => {}); } more = r.more || out.length > 0; app.online = true; app.error = ''; app.synced = Date.now();
    }
  } catch (e) {
    if (e.gone) await wipe(); else if (e.status === 401) { app.user = null; app.error = ''; bump(); } else if (e.status === 0) app.online = false; else if (e.status === 400 || e.status === 413) { const i = Math.max(0, out.findIndex((o) => o.op === e.bad)); const [bad] = out.splice(i, 1); if (bad) await tx(['out'], 'readwrite', (t) => { t.objectStore('out').delete(bad.op); }); app.error = e.message; again = out.length > 0; } else app.error = e.message;
  }
  running = false; bump('-'); if (again) { again = false; return sync(); } plan();
}
const plan = () => { clearTimeout(timer); if (document.hidden) return; const idle = Date.now() - touched > 180e3; timer = setTimeout(sync, app.online ? (idle ? 40000 : 6000) : 12000); }; let touched = Date.now(); for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { const was = Date.now() - touched > 180e3; touched = Date.now(); if (was) sync(); }, { passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { touched = Date.now(); if (app.user && Date.now() - greeted > 600e3) hello().catch(() => sync()); else sync(); } }); addEventListener('online', () => sync()); addEventListener('offline', () => { app.online = false; bump('-'); });
let greeted = 0;
export async function hello() {
  let s; try { s = await api('auth/state', undefined, { wait: 25 }); } catch (e) { if (!e.gone) throw e; await wipe(); s = await api('auth/state', undefined, { wait: 25 }); } greeted = Date.now(); if (s.user) { if (app.user && app.user.id !== s.user.id) await wipe(); app.user = s.user; app.users = s.users; kv.set('user', s.user); kv.set('users', s.users); bump(); sync(); api('catalog').then((c) => { app.catalog = c; kv.set('catalog', c); bump(); }).catch(() => {}); } else { app.user = null; bump(); } return s;
}
/** Bestand bewaren; foto's worden eerst verkleind zodat ze snel laden. */
export async function upload(file) {
  let blob = file, name = file.name || 'foto.jpg'; if (/^image\/(jpeg|png|webp|heic|heif)/.test(file.type) && file.size > 350e3) { try { const bm = await createImageBitmap(file); const k = Math.min(1, 1800 / Math.max(bm.width, bm.height)); const c = document.createElement('canvas'); c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k); c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height); blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', .82)); name = name.replace(/\.\w+$/, '') + '.jpg'; } catch { /* dan het origineel */ } }
  const r = await api('file', blob, { raw: true, type: blob.type || 'application/octet-stream', headers: { 'x-name': encodeURIComponent(name) } }); return { key: r.key, name, size: r.size, mime: r.type };
}
