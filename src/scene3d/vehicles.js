// Auto, bestelbus en vrachtwagencabine. De carrosserie is één glad gevormd vlak; ramen, naden, lampen en
// wielkasten worden in de shader op dat vlak getekend. Zo blijft het haarscherp en is het één tekenopdracht.
import * as K from './kit.js';
const { Group, Mesh, Vector2, mat, box, cyl, at, grp, merged, sh, lerp, clamp } = K;

const line = (pts, x) => { let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++; const [a, b] = [pts[i], pts[i + 1]]; return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]))); };
/** Vloeiende daklijn door de punten. */
const flow = (pts, soft) => (x) => { let s = 0, w = 0; for (let i = -6; i <= 6; i++) { const k = 1 - Math.abs(i) / 7; s += line(pts, x + i / 6 * soft) * k; w += k; } return s / w; };

/** Carrosserie: doorsneden langs de lengteas. o: x0, x1, y0, top(x), W, belt, tum, r, bow, lean(x, y), end */
function shell(o) {
  const NS = 18, NA = 8, NT = 9, NX = 88, NE = 7; const pos = [], idx = []; const half = (o.x1 - o.x0) / 2, mid = (o.x1 + o.x0) / 2; const end = o.end || .1;
  const plan = (x) => { const k = clamp((Math.abs(x - mid) / half - .62) / .38); return 1 - k * k * (o.pinch ?? .07); }; const side = (y, W) => W - (y > o.belt ? (y - o.belt) * o.tum : 0) - Math.pow((y - o.y0 - .35) / 1.1, 2) * (o.belly ?? .03);
  const shift = (x, y, z) => { const s = Math.sign(x - mid), k = clamp((Math.abs(x - mid) / half - .55) / .45); return x - s * k * k * (o.bow ?? .12) * Math.pow(z / o.W, 2) + (o.lean ? o.lean(x, y) * k : 0); };
  const ring = (x, e) => { const top = o.top(x) - e, bot = o.y0 + e * .6, W = o.W * plan(x) - e, r = Math.max(.02, o.r - e * .4); const q = []; for (let i = 0; i <= NS; i++) { const y = lerp(bot, top - r, i / NS); q.push([side(y, W), y]); } const zc = side(top - r, W) - r; for (let i = 1; i <= NA; i++) { const a = i / NA * Math.PI / 2; q.push([zc + Math.cos(a) * r, top - r + Math.sin(a) * r]); } for (let i = 1; i <= NT; i++) { const z = zc * (1 - i / NT); q.push([z, top + (1 - Math.pow(z / zc, 2)) * (o.crown ?? .025)]); } return [...q.map(([z, y]) => [z, y]), ...q.slice(0, -1).reverse().map(([z, y]) => [-z, y])]; };
  const st = []; for (let i = NE; i > 0; i--) { const a = i / NE * Math.PI / 2; st.push([o.x0 + end * (1 - Math.cos(Math.PI / 2 - a)), end * (1 - Math.sin(Math.PI / 2 - a))]); } for (let i = 0; i <= NX; i++) st.push([lerp(o.x0 + end, o.x1 - end, i / NX), 0]); for (let i = 1; i <= NE; i++) { const a = i / NE * Math.PI / 2; st.push([o.x1 - end + end * Math.sin(a), end * (1 - Math.cos(a))]); }
  const rings = st.map(([x, e]) => ring(x, e)); const M = rings[0].length; rings.forEach((q, i) => q.forEach(([z, y]) => pos.push(shift(st[i][0], y, z), y, z)));
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < M - 1; j++) { const a = i * M + j, b = a + M; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  // voor- en achterkant dichtmaken, meebuigend met de neus
  for (const e of [0, rings.length - 1]) { const q = rings[e], h = (M + 1) / 2, x = st[e][0], N = 14, base = pos.length / 3; for (let j = 0; j < h; j++) for (let n = 0; n <= N; n++) { const z = lerp(q[j][0], -q[j][0], n / N); pos.push(shift(x, q[j][1], z), q[j][1], z); } for (let j = 0; j < h - 1; j++) for (let n = 0; n < N; n++) { const a = base + j * (N + 1) + n, b = a + N + 1; e ? idx.push(a, b, a + 1, a + 1, b, b + 1) : idx.push(a, a + 1, b, b, a + 1, b + 1); } }
  const g = new K.BufferGeometry(); g.setAttribute('position', new K.Float32BufferAttribute(pos, 3)); for (let i = 0; i < idx.length; i += 3) { const a = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = a; } g.setIndex(idx); g.computeVertexNormals(); return g;
}
const GL = `
float aa(float d){return clamp(.5-d/max(fwidth(d),1e-5),0.,1.);} float smax(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
float bx(vec2 p,vec2 c,vec2 h,float r){vec2 q=abs(p-c)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;} float ln(vec2 p,vec2 a,vec2 b){vec2 d=normalize(b-a);return dot(p-a,vec2(-d.y,d.x));}`;
const paints = new Map();
/** Lak waarop de shader ramen, naden en lampen tekent. */
function paint(color, name, glsl) {
  const key = name + color; if (paints.has(key)) return paints.get(key); const m = new K.MeshPhysicalMaterial({ color, roughness: .3, clearcoat: 1, clearcoatRoughness: .06, shadowSide: K.DoubleSide }); m.customProgramCacheKey = () => name;
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP;${GL}`).replace('#include <color_fragment>', `#include <color_fragment>\nvec3 P=vP;float az=abs(P.z);vec3 co=diffuseColor.rgb,em=vec3(0.);float ro=roughness;vec3 GLS=vec3(.006,.011,.013),DK=vec3(.012,.014,.015);${glsl}\ndiffuseColor.rgb=co;`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=ro;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=em;'); };
  paints.set(key, m); return m;
}
const lamp = (sd, c, e) => `{float d=${sd};float k=aa(d);co=mix(co,DK,k);float q=aa(d+.016);co=mix(co,${c},q);em+=${e}*q;ro=mix(ro,.12,k);}`;
const glass = (sd) => `{float k=aa(${sd});co=mix(co,GLS,k);ro=mix(ro,.05,k);}`; const dark = (sd, k = '1.') => `{float k=aa(${sd})*${k};co=mix(co,DK,k);ro=mix(ro,.7,k);}`;

