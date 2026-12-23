// A slice of pancreatic tumor, drawn from rules: glands in many sizes, each a ring of tall cells round an opening, every
// cell with its nucleus; between them fibers that flow round the glands like water round stones; small nuclei along the flow.
import { rnd, ramp, mix, clamp } from './kit.js';
const TAU = Math.PI * 2, css = (c, a = 1) => `rgba(${c.map(v => clamp(v, 0, 255) | 0).join()},${a})`, tint = (c, k) => c.map(v => v * k), lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const DARK = [46, 8, 18], BLUSH = [250, 158, 138], CREAM = [255, 226, 160];
export function tissue(W, H, { seed = 5, count = 26, big = 1, edge = true, dense = [.6, .48], fat = 1, pen = 1 } = {}) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), R = rnd(seed), s = H / 620 * big;
  const N = []; for (let i = 0; i < 7; i++) N.push([R() * 5 + 1.2, R() * 5 + 1, R() * 6.3, R() * 6.3]); const noise = (x, y) => N.reduce((a, [p, q, u, v], i) => a + Math.sin(x / W * p * 3.1 + u + Math.sin(y / H * q * 2 + v)) * Math.cos(y / H * q * 2.3 + v) / (1 + i * .3), 0) / 3;
  // the outline of the slice
  const E = Array.from({ length: 12 }, () => [R() * 6.3, R()]), rim = a => { let r = 1; E.forEach(([p, q], k) => r += Math.sin(a * (k + 2) + p) * (.085 / (k * .7 + 1)) * (.5 + q)); return Math.min(r, 1.05); }, inside = (x, y, m = 1) => { if (!edge) return true; const dx = (x - W / 2) / (W * .485), dy = (y - H / 2) / (H * .47), a = Math.atan2(dy, dx), sq = Math.pow(Math.pow(Math.abs(dx), 2.7) + Math.pow(Math.abs(dy), 2.7), 1 / 2.7); return sq < rim(a) * .93 * m; };
  // glands, largest first. Each outline is a soft uneven ring, measured once, so the cells can stand square to it
  const M = 160, G = []; let miss = 0; for (let k = 0; k < count; miss++) {
    if (miss > 260) { k++; miss = 0; continue; }
    const f = k / count, r = s * (f < .14 ? 92 + 26 * R() : f < .45 ? 56 + 20 * R() : 27 + 17 * R()), x = R() * W, y = edge ? mix(r * .8, H - r * .8, R()) : R() * H, long = 1 + (f < .14 ? .55 : .8) * R(), rot = (R() - .5) * 2.2, reach = r * Math.sqrt(long);
    if (!inside(x, y, 1 - r / H * 1.3) || G.some(q => Math.hypot(q.x - x, q.y - y) < (q.reach + reach) * .98 + 14 * s)) continue;
    const big = f < .14, mid = f < .45, P = Array.from({ length: 5 }, () => R() * TAU), amp = big ? .15 : mid ? .12 : .07, form = a => 1 + amp * Math.sin(a * 2 + P[0]) + amp * .8 * Math.sin(a * 3 + P[1]) + amp * .34 * Math.sin(a * 5 + P[2]), c = Math.cos(rot), d = Math.sin(rot);
    const out = Array.from({ length: M }, (_, i) => { const a = i / M * TAU, q = r * form(a), u = Math.cos(a) * q * Math.sqrt(long), v = Math.sin(a) * q / Math.sqrt(long); return [x + u * c - v * d, y + u * d + v * c]; });
    if (edge && out.some((p, i) => i % 5 === 0 && !inside(p[0], p[1], .955))) continue;
    const nor = out.map((_, i) => { const a = out[(i + M - 2) % M], b = out[(i + 2) % M], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), len = out.reduce((a, p, i) => a + Math.hypot(p[0] - out[(i + 1) % M][0], p[1] - out[(i + 1) % M][1]), 0);
    const tall = s * fat * (big ? 27 : mid ? 23 : 15), fold = (big ? .5 : mid ? .34 : .12) / (fat * fat), deep = i => { const a = i / M * TAU; return tall * (1 + fold * Math.sin(a * (big ? 6 : 4) + P[3]) + fold * .5 * Math.sin(a * (big ? 11 : 7) + P[4])); };
    G.push({ x, y, r, reach, out, nor, len, tall, deep }); k++; miss = 0;
  }
  const at = (q, t, dep) => { const i = ((t * M) % M + M) % M, a = Math.floor(i), f = i - a, b = (a + 1) % M; return [0, 1].map(k => mix(q.out[a][k], q.out[b][k], f) + mix(q.nor[a][k], q.nor[b][k], f) * dep); };
  const flow = (x, y) => { let a = noise(x, y) * 1.5 + .12, vx = Math.cos(a), vy = Math.sin(a); G.forEach(q => { const dx = x - q.x, dy = y - q.y, d = Math.hypot(dx, dy), k = Math.exp(-Math.max(0, d - q.r * 1.05) / (q.r * .42 + 9 * s)) * 2.6 * Math.min(1, d / q.r); if (k < .02) return; let tx = -dy / d, ty = dx / d; if (tx * vx + ty * vy < 0) { tx = -tx; ty = -ty; } vx += tx * k; vy += ty * k; }); return Math.atan2(vy, vx); };
  const thick = (x, y) => clamp(1.25 - Math.hypot((x / W - dense[0]) * 2.6, (y / H - dense[1]) * 1.5)) ** 1.3;
  // ground, then thousands of fibers
  const shape = new Path2D(); if (edge) { for (let i = 0; i <= 360; i++) { const a = i / 360 * TAU; let lo = 0, hi = 1.6; for (let k = 0; k < 12; k++) { const m = (lo + hi) / 2; inside(W / 2 + Math.cos(a) * m * W * .5, H / 2 + Math.sin(a) * m * H * .5) ? lo = m : hi = m; } shape.lineTo(W / 2 + Math.cos(a) * lo * W * .5, H / 2 + Math.sin(a) * lo * H * .5); } shape.closePath(); } else shape.rect(0, 0, W, H);
  g.save(); g.fillStyle = css([168, 14, 28]); g.fill(shape); g.lineCap = 'round'; const n = Math.round(W * H / (44 * s * s * pen) * .52);
  g.clip(shape);
  for (let i = 0; i < n; i++) { let x = R() * W, y = R() * H; if (!inside(x, y, 1.02)) continue; const L = (22 + 46 * R()) * s * Math.sqrt(pen), m = 7, b = thick(x, y), v = R(), c = v < .2 ? lerp(BLUSH, [255, 196, 176], R()) : v < .52 ? lerp([238, 84, 62], [246, 120, 96], R()) : v < .8 ? [214, 34, 38] : ramp(.3 + .4 * R()); g.strokeStyle = css(lerp(c, v < .5 ? [150, 8, 26] : [66, 6, 18], b * (.55 + .4 * R()))); g.lineWidth = (1.5 + 2.6 * R() * R()) * s * pen; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < m; k++) { const a = flow(x, y); x += Math.cos(a) * L / m; y += Math.sin(a) * L / m; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < n * .1 / pen; i++) { const x = R() * W, y = R() * H; if (!inside(x, y, .98)) continue; g.fillStyle = css(DARK); g.beginPath(); g.ellipse(x, y, (5 + 4 * R()) * s * Math.sqrt(pen), (1.7 + .9 * R()) * s * pen, flow(x, y), 0, TAU); g.fill(); }
  // glands: a dark bed, tall cells, their nuclei, then the opening
  G.forEach(q => {
    const m = Math.max(12, Math.round(q.len / (12.5 * s * fat))), ring = dep => { const P = new Path2D(); for (let i = 0; i <= M; i++) P.lineTo(...at(q, i / M, typeof dep === 'function' ? dep(i % M) : dep)); P.closePath(); return P; };
    g.lineJoin = 'round'; g.strokeStyle = css([112, 8, 22]); g.lineWidth = 9 * s; g.stroke(ring(-3 * s)); g.strokeStyle = css(BLUSH); g.lineWidth = 2 * s; g.stroke(ring(-8 * s)); g.fillStyle = css(DARK); g.fill(ring(-1.5 * s));
    q.open = ring(q.deep);
    for (let i = 0; i < m; i++) {
      const t0 = (i + .05) / m, t1 = (i + .95) / m, tm = (t0 + t1) / 2, dp = q.deep(tm * M), A = at(q, t0, 0), B = at(q, t1, 0), C = at(q, t1, dp), D = at(q, t0, dp), nx = C[0] + D[0] - A[0] - B[0], ny = C[1] + D[1] - A[1] - B[1], nl = Math.hypot(nx, ny) || 1, lit = .5 + .5 * (nx * .5 + ny * .86) / nl, t = .5 + .34 * lit + (R() - .5) * .14, X = at(q, tm, dp + 3.5 * s), grd = g.createLinearGradient((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (C[0] + D[0]) / 2, (C[1] + D[1]) / 2);
      [ramp(1 - t + .24), ramp(1 - t), lerp(ramp(1 - t - .2), CREAM, .4)].forEach((c, k) => grd.addColorStop([0, .5, 1][k], css(c))); g.fillStyle = grd; g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.lineTo(...C); g.quadraticCurveTo(...X, ...D); g.closePath(); g.fill();
      const P = at(q, tm, dp * (.3 + .1 * R())); g.fillStyle = css(R() < .3 ? [92, 8, 20] : DARK); g.beginPath(); g.ellipse(P[0], P[1], Math.min(7 * s * fat, q.tall * .27), 4 * s * fat, Math.atan2(ny, nx), 0, TAU); g.fill();
    }
    if (edge) { g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(q.open); g.restore(); } else { g.fillStyle = css(CREAM); g.fill(q.open); g.save(); g.clip(q.open); g.strokeStyle = css([252, 196, 110]); g.lineWidth = 8 * s; g.stroke(q.open); g.restore(); }
  });
  g.restore(); return { cv, G, at, shape, s };
}
