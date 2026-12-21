// Koppelt een scène aan een <canvas>. main.js regelt het scrollen; dit bestand tekent alleen.
import { Stage } from './kit.js';
import { KINDS } from './scenes.js';

export function mount(canvas, kind, spec = {}, opt = {}) {
  const small = Math.min(innerWidth, innerHeight) < 700; let S;
  try { S = new Stage(canvas, { small }); } catch (e) { return null; }
  // Zonder videokaart (software) tekenen we kleiner en zonder schaduw, zodat het blijft lopen.
  try { const g = S.r.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); if (x && /swiftshader|llvmpipe|software|basic render/i.test(g.getParameter(x.UNMASKED_RENDERER_WEBGL)) && !window.EF3D_FULL) { S.q = .55; S.r.shadowMap.enabled = false; } } catch (e) { /* onbekend: gewoon volledig */ }
  if (!S.resize()) { /* nog geen afmeting: volgt bij de eerste ResizeObserver */ }
  const sc = KINDS[kind](S, spec); let lost = false; canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; opt.onlost?.(); });
  let slow = 0, frames = 0;
  return {
    scene: sc, stage: S,
    resize: () => S.resize(),
    draw(p, time) { if (lost) return null; const r = sc.update(p, time); S.render(); return r || null; },
    /** Bereidt shaders vast voor, zodat het scrollen niet hapert. */
    warm(ps) { for (const p of ps) { sc.update(p, 0); S.r.compile(S.scene, S.cam); } sc.update(ps[0], 0); S.render(); },
    /** Traag apparaat? Dan minder beeldpunten. */
    pace(ms) { if (++frames < 20) return; slow = slow * .92 + ms * .08; if (slow > 27 && S.dpr > .9) { S.q = (S.q || 1) * .8; S.resize(); frames = 0; slow = 0; } },
    pin(i) { const o = sc.pins?.()[i]; return o ? S.project(o.getWorldPosition(S.target.clone())) : null; },
    dispose() { S.dispose(); }
  };
}
