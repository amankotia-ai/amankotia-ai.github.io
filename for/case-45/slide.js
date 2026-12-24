/* The slide engine. One graphics context draws the same 426,000 cell slide for every view on the page, at any zoom.
   A view is an ordinary 2D canvas: v.draw(camera) paints the tissue, then anything can be drawn on top in slide units (cells). */
window.Slide = (() => {
const here = document.currentScript.src, NAVY = [0, 55 / 255, 138 / 255], WHITE = [1, 1, 1];
const VS = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
const FS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D uCells, uFar, uDuct, uSd; uniform vec2 uRes, uCam, uOrg; uniform float uZ, uD, uStain, uFront, uMeasure, uToday, uGrow, uLive; uniform vec3 uInk, uPaper; uniform vec4 uBack; uniform float uArt, uReal; uniform vec3 uSel;
out vec4 o;
const ivec2 N = ivec2(1536, 896); const float FS = 3.6;
uint hs(ivec2 p){ uint n = uint(p.x) * 374761393u + uint(p.y) * 668265263u; n = (n ^ (n >> 13)) * 1274126177u; return n ^ (n >> 16); }
float h1(ivec2 p){ return float(hs(p)) / 4294967296.; }
float vn(vec2 x){ vec2 i = floor(x), f = x - i; ivec2 k = ivec2(i); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h1(k), h1(k + ivec2(1, 0)), f.x), mix(h1(k + ivec2(0, 1)), h1(k + ivec2(1, 1)), f.x), f.y); }
vec2 site(ivec2 c){ uint h = hs(c); return vec2(float(c.x) + .25 + .5 * float(c.y & 1) + (float(h & 1023u) / 1023. - .5) * .5, float(c.y) + .5 + (float((h >> 10) & 1023u) / 1023. - .5) * .5); }
vec2 fsite(ivec2 c){ uint h = hs(c + ivec2(5000, 9000)); return vec2(float(c.x) + .25 + .5 * float(c.y & 1) + (float(h & 1023u) / 1023. - .5) * .5, float(c.y) + .5 + (float((h >> 10) & 1023u) / 1023. - .5) * .5); }
vec4 at(ivec2 c){ return any(lessThan(c, ivec2(0))) || any(greaterThanEqual(c, N)) ? vec4(0.) : texelFetch(uCells, c, 0) * 255.; }
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
// a smooth reading of the distance to the tumour edge, positive inside
float edge(vec2 p){ vec2 q = p - .5, i = floor(q), f = q - i, w0 = f * (-.5 + f * (1. - .5 * f)); vec2 s = (1. - f); vec2 a0 = s * s * s / 6., a1 = (4. - 6. * f * f + 3. * f * f * f) / 6., a3 = f * f * f / 6., a2 = 1. - a0 - a1 - a3; vec2 g0 = a0 + a1, g1 = a2 + a3, h0 = i - .5 + a1 / g0 , h1_ = i + 1.5 + a3 / g1; vec2 T = 1. / vec2(N); h0 = (h0 + 0.) * T; h1_ = h1_ * T;
  return (textureLod(uSd, vec2(h0.x, h0.y), 0.).r * g0.x + textureLod(uSd, vec2(h1_.x, h0.y), 0.).r * g1.x) * g0.y + (textureLod(uSd, vec2(h0.x, h1_.y), 0.).r * g0.x + textureLod(uSd, vec2(h1_.x, h1_.y), 0.).r * g1.x) * g1.y; }
float edgeFine(vec2 p){ vec2 q = p - .5, i = floor(q), f = q - i, s = 1. - f; vec4 X = vec4(s.x * s.x * s.x, 4. - 6. * f.x * f.x + 3. * f.x * f.x * f.x, 4. - 6. * s.x * s.x + 3. * s.x * s.x * s.x, f.x * f.x * f.x) / 6., Y = vec4(s.y * s.y * s.y, 4. - 6. * f.y * f.y + 3. * f.y * f.y * f.y, 4. - 6. * s.y * s.y + 3. * s.y * s.y * s.y, f.y * f.y * f.y) / 6.; float a = 0.; for (int v = 0; v < 4; v++) for (int u = 0; u < 4; u++) a += X[u] * Y[v] * texelFetch(uSd, clamp(ivec2(i) + ivec2(u - 1, v - 1), ivec2(0), N - 1), 0).r; return a; }
vec4 farB(vec2 p){ vec2 q = p - .5, i = floor(q), f = q - i, s = 1. - f; vec2 a0 = s * s * s / 6., a1 = (4. - 6. * f * f + 3. * f * f * f) / 6., a3 = f * f * f / 6., a2 = 1. - a0 - a1 - a3, g0 = a0 + a1, g1 = a2 + a3, T = 1. / vec2(N), h0 = (i - .5 + a1 / g0) * T, h1_ = (i + 1.5 + a3 / g1) * T; return (textureLod(uFar, h0, 0.) * g0.x + textureLod(uFar, vec2(h1_.x, h0.y), 0.) * g1.x) * g0.y + (textureLod(uFar, vec2(h0.x, h1_.y), 0.) * g0.x + textureLod(uFar, h1_, 0.) * g1.x) * g1.y; }
float ln(float d, float w){ return 1. - smoothstep(w * uD * .5 - .55, w * uD * .5 + .55, abs(d) * uZ); } // d in cells, w in css pixels
float dots(float d, float t, float gap, float r){ float s = exp2(floor(log2(gap * uD / uZ) + .5)); float u = (fract(t / s) - .5) * s; return 1. - smoothstep(r * uD - .55, r * uD + .55, length(vec2(u, d)) * uZ); }
float flow(vec2 p){ return 13. * vn(p / 54. + 3.) + 2.2 * vn(p / 15. + 40.) + p.y * .36 + p.x * .1; }
vec3 stain(float H, float E){ return exp(-(H * vec3(.62, .72, .27) * 1.35 + E * vec3(.05, .62, .27) * .95)) * vec3(.994, .994, .996); }
// how far to the wall between two fat cells, and which cell this is
vec2 lace(vec2 p){ vec2 i = floor(p), f = p - i, a = vec2(0.), c = vec2(0.); float m = 9., b = 9.; for (int v = -1; v < 2; v++) for (int u = -1; u < 2; u++) { vec2 o = vec2(u, v); uint h = hs(ivec2(i + o) + 4000); vec2 r = o + .5 + .72 * (vec2(float(h & 1023u), float((h >> 10) & 1023u)) / 1023. - .5) - f; float d = dot(r, r); if (d < m) { m = d; a = r; c = i + o; } }
  for (int v = -1; v < 2; v++) for (int u = -1; u < 2; u++) { vec2 o = vec2(u, v); uint h = hs(ivec2(i + o) + 4000); vec2 r = o + .5 + .72 * (vec2(float(h & 1023u), float((h >> 10) & 1023u)) / 1023. - .5) - f; if (dot(r - a, r - a) > 1e-4) b = min(b, dot(.5 * (a + r), normalize(r - a))); } return vec2(b, h1(ivec2(c))); }
