// How the page changes ground: one cell at a time. Shut dots gather on the old color, open into the new one, and close up
// until there is nothing but the new color left. The scroll drives it. data-to: the solid end, down or up.
import { still, clamp, mix, stage } from './kit.js';
import { hash } from './ink.js';
// a cell warms up in the brand's own order as it opens: dark, red, orange, saffron
const INK = [36, 10, 14], KIND = { warm: [INK, [214, 40, 26], [244, 122, 62], [250, 182, 78], [248, 172, 66]], red: [INK, [150, 6, 16], [222, 60, 40], [206, 24, 16], [192, 0, 0]] };
const tint = (L, t) => { const k = clamp(t) * (L.length - 1), i = Math.min(L.length - 2, Math.floor(k)); return 'rgb(' + [0, 1, 2].map(j => Math.round(mix(L[i][j], L[i + 1][j], k - i))).join() + ')'; };
const cut = (w, wide) => { const tall = w <= 720 && !wide, c = tall ? 13 : clamp(Math.round(w / 60) * 2, 30, 64); return { c, r: tall ? 13 : Math.round(c * .32) }; };
export function ground(cv, n = 0) {
  const down = cv.dataset.to !== 'up', grid = w => cut(w, 'wide' in cv.dataset), L = KIND[cv.dataset.kind] || KIND.warm; let V = null, key = '';
  const size = () => { const w = cv.parentElement.clientWidth, q = grid(w); cv.style.height = w * q.r / q.c + 'px'; }; size(); addEventListener('resize', size);
  // when each cell opens: by row, with a slow wave across the page and a little chance, so the edge is never a line
  const when = (c, r, q) => { const x = c / q.c, y = (down ? r + .5 : q.r - r - .5) / q.r; return y * 2.15 + .15 * Math.sin(x * 6.3 + 1.2 + n * 2.1) + .07 * Math.sin(x * 15.7 + n * 4.4) + (hash(c * 7.3 + r * 31.7 + n * 113) - .5) * .42; };
  return stage(cv, ({ g, w }) => {
    const q = grid(w), u = w / q.c, b = cv.getBoundingClientRect(), k = clamp((innerHeight - b.top) / (innerHeight * .5 + b.height)), lift = still ? -.42 : down ? mix(-1.15, -.3, k) : mix(-.12, -.8, k);
    if (key !== q.c + 'x' + q.r) { key = q.c + 'x' + q.r; V = Array(q.c * q.r).fill(null); }
    for (let r = 0; r < q.r; r++) for (let c = 0; c < q.c; c++) {
      const i = r * q.c + c, a = when(c, r, q) + lift, far = clamp((down ? r + .5 : q.r - r - .5) / q.r * 3.2), v = V[i] = V[i] == null || still ? a : mix(V[i], a, .14);
      const o = clamp(v / .55), e = o * o * (3 - 2 * o), full = clamp((v - .6) / .3), x = (c + .5) * u, y = (r + .5) * u, s = u * mix(.13, 1, e) + full * 1.2, t = Math.sqrt(e);
      g.globalAlpha = mix(far, 1, e); g.fillStyle = tint(L, v * 1.02);
      g.beginPath(); g.roundRect(x - s / 2, y - s / 2, s, s, s * mix(.5, .27, t) * (1 - full)); g.fill();
    }
    g.globalAlpha = 1;
  }, { live: true });
}
