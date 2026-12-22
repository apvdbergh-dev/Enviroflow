// Het aggregaat: een uitgewerkt model met losse onderdelen (src/assets/3d/aggregaat.bin, eigen werk, gemaakt met scripts/model-aggregaat).
// Eén kleur per materiaal; ruwheid, vuil in de hoeken en gietstructuur rekent de shader uit op de plek van het onderdeel zelf.
import * as K from './kit.js';
const { Group, Mesh, at, clamp, smooth, sh, sheet, real } = K;

/* ---------- materialen ---------- */
let mats;
const M = () => mats || (mats = {
  lak: real(0xafb5b1, { roughness: .42, coat: .6, vary: .25, dirt: .12, tone: .03, soil: 0x55524a }), groen: real(0x0f4d35, { roughness: .36, coat: .7, dirt: .3 }), frame: real(0x24282a, { roughness: .55, cast: .05, dirt: .4, soil: 0x3a342a }), tank: real(0x1d2123, { roughness: .5, vary: .4, cast: .03, dirt: .5, soil: 0x3d362b }),
  zwart: real(0x121415, { roughness: .62, cast: .03, dirt: .3, soil: 0x26231d }), carter: real(0x17191a, { roughness: .42, vary: .4, dirt: .4, soil: 0x2b241a }), rubber: real(0x101112, { roughness: .78, dirt: .3, soil: 0x24211c }), motor: real(0x2f5d49, { roughness: .46, cast: .17, vary: .4, dirt: .75, tone: .14 }),
  gietijzer: real(0x4b4a47, { roughness: .7, metalness: .5, cast: .003 }), alu: real(0xa9adab, { roughness: .47, metalness: .82, cast: .13, vary: .35, dirt: .65, tone: .1 }), zink: real(0xb9b7ac, { roughness: .34, metalness: .95, vary: .4, dirt: .4 }), staal: real(0xbfc2c1, { roughness: .28, metalness: 1, dirt: .3 }), rvs: real(0xcfd2d1, { roughness: .2, metalness: 1, dirt: .25 }),
  messing: real(0xb08a3c, { roughness: .32, metalness: .95 }), koper: real(0xb06a3a, { roughness: .35, metalness: .95 }), roest: real(0x6b4a37, { roughness: .8, metalness: .45, cast: .26, vary: .3, tone: .3, soil: 0x2a1a12 }), heet: real(0x8d8175, { roughness: .42, metalness: .9, tone: .25 }), demper: real(0x9c9f9d, { roughness: .4, metalness: .85, vary: .5, tone: .16, dirt: .5 }),
  dyn: real(0x3a4145, { roughness: .52, cast: .15, vary: .35, dirt: .55, tone: .12 }), kast: real(0x9ea3a0, { roughness: .45, dirt: .15, tone: .03 }), schuim: real(0x2b2d2e, { roughness: .97, cast: .4, dirt: .2 }), schuim2: real(0x35383a, { roughness: .97, cast: .45, tone: .16, dirt: .3 }),
  filter: real(0xe9e8e0, { roughness: .3, coat: .8, dirt: .45, tone: .03, soil: 0x5a3d12 }), wit: real(0xe6e5de, { roughness: .35, dirt: .4 }), geel: real(0xe0a50c, { roughness: .4, dirt: .35 }), blauw: real(0x1c4d9c, { roughness: .4 }), rood: real(0xb3201a, { roughness: .4 }), oranje: real(0xd9641c, { roughness: .4 }), waaier: real(0xc9a227, { roughness: .5, dirt: .5, tone: .1 }),
  kern: real(0x25292a, { roughness: .6, metalness: .55, dirt: .3, extra: 'if(abs(vO.x)>.5){float f=.5+.5*sin(vP.y*1500.),t=smoothstep(.62,.9,abs(fract(vP.z*46.)-.5)*2.);float fw=clamp(1.-fwidth(vP.y*1500.)*.32,0.,1.);diffuseColor.rgb*=mix(1.,.45+f*1.1,fw);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.17,.17),t*.8);}' }), kern2: real(0x25292a, { roughness: .6, metalness: .5 }),
  scherm: new K.MeshStandardMaterial({ color: 0x07130e, roughness: .12 }), glas: new K.MeshStandardMaterial({ color: 0x9fb4ad, roughness: .04, transparent: true, opacity: .28, envMapIntensity: 1.8 })
});

