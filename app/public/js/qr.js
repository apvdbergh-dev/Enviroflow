// QR-code (versie 1 t/m 3, foutcorrectie M) als SVG-pad. Genoeg voor een telefoonnummer of het adres van de app.
const EXP = [], LOG = []; { let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 285; } for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; }
const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
const ec = (data, n) => { let g = [1]; for (let i = 0; i < n; i++) { const r = Array(g.length + 1).fill(0); g.forEach((c, j) => { r[j] ^= c; r[j + 1] ^= mul(c, EXP[i]); }); g = r; } const m = [...data, ...Array(n).fill(0)]; for (let i = 0; i < data.length; i++) { const c = m[i]; if (c) g.forEach((x, j) => { m[i + j] ^= mul(x, c); }); } return m.slice(data.length); };
const V = [null, [16, 10], [28, 16], [44, 26]];
/** Geeft { size, path } of null als de tekst te lang is. */
export function qr(text) {
  const b = [...new TextEncoder().encode(text)]; const v = V.findIndex((x) => x && b.length + 2 <= x[0]); if (v < 1) return null; const [nd, ne] = V[v], n = 17 + 4 * v;
  const bits = []; const put = (x, l) => { for (let i = l - 1; i >= 0; i--) bits.push(x >> i & 1); }; put(4, 4); put(b.length, 8); b.forEach((x) => put(x, 8)); for (let i = 0; i < 4 && bits.length < nd * 8; i++) bits.push(0); while (bits.length % 8) bits.push(0); const d = []; for (let i = 0; i < bits.length; i += 8) d.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let i = 0; d.length < nd; i++) d.push(i % 2 ? 17 : 236);
  const m = Array.from({ length: n }, () => Array(n).fill(null)); const set = (r, c, x) => { if (r >= 0 && c >= 0 && r < n && c < n) m[r][c] = x; };
  const eye = (r, c) => { for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) set(r + i, c + j, +(i >= 0 && j >= 0 && i < 7 && j < 7 && (i === 0 || j === 0 || i === 6 || j === 6 || (i > 1 && i < 5 && j > 1 && j < 5)))); }; eye(0, 0); eye(0, n - 7); eye(n - 7, 0);
  if (v > 1) { const p = n - 7; for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) set(p + i, p + j, +(Math.max(Math.abs(i), Math.abs(j)) !== 1)); } for (let i = 8; i < n - 8; i++) { m[6][i] = +(i % 2 === 0); m[i][6] = +(i % 2 === 0); }
  // opmaakgegevens: niveau M (00), masker 0
  let f = 0; { let x = 0 << 10; for (let i = 14; i >= 10; i--) if (x >> i & 1) x ^= 0x537 << (i - 10); f = x ^ 0x5412; } const fb = (i) => f >> i & 1;
  for (let i = 0; i < 6; i++) { set(i, 8, fb(i)); set(8, 14 - i - (i > 5 ? 1 : 0) >= 0 ? n - 1 - i : 0, fb(i)); } set(7, 8, fb(6)); set(8, 8, fb(7)); set(8, 7, fb(8)); for (let i = 9; i < 15; i++) set(8, 14 - i, fb(i)); for (let i = 6; i < 8; i++) set(8, n - 1 - i, fb(i)); for (let i = 8; i < 15; i++) set(n - 15 + i, 8, fb(i)); m[n - 8][8] = 1;
  const all = [...d, ...ec(d, ne)].flatMap((x) => [7, 6, 5, 4, 3, 2, 1, 0].map((i) => x >> i & 1)); let k = 0, up = true; for (let c = n - 1; c > 0; c -= 2) { if (c === 6) c--; for (let i = 0; i < n; i++) { const r = up ? n - 1 - i : i; for (const cc of [c, c - 1]) if (m[r][cc] === null) m[r][cc] = (all[k++] || 0) ^ +((r + cc) % 2 === 0); } up = !up; }
  return { size: n, path: m.flatMap((row, r) => row.map((x, c) => (x ? `M${c} ${r}h1v1h-1z` : ''))).join('') };
}
