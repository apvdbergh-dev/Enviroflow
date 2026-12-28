// Inloggen. Het wachtwoord wordt op het apparaat zelf omgezet in een sleutel (PBKDF2, 600.000 rondes); de server ziet het wachtwoord nooit
// en bewaart alleen een hash van die sleutel. Daarna een sessie in een cookie die JavaScript niet kan lezen.
import { now, sha, rnd, uid, safeEq, clean, isEmail, Fail, json, enc, b64u, unb64u } from './util.mjs';

const DAYS = 180; const COLORS = ['#F0561D', '#2BA84A', '#1684D6', '#B98600'];
const later = (ms) => new Date(Date.now() + ms).toISOString();
const verifierOf = (salt, key) => sha(`ef1|${salt}|${key}`);
const pub = (u) => ({ id: u.id, name: u.name, email: u.pending ? '' : u.email, color: u.color, role: u.role, ...(u.pending ? { pending: true } : {}) });
const ROLE = (r) => (r === 'eigenaar' ? 'eigenaar' : 'medewerker');
const boss = (user) => { if (user.role !== 'eigenaar') throw new Fail(403, 'Dit kan alleen de eigenaar van de app.'); };
const cookie = (value, age, secure) => `ef_s=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure ? '; Secure' : ''}`;

export async function currentUser(db, request) {
  const raw = /(?:^|;\s*)ef_s=([\w-]+)/.exec(request.headers.get('cookie') || '')?.[1]; if (!raw) return null; const hash = await sha(raw);
  const s = await db.prepare('SELECT s.last_seen, s.expires_at, u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.hash = ?1').bind(hash).first();
  if (!s || s.expires_at < now()) return null;
  // Toegang ingetrokken: het apparaat wist dan ook zijn eigen kopie van de gegevens.
  if (s.disabled) throw new Fail(401, 'Je toegang tot de app is ingetrokken.', { gone: true });
  if (Date.now() - Date.parse(s.last_seen) > 6 * 3600e3) await db.prepare('UPDATE sessions SET last_seen = ?1, expires_at = ?2 WHERE hash = ?3').bind(now(), later(DAYS * 864e5), hash).run();
  return { ...pub(s), epoch: s.epoch || 0, session: hash };
}
async function startSession(db, user, request, extra = {}) {
  const raw = rnd(32); const t = now();
  await db.prepare('INSERT INTO sessions (hash, user_id, created_at, last_seen, expires_at, agent) VALUES (?1, ?2, ?3, ?3, ?4, ?5)').bind(await sha(raw), user.id, t, later(DAYS * 864e5), clean(request.headers.get('user-agent'), 200)).run();
  return json(200, { ok: true, user: pub(user), ...extra }, { 'Set-Cookie': cookie(raw, DAYS * 86400, new URL(request.url).protocol === 'https:') });
}
/** Maximaal 8 foute pogingen per kwartier, per e-mailadres én per internetadres. */
async function guard(db, keys) { for (const k of keys) { const r = await db.prepare('SELECT n, until FROM attempts WHERE key = ?1').bind(k).first(); if (r && r.until > now() && r.n >= 8) throw new Fail(429, 'Te vaak geprobeerd. Wacht een kwartier en probeer het opnieuw.'); } }
const miss = (db, keys) => db.batch(keys.map((k) => db.prepare('INSERT INTO attempts (key, n, until) VALUES (?1, 1, ?2) ON CONFLICT(key) DO UPDATE SET n = CASE WHEN attempts.until > ?3 THEN attempts.n + 1 ELSE 1 END, until = ?2').bind(k, later(15 * 60e3), now())));
const who = (request) => 'ip:' + (request.headers.get('cf-connecting-ip') || 'lokaal');
const checkKey = (b) => { if (!/^[\w-]{43}$/.test(b.key || '') || !/^[\w-]{16,64}$/.test(b.salt || '')) throw new Fail(400, 'Kies een wachtwoord van minstens 10 tekens.'); };

