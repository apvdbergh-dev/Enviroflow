// Landen herkennen ("Polen", "Poland", "PL", "Engeland") en rekenen met plekken op de kaart. Gebruikt door de app en de server.
import { LANDEN } from './landenlijst.js';

const plat = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/ł/g, 'l').replace(/[^a-z]/g, '');
const ANDERS = { holland: 'NL', thenetherlands: 'NL', paysbas: 'NL', niederlande: 'NL', niederland: 'NL', belgie: 'BE', belgique: 'BE', belgien: 'BE', vlaanderen: 'BE', deutschland: 'DE', bundesrepublikdeutschland: 'DE', allemagne: 'DE', frankreich: 'FR', polska: 'PL', italia: 'IT', espana: 'ES', osterreich: 'AT', suisse: 'CH', schweiz: 'CH', engeland: 'GB', england: 'GB', schotland: 'GB', scotland: 'GB', wales: 'GB', grootbrittannie: 'GB', greatbritain: 'GB', uk: 'GB', usa: 'US', amerika: 'US', unitedstatesofamerica: 'US', verenigdestatenvanamerika: 'US', tsjechischerepubliek: 'CZ', czechrepublic: 'CZ', ceskarepublika: 'CZ', ceskorepublika: 'CZ', slowakije: 'SK', srbija: 'RS', romania: 'RO', danmark: 'DK', sverige: 'SE', norge: 'NO', suomi: 'FI', ivoorkust: 'CI', birma: 'MM', turkije: 'TR', turkey: 'TR', turkiye: 'TR', zuidkorea: 'KR', southkorea: 'KR', vae: 'AE', uae: 'AE', emiraten: 'AE', dubai: 'AE' };
const OP = new Map(); for (const l of LANDEN) { for (const k of [l[0], l[1], l[2]]) if (!OP.has(plat(k))) OP.set(plat(k), l); } const CODE = new Map(LANDEN.map((l) => [l[0], l])); for (const [k, c] of Object.entries(ANDERS)) if (CODE.has(c)) OP.set(k, CODE.get(c));

/** Tekst naar { code, naam, lat, lng }, of null als het land niet wordt herkend. Leeg telt als Nederland, tenzij je dat uitzet. */
export function land(t, leeg = 'NL') { const k = plat(t); const l = k ? OP.get(k) : CODE.get(leeg); return l ? { code: l[0], naam: l[1], en: l[2], lat: l[3], lng: l[4] } : null; }
export const landNaam = (code) => CODE.get(code)?.[1] || code; export const landNamen = () => LANDEN.map((l) => l[1]);
/** In welk land staat dit bedrijf? Een onbekend land blijft 'onbekend', zodat het niet stilletjes in Nederland belandt. */
export const landVan = (c) => land(c?.country) || { code: '', naam: String(c?.country || '').trim() };
/** Postcode in Nederlandse vorm (1234 AB). */
export const nlPostcode = (p) => /^[1-9]\d{3}\s?[A-Z]{2}$/i.test(String(p || '').trim());
