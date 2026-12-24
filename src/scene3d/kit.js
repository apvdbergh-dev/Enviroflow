// 3D-gereedschapskist voor de scènes op de site: materialen, licht, lekbak, vloeistof en druppel.
// Eenheid = meter. Alles wordt in code gebouwd, behalve de mensen (src/assets/3d, gemaakt met MakeHuman, CC0).
// Werkt op de pagina én in een worker: daarom geen document of window in de scènes.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, InstancedMesh, Object3D, Color, Vector3, Vector4, Matrix4, MathUtils,
  MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, ShadowMaterial, DirectionalLight, HemisphereLight,
  BoxGeometry, PlaneGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, CapsuleGeometry, LatheGeometry, BufferGeometry,
  BufferAttribute, Texture, Float32BufferAttribute, Vector2, Shape, ExtrudeGeometry, CanvasTexture, SRGBColorSpace, RepeatWrapping,
  PMREMGenerator, NeutralToneMapping, PCFSoftShadowMap, DoubleSide, EdgesGeometry, LineSegments, LineBasicMaterial, CatmullRomCurve3, TubeGeometry
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export {
  Group, Mesh, InstancedMesh, Object3D, Color, Vector3, Matrix4, MathUtils, MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial,
  BoxGeometry, PlaneGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, CapsuleGeometry, LatheGeometry, BufferGeometry, Float32BufferAttribute,
  Vector2, Vector4, Shape, ExtrudeGeometry, CanvasTexture, BufferAttribute, SRGBColorSpace, RepeatWrapping, DoubleSide, RoundedBoxGeometry, mergeGeometries, CatmullRomCurve3, TubeGeometry, EdgesGeometry, LineSegments, LineBasicMaterial
};

/* ---------- rekenhulp ---------- */
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (p, a, b) => clamp((p - a) / (b - a));
export const smooth = (t) => t * t * (3 - 2 * t);
export const outCubic = (t) => 1 - Math.pow(1 - t, 3);
export const inCubic = (t) => t * t * t;
export const outBack = (t, s = 1.4) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
/** Vloeiende waarde door sleutelpunten [[p, waarde], …]; waarde = getal of array. */
export function track(keys, p) {
  if (p <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (p <= keys[i][0]) {
      const t = smooth((p - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])); const a = keys[i - 1][1], b = keys[i][1];
      return Array.isArray(a) ? a.map((v, k) => lerp(v, b[k], t)) : lerp(a, b, t);
    }
  }
  return keys[keys.length - 1][1];
}
let seedV = 7; export const seed = (s) => { seedV = s; };
export const rnd = () => { seedV = (seedV * 16807) % 2147483647; return (seedV - 1) / 2147483646; };

