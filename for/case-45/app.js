(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const B = '#00378a', T = a => `rgba(0,55,138,${a})`, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rng = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6D2B79F5 | 0, ((s ^ s >>> 14) >>> 0) / 4294967296);
const f1 = n => n.toFixed(1), TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

/* canvases that only run while on screen */
function live(id, draw, still = 3) {
  const c = document.getElementById(id); if (!c) return; const x = c.getContext('2d'); let w = 0, h = 0, on = false, raf = 0, t = still, last = 0;
  const paint = () => { x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, w, h); draw(x, w, h, t); }; let D = 1;
  const size = () => { D = Math.min(devicePixelRatio || 1, 2); w = c.clientWidth; h = c.clientHeight; c.width = w * D; c.height = h * D; paint(); };
  const loop = n => { raf = 0; if (!on || document.hidden) return; t += Math.min(.05, (n - last) / 1000 || 0); last = n; paint(); raf = requestAnimationFrame(loop); };
  const go = () => { if (on && !raf && !calm) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  new ResizeObserver(size).observe(c); new IntersectionObserver(e => { on = e[0].isIntersecting; go(); }).observe(c); document.addEventListener('visibilitychange', go);
  return { paint };
}
const dot = (x, a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); };

/* the nought: 5,880 dots, one per patient in the nine trials. Open until the line has read them. The three studies share the ring by size, each printed in its own inks from the hero, stepping in from its edge the way the tumour does */
(() => { const c = $('#nought'); if (!c) return; const x = c.getContext('2d'), N = [4262, 1356, 262], INKS = [['#e0408f', '#a8359c', '#582d9c', '#1b2f8d'], ['#f79fcb', '#ef6aac', '#e0408f'], ['#ffdcec', '#fbbddb', '#f79fcb']], STEP = [[11, 26, 43], [11, 27], [6, 16]], DOT = ['rgba(214,218,255,.72)', 'rgba(255,236,245,.85)', '#d6307c'], all = 5880, li = $$('#groups li'), r = rng(11);
  let pts = [], w = 0, h = 0, D = 1, gap = 5, t = calm ? 9 : 0, on = false, raf = 0, last = 0, hot = -1;
  const pack = () => { const b = Math.min(h / 2 - 8, (w / 2 - 8) / .94), a = b * .94, k = .54, k2 = .6, grid = s => { const o = [], v = s * Math.sqrt(3) / 2; for (let j = -Math.ceil(b / v); j * v <= b; j++) for (let i = -Math.ceil(a / s) - 1; i * s <= a + s; i++) { const X = i * s + (j & 1 ? s / 2 : 0), Y = j * v; if ((X / a) ** 2 + (Y / b) ** 2 <= 1 && (X / (a * k)) ** 2 + (Y / (b * k2)) ** 2 >= 1) o.push([X, Y]); } return o; };
    let lo = 1, hi = 20; for (let n = 0; n < 24; n++) { const m = (lo + hi) / 2; grid(m).length >= all ? lo = m : hi = m; } gap = lo; pts = grid(lo); while (pts.length > all) pts.splice(Math.floor(r() * pts.length), 1);
    const turn = p => (Math.atan2(p[0] / a, -p[1] / b) + TAU) % TAU; pts.sort((p, q) => turn(p) - turn(q)); pts.a = a; pts.b = b; ink = () => ground(a, b, turn, k, k2); plate = []; clearTimeout(wait); if (t || calm) mix(); else wait = setTimeout(() => (window.requestIdleCallback || setTimeout)(mix), 2200); };
  /* the inks, worked out once per size and only after the hero has opened (or when the line is about to need them): how far each point is from the edge of its own study decides which ink it gets */
  let plate = [], ink = null, wait = 0; const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const ground = (a, b, turn, k, k2) => { const pad = gap * .72, Q = Math.min(D, 2), W = Math.ceil((a + pad) * 2 * Q), H = Math.ceil((b + pad) * 2 * Q), z = b / 340, cut = [0]; let n = 0; for (const m of N.slice(0, 2)) { n += m; cut.push((turn(pts[n - 1]) + turn(pts[n])) / 2); } cut.push(TAU);
    const ray = cut.map(q => { const X = a * Math.sin(q), Y = -b * Math.cos(q), l = Math.hypot(X, Y); return [X / l, Y / l]; }), inks = INKS.map(s => s.map(hex)), im = N.map(() => x.createImageData(W, H)), ell = (X, Y, p, q) => { const f = Math.hypot(X / p, Y / q) || 1e-6; return (f - 1) * f / Math.hypot(X / (p * p), Y / (q * q)); };
    for (let j = 0, o = 0; j < H; j++) for (let i = 0; i < W; i++, o += 4) { const X = i / Q - a - pad, Y = j / Q - b - pad, e = Math.min(-ell(X, Y, a + pad, b + pad), ell(X, Y, a * k - pad, b * k2 - pad)); if (e < -1) continue;
      const q = turn([X, Y]), g = q < cut[1] ? 0 : q < cut[2] ? 1 : 2; let d = e; for (const v of [ray[g], ray[g + 1]]) if (X * v[0] + Y * v[1] > 0) d = Math.min(d, Math.abs(X * v[1] - Y * v[0]));
      const wob = (Math.sin(X * .031 / z + 1.3 + Math.sin(Y * .023 / z) * 1.4) + Math.sin(Y * .041 / z + X * .017 / z + 4) * .8 + Math.sin((X - Y) * .067 / z) * .35) * Math.min(1, d / (10 * z)); let c = inks[g][0]; const s = STEP[g];
      for (let m = 0; m < s.length; m++) { const u = clamp((d / z + wob * (g ? 3 + m * 3.5 : 4 + m * 5) - s[m]) * z * Q + .5); if (u <= 0) break; const n = inks[g][m + 1]; c = u >= 1 ? n : [0, 1, 2].map(v => c[v] + (n[v] - c[v]) * u); }
      const p = im[g].data; p[o] = c[0]; p[o + 1] = c[1]; p[o + 2] = c[2]; p[o + 3] = 255 * clamp(e * Q + .5); }
    plate = im.map(m => { const t = document.createElement('canvas'); t.Q = Q; t.width = W; t.height = H; t.getContext('2d').putImageData(m, 0, 0); return t; }); };
  const mix = () => { clearTimeout(wait); if (ink) { const f = ink; ink = null; f(); } };
  const paint = () => { x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, w, h); const u = ease(clamp((t - .3) / 3.4)), F = (u * 2 - 1) * (pts.a + 8), R = gap * .36, S = gap * .215; let i = 0;
    if (u > 0) { mix(); x.save(); x.beginPath(); x.rect(0, 0, w / 2 + F, h); x.clip(); plate.forEach((p, g) => { x.globalAlpha = hot < 0 || hot === g ? 1 : .2; x.drawImage(p, w / 2 - p.width / 2 / p.Q, h / 2 - p.height / 2 / p.Q, p.width / p.Q, p.height / p.Q); }); x.restore(); }
    N.forEach((n, g) => { const full = new Path2D(), open = new Path2D(); for (const e = i + n; i < e; i++) { const [X, Y] = pts[i], on = X < F, q = on ? full : open, m = on ? S : R; q.moveTo(w / 2 + X + m, h / 2 + Y); q.arc(w / 2 + X, h / 2 + Y, m, 0, TAU); } x.globalAlpha = hot < 0 || hot === g ? 1 : .22; x.fillStyle = DOT[g]; x.fill(full); x.strokeStyle = B; x.lineWidth = .55; x.stroke(open); }); x.globalAlpha = 1;
    if (u > 0 && u < 1) { x.fillStyle = B; const y = pts.b + 6; x.fillRect(w / 2 + F - 1, h / 2 - y, 2, y * 2); } };
  const loop = n => { raf = 0; t += Math.min(.05, (n - last) / 1000 || 0); last = n; paint(); if (on && t < 4) raf = requestAnimationFrame(loop); };
  new ResizeObserver(() => { D = Math.min(devicePixelRatio || 1, 3); w = c.clientWidth; h = c.clientHeight; if (!w) return; c.width = w * D; c.height = h * D; pack(); paint(); }).observe(c);
  new IntersectionObserver(e => { on = e[0].intersectionRatio > .45; if (on && !raf && t < 4) { last = performance.now(); raf = requestAnimationFrame(loop); } }, { threshold: [0, .5] }).observe(c);
  li.forEach((l, g) => { l.addEventListener('pointerenter', () => { hot = g; paint(); }); l.addEventListener('pointerleave', () => { hot = -1; paint(); }); }); })();

