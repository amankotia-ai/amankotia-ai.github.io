// Two reports as real letters, folded in three. One lies open, the other shut, and either can be opened.
// The paper is a strip that bends at its creases; the light on it is worked out from the strip's own shape, and so is its shadow.
import { still, clamp, ease, mix } from './kit.js';
import { program, load, tex } from './gl.js';
import { front, back, fonts, tall } from './print.js';
const N = 72, SH = 24, PI = Math.PI, REST = .21;                                                                                    // points down the strip, and slabs for its shadow
const VS = `#version 300 es
precision highp float;uniform vec2 V,Eye,At;uniform float Turn,W,D,Up;uniform vec4 P[${N}];uniform vec2 E[${N}];out vec2 uv;out vec2 lit;out vec3 pos;
void main(){int i=gl_VertexID/2,j=gl_VertexID&1;vec4 p=P[i];float x=(float(j)-.5)*W;float c=cos(Turn),s=sin(Turn);vec2 q=At+vec2(x*c-p.x*s,x*s+p.x*c);float z=p.y+Up;pos=vec3(q,z);uv=vec2(float(j),p.z);lit=E[i];
float w=(D-z)/D;vec2 r=Eye+(q-Eye)/w;gl_Position=vec4((r.x/V.x*2.-1.)*w,(1.-r.y/V.y*2.)*w,-z/D*w,w);}`;
// the soft shadow of a set of slabs, each blurred by its height over what it falls on
const SOFT = `
float er(float x){float a=abs(x);float t=1.+a*(.278393+a*(.230389+a*(.000972+a*.078108)));t*=t;t*=t;return sign(x)*(1.-1./t);}
float shade(vec2 p,vec2 at,float turn,vec4 S[${SH}],float up,float under,float W){float c=cos(turn),s=sin(turn);vec2 d=p-at;d=vec2(d.x*c+d.y*s,-d.x*s+d.y*c);float k=0.;if(abs(d.x)>W*.95||abs(d.y)>W*1.35)return 0.;
for(int i=0;i<${SH};i++){float z=max(S[i].z+up-under,0.);float g=1.6+z*.42;vec2 q=d-vec2(.10,.34)*z;float a=.5*(er((q.x+W*.5)/g)-er((q.x-W*.5)/g));float b=.5*(er((q.y-S[i].x)/g)-er((q.y-S[i].y)/g));k+=a*b*mix(.46,.15,smoothstep(0.,W*.42,z));}return min(k,.46);}`;
const FS = `#version 300 es
precision highp float;uniform sampler2D Front,Back;uniform float F,L,W,Turn2,Up2,Up,Near;uniform vec2 At2;uniform vec4 S2[${SH}];in vec2 uv;in vec2 lit;in vec3 pos;out vec4 O;${SOFT}
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec3 c;float e;if(gl_FrontFacing){c=texture(Front,vec2(uv.x,uv.y/L)).rgb;e=lit.x;}else{float v=uv.y<F?F-uv.y:F+mod(uv.y-F,F);c=texture(Back,vec2(uv.x,v/(2.*F))).rgb;e=lit.y;}
vec2 g=vec2(uv.x*W,uv.y);e+=(h(floor(g*1.6))-.5)*.008+(h(floor(g*vec2(.35,1.1)))-.5)*.006;if(Near>.5)e*=1.-shade(pos.xy,At2,Turn2,S2,Up2,pos.z,W);
c*=mix(vec3(.80,.77,.80),vec3(1.),clamp(e,0.,1.))*mix(.55,1.,clamp(e,0.,1.))+max(e-1.,0.)*.4;O=vec4(min(c,1.),1);}`;
const GV = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const GF = `#version 300 es
precision highp float;uniform vec2 V,At0,At1,Turns,Ups;uniform float W,K;uniform vec4 S0[${SH}],S1[${SH}];out vec4 O;${SOFT}
void main(){vec2 p=vec2(gl_FragCoord.x,V.y*K-gl_FragCoord.y)/K;float a=shade(p,At0,Turns.x,S0,Ups.x,0.,W),b=shade(p,At1,Turns.y,S1,Ups.y,0.,W);a=1.-(1.-a)*(1.-b);O=vec4(vec3(.141,.039,.055)*a,a);}`;
const CF = `#version 300 es
precision highp float;uniform sampler2D T;uniform vec2 R;out vec4 O;void main(){O=texture(T,gl_FragCoord.xy/R);}`;