/* ---------- opschriften ---------- */
const pic = (w, h, draw) => { const c = sheet(w, h); draw(c.getContext('2d'), w, h); const t = new K.CanvasTexture(c); t.colorSpace = K.SRGBColorSpace; t.anisotropy = 8; return t; };
let art;
const signs = () => art || (art = (() => {
  const tri = (x, w, f) => { x.lineJoin = 'round'; x.fillStyle = '#f2b705'; x.strokeStyle = '#141414'; x.lineWidth = w * .07; x.beginPath(); x.moveTo(w / 2, w * .1); x.lineTo(w * .93, w * .85); x.lineTo(w * .07, w * .85); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#141414'; f(x); };
  const bolt = pic(128, 128, (x, w) => tri(x, w, () => { x.beginPath(); [[70, 40], [52, 76], [64, 74], [56, 100], [80, 66], [67, 68], [76, 42]].forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p)); x.fill(); }));
  const hot = pic(128, 128, (x, w) => tri(x, w, () => { x.lineWidth = 6; x.strokeStyle = '#141414'; for (const a of [48, 64, 80]) { x.beginPath(); x.moveTo(a, 84); x.bezierCurveTo(a - 12, 74, a + 12, 66, a, 54); x.stroke(); } x.fillRect(38, 90, 52, 6); }));
  const plate = pic(256, 160, (x, w, h) => { x.fillStyle = '#c9ccca'; x.fillRect(0, 0, w, h); x.fillStyle = '#1b1f20'; x.fillRect(10, 10, w - 20, 26); x.strokeStyle = '#3b4041'; x.lineWidth = 2; for (let i = 0; i < 5; i++) { x.strokeRect(10, 44 + i * 21, 96, 17); x.strokeRect(112, 44 + i * 21, 134, 17); x.fillStyle = '#4a5051'; x.fillRect(16, 50 + i * 21, 40 + (i * 23) % 40, 5); x.fillRect(120, 50 + i * 21, 60 + (i * 37) % 55, 5); } });
  const lcd = pic(256, 170, (x, w, h) => { x.fillStyle = '#0a2a20'; x.fillRect(0, 0, w, h); x.fillStyle = '#7df0bd'; x.fillRect(12, 12, w - 24, 3); for (let i = 0; i < 3; i++) { x.globalAlpha = .55; x.fillRect(12, 28 + i * 34, 54, 7); x.globalAlpha = 1; x.fillRect(96, 26 + i * 34, 110 - i * 22, 13); x.fillRect(214, 28 + i * 34, 18, 9); } x.globalAlpha = .8; for (let i = 0; i < 22; i++) x.fillRect(14 + i * 10.4, h - 14 - 8 - Math.abs(Math.sin(i * .7)) * 20, 6, 8 + Math.abs(Math.sin(i * .7)) * 20); });
  const mk = (map, o = {}) => new K.MeshStandardMaterial({ map, roughness: .4, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, ...o });
  return { bolt: mk(bolt), hot: mk(hot), plate: mk(plate, { metalness: .5 }), lcd: new K.MeshStandardMaterial({ map: lcd, emissiveMap: lcd, emissive: 0xffffff, emissiveIntensity: .9, roughness: .15 }) };
})());
const sign = (m, w, h, x, y, z, ry = 0, rx = 0) => { const o = new Mesh(new K.PlaneGeometry(w, h), m); o.receiveShadow = true; return at(o, x, y, z, rx, ry, 0); };

