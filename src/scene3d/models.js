// Modellen op ware grootte, opgebouwd uit eenvoudige vormen.
import * as K from './kit.js';
const { Group, Mesh, BoxGeometry, CylinderGeometry, TorusGeometry, SphereGeometry, RoundedBoxGeometry, PlaneGeometry, LatheGeometry, Vector2, Shape, ExtrudeGeometry, CatmullRomCurve3, TubeGeometry, Vector3, mat, box, cyl, at, grp, merged, sh, C, lerp, clamp, outCubic, smooth, steel, darkSteel, fabric } = K;

const bolt = (r = .012, h = .014) => new CylinderGeometry(r, r, h, 6);
const pipe = (pts, r, m, s = 40) => sh(new Mesh(new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p)), false, 'catmullrom', .25), s, r, 12), m));

/* ================= AGGREGAAT ================= */
/** Aggregaat 2,2 × 0,95 × 1,35 m. setExplode(0..1) schuift de onderdelen uit elkaar. */
export function generator({ detail = true } = {}) {
  const g = new Group(); const parts = [];
  const white = mat(C.white, { roughness: .34, clearcoat: .5, physical: true, emissive: 0xe8efe9, emissiveIntensity: .2 }), green = mat(C.green, { roughness: .42 }), dk = mat(C.dark, { roughness: .55 }), blk = mat(0x111415, { roughness: .7 }), cast = mat(0x2c6a50, { roughness: .5, metalness: .25 }), alu = mat(0xc7cbc7, { metalness: .8, roughness: .38 }), st = steel(), ds = darkSteel(), copper = mat(0xb8622b, { metalness: .85, roughness: .32 }), yel = mat(C.yellow, { roughness: .4 });
  const part = (o, dx, dy, dz, a = 0, b = 1, spin = 0) => { o.userData.home = o.position.clone(); o.userData.d = [dx, dy, dz]; o.userData.t = [a, b]; o.userData.spin = spin; o.userData.r0 = o.rotation.clone(); parts.push(o); g.add(o); return o; };

  // onderstel met brandstoftank
  const base = grp(box(2.2, .16, .95, dk, .03), at(box(2.06, .05, .84, blk, .01), 0, .105, 0));
  if (detail) { base.add(merged([-.86, -.3, .3, .86].flatMap((x) => [[new BoxGeometry(.16, .075, .02), x, -.01, .472], [new BoxGeometry(.16, .075, .02), x, -.01, -.472]]), blk)); base.add(at(cyl(.045, .045, .05, yel), -.95, .11, .33)); }
  part(at(base, 0, .1, 0), 0, -.34, 0, .1, .7);

  // motorblok
  const eng = new Group();
  eng.add(box(.86, .4, .44, cast, .035), at(box(.84, .13, .36, alu, .025), 0, .265, 0), at(box(.78, .09, .26, green, .035), 0, .37, 0), at(box(.72, .14, .34, blk, .04), 0, -.265, 0));
  if (detail) {
    eng.add(merged(Array.from({ length: 8 }, (_, i) => [bolt(.014, .02), -.33 + (i % 4) * .22, .42, i < 4 ? .09 : -.09]), st));
    eng.add(merged(Array.from({ length: 4 }, (_, i) => [new CylinderGeometry(.05, .05, .06, 18), -.3 + i * .2, .02, .235, Math.PI / 2, 0, 0]), ds));
    eng.add(merged(Array.from({ length: 5 }, (_, i) => [new BoxGeometry(.018, .3, .02), -.36 + i * .18, 0, .23]), cast));
    // inlaat- en uitlaatspruitstuk
    eng.add(merged([[new CylinderGeometry(.04, .04, .72, 16), 0, .27, -.27, 0, 0, Math.PI / 2], ...Array.from({ length: 4 }, (_, i) => [new CylinderGeometry(.028, .028, .11, 12), -.27 + i * .18, .27, -.21, Math.PI / 2, 0, 0])], mat(0x8a5a3c, { metalness: .6, roughness: .55 })));
    eng.add(pipe([[-.38, .3, .2], [-.1, .33, .25], [.2, .3, .25], [.4, .22, .23]], .014, blk), pipe([[-.3, .1, .26], [-.05, .16, .3], [.12, .06, .3], [.2, -.04, .26]], .009, copper));
    const pulley = grp(at(cyl(.12, .12, .05, ds), 0, 0, 0, 0, 0, Math.PI / 2), at(cyl(.07, .07, .07, st), .01, 0, 0, 0, 0, Math.PI / 2)); eng.add(at(pulley, .46, -.05, 0));
    eng.add(at(grp(at(cyl(.07, .07, .05, st), 0, 0, 0, 0, 0, Math.PI / 2)), .46, .18, .12));
    const belt = sh(new Mesh(new TorusGeometry(.135, .012, 8, 40), blk)); belt.scale.set(1, 1.35, 1); eng.add(at(belt, .475, .05, .03, 0, Math.PI / 2, 0));
  }
  part(at(eng, .12, .62, 0), 0, .3, 0, .18, .9);

  // oliefilter: hier ontstaat de druppel
  const filt = grp(cyl(.062, .062, .15, mat(0xf4f4ee, { roughness: .35 }), 32), at(cyl(.0635, .0635, .035, yel, 32), 0, .02, 0), at(cyl(.066, .066, .018, ds, 32), 0, .083, 0), at(cyl(.05, .062, .016, mat(0xe6e6df, { roughness: .4 }), 32), 0, -.082, 0));
  part(at(filt, -.02, .47, .3), 0, .2, .62, .3, .95); g.filter = filt;

  // radiateur met ventilator
  const rad = new Group(); rad.add(box(.09, .74, .8, blk, .015), at(box(.11, .06, .82, alu, .012), 0, .38, 0), at(box(.11, .06, .82, alu, .012), 0, -.38, 0));
  if (detail) rad.add(merged(Array.from({ length: 26 }, (_, i) => [new BoxGeometry(.004, .68, .006), .049, 0, -.375 + i * .03]), alu), at(cyl(.035, .035, .03, st), 0, .425, .2));
  part(at(rad, .92, .64, 0), .62, 0, 0, .12, .85);
  const fan = new Group(); fan.add(at(cyl(.06, .06, .06, ds), 0, 0, 0, 0, 0, Math.PI / 2));
  for (let i = 0; i < 7; i++) { const b = box(.012, .23, .085, yel, .005); const h = new Group(); at(b, 0, .165, 0, 0, .55, 0); h.add(b); h.rotation.x = i / 7 * Math.PI * 2; fan.add(h); }
  part(at(fan, .74, .62, 0), .3, 0, 0, .2, .9, 5); g.fan = fan;

  // dynamo
  const alt = new Group(); alt.add(at(cyl(.24, .24, .46, green, 40), 0, 0, 0, 0, 0, Math.PI / 2), at(cyl(.255, .255, .05, dk, 40), .24, 0, 0, 0, 0, Math.PI / 2), at(cyl(.2, .235, .07, dk, 40), -.265, 0, 0, 0, 0, Math.PI / 2));
  if (detail) { alt.add(merged(Array.from({ length: 20 }, (_, i) => { const a = i / 20 * Math.PI * 2; return [new BoxGeometry(.36, .02, .012), 0, Math.cos(a) * .247, Math.sin(a) * .247, a, 0, 0]; }), green)); const coil = sh(new Mesh(new TorusGeometry(.15, .04, 10, 40), copper)); alt.add(at(coil, -.29, 0, 0, 0, Math.PI / 2, 0)); alt.add(at(box(.24, .13, .2, dk, .02), 0, .28, 0)); }
  part(at(alt, -.62, .58, 0), -.66, .1, 0, .15, .9);

  // uitlaat en luchtfilter
  const exh = grp(at(cyl(.085, .085, .52, ds), 0, 0, 0, 0, 0, Math.PI / 2), pipe([[.26, 0, 0], [.36, 0, 0], [.41, .06, 0], [.41, .15, 0]], .032, ds), at(cyl(.09, .09, .02, st), -.2, 0, 0, 0, 0, Math.PI / 2), at(cyl(.09, .09, .02, st), .2, 0, 0, 0, 0, Math.PI / 2));
  part(at(exh, .18, 1.0, -.2), .05, .62, -.42, .08, .8);
  const air = grp(at(cyl(.1, .1, .26, blk, 32), 0, 0, 0, 0, 0, Math.PI / 2), at(cyl(.104, .104, .03, yel, 32), .08, 0, 0, 0, 0, Math.PI / 2), pipe([[-.13, 0, 0], [-.22, -.02, -.03], [-.24, -.12, -.12]], .035, blk));
  part(at(air, -.3, 1.0, .16), -.2, .72, .3, .08, .8);

  // bedieningspaneel
  const pan = grp(box(.05, .36, .5, dk, .015)); const scr = new Mesh(new PlaneGeometry(.2, .12), new K.MeshStandardMaterial({ color: 0x0d3b2c, emissive: 0x39d98a, emissiveIntensity: .55, roughness: .3 })); pan.add(at(scr, -.027, .07, -.08, 0, -Math.PI / 2, 0));
  if (detail) pan.add(at(cyl(.034, .034, .03, mat(0xd8261c, { roughness: .35 })), -.035, .08, .15, 0, 0, Math.PI / 2), merged(Array.from({ length: 6 }, (_, i) => [new CylinderGeometry(.013, .013, .02, 14), -.03, -.07 - Math.floor(i / 3) * .055, -.14 + (i % 3) * .06, 0, 0, Math.PI / 2]), st));
  part(at(pan, -1.02, .92, 0), -.62, .22, 0, .05, .8);

  // omkasting: dak, zijkanten en kopse kanten
  const roof = grp(box(2.16, .07, .93, white, .03)); if (detail) { roof.add(g.hook = at(sh(new Mesh(new TorusGeometry(.07, .014, 10, 24, Math.PI), st)), 0, .035, 0), at(box(.3, .012, .3, blk, .004), .62, .04, 0), at(merged(Array.from({ length: 7 }, (_, i) => [new BoxGeometry(.26, .012, .012), 0, 0, -.12 + i * .04]), ds), .62, .05, 0)); }
  part(at(roof, 0, 1.345, 0), 0, 1.32, 0, 0, .7);
  const side = (z) => { const s = Math.sign(z); const p = grp(box(2.12, 1.1, .035, white, .012), at(box(2.122, .1, .037, green, .006), 0, -.36, 0));
    if (detail) { for (const x of [-.55, .5]) p.add(at(merged(Array.from({ length: 11 }, (_, i) => [new BoxGeometry(.46, .016, .02), 0, i * .042 - .2, 0, .5 * s, 0, 0]), dk), x, .18, .02 * s)); p.add(at(box(.012, 1.06, .006, dk), 0, 0, .02 * s), at(box(.03, .12, .03, dk, .008), -.1, -.12, .03 * s), at(box(.03, .12, .03, dk, .008), .1, -.12, .03 * s)); } return p; };
  g.front = part(at(side(1), 0, .765, .455), 0, -1.02, 1.3, 0, .75); part(at(side(-1), 0, .765, -.455), 0, .06, -1.16, 0, .75);
  const end = (x) => { const s = Math.sign(x); const p = grp(box(.035, 1.1, .9, white, .012), at(box(.037, .1, .902, green, .006), 0, -.36, 0)); if (detail && s > 0) p.add(at(merged(Array.from({ length: 16 }, (_, i) => [new BoxGeometry(.02, .016, .62), 0, i * .045 - .3, 0, 0, 0, -.5]), dk), .02, .08, 0)); return p; };
  part(at(end(1), 1.065, .765, 0), 1.25, 0, 0, 0, .75); part(at(end(-1), -1.065, .765, 0), -1.2, 0, 0, 0, .75);

  g.setExplode = (u) => { for (const o of parts) { const [a, b] = o.userData.t; const t = smooth(clamp((u - a) / (b - a))); const h = o.userData.home, d = o.userData.d; o.position.set(h.x + d[0] * t, h.y + d[1] * t, h.z + d[2] * t); if (o.userData.spin) o.rotation.x = o.userData.spin * t + (g.fanSpin || 0); } };
  g.parts = parts; g.H = 1.4; g.setExplode(0); return g;
}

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
function cabTruck(color) {
  const g = new Group(); const b = mat(color, { roughness: .3, physical: true, clearcoat: .8 }), gl = mat(0x0b1518, { roughness: .08, metalness: .3 }), dk = mat(0x1d2223, { roughness: .6 });
  const s = new Shape(); s.moveTo(-1.1, .75); s.lineTo(1.05, .75); s.lineTo(1.1, 1.65); s.quadraticCurveTo(1.04, 2.5, .8, 3.02); s.quadraticCurveTo(.72, 3.18, .45, 3.2); s.lineTo(-1.1, 3.2); s.closePath();
  const geo = new ExtrudeGeometry(s, { depth: 2.3, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 3 }); geo.translate(0, 0, -1.15); g.add(sh(new Mesh(geo, b)));
  const ws = at(box(.05, .86, 2.02, gl, .02), .985, 2.28, 0, 0, 0, .23); g.add(ws); for (const z of [1.2, -1.2]) g.add(at(box(.85, .68, .04, gl, .02), .36, 2.25, z), at(box(.16, .42, .1, dk, .03), 1.12, 2.35, z * 1.15));
  g.add(at(box(.12, .62, 2, dk, .03), 1.08, 1.32, 0), at(box(.2, .34, 2.42, dk, .05), 1.05, .72, 0)); for (const z of [.88, -.88]) g.add(at(box(.06, .16, .4, mat(0xfff7dd, { emissive: 0xffe9a8, emissiveIntensity: .7 }), .03), 1.13, .98, z));
  return g;
}
/** Tankwagen (kind 'tank') of vrachtwagen met zeil (kind 'truck'); L = totale lengte. */
export function lorry({ L = 8.6, kind = 'tank', color = C.green } = {}) {
  const g = new Group(); const dk = mat(0x222829, { roughness: .6 }); const long = L > 11;
  g.add(at(cabTruck(color), L / 2 - 1.2, 0, 0)); g.add(at(box(L - 1.6, .22, .9, dk, .02), -.8, .95, 0));
  const bl = L - 2.75, bx = -L / 2 + bl / 2 + .05;
  if (kind === 'tank') {
    const sk = mat(0xdfe4e1, { metalness: .55, roughness: .22, physical: true, clearcoat: .5 }); const t = sh(new Mesh(new K.CapsuleGeometry(1.08, bl - 1.3, 14, 44), sk)); t.scale.set(1, 1, 1.1); g.add(at(t, bx, 2.18, 0, 0, 0, Math.PI / 2));
    t.scale.set(.96, 1, 1.12); for (let i = 0; i < Math.max(3, Math.round(bl / 1.7)); i++) { const n = Math.max(3, Math.round(bl / 1.7)); const rr = sh(new Mesh(new TorusGeometry(1.1, .022, 8, 56), steel())); rr.scale.set(1.12, .96, 1); g.add(at(rr, bx - (bl - 1.6) / 2 + i * (bl - 1.6) / (n - 1), 2.18, 0, 0, Math.PI / 2, 0)); }
    g.add(at(box(bl * .7, .06, .5, dk, .01), bx, 3.24, 0)); for (const o of [-.22, .1]) g.add(at(cyl(.22, .22, .12, steel()), bx + bl * o, 3.3, 0)); g.add(at(box(bl * .9, .16, 2.0, dk, .02), bx, 1.12, 0));
  } else {
    const c = grp(box(bl, 2.65, 2.48, mat(C.yellow, { roughness: .55, bumpMap: K.wrinkleTex(), bumpScale: 1 }), .05), at(box(bl + .04, .09, 2.52, dk, .02), 0, 1.33, 0), at(box(bl + .04, .12, 2.52, dk, .02), 0, -1.33, 0)); const n = Math.round(bl / .8); c.add(merged(Array.from({ length: n }, (_, i) => [new BoxGeometry(.04, 2.55, 2.5), -bl / 2 + .3 + i * (bl - .6) / (n - 1), 0, 0]), mat(0xd29f05, { roughness: .6 }))); g.add(at(c, bx, 2.62, 0));
  }
  const ax = long ? [L / 2 - 1.45, L / 2 - 4.6, -L / 2 + 1.1, -L / 2 + 2.35, -L / 2 + 3.6] : [L / 2 - 1.45, -L / 2 + 1.1, -L / 2 + 2.35];
  for (const x of ax) for (const z of [1.08, -1.08]) g.add(at(wheel(.5, .34), x, .5, z));
  g.H = 3.5; g.L = L; return g;
}
/** Personenauto / bestelbus (van) uit een zijaanzicht. */
export function car({ van = false, color = 0xe9ece7 } = {}) {
  const g = new Group(); const L = van ? 5 : 4.5, W = van ? 1.95 : 1.8; const b = mat(color, { roughness: .24, physical: true, clearcoat: 1 }), gl = mat(0x0c1417, { roughness: .06, metalness: .4 }), dk = mat(0x1b1f20, { roughness: .6 });
  const prof = van ? [[-2.45, .42], [-2.48, 2.0], [-2.38, 2.26], [.7, 2.3], [1.25, 2.12], [1.85, 1.34], [2.38, 1.12], [2.5, .78], [2.46, .42]] : [[-2.2, .4], [-2.24, .9], [-2.02, 1.02], [-1.55, 1.08], [-1.02, 1.42], [-.3, 1.5], [.42, 1.42], [1.12, 1.02], [1.95, .86], [2.2, .68], [2.2, .4]];
  const s = new Shape(); s.moveTo(...prof[0]); s.splineThru(prof.slice(1, -1).map((q) => new Vector2(...q))); s.lineTo(...prof[prof.length - 1]); s.closePath();
  const geo = new ExtrudeGeometry(s, { depth: W - .24, bevelEnabled: true, bevelSize: .1, bevelThickness: .12, bevelSegments: 5, curveSegments: 40 }); geo.translate(0, 0, -(W - .24) / 2); const po = geo.attributes.position; const y0 = van ? 1.2 : .95, yt = van ? 2.3 : 1.5; for (let i = 0; i < po.count; i++) { const k = clamp((po.getY(i) - y0) / (yt - y0)); po.setZ(i, po.getZ(i) * (1 - k * (van ? .08 : .2))); } geo.computeVertexNormals(); g.add(sh(new Mesh(geo, b)));
  const win = (pts, z) => { const q = new Shape(pts.map((v) => new Vector2(...v))); const e = new ExtrudeGeometry(q, { depth: .02, bevelEnabled: false }); const m = sh(new Mesh(e, gl), false, false); m.position.z = z; m.rotation.x = Math.sign(z) * -(van ? .07 : .28); return m; };
  if (van) for (const z of [W / 2 - .035, -W / 2 + .015]) g.add(at(win([[.35, 1.38], [1.62, 1.38], [1.1, 2.02], [.35, 2.06]], z), 0, 0, z)); else for (const z of [1, -1]) { const m = win([[-1.3, 0], [.86, 0], [.36, .32], [-.3, .4], [-.92, .33]], z); m.position.set(0, 1.04, z > 0 ? W / 2 - .05 : -W / 2 + .035); g.add(m); }
  g.add(van ? at(box(.03, .82, W * .78, gl, .01), 1.62, 1.72, 0, 0, 0, .7) : at(box(.03, .74, W * .72, gl, .01), .84, 1.23, 0, 0, 0, 1.05));
  if (!van) g.add(at(box(.03, .66, W * .7, gl, .01), -1.36, 1.26, 0, 0, 0, -.98));
  g.add(at(box(L * .93, .2, W * .96, dk, .06), 0, .4, 0)); const X = L / 2 - .92; for (const x of [X, -X]) for (const z of [W / 2 - .1, -W / 2 + .1]) { g.add(at(cyl(.41, .41, .24, mat(0x070909), 28), x, .37, z * .985, Math.PI / 2, 0, 0), at(wheel(.34, .23), x, .34, z + Math.sign(z) * .035)); }
  for (const z of [W * .36, -W * .36]) g.add(at(box(.08, .11, .34, mat(0xffffff, { emissive: 0xfff3cc, emissiveIntensity: .8 }), .03), L / 2 - (van ? .06 : .09), van ? .92 : .7, z), at(box(.06, .12, .3, mat(0xa51212, { emissive: 0x770000, emissiveIntensity: .5 }), .02), -L / 2 + (van ? 0 : .0), van ? 1.05 : .82, z));
  g.H = van ? 2.3 : 1.5; g.L = L; return g;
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
export function person(color = C.yellow, h = 1.8) {
  const g = new Group(); const b = mat(color, { roughness: .6 }), d = mat(0x21302b, { roughness: .7 }), s = mat(0xd9a37e, { roughness: .7 }); const k = h / 1.8; const J = (r, l, m) => sh(new Mesh(new K.CapsuleGeometry(r, l, 8, 18), m));
  g.add(at(J(.075, .66, d), 0, .44, .1), at(J(.075, .66, d), 0, .44, -.1), at(J(.165, .36, b), 0, 1.16, 0), at(J(.055, .48, b), .03, 1.12, .24, .13, 0, .1), at(J(.055, .48, b), .03, 1.12, -.24, -.13, 0, .1), at(box(.35, .035, .37, mat(0xe9eee9, { roughness: .4 }), .012), 0, 1.12, 0)); const hd = sh(new Mesh(new SphereGeometry(.115, 28, 20), s)); g.add(at(hd, 0, 1.6, 0)); const hm = sh(new Mesh(new SphereGeometry(.135, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), mat(C.white, { roughness: .35 }))); g.add(at(hm, 0, 1.635, 0), at(cyl(.155, .155, .012, mat(C.white, { roughness: .35 }), 28), .02, 1.636, 0));
  g.scale.setScalar(k); g.H = h; return g;
}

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
