// Two tumors, the same DNA. Each strand is wound round its spools and the spools are packed into a coil, except in one
// place, where the DNA comes loose and can be read. The place is different in each tumor.
// A real form in 3D: 147 letters wound 1.65 times round eight balls, 10.5 letters to a turn. Not to scale.
import { still, clamp, ease, mix, stage } from './kit.js';
import { mosaic, program } from './gl.js';
import { hash } from './ink.js';
const TAU = Math.PI * 2, R = 1.18, RD = .27, TURN = 1.65, BP = 147, RISE = .56, N = 30, FR = 1.42, ADV = .74, GAP = 44;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const wrap = t => { const a = -(t - .5) * TURN * TAU; return [R * Math.cos(a), R * Math.sin(a), (t - .5) * RISE * 2]; };
const Q = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
// the spool, once: x y z radius kind phase
function spool() {
  const P = []; for (let k = 0; k < 8; k++) { const a = (k % 4 + .5) * TAU / 4 + (k > 3 ? .5 : 0); P.push([Math.cos(a) * .44, Math.sin(a) * .44, k > 3 ? .3 : -.3, .52, 0, k / 8]); }
  for (let i = 0; i < BP; i++) { const t = i / (BP - 1), p = wrap(t), T = norm(add(wrap(t + .004), wrap(t - .004), -1)), n = norm([p[0], p[1], 0]), b = cross(T, n), f = i / 10.5 * TAU; P.push([...p, .25, 1, i / 10.5]); if (i < BP - 1) { const q = wrap((i + .5) / (BP - 1)); P.push([...q, .25, 1, (i + .5) / 10.5]); } }
  return P;
}
const VS = `#version 300 es
precision highp float;layout(location=0) in vec2 q;layout(location=1) in vec4 p;layout(location=2) in vec2 k;layout(location=3) in vec4 m0;layout(location=4) in vec4 m1;layout(location=5) in vec4 m2;layout(location=6) in vec4 st;
uniform vec2 V;uniform float F;out vec2 uv;out float kind,ph,op,rr,zz;flat out vec2 id;
void main(){vec3 l=p.xyz;vec3 w=vec3(dot(m0.xyz,l)+m0.w,dot(m1.xyz,l)+m1.w,dot(m2.xyz,l)+m2.w);float r=p.w;
 float c=cos(st.w),s=sin(st.w);w=vec3(w.x,w.y*c-w.z*s,w.y*s+w.z*c);float e=F/(F-w.z);vec2 a=vec2(st.x,st.y)+vec2(w.x,-w.y)*st.z*e;rr=r;zz=w.z;float R=r*st.z*e;uv=q*1.06;vec2 o=a+q*1.06*R;gl_Position=vec4(o/V*2.-1.,0.,1.);kind=k.x;ph=k.y;id=vec2(p.x+p.y*3.,p.z);op=OPEN;}`;
const FS = `#version 300 es
precision highp float;in vec2 uv;in float kind,ph,op,rr,zz;flat in vec2 id;out vec4 o;
vec3 ramp(float t){vec3 c[10]=vec3[10](vec3(.12,.03,.05),vec3(.3,.03,.08),vec3(.5,.03,.09),vec3(.72,.03,.06),vec3(.87,.17,.1),vec3(.94,.33,.17),vec3(.96,.49,.22),vec3(.97,.66,.25),vec3(.99,.83,.46),vec3(1.,.93,.74));t=clamp(t,0.,.999)*9.;int i=int(t);return mix(c[i],c[i+1],fract(t));}
void main(){float d=dot(uv,uv);if(d>1.)discard;vec3 n=vec3(uv.x,-uv.y,sqrt(1.-d));float z=zz+n.z*rr;gl_FragDepth=clamp(.5-z/40.,0.,1.);
 float l=max(0.,dot(n,normalize(vec3(-.55,.72,.62))));l=floor(l*5.+.35)/5.*.6+l*.4;float ao=mix(.3,1.,smoothstep(-2.4,1.9,z));float t;
 float gr=kind<1.5?.5+.5*cos(ph*6.2832+uv.x*.0):1.;if(kind<.5)t=mix(.03+.26*l*ao,.42+.5*l,op);else if(kind<1.5)t=mix(.05+.5*l*sqrt(l)*ao+.06*gr*ao,.3+.5*l+.16*gr,op);else if(kind<2.5)t=mix(.05+.44*l*ao,.36+.62*l,op);else t=mix(.02+.2*l*ao,.34+.5*l,op);
 vec3 c=ramp(t);if(kind<.5)c=mix(c,mix(vec3(.9,.38,.32),vec3(1.,.78,.68),l),op*.85);if(kind>2.5&&op>.3){float b=mod(kind-3.,4.);vec3 h=b<.5?vec3(.99,.84,.47):b<1.5?vec3(.93,.29,.17):b<2.5?vec3(.97,.6,.53):vec3(.97,.67,.26);c=mix(c,h*(.8+.28*l),op*.9);}
 o=vec4(c,1.);}`;