/** Wiel met lichtmetalen velg. */
export function alloy(r = .34, w = .22, spokes = 10) {
  const prof = [[r * .64, -w / 2], [r * .9, -w / 2], [r * .975, -w * .42], [r, -w * .3], [r, w * .3], [r * .975, w * .42], [r * .9, w / 2], [r * .64, w / 2]].map((q) => new Vector2(...q)); const t = sh(new Mesh(new K.LatheGeometry(prof, 44), mat(0x141618, { roughness: .82 }))); t.rotation.x = Math.PI / 2;
  const al = mat(0xc9cecc, { metalness: .85, roughness: .3 }); const g = grp(t, at(cyl(r * .63, r * .63, w * .5, mat(0x0c0e0f, { roughness: .7 }), 36), 0, 0, 0, Math.PI / 2, 0, 0)); const parts = [];
  for (const s of [1, -1]) { parts.push([new K.TorusGeometry(r * .635, r * .035, 10, 44), 0, 0, s * w * .46], [new K.CylinderGeometry(r * .15, r * .17, w * .12, 20), 0, 0, s * w * .4, Math.PI / 2, 0, 0]); for (let i = 0; i < spokes; i++) { const a = i / spokes * Math.PI * 2; parts.push([new K.BoxGeometry(r * .54, r * .085, w * .1), Math.cos(a) * r * .37, Math.sin(a) * r * .37, s * w * .4, 0, 0, a]); } }
  g.add(merged(parts, al)); return g;
}

