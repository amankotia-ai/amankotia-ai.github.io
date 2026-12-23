// The test, in three pictures made of the same 1,092 cells: one bud among others, the 24 chromosomes, and the flower.
// Chromosomes are drawn at their true relative lengths. Where each region sits on them is illustrative.
import { cells, still, clamp, ease, mix, rnd, cell, halo, stage } from './kit.js';
import { EYE, PETAL, SEAM, LEAF, BUD, TALL } from './bloom.js';
export const MB = [249, 243, 198, 191, 181, 171, 159, 146, 141, 136, 135, 134, 115, 107, 103, 90, 81, 78, 59, 63, 48, 51, 155, 59], CEN = [125, 93.3, 91, 50.4, 48.4, 61, 59.9, 45.6, 49, 40.2, 53.7, 35.8, 17.9, 17.6, 19, 36.6, 24, 17.2, 26.5, 27.5, 13.2, 14.7, 60.6, 12.5], NAME = [...Array(22)].map((_, i) => i + 1 + '').concat('X', 'Y');
const RED = '#c00000', SOFT = '#6b3a12';
// share the regions out by length, three abreast, evenly but not regularly
{ const R = rnd(77), sum = MB.reduce((a, b) => a + b), raw = MB.map(m => m / sum * cells.length), n = raw.map(Math.floor), left = cells.length - n.reduce((a, b) => a + b); raw.map((r, i) => [r - n[i], i]).sort((a, b) => b[0] - a[0]).slice(0, left).forEach(([, i]) => n[i]++);
  const L = [...cells].sort((a, b) => a.r2 - b.r2); let k = 0; n.forEach((m, ch) => { for (let j = 0; j < m; j++) { const c = L[k++], col = j % 3, per = Math.ceil((m - col) / 3); c.ch = ch; c.col = col; c.f = (Math.floor(j / 3) + .15 + .7 * R()) / per; } }); }
