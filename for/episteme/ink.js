// The red line. Every form is a tube with a changing width: an outline, and rings that follow the form, longer on the
// side away from the light. That is how an engraver gives a drawing volume without shading.
export const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const LIGHT = [-.56, -.83];
export function spline(P, n = 14) {
  const o = [], K = P[0].length; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n, q = []; for (let k = 0; k < K; k++) q.push(.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)); o.push(q); } }
  o.push(P[P.length - 1].slice()); return o;
}
// a stroke that swells and thins like a pen, added to a path
export function stroke(path, pts, w, a = .25, b = .25) {
  const n = pts.length; if (n < 2) return; const L = [], R = [];
  for (let i = 0; i < n; i++) { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, t = i / (n - 1), k = w / 2 * Math.min(1, a ? Math.pow(t / a, .6) + .12 : 1, b ? Math.pow((1 - t) / b, .6) + .12 : 1); L.push([pts[i][0] - dy / l * k, pts[i][1] + dx / l * k]); R.push([pts[i][0] + dy / l * k, pts[i][1] - dx / l * k]); }
  path.moveTo(L[0][0], L[0][1]); for (let i = 1; i < n; i++) path.lineTo(L[i][0], L[i][1]); for (let i = n - 1; i >= 0; i--) path.lineTo(R[i][0], R[i][1]); path.closePath();
}
/* tube(g, [[x, y, r], ...], {
     w      line weight            ring   distance between rings (0 = none)     bend   how far a ring bows along the tube, -1 to 1
     reach  [light side, dark side] how far rings come in from each edge       long   [[v, from, to], ...] lines along the form
     cut0, cut1   an open end      closed0, closed1   a rounded end           waist   pinch rings, for bowel   skip   (t) => true to leave rings out }) */
export function tube(g, ctrl, o = {}) {
  const { w = .09, ring = 0, bend = .34, reach = [.2, .62], long = [], seed = 1, waist = 0, clear = true, edge = 1.25 } = o, P = spline(ctrl, o.n || 16), n = P.length, A = [], B = [], T = [], D = [0];
  for (let i = 0; i < n; i++) { const p = P[Math.max(0, i - 1)], q = P[Math.min(n - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; T.push([dx / l, dy / l]); if (i) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); }
  const rad = i => Math.max(0, P[i][2]) * (waist ? 1 - waist * Math.pow(Math.abs(Math.cos(D[i] / o.haustra * Math.PI)), 6) : 1), at = (i, v, b = 0) => { const r = rad(i), t = T[i]; return [P[i][0] - t[1] * r * v + t[0] * r * b, P[i][1] + t[0] * r * v + t[1] * r * b]; };
  for (let i = 0; i < n; i++) { A.push(at(i, -1)); B.push(at(i, 1)); }
  const cap = (i, s) => { const c = []; for (let k = 0; k <= 12; k++) { const a = -Math.PI / 2 + k / 12 * Math.PI; c.push(at(i, Math.sin(a), Math.cos(a) * s * (o.round ?? .9))); } return c; };
  const c0 = o.closed0 ? cap(0, -1) : [], c1 = o.closed1 ? cap(n - 1, 1) : [], body = new Path2D(); [...A, ...c1, ...B.slice().reverse(), ...c0.slice().reverse()].forEach((p, i) => i ? body.lineTo(p[0], p[1]) : body.moveTo(p[0], p[1])); body.closePath();
  if (clear) { g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(body); g.restore(); }
  const S = new Path2D(); stroke(S, A, w * edge, o.fade0 ?? 0, o.fade1 ?? 0); stroke(S, B, w * edge * 1.15, o.fade0 ?? 0, o.fade1 ?? 0); if (c0.length) stroke(S, c0, w * edge, 0, 0); if (c1.length) stroke(S, c1, w * edge, 0, 0);
  if (ring) { let k = 0; for (let d = ring * .6; d < D[n - 1] - ring * .3; d += ring * (.82 + .36 * hash(seed + k)), k++) {
    let i = 0; while (D[i] < d) i++; const t = i / (n - 1); if (o.skip?.(t, i)) continue; const N = [-T[i][1], T[i][0]], lb = N[0] * LIGHT[0] + N[1] * LIGHT[1], j = hash(seed * 3.1 + k), bb = typeof bend === 'function' ? bend(t) : bend;     // lb > 0: side B faces the light
    [[-1, lb > 0 ? reach[1] : reach[0]], [1, lb > 0 ? reach[0] : reach[1]]].forEach(([s, q]) => { const len = q * (.55 + .6 * (s < 0 ? j : hash(seed * 7.7 + k))) * 2 * (.45 + .55 * Math.abs(lb) + .1), pts = []; if (len < .07) return; for (let m = 0; m <= 10; m++) { const v = s * (1 - len * m / 10); pts.push(at(i, v, bb * Math.sqrt(Math.max(0, 1 - v * v)))); } stroke(S, pts, w * .82, 0, .85); });
  } }
  long.forEach(([v, a, b, wob = .04], q) => { const pts = [], i0 = Math.round(a * (n - 1)), i1 = Math.round(b * (n - 1)); for (let i = i0; i <= i1; i++) pts.push(at(i, v + wob * Math.sin(i * .21 + q * 2.4 + seed) + wob * .5 * Math.sin(i * .47 + q))); stroke(S, pts, w * .82, .3, .3); });
  [[o.cut0, 0, -1], [o.cut1, n - 1, 1]].forEach(([on, i, s]) => { if (!on) return; const E = (f, folds = 0) => { const c = []; for (let k = 0; k <= 64; k++) { const a = k / 64 * Math.PI * 2, q = f * (1 - folds * (.5 + .5 * Math.sin(a * 9 + seed)) - folds * .4 * hash(k % 64 + seed)); c.push(at(i, Math.sin(a) * q, Math.cos(a) * q * .42 * s)); } return c; };
    g.save(); g.globalCompositeOperation = 'destination-out'; const e = new Path2D(); E(1).forEach((p, k) => k ? e.lineTo(p[0], p[1]) : e.moveTo(p[0], p[1])); g.fill(e); g.restore(); stroke(S, E(1), w * edge, 0, 0); stroke(S, E(.84), w * .8, 0, 0); if (on !== 'plain') { stroke(S, E(.7, .3), w * .8, 0, 0); stroke(S, E(.42, .5), w * .7, 0, 0); } });
  g.fill(S); return { P, T, at, n };
}