const AJAR = .022;                                                                                                    // a shut letter never lies quite flat
// the strip for one letter: how far each flap is open (0 to 1), and how much it bows while it moves
function strip(F, a, b, ba, bb) {
  const Q = [], M = N / 3 | 0, r1 = 2.7, r2 = 1.1;
  const flap = (open, bow, r) => { const phi = mix(PI, REST, open), w = r * PI + 1.5, O = []; let y = 0, z = 0, s = 0; O.push([0, 0, 0]);
    for (let i = 1; i < M; i++) { const t = i / (M - 1), d = i < 8 ? w * i / 7 : w + (F - w) * (i - 7) / (M - 8), m = (d + s) / 2, f = phi * clamp(m / w) + bow * clamp((m - w) / (F - w)) - REST * 1.1 * open * clamp((m - w) / (F - w)); y += -Math.cos(f) * (d - s); z = Math.max(z + Math.sin(f) * (d - s), i > 7 && y > 0 ? 2 * r : 0); s = d; O.push([y, z, d]); } return O; };
  flap(a, ba, r1).reverse().forEach(p => Q.push([-F / 2 + p[0], p[1], F - p[2]])); for (let i = 0; i < M; i++) { const t = (i + .5) / M; Q.push([-F / 2 + F * t, 0, F + F * t]); } flap(b, bb, r2).forEach(p => Q.push([F / 2 - p[0], p[1], 2 * F + p[2]]));
  return Q;
}
// light along the strip: a soft lamp up and to the left, plus the room. Each point looks out in 18 directions and sees what is in the way
const DIR = [...Array(18)].map((_, i) => { const b = (i + .5) / 18 * PI, k = Math.exp(-(((b - 1.98) / .42) ** 2)); return [Math.cos(b), Math.sin(b), .62 + 2.5 * k]; }), FLAT = DIR.reduce((s, d) => s + d[2] * d[1], 0);
function light(Q) {
  const E = new Float32Array(N * 2), T = [], n = Q.length;
  for (let i = 0; i < n; i++) { const p = Q[Math.max(0, i - 1)], q = Q[Math.min(n - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; T.push([(q[0] - p[0]) / l, (q[1] - p[1]) / l]); }
  for (let i = 0; i < n; i++) for (let f = 0; f < 2; f++) {
    const s = f ? -1 : 1, nx = -T[i][1] * s, nz = T[i][0] * s, x = Q[i][0] + nx * .6, z = Q[i][1] + nz * .6; let e = 0;
    for (const [dx, dz, I] of DIR) { const c = nx * dx + nz * dz; if (c <= 0) continue; let hit = false; for (let j = 0; j < n - 1 && !hit; j++) { if (j >= i - 2 && j <= i + 1) continue; const A = Q[j], B = Q[j + 1], ex = B[0] - A[0], ez = B[1] - A[1], den = dx * ez - dz * ex; if (Math.abs(den) < 1e-6) continue; const ax = A[0] - x, az = A[1] - z, t = (ax * ez - az * ex) / den, u = (ax * dz - az * dx) / den; hit = t > .5 && u >= 0 && u <= 1; } if (!hit) e += c * I; }
    E[i * 2 + f] = .955 * (.08 + .92 * e / FLAT);
  }
  return E;
}
const slabs = Q => { const O = new Float32Array(SH * 4), k = (N - 1) / SH; for (let i = 0; i < SH; i++) { const A = Q[Math.round(i * k)], B = Q[Math.round((i + 1) * k)]; O.set([Math.min(A[0], B[0]), Math.max(A[0], B[0]), (A[1] + B[1]) / 2, 0], i * 4); } return O; };

/* letters(canvas, { place(w, h) -> { W, open: [x, y, turn], shut: [x, y, turn] } in CSS px, moved(shutBox) }) */
export async function letters(cv, { place, moved } = {}) {
  const [logo] = await Promise.all([load(new URL('img/logo-original.png', import.meta.url).href), fonts()]);
  const g = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true }); let q = null, w = 0, h = 0, d = 1, top = 0, raf = 0, on = false, seen = false, move = null, peek = 0, hover = 0, last = 0;
  const L = [0, 1].map(r => ({ r, f: 0, v: 0, slot: r, up: 0 }));                                                      // slot 0 is where a letter lies open, slot 1 where the other waits
  const paper = (r, W, k, side) => { const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round((side ? tall(W) * 2 / 3 : tall(W)) * k); const x = c.getContext('2d'); x.scale(k, k); side ? back(x, W, logo) : front(x, W, r, logo); return c; };
  if (!g) {                                                                                                             // no graphics card: the open letter, printed flat
    const x = cv.getContext('2d'), flat = () => { const b = cv.getBoundingClientRect(); if (!b.width) return; q = place(b.width, b.height); const k = Math.min(2, devicePixelRatio || 1); cv.width = b.width * k; cv.height = b.height * k; const F = tall(q.W) / 3, lay = (c, [X, Y, a], h, sh) => { x.save(); x.scale(k, k); x.translate(X, Y); x.rotate(a); x.shadowColor = 'rgb(36 10 14/.22)'; x.shadowBlur = 10 * k; x.shadowOffsetY = 3 * k; x.drawImage(c, 0, 0, c.width, sh, -q.W / 2, -h / 2, q.W, h); x.restore(); };
      const f = paper(top, q.W, k), b2 = paper(0, q.W, k, 1); lay(b2, q.shut, F, b2.height / 2); lay(f, q.open, F * 3, f.height); };
    new ResizeObserver(flat).observe(cv); return { swap: () => { top ^= 1; flat(); return top; }, peek() {}, get top() { return top; } };
  }
  const A = program(g, VS, FS), G = program(g, GV, GF), C = program(g, GV, CF), va = g.createVertexArray(), sh = g.createTexture(), fb = g.createFramebuffer(), aniso = g.getExtension('EXT_texture_filter_anisotropic'); let T = [], B = null;
  const size = () => {
    const b = cv.getBoundingClientRect(); if (!b.width || !b.height) return; const was = q?.W; w = b.width; h = b.height; d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * d); cv.height = Math.round(h * d); q = place(w, h);
    g.bindTexture(g.TEXTURE_2D, sh); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, Math.ceil(w), Math.ceil(h), 0, g.RGBA, g.UNSIGNED_BYTE, null);[[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(([k, v]) => g.texParameteri(g.TEXTURE_2D, k, v));
    if (was !== q.W) { const k = Math.min(Math.max(2, d) * 1.2, 2600 / tall(q.W)), up = c => { const t = tex(g, c, { mip: true }); if (aniso) g.texParameterf(g.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; }; [...T, B].forEach(t => t && g.deleteTexture(t)); T = [0, 1].map(r => up(paper(r, q.W, k))); B = up(paper(0, q.W, k, 1)); }
    paint(); moved?.(q);
  };
  // one letter at this moment: the top flap goes first, the lower one follows
  const shape = l => { const id = [l.r, l.f, l.v, l.slot, l.go, l.up, q.W, q.open, q.shut, l.slot === 1 && !move ? peek : 0].join(); if (l.id === id) return l.X; l.id = id; const F = tall(q.W) / 3, a = ease(clamp(l.f / .62)), b = ease(clamp((l.f - .38) / .62)), va = Math.sin(PI * clamp(l.f / .62)), vb = Math.sin(PI * clamp((l.f - .38) / .62)); const o = Math.max(a, AJAR + (l.slot === 1 && !move ? peek * .17 : 0));
    const Q = strip(F, o, b, .62 * va * l.v, .55 * vb * l.v), s = l.slot, e = l.go ?? s, x = i => mix(q.open[i], q.shut[i], e); return l.X = { Q, E: light(Q), S: slabs(Q), x: x(0), y: x(1), turn: x(2), up: l.up, F }; };
  const paint = () => {
    if (!q || !T.length) return; const X = L.map(shape), f1 = (P, k, v) => g.uniform1f(P.at(k), v), f2 = (P, k, a, b) => g.uniform2f(P.at(k), a, b); g.bindVertexArray(va); g.disable(g.DEPTH_TEST); g.disable(g.BLEND);
    g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, sh, 0); g.viewport(0, 0, Math.ceil(w), Math.ceil(h)); g.useProgram(G.p); f2(G, 'V', w, h); f1(G, 'K', 1); f1(G, 'W', q.W); f2(G, 'At0', X[0].x, X[0].y); f2(G, 'At1', X[1].x, X[1].y); f2(G, 'Turns', X[0].turn, X[1].turn); f2(G, 'Ups', X[0].up, X[1].up); g.uniform4fv(G.at('S0'), X[0].S); g.uniform4fv(G.at('S1'), X[1].S); g.drawArrays(g.TRIANGLES, 0, 3);
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, cv.width, cv.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.useProgram(C.p); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, sh); g.uniform1i(C.at('T'), 0); f2(C, 'R', cv.width, cv.height); g.drawArrays(g.TRIANGLES, 0, 3);
    g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.frontFace(g.CW); g.useProgram(A.p); f2(A, 'V', w, h); f2(A, 'Eye', mix(w / 2, q.open[0], .7), h * .45); f1(A, 'D', q.W * (w <= 720 ? 4.4 : 3)); f1(A, 'W', q.W); g.uniform1i(A.at('Front'), 0); g.uniform1i(A.at('Back'), 1); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, B); g.activeTexture(g.TEXTURE0);
    X.forEach((x, i) => { const o = X[1 - i], P = new Float32Array(N * 4); x.Q.forEach((p, j) => P.set([p[0], p[1], p[2], 0], j * 4)); g.uniform4fv(A.at('P'), P); g.uniform2fv(A.at('E'), x.E); f2(A, 'At', x.x, x.y); f1(A, 'Turn', x.turn); f1(A, 'Up', x.up); f1(A, 'F', x.F); f1(A, 'L', x.F * 3); f1(A, 'Near', +(o.up > x.up + 1)); f2(A, 'At2', o.x, o.y); f1(A, 'Turn2', o.turn); f1(A, 'Up2', o.up); g.uniform4fv(A.at('S2'), o.S); g.bindTexture(g.TEXTURE_2D, T[L[i].r]); g.drawArrays(g.TRIANGLE_STRIP, 0, N * 2); });
  };
  // opening, and changing places: one folds, they pass, the other opens
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const step = n => {
    const t = n - move.t0; if (move.kind === 'open') { const l = L[top]; l.f = seg(t, 250, 2350); l.v = 1; if (t > 2350) move = null; }
    else { const a = L[1 - top], b = L[top], m = ease(seg(t, 700, 1750)); a.f = 1 - seg(t, 0, 1150); a.v = -1; b.f = seg(t, 1350, 3150); b.v = 1; a.go = m; b.go = 1 - m; b.up = 70 * Math.sin(PI * m); a.up = 0; if (t > 3150) { a.slot = 1; b.slot = 0; a.go = b.go = undefined; a.f = 0; b.f = 1; a.up = b.up = 0; move = null; } }
  };
  const tick = n => { raf = 0; const dt = Math.min(50, n - last || 16); last = n; if (move) step(n); const was = peek; peek += (hover - peek) * (1 - Math.exp(-dt / 110)); if (Math.abs(hover - peek) < .002) peek = hover; paint(); if (on && (move || peek !== was)) raf = requestAnimationFrame(tick); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const ro = new ResizeObserver(size), near = new IntersectionObserver(E => { if (E[E.length - 1].isIntersecting) { near.disconnect(); ro.observe(cv); } }, { rootMargin: '90% 0px' }); near.observe(cv);
  if (still) { L[0].f = 1; }
  const look = new IntersectionObserver(E => { const e = E[E.length - 1]; on = e.isIntersecting; if (on && !seen && !still && e.intersectionRect.height > innerHeight * .5) { seen = true; move = { kind: 'open', t0: performance.now() }; } if (on) kick(); }, { threshold: [0, .1, .2, .3, .4, .5, .6, .7, .8] }); look.observe(cv);
  return {
    get top() { return top; }, get busy() { return !!move; }, peek(v) { hover = v && !still ? 1 : 0; kick(); }, L, paint,
    swap() { if (move) return top; top ^= 1; if (still) { L[top].slot = 0; L[top].f = 1; L[1 - top].slot = 1; L[1 - top].f = 0; paint(); } else { seen = true; hover = 0; peek = 0; L[1 - top].f = 1; move = { kind: 'swap', t0: performance.now() }; kick(); } return top; }
  };
}