/* strip 1: the logo unrolled. Bands thin out to the right while cells cross them */
const drift = (() => { const r = rng(5); return Array.from({ length: 210 }, () => [r(), r(), r(), r()]); })();
live('strip1', (x, w, h, t) => {
  const at = [.10, .21, .33, .46, .60, .75, .91], al = [1, .5, .4, .3, .2, .1, 0]; const E = (i, y) => w * at[i] + Math.sin(y / h * 3.4 + t * .35 + i * .7) * w * .012 * (1 + i * .35);
  for (let i = 5; i >= 0; i--) { x.beginPath(); x.moveTo(0, 0); for (let j = 0; j <= 24; j++) x.lineTo(E(i, h * j / 24), h * j / 24); x.lineTo(0, h); x.fillStyle = '#fff'; x.fill(); x.fillStyle = T(al[i]); x.fill(); x.strokeStyle = B; x.lineWidth = 1; x.stroke(); }
  x.beginPath(); for (let j = 0; j <= 24; j++) x[j ? 'lineTo' : 'moveTo'](E(6, h * j / 24), h * j / 24); x.setLineDash([.1, 6]); x.lineCap = 'round'; x.lineWidth = 2; x.stroke(); x.setLineDash([]);
  for (const [a, b, c, d] of drift.slice(0, Math.max(80, w * .18))) { const u = 1.03 - ((a + t * .011 * (.5 + c)) % 1) * 1.02, px = u * w, y = 10 + b * (h - 20) + Math.sin(t * .6 + d * 20) * 5; const inC = px < E(0, y); x.fillStyle = '#fff'; dot(x, px, y, 4.6 + d); if (!inC) { x.fillStyle = B; dot(x, px, y, 3.2 + d); } else { x.fillStyle = B; dot(x, px, y, 3 + d); x.fillStyle = '#fff'; dot(x, px, y, 1.4); } }
}, 20);

