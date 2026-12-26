// Offerte, factuur en orderbevestiging als PDF, in dezelfde huisstijl als de orderbevestiging van de website. Zonder externe bibliotheek.
import { LOGO, WINANSI } from './pdf-assets.js';
import { totals, lineTotal, paid } from './calc.js';

const PAGE_W = 595.28, PAGE_H = 841.89, MARGIN = 50;
const DEEP = [10 / 255, 59 / 255, 44 / 255];      // #0A3B2C
const YELLOW = [242 / 255, 183 / 255, 5 / 255];   // #F2B705
const MUTED = [0.38, 0.42, 0.40];
const LINE = [0.85, 0.87, 0.86];
const SOFT = [191 / 255, 211 / 255, 203 / 255]; // #BFD3CB

// Huisstijl: groene golf met gele golf eronder (eerste pagina) en groene voetbalk. Maten in px op een A4 van 794 px breed.
const K = PAGE_W / 794;
const WAVE_YELLOW = [[794, 104], [[700, 126], [610, 126], [500, 112]], [[380, 96], [290, 74], [180, 90]], [[110, 100], [50, 110], [0, 110]]];
const WAVE_GREEN = [[794, 64], [[700, 98], [610, 108], [500, 96]], [[380, 82], [290, 64], [180, 82]], [[110, 94], [50, 106], [0, 108]]];
const WAVE_H = 150, SIDE = 66 * K, FOOT_H = 38 * K;

/** Tekst naar WinAnsi-bytes (als latin1-string), met escapes voor PDF-strings. Onbekende tekens worden '?'. */
function encode(text) {
  let out = '';
  for (const ch of String(text ?? '')) {
    const m = WINANSI[ch.codePointAt(0)];
    const c = m ? m[0] : 63;
    out += c === 40 || c === 41 || c === 92 ? '\\' + String.fromCharCode(c) : String.fromCharCode(c);
  }
  return out;
}
function textWidth(text, size, bold = false) {
  let w = 0;
  for (const ch of String(text ?? '')) { const m = WINANSI[ch.codePointAt(0)]; w += m ? m[bold ? 2 : 1] : 556; }
  return (w * size) / 1000;
}
/** Breekt tekst af op woorden zodat elke regel binnen maxWidth past. */
function wrap(text, size, maxWidth, bold = false) {
  const words = String(text ?? '').split(/\s+/).filter(Boolean);
  const lines = []; let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (textWidth(next, size, bold) <= maxWidth || !line) line = next;
    else { lines.push(line); line = word; }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}
const num = (n) => (Math.round(n * 100) / 100).toString();
const rgb = (c, stroke = false) => `${c.map(num).join(' ')} ${stroke ? 'RG' : 'rg'}`;


