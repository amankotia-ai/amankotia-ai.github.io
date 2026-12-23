// The last picture: a field of shut cells on red. Where you point, it opens, and the tissue is there underneath.
import { still, clamp, mix } from './kit.js';
import { mosaic } from './gl.js';
import { tissue } from './tissue.js';
export function field(cv, sec, { big = 2.1, R = [.45, .34], sway = .32, rise = 0 } = {}) {
  const E = { x: null, y: null, px: 0, py: 0, pull: 0 }; let t = null;
  const st = mosaic(cv, {
    flat: [.13, .11], halo: 0, dotr: .3, shut: [.5, 0, .02], live: true,
    grid: (w, h) => { const u = w <= 720 ? 4 : clamp(w / 250, 4.6, 7); return { u, nx: Math.ceil(w / u), ny: Math.floor(h / u) }; },
    fill: s => { const W = Math.round(s.nx * s.u), H = Math.round(s.ny * s.u), key = W + 'x' + H; if (t?.key !== key) t = { key, ...tissue(W, H, { seed: 11, edge: false, count: 40, big: Math.min(big, 700 / H), fat: 1.3, pen: 2.1, dense: [2, 2] }) }; const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = s.nx; c.height = s.ny; g.imageSmoothingQuality = 'high'; g.drawImage(t.cv, 0, 0, s.nx, s.ny); return { src: c }; },
    body: { uniforms: 'uniform vec3 P;uniform float Rise;', over: 'vec4 over(vec4 a,vec2 p){return a*(Rise>0.?smoothstep(0.,1.,(floor(p.y*.5)*2.+1.)/Rise):1.);}', open: 'float open(vec2 c,float h){float d=length(c-P.xy)/P.z;vec4 t=T(ivec2(c),0);float l=dot(t.rgb,vec3(.3,.59,.11));return smoothstep(1.,.72,d+(h-.5)*.22)*mix(.6,1.,smoothstep(.05,.2,l));}', tone: 'vec3 tone(vec3 c,vec2 p){float l=dot(c,vec3(.3,.59,.11));return mix(c,c*vec3(1.05,1.25,1.2)+vec3(.05,.1,.09),smoothstep(.12,.3,l)*(1.-smoothstep(.45,.62,l)));}' },
    set: (at, s, n) => { const a = still ? 1 : n / 5200, ix = s.w * (.5 + sway * Math.sin(a)), r = Math.min(s.h * R[0], s.w * R[1]), iy = s.h * (.5 + .1 * Math.sin(a * 1.7)), keep = (v, L) => rise ? clamp(v, Math.min(r * 1.1, L / 2), Math.max(L - r * 1.1, L / 2)) : v; E.x = mix(E.x ?? keep(ix, s.w), keep(E.pull ? E.px : ix, s.w), .07); E.y = mix(E.y ?? keep(iy, s.h), keep(E.pull ? E.py : iy, s.h), .07); s.g.uniform1f(at('Rise'), rise * s.h / s.u); s.g.uniform3f(at('P'), E.x / s.u, E.y / s.u, r / s.u); },
  });
  sec.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const b = cv.getBoundingClientRect(); E.px = e.clientX - b.left; E.py = Math.min(e.clientY - b.top, b.height * .85); E.pull = 1; }); sec.addEventListener('pointerleave', () => E.pull = 0); return st;
}
