// The last picture: a launch. Butterflies rest on the headline with their wings shut, then open them and fly.
// Same wings and same cells as the butterfly further up, in the pale half of the palette so they carry on red.
import { still, clamp, ease, mix } from './kit.js';
import { mosaic, program, tex } from './gl.js';
import { wing, body, BOX } from './wing.js';
const NX = 18, NY = 10, MAX = 14, D = Math.PI / 180, INK = '#2c090e';
const VS = `#version 300 es
precision highp float;uniform vec2 V;uniform vec4 Box;uniform vec4 At[${MAX}],Th[${MAX}];uniform mat3 M[${MAX}];out vec2 uv;out float x0,lit,under;flat out int part,who;
void main(){int q=gl_VertexID%6,c=gl_VertexID/6;ivec2 k=ivec2(c%${NX},c/${NX})+ivec2(q==1||q==2||q==4?1:0,q==2||q==4||q==5?1:0);uv=vec2(k)/vec2(${NX},${NY});part=gl_InstanceID%5;who=gl_InstanceID/5;mat3 R=M[who];vec4 a4=Th[who];vec3 P;lit=1.;under=0.;x0=1.;
if(part<4){float sd=part%2==0?-1.:1.;bool fore=part>1;vec2 w=Box.xy+uv*Box.zw;x0=w.x;if(fore){float s=sin(a4.z),e=cos(a4.z);w=vec2(w.x*e-w.y*s,w.x*s+w.y*e);}float x=max(w.x,0.),t=fore?a4.x:a4.y,a=t*(1.-.2*x*x)+.1*sin(x*3.1)*sin(t+.5);P=R*vec3(sd*w.x*cos(a),w.y,x*sin(a)+(fore?.012:0.));vec3 n=R*vec3(-sd*sin(a),0.,cos(a));under=step(n.z,0.);n*=sign(n.z+1e-4);lit=.66+.42*clamp(dot(n,normalize(vec3(-.45,-.6,.8))),0.,1.);}
else{vec3 e=R*vec3(0.,-.15+uv.y*.53,.01);vec2 d=(R*vec3(0.,1.,0.)).xy;float l=max(length(d),.2);P=e;P.xy+=vec2(-d.y,d.x)/l*(uv.x*2.-1.)*-.066;}
vec2 r=At[who].xy+At[who].z*P.xy*(1.+P.z*.16);gl_Position=vec4(r.x/V.x*2.-1.,r.y/V.y*2.-1.,-clamp(At[who].z/260.,0.,.8)-P.z*.08-(part==4?.012:0.),1.);}`;
const FS = `#version 300 es
precision highp float;precision highp int;uniform sampler2D W0,W1,W2;uniform vec3 Lo[${MAX}],Hi[${MAX}];in vec2 uv;in float x0,lit,under;flat in int part,who;out vec4 O;
void main(){vec4 t=part==4?texture(W2,uv):part>1?texture(W0,uv):texture(W1,uv);if(t.a<.5)discard;vec3 c=t.rgb/t.a;
if(part<4){float k=smoothstep(.26,.5,c.r)*smoothstep(.16,.32,(c.r-c.b)/max(c.r,.01));vec3 w=mix(Lo[who],Hi[who],pow(clamp((c.g-.02)/.74,0.,1.),.62));w=mix(w,Hi[who],under*.3);float s=clamp((1.02-lit)/.36,0.,1.);w=mix(w,Lo[who]*vec3(.97,.9,.86),s*.72);c=mix(c,w,k)*mix(.84,1.,smoothstep(0.,.14,x0));}
O=vec4(min(c,1.),1.);}`;
// from, to: the color at the body and at the edge of the wing
export const TINT = { straw: [[246, 134, 62], [254, 220, 130]], cream: [[249, 178, 74], [255, 238, 190]], pink: [[244, 128, 112], [255, 212, 196]], orange: [[240, 98, 44], [250, 182, 78]] };
// x and y as a share of the sky, size as a share of the width, then the way it points, its bank and its climb in degrees
const SKY = [[.765, .47, .094, 36, -16, 12, 'straw'], [.915, .2, .056, 56, 34, 6, 'cream'], [.6, .3, .05, 26, -40, 14, 'pink'], [.655, .82, .041, 66, -58, 4, 'orange'], [.925, .8, .036, 30, 18, 26, 'pink'], [.47, .16, .03, 52, -22, 10, 'cream'], [.39, .5, .034, 70, -54, 6, 'straw'], [.25, .2, .022, 40, 20, 8, 'pink'], [.155, .5, .017, 60, -40, 4, 'cream']];
const TALL = [[.66, .5, .185, 34, -16, 12, 'straw'], [.86, .15, .098, 54, 34, 6, 'cream'], [.33, .26, .088, 24, -38, 14, 'pink'], [.27, .7, .07, 64, -56, 4, 'orange'], [.9, .69, .062, 30, 20, 24, 'pink'], [.57, .1, .044, 52, -20, 10, 'cream'], [.09, .45, .042, 60, -46, 6, 'straw']];
export const turn = (h, r, p) => { const [s, c, a, b, u, v] = [Math.sin(h * D), Math.cos(h * D), Math.sin(r * D), Math.cos(r * D), Math.sin(p * D), Math.cos(p * D)], X = [b, a * u, -a * v], Y = [0, v, u], Z = [a, -b * u, b * v]; return [X, Y, Z].flatMap(([x, y, z]) => [x * c - y * s, x * s + y * c, z]); };   // bank, then climb, then heading; one column per axis

