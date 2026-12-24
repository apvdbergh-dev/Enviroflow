// De scènes. Elke scène: build(stage, spec) → { update(p, time), notes?(p) }.  p = scrollvoortgang 0..1.
import * as K from './kit.js';
import * as M from './models.js';
const { Group, Vector3, Mesh, clamp, lerp, seg, smooth, track, outCubic, inCubic, outBack, at, grp, box, cyl, mat, berm, liquid, drop, C, rnd, seed, sh, fabric, merged, steel, darkSteel, label } = K;

/* ---------- spetters en waterstralen ---------- */
/** Inslag: een kroon van olie met druppels aan de punten, daarna een zuiltje in het midden. t = seconden sinds de inslag; elk moment is een kloppend beeld. */
function splash(color = C.oil, size = 1) {
  const g = new Group(); const m = K.oilMat(color, { side: K.DoubleSide }); const NA = 96, NV = 10, FI = 13; seed(23); const amp = Array.from({ length: FI }, () => .55 + rnd() * .75), off = Array.from({ length: FI }, () => (rnd() - .5) * .3);
  const geo = new K.PlaneGeometry(1, 1, NA, NV); const crown = sh(new Mesh(geo, m), true, false); g.add(crown); const po = geo.attributes.position; const tip = (i) => (i + off[i]) / FI * Math.PI * 2;
  const finger = (a) => { let s = 0; for (let i = 0; i < FI; i++) { let d = Math.abs(a - tip(i)) % (Math.PI * 2); if (d > Math.PI) d = Math.PI * 2 - d; s = Math.max(s, amp[i] * Math.exp(-d * d * 190)); } return s; }; const fg = Array.from({ length: NA + 1 }, (_, i) => finger(i / NA * Math.PI * 2));
  const ball = new K.SphereGeometry(1, 16, 12); const drops = amp.map((s, i) => { const o = sh(new Mesh(ball, m), true, false); g.add(o); return { o, a: tip(i), s, late: rnd() * .05 }; });
  const jp = Array.from({ length: 13 }, (_, i) => new K.Vector2(.001 + .001 * i, i / 12)); const jet = sh(new Mesh(new K.LatheGeometry(jp, 24), m), true, false); g.add(jet); const jb = jet.geometry.attributes.position; const bead = sh(new Mesh(ball, m), true, false); g.add(bead);
  g.set = (x, y, z, t) => {
    g.visible = t > 0 && t < .95; if (!g.visible) return; g.position.set(x, y, z); g.scale.setScalar(size); const T = .4, k = t / T; crown.visible = k < 1;
    if (crown.visible) { const H = .115 * Math.sin(Math.min(1, Math.pow(k, .62)) * Math.PI), r0 = .035 + .1 * Math.sqrt(k), fl = .05 * Math.sqrt(k); let n = 0; for (let j = 0; j <= NV; j++) { const v = 1 - j / NV; for (let i = 0; i <= NA; i++, n++) { const a = i / NA * Math.PI * 2, f = fg[i] * v * v; const r = r0 + fl * Math.pow(v, 1.6) * (1 + f * .5) + (1 - v) * (1 - v) * .03, h = H * v * (.72 + f * .75) - .004; po.setXYZ(n, Math.cos(a) * r, h, Math.sin(a) * r); } } po.needsUpdate = true; geo.computeVertexNormals(); }
    for (const q of drops) { const s0 = .1 + q.late, tt = t - s0; const vy = .75 + q.s * .5; const yy = .085 + vy * tt - 4.9 * tt * tt; q.o.visible = tt > 0 && yy > -.01; if (q.o.visible) { const r = .1 + (.32 + q.s * .16) * tt; q.o.position.set(Math.cos(q.a) * r, yy, Math.sin(q.a) * r); const e = .0065 + q.s * .0055; q.o.scale.set(e, e * (1 + .35 * Math.abs(vy - 9.8 * tt) * .5), e); } }
    const u = (t - .3) / .55, on = u > 0 && u < 1; jet.visible = on; bead.visible = on; if (on) { const h = .16 * Math.sin(Math.PI * Math.pow(u, .8)), w = .016 * (1 - u * .5); for (let i = 0; i < jb.count; i++) { const row = i % 13, v = row / 12, a = Math.floor(i / 13) / 24 * Math.PI * 2; const r = row === 12 ? .0001 : w * (.42 + .9 * Math.pow(1 - v, 3) + .5 * Math.pow(v, 6)); jb.setXYZ(i, Math.cos(a) * r, v * h - .004, Math.sin(a) * r); } jb.needsUpdate = true; jet.geometry.computeVertexNormals(); const b = .0155 * (1 - u * .25); bead.scale.setScalar(b); bead.position.set(0, h + b * .7 + Math.max(0, u - .35) * .03, 0); }
  };
  return g;
}
/** Druppelreeks onder een lekpunt, gestuurd door de tijd. from → vloeistofhoogte y. */
function dripper(x, y0, z, color, r = .032, n = 2) {
  const g = new Group(); const ds = Array.from({ length: n }, () => { const d = drop(r, color); g.add(d); return d; }); const T = 1.25;
  g.set = (time, surf, on) => { const hits = []; ds.forEach((d, i) => { const t = ((time / T + i / n) % 1) * T; const grow = .42, H = y0 - surf; const fallT = Math.sqrt(2 * Math.max(.05, H) / 9.8) * 1.5; d.visible = on && H > .03; if (t < grow) { const k = t / grow; d.scale.setScalar(.2 + .8 * k); d.position.set(x, y0 - r * k * 1.1, z); d.setStretch(k * .7); } else { const f = (t - grow) / fallT; d.scale.setScalar(1); d.setStretch(Math.max(0, .7 - f * .5)); d.position.set(x, y0 - r - H * f * f, z); if (f > 1) { d.visible = false; if (on) hits.push({ x, z, t: (f - 1) * fallT }); } } }); return hits; };
  return g;
}

