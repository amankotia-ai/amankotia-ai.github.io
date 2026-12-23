import { cells, ramp, still, clamp, ease, mix, rgb, box, halo, cell, stage } from './kit.js';
import { dna } from './dna.js';
import { readings } from './butterfly.js';
import { garden } from './flowers.js';
import { organs } from './organs.js';
import { sequence, TALLY } from './test.js';
import { flight, tops } from './flight.js';
import { ground } from './ground.js';
import { letters } from './letter.js';
import { REPORTS, count } from './print.js';
import { hash } from './ink.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const press = (group, on) => group.forEach(b => b.setAttribute('aria-pressed', b === on));

/* ---------- hero: the pancreas in 1,092 cells, and the organs round it in line ---------- */
const hero = { s: 0, at: 0, from: cells.map(() => 0), px: -1e4, py: -1e4, pull: 0 };
const now = i => { const c = cells[i], d = Math.hypot(c.x - 12, c.y - 20), t = ease((performance.now() - hero.at - d * 13 - c.r * 260) / 620); return mix(hero.from[i], hero.s === c.k ? 1 : 0, t); };
function place(w, h) {
  if (w <= 720) { const u = w / 47; return [u, u * 9.6, 104 + clamp((h - 384 - u * 42) / 2, 0, 56)]; }
  const u = Math.min(w / 88.5, h / 48); return [u, (w - u * 88.5) / 2 + u * 9.4, clamp(h * .155, 100, 170) + u * .4];
}
// the line drawing, made once for each window size, and cleared softly where there are words
let plan = null; const soft = (g, x, y, w, h, b) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.shadowColor = '#000'; g.shadowBlur = b * plan0; g.shadowOffsetX = 9999 * plan0; for (let k = 0; k < 3; k++) g.fillRect(x - 9999, y, w, h); g.restore(); }; let plan0 = 1;
function chart(w, h) {
  const d = plan0 = Math.min(2, devicePixelRatio || 1), cv = document.createElement('canvas'), [u, ox, oy] = place(w, h), g = cv.getContext('2d'); cv.width = w * d; cv.height = h * d; g.setTransform(d * u, 0, 0, d * u, d * ox, d * oy); g.strokeStyle = 'rgb(192,0,0)'; organs(g, 1.4 / u);
  g.setTransform(d, 0, 0, d, 0, 0); const b = $('#hero').getBoundingClientRect(), wide = w > 720; soft(g, -200, -200, w + 400, 200 + (wide ? 88 : 70), 46);
  $$('.hero .say h1, .hero .say h1 span, .hero .say p, .hero .flip').forEach(e => { const r = e.getBoundingClientRect(), t = document.createRange(); t.selectNodeContents(e); const q = t.getBoundingClientRect(); soft(g, q.left - b.left - 10, r.top - b.top, q.width + 20, r.height, 14); }); if (!wide) soft(g, -200, w * 1.12 + 104, w + 400, h, 60);
  return { cv, w, h };
}
const H = stage($('#hero'), ({ g, w, h }, n) => {
  const [u, ox, oy] = place(w, h); if (!plan || plan.w !== w || plan.h !== h) plan = chart(w, h); g.globalAlpha = .72; g.drawImage(plan.cv, 0, 0, w, h); g.globalAlpha = 1;
  const o = cells.map((c, i) => now(i)), X = c => ox + (c.x + .5) * u, Y = c => oy + (c.y + .5) * u;
  cells.forEach((c, i) => {
    c.px = X(c); c.py = Y(c); const d = Math.hypot(c.px - hero.px, c.py - hero.py), near = Math.exp(-d * d / (u * u * 14)) * hero.pull;
    c.sz = u * (1 + (still ? 0 : .045 * Math.sin(n / 1100 + c.r * 6.3 + c.x * .22)) + near * .5); c.o = o[i]; halo(g, c.px, c.py, c.sz * 1.08, c.o, c.c, .2);
  });
  cells.forEach(c => cell(g, c.px, c.py, c.sz, c.o, c.c));
}, { live: true });
const heroTo = (s, from) => { hero.from = from || cells.map((c, i) => now(i)); hero.s = s; hero.at = performance.now() - (still ? 1e5 : 0); const b = $$('.flip button'); press(b, b[s]); $('#herosay').innerHTML = `${s ? 369 : 723} of 1,092 regions open`; H.kick(); };
heroTo(0, cells.map(() => 0));
let touched = still; $$('.flip button').forEach(b => b.onclick = () => { touched = true; heroTo(+b.dataset.s); });
setInterval(() => { if (!touched && H.on && !document.hidden) heroTo(hero.s ? 0 : 1); }, 7000);
const hs = $('.hero'); hs.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const b = hs.getBoundingClientRect(); hero.px = e.clientX - b.left; hero.py = e.clientY - b.top; hero.pull = 1; }); hs.addEventListener('pointerleave', () => hero.pull = 0);