export function dna(cv, lines) {
  const tumors = [{ at: .27, i: 0 }, { at: .71, i: 1 }], S = { to: still ? 1 : 0, now: still ? 1 : 0, px: 0, py: 0, key: '' }; let G = null, box = {};
  const place = (w, h) => { const m = w <= 720, top = m ? 30 : 34, H = (h - top * 2) / 2, q = Math.min(H / (2 * (FR + 1.62)) * .96, m ? 40 : 90); return { m, q, y: [top + H * .5 - 2, top * 2 + H * 1.5 - 10], at: m ? [.36, .66] : [.27, .71], gap: m ? 5.6 : clamp(w * .36 / q, 7, 12) }; };
  // where each spool sits when the strand is open by o, and the loose DNA between them
  function build(o, spin) {
    const inst = [], loose = [], pt = (p, r, k, ph, op) => loose.push(...p, r, k, ph, op);
    tumors.forEach((T, ti) => {
      const nuc = []; [-1, 1].forEach(s => { let x = s * (o * box.gap / 2 + ADV * .5); for (let k = 0; k < N; k++) { const near = o * Math.exp(-k / .95), i = s < 0 ? -1 - k : k, th = i * Math.PI + i * .17 + ti * 1.1 + near * 1.1, r = FR * (1 - .82 * near), c = [x, Math.cos(th) * r, Math.sin(th) * r + near * 1.4], d = [0, -Math.cos(th), -Math.sin(th)], ph = .3 + near * .8, ax = norm(add([Math.cos(ph), 0, 0], cross([1, 0, 0], d), Math.sin(ph))), yy = cross(ax, d); nuc[i + N] = { c, d, yy, ax, op: Math.min(1, near * 1.15) }; x += s * (ADV + near * 1.9); } });
      nuc.forEach(u => inst.push(u.d[0], u.yy[0], u.ax[0], u.c[0], u.d[1], u.yy[1], u.ax[1], u.c[1], u.d[2], u.yy[2], u.ax[2], u.c[2], ti, u.op));
      const to = (u, l) => [0, 1, 2].map(k => u.c[k] + u.d[k] * l[0] + u.yy[k] * l[1] + u.ax[k] * l[2]);
      for (let i = 0; i < nuc.length - 1; i++) {
        const a = nuc[i], b = nuc[i + 1], A = to(a, wrap(1)), A2 = to(a, wrap(1.03)), B = to(b, wrap(0)), B2 = to(b, wrap(-.03)), mid = i === N - 1, L = Math.hypot(...add(A, B, -1)), n = mid ? Math.max(12, Math.round(GAP * (.25 + .75 * o))) : Math.max(10, Math.round(clamp(L / .1, 10, 34))), ta = norm(add(A2, A, -1)), tb = norm(add(B, B2, -1)), k = L * .9;
        const on0 = t => mid ? o * Math.min(1, Math.sin(Math.PI * t) * 2.2) : 0; let prev = null; const op0 = mid ? o : Math.min(a.op, b.op); const pos = t => { const t2 = t * t, t3 = t2 * t; const p = [0, 1, 2].map(j => (2 * t3 - 3 * t2 + 1) * A[j] + (t3 - 2 * t2 + t) * ta[j] * k + (-2 * t3 + 3 * t2) * B[j] + (t3 - t2) * tb[j] * k); if (mid) { const u = Math.sin(Math.PI * t); p[2] += 2.6 * o * u * u; p[1] = mix(p[1], .3 * Math.sin(t * TAU) * (ti ? -1 : 1), o * Math.pow(u, .5)); } return p; };
        for (let j = 0; j <= n; j++) { const t = j / n, p = pos(t), T1 = norm(add(pos(Math.min(1, t + .01)), pos(Math.max(0, t - .01)), -1)), up = Math.abs(T1[1]) > .9 ? [0, 0, 1] : [0, 1, 0], n1 = norm(cross(T1, up)), b1 = cross(T1, n1), z = mid ? 1 + 1.35 * o * Math.pow(Math.sin(Math.PI * t), .55) : 1, rs = mix(.125, .078, on0(t)) * z, f = (mid ? (j - n / 2) : j) / 10.5 * TAU + (mid ? spin : i), on = mid ? o * Math.min(1, .25 + Math.sin(Math.PI * t) * 1.6) : op0, E = [0, 2.4].map(q => add(add(p, n1, Math.cos(f + q) * RD * z), b1, Math.sin(f + q) * RD * z));
          E.forEach((e, s) => { pt([...e, ti], rs, 2, t * 9 + s * .5, on); if (prev) for (let q = 1; q < 5; q++) pt([...e.map((v, c) => mix(prev[s][c], v, q / 5)), ti], rs, 2, t * 9 + s * .5, on); }); prev = E; if (mid || j % 2) { const h = Math.floor(hash(j * 1.7 + 3) * 4); for (let m = 1; m < 10; m++) pt([...E[0].map((v, c) => mix(v, E[1][c], m / 10)), ti], .05 * z, 3 + (m < 5 ? h : (h + 2) % 4), t, on); } }
      }
    });
    return { inst: new Float32Array(inst), loose: new Float32Array(loose) };
  }
  const st = mosaic(cv, {
    K: 4, flat: [.085, .055], halo: .16, dot: 0, body: { open: 'float open(vec2 c,float h){vec4 t=T(ivec2(c),0);float l=dot(t.rgb/max(t.a,.01),vec3(.3,.59,.11));return mix(.5,1.,smoothstep(.06,.24,l));}' }, grid: (w, h) => { box = place(w, h); const u = w <= 720 ? 2.9 : clamp(w / 380, 3.4, 5); S.key = ''; return { u, nx: w / u, ny: h / u }; },
    init(s) {
      const g = s.g, sp = spool(), v = []; sp.forEach(p => Q.forEach(c => v.push(...c, ...p))); G = { n: v.length / 8 };
      const vsA = VS.replace('layout(location=6) in vec4 st;', 'layout(location=6) in vec2 io;uniform vec4 St[2];').replace('void main(){', 'void main(){vec4 st=St[int(io.x+.5)];').replace('OPEN', 'io.y'), vsB = `#version 300 es
precision highp float;layout(location=0) in vec2 q;layout(location=1) in vec4 p;layout(location=2) in vec4 k;uniform vec4 St[2];uniform vec2 V;uniform float F;out vec2 uv;out float kind,ph,op,rr,zz;flat out vec2 id;
void main(){vec4 st=St[int(p.w+.5)];vec3 w=p.xyz;float c=cos(st.w),s=sin(st.w);w=vec3(w.x,w.y*c-w.z*s,w.y*s+w.z*c);float e=F/(F-w.z);float R=k.x*st.z*e;uv=q*1.06;vec2 o=st.xy+vec2(w.x,-w.y)*st.z*e+uv*R;gl_Position=vec4(o/V*2.-1.,0.,1.);kind=k.y;ph=k.z;op=k.w;rr=k.x;zz=w.z;id=vec2(0);}`;
      G.A = program(g, vsA, FS); G.B = program(g, vsB, FS); const buf = d => { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); if (d) g.bufferData(g.ARRAY_BUFFER, d, g.STATIC_DRAW); return b; }, att = (l, n, stride, off, div) => { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, g.FLOAT, false, stride * 4, off * 4); g.vertexAttribDivisor(l, div); };
      G.va = g.createVertexArray(); g.bindVertexArray(G.va); buf(new Float32Array(v)); att(0, 2, 8, 0, 0); att(1, 4, 8, 2, 0); att(2, 2, 8, 6, 0); G.bi = buf(); att(3, 4, 14, 0, 1); att(4, 4, 14, 4, 1); att(5, 4, 14, 8, 1); att(6, 2, 14, 12, 1);
      G.vb = g.createVertexArray(); g.bindVertexArray(G.vb); buf(new Float32Array(Q.flat())); att(0, 2, 2, 0, 0); G.bl = buf(); att(1, 4, 8, 0, 1); att(2, 4, 8, 4, 1); g.bindVertexArray(null);
    },
    pass(s, n) {
      const g = s.g; S.now = still ? 1 : mix(S.now, S.to, .075); if (Math.abs(S.now - S.to) < .0005) S.now = S.to; const o = ease(S.now), k = o.toFixed(4), spin = still ? 0 : n / 2600, D = build(o, spin);
      if (S.key !== k) { g.bindBuffer(g.ARRAY_BUFFER, G.bi); g.bufferData(g.ARRAY_BUFFER, D.inst, g.DYNAMIC_DRAW); S.key = k; } g.bindBuffer(g.ARRAY_BUFFER, G.bl); g.bufferData(g.ARRAY_BUFFER, D.loose, g.DYNAMIC_DRAW);
      g.enable(g.DEPTH_TEST); g.disable(g.BLEND); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); const rock = still ? 0 : .12 * Math.sin(n / 3100), St = tumors.flatMap((T, i) => [box.at[i] * s.w, box.y[i], box.q, rock + S.py * .22 + (i ? -.05 : .05)]);
      [[G.A, G.va, G.n, D.inst.length / 14], [G.B, G.vb, 6, D.loose.length / 8]].forEach(([P, va, c, m]) => { g.useProgram(P.p); g.uniform4fv(P.at('St'), St); g.uniform2f(P.at('V'), s.nx * s.u, s.ny * s.u); g.uniform1f(P.at('F'), 13); g.bindVertexArray(va); g.drawArraysInstanced(g.TRIANGLES, 0, c, m); });
    },
    live: true,
  });
  if (!st) return { open() {} };
  st.cv.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); S.py = (e.clientY - b.top) / b.height - .5; });
  stage(lines, ({ g, w, h }) => { const p = place(w, h), M = clamp(w * .05, 20, 80); g.font = '400 15px Commissioner'; g.fillStyle = 'rgb(36 10 14/.68)'; const r = p.q * (FR + 1.55); ['One tumor', 'Another tumor'].forEach((t, i) => g.fillText(t, M, p.y[i] - r - 9)); });
  return { open: v => { S.to = v; if (still) st.kick(); } };
}
