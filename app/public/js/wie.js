// Wie moet het doen? Eén regel voor de app, het importeren van een chat en de Claude-koppeling, zodat een taak overal bij dezelfde persoon uitkomt.
const plain = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
export const firstName = (u) => String(u?.name || '').trim().split(/\s+/)[0];
const ALL = /^(iedereen|allebei|allebeide|beiden|beide|samen|team|ons|wij|we)$/, ME = /^(ik|ikzelf|mij|mijzelf|mezelf|me)$/, OTHER = /^((mijn|m n|je|jouw) )?(broer|broertje|collega|compagnon)$/;

/** Naam ("Jan", "jan van den bergh", "iedereen", "ik", "Pieter en Jan") naar het id van die persoon.
    Geeft null voor iedereen en een fout bij een onbekende naam: liever een fout dan een taak bij de verkeerde. */
export function whoIs(name, users, me) {
  const direct = users.find((u) => u.id === name); if (direct) return direct.id; const n = plain(name); if (ALL.test(n) || (!n && !String(name ?? '').trim())) return null; if (ME.test(n) && me) return me;
  const rest1 = users.filter((u) => u.id !== me); if (me && OTHER.test(n) && rest1.length === 1) return rest1[0].id; // "mijn broer", als er maar één ander is
  const full = !n ? [] : users.filter((u) => plain(u.name) === n); if (full.length === 1) return full[0].id;
  const parts = String(name).split(/\s+(?:en|and)\s+|[,&+/]/i).map((x) => x.trim()).filter(Boolean); if (parts.length > 1) { const ids = new Set(parts.map((p) => whoIs(p, users, me))); if (ids.size === 1) return [...ids][0]; if (ids.has(null) || users.every((u) => ids.has(u.id))) return null; }
  // Alleen een voornaam is genoeg. Staat er ook een achternaam bij, dan moet die kloppen: "Jan de Boer" is een klant en niet onze Jan.
  const [first, ...rest] = n.split(' '); const family = new Set(users.flatMap((u) => plain(u.name).split(' ').slice(1)));
  const hit = users.filter((u) => { const w = plain(u.name).split(' '); return w[0] === first && rest.every((t) => (w.length > 1 ? w.includes(t) : family.has(t))); }); if (hit.length === 1) return hit[0].id;
  throw new Error(`"${name}" ken ik niet. Kies uit: ${[...users.map(firstName), 'iedereen'].join(', ')}.`);
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1); const rx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Haalt uit een getypte taak voor wie hij is. "Jan moet Garage Jansen bellen", "Jan: offerte sturen", "offerte sturen voor Jan" en "@jan" zijn voor Jan;
    "Jan bellen" is een taak voor jezelf. Geeft { who, text, sure }: who is undefined als er niets over staat, sure is waar bij een duidelijke zin. */
export function fromText(input, users, me) {
  const text = String(input || '').trim(); const names = [...new Set(users.map(firstName).filter((n) => n.length > 1))].filter((n) => users.filter((u) => plain(firstName(u)) === plain(n)).length === 1); const words = [...names, 'iedereen', 'allebei', 'mijn broer', 'mijn collega']; if (!text) return { who: undefined, text, sure: false };
  const w = words.map(rx).join('|'); const find = (n) => { try { return whoIs(n, users, me); } catch { return undefined; } };
  const out = (m, rest, sure) => { const t = rest.replace(/\s+/g, ' ').replace(/^[\s:,;–-]+|[\s:,;–-]+$/g, ''); return t ? { who: find(m), text: cap(t), sure } : null; }; let m, r;
  if ((m = new RegExp(`(^|\\s)@(${w})(?=$|[\\s,.:;])`, 'i').exec(text)) && (r = out(m[2], text.replace(m[0], ' '), true))) return r;
  if ((m = new RegExp(`^(?:voor\\s+)?(${w})\\s*(?::|\\s[–-]\\s)\\s*(.+)$`, 'i').exec(text)) && (r = out(m[1], m[2], true))) return r;
  if ((m = new RegExp(`^(?:dat\\s+)?(${w})\\s+(?:moet|moeten|mag|zal|gaat)\\s+(.+)$`, 'i').exec(text)) && (r = out(m[1], m[2], true))) return r;
  if ((m = new RegExp(`^(${w})\\s+(?:en|&)\\s+(${w}|ik)\\s+(?:moeten|mogen|zullen|gaan)\\s+(.+)$`, 'i').exec(text)) && (r = out(`${m[1]} en ${m[2]}`, m[3], true))) return r;
  if ((m = new RegExp(`^laat\\s+(${w})\\s+(.+)$`, 'i').exec(text)) && (r = out(m[1], m[2].replace(/^(maar|even)\s+/i, ''), true))) return r;
  if ((m = new RegExp(`^(.+?)[\\s,(]+(?:voor|door)\\s+(${w})\\)?[.!]?$`, 'i').exec(text)) && (r = out(m[2], m[1], false))) return r;
  return { who: undefined, text, sure: false };
}