const deg = (tan) => Math.atan(tan) * 360 / Math.PI;
/* ================= HOMEPAGE: aggregaat → druppel → lekbak ================= */
export function home(S, spec) {
  const L = 2.91, W = 1.5, H = .35, TOP = 9.2, R = .031;
  const gen = M.generator({}); S.scene.add(gen);
  const tray = berm({ l: L, w: W, h: H, text: spec.label || ['1.451 liter', '2,91 × 1,50 m'] }); S.scene.add(tray);
  const lq = liquid(L - .04, W - .04, C.oil, { segs: 130, wall: H }); S.scene.add(lq);
  const d = drop(R); S.scene.add(d); const sp = splash(C.oil, 1.25); S.scene.add(sp);
  // meetlat in de diepte: maakt de val voelbaar
  const ruler = new Group(); const rm = mat(0x2f7a5c, { roughness: .8 }); const ticks = []; for (let i = 0; i <= 90; i++) { const big = i % 10 === 0; ticks.push([new K.BoxGeometry(big ? .22 : i % 5 ? .06 : .12, .006, .006), big ? .11 : i % 5 ? .03 : .06, i * .1, 0]); } const tm = merged(ticks, rm); tm.castShadow = false; ruler.add(tm); ruler.position.set(.24, .3, -.42); S.scene.add(ruler);
  const land = [0, .15]; const F = new Vector3(); const hitP = .672; let was = 0, hit = null;
  // telefoon: per hoofdstuk staat vast hoeveel ruimte er onder de tekst over is
  const FULL = [{ p: 0, y0: 0, y1: 1 }]; const roomAt = (p) => { const q = S.room || FULL; let i = q.findIndex((x) => x.p >= p); if (i < 0) i = q.length - 1; if (!i) return q[0]; const a = q[i - 1], b = q[i], k = smooth(seg(p, a.p, b.p)); return { y0: lerp(a.y0, b.y0, k), y1: lerp(a.y1, b.y1, k) }; };
  return {
    pins: () => gen.parts,
    update(p, time) {
      const narrow = S.cam.aspect < 1 || spec.phone; const room = narrow && S.frame(roomAt(p));
      const ex = track([[.05, 0], [.3, 1], [.42, 1], [.44, 1], [.84, 1], [.97, 0]], p); gen.fanSpin = p < .74 ? time * 2.2 : time * 6; gen.setExplode(ex); if (p < .6) { const away = smooth(seg(p, .335, .42)); gen.front.position.x -= 3.6 * away; gen.front.position.y -= .8 * away; gen.front.visible = p < .43; } else { gen.front.visible = true; const b = gen.parts[0]; b.position.y = b.userData.home.y; }
      const back = seg(p, .77, .95); const gy = p < .6 ? TOP : lerp(4.6, 0, outCubic(back)) + .02; gen.position.y = gy; gen.visible = p < .6 || p > .765;
      gen.rotation.y = p < .6 ? track([[0, -.5], [.3, -.2], [.42, 0]], p) + (1 - seg(p, .02, .25)) * Math.sin(time * .35) * .1 : 0;
      // druppel hangt onder het oliefilter, laat los en valt
      gen.updateMatrixWorld(true); gen.filter.getWorldPosition(F); const grow = seg(p, .36, .43), fall = seg(p, .44, hitP);
      const surf = .03; const sx = p < .6 ? F.x : land[0], sz = p < .6 ? F.z : land[1]; const y0 = TOP + .47 + .2 - .0835;
      d.visible = p > .355 && p < hitP; const fy = lerp(y0 - R * 1.05, surf + R, Math.pow(fall, 1.55)); d.position.set(lerp(p < .6 ? F.x : land[0], land[0], smooth(fall)), fall > 0 ? fy : y0 - R * grow * 1.05, lerp(p < .6 ? F.z : land[1], land[1], smooth(fall)));
      d.scale.setScalar(.15 + .85 * outCubic(grow)); d.setStretch(p < .44 ? grow * .85 : .85 - .55 * seg(p, .44, .5) + Math.sin(time * 9) * .02 * (1 - fall));
      // inslag en rimpels
      if (p >= hitP && was < hitP && was > .44) hit = time; else if (p < hitP) hit = null; was = p; // de spetter speelt uit, ook als het scrollen stilstaat
      const t = Math.max((p - hitP) / .075, narrow && hit !== null ? (time - hit) / .62 : 0); const after = Math.max(0, p - .76) * 9; const rip = p > hitP ? [{ x: land[0], z: land[1], t: t * .95 }] : [];
      if (p > .8) { const k = time % 3; rip.push({ x: 1.2, z: .3, t: k + .75 }, { x: -1.15, z: -.2, t: (time + 1.5) % 3 + .75 }); }
      lq.setDrops(rip); lq.u.uTime.value = time; lq.position.y = surf + .012 * seg(p, .68, .9); sp.set(land[0], surf, land[1], t * .62);
      tray.visible = lq.visible = p > .5; ruler.visible = p > .43 && p < .7; tray.setFold(1);
      // camera
      const Rg = 1.75 + ex * .72; const fd = narrow ? 4.7 + ex * 3 : S.fit(Rg, 30, .8, 1.16); const cy = TOP + .68 + ex * .28;
      const dive = smooth(seg(p, .33, .425)); const side = narrow ? 0 : .19 * (1 - smooth(seg(p, .1, .34)));
      if (p < .7) {
        const from = [fd * .52, cy + fd * .24, fd * .82]; const cam2 = [d.position.x + .55, d.position.y + .1, d.position.z + (narrow ? 1.25 : 1.05)]; const near = fall > 0 ? 1 : dive;
        const pull = smooth(seg(p, .6, .7)); const hold = [d.position.x + lerp(.55, 1.05, pull), d.position.y + lerp(.1, 1.25, pull), d.position.z + lerp(narrow ? 1.25 : 1.05, narrow ? 2.3 : 1.9, pull)];
        const pos = from.map((v, i) => lerp(v, (fall > 0 ? hold : cam2)[i], near)); const tg = [0, cy, 0].map((v, i) => lerp(v, [d.position.x, d.position.y + .02 * (1 - pull), d.position.z][i], near));
        S.look(pos, tg, narrow ? deg(lerp(room.tan, .306, near)) : lerp(30, 34, near), [side * (1 - near) + (narrow ? 0 : .12 * dive * (1 - smooth(seg(p, .45, .56)))), narrow ? room.y : 0]); S.setShadow(3.4, 0, p < .6 ? TOP + .5 : .3, 0); S.floor.position.y = p < .55 ? -50 : 0;
      } else {
        const k = smooth(seg(p, .7, .84)); const Rb = 1.95; const fe = narrow ? 5.4 : S.fit(Rb, 30, .8, 1.12);
        const pos = [lerp(land[0] + 1.05, fe * .5, k), lerp(surf + R + 1.25, fe * .36 + .55, k), lerp(land[1] + (narrow ? 2.3 : 1.9), fe * .82, k)]; const tg = [lerp(land[0], 0, k), lerp(surf + R, .62, k), lerp(land[1], 0, k)];
        S.look(pos, tg, narrow ? deg(lerp(.306, room.tan, k)) : lerp(34, 30, k), [narrow ? 0 : .2 * k, narrow ? room.y : 0]); S.setShadow(3.4, 0, .5, 0); S.floor.position.y = 0;
      }
    }
  };
}