/* ---------- materialen ---------- */
export const C = { deep: 0x0A3B2C, green: 0x1c7a52, rubber: 0x17191a, strap: 0xF0561D, pvc: 0xF0561D, yellow: 0xF2B705, oil: 0xD98A06, steel: 0xb9c0bf, dark: 0x25292a, white: 0xEDEFE9, blue: 0x1f5fa8, wood: 0xc49a63 };
const matCache = new Map();
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!matCache.has(key)) {
    const { physical, clearcoat = 0, ...rest } = o;
    matCache.set(key, real(color, { roughness: .62, metalness: 0, ao: false, vary: .22, tone: .035, coat: physical ? clearcoat || .01 : 0, ...rest }));
  }
  return matCache.get(key);
}
export const steel = () => mat(C.steel, { metalness: .85, roughness: .34 });
export const darkSteel = () => mat(0x4a5152, { metalness: .75, roughness: .42 });
/** Tekenvlak voor texturen: in een worker is er geen document. */
export const sheet = (w, h) => { let c; if (typeof document === 'undefined') c = new OffscreenCanvas(w, h); else { c = document.createElement('canvas'); c.width = w; c.height = h; } return c; };
let grain;
/** Naadloze ruis (drie lagen in r, g, b) voor vlekken, vuil en gietstructuur. */
function grainTex() {
  if (grain) return grain; const n = 128; const cv = sheet(n, n), x = cv.getContext('2d'); const im = x.createImageData(n, n); let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const layer = (f) => { const g = Array.from({ length: f * f }, rnd); const q = (a, b) => g[((b + f) % f) * f + ((a + f) % f)]; const e = (t) => t * t * (3 - 2 * t); return (u, v) => { const a = u * f, b = v * f, i = Math.floor(a), j = Math.floor(b), p = e(a - i), r = e(b - j); return (q(i, j) * (1 - p) + q(i + 1, j) * p) * (1 - r) + (q(i, j + 1) * (1 - p) + q(i + 1, j + 1) * p) * r; }; };
  const L = [[4, 8, 16, 32], [8, 16, 32, 64], [32, 64, 64, 64]].map((o) => o.map(layer)); const w = [.45, .28, .17, .1];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = (j * n + i) * 4; for (let c = 0; c < 3; c++) { let v = 0; for (let o = 0; o < 4; o++) v += L[c][o]((i + .5) / n, (j + .5) / n) * w[o]; im.data[k + c] = Math.max(0, Math.min(255, (v - .5) * 420 + 128)); } im.data[k + 3] = 255; }
  x.putImageData(im, 0, 0); grain = new CanvasTexture(cv); grain.wrapS = grain.wrapT = RepeatWrapping; grain.anisotropy = 4; return grain;
}
/** o: rough, metal, coat, cast (gietstructuur), vary (vlekken in de glans), dirt (vuil in de hoeken), tone (kleurverschil) */
/** 1 = eenvoudiger tekenen op trage apparaten (zie de kwaliteitstrappen in index.js) */
export const LOW = { value: 0 };
export function real(color, o = {}) {
  const { cast = 0, vary = .25, dirt = .5, tone = .08, coat = 0, ao = true, soil = 0x1a1712, extra = '', ...rest } = o; const gc = cast > 0 || ao; const M = coat ? MeshPhysicalMaterial : MeshStandardMaterial;
  const m = new M({ color, roughness: .5, vertexColors: ao, ...(coat ? { clearcoat: coat, clearcoatRoughness: .12 } : {}), ...rest }); const u = { uLow: LOW, uG: { value: grainTex() }, uK: { value: new Vector4(cast, vary, dirt, tone) }, uS: { value: new Color(soil) } };
  m.customProgramCacheKey = () => 'echt' + (coat ? 1 : 0) + (gc ? 1 : 0) + (ao ? 1 : 0) + '_' + extra.length;
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;varying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position*length(modelMatrix[0].xyz);vO=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vP;varying vec3 vO;uniform sampler2D uG;uniform float uLow;uniform vec4 uK;uniform vec3 uS;
vec3 tri(vec3 p,vec3 w){return texture2D(uG,p.yz).rgb*w.x+texture2D(uG,p.xz).rgb*w.y+texture2D(uG,p.xy).rgb*w.z;}`)
      .replace('#include <color_fragment>', `vec3 tw=pow(abs(vO),vec3(4.));tw/=(tw.x+tw.y+tw.z+1e-4);vec3 g1=vec3(.5),g2=g1;if(uLow<.5){g1=tri(vP*1.1,tw);g2=tri(vP*5.3+.37,tw);}float ao=${ao ? 'vColor.r' : '1.'};
float vuil=smoothstep(.72,.22,ao+(g2.g-.5)*.34)*uK.z;diffuseColor.rgb*=mix(1.,.55+.45*ao,.85)*(1.+(g1.r-.5)*uK.w*2.+(g2.b-.5)*uK.w);diffuseColor.rgb=mix(diffuseColor.rgb,uS,vuil);${extra}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*(1.+(g1.g-.5)*uK.y*2.+(g2.r-.5)*uK.y)+vuil*.3,.04,1.);')
      .replace('#include <normal_fragment_maps>', gc ? `#include <normal_fragment_maps>
if(uLow<.5&&uK.x>0.){vec3 q=(tri(vP*9.,tw)-.5)*1.2+(tri(vP*23.+.21,tw)-.5);normal=normalize(normal+q*uK.x*clamp(1.4-length(fwidth(vP))*260.,0.,1.));}` : '#include <normal_fragment_maps>')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=mix(.35,1.,ao);reflectedLight.indirectSpecular*=mix(.12,1.,ao*ao);'); };
  return m;
}
let wrinkle;
/** Kreukels in het weefsel als bumpmap. */
export function wrinkleTex() {
  if (wrinkle) return wrinkle;
  const n = 256, c = sheet(n, n); const x = c.getContext('2d');
  x.fillStyle = '#808080'; x.fillRect(0, 0, n, n);
  seed(11);
  for (let i = 0; i < 90; i++) {
    const px = rnd() * n, py = rnd() * n, len = 30 + rnd() * 120, a = rnd() * Math.PI, w = 4 + rnd() * 18;
    x.save(); x.translate(px, py); x.rotate(a);
    const g = x.createLinearGradient(0, -w, 0, w); const s = rnd() > .5 ? 255 : 0;
    g.addColorStop(0, `rgba(${s},${s},${s},0)`); g.addColorStop(.5, `rgba(${s},${s},${s},${.1 + rnd() * .16})`); g.addColorStop(1, `rgba(${s},${s},${s},0)`);
    x.fillStyle = g; x.fillRect(-len / 2, -w, len, w * 2); x.restore();
  }
  wrinkle = new CanvasTexture(c); wrinkle.wrapS = wrinkle.wrapT = RepeatWrapping; wrinkle.anisotropy = 8; return wrinkle;
}
export const fabric = (color, o = {}) => mat(color, { roughness: .46, bumpMap: wrinkleTex(), bumpScale: 1.6, ...o });
/** Glanzende vloeistof: van binnen licht, naar de rand toe dieper van kleur. */
export function oilMat(color = C.oil, o = {}) {
  const c = new Color(color); const m = new MeshPhysicalMaterial({ color: c.clone().multiplyScalar(.62), roughness: .05, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.5, emissive: c.clone(), emissiveIntensity: .3, ...o });
  m.userData.core = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= pow(clamp(dot(normalize(vViewPosition), normal),0.,1.),1.6);'); };
  m.onBeforeCompile = m.userData.core; return m;
}

