// Rekent na of de bluswatertank op de luchtfoto op schaal staat. Gebruik: npm run test:terrein
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import '../src/assets/js/terrein-reken.js';
import { tankSizes } from '../src/templates/pages-terrein.mjs';

const K = globalThis.EFTerrein;
const products = JSON.parse(readFileSync(new URL('../src/data/products.json', import.meta.url), 'utf8'));
const LAT = 52.0907; // breedtegraad van de controlewaarden (Utrecht)
const near = (value, expected, margin, what) => assert.ok(Math.abs(value - expected) <= margin, `${what}: ${value}, verwacht ${expected} (± ${margin})`);
let n = 0;
const test = (name, fn) => { fn(); n++; console.log(`ok  ${name}`); };

test('zoom 20 bij Utrecht: 1 px is 0,0917 m', () => near(K.meterPerPx(LAT, 20), 0.0917, 0.00005, 'meter per pixel'));
test('tank van 300 m³ (20,50 m): 223,5 px op zoom 20 en 111,8 px op zoom 19', () => {
  const big = tankSizes(products).find((s) => s.m3 === 300);
  assert.equal(big.l, 20.5);
  near(big.l / K.meterPerPx(LAT, 20), 223.5, 0.1, 'lengte op zoom 20');
  near(big.l / K.meterPerPx(LAT, 19), 111.8, 0.1, 'lengte op zoom 19');
});
test('cos(breedtegraad) telt mee: zonder zou de tank ongeveer 40% te klein zijn', () => near(K.meterPerPx(LAT, 20) / K.meterPerPx(0, 20), 0.6144, 0.0005, 'verhouding'));
test('coördinaten naar pixels: vaste punten van Web Mercator', () => {
  assert.deepEqual(K.naarPx({ lng: 0, lat: 0 }, 0), { x: 128, y: 128 });
  near(K.naarPx({ lng: -180, lat: 85.0511287798066 }, 0).x, 0, 1e-9, 'linkerrand');
  near(K.naarPx({ lng: -180, lat: 85.0511287798066 }, 0).y, 0, 1e-6, 'bovenrand');
});
test('heen en terug rekenen geeft hetzelfde punt', () => {
  const p = { lng: 5.12202874, lat: 52.09119067 }; const x = K.naarPx(p, 21); const back = K.naarGraden(x.x, x.y, 21);
  near(back.lng, p.lng, 1e-9, 'lengtegraad'); near(back.lat, p.lat, 1e-9, 'breedtegraad');
});
test('10 meter verschuiven is op het scherm ook 10 meter', () => {
  const p = { lng: 5.12202874, lat: 52.09119067 }; const q = K.verschuif(p, 10, 10); const a = K.naarPx(p, 20), b = K.naarPx(q, 20); const s = K.meterPerPx(p.lat, 20);
  near((b.x - a.x) * s, 10, 0.001, 'naar rechts'); near((b.y - a.y) * s, 10, 0.001, 'omlaag');
  const m = K.meters(p, q); near(m.x, 10, 1e-6, 'terug in meters (x)'); near(m.y, 10, 1e-6, 'terug in meters (y)');
});
test('tekst langs de maatlijnen staat nooit op de kop', () => {
  for (let h = -720; h <= 720; h++) { const r = K.rechtop(h); assert.ok(r >= -90 && r < 90, `hoek ${h} geeft ${r}`); assert.equal(((h - r) % 180 + 180) % 180, 0); }
});
test('vrije ruimte telt aan twee kanten mee', () => assert.deepEqual(K.vlak(11, 9, 1), { l: 13, b: 11 }));
test('schaalbalk: ronde lengte die past', () => { const s = K.schaalbalk(K.meterPerPx(LAT, 19), 110); assert.equal(s.m, 20); near(s.px, 20 / K.meterPerPx(LAT, 19), 1e-9, 'balk'); });
test('tankmaten komen uit products.json', () => {
  const s = tankSizes(products);
  assert.deepEqual(s.map((x) => x.m3), [50, 100, 150, 200, 225, 250, 300]);
  assert.deepEqual([s[0].l, s[0].b, s[6].l, s[6].b], [8.78, 7.45, 20.5, 11.86]);
});
test('een onleesbare maat stopt de build met een duidelijke fout', () => {
  const broken = structuredClone(products); broken.find((p) => p.id === 'exflo-waterbase-f').sizes.rows[2][0] = 'ca. 15 bij 10';
  assert.throws(() => tankSizes(broken), /rij 3 van sizes\.rows in products\.json is niet te lezen/);
  assert.throws(() => tankSizes([]), /geen tankmaten/);
});
console.log(`\n${n} van ${n} schaaltests goed`);
