// One butterfly wing, painted in code: the outline runs through the ends of the veins, the color follows the veins out
// from the body, and the edge is dark with two rows of pale spots. Units are one wing long; the body is at x = 0, up is minus.
import { rnd, mix, clamp } from './kit.js';
const INK = [44, 9, 14], css = (c, a = 1) => `rgba(${c.map(Math.round).join()},${a})`, STOP = [[0, [146, 6, 14]], [.2, [196, 14, 12]], [.42, [230, 58, 34]], [.62, [244, 116, 58]], [.8, [249, 168, 62]], [1, [252, 208, 112]]];
const hue = t => { t = clamp(t); let i = 0; while (i < STOP.length - 2 && t > STOP[i + 1][0]) i++; const [a, A] = STOP[i], [b, B] = STOP[i + 1], k = clamp((t - a) / (b - a)); return A.map((v, j) => mix(v, B[j], k)); };
// veins: [from, bend, to]. Upper and lower are the long edges of the cell in the middle of the wing
export const BOX = [-.02, -.76, 1.1, 1.72];                                                                              // x, y, width, height
const FORE = { root: [.02, .0], edge: [[.16, -.165], [.36, -.335], [.58, -.485]], back: [[.52, .125], [.26, .07]], upper: [[.03, -.01], [.26, -.2], [.53, -.375]], lower: [[.03, .0], [.24, -.055], [.47, -.13]], end: [.475, -.25],
  veins: [[[.398, -.287], [.62, -.465], [.80, -.612]], [[.49, -.35], [.72, -.51], [.93, -.66]], [[.53, -.375], [.80, -.5], [1.02, -.605]], [[.507, -.33], [.79, -.41], [1.035, -.475]], [[.485, -.26], [.76, -.30], [1.005, -.34]], [[.474, -.185], [.72, -.195], [.96, -.215]], [[.46, -.13], [.68, -.105], [.905, -.095]], [[.33, -.085], [.60, -.02], [.85, .025]], [[.04, .01], [.40, .06], [.775, .135]]] };
const HIND = { root: [.02, .03], edge: [[.2, -.01], [.42, .02], [.6, .07]], back: [[.062, .5], [.03, .26]], upper: [[.03, .04], [.22, .06], [.42, .15]], lower: [[.03, .06], [.13, .22], [.29, .37]], end: [.41, .29],
  veins: [[[.242, .083], [.5, .09], [.735, .155]], [[.42, .15], [.62, .2], [.83, .29]], [[.43, .22], [.63, .31], [.825, .44]], [[.41, .29], [.59, .42], [.76, .585]], [[.36, .34], [.5, .53], [.645, .725]], [[.29, .37], [.4, .6], [.495, .835]], [[.172, .248], [.255, .56], [.31, .875]], [[.04, .07], [.09, .42], [.135, .775]]] };
