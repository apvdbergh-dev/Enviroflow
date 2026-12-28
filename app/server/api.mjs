// API van de EnviroFlow-app. Draait op Cloudflare Pages (functions/) en lokaal (dev.mjs) met dezelfde code.
import { json, Fail, clean, uid, now, isEmail, yearNl, todayNl, safeEq } from './util.mjs';
import { applyOps, handedOver, pull, get, list, meta, put, seesAll } from './data.mjs';
import { currentUser, authRoutes, newToken, useToken } from './auth.mjs';
import { pullWebsite, quoteNumber } from './website.mjs';
import { notify, tellOwners, vapid, isPushHost } from './push.mjs';
import { quotePage, acceptQuote } from './quote-page.mjs';
import { mcp } from './mcp.mjs';
import { ics } from './ics.mjs';
import { lees } from './lees.mjs';
import { vraagRoutes, zetClaude, heeftClaude } from './vraag.mjs';
import { vulAan, zoekPlekken } from './plek.mjs';
import { ruimAi, kanAi } from './ai.mjs';
import { open, addDays } from '../public/js/calc.js';

const FILE_TYPES = /^(image\/(jpeg|png|webp|gif|heic)|application\/pdf|text\/(plain|csv|vcard)|application\/(vnd\.openxmlformats-officedocument\.[\w.]+|msword|vnd\.ms-excel|zip))$/;

