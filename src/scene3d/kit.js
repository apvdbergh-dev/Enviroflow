// 3D-gereedschapskist voor de scènes op de site: materialen, licht, lekbak, vloeistof en druppel.
// Eenheid = meter. Alles wordt in code gebouwd, behalve de mensen (src/assets/3d, gemaakt met MakeHuman, CC0).
// Werkt op de pagina én in een worker: daarom geen document of window in de scènes.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, InstancedMesh, Object3D, Color, Vector3, Matrix4, MathUtils,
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
  Vector2, Shape, ExtrudeGeometry, CanvasTexture, DoubleSide, RoundedBoxGeometry, mergeGeometries, CatmullRomCurve3, TubeGeometry, EdgesGeometry, LineSegments, LineBasicMaterial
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
export const C = { deep: 0x0A3B2C, green: 0x1c7a52, rubber: 0x17191a, strap: 0xF0561D, pvc: 0xF0561D, yellow: 0xF2B705, oil: 0xF4A900, steel: 0xb9c0bf, dark: 0x25292a, white: 0xEDEFE9, blue: 0x1f5fa8, wood: 0xc49a63 };
const matCache = new Map();
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!matCache.has(key)) {
    const { physical, ...rest } = o;
    matCache.set(key, new (physical ? MeshPhysicalMaterial : MeshStandardMaterial)({ color, roughness: .62, metalness: 0, ...rest }));
  }
  return matCache.get(key);
}
export const steel = () => mat(C.steel, { metalness: .85, roughness: .34 });
export const darkSteel = () => mat(0x4a5152, { metalness: .75, roughness: .42 });
/** Tekenvlak voor texturen: in een worker is er geen document. */
export const sheet = (w, h) => { let c; if (typeof document === 'undefined') c = new OffscreenCanvas(w, h); else { c = document.createElement('canvas'); c.width = w; c.height = h; } return c; };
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
  const c = new Color(color); const m = new MeshPhysicalMaterial({ color: c.clone().multiplyScalar(.62), roughness: .05, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.5, emissive: c.clone(), emissiveIntensity: .42, ...o });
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
/** Flexibele lekbak op ware maat, met echte banden en steunbeugels. setFold(0..1) klapt de wanden op. */
export function berm({ l, w, h, material = 'eva', text }) {
  const g = new Group(); const isPvc = material === 'pvc';
  const skin = fabric(isPvc ? C.pvc : C.rubber, isPvc ? { roughness: .4 } : { roughness: .38 });
  const strapM = mat(isPvc ? 0xd94813 : C.strap, { roughness: .42 });
  const th = .014;
  const floor = box(l, .012, w, skin); floor.position.y = .006; floor.receiveShadow = true; g.add(floor);
  const walls = [];
  const mk = (len, x, z, ry) => {
    const pivot = new Group(); pivot.position.set(x, .006, z); pivot.rotation.y = ry;
    const hinge = new Group(); pivot.add(hinge);
    const geo = new BoxGeometry(len + th, h, th, Math.max(8, Math.round(len * 6)), 3, 1); const pos = geo.attributes.position;
    seed(Math.round(len * 100) + 3);
    const ph = rnd() * 9;
    for (let i = 0; i < pos.count; i++) { const px = pos.getX(i), py = pos.getY(i) / h + .5; const n = (Math.sin(px * 5.1 + ph) + Math.sin(px * 11.3 + ph * 2)) * .006 * Math.sin(py * Math.PI * .9 + .1); pos.setZ(i, pos.getZ(i) + n); if (py > .9) pos.setY(i, pos.getY(i) + Math.sin(px * 3.7 + ph) * .004); }
    geo.computeVertexNormals();
    const wall = sh(new Mesh(geo, skin)); wall.position.y = h / 2; hinge.add(wall);
    const rim = sh(new Mesh(new CylinderGeometry(.011, .011, len + th, 8), skin)); rim.rotation.z = Math.PI / 2; rim.position.set(0, h, 0); hinge.add(rim);
    // oranje banden met steunbeugel erin
    const n = Math.max(2, Math.round(len / .52)); const sw = Math.min(.11, len / n * .28);
    const parts = []; for (let i = 0; i < n; i++) { const sx = (i + .5) / n * len - len / 2; parts.push([new BoxGeometry(sw, h * .985, .008), sx, h * .4925, th / 2 + .006]); parts.push([new BoxGeometry(sw, .008, th + .016), sx, h + .012, .001]); parts.push([new BoxGeometry(sw, h * .3, .006), sx, h * .85, -th / 2 - .005]); }
    if (n) hinge.add(merged(parts, strapM));
    pivot.hinge = hinge; g.add(pivot); walls.push(pivot); return pivot;
  };
  const front = mk(l, 0, w / 2, 0); mk(l, 0, -w / 2, Math.PI); mk(w, l / 2, 0, Math.PI / 2); mk(w, -l / 2, 0, -Math.PI / 2);
  if (text) { const lw = Math.min(.42, l * .3), lh = Math.min(.2, h * .62); const lb = label(text, lw, lh); const n = Math.max(2, Math.round(l / .52)); lb.position.set(-l / 2 + l / n, h * .5, th / 2 + .013); front.hinge.add(lb); }
  g.setFold = (u) => walls.forEach((p, i) => { const t = outBack(clamp(u * 1.45 - i * .15), .9); p.hinge.rotation.x = (1 - t) * (Math.PI / 2 - .02); });
  g.size = { l, w, h }; g.setFold(1);
  return g;
}

/* ---------- vloeistof met rimpels ---------- */
/** Vloeistofvlak; drops = [{x,z,t}] geeft kringen (t = tijd sinds inslag). */
export function liquid(l, w, color = C.oil, { opacity = 1, segs = 90, amp = 1, fade = null } = {}) {
  const m = oilMat(color, { transparent: opacity < 1 || !!fade, opacity }); if (fade) m.alphaMap = fade;
  const u = { uDrops: { value: Array.from({ length: 5 }, () => new Vector3(0, 0, -1)) }, uTime: { value: 0 }, uAmp: { value: amp }, uSwell: { value: .0012 } };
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
  mesh.setStretch = (s) => { if (Math.abs(s - last) < .004) return; last = s; const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1] / r, z = base[i * 3 + 2]; const up = Math.max(0, y); const k = 1 - s * .62 * Math.pow(up, 1.15); p.setXYZ(i, x * k, (y + s * 1.25 * up * up) * r, z * k); } p.needsUpdate = true; geo.computeVertexNormals(); };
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
  project(v) { const p = v.clone().project(this.cam); return [(p.x + 1) / 2 * this.w, (1 - p.y) / 2 * this.h, p.z < 1]; }
  render() { this.r.render(this.scene, this.cam); }
  dispose() { this.r.dispose(); this.r.forceContextLoss?.(); }
}

/* ---------- mensen ---------- */
const people = {}; let skin; export const loading = new Set(); let base = '/assets/3d/', ver = ''; export const setAssets = (b, v) => { base = b; ver = v ? '?v=' + v : ''; };
const wait = (p) => { loading.add(p); p.finally(() => loading.delete(p)).catch(() => {}); return p; };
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
