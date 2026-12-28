// Datums, bedragen en slimme tekst. Alles in Nederlandse notatie en tijd.
const NL = 'nl-NL';
const f0 = new Intl.NumberFormat(NL, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }), f2 = new Intl.NumberFormat(NL, { style: 'currency', currency: 'EUR' });
export const eur = (n) => f2.format(Number(n) || 0); export const eur0 = (n) => f0.format(Math.round(Number(n) || 0)); export const num = (n, d = 0) => new Intl.NumberFormat(NL, { maximumFractionDigits: d }).format(Number(n) || 0);
/** "1.234,56" of "1234.56" → 1234.56 */
export const parseNum = (s) => { if (typeof s === 'number') return s; let t = String(s ?? '').replace(/[€\s]/g, ''); if (!t) return null; if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, ''); const n = Number(t); return Number.isFinite(n) ? n : null; };
const isoFmt = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam' });
export const today = () => isoFmt.format(new Date()); export const dayOf = (iso) => (iso?.length > 10 ? isoFmt.format(new Date(iso)) : iso);
export const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const addMonths = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1 + n, 1, 12)); const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate(); t.setUTCDate(Math.min(d, last)); return t.toISOString().slice(0, 10); };
export const diff = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
export const dow = (iso) => (new Date(iso + 'T12:00:00Z').getUTCDay() + 6) % 7;
const F = (o) => new Intl.DateTimeFormat(NL, { timeZone: 'UTC', ...o }); const fd = { kort: F({ day: 'numeric', month: 'short' }), lang: F({ day: 'numeric', month: 'long', year: 'numeric' }), week: F({ weekday: 'long', day: 'numeric', month: 'long' }), maand: F({ month: 'long', year: 'numeric' }), mnd: F({ month: 'short' }), dag: F({ weekday: 'short' }), num: F({ day: '2-digit', month: '2-digit', year: 'numeric' }) };
export const date = (iso, how = 'kort') => { iso = dayOf(iso); return iso ? fd[how].format(new Date(iso + 'T12:00:00Z')) : ''; };
/** vandaag, morgen, gisteren, vr 2 jan, … */
export const rel = (iso) => { iso = dayOf(iso); if (!iso) return ''; const n = diff(today(), iso); if (n === 0) return 'vandaag'; if (n === 1) return 'morgen'; if (n === -1) return 'gisteren'; if (n > 1 && n < 7) return F({ weekday: 'long' }).format(new Date(iso + 'T12:00:00Z')); if (n < 0 && n > -30) return `${-n} dagen geleden`; return iso.slice(0, 4) === today().slice(0, 4) ? date(iso) : date(iso, 'num'); };
export const clock = (iso) => new Intl.DateTimeFormat(NL, { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Amsterdam' }).format(new Date(iso));
export const hm = () => clock(new Date().toISOString());
export const dur = (m) => { m = Math.round(m || 0); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
export const id = () => Date.now().toString(36) + Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => (b % 36).toString(36)).join('');
export const initials = (s) => { const w = String(s || '?').replace(/\(.*?\)/g, ' ').replace(/\b(b\.?v\.?|n\.?v\.?|v\.?o\.?f\.?|de|het|van|der|den)\b/gi, ' ').trim().split(/\s+/).filter(Boolean); return ((w[0]?.[0] || String(s || '?')[0]) + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase(); };
export const hue = (s) => { let n = 0; for (const c of String(s || '')) n = (n * 31 + c.charCodeAt(0)) >>> 0; return n % 360; };
export const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const match = (q, ...f) => { const h = norm(f.flat().join(' ')); return norm(q).split(/\s+/).every((w) => h.includes(w)); };
export const by = (k, dir = 1) => (a, b) => { const x = typeof k === 'function' ? k(a) : a[k], y = typeof k === 'function' ? k(b) : b[k]; if (x == null || x === '') return y == null || y === '' ? 0 : 1; if (y == null || y === '') return -1; return (typeof x === 'string' ? x.localeCompare(y, 'nl', { numeric: true, sensitivity: 'base' }) : x - y) * dir; };
export const sum = (a, f) => a.reduce((s, x) => s + (Number(f(x)) || 0), 0); export const group = (a, f) => { const m = {}; for (const x of a) (m[f(x)] ||= []).push(x); return m; };
export const tel = (s) => { const d = String(s || '').replace(/\(0\)/g, '').replace(/[^\d+]/g, ''); return d.startsWith('00') ? '+' + d.slice(2) : d.startsWith('0') ? '+31' + d.slice(1) : d; };
export const url = (s) => (s ? (/^https?:\/\//i.test(s) ? s : 'https://' + s) : ''); export const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`; export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const debounce = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };
/** Telefoon of tablet (bediend met de vinger), of een laptop met muis. */
export const phone = () => matchMedia('(pointer: coarse)').matches;
const save = (data, name, type = 'application/octet-stream') => { const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type })); const a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); };
/** Bestand meegeven. Op de telefoon via het deelmenu (Mail, WhatsApp, Bestanden, …), op de laptop als download. Geeft false als je annuleert. */
export async function shareFile(data, name, type, text) { const file = new File([data], name, { type }); if (phone() && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], ...(text ? { text } : {}) }); return true; } catch (e) { if (e.name === 'AbortError') return false; if (e.name === 'NotAllowedError') { const x = new Error('Tik nog een keer om te delen.'); x.again = true; throw x; } } } save(file, name, type); return true; }

