// Thirteen Madagascar periwinkles, one for each million people. Two chemotherapy drugs, vincristine and vinblastine,
// come from this plant. Four of them open. Nine stay in bud, which is shut, not gone.
// The flower is a form in 3D: five lobes that overlap like a pinwheel, wound into a spindle when it is shut.
import { still, clamp, ease, mix, stage } from './kit.js';
import { mosaic, program } from './gl.js';
import { hash } from './ink.js';
const RED = '#c00000', TUBE = .60, NS = 22, NT = 18, TN = 13;
// x and y of the head and its size, all in widths of the picture; lean from upright; color; opens in this order (0 = stays shut)
const WIDE = [
  [.040, .300, .086, -.12, 1, 0], [.152, .330, .099, -.26, 0, 1], [.266, .258, .094, .06, 5, 0], [.292, .392, .076, .12, 3, 0], [.402, .292, .088, -.10, 2, 2], [.500, .238, .084, -.05, 0, 0], [.517, .378, .078, .08, 4, 0],
  [.638, .240, .105, .14, 1, 3], [.758, .190, .092, .03, 4, 0], [.772, .372, .080, -.08, 2, 0], [.846, .160, .082, -.05, 3, 0], [.882, .312, .097, .24, 3, 4], [.956, .172, .090, .15, 0, 0]];
const TALL = [
  [.075, .330, .19, -.10, 1, 0], [.250, .520, .205, -.22, 0, 1], [.300, .245, .20, .04, 5, 0], [.500, .420, .17, .02, 3, 0], [.745, .400, .200, .14, 2, 2], [.930, .690, .18, .12, 4, 0], [.560, .200, .18, .03, 0, 0],
  [.735, .930, .210, .2, 1, 3], [.060, .880, .17, -.10, 2, 0], [.485, .760, .17, .04, 4, 0], [.925, .215, .18, .10, 3, 0], [.265, 1.045, .200, -.15, 3, 4], [.520, 1.190, .165, .05, 0, 0]];
const LEAF = [{ 0: .418, 4: .422, 7: .43, 12: .435 }, { 7: 1.25 }];                                               // which stems carry a pair of leaves, and how far down
export const VS = `#version 300 es
precision highp float;precision highp int;uniform vec4 P[13];uniform vec4 A[13];uniform vec2 V;uniform int Tube;flat out int fl;out vec2 st;out vec3 nn;out float zz,ang,rad;
const float PI=3.14159265;
float wide(float s){return .665*pow(max(s,.0001),.66)*sqrt(max(0.,1.-pow(s,5.)));}
vec3 lobe(float s,float t,float e,float ph){
  float w=wide(s),q=smoothstep(0.,1.,clamp(e*1.45-(1.-s)*.45,0.,1.));
  vec2 o=vec2(.05+s*.95+.035*exp(-pow((t-.25)/.3,2.))*pow(s,6.),t*w+.12*s*s);float ro=length(o),ao=atan(o.y,o.x);
  float zo=.16*sin(s*2.5)-.13*s*s*s+.075*t*s-.10*t*t*s+.02*sin(t*5.+ph*3.+s*4.)*s*s;
  float rc=(.044+.135*pow(sin(PI*pow(s,.86)),1.3))*(1.-pow(s,6.)*.92)*(1.+.20*t),ac=t*.95+s*3.1,zc=s*1.18;
  float k=q*PI*.5,r=mix(rc,ro,sin(k)),a=mix(ac,ao,q)+ph,z=mix(zo,zc,cos(k));return vec3(cos(a)*r,sin(a)*r,z);}
vec3 tube(float s,float a){float r=mix(.030,.044,s)+.026*exp(-pow((s-.88)/.08,2.))+.022*exp(-pow((s-.05)/.06,2.));return vec3(cos(a)*r,sin(a)*r,(s-1.)*${TUBE});}
void main(){
  int NS=Tube==1?14:${NS},NT=Tube==1?14:${NT},c=gl_VertexID%6,q=gl_VertexID/6;ivec2 g=ivec2(q%NS,q/NS)+ivec2(c==1||c==2||c==4?1:0,c==2||c==4||c==5?1:0);
  float s=float(g.x)/float(NS),v=float(g.y)/float(NT);vec3 l,ds,dt;fl=Tube==1?gl_InstanceID:gl_InstanceID/5;float e=A[fl].z;
  if(Tube==1){float a=v*2.*PI;l=tube(s,a);ds=tube(s+.01,a)-l;dt=tube(s,a+.02)-l;st=vec2(s,0);}
  else{float t=v*2.-1.,ph=float(gl_InstanceID%5)*2.*PI/5.+A[fl].w;s=.004+s*.992;l=lobe(s,t,e,ph);ds=lobe(s+.004,t,e,ph)-l;dt=lobe(s,t+.01,e,ph)-l;st=vec2(s,t);float w=wide(s);ang=atan(t*w+.12*s*s,.05+s*.95);rad=atan(w+.12*s*s,.05+s*.95)-1.2566;}
  float f=A[fl].y,p=A[fl].x;vec3 Z=vec3(sin(p)*cos(f),cos(p)*cos(f),sin(f)),X=vec3(cos(p),-sin(p),0.),Y=cross(Z,X);mat3 M=mat3(X,Y,Z);
  vec3 w=M*l;nn=M*normalize(cross(ds,dt));float E=9./(9.-w.z);vec2 o=P[fl].xy+vec2(w.x,-w.y)*P[fl].z*E;zz=w.z;gl_Position=vec4(o/V*2.-1.,.5-(w.z*.02+P[fl].w)*.5,1.);}`;
