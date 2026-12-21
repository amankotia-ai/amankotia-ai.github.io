/* One tumour slide, to scale. A cell is 12 micrometres, the glass is 75 by 25 millimetres and the tissue about 18 by 11.
   Every cell on it gets a kind, a place and a measured distance to its nearest immune cell. The page only ever draws this. */
const NX = 1536, NY = 896, N = NX * NY;
const hash = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return (n ^ n >>> 16) >>> 0; };
const h1 = (i, j) => hash(i, j) / 4294967296;
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), p = x - i, q = y - j, u = p * p * (3 - 2 * p), v = q * q * (3 - 2 * q), a = h1(i, j), b = h1(i + 1, j), c = h1(i, j + 1), d = h1(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const gn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), p = x - i, q = y - j, u = p * p * p * (p * (p * 6 - 15) + 10), v = q * q * q * (q * (q * 6 - 15) + 10), g = (a, b) => { const t = h1(i + a, j + b) * 6.2832; return Math.cos(t) * (p - a) + Math.sin(t) * (q - b); }; const a = g(0, 0), b = g(1, 0), c = g(0, 1), d = g(1, 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const gbm = (x, y, o) => { let s = 0, a = 1; for (let k = 0; k < o; k++) { s += a * gn(x + k * 17.3, y - k * 9.1); x *= 2.03; y *= 2.03; a *= .5; } return s; };
const fbm = (x, y, o) => { let s = 0, a = .5; for (let k = 0; k < o; k++) { s += a * vn(x + k * 17.3, y - k * 9.1); x *= 2.03; y *= 2.03; a *= .5; } return s; };
const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// exact distance from every cell to the nearest marked cell
function edt(mark) {
  const INF = 1e9, g = new Float32Array(N), m = Math.max(NX, NY), v = new Int32Array(m), z = new Float32Array(m + 1), f = new Float32Array(m), out = new Float32Array(N);
  const pass = n => { let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 1; q < n; q++) { let s; do { const p = v[k]; s = (f[q] + q * q - f[p] - p * p) / (2 * q - 2 * p); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; } };
  for (let x = 0; x < NX; x++) { for (let y = 0; y < NY; y++) f[y] = mark(y * NX + x) ? 0 : 1e6; pass(NY); let k = 0; for (let q = 0; q < NY; q++) { while (z[k + 1] < q) k++; const d = q - v[k]; g[q * NX + x] = Math.min(1e6, d * d + f[v[k]]); } }
  for (let y = 0; y < NY; y++) { const o = y * NX; for (let x = 0; x < NX; x++) f[x] = g[o + x]; pass(NX); let k = 0; for (let q = 0; q < NX; q++) { while (z[k + 1] < q) k++; const d = q - v[k]; out[o + q] = Math.sqrt(d * d + f[v[k]]); } }
  return out;
}

const st = 4, fx = NX / st + 2, fy = NY / st + 2;
const grid = fn => { const g = new Float32Array(fx * fy); for (let j = 0; j < fy; j++) for (let i = 0; i < fx; i++) g[j * fx + i] = fn(i * st, j * st); return g; };
const look = (g, x, y) => { const a = x / st, b = y / st, i = a | 0, j = b | 0, u = a - i, v = b - j, q = j * fx + i; return (g[q] * (1 - u) + g[q + 1] * u) * (1 - v) + (g[q + fx] * (1 - u) + g[q + fx + 1] * u) * v; };

const K = 1 / 92, tum = grid((x, y) => { const a = x * K, b = y * K; return gbm(a + .75 * gbm(a * .8 + 31, b * .8, 2) + 3.2, b + .75 * gbm(a * .8, b * .8 + 57, 2) + 8.4, 3); });
// the outline of the tissue on the glass: positive inside
const body = grid((x, y) => { const u = (x - NX / 2) / (NX * .42), v = (y - NY / 2) / (NY * .42), a = Math.atan2(v, u); return 1 - Math.hypot(u, v) * (1 + .85 * (fbm(Math.cos(a) * 1.7 + 9, Math.sin(a) * 1.7 + 4, 3) - .36)) + .09 * (fbm(x / 34, y / 34, 3) - .44); });
{ const s = []; for (let i = 0; i < tum.length; i++) if (body[i] > 0) s.push(tum[i]); s.sort((a, b) => a - b); const lv = s[Math.floor(s.length * .47)]; for (let i = 0; i < tum.length; i++) tum[i] -= lv; }

const IN = 16, type = new Uint8Array(N); // 0 glass, 1 cancer, 2 immune, 3 spindle, 4 bed, 5 fat, 6 duct; +16 inside a tumour nest
const isT = new Uint8Array(N);
for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const q = y * NX + x, b = look(body, x, y); if (b <= 0) continue; const t = look(tum, x, y) + .02 * (vn(x / 7, y / 7) - .5) - .09 * ss(.05, 0, b); type[q] = 4; if (t > 0) { isT[q] = 1; type[q] = 1 | IN; } }
const out = edt(q => isT[q]), inn = edt(q => !isT[q]), rim = edt(q => !type[q]); // out: from the bed to a nest. inn: from inside a nest to its edge