/** Kadrering: de omhullende bol is ruim, dus mag de camera dichterbij. */
const Z = .8;
/* ================= LEKBAK (alle maten) ================= */
/** Rekent uit hoe de lading in de bak staat. */
function loadFor(s) {
  const g = new Group(); const put = (o, x, z, ry = 0, y = 0) => { at(o, x, y, z, 0, ry, 0); o.userData.y = y; g.add(o); return o; };
  const n = s.n || 1; let leak = [0, .3, .3];
  if (s.load === 'drum') { const gap = (s.l - .1) / n; const step = Math.min(.7, gap); for (let i = 0; i < n; i++) put(M.drum(i % 2 ? C.green : C.blue), (i - (n - 1) / 2) * step, 0); leak = [(n - 1) / 2 * -step + .3, .32, .02]; }
  else if (s.load === 'ibc') {
    // zo veel mogelijk naast elkaar, passend binnen de echte maat
    const rows = n === 10 ? 2 : n === 6 ? 2 : 1; const cols = Math.ceil(n / rows); let ry = 0, a = 1.2, b = 1.0; if (cols * 1.2 > s.l || (rows * 1.2 <= s.w && cols * 1.0 <= s.l && cols * 1.2 > s.l - .1)) { ry = Math.PI / 2; a = 1.0; b = 1.2; }
    const sx = Math.min((s.l - .06) / cols, a + .12), sz = Math.min((s.w - .06) / rows, b + .12);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (r * cols + c < n) put(M.ibc(), (c - (cols - 1) / 2) * sx, (r - (rows - 1) / 2) * sz, ry);
    leak = ry ? [-(cols - 1) / 2 * sx + .55, .23, (rows - 1) / 2 * sz] : [-(cols - 1) / 2 * sx, .23, (rows - 1) / 2 * sz + .57]; leak[2] = Math.min(leak[2], s.w / 2 - .06); leak[0] = Math.max(leak[0], -s.l / 2 + .06);
  } else if (s.load === 'gen') { const o = M.generator({}); const k = Math.min(1.75, (s.l - .35) / 2.2); o.scale.setScalar(Math.min(k, (s.w - .2) / .95)); o.H *= o.scale.x; put(o, 0, 0); leak = [.35, .28, s.w / 2 - .12]; }
  else if (s.load === 'rack') { put(M.rack(Math.min(2.35, s.l - .2), .95), 0, 0); leak = [-.42, .7, .53]; }
  else if (s.load === 'tank' || s.load === 'truck') { put(M.lorry({ L: s.l - 1, kind: s.load }), 0, 0); leak = [-s.l * .18, .95, .55]; }
  else if (s.load === 'cans') { for (let i = 0; i < 4; i++) put(M.jerrycan([0xf0f2ec, C.yellow, 0xf0f2ec, C.blue][i]), -.42 + i * .28, i % 2 * .1 - .05); leak = [-.42, .1, .16]; }
  g.leak = leak; g.H = Math.max(.3, ...g.children.map((c) => c.H || 0)); return g;
}
export function bermScene(S, spec) {
  const s = { h: .35, ...spec }; const { l, w, h } = s; const tray = berm({ l, w, h, material: s.mat, text: s.label }); S.scene.add(tray);
  const load = loadFor(s); S.scene.add(load); const max = Math.min(h * .93, (s.cap ? s.cap / 1000 / (l * w) : h * .8)); const lq = liquid(l - .035, w - .035, C.oil, { segs: 110, wall: h, wallColor: s.mat === 'pvc' ? 0x9a2c08 : 0x0b0d0e }); S.scene.add(lq);
  const big = l > 7; const dr = dripper(load.leak[0], load.leak[1], load.leak[2], C.oil, big ? .06 : .03, 2); S.scene.add(dr); const jet = sh(new Mesh(new K.CylinderGeometry(big ? .05 : .014, big ? .06 : .018, 1, 12), K.oilMat(C.oil)), true, false); S.scene.add(jet);
  const man = M.person(); at(man, -l / 2 - (big ? 1.1 : .75), 0, w / 2 + .1, 0, -.5, 0); if (s.load !== 'cans') S.scene.add(man);
  const small = s.load === 'drum' && l < 2.6; const R = Math.hypot(l + (big ? 1.6 : 1), w, Math.max(load.H, small ? 2.05 : 1.6)) / 2; const ty = small ? .66 : load.H * .32; S.setShadow(R * 1.35);
  return {
    update(p, time) {
      const narrow = S.cam.aspect < 1.2; const fold = seg(p, .02, .24); tray.setFold(fold); tray.position.y = 0; tray.scale.setScalar(1);
      load.children.forEach((o, i) => { const n = load.children.length; const a = .24 + i / n * .1; const t = seg(p, a, a + .14); o.visible = t > 0; o.position.y = (o.userData.y || 0) + .013 + (1 - outCubic(t)) * (big ? 4 : 2.2); });
      const f = seg(p, .5, .9); const lev = .014 + (max - .014) * smooth(f); lq.visible = p > .48; lq.position.y = lev; lq.u.uTime.value = time; const pour = p > .47 && f < .995 && p < .93; const surf = p > .48 ? lev : .02;
      const hits = dr.set(time, surf, p > .42 && (f < .06 || f >= .995)); const jl = load.leak[1] - surf; jet.visible = pour && f > .02 && jl > .01; if (jet.visible) { jet.scale.set(1, jl, 1); jet.position.set(load.leak[0], surf + jl / 2, load.leak[2]); hits.push({ x: load.leak[0], z: load.leak[2], t: time % .7 }, { x: load.leak[0], z: load.leak[2], t: (time + .35) % .7 }); } lq.setDrops(hits);
      const ang = track([[0, .95], [.3, .62], [.55, .38], [1, .12]], p) + Math.sin(time * .22) * .02; const el = track([[0, .62], [.35, .4], [.6, .34], [1, .5]], p); const D = Z * S.fit(R, 28, narrow ? .74 : .72, .84) * track([[0, 1.04], [.4, 1.02], [.75, big ? .92 : .93], [1, 1]], p);
      const mid = (s.load === 'cans' ? 0 : big ? -.9 : -.42) * (narrow ? 1.1 : 1); const tx = mid + track([[0, 0], [.45, 0], [.7, load.leak[0] * .12], [1, 0]], p); S.look([tx + Math.sin(ang) * Math.cos(el) * D, .35 + Math.sin(el) * D, Math.cos(ang) * Math.cos(el) * D], [tx, ty, 0], 28, [narrow ? 0 : .0, narrow ? -.02 : 0]);
    }
  };
}

