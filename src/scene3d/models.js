// Modellen op ware grootte, opgebouwd uit eenvoudige vormen.
import * as K from './kit.js';
import { alloy, cab, car } from './vehicles.js';
export { car };
export { generator, load as loadGenerator } from './generator.js';
const { Group, Mesh, BoxGeometry, CylinderGeometry, TorusGeometry, SphereGeometry, RoundedBoxGeometry, PlaneGeometry, LatheGeometry, Vector2, Shape, ExtrudeGeometry, CatmullRomCurve3, TubeGeometry, Vector3, mat, box, cyl, at, grp, merged, sh, C, lerp, clamp, outCubic, smooth, steel, darkSteel, fabric } = K;

const bolt = (r = .012, h = .014) => new CylinderGeometry(r, r, h, 6);
const pipe = (pts, r, m, s = 40) => sh(new Mesh(new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p)), false, 'catmullrom', .25), s, r, 12), m));

/* ================= VERPAKKINGEN ================= */
let ibcProto;
/** IBC van 1.000 liter: 1,20 × 1,00 × 1,16 m, met pallet, kooi en kraan. */
export function ibc() {
  if (!ibcProto) {
    const g = new Group(); const tankM = mat(0xeef2ee, { roughness: .32, transparent: true, opacity: .86, physical: true, clearcoat: .3 }); const st = steel(), blk = mat(0x1c1f20, { roughness: .7 });
    g.add(merged([[new BoxGeometry(1.2, .025, 1), 0, .1375, 0], [new BoxGeometry(1.2, .02, 1), 0, .012, 0], ...[-.53, 0, .53].flatMap((x) => [-.42, 0, .42].map((z) => [new BoxGeometry(.13, .11, .14), x, .07, z]))], blk));
    const inner = box(1.1, .55, .9, mat(0xd9e2dc, { roughness: .4 }), .06); g.add(at(inner, 0, .45, 0));
    g.add(at(box(1.13, .95, .93, tankM, .09, 4), 0, .635, 0));
    const bars = []; const r = .009; const V = new CylinderGeometry(r, r, .97, 6), HX = new CylinderGeometry(r, r, 1.19, 6), HZ = new CylinderGeometry(r, r, .99, 6);
    for (let i = 0; i <= 8; i++) { const x = -.59 + i * 1.18 / 8; bars.push([V, x, .64, .492], [V, x, .64, -.492]); }
    for (let i = 1; i < 7; i++) { const z = -.492 + i * .984 / 7; bars.push([V, .592, .64, z], [V, -.592, .64, z]); }
    for (let j = 0; j <= 5; j++) { const y = .165 + j * .19; for (const z of [.496, -.496]) bars.push([HX, 0, y, z, 0, 0, Math.PI / 2]); for (const x of [.596, -.596]) bars.push([HZ, x, y, 0, Math.PI / 2, 0, 0]); }
    for (const z of [-.25, .25]) bars.push([HX, 0, 1.125, z, 0, 0, Math.PI / 2]);
    g.add(merged(bars, st)); g.add(at(cyl(.115, .115, .04, blk, 28), 0, 1.125, 0), at(cyl(.1, .1, .02, mat(0x2b3032), 6), 0, 1.15, 0));
    g.add(at(cyl(.04, .04, .1, blk), 0, .23, .52, Math.PI / 2, 0, 0), at(box(.12, .018, .03, mat(C.blue, { roughness: .4 }), .006), 0, .275, .545));
    const pl = at(box(.36, .26, .008, st, .003), -.3, .82, .505); g.add(pl);
    ibcProto = g;
  }
  const c = ibcProto.clone(); c.H = 1.16; return c;
}
let drumGeo;
export function drum(color = C.blue) {
  if (!drumGeo) { const p = []; const R = .29, H = .88; const push = (r, y) => p.push(new Vector2(r, y)); push(0, 0); push(R - .02, 0); push(R, .012); for (const y of [.29, .59]) { push(R, y - .03); push(R + .014, y); push(R, y + .03); } push(R, H - .02); push(R + .008, H - .01); push(R, H); push(R - .02, H - .008); push(R - .03, H - .03); push(0, H - .03); drumGeo = new LatheGeometry(p, 40); }
  const g = grp(sh(new Mesh(drumGeo, mat(color, { roughness: .34, clearcoat: .4, physical: true })))); g.add(at(cyl(.035, .035, .02, steel(), 16), .16, .862, 0), at(cyl(.022, .022, .02, steel(), 16), -.17, .862, 0)); g.H = .88; return g;
}
export function jerrycan(color = 0xf0f2ec) { const b = mat(color, { roughness: .4 }); const g = grp(at(box(.24, .3, .16, b, .03), 0, .16, 0), at(merged([[new BoxGeometry(.13, .025, .035), -.03, .365, 0], [new BoxGeometry(.025, .06, .035), -.09, .34, 0], [new BoxGeometry(.025, .06, .035), .03, .34, 0]], b), 0, 0, 0), at(cyl(.024, .024, .035, mat(0xc1261c, { roughness: .4 }), 18), .08, .335, 0)); g.H = .38; return g; }