/** Label met tekst (canvas). */
export function label(lines, w = .34, h = .22, { bg = '#F4F5F0', fg = '#0A3B2C' } = {}) {
  const c = sheet(512, Math.round(512 * h / w)); const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.fillStyle = fg; x.textBaseline = 'middle';
  const k = c.height / (lines.length * 1.35 + .4);
  lines.forEach((l, i) => { let s = i === 0 ? k * 1.12 : k * .7; x.font = `800 ${s}px Archivo, Arial, sans-serif`; while (x.measureText(l).width > c.width * .88 && s > 8) { s *= .94; x.font = `800 ${s}px Archivo, Arial, sans-serif`; } x.fillText(l, c.width * .06, k * (.85 + i * 1.3)); });
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  return new Mesh(new PlaneGeometry(w, h), new MeshStandardMaterial({ map: t, roughness: .55 }));
}

/* ---------- bouwstenen ---------- */
export function box(w, h, d, m, r = 0, seg = 3) { const o = new Mesh(r ? new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new BoxGeometry(w, h, d), m); return sh(o); }
export function cyl(r1, r2, h, m, s = 28) { return sh(new Mesh(new CylinderGeometry(r1, r2, h, s), m)); }
export function sh(o, cast = true, recv = true) { o.castShadow = cast; o.receiveShadow = recv; return o; }
export function at(o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; }
export function grp(...c) { const g = new Group(); g.add(...c); return g; }
/** Voegt losse vormen samen tot één mesh (sneller tekenen). parts: [geometry, x, y, z, rx, ry, rz] */
export function merged(parts, m) {
  const o = new Object3D();
  const gs = parts.map(([g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0]) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.updateMatrix(); const c = (g.index ? g.toNonIndexed() : g.clone()); c.applyMatrix4(o.matrix); return c; });
  return sh(new Mesh(mergeGeometries(gs.map((g) => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g; })), m));
}

