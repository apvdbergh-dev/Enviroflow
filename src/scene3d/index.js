// Speler voor de 3D-scènes. Draait bij voorkeur in een worker (OffscreenCanvas): laden, opbouwen en tekenen gebeurt dan
// buiten de pagina om, zodat scrollen en klikken nooit hoeven te wachten. Zonder die mogelijkheid draait hij op de pagina zelf.
import { Stage, loading, setAssets, clamp, LOW } from './kit.js';
import { KINDS } from './scenes.js';

const raf = (f) => (typeof requestAnimationFrame === 'function' ? requestAnimationFrame(f) : setTimeout(() => f(performance.now()), 16));
/** Kwaliteitstrappen: minder beeldpunten en kleinere of geen schaduw op trage apparaten. */
const TIERS = [{ q: 1, sh: 1 }, { q: .82, sh: 1 }, { q: .68, sh: 1 }, { q: .55, sh: 0 }, { q: .42, sh: 0 }];

/** o = { canvas, kind, spec, w, h, ratio, small, first, assets, ver, font, full, send } */
export async function play(o) {
  if (o.assets) setAssets(o.assets, o.ver); let S; const send = o.send || (() => {});
  if (o.font && typeof FontFace !== 'undefined') { try { const f = new FontFace('Archivo', `url(${o.font})`, { weight: '400 900', stretch: '100% 120%' }); (self.fonts || document.fonts).add(f); await Promise.race([f.load(), new Promise((r) => setTimeout(r, 1200))]); } catch (e) { /* dan de reserveletter */ } }
  S = new Stage(o.canvas, { small: o.small }); S.room = o.room; let W = o.w, H = o.h, ratio = o.ratio || 1; S.size(W, H, ratio);
  const sc = KINDS[o.kind](S, o.spec || {}); const live = o.kind === 'picker'; if (live && o.spec?.l) { /* staat er al */ }
  await Promise.all([...loading]); // lukt dat niet, dan blijft het stilstaande beeld staan; mensen en textuur eerst binnen: er springt niets in beeld
  const t0 = performance.now() - 3000; // klok: het eerste beeld is gelijk aan het stilstaande beeld (tijd 3)
  let goal = o.goal ?? 0, cur = goal, intro = o.from !== undefined && o.from !== null, rate = 8, seen = false, run = false, last = 0, lost = false, tier = 0, row = -1, drew = -9, force = 3, sum = 0, cnt = 0, calm = 0;
  o.canvas.addEventListener?.('webglcontextlost', (e) => { e.preventDefault(); lost = true; send({ t: 'lost' }); });
  const setTier = (n) => { tier = Math.min(TIERS.length - 1, n); S.q = TIERS[tier].q; LOW.value = TIERS[tier].sh ? 0 : 1; S.r.shadowMap.enabled = !!TIERS[tier].sh; if (!TIERS[tier].sh) S.scene.traverse((m) => { if (m.material) m.material.needsUpdate = true; }); S.size(W, H, ratio); force = 3; };
  const draw = (now) => { S.size(W, H, ratio); const r = sc.update(live ? 1 : cur, (now - t0) / 1000); if (force > 0 || Math.abs(cur - drew) > 1e-5 || r === true || live) S.r.shadowMap.needsUpdate = true; if (force > 0) force--; drew = cur; S.render(); return r; };
  const sync = () => { const g = S.r.getContext(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); };
  // Alles vast klaarzetten: programma's vertalen en de zwaarste standen één keer tekenen, vóór het beeld zichtbaar wordt.
  const poses = o.first ? [.3, .5, .72, .9, 1] : live ? [1] : [.3, .6, .85, 1];
  S.q = .08; S.size(W, H, 1, .05); // piepklein: alleen klaarzetten, niet mooi tekenen
  for (const p of poses) { sc.update(p, 1); try { await S.r.compileAsync(S.scene, S.cam); } catch (e) { S.r.compile(S.scene, S.cam); } S.r.shadowMap.needsUpdate = true; S.render(); }
  S.q = 1; S.size(W, H, ratio); sync(); if (!o.full) for (let k = 0; k < 3; k++) { const t0 = performance.now(); let n = 0; for (let i = 0; i < 3; i++) { n++; if (performance.now() - t0 > 90) break; sc.update(poses[i % poses.length], 1 + i * .02); S.r.shadowMap.needsUpdate = true; S.render(); } sync(); const ms = (performance.now() - t0) / n; if (ms < 9) break; setTier(tier + (ms > 40 ? 3 : ms > 18 ? 2 : 1)); }
  cur = intro ? o.from : goal; force = 3; draw(performance.now()); sync();
  // pas tonen als het echte beeld ook werkelijk op het doek staat (anders flitst het kleine voorbereidingsbeeld nog even door)
  for (let i = 0; i < 2; i++) { await new Promise(raf); force = 1; draw(performance.now()); sync(); } send({ t: 'live' });
  const tick = (now) => {
    if (!seen || lost) { run = false; return; } const gap = now - last; last = now; const dt = Math.min(.05, gap / 1000 || .016);
    cur += (goal - cur) * (1 - Math.exp(-dt * rate)); if (Math.abs(goal - cur) < .0004) { cur = goal; rate = 8; }
    const r = draw(now);
    if (r && r.row !== undefined && r.row !== row) { row = r.row; send({ t: 'row', row }); }
    if (sc.pins && cur > .2 && cur < .37) { const ps = sc.pins(); const v = S.target.clone(); send({ t: 'pins', at: (o.pins || []).map((i) => { const a = S.project(ps[i].getWorldPosition(v)); return [a[0], a[1]]; }) }); }
    // loopt het langdurig te traag? dan een trapje lager (nooit heen en weer)
    if (!o.full && gap < 250 && ++calm > 30) { sum += gap; if (++cnt >= 50) { if (sum / cnt > 21.5 && tier < TIERS.length - 1) { setTier(tier + 1); calm = 0; } sum = cnt = 0; } }
    raf(tick);
  };
  const start = () => { if (!run && seen && !lost) { run = true; last = performance.now(); force = 2; raf(tick); } };
  return {
    goal(p) { goal = clamp(p); }, jump(p) { goal = cur = clamp(p); }, see(v) { seen = v; if (intro) { intro = false; if (v) rate = 3.2; else cur = goal; } else if (v && Math.abs(goal - cur) > .25) cur = goal; if (v) start(); },
    size(w, h, r) { W = w; H = h; ratio = r || ratio; force = 2; }, room(r) { S.room = r; force = 3; }, set(s) { sc.set?.(s); if (loading.size) Promise.all([...loading]).then(() => { force = 3; }); }, drag(d) { sc.drag = d; },
    still(p, time = 3) { cur = goal = p; force = 3; sc.update(p, time); S.r.shadowMap.needsUpdate = true; S.render(); }, info: () => ({ tier, dpr: S.dpr, calls: S.r.info.render.calls, tris: S.r.info.render.triangles })
  };
}

/* ---------- in de worker ---------- */
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  let P = null; const q = [];
  const act = (m) => { if (m.t === 'info') postMessage({ t: 'info', v: P.info() }); else P[m.t]?.(...m.a); };
  self.onmessage = (e) => { const m = e.data; if (m.t === 'play') { play({ ...m.o, send: (x) => postMessage(x) }).then((p) => { P = p; q.splice(0).forEach(act); }).catch((x) => postMessage({ t: 'fail', why: String(x && x.message || x) })); } else if (P) act(m); else q.push(m); };
}