float ridge(vec2 x){ return 1. - abs(2. * vn(x) - 1.); }
// distance to a long wandering line, for tears
vec2 crack(vec2 x){ float h = .02, a = vn(x) - .5; vec2 g = vec2(vn(x + vec2(h, 0.)) - .5 - a, vn(x + vec2(0., h)) - .5 - a) / h; return vec2(abs(a) / max(length(g), .3), length(g)); }
// the section as the eye sees it on the glass: r is how much blue-purple dye it holds, a how much pink
vec4 section(vec2 p, vec4 f0, out float tear, out float seam){
  tear = 0.; seam = 0.; vec2 uv = p / vec2(N); if (any(lessThan(uv, vec2(0.))) || any(greaterThan(uv, vec2(1.)))) return f0;
  float px = 1. / uZ; vec4 m6 = textureLod(uFar, uv, 6.); float mass = m6.a + m6.r * .3; if (mass < .03) return f0;
  vec2 w = p + 26. * (vec2(vn(p / 31. + 5.), vn(p / 31. + 71.)) - .5) + 13. * (vec2(vn(p / 11. + 15.), vn(p / 11. + 91.)) - .5) + 5. * (vec2(vn(p / 4.3 + 35.), vn(p / 4.3 + 51.)) - .5);
  float lod = max(0., log2(1.3 * px)); vec4 q = textureLod(uFar, w / vec2(N), lod); float in0 = smoothstep(.08, .34, f0.a + f0.r);
  float e = edge(w), T = smoothstep(-2.2, 2.2, e), ps = flow(p), big = vn(p / 170. + 4.), md = vn(p / 40. + 8.), sm = vn(p / 12. + 21.), gr = vn(p / 3.6 + 50.), sp = vn(p / 1.8 + 9.);
  // cords of tumour creep out into the bed, and thin pink strands run back between the nests
  float cord = smoothstep(.80, .93, ridge(w / 17. + 3.) * .72 + .28 * ridge(p / 7. + 13.)) * smoothstep(.40, .60, vn(p / 58. + 61.)) * smoothstep(-24., -3., e) * (.55 + .7 * gr); T = max(T, cord * .85);
  float strand = max(smoothstep(.86, .97, ridge(w / 27. + 40.)), .8 * smoothstep(.88, .98, ridge(vec2(ps * .55, dot(p, vec2(.02, .016))) + 12.))) * smoothstep(.28, .55, vn(p / 44. + 27.)); T *= 1. - .8 * strand;
  float reg = smoothstep(.30, .62, vn(p / 120. + 91.)), nest = mix(13., 24., vn(p / 90. + 11.)); vec2 N1 = lace(w / 19. + .35 * vec2(md, sm)), N2 = lace(w / 9.5 + .3 * vec2(sm, gr) + 7.); float gapA = smoothstep(.015, .10, N1.x - .07 * (1. - reg)), gapB = smoothstep(.0, .12, N2.x - .05 * (gr - .3)); float split = mix(gapA, gapA * mix(1., gapB, .85), reg); seam = T * (1. - split); T *= mix(.16, 1., split); T *= 1. - .75 * step(.80, N1.y) * reg;
  float loose = smoothstep(.55, .8, vn(p / 23. + 17.)); T *= 1. - .34 * loose * (.4 + 1.1 * gr);
  // pink bed: wavy fibres, dense in places and washed out in others
  float fib = .5 * vn(vec2(ps * .9, dot(p, vec2(.045, .03)))) + .32 * vn(vec2(ps * 2.3 + 9., dot(p, vec2(.08, .05)))) + .18 * gr, E = (.42 + .95 * fib) * (.72 + .5 * md) , H = .055 + .11 * smoothstep(.45, .8, sm) * sp;
  float nuc = .24 + .14 * N1.y + .2 * md + .2 * sm + .2 * gr + .16 * (sp - .5), necro = smoothstep(.70, .86, vn(p / 47. + 33.)) * smoothstep(6., 16., e); nuc *= 1. - .62 * necro; H = mix(H, nuc, T); nuc *= .74 + .52 * mix(.5, vn(p * 1.15 + 3.), smoothstep(1.6, .7, px)); E = mix(E, .74 + .3 * sm + .4 * necro, T);
  // knots of immune cells, and the scattered ones already counted
  vec2 kt = floor(p / 74.), kc = (kt + .5 + .5 * (vec2(h1(ivec2(kt) + 31), h1(ivec2(kt) + 77)) - .5)) * 74.; float kr = 4. + 9. * h1(ivec2(kt) + 9), kd = length((p - kc) * vec2(1., 1.25)) + 6. * (sm - .5) + 5. * (gr - .5); H += (1. - T) * step(.6, h1(ivec2(kt) + 13)) * smoothstep(kr, kr - 4., kd) * (.34 + .3 * sp); H += .3 * smoothstep(.45, .9, q.g - .55 * T) * (.3 + gr);
  // small vessels and ducts keep their open middles
  float hole = smoothstep(.09, .02, f0.a + f0.r) * smoothstep(.3, .6, textureLod(uFar, uv, 3.5).a); 
  // fat: clear cells in a fine pink net, in the bed and all along the loose margin
  float rim = smoothstep(.62, .30, mass), fatv = max(smoothstep(.55, .68, vn(p / 66. + 80.) * .7 + .3 * md + .26 * rim), smoothstep(.36, .22, f0.a) * step(f0.r, .1) * in0) * (1. - smoothstep(-9., -2., e)); vec2 L = lace(p / 6.6 + .5 * (vec2(sm, md) - .5)); float net = 1. - smoothstep(.02, .075 + px * .10, L.x), lac = mix(.10 + .62 * net, .26 + .16 * gr, smoothstep(1.3, 2.4, px)); E = mix(E, lac * (.75 + .5 * fib), fatv * .94); H = mix(H, .015 + .05 * net * step(.7, L.y), fatv * .94);
  // the outline: frayed, with fat and loose fibre hanging past it
  float fray = mass + .2 * (vn(p / 52. + 63.) - .5) + .3 * (vn(p / 24. + 3.) - .5) + (.2 * (vn(p / 8. + 33.) - .5) + .1 * (gr - .5)) * mix(1., .35, smoothstep(1.1, .5, uZ)), eye = smoothstep(1.1, .5, uZ), solid = smoothstep(mix(.36, .385, eye), mix(.47, .43, eye), fray), wisp = smoothstep(.17, .30, fray + .16 * (vn(p / 46. + 19.) - .5)) * (1. - solid) * (1. - .8 * eye), hair = smoothstep(.62, .84, vn(vec2(ps * 1.5, dot(p, vec2(.05, .03))) + 5.));
  vec2 outv = vec2(H, E) * solid; outv = max(outv, wisp * vec2(.012, .05 + .6 * net * step(.16, L.y) + .4 * hair * solid)); H = outv.x; E = outv.y;
  // fine tears where the blade and the drying pulled it apart
  vec2 c1 = crack(p / 210. + vec2(.05, .03) * (sm - .5) + 63.) * vec2(210., 1.), c2 = crack(p.yx / 260. + vec2(.05, .03) * (gr - .5) + 181.) * vec2(260., 1.); float cr = c1.x, cr2 = c2.x, cg = smoothstep(.62, .82, vn(p / 84. + 7.)) * smoothstep(.55, 1., c1.y), cg2 = smoothstep(.62, .82, vn(p / 92. + 57.)) * smoothstep(.55, 1., c2.y); float w1 = cg * (1.1 + 1.7 * md), w2 = cg2 * (1.1 + 1.6 * sm); tear = max(smoothstep(w1 + px * .4, w1 - px * .4 - .6, cr) * step(.02, cg), smoothstep(w2 + px * .4, w2 - px * .4 - .6, cr2) * step(.02, cg2)); tear = max(tear * .95, hole);
  float lip = max(cg * smoothstep(9., 3., cr), cg2 * smoothstep(9., 3., cr2)); H *= 1. + .16 * lip; E *= 1. + .22 * lip; H *= 1. - tear; E *= 1. - tear;
  // the knife and the dye bath: slow drift in depth, one small fold
  float drift = .78 + .44 * big, knife = .95 + .1 * vn(vec2(dot(p, vec2(.93, .37)) / 6., dot(p, vec2(-.37, .93)) / 420.)); float fx = dot(p - vec2(985., 560.), vec2(.52, .854)) + 16. * (vn(p / 50.) - .5), fy = dot(p - vec2(985., 560.), vec2(.854, -.52)), fold = smoothstep(4.5, 1., abs(fx)) * smoothstep(80., 10., abs(fy)); float dm = drift * knife * (1. + .7 * fold); { float eye = smoothstep(1.1, .5, uZ); H = mix(H, H * .72 + (.015 + .05 * gr + .04 * sm) * solid, eye); E = mix(E, E * .8 + (.16 + .16 * fib) * solid, eye); }
  return vec4(H * dm, f0.g, f0.b, E * dm); }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
