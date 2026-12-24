// Kwaliteitscontrole op de build: één H1, unieke title/description, geldige JSON-LD, geen dode interne links,
// canonical naar zichzelf, kloppende hreflang, een volledige sitemap en geen doorverwijzingsketens.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const dist = new URL('../dist/', import.meta.url).pathname;
const pages = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.html')) pages.push(p); } })(dist);

const errors = []; const titles = new Map(); const descs = new Map(); const info = new Map();
const BASE = JSON.parse(readFileSync(new URL('../src/data/site.json', import.meta.url), 'utf8')).baseUrl.replace(/\/$/, '');
for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const rel = '/' + file.slice(dist.length).replace(/index\.html$/, '');
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) errors.push(`${rel}: ${h1} × <h1>`);
  const noindex = html.includes('noindex');
  // Canonical moet naar de pagina zelf wijzen (anders vraagt de pagina Google om een ándere pagina te tonen).
  const canonical = html.match(/<link rel="canonical" href="([^"]+)">/)?.[1];
  if (!noindex && canonical !== BASE + rel) errors.push(`${rel}: canonical wijst naar ${canonical || '(geen)'} in plaats van naar zichzelf`);
  info.set(rel, { noindex, canonical, alternates: [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((m) => [m[1], m[2]]) });
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  const desc = html.match(/<meta name="description" content="(.*?)">/)?.[1];
  if (!title || !desc) errors.push(`${rel}: title/description ontbreekt`);
  if (!noindex) {
    // Uniek binnen één taal ("Contact | EnviroFlow" mag in het Nederlands en het Engels hetzelfde zijn).
    const lang = rel.startsWith('/en/') ? 'en' : 'nl';
    const tKey = `${lang}:${title}`, dKey = `${lang}:${desc}`;
    if (titles.has(tKey)) errors.push(`${rel}: dubbele title met ${titles.get(tKey)}`); else titles.set(tKey, rel);
    if (descs.has(dKey)) errors.push(`${rel}: dubbele description met ${descs.get(dKey)}`); else descs.set(dKey, rel);
  }
  for (const m of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) { try { JSON.parse(m[1]); } catch { errors.push(`${rel}: ongeldige JSON-LD`); } }
  for (const m of html.matchAll(/srcset="([^"]+)"/g)) {
    for (const part of m[1].split(',')) { const u = part.trim().split(/\s+/)[0]; if (u.startsWith('/') && !existsSync(join(dist, u))) errors.push(`${rel}: ontbrekende srcset ${u}`); }
  }
  for (const m of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    const u = m[1];
    const target = join(dist, u);
    const ok = existsSync(target) && (statSync(target).isFile() || existsSync(join(target, 'index.html')));
    if (!ok) errors.push(`${rel}: dode link ${u}`);
  }
  for (const m of html.matchAll(/<img (?![^>]*alt=)[^>]*>/g)) errors.push(`${rel}: img zonder alt ${m[0].slice(0, 60)}`);
  // Prijsverwijzingen ({prijs:product-id}) en andere invulvelden moeten bij het bouwen zijn ingevuld.
  for (const m of html.matchAll(/\{(?:prijs:[a-z0-9-]+|aantal|vanafprijs)\}/g)) errors.push(`${rel}: niet ingevuld ${m[0]}`);
  for (const m of html.matchAll(/<input [^>]*id="([^"]+)"/g)) {
    const id = m[1]; if (!html.includes(`for="${id}"`) && !/type="(hidden|checkbox|radio)"/.test(m[0])) errors.push(`${rel}: input #${id} zonder label`);
  }
}
// een kapot script legt winkelwagen, menu en animaties stil: altijd eerst op schrijffouten controleren
for (const f of readdirSync(join(dist, 'assets/js')).filter((x) => x.endsWith('.js'))) { try { execFileSync(process.execPath, ['--check', join(dist, 'assets/js', f)], { stdio: 'pipe' }); } catch (e) { errors.push(`/assets/js/${f}: schrijffout in het script (${String(e.stderr).split('\n').find((l) => /Error/.test(l))})`); } }
for (const f of ['llms.txt', 'google-shopping.xml', 'sitemap.xml']) { const p = join(dist, f); if (existsSync(p) && /\{(?:prijs:[a-z0-9-]+|aantal|vanafprijs)\}/.test(readFileSync(p, 'utf8'))) errors.push(`/${f}: niet ingevulde verwijzing`); }
// Hreflang: elke taalversie moet bestaan, indexeerbaar zijn en terugverwijzen (anders negeert Google de koppeling).
for (const [rel, pg] of info) {
  if (pg.noindex) continue;
  for (const [lang, href] of pg.alternates) {
    const target = info.get(href.replace(BASE, ''));
    if (!href.startsWith(BASE) || !target) { errors.push(`${rel}: hreflang ${lang} wijst naar een niet-bestaande pagina ${href}`); continue; }
    if (target.noindex) errors.push(`${rel}: hreflang ${lang} wijst naar een noindex-pagina ${href}`);
    if (!target.alternates.some(([, h]) => h === BASE + rel)) errors.push(`${rel}: hreflang ${lang} (${href}) verwijst niet terug`);
  }
}
// Sitemap: alleen bestaande, indexeerbare pagina's waarvan de canonical gelijk is aan het adres, en geen enkele indexeerbare pagina vergeten.
if (existsSync(join(dist, 'sitemap.xml'))) {
  const locs = [...readFileSync(join(dist, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  for (const loc of locs) {
    const pg = info.get(loc.replace(BASE, ''));
    if (!pg) errors.push(`sitemap: pagina bestaat niet: ${loc}`);
    else if (pg.noindex) errors.push(`sitemap: noindex-pagina in de sitemap: ${loc}`);
    else if (pg.canonical !== loc) errors.push(`sitemap: canonical wijkt af voor ${loc}`);
  }
  const inMap = new Set(locs);
  for (const [rel, pg] of info) if (!pg.noindex && !rel.endsWith('.html') && !inMap.has(BASE + rel)) errors.push(`sitemap: indexeerbare pagina ontbreekt: ${rel}`);
}
// Doorverwijzingen (_redirects): het doel moet een bestaande pagina zijn, en het oude adres mag niet meer bestaan.
if (existsSync(join(dist, '_redirects'))) {
  for (const line of readFileSync(join(dist, '_redirects'), 'utf8').split('\n').filter(Boolean)) {
    const [from, to] = line.split(/\s+/);
    const target = join(dist, to.replace(':splat', ''));
    if (!(existsSync(target) && (statSync(target).isFile() || existsSync(join(target, 'index.html'))))) errors.push(`_redirects: doel bestaat niet: ${to}`);
    const old = join(dist, from.replace(/\/\*$/, ''));
    if (!from.includes('.') && existsSync(join(old, 'index.html'))) errors.push(`_redirects: oud adres bestaat nog: ${from}`);
  }
  // Geen ketens: een doel mag zelf niet weer doorverwijzen (elke extra stap kost tijd en linkwaarde).
  const lines = readFileSync(join(dist, '_redirects'), 'utf8').split('\n').filter(Boolean).map((l) => l.split(/\s+/));
  const sources = new Set(lines.map(([from]) => from));
  for (const [from, to] of lines) if (!to.includes(':splat') && (sources.has(to) || sources.has(to.replace(/\/$/, '')))) errors.push(`_redirects: keten ${from} → ${to} → …`);
}
const unique = [...new Set(errors)];
console.log(`${pages.length} pagina's gecontroleerd, ${unique.length} problemen`);
unique.slice(0, 80).forEach((e) => console.log(' - ' + e));
process.exit(unique.length ? 1 : 0);