/* ================= MAATKIEZER: dezelfde bak, maar dan live van maat veranderend ================= */
export function picker(S, spec) {
  let cur = null, old = null, t0 = 0, now = 0, Rv = 2; setTimeout(() => M.loadGenerator().catch(() => {}), 2500); // alvast klaar voor wie 'Aggregaat' kiest
  const make = (s) => { const g = new Group(); const tray = berm({ l: s.l, w: s.w, h: s.h, material: s.mat, text: s.label }); const load = loadFor(s); const lq = liquid(s.l - .035, s.w - .035, C.oil, { segs: 90, wall: s.h, wallColor: s.mat === 'pvc' ? 0x9a2c08 : 0x0b0d0e }); const max = Math.min(s.h * .93, s.cap / 1000 / (s.l * s.w)); const dr = dripper(load.leak[0], load.leak[1], load.leak[2], C.oil, s.l > 7 ? .06 : .03, 2); const man = M.person(); at(man, -s.l / 2 - (s.l > 7 ? 1.1 : .75), 0, s.w / 2 + .1, 0, -.5, 0); g.add(tray, load, lq, dr, man); return { g, tray, load, lq, max, dr, man, s, R: Math.hypot(s.l + 1, s.w, Math.max(load.H, 1.6)) / 2 }; };
  const free = (o) => { S.scene.remove(o.g); o.g.traverse((m) => { if (m.isMesh && m.geometry && o.own?.has(m.geometry)) m.geometry.dispose(); }); };
  const api = {
    live: true, set(s) { if (old) free(old); old = cur; cur = make(s); if (!old) Rv = cur.R; S.scene.add(cur.g); t0 = now; cur.g.visible = false; },
    update(p, time) {
      now = time; if (!cur) return; const t = clamp((time - t0) / 2.6); const o = clamp((time - t0) / .45);
      if (old) { old.g.position.x = -(old.s.l + 3) * inCubic(o) * 1.6; old.lq.position.y = old.max * (1 - o); if (o >= 1) { free(old); old = null; } }
      const a = old ? 0 : seg(t, .1, .42); cur.g.visible = !old; cur.tray.setFold(a); cur.load.children.forEach((c, i) => { const n = cur.load.children.length; const st = .3 + i / n * .22; const k = seg(t, st, st + .2); c.visible = k > 0; c.position.y = .013 + (1 - outCubic(k)) * 2.4; });
      const f = smooth(seg(t, .55, 1)); cur.lq.visible = t > .52; cur.lq.position.y = .014 + cur.max * f; cur.lq.u.uTime.value = time; cur.lq.setDrops(cur.dr.set(time, cur.lq.position.y, t > .5)); 
      Rv = lerp(Rv, cur.R, .07); S.setShadow(Math.ceil(cur.R * 1.4)); const narrow = S.cam.aspect < 1.2; const ang = .5 + Math.sin(time * .18) * .16 + (api.drag || 0); const el = .4; const D = S.fit(Rv, 28, narrow ? 1 : .86, .94); const tx = -Math.min(1.6, Rv * .27);
      S.look([tx + Math.sin(ang) * Math.cos(el) * D, .3 + Math.sin(el) * D, Math.cos(ang) * Math.cos(el) * D], [tx, .42, 0], 28); return t < 1 || !!old || Math.abs(Rv - cur.R) > .005;
    }
  };
  if (spec.l) api.set(spec); return api;
}