const L = { nl: { quote: 'Offerte', invoice: 'Factuur', credit: 'Creditfactuur', order: 'Orderbevestiging', cust: 'KLANT', del: 'AFLEVERADRES', contact: 'UW CONTACTPERSOON', qnr: 'Offertenummer', inr: 'Factuurnummer', onr: 'Ordernummer', date: 'Datum', valid: 'Geldig tot', due: 'Vervaldatum', ref: 'Uw referentie', qty: 'Aantal', prod: 'Product', price: 'Prijs per stuk', total: 'Totaal', sub: 'Subtotaal excl. btw', disc: 'Korting', ship: 'Verzendkosten', later: 'in overleg', vat: 'Btw', rev: 'Btw verlegd', incl: 'Totaal incl. btw', optional: 'Optie, niet in het totaal', chosen: 'Gekozen optie', delivery: 'LEVERING', payment: 'BETALING', validity: 'GELDIGHEID', terms: 'VOORWAARDEN', q: 'VRAGEN?', ok: 'AKKOORD', cont: 'vervolg', page: 'Pagina', of: 'van', name: 'Naam', sign: 'Handtekening', nl: 'Nederland', btwnr: 'Btw', paid: 'Al betaald', open: 'Nog te betalen', coc: 'KvK' }, en: { quote: 'Quotation', invoice: 'Invoice', credit: 'Credit note', order: 'Order confirmation', cust: 'CUSTOMER', del: 'DELIVERY ADDRESS', contact: 'YOUR CONTACT', qnr: 'Quotation number', inr: 'Invoice number', onr: 'Order number', date: 'Date', valid: 'Valid until', due: 'Due date', ref: 'Your reference', qty: 'Qty', prod: 'Product', price: 'Unit price', total: 'Total', sub: 'Subtotal excl. VAT', disc: 'Discount', ship: 'Shipping costs', later: 'to be agreed', vat: 'VAT', rev: 'VAT reverse-charged', incl: 'Total incl. VAT', optional: 'Option, not included in the total', chosen: 'Chosen option', delivery: 'DELIVERY', payment: 'PAYMENT', validity: 'VALIDITY', terms: 'TERMS', q: 'QUESTIONS?', ok: 'ACCEPTANCE', cont: 'continued', page: 'Page', of: 'of', name: 'Name', sign: 'Signature', nl: 'The Netherlands', btwnr: 'VAT', paid: 'Already paid', open: 'Amount due', coc: 'CoC' } };
export const labels = L;
/** Vaste teksten onder het document; gedeeld door PDF en Word. */
export function docTexts(doc, co, lang) {
  const nl = lang !== 'en', d = (x) => fmtDate(lang)(x + 'T12:00:00Z'); const phone = nl ? co.phone : co.phone.replace(/^0/, '+31 '); const t = [];
  if (doc.type === 'invoice') { if (doc.credit) t.push([L[lang].payment, nl ? 'Dit bedrag maken wij naar u over of verrekenen wij met uw volgende factuur.' : 'We will transfer this amount to you or offset it against your next invoice.']); else t.push([L[lang].payment, co.iban ? (nl ? `Wilt u het bedrag vóór ${d(doc.due)} overmaken naar ${co.iban} op naam van ${co.ibanName || co.name}, onder vermelding van factuurnummer ${doc.number || ''}?` : `Please transfer the amount before ${d(doc.due)} to ${co.iban} in the name of ${co.ibanName || co.name}, quoting invoice number ${doc.number || ''}.`) : (nl ? `Wilt u het bedrag vóór ${d(doc.due)} betalen, onder vermelding van factuurnummer ${doc.number || ''}?` : `Please pay the amount before ${d(doc.due)}, quoting invoice number ${doc.number || ''}.`)]); if (doc.reverseVat) t.push([L[lang].vat.toUpperCase(), nl ? 'De btw is verlegd naar de afnemer.' : 'VAT is reverse-charged to the customer.']); if (doc.outro) t.push(['', doc.outro]); }
  else { if (doc.delivery) t.push([L[lang].delivery, doc.delivery]); if (doc.payment) t.push([L[lang].payment, doc.payment]); if (doc.type === 'quote' && doc.validUntil) t.push([L[lang].validity, nl ? `Deze offerte is geldig tot en met ${d(doc.validUntil)}.` : `This quotation is valid until ${d(doc.validUntil)}.`]); if (doc.outro) t.push(['', doc.outro]); t.push([L[lang].terms, nl ? 'Onze algemene voorwaarden zijn van toepassing. U vindt ze op www.enviroflow.nl/algemene-voorwaarden.' : 'Our terms and conditions apply. You can find them at www.enviroflow.nl/en/algemene-voorwaarden.']); }
  t.push([L[lang].q, nl ? `Bel ${phone} of mail ${co.email}.` : `Call ${phone} or email ${co.email}.`]); return t;
}
const LOCALE = { nl: 'nl-NL', en: 'en-IE' };
export const fmtEur = (lang) => (n) => new Intl.NumberFormat(LOCALE[lang], { style: 'currency', currency: 'EUR' }).format(n);
export const fmtDate = (lang) => (iso) => new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'nl-NL', { timeZone: 'Europe/Amsterdam', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));