const at = ([a, b, c], t) => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; };
const smooth = (g, P, shut = true) => { const n = P.length, p = i => shut ? P[(i + n) % n] : P[clamp(i, 0, n - 1)]; g.moveTo(...P[0]); for (let i = 0; i < (shut ? n : n - 1); i++) { const a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2), k = 1 / 6; g.bezierCurveTo(b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k, c[0] - (d[0] - b[0]) * k, c[1] - (d[1] - b[1]) * k, c[0], c[1]); } };
export function wing(which, W = 900, pen = 1) {
  const F = which === 'fore', D = F ? FORE : HIND, V = D.veins, n = V.length, S = W / BOX[2], cv = document.createElement('canvas'), g = cv.getContext('2d'), R = rnd(F ? 31 : 57); cv.width = W; cv.height = Math.round(BOX[3] * S); g.setTransform(S, 0, 0, S, -BOX[0] * S, -BOX[1] * S); g.lineCap = g.lineJoin = 'round';
  const inn = (p, k) => { const c = F ? [.5, -.2] : [.38, .36], d = Math.hypot(p[0] - c[0], p[1] - c[1]); return [mix(p[0], c[0], k / d), mix(p[1], c[1], k / d)]; }, rim = []; V.forEach((v, i) => { rim.push(v[2]); if (i < n - 1) rim.push(inn(mid(v[2], V[i + 1][2], .5), -.004)); });
  const out = [D.root, ...D.edge, ...rim, ...D.back]; const shape = () => { g.beginPath(); smooth(g, out); g.closePath(); };
  function mid(a, b, k) { return [mix(a[0], b[0], k), mix(a[1], b[1], k)]; }
  const sp = (i, s, t) => mid(at(V[i], t), at(V[i + 1], t), s), far = p => Math.hypot(p[0] - D.root[0], p[1] - D.root[1]) / (F ? 1.12 : .86), line = (P, w, c) => { g.beginPath(); smooth(g, P, false); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
  // the ground, then thousands of fine strokes laid along the veins, which is how the scales lie
  shape(); g.fillStyle = css(hue(.3)); g.fill(); g.save(); g.clip(); { const G = g.createRadialGradient(...D.root, 0, ...D.root, F ? 1.12 : .86); STOP.forEach(([t, c]) => G.addColorStop(t, css(c))); g.fillStyle = G; g.fillRect(-1, -1, 3, 3); }
  const fine = (P, w, lift) => { for (let k = 0; k < 7; k++) { const a = P(k / 7), b = P((k + 1.25) / 7), m = P((k + .6) / 7), c = hue(far(m) + lift); g.strokeStyle = css(c, .55); g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...m, ...b); g.stroke(); } };
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < 62; k++) { const s = R(), c = 1 - Math.abs(s - .5) * 2, a = R() * .5; fine(t => sp(i, s, a + t * .5), .0045 + R() * .004, .15 * c - .09 + (R() - .5) * .13); }
  for (let k = 0; k < 110; k++) { const s = R(), c = 1 - Math.abs(s - .5) * 2, a = R() * .55; fine(t => mid(at(D.upper, a + t * .45), at(D.lower, a + t * .45), s), .005 + R() * .004, .2 * c - .08 + (R() - .5) * .12); }
  // a soft warm shadow on either side of each vein
  const run = v => [...Array(13)].map((_, k) => at(v, k / 12)); [D.upper, D.lower, ...V].forEach(v => line(run(v), .04, css([150, 14, 16], .26)));
  // the dark edge: deep at the veins, shallow between them. Its depth is in wing lengths, so it stays even all the way round
  const len = V.map(v => Math.hypot(v[2][0] - v[0][0], v[2][1] - v[0][1]) * 1.02), deep = i => F ? mix(.235, .098, clamp((i - .6) / 3) ** .7) : .104;
  for (let i = 0; i < n - 1; i++) { const P = []; for (let k = 0; k <= 16; k++) { const s = k / 16, arch = Math.sin(Math.PI * s) ** .6; P.push(sp(i, s, 1 - mix(deep(i) / len[i], deep(i + 1) / len[i + 1], s) * (1.42 - .5 * arch))); } g.beginPath(); P.forEach(p => g.lineTo(...p)); for (let k = 16; k >= 0; k--) g.lineTo(...inn(sp(i, k / 16, 1), -.06)); g.closePath(); g.fillStyle = css(INK); g.fill(); }
  // the front edge and the back edge
  if (F) { g.beginPath(); smooth(g, [D.root, ...D.edge, V[0][2], V[1][2]], false); g.lineWidth = .05 * (pen > 1 ? 1.35 : 1); g.strokeStyle = css(INK); g.stroke(); if (pen === 1) line([[.1, -.085], [.3, -.262], [.55, -.44]], .008, css([214, 60, 40], .9)); } else { g.beginPath(); smooth(g, [V[n - 1][2], ...D.back, D.root], false); g.lineWidth = .03 * pen; g.strokeStyle = css(INK, .9); g.stroke(); }
  [D.upper, D.lower].forEach(v => line(run(v), .0125 * pen, css(INK))); V.forEach(v => line(run(v), .0115 * pen, css(INK))); line([D.upper[2], D.end, D.lower[2]], .0125 * pen, css(INK));
  // spots: two small ones at the edge and two larger ones inside, in every space. The tip has long pale windows instead
  const spot = (p, a, b, r, c) => { g.save(); g.translate(...p); g.rotate(r); g.fillStyle = css(c); g.beginPath(); g.ellipse(0, 0, a, b, 0, 0, 7); g.fill(); g.restore(); }, way = (i, s, t) => { const a = sp(i, s, t - .02), b = sp(i, s, t + .02); return Math.atan2(b[1] - a[1], b[0] - a[0]); }, PALE = [255, 240, 214], STRAW = [253, 216, 128];
  for (let i = 0; i < n - 1; i++) { const l = mix(len[i], len[i + 1], .5), gap = Math.hypot(V[i][2][0] - V[i + 1][2][0], V[i][2][1] - V[i + 1][2][1]), tip = F && i < 3; [.28, .72].forEach(s => { spot(sp(i, s, 1 - .02 / l), .0085, Math.min(.0085, gap * .08), way(i, s, .95), PALE); if (!tip) spot(sp(i, s, 1 - .06 / l), .0215, Math.min(.0175, gap * .15), way(i, s, .9), i % 2 ? STRAW : PALE); });
    if (tip) spot(sp(i, .5, 1 - [.15, .125, .088][i] / l), [.058, .05, .036][i], Math.min(.021, gap * .19), way(i, .5, .8), [STRAW, PALE, STRAW][i]); }
  g.restore(); return cv;
}
// the body from above: head, chest and a long banded tail end, soft light from the left
export function body(W = 160) {
  const H = W * 4, cv = document.createElement('canvas'), g = cv.getContext('2d'), R = rnd(5); cv.width = W; cv.height = H; g.setTransform(W, 0, 0, W, W / 2, 0);
  const oval = (y, a, b, c) => { g.beginPath(); g.ellipse(0, y, a, b, 0, 0, 7); const G = g.createRadialGradient(-a * .35, y - b * .3, 0, 0, y, Math.max(a, b) * 1.05); c.forEach((k, i) => G.addColorStop(i / (c.length - 1), css(k))); g.fillStyle = G; g.fill(); };
  g.beginPath(); g.moveTo(-.2, 1.5); g.bezierCurveTo(-.33, 2.2, -.24, 3.3, 0, 3.9); g.bezierCurveTo(.24, 3.3, .33, 2.2, .2, 1.5); g.closePath(); g.save(); g.clip(); { const G = g.createLinearGradient(-.3, 0, .3, 0); G.addColorStop(0, css([150, 20, 20])); G.addColorStop(.35, css([206, 52, 34])); G.addColorStop(1, css([70, 10, 16])); g.fillStyle = G; g.fillRect(-1, 1, 2, 3); for (let k = 0; k < 8; k++) { g.beginPath(); g.ellipse(0, 1.72 + k * .27, .42, .1, 0, 0, Math.PI); g.lineWidth = .055; g.strokeStyle = css(INK, .85); g.stroke(); } } g.restore();
  oval(1.02, .36, .64, [[226, 84, 50], [150, 18, 20], [60, 8, 15]]); oval(.34, .235, .22, [[190, 40, 30], [70, 10, 16]]); [[-.13, .27], [.13, .27], [-.17, .72], [.17, .72], [-.12, 1.12], [.12, 1.12]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, .048, 0, 7); g.fillStyle = css([255, 240, 214]); g.fill(); });
  return cv;
}