/* ---------- lekbak ---------- */
/** Flexibele lekbak op ware maat: één doorlopende wand met ronde hoeken, plooien en opgelaste banden. setFold(0..1) klapt de wand op. */
export function berm({ l, w, h, material = 'eva', text }) {
  const g = new Group(); const isPvc = material === 'pvc'; const color = isPvc ? 0xe9480f : 0x14171a, strap = isPvc ? 0xf06414 : 0xdc4309; const R = .045, TH = .006;
  const sides = [[l, w / 2, 0], [w, l / 2, Math.PI / 2], [l, w / 2, Math.PI], [w, l / 2, -Math.PI / 2]]; const step = Math.max(.045, (l + w) * 2 / 320); const NC = 5, UP = 7; const cols = [];
  seed(Math.round(l * 100) + 3); const ph = [rnd() * 9, rnd() * 9, rnd() * 9];
  sides.forEach(([len, off, ry], si) => { const n = Math.max(2, Math.round(len / .52)); const q = []; const e = len / 2 - R; const m = Math.max(4, Math.round(2 * e / step)); for (let i = NC; i > 0; i--) q.push([-e, -i / NC * Math.PI / 4]); for (let i = 0; i <= m; i++) q.push([-e + 2 * e * i / m, 0]); for (let i = 1; i <= NC; i++) q.push([e, i / NC * Math.PI / 4]);
    q.forEach(([x, a], i) => { const lx = x + Math.sin(a) * R, lz = off - R + Math.cos(a) * R; const c = Math.cos(ry), s = Math.sin(ry), nx = Math.sin(a), nz = Math.cos(a); const px = lx * c + lz * s, pz = -lx * s + lz * c; const phi = (lx + len / 2) / len * n; const edge = Math.min(1, (e - Math.abs(x)) / .25); const dip = Math.abs(((phi % 1) + 1) % 1 - .5) * 2; cols.push({ px, pz, nx: nx * c + nz * s, nz: -nx * s + nz * c, si, phi, pitch: len / n, s: lx, end: i === q.length - 1, start: i === 0, corner: 1 - clamp(edge), dip, lab: si === 0 && text ? Math.exp(-Math.pow((lx + l / 2 - l / n) / .26, 4)) : 0 }); }); });
  // rijen: buitenkant omhoog, over de rand, binnenkant omlaag
  const rows = []; for (let i = 0; i <= UP; i++) rows.push([i / UP, 1]); rows.push([1.012, .55], [1.012, -.55]); for (let i = UP; i >= 0; i--) rows.push([i / UP, -1]); const NR = rows.length, NK = cols.length; const nv = NR * NK; const pos = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), st = new Float32Array(nv * 4); const base = []; const idx = [];
  cols.forEach((c, i) => { rows.forEach(([v, sd], j) => { const k = i * NR + j; uv[k * 2] = c.px + c.pz * 1.3; uv[k * 2 + 1] = v * h; st.set([c.phi, c.pitch, v, sd], k * 4); const calm = 1 - c.lab * .95; const t = c.s + c.si * 7.3; const bulge = (Math.sin(t * 4.7 + ph[0]) * .5 + Math.sin(t * 9.1 + ph[1] + v * 1.7) * .3 + Math.sin(t * 17.3 + ph[2] - v * 2.6) * .2) * .0085 * Math.sin(Math.min(1, v) * Math.PI * .82 + .1); const pinch = c.corner * (Math.sin(v * 7 + ph[1] + c.phi * 8) * .006 + .007 * v); base.push({ y: v * h - (v > .5 ? (1 - Math.cos(c.dip * Math.PI)) * .5 * .0085 * (v - .5) * 2 * calm : 0) - c.corner * .012 * v * v, o: bulge * calm + pinch + v * .012 * calm - (sd < 0 ? TH : sd < 1 ? TH * (1 - sd) / 2 : 0) }); if (i < NK - 1 && !(c.end && cols[i + 1].start) && j < NR - 1) { const a = k, b = k + NR; idx.push(a, b, a + 1, a + 1, b, b + 1); } }); });
  const geo = new BufferGeometry(); geo.setAttribute('position', new BufferAttribute(pos, 3)); geo.setAttribute('uv', new BufferAttribute(uv, 2)); geo.setAttribute('aBand', new BufferAttribute(st, 4)); geo.setIndex(idx);
  const sw = Math.min(.11, Math.min(l, w, .52 * 2) * .2); const m = real(color, { roughness: isPvc ? .42 : .36, coat: isPvc ? .15 : .35, ao: false, vary: .55, tone: .08, bumpMap: wrinkleTex(), bumpScale: 2.2 }); const core = m.onBeforeCompile;
  m.customProgramCacheKey = () => 'bak'; m.onBeforeCompile = (s) => { core(s); s.uniforms.uBand = { value: new Color(strap) }; s.uniforms.uSw = { value: sw }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aBand;varying vec4 vBand;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBand=aBand;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vBand;uniform vec3 uBand;uniform float uSw;').replace('#include <roughnessmap_fragment>', `float bd=abs(fract(vBand.x)-.5)*vBand.y-uSw*.5;float bw=max(fwidth(bd),1e-5);float inn=step(vBand.w,-.6);float lo=(vBand.z-.7);float band=clamp(.5-bd/bw,0.,1.)*mix(1.,clamp(lo/max(fwidth(lo),1e-5)+.5,0.,1.),inn);
float las=smoothstep(.0045,.001,abs(bd+.006))*band;float rand=smoothstep(.006,.0,bd)*(1.-band);diffuseColor.rgb=mix(diffuseColor.rgb*(1.-rand*.45),uBand*(1.+(g1.r-.5)*.16)*(1.-las*.22),band);
float zoom=smoothstep(.0035,.001,abs(vBand.z*${h.toFixed(3)}-${(h - .022).toFixed(3)}))*(1.-inn);diffuseColor.rgb*=1.-zoom*.3;float voet=mix(smoothstep(-.02,.22,vBand.z)*.5+.5,smoothstep(-.1,1.,vBand.z)*.65+.35,inn);diffuseColor.rgb*=voet;
#include <roughnessmap_fragment>
roughnessFactor=mix(roughnessFactor,.46,band);`); };
  const wall = sh(new Mesh(geo, m)); m.shadowSide = DoubleSide; wall.frustumCulled = false; g.add(wall);
  const fgeo = new PlaneGeometry(l - .01, w - .01, Math.min(60, Math.round(l * 10)), Math.min(40, Math.round(w * 10))); fgeo.rotateX(-Math.PI / 2); { const p = fgeo.attributes.position, u = fgeo.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, .008 + (Math.sin(x * 5 + ph[0]) * Math.sin(z * 6 + ph[1]) + 1) * .0022); u.setXY(i, x, z); } fgeo.computeVertexNormals(); }
  g.add(sh(new Mesh(fgeo, fabric(color, { roughness: .4, bumpScale: 2 })), false, true));
  let front = null; if (text) { const lw = Math.min(.42, l * .3), lh = Math.min(.2, h * .62); const lb = label(text, lw, lh); const n = Math.max(2, Math.round(l / .52)); front = at(new Group(), 0, 0, w / 2); lb.position.set(-l / 2 + l / n, h * .5, .0105); front.add(lb); g.add(front); }
  let last = -1; g.setFold = (u) => { if (u === last) return; last = u; const th = sides.map((_, i) => (1 - outBack(clamp(u * 1.45 - i * .15), .9)) * (Math.PI / 2 - .02)); const nrm = cols.map((c, i) => { const nb = (c.si + (c.nx * Math.cos(sides[c.si][2]) - c.nz * Math.sin(sides[c.si][2]) > 0 ? 1 : 3)) % 4; const f = c.corner > .99 ? clamp((Math.atan2(Math.abs(c.nx * Math.cos(sides[c.si][2]) - c.nz * Math.sin(sides[c.si][2])), .0001 + Math.abs(c.nx * Math.sin(sides[c.si][2]) + c.nz * Math.cos(sides[c.si][2])))) / (Math.PI / 4)) * .5 : 0; return lerp(th[c.si], th[nb], f); });
    cols.forEach((c, i) => { const a = nrm[i], sn = Math.sin(a), cs = Math.cos(a); for (let j = 0; j < NR; j++) { const b = base[i * NR + j]; const out = b.y * sn + b.o * cs, y = b.y * cs - b.o * sn; pos.set([c.px + c.nx * out, .004 + Math.max(0, y), c.pz + c.nz * out], (i * NR + j) * 3); } }); geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    const N = geo.attributes.normal; for (let i = 0; i < NK; i++) if (cols[i].end) { const k = (i + 1) % NK; for (let j = 0; j < NR; j++) { const a = i * NR + j, b = k * NR + j; const x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), q = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / q, y / q, z / q); N.setXYZ(b, x / q, y / q, z / q); } } if (front) front.rotation.x = th[0]; };
  g.size = { l, w, h }; g.setFold(1); return g;
}

/* ---------- vloeistof met rimpels ---------- */
/** Vloeistofvlak; drops = [{x,z,t}] geeft kringen (t = tijd sinds inslag). */
export function liquid(l, w, color = C.oil, { opacity = 1, segs = 90, amp = 1, fade = null, wall = 0, wallColor = 0x0b0d0e } = {}) {
  const m = oilMat(color, { transparent: opacity < 1 || !!fade, opacity }); if (fade) m.alphaMap = fade;
  const u = { uDrops: { value: Array.from({ length: 5 }, () => new Vector3(0, 0, -1)) }, uTime: { value: 0 }, uAmp: { value: amp }, uSwell: { value: .0012 }, uBox: { value: new Vector3(l / 2, wall, w / 2) }, uWall: { value: new Color(wallColor) } };
  m.onBeforeCompile = (s) => {
    m.userData.core(s); Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
uniform vec3 uDrops[5]; uniform float uTime; uniform float uAmp; uniform float uSwell;
float efH(vec2 p){ float h = sin(p.x*3.1+uTime*1.3)*uSwell + sin(p.y*4.3-uTime*1.1)*uSwell;
 for(int i=0;i<5;i++){ float t=uDrops[i].z; if(t<0.) continue; float d=length(p-uDrops[i].xy); float front=t*1.05; float env=smoothstep(front+.03,front-.05,d)*exp(-t*1.15)*exp(-d*.75);
  h+= -cos((d-front)*30.)*.021*env; h+= exp(-d*d*90.)*sin(t*13.)*exp(-t*3.6)*.075; }
 return h*uAmp; }`)
      .replace('#include <beginnormal_vertex>', `vec2 efp=position.xz; float efe=.012; float h0=efH(efp); vec3 objectNormal=normalize(vec3(h0-efH(efp+vec2(efe,0.)),efe,h0-efH(efp+vec2(0.,efe))));`)
      .replace('#include <begin_vertex>', 'vec3 transformed=vec3(position); transformed.y+=max(h0,.016-modelMatrix[3].y);');
  };
  const base = m.onBeforeCompile; if (wall) { m.customProgramCacheKey = () => 'spiegel'; m.onBeforeCompile = (s) => { base(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc;varying vec3 vWor;').replace('#include <project_vertex>', '#include <project_vertex>\nvLoc=transformed;vWor=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc;varying vec3 vWor;uniform vec3 uBox;uniform vec3 uWall;').replace('#include <opaque_fragment>', `vec3 Vw=normalize(cameraPosition-vWor),Nw=normalize((vec4(normal,0.)*viewMatrix).xyz);vec3 Rw=reflect(-Vw,Nw);Rw.y=max(Rw.y,.02);
vec2 tt=(sign(Rw.xz)*uBox.xz-vLoc.xz)/(Rw.xz+sign(Rw.xz)*1e-4);float th=max(min(tt.x,tt.y),0.);float yh=th*Rw.y,top=uBox.y-vWor.y;float w=smoothstep(top+.012,top-.012,yh);float F=.05+.95*pow(1.-clamp(dot(Nw,Vw),0.,1.),4.);
float k=clamp(F*2.6,.12,.86);outgoingLight=mix(outgoingLight,mix(outgoingLight*1.04,outgoingLight*(1.-k)+uWall*k,w),1.);outgoingLight*=1.-.35*exp(-min(uBox.x-abs(vLoc.x),uBox.z-abs(vLoc.z))*22.);
#include <opaque_fragment>`); }; }
  const nx = Math.min(200, Math.max(24, Math.round(segs * Math.sqrt(l / w)))), nz = Math.min(200, Math.max(24, Math.round(segs * Math.sqrt(w / l))));
  const geo = new PlaneGeometry(l, w, nx, nz); geo.rotateX(-Math.PI / 2);
  const mesh = new Mesh(geo, m); mesh.receiveShadow = true; mesh.u = u;
  mesh.setDrops = (a) => { for (let i = 0; i < 5; i++) { const d = a[i]; u.uDrops.value[i].set(d ? d.x : 0, d ? d.z : 0, d ? d.t : -1); } };
  return mesh;
}
/** Druppel; stretch 0 = bol, 1 = lange traan. */
export function drop(r = .05, color = C.oil) {
  const pts = []; const N = 40; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI; pts.push(new Vector2(Math.max(.0001, Math.sin(a)) * r, -Math.cos(a) * r)); }
  const geo = new LatheGeometry(pts, 40); const base = Float32Array.from(geo.attributes.position.array); const mesh = sh(new Mesh(geo, oilMat(color)), true, false);
  let last = -1;
  mesh.setStretch = (s) => { if (Math.abs(s - last) < .004) return; last = s; const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1] / r, z = base[i * 3 + 2]; const up = Math.max(0, y); const k = 1 - s * .8 * up * up * (1.5 - .5 * up); p.setXYZ(i, x * k, (y + s * 1.7 * up * up) * r, z * k); } p.needsUpdate = true; geo.computeVertexNormals(); };
  mesh.setStretch(0); return mesh;
}