/** Magazijnstelling met vaten en jerrycans. */
export function rack(l = 2.3, d = .95) {
  const g = new Group(); const up = mat(0x1c4f8c, { roughness: .45, metalness: .3 }), be = mat(C.strap, { roughness: .45 }), wd = mat(C.wood, { roughness: .8 }); const p = [];
  for (const x of [-l / 2, l / 2]) { for (const z of [-d / 2, d / 2]) p.push([new BoxGeometry(.08, 2.6, .07), x, 1.3, z]); for (let i = 0; i < 5; i++) p.push([new BoxGeometry(.03, .03, d * 1.12), x, .3 + i * .5, 0, i % 2 ? .45 : -.45, 0, 0]); }
  g.add(merged(p, up)); const b = []; for (const y of [.62, 1.62]) for (const z of [-d / 2, d / 2]) b.push([new BoxGeometry(l, .1, .045), 0, y, z]); g.add(merged(b, be)); g.add(merged([.69, 1.69].map((y) => [new BoxGeometry(l - .1, .022, d), 0, y, 0]), wd));
  for (let i = 0; i < 3; i++) g.add(at(drum(i === 1 ? 0x1c7a52 : C.blue), -.72 + i * .72, .7, 0)); for (let i = 0; i < 6; i++) g.add(at(jerrycan(i % 3 === 1 ? 0xf2b705 : 0xf0f2ec), -.85 + i * .34, 1.7, i % 2 * .12 - .06));
  g.H = 2.6; return g;
}