/* strip 2: many patients, each line one course over time */
const lanes = (() => { const r = rng(31); return Array.from({ length: 11 }, () => ({ s: r() * 900, v: 10 + r() * 14, l: Array.from({ length: 9 }, () => [90 + r() * 210, 40 + r() * 130, 24 + r() * 60]) })); })();
live('strip2', (x, w, h, t) => {
  lanes.forEach((L, i) => { const y = Math.round(h * (i + 1) / 12) + .5, tot = L.l.reduce((a, b) => a + b[0] + b[1] + b[2], 0); let p = -((L.s + t * L.v) % tot);
    x.strokeStyle = x.fillStyle = B; while (p < w) for (const [a, b, g] of L.l) { x.setLineDash([]); x.lineWidth = i % 3 ? 1.2 : 2.6; x.beginPath(); x.moveTo(p, y); x.lineTo(p + a, y); x.stroke(); x.lineWidth = 1; x.setLineDash([.1, 6]); x.lineCap = 'round'; x.lineWidth = 2; x.beginPath(); x.moveTo(p + a + 9, y); x.lineTo(p + a + b, y); x.stroke(); x.setLineDash([]); x.lineCap = 'butt'; x.lineWidth = 1.2; x.beginPath(); x.arc(p + a, y, 3.4, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.stroke(); x.fillStyle = B; x.beginPath(); x.arc(p + a, y, 3.4, Math.PI / 2, -Math.PI / 2); x.fill(); p += a + b + g; } });
}, 12);

/* drawing kit for the small illustrations */
const blob = (cx, cy, r, seed, amp = .16, n = 90, sy = 1) => { const q = rng(seed), h = [2, 3, 4, 5, 7].map(k => [k, q() * TAU, (q() * .6 + .4) * amp / Math.sqrt(k - 1)]); return Array.from({ length: n }, (_, i) => { const a = i / n * TAU; const R = r * (1 + h.reduce((s, [k, p, m]) => s + m * Math.sin(k * a + p), 0)); return [cx + Math.cos(a) * R, cy + Math.sin(a) * R * sy]; }); };
const P = (pts, c = true) => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L') + (c ? 'Z' : '');
const el = (d, o = {}) => `<path d="${d}" fill="${o.f || 'none'}" fill-opacity="${o.fo ?? 1}" stroke="${o.s === 0 ? 'none' : B}" stroke-width="${o.w ?? 1}" ${o.dot ? `stroke-dasharray=".1 ${o.dot}" stroke-linecap="round"` : ''} stroke-linejoin="round" opacity="${o.o ?? 1}"/>`;
const ci = (x, y, r, o = {}) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${o.f || 'none'}" fill-opacity="${o.fo ?? 1}" stroke="${o.s === 0 ? 'none' : B}" stroke-width="${o.w ?? 1}"/>`;
const svg = (w, h, b) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${b}</svg>`;
/* packed cells: each point owns the space nearest to it */
function pack(w, h, gap, seed) { const r = rng(seed), pts = []; for (let y = -1, j = 0; y * gap * .87 < h + gap; y++, j++) for (let x = -1; x * gap < w + gap; x++) pts.push([(x + (j % 2) * .5 + (r() - .5) * .5) * gap, (y * .87 + (r() - .5) * .45) * gap, r(), r()]);
  return pts.map((p, i) => { let g = [[p[0] - gap * 2, p[1] - gap * 2], [p[0] + gap * 2, p[1] - gap * 2], [p[0] + gap * 2, p[1] + gap * 2], [p[0] - gap * 2, p[1] + gap * 2]];
    pts.forEach((q, j) => { if (i === j || Math.hypot(q[0] - p[0], q[1] - p[1]) > gap * 3) return; const nx = q[0] - p[0], ny = q[1] - p[1], L = Math.hypot(nx, ny), m = (nx * (p[0] + q[0]) + ny * (p[1] + q[1])) / 2 - L * 1.1; const o = []; g.forEach((a, k) => { const b = g[(k + 1) % g.length], da = nx * a[0] + ny * a[1] - m, db = nx * b[0] + ny * b[1] - m; if (da <= 0) o.push(a); if (da * db < 0) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); g = o; });
    return { x: p[0], y: p[1], a: p[2], b: p[3], g }; }); }
const soft = g => { const n = g.length; if (n < 3) return ''; const m = i => [(g[i % n][0] + g[(i + 1) % n][0]) / 2, (g[i % n][1] + g[(i + 1) % n][1]) / 2]; let d = 'M' + m(n - 1).map(f1).join(' '); for (let i = 0; i < n; i++) d += `Q${g[i].map(f1).join(' ')} ${m(i).map(f1).join(' ')}`; return d + 'Z'; };
const cell = (c, gap, tint) => { const R = gap * (.2 + .06 * c.a), a = c.b * TAU; let s = el(soft(c.g), { f: B, fo: tint, w: .8 }); const nuc = blob(c.x, c.y, R, 1 + (c.a * 9999 | 0), .055, 40, .82); s += el(P(nuc), { f: '#fff', s: 0 }) + el(P(nuc), { f: B, fo: .3, w: 1 }); for (let k = -2; k <= 2; k++) { const o = k * R * .32, l = Math.sqrt(Math.max(0, R * R * .6 - o * o)); s += el(`M${f1(c.x + Math.cos(a) * l - Math.sin(a) * o)} ${f1(c.y + (Math.sin(a) * l + Math.cos(a) * o) * .82)}L${f1(c.x - Math.cos(a) * l - Math.sin(a) * o)} ${f1(c.y + (-Math.sin(a) * l + Math.cos(a) * o) * .82)}`, { w: .4 }); } return s + ci(c.x + R * .2, c.y - R * .1, R * .2, { f: B, s: 0 }); };
const imm = (x, y, r) => ci(x, y, r + 1.4, { f: '#fff', s: 0 }) + ci(x, y, r, { f: B, s: 0 });
const inside = (R, x, y) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const [a, b] = R[i], [e, f] = R[j]; if ((b > y) !== (f > y) && x < (e - a) * (y - b) / (f - b) + a) c = !c; } return c; };
let lensId = 0;
/* a piece of tumour: cells packed inside one edge, denser in tint towards the middle */
const mass = (cx, cy, r, seed, amp = .16, g = Math.max(8.5, r * .2)) => {
  const R = blob(cx, cy, r, seed, amp), core = blob(cx, cy, r - g * .3, seed, amp), id = 'ms' + lensId++, h = r * 1.35; let s = '', n = '';
  pack(h * 2, h * 2, g, seed).forEach(c => { const x = c.x + cx - h, y = c.y + cy - h, d = Math.hypot(x - cx, y - cy) / r; if (d > 1.4) return;
    s += el(soft(c.g.map(q => [q[0] + cx - h, q[1] + cy - h])), { f: B, fo: d < .42 ? .32 : d < .74 ? .2 : .11, w: .6 });
    if (inside(core, x, y)) n += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(g * (.2 + .07 * c.a))}" ry="${f1(g * .17)}" transform="rotate(${Math.round(c.b * 180)} ${f1(x)} ${f1(y)})" fill="${B}" fill-opacity="${d < .42 ? .95 : .7}"/>`; });
  return `<defs><clipPath id="${id}"><path d="${P(R)}"/></clipPath></defs>` + el(P(R), { f: '#fff', s: 0 }) + `<g clip-path="url(#${id})">${s}</g>` + n + el(P(R), { w: 1.4 });
};
/* the same tissue seen small: an edge and its nuclei; m maps it onto a slide */
const speck = (r, seed, m, g = 4.4, amp = .2) => { const R = blob(0, 0, r, seed, amp), C = blob(0, 0, r - 1.6, seed, amp), q = rng(seed); let s = el(P(R.map(m)), { f: '#fff', s: 0 }) + el(P(R.map(m)), { f: B, fo: .2, w: 1 });
  for (let y = -r * 1.4, j = 0; y < r * 1.4; y += g * .87, j++) for (let x = -r * 1.4; x < r * 1.4; x += g) { const p = [x + (j % 2) * g / 2 + (q() - .5) * g * .45, y + (q() - .5) * g * .45]; if (inside(C, ...p)) s += ci(...m(p), .95 + q() * .5, { f: B, s: 0 }); } return s; };
