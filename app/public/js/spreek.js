// Praten in plaats van typen: opnemen, naar tekst laten omzetten en een antwoord laten voorlezen.
// De opname gaat alleen naar de eigen server om er tekst van te maken en wordt nergens bewaard. Voorlezen doet het toestel zelf.
import { html, Icon, toast, fail, useState, useRef, useEffect, Praat } from './ui.js';
import { api } from './store.js'; import { luisteraar } from './stilte.js';

export const kanPraten = () => !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
const VORM = ['audio/webm;codecs=opus', 'audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm', 'audio/ogg;codecs=opus'];
const uitleg = (e) => (e.name === 'NotAllowedError' || e.name === 'SecurityError' ? (/iPhone|iPad/.test(navigator.userAgent) ? 'De microfoon staat uit voor deze app. Tik nog een keer op de microfoon en kies Sta toe. Komt die vraag niet? Sluit de app dan helemaal af en open hem opnieuw.' : 'De microfoon staat uit voor deze app. Zet hem aan via het slotje in de adresbalk.') : e.name === 'NotFoundError' ? 'Er is geen microfoon gevonden op dit apparaat.' : e.message || 'De microfoon werkt nu niet.');

/** Neemt op tot je stopt, of tot je een paar tellen stil bent (stilte.js). geluid(0-1) laat zien dat er iets binnenkomt. */
export async function neemOp({ geluid, uit, max = 90 } = {}) {
  const stroom = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); const type = VORM.find((t) => MediaRecorder.isTypeSupported(t)); const rec = new MediaRecorder(stroom, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: 48000 }); const stukken = []; rec.ondataavailable = (e) => { if (e.data.size) stukken.push(e.data); };
  const AC = window.AudioContext || window.webkitAudioContext; const ac = AC ? new AC() : null; let klok, gestopt = false, weg = false; const einde = setTimeout(() => stop(), max * 1000); const klaar = new Promise((ok) => { rec.onstop = () => { stroom.getTracks().forEach((t) => t.stop()); ac?.close().catch(() => {}); clearInterval(klok); clearTimeout(einde); ok(weg ? null : new Blob(stukken, { type: rec.mimeType || type || 'audio/mp4' })); }; });
  const stop = (gooi) => { if (gestopt) return; gestopt = true; weg = !!gooi; if (rec.state !== 'inactive') rec.stop(); uit?.(); };
  if (ac) {
    ac.resume?.().catch(() => {}); const a = ac.createAnalyser(); a.fftSize = 2048; ac.createMediaStreamSource(stroom).connect(a); const b = new Float32Array(a.fftSize), klaarMetPraten = luisteraar({ max: max * 1000 });
    // Staat het geluid nog even stil (een iPhone doet dat soms bij de start), dan telt dat niet als stilte.
    klok = setInterval(() => { if (gestopt) return; if (ac.state !== 'running') return void ac.resume?.().catch(() => {}); a.getFloatTimeDomainData(b); let s = 0; for (const v of b) s += v * v; const n = Math.sqrt(s / b.length); geluid?.(Math.min(1, n * 7)); if (klaarMetPraten(n, performance.now())) stop(); }, 50);
  }
  rec.start(500); return { stop: () => stop(), weg: () => stop(true), klaar };
}
export async function naarTekst(blob) { if (!blob || blob.size < 800) throw new Error('De opname was te kort. Praat na het tikje rustig door.'); return (await api('spraak', blob, { raw: true, type: blob.type || 'audio/mp4', wait: 60 })).text; }

/* ---------- voorlezen ---------- */
export const kanVoorlezen = () => 'speechSynthesis' in window;
const stem = () => { const l = speechSynthesis.getVoices().filter((v) => /^nl([-_]|$)/i.test(v.lang)); return l.find((v) => /natural|premium|enhanced|verbeterd|google/i.test(v.name)) || l.find((v) => /nl[-_]NL/i.test(v.lang)) || l[0] || null; };
/** Een iPhone laat pas geluid toe na een tik; daarom bij de tik op de microfoon alvast een stilte 'voorlezen'. */
export const maakWakker = () => { if (kanVoorlezen()) try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch { /* */ } };
export const stil = () => { if (kanVoorlezen()) speechSynthesis.cancel(); };
export function leesVoor(tekst, uit) { if (!kanVoorlezen()) return uit?.(); stil(); const u = new SpeechSynthesisUtterance(String(tekst).replace(/€\s?([\d.]+),(\d\d)/g, (_, a, b) => `${a.replace(/\./g, '')} euro${b === '00' ? '' : ' ' + +b}`).replace(/\bOF(\d{2})(\d{4})\b/g, 'offerte $2').replace(/•/g, '')); u.lang = 'nl-NL'; const s = stem(); if (s) u.voice = s; u.rate = 1.04; u.onend = u.onerror = () => uit?.(); speechSynthesis.speak(u); }

/* ---------- knop ---------- */
/** Microfoon. klein: naast een invulveld. tekst(t) krijgt wat er is gezegd, stand(s) of hij luistert ('op') of schrijft ('denk'). */
export function Mic({ tekst, klein, label = 'Inspreken', stand }) {
  const [st, setSt] = useState(''); const op = useRef(null), ring = useRef(null), leeft = useRef(true); useEffect(() => () => { leeft.current = false; op.current?.weg(); }, []); useEffect(() => stand?.(st), [st]);
  const start = async () => { if (st === 'op') return op.current?.stop(); if (st) return; setSt('vraag'); stil(); maakWakker(); try { op.current = await neemOp({ geluid: (n) => ring.current?.style.setProperty('--n', n.toFixed(2)), uit: () => leeft.current && setSt('denk') }); if (!leeft.current) return op.current.weg(); setSt('op'); const blob = await op.current.klaar; if (!blob || !leeft.current) return; const t = await naarTekst(blob); if (leeft.current) { setSt(''); tekst(t); } } catch (e) { fail(new Error(uitleg(e))); } finally { op.current = null; if (leeft.current) setSt(''); } };
  if (!kanPraten()) return klein ? null : html`<button type="button" class="mic" aria-label=${label} onClick=${() => toast('Praten werkt niet in deze browser. Typ je vraag.')}><${Icon} n="mic" s=${26} /></button>`;
  const naam = st === 'op' ? 'Stop, ik ben klaar' : st === 'denk' ? 'Bezig met verstaan' : label; return html`<button type="button" ref=${ring} class=${`mic ${klein ? 'klein' : ''} ${st}`} aria-label=${naam} title=${naam} aria-pressed=${st === 'op'} onClick=${start}><${Icon} n=${st === 'op' ? 'stop' : st === 'denk' ? 'refresh' : 'mic'} s=${klein ? 19 : 26} />${!klein && st === 'op' && html`<span class="vh" role="status">Ik luister</span>`}</button>`;
}
if (kanPraten()) Praat.Mic = Mic;
