// One camera, one route. s is scroll in screen heights. The page and Blender both read this file, so photograph and drawing always line up.
(function (g) {
  const D = Math.PI / 180, F = ['x', 'y', 'z', 'az', 'el', 'h', 'fov', 'sx', 'sy', 'w', 'ph'], LOG = { h: 1, fov: 1, w: 1 };
  // x y z: what it looks at. az el: where it stands round that point. h: metres of view, top to bottom. w: metres that must fit across. sx sy: optical shift. ph: 1 photograph, 0 drawing
  const K = [
    { s: 0, x: 31, y: 0, z: 2.1, az: 20, el: 0, h: 44, fov: 26.9, sx: 0, sy: .3, w: 70, ph: 1, m: { x: 44, h: 40, sy: .3, w: 18 } },
    { s: .4, x: 32, y: 0, z: 2.6, az: 21, el: -.2, h: 41.5, fov: 27.4, sx: 0, sy: .29, w: 66, ph: 1, m: { x: 44, h: 37, sy: .285, w: 17 } },
    { s: 1.05, x: 40, y: 0, z: 10, az: 31, el: -9, h: 17, fov: 40, sx: 0, sy: .06, w: 27, ph: 1, m: { x: 42, h: 22, sy: .03, w: 10 } },
    { s: 1.6, x: 42.2, y: 2, z: 14, az: 14, el: -3, h: 7.4, fov: 52, sx: 0, sy: 0, w: 11.8, ph: 1, m: { h: 9, w: 4 } },
    { s: 2, x: 42.4, y: 4.6, z: 14.3, az: 4, el: 0, h: 4.3, fov: 60, sx: 0, sy: 0, w: 6.8, ph: 1, m: { h: 5, w: 2.4 } },
    { s: 2.35, x: 42.3, y: 5.4, z: 14.9, az: -8, el: -17, h: 4.7, fov: 66, sx: 0, sy: 0, w: 6, ph: 0, m: { x: 43.2, h: 5.4, w: 2.8 } },
    // tilt up: flat on your back, looking at the ceiling
    { s: 2.86, x: 42, y: 4, z: 15.45, az: 0, el: -90, h: 7.9, fov: 122, sx: 0, sy: 0, w: 12.3, ph: 0, m: { az: 90, h: 12.6, fov: 141.6, w: 7.3, sy: -.05 } },
    { s: 3.55, x: 42, y: 4, z: 15.45, az: 0, el: -90, h: 8.1, fov: 122, sx: 0, sy: 0, w: 12.7, ph: 0, m: { az: 90, h: 13, fov: 142.4, w: 7.5, sy: -.05 } },
    // sink through the floors until the ceiling is a sheet of paper
    { s: 4.35, x: 30, y: 8.5, z: 15.45, az: 0, el: -90, h: 40, fov: 3, sx: 0, sy: .1, w: 70, ph: 0, m: { az: 90, x: 56, h: 40, w: 19.5, sy: .03 } },
    { s: 5.25, x: 30, y: 8.5, z: 15.45, az: 0, el: -90, h: 39.5, fov: 3, sx: 0, sy: .1, w: 69, ph: 0, m: { az: 90, x: 12, h: 40, w: 19.5, sy: .03 } },
    // four ceilings, one above the other, seen from below
    { s: 6, x: 30, y: 8.5, z: 1.4, az: 0, el: -25, h: 58, fov: 6, sx: -.155, sy: .02, w: 91, ph: 0, m: { x: 24, w: 40, sx: 0, sy: -.035 } },
    { s: 6.85, x: 30, y: 8.5, z: 1.4, az: -7, el: -22, h: 57, fov: 6, sx: -.155, sy: .02, w: 89.5, ph: 0, m: { x: 27, w: 40, sx: 0, sy: -.035 } },
    // one light, taken apart over the sentence
    { s: 7.55, x: 42, y: 4.05, z: 15.6, az: 26, el: 15, h: 2.9, fov: 8, sx: 0, sy: 0, w: 4.2, ph: 0, m: { w: 1.9, h: 3 } },
    { s: 8.55, x: 42, y: 4.05, z: 15.6, az: 38, el: 13, h: 2.9, fov: 8, sx: 0, sy: 0, w: 4.2, ph: 0, m: { w: 1.9, h: 3 } },
    // duct: from straight above, travelling along the run
    { s: 9.12, x: 24, y: 10.4, z: 15.7, az: 0, el: 89, h: 23, fov: 42, sx: 0, sy: 0, w: 37, ph: 0, m: { az: -90, y: 9.2, x: 10, w: 18 } },
    { s: 9.78, x: 36, y: 10.4, z: 15.7, az: 0, el: 89, h: 23, fov: 42, sx: 0, sy: 0, w: 37, ph: 0, m: { az: -90, y: 9.2, x: 30, w: 18 } },
    // pipe: from the front, climbing the riser
    { s: 10.2, x: 24.4, y: 13.6, z: 4.8, az: 0, el: 0, h: 18, fov: 30, sx: -.2, sy: 0, w: 29, ph: 0, m: { w: 13, sx: -.12 } },
    { s: 10.8, x: 24.4, y: 13.6, z: 12, az: 0, el: 0, h: 17, fov: 30, sx: -.2, sy: 0, w: 27, ph: 0, m: { w: 13, sx: -.12 } },
    // heads: from below, all four floors at once
    { s: 11.25, x: 29.6, y: 8.5, z: 3.1, az: 0, el: -89, h: 15, fov: 74, sx: 0, sy: 0, w: 24, ph: 0, m: { w: 11 } },
    { s: 11.85, x: 31, y: 8.5, z: 3.1, az: 0, el: -89, h: 13.6, fov: 70, sx: 0, sy: 0, w: 22, ph: 0, m: { w: 10 } },
    // one storey, cut open
    { s: 12.55, x: 18, y: 7.9, z: 5.85, az: 0, el: 0, h: 8.2, fov: 24, sx: 0, sy: -.165, w: 13, ph: 0, m: { w: 10.8, sy: -.27 } },
    { s: 13.45, x: 18, y: 7.9, z: 5.85, az: 0, el: 0, h: 8, fov: 24, sx: 0, sy: -.165, w: 12.7, ph: 0, m: { w: 10.6, sy: -.27 } },
    // the whole building, cut open, standing on its price
    { s: 14.3, x: 30, y: 3.4, z: 8.4, az: 0, el: 0, h: 43, fov: 5, sx: 0, sy: -.1, w: 66, ph: 0, m: { w: 64, sy: -.1 } },
    { s: 15.45, x: 30, y: 3.4, z: 8.4, az: 0, el: 0, h: 42.6, fov: 5, sx: 0, sy: -.1, w: 65.4, ph: 0, m: { w: 64, sy: -.1 } },
    // round the end, in through the glass and down the corridor
    { s: 16, x: 58, y: 9.36, z: 11, az: 66, el: 2, h: 15, fov: 22, sx: 0, sy: 0, w: 24, ph: 0, m: { w: 12 } },
    { s: 16.45, x: 46.3, y: 9.34, z: 13.86, az: 90, el: 0, h: 3.3, fov: 58, sx: 0, sy: 0, w: 2.6, ph: 0 },
    { s: 17.2, x: 45, y: 9.34, z: 13.86, az: 90, el: 0, h: 3.2, fov: 58, sx: 0, sy: 0, w: 2.5, ph: 0 },
    // back out of the front, and the customers' rooms are open to look into
    { s: 17.85, x: 19.4, y: 7.9, z: 9.85, az: 0, el: 0, h: 13, fov: 26, sx: 0, sy: 0, w: 20.8, ph: 0, m: { x: 42, z: 9.6, w: 8.9 } },
    { s: 18.38, x: 19.5, y: 7.9, z: 9.82, az: 0, el: 0, h: 12.85, fov: 26, sx: 0, sy: 0, w: 20.5, ph: 0, m: { x: 42, z: 9.55, w: 8.75 } },
    { s: 18.9, x: 19.6, y: 7.9, z: 9.8, az: 0, el: 0, h: 12.7, fov: 26, sx: 0, sy: 0, w: 20.2, ph: 0, m: { x: 42, z: 9.5, w: 8.6 } },
    // a long way back
    { s: 19.6, x: 30, y: 0, z: 0, az: 0, el: 0, h: 190, fov: 4, sx: -.24, sy: .29, w: 304, ph: 0, m: { w: 150, sx: 0, sy: .3 } },
    { s: 20.5, x: 30, y: 0, z: 0, az: 0, el: 0, h: 180, fov: 4, sx: -.24, sy: .29, w: 288, ph: 0, m: { w: 142, sx: 0, sy: .3 } },
    { s: 21.12, x: 7.15, y: 7, z: 2.3, az: 345, el: 1, h: 6.35, fov: 59, sx: -.04, sy: .02, w: 10.2, ph: 0, m: { w: 4.7 } },
    { s: 21.35, x: 7, y: 5, z: 2.5, az: 336, el: 0, h: 7, fov: 56, sx: -.04, sy: .02, w: 11.4, ph: 0, m: { w: 5 } },
    // the last shot, in photographs again
    { s: 21.85, x: 5, y: 0, z: 5.4, az: 330, el: -9, h: 11, fov: 48, sx: 0, sy: 0, w: 17, ph: 1, m: { h: 15 } },
    { s: 22.5, x: 16, y: 0, z: 7.4, az: 318, el: 3, h: 26, fov: 40, sx: 0, sy: .06, w: 42, ph: 1, m: { x: 12, h: 30 } },
    { s: 23.4, x: 33, y: 2, z: 7, az: 332, el: 7.5, h: 53, fov: 34, sx: 0, sy: .235, w: 85, ph: 1, m: { x: 18, h: 46, sy: .2 } },
    { s: 24.4, x: 34, y: 2, z: 7, az: 333, el: 8.5, h: 58, fov: 34, sx: 0, sy: .24, w: 93, ph: 1, m: { x: 19, h: 48, sy: .21 } }
  ];
  // the opening crane, played once on arrival. u 0 to 1
  const I = [{ s: 0, x: 22, y: 0, z: 3.4, az: -6, el: 1.2, h: 33, fov: 30, sx: 0, sy: .27, w: 52, ph: 1, m: { x: 30, h: 34, sy: .3 } }, { ...K[0], s: 1 }];
  const flat = (k, p) => F.map(f => { const v = p && k.m && k.m[f] !== undefined ? k.m[f] : k[f]; return LOG[f] ? Math.log(v) : v; });
  function track(list, p) {   // smooth through every key, never overshooting
    const S = list.map(k => k.s), V = list.map(k => flat(k, p)), n = S.length, T = V.map(() => F.map(() => 0));
    for (let j = 0; j < F.length; j++) { const d = []; for (let i = 0; i < n - 1; i++) d[i] = (V[i + 1][j] - V[i][j]) / (S[i + 1] - S[i]);
      for (let i = 1; i < n - 1; i++) { const a = d[i - 1], b = d[i]; if (a * b <= 0) continue; const h0 = S[i] - S[i - 1], h1 = S[i + 1] - S[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; T[i][j] = (w1 + w2) / (w1 / a + w2 / b); } }
    return s => { let i = 0; while (i < n - 2 && s > S[i + 1]) i++; const h = S[i + 1] - S[i], t = Math.max(0, Math.min(1, (s - S[i]) / h)), t2 = t * t, t3 = t2 * t, o = {};
      F.forEach((f, j) => { const v = (2 * t3 - 3 * t2 + 1) * V[i][j] + (t3 - 2 * t2 + t) * h * T[i][j] + (3 * t2 - 2 * t3) * V[i + 1][j] + (t3 - t2) * h * T[i + 1][j]; o[f] = LOG[f] ? Math.exp(v) : v; }); return o; };
  }
  const tr = [0, 1].map(p => ({ main: track(K, p), intro: track(I, p) })), FA = [1.6, .5], OVER = 1.07;
  // k: route values, A: aspect of the window, p: portrait set. Returns the eye, its axes, and the slopes at the four edges of the picture
  function solve(k, A, p, nudge) {
    let { az, el } = k; if (nudge) { az += nudge[0]; el += nudge[1]; } const a = az * D, e = el * D, sa = Math.sin(a), ca = Math.cos(a), se = Math.sin(e), ce = Math.cos(e), t0 = Math.tan(k.fov * D / 2), dist = k.h / 2 / t0;
    const eye = [k.x + dist * sa * ce, k.y - dist * ca * ce, k.z + dist * se], R = [ca, sa, 0], U = [-sa * se, ca * se, ce], N = [-sa * ce, ca * ce, -se];
    const Fa = FA[p], tp = A > Fa ? t0 * Fa / A : t0, ti = t0 * Math.max(1, k.w / A / k.h), t = Math.exp(Math.log(tp) * k.ph + Math.log(ti) * (1 - k.ph));
    const cy = 2 * k.sy * (k.ph * t0 + (1 - k.ph) * t) + (t0 - tp) * k.ph * (p ? 0 : -.55) + (p ? t0 * k.ph * Math.min(1, k.sy * 4) * Math.min(.9 * (1 - tp / t0), tp / t0 - .789) : 0),   // phones: a shorter window loses parking lot, not sky
      cx = 2 * k.sx * t * A;
    return { eye, R, U, N, tx: t * A, ty: t, cx, cy, dist, t0 };
  }
  // the camera a frame was rendered with: the whole picture plus a margin
  const frameCam = (k, p) => { const c = solve(k, FA[p], p); c.tx *= OVER; c.ty *= OVER; return c; };
  // which moments get a photograph. closer together where the view changes fastest
  const spread = (n, a, b, f) => Array.from({ length: n }, (_, i) => +(a + (b - a) * f(i / (n - 1))).toFixed(4));
  const SEQ = { intro: spread(22, 0, 1, t => t), in: spread(50, 0, 2.14, t => t < .16 ? t / .16 * .19 : .19 + (t - .16) / .84 * .81), out: spread(36, 21.72, 24, t => t < .85 ? t / .85 * .75 : .75 + (t - .85) / .15 * .25) };
  g.CAM = { route: (s, p) => tr[p].main(s), intro: (u, p) => tr[p].intro(u), solve, frameCam, SEQ, FA, OVER };
})(typeof window !== 'undefined' ? window : globalThis);