/* ---------- podium ---------- */
/** Renderer, camera, licht en schaduwvloer. De achtergrond van de pagina schijnt door het canvas heen. */
export class Stage {
  constructor(canvas, { shadow = 8, shadowOpacity = .34, env = .62, sun = 2.4, small = false } = {}) {
    this.canvas = canvas;
    this.r = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.r.toneMapping = NeutralToneMapping; this.r.toneMappingExposure = .92;
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = PCFSoftShadowMap;
    this.scene = new Scene(); this.cam = new PerspectiveCamera(32, 1, .02, 200);
    const pm = new PMREMGenerator(this.r); const room = new RoomEnvironment(); this.scene.environment = pm.fromScene(room, .04).texture; this.scene.environmentIntensity = env; pm.dispose();
    this.sun = new DirectionalLight(0xfff4e0, sun); this.sun.castShadow = true; this.sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); this.sun.shadow.bias = -.0004; this.sun.shadow.normalBias = .02; this.sun.shadow.radius = 5;
    this.scene.add(this.sun, this.sun.target, new HemisphereLight(0xffffff, 0x44584f, .7)); this.fill = new DirectionalLight(0xdfeeff, .8); this.fill.position.set(-4, 3, 9); this.scene.add(this.fill); this.setShadow(shadow); this.r.shadowMap.autoUpdate = false;
    this.floor = new Mesh(new PlaneGeometry(400, 400), new ShadowMaterial({ opacity: shadowOpacity, color: 0x00130c })); this.floor.rotation.x = -Math.PI / 2; this.floor.receiveShadow = true; this.scene.add(this.floor);
    this.target = new Vector3(); this.off = [0, 0]; this.w = this.h = 0;
  }
  setShadow(s, x = 0, y = 0, z = 0) { if (this._s === s && this._sx === x && this._sy === y) return; this._s = s; this._sx = x; this._sy = y; const c = this.sun.shadow.camera; c.left = c.bottom = -s; c.right = c.top = s; c.near = .1; c.far = s * 6; c.updateProjectionMatrix(); this.sun.position.set(x + s * .9, y + s * 1.9, z + s * 1.1); this.sun.target.position.set(x, y, z); }
  /** Afmeting in CSS-pixels; q = kwaliteitstrap (deel van de beeldpunten). */
  size(w, h, ratio = 1, min = .7) {
    if (!w || !h) return false; const dpr = Math.max(min, Math.min(ratio, w < 700 ? 2 : 1.6, 2100 / w) * (this.q || 1));
    if (w === this.w && h === this.h && dpr === this.dpr) return false;
    this.w = w; this.h = h; this.dpr = dpr; this.r.setPixelRatio(dpr); this.r.setSize(w, h, false); this.cam.aspect = w / h; return true;
  }
  /** pos/target in wereldmaat; off = beeldverschuiving (deel van de breedte/hoogte), zodat tekst naast de scène past. */
  look(pos, target, fov = 32, off = [0, 0]) {
    this.cam.fov = fov; this.cam.position.set(...pos); this.target.set(...target); this.cam.lookAt(this.target);
    // dichtbij- en veraf-grens volgen de camera: anders 'vechten' vlakken die vlak op elkaar liggen en flikkert het beeld
    const D = this.cam.position.distanceTo(this.target); this.cam.near = Math.max(.02, D * .06); this.cam.far = D * 5 + 40;
    if (off[0] || off[1]) this.cam.setViewOffset(this.w, this.h, -off[0] * this.w, -off[1] * this.h, this.w, this.h); else if (this.cam.view) this.cam.clearViewOffset();
    this.cam.updateProjectionMatrix();
  }
  /** Afstand waarop een bol met straal R net in beeld past (ook op een smal scherm). */
  fit(R, fov = 32, fx = 1, fy = 1) { const v = MathUtils.degToRad(fov) / 2; const hz = Math.atan(Math.tan(v) * this.cam.aspect); return R / Math.min(Math.sin(v) * fy, Math.sin(hz) * fx); }
  /** Kader op een smal scherm: het beeld krijgt precies de ruimte die de tekst overlaat. r = { y0, y1 } (deel van de hoogte), A = breedte/hoogte van het onderwerp.
      Geeft de beeldhoek en de verschuiving; de camera zelf staat dan altijd even ver weg, dus een stilstaand beeld van A bij 1 past er precies op. */
  frame(r, A = 1.2) { const sh = Math.max(60, Math.min((r.y1 - r.y0) * this.h, this.w / A)); return { tan: this.h / sh * Math.tan(MathUtils.degToRad(15)), y: (r.y0 + r.y1) / 2 - .5 }; }
  project(v) { const p = v.clone().project(this.cam); return [(p.x + 1) / 2 * this.w, (1 - p.y) / 2 * this.h, p.z < 1]; }
  render() { this.r.render(this.scene, this.cam); }
  dispose() { this.r.dispose(); this.r.forceContextLoss?.(); }
}