const lens = (cx, cy, r, g, seed, share) => { // a round window onto cells
  const id = 'ln' + lensId++, n = Math.ceil(r * 2 + g * 1.6), h = n / 2; let c = '';
  pack(n, n, g, seed).forEach(p => {
    if (Math.hypot(p.x - h, p.y - h) > r + g) return;
    const q = { ...p, x: p.x + cx - h, y: p.y + cy - h, g: p.g.map(v => [v[0] + cx - h, v[1] + cy - h]) };
    c += p.a < share ? el(soft(q.g), { f: B, fo: .03, w: .8 }) + imm(q.x, q.y, g * .24) : cell(q, g, p.b > .55 ? .2 : .1);
  });
  return `<defs><clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs><g clip-path="url(#${id})">${c}</g>` + ci(cx, cy, r, { w: 1.6 });
};

const art = {
  slide() { // wax block, one thin section, glass: in one projection
    const X = 140, iso = (a, b, z) => [X + (a - b) * .866, (a + b) * .5 - z], poly = (...p) => P(p.map(q => iso(...q)));
    const box = (a, b, z, h, tint) => el(poly([-a, b, z], [a, b, z], [a, b, z - h], [-a, b, z - h]), { f: '#fff', s: 0 }) + el(poly([-a, b, z], [a, b, z], [a, b, z - h], [-a, b, z - h]), { f: B, fo: tint * 2 }) + el(poly([a, -b, z], [a, b, z], [a, b, z - h], [a, -b, z - h]), { f: '#fff', s: 0 }) + el(poly([a, -b, z], [a, b, z], [a, b, z - h], [a, -b, z - h]), { f: B, fo: tint * 3 }) + el(poly([-a, -b, z], [a, -b, z], [a, b, z], [-a, b, z]), { f: '#fff' }) + el(poly([-a, -b, z], [a, -b, z], [a, b, z], [-a, b, z]), { f: B, fo: tint });
    const spec = (cx, r, z) => speck(r, 12, p => iso(p[0] + cx, p[1], z), 5.2);
    let s = ''; const top = 86, mid = 14, low = -74; // stack heights
    const base = 74; const G = z => z - base;
    s += box(82, 27, G(low + 20), 5, .05) + el(poly([-82, -27, G(low + 20)], [-46, -27, G(low + 20)], [-46, 27, G(low + 20)], [-82, 27, G(low + 20)]), { f: B, fo: 1 }) + spec(20, 21, G(low + 20));
    for (const c of [[-34, -34], [34, -34], [34, 34], [-34, 34]]) { const p = iso(c[0], c[1], G(top + 8)), q = iso(c[0] * .6 + 18, c[1] * .6, G(low + 20)); s += el(P([p, q], false), { dot: 4, w: 1.2, o: .8 }); }
    s += el(poly([-34, -34, G(mid + 2)], [34, -34, G(mid + 2)], [34, 34, G(mid + 2)], [-34, 34, G(mid + 2)]), { f: '#fff' }) + spec(0, 22, G(mid + 2));
    s += box(34, 34, G(top + 6), 24, .08) + spec(0, 22, G(top + 6));
    return svg(280, 200, `<g transform="translate(17 14) scale(.88)">${s}</g>`);
  },
  cells() { const g = 33; let s = ''; pack(280, 200, g, 4).forEach(c => { if (Math.hypot((c.x - 140) / 1.32, c.y - 100) > 86) return; s += c.a < .2 ? el(soft(c.g), { f: B, fo: .04, w: .8 }) + imm(c.x, c.y, 7) : cell(c, g, [.1, .1, .2][c.b * 3 | 0]); }); return svg(280, 200, s); },
  edge() { const r = rng(9); let s = mass(140, 100, 68, 21, .16); blob(140, 100, 75, 21, .16, 46).forEach((p, i) => { const k = r(); s += imm(p[0] + (r() - .5) * 9, p[1] + (r() - .5) * 9, 2.6); if (k > .55) { const a = Math.atan2(p[1] - 100, p[0] - 140); s += imm(p[0] + Math.cos(a) * (8 + r() * 26), p[1] + Math.sin(a) * (6 + r() * 14), 2.6); } }); return svg(280, 200, s); },
  next() { let s = ''; for (let k = 7; k >= 1; k--) s += el(P(blob(86 + k * 11.5, 100 - k * .6, 52 + k * 5.2, 21, .15 + k * .012)), { dot: 4.6 + k * .35, w: 1.7, o: 1.08 - k * .125 }); return svg(280, 200, s + mass(86, 100, 52, 21, .15)); },
  group() { let s = '', d = ''; const reg = blob(178, 128, 74, 33, .16); const ins = (x, y) => inside(reg, x, y);
    for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { const x = 24 + i * 23, y = 24 + j * 23; d += ins(x, y) ? ci(x, y, 7, { f: B, s: 0 }) : ci(x, y, 6.4, { f: '#fff', w: 1 }); }
    s += el(P(reg), { f: B, fo: .12, w: 1.4 }) + d; for (let k = 1; k < 4; k++) s += el(P(blob(178, 128, 74 + k * 9, 33, .16)), { dot: 5, w: 1.6, o: .9 - k * .2 }); return svg(300, 300, s); },
  path() { let s = ''; for (let k = 1; k < 7; k++) s += el(P(blob(212, 210, 24 + k * 9, 51, .13)), { dot: 5, w: 1.7, o: 1.05 - k * .12 }); for (let k = 1; k < 4; k++) s += el(P(blob(222, 66, 8 + k * 8, 51, .13)), { dot: 5, w: 1.7, o: 1.05 - k * .2 });
    s += el('M118 150C160 150 170 66 200 66M118 150C150 150 158 210 188 210', { w: 1.3 }) + mass(76, 150, 54, 51, .13) + ci(222, 66, 6, { f: B }) + mass(212, 210, 26, 51, .13); return svg(300, 300, s); },
  seven() { // seven slides, one reader
    let s = ''; const cx = 402, cy = 130;
    for (let i = 0; i < 7; i++) {
      const y = 6 + i * 36.4, m = y + 14, o = (i - 3) * 9;
      s += `<path d="M196 ${f1(m)}C270 ${f1(m)} 270 ${f1(cy + o)} ${f1(cx - Math.sqrt(92 * 92 - o * o))} ${f1(cy + o)}" fill="none" stroke="${B}" stroke-width="1.2"/>`
        + `<rect x="60" y="${f1(y)}" width="136" height="28" rx="2.5" fill="#fff" stroke="${B}" stroke-width="1.1"/><path d="M62.5 ${f1(y)}H88V${f1(y + 28)}H62.5a2.5 2.5 0 0 1-2.5-2.5v-23a2.5 2.5 0 0 1 2.5-2.5z" fill="${B}"/>`;
      const sx = 142 + ((i * 37) % 17 - 8);
      s += speck(9.6, 61 + i * 7, q => [sx + q[0] * 2.5, m + q[1]], 3.3);
    }
    return svg(556, 260, s + ci(cx, cy, 92, { f: '#fff', w: .6 }) + lens(cx, cy, 86, 31, 23, .24));
  },
  both() { // two groups by two ways of scoring: solid where a link was found
    const none = (x, y) => `<circle cx="${x}" cy="${y}" r="52" fill="none" stroke="${B}" stroke-width="2" stroke-dasharray=".1 6.05" stroke-linecap="round"/>` + t(x, y - 6, 'No link') + t(x, y + 19, 'shown');
    const t = (x, y, v, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}">${v}</text>`;
    return svg(556, 260, t(264, 14, 'By eye') + t(438, 14, 'Our AI')
      + t(14, 75, 'Not driven', 'start') + t(14, 102, 'by oestrogen', 'start') + t(14, 196, 'Driven by', 'start') + t(14, 223, 'oestrogen', 'start')
      + lens(264, 82, 52, 26, 18, .3) + lens(438, 82, 52, 26, 31, .3) + none(264, 203) + lens(438, 203, 52, 26, 57, .3));
  },
  count() { const g = 42; let s = '', n = 0; pack(300, 300, g, 14).forEach(c => { if (Math.hypot(c.x - 150, c.y - 150) > 172) return; if (c.a < .26) { n++; const vis = Math.hypot(c.x - 150, c.y - 150) < 118; s += el(soft(c.g), { f: B, fo: .03, w: .9 }) + imm(c.x, c.y, 11.5) + (vis ? `<text x="${f1(c.x)}" y="${f1(c.y + 4.3)}" text-anchor="middle" font-size="12" style="fill:#fff">${++this.k}</text>` : ''); } else s += cell(c, g, c.b > .6 ? .2 : .1); });
    return svg(300, 300, `<defs><clipPath id="lc"><circle cx="150" cy="150" r="139"/></clipPath></defs><g clip-path="url(#lc)">${s}</g>` + ci(150, 150, 139, { w: 1.6 }) + ci(150, 150, 145, { w: .5 })); }, k: 0
};
$$('[data-art]').filter(e => !e.matches('.dive *, .scene') || !window.Slide?.ok).forEach(e => e.innerHTML = art[e.dataset.art]());