/* ================= WASMAT / DECONTAMINATIEMAT ================= */
export function matScene(S, spec) {
  const { l, w } = spec; const h = spec.h || .1; const blk = fabric(spec.eva ? C.rubber : 0x121416, { roughness: spec.eva ? .4 : .22 }); const g = new Group(); S.scene.add(g);
  const floor = box(l, .01, w, blk); floor.position.y = .005; g.add(floor); const tubes = []; const r = h / 2; const tube = (len, x, z, ry) => { const m = sh(new Mesh(new K.CapsuleGeometry(1, 1, 10, 24), blk)); const o = grp(m); at(o, x, 0, z, 0, ry, 0); m.rotation.z = Math.PI / 2; o.set = (u) => { const rr = Math.max(.012, r * u); const flat = r * 1.45; m.scale.set(rr, len / 3 * 1.02, lerp(flat, r, u)); m.position.y = rr; }; g.add(o); tubes.push(o); };
  tube(l, 0, w / 2, 0); tube(l, 0, -w / 2, 0); tube(w, l / 2, 0, Math.PI / 2); tube(w, -l / 2, 0, Math.PI / 2);
  if (spec.lanes) for (const z of [w * .22, -w * .22]) { const s = box(l * .97, .012, w * .17, mat(0xc8231c, { roughness: .35 })); at(s, 0, .012, z); g.add(s); }
  if (spec.lane1) { const s = box(l * .97, .012, w * .3, mat(0xc8231c, { roughness: .35 })); at(s, 0, .012, 0); g.add(s); }
  const v = spec.load === 'moto' ? M.motorcycle() : spec.load === 'van' ? M.car({ van: true, color: C.yellow }) : spec.load === 'truck' ? M.lorry({ L: Math.min(l - .6, 8.6), kind: 'truck' }) : spec.load === 'person' ? M.person('pak') : M.car(); S.scene.add(v);
  const wc = 0x8fd0e0; const lq = liquid(l - h, w - h, wc, { opacity: .5, segs: 80, amp: .5 }); lq.material.emissiveIntensity = .12; S.scene.add(lq);
  // waterstralen en schuim
  const N = 150; const geo = new K.SphereGeometry(.026, 8, 6); const im = new K.InstancedMesh(geo, mat(0xd9f3f8, { roughness: .1, transparent: true, opacity: .85 }), N); im.frustumCulled = false; S.scene.add(im); const O = new K.Object3D(); seed(5); const rs = Array.from({ length: N }, () => [rnd(), rnd(), rnd(), rnd()]);
  const person = spec.load === 'person'; const man = M.person(spec.eva ? 'pak-spuiter' : 'spuiter'); const mx = l * .5 + (person ? .75 : .35), mz = w / 2 + (person ? .3 : .8); at(man, mx, 0, mz, 0, 2.6, 0); S.scene.add(man); if (person) v.rotation.y = -1.15; const tip = new Vector3(mx - .6, 1.15, mz - .5); const VH = v.H || 1.5; const VL = v.L || .5; const R = Math.hypot(l + .6, w + 1.4, Math.max(VH, 1.7)) / 2; S.setShadow(R * 1.3);
  return { update(p, time) {
    const u = seg(p, .02, .24); tubes.forEach((t, i) => t.set(outBack(clamp(u * 1.4 - i * .12), .8))); const dv = outCubic(seg(p, .2, .44)); v.position.set(lerp(-l * 1.25 - VL, 0, dv), .012 + (dv < .97 && dv > .3 ? Math.abs(Math.sin(dv * 26)) * .012 : 0), 0); v.visible = p > .19; v.traverse((o) => { if (o.userData.spin) o.rotation.z = dv * 9; });
    // de spuiter draait mee met de straal; het water komt uit de lans
    const aimX = person ? 0 : VL * .22 + Math.sin(time * .9) * VL * .2, aimZ = person ? .12 : .6; if (man.tip) { man.rotation.y = Math.atan2(-(aimZ - mz), aimX - mx) - Math.atan2(-man.tip[2], man.tip[0]); man.updateMatrixWorld(); tip.set(man.tip[0], man.tip[1], man.tip[2]).applyMatrix4(man.matrixWorld); }
    const sp = p > .46 && p < .93; const f = seg(p, .5, .92); lq.visible = p > .5; lq.position.y = .014 + (h * .62) * smooth(f); lq.u.uTime.value = time * 2; lq.setDrops(sp ? [0, 1, 2, 3].map((i) => ({ x: Math.sin(i * 2.4 + Math.floor(time * 1.4 + i * .25) * 1.7) * l * .36, z: Math.cos(i * 1.3 + Math.floor(time * 1.4 + i * .25) * 2.3) * w * .34, t: (time * 1.4 + i * .25) % 1 })) : []);
    im.visible = sp; const HY = person ? 1.25 : VH * .55, sw = person ? .3 : .55; for (let i = 0; i < N; i++) { const [a, b, c, d] = rs[i]; const t = (time * 1.5 + a) % 1; const hit = .42; const hx = aimX + (b - .5) * sw, hy = HY + (c - .5) * sw; if (t < hit) { const k = t / hit; O.position.set(lerp(tip.x, hx, k), lerp(tip.y, hy, k) + k * (1 - k) * .22, lerp(tip.z, aimZ, k)); O.scale.setScalar(.45 + .55 * k); } else { const k = (t - hit) / (1 - hit); O.position.set(hx + (b - .5) * k * 1.3, Math.max(.03, hy + k * .5 * d - k * k * 2.1), aimZ + k * (d - .1) * .8); O.scale.setScalar(1 - k * .55); } O.updateMatrix(); im.setMatrixAt(i, O.matrix); } im.instanceMatrix.needsUpdate = true;
    const narrow = S.cam.aspect < 1.2; const ang = track([[0, -.65], [.4, -.32], [1, .5]], p) + Math.sin(time * .2) * .02; const el = track([[0, .72], [.4, .42], [1, .52]], p); const D = Z * S.fit(R, 28, narrow ? (person ? .66 : .74) : .88, .86) * track([[0, 1], [.6, .92], [1, 1]], p); const tx = person ? (narrow ? .42 : 0) : narrow ? .4 : .15; S.look([tx + Math.sin(ang) * Math.cos(el) * D, .3 + Math.sin(el) * D, Math.cos(ang) * Math.cos(el) * D], [tx, VH * .3, 0], 28);
  } };
}

/* ================= FLEXIBELE TANK ================= */
export function tankScene(S, spec) {
  const rows = spec.rows; const t = M.pillow({ color: spec.color }); S.scene.add(t); const man = M.person(); S.scene.add(man); const H = (r) => Math.min(spec.hmax || 1.7, r[2] / (r[0] * r[1] * .86)); let tray = null;
  if (spec.tray) { const last = rows[rows.length - 1]; tray = berm({ l: last[0] + .3, w: last[1] + .3, h: .3, material: 'eva' }); S.scene.add(tray); }
  const hose = M.pipe([[0, 0, 0], [.2, -.05, .7], [1.4, -.09, 1.5], [3.2, -.09, 1.7], [9, -.09, 2.6]], .055, mat(spec.hose || C.strap, { roughness: .55 }), 60); S.scene.add(hose); let Rv = 0;
  return { update(p, time) {
    // eerst uitrollen en vullen, daarna door de maten groeien
    const n = rows.length; const g = n > 1 ? smooth(seg(p, .42, .94)) * (n - 1) : 0; const i = Math.min(n - 1, Math.floor(g)), j = Math.min(n - 1, i + 1), k = smooth(g - i); const a = rows[i], b = rows[j]; const l = lerp(a[0], b[0], k), w = lerp(a[1], b[1], k), full = lerp(H(a), H(b), k); const roll = outCubic(seg(p, .0, .16)), fill = smooth(seg(p, .1, .4));
    const h = Math.max(.03, full * fill) + (fill > .98 ? Math.sin(time * 1.7) * .004 : 0); t.set(Math.max(.25, l * roll), w, h); t.position.y = tray ? .012 : 0; if (tray) { const q = rows[rows.length - 1]; tray.scale.set((l + .3 + l * .06) / (q[0] + .3), 1, (w + .3 + w * .06) / (q[1] + .3)); } const s = clamp(l / 7, .55, 1.5); hose.position.set(l * .28 * roll, Math.max(.09, h * .3), w / 2 + .2 * s); hose.scale.setScalar(clamp(l / 9, .3, 1)); hose.visible = p > .08; man.position.set(-l / 2 - .7 - (tray ? .2 + l * .04 : 0), 0, w / 2 * .75); man.rotation.y = -.4;
    const R = Math.hypot(l + 1.8, w * .9, 1.9) / 2; Rv = R; S.setShadow(Math.ceil(R * 1.3)); const narrow = S.cam.aspect < 1.2; const ang = track([[0, .75], [.45, .5], [1, .18]], p) + Math.sin(time * .2) * .02; const el = track([[0, .5], [.4, .3], [1, .42]], p); const D = Z * S.fit(R, 28, narrow ? .84 : .88, .82); const tx = narrow ? -.45 : -.3; S.look([tx + .3 + Math.sin(ang) * Math.cos(el) * D, .3 + Math.sin(el) * D, Math.cos(ang) * Math.cos(el) * D], [tx, .55, 0], 28); return { row: Math.round(g), fill };
  } };
}

