// What lies round the pancreas, in as few lines as will say it: the stomach running into the duodenum, and the spleen.
// One weight, no shading, nothing crossing. Drawn in cells of the hero grid.
import { spline } from './ink.js';
const UPPER = [[29.5, -9], [26.4, -5.2], [23.4, -2.3], [20.6, -1.5], [17.4, -2.6], [13, -3.3], [7.2, -2.5], [1.4, .2], [-3.1, 4.8], [-5.6, 10.4], [-6.3, 16.4], [-5.4, 22.6], [-3, 28.2], [.4, 33], [5, 37], [10.6, 39.6], [16.6, 40.6], [22, 40.6]];
const LOWER = [[67.5, -9], [63.6, -4.9], [58.6, -1.4], [52, 1.6], [45, 3.9], [38, 5.2], [32, 5.2], [26.6, 3.6], [22.8, 1.9], [19.8, 1.4], [16.4, 1.2], [12.6, 1.4], [8, 2.6], [3.9, 4.7], [.7, 7.8], [-1.2, 11.8], [-1.7, 16.2], [-.9, 21], [1.1, 25.6], [3.9, 29.6], [7.6, 33], [12, 35.2], [17, 36.1], [22, 36.1]];
const SPLEEN = [[72.8, 1.4], [75.5, 3.8], [76.8, 8.6], [76.1, 13.8], [73.8, 17.2], [71.3, 16.6], [70.7, 13.2], [71.5, 9.2], [70.9, 4.6]];
const line = (g, P) => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
const loop = P => { const n = P.length, q = spline([P[n - 2], P[n - 1], ...P, P[0], P[1], P[2]], 14); return q.slice(28, 28 + n * 14 + 1); };
export function organs(g, w) {
  g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; line(g, spline(UPPER, 14)); line(g, spline(LOWER, 14)); line(g, loop(SPLEEN));
  g.beginPath(); g.ellipse(22, 38.35, .95, 2.25, 0, 0, 7); g.stroke();                                                  // where the bowel is cut
}