const DAYS = ['maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag', 'zondag']; const MONTHS = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
/** "Garage Jansen bellen morgen 10:00 !" → { title, due, time, prio }. Begrijpt gewone Nederlandse zinnen. */
export function parseTask(input) {
  let s = ' ' + input.trim() + ' '; const o = { due: null, time: null, prio: 'normaal' }; const T = today(); const cut = (re, f) => { const m = re.exec(s); if (m) { const v = f(m); if (v === false) return; s = s.replace(m[0], ' '); } };
  cut(/\s!{1,3}(?=\s)/, () => { o.prio = 'hoog'; }); cut(/\s(?:met )?(?:hoge prio(?:riteit)?|spoed|dringend)(?=\s)/i, () => { o.prio = 'hoog'; });
  cut(/\s(?:om |rond )?(\d{1,2})[:.](\d{2})(?: ?uur)?(?=\s)/i, (m) => { if (+m[1] > 23 || +m[2] > 59) return false; o.time = `${m[1].padStart(2, '0')}:${m[2]}`; }); if (!o.time) cut(/\s(?:om )?half (\d{1,2})(?=\s)/i, (m) => { let h = +m[1] - 1; if (h < 7) h += 12; o.time = `${String(h).padStart(2, '0')}:30`; }); if (!o.time) cut(/\s(?:om (\d{1,2})(?: ?uur)?|(\d{1,2}) ?uur)(?=\s)/i, (m) => { let h = +(m[1] || m[2]); if (h > 23) return false; if (h < 7) h += 12; o.time = `${String(h).padStart(2, '0')}:00`; });
  // Ingesproken: "om tien uur", "half vier".
  const UUR = ['een', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien', 'elf', 'twaalf'], u = `(${UUR.join('|')}|één)`, uur = (w) => { const h = UUR.indexOf(w.toLowerCase().replace(/é/g, 'e')) + 1; return h < 7 ? h + 12 : h; }; if (!o.time) cut(new RegExp(`\\s(?:om )?half ${u}(?=\\s)`, 'i'), (m) => { const h = uur(m[1]) - 1; o.time = `${String(h < 7 ? h + 12 : h).padStart(2, '0')}:30`; }); if (!o.time) cut(new RegExp(`\\s(?:om |rond )${u}(?: ?uur)?(?=\\s)`, 'i'), (m) => { o.time = `${String(uur(m[1])).padStart(2, '0')}:00`; });
  const D = (re, f) => { if (!o.due) cut(re, (m) => { const v = f(m); if (!v) return false; o.due = v; }); };
  D(/\sovermorgen(?=\s)/i, () => addDays(T, 2)); D(/\s(?:morgen(?:ochtend|middag|avond)?)(?=\s)/i, () => addDays(T, 1)); D(/\s(?:vandaag|vanmiddag|vanavond|nu)(?=\s)/i, () => T); D(/\s(?:over|in) (\d+|een|twee|drie|vier) (dag|dagen|week|weken|maand|maanden)(?=\s)/i, (m) => { const n = { een: 1, twee: 2, drie: 3, vier: 4 }[m[1].toLowerCase()] || +m[1]; return /^d/i.test(m[2]) ? addDays(T, n) : /^w/i.test(m[2]) ? addDays(T, 7 * n) : addMonths(T, n); }); D(/\svolgende week(?=\s)/i, () => addDays(T, 7 - dow(T))); D(/\svolgende maand(?=\s)/i, () => addMonths(T.slice(0, 8) + '01', 1));
  D(new RegExp(`\\s(?:(?:a\\.s\\.|aanstaande|volgende|op) )?(${DAYS.join('|')}|ma|di|wo|do|vr|za|zo)(?=\\s)`, 'i'), (m) => { const w = m[1].toLowerCase(); const i = DAYS.findIndex((d) => d === w || d.slice(0, 2) === w); let n = (i - dow(T) + 7) % 7 || 7; if (/volgende/i.test(m[0]) && n < 7 - dow(T)) n += 7; return addDays(T, n); });
  D(new RegExp(`\\s(?:op )?(\\d{1,2}) (${MONTHS.map((m) => `${m}|${m.slice(0, 3)}`).join('|')})\\.?(?: (\\d{4}))?(?=\\s)`, 'i'), (m) => { const mo = MONTHS.findIndex((x) => x.startsWith(m[2].toLowerCase().slice(0, 3))) + 1; let y = +(m[3] || T.slice(0, 4)); let d = `${y}-${String(mo).padStart(2, '0')}-${m[1].padStart(2, '0')}`; if (!m[3] && d < T) d = `${y + 1}${d.slice(4)}`; return +m[1] <= 31 ? d : null; }); D(/\s(?:op )?(\d{1,2})[-/](\d{1,2})(?:[-/](\d{2,4}))?(?=\s)/, (m) => { if (+m[2] > 12 || +m[1] > 31) return null; let y = m[3] ? (m[3].length === 2 ? '20' + m[3] : m[3]) : T.slice(0, 4); let d = `${y}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; if (!m[3] && d < T) d = `${+y + 1}${d.slice(4)}`; return d; });
  if (o.time && !o.due) o.due = o.time > hm() ? T : addDays(T, 1); o.title = cap(s.replace(/\s+/g, ' ').replace(/\s+([,.])/g, '$1').trim()); return o;
}
/** Volgende keer bij een herhalende taak. */
export const nextDue = (due, rep) => ({ dag: addDays(due, 1), werkdag: addDays(due, dow(due) >= 4 ? 7 - dow(due) : 1), week: addDays(due, 7), '2weken': addDays(due, 14), maand: addMonths(due, 1), kwartaal: addMonths(due, 3), jaar: addMonths(due, 12) }[rep]);
export const quarter = (iso) => `${iso.slice(0, 4)}-K${Math.ceil(+iso.slice(5, 7) / 3)}`;