async function createUser(db, b, role = 'eigenaar') {
  const email = clean(b.email, 200).toLowerCase(), name = clean(b.name, 80); if (!name || !isEmail(email)) throw new Fail(400, 'Vul je naam en e-mailadres in.'); checkKey(b);
  const n = (await db.prepare('SELECT COUNT(*) AS n FROM users').first()).n;
  const u = { id: uid(), email, name, color: COLORS[n % COLORS.length], role };
  try { await db.prepare('INSERT INTO users (id, email, name, color, role, salt, verifier, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)').bind(u.id, email, name, u.color, u.role, b.salt, await verifierOf(b.salt, b.key), now()).run(); }
  catch { throw new Fail(409, 'Dit e-mailadres heeft al een account.'); }
  return u;
}
/** De uitgenodigde kiest zelf zijn e-mailadres en wachtwoord; zijn naam, rechten en taken staan al klaar. Dezelfde link dient om een vergeten wachtwoord opnieuw in te stellen. */
async function acceptInvite(db, t, b) {
  const u = t.data?.uid && (await db.prepare('SELECT * FROM users WHERE id = ?1 AND disabled = 0').bind(t.data.uid).first()); if (!u || (!u.pending && !t.data.reset)) throw new Fail(404, 'Deze uitnodiging is verlopen of al gebruikt.');
  const email = clean(b.email, 200).toLowerCase(), name = clean(b.name, 80) || u.name; if (!isEmail(email)) throw new Fail(400, 'Vul je e-mailadres in.'); checkKey(b);
  try { await db.prepare('UPDATE users SET email = ?1, name = ?2, salt = ?3, verifier = ?4, pending = 0 WHERE id = ?5').bind(email, name, b.salt, await verifierOf(b.salt, b.key), u.id).run(); } catch { throw new Fail(409, 'Dit e-mailadres heeft al een account.'); }
  if (!u.pending) await db.prepare('DELETE FROM sessions WHERE user_id = ?1').bind(u.id).run(); return { ...u, email, name, pending: 0 };
}
export const newToken = async (db, kind, { user, label = '', data = null, days = null } = {}) => { const raw = rnd(24); const id = uid(); await db.prepare('INSERT INTO tokens (hash, id, kind, user_id, label, data, created_at, expires_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)').bind(await sha(raw), id, kind, user || null, label, data ? JSON.stringify(data) : null, now(), days ? later(days * 864e5) : null).run(); return { raw, id }; };
export async function useToken(db, kind, raw) { if (!/^[\w-]{20,64}$/.test(raw || '')) return null; const hash = await sha(raw); const t = await db.prepare('SELECT * FROM tokens WHERE hash = ?1 AND kind = ?2').bind(hash, kind).first(); if (!t || (t.expires_at && t.expires_at < now())) return null; return { ...t, data: t.data ? JSON.parse(t.data) : null }; }

const rpOf = (request) => new URL(request.url).hostname;
/** Handtekening van een passkey (ECDSA in DER) omzetten naar het formaat van WebCrypto. */
function derToRaw(der) { let i = 2; if (der[1] & 0x80) i += der[1] & 0x7f; const out = new Uint8Array(64); for (let k = 0; k < 2; k++) { const len = der[i + 1]; let v = der.subarray(i + 2, i + 2 + len); while (v.length > 32) v = v.subarray(1); out.set(v, 32 * (k + 1) - v.length); i += 2 + len; } return out; }
async function challenge(db, kind, user) { return (await newToken(db, kind, { user, days: 5 / 1440 })).raw; }
async function clientData(db, b, type, kind, request) {
  const cd = JSON.parse(new TextDecoder().decode(unb64u(b.clientData))); if (cd.type !== type || cd.origin !== new URL(request.url).origin) throw new Fail(400, 'Deze sleutel hoort niet bij deze app.');
  const t = await useToken(db, kind, new TextDecoder().decode(unb64u(cd.challenge))); if (!t) throw new Fail(400, 'De aanvraag is verlopen. Probeer het opnieuw.'); await db.prepare('DELETE FROM tokens WHERE hash = ?1').bind(t.hash).run(); return t;
}

