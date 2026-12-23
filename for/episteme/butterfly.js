// One specimen, read twice: a butterfly. The left wing is cells, open and shut. The right wing carries the same pattern
// in the letters A, C, G and T. The wings start shut and open when you arrive; the wing under the pointer turns to face you.
import { still, clamp, ease, mix, stage } from './kit.js';
import { mosaic, program, tex } from './gl.js';
import { wing, body, BOX } from './wing.js';
const RED = '#c00000', SOFT = 'rgb(36 10 14/.68)', NX = 26, NY = 14, B = [.066, -.15, .264];                                          // the body: half width, top, half length
const VS = `#version 300 es
precision highp float;uniform vec2 V,C;uniform float S,Tilt;uniform vec4 Th;uniform vec4 Box;uniform vec3 Bd;uniform int What;out vec2 uv;out float lit;out float x0;flat out int id;
void main(){int q=gl_VertexID%6;int c=gl_VertexID/6;ivec2 k=ivec2(c%${NX},c/${NX})+ivec2(q==1||q==2||q==4?1:0,q==2||q==4||q==5?1:0);uv=vec2(k)/vec2(${NX},${NY});vec3 P;lit=1.;x0=0.;id=gl_InstanceID;
if(What==0){float sd=gl_InstanceID%2==0?-1.:1.;bool fore=gl_InstanceID>1;vec2 w=Box.xy+uv*Box.zw;x0=w.x;float t=sd<0.?(fore?Th.x:Th.y):(fore?Th.z:Th.w);
float x=max(w.x,0.);float a=t*(1.-.20*x*x)+.10*sin(x*3.1)*sin(t+.5);P=vec3(sd*w.x*cos(a),w.y+.05*sin(a)*x,x*sin(a)+(fore?.02:0.));lit=1.03-.55*pow(max(0.,sin(a)-.12),1.4)-.035*sd;}
else{P=vec3((uv.x*2.-1.)*Bd.x,Bd.y+uv.y*Bd.z*2.,.3);}
P.xy/=1.-P.z*.24*step(P.z,.29);float s=sin(Tilt),e=cos(Tilt);vec2 r=C+S*vec2(P.x*e-P.y*s,P.x*s+P.y*e);gl_Position=vec4(r.x/V.x*2.-1.,r.y/V.y*2.-1.,What==1?-.9:-P.z*.5,1);}`;
const FS = `#version 300 es
precision highp float;precision highp int;uniform sampler2D W0,W1,W2;uniform int What;in vec2 uv;in float lit;in float x0;flat in int id;out vec4 O;
void main(){vec4 t=What==1?texture(W2,uv):id>1?texture(W0,uv):texture(W1,uv);if(t.a<.5)discard;vec3 c=t.rgb/t.a;c*=lit;if(What==0)c*=mix(.74,1.,smoothstep(.0,.16,x0));O=vec4(min(c,1.),1);}`;
function glyphs(g) {
  const c = document.createElement('canvas'), S = 64, W = [460, 660, 860]; c.width = S * 4; c.height = S * 3; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  W.forEach((wt, r) => { x.font = `${wt} 70px Commissioner`; [...'ACGT'].forEach((l, i) => { x.save(); x.beginPath(); x.rect(i * S, r * S, S, S); x.clip(); x.translate((i + .5) * S, (r + .53) * S); x.scale(.98, 1.1); x.fillText(l, 0, 0); x.restore(); }); });
  const t = tex(g, c, { mip: true }); return t;
}
// where it sits: the middle of the body, one wing's length, and its lean
export function place(w, h) { const m = w <= 720; return m ? { m, w, h, S: w * .425, x: w * .515, y: h * .43, tilt: -.2 } : { m, w, h, S: w * .3, x: w * (w < 1150 ? .588 : .603), y: h * .446, tilt: -.21 }; }
export function readings(cv, lines) {
  let q = null, t0 = 0, G = null, want = 0, face = 0, A = null; const LET = q => { const l = q.m ? 7 : clamp(q.w / 176, 7.2, 11.5); return [l, l * 1.22]; }, at0 = (x, y) => { const s = Math.sin(q.tilt), c = Math.cos(q.tilt); return [q.x + q.S * (x * c - y * s), q.y + q.S * (x * s + y * c)]; };
  // wing angles: shut, then open, then a slow breath. The hind wings follow a moment later
  const angle = (n, side, late) => { if (still) return .16; const t = t0 ? n - t0 - late : 0, o = ease(clamp((t - 250) / 1900)), breath = .24 + .15 * Math.sin((n - late) / 1500 - 1.2) + .05 * Math.sin((n - late) / 610), f = face * side; return mix(1.46, clamp(breath - Math.max(0, f) * .22 + Math.max(0, -f) * .42, .02, 1.2), o); };
  const st = mosaic(cv, {
    K: 4, flat: [.085, .06], halo: .16, dotr: .3, wait: document.fonts.load('660 70px Commissioner'), live: true, onseen: () => { t0 = performance.now(); }, sized: () => over.paint(),
    grid: (w, h) => { q = place(w, h); const u = q.m ? 2.7 : clamp(w / 380, 3.2, 5.2); A = null; return { u, nx: w / u, ny: h / u }; },
    init(s) { const g = s.g; G = { p: program(g, VS, FS), va: g.createVertexArray(), t: [wing('fore', 1000), wing('hind', 1000), body(200)].map(c => tex(g, c, { mip: true })), abc: glyphs(g) }; },
    pass(s, n) {
      const g = s.g, at = G.p.at; face = mix(face, want, .06); g.enable(g.DEPTH_TEST); g.disable(g.BLEND); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.useProgram(G.p.p); g.bindVertexArray(G.va); G.t.forEach((t, i) => { g.activeTexture(g.TEXTURE4 + i); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(at('W' + i), 4 + i); }); g.activeTexture(g.TEXTURE0);
      g.uniform2f(at('V'), s.nx * s.u, s.ny * s.u); g.uniform2f(at('C'), q.x, q.y); g.uniform1f(at('S'), q.S); g.uniform1f(at('Tilt'), q.tilt); g.uniform4f(at('Th'), angle(n, -1, 0), angle(n, -1, 130), angle(n, 1, 0), angle(n, 1, 130)); g.uniform4f(at('Box'), ...BOX); g.uniform3f(at('Bd'), ...B);
      g.uniform1i(at('What'), 0); g.drawArraysInstanced(g.TRIANGLES, 0, NX * NY * 6, 4); g.uniform1i(at('What'), 1); g.drawArraysInstanced(g.TRIANGLES, 0, NX * NY * 6, 1);
    },
    body: {
      uniforms: 'uniform sampler2D abc;uniform float Lod,BR;uniform vec2 L,Mid,Ax;',
      open: 'float open(vec2 c,float h){vec4 t=T(ivec2(c),0);float l=dot(t.rgb/max(t.a,.01),vec3(.3,.59,.11));return mix(.88,1.,smoothstep(.05,.2,l));}',
      over: `float side(vec2 r){float z=dot(r,vec2(-Ax.y,Ax.x))/BR;return dot(r,Ax)-BR*(z<-2.2?0.:z<-1.15?.52:z<1.05?.78:.64*(1.-smoothstep(2.4,5.9,z)));}
vec4 over(vec4 a,vec2 p){if(side(floor(p)+.5-Mid)<0.)return a;vec2 q=floor(p/L),f=fract(p/L);vec2 m=(q+.5)*L;if(side(m-Mid)<L.x*.5+1.)return vec4(0);vec4 s=textureLod(src,m/vec2(N),float(K0)+1.);if(s.a<.5)return vec4(0);vec3 c=s.rgb/s.a;float l=dot(c,vec3(.3,.59,.11));float w=l<.2?2.:l<.5?1.:0.;float k=floor(hash(q+3.1)*4.);float v=textureLod(abc,vec2((k+f.x)/4.,(w+f.y)/3.),Lod).a;vec3 k2=mix(c,c*c*vec3(1.04,.66,.6),.78);v=min(1.,v*1.35);return vec4(k2*v,v)+vec4(c,1.)*.16*smoothstep(.12,.34,l)*(1.-v);}` },
    set: (at, s) => { const g = s.g, L = LET(q); g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D, G.abc); g.uniform1i(at('abc'), 3); g.uniform2f(at('L'), L[0] / s.u, L[1] / s.u); g.uniform2f(at('Mid'), q.x / s.u, q.y / s.u); g.uniform2f(at('Ax'), Math.cos(q.tilt), Math.sin(q.tilt)); g.uniform1f(at('BR'), q.S * B[0] * .98 / s.u); g.uniform1f(at('Lod'), Math.max(0, Math.log2(64 / (L[1] * s.d)) - .3)); },
  });
  // in line: the feelers, the changed letter and the two labels
  const over = stage(lines, ({ g, w, h }, n) => {
    if (!q) return; if (q.w !== w || q.h !== h) q = place(w, h); const L = LET(q), o = still ? 1 : t0 ? ease(clamp((n - t0 - 1900) / 900)) : 0, sway = still ? 0 : .014 * Math.sin(n / 1300); g.strokeStyle = RED; g.lineWidth = 1.3; g.globalAlpha = .85;
    [-1, 1].forEach(s => { const a = at0(s * .022, -.135), b = at0(s * (.07 + sway), -.30), c = at0(s * (.215 + sway * 2), -.47); g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...b, ...c); g.stroke(); g.fillStyle = RED; g.beginPath(); g.arc(...c, q.m ? 2.2 : 3.4, 0, 7); g.fill(); });
    // the labels, each on a short line from its own wing
    g.font = '400 15px Commissioner'; g.textBaseline = 'alphabetic'; const say = (s, L, x, y) => { g.globalAlpha = o; g.fillStyle = SOFT; g.textAlign = s; L.forEach((t, i) => g.fillText(t, x, y + i * 20)); }, bar = (a, b, c, d) => { g.globalAlpha = .85 * o; g.strokeStyle = RED; g.beginPath(); g.moveTo(a, b); g.lineTo(a + (c - a) * o, b + (d - b) * o); g.stroke(); };
    if (q.m) { const [a, y0] = at0(-.5, .86), [b, y1] = at0(.36, 1.0), Y = h - 36; bar(a, y0 + 8, a, Y - 6); bar(b, y1 + 8, b, Y - 6); say('center', ['Which regions', 'are open'], a, Y + 6 - 0); say('center', ['Which letters', 'have changed'], b, Y + 6); }
    else { const [a, y0] = at0(-.765, .27), [b, y1] = at0(.835, .11); bar(a, y0, a - w * .034, y0); bar(b, y1, b + w * .02, y1); say('right', ['Which regions', 'are open'], a - w * .034 - 12, y0 - 4); say('left', ['Which letters', 'have changed'], b + w * .02 + 10, y1 - 4); }
    g.globalAlpha = o; const [ax, ay] = at0(.62, -.205), x = (Math.floor(ax / L[0]) + .5) * L[0], y = (Math.floor(ay / L[1]) + .5) * L[1], z = (q.m ? 26 : clamp(w / 38, 30, 52)) * (.6 + .4 * o); g.fillStyle = 'rgba(192,0,0,.24)'; g.beginPath(); g.roundRect(x - z * .68, y - z * .68, z * 1.36, z * 1.36, z * .36); g.fill(); g.fillStyle = RED; g.beginPath(); g.roundRect(x - z / 2, y - z / 2, z, z, z * .27); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${z * .66}px Commissioner`; g.fillText('A', x, y + z * .035); g.globalAlpha = 1;
  }, { live: true });
  const sec = cv.closest('section') || lines, look = e => { const b = lines.getBoundingClientRect(), x = e.clientX - b.left - q.x, y = e.clientY - b.top - q.y; want = Math.hypot(x, y) < q.S * 1.15 ? Math.sign(x * Math.cos(q.tilt) + y * Math.sin(q.tilt)) : 0; };
  sec.addEventListener('pointermove', look); sec.addEventListener('pointerdown', look); ['pointerleave', 'pointercancel'].forEach(k => sec.addEventListener(k, () => want = 0)); document.fonts.ready.then(() => over.paint()); return { st, over };
}