/** Personenauto (hatchback, 4,3 m) of bestelbus (5 m). Neus wijst naar +x. */
export function car({ van = false, color = 0xe6e9e5 } = {}) {
  const g = new Group(); const L = van ? 5 : 4.3, W = van ? .97 : .9, X = van ? 1.62 : 1.32, R = van ? .35 : .335; const dk = mat(0x101314, { roughness: .75 });
  const top = van ? flow([[-2.5, 2.24], [-2.35, 2.3], [.75, 2.32], [1.1, 2.22], [1.78, 1.42], [2.2, 1.26], [2.5, 1.02]], .16) : flow([[-2.15, .98], [-2.02, 1.12], [-1.55, 1.37], [-.75, 1.48], [.05, 1.46], [1.02, .99], [1.55, .91], [2.0, .8], [2.15, .7]], .17);
  const geo = shell({ x0: -L / 2, x1: L / 2, y0: van ? .3 : .24, top, W, belt: van ? 1.3 : .95, tum: van ? .1 : .4, r: van ? .13 : .085, bow: van ? .13 : .17, end: van ? .1 : .13, pinch: van ? .05 : .08, crown: .03, lean: (x, y) => x > 0 ? -Math.max(0, y - (van ? .75 : .5)) * (van ? .16 : .3) : Math.max(0, y - (van ? 1.1 : .55)) * (van ? .03 : .12) });
  const wz = van ? '(.97-max(P.y-1.3,0.)*.1)' : '(.9-max(P.y-.95,0.)*.4)'; const arch = `float ar=length(vec2(abs(P.x)-${X},P.y-${R}));if(ar<${(R + .055).toFixed(3)}&&az>.5)discard;`;
  const gl = van ? `${arch}
    float sd=az-(${wz}-.05); // <0: bovenkant, >0: zijkant
    ${dark(`P.y-(abs(P.x)>1.95?.6:.42)`)}
    ${glass(`max(smax(smax(1.36-P.y,P.y-2.02,.08),smax(.62-P.x,ln(P.xy,vec2(1.16,2.05),vec2(1.72,1.36)),.08),.06),-sd)`)}
    ${glass(`max(smax(smax(1.44-P.y,P.y-2.14,.1),az-(${wz}-.12),.12),1.-P.x)`)}
    if(az>.75){${dark(`max(abs(P.x-.52)-.0045,max(.44-P.y,P.y-2.14))`, '.85')}${dark(`max(abs(P.x+.78)-.0045,max(.44-P.y,P.y-2.14))`, '.85')}${dark(`max(abs(P.x-1.5)-.0045,max(.82-P.y,P.y-1.36))`, '.85')}${dark(`bx(P.xy,vec2(-1.45,1.3),vec2(.68,.012),.01)`, '.85')}${dark(`bx(P.xy,vec2(.66,1.18),vec2(.08,.018),.015)`)}${dark(`bx(P.xy,vec2(.38,1.18),vec2(.06,.018),.015)`)}}
    if(P.x>2.){${lamp(`max(smax(smax(.88-P.y,P.y-1.09,.05),.5-az,.05),2.05-P.x)`, 'vec3(.75,.8,.82)', 'vec3(.5,.48,.4)')}${dark(`bx(vec2(az,P.y),vec2(0.,.96),vec2(.42,.07),.03)`)}${dark(`bx(vec2(az,P.y),vec2(0.,.7),vec2(.6,.06),.03)`)}{float k=aa(bx(vec2(az,P.y),vec2(0.,.5),vec2(.26,.055),.008));co=mix(co,vec3(.85,.55,.02),k);}}
    if(P.x<-2.35){${dark(`max(abs(az)-.005,.6-P.y)`, '.85')}${lamp(`bx(vec2(az,P.y),vec2(.86,1.25),vec2(.07,.3),.03)`, 'vec3(.45,.01,.01)', 'vec3(.12,0.,0.)')}}` : `${arch}
    float sd=az-(${wz}-.05);
    ${dark('P.y-.3')}
    {float w=max(smax(smax(1.0+.035*(-P.x)-P.y,P.y-1.375-.02*(-P.x),.05),smax(ln(P.xy,vec2(.1,1.42),vec2(.9,1.0)),ln(P.xy,vec2(-1.72,1.05),vec2(-1.3,1.36)),.05),.06),-sd);w=max(w,.022-abs(P.x+.2));w=max(w,.016-abs(P.x+1.08-(P.y-1.)*.28));${glass('w')}}
    ${glass(`max(smax(smax(1.03-P.y,P.y-1.4,.08),az-(${wz}-.11),.1),.05-P.x)`)}
    ${glass(`max(smax(smax(1.1-P.y,P.y-1.36,.06),az-(${wz}-.14),.1),P.x+1.3)`)}
    if(az>.72){${dark(`max(abs(P.x-.86+(P.y-.6)*.05)-.004,max(.33-P.y,P.y-.985))`, '.85')}${dark(`max(abs(P.x+.2)-.004,max(.33-P.y,P.y-1.0))`, '.85')}${dark(`max(abs(P.x+1.0-max(.68-P.y,0.)*.55-max(P.y-.9,0.)*.2)-.004,max(.33-P.y,P.y-1.02))`, '.85')}${dark('max(abs(P.y-.34)-.003,abs(P.x+.07)-.93)', '.85')}${dark('bx(P.xy,vec2(-.06,.87),vec2(.085,.014),.013)', '.9')}${dark('bx(P.xy,vec2(-.86,.88),vec2(.085,.014),.013)', '.9')}}
    if(P.x>1.02&&az<.8){${dark(`max(abs(az-.68+(P.x-1.)*.06)-.004,.79-P.y)`, '.8')}}
    if(P.x>1.7){${lamp('smax(smax(.63+.05*(az-.5)-P.y,P.y-.735-.06*(az-.5),.04),smax(.47-az,1.74-P.x,.04),.04)', 'vec3(.72,.78,.8)', 'vec3(.55,.53,.46)')}${dark('bx(vec2(az,P.y),vec2(0.,.665),vec2(.43,.034),.02)')}${dark('bx(vec2(az,P.y),vec2(0.,.4),vec2(.56,.065),.04)')}{float k=aa(bx(vec2(az,P.y),vec2(0.,.545),vec2(.26,.05),.008));co=mix(co,vec3(.85,.55,.02),k);}}
    if(P.x<-1.75){${lamp('smax(smax(.8-P.y,P.y-.95,.05),smax(.44-az,P.x+1.84,.04),.04)', 'vec3(.45,.01,.01)', 'vec3(.12,0.,0.)')}${dark('max(abs(P.y-.6)-.004,az-.78)', '.8')}{float k=aa(bx(vec2(az,P.y),vec2(0.,.7),vec2(.26,.05),.008));co=mix(co,vec3(.85,.55,.02),k);}}`;
  const b = paint(color, van ? 'bus' : 'auto', gl); g.add(sh(new Mesh(geo, b)));
  g.add(at(box(L - .5, van ? .7 : .42, W * 1.24, dk, .05), 0, van ? .62 : .45, 0)); g.add(at(box(X * 2 - .85, .2, W * 1.8, dk, .04), 0, van ? .36 : .3, 0));
  for (const x of [X, -X]) for (const z of [1, -1]) g.add(at(alloy(R, .23, van ? 7 : 10), x, R, z * (W - .125)));
  const bm = mat(color, { roughness: .3, physical: true, clearcoat: 1 }); for (const z of [1, -1]) { const m = sh(new Mesh(new K.SphereGeometry(1, 20, 14), van ? dk : bm)); m.scale.set(van ? .07 : .075, van ? .15 : .06, van ? .1 : .1); g.add(at(m, van ? 1.52 : .74, van ? 1.52 : 1.03, z * (W + .07))); }
  g.H = van ? 2.32 : 1.48; g.L = L; return g;
}