// the slide as a flat print: inks step inwards from the edge of the tumour
vec3 hx(int c){ return vec3(float((c >> 16) & 255), float((c >> 8) & 255), float(c & 255)) / 255.; }
float st(float e, float d){ return smoothstep(-.7, .7, (d - e) * uZ); }
vec3 paintIt(vec2 p, float z, float S, bool inT, bool imm, vec2 sp, float bs, float ink, float a1, float a2, float psi){
  float close = smoothstep(8., 20., z), w = S + (vn(p * .13 + 9.) - .5) * 2.6 * smoothstep(.5, 4., abs(S)) + (vn(p * .5) - .5) * .5, R = length(sp);
  vec2 q = rot(a1 * 6.283) * sp; q.y /= .66 + .28 * a1; float nuc = 1. - smoothstep(-.6, .6, (length(q) - .17 - .08 * a2) * uZ), wall = ln(bs, 1.) * close; vec3 c, n;
    if (inT) { c = mix(hx(0xe0408f), hx(0xa8359c), st(1.6, w)); c = mix(c, hx(0x6f2f9f), st(4., w)); c = mix(c, hx(0x412c98), st(7.5, w)); c = mix(c, hx(0x1b2f8d), st(12., w)); n = mix(hx(0xffc4de), hx(0xe79ad0), st(1.6, w)); n = mix(n, hx(0xb58ae0), st(4., w)); n = mix(n, hx(0x8f94ea), st(7.5, w)); c = mix(c, n, nuc * .85); c = mix(c, n, wall * .6); }
    else { c = mix(hx(0xf79fcb), hx(0xfbbddb), st(-6.5, w)); c = mix(c, hx(0xffdcec), st(-2.6, w)); c = mix(c, hx(0xdb4f9b), ink * .8); }
    if (imm) { c = mix(c, inT ? hx(0xffffff) : hx(0xffe9f3), 1. - smoothstep(-.6, .6, (R - .42) * uZ)); c = mix(c, hx(0x0a2a80), 1. - smoothstep(-.6, .6, (R - .32) * uZ)); }
  return c; }
