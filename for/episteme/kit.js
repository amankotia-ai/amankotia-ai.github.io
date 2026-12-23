// The cell: the one drawing unit of the brand. o = 0 shut (a small dark dot), o = 1 open (large, warm, overlapping its neighbors).
import { META, CELLS } from './cells.js';
export { META };
export const INK = [36, 10, 14];
export const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const mix = (a, b, t) => a + (b - a) * t;
export const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647);
const hex = h => [0, 2, 4].map(k => parseInt(h.slice(k, k + 2), 16));
const R = rnd(4511);
export const cells = CELLS.map(([x, y, c, k], i) => ({ i, x, y, c: hex(c), k, r: R(), r2: R() }));
export const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
export const WARM = ['#ec4a2c', '#f47a3e', '#f8ac42', '#f69688', '#fcd678', '#c81614'].map(h => hex(h.slice(1)));

// color runs in order, saffron to deep red, so a row of cells reads as one thing
const STOPS = [[252, 214, 120], [248, 172, 66], [244, 122, 62], [236, 74, 44], [192, 0, 0]];
export const ramp = t => { const k = clamp(t) * 4, i = Math.min(3, Math.floor(k)); return [0, 1, 2].map(j => mix(STOPS[i][j], STOPS[i + 1][j], k - i)); };

export function box(g, x, y, s, r) { g.beginPath(); g.roundRect(x - s / 2, y - s / 2, s, s, s * r); g.fill(); }
export function halo(g, x, y, s, o, c, a = .3) { if (o < .03) return; g.fillStyle = rgb(c, a * o); box(g, x, y, s * (.3 + 1.24 * o), .34); }
export function cell(g, x, y, s, o, c, shut = INK) {
  const t = Math.sqrt(clamp(o)); g.fillStyle = rgb([0, 1, 2].map(k => mix(shut[k], c[k], t)));
  box(g, x, y, s * mix(.24, 1.05, o), mix(.5, .27, t));
}
// a canvas that keeps its own pixel ratio, draws only on screen, and stops when nothing moves
export function stage(cv, draw, { live = false } = {}) {
  if (!cv) return null;
  const g = cv.getContext('2d'), st = { cv, g, w: 0, h: 0, seen: 0, on: false, run: live, t: 0 }; let raf = 0;
  const size = () => { const d = Math.min(2, devicePixelRatio || 1), b = cv.getBoundingClientRect(); st.w = b.width; st.h = b.height; cv.width = Math.round(b.width * d); cv.height = Math.round(b.height * d); g.setTransform(d, 0, 0, d, 0, 0); paint(performance.now()); };
  const paint = n => { if (!st.w || !st.h) return; st.t = n; g.clearRect(0, 0, st.w, st.h); draw(st, n); };
  const tick = n => { raf = 0; paint(n); if (st.on && st.run && !still) raf = requestAnimationFrame(tick); };
  st.kick = () => { st.run = true; if (!raf) raf = requestAnimationFrame(tick); };
  st.rest = () => { if (!live) st.run = false; };
  st.paint = () => paint(performance.now());
  new ResizeObserver(size).observe(cv);
  new IntersectionObserver(L => { const e = L[L.length - 1]; st.on = e.isIntersecting; if (st.on) { if (!st.seen && e.intersectionRatio >= Math.min(.35, innerHeight * .35 / e.boundingClientRect.height)) { st.seen = performance.now(); st.onseen?.(); } if (st.run || !st.seen) { st.kick(); } } }, { threshold: [0, .1, .2, .35, .5] }).observe(cv);
  return st;
}