/* flight(canvas, section, { feel, perch, cast })
     feel   a canvas over the first, for the feelers. when   they leave once this is fully on screen. perch(canvas) -> points on the headline to rest on, in CSS px, left to right
     cast(w, h) -> a fixed list instead: [x, y, size, heading, bank, climb, tint, wing angle, sweep] with x, y and size in CSS px */
export function flight(cv, sec, { feel, perch, when, cast, sky = h => h } = {}) {
  let q = null, G = null, t0 = 0, now = []; const E = { x: 0, y: 0, on: 0 }, seed = i => { const x = Math.sin(i * 91.7 + 4.1) * 4375.5; return x - Math.floor(x); };
  const lay = (w, h) => {
    if (cast) return { w, h, all: cast(w, h).map((a, i) => ({ i, x: a[0], y: a[1], S: a[2], h: a[3], r: a[4], p: a[5], c: a[6], a: a[7], back: a[8], ox: 0, oy: 0, held: 1 })) };
    const m = w <= 720, H = sky(h), P = perch?.(cv) || [], L = (m ? TALL : SKY).map((a, i) => ({ i, x: a[0] * w, y: a[1] * H, S: a[2] * w, h: a[3], r: a[4], p: a[5], c: a[6], ox: 0, oy: 0 })), rest = P[P.length - 1], s0 = Math.max(23, .54 * (when ? parseFloat(getComputedStyle(when).fontSize) : 50));
    [...L].sort((a, b) => a.x - b.x).forEach((b, k) => { const n = P[Math.min(P.length - 2, Math.round(k * (P.length - 2) / (L.length - 1)))]; b.from = n ? [...n, s0 * (.86 + .28 * seed(b.i))] : [b.x - w * .1, h, s0]; b.late = 260 + k * 70 + seed(b.i + 9) * 520; });
    if (rest) L.push({ i: L.length, x: rest[0], y: rest[1], S: s0 * 1.12, h: 82, r: -90, p: 0, c: 'straw', ox: 0, oy: 0, sits: 1 }); return { w, h, all: L };
  };
  // a few beats, then a glide, the way these fly. a is the wing's angle: 1.45 shut, 0 flat, below that the downstroke
  const beat = (n, b, haste = 0) => { const T = n / 1000 + seed(b.i + 3) * 9, C = 3.1 + seed(b.i + 5) * 1.6, k = T % C / C, hz = 1.55 + .55 * seed(b.i + 7) + (b.S < q.w * .03 ? .5 : 0), e = Math.max(haste, clamp(Math.min(k / .08, (.62 - k) / .14))); return [.2 + .1 * Math.sin(T * .9) + e * (.32 + .72 * Math.sin(T * hz * 6.283)), e, T * hz * 6.283]; };
  const pose = (b, n) => {
    if (b.held) return { ...b, a: [b.a, b.a * .96] };
    if (b.sits) { const k = still ? .35 : .5 - .5 * Math.cos(n / 1500); return { ...b, y: b.y - b.S * .13, a: [mix(1.44, .62, k), mix(1.44, .56, k)], r: mix(-90, -64, k), back: .5 - .16 * k }; }
    const go = still ? 1 : t0 ? clamp((n - t0 - b.late) / 2600) : 0, o = ease(go), up = 1 - (1 - go) ** 2.2, d = Math.hypot(b.ox, b.oy), [a, e, ph] = beat(n, b, go > 0 && go < .92 ? 1 : clamp(d / (q.w * .02))), T = n / 1000 + b.i * 2.3, w = still ? 0 : o * q.w * .006 * (1 + b.S / (q.w * .1));
    const free = still ? [.28 + .5 * seed(b.i + 2), 0, 0] : [a, e, ph], wake = clamp(go * 9), x = mix(b.from[0], b.x, o) + w * Math.sin(T * .43) + b.ox * o, y = mix(b.from[1] - b.from[2] * .13 * (1 - o), b.y, up * .55 + o * .45) + w * 1.3 * Math.sin(T * .61 + 1) - free[1] * b.S * .05 * Math.cos(free[2]) * o + b.oy * o;
    return { ...b, x, y, S: mix(b.from[2], b.S, o), h: mix(82, b.h + (still ? 0 : 5 * Math.sin(T * .43 + 1.6)), o), r: mix(-90, b.r + (still ? 0 : 7 * Math.sin(T * .37)), ease(clamp(go * 1.5))), p: b.p * o, back: .5 * (1 - ease(clamp(go * 3))), a: [mix(1.42, free[0], wake), mix(1.42, free[0] * .94 - .03, wake)] };
  };
  const st = mosaic(cv, {
    K: 4, flat: [.085, .06], halo: 0, dot: 0, live: !cast,
    grid: (w, h) => { q = lay(w, h); const u = cast ? clamp(w / 150, 1.6, 4) : w <= 720 ? 2 : clamp(w / 520, 2.5, 4); return { u, nx: w / u, ny: h / u }; },
    init(s) { const g = s.g; G = { p: program(g, VS, FS), va: g.createVertexArray(), t: [wing('fore', 700, 2.1), wing('hind', 700, 2.1), body(120)].map(c => tex(g, c, { mip: true })) }; },
    pass(s, n) {
      const g = s.g, at = G.p.at; q.all.forEach(b => { if (b.held || b.sits) return; const dx = b.x + b.ox - E.x, dy = b.y + b.oy - E.y, d = Math.hypot(dx, dy) || 1, R = q.w * .05 + b.S * 1.5, k = E.on && d < R ? (1 - d / R) * R * .55 : 0; b.ox = mix(b.ox, dx / d * k, k ? .07 : .022); b.oy = mix(b.oy, dy / d * k, k ? .07 : .022); });
      now = q.all.map(b => pose(b, n)); const N = now.length, col = (c, j) => TINT[c][j].map(v => v / 255);
      g.enable(g.DEPTH_TEST); g.disable(g.BLEND); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.useProgram(G.p.p); g.bindVertexArray(G.va); G.t.forEach((t, i) => { g.activeTexture(g.TEXTURE4 + i); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(at('W' + i), 4 + i); }); g.activeTexture(g.TEXTURE0);
      g.uniform2f(at('V'), s.nx * s.u, s.ny * s.u); g.uniform4f(at('Box'), ...BOX); g.uniform4fv(at('At'), now.flatMap(b => [b.x, b.y, b.S, 0])); g.uniform4fv(at('Th'), now.flatMap(b => [...b.a, b.back || 0, 0])); g.uniformMatrix3fv(at('M'), false, now.flatMap(b => turn(b.h, b.r, b.p))); g.uniform3fv(at('Lo'), now.flatMap(b => col(b.c, 0))); g.uniform3fv(at('Hi'), now.flatMap(b => col(b.c, 1)));
      g.drawArraysInstanced(g.TRIANGLES, 0, NX * NY * 6, N * 5); feel && feelers();
    },
    body: { open: 'float open(vec2 c,float h){vec4 t=T(ivec2(c),0);return mix(.9,1.,smoothstep(.05,.2,dot(t.rgb/max(t.a,.01),vec3(.3,.59,.11))));}' },
  });
  if (when) { new IntersectionObserver(L => { if (L[L.length - 1].isIntersecting && !t0) t0 = performance.now(); }, { threshold: 1 }).observe(when); new IntersectionObserver(L => { if (!L[L.length - 1].isIntersecting) { t0 = 0; q?.all.forEach(b => b.ox = b.oy = 0); } }).observe(cv); }
  // two feelers each, in line
  const feelers = () => { const d = Math.min(2, devicePixelRatio || 1), W = Math.round(q.w * d), H = Math.round(q.h * d); if (feel.width !== W || feel.height !== H) { feel.width = W; feel.height = H; } const g = feel.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, q.w, q.h); g.strokeStyle = g.fillStyle = INK; now.forEach(b => { const M = turn(b.h, b.r, b.p), to = (x, y, z) => [b.x + b.S * (M[0] * x + M[3] * y + M[6] * z), b.y + b.S * (M[1] * x + M[4] * y + M[7] * z)]; g.lineWidth = clamp(b.S * .012, .8, 1.5); [-1, 1].forEach(s => { const a = to(s * .02, -.12, .02), m = to(s * .07, -.27, .07), e = to(s * .2, -.42, .12); g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...m, ...e); g.stroke(); g.beginPath(); g.arc(...e, clamp(b.S * .024, 1, 3.2), 0, 7); g.fill(); }); }); };
  sec?.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const b = cv.getBoundingClientRect(); E.x = e.clientX - b.left; E.y = e.clientY - b.top; E.on = 1; }); sec?.addEventListener('pointerleave', () => E.on = 0);
  return st && Object.assign(st, { again: () => { t0 = performance.now(); st.kick(); } });
}
// places to rest: the tops of chosen letters in a line of text, measured in the canvas's own pixels
export function tops(h, letters) {
  return cv => { const b = cv.getBoundingClientRect(), n = h.firstChild, s = getComputedStyle(h), g = document.createElement('canvas').getContext('2d'), r = document.createRange(), P = []; g.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; const A = g.measureText('x').fontBoundingBoxAscent; letters.forEach(i => { r.setStart(n, i); r.setEnd(n, i + 1); const k = r.getBoundingClientRect(), m = g.measureText(n.data[i]); P.push([k.left - b.left + k.width / 2, k.top - b.top + A - m.actualBoundingBoxAscent, Math.round(k.top)]); }); const y = P[0][2], x = Math.max(...P.filter(p => p[2] === y).map(p => p[0])); return P.filter((p, i) => p[2] === y || p[0] > x + 24 || i === P.length - 1).map(p => p.slice(0, 2)); };                                        // on two lines, nobody sits between them
}