export const FS = `#version 300 es
precision highp float;precision highp int;uniform vec4 A[13];uniform int Hue[13];uniform int Tube;flat in int fl;in vec2 st;in vec3 nn;in float zz,ang,rad;out vec4 o;
const vec3 LO[6]=vec3[6](vec3(.70,.05,.05),vec3(.91,.40,.13),vec3(.87,.29,.27),vec3(.40,.02,.08),vec3(.80,.20,.09),vec3(.94,.58,.24));
const vec3 MI[6]=vec3[6](vec3(.925,.27,.16),vec3(.97,.66,.25),vec3(.965,.57,.51),vec3(.77,.03,.05),vec3(.955,.47,.23),vec3(.985,.83,.47));
const vec3 HI[6]=vec3[6](vec3(.985,.52,.35),vec3(1.,.86,.50),vec3(1.,.80,.72),vec3(.93,.20,.15),vec3(.99,.70,.42),vec3(1.,.95,.78));
const vec3 EY[6]=vec3[6](vec3(.44,.01,.07),vec3(.76,.03,.05),vec3(.70,.02,.08),vec3(.985,.80,.42),vec3(.52,.02,.07),vec3(.86,.12,.10));
void main(){int h=Hue[fl];float e=A[fl].z;vec3 n=normalize(nn);if(n.z<0.)n=-n;float d=dot(n,normalize(vec3(-.5,.62,.62)));float l=smoothstep(-.15,1.,d);l=mix(l,floor(l*6.+.5)/6.,.45);
 if(Tube==1){vec3 c=mix(mix(LO[h],MI[h],.35),HI[h],l*l);c=mix(vec3(.62,.05,.09),c,smoothstep(.06,.16,st.x));o=vec4(c,1);return;}
 float s=st.x,t=st.y;float veins=.5+.5*cos(t*19.+sin(s*7.)*.5);
 float sh=smoothstep(rad+.30,rad+.02,ang)*smoothstep(.12,.3,s);                                              // the lobe above throws a shadow on this one
 float str=.5+.5*sin(t*13.+float(fl)*2.+sin(s*5.)*.8)*cos(t*31.+s*3.);float v=l*l*.80+.30*smoothstep(.25,1.,s)-.20*(1.-str)*(1.-s*.35)-.42*sh-.12*smoothstep(.08,.0,abs(t+.02))*(1.-s)+.16*smoothstep(.80,.96,s)*(.4+.6*l)-.10*veins*(1.-s);
 float seam=smoothstep(.45,1.,abs(t));float vb=l*.98-.70*smoothstep(-.25,-.95,t)+.34*smoothstep(.35,.95,t)-.06*s;                    // shut: the wound edges, like a furled umbrella
 v=mix(vb,v,smoothstep(.15,.8,e));vec3 c=v<.5?mix(LO[h],MI[h],clamp(v*2.,0.,1.)):mix(MI[h],HI[h],clamp(v*2.-1.,0.,1.));
 float ray=.25+.10*pow(.5+.5*cos(t*6.2),2.)*step(-1.,t)+.03*cos(t*21.);float eye=(1.-smoothstep(ray-.07,ray+.05,s))*smoothstep(.2,.7,e);c=mix(c,EY[h]*(.72+.5*l),eye);
 float th=(1.-smoothstep(.055,.105,s))*smoothstep(.3,.8,e);c=mix(c,h==3?vec3(.45,.02,.07):vec3(1.,.86,.48),th);o=vec4(c,1.);}`;
