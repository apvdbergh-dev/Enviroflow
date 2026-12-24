// HTML rond de 3D-scènes. Tekst staat altijd gewoon in de pagina; main.js en scene.js voegen de beweging toe.
import { existsSync } from 'node:fs';
import { esc, icon } from './ui.mjs';
import { T } from '../lib/i18n.mjs';
import { POSE } from '../lib/scene-spec.mjs';

const file = (p) => existsSync(new URL('../assets' + p.replace('/assets', ''), import.meta.url));
export const poster = (name) => `/assets/img/scenes/${name}.webp`;
const json = (o) => esc(JSON.stringify(o));
const img = (name, alt, eager) => (file(poster(name)) ? `<img src="${poster(name)}" alt="${esc(alt)}" width="1200" height="900" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">` : '');

/** Scène die blijft staan terwijl de stappen ernaast meelopen met het scrollen. */
export function sceneBlock(sc, { id = 'beeld', title, name, alt, len = 340, next = '' }) {
  const pic = img(name, alt);
  return `<section class="scene scene--pin scene--side scene--${sc.kind}" id="${id}" aria-labelledby="h-${id}" data-scene="${json({ kind: sc.kind, spec: sc.spec, readout: sc.readout, from: POSE[sc.kind] })}" data-snaps="${sc.steps.map((s) => Math.min(1, s.to)).join(',')}" style="--len:${len};--n:${sc.steps.length}">
  <div class="scene__pin">
    ${pic.replace('<img ', '<img class="scene__poster" ')}
    <canvas class="scene__cv" aria-hidden="true"></canvas>
    <div class="container scene__in"><div><div class="scene__h"><h2 id="h-${id}">${esc(title)}</h2></div>
      <ol class="scene__steps">${sc.steps.map((s) => `<li data-from="${s.from}" data-to="${s.to}"><h3>${esc(s.h)}</h3><div><p>${esc(s.p)}</p></div></li>`).join('')}</ol></div></div>
    ${sc.readout ? `<p class="scene__read" aria-hidden="true" data-readout><b>${esc(sc.readout[0][0])}</b><span>${esc(sc.readout[0][1])}</span></p>` : ''}
    ${next ? `<a class="scene__skip" href="${next}">${T('Animatie overslaan', 'Skip animation')}</a>` : ''}
  </div>
</section>`;
}
/** Klein levend beeld naast de kop van een categoriepagina. */
export const headScene = (sc, name, alt) => `<div class="lead-scene__view" aria-hidden="true">${img(name, alt, true)}<canvas></canvas></div>`;
export const headAttr = (sc, from) => `data-scene="${json({ kind: sc.kind, spec: sc.spec, head: from })}"`;

/** Maatkiezer: elke keuze is een bestaande lekbak uit de webshop, met zijn echte maat, inhoud en prijs. */
export function fitTool(ctx, { id = 'maatkiezer', title, intro, tag = 'h2' }) {
  const { items, uses } = ctx.fit; const first = items.find((x) => x.use === 'ibc' && x.n === 2 && x.mat === 'eva') || items[0];
  const N = new Intl.NumberFormat(T('nl-NL', 'en-IE'));
  const opt = (name, val, label, on, extra = '') => `<label class="pick ${extra.includes('--c') ? 'pick--mat' : ''}"><input type="radio" name="fit-${name}" value="${esc(val)}"${on ? ' checked' : ''}><span>${extra}${esc(label)}</span></label>`;
  const sizes = items.filter((x) => x.mat === first.mat);
  return `<section class="section fit" id="${id}" aria-labelledby="h-${id}" data-fit>
  <div class="container">
    <div class="section-head"><${tag} id="h-${id}">${esc(title)}</${tag}><p>${intro}</p></div>
    <div class="fit__grid">
      <div class="fit__stage" data-fit-stage>${img('maatkiezer', T("Flexibele lekbak met twee IBC's, op ware schaal getekend", 'Flexible spill tray with two IBCs, drawn to scale'))}<canvas aria-hidden="true"></canvas><p class="fit__scale">${T('Op schaal. Persoon: 1,80 m.', 'To scale. Person: 1.80 m.')}</p></div>
      <div>
        <fieldset class="fit__opts"><legend>${T('Wat zet u erin?', 'What will you put in it?')}</legend><div class="fit__row">${uses.map((u) => opt('use', u.id, u.label, u.id === first.use)).join('')}</div></fieldset>
        <fieldset class="fit__opts" data-fit-sizes><legend>${T('Welke maat?', 'Which size?')}</legend><div class="fit__row">${sizes.map((x) => `<span data-use="${x.use}"${x.use === first.use ? '' : ' hidden'}>${opt('size', x.key, x.short, x.key === first.key)}</span>`).join('')}</div></fieldset>
        <fieldset class="fit__opts"><legend>${T('Welk materiaal?', 'Which material?')}</legend><div class="fit__row">${opt('mat', 'eva', 'Plus (EVA)', first.mat === 'eva', '<i style="--c:#151816"></i>')}${opt('mat', 'pvc', 'Starter (PVC)', first.mat === 'pvc', '<i style="--c:#F0561D"></i>')}</div></fieldset>
        <div class="fit__out" aria-live="polite">
          <h3 data-fit-name>${esc(first.name)}</h3>
          <dl class="fit__nums"><div><dt>${T('opvangcapaciteit', 'containment capacity')}</dt><dd data-fit-cap>${N.format(first.cap)} ${T('liter', 'litres')}</dd></div><div><dt>${T('l × b × h', 'l × w × h')}</dt><dd data-fit-dim>${esc(first.dim)}</dd></div></dl>
          <p class="fit__rule" data-fit-rule>${first.rule || ''}</p>
          <div class="price price--lg"><span class="price__amount" data-price-excl="${first.price}">${ctx.money(first.price)}</span> <span class="price__vat" data-vat-label>${ctx.t.pricesExcl}</span></div>
          <div class="btn-row"><button type="button" class="btn btn--primary" data-add-to-cart="${esc(first.id)}" data-name="${esc(first.name)}">${icon('cart')}${T('In winkelwagen', 'Add to cart')}</button><a class="btn btn--ghost" href="${first.url}" data-fit-link>${T('Bekijk deze lekbak', 'View this spill tray')}</a></div>
        </div>
      </div>
    </div>
  </div>
  <script type="application/json" data-fit-data>${JSON.stringify(items.map(({ short, ...x }) => x)).replace(/</g, '\\u003c')}</script>
</section>`;
}