/* ================= VOERTUIGEN ================= */
const tyre = () => mat(0x15181a, { roughness: .85 });
function wheel(r = .5, w = .3) { const g = grp(at(cyl(r, r, w, tyre(), 32), 0, 0, 0, Math.PI / 2, 0, 0), at(cyl(r * .56, r * .56, w + .012, mat(0xaeb5b3, { metalness: .7, roughness: .4 }), 28), 0, 0, 0, Math.PI / 2, 0, 0), at(cyl(r * .2, r * .2, w + .05, darkSteel(), 16), 0, 0, 0, Math.PI / 2, 0, 0)); return g; }
/** Tankwagen (kind 'tank') of vrachtwagen met zeil (kind 'truck'); L = totale lengte. */
export function lorry({ L = 8.6, kind = 'tank', color = C.green } = {}) {
  const g = new Group(); const dk = mat(0x222829, { roughness: .6 }); const long = L > 11;
  g.add(at(cab(color), L / 2 - 1.2, 0, 0)); g.add(at(box(L - 1.6, .22, .9, dk, .02), -.8, .95, 0));
  const bl = L - 2.75, bx = -L / 2 + bl / 2 + .05;
  if (kind === 'tank') {
    const sk = mat(0xdfe4e1, { metalness: .55, roughness: .22, physical: true, clearcoat: .5 }); const t = sh(new Mesh(new K.CapsuleGeometry(1.08, bl - 1.3, 14, 44), sk)); t.scale.set(1, 1, 1.1); g.add(at(t, bx, 2.18, 0, 0, 0, Math.PI / 2));
    t.scale.set(.96, 1, 1.12); for (let i = 0; i < Math.max(3, Math.round(bl / 1.7)); i++) { const n = Math.max(3, Math.round(bl / 1.7)); const rr = sh(new Mesh(new TorusGeometry(1.1, .022, 8, 56), steel())); rr.scale.set(1.12, .96, 1); g.add(at(rr, bx - (bl - 1.6) / 2 + i * (bl - 1.6) / (n - 1), 2.18, 0, 0, Math.PI / 2, 0)); }
    g.add(at(box(bl * .7, .06, .5, dk, .01), bx, 3.24, 0)); for (const o of [-.22, .1]) g.add(at(cyl(.22, .22, .12, steel()), bx + bl * o, 3.3, 0)); g.add(at(box(bl * .9, .16, 2.0, dk, .02), bx, 1.12, 0));
  } else {
    const c = grp(box(bl, 2.65, 2.48, mat(C.yellow, { roughness: .55, bumpMap: K.wrinkleTex(), bumpScale: 1 }), .05), at(box(bl + .04, .09, 2.52, dk, .02), 0, 1.33, 0), at(box(bl + .04, .12, 2.52, dk, .02), 0, -1.33, 0)); const n = Math.round(bl / .8); c.add(merged(Array.from({ length: n }, (_, i) => [new BoxGeometry(.04, 2.55, 2.5), -bl / 2 + .3 + i * (bl - .6) / (n - 1), 0, 0]), mat(0xd29f05, { roughness: .6 }))); g.add(at(c, bx, 2.62, 0));
  }
  const ax = long ? [L / 2 - 1.45, L / 2 - 4.6, -L / 2 + 1.1, -L / 2 + 2.35, -L / 2 + 3.6] : [L / 2 - 1.45, -L / 2 + 1.1, -L / 2 + 2.35];
  for (const x of ax) for (const z of [1.08, -1.08]) g.add(at(alloy(.5, .34, 8), x, .5, z));
  g.H = 3.5; g.L = L; return g;
}
export function motorcycle() {
  const g = new Group(); const st = steel(), dk = mat(0x1a1d1e, { roughness: .5 }), pa = mat(C.green, { roughness: .2, physical: true, clearcoat: 1 }), se = mat(0x0f1112, { roughness: .8 });
  for (const x of [.72, -.72]) { const t = sh(new Mesh(new TorusGeometry(.265, .065, 16, 48), tyre())); g.add(at(t, x, .33, 0), at(sh(new Mesh(new TorusGeometry(.2, .012, 8, 40), st)), x, .33, 0), at(cyl(.05, .05, .13, st), x, .33, 0, Math.PI / 2, 0, 0), at(cyl(.12, .12, .008, st, 32), x, .33, .06, Math.PI / 2, 0, 0)); const sp = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2; return [new CylinderGeometry(.006, .006, .17, 6), x + Math.cos(a) * .12, .33 + Math.sin(a) * .12, 0, 0, 0, a + Math.PI / 2]; }); g.add(merged(sp, st)); }
  for (const z of [.075, -.075]) g.add(at(cyl(.022, .022, .72, st), .6, .66, z, 0, 0, .32), pipe([[-.72, .33, z], [-.4, .37, z], [-.12, .42, z]], .024, dk), pipe([[.44, .92, z * .4], [.1, .7, z], [-.1, .42, z], [.2, .28, z], [.38, .5, z * .6], [.44, .88, z * .3]], .02, dk), pipe([[.1, .72, z], [-.35, .75, z], [-.62, .84, z]], .017, dk));
  g.add(at(box(.36, .3, .26, dk, .05), .1, .45, 0), at(cyl(.09, .1, .22, st), .2, .62, 0, 0, 0, -.4), merged(Array.from({ length: 6 }, (_, i) => [new BoxGeometry(.2, .008, .2), .2 + i * .012, .55 + i * .03, 0, 0, 0, -.4]), st));
  const tank = sh(new Mesh(new SphereGeometry(1, 32, 24), pa)); tank.scale.set(.29, .135, .145); g.add(at(tank, .2, .87, 0, 0, 0, -.12)); const seat = sh(new Mesh(new K.CapsuleGeometry(.1, .42, 8, 20), se)); seat.scale.set(1, 1, 1); g.add(at(seat, -.3, .84, 0, 0, 0, Math.PI / 2 - .12)); g.add(at(box(.24, .09, .15, pa, .04), -.66, .9, 0, 0, 0, .25));
  g.add(pipe([[.42, 1.0, .36], [.5, 1.04, .22], [.5, 1.0, 0], [.5, 1.04, -.22], [.42, 1.0, -.36]], .014, dk), at(cyl(.022, .022, .13, se), .4, .995, .37, Math.PI / 2, 0, 0), at(cyl(.022, .022, .13, se), .4, .995, -.37, Math.PI / 2, 0, 0)); const hl = sh(new Mesh(new SphereGeometry(.1, 28, 20), dk)); g.add(at(hl, .63, .88, 0), at(cyl(.085, .085, .02, mat(0xfffbe8, { emissive: 0xffe9a8, emissiveIntensity: .8 }), 28), .71, .88, 0, 0, 0, Math.PI / 2));
  g.add(pipe([[.24, .5, .12], [.3, .25, .15], [0, .2, .17], [-.5, .27, .19], [-.85, .36, .2]], .03, st), at(cyl(.045, .04, .36, st), -.72, .33, .195, 0, 0, Math.PI / 2 - .2)); g.H = 1.1; g.L = 2.1; return g;
}
/** Persoon van 1,80 m, als schaalfiguur. */
/** vakman (klembord), spuiter (lans), pak (beschermend pak) of pak-spuiter */
export const person = (name) => K.human(name);

