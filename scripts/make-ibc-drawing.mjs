// Maakt de maattekening van een IBC (NL en EN) als SVG en PNG. Gebruik (met sharp beschikbaar): node scripts/make-ibc-drawing.mjs
// Maattekening IBC 1.000 liter (isometrisch). Maten uit het artikel: 120 × 100 × ca. 116 cm.
import fs from 'node:fs';
import sharp from 'sharp';
const OUT = new URL('../src/assets/img/kennisbank/', import.meta.url).pathname;
const s = 1.85, c = Math.cos(Math.PI / 6), sn = 0.5;
const P0 = [400, 500];
const Lv = [c * 120 * s, -sn * 120 * s], Wv = [-c * 100 * s, -sn * 100 * s], Hh = 116 * s;
const add = (...v) => v.reduce((a, b) => [a[0] + b[0], a[1] + b[1]]);
const mul = (v, k) => [v[0] * k, v[1] * k];
const up = (p, h) => [p[0], p[1] - h];
const pt = (p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
const A = P0, B = add(P0, Lv), D = add(P0, Wv), C = add(P0, Lv, Wv);
const pal = 15 * s; // pallet ca. 15 cm
const poly = (pts, attrs) => `<polygon points="${pts.map(pt).join(' ')}" ${attrs}/>`;
const line = (p, q, attrs) => `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" ${attrs}/>`;
function face(o, u, v, h0, h1, nU, nV) { // vlak tussen hoogte h0..h1 langs vector u (breedte) met raster
  const p = [up(o, h0), up(add(o, u), h0), up(add(o, u), h1), up(o, h1)];
  let g = poly(p, 'fill="#FFFFFF" stroke="#0A3B2C" stroke-width="2"');
  for (let i = 1; i < nU; i++) { const q = add(o, mul(u, i / nU)); g += line(up(q, h0), up(q, h1), 'stroke="#8A9893" stroke-width="2"'); }
  for (let j = 1; j < nV; j++) { const hh = h0 + (h1 - h0) * j / nV; g += line(up(o, hh), up(add(o, u), hh), 'stroke="#8A9893" stroke-width="2"'); }
  return g;
}
function svg(lang) {
  const nl = lang === 'nl';
  const T = (a, b) => (nl ? a : b);
  let g = '';
  // pallet (donker)
  g += poly([A, B, up(B, pal), up(A, pal)], 'fill="#3F4B47" stroke="#0A3B2C" stroke-width="2"');
  g += poly([D, A, up(A, pal), up(D, pal)], 'fill="#55625D" stroke="#0A3B2C" stroke-width="2"');
  // kooi + tank op de twee zichtbare zijkanten
  g += face(A, Lv, null, pal, Hh, 6, 5);
  g += face(D, mul(Wv, -1), null, pal, Hh, 5, 5);
  // bovenkant
  const tA = up(A, Hh), tB = up(B, Hh), tC = up(C, Hh), tD = up(D, Hh);
  g += poly([tA, tB, tC, tD], 'fill="#F3F5F4" stroke="#0A3B2C" stroke-width="2"');
  for (let i = 1; i < 6; i++) g += line(add(tA, mul(Lv, i / 6)), add(tD, mul(Lv, i / 6)), 'stroke="#8A9893" stroke-width="2"');
  // vulopening (dop) midden boven
  const mid = add(tA, mul(Lv, 0.5), mul(Wv, 0.5));
  g += `<ellipse cx="${mid[0].toFixed(1)}" cy="${mid[1].toFixed(1)}" rx="26" ry="15" fill="#0A3B2C"/>`;
  // maatlijnen
  const dim = (p, q, off, label, rot) => {
    const p2 = add(p, off), q2 = add(q, off), m = mul(add(p2, q2), 0.5);
    const lab = add(m, mul(off, 1.55));
    return line(p, p2, 'stroke="#5F6C67" stroke-width="1.5" stroke-dasharray="4 4"') + line(q, q2, 'stroke="#5F6C67" stroke-width="1.5" stroke-dasharray="4 4"') +
      line(p2, q2, 'stroke="#0A3B2C" stroke-width="2.5" marker-start="url(#pijl)" marker-end="url(#pijl)"') +
      `<text x="${lab[0].toFixed(1)}" y="${lab[1].toFixed(1)}" transform="rotate(${rot} ${lab[0].toFixed(1)} ${lab[1].toFixed(1)})" text-anchor="middle" dominant-baseline="middle" font-size="36" font-weight="700" fill="#0A3B2C">${label}</text>`;
  };
  g += dim(A, B, [c * 34, sn * 34], `${T('lengte', 'length')} 120 cm`, -30);
  g += dim(D, A, [-c * 34, sn * 34], `${T('breedte', 'width')} 100 cm`, 30);
  const hb = add(B, [44, 0]), ht = up(hb, Hh);
  g += line(B, hb, 'stroke="#5F6C67" stroke-width="1.5" stroke-dasharray="4 4"') + line(tB, ht, 'stroke="#5F6C67" stroke-width="1.5" stroke-dasharray="4 4"') +
    line(hb, ht, 'stroke="#0A3B2C" stroke-width="2.5" marker-start="url(#pijl)" marker-end="url(#pijl)"');
  const hm = [hb[0] + 18, (hb[1] + ht[1]) / 2];
  g += `<text x="${hm[0]}" y="${hm[1] - 18}" font-size="36" font-weight="700" fill="#0A3B2C">${T('hoogte', 'height')}</text><text x="${hm[0]}" y="${hm[1] + 24}" font-size="36" font-weight="700" fill="#0A3B2C">${T('ca. 116 cm', 'approx. 116 cm')}</text>`;
  const title = T('IBC van 1.000 liter: afmetingen', '1,000-litre IBC: dimensions');
  const note = T('Maten inclusief pallet en kooi. Hoogte per fabrikant en pallet 113,5 tot 116,4 cm.', 'Dimensions including pallet and cage. Height per manufacturer and pallet 113.5 to 116.4 cm.');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 640" width="900" height="640" font-family="Arial, Helvetica, sans-serif" role="img" aria-labelledby="t d">
<title id="t">${title}</title>
<desc id="d">${T('Tekening van een IBC-container van 1.000 liter: lengte 120 cm, breedte 100 cm, hoogte ongeveer 116 cm.', 'Drawing of a 1,000-litre IBC container: length 120 cm, width 100 cm, height approximately 116 cm.')}</desc>
<defs><marker id="pijl" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#0A3B2C"/></marker></defs>
<rect width="900" height="640" fill="#FFFFFF"/>
<text x="32" y="52" font-size="40" font-weight="700" fill="#0A3B2C">${title}</text>
<text x="32" y="616" font-size="21" fill="#4A5853">${note}</text>
<g transform="translate(-70 4)">${g}</g>
</svg>
`;
}
for (const [lang, name] of [['nl', 'ibc-afmetingen-1000-liter'], ['en', 'ibc-dimensions-1000-litres']]) {
  const x = svg(lang);
  fs.writeFileSync(OUT + name + '.svg', x);
  await sharp(Buffer.from(x), { density: 192 }).resize(1800, 1280).png({ compressionLevel: 9, palette: true }).toFile(OUT + name + '.png');
  console.log(name, fs.statSync(OUT + name + '.svg').size, fs.statSync(OUT + name + '.png').size);
}
