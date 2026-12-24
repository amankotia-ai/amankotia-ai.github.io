/* The same slide seen the way a hospital sees it. Three more ways of drawing the cells the slide engine already holds:
   photo   the stained section down a microscope (H&E): purple nuclei, pink fibre
   lens    the same cells in one blue on white, for the lens in the hero
   relief  a scanning electron micrograph, tinted: a ruffled immune cell and the cancer cells around it
   scan    the same reading in ink on white, at every zoom, from the whole section down to one cell. uMeasure lights the cancer cells an immune cell has got close to, uGrow lets the tumour spread to where it is predicted to go */
window.Micro = (() => {
const SHARED = `
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float nz(vec2 p){ return clamp(.5 + .85 * (vn(mat2(.8, .6, -.6, .8) * p) + vn(mat2(.45, -.89, .89, .45) * p + 37.7) - 1.), 0., 1.); }
float flow(vec2 p){ return 13. * vn(p / 54. + 3.) + 2.2 * vn(p / 15. + 40.) + p.y * .36 + p.x * .1; }
float sdAt(ivec2 c){ return texelFetch(uSd, clamp(c, ivec2(0), N - 1), 0).r; }
// 1 cancer, 2 immune, 3 long thin cell of the bed, 5 fat, 6 vessel, 4 bed
int kindOf(ivec2 c){ int b = int(at(c).r + .5) & 15; if (b == 0 || b == 2 || b == 6) return b; return sdAt(c) > 0. ? 1 : b == 1 ? 4 : b; }
float fbm(vec2 p){ return .5 * vn(p) + .28 * vn(p * 2.1 + 17.) + .15 * vn(p * 4.3 + 5.) + .07 * vn(p * 8.7 + 31.); }
vec2 along(vec2 p, float psi){ return vec2(psi, dot(p, vec2(.10, .07))); }
`;
const NEAR = `for (int v = -1; v < 2; v++) { int r = int(floor(p.y)) + v, i0 = int(floor(p.x + .25 - .5 * float(r & 1))); for (int u = -1; u < 2; u++) { ivec2 c = ivec2(i0 + u, r); `;

/* one nucleus, one fibre, one vessel at a time, as light lost to the two dyes: x is the purple one, y the pink one */
const PHOTO = SHARED + `
void main(){
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) - uOrg, p = uCam + (frag - uRes * .5) / uZ; float px = 1. / uZ;
  float S = edgeFine(p), psi = flow(p), g1 = nz(p * 1.9), g2 = nz(p * 6. + 9.), g3 = nz(p * 15. + 4.), md = vn(p / 7. + 21.), big = vn(p / 26. + 5.);
  float e = S + (g1 - .5) * .7, T = smoothstep(-.10, .16, e), cleft = 0.;
  // the pink bed: wavy bundles of collagen with pale splits between them
  vec2 q = along(p, psi + .5 * (vn(p / 3.4 + 60.) - .5)); float b1 = vn(vec2(q.x * 1.5, q.y * 1.4)), b2 = vn(vec2(q.x * 4.2 + 9., q.y * 2.6)), b3 = vn(vec2(q.x * 11. + 3., q.y * 5.)), b4 = vn(vec2(q.x * 26., q.y * 9.));
  float split = smoothstep(.60, .76, vn(vec2(q.x * 4.6 + 40., q.y * 1.7 + 7.)) * .8 + .2 * b3) * smoothstep(.35, .7, vn(p / 9. + 33.)), hair = smoothstep(.62, .95, 1. - abs(2. * vn(vec2(q.x * 7.3 + 20., q.y * 3.2)) - 1.)), E = (.27 + .50 * b1 + .40 * (b2 - .5) + .36 * (b3 - .5) + .30 * (b4 - .5) + .20 * hair + .10 * (g2 - .5)) * (.62 + .66 * big), Hh = .05 + .07 * b2 + .05 * smoothstep(.5, .8, vn(p / 12. + 71.)); E *= 1. - .86 * split; Hh *= 1. - .9 * split;
  // cancer: grainy mauve bodies pressed together, walls only half seen
  float m = 9., m2 = 9.; ${NEAR} float d = length(site(c) - p); if (d < m) { m2 = m; m = d; } else m2 = min(m2, d); } }
  float strand = smoothstep(.90, .985, 1. - abs(2. * vn(p / 11. + .25 * vec2(g1, md) + 3.) - 1.)) * smoothstep(.42, .62, vn(p / 19. + 27.)); T *= 1. - .85 * strand; float loose = smoothstep(.45, .8, vn(p / 9.5 + 17.));
  float wall = smoothstep(.10, .0, m2 - m) * smoothstep(.42, .85, vn(p * .7 + 70.)), body = (.33 + .24 * (g2 - .5) + .20 * (g3 - .5) + .16 * (md - .5)) * (1. - .42 * loose);
  Hh = mix(Hh, body * (1. - .55 * wall), T); E = mix(E, (.50 + .26 * (g1 - .5) + .18 * (g2 - .5) + .2 * (big - .5)) * (1. - .45 * wall), T);
  // nests shrink back from the bed as the tissue dries
  cleft = smoothstep(.52, .74, vn(p / 5.5 + 13.)) * smoothstep(.62, .12, abs(e + .42));
  // small clear spaces inside the nests
  float lum = smoothstep(.80, .86, vn(p / 2.7 + 90.) * .8 + .2 * g1) * smoothstep(1.6, 3.2, S); cleft = max(cleft, lum); E += .22 * smoothstep(.72, .80, vn(p / 2.7 + 90.) * .8 + .2 * g1) * smoothstep(1.6, 3.2, S) * (1. - lum);
  // fat: big clear cells in a thin pink net
  vec2 pf = p / FS; float fm = 9.; ivec2 fi = ivec2(0); vec2 fs = vec2(0.); for (int v = -1; v < 2; v++) { int r = int(floor(pf.y)) + v, i0 = int(floor(pf.x + .25 - .5 * float(r & 1))); for (int u = -1; u < 2; u++) { ivec2 c = ivec2(i0 + u, r); vec2 s = fsite(c) - pf; float d = dot(s, s); if (d < fm) { fm = d; fi = c; fs = s; } } }
  if ((int(at(ivec2(floor(fsite(fi) * FS))).r + .5) & 15) == 5 && S < 0.) { float fb = 9.; for (int v = -1; v < 2; v++) for (int u = -2; u < 3; u++) { if (u == 0 && v == 0) continue; vec2 s = fsite(fi + ivec2(u, v)) - pf, w = s - fs; fb = smin(fb, dot(.5 * (s + fs), normalize(w)), .22); } fb = fb * FS + .05 * (g1 - .5); float in_ = smoothstep(.05, .05 + px * 1.5, fb - .06 * b1); E = mix(E, .015, in_); Hh = mix(Hh, .0, in_); E += .5 * smoothstep(.16, .04, abs(fb - .02)); cleft *= 1. - in_; }
  // vessels: a lined ring, and red cells inside
  ivec2 dt = ivec2(floor(p / 64.)); float inV = 0., red = 0.; if (dt.x >= 0 && dt.y >= 0 && dt.x < 24 && dt.y < 14) { vec4 du = texelFetch(uDuct, dt, 0); if (du.z > 0.) { vec2 w = rot(h1(dt + ivec2(700, 300)) * 3.14159265) * (p - du.xy), ee = w / du.zw; ee *= 1. + .10 * (vn(p * .55 + 8.) - .5); float r = length(ee), d = r * (r - 1.) / max(length(ee / du.zw), 1e-4), th = 1.15 + .5 * vn(p * .6 + 3.);
    if (d < 2.4) { float an = atan(ee.y, ee.x), wl = smoothstep(.25, 0., d) * smoothstep(-th, -th + .12, d), open = smoothstep(-th + .06, -th - .05, d), coat = smoothstep(2.4, .2, d) * smoothstep(-.1, .2, d);
      float ringF = vn(vec2(d * 6., an * r * 3.)); E = mix(E, .60 + .5 * ringF, max(wl, coat * .7)); Hh = mix(Hh, .06 + .08 * ringF, max(wl, coat * .6)); cleft *= 1. - max(wl, max(open, coat)); inV = max(open, wl); E = mix(E, .035 + .05 * g1, open); Hh = mix(Hh, .01, open);
      float n = floor(3.14159 * (du.z + du.w) / 1.5), k = an / 6.2831853 * n, kc = floor(k), cc = (fract(k) - .5) * 6.2831853 * r * (du.z + du.w) * .5 / n, uu = d + th * .78 + .12 * (h1(ivec2(kc, dt.x)) - .5), nd = 1. - smoothstep(-.03, .04 + px, (length(vec2(cc / .42, uu / .15)) - 1.) * .15); Hh += nd * (1.15 + .4 * g3) * step(.2, h1(ivec2(kc, dt.y + 50)));
      if (open > .5) { vec2 rp = p * 1.55, ri = floor(rp); for (int v = -1; v < 2; v++) for (int u = -1; u < 2; u++) { ivec2 c = ivec2(ri) + ivec2(u, v); float a = h1(c + ivec2(311, 97)); if (a < .42) continue; vec2 s = vec2(c) + .5 + .6 * (vec2(h1(c + 7), h1(c + 19)) - .5) - rp; s = rot(a * 40.) * s; s.y *= 1. + .8 * h1(c + 23); float dd = length(s) - .44; red = max(red, (1. - smoothstep(-.05, .05 + px * 1.5, dd)) * (.62 + .38 * smoothstep(.05, .34, length(s))) * smoothstep(-th - .1, -th - .5, d)); } } } } }
  E *= 1. - .93 * cleft; Hh *= 1. - .95 * cleft;
  // every nucleus near here, laid over one another like dye on dye
  ${NEAR} int k = kindOf(c); if (k == 0 || k == 5 || k == 6) continue; vec2 s = site(c) - p; float a1 = h1(c + ivec2(91, 7)), a2 = h1(c + ivec2(5, 300)), a3 = h1(c + ivec2(41, 77)), a4 = h1(c + ivec2(12, 511)); if (inV > .5) continue;
    if (k == 1) { vec2 o = rot(a1 * 6.2832) * (s + .26 * (vec2(a3, a4) - .5)); float asp = .60 + .36 * a2, rr = .29 + .15 * a3 * a3 + .05 * a1; if (a4 > .985) { o = rot(a1 * 6.2832) * s; float bar = length(max(abs(o + .03 * (g3 - .5)) - vec2(.17, .035), 0.)) - .04; Hh += 1.9 * (1. - smoothstep(-.02, .03 + px, bar)); continue; }
      o.y /= asp; float d = length(o) - rr + .055 * (nz(p * 4.6 + a1 * 60.) - .5), in_ = 1. - smoothstep(-.022 - px * .5, .022 + px * .6, d); if (in_ <= 0.) continue;
      float pale = .40 + .72 * a4 * a4 + .22 * a2 + .25 * (md - .5), cl = smoothstep(.46, .74, nz(p * 12. + a2 * 90.)), rim = smoothstep(-.075, -.012, d), n1 = 1. - smoothstep(.0, .035 + px, length(o - vec2(a2 - .5, a3 - .5) * .24) - .036 - .02 * a1), n2 = (1. - smoothstep(.0, .03 + px, length(o + vec2(a3 - .5, a1 - .5) * .3) - .026)) * step(.6, a1);
      Hh = mix(Hh, max(Hh, .0) * .35, in_ * .8); Hh += in_ * (pale + .42 * cl * (1.2 - pale) + .22 * (g3 - .5) + .5 * rim + .85 * max(n1, n2)); E = mix(E, .34, in_ * .7) + in_ * .28 * max(n1, n2); }
    else if (k == 2) { vec2 o = s + .06 * (vec2(a3, a4) - .5); float rr = .225 + .05 * a2, d = length(o * vec2(1., 1. + .22 * a1)) - rr + .03 * (nz(p * 6. + a1 * 60.) - .5), in_ = 1. - smoothstep(-.02 - px * .5, .02 + px * .6, d), halo = (1. - smoothstep(.02, .10, d)) * (1. - in_); E = mix(E, .16, halo * .7); Hh = mix(Hh, .12, halo * .6);
      Hh = mix(Hh, 1.55 + .75 * smoothstep(.35, .7, nz(p * 13. + a2 * 70.)) + .3 * a3, in_); E = mix(E, .35, in_); }
    else if (a3 > (k == 3 ? .34 : .90) && S < -.35) { float h = .35; vec2 gr = vec2(flow(p + vec2(h, 0.)) - psi, flow(p + vec2(0., h)) - psi); vec2 o = rot(atan(gr.y, gr.x) + .5 * (a4 - .5)) * (s + .4 * (vec2(a1, a2) - .5)); o.x += .05 * (a2 - .3) * sin(o.y * 4. + a1 * 6.); float d = (length(vec2(o.x / (.05 + .06 * a2 * a2), o.y / (.20 + .34 * a4))) - 1.) * .07, in_ = (1. - smoothstep(-.02, .015 + px * .7, d)) * (1. - cleft); Hh += in_ * (.85 + .55 * a1 + .3 * g3); } } }
  // knife, dye bath and thickness
  float dm = (.86 + .3 * big) * (.96 + .08 * vn(p / 2.2 + 44.)); Hh *= dm; E *= dm;
  vec3 c = exp(-(max(Hh, 0.) * vec3(1.00, 1.16, .42) + max(E, 0.) * vec3(.075, .86, .44))); c *= mix(vec3(1.), exp(-vec3(.10, 1.15, 1.05)), red); c *= vec3(.995, .985, .988);
  float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, 1.10); c += (h1(ivec2(frag) + 900) - .5) * .014;
  o = vec4(clamp(c, 0., 1.), 1.); }`;

const SCAN = SHARED.replace(/float flow.*\n/, '').replace(/mat2 rot.*\n/, 'mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }\n') + `
const vec3 PK = vec3(1., .20, .56), ICE = vec3(.0, .22, 1.05);
float late(ivec2 c){ vec4 t = at(c); if ((int(t.r + .5) & 15) == 6) { vec4 du = texelFetch(uDuct, clamp(c / 64, ivec2(0), ivec2(23, 13)), 0); vec2 w = vec2(c) + .5 - du.xy; float l = max(length(w), .01), R = max(du.z, du.w) + 3.5; t = at(ivec2(du.xy + w / l * R)); return t.a < .5 ? 255. : min(255., t.a + 11. * max(R - l, 0.)); } float a = t.a; return a < .5 ? (sdAt(c) > 0. ? 0. : 255.) : a; }
// when the predicted edge gets here: read smoothly between cells
float comes(vec2 p){ vec2 q = p - .5, i = floor(q), f = q - i; f = f * f * (3. - 2. * f); ivec2 c = ivec2(i); return mix(mix(late(c), late(c + ivec2(1, 0)), f.x), mix(late(c + ivec2(0, 1)), late(c + ivec2(1, 1)), f.x), f.y); }
// 1 where an immune cell is within 30 micrometres, falling to 0 further in
float held(ivec2 c){ return smoothstep(3.1, 2.2, at(c).b * .1); }
vec3 whole(vec2 p, float px){
  vec2 uv = p / vec2(N); if (any(lessThan(uv, vec2(0.))) || any(greaterThan(uv, vec2(1.)))) return vec3(0.);
  vec4 f = textureLod(uFar, uv, max(0., log2(1.3 * px))); float tear, seam; vec4 g = section(p, f, tear, seam); vec4 m4 = textureLod(uFar, uv, 3.6); float tis = smoothstep(.26, .26 + .10 * max(1., px), m4.a + .3 * m4.r + .22 * (vn(p / 21. + 3.) - .5) + .12 * (vn(p / 6. + 33.) - .5));
  float e = edge(p), T = smoothstep(-1. - px, 1. + px, e) * tis, g1 = vn(p * 1.25 + 7.), g2 = vn(p / 3.1 + 50.), md = vn(p / 11. + 21.), big = vn(p / 60. + 4.), psi = flow(p), fib = vn(vec2(psi * 1.6, dot(p, vec2(.07, .05)))), fi2 = vn(vec2(psi * 4.4 + 9., dot(p, vec2(.10, .07))));
  float near_ = smoothstep(.10, .55, f.b), lit = mix(1., .30 + 1.15 * near_, uMeasure);
  vec3 c = (1. - T) * tis * vec3(.20, .06, .25) * (.16 + .95 * pow(.55 * fib + .45 * fi2, 1.5) * (.5 + g.a)) * (1. - .7 * tear);
  c += T * (PK * (.24 + .62 * g1 * g1 + .40 * g2 * g2 + .5 * (md - .4)) * (.66 + .9 * big) * lit * (1. - .55 * seam) + vec3(.06, .12, .62) * (.06 + .34 * (1. - g1) * g2)) * (1. - .8 * tear);
  c += PK * .45 * exp(-pow((e - .6) / (1.3 + px), 2.)) * tis * lit;
  float I = 0., rr = max(.36, .62 * px); ${NEAR} int b = int(at(c).r + .5) & 15; if (b != 2) continue; vec2 s = site(c) - p; I += exp(-dot(s, s) / (rr * rr)); } }
  c += ICE * min(I, 1.4) * min(1., .60 / (px + .2)) * .95 * tis; c += vec3(.22, .52, 1.) * smoothstep(.28, .8, textureLod(uFar, uv, 2.6).g - .42 * T) * .34 * tis;
  if (uGrow > 0.) { float ar = comes(p), on = smoothstep(uGrow, uGrow - 9., ar) * (1. - T) * tis; c += vec3(.40, .2, .5) * on * (.25 + .3 * g1) + vec3(1., .62, .86) * exp(-pow((uGrow - ar) / 9., 2.)) * (1. - T) * tis * .7; }
  return c; }
vec3 cells(vec2 p, float px){
  vec3 sum = vec3(0.); float hide = 0.; float S = edgeFine(p), psi = flow(p), T = smoothstep(-.12 - px * .5, .12 + px * .5, S), g2 = nz(p * 6. + 9.), g3 = nz(p * 16. + 4.), fine = smoothstep(.12, .03, px);
  float m = 1e9; ivec2 id = ivec2(0); vec2 sp = vec2(0.); ${NEAR} vec2 s = site(c) - p; float d = dot(s, s); if (d < m) { m = d; id = c; sp = s; } } }
  float ar = 255., on = 0.; if (uGrow > 0. && S < .5) { ar = comes(p); on = smoothstep(uGrow, uGrow - 9., ar) * (1. - T); }
  float bs = 1.; if (S > -.6 || on > 0.) { bs = 1e9; for (int v = -1; v < 2; v++) for (int u = -2; u < 3; u++) { if (u == 0 && v == 0) continue; vec2 s = site(id + ivec2(u, v)) - p, q = s - sp; bs = smin(bs, dot(.5 * (s + sp), normalize(q)), .12); } }
  float id1 = h1(id + ivec2(12, 511)), lit = .55 + .75 * id1 * id1, hd = held(id), cw = max(.05, .55 * px);
  // the bed: fibres that shine faintly by themselves, in bundles
  vec2 q = along(p, psi + .5 * (vn(p / 3.4 + 60.) - .5)); float f1 = vn(vec2(q.x * 4.2 + 9., q.y * 2.6)), f2 = vn(vec2(q.x * 12. + 3., q.y * 5.)), bu = vn(vec2(q.x * 1.3 + 5., q.y * 1.2)), fib = pow(smoothstep(.35, 1., .6 * f1 + .5 * f2), 1.6), bed = 1. - T;
  vec3 c = bed * vec3(.17, .06, .24) * (fib * (.55 + 1.1 * bu) + .06 + .10 * bu);
  // fat: dark round cells in a thin bright net
  if (S < -3.) { vec2 pf = p / FS; float fm = 9.; ivec2 fi = ivec2(0); vec2 fs = vec2(0.); for (int v = -1; v < 2; v++) { int r = int(floor(pf.y)) + v, i0 = int(floor(pf.x + .25 - .5 * float(r & 1))); for (int u = -1; u < 2; u++) { ivec2 k = ivec2(i0 + u, r); vec2 s = fsite(k) - pf; float d = dot(s, s); if (d < fm) { fm = d; fi = k; fs = s; } } }
    if ((int(at(ivec2(floor(fsite(fi) * FS))).r + .5) & 15) == 5) { float fb = 9.; for (int v = -1; v < 2; v++) for (int u = -2; u < 3; u++) { if (u == 0 && v == 0) continue; vec2 s = fsite(fi + ivec2(u, v)) - pf, w = s - fs; fb = smin(fb, dot(.5 * (s + fs), normalize(w)), .22); } fb *= FS; float in_ = smoothstep(.02, .22, fb); c *= 1. - .9 * in_; c += vec3(.24, .2, .42) * exp(-pow(max(fb, 0.) / max(.10, px), 1.2)) * .55; } }
  // vessels: a lined ring with nuclei along it, open in the middle
  ivec2 dt = ivec2(floor(p / 64.)); float inV = 0.; if (dt.x >= 0 && dt.y >= 0 && dt.x < 24 && dt.y < 14) { vec4 du = texelFetch(uDuct, dt, 0); if (du.z > 0.) { vec2 w = rot(h1(dt + ivec2(700, 300)) * 3.14159265) * (p - du.xy), ee = w / du.zw; ee *= 1. + .10 * (vn(p * .55 + 8.) - .5); float r = length(ee), d = r * (r - 1.) / max(length(ee / du.zw), 1e-4), th = 1.15 + .5 * vn(p * .6 + 3.);
    if (d < 2.4) { float an = atan(ee.y, ee.x), wl = smoothstep(.25, 0., d) * smoothstep(-th, -th + .12, d), open = smoothstep(-th + .06, -th - .05, d), ringF = vn(vec2(d * 6., an * r * 3.)); c *= 1. - max(open, wl); c += vec3(.42, .3, .62) * wl * (.18 + .55 * ringF) + ICE * .55 * exp(-pow((d + th) / max(.07, px * .7), 2.)); c += vec3(.42, .3, .5) * smoothstep(2.4, .2, d) * smoothstep(-.1, .2, d) * .22 * ringF; inV = max(open, wl); 
      float n = floor(3.14159 * (du.z + du.w) / 1.5), k = an / 6.2831853 * n, kc = floor(k), cc = (fract(k) - .5) * 6.2831853 * r * (du.z + du.w) * .5 / n, uu = d + th * .6 + .12 * (h1(ivec2(kc, dt.x)) - .5); sum += vec3(.18, .38, 1.) * (1. - smoothstep(-.03, .04 + px, (length(vec2(cc / .42, uu / .17)) - 1.) * .15)) * (.6 + .5 * g3) * step(.2, h1(ivec2(kc, dt.y + 50))); } } }
  // cancer: the coat of each cell is stained, brightest where two cells touch
  float coat = exp(-pow(max(bs, 0.) / cw, 1.15)) * (.72 + .5 * nz(p * 9. + 60.)), cyt = (.10 + .13 * g2 + .10 * g3) * lit;
  float far_ = smoothstep(.04, .16, px), lump = mix(1., (.42 + .85 * vn(p / 5.5 + 11.) + .5 * (vn(p / 26. + 5.) - .3)) * 1.15, far_); vec3 pk = mix(PK, mix(vec3(.30, .16, .72) * .62, vec3(1., .30, .62) * 1.30, hd), uMeasure); float body = 1. + uMeasure * (hd * 1.9 - .1);
  c += T * lump * pk * (coat * (.55 + .75 * vn(p * 3.3 + 20.)) * (.7 + .5 * lit) + cyt * .8 * body + .10 * (1. - fine)); c += PK * .10 * smoothstep(1.1, 0., abs(S)) * T; c += vec3(1., .40, .68) * far_ * .55 * exp(-pow((S - .1) / max(.22, px), 2.));
  // where the edge is predicted to go: the cells that are not there yet, faint, behind one bright front
  if (on > 0.) { float age = clamp((uGrow - ar) / 200., 0., 1.); vec3 hot = mix(vec3(.62, .3, .66), vec3(.50, .2, .64), age); c = mix(c, c * .45, on * (1. - inV)); c += on * (1. - inV) * hot * (.13 + .10 * age + .40 * exp(-pow(max(bs, 0.) / cw, 1.15)) + .07 * g2); float fr_ = (uGrow - ar); c += (1. - T) * (1. - inV) * vec3(1., .62, .82) * (exp(-pow(fr_ / 5., 2.)) * .95 + exp(-max(fr_, 0.) / 30.) * .20) * step(-20., fr_) * step(ar, 250.); }
  ${NEAR} int k = kindOf(c); if (k == 0 || k == 5 || k == 6) continue; if (inV > .5) continue; vec2 s = site(c) - p; float a1 = h1(c + ivec2(91, 7)), a2 = h1(c + ivec2(5, 300)), a3 = h1(c + ivec2(41, 77)), a4 = h1(c + ivec2(12, 511));
    if (k == 1) { vec2 o = rot(a1 * 6.2832) * (s + .06 * (vec2(a3, a4) - .5)); o.y /= .66 + .3 * a2; float rr = .20 + .075 * a3, d = length(o) - rr + .04 * (nz(p * 4.6 + a1 * 60.) - .5), in_ = 1. - smoothstep(-.03, .03 + px, d); if (d > .5) continue; float tex = .42 + .75 * smoothstep(.3, .8, nz(p * 11. + a2 * 90.)) + .25 * (g3 - .5) - .3 * fine * (1. - smoothstep(.0, .04, length(o - vec2(a2 - .5, a3 - .5) * .2) - .04)); float dim = mix(1., .38 + .75 * held(c), uMeasure); sum += in_ * vec3(.16, .34, 1.) * tex * (.75 + .5 * a4) * dim; hide = max(hide, in_); sum += vec3(.05, .02, .08) * exp(-max(d, 0.) * 14.) * .35 * dim; }
    else if (k == 2) { float R = length(s), rr = .235 + .03 * a2, d = R - rr + .02 * (nz(p * 7. + a1 * 60.) - .5), in_ = 1. - smoothstep(-.02, .03 + px, d), rw = max(.034, .45 * px); if (R > 1.1) continue; float an = atan(s.y, s.x), sh = R - rr - .055 - .03 * (vn(vec2(an * 4., a1 * 90.)) - .5), ringI = exp(-pow(sh / rw, 2.)) * (.65 + .6 * vn(vec2(an * 7. + 30., a2 * 90.))); sum += in_ * vec3(.22, .46, 1.) * (.5 + .7 * nz(p * 13. + a2 * 70.)); hide = max(hide, 1. - smoothstep(-.02, .05, sh)); sum += ICE * (ringI * 1.15 + in_ * .55 * (1. - fine)); sum += vec3(.02, .1, .2) * exp(-max(sh, 0.) * 9.) * step(0., sh) * .5; }
    else if (a3 > (k == 3 ? -1. : .82) && S < -.35) { float h = .35; vec2 gr = vec2(flow(p + vec2(h, 0.)) - psi, flow(p + vec2(0., h)) - psi); vec2 o = rot(atan(gr.y, gr.x)) * s; o.x += .05 * sin(o.y * 5. + a1 * 6.); float d = (length(vec2(o.x / (.07 + .03 * a2), o.y / (.27 + .12 * a4))) - 1.) * .07, in_ = 1. - smoothstep(-.03, .02 + px, d); sum += in_ * vec3(.14, .28, .92) * (.55 + .5 * nz(p * 11.)) * (1. - .6 * on); } } }
  return (c * (1. - .88 * hide) + sum) * smoothstep(.10, .34, textureLod(uFar, p / vec2(N), 2.5).a + textureLod(uFar, p / vec2(N), 2.5).r); }
void main(){
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) - uOrg, p = uCam + (frag - uRes * .5) / uZ; float px = 1. / uZ, z = uZ / uD, k = smoothstep(2.6, 5.4, z);
  vec3 c = vec3(0.); if (k < 1.) c += (1. - k) * whole(p, px); if (k > 0.) c += k * cells(p, px);
  // printed on white: what glows in a dark room is laid down here as ink, so the page never goes dark
c = max(c, 0.); float P = c.r, Q = max(c.b - .56 * c.r, 0.); P = 1.5 * (1. - exp(-P * 1.1)); Q = 1.75 * (1. - exp(-Q * .95)); c = exp(-(P * vec3(.13, 1.12, .47) + Q * vec3(1.50, 1.04, .34))); c += (h1(ivec2(frag) + 900) - .5) * .010;
  o = vec4(clamp(c, 0., 1.), 1.); }`;

/* the lens: the cells of the scan in one blue on white, immune cells the darkest thing in view */
const swap = (s, a, b) => { if (!s.includes(a)) throw Error('micro.js: ' + a); return s.replace(a, () => b); };
const LENS = [
  ['sum += in_ * vec3(.16, .34, 1.) * tex', 'sum += in_ * vec3(0., 0., .56) * (tex + .25)'],
  ['sum += in_ * vec3(.22, .46, 1.) * (.5 + .7 * nz(p * 13. + a2 * 70.))', 'sum += in_ * vec3(0., 0., 1.75) * (.72 + .5 * nz(p * 13. + a2 * 70.))'],
  ['(fib * (.55 + 1.1 * bu) + .06 + .10 * bu)', '(.95 * pow(fib, 1.25) * (.45 + 1.1 * bu))'],
].reduce((s, r) => swap(s, ...r), SCAN.slice(0, SCAN.indexOf('void main(){'))) + `void main(){
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) - uOrg, p = uCam + (frag - uRes * .5) / uZ;
  vec3 c = max(cells(p, 1. / uZ), 0.); float t = .62 * c.r + .95 * max(c.b - .56 * c.r, 0.); t = .88 * (1. - exp(-t * 1.12)); t *= mix(.86, 1., smoothstep(.2, .6, t));
  c = exp(-t * vec3(3.0, 1.95, .86) - t * t * vec3(1.8, 0., 0.)); c += (h1(ivec2(frag) + 900) - .5) * .006; o = vec4(clamp(c, 0., 1.), 1.); }`;

/* the surface as heights seen from straight above; light from the upper left, and edges that glow the way they do in an electron microscope */
const RELIEF = SHARED + `
float wor(vec2 x){ vec2 i = floor(x), f = x - i; float m = 9.; for (int v = -1; v < 2; v++) for (int u = -1; u < 2; u++) { vec2 o = vec2(u, v); uint h = hs(ivec2(i + o) + 700); vec2 r = o + .5 + .7 * (vec2(float(h & 1023u), float((h >> 10) & 1023u)) / 1023. - .5) - f; m = min(m, dot(r, r)); } return sqrt(m); }
float gTop; ivec2 gId; vec2 gQ; float gR; int gK;
float strand(vec2 p, float a, float f, float s0){ vec2 q = rot(a) * p; q.x += .55 * (vn(q * vec2(.5, .8) + s0) - .5) + .10 * (vn(q * 2.6 + s0) - .5); float x = q.x * f, n = floor(x), d = fract(x) - .5, k = h1(ivec2(n, s0)), w = .20 + .28 * k; return step(.22, k) * sqrt(max(0., 1. - d * d / (w * w))) * w / f * (.75 + .5 * vn(vec2(n * 7., q.y * 1.3))) * 1.8; }
float ground(vec2 p){ float h = -.95; h = max(h, -.98 + strand(p, .35, 3.1, 11.)); h = max(h, -.86 + strand(p, 1.15, 4.3, 23.)); h = max(h, -.80 + strand(p, 1.75, 3.6, 37.)); h = max(h, -.72 + strand(p, 1.42, 5.6, 51.)); return h; }
float hill(vec2 p){
  gK = 0; float top = ground(p);
  ${NEAR} int k = kindOf(c); if (k != 1 && k != 2) continue; vec2 s = p - site(c); float a1 = h1(c + ivec2(91, 7)), a2 = h1(c + ivec2(5, 300)), R, up;
    if (k == 1) { float l = length(s); vec2 d = s / max(l, 1e-3); R = (.60 + .09 * a1) * (1. + .18 * (vn(d * 1.6 + a2 * 40.) - .5) * smoothstep(.15, .8, l / .62)); up = -.12 + .16 * a2; }
    else { float l = length(s); vec2 d = s / max(l, 1e-3); R = .40 + .03 * a1; R *= 1. + .20 * (vn(d * 9. + a2 * 60.) - .42) * smoothstep(.55, 1., l / R); up = .34; }
    float l2 = dot(s, s) / (R * R); if (l2 >= 1.) continue; float h = up + R * sqrt(1. - l2) * (k == 1 ? .85 : 1.05); if (h > top) { top = h; gK = k; gId = c; gQ = s / R; gR = R; } } }
  return top; }
float skin(vec2 p){ float h = hill(p), l = min(length(gQ), .999); if (gK == 0) return h + .05 * nz(p * 9.) + .02 * nz(p * 24.);
  float w = l > 1e-3 ? asin(l) / l : 1.; vec2 q = gQ * w; float a = h1(gId + ivec2(33, 8)) * 50.;
  if (gK == 1) { float vil = smoothstep(.62, .05, wor(q * 7.5 + a)), bl = smoothstep(.42, .0, wor(q * 2.3 + a * 2.)) * step(.35, h1(gId + ivec2(8, 3))); float fine = smoothstep(.60, .05, wor(q * 15. + a * 3.)); return h + .036 * vil * (.4 + .9 * vn(q * 2.4 + a)) + .026 * fine * (.35 + .9 * vn(q * 1.7 + a + 9.)) + .075 * sqrt(bl) + .05 * vn(q * 3. + a); }
  vec2 t = q * 3.1 + a + 1.1 * (vec2(vn(q * 2.6 + a), vn(q * 2.6 + a + 40.)) - .5); float r1 = 1. - abs(2. * vn(t) - 1.), r2 = 1. - abs(2. * vn(t * 2.1 + 13.) - 1.); return h + .15 * pow(r1, 5.) + .085 * pow(r2, 5.) + .02 * nz(q * 14. + a); }
vec3 ramp(vec3 a, vec3 b, vec3 c, vec3 d, float t){ t = clamp(t, 0., 1.) * 3.; return t < 1. ? mix(a, b, t) : t < 2. ? mix(b, c, t - 1.) : mix(c, d, t - 2.); }
void main(){
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) - uOrg, p = uCam + (frag - uRes * .5) / uZ; float e = max(.011, .9 / uZ);
  float h = skin(p); int k = gK; vec2 q = gQ; float hx = skin(p + vec2(e, 0.)), hy = skin(p + vec2(0., e)); vec3 n = normalize(vec3(h - hx, h - hy, e));
  float ao = 0.; for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472 + .4, r = i % 2 == 0 ? .16 : .34; ao += clamp((hill(p + r * vec2(cos(a), sin(a))) - h) / r, 0., 1.6); } ao = exp(-ao * .36);
  float sh = 0.; for (int i = 1; i < 4; i++) { float r = .16 * float(i); sh = max(sh, (hill(p + r * vec2(-.72, -.70)) - h) / r - .75); } sh = 1. - .55 * clamp(sh, 0., 1.);
  float dif = max(dot(n, normalize(vec3(-.55, -.55, .62))), 0.), rim = pow(1. - n.z, 1.7), L = (.16 + .62 * dif * sh) * mix(.35, 1., ao) + .46 * rim * mix(.4, 1., ao);
  L *= mix(.70, 1., smoothstep(-.8, .3, h));
  vec3 c = k == 1 ? ramp(vec3(.10, .01, .16), vec3(.52, .07, .42), vec3(.95, .36, .66), vec3(1., .90, .95), L * 1.05)
         : k == 2 ? ramp(vec3(.01, .03, .20), vec3(.04, .20, .66), vec3(.30, .62, 1.), vec3(.90, .97, 1.), L * .98)
         : ramp(vec3(.03, .015, .10), vec3(.16, .10, .34), vec3(.42, .36, .70), vec3(.86, .82, .96), L * 1.25);
  c += (h1(ivec2(frag) + 900) - .5) * .03; o = vec4(clamp(c, 0., 1.), 1.); }`;
return { photo: PHOTO, lens: LENS, relief: RELIEF, scan: SCAN };
})();