const X = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); const hex = (c) => '#' + c.map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join(''); const Y = (y) => num(PAGE_H - y);
/** Website, e-mailadres en telefoonnummer in het document zijn aanklikbaar. */
const LINK = /(www\.[^\s]*[\w/-])|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)|(\+31(?: ?\d){9}|0[1-9](?: ?\d){8})(?!\d)/g; const uri = (m) => (m[1] ? 'https://' + m[1] : m[2] ? 'mailto:' + m[2] : 'tel:' + m[3].replace(/ /g, '').replace(/^0/, '+31'));

/** doc = offerte, factuur of bestelling; ctx = { co (eigen bedrijf), company, contact, owner, sign } → Uint8Array */
export const docPdf = (doc, ctx) => { const { pages, title } = layout(doc, ctx); return buildPdf(pages.map((p) => ({ body: p.map((o) => o.pdf).filter(Boolean).join('\n'), links: p.map((o) => o.link).filter(Boolean) })), title, ctx.sign); };
/** Dezelfde bladzijden als tekening voor op het scherm: scherp, meteen klaar en ook zonder internet. */
export const docSvg = (doc, ctx) => layout(doc, ctx).pages.map((p) => p.map((o) => o.svg || '').join('') + p.map((o) => o.link).filter((l) => l && l.uri.startsWith('http')).map((l) => `<a href="${X(l.uri)}" target="_blank" rel="noopener"><rect x="${num(l.x)}" y="${Y(l.y + l.h)}" width="${num(l.w)}" height="${num(l.h)}" fill="transparent"/></a>`).join(''));
export const PAGE = [PAGE_W, PAGE_H];
/** Tekent het document. Elke stap levert twee keer hetzelfde op: voor de PDF en voor het scherm. */
function layout(doc, { co, company = {}, contact, owner, sign }) {
  const lang = doc.lang === 'en' ? 'en' : 'nl', W = L[lang], eur = fmtEur(lang), day = (d) => (d ? fmtDate(lang)(d.length === 10 ? d + 'T12:00:00Z' : d) : ''); const kind = doc.type === 'invoice' ? (doc.credit ? 'credit' : 'invoice') : doc.type === 'order' ? 'order' : 'quote'; const title = W[kind], nr = doc.number || (lang === 'en' ? 'Draft' : 'Concept'); const s = totals(doc), sg = doc.credit ? -1 : 1;
  const pages = []; let ops = [], y = 0; const right = PAGE_W - MARGIN;
  const text = (t, x, yy, { size = 10, bold = false, color = [0.1, 0.1, 0.1], align = 'left' } = {}) => { const w = textWidth(t, size, bold); const tx = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x; ops.push({ pdf: `BT ${rgb(color)} /${bold ? 'F2' : 'F1'} ${size} Tf ${num(tx)} ${num(yy)} Td (${encode(t)}) Tj ET`, svg: t ? `<text x="${num(tx)}" y="${Y(yy)}" font-size="${size}"${bold ? ' font-weight="700"' : ''} fill="${hex(color)}" textLength="${num(w)}" lengthAdjust="spacingAndGlyphs" xml:space="preserve">${X(t)}</text>` : '' }); for (const m of String(t ?? '').matchAll(LINK)) ops.push({ link: { uri: uri(m), x: tx + textWidth(t.slice(0, m.index), size, bold), y: yy - 2.5, w: textWidth(m[0], size, bold), h: size + 4 } }); };
  const rect = (x, yy, w, h, c) => ops.push({ pdf: `${rgb(c)} ${num(x)} ${num(yy)} ${num(w)} ${num(h)} re f`, svg: `<rect x="${num(x)}" y="${Y(yy + h)}" width="${num(w)}" height="${num(h)}" fill="${hex(c)}"/>` }); const hline = (a, b, yy, c = LINE, w = .75) => ops.push({ pdf: `${rgb(c, true)} ${w} w ${num(a)} ${num(yy)} m ${num(b)} ${num(yy)} l S`, svg: `<path d="M${num(a)} ${Y(yy)}H${num(b)}" stroke="${hex(c)}" stroke-width="${w}"/>` });
  const wave = ([start, ...curves], color) => { const P = (x, yy) => `${num(x * K)} ${num(PAGE_H - yy * K)}`; const S = (x, yy) => `${num(x * K)} ${num(yy * K)}`; ops.push({ pdf: `${rgb(color)} ${P(0, 0)} m ${P(794, 0)} l ${P(...start)} l ${curves.map(([a, b2, c2]) => `${P(...a)} ${P(...b2)} ${P(...c2)} c`).join(' ')} h f`, svg: `<path d="M${S(0, 0)}L${S(794, 0)}L${S(...start)}${curves.map((c) => 'C' + c.map((q) => S(...q)).join(' ')).join('')}Z" fill="${hex(color)}"/>` }); };
  const image = (name, href, x, yy, w, h) => ops.push({ pdf: `q ${num(w)} 0 0 ${num(h)} ${num(x)} ${num(yy)} cm /${name} Do Q`, svg: `<image href="${X(href)}" x="${num(x)}" y="${Y(yy + h)}" width="${num(w)}" height="${num(h)}" preserveAspectRatio="none"/>` });
  const newPage = () => { const first = !ops.length && !pages.length; if (ops.length) pages.push(ops); ops = []; y = PAGE_H - MARGIN; if (!first) { text(`${title} ${nr} (${W.cont})`, MARGIN, y - 8, { size: 9, bold: true, color: MUTED }); y -= 30; } };
  const cQ = MARGIN + 8, cN = MARGIN + 52, cU = right - 100, cT = right - 8, nameW = cU - 66 - cN;
  const tableHeader = () => { rect(MARGIN, y - 22, right - MARGIN, 22, DEEP); const ty = y - 15, o = { size: 9, bold: true, color: [1, 1, 1] }; text(W.qty, cQ, ty, o); text(W.prod, cN, ty, o); text(W.price, cU, ty, { ...o, align: 'right' }); text(W.total, cT, ty, { ...o, align: 'right' }); y -= 37; };
  newPage(); wave(WAVE_YELLOW, YELLOW); wave(WAVE_GREEN, DEEP); const lw = 180 * K, lh = LOGO.height / LOGO.width * lw; image('Im1', 'data:image/jpeg;base64,' + LOGO.base64, 66 * K, PAGE_H - 40 * K - lh, lw, lh); text(title, right, PAGE_H - 56 * K, { size: title.length > 12 ? 16.5 : 22.5, bold: true, color: [1, 1, 1], align: 'right' }); y = PAGE_H - WAVE_H * K - 16;
  const col2 = MARGIN + 260; const block = (t, rows, x, w) => { let yy = y; text(t, x, yy, { size: 8.5, bold: true, color: MUTED }); yy -= 14; for (const r of rows.filter(Boolean)) for (const ln of wrap(r, 9.5, w)) { text(ln, x, yy, { size: 9.5 }); yy -= 13; } return yy; };
  const place = (a) => [a.street, [a.postcode, a.city].filter(Boolean).join(' '), a.street || a.city ? (a.country && !/^(nl|nederland)$/i.test(a.country) ? a.country : W.nl) : ''];
  const yA = block(W.cust, [company.name, contact?.name && (company.name ? (lang === 'en' ? 'Attn. ' : 'T.a.v. ') : '') + contact.name, ...place(company), doc.type === 'invoice' && company.vat && `${W.btwnr}: ${company.vat}`, doc.type !== 'invoice' && (contact?.email || company.email)], MARGIN, 230);
  const yB = block(title.toUpperCase(), [`${W[kind === 'quote' ? 'qnr' : kind === 'order' ? 'onr' : 'inr']}: ${nr}`, `${W.date}: ${day(doc.date)}`, doc.type === 'quote' && doc.validUntil && `${W.valid}: ${day(doc.validUntil)}`, doc.type === 'invoice' && !doc.credit && doc.due && `${W.due}: ${day(doc.due)}`, doc.ref && `${W.ref}: ${doc.ref}`], col2, right - col2);
  // links: klant en afleveradres; rechts: documentgegevens en contactpersoon. Elke kolom loopt op zijn eigen hoogte door.
  const dl = doc.deliveryAddress; let l1 = yA, r1 = yB; if (dl?.street) { y = yA - 8; l1 = block(W.del, [dl.name, ...place(dl)], MARGIN, 230); } if (owner && doc.type !== 'invoice') { y = yB - 8; r1 = block(W.contact, [owner.name, lang === 'en' ? co.phone.replace(/^0/, '+31 ') : co.phone, co.email], col2, right - col2); } y = Math.min(l1, r1) - 10;
  if (doc.intro) { for (const p of doc.intro.split('\n')) { for (const ln of wrap(p, 9.5, right - MARGIN)) { if (y < MARGIN + 60) newPage(); text(ln, MARGIN, y, { size: 9.5 }); y -= 13; } } y -= 8; } y -= 6; tableHeader();
  for (const l of doc.lines || []) {
    if (l.kind === 'text') { const ls = wrap(l.name, 10, right - MARGIN - 16, true); if (y - ls.length * 14 < MARGIN + 60) { newPage(); tableHeader(); } for (const ln of ls) { text(ln, cQ, y, { size: 10, bold: true, color: DEEP }); y -= 14; } y -= 4; continue; }
    const nl = wrap(l.name, 9.5, nameW, true), de = (l.desc || '').split('\n').filter(Boolean).flatMap((p) => wrap(p, 8.5, nameW)), extra = [l.discount ? `${W.disc} ${String(l.discount).replace('.', lang === 'en' ? '.' : ',')}%` : '', l.optional ? (l.chosen ? W.chosen : W.optional) : ''].filter(Boolean); const h = nl.length * 13 + (de.length + extra.length) * 11.5 + 10; if (y - h < MARGIN + 50) { newPage(); tableHeader(); } if (l.optional && !l.chosen) rect(MARGIN, y - h + 15, right - MARGIN, h - 4, [1, .976, .91]);
    text(String(l.qty).replace('.', lang === 'en' ? '.' : ','), cQ, y, { size: 9.5 }); text(eur(sg * (l.price || 0)), cU, y, { size: 9.5, align: 'right' }); text(eur(sg * lineTotal(l)), cT, y, { size: 9.5, align: 'right', color: l.optional && !l.chosen ? MUTED : [.1, .1, .1] }); let yy = y; for (const ln of nl) { text(ln, cN, yy, { size: 9.5, bold: true }); yy -= 13; } for (const ln of [...de, ...extra]) { text(ln, cN, yy, { size: 8.5, color: MUTED }); yy -= 11.5; } y = yy - 1; hline(MARGIN, right, y + 5); y -= 11;
  }
  if (y < MARGIN + 140) newPage(); y -= 4; const lx = right - 200; const row = (a, b, big) => { text(a, lx, y, { size: big ? 11 : 9.5, bold: big }); text(b, cT, y, { size: big ? 11 : 9.5, bold: big, align: 'right' }); y -= big ? 18 : 15; };
  row(W.sub, eur(sg * s.gross)); if (s.discount) row(`${W.disc} ${String(doc.discount).replace('.', lang === 'en' ? '.' : ',')}%`, eur(-sg * s.discount)); if (doc.type !== 'invoice' || s.shipping) row(W.ship, doc.shipping == null || doc.shipping === '' ? W.later : eur(sg * s.shipping)); if (doc.reverseVat) row(W.rev, eur(0)); else for (const [k, v] of Object.entries(s.vat)) row(`${W.vat} ${k}%`, eur(sg * v)); hline(lx, right, y + 9, YELLOW, 2.2); y -= 5; row(W.incl, eur(sg * s.total), true); const pd = doc.type === 'invoice' ? paid(doc) : 0; if (pd) { row(W.paid, eur(-pd)); row(W.open, eur(s.total - pd), true); } y -= 14;
  const para = (t, body) => { const lines = body.split('\n').flatMap((p) => wrap(p, 9.5, right - MARGIN)); if (y - (lines.length * 13 + 14) < MARGIN + 12) newPage(); if (t) { text(t, MARGIN, y, { size: 8.5, bold: true, color: MUTED }); y -= 14; } for (const ln of lines) { text(ln, MARGIN, y, { size: 9.5 }); y -= 13; } y -= 7; }; for (const [t, b] of docTexts(doc, co, lang)) para(t, b);
  if (doc.type === 'quote') { if (y < MARGIN + 96) newPage(); y -= 4; text(W.ok, MARGIN, y, { size: 8.5, bold: true, color: MUTED }); y -= 24; const w = (right - MARGIN - 40) / 3; [[W.name, doc.acceptedBy], [W.date, doc.acceptedAt && day(doc.acceptedAt)], [W.sign, '']].forEach(([a, b], i) => { const x = MARGIN + i * (w + 20); if (b) text(b, x, y - 12, { size: 9.5 }); if (i === 2 && sign) image('Im2', doc.sign, x, y - 16, Math.min(w, 46 * sign.w / sign.h), Math.min(46, w * sign.h / sign.w)); hline(x, x + w, y - 18, MUTED); text(a, x, y - 30, { size: 8, color: MUTED }); }); }
  pages.push(ops); const foot = ` · ${co.street}, ${co.postcode} ${co.city}${lang === 'en' ? ', NL' : ''} · ${W.coc} ${co.kvk} · ${W.btwnr} ${co.vat} · ${co.phone} · ${co.email}`; pages.forEach((p, i) => { ops = p; rect(0, 0, PAGE_W, FOOT_H, DEEP); const fy = FOOT_H / 2 - 2.4; text(co.name, SIDE, fy, { size: 6.75, bold: true, color: YELLOW }); text(foot, SIDE + textWidth(co.name, 6.75, true), fy, { size: 6.75, color: SOFT }); text(`${W.page} ${i + 1} ${W.of} ${pages.length}`, PAGE_W - SIDE, fy, { size: 6.75, color: SOFT, align: 'right' }); });
  return { pages, title: `${title} ${nr}` };
}

