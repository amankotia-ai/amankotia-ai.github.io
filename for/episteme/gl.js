// The fine mosaic. A picture is cut into small cells, and calm areas join up into cells two and four times the size,
// so there is detail where the picture has detail and hero-sized cells where it does not. Runs on the graphics card.
import { still } from './kit.js';
const VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const HEAD = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform sampler2D src;uniform sampler2D lev;uniform sampler2D ids;uniform ivec2 N;uniform int K0;uniform float U,Dpr,Time;uniform vec2 Off,Res;uniform vec3 Shut;uniform float Halo,DotA,DotR;uniform vec2 Flat;
vec4 T(ivec2 c,int l){ivec2 n=N>>l;if(any(lessThan(c,ivec2(0)))||any(greaterThanEqual(c,n)))return vec4(0);return texelFetch(src,c,l+K0);}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
`;
const LEV = HEAD + `out vec4 o;
bool calm(ivec2 b,int l,float th){vec4 m=T(b,l);if(m.a<.97)return false;vec3 a=m.rgb/m.a;for(int j=0;j<4;j++){vec4 k=T(b*2+ivec2(j&1,j>>1),l-1);if(distance(k.rgb/max(k.a,.01),a)>th)return false;}return true;}
void main(){ivec2 c=ivec2(gl_FragCoord.xy);ivec2 q=c>>2;bool a=calm(q,2,Flat.y);if(a)for(int j=0;j<4;j++)a=a&&calm(q*2+ivec2(j&1,j>>1),1,Flat.x*1.25);o=vec4(a?1.:calm(c>>1,1,Flat.x)?.5:0.,0,0,1);}`;
const MAIN = body => HEAD + body.uniforms + `
out vec4 O;
float sdb(vec2 p,float h,float r){vec2 d=abs(p)-h+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
${body.open || 'float open(vec2 c,float h){return 1.;}'}
${body.tone || 'vec3 tone(vec3 c,vec2 p){return c;}'}
struct B{float s,o,a;vec2 m;vec3 c;};
B block(vec2 p){B b;ivec2 c=ivec2(floor(p));b.a=0.;b.s=1.;b.o=0.;if(any(lessThan(c,ivec2(0)))||any(greaterThanEqual(c,N)))return b;int L=int(texelFetch(lev,c,0).r*2.+.5);ivec2 q=c>>L;b.s=float(1<<L);b.m=(vec2(q)+.5)*b.s;vec4 t=T(q,L);b.a=t.a;b.c=t.rgb/max(t.a,.01);if(t.a>.45)b.o=open(b.m,hash(vec2(q)+b.s*7.3));return b;}
${body.over || 'vec4 over(vec4 a,vec2 p){return a;}'}
vec4 lay(vec4 a,vec3 c,float k){return vec4(c*k,k)+a*(1.-k);}
void main(){
  vec2 px=vec2(gl_FragCoord.x,Res.y-gl_FragCoord.y)/Dpr;vec2 p=(px-Off)/U;float aa=.5/(U*Dpr);vec4 A=vec4(0);
  B b=block(p);
  ivec2 d=ivec2(floor(p))>>1;vec4 dt=T(d,1);if(dt.a>.55){float r=length(p-(vec2(d)*2.+1.))-DotR;float od=open(vec2(d)*2.+1.,hash(vec2(d)+14.6));A=lay(A,Shut,DotA*smoothstep(aa,-aa,r)*(1.-smoothstep(.3,.9,max(od,b.o))));}
  if(Halo>0.){float H=0.;vec3 hc=vec3(0);for(int i=0;i<8;i++){float t=float(i)*.7854;B n=block(p+vec2(cos(t),sin(t))*1.05);if(n.a<.45||n.o<.05)continue;float w=min(.34*n.s,1.);float k=smoothstep(aa,-aa,sdb(p-n.m,n.s*.5*n.o+w*n.o,.34*n.s+w*.5))*n.o;if(k>H){H=k;hc=n.c;}}A=lay(A,tone(hc,p),H*Halo);}
  if(b.a>.45&&b.o>.01){float h=b.s*.5*b.o*(b.s>1.?.985:1.);float k=smoothstep(aa,-aa,sdb(p-b.m,h,min(.27*b.s,.9)*min(1.,b.o*1.2)));vec4 f=textureLod(src,p/vec2(N),float(K0));vec3 c=mix(b.c,f.rgb/max(f.a,.01),f.a>.6?.42:0.);A=lay(A,tone(c,p),k);}
  O=over(A,p);
}`;
export function program(g, vs, fs) {
  const p = g.createProgram(); [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); g.attachShader(p, o); });
  g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) console.error(g.getProgramInfoLog(p)); const L = {}; return { p, at: n => L[n] ??= g.getUniformLocation(p, n) };
}
export const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
export function tex(g, img, { mip = false, near = false } = {}) { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, img); if (mip) g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, near ? g.NEAREST : mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, near ? g.NEAREST : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); return t; }

/* mosaic(canvas, {
     grid(w,h) -> { u, nx, ny, ox, oy }   cell size and the grid's place, in CSS px (nx and ny are rounded up to 4)
     fill(st) -> { src: canvas or null, ids: canvas or null }   the picture, one pixel per cell (K = 1)
     K, pass(st, n)   or: draw it yourself into st.fbo, K times finer than the cells
     body   GLSL: uniforms, open, tone, over.   set(at, st, n)   its uniforms. live   keeps drawing }) */
export function mosaic(cv, o) {
  const g = cv.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: 'high-performance' }); if (!g) { cv.classList.add('nogl'); return null; }
  const st = { cv, g, w: 0, h: 0, seen: 0, on: false, run: true, ready: false, K: o.K || 1 }, K0 = Math.log2(st.K), lev = program(g, VS, LEV), main = program(g, VS, MAIN({ uniforms: '', ...o.body })); let raf = 0, dirty = true;
  g.bindVertexArray(st.vao = g.createVertexArray()); const mk = () => g.createTexture(), S = mk(), L = mk(), I = mk(), F = g.createFramebuffer(); st.fbo = g.createFramebuffer(); st.src = S; const depth = g.createRenderbuffer();
  const par = (t, min) => { g.bindTexture(g.TEXTURE_2D, t); [[g.TEXTURE_MIN_FILTER, min], [g.TEXTURE_MAG_FILTER, min === g.NEAREST ? g.NEAREST : g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(([a, b]) => g.texParameteri(g.TEXTURE_2D, a, b)); };
  const std = P => { g.uniform1i(P.at('src'), 0); g.uniform1i(P.at('lev'), 1); g.uniform1i(P.at('ids'), 2); g.uniform2i(P.at('N'), st.nx, st.ny); g.uniform1i(P.at('K0'), K0); g.uniform2f(P.at('Flat'), ...(o.flat || [.07, .085])); };
  const levels = () => { g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, S); g.generateMipmap(g.TEXTURE_2D); g.bindFramebuffer(g.FRAMEBUFFER, F); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, L, 0); g.viewport(0, 0, st.nx, st.ny); g.disable(g.DEPTH_TEST); g.disable(g.BLEND); g.useProgram(lev.p); std(lev); g.bindVertexArray(st.vao); g.drawArrays(g.TRIANGLES, 0, 3); };
  const put = (t, img) => { g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, t === S); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, img); };
  st.refill = () => { if (!st.w || !o.fill) return; const r = o.fill(st); if (!r) return; put(S, r.src); par(S, g.LINEAR_MIPMAP_LINEAR); if (r.ids) { put(I, r.ids); par(I, g.NEAREST); } levels(); dirty = true; };
  const size = () => {
    const b = cv.getBoundingClientRect(); if (!b.width || !b.height) return; st.d = Math.min(2, devicePixelRatio || 1); st.w = b.width; st.h = b.height; cv.width = Math.round(b.width * st.d); cv.height = Math.round(b.height * st.d);
    const q = o.grid(st.w, st.h, st); st.u = q.u; st.nx = Math.ceil(q.nx / 4) * 4; st.ny = Math.ceil(q.ny / 4) * 4; st.ox = q.ox || 0; st.oy = q.oy || 0;
    g.bindTexture(g.TEXTURE_2D, L); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, st.nx, st.ny, 0, g.RGBA, g.UNSIGNED_BYTE, null); par(L, g.NEAREST);
    if (o.pass) { g.bindTexture(g.TEXTURE_2D, S); const W = st.nx * st.K, H = st.ny * st.K; g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, W, H, 0, g.RGBA, g.UNSIGNED_BYTE, null); par(S, g.LINEAR_MIPMAP_LINEAR); g.bindRenderbuffer(g.RENDERBUFFER, depth); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, W, H); g.bindFramebuffer(g.FRAMEBUFFER, st.fbo); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, S, 0); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, depth); } else st.refill();
    o.sized?.(st); if (st.ready) paint(performance.now());
  };
  const paint = n => {
    if (!st.w || !st.ready) return; if (o.pass) { g.bindFramebuffer(g.FRAMEBUFFER, st.fbo); g.viewport(0, 0, st.nx * st.K, st.ny * st.K); o.pass(st, n); levels(); }
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, cv.width, cv.height); g.disable(g.DEPTH_TEST); g.disable(g.BLEND); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.useProgram(main.p); std(main);
    [S, L, I].forEach((t, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); }); const f = (k, v) => g.uniform1f(main.at(k), v);
    f('U', st.u); f('Dpr', st.d); f('Time', n / 1000); g.uniform2f(main.at('Off'), st.ox, st.oy); g.uniform2f(main.at('Res'), cv.width, cv.height); g.uniform3f(main.at('Shut'), ...(o.shut || [.141, .039, .055])); f('Halo', o.halo ?? .2); f('DotA', o.dot ?? 1); f('DotR', o.dotr ?? .3);
    o.set?.(main.at, st, n); g.bindVertexArray(st.vao); g.drawArrays(g.TRIANGLES, 0, 3); dirty = false;
  };
  const tick = n => { raf = 0; const go = o.busy ? o.busy(st, n) : o.live; if (go || dirty) paint(n); if (st.on && !still && go) raf = requestAnimationFrame(tick); };
  st.kick = () => { dirty = true; if (!raf) raf = requestAnimationFrame(tick); }; st.paint = () => paint(performance.now());
  Promise.resolve(o.wait).then(v => { st.got = v; st.ready = true; o.init?.(st); const near = new IntersectionObserver(L => { const e = L[L.length - 1]; if (!e.isIntersecting) return; near.disconnect(); new ResizeObserver(size).observe(cv); }, { rootMargin: '90% 0px' }); near.observe(cv); });      // the picture is made when it is a screen away
  new IntersectionObserver(L => { const e = L[L.length - 1]; st.on = e.isIntersecting; if (st.on) { if (!st.seen && e.intersectionRatio >= Math.min(.3, innerHeight * .3 / e.boundingClientRect.height)) { st.seen = performance.now(); o.onseen?.(st); } st.kick(); } }, { threshold: [0, .1, .2, .3, .5] }).observe(cv);
  return st;
}