/** Vrachtwagencabine; oorsprong midden onder de cabine, neus naar +x. Voorwiel op x = -.25. */
export function cab(color) {
  const g = new Group(); const dk = mat(0x15191a, { roughness: .6 }); const geo = shell({ x0: -1.1, x1: 1.16, y0: .62, top: flow([[-1.1, 3.34], [-.2, 3.32], [.6, 3.18], [1.16, 2.98]], .3), W: 1.22, belt: 1.9, tum: .045, r: .16, bow: .13, end: .12, pinch: .035, belly: 0, crown: .04, lean: (x, y) => x > 0 ? -Math.max(0, y - 1.75) * .15 : 0 });
  const gl = `if(length(vec2(P.x+.25,P.y-.5))<.6&&az>.5)discard;
    ${dark('P.y-(P.x>.75?1.02:.86)')}
    ${glass(`max(smax(smax(1.9-P.y,P.y-2.72,.1),smax(-.3-P.x,ln(P.xy,vec2(.62,2.75),vec2(.84,1.9)),.08),.08),1.1-az)`)}
    if(P.x>.55&&az<1.1){${glass('smax(smax(1.86-P.y,P.y-2.78,.12),az-1.05,.14)')}${dark('bx(vec2(az,P.y),vec2(0.,1.45),vec2(.86,.29),.06)')}{float k=aa(bx(vec2(az,P.y),vec2(0.,1.45),vec2(.8,.25),.03))*step(.45,fract(P.y*11.));co=mix(co,vec3(.05,.056,.058),k);}}
    if(P.x>.7){${lamp('smax(smax(.76-P.y,P.y-.96,.05),.68-az,.05)', 'vec3(.75,.8,.82)', 'vec3(.55,.52,.42)')}{float k=aa(bx(vec2(az,P.y),vec2(0.,.8),vec2(.26,.055),.008));co=mix(co,vec3(.85,.55,.02),k);}}
    if(az>1.05){${dark('max(abs(P.x+.42)-.006,max(1.04-P.y,P.y-2.86))', '.85')}${dark('max(abs(P.x-.9+max(P.y-1.8,0.)*.2)-.006,max(1.04-P.y,P.y-2.86))', '.85')}${dark('max(abs(P.y-1.04)-.005,abs(P.x-.24)-.66)', '.85')}${dark('bx(P.xy,vec2(-.24,1.72),vec2(.11,.022),.02)')}}`;
  g.add(sh(new Mesh(geo, paint(color, 'cabine', gl))), at(box(1.95, .7, 1.5, dk, .04), -.02, 1.02, 0)); g.add(at(box(.14, .07, 2.05, dk, .03), .95, 2.86, 0)); for (const z of [1, -1]) g.add(at(box(.13, .52, .2, dk, .05), .92, 2.28, z * 1.42), at(box(.05, .04, .24, dk, .015), .86, 2.5, z * 1.3), at(box(.13, .2, .18, dk, .04), .92, 1.88, z * 1.41)); return g;
}