// ducts: at most one to a 64 cell tile, and always whole
const TX = NX / 64, TY = NY / 64, duct = new Float32Array(TX * TY * 4), r = rng(45);
for (let j = 0; j < TY; j++) for (let i = 0; i < TX; i++) for (let n = 0; n < 40; n++) { const a = 3.4 + r() * 5.2, b = a * (.55 + r() * .4), x = i * 64 + 12 + r() * 40, y = j * 64 + 12 + r() * 40, q = (y | 0) * NX + (x | 0); if (out[q] > a + 3 && rim[q] > a + 4 && r() < .5) { duct.set([x, y, a, b], (j * TX + i) * 4); break; } }
const lumen = new Uint8Array(N), ductAng = (i, j) => h1(i + 700, j + 300) * Math.PI;
for (let j = 0; j < TY; j++) for (let i = 0; i < TX; i++) { const o = (j * TX + i) * 4, a = duct[o + 2], b = duct[o + 3]; if (!a) continue; const X = duct[o], Y = duct[o + 1], t = ductAng(i, j), c = Math.cos(t), s = Math.sin(t); for (let y = (Y - a - 2) | 0; y < Y + a + 3; y++) for (let x = (X - a - 2) | 0; x < X + a + 3; x++) { const dx = x + .5 - X, dy = y + .5 - Y; if (((dx * c + dy * s) / (a + 1.1)) ** 2 + ((dy * c - dx * s) / (b + 1.1)) ** 2 < 1) { const q = y * NX + x; type[q] = 6; if (((dx * c + dy * s) / (a - 1.5)) ** 2 + ((dy * c - dx * s) / (b - 1.5)) ** 2 < 1) lumen[q] = 1; } } }

// fat: cells 3.6 times wider, kept or dropped whole
const FS = 3.6, fatSite = (i, j) => { const h = hash(i + 5000, j + 9000); return [(i + .25 + .5 * (j & 1) + ((h & 1023) / 1023 - .5) * .5) * FS, (j + .5 + ((h >>> 10 & 1023) / 1023 - .5) * .5) * FS]; };
const fatGrid = new Uint8Array(440 * 260), fg = (i, j) => i >= 0 && j >= 0 && i < 440 && j < 260 && fatGrid[j * 440 + i];
for (let j = 0; j < NY / FS; j++) for (let i = 0; i < NX / FS; i++) { const [x, y] = fatSite(i, j), q = (y | 0) * NX + (x | 0); if (x < 3 || y < 3 || x > NX - 3 || y > NY - 3 || out[q] < 5.2 || rim[q] < 4) continue; if (fbm(x / 62 + 80, y / 62 + 5, 3) < .515) continue; let ok = 1; for (let a = -3; a < 4; a++) for (let b = -3; b < 4; b++) if (type[q + a * NX + b] === 6) ok = 0; if (ok) fatGrid[j * 440 + i] = 1; }
for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const q = y * NX + x; if (type[q] !== 4) continue; const px = (x + .5) / FS, py = (y + .5) / FS, j0 = Math.floor(py); let m = 1e9, k = 0; for (let v = -1; v < 2; v++) { const i0 = Math.floor(px + .25 - .5 * ((j0 + v) & 1)); for (let u = -1; u < 2; u++) { const s = fatSite(i0 + u, j0 + v), d = (s[0] / FS - px) ** 2 + (s[1] / FS - py) ** 2; if (d < m) { m = d; k = fg(i0 + u, j0 + v); } } } if (k) type[q] = 5; }

// immune cells. Across the tissue they behave three ways: they get inside, they stop at the edge, or they are kept away
for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const q = y * NX + x, t = type[q]; if (!t || t > 5 && t < IN) continue; const a = h1(x + 11, y + 77), z = x / NX + .22 * (vn(x / 120 + 3, y / 120) - .5), z0 = 1 - ss(.33, .4, z), z2 = ss(.6, .67, z), z1 = 1 - z0 - z2, cl = ss(.42, .66, fbm(x / 16, y / 16 + 40, 2));
  let p; if (t & IN) p = z0 * (.05 + .3 * cl) + z1 * (.006 + .34 * ss(2.4, 0, inn[q])) + z2 * .003; else { const d = out[q]; p = z0 * (.05 + .1 * cl) + z1 * (.62 * ss(4.6, .6, d) + .015) + z2 * (.42 * ss(5, 7.5, d) * ss(15, 9, d) * (.3 + cl)) + .7 * ss(.7, .76, fbm(x / 26 + 60, y / 26, 2)); if (t === 5) p = 0; }
  if (a < p) type[q] = 2 | t & IN; else if (t === 4 && a > .87) type[q] = 3; }
