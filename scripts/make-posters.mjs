// Stilstaande beelden bij de 3D-scènes (src/assets/img/scenes/*.webp). Draaien na een wijziging aan de scènes of maten.
// Vereist Playwright (alleen op de ontwikkelmachine): PLAYWRIGHT=/pad/naar/playwright/index.mjs SHARP=/pad/naar/sharp node scripts/make-posters.mjs [slug …]
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { loadCatalog } from '../src/lib/catalog.mjs';
import { sceneFor, POSE } from '../src/lib/scene-spec.mjs';
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright'); const sharp = createRequire(import.meta.url)(process.env.SHARP || 'sharp');
const out = new URL('../src/assets/img/scenes/', import.meta.url).pathname; mkdirSync(out, { recursive: true });
const only = process.argv.slice(2); const cat = loadCatalog('nl'); const jobs = [];
const ibc2 = sceneFor(cat.products.find((p) => p.id === 'opvangbak-2-ibc'));
jobs.push(['home', 'home', { label: ['1.451 liter', '2,91 × 1,50 × 0,35 m'] }, 0, 1600, 900], ['home-m', 'home', { label: ['1.451 liter', ''], phone: true }, 0, 1080, 900], ['maatkiezer', 'picker', ibc2.spec, 1, 1200, 900]);
for (const p of cat.products) { const s = sceneFor(p); if (s) jobs.push([p.slug, s.kind, s.spec, POSE[s.kind], 1200, 900]); }
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const list = jobs.filter((j) => !only.length || only.includes(j[0])); const work = async () => { for (let j; (j = list.shift());) { const [name, kind, spec, p, w, h] = j; const pg = await b.newPage({ viewport: { width: w, height: h } });
  await pg.route('http://posters.lokaal/**', (r) => { const u = new URL(r.request().url()); return u.pathname === '/' ? r.fulfill({ contentType: 'text/html', body: '<style>html,body{margin:0;background:transparent}canvas{width:100vw;height:100vh;display:block}</style><canvas></canvas>' }) : r.fulfill({ body: readFileSync(new URL('../src' + u.pathname, import.meta.url)) }); });
  await pg.goto('http://posters.lokaal/'); await pg.addScriptTag({ content: readFileSync(new URL('../src/assets/js/scene.js', import.meta.url), 'utf8') });
  await pg.evaluate(async ([k, s, q, w, h]) => { const c = document.querySelector('canvas'); const P = await EFScene.play({ canvas: c, kind: k, spec: s, w, h, ratio: 1, full: true, goal: q, assets: '/assets/3d/', font: '/assets/fonts/archivo-latin-wdth.woff2' }); P.still(q); }, [kind, spec, p, w, h]);
  await sharp(await pg.screenshot({ omitBackground: true })).webp({ quality: 74, alphaQuality: 80 }).toFile(out + name + '.webp'); await pg.close(); } };
await Promise.all([work(), work(), work(), work()]); await b.close(); console.log(`${jobs.length} beelden klaar`);