export function createApp({ catalog }) {
  const catalogJson = JSON.stringify(catalog);
  async function api(path, request, env, ctx) {
    const db = env.DB; const url = new URL(request.url); const post = request.method === 'POST';
    if (path === 'cron' && post) { if (!env.APP_KEY || !safeEq(request.headers.get('x-app-key') || '', env.APP_KEY)) throw new Fail(403, 'Geen toegang.'); return json(200, url.searchParams.has('plek') ? { plek: await zoekPlekken(env, 1) } : await cron(env)); }
    if (post && request.headers.get('x-ef') !== '1') throw new Fail(403, 'Dit verzoek komt niet uit de app.');
    const user = await currentUser(db, request);
    if (path.startsWith('auth/')) return authRoutes(path.slice(5), request, env, post ? await request.json().catch(() => ({})) : {}, user);
    if (!user) throw new Fail(401, 'Log eerst in.');

    if (path === 'sync' && post) {
      const b = await request.json(); const ops = Array.isArray(b.ops) ? b.ops.slice(0, 200) : []; if (ops.length) { const given = await handedOver(db, ops, user.id); await applyOps(db, ops, user.id, user); if (Object.keys(given).length) ctx.waitUntil(tellOwners(env, given, user.name.split(' ')[0]).catch((e) => console.error('melding', e.message))); }
      if (!ops.length) ctx.waitUntil(pullWebsite(env, { catalog }).catch((e) => console.error('website', e.message)));
      // Zijn iemands rechten veranderd, dan haalt zijn app alles opnieuw op.
      const same = b.epoch === undefined || Number(b.epoch) === user.epoch; const p = await pull(db, same ? Number(b.since) || 0 : 0, 1500, user); return json(200, `{"rev":${p.rev},"more":${p.more},"epoch":${user.epoch},"records":[${p.list}]}`);
    }
    if (path === 'catalog') return json(200, catalogJson);
    if (path === 'history') { if (!seesAll(user) && !(await get(db, clean(url.searchParams.get('id'), 64), user))) throw new Fail(404, 'Niet gevonden.'); const { results } = await db.prepare('SELECT seq, patch, deleted, by_user, at FROM changes WHERE record_id = ?1 ORDER BY seq DESC LIMIT 60').bind(clean(url.searchParams.get('id'), 64)).all(); return json(200, results.map((r) => ({ ...r, patch: JSON.parse(r.patch) }))); }
    if (path === 'website' && post) return json(200, await pullWebsite(env, { force: true, catalog }));
    if (path === 'number' && post) {
      const { series } = await request.json(); if (series === 'OF') return json(200, { number: await quoteNumber(env) }); if (!['F', 'C', 'B'].includes(series)) throw new Fail(400, 'Onbekende reeks.');
      const yy = yearNl(); const r = await db.prepare("INSERT INTO meta (key, value) VALUES (?1, '1') ON CONFLICT(key) DO UPDATE SET value = CAST(meta.value AS INTEGER) + 1 RETURNING value").bind(`nr:${series}:${yy}`).first(); return json(200, { number: `${series}${yy}${String(r.value).padStart(4, '0')}` });
    }
    if (path === 'number-start') { const yy = yearNl(); if (post) { const { series, last } = await request.json(); const n = Math.floor(Number(last)); if (!['F', 'C', 'B'].includes(series) || !(n >= 0 && n < 9999)) throw new Fail(400, 'Vul het volgnummer in, bijvoorbeeld 12.'); const cur = Number(await meta.get(db, `nr:${series}:${yy}`)) || 0; const used = (await list(db, 'invoice')).some((i) => i.number && i.number.startsWith(series + yy) && Number(i.number.slice(-4)) > n); if (used) throw new Fail(409, 'Er bestaat al een hoger nummer.'); await meta.set(db, `nr:${series}:${yy}`, n); return json(200, { ok: true, was: cur }); } return json(200, { yy, F: Number(await meta.get(db, `nr:F:${yy}`)) || 0, C: Number(await meta.get(db, `nr:C:${yy}`)) || 0 }); }
    if (path === 'file' && post) {
      const type = (request.headers.get('content-type') || '').split(';')[0]; if (!FILE_TYPES.test(type)) throw new Fail(415, 'Dit bestandstype kan niet worden bewaard.'); const buf = await request.arrayBuffer(); if (!buf.byteLength || buf.byteLength > 15e6) throw new Fail(413, 'Een bestand mag maximaal 15 MB zijn.');
      const key = uid() + uid(); await env.APP_FILES.put(key, buf, { metadata: { type, name: clean(decodeURIComponent(request.headers.get('x-name') || 'bestand'), 160), by: user.id } }); return json(200, { key, size: buf.byteLength, type });
    }
    if (path.startsWith('file/')) { const f = await env.APP_FILES.getWithMetadata(clean(path.slice(5), 80), 'arrayBuffer'); if (!f.value) throw new Fail(404, 'Bestand niet gevonden.'); const inline = /^image\/|pdf$/.test(f.metadata?.type || ''); return new Response(f.value, { headers: { 'Content-Type': f.metadata?.type || 'application/octet-stream', 'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(f.metadata?.name || 'bestand')}`, 'Cache-Control': 'private, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'" } }); }
    if (path === 'web-file') { const m = /^(OF\w+|CT-?[\w-]+|OFF-[\w-]+):([\w.-]{1,100})$/.exec(url.searchParams.get('k') || ''); if (!m) throw new Fail(400, 'Onbekend bestand.'); const v = await env.EF_DATA.get(`upload:${m[1]}:${m[2]}`, 'arrayBuffer'); if (!v) throw new Fail(404, 'Dit bestand is niet meer beschikbaar.'); const ext = m[2].split('.').pop().toLowerCase(); const type = { pdf: 'application/pdf', png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg' }[ext]; return new Response(v, { headers: { 'Content-Type': type || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, max-age=86400' } }); }
    if (path === 'share' && post) {
      const { id } = await request.json(); const q = await get(db, id); if (!q || q.type !== 'quote') throw new Fail(404, 'Sla de offerte eerst op.'); if (q.shareUrl) return json(200, { url: q.shareUrl });
      const t = await newToken(db, 'quote', { user: user.id, data: { id }, days: 400 }); const link = `${env.PUBLIC_URL || url.origin}/o/${t.raw}`; await put(db, 'quote', id, { shareUrl: link }, user.id); return json(200, { url: link });
    }
    if (path === 'mail' && post) {
      const b = await request.json(); const to = clean(b.to, 200); if (!isEmail(to)) throw new Fail(400, 'Vul een geldig e-mailadres in.'); if (!clean(b.subject) || !clean(b.text)) throw new Fail(400, 'Vul een onderwerp en een bericht in.');
      const r = await fetch(`${env.WEBSITE || 'https://www.enviroflow.nl'}/api/app-mail`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-app-key': env.APP_KEY || '' }, body: JSON.stringify({ to, subject: clean(b.subject, 200), text: clean(b.text, 20000), attachments: (b.attachments || []).slice(0, 5) }) }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Fail(502, j.error || 'De mail kon niet worden verstuurd.'); return json(200, { ok: true });
    }
    if (/^(vraag|vraag\/door|vraag\/antwoord|spraak)$/.test(path) && post) return json(200, await vraagRoutes(path, request, env, user, ctx));
    if (path === 'chat') { if (post) { const b = await request.json().catch(() => ({})); await meta.set(db, 'deel:' + user.id, b.deel ? '1' : ''); } return json(200, { ai: await kanAi(env), claude: await heeftClaude(db, user.id), deel: (await meta.get(db, 'deel:' + user.id)) === '1' }); }
    if (path === 'claude-start' && post) return json(200, await zetClaude(env, user, await request.json().catch(() => ({}))));
    if (path === 'plek' && post) { const { id } = await request.json().catch(() => ({})); return json(200, await vulAan(env, clean(id, 64))); }
    if (path === 'push' && post) { const b = await request.json(); if (!isPushHost(b.endpoint)) throw new Fail(400, 'Meldingen worden op dit apparaat niet ondersteund.'); if (b.off) await db.prepare('DELETE FROM push WHERE endpoint = ?1').bind(b.endpoint).run(); else await db.prepare('INSERT OR REPLACE INTO push (endpoint, user_id, created_at, agent) VALUES (?1, ?2, ?3, ?4)').bind(b.endpoint, user.id, now(), clean(request.headers.get('user-agent'), 200)).run(); if (!b.off) await notify(env, { title: 'Meldingen staan aan', body: 'Je krijgt een seintje bij nieuwe aanvragen en taken.', url: '/' }, { userId: user.id }); return json(200, { ok: true }); }
    if (path === 'push-key') return json(200, { key: (await vapid(db)).pub });
    if (path === 'push-last') return json(200, JSON.parse((await meta.get(db, 'push:last:' + user.id)) || '{}'));
    if ((path === 'backups' || path === 'backup') && !seesAll(user)) throw new Fail(403, 'Back-ups zijn alleen voor de eigenaar van de app.');
    if (path === 'backups') { const l = await env.APP_FILES.list({ prefix: 'backup:' }); return json(200, l.keys.map((k) => ({ key: k.name, ...k.metadata })).reverse()); }
    if (path === 'backup') { const v = await env.APP_FILES.get('backup:' + clean(url.searchParams.get('d'), 10)); if (!v) throw new Fail(404, 'Geen back-up gevonden.'); return new Response(v, { headers: { 'Content-Type': 'application/json', 'Content-Disposition': `attachment; filename="enviroflow-backup-${clean(url.searchParams.get('d'), 10)}.json"`, 'Cache-Control': 'no-store' } }); }
    if (path === 'ping') return json(200, { ok: true, user: user.id });
    throw new Fail(404, 'Onbekend adres.');
  }

  /** Elke tien minuten (losse mini-worker): website ophalen, herinneringen sturen, 's nachts een back-up. Een tweede verzoek (/api/cron?plek) vult één relatie aan en zet hem op de kaart. */
  async function cron(env) {
    const db = env.DB; const out = await pullWebsite(env, { force: true, catalog }).catch((e) => ({ fout: e.message })); await ruimAi(db); const t = todayNl(); const hm = new Intl.DateTimeFormat('nl-NL', { timeZone: 'Europe/Amsterdam', hour: '2-digit', minute: '2-digit' }).format(new Date());
    if (hm >= '02:00' && (await meta.get(db, 'backup:day')) !== t) { await meta.set(db, 'backup:day', t); const p = await pull(db, 0, 20000); await env.APP_FILES.put('backup:' + t, `{"app":"enviroflow","at":"${now()}","records":[${p.list}]}`, { metadata: { day: t, n: p.list ? p.list.split('"ca":').length - 1 : 0 }, expirationTtl: 60 * 86400 }); out.backup = t; }
    const users = (await db.prepare('SELECT id, name, role FROM users WHERE disabled = 0 AND pending = 0').all()).results; const tasks = (await list(db, 'task')).filter((x) => !x.done && x.due); const sent = JSON.parse((await meta.get(db, 'reminded')) || '{}'); let ch = false;
    for (const x of tasks) { const k = x.id + x.due + (x.time || ''); if (x.time && x.due === t && x.time <= hm && !sent[k]) { sent[k] = t; ch = true; const late = (Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3))) - (Number(x.time.slice(0, 2)) * 60 + Number(x.time.slice(3))); if (late < 90) await notify(env, { title: x.title, body: `Vandaag om ${x.time}`, url: '/#/taken/' + x.id }, x.owner ? { userId: x.owner } : {}); } }
    if (hm >= '08:00' && hm < '12:00' && (await meta.get(db, 'digest:day')) !== t && ![0, 6].includes(new Date(t + 'T12:00:00Z').getUTCDay())) {
      await meta.set(db, 'digest:day', t); const late = (await list(db, 'invoice')).filter((i) => i.status === 'verstuurd' && !i.credit && i.due && i.due < t && open(i) > 0); const wait = (await list(db, 'quote')).filter((q) => q.status === 'verstuurd' && q.sentAt && (!q.validUntil || q.validUntil >= t) && addDays(q.sentAt.slice(0, 10), 5) <= t);
      // Ieder krijgt alleen zijn eigen werk te horen. Wat van niemand is, hoort bij de eigenaar.
      for (const u of users) { const own = (x) => (x.owner ? x.owner === u.id : u.role === 'eigenaar'); const n = tasks.filter((x) => x.due <= t && (!x.owner || x.owner === u.id)).length, w = wait.filter(own).length, l = late.filter(own).length; const parts = [n && `${n} ${n === 1 ? 'taak' : 'taken'}`, w && `${w} ${w === 1 ? 'offerte' : 'offertes'} opvolgen`, l && `${l} ${l === 1 ? 'factuur' : 'facturen'} te laat`].filter(Boolean); if (parts.length) await notify(env, { title: `Goedemorgen ${u.name.split(' ')[0]}`, body: 'Vandaag: ' + parts.join(', ') + '.', url: '/' }, { userId: u.id }); }
    }
    if (ch) await meta.set(db, 'reminded', JSON.stringify(Object.fromEntries(Object.entries(sent).filter(([, d]) => d >= addDays(t, -3)))));
    await db.batch([db.prepare('DELETE FROM sessions WHERE expires_at < ?1').bind(now()), db.prepare('DELETE FROM tokens WHERE expires_at < ?1').bind(now()), db.prepare('DELETE FROM attempts WHERE until < ?1').bind(now())]);
    return out;
  }

  return async function handle(request, env, ctx) {
    const url = new URL(request.url); const p = url.pathname;
    try {
      if (p.startsWith('/api/')) return await api(p.slice(5), request, env, ctx);
      if (p.startsWith('/o/_/')) return env.ASSETS ? env.ASSETS.fetch(new URL(p.slice(4), url)) : new Response('Niet gevonden', { status: 404 }); // lettertype, logo en rekenhulp voor de offertepagina
      if (p.startsWith('/o/')) { const t = await useToken(env.DB, 'quote', p.slice(3)); if (!t) return quotePage(null, env); return request.method === 'POST' ? await acceptQuote(t, request, env) : await quotePage(t, env); }
      if (p.startsWith('/ics/')) { const t = await useToken(env.DB, 'ics', p.slice(5).replace(/\.ics$/, '')); if (!t) return new Response('Niet gevonden', { status: 404 }); return ics(env, t); }
      if (p.startsWith('/mcp/')) { const t = (await useToken(env.DB, 'claude', p.slice(5))) || (await useToken(env.DB, 'chatgpt', p.slice(5))); if (!t) return new Response('Niet gevonden', { status: 404 }); ctx.waitUntil(env.DB.prepare('UPDATE tokens SET last_used = ?1 WHERE hash = ?2').bind(now(), t.hash).run()); return await mcp(request, env, t, catalog, ctx); }
      if (p.startsWith('/lees/')) { const [raw, rest = ''] = p.slice(6).split('/'); const t = await useToken(env.DB, 'lees', raw); if (t) ctx.waitUntil(env.DB.prepare('UPDATE tokens SET last_used = ?1 WHERE hash = ?2').bind(now(), t.hash).run()); return await lees(env, { ...t, raw }, clean(rest, 64), env.PUBLIC_URL || url.origin); }
      // Ook /.well-known: een koppeling zonder inloggen moet daar netjes 'bestaat niet' krijgen en niet de app zelf.
      return json(404, { error: 'Onbekend adres.' });
    } catch (e) { if (!(e instanceof Fail)) console.error(e); return json(e.status || 500, { error: e instanceof Fail ? e.message : 'Er ging iets mis op de server. Probeer het zo nog eens.', ...(e.extra || {}) }, e.extra?.gone && p === '/api/auth/state' ? { 'Set-Cookie': 'ef_s=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0' } : {}); }
  };
}