void main(){
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) - uOrg; vec2 p = uCam + (frag - uRes * .5) / uZ; float z = uZ / uD;
  float jx = (vn(p * .22) - .5) * 7.; float read = 1. - uStain; if (uStain > 0. && uFront > -9000.) read = smoothstep(-.6, .6, (uFront - p.x) * max(z * .3, .12));
  // seen from far away
  vec4 f = vec4(0.); vec2 uv = p / vec2(N); if (all(greaterThan(uv, vec2(0.))) && all(lessThan(uv, vec2(1.)))) f = textureLod(uFar, uv, max(0., log2(1.3 / uZ)));
  float here = 1.;
  if (uBack.a > 0.) { // the whole tumour on their blue: smooth edges, and the unevenness real stain has
    f = farB(p); here = smoothstep(.05, .16, f.r + f.a); float ps = flow(p), st = vn(vec2(ps * 1.5, dot(p, vec2(.09, .05)))), cl = vn(p / 34. + 8.), fi = vn(p * .8 + 50.), md = vn(p / 7. + 21.), T_ = smoothstep(-1.2, 1.2, edge(p));
    f.r *= mix(1., .56 + .5 * cl + .34 * md + .34 * fi, T_); f.a *= mix(.5 + .62 * st + .34 * cl, .8 + .5 * cl, T_); f.r += .22 * (1. - smoothstep(0., 2.2, abs(edge(p) - .8))) * smoothstep(.3, .6, md); }
  float tear = 0., seam = 0.; if (uReal > 0. && z < 4.6) { vec4 g = section(p, f, tear, seam);
    if (uZ < 1.1) { float t1, s1; g *= .25; tear *= .25; seam *= .25; for (int i = 0; i < 3; i++) { vec2 d = (i == 0 ? vec2(.5, .12) : i == 1 ? vec2(.12, -.5) : vec2(.62, -.38)) / uZ, u2 = (p + d) / vec2(N); vec4 f2 = all(greaterThan(u2, vec2(0.))) && all(lessThan(u2, vec2(1.))) ? textureLod(uFar, u2, max(0., log2(1.3 / uZ))) : vec4(0.); g += .25 * section(p + d, f2, t1, s1); tear += .25 * t1; seam += .25 * s1; } }
    f = mix(f, g, uReal); tear *= uReal; seam *= uReal; }
  float gone = smoothstep(-14., 14., p.x + jx * 2. - uToday);
  float fa = mix(f.g, f.b, uMeasure); fa *= mix(1., .16, gone) * (1. - .8 * tear) * (1. - .5 * seam);
  vec3 farR = mix(uPaper, uInk, fa), farS = stain(f.r * 1.05, f.a * mix(.62, .56, uReal));
  farS = mix(farS, uBack.rgb, uBack.a * (1. - here)); float k = smoothstep(2.1, 4.6, z); vec3 nearR = farR, nearS = farS;
  if (k > 0.) {
    int j0 = int(floor(p.y)); float m = 1e9; ivec2 id = ivec2(0); vec2 sp = vec2(0.);
    for (int v = -1; v < 2; v++) { int r = j0 + v, i0 = int(floor(p.x + .25 - .5 * float(r & 1))); for (int u = -1; u < 2; u++) { ivec2 c = ivec2(i0 + u, r); vec2 s = site(c) - p; float d = dot(s, s); if (d < m) { m = d; id = c; sp = s; } } }
    float b = 1e9, bs = 1e9, tt = 0.; vec2 bn = vec2(0.);
    for (int v = -1; v < 2; v++) for (int u = -2; u < 3; u++) { if (u == 0 && v == 0) continue; vec2 s = site(id + ivec2(u, v)) - p; vec2 q = s - sp; float L = length(q); vec2 n = q / L; float d = dot(.5 * (s + sp), n); bs = smin(bs, d, .13); if (d < b) { b = d; tt = dot(.5 * (s + sp), vec2(-n.y, n.x)); } }
    vec4 t = at(id); int kd = int(t.r + .5), base = kd & 15; float S = z > 24. ? edgeFine(p) : edge(p); bool inT = S > 0. && kd > 0; float a1 = h1(id + ivec2(91, 7)), a2 = h1(id + ivec2(5, 300)), hf = 9. * exp2(clamp(floor(log2(max(z, 1.) / 34.) + .5), 0., 3.));
    float ink = 0., H = 0., E = 0., wide = smoothstep(26., 15., z); float fine = smoothstep(4., 9., z), deep = smoothstep(17., 34., z);
    vec2 g = vec2(edge(p + vec2(.4, 0.)) - S, edge(p + vec2(0., .4)) - S) / .4; float eS = S / max(length(g), .35);
    float psi = 0.; bool imm = base == 2; float R = length(sp);
    if (inT) {
      float dist = t.b * .1, reach = exp(-max(0., dist - 1.) / 5.), tint = t.g / 255.;
      float ti = mix(tint, .05 + .62 * reach, uMeasure); float past = step(uToday, site(id).x + (vn(vec2(id) * .17) - .5) * 16.);
      vec2 q = rot(a1 * 6.283) * sp; float rr = .2 + .075 * a2; q.y /= .66 + .28 * a1; float nr = length(q) - rr; nr += .03 * (vn(p * 5. + a1 * 40.) - .5);
      if (imm) { float disc = 1. - smoothstep(-.5, .6, (R - .3) * uZ); ink = ti * .25; ink = mix(ink, .8, ln(bs, 1.) * fine * .8); ink = mix(ink, 1., disc); ink *= 1. - deep * .55 * (1. - smoothstep(-.6, .6, (length(sp - vec2(.1, .1)) - .065) * uZ)) * disc; H = mix(.32, uReal > 0. ? 1.7 + .45 * smoothstep(.25, .8, vn(rot(.6 + a2 * 3.) * p * 15. + a1 * 70.)) + .35 * smoothstep(.2, .3, R) : 2.1, disc); E = .42; }
      else {
        ink = mix(ti, ti * .25, fine * (1. - smoothstep(-.8, .4, bs * uZ))); ink = mix(ink, .95, ln(bs, 1.) * mix(.22, .7, fine));
        float nin = 1. - smoothstep(-.5, .6, nr * uZ); float hat = ln((fract((p.x + p.y * .6 + a1) * hf) - .5) / (hf * 1.166), .8) * deep;
        ink = mix(ink, min(1., ti + .34 + .34 * hat), nin); ink = mix(ink, 1., ln(nr, 1.1) * mix(.5, 1., fine)); ink = mix(ink, 1., (1. - smoothstep(-.5, .6, (length(sp - vec2(a2 - .5, a1 - .5) * .14) - .045) * uZ)) * fine);
        float ch = vn(p * 11. + a2 * 90.); H = .34 + .16 * vn(p * 3.) - .22 * smoothstep(.09, .0, bs) ; H = mix(H, .95 + .75 * ch + .35 * a2 + .5 * smoothstep(-.07, 0., nr), nin); E = .5 + .2 * vn(p * 2. + 9.);
        if (uReal > 0.) { float a3 = h1(id + ivec2(41, 77)), a4 = h1(id + ivec2(12, 511)), g1 = vn(p * 7. + a1 * 30.), g2 = vn(p * 17. + a3 * 60.), wl = smoothstep(.085, .0, bs + .03 * (g1 - .5)) * smoothstep(.25, .7, vn(p * 1.4 + 70.));
          float sf = smoothstep(.0, .22, bs), cy = .30 + .11 * (a3 - .5) * sf + .16 * (vn(p * .8 + 11.) - .5) + .16 * (g1 - .5) + .09 * (g2 - .5) - .2 * wl, ce = .56 + .16 * (a4 - .5) * sf + .24 * (vn(p * .7 + 37.) - .5) + .22 * (g1 - .5) - .12 * wl; cy *= 1. - .3 * smoothstep(.13, .02, nr);
          float cl = smoothstep(.42, .72, vn(p * 13. + a2 * 90.)), nl = 1. - smoothstep(-.5, .8, (length(sp - vec2(a2 - .5, a1 - .5) * .16) - .042 - .022 * a4) * uZ), rimN = smoothstep(-.06, -.005, nr); float nu = (.72 + .62 * a4) * (.72 + .5 * cl + .18 * g2) + .5 * rimN + .75 * nl;
          H = mix(H, mix(cy, nu, nin), uReal); E = mix(E, mix(ce, .46 + .3 * nl, nin), uReal); }
      }
      float dt = max(dots(b, tt, 4.6, .78) * (1. - wide), (1. - smoothstep(-.5, .6, (length(sp) - .185) * uZ)) * wide * .9); ink = mix(ink, max(.035, dt * .9), past); ink = mix(ink, 1., ln(eS, 2.1) * (1. - past));
    } else if (kd > 0) {
      // the bed the tumour sits in: collagen, fat, ducts, long thin cells
      psi = flow(p); vec2 gr = vec2(dFdx(psi), dFdy(psi)) ; gr = vec2(flow(p + vec2(.25, 0.)) - psi, flow(p + vec2(0., .25)) - psi) / .25; float gl = max(length(gr), .06);
      float lv = log2(max(z, 1.) / 8.) , fl = floor(lv), fr = lv - fl, fq = 3.2 * exp2(clamp(fl, -2., 3.)); float A = 0.;
      for (int q = 0; q < 2; q++) { float x = psi * fq, n = floor(x + .5), d = (x - n) / (gl * fq); float on = smoothstep(.47, .53, vn(p * .34 * min(1., fq * .3) + n * 13.7)); float odd = mod(n, 2.); float w = q == 0 ? 1. : 0.; if (q == 1) { w = odd > .5 ? smoothstep(.35, 1., fr) : 0.; } A = max(A, ln(d, .95) * on * w); fq *= 2.; }
      ink = A * .4; float st1 = vn(vec2(psi * 5., dot(p, vec2(.3, .3)))); E = .62 + .5 * st1 + .35 * A; H = .03 + .05 * vn(p * .6);
      if (uReal > 0.) { float al = dot(p, vec2(.10, .07)), bu = vn(vec2(psi * 1.7, al)), fi2 = vn(vec2(psi * 9., al * 3.)), fi3 = vn(vec2(psi * 21., al * 5. + 7.)), gp = smoothstep(.70, .84, vn(vec2(psi * 2.6 + 30., al * 1.6 + 3.))); E = mix(E, (.30 + .62 * bu + .26 * (fi2 - .5) + .16 * (fi3 - .5) + .2 * A) * (1. - .8 * gp), uReal); }
      // fat
      vec2 pf = p / FS; int fj = int(floor(pf.y)); float fm = 1e9; ivec2 fi = ivec2(0); vec2 fs = vec2(0.);
      for (int v = -1; v < 2; v++) { int r = fj + v, i0 = int(floor(pf.x + .25 - .5 * float(r & 1))); for (int u = -1; u < 2; u++) { ivec2 c = ivec2(i0 + u, r); vec2 s = fsite(c) - pf; float d = dot(s, s); if (d < fm) { fm = d; fi = c; fs = s; } } }
      bool fat = (int(at(ivec2(floor(fsite(fi) * FS))).r + .5) & 15) == 5;
      if (fat) { float fb = .62 - sqrt(fm) ; for (int v = -1; v < 2; v++) for (int u = -2; u < 3; u++) { if (u == 0 && v == 0) continue; vec2 s = fsite(fi + ivec2(u, v)) - pf; vec2 q = s - fs; fb = smin(fb, dot(.5 * (s + fs), normalize(q)), .3); }
        fb = (fb - .03) * FS; float keep = smoothstep(.0, .12, -fb); ink = mix(0., ink, step(fb, 0.)); ink = mix(ink, .62, ln(fb, 1.)); E = mix(.06, E, step(fb, 0.)); E = mix(E, 1.1, 1. - smoothstep(.0, .09, abs(fb))); H = mix(0., H, step(fb, 0.)); }
      else if (base == 3) { float an = atan(gr.y, gr.x); vec2 q = rot(an) * sp; float e = length(vec2(q.x / .085, q.y / .33)) - 1.; float d = e * .085; float nin = (1. - smoothstep(-.5, .6, d * uZ)) * smoothstep(0., .07, bs); ink = mix(ink, .62, nin * mix(.5, 1., fine)); H = mix(H, 1.35, nin); }
      if (imm && !fat) { float disc = 1. - smoothstep(-.5, .6, (R - .3) * uZ), halo = 1. - smoothstep(-.5, .8, (R - .39) * uZ); ink = mix(ink, 0., halo); ink = mix(ink, 1., disc); ink *= 1. - deep * .55 * (1. - smoothstep(-.6, .6, (length(sp - vec2(.1, .1)) - .065) * uZ)) * disc; H = mix(H, uReal > 0. ? 1.7 + .45 * smoothstep(.25, .8, vn(rot(.6 + a2 * 3.) * p * 15. + a1 * 70.)) + .35 * smoothstep(.2, .3, R) : 2.2, disc); }
      ivec2 dt = ivec2(floor(p / 64.)); if (dt.x >= 0 && dt.y >= 0 && dt.x < 24 && dt.y < 14) { vec4 du = texelFetch(uDuct, dt, 0); if (du.z > 0.) { vec2 q = rot(h1(dt + ivec2(700, 300)) * 3.14159265) * (p - du.xy); vec2 e = q / du.zw; float r = length(e); float d = r * (r - 1.) / max(length(e / du.zw), 1e-4); if (d < 1.2) {
        float th = 1.5; float wall = step(d, 0.) * step(-th, d); float an = atan(e.y, e.x), n = floor(3.14159 * (du.z + du.w) / .78); float c = (fract(an / 6.2831853 * n) - .5) * 6.2831853 * r * (du.z + du.w) * .5 / n; float u = d + th * .42 + .16 * (h1(ivec2(floor(an / 6.2831853 * n + .001), dt.x)) - .5);
        float nd = (length(vec2(c / .2, u / .4)) - 1.) * .2, nin = 1. - smoothstep(-.5, .6, nd * uZ); if (d < 0.) { ink = wall * .2; E = wall * .7; H = wall * .34; if (wall > .5) { ink = mix(ink, .72, nin); H = mix(H, 1.45, nin); ink = mix(ink, .8, ln(abs(c) - .39 * 1., .7) * .5 * fine); } } ink = mix(ink, 1., max(ln(d, 1.3), ln(d + th, 1.1))); } } }
      // where the edge is predicted to go
      if (t.a > .5 && t.a < uGrow && base != 6) { float fresh = smoothstep(uGrow, uGrow - 7., t.a); float lead = smoothstep(uGrow - 34., uGrow - 8., t.a); float dd = max(dots(b, tt, 4.4, .82) * (1. - wide), (1. - smoothstep(-.5, .6, (length(sp) - mix(.155, .27, lead)) * uZ)) * wide * mix(.72, 1., lead)); float keepI = imm ? ink : ink * mix(.25, 0., wide * fresh); ink = max(max(keepI, .07 * fresh), dd * fresh); }
      ink = mix(ink, 1., ln(eS, 2.1) * step(eS, 0.) * step(S, 0.) * (1. - gone));
    }
    if (uReal > 0.) { float dr = mix(1., .84 + .32 * vn(p / 17. + 4.), uReal); H *= dr; E *= dr; }
    if (kd == 0) { ink = 0.; H = 0.; E = 0.; }
    if (uArt > 0. && uStain > 0. && kd > 0) farS = paintIt(p, z, edgeFine(p), inT, imm, sp, bs, ink, a1, a2, psi); nearR = mix(uPaper, uInk, ink); nearS = stain(H, E); if (kd == 0) nearS = mix(nearS, uBack.rgb, uBack.a); if (uArt > 0. && kd > 0) nearS = farS;
    if (uSel.z > 0. && id == ivec2(uSel.xy)) { nearR = mix(uInk, uPaper, ink * .0); nearR = mix(nearR, uPaper, step(R, .3) * .9 * float(base != 2) + ln(bs - .06, 1.4)); }
  }
  vec3 c = mix(mix(farS, nearS, k), mix(farR, nearR, k), read);
  if (uStain > 0. && uFront > -9000.) c = mix(c, uInk, ln((uFront - p.x), 2.));
  o = vec4(c, 1.);
}`;

let gl, glc, prog, more = {}, U = {}, data = null, bad = false, scale = 1; const views = new Set(), waits = [];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
function start() {
  glc = document.createElement('canvas'); gl = glc.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
  if (!gl) { bad = true; document.documentElement.classList.add('nogl'); return; }
  const w = new Worker(new URL('slide-worker.js', here)); // first: it grows the slide while the shader compiles
  const sh = (t, s, quiet) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!quiet && !gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); prog = p;
  /* the microscope views (micro.js) share the helpers and the cells; the browser compiles them side by side while the slide grows */
  if (window.Micro) for (const n in Micro) { const q = gl.createProgram(); gl.attachShader(q, sh(gl.VERTEX_SHADER, VS, 1)); gl.attachShader(q, sh(gl.FRAGMENT_SHADER, FS.slice(0, FS.indexOf(n === 'scan' || n === 'lens' ? 'mat2 rot(' : 'float ln(')) + Micro[n], 1)); gl.linkProgram(q); more[n] = { q, U: null }; }
  gl.useProgram(p); gl.bindVertexArray(gl.createVertexArray());
  for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); U[a.name] = gl.getUniformLocation(p, a.name); }
  w.onmessage = e => { data = e.data; load(); w.terminate(); waits.splice(0).forEach(f => f(data)); views.forEach(v => v.wake()); };
}
function load() {
  const { NX, NY } = data, tex = (u, f) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); f(); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); }, filt = (a, b) => { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, a); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, b); };
  tex(0, () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, NX, NY, 0, gl.RGBA, gl.UNSIGNED_BYTE, data.cells); filt(gl.NEAREST, gl.NEAREST); });
  tex(1, () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, NX, NY, 0, gl.RGBA, gl.UNSIGNED_BYTE, data.far); gl.generateMipmap(gl.TEXTURE_2D); filt(gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR); });
  tex(2, () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, data.TX, data.TY, 0, gl.RGBA, gl.FLOAT, data.duct); filt(gl.NEAREST, gl.NEAREST); });
  tex(3, () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, NX, NY, 0, gl.RED, gl.FLOAT, data.smooth); filt(gl.LINEAR, gl.LINEAR); });
  ['uCells', 'uFar', 'uDuct', 'uSd'].forEach((n, i) => gl.uniform1i(U[n], i));
}
/* a microscope view, picked by name; the first use reads its link status, so any mistake in it is said out loud */
function pick(n) { const m = more[n]; if (!m) return null; if (!m.U) { if (!gl.getProgramParameter(m.q, gl.LINK_STATUS)) { gl.getAttachedShaders(m.q).forEach(s => console.error(n, gl.getShaderInfoLog(s))); more[n] = null; return null; } gl.useProgram(m.q); m.U = {}; for (let i = 0, k = gl.getProgramParameter(m.q, gl.ACTIVE_UNIFORMS); i < k; i++) { const a = gl.getActiveUniform(m.q, i); m.U[a.name] = gl.getUniformLocation(m.q, a.name); } ['uCells', 'uFar', 'uDuct', 'uSd'].forEach((s, i) => gl.uniform1i(m.U[s] ?? null, i)); } return m; }
/* paint one camera into a 2D context. cam: x, y in cells, z in css pixels per cell */
function render(x, X, Y, w, h, D, c) {
  D *= c.fine || 1;
  const W = Math.ceil(w * D), H = Math.ceil(h * D); if (W < 1 || H < 1) return; if (glc.width < W || glc.height < H) { glc.width = Math.max(glc.width, W); glc.height = Math.max(glc.height, H); }
  gl.viewport(0, glc.height - H, W, H); const m = c.as && pick(c.as);
  if (m) { gl.useProgram(m.q); gl.uniform2f(m.U.uRes, W, H); gl.uniform2f(m.U.uOrg, 0, H - glc.height); gl.uniform2f(m.U.uCam, c.x, c.y); gl.uniform1f(m.U.uZ, c.z * D); gl.uniform1f(m.U.uD ?? null, D); gl.uniform1f(m.U.uMeasure ?? null, c.measure || 0); gl.uniform1f(m.U.uGrow ?? null, c.grow || 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.useProgram(prog); return x.drawImage(glc, 0, 0, W, H, X, Y, w, h); }
  gl.uniform2f(U.uRes, W, H); gl.uniform2f(U.uOrg, 0, H - glc.height); gl.uniform2f(U.uCam, c.x, c.y); gl.uniform1f(U.uZ, c.z * D); gl.uniform1f(U.uD, D);
  gl.uniform1f(U.uStain, c.stain || 0); gl.uniform1f(U.uFront, c.front ?? -9999); gl.uniform1f(U.uMeasure, c.measure || 0); gl.uniform1f(U.uToday, c.today ?? 1e6); gl.uniform1f(U.uGrow, c.grow || 0);
  gl.uniform3fv(U.uInk, c.flip ? WHITE : NAVY); gl.uniform3fv(U.uPaper, c.flip ? NAVY : WHITE); gl.uniform4f(U.uBack, 0, 55 / 255, 138 / 255, c.back ? 1 : 0); gl.uniform1f(U.uArt, c.art || 0); gl.uniform1f(U.uReal, c.real || 0); gl.uniform3f(U.uSel, c.sel ? c.sel[0] : 0, c.sel ? c.sel[1] : 0, c.sel ? 1 : 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3); x.drawImage(glc, 0, 0, W, H, X, Y, w, h);
}
/* a canvas that runs only while it is on screen. frame(v, dt) may return false to say nothing changed */
function view(c, frame, o = {}) {
  if (!c || bad) return null; const x = c.getContext('2d'), v = { c, x, w: 0, h: 0, D: 1, t: 0, on: false, fresh: true, cam: { x: 768, y: 448, z: 1 } }; let raf = 0, last = 0, slow = 0;
  v.X = a => (a - v.cam.x) * v.cam.z + v.w / 2; v.Y = a => (a - v.cam.y) * v.cam.z + v.h / 2; v.wx = a => (a - v.w / 2) / v.cam.z + v.cam.x; v.wy = a => (a - v.h / 2) / v.cam.z + v.cam.y;
  v.draw = (cam = v.cam) => render(x, 0, 0, v.w, v.h, v.D, cam); v.part = (X, Y, w, h, cam) => render(x, X, Y, w, h, v.D, cam);
  const paint = dt => { x.setTransform(v.D, 0, 0, v.D, 0, 0); frame(v, dt); v.fresh = false; };
  const size = () => { v.w = c.clientWidth; v.h = c.clientHeight; /* only big pictures give up sharpness on a slow machine */ v.D = Math.min(devicePixelRatio || 1, 2, Math.max(1.5, Math.sqrt(4e6 / (v.w * v.h || 1)))) * (v.w * v.h > 4e5 ? scale : 1); if (!v.w) return; c.width = Math.round(v.w * v.D); c.height = Math.round(v.h * v.D); v.fresh = true; if (data) { v.busy ? 0 : paint(0); } };
  const loop = n => { raf = 0; if (!v.on || document.hidden || !data) return; const dt = Math.min(.05, (n - last) / 1000 || 0); /* laptops saving battery hold every page at a steady 30 frames a second (33 ms): that is not slow, so stay sharp */ if (n - last > 40 && last) { if (++slow > 24 && scale > .6) { scale *= .8; slow = 0; views.forEach(q => q.size()); } } else slow = Math.max(0, slow - 1); last = n; v.t += dt; paint(dt); raf = requestAnimationFrame(loop); };
  v.size = size; v.wake = () => { if (v.on && data && !raf) { last = 0; raf = requestAnimationFrame(loop); } };
  new ResizeObserver(size).observe(c); new IntersectionObserver(e => { v.on = e[0].isIntersecting; v.wake(); }, { rootMargin: o.margin || '0px' }).observe(c); document.addEventListener('visibilitychange', v.wake); views.add(v); return v;
}
/* questions about the slide */
const kind = (x, y) => x < 0 || y < 0 || x >= 1536 || y >= 896 ? 0 : data.cells[(y * 1536 + x) * 4];
const hash = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return (n ^ n >>> 16) >>> 0; };
const site = (i, j) => { const h = hash(i, j); return [i + .25 + .5 * (j & 1) + ((h & 1023) / 1023 - .5) * .5, j + .5 + ((h >>> 10 & 1023) / 1023 - .5) * .5]; };
const cellAt = (x, y) => { let m = 1e9, b = null; const j0 = Math.floor(y); for (let v = -1; v < 2; v++) for (let u = -2; u < 2; u++) { const c = [Math.floor(x) + u + (v ? 0 : 0), j0 + v]; for (const cc of [c, [c[0] + 1, c[1]]]) { const s = site(...cc), d = (s[0] - x) ** 2 + (s[1] - y) ** 2; if (d < m) { m = d; b = cc; } } } return b; };
const nearest = (i, j) => { const s = site(i, j); let m = 1e9, b = null; const n = Math.min(40, Math.ceil(data.near[j * 1536 + i] || 0) + 2); for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) if ((u || v) && (kind(i + u, j + v) & 15) === 2) { const q = site(i + u, j + v), d = Math.hypot(q[0] - s[0], q[1] - s[1]); if (d < m) { m = d; b = [i + u, j + v]; } } return b && { at: b, um: m * 12 }; };
const sd = (x, y) => { x -= .5; y -= .5; const i = Math.max(0, Math.min(1534, x | 0)), j = Math.max(0, Math.min(894, y | 0)), u = x - i, v = y - j, q = j * 1536 + i, S = data.smooth; return (S[q] * (1 - u) + S[q + 1] * u) * (1 - v) + (S[q + 1536] * (1 - u) + S[q + 1537] * u) * v; };
start();
return { view, paint: render, ready: f => data ? f(data) : waits.push(f), get ok() { return !bad; }, calm, kind, site, cellAt, nearest, sd, GLASS: { x: -2900, y: -593, w: 6250, h: 2083, label: 1500 } };
})();