cells.forEach(c => { c.lit = +(c.k === 0 ? c.r < .86 : c.r < .16); });                                                      // the example tumor: a responder
export const TALLY = [0, 1].map(k => cells.filter(c => c.k === k && c.lit).length);
// each region keeps one place in the bud and one in the flower. Open ones make the petals and the eye, shut ones the shade and the leaves
{ const R = rnd(919), mixed = L => L.map(v => [R(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]), pick = f => mixed(cells.filter(f)), give = (L, P, on) => L.forEach((c, i) => { c.fl = P[i % P.length]; c.glow = c.fl[2] || [150, 10, 16]; c.leaf = on; });
  give(pick(c => !c.k && c.lit), PETAL); give(pick(c => c.k && c.lit), EYE); give([...pick(c => !c.k && !c.lit), ...pick(c => c.k && !c.lit)], [...mixed(SEAM), ...LEAF]); mixed(cells).forEach((c, i) => c.bud = BUD[i]); }

// one outline, pinched at the centromere
export function chromosome(g, x, y, H, C, a, p) {
  const t = y - 5, b = y + H + 5, z = y + C, r = Math.min(a, (z - t) * .8); g.beginPath(); g.moveTo(x - a, z - p); g.lineTo(x - a, t + r); g.arcTo(x - a, t, x, t, r); g.arcTo(x + a, t, x + a, t + r, r); g.lineTo(x + a, z - p); g.quadraticCurveTo(x + a, z - p * .3, x + a * .5, z); g.quadraticCurveTo(x + a, z + p * .3, x + a, z + p); g.lineTo(x + a, b - a); g.arcTo(x + a, b, x, b, a); g.arcTo(x - a, b, x - a, b - a, a); g.lineTo(x - a, z + p); g.quadraticCurveTo(x - a, z + p * .3, x - a * .5, z); g.quadraticCurveTo(x - a, z - p * .3, x - a, z - p); g.closePath(); g.stroke(); return b;
}

// a bud in plain line: the outline, two edges of the wound petals, and its stem
const girth = t => t < 0 ? .036 + .026 * Math.exp(-(((t + .07) / .05) ** 2)) + .02 * Math.exp(-(((t + .57) / .03) ** 2)) : (.044 + .135 * Math.sin(Math.PI * t ** .86) ** 1.3) * (1 - t ** 6 * .92) * 1.17;
function bud(g, x, y, z, lean, floor) {                                                                                 // x and y: the foot of the bud
  g.save(); g.translate(x, y); g.rotate(lean); const P = (t, k) => [k * z, -(.6 + (t < 0 ? t : t * 1.18)) * z], L = [...Array(61)].map((_, i) => mix(-.6, 1, i / 60));
  g.beginPath(); L.forEach(t => g.lineTo(...P(t, -girth(t)))); L.slice().reverse().forEach(t => g.lineTo(...P(t, girth(t)))); g.closePath(); g.stroke();
  [-1.2, .1, 3.8].forEach(a => { g.beginPath(); let on = 0; for (let i = 0; i <= 60; i++) { const t = .03 + .95 * i / 60, q = a + t * 3.1; if (Math.cos(q) < 0) { on = 0; continue; } const c = P(t, Math.sin(q) * girth(t)); on++ ? g.lineTo(...c) : g.moveTo(...c); } g.stroke(); }); g.restore();
  g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - Math.sin(lean) * z * .5, y + (floor - y) * .4, x - Math.sin(lean) * z * .9, y + (floor - y) * .7, x - Math.sin(lean) * z, floor); g.stroke();
}
export function sequence(cv) {
  const show = { to: 0, from: 0, at: -1e5 }, SPAN = TALL[1] - TALL[0] + 1, Z = 55; let art = {};
  const lay = (w, h) => {
    const m = w <= 720, G = clamp(w * .05, 20, 80), pw = w - G * 2, per = m ? 12 : 24, pitch = pw / per, u = Math.min(m ? 6.4 : 11, pitch * (m ? .225 : .2)), y0 = h * (m ? .235 : .27), k = Math.min(h * (m ? .29 : .55), 720) / 249;
    const ch = i => { const r = Math.floor(i / per); return { x: G + (i % per + .5) * pitch, y: y0 + (r ? 249 * k + (m ? 52 : 0) : 0), h: MB[i] * k, c: CEN[i] * k }; };
    const cx = Math.round(w * (m ? .5 : .665)), b = h * (m ? .50 : .56) / SPAN, by = h * (m ? .245 : .2), f = m ? Math.min(w / 50, h * .0112) : Math.min(h * .0178, w * .4 / 34), fy = h * (m ? .44 : .465);
    const row = m ? [[-.37, .06, .84, -.05], [.37, .035, .88, .06]] : [[-.51, .15, .82, -.07], [-.39, .13, .86, .04], [-.265, .17, .82, -.03], [-.135, .08, .9, .05], [.125, .055, .9, -.04], [.25, .11, .86, .07]];
    return { m, G, pw, pitch, u, ch, cx, b, by, f, fx: Math.round(w * (m ? .5 : .7)), fy, row };
  };
  const fade = (g, w, a, z) => { g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; const D = g.createLinearGradient(0, a, 0, z); D.addColorStop(0, 'rgba(0,0,0,0)'); D.addColorStop(1, '#000'); g.fillStyle = D; g.fillRect(0, a, w, 9999); };
  function lines(w, h, s) {
    const d = Math.min(2, devicePixelRatio || 1), c = document.createElement('canvas'), g = c.getContext('2d'), L = lay(w, h); c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); g.strokeStyle = RED; g.lineWidth = 1.3; g.lineJoin = 'round'; g.globalAlpha = .85;
    if (s === 0) { const y1 = h * (L.m ? .82 : .86); L.row.forEach(([x, y, k, lean]) => { const z = Z * L.b * k; bud(g, L.cx + x * w, L.by + y * h + SPAN * L.b * k, z, lean, h); }); g.beginPath(); g.moveTo(L.cx, L.by + SPAN * L.b); g.lineTo(L.cx - 6, h); g.stroke(); fade(g, w, y1 - h * .14, y1); }
    else if (s === 1) { g.fillStyle = SOFT; g.textAlign = 'center'; g.font = `400 ${L.m ? 12 : 15}px Commissioner`; MB.forEach((_, i) => { const q = L.ch(i), b = chromosome(g, q.x, q.y, q.h, q.c, L.u * 1.5 + (L.m ? 2 : 4), L.u); g.fillText(NAME[i], q.x, b + (L.m ? 16 : 24)); }); }
    else { const X = v => L.fx + v * L.f, Y = v => L.fy + v * L.f; g.beginPath(); g.moveTo(X(0), Y(14)); g.lineTo(X(0), Y(27)); g.lineTo(X(-.5), Math.max(Y(35), L.m ? 0 : h + 9)); [[-23.6, 15.7], [23.6, 17.2]].forEach(([x, y]) => { g.moveTo(X(0), Y(27)); g.quadraticCurveTo(X(x * .46), Y(mix(27, y, .46) + 3), X(x * .9), Y(mix(27, y, .9) + .5)); }); g.stroke(); if (L.m) fade(g, w, Y(28), Y(34)); }
    return c;
  }
  const S = stage(cv, ({ g, w, h }, n) => {
    const L = lay(w, h), key = w + 'x' + h; if (art.key !== key) art = { key, 0: lines(w, h, 0), 1: lines(w, h, 1), 2: lines(w, h, 2) }; const t = n - show.at;
    const pos = (c, s) => {
      if (s === 0) return [L.cx + (c.bud[0] + .5) * L.b, L.by + (c.bud[1] - TALL[0] + .5) * L.b, L.b, 1, c.bud[2]];
      if (s === 1) { const q = L.ch(c.ch); let y = clamp(Math.round(c.f * q.h / L.u) * L.u, L.u * .5, q.h - L.u * .5); if (Math.abs(y - q.c) < L.u) y = q.c + (y < q.c ? -1 : 1) * L.u * 1.1; if (y < 0) y = q.c + L.u * 1.1; return [q.x + (c.col - 1) * L.u, q.y + y, L.u, c.lit, c.glow]; }
      return [L.fx + (c.fl[0] + .5) * L.f, L.fy + (c.fl[1] + .5) * L.f, L.f, c.lit, c.glow];
    };
    [0, 1, 2].forEach(s => { const on = show.to === s ? ease((t - 500) / 900) : show.from === s ? 1 - ease(t / 500) : 0; if (on > 0) { g.globalAlpha = on; g.drawImage(art[s], 0, 0, w, h); } }); g.globalAlpha = 1;
    const P = cells.map(c => {
      const late = show.to === 1 ? c.ch * 16 : show.to === 2 ? Math.hypot(c.fl[0], c.fl[1]) * 22 : (c.bud[1] - TALL[0]) * 3, e = ease((t - c.r * 420 - late) / 1250), a = pos(c, show.from), b = pos(c, show.to), z = 1 + (still ? 0 : .045 * Math.sin(n / 1100 + c.r * 6.3 + c.x * .22));
      return [mix(a[0], b[0], e), mix(a[1], b[1], e), mix(a[2], b[2], e) * z, mix(a[3], b[3], e), e <= 0 ? a[4] : e >= 1 ? b[4] : [0, 1, 2].map(k => mix(a[4][k], b[4][k], e))]; });
    P.forEach(([x, y, u, o, c]) => halo(g, x, y, u * 1.04, o, c, .16)); P.forEach(([x, y, u, o, c]) => cell(g, x, y, u, o, c));
  }, { live: true });
  document.fonts.ready.then(() => { art = {}; S.paint(); });
  return { get stage() { return show.to; }, to(k) { if (k === show.to) return; show.from = show.to; show.to = k; show.at = still ? -1e5 : performance.now(); S.kick(); } };
}