export function garden(cv, lines) {
  const F = WIDE.map((_, i) => ({ i, e: 0, a: 0, v: 0 })); let q = null, t0 = 0, G = null; const near = { x: -1e4 };
  const place = (w, h) => { const m = w <= 720, L = m ? TALL : WIDE; return { m, w, h, L: L.map(([x, y, s, lean, hue, turn], i) => ({ i, x: x * w, y: y * w, s: s * w, lean, hue, turn, ord: y + (turn ? .08 : 0) })) }; };
  const face = (f, e) => mix(.16, f.turn ? [0, .95, 1.2, .92, 1.08][f.turn] : .16, ease(e)), axis = (p, f) => [Math.sin(p) * Math.cos(f), Math.cos(p) * Math.cos(f), Math.sin(f)];
  // the top of the stem stays put, the head nods forward as it opens
  const pose = n => q.L.map((f, k) => { const b = F[k], full = axis(f.lean, face(f, f.turn ? 1 : 0)), foot = [f.x - full[0] * TUBE * f.s, f.y + full[1] * TUBE * f.s], p = f.lean + b.a, fa = face(f, b.e), ax = axis(p, fa), top = [foot[0] + b.a * f.s * 1.1, foot[1]]; return { f, b, p, fa, top, x: top[0] + ax[0] * TUBE * f.s, y: top[1] - ax[1] * TUBE * f.s }; });
  const step = n => {
    const T = t0 ? n - t0 : 0; F.forEach((b, k) => { const u = q.L[k].turn; b.e = !u ? .0 : still ? 1 : t0 ? clamp((T - 250 - (u - 1) * 520) / 2300) : 0; if (still) return; b.v += -b.a * .0036 - b.v * .03 + .000022 * Math.sin(n / 1500 + b.i * 1.9) + .000012 * Math.sin(n / 640 + b.i * 3.1); b.a = clamp(b.a + b.v, -.22, .22); });
  };
  const over = stage(lines, ({ g, w, h }, n) => {
    if (!q) return; if (q.w !== w) q = place(w, h); g.strokeStyle = RED; g.lineWidth = 1.3; g.lineJoin = 'round'; g.globalAlpha = .8;
    const L = pose(n); L.forEach(({ f, b, top }) => {
      const [x, y] = top, H = h + 10, bx = f.x - Math.sin(f.lean) * (H - y) * .34 + (hash(f.i * 3.3) - .5) * f.s * .5, bend = Math.sin(f.lean) * f.s * .7 * clamp((H - y) / (f.s * 3)), at = t => { const u = 1 - t, c1 = [x - bend * .9, y + (H - y) * .34], c2 = [bx + bend * .2, y + (H - y) * .72]; return [u * u * u * x + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * bx, u * u * u * y + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * H]; };
      g.beginPath(); for (let k = 0; k <= 30; k++) g.lineTo(...at(k / 30)); g.stroke();
      const ly = (q.m ? LEAF[1] : LEAF[0])[f.i]; if (ly) { let t = 0; while (t < .95 && at(t)[1] < ly * w) t += .02; [-1, 1].forEach(s => leaf(g, at(t), s, w * (q.m ? .105 : .036), .95 + .2 * (hash(f.i * 7 + s) - .5) + b.a * s)); }
    });
    g.globalAlpha = 1; g.save(); g.globalCompositeOperation = 'destination-out'; L.forEach(l => { if (l.b.e > .5) { g.beginPath(); g.ellipse(l.x, l.y, l.f.s * .74 * l.b.e, l.f.s * .9 * l.b.e * Math.sin(l.fa), 0, 0, 7); g.fill(); } }); const D = g.createLinearGradient(0, h * .85, 0, h); D.addColorStop(0, 'rgba(0,0,0,0)'); D.addColorStop(1, '#000'); g.fillStyle = D; g.fillRect(0, h * .85, w, h); g.restore();
  }, { live: true });
  // a leaf: two edges and a midrib. It covers whatever line is behind it
  function leaf(g, [x, y], s, z, up) {
    const c = Math.cos(up) * s, k = -Math.sin(up), P = (u, v) => [x + (u * c - v * k * s) * z, y + (u * k + v * c * s) * z + u * u * z * .22], a = P(0, 0), t = P(1, 0); g.beginPath(); g.moveTo(...a); g.bezierCurveTo(...P(.22, -.27), ...P(.74, -.31), ...t); g.bezierCurveTo(...P(.8, .2), ...P(.3, .27), ...a); g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; g.fill(); g.restore(); g.stroke(); g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...P(.5, .01), ...P(.82, 0)); g.stroke();
  }
  const st = mosaic(cv, {
    K: 4, flat: [.075, .05], halo: .16, dot: 0, live: true, body: { open: 'float open(vec2 c,float h){vec4 t=T(ivec2(c),0);float l=dot(t.rgb/max(t.a,.01),vec3(.3,.59,.11));return mix(.55,1.,smoothstep(.05,.2,l));}' },
    grid: (w, h) => { q = place(w, h); const u = w <= 720 ? 2.7 : clamp(w / 400, 3.2, 5); return { u, nx: w / u, ny: h / u }; },
    init(s) { const g = s.g; G = { p: program(g, VS, FS), va: g.createVertexArray() }; },
    onseen: () => { t0 = performance.now(); },
    pass(s, n) {
      const g = s.g, at = G.p.at; step(n); const L = pose(n); g.enable(g.DEPTH_TEST); g.disable(g.BLEND); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.useProgram(G.p.p); g.bindVertexArray(G.va);
      const rank = [...L].sort((a, b) => a.f.ord - b.f.ord).map(l => l.f.i); g.uniform2f(at('V'), s.nx * s.u, s.ny * s.u); g.uniform4fv(at('P'), L.flatMap(l => [l.x, l.y, l.f.s, rank.indexOf(l.f.i) * .06 - .4])); g.uniform4fv(at('A'), L.flatMap(l => [l.p, l.fa, l.b.e < 1 ? ease(l.b.e) : 1, [0, .2, .95, .62, 1.2][l.f.turn] || l.f.i * 1.7])); g.uniform1iv(at('Hue'), L.map(l => l.f.hue));
      g.uniform1i(at('Tube'), 1); g.drawArraysInstanced(g.TRIANGLES, 0, 14 * 14 * 6, 13); g.uniform1i(at('Tube'), 0); g.drawArraysInstanced(g.TRIANGLES, 0, NS * NT * 6, 65);
    },
  });
  const sec = cv.closest('section') || cv.parentElement; sec.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, v = clamp((x - near.x) / 40, -1, 1); if (near.x > -9e3 && q) q.L.forEach((f, k) => { if (Math.hypot(x - f.x, y - f.y) < f.s * 1.2) F[k].v += v * .0026; }); near.x = x; }); sec.addEventListener('pointerleave', () => near.x = -1e4);
  return { st, over };
}
