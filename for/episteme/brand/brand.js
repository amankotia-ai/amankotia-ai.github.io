// The brand board draws with the same code as the homepage.
import { cells, META, ramp, stage, cell, halo, box, clamp } from '../kit.js';
import { mosaic, load } from '../gl.js';
import { wing, BOX } from '../wing.js';
import { organs } from '../organs.js';
import { hash } from '../ink.js';
import { MB, CEN, chromosome } from '../test.js';
import { flight, tops } from '../flight.js';
import { ground } from '../ground.js';
import { REPORTS, front, back, fonts, tall } from '../print.js';
const $ = s => document.querySelector(s);
const line = (g, u, ox, oy, k = 1.4) => { g.save(); g.translate(ox, oy); g.scale(u, u); g.globalAlpha = .72; g.strokeStyle = '#c00000'; organs(g, k / u); g.restore(); };
const organ = (g, u, ox, oy, s) => { const P = cells.map(c => ({ x: ox + (c.x + .5) * u, y: oy + (c.y + .5) * u, o: +(c.k === s), c: c.c })); P.forEach(p => halo(g, p.x, p.y, u * 1.08, p.o, p.c, .2)); P.forEach(p => cell(g, p.x, p.y, u, p.o, p.c)); };
const whole = s => ({ g, w, h }) => { const u = Math.min(w / META.w, h / META.h) * .97; organ(g, u, (w - META.w * u) / 2, (h - META.h * u) / 2, s); };
const DRAW = {
  cover: ({ g, w, h }) => { const u = w / 88, x = w * .105, y = h * .165; line(g, u, x, y); organ(g, u, x, y, 0); },
  unit: ({ g, w, h }) => { cell(g, w * .3, h * .46, w * .17, 0, ramp(.7)); halo(g, w * .7, h * .46, w * .17, 1, ramp(.7), .24); cell(g, w * .7, h * .46, w * .17, 1, ramp(.7)); },
  color: ({ g, w, h }) => { const s = w / 6; cell(g, h * .12, h / 2, h, 0, ramp(0)); for (let i = 0; i < 5; i++) cell(g, (i + 1) * s + h * .42, h / 2, h * .8, 1, ramp(i / 4)); },
  two0: whole(0), two1: whole(1),
  score: ({ g, w, h }) => { const u = w / 30, at = (REPORTS[1].score - .3) / .02; for (let i = 0; i < 30; i++) cell(g, (i + .5) * u, h / 2, u * .96, at - i > .3 ? 1 : 0, ramp(i / 29)); g.fillStyle = '#240a0e'; const t = Math.max(1, u * .06); g.fillRect((w - t) / 2, h / 2 - u * 1.25, t, u * 2.5); },
  // one still shut, and both results open
  sheets: ({ g, w, h }) => { const W = w * .345, H = tall(640) / 640 * W, k = W / 640 * Math.min(2, devicePixelRatio || 1) * 1.15, pg = (d, hh) => { const c = document.createElement('canvas'); c.width = 640 * k; c.height = hh * k; const x = c.getContext('2d'); x.scale(k, k); d(x); return c; }, T = tall(640);
    const lay = (c, x, y, hh, a) => { g.save(); g.imageSmoothingQuality = 'high'; g.translate(w * x, h * y); g.rotate(a); g.shadowColor = 'rgb(36 10 14/.2)'; g.shadowBlur = 14; g.shadowOffsetY = 4; g.drawImage(c, -W / 2, -hh / 2, W, hh); g.restore(); };
    lay(pg(x => back(x, 640, LOGO), T / 3), -.02, .62, H / 3, -.12); lay(pg(x => front(x, 640, 0, LOGO), T), .385, .5, H, -.012); lay(pg(x => front(x, 640, 1, LOGO), T), .775, .5, H, .01); },
  years: ({ g, w, h }) => { const C = 73, s = w / C, row = (h - s * 4) / 3; [1343, 940, 559, 183].forEach((d, k) => { const n = Math.round(d / 5); for (let i = 0; i < C * 4; i++) { const c = i >> 2, r = i % 4, q = hash(i * 1.7 + k * 91), x = (c + .5) * s, y = row * k + (r + .5) * s; if (i < n) cell(g, x, y, s, 1, ramp([.06, .34, .62, .94][k] + (q - .5) * .2 + (hash(Math.floor(c / 3) + r * 7 + k * 13) - .5) * .22 + c / C * .12)); else if (c % 2 && r % 2) { g.fillStyle = 'rgba(36,10,14,.3)'; box(g, x - s / 2, y - s / 2, Math.max(1.6, s * .2), .5); } } }); },
  // the same cells twice: the bud, and the flower they make
  pair: ({ g, w, h }) => { const b = h * .62 / 97, f = h * .0168, X = w * .235, Y = h * .13, x = w * .66, y = h * .40, L = (...p) => { g.moveTo(p[0], p[1]); p.length > 4 ? g.quadraticCurveTo(...p.slice(2)) : g.lineTo(p[2], p[3]); }, all = (at, u, on) => { const P = cells.map(c => [...at(c), on ? 1 : c.lit, on ? c.bud[2] : c.glow]); P.forEach(p => halo(g, p[0], p[1], u * 1.04, p[2], p[3], .16)); P.forEach(p => cell(g, p[0], p[1], u, p[2], p[3])); };
    g.strokeStyle = '#c00000'; g.lineWidth = 1.3; g.globalAlpha = .85; g.beginPath(); L(X, Y + 97 * b, X - 3, h + 2); L(x, y + 14 * f, x, y + 27 * f); L(x, y + 27 * f, x - 4, h + 2); [[-23.6, 15.7], [23.6, 17.2]].forEach(([a, z]) => L(x, y + 27 * f, x + a * .46 * f, y + (27 + (z - 27) * .46 + 3) * f, x + a * .9 * f, y + (27 + (z - 27) * .9 + .5) * f)); g.stroke(); g.globalAlpha = 1;
    all(c => [X + (c.bud[0] + .5) * b, Y + (c.bud[1] + 64.5) * b], b, 1); all(c => [x + (c.fl[0] + .5) * f, y + (c.fl[1] + .5) * f], f, 0); },
  // the same bud, lying along the box, with its stem coming round from the side
  kit: ({ g, w, h }) => { const L = w * .5, u = L / 97, x = w * .4, y = h * .5, at = c => [x + (32.5 - c.bud[1]) * u, y + (c.bud[0] + .5) * u]; g.strokeStyle = '#c00000'; g.lineWidth = 1.3; g.globalAlpha = .85; g.beginPath(); g.moveTo(-2, y + h * .16); g.bezierCurveTo(w * .08, y + h * .13, w * .12, y, x, y); g.stroke(); g.globalAlpha = 1; const P = cells.map(c => [...at(c), c.bud[2]]); P.forEach(p => halo(g, p[0], p[1], u * 1.04, 1, p[2], .16)); P.forEach(p => cell(g, p[0], p[1], u, 1, p[2])); },
  p1: ({ g, w, h }) => { const u = w / 40, x = w * .16, y = h * .2; line(g, u, x, y, 1.2); organ(g, u, x, y, 0); },
  p2: ({ g, w, h }) => { const per = 12, pw = w * .88, pitch = pw / per, u = pitch * .21, k = h * .76 / 404; let y = h * .09; for (let r = 0; r < 2; r++) { for (let i = r * per; i < (r + 1) * per; i++) { const x = w * .06 + (i % per + .5) * pitch, H = MB[i] * k, C = CEN[i] * k; g.strokeStyle = 'rgba(192,0,0,.85)'; g.lineWidth = 1; chromosome(g, x, y, H, C, u * 1.5 + 1.5, u); cells.filter(c => c.ch === i).forEach(c => { let q = clamp(Math.round(c.f * H / u) * u, u * .5, H - u * .5); if (Math.abs(q - C) < u) q = C + (q < C ? -1 : 1) * u * 1.1; if (q < 0) q = C + u * 1.1; cell(g, x + (c.col - 1) * u, y + q, u * .98, c.lit, c.glow); }); } y += Math.max(...MB.slice(r * per, (r + 1) * per)) * k + h * .07; } },
};
// one front wing, laid level across the board. The same drawing is used whole and cut into cells
let WING; const across = (g, w, h, k = 1) => { WING ??= wing('fore', 1700); const S = w * .655 * k, z = S / (1700 / BOX[2]); g.save(); g.translate(w * .125 * k, h * .4 * k); g.rotate(.44); g.imageSmoothingQuality = 'high'; g.drawImage(WING, BOX[0] * S, BOX[1] * S, WING.width * z, WING.height * z); g.restore(); };
const cut = cv => mosaic(cv, { flat: [.085, .06], halo: .14, dotr: .3, grid: (w, h) => { const u = clamp(w / 190, 2.2, 6); return { u, nx: w / u, ny: h / u }; }, fill: s => { const c = document.createElement('canvas'); c.width = s.nx; c.height = s.ny; across(c.getContext('2d'), s.w, s.h, 1 / s.u); return { src: c }; }, body: { open: 'float open(vec2 c,float h){vec4 t=T(ivec2(c),0);return mix(.86,1.,smoothstep(.05,.2,dot(t.rgb/max(t.a,.01),vec3(.3,.59,.11))));}' } });
let LOGO; Promise.all([document.fonts.ready, fonts(), load(new URL('../img/logo-original.png', import.meta.url).href).then(i => LOGO = i)]).then(() => {
  document.querySelectorAll('canvas[data-draw]').forEach(cv => stage(cv, DRAW[cv.dataset.draw]));
  cut($('#cut')); stage($('#drawn'), ({ g, w, h }) => across(g, w, h));
  ground($('.turn canvas'));
  // one open in the air, one shut and sitting on the word
  { const cv = $('#p3'); flight(cv, null, { feel: $('#p3f'), cast: (w, h) => { const [x, y] = tops($('.p3 h3'), [9])(cv)[0], z = w * .1; return [[w * .5, h * .37, w * .37, 24, -8, 4, 'straw', .16], [x, y - z * .13, z, 82, -90, 0, 'pink', 1.44, .5]]; } }); }
});