/** Schrijft de PDF-objecten (catalogus, pagina's, fonts, logo) met een correcte xref-tabel. */
function buildPdf(contents, title, sign) {
  const logoBin = atob(LOGO.base64);
  const objs = [];
  const add = (body) => { objs.push(body); return objs.length; };
  const catalog = add(null), pagesId = add(null);
  const f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const img = add(`<< /Type /XObject /Subtype /Image /Width ${LOGO.width} /Height ${LOGO.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${logoBin.length} >>\nstream\n${logoBin}\nendstream`);
  const sg = sign ? add(`<< /Type /XObject /Subtype /Image /Width ${sign.w} /Height ${sign.h} /ColorSpace /DeviceGray /BitsPerComponent 8 /Length ${sign.data.length} >>\nstream\n${sign.data}\nendstream`) : 0;
  const pageIds = contents.map(({ body: c, links }) => {
    const annots = links.map((l) => add(`<< /Type /Annot /Subtype /Link /Rect [${num(l.x)} ${num(l.y)} ${num(l.x + l.w)} ${num(l.y + l.h)}] /Border [0 0 0] /A << /S /URI /URI (${encode(l.uri)}) >> >>`)); const cid = add(`<< /Length ${c.length} >>\nstream\n${c}\nendstream`);
    return add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> /XObject << /Im1 ${img} 0 R ${sg ? `/Im2 ${sg} 0 R ` : ''}>> >> /Contents ${cid} 0 R${annots.length ? ` /Annots [${annots.map((a) => `${a} 0 R`).join(' ')}]` : ''} >>`);
  });
  objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objs[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;
  const info = add(`<< /Title (${encode(title)}) /Producer (EnviroFlow) >>`);

  let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  const offsets = [];
  objs.forEach((body, i) => { offsets.push(out.length); out += `${i + 1} 0 obj\n${body}\nendobj\n`; });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
  out += `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;

  const bytes = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 0xff;
  return bytes;
}
