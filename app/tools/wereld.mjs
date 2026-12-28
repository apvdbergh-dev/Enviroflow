// Maakt public/js/landenlijst.js (Nederlandse naam en middelpunt) en public/js/wereld.js (omtrek). Alleen nodig als de landen ooit wijzigen.
// Gebruik: in een lege map  npm i world-atlas@2.0.2 topojson-client@3.1.0 topojson-simplify@3.0.3 d3-geo@3.1.1 i18n-iso-countries@7.14.0  en daar:  node <pad>/app/tools/wereld.mjs
// Bron: Natural Earth (publiek domein) via world-atlas; Nederlandse namen uit Intl (CLDR).
import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const need = createRequire(process.cwd() + '/'); const { feature } = need('topojson-client'), { presimplify, simplify } = need('topojson-simplify'), iso = need('i18n-iso-countries'); const { geoCentroid, geoArea } = await import(need.resolve('d3-geo'));
const nl = new Intl.DisplayNames(['nl'], { type: 'region' }), en = new Intl.DisplayNames(['en'], { type: 'region' }); const W = 10000;
const X = (lng) => (lng + 180) / 360 * W, Y = (lat) => { const r = Math.max(-84, Math.min(84, lat)) * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * W; };
const laad = (f, w) => { const t = simplify(presimplify(need(f)), w); return new Map(feature(t, t.objects.countries).features.map((x) => [x.id ? iso.numericToAlpha2(x.id) : x.properties.name === 'Kosovo' ? 'XK' : '', x])); };
const fijn = laad('world-atlas/countries-50m.json', .006), grof = laad('world-atlas/countries-110m.json', .12), klein = laad('world-atlas/countries-50m.json', 0); const polys = (g) => (!g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []);
const inEu = (g) => { const [x, y] = geoCentroid(g); return x > -26 && x < 46 && y > 34 && y < 72; };
const pad = (g, min) => polys(g).map((p) => { const ring = p[0].map(([x, y]) => [Math.round(X(x)), Math.round(Y(y))]).filter((q, i, l) => !i || q[0] !== l[i - 1][0] || q[1] !== l[i - 1][1]); if (ring.length < 4) return ''; const xs = ring.map((r) => r[0]), ys = ring.map((r) => r[1]); if ((Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys)) < min || Math.max(...xs) - Math.min(...xs) > W * .9) return ''; let [px, py] = ring[0], d = `M${px} ${py}l`; const o = []; for (const [x, y] of ring.slice(1, -1)) { o.push(`${x - px} ${y - py}`); [px, py] = [x, y]; } return d + o.join(' ').replace(/ -/g, '-') + 'z'; }).join('');
const uit = []; for (const [k, f] of klein) {
  if (!k || k === 'AQ') continue; const eu = inEu(f) || ['RU', 'TR', 'MA', 'DZ', 'TN'].includes(k); const g = (eu ? fijn.get(k) : grof.get(k)) || null; const groot = polys(f.geometry).map((c) => ({ type: 'Polygon', coordinates: c })).sort((a, b) => geoArea(b) - geoArea(a))[0]; const [lng, lat] = geoCentroid(groot);
  uit.push([k, nl.of(k), en.of(k), +lat.toFixed(2), +lng.toFixed(2), g ? pad(g.geometry, eu ? 9 : 60) : '']);
}
uit.sort((a, b) => a[1].localeCompare(b[1], 'nl'));
const schrijf = (f, t) => writeFileSync(fileURLToPath(new URL('../public/js/' + f, import.meta.url)), '// Gemaakt door app/tools/wereld.mjs; niet met de hand aanpassen.\n' + t);
schrijf('landenlijst.js', `// [code, naam, Engelse naam, breedte, lengte]\nexport const LANDEN = ${JSON.stringify(uit.map((l) => l.slice(0, 5))).replace(/\],\[/g, '],\n[')};\n`);
schrijf('wereld.js', `// Omtrek van elk land in een vierkant van ${W} bij ${W} (Mercator). Bron: Natural Earth, publiek domein.\nexport const W = ${W};\nexport const OMTREK = ${JSON.stringify(Object.fromEntries(uit.filter((l) => l[5]).map((l) => [l[0], l[5]]))).replace(/","/g, '",\n"')};\n`);
console.log(uit.length, 'landen', (JSON.stringify(uit).length / 1024).toFixed(0) + ' KB');