/* ================= OPEN ZELFDRAGENDE TANK ================= */
export function onionScene(S, spec) {
  const rows = spec.rows; const col = 0xe8401c; const m = fabric(col, { roughness: .4, side: K.DoubleSide }); const NP = 28; const pts = Array.from({ length: NP }, () => new K.Vector2(1, 0)); let mesh = null; const ring = sh(new Mesh(new K.TorusGeometry(1, .15, 18, 80), m)); ring.rotation.x = Math.PI / 2; S.scene.add(ring); const lq = liquid(2, 2, 0x5fb7c9, { opacity: .94, segs: 90 }); lq.material.emissiveIntensity = .2; lq.geometry.dispose(); const cg = new K.PlaneGeometry(2, 2, 60, 60); cg.rotateX(-Math.PI / 2); { const q = cg.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i); q.setXYZ(i, x * Math.sqrt(1 - z * z / 2), 0, z * Math.sqrt(1 - x * x / 2)); } } lq.geometry = cg; S.scene.add(lq); const man = M.person(); S.scene.add(man); const hose = M.pipe([[0, 0, 0], [.5, -.1, .2], [1.6, -.2, .5], [6, -.2, .7]], .05, mat(0xe9e4d0, { roughness: .7 })); S.scene.add(hose); let key = '';
  return { update(p, time) {
    const n = rows.length; const g = n > 1 ? smooth(seg(p, .5, .94)) * (n - 1) : 0; const i = Math.min(n - 1, Math.floor(g)), j = Math.min(n - 1, i + 1), k = smooth(g - i); const Rb = lerp(rows[i][0], rows[j][0], k) / 2, Rt = lerp(rows[i][1], rows[j][1], k) / 2 * .82, H = lerp(rows[i][2], rows[j][2], k); const f = smooth(seg(p, .04, .46)); const h = Math.max(.1, H * f); const nk = [Rb, Rt, h].map((v) => v.toFixed(3)).join();
    if (nk !== key) { key = nk; for (let q = 0; q < NP; q++) { const v = q / (NP - 1); const b = Rb * (.96 + .06 * Math.sin(Math.min(1, v * 1.6) * Math.PI)); pts[q].set(lerp(b, Rt, Math.pow(v, 1.7)) , v * h); } const geo = new K.LatheGeometry(pts, 80); if (mesh) { mesh.geometry.dispose(); mesh.geometry = geo; } else { mesh = sh(new Mesh(geo, m)); S.scene.add(mesh); } }
    ring.scale.set(Rt, Rt, Math.min(Rt, 1.1)); ring.position.y = h; lq.scale.set(Rt * .96, 1, Rt * .96); lq.position.y = h * .93; lq.u.uTime.value = time; lq.setDrops([{ x: .1, z: 0, t: time % 1.6 }, { x: -.3, z: .2, t: (time + .8) % 1.6 }]); man.position.set(-Rb - .75, 0, .7); man.rotation.y = -.4; hose.position.set(Rb * .98, .22, .2);
    const R = Math.hypot(Rb * 2 + 1.7, 1.9) / 2 + .1; S.setShadow(Math.ceil(R * 1.5)); const narrow = S.cam.aspect < 1.2; const ang = track([[0, .5], [1, -.35]], p); const el = track([[0, .28], [.5, .5], [1, .4]], p); const D = Z * S.fit(R, 28, narrow ? .97 : .9, .84); S.look([Math.sin(ang) * Math.cos(el) * D, .4 + Math.sin(el) * D, Math.cos(ang) * Math.cos(el) * D], [-.2, .66, 0], 28); return { row: Math.round(g) };
  } };
}