/* ---------- laden ---------- */
let file;
export const load = () => file || (file = K.asset('aggregaat.bin').then((r) => { if (!r.ok) throw new Error('aggregaat'); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }).then((u) => {
  // posities, hoekpunten, richtingen en schaduw staan als verschillen achter elkaar (klein bestand); hier weer uitpakken
  const B = new Uint8Array(u), L = new DataView(u).getUint32(0, true); const h = JSON.parse(new TextDecoder().decode(B.subarray(4, 4 + L))); const gs = h.p.flatMap(([p, s, g]) => g.map(([m, n, i]) => ({ p, s, m, n, i }))); let o = 4 + L;
  const words = (len) => { const r = gs.map((g) => new Uint16Array(len(g))); for (const sh8 of [0, 8]) for (const a of r) { for (let k = 0; k < a.length; k++) a[k] |= B[o + k] << sh8; o += a.length; } return r; }; const P = words((g) => g.n * 3), I = words((g) => g.i); const parts = {};
  gs.forEach((g, j) => { g.pos = new Int16Array(g.n * 4); for (let c = 0; c < 3; c++) for (let k = 0, v = 0; k < g.n; k++) { const z = P[j][c * g.n + k]; v += z & 1 ? -(z + 1) / 2 : z / 2; g.pos[k * 4 + c] = v * 8; } let top = 0; const x = I[j]; for (let k = 0; k < x.length; k++) { const c = x[k]; x[k] = top - c; if (!c) top++; } });
  for (const g of gs) { g.nor = new Int8Array(g.n * 4); for (let c = 0; c < 3; c++) for (let k = 0, v = 0; k < g.n; k++) { v = (v + B[o++]) & 255; g.nor[k * 4 + c] = (v > 127 ? v - 256 : v) * 2; } }
  gs.forEach((g, j) => { const c = new Uint8Array(g.n * 4); for (let k = 0, v = 0; k < g.n; k++) { v = (v + B[o++]) & 255; c[k * 4] = c[k * 4 + 1] = c[k * 4 + 2] = v * 255 / 31; c[k * 4 + 3] = 255; }
    const q = new K.BufferGeometry(); q.setAttribute('position', new K.BufferAttribute(g.pos, 4, true)); q.setAttribute('normal', new K.BufferAttribute(g.nor, 4, true)); q.setAttribute('color', new K.BufferAttribute(c, 4, true)); q.setIndex(new K.BufferAttribute(I[j], 1)); (parts[g.p] ||= []).push([g.m, q, g.s * 32767 / 32760]); });
  return parts;
}));
// naam, plaats, richting bij het uit elkaar schuiven, begin en eind daarvan, draaiing
const LAYOUT = [['base', 0, .1, 0, 0, -.34, 0, .1, .7], ['eng', .12, .62, 0, 0, .3, 0, .18, .9], ['filt', -.02, .47, .3, 0, .2, .62, .3, .95], ['rad', .92, .64, 0, .62, 0, 0, .12, .85], ['fan', .74, .62, 0, .3, 0, 0, .2, .9, 5], ['alt', -.62, .58, 0, -.66, .1, 0, .15, .9], ['exh', .18, 1.08, -.2, .05, .62, -.42, .08, .8], ['air', -.3, 1.1, -.02, -.2, .72, .3, .08, .8], ['pan', -.67, 1.03, .34, -.62, .26, .1, .05, .8], ['roof', 0, 1.33, 0, 0, 1.32, 0, 0, .7], ['front', 0, .765, .455, 0, -1.02, 1.3, 0, .75], ['back', 0, .765, -.455, 0, .06, -1.16, 0, .75], ['endr', 1.075, .765, 0, 1.25, 0, 0, 0, .75], ['endl', -1.075, .765, 0, -1.2, 0, 0, 0, .75]];
/** Aggregaat 2,2 × 0,95 × 1,4 m. setExplode(0..1) schuift de onderdelen uit elkaar. */
export function generator() {
  const g = new Group(); const by = {}; const parts = LAYOUT.map(([n, x, y, z, dx, dy, dz, a, b, spin = 0]) => { const o = at(new Group(), x, y, z); Object.assign(o.userData, { home: o.position.clone(), d: [dx, dy, dz], t: [a, b], spin }); by[n] = o; g.add(o); return o; });
  const hook = new Group(); at(hook, 0, .066, 0); by.roof.add(hook); by.hook = hook; const S = signs();
  by.front.add(sign(S.bolt, .085, .085, -.12, .36, .0212), sign(S.plate, .11, .068, .9, -.24, .0212)); by.pan.add(sign(S.lcd, .096, .063, -.07, .115, .0742), sign(S.bolt, .034, .034, .125, .06, .0588)); by.alt.add(sign(S.plate, .1, .062, -.04, .095, .2235, 0, -.42), sign(S.bolt, .06, .06, -.05, .282, .1186)); by.exh.add(sign(S.hot, .07, .07, .03, .0, .0862)); by.endr.add(sign(S.hot, .075, .075, .0148, -.29, -.37, Math.PI / 2)); by.rad.add(sign(S.hot, .05, .05, .0455, .355, -.2, Math.PI / 2));
  K.wait(load().then((f) => { const m = M(); for (const [n, list] of Object.entries(f)) for (const [k, q, s] of list) { const o = sh(new Mesh(q, m[k] || m.zwart)); if (k === 'glas') { o.castShadow = false; o.renderOrder = 2; } o.scale.setScalar(s); by[n].add(o); } }));
  g.setExplode = (u) => { for (const o of parts) { const [a, b] = o.userData.t; const t = smooth(clamp((u - a) / (b - a))); const h = o.userData.home, d = o.userData.d; o.position.set(h.x + d[0] * t, h.y + d[1] * t, h.z + d[2] * t); if (o.userData.spin) o.rotation.x = o.userData.spin * t + (g.fanSpin || 0); } };
  Object.assign(g, { parts, by, hook, filter: by.filt, fan: by.fan, front: by.front, H: 1.42 }); g.setExplode(0); return g;
}
