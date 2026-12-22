/* The hero's photograph: the glass slide itself, standing in the sun. The slide and the table are one render (hero-slide/slide.py).
   The coloured light on the table is worked out here for every pixel, so the sun can follow the lens on the big picture beside it. 1 unit = 1 cm. */
{ const base = new URL('img/slide/', document.currentScript.src);
Slide.ready(() => {
  const c = document.querySelector('#sunlit'), look = Slide.look; if (!c || !look) return;
  const g = c.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!g) return;
  const W = 1320, H = 1040, CAM = [5.4, -13, 6.9], AT = [.24, -1.2, .4], LENS = 77, HOME = [-8, 30], calm = Slide.calm;
  const sub = (a, b) => a.map((v, i) => v - b[i]), len = a => Math.hypot(...a), nor = a => a.map(v => v / len(a)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], F = nor(sub(AT, CAM)), R = nor(cross(F, [0, 0, 1])), U = cross(R, F), tx = 18 / LENS, ty = tx * H / W;
  const vs = `#version 300 es
in vec2 p;out vec2 q;uniform vec4 crop;void main(){q=(p*.5+.5)*crop.zw+crop.xy;gl_Position=vec4(p,0,1);}`, fs = `#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D plate,light;uniform vec3 C,F,R,U,sun;uniform vec2 T,at;uniform float focus,seen;
vec3 enc(vec3 l){return mix(l*12.92,1.055*pow(max(l,vec3(0)),vec3(1./2.4))-.055,step(.0031308,l));}
float circ(vec2 d,float r,float w,float s){return smoothstep(-s,s,w-abs(length(d)-r));}
void main(){vec2 n=q*2.-1.;vec3 d=normalize(F+R*n.x*T.x+U*n.y*T.y),col=texture(plate,vec2(q.x,1.-q.y)).rgb;
float k=-C.z/d.z;vec3 P=C+d*k;
if(d.z<0.&&P.y<-.055){ // the table in front of the slide: follow the ray back to the sun, through the glass
  float s=max(0.,(P.y+.09)/sun.y);vec2 h=vec2(P.x-sun.x*s,-sun.z*s);float dep=dot(P-C,F),soft=.0215*s,coc=.125*abs(dep-focus)/focus;
  vec2 r=vec2(length(vec2(soft,coc)),length(vec2(soft*1.12,coc*1.5*-sun.z)));vec3 t=vec3(0);float lod=log2(max(1.,max(r.x,r.y)*200.*.5));
  for(int i=0;i<28;i++){float a=float(i)*2.39996,m=sqrt((float(i)+.5)/28.);vec2 e=h+vec2(cos(a),sin(a))*m*r;vec2 uv=vec2((e.x+4.25)/8.5,(3.-e.y)/3.5);t+=e.y<0.?vec3(.93,.96,1.):textureLod(light,clamp(uv,0.,1.),lod).rgb;}
  t/=28.;t=pow(t,vec3(.82));float w=length(r);t=mix(t,vec3(1),seen*.85*circ(h-at,.2,.03+w*.35,.012+w*.7)*(.05/(.05+w*.25)));
  col*=mix(vec3(.034,.05,.082),vec3(1),t);}
float kk=(-.053-C.y)/d.y;vec3 G=C+d*kk;float px=max(length(dFdx(G.xz)),length(dFdy(G.xz)));if(G.z>0.&&G.z<2.5){float ring=circ(G.xz-at,.2,max(.019,px*.8),px*.75)*seen;col=mix(col,vec3(1),ring);}
o=vec4(enc(col),1);}`;
  const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(x)); return x; }, pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, vs)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, fs)); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return; g.useProgram(pr);
  const u = n => g.getUniformLocation(pr, n), un = Object.fromEntries(['crop', 'plate', 'light', 'C', 'F', 'R', 'U', 'sun', 'T', 'at', 'focus', 'seen'].map(n => [n, u(n)]));
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const l = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
  g.uniform3fv(un.C, CAM); g.uniform3fv(un.F, F); g.uniform3fv(un.R, R); g.uniform3fv(un.U, U); g.uniform2f(un.T, tx, ty); g.uniform1f(un.focus, len(sub([0, -.4, .9], CAM))); g.uniform1i(un.plate, 0); g.uniform1i(un.light, 1);
  const tex = async (n, i) => { const m = new Image(); m.src = new URL(n, base); await m.decode(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.SRGB8_ALPHA8, g.RGBA, g.UNSIGNED_BYTE, m); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); };
  const cl = (x, a, b) => Math.max(a, Math.min(b, x));
  let on = false, raf = 0, last = 0, ok = false, seen = 0, sun = [...HOME], at = null, was = '';
  const fit = () => { const b = c.getBoundingClientRect(), s = Math.min(2, devicePixelRatio || 1); c.width = Math.max(1, Math.round(b.width * s)); c.height = Math.max(1, Math.round(b.height * s)); was = ''; const a = c.width / c.height, A = W / H, w = Math.min(1, a / A), h = Math.min(1, A / a); g.viewport(0, 0, c.width, c.height); g.uniform4f(un.crop, cl(.68 - w / 2, 0, 1 - w), (1 - h) * .85, w, h); };
  const draw = now => { raf = 0; const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (!ok) return;
    /* the lamp is where the lens is: left of the picture lights from the left. Then the ring: the same spot on the whole slide */
    const go = calm || look.u === undefined ? HOME : [mixu(look.u), 34 - 9 * cl(look.w, 0, 1)], e = 1 - Math.exp(-dt * (look.hot ? 5 : 1.6)); sun[0] += (go[0] - sun[0]) * e; sun[1] += (go[1] - sun[1]) * e; const p = [.95 + (look.x / 1536 - .5) * 4.4237, 1.25 - (look.y / 896 - .5) * 2.5805]; at = p; seen = look.r ? Math.min(1, seen + (calm ? 1 : dt / .8)) : seen;
    const key = [sun[0].toFixed(2), sun[1].toFixed(2), p[0].toFixed(3), p[1].toFixed(3), seen.toFixed(2)].join(); if (key !== was) { was = key; const E = sun[1] * Math.PI / 180, Z = sun[0] * Math.PI / 180; g.uniform3f(un.sun, -Math.sin(Z) * Math.cos(E), -Math.cos(Z) * Math.cos(E), -Math.sin(E)); g.uniform2fv(un.at, p); g.uniform1f(un.seen, seen); g.drawArrays(g.TRIANGLES, 0, 3); }
    if (on && !document.hidden) raf = requestAnimationFrame(draw); }, mixu = k => -25 + 55 * cl(k, 0, 1), go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(draw); } };
  Slide.sunlit = (az, el) => { sun = [az, el]; look.u = undefined; HOME[0] = az; HOME[1] = el; was = ''; go(); };
  Promise.all([tex('plate.webp', 0), tex('light.webp', 1)]).then(() => { ok = true; fit(); new ResizeObserver(() => { fit(); go(); }).observe(c); new IntersectionObserver(r => { on = r[r.length - 1].isIntersecting; if (on) go(); }).observe(c); document.addEventListener('visibilitychange', () => on && go()); go(); }).catch(() => {});
}); }
