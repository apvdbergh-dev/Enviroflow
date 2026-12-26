// Pushmeldingen (Web Push met VAPID). Het bericht zelf bevat geen gegevens; de app haalt de tekst op na het tikje.
import { b64u, unb64u, enc, now } from './util.mjs';
import { meta } from './data.mjs';

export async function vapid(db) {
  const saved = await meta.get(db, 'vapid'); if (saved) return JSON.parse(saved);
  const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']); const v = { pub: b64u(await crypto.subtle.exportKey('raw', k.publicKey)), jwk: await crypto.subtle.exportKey('jwk', k.privateKey) };
  await meta.set(db, 'vapid', JSON.stringify(v)); return v;
}
/** Naar één persoon (userId), naar iedereen, of naar degene van wie iets is plus de eigenaar (of). */
export async function notify(env, msg, { userId, of } = {}) {
  const db = env.DB; const boss = of ? (await db.prepare("SELECT id FROM users WHERE role = 'eigenaar' AND disabled = 0").all()).results.map((u) => u.id) : [];
  const subs = (await db.prepare('SELECT endpoint, user_id FROM push').all()).results.filter((s) => (userId ? s.user_id === userId : of ? s.user_id === of || boss.includes(s.user_id) : true)); if (!subs.length) return 0;
  // De tekst staat per persoon klaar; de app haalt hem na het tikje op. Zo komt een bericht nooit bij de verkeerde terecht.
  for (const u of new Set(subs.map((s) => s.user_id))) await meta.set(db, 'push:last:' + u, JSON.stringify({ ...msg, at: now() }));
  const v = await vapid(db); const key = await crypto.subtle.importKey('jwk', v.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']); let ok = 0; const jwt = {};
  await Promise.all(subs.slice(0, 20).map(async (s) => {
    try {
      const aud = new URL(s.endpoint).origin; if (!jwt[aud]) { const h = b64u(enc.encode('{"typ":"JWT","alg":"ES256"}')), p = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 43200, sub: 'mailto:info@enviroflow.nl' }))); jwt[aud] = `${h}.${p}.${b64u(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(`${h}.${p}`)))}`; }
      const r = await fetch(s.endpoint, { method: 'POST', headers: { TTL: '86400', Urgency: 'high', Authorization: `vapid t=${jwt[aud]}, k=${v.pub}` } }); if (r.status === 404 || r.status === 410) await db.prepare('DELETE FROM push WHERE endpoint = ?1').bind(s.endpoint).run(); else if (r.ok) ok++;
    } catch { /* volgende */ }
  })); return ok;
}
const SOORT = { task: ['Nieuwe taak', 'taken/'], event: ['Nieuwe afspraak', 'agenda/'], lead: ['Aanvraag voor jou', 'aanvragen/'] };
/** Krijgt iemand een taak, afspraak of aanvraag van een ander, dan hoort die dat meteen op zijn telefoon. */
export async function tellOwners(env, given, from) {
  const van = from ? ' van ' + from : ''; for (const [id, l] of Object.entries(given)) { const [x] = l; await notify(env, l.length === 1 ? { title: SOORT[x.type][0] + van, body: x.title, url: '/#/' + SOORT[x.type][1] + x.id } : { title: `${l.length} ${l.every((y) => y.type === 'task') ? 'nieuwe taken' : 'nieuwe dingen'}${van}`, body: l.slice(0, 3).map((y) => y.title).join(' · '), url: '/#/taken' }, { userId: id }); }
}
export const isPushHost = (u) => { try { const h = new URL(u); return h.protocol === 'https:' && /(^|\.)(push\.apple\.com|googleapis\.com|mozilla\.com|windows\.com)$/.test(h.hostname); } catch { return false; } };
export { unb64u };