const first = (s) => String(s).trim().toLowerCase().split(/\s+/)[0];
/** Twee mensen met dezelfde voornaam: dan weet een chat niet meer voor wie een taak is. */
async function uniek(db, name, id) { const x = (await db.prepare('SELECT id, name FROM users WHERE disabled = 0').all()).results.find((u) => u.id !== id && first(u.name) === first(name)); if (x) throw new Fail(400, `Er is al iemand die ${x.name.split(' ')[0]} heet. Kies een andere naam, zodat taken niet door elkaar lopen.`); }
/** Alles onder /api/auth/… */
export async function authRoutes(path, request, env, body, user) {
  const db = env.DB; const post = request.method === 'POST';
  if (path === 'state') { const n = (await db.prepare('SELECT COUNT(*) AS n FROM users').first()).n; return json(200, { setup: n === 0, user: user ? pub(user) : null, users: user ? (await db.prepare('SELECT id, name, email, color, role, pending FROM users WHERE disabled = 0 ORDER BY created_at').all()).results.map(pub) : undefined }); }
  if (path === 'setup' && post) {
    const keys = ['setup', who(request)]; await guard(db, keys); if ((await db.prepare('SELECT COUNT(*) AS n FROM users').first()).n) throw new Fail(409, 'De app is al ingesteld. Log in.');
    if (!env.SETUP_CODE || !safeEq(clean(body.code, 80).toUpperCase().replace(/[^A-Z0-9]/g, ''), env.SETUP_CODE.toUpperCase().replace(/[^A-Z0-9]/g, ''))) { await miss(db, keys); throw new Fail(403, 'Deze startcode klopt niet.'); }
    return startSession(db, await createUser(db, body), request);
  }
  if (path === 'salt' && post) { const email = clean(body.email, 200).toLowerCase(); const u = await db.prepare('SELECT salt FROM users WHERE email = ?1 AND disabled = 0 AND pending = 0').bind(email).first(); return json(200, { salt: u?.salt || (await sha('nep|' + (env.APP_KEY || '') + email)).slice(0, 22) }); }
  if (path === 'login' && post) {
    const email = clean(body.email, 200).toLowerCase(); const keys = ['mail:' + email, who(request)]; await guard(db, keys);
    const u = await db.prepare('SELECT * FROM users WHERE email = ?1 AND disabled = 0 AND pending = 0').bind(email).first();
    if (!safeEq(u?.verifier || 'x', await verifierOf(u?.salt || 'x', clean(body.key, 100)))) { await miss(db, keys); throw new Fail(403, 'E-mailadres of wachtwoord klopt niet.'); }
    return startSession(db, u, request);
  }
  if (path === 'invite-info' && post) { const t = await useToken(db, 'invite', body.token); if (!t) throw new Fail(404, 'Deze uitnodiging is verlopen of al gebruikt.'); const u = t.data?.uid && (await db.prepare('SELECT email, pending FROM users WHERE id = ?1').bind(t.data.uid).first()); return json(200, { name: t.label, email: t.data?.email || (u && !u.pending ? u.email : ''), reset: !!t.data?.reset }); }
  if (path === 'invite-accept' && post) { const t = await useToken(db, 'invite', body.token); if (!t) throw new Fail(404, 'Deze uitnodiging is verlopen of al gebruikt.'); const u = await acceptInvite(db, t, body); await db.prepare('DELETE FROM tokens WHERE hash = ?1').bind(t.hash).run(); return startSession(db, u, request); }
  if (path === 'passkey-challenge' && post) return json(200, { challenge: await challenge(db, 'pk-login'), rpId: rpOf(request) });
  if (path === 'passkey-login' && post) {
    const keys = [who(request)]; await guard(db, keys); await clientData(db, body, 'webauthn.get', 'pk-login', request);
    const k = await db.prepare('SELECT p.*, u.name, u.email, u.color, u.role, u.disabled FROM passkeys p JOIN users u ON u.id = p.user_id WHERE p.id = ?1').bind(clean(body.id, 400)).first(); if (!k || k.disabled) { await miss(db, keys); throw new Fail(403, 'Deze sleutel is niet bekend. Log in met je wachtwoord.'); }
    const ad = unb64u(body.authData), rp = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(rpOf(request)))); if (b64u(ad.subarray(0, 32)) !== b64u(rp) || !(ad[32] & 1) || !(ad[32] & 4)) throw new Fail(403, 'Bevestig met Face ID, vingerafdruk of pincode.');
    const cdh = new Uint8Array(await crypto.subtle.digest('SHA-256', unb64u(body.clientData))); const signed = new Uint8Array(ad.length + 32); signed.set(ad); signed.set(cdh, ad.length); const sig = unb64u(body.signature); const spki = unb64u(k.public_key);
    const ok = k.alg === -257 ? await crypto.subtle.verify('RSASSA-PKCS1-v1_5', await crypto.subtle.importKey('spki', spki, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']), sig, signed)
      : await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, await crypto.subtle.importKey('spki', spki, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']), derToRaw(sig), signed);
    if (!ok) { await miss(db, keys); throw new Fail(403, 'De sleutel kon niet worden gecontroleerd.'); }
    return startSession(db, { ...k, id: k.user_id }, request);
  }

  if (!user) throw new Fail(401, 'Log eerst in.');
  if (path === 'logout' && post) { await db.prepare('DELETE FROM sessions WHERE hash = ?1').bind(user.session).run(); return json(200, { ok: true }, { 'Set-Cookie': cookie('', 0, true) }); }
  if (path === 'profile' && post) { await uniek(db, clean(body.name, 80) || user.name, user.id); await db.prepare('UPDATE users SET name = ?1, color = ?2 WHERE id = ?3').bind(clean(body.name, 80) || user.name, /^#[0-9a-f]{6}$/i.test(body.color || '') ? body.color : user.color, user.id).run(); return json(200, { ok: true }); }
  if (path === 'password' && post) {
    const keys = ['pw:' + user.id]; await guard(db, keys); checkKey(body); const u = await db.prepare('SELECT * FROM users WHERE id = ?1').bind(user.id).first(); if (!safeEq(u.verifier, await verifierOf(u.salt, clean(body.old, 100)))) { await miss(db, keys); throw new Fail(403, 'Je huidige wachtwoord klopt niet.'); }
    await db.batch([db.prepare('UPDATE users SET salt = ?1, verifier = ?2 WHERE id = ?3').bind(body.salt, await verifierOf(body.salt, body.key), user.id), db.prepare('DELETE FROM sessions WHERE user_id = ?1 AND hash <> ?2').bind(user.id, user.session)]); return json(200, { ok: true });
  }
  // Uitnodigen: de ander staat meteen in de lijst, zodat je hem al taken kunt geven voordat hij voor het eerst inlogt.
  if (path === 'invite' && post) {
    boss(user); const name = clean(body.name, 80), email = clean(body.email, 200).toLowerCase(), role = ROLE(body.role); if (!name) throw new Fail(400, 'Vul een naam in.'); if (email && !isEmail(email)) throw new Fail(400, 'Dit e-mailadres klopt niet.');
    const l = (await db.prepare('SELECT id, name, role, pending FROM users WHERE disabled = 0').all()).results; let u = l.find((x) => x.id === body.id) || l.find((x) => x.pending && first(x.name) === first(name)); await uniek(db, name, u?.id); const reset = !!u && !u.pending;
    if (reset && u.id === user.id) throw new Fail(400, 'Je eigen wachtwoord wijzig je bij Instellingen.');
    if (reset) { /* alleen een link om een nieuw wachtwoord te kiezen; naam en rechten blijven gelijk */ } else if (u) await db.prepare('UPDATE users SET name = ?1, role = ?2, epoch = epoch + 1 WHERE id = ?3').bind(name, role, u.id).run();
    else { const n = (await db.prepare('SELECT COUNT(*) AS n FROM users').first()).n; u = { id: uid() }; await db.prepare("INSERT INTO users (id, email, name, color, role, salt, verifier, created_at, pending) VALUES (?1, ?2, ?3, ?4, ?5, '', '', ?6, 1)").bind(u.id, 'uitgenodigd-' + u.id, name, COLORS[n % COLORS.length], role, now()).run(); }
    await db.prepare("DELETE FROM tokens WHERE kind = 'invite' AND json_extract(data, '$.uid') = ?1").bind(u.id).run(); const t = await newToken(db, 'invite', { user: user.id, label: name, data: { email, uid: u.id, ...(reset ? { reset } : {}) }, days: reset ? 2 : 14 }); return json(200, { id: u.id, url: `${new URL(request.url).origin}/#/welkom/${t.raw}` });
  }
  if (path === 'user-role' && post) { boss(user); if (body.id === user.id) throw new Fail(400, 'Je eigen rechten kun je niet aanpassen.'); await db.prepare('UPDATE users SET role = ?1, epoch = epoch + 1 WHERE id = ?2').bind(ROLE(body.role), clean(body.id, 64)).run(); return json(200, { ok: true }); }
  if (path === 'user-remove' && post) { boss(user); if (body.id === user.id) throw new Fail(400, 'Je kunt jezelf niet verwijderen.'); await db.batch([db.prepare("UPDATE users SET disabled = 1, email = 'weg-' || id WHERE id = ?1").bind(body.id), db.prepare("DELETE FROM tokens WHERE kind = 'invite' AND json_extract(data, '$.uid') = ?1").bind(body.id), db.prepare('DELETE FROM passkeys WHERE user_id = ?1').bind(body.id), db.prepare('DELETE FROM tokens WHERE user_id = ?1').bind(body.id), db.prepare('DELETE FROM push WHERE user_id = ?1').bind(body.id)]); return json(200, { ok: true }); }
  if (path === 'devices') { const [s, p, t] = await Promise.all([db.prepare('SELECT hash, created_at, last_seen, agent FROM sessions WHERE user_id = ?1 ORDER BY last_seen DESC').bind(user.id).all(), db.prepare('SELECT id, name, created_at FROM passkeys WHERE user_id = ?1').bind(user.id).all(), db.prepare("SELECT id, kind, label, created_at, last_used FROM tokens WHERE user_id = ?1 AND kind IN ('claude', 'chatgpt', 'lees', 'ics')").bind(user.id).all()]); return json(200, { sessions: s.results.map((x) => ({ ...x, current: x.hash === user.session })), passkeys: p.results, tokens: t.results }); }
  if (path === 'device-remove' && post) { await db.prepare('DELETE FROM sessions WHERE hash = ?1 AND user_id = ?2').bind(clean(body.id, 100), user.id).run(); return json(200, { ok: true }); }
  if (path === 'passkey-remove' && post) { await db.prepare('DELETE FROM passkeys WHERE id = ?1 AND user_id = ?2').bind(clean(body.id, 400), user.id).run(); return json(200, { ok: true }); }
  if (path === 'passkey-new' && post) return json(200, { challenge: await challenge(db, 'pk-new', user.id), rpId: rpOf(request), user: { id: b64u(enc.encode(user.id)), name: user.email, displayName: user.name } });
  if (path === 'passkey-save' && post) { const t = await clientData(db, body, 'webauthn.create', 'pk-new', request); if (t.user_id !== user.id) throw new Fail(403, 'Deze aanvraag hoort bij een andere gebruiker.'); const alg = Number(body.alg); if (![-7, -257].includes(alg)) throw new Fail(400, 'Deze sleutel wordt niet ondersteund.'); await db.prepare('INSERT OR REPLACE INTO passkeys (id, user_id, public_key, alg, name, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)').bind(clean(body.id, 400), user.id, clean(body.publicKey, 1200), alg, clean(body.name, 80), now()).run(); return json(200, { ok: true }); }
  if (path === 'token' && post) { const kind = ['ics', 'chatgpt', 'lees'].includes(body.kind) ? body.kind : 'claude'; const t = await newToken(db, kind, { user: user.id, label: clean(body.label, 80) || { ics: 'Agenda', chatgpt: 'ChatGPT', claude: 'Claude', lees: 'Leeslink' }[kind] }); return json(200, { url: `${new URL(request.url).origin}/${kind === 'ics' ? `ics/${t.raw}.ics` : kind === 'lees' ? `lees/${t.raw}` : `mcp/${t.raw}`}` }); }
  if (path === 'token-remove' && post) { await db.prepare("DELETE FROM tokens WHERE id = ?1 AND user_id = ?2").bind(clean(body.id, 80), user.id).run(); return json(200, { ok: true }); }
  throw new Fail(404, 'Onbekend adres.');
}