$$('.menu a').forEach(a => a.onclick = () => $('.menu').open = false);

/* ---------- thirteen million, and one specimen read twice ---------- */
garden($('#bloom'), $('#stems')); readings($('#piece'), $('#pieceline'));

/* ---------- the DNA: it comes loose as you scroll to it ---------- */
const strands = dna($('#coil'), $('#coilline'));
const loosen = () => { const r = $('#coil').getBoundingClientRect(); strands.open(still ? 1 : clamp((innerHeight * .92 - r.top - r.height * .4) / (innerHeight * .34))); };

/* ---------- the test: the same 1,092 cells as a bud, the chromosomes and a flower ---------- */
const seq = sequence($('#slide')), steps = $$('#steps li'), test = $('.test');
TALLY.forEach((n, k) => $('#tally' + k).textContent = n);
const step = () => { const r = test.getBoundingClientRect(), k = Math.min(2, Math.floor(clamp(-r.top / (r.height - innerHeight)) * 3)); if (k === seq.stage) return; seq.to(k); steps.forEach((l, i) => l.classList.toggle('on', i === k)); };
addEventListener('scroll', () => { loosen(); step(); }, { passive: true }); addEventListener('resize', loosen); loosen(); step();

/* ---------- the report: two letters, one open and one shut. The first is the tumor from the test section ---------- */
const say = r => { const d = REPORTS[r]; $('#read').innerHTML = `<h3>Sample report: ${d.call}</h3><p>${d.say.join(' ')}</p><p>Accessibility score ${d.score.toFixed(2)}, against a cutoff of 0.60.</p><p>${count(r, 0)} of 723 regions open in tumors that respond. ${count(r, 1)} of 369 regions open in tumors that resist.</p>`; };
const mid = (el, o) => { const a = el.getBoundingClientRect(), b = o.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2, a.width]; };
letters($('#paper'), { place: w => { const [x, y, W] = mid($('#lie'), $('#paper')), [sx, sy] = mid($('#spare'), $('#paper')); return { W, open: [x, y, .012], shut: [Math.min(sx, W * .47), sy, w <= 720 ? -.07 : -.13] }; } }).then(L => {
  const go = () => say(L.swap()), s = $('#spare'), b = $('#other'); say(0); b.onclick = s.onclick = go; [s, b].forEach(e => { e.onpointerenter = () => L.peek(1); e.onpointerleave = () => L.peek(0); }); b.onfocus = () => L.peek(b.matches(':focus-visible')); b.onblur = () => L.peek(0); });

/* ---------- years without the cancer: a square is five days, four to a column, and the strip is four years long ---------- */
$$('.lanes canvas').forEach(cv => {
  const k = +cv.dataset.k, n = Math.round(cv.dataset.d / 5), C = 73, R = 4, base = [.06, .34, .62, .94][k]; cv.style.aspectRatio = `${C}/${R}`;
  const st = stage(cv, ({ g, w, seen }, t) => { const s = w / C, e = still ? 1 : clamp((t - (seen || t)) / 1700), L = [];
    for (let i = 0; i < C * R; i++) { const c = Math.floor(i / R), r = i % R, x = (c + .5) * s, y = (r + .5) * s, h = hash(i * 1.7 + k * 91), o = ease((e * (n / R + 9) - c - h * 3) / 6); if (i < n) L.push([x, y, o, ramp(base + (h - .5) * .2 + (hash(Math.floor(c / 3) + r * 7 + k * 13) - .5) * .22 + c / C * .12)]); else if (c % 2 && r % 2) { g.fillStyle = 'rgba(36,10,14,.3)'; box(g, x - s / 2, y - s / 2, Math.max(1.6, s * .2), .5); } }
    L.forEach(([x, y, o, c]) => halo(g, x, y, s * 1.02, o, c, .14)); L.forEach(([x, y, o, c]) => cell(g, x, y, s, o, c)); if (e >= 1) st.rest(); }); st.onseen = () => st.kick();
});

/* ---------- the ground, where it changes color ---------- */
$$('.turn canvas').forEach((c, i) => ground(c, i));

/* ---------- close ---------- */
{ const h = $('.end h2'); flight($('#flight'), $('.end'), { feel: $('#feel'), when: h, perch: tops(h, [0, 3, 5, 7, 11, 14, 16, 20, 22, 25]), sky: y => y * .8 }); }
document.fonts.ready.then(() => { plan = null; H.paint(); });
