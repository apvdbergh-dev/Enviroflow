// De gratis AI van Cloudflare (Workers AI): schrijft een antwoord in gewone taal en zet spraak om in tekst.
// Het gratis pakket geeft 10.000 'neurons' per dag, samen voor iedereen. Wij stoppen daar zelf onder, zodat er ook op een betaald pakket nooit kosten ontstaan.
import { Fail, b64u } from './util.mjs';

const PER_DAG = 9000, GEDULD = 16e3; const dag = () => 'ai:' + new Date().toISOString().slice(0, 10);
/** Tekstmodellen, het beste eerst: naam, neurons per miljoen tokens in en uit (prijslijst van Cloudflare), en wat het model extra nodig heeft. Lang nadenken staat uit: dat is sneller en het antwoord blijft kort. */
const MODELLEN = [['@cf/google/gemma-4-26b-a4b-it', 9091, 27273, () => ({ chat_template_kwargs: { enable_thinking: false } })], ['@cf/openai/gpt-oss-120b', 31818, 68182, (max) => ({ reasoning_effort: 'low', max_tokens: max + 500 })], ['@cf/mistralai/mistral-small-3.1-24b-instruct', 31876, 50488, () => ({})]];
const SPRAAK = '@cf/openai/whisper-large-v3-turbo', PER_MINUUT = 47;

const verbruik = async (db) => Number((await db.prepare('SELECT value FROM meta WHERE key = ?1').bind(dag()).first())?.value) || 0;
const tel = (db, n) => db.prepare('INSERT INTO meta (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = CAST(meta.value AS REAL) + CAST(excluded.value AS REAL)').bind(dag(), String(Math.max(1, n))).run();
/** Is er vandaag nog tegoed? */
export const kanAi = async (env) => !!env.AI && (await verbruik(env.DB)) < PER_DAG;
export const ruimAi = (db) => db.prepare("DELETE FROM meta WHERE key LIKE 'ai:%' AND key < ?1").bind(dag()).run();

/** Duurt een model te lang, dan wachten we er niet op: het volgende mag het proberen. */
const binnen = (ms, p) => { let k; return Promise.race([p, new Promise((_, nee) => { k = setTimeout(() => nee(new Error('duurt te lang')), ms); })]).finally(() => clearTimeout(k)); };
/** Laat de AI een tekst schrijven. keur(tekst) controleert hem; klopt er iets niet, dan probeert het volgende model het. Geeft null als het niet lukt; wie dit gebruikt heeft altijd een gewoon antwoord achter de hand. */
export async function schrijf(env, systeem, berichten, { max = 420, keur } = {}) {
  if (!(await kanAi(env))) return null;
  for (const [model, i, u, extra] of MODELLEN) {
    try {
      const r = await binnen(GEDULD, env.AI.run(model, { messages: [{ role: 'system', content: systeem }, ...berichten], max_tokens: max, temperature: 0, ...extra(max) }));
      const tekst = String(r?.response ?? r?.choices?.[0]?.message?.content ?? '').replace(/<think>[\s\S]*?<\/think>/g, '').trim(); const g = r?.usage || {}; await tel(env.DB, ((g.prompt_tokens || systeem.length / 3) * i + (g.completion_tokens || tekst.length / 3) * u) / 1e6);
      if (tekst && (!keur || keur(tekst))) return tekst; if (tekst) console.warn('ai', model, 'afgekeurd');
    } catch (e) { console.error('ai', model, e.message); if (/3036|daily free/i.test(e.message)) { await tel(env.DB, PER_DAG); return null; } }
  } return null;
}

const B64 = (buf) => { const s = b64u(buf).replace(/-/g, '+').replace(/_/g, '/'); return s + '='.repeat((4 - s.length % 4) % 4); };
/** Zinnen die het spraakmodel verzint als het stil is. */
const RUIS = /^(ondertitel|ondertiteling|tv gelderland|bedankt voor het kijken|dank je wel voor het kijken|\W*$)/i;
/** Spraak naar tekst. 'namen' helpt om bedrijfsnamen goed te schrijven. De opname zelf wordt nergens bewaard. */
export async function verstaan(env, buf, namen = []) {
  if (!env.AI) throw new Fail(503, 'Spreken werkt op deze server niet. Typ je vraag.'); if (!(await kanAi(env))) throw new Fail(429, 'Het gratis spraaktegoed van vandaag is op. Morgen werkt het weer; typen kan gewoon.');
  const hint = `Gesprek over EnviroFlow, lekbakken, IBC's, bluswater en offertes. Namen: ${namen.join(', ')}.`.slice(0, 700); let r;
  try { r = await env.AI.run(SPRAAK, { audio: B64(buf), task: 'transcribe', language: 'nl', vad_filter: true, condition_on_previous_text: false, initial_prompt: hint }); } catch (e) { console.error('spraak', e.message); throw new Fail(502, 'Ik kon je niet verstaan. Probeer het nog eens of typ je vraag.'); }
  await tel(env.DB, Math.max(2, (r?.transcription_info?.duration || buf.byteLength / 4000) / 60 * PER_MINUUT)); const t = String(r?.text || '').replace(/\s+/g, ' ').trim(); if (!t || RUIS.test(t) || (t.length > 30 && hint.includes(t.replace(/[.!?]$/, '')))) throw new Fail(422, 'Ik hoorde niets. Houd je telefoon wat dichterbij en probeer het nog eens.'); return t;
}