/* ---------- mensen ---------- */
const people = {}; let skin; export const loading = new Set(); let base = '/assets/3d/', ver = ''; export const setAssets = (b, v) => { base = b; ver = v ? '?v=' + v : ''; };
export const asset = (n) => fetch(base + n + ver);
export const wait = (p) => { loading.add(p); p.finally(() => loading.delete(p)).catch(() => {}); return p; };
function skinMat() {
  if (!skin) skin = fetch(base + 'mens.webp' + ver).then((r) => r.blob()).then((b) => createImageBitmap(b, { colorSpaceConversion: 'none' })).then((im) => { const t = new Texture(im); t.flipY = false; t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return new MeshStandardMaterial({ map: t, roughness: .74, vertexColors: true, alphaTest: .35 }); });
  return skin;
}
const body = (name) => people[name] || (people[name] = fetch(base + name + '.bin' + ver).then((r) => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); }).then((u) => {
  const L = new DataView(u).getUint32(0, true); const h = JSON.parse(new TextDecoder().decode(new Uint8Array(u, 4, L))); let o = 4 + L; const cut = (T, n) => { const a = new T(u, o, n); o += n * T.BYTES_PER_ELEMENT; return a; };
  const pos = cut(Int16Array, h.n * 3); o += (4 - o % 4) % 4; const uv = cut(Uint16Array, h.n * 2), idx = cut(Uint16Array, h.i), nor = cut(Int8Array, h.n * 3), ao = cut(Uint8Array, h.n); const c = new Uint8Array(h.n * 4); for (let k = 0; k < h.n; k++) { c[k * 4] = c[k * 4 + 1] = c[k * 4 + 2] = ao[k]; c[k * 4 + 3] = 255; }
  const n4 = new Int8Array(h.n * 4); for (let k = 0; k < h.n; k++) { n4[k * 4] = nor[k * 3]; n4[k * 4 + 1] = nor[k * 3 + 1]; n4[k * 4 + 2] = nor[k * 3 + 2]; }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(pos, 3, true)); g.setAttribute('normal', new BufferAttribute(n4, 4, true)); g.setAttribute('uv', new BufferAttribute(uv, 2, true)); g.setAttribute('color', new BufferAttribute(c, 4, true)); g.setIndex(new BufferAttribute(idx, 1)); return { g, h };
}));
/** Persoon van 1,80 m, gezicht naar +x. Verschijnt zodra het model binnen is; mount() wacht daarop. */
export function human(name = 'vakman') {
  const g = new Group(); g.H = 1.8; g.tip = null;
  wait(Promise.all([body(name), skinMat()]).then(([b, m]) => { const o = sh(new Mesh(b.g, m)); o.scale.setScalar(b.h.s); g.add(o); g.tip = b.h.tip; }));
  return g;
}