/* ================= WATERKERING ================= */
export function barrierScene(S, spec) {
  const d = spec.d, len = spec.len || 10; const om = fabric(0xef5a16, { roughness: .32 }); const cy = sh(new Mesh(new K.CylinderGeometry(1, 1, 1, 48, 1, true), om)); cy.rotation.z = Math.PI / 2; const e1 = sh(new Mesh(new K.SphereGeometry(1, 40, 24), om)), e2 = sh(new Mesh(new K.SphereGeometry(1, 40, 24), om)); const g = grp(cy, e1, e2); S.scene.add(g); const hs = spec.d < .3 ? .55 : 1; for (let i = 0; i < 6; i++) { const h = sh(new Mesh(new K.TorusGeometry(.09 * hs, .016 * hs, 8, 20, Math.PI), om)); h.userData.i = i; g.add(h); } const cap = grp(cyl(.07 * hs, .07 * hs, .09 * hs, steel()), at(cyl(.085 * hs, .085 * hs, .03, darkSteel()), 0, .04 * hs, 0)); g.add(cap);
  const wl = len + 14, wd = 13; const fc = K.sheet(128, 128); const fx = fc.getContext('2d'); fx.fillStyle = '#fff'; fx.fillRect(0, 0, 128, 128); for (const [a, b, c, d] of [[0, 0, 40, 0], [128, 0, 88, 0], [0, 128, 0, 60]]) { const gr = fx.createLinearGradient(a, b, c, d); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); fx.fillStyle = gr; fx.fillRect(0, 0, 128, 128); } const lq = liquid(wl, wd, 0x4d99ab, { opacity: .94, segs: 130, fade: new K.CanvasTexture(fc) }); lq.material.emissiveIntensity = .16; lq.u.uSwell.value = .0045 * Math.max(.5, d / .5); S.scene.add(lq);
  // huis en bedrijfshal achter de kering
  const house = new Group(); const wa = mat(0xeef0e9, { roughness: .8 }), rf = mat(0x8c3a22, { roughness: .8 }), gl = mat(0x16303a, { roughness: .1, metalness: .3 }); const gb = new K.Shape(); gb.moveTo(-2.3, 0); gb.lineTo(2.3, 0); gb.lineTo(2.3, 2.7); gb.lineTo(0, 4.7); gb.lineTo(-2.3, 2.7); gb.closePath(); const hb = sh(new Mesh(new K.ExtrudeGeometry(gb, { depth: 4, bevelEnabled: false }), wa)); house.add(hb); for (const s of [1, -1]) { const r = box(3.25, .1, 4.4, rf); at(r, s * 1.2, 3.75, 2, 0, 0, -s * .716); house.add(r); } house.add(at(box(.95, 2.1, .06, mat(C.green, { roughness: .5 })), -.9, 1.05, 4.02), at(box(1.3, 1.1, .05, gl), 1, 1.55, 4.02), at(box(1, .9, .05, gl), 0, 3.2, 4.02)); at(house, .6, 0, -3.4 - 4); S.scene.add(house); const man = M.person(); at(man, -len * .28, 0, -1.1, 0, -.9, 0); S.scene.add(man); const R = Math.max(2.6, d < .3 ? 2.4 : 3.6); S.setShadow(8);
  return { update(p, time) {
    const roll = outCubic(seg(p, 0, .2)), f = smooth(seg(p, .16, .46)); const hh = Math.max(.02, spec.hf * f); const ry = hh / 2, rz = lerp(d * .78, d / 2 * 1.04, f); const L = Math.max(.4, len * roll); const er = ry * .8; cy.scale.set(ry, Math.max(.05, L - er * 2), rz); cy.position.set(-len / 2 + L / 2, ry, 0); e1.scale.set(er, ry, rz); e2.scale.copy(e1.scale); e1.position.set(-len / 2 + er, ry, 0); e2.position.set(-len / 2 + Math.max(er, L - er), ry, 0); g.children.forEach((h) => { if (h.userData.i !== undefined) { const x = -len / 2 + (h.userData.i + .5) / 6 * len; h.visible = x < -len / 2 + L - .2; h.position.set(x, hh * .84, rz * .55); h.rotation.set(-.7, 0, 0); } }); cap.position.set(-len / 2 + .9, hh, 0);
    const wlv = spec.hf * .8 * smooth(seg(p, .48, .9)); lq.visible = p > .47; lq.position.set(0, wlv + .004, wd / 2 + rz * .15); lq.u.uTime.value = time * 1.2; lq.setDrops([]); const narrow = S.cam.aspect < 1.2; const ang = track([[0, .7], [.5, .42], [1, .55]], p) + Math.sin(time * .2) * .015; const el = track([[0, .34], [.5, .16], [1, .22]], p); const D = Z * S.fit(R, 30, narrow ? .8 : 1, .7); S.look([Math.sin(ang) * Math.cos(el) * D, .25 + Math.sin(el) * D, Math.cos(ang) * Math.cos(el) * D], [-.5, d < .3 ? .75 : 1.05, -.6], 30);
  } };
}

/* ================= GELUIDSMATTEN ================= */
export function soundScene(S) {
  const g = new Group(); S.scene.add(g); const st = steel(); const cols = 5, rows = 2, mw = 1.2, mh = 2.05; const gm = fabric(0x2e7d5b, { roughness: .5 }); const mats = []; const fr = []; for (let c = 0; c <= cols; c++) fr.push([new K.CylinderGeometry(.024, .024, 4.4, 10), (c - cols / 2) * mw * 1.0, 2.2, -.09]); for (let r = 0; r <= 4; r++) fr.push([new K.CylinderGeometry(.02, .02, cols * mw, 10), 0, .1 + r * 1.05, -.09, 0, 0, Math.PI / 2]); g.add(merged(fr, st));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const m = grp(box(mw * .985, mh * .985, .06, gm, .025)); m.add(at(label(['25 dB'], .3, .16), 0, .3, .034), at(box(mw * .9, .04, .064, mat(0xdfe6e0)), 0, mh * .36, 0)); m.userData.h = [(c - (cols - 1) / 2) * mw, .12 + mh / 2 + r * mh, 0]; g.add(m); mats.push(m); }
  const gen = M.generator({}); at(gen, 0, 0, -2.6, 0, 0, 0); S.scene.add(gen); const man = M.person(); at(man, 1.3, 0, 2.6, 0, 3.7, 0); S.scene.add(man); const waves = Array.from({ length: 9 }, () => { const w = new Mesh(new K.TorusGeometry(1, .012, 8, 80, Math.PI), new K.MeshBasicMaterial({ color: C.yellow, transparent: true, opacity: .8 })); S.scene.add(w); return w; }); S.setShadow(6);
  return { update(p, time) {
    mats.forEach((m, i) => { const a = .08 + i / mats.length * .38; const t = outCubic(seg(p, a, a + .12)); const h = m.userData.h; m.visible = t > 0; m.position.set(h[0], h[1] + (1 - t) * 2.6, h[2] + (1 - t) * 1.6); m.rotation.x = (1 - t) * -.9; }); gen.fanSpin = time * 7; gen.setExplode(0); gen.position.y = Math.sin(time * 50) * .004; const wall = seg(p, .1, .55);
    waves.forEach((w, i) => { const t = (time * .32 + i / waves.length) % 1; const r = .6 + t * 5.2; w.scale.setScalar(r); w.position.set(0, .8, -2.6); w.rotation.set(Math.PI / 2, 0, Math.PI); w.rotation.set(-Math.PI / 2, 0, Math.PI); const front = r > 2.55; w.material.opacity = (1 - t) * (front ? lerp(.85, .1, wall) : .9); });
    const narrow = S.cam.aspect < 1.2; const ang = track([[0, -.95], [.6, -.7], [1, -.5]], p); const el = track([[0, .42], [1, .3]], p); const D = Z * S.fit(4.1, 30, narrow ? .95 : 1, .86); S.look([Math.sin(ang) * Math.cos(el) * D, .5 + Math.sin(el) * D, Math.cos(ang) * Math.cos(el) * D], [0, 1.5, -.4], 30);
  } };
}