/* without WebGL there is no count to run, so show the result */
if (!window.Slide?.ok) $$('[data-to]').forEach(e => e.textContent = e.dataset.to);

/* the papyrus, open at Case 45. It is 33 centimetres high, 17 columns, 377 lines, read from right to left. It unrolls once, then a line joins the verdict to the quote beside it */
(() => { const box = $('#papyrus'), word = $('#verdict'); if (!box) return; let r = rng(45); const H = 33, cw = 468 / 17, lh = 28.6 / (377 / 17), ROWS = 22; let tiles = {}, made = 0, seen = calm || !!box.dataset.still, t0 = -1;
  // one written sign: a few quick strokes of a reed pen
  const sign = (x, X, Y, u) => { const k = r() * 7 | 0, j = () => (r() - .5) * u * .16, m = (a, b) => x.moveTo(X + a * u + j(), Y + b * u + j()), l = (a, b) => x.lineTo(X + a * u + j(), Y + b * u + j()), c = (a, b, d, e) => x.quadraticCurveTo(X + a * u + j(), Y + b * u + j(), X + d * u + j(), Y + e * u + j());
    if (k === 0) { m(.3, .02); c(.38, .5, .2, .98); return .5; } if (k === 1) { m(.86, .42); c(.5, .3, .06, .56); return .95; } if (k === 2) { m(.95, .5); l(.76, .36); l(.62, .56); l(.44, .36); l(.28, .58); l(.06, .4); return 1.05; } if (k === 3) { m(.74, .06); c(.3, .1, .46, .5); c(.58, .82, .1, .94); m(.52, .5); l(.86, .84); return .95; } if (k === 4) { m(.7, .14); c(.2, .12, .24, .42); c(.3, .7, .74, .56); m(.46, .6); l(.4, .98); return .85; } if (k === 5) { m(.8, .28); l(.62, .32); m(.8, .52); l(.6, .56); m(.8, .78); l(.6, .82); return .8; } m(.86, .16); c(.6, .3, .5, .14); m(.62, .2); c(.6, .7, .2, .92); m(.24, .5); l(.7, .54); return .95; };
  // one column of writing. The same seed gives the same signs, so a line can be drawn again in blue
  const tile = (n, k, D, ink) => { r = rng(45 + n); const c = document.createElement('canvas'), W = cw * k, u = lh * k * .68; c.width = Math.ceil(W * D); c.height = Math.ceil(H * k * D); const x = c.getContext('2d'); x.scale(D, D); x.strokeStyle = ink; x.lineCap = x.lineJoin = 'round'; x.lineWidth = Math.max(.8, u * .115);
    for (let i = 0; i < ROWS; i++) { const Y = (2.2 + i * lh) * k; let X = W - 1.4 * k, end = (r() < .16 ? 3 + r() * 7 : 1.4) * k; x.beginPath(); while (X > end) { const g = u * (.6 + r() * .4); X -= u * .92; sign(x, X, Y + (u - g) / 2, g); if (r() < .13) X -= u * .3; } x.stroke(); } return c; };
  live('scroll', (x, w, h, t) => { if (seen && t0 < 0) t0 = t; const still = calm || box.dataset.still, T0 = still ? 9 : t0 < 0 ? 0 : t - t0, p = ease(clamp(T0 / 2.2)), on = ease(clamp((T0 - 1.9) / .7)), run = ease(clamp((T0 - 2.3) / .8)), D = Math.min(2, devicePixelRatio || 1), side = w > 1000;
    // where the last word of the quote sits, in this canvas
    const c = x.canvas.getBoundingClientRect(), f = w / c.width, q = word.getBoundingClientRect(), qx = (q.right - c.left) * f, qy = (q.top + q.height * .56 - c.top) * f;
    const k = (side ? Math.min(h - 216, 680) : h - 74) / H, rr = 1.7 * k; let top = side ? (h - H * k) / 2 + 10 : 52, row = side ? Math.max(5, Math.min(16, Math.round(((qy - top) / k - 2.2) / lh - .35))) : 9; const mid = i => (2.2 + (i + .34) * lh) * k; if (side) top += Math.max(-26, Math.min(26, qy - top - mid(row)));
    const rest = side ? Math.max(w * .5, qx + 64) + rr : rr + 14, X0 = rest + rr + 1.2 * k, roll = rest + (w + rr * 2 - rest) * (1 - p); if (made !== k) { made = k; tiles = {}; }
    const e = i => Math.sin(i * 1.7) * 1.1 + Math.sin(i * .53) * 1.6, N = Math.ceil((w - rest) / 26) + 1; x.save(); x.beginPath(); x.rect(roll, 0, w, h); x.clip(); x.fillStyle = 'rgba(255,255,255,.085)'; x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 1.2; x.beginPath(); for (let i = 0; i <= N; i++) x[i ? 'lineTo' : 'moveTo'](rest + i * 26, top + e(i)); for (let i = N; i >= 0; i--) x.lineTo(rest + i * 26, top + H * k + e(i + 70)); x.closePath(); x.fillStyle = B; x.fill(); x.fillStyle = 'rgba(255,255,255,.085)'; x.fill(); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.07)'; x.lineWidth = 1; x.beginPath(); for (let i = 1; i < 40; i++) { x.moveTo(roll, top + i * H * k / 40); x.lineTo(w, top + i * H * k / 40); } x.stroke();
    // Case 45 is one block of the first column; everything round it steps back
    const a = Math.max(0, row - 7), b = Math.min(ROWS - 1, row + 6), y = i => (2.2 + (i - .16) * lh) * k, W = cw * k; const put = (c, X, y0, y1, o) => { x.globalAlpha = o; x.drawImage(c, 0, y0 * D, c.width, (y1 - y0) * D, X, top + y0, c.width / D, y1 - y0); x.globalAlpha = 1; };
    for (let n = 0; X0 + n * W < w; n++) { const c = tiles[n] ||= tile(n, k, D, '#fff'), X = X0 + n * W, dim = .62 - .34 * on; if (n) put(c, X, 0, H * k, dim); else { put(c, X, 0, y(a), dim); put(c, X, y(a), y(b + 1), .62 + .38 * on); put(c, X, y(b + 1), H * k, dim); } }
    if (on > 0) { x.globalAlpha = on; x.strokeStyle = '#fff'; x.lineWidth = 1.6; x.beginPath(); x.roundRect(X0 + .2 * k, top + y(a) - 1, W - .4 * k, y(b + 1) - y(a) + 1, 6); x.stroke(); x.fillStyle = '#fff'; x.font = `${side ? 22 : 19}px "Special Gothic",Helvetica,sans-serif`; x.textAlign = 'left'; x.fillText('Case 45', X0 + .2 * k, top - 18); x.globalAlpha = 1; }
    // the verdict: its line turns white, then the join runs across to the quote
    if (run > 0) { const c = tiles.ink ||= tile(0, k, D, B), L = X0 + .2 * k, Y = top + mid(row), hh = lh * k * .56, ww = (W - .4 * k) * run; x.save(); x.beginPath(); x.roundRect(L + W - .4 * k - ww, Y - hh, ww, hh * 2, 5); x.fillStyle = '#fff'; x.fill(); x.clip(); put(c, X0, mid(row) - hh, mid(row) + hh, 1); x.restore(); }
    x.restore();
    // what is still rolled up
    const R = rr * (1 + .5 * (1 - p)), ya = top - 5, yb = top + H * k + 5; x.fillStyle = B; x.strokeStyle = '#fff'; x.lineWidth = 1.3; x.beginPath(); x.ellipse(roll, ya, R, R * .3, 0, Math.PI, 0); x.lineTo(roll + R, yb); x.ellipse(roll, yb, R, R * .3, 0, 0, Math.PI); x.closePath(); x.fill(); x.stroke(); x.lineWidth = .8; for (let i = 1; i < 9; i++) { const g = i / 9 * Math.PI, u = Math.cos(g) * R, v = R * .3 * Math.sin(g); x.globalAlpha = .3 + .3 * Math.abs(u / R); x.beginPath(); x.moveTo(roll + u, ya + v); x.lineTo(roll + u, yb + v); x.stroke(); } x.globalAlpha = 1; for (let i = 1; i < 4; i++) { x.beginPath(); x.ellipse(roll, ya, R * i / 3, R * .1 * i, 0, 0, TAU); x.stroke(); }
    const go = ease(clamp((T0 - 2.9) / .7)); if (side && go > 0) { const Y = top + mid(row), E = X0 + .2 * k, S = qx + 16, F = E - (E - S) * go; x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(E, Y); x.lineTo(F, Y); x.stroke(); x.fillStyle = '#000'; x.beginPath(); x.arc(F, Y, 7, 0, TAU); x.fill(); x.lineWidth = 1.6; x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(F, Y, 7, Math.PI / 2, -Math.PI / 2); x.fill(); }
  }, 1);
  if (!seen) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { seen = true; o.disconnect(); } }, { threshold: .45 }).observe(box);
})();

})();
