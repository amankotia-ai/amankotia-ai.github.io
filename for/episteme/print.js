// What is printed on the report. One thing to a fold: the answer, the score, the regions.
// Two settings, large and small, so the type is never tiny: under 520 px wide the letter is longer and its type is bigger.
import { cells, META, INK, cell, halo, ramp, rgb, clamp } from './kit.js';
import './test.js';
export const REPORTS = [
  { call: 'Responder', score: .73, say: ['The open regions match those of', 'tumors that respond to chemotherapy.'] },
  { call: 'Non-responder', score: .44, a: .27, b: .78, say: ['The open regions match those of tumors', 'that do not respond to chemotherapy.'] }];
// report 0 is the tumor from the test section, report 1 is another one
export const isOpen = (c, r) => r ? c.r2 < REPORTS[1][c.k ? 'b' : 'a'] : !!c.lit;
export const count = (r, k) => cells.filter(c => c.k === k && isOpen(c, r)).length;
export const small = W => W < 520;
export const tall = W => W * (small(W) ? 1.66 : 1.294);
const SOFT = rgb(INK, .68), FULL = rgb(INK), HEAD = '440 1px "Commissioner Open"';
const SET = {
  large: { w: 640, m: 44, logo: [41, 36, 40], tag: [15, 62], word: [70, 176], say: [17, 214, 25], big: [118, 164], label: 15, num: 40, row: 142, tick: 40, organ: [356, 26], big2: 34, note: 15, lead: 20 },
  small: { w: 350, m: 22, logo: [20, 20, 28], tag: [12.5, 39], word: [39, 112], say: [14.5, 139, 20], big: [70, 96], label: 14, num: 30, row: 104, tick: 32, organ: [226, 14], note: 14, lead: 21 } };
export const fonts = () => Promise.all([document.fonts.load(HEAD.replace('1px', '40px')), document.fonts.load('400 16px Commissioner'), document.fonts.load('500 16px Commissioner')]);
export function front(g, W, r, logo) {
  const sm = small(W), S = SET[sm ? 'small' : 'large'], k = W / S.w, F = tall(W) / k / 3, R = S.w - S.m, d = REPORTS[r], n = [count(r, 0), count(r, 1)];
  const say = (s, x, y, z, c = SOFT, a = 'left', w = 400) => { g.font = `${w} ${z}px Commissioner`; g.fillStyle = c; g.textAlign = a; g.fillText(s, x, y); return g.measureText(s).width; };
  g.save(); g.scale(k, k); g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.fillRect(0, 0, S.w, F * 3 + 2);
  // the answer
  if (logo) g.drawImage(logo, S.logo[0], S.logo[1], S.logo[2] * logo.naturalWidth / logo.naturalHeight, S.logo[2]);
  say('PancEpistemeDx™ sample report', R, S.tag[1], S.tag[0], SOFT, 'right');
  g.save(); g.font = HEAD.replace('1px', S.word[0] + 'px'); g.letterSpacing = -.022 * S.word[0] + 'px'; g.fillStyle = FULL; g.textAlign = 'left'; g.fillText(d.call, S.m - S.word[0] * .05, S.word[1]); g.restore();
  d.say.forEach((l, i) => say(l, S.m, S.say[1] + i * S.say[2], S.say[0]));
  const bx = R - S.big[0] / 2; if (!r) { halo(g, bx, S.big[1], S.big[0] * .82, 1, [236, 74, 44], .22); cell(g, bx, S.big[1], S.big[0] * .95, 1, [236, 74, 44]); } else cell(g, R - S.big[0] * .12, S.big[1], S.big[0], 0, [236, 74, 44]);
  // the score: thirty cells, 0.30 to 0.90, two hundredths each
  const y1 = F + S.row, u = (R - S.m) / 30, at = (d.score - .3) / .02;
  say('Accessibility score', S.m, F + S.row - S.num * 1.15, S.label); say(d.score.toFixed(2), R, F + S.row - S.num * 1.1, S.num, FULL, 'right', 500);
  for (let i = 0; i < 30; i++) cell(g, S.m + (i + .5) * u, y1, u * .96, clamp(at - i) > .3 ? 1 : 0, ramp(i / 29));
  g.fillStyle = FULL; g.fillRect(S.m + 15 * u - .75, y1 - u * 1.25, 1.5, u * 2.5);
  say('0.30', S.m, y1 + S.tick, S.label); say('0.60 cutoff', S.m + 15 * u, y1 + S.tick, S.label, SOFT, 'center'); say('0.90', R, y1 + S.tick, S.label, SOFT, 'right');
  // the regions, on the pancreas
  const [ow, oy] = S.organ, z = ow / META.w, ox = sm ? (S.w - ow) / 2 : R - ow, top = F * 2 + oy;
  cells.forEach(c => { const o = +isOpen(c, r), x = ox + (c.x + .5) * z, y = top + (c.y + .5) * z; halo(g, x, y, z * 1.02, o, c.c, .16); });
  cells.forEach(c => cell(g, ox + (c.x + .5) * z, top + (c.y + .5) * z, z, +isOpen(c, r), c.c));
  if (sm) [['Open in tumors that respond', 723], ['Open in tumors that resist', 369]].forEach(([t, q], i) => { const y = top + ow * META.h / META.w + 24 + i * S.lead, w = say(` of ${q}`, R, y, S.note, SOFT, 'right'); say(t, S.m, y, S.note); say(String(n[i]), R - w, y, S.note, FULL, 'right', 500); });
  else [['of 723 regions open in', 'tumors that respond'], ['of 369 regions open in', 'tumors that resist']].forEach((t, i) => { const y = F * 2 + 62 + i * 104; say(String(n[i]), S.m - 1, y, S.big2, FULL, 'left', 500); t.forEach((l, j) => say(l, S.m, y + 25 + j * S.lead, S.note)); });
  g.restore(); return k;
}
// the outside: shut cells on red, the way an envelope is lined so nobody can read through it. It says whose it is and no more
export function back(g, W, logo) {
  const sm = small(W), F = tall(W) / 3, u = W / (sm ? 34 : 50), r = u * .15; g.fillStyle = '#c00000'; g.fillRect(0, 0, W, F * 2); g.fillStyle = '#86000a';
  for (let y = u / 2; y < F * 2; y += u) for (let x = u / 2; x < W; x += u) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  const lh = u * 5, lw = u * 13, x = W - lw - u * 3, y = Math.round(F / u - 8) * u; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x, y, lw, lh, u * .27); g.fill();
  if (logo) { const h = lh * .62, w = h * logo.naturalWidth / logo.naturalHeight; g.drawImage(logo, x + (lw - w) / 2, y + (lh - h) / 2, w, h); }
}