/* ================= DEKZEIL ================= */
export function tarpScene(S) {
  const gen = M.generator({}); gen.hook.visible = false; S.scene.add(gen); const l = 2.5, w = 1.25, H = 1.46; const N = 80; const geo = new K.PlaneGeometry(1, 1, N, N); const m = fabric(C.green, { roughness: .5, side: K.DoubleSide, bumpScale: 3 }); const cl = sh(new Mesh(geo, m)); S.scene.add(cl); const uv = geo.attributes.uv; const pos = geo.attributes.position; const man = M.person(); at(man, -3, 0, 1.15, 0, .25, 0); S.scene.add(man); S.setShadow(5); const SX = l + 2 * H, SZ = w + 2 * H;
  const fold = (u, a) => { const q = (u - .5) * (a + 2 * H); const ab = Math.abs(q), s = Math.sign(q); return ab <= a / 2 ? [q, 0] : [s * (a / 2 + Math.min(.1, (ab - a / 2) * .09)), ab - a / 2]; };
  return { update(p, time) {
    const t = smooth(seg(p, .1, .62)); const drop0 = 1.7 * (1 - outCubic(seg(p, .02, .3))); for (let i = 0; i < pos.count; i++) { const u = uv.getX(i), v = uv.getY(i); const [x, dx] = fold(u, l), [z, dz] = fold(v, w); const fx = (u - .5) * SX, fz = (v - .5) * SZ; const down = Math.max(dx, dz); const k = clamp(t * 1.55 - down / H * .5); const kk = smooth(k); const flut = (Math.sin(fx * 7 + time * 2.4) + Math.sin(fz * 8 - time * 2)) * .05 * (1 - kk) + Math.sin((fx + fz) * 13) * .012 * kk * Math.min(1, down * 3); const cornerIn = dx > 0 && dz > 0 ? Math.min(dx, dz) * .06 : 0; pos.setXYZ(i, lerp(fx * .96, x + Math.sign(x) * (flut * .4 - cornerIn), kk), Math.max(.015, lerp(H + drop0 - Math.pow(down, 1.7) * .22, H + drop0 * (1 - kk) - down, kk) + flut * (down > 0 ? 1 : .25)), lerp(fz * .96, z + Math.sign(z) * (flut * .4 - cornerIn), kk)); } pos.needsUpdate = true; geo.computeVertexNormals(); cl.visible = p > .02;
    const narrow = S.cam.aspect < 1.2; const ang = track([[0, .9], [1, .2]], p); const el = .34; const D = Z * S.fit(2.35, 30, narrow ? .66 : .95, .84); S.look([Math.sin(ang) * Math.cos(el) * D, .3 + Math.sin(el) * D, Math.cos(ang) * Math.cos(el) * D], [-.55, .78, 0], 30);
  } };
}

/* ================= FLEXTANKER: tank op een aanhanger ================= */
export function trailerScene(S, spec) {
  const g = new Group(); const gr = mat(0x2f7a3d, { roughness: .5 }), dk = mat(0x1d2223); const L = 4.2, W = 2.1; g.add(at(box(L, .1, W, dk), 0, .92, 0)); for (const z of [W / 2, -W / 2]) g.add(at(box(L, .42, .05, gr, .01), 0, 1.2, z)); for (const x of [L / 2, -L / 2]) g.add(at(box(.05, .42, W, gr, .01), x, 1.2, 0)); const ribs = []; for (let i = 0; i < 7; i++) for (const z of [W / 2 + .035, -W / 2 - .035]) ribs.push([new K.BoxGeometry(.05, .42, .03), -L / 2 + .1 + i * (L - .2) / 6, 1.2, z]); g.add(merged(ribs, dk)); const wh = []; for (const x of [1.25, -1.25]) for (const z of [W / 2 - .12, -W / 2 + .12]) { const w = M.wheel(.44, .24); at(w, x, .44, z); wh.push(w); g.add(w); } g.add(at(box(1.5, .08, .1, dk), L / 2 + .7, .72, 0)); S.scene.add(g); const t = M.pillow({ color: spec.color || 0x5b9fcf }); g.add(t); const man = M.person(); S.scene.add(man); S.setShadow(5);
  return { update(p, time) { const go = seg(p, .62, 1); const f = smooth(seg(p, .1, .55)); t.set(3.9, 1.9, .05 + .72 * f + Math.sin(time * 2 + go * 14) * .008 * (go > 0 ? 2 : .4)); t.position.y = .975; const x = smooth(go) * 2.6 - smooth(seg(p, .85, 1)) * 0; g.position.x = lerp(-9, 0, outCubic(seg(p, 0, .16))) + x * .0; const roll = -(g.position.x + smooth(go) * 9) / .44; wh.forEach((w) => { w.rotation.z = roll; }); g.position.y = go > 0 && go < 1 ? Math.abs(Math.sin(go * 40)) * .012 : 0; at(man, -2.9, 0, 1.2, 0, .3, 0); man.visible = go < .1;
    const narrow = S.cam.aspect < 1.2; const ang = track([[0, .75], [.6, .4], [1, -.35]], p); const el = track([[0, .36], [1, .26]], p); const D = Z * S.fit(2.9, 30, narrow ? .7 : .95, .82); S.look([Math.sin(ang) * Math.cos(el) * D, .5 + Math.sin(el) * D, Math.cos(ang) * Math.cos(el) * D], [narrow ? -.45 : 0, .9, 0], 30); } };
}
export const KINDS = { home, berm: bermScene, picker, mat: matScene, tank: tankScene, onion: onionScene, barrier: barrierScene, sound: soundScene, tarp: tarpScene, trailer: trailerScene };
