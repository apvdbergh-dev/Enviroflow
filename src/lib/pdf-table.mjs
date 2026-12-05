// Eenvoudige PDF van één A4 met tabellen, zonder extra pakketten (werkt ook in de build op Cloudflare).
// Gebruikt de standaardletters Helvetica en Helvetica-Bold (WinAnsi) en een JPEG-logo.
// Wordt gebruikt voor de downloadbare maattabel bij een kennisbankartikel (zie `download` in articles.mjs).

const W = 595.28, H = 841.89, M = 48; // A4 in punten, marge

// Breedtes van Helvetica (1/1000 em) voor de tekens 32 t/m 126; andere tekens: 556.
const HELV = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
const width = (s, size, bold) => [...s].reduce((t, ch) => { const c = ch.charCodeAt(0); return t + (c >= 32 && c <= 126 ? HELV[c - 32] : ch === '×' ? 584 : 556); }, 0) * size / 1000 * (bold ? 1.06 : 1);

// Tekens naar WinAnsi (Windows-1252); wat er niet in past wordt een vraagteken.
const WIN = { '€': 0x80, '‚': 0x82, '„': 0x84, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '–': 0x96, '—': 0x97 };
const enc = (s) => [...s].map((ch) => { const c = ch.charCodeAt(0); const b = WIN[ch] ?? (c < 256 ? c : 63); return b === 40 || b === 41 || b === 92 ? '\\' + String.fromCharCode(b) : b > 126 ? '\\' + b.toString(8).padStart(3, '0') : String.fromCharCode(b); }).join('');
const plain = (s) => String(s).replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');

function wrap(text, size, bold, maxW) {
  const words = plain(text).split(' '); const lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (width(t, size, bold) > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur);
  return lines;
}

/**
 * @param {object} o
 * @param {string} o.title  kop bovenaan
 * @param {string} o.intro  korte regel onder de kop
 * @param {{h: string, head: string[], rows: string[][], note?: string}[]} o.tables
 * @param {string} o.footer  regel onderaan (bijvoorbeeld de bron-URL)
 * @param {Buffer} o.logo   JPEG
 * @param {number} o.logoW  pixelbreedte van het logo
 * @param {number} o.logoH  pixelhoogte van het logo
 */
export function tablePdf({ title, intro, tables, footer, logo, logoW, logoH }) {
  const ops = [];
  const text = (x, y, s, size, bold, color = '0.075 0.129 0.110') => ops.push(`BT ${color} rg /${bold ? 'F2' : 'F1'} ${size} Tf ${x.toFixed(2)} ${y.toFixed(2)} Td (${enc(s)}) Tj ET`);
  const rect = (x, y, w, h, color) => ops.push(`${color} rg ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  const hline = (x, y, w, color = '0.882 0.902 0.890') => ops.push(`${color} RG 0.75 w ${x.toFixed(2)} ${y.toFixed(2)} m ${(x + w).toFixed(2)} ${y.toFixed(2)} l S`);
  const DEEP = '0.039 0.231 0.173';

  // Logo en kop
  const lw = 150, lh = lw * logoH / logoW;
  let y = H - M - lh;
  ops.push(`q ${lw.toFixed(2)} 0 0 ${lh.toFixed(2)} ${M} ${y.toFixed(2)} cm /Im1 Do Q`);
  y -= 34;
  for (const l of wrap(title, 18, true, W - 2 * M)) { text(M, y, l, 18, true, DEEP); y -= 22; }
  y -= 2;
  for (const l of wrap(intro, 10, false, W - 2 * M)) { text(M, y, l, 10, false, '0.290 0.345 0.325'); y -= 14; }
  y -= 10;

  const tw = W - 2 * M, pad = 6, size = 9.5, lead = 12.5;
  for (const t of tables) {
    text(M, y, plain(t.h), 12, true, DEEP); y -= 10;
    // Kolombreedtes naar verhouding van de langste tekst per kolom (minimaal 14%).
    const need = t.head.map((h, i) => Math.max(width(h, size, true), ...t.rows.map((r) => width(plain(r[i]), size, false))));
    const tot = need.reduce((a, b) => a + b, 0);
    let cw = need.map((n) => Math.max(0.14, n / tot));
    const sum = cw.reduce((a, b) => a + b, 0); cw = cw.map((c) => c / sum * tw);
    const row = (cells, bold, fill) => {
      const lines = cells.map((c, i) => wrap(c, size, bold, cw[i] - 2 * pad));
      const h = Math.max(...lines.map((l) => l.length)) * lead + 2 * pad - 2;
      if (fill) rect(M, y - h, tw, h, fill);
      let x = M;
      lines.forEach((ls, i) => { ls.forEach((l, k) => text(x + pad, y - pad - 8.5 - k * lead, l, size, bold || i === 0, bold ? DEEP : undefined)); x += cw[i]; });
      y -= h; hline(M, y, tw);
    };
    row(t.head, true, '0.953 0.961 0.957');
    t.rows.forEach((r) => row(r.map(plain), false));
    y -= 6;
    if (t.note) for (const l of wrap(t.note, 8.5, false, tw)) { y -= 10.5; text(M, y, l, 8.5, false, '0.373 0.424 0.404'); }
    y -= 22;
  }
  text(M, M - 14, plain(footer), 8.5, false, '0.373 0.424 0.404');

  const content = ops.join('\n');
  const objs = [];
  objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objs[2] = '<< /Type /Pages /Kids [3 0 R] /Count 1 >>';
  objs[3] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> /XObject << /Im1 6 0 R >> >> /Contents 7 0 R >>`;
  objs[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objs[5] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
  objs[6] = { head: `<< /Type /XObject /Subtype /Image /Width ${logoW} /Height ${logoH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${logo.length} >>`, data: logo };
  objs[7] = { head: `<< /Length ${Buffer.byteLength(content, 'latin1')} >>`, data: Buffer.from(content, 'latin1') };
  objs[8] = `<< /Title (${enc(title)}) /Producer (EnviroFlow) >>`;

  const parts = [Buffer.from('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n', 'latin1')];
  let pos = parts[0].length; const offsets = [];
  for (let i = 1; i < objs.length; i++) {
    offsets[i] = pos;
    const o = objs[i];
    const buf = typeof o === 'string' ? Buffer.from(`${i} 0 obj\n${o}\nendobj\n`, 'latin1') : Buffer.concat([Buffer.from(`${i} 0 obj\n${o.head}\nstream\n`, 'latin1'), o.data, Buffer.from('\nendstream\nendobj\n', 'latin1')]);
    parts.push(buf); pos += buf.length;
  }
  const xref = `xref\n0 ${objs.length}\n0000000000 65535 f \n${offsets.slice(1).map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${objs.length} /Root 1 0 R /Info 8 0 R >>\nstartxref\n${pos}\n%%EOF\n`;
  parts.push(Buffer.from(xref, 'latin1'));
  return Buffer.concat(parts);
}
