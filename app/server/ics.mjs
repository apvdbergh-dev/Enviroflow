import { list } from './data.mjs';
import { addDays } from '../public/js/calc.js';
const E = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const D = (d) => d.replace(/-/g, ''); const DT = (d, t) => `${D(d)}T${t.replace(':', '')}00`;
/** Agenda-abonnement voor de agenda-app van telefoon of laptop. */
export async function ics(env, token) {
  const [ev, ta, or, co] = await Promise.all(['event', 'task', 'order', 'company'].map((t) => list(env.DB, t))); const names = Object.fromEntries(co.map((c) => [c.id, c.name])); const out = []; const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  const add = (id, sum, lines) => out.push('BEGIN:VEVENT', `UID:${id}@enviroflow-app`, `DTSTAMP:${stamp}`, `SUMMARY:${E(sum)}`, ...lines.filter(Boolean), 'END:VEVENT');
  const plus = (t, m) => { const n = Math.min(1439, Number(t.slice(0, 2)) * 60 + Number(t.slice(3)) + m); return `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`; };
  for (const e of ev) if (e.date && (!e.owner || e.owner === token.user_id)) add(e.id, e.title + (names[e.companyId] ? ` – ${names[e.companyId]}` : ''), e.time ? [`DTSTART;TZID=Europe/Amsterdam:${DT(e.date, e.time)}`, `DTEND;TZID=Europe/Amsterdam:${DT(e.date, e.end || plus(e.time, 60))}`, e.place && `LOCATION:${E(e.place)}`, e.notes && `DESCRIPTION:${E(e.notes)}`] : [`DTSTART;VALUE=DATE:${D(e.date)}`, `DTEND;VALUE=DATE:${D(addDays(e.until || e.date, 1))}`, e.place && `LOCATION:${E(e.place)}`, e.notes && `DESCRIPTION:${E(e.notes)}`]);
  for (const t of ta) if (t.due && !t.done && (!t.owner || t.owner === token.user_id)) add(t.id, `☐ ${t.title}`, t.time ? [`DTSTART;TZID=Europe/Amsterdam:${DT(t.due, t.time)}`, `DTEND;TZID=Europe/Amsterdam:${DT(t.due, plus(t.time, 30))}`] : [`DTSTART;VALUE=DATE:${D(t.due)}`, `DTEND;VALUE=DATE:${D(addDays(t.due, 1))}`]);
  for (const o of or) if (o.expected && !['geleverd', 'afgerond', 'geannuleerd'].includes(o.status)) add(o.id, `Levering ${o.number || ''} ${names[o.companyId] || o.customer?.company || ''}`, [`DTSTART;VALUE=DATE:${D(o.expected)}`, `DTEND;VALUE=DATE:${D(addDays(o.expected, 1))}`]);
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EnviroFlow//App//NL', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:EnviroFlow', 'REFRESH-INTERVAL;VALUE=DURATION:PT1H', ...out, 'END:VCALENDAR'].join('\r\n');
  return new Response(body, { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'no-store' } });
}