/* ================= FLEXIBELE TANK (kussen) ================= */
/** Kussenvormige tank. set(l, w, h) past maat en vulhoogte aan. */
export function pillow({ color = 0x8b9591, seams = true } = {}) {
  const N = 72, g = new Group(); const geo = new PlaneGeometry(2, 2, N, N); geo.rotateX(-Math.PI / 2); const base = Float32Array.from(geo.attributes.position.array); const m = fabric(color, { roughness: .42, bumpScale: 2.2, side: K.DoubleSide }); const top = sh(new Mesh(geo, m)); g.add(top); const bot = sh(new Mesh(geo.clone(), m)); g.add(bot);
  const seam = seams ? sh(new Mesh(new K.BufferGeometry(), mat(new K.Color(color).multiplyScalar(.7).getHex(), { roughness: .5 })), false, true) : null;
  const vent = grp(at(cyl(.06, .075, .05, mat(0x1d2122)), 0, .02, 0), pipe([[0, .03, 0], [0, .15, 0], [.03, .2, 0], [.13, .205, 0]], .042, mat(0x1d2122, { roughness: .5 }))); const valve = grp(at(cyl(.09, .09, .03, steel()), 0, 0, 0, Math.PI / 2, 0, 0), at(cyl(.055, .055, .2, steel()), 0, 0, .1, Math.PI / 2, 0, 0), at(cyl(.075, .075, .05, mat(C.strap, { roughness: .4 })), 0, 0, .21, Math.PI / 2, 0, 0), at(box(.16, .02, .03, mat(0xc1261c), .008), 0, .09, .1)); g.add(vent, valve);
  // hoogteprofiel: steile, ronde randen en een vlakke, bolle bovenkant
  const prof = (x, z) => Math.pow(Math.max(0, (1 - Math.pow(Math.abs(x), 5)) * (1 - Math.pow(Math.abs(z), 5))), .5) * (1 - .1 * (x * x + z * z) * .5);
  g.set = (l, w, h) => {
    const p = geo.attributes.position, q = bot.geometry.attributes.position; const k = Math.min(1, h / 1.1); const rimY = h * .3;
    for (let i = 0; i < p.count; i++) { const x = base[i * 3], z = base[i * 3 + 2]; const f = prof(x, z); const bulge = 1 - .035 * k * (1 - f); const rip = (Math.sin(x * l * 2.2) * Math.sin(z * w * 1.9)) * .012 * (1 - k * .5) * f; p.setXYZ(i, x * l / 2 * bulge, rimY + (h - rimY) * f + rip, z * w / 2 * bulge); q.setXYZ(i, x * l / 2 * bulge, rimY * (1 - Math.min(1, f * 2.4)) + .004, z * w / 2 * bulge); }
    p.needsUpdate = q.needsUpdate = true; geo.computeVertexNormals(); bot.geometry.computeVertexNormals();
    vent.position.set(-l * .16, h * .985, 0); valve.position.set(l * .28, Math.max(.09, h * .3), w / 2 * .985); const s = clamp(l / 7, .55, 1.5); vent.scale.setScalar(s); valve.scale.setScalar(s); g.size = { l, w, h };
  };
  if (color !== undefined) g.set(4, 3, .6); g.material = m; return g;
}
export { pipe, wheel };