const near = edt(q => (type[q] & 15) === 2);

// pack for the graphics card: kind, tint, distance to an immune cell, when the predicted edge arrives
const cells = new Uint8Array(N * 4), far = new Uint8Array(N * 4); let total = 0, cancer = 0, immune = 0, close = 0; const inside = [0, 0, 0];
for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const q = y * NX + x, o = q * 4, t = type[q], k = t & 15, T = t & IN, d = near[q]; if (!t) continue;
  const tint = T ? .07 + .2 * ss(1, 13, inn[q]) + .07 * h1(x + 3, y) : 0, late = T ? 0 : Math.min(255, 1 + out[q] * (.55 + 2.1 * vn(x / 46 + 7, y / 46)) * 7);
  cells[o] = t; cells[o + 1] = tint * 255 | 0; cells[o + 2] = Math.min(255, d * 10); cells[o + 3] = k === 6 ? 255 : late;
  if (lumen[q]) { far[o + 3] = 10; continue; }
  const reach = Math.exp(-Math.max(0, d - 1) / 5);
  far[o] = 255 * (k === 1 || T ? .4 + tint * .5 : k === 2 ? .55 : k === 6 ? .42 : k === 5 ? .02 : .1); far[o + 1] = 255 * (k === 2 ? 1 : T ? .2 + tint * 1.15 : k === 6 ? .42 : k === 5 ? .04 : .11); far[o + 2] = 255 * (k === 2 ? 1 : T ? .06 + .62 * reach : k === 6 ? .2 : .05); far[o + 3] = k === 5 ? 60 : T ? 200 : 255;
  if (k === 1) { cancer++; total++; if (d <= 2.5) close++; } else if (k === 2) { immune++; total++; const s = T ? inn[q] : -out[q]; inside[s > 1.5 ? 0 : s > -4 ? 1 : 2]++; } else if (k === 3 || k === 6) total++; else if (k === 5) total += .077; }

// three good places to look: about half tumour, with one pattern plainly in charge
const place = (want, w, h, x0, x1) => { let best = -1, P = null; const R = rng(want + 9); for (let n = 0; n < 1500; n++) { const cx = (x0 + R() * (x1 - x0)) * NX | 0, cy = (.2 + R() * .6) * NY | 0, c = [0, 0, 0]; let t = 0, m = 0, b = 0, dv = 0, ft = 0; for (let y = cy - h / 2; y < cy + h / 2; y += 2) for (let x = cx - w / 2; x < cx + w / 2; x += 2) { const q = (y | 0) * NX + (x | 0), k = type[q]; m++; if (!k) b++; if (k & IN) t++; if (k === 6) dv++; if (k === 5) ft++; if ((k & 15) === 2) { const s = k & IN ? inn[q] : -out[q]; c[s > 1.5 ? 0 : s > -4 ? 1 : 2]++; } } const s = c[0] + c[1] + c[2]; if (b || s < 40) continue; const v = c[want] / s - Math.abs(t / m - .48) * 1.6 + Math.min(.12, dv / m * 5) - Math.max(0, ft / m - .06) * 3; if (v > best) { best = v; P = [cx, cy]; } } return P; };
const places = [place(0, 86, 44, .12, .4), place(1, 86, 44, .36, .66), place(2, 86, 44, .62, .9)];
const sd = new Float32Array(N); for (let q = 0; q < N; q++) sd[q] = isT[q] ? inn[q] : -out[q];
const smooth = new Float32Array(N); { const a = sd.slice(), b = new Float32Array(N); for (let q = 0; q < N; q++) a[q] = Math.max(-24, Math.min(24, sd[q] > 0 ? sd[q] - .5 : sd[q] + .5)); const pass = (s, d, st) => { for (let q = 2 * st; q < N - 2 * st; q++) d[q] = (s[q - 2 * st] + 4 * s[q - st] + 6 * s[q] + 4 * s[q + st] + s[q + 2 * st]) / 16; }; smooth.fill(-24); b.fill(-24); pass(a, b, 1); pass(b, smooth, NX); }
postMessage({ NX, NY, cells, far, duct, TX, TY, sd, near, smooth, places, stats: { total: Math.round(total), cancer, immune, close: close / cancer, inside: inside.map(v => v / immune) } }, [cells.buffer, far.buffer, duct.buffer, sd.buffer, near.buffer, smooth.buffer]);
