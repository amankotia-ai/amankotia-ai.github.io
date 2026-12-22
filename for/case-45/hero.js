/* The hero: the slide as a flat print, edge to edge. A lens moves over it and turns the pink into the read; the two panes take what is under the lens and do it for every cell there, then for the whole tumour. */
(() => {
const $ = s => document.querySelector(s), B = '#00378a', TAU = Math.PI * 2, calm = Slide.calm, FONT = '"Special Gothic",Helvetica,sans-serif';
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ez = x => (x = cl(x), x * x * x * (x * (x * 6 - 15) + 10)), mix = (a, b, k) => a + (b - a) * k;
const fly = (a, b, k) => { const z = Math.exp(mix(Math.log(a.z), Math.log(b.z), k)), u = Math.abs(a.z - b.z) < 1e-4 * a.z ? 1 - k : (1 / z - 1 / b.z) / (1 / a.z - 1 / b.z); return { x: b.x + (a.x - b.x) * u, y: b.y + (a.y - b.y) * u, z }; };
const real = (i, j) => { const k = Slide.kind(i, j), b = k & 15; if (!k) return 0; const s = Slide.site(i, j); if (b === 2 || b === 6) return b; return Slide.sd(...s) > 0 ? 1 : b === 1 ? 4 : b; };
const near = (x, y, ok, R = 14) => { let m = 1e9, b = null; for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { const i = Math.floor(x) + u, j = Math.floor(y) + v; if (!ok(real(i, j), i, j)) continue; const s = Slide.site(i, j), d = (s[0] - x) ** 2 + (s[1] - y) ** 2; if (d < m) { m = d; b = [i, j]; } } return b; };
const edgePoint = (x, y) => { for (let n = 0; n < 60; n++) { const s = Slide.sd(x, y), gx = (Slide.sd(x + 1, y) - Slide.sd(x - 1, y)) / 2, gy = (Slide.sd(x, y + 1) - Slide.sd(x, y - 1)) / 2, L = Math.hypot(gx, gy) || 1; if (Math.abs(s) < .05) break; x -= gx / L * cl(s, -2, 2); y -= gy / L * cl(s, -2, 2); } return [x, y]; };

Slide.ready(D => {
const read = (cx, cy, R) => { const n = [0, 0, 0]; let inn = 0, edge = 0; for (let j = Math.floor(cy - R) - 1; j <= cy + R + 1; j++) for (let i = Math.floor(cx - R) - 1; i <= cx + R + 1; i++) { const q = Slide.site(i, j); if (Math.hypot(q[0] - cx, q[1] - cy) > R + .12) continue; const k = real(i, j); if (k === 1) n[0]++; else if (k === 2) { n[1]++; const d = Slide.sd(...q); if (d > 1.1) inn++; else if (d > -2.6) edge++; } else if (k === 3) n[2]++; }
  const [c, m] = n; return [n, ...(!c ? (m ? [`No cancer here, just connective tissue and ${m > 5 ? 'immune cells' : m > 1 ? 'a few immune cells' : 'one immune cell'}.`, 'No cancer'] : ['No cancer here, just connective tissue.', 'No cancer']) : !m ? ['No immune cell has reached this part of the tumour.', 'No immune cells'] : m < 3 ? ['Hardly any immune cells have reached this part of the tumour.', 'Hardly any'] : inn > 2 && inn > m * .35 ? ['Immune cells have got in among the cancer.', 'Inside'] : edge ? [inn ? 'Immune cells line the edge here, and a few have got inside.' : 'Immune cells are gathered at the edge of the tumour.', 'At the edge'] : inn ? ['A few immune cells have got into the tumour.', 'Inside'] : ['Immune cells are close by, but kept out of the tumour.', 'Shut out'])]; };


const P = D.places, c = $('#tumour'), box = $('#read'), [line, tally] = box.children, num = [...tally.querySelectorAll('b')];
const E = edgePoint(...P[1]), C = Slide.site(...near(E[0], E[1], k => k === 1, 9)); let L = [...E], dir = 1, slip = 0, ptr = null, show = 0, cur = null, link = null, grown = 0, age = 9, said = '', held = 9, at = [1e9, 0];
/* The two panes. Both take what the lens is on and do at scale what it does once.
   around: every cancer cell under the lens, placed by its true distance and direction from its nearest immune cell.
   across: the whole tumour, with every place that reads the same way as the lens lit in stain. */
const lookAt = { L, R: 0, cur: null, link: null, brief: '', hot: false }, PINK = '#d6307c';
const links = new Map(), linkOf = (i, j) => { const k = j * 1536 + i; if (!links.has(k)) { const m = Slide.nearest(i, j), a = Slide.site(i, j), b = m && Slide.site(...m.at); links.set(k, m ? { um: m.um, a: Math.atan2(a[1] - b[1], a[0] - b[0]) } : null); } return links.get(k); };
/* the outline of everything above a level in a grid of values, as smooth closed loops (marching squares, inside on the left) */
const outline = (F, W, H, lv, x, s) => { const next = new Map(), at = (i, j) => F[j * W + i], id = (i, j, v) => (j * W + i) * 2 + v, pt = k => { const v = k & 1, n = k >> 1, i = n % W, j = (n - i) / W, a = at(i, j), b = v ? at(i, j + 1) : at(i + 1, j), t = (lv - a) / (b - a); return v ? [i * s, (j + t) * s] : [(i + t) * s, j * s]; };
  for (let j = 0; j < H - 1; j++) for (let i = 0; i < W - 1; i++) { const c = (at(i, j) > lv) | (at(i + 1, j) > lv) << 1 | (at(i + 1, j + 1) > lv) << 2 | (at(i, j + 1) > lv) << 3; if (!c || c === 15) continue; const T = id(i, j, 0), R = id(i + 1, j, 1), D = id(i, j + 1, 0), L = id(i, j, 1), E = [, [L, T], [T, R], [L, R], [R, D], [L, T, R, D], [T, D], [L, D], [D, L], [D, T], [T, R, D, L], [D, R], [R, L], [R, T], [T, L]][c]; for (let n = 0; n < E.length; n += 2) next.set(E[n], E[n + 1]); }
  x.beginPath(); while (next.size) { const loop = []; let k = next.keys().next().value; while (next.has(k)) { const n = next.get(k); next.delete(k); loop.push(pt(k)); k = n; } if (loop.length < 3) continue; let p = loop[loop.length - 1]; x.moveTo((p[0] + loop[0][0]) / 2, (p[1] + loop[0][1]) / 2); loop.forEach((q, n) => { const r = loop[(n + 1) % loop.length]; x.quadraticCurveTo(q[0], q[1], (q[0] + r[0]) / 2, (q[1] + r[1]) / 2); }); x.closePath(); } };
(() => { const live = new Map(); let at = [1e9, 0, 0], wait = 0, mid = 0, seen = 0, some = false, bed = null, size = '', F = null, W = 0, H = 0; const G = 4;
  const reach = um => Math.min(.99, um / (um + 34) * 1.24), rnd = n => { n = Math.sin(n * 127.1 + 11.7) * 43758.5453; return n - Math.floor(n); };
  /* the ground: soft bands at 25, 50 and 100 µm and on out to the edges, engraved with short strokes that run round the middle */
  const ground = (v, X, Y, R) => { const c = document.createElement('canvas'); c.width = v.c.width; c.height = v.c.height; const x = c.getContext('2d'); x.setTransform(v.D, 0, 0, v.D, 0, 0); x.fillStyle = '#f3f6fa'; x.fillRect(0, 0, v.w, v.h);
    [[1.42, '#ebf0f7'], [reach(100), '#e0e8f2'], [reach(50), '#d2ddec'], [reach(25), '#c1d0e6']].forEach(([r, f]) => { x.fillStyle = f; x.beginPath(); x.arc(X, Y, R * r, 0, TAU); x.fill(); });
    x.lineCap = 'round'; x.strokeStyle = B; let n = 0; for (let r = R * .2; r < Math.hypot(v.w, v.h) * .56; r += 5.2) { let a = rnd(r) * TAU; const end = a + TAU; while (a < end) { const l = (7 + 34 * rnd(++n)) / r, g = (5 + 26 * rnd(++n)) / r; x.globalAlpha = (.055 + .11 * rnd(++n)) * Math.max(0, Math.min(1, (v.h - 58 - (Y + Math.sin(a + l / 2) * r)) / 34)); x.lineWidth = .7 + .5 * rnd(++n); x.beginPath(); x.arc(X, Y, r + 2.4 * (rnd(++n) - .5), a, Math.min(a + l, end)); x.stroke(); a += l + g; } } return c; };
  Slide.view($('#around'), (v, dt) => { const x = v.x; if (!lookAt.R) { x.fillStyle = '#f3f6fa'; x.fillRect(0, 0, v.w, v.h); return; } wait += dt;
    if (wait > .06 && Math.hypot(lookAt.L[0] - at[0], lookAt.L[1] - at[1]) > .04 || at[2] !== lookAt.R) { at = [...lookAt.L, lookAt.R]; wait = 0; const now = new Set(), all = [];
      for (let j = Math.floor(at[1] - at[2]) - 1; j <= at[1] + at[2] + 1; j++) for (let i = Math.floor(at[0] - at[2]) - 1; i <= at[0] + at[2] + 1; i++) { if (real(i, j) !== 1) continue; const s = Slide.site(i, j); if (Math.hypot(s[0] - at[0], s[1] - at[1]) > at[2] + .12) continue; const l = linkOf(i, j); if (!l) continue; const k = j * 1536 + i; now.add(k); all.push(l.um); if (!live.has(k)) live.set(k, { ...l, t: 0, on: 1, k }); live.get(k).on = 1; }
      live.forEach((d, k) => { if (!now.has(k)) d.on = 0; }); some = all.length > 0; if (some) { all.sort((a, b) => a - b); mid = all[all.length >> 1]; } }
    if (some) seen = seen && !calm ? seen + (mid - seen) * (1 - Math.exp(-dt * 7)) : mid;
    const tall = v.h > v.w * 1.15, R = Math.min(v.h * .385, v.w * .43), X = v.w / 2, Y = v.h / 2, key = [v.c.width, v.c.height].join(), dot = Math.max(2.3, R * .03), pts = [];
    if (key !== size) { size = key; bed = ground(v, X, Y, R); W = Math.ceil(v.w / G) + 1; H = Math.ceil(v.h / G) + 1; F = new Float32Array(W * H); }
    x.drawImage(bed, 0, 0, v.w, v.h);
    live.forEach((d, k) => { d.t += ((d.on ? 1 : 0) - d.t) * (calm ? 1 : 1 - Math.exp(-dt * 7)); if (!d.on && d.t < .02) return live.delete(k); const r = R * reach(d.um) * (.5 + .5 * d.t); pts.push([X + Math.cos(d.a) * r, Y + Math.sin(d.a) * r, d.t, k]); });
    /* fine lines out from the immune cell to every cancer cell */
    x.strokeStyle = B; x.lineWidth = .9; pts.forEach(([a, b, t]) => { x.globalAlpha = .34 * t; x.beginPath(); x.moveTo(X, Y); x.lineTo(a, b); x.stroke(); }); x.globalAlpha = 1;
    /* the cancer cells run together into one body: a pink edge, then blues that deepen where they crowd */
    F.fill(0); const s = R * .08, n = Math.ceil(s * 2.9 / G); pts.forEach(([a, b, t]) => { const i0 = Math.round(a / G), j0 = Math.round(b / G); for (let j = Math.max(1, j0 - n); j <= Math.min(H - 2, j0 + n); j++) for (let i = Math.max(1, i0 - n); i <= Math.min(W - 2, i0 + n); i++) F[j * W + i] += t * Math.exp(-((i * G - a) ** 2 + (j * G - b) ** 2) / (2 * s * s)); });
    [[.42, '#d2dff2'], [.66, '#9db7dd'], [1, '#6a90ca'], [1.6, '#3a68b2'], [2.5, '#174b9c'], [3.8, '#00378a']].forEach(([l, f]) => { outline(F, W, H, l, x, G); x.fillStyle = f; x.fill(); if (l === .42) { x.strokeStyle = '#f58cc4'; x.lineWidth = Math.max(1.8, R * .02); x.stroke(); } });
    x.save(); outline(F, W, H, .5, x, G); x.clip(); x.strokeStyle = '#fff'; x.lineWidth = 1; [25, 50, 100].forEach(um => { x.globalAlpha = .5; x.beginPath(); x.arc(X, Y, R * reach(um), 0, TAU); x.stroke(); }); x.lineWidth = .8; pts.forEach(([a, b, t]) => { x.globalAlpha = .3 * t; x.beginPath(); x.moveTo(X, Y); x.lineTo(a, b); x.stroke(); }); x.restore();
    x.fillStyle = '#fff'; pts.forEach(([a, b, t, k]) => { const g = dot * t; x.beginPath(); x.ellipse(a, b, g * (.78 + .22 * rnd(k % 7919)), g * .6, rnd(k % 9973) * TAU, 0, TAU); x.fill(); });
    /* the one pair the lens is measuring, in the same pink */
    if (lookAt.cur && lookAt.link) { const l = linkOf(...lookAt.cur), r = l && R * reach(l.um); if (l) { const a = X + Math.cos(l.a) * r, b = Y + Math.sin(l.a) * r; for (const [w, f] of [[6, '#fff'], [2.8, PINK]]) { x.lineCap = 'round'; x.strokeStyle = f; x.lineWidth = w; x.beginPath(); x.moveTo(X, Y); x.lineTo(a, b); x.stroke(); } x.fillStyle = '#fff'; x.beginPath(); x.arc(a, b, dot + 3.6, 0, TAU); x.fill(); x.fillStyle = PINK; x.beginPath(); x.arc(a, b, dot + 1.6, 0, TAU); x.fill(); } }
    const c = R * .125; x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, c + Math.max(3, c * .24), 0, TAU); x.fill(); x.fillStyle = B; x.beginPath(); x.arc(X, Y, c, 0, TAU); x.fill(); x.fillStyle = '#99afd0'; x.beginPath(); x.arc(X - c * .34, Y - c * .34, c * .24, 0, TAU); x.fill();
    caption(x, v, some ? Math.round(seen) + ' µm' : 'None', some ? ['typical gap to an immune cell', 'typical gap'] : ['no cancer cells here', 'no cancer here'], B, '#4a4f58'); });
})();
/* one line along the bottom, or the figure over its words where the pane is tall and narrow */
function caption(x, v, big, lines, c1, c2) { const tall = v.h > v.w * 1.15, p = tall ? 16 : 22, y = v.h - (tall ? 15 : 18); x.textAlign = 'left'; x.fillStyle = c1; x.font = `30px ${FONT}`; x.fillText(big, p - 1, tall ? y - 21 : y); const at = tall ? p : p + x.measureText(big).width + 9; x.fillStyle = c2; x.font = `${tall ? 14 : 15}px ${FONT}`; x.fillText(lines.find(l => at + x.measureText(l).width <= v.w - p + 6) || lines[lines.length - 1], at, y); }
(() => { const G = 8, W = 192, H = 112, tile = new Uint8Array(W * H), GROUP = { 'No cancer': 1, 'Inside': 2, 'At the edge': 3, 'Shut out': 4, 'Hardly any': 4, 'No immune cells': 4 }, tally = [0, 0, 0, 0, 0], masks = []; let row = 0, base = null, lit = null, size = '', want = 0, layers = [], shown = 0, X0 = 0, Y0 = 0;
  /* read the whole slide once, a few rows at a time, with the same reader the lens uses */
  const scan = () => { const t = performance.now(); while (row < H && performance.now() - t < 7) { for (let i = 0; i < W; i++) { const x = (i + .5) * G, y = (row + .5) * G; if (!Slide.kind(x | 0, y | 0)) continue; const g = GROUP[read(x, y, 5.6)[2]] || 1; tile[row * W + i] = g; tally[g]++; } row++; } if (row < H) return setTimeout(scan, 12);
    for (let g = 1; g < 5; g++) { const c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'), d = q.createImageData(W, H); for (let i = 0; i < W * H; i++) if (tile[i] === g) d.data[i * 4 + 3] = 255; q.putImageData(d, 0, 0); masks[g] = c; } };
  setTimeout(scan, 900);
  Slide.view($('#across'), (v, dt) => { const x = v.x, small = v.w < 270, foot = v.h > v.w * 1.15 ? 62 : 48, z = Math.min(v.w * .9 / 1330, (v.h - foot + 4) / 830), key = [v.w, v.h, v.D].join();
    v.cam = { x: 768, y: 448 + (foot / 2 - (small ? 4 : 8)) / z, z };
    if (key !== size) { size = key; const mk = o => { const c = document.createElement('canvas'); c.width = v.c.width; c.height = v.c.height; const q = c.getContext('2d'); q.setTransform(v.D, 0, 0, v.D, 0, 0); Slide.paint(q, 0, 0, v.w, v.h, v.D, { ...v.cam, ...o }); return c; }; base = mk({ flip: 1 }); lit = mk({ stain: 1, back: 1 }); layers = []; want = 0; }
    x.fillStyle = B; x.fillRect(0, 0, v.w, v.h); x.globalAlpha = .42; x.drawImage(base, 0, 0, v.w, v.h); x.globalAlpha = 1;
    const g = GROUP[lookAt.brief] || 0; X0 = v.X(lookAt.L[0]); Y0 = v.Y(lookAt.L[1]);
    if (g && g !== want && masks[g]) { want = g; const c = document.createElement('canvas'); c.width = v.c.width; c.height = v.c.height; const q = c.getContext('2d'); q.setTransform(v.D, 0, 0, v.D, 0, 0); q.imageSmoothingQuality = 'high'; for (const [a, b] of [[0, 0], [.8, 0], [-.8, 0], [0, .8], [0, -.8]]) q.drawImage(masks[g], v.X(a * G), v.Y(b * G), W * G * z, H * G * z); q.globalCompositeOperation = 'source-in'; q.drawImage(lit, 0, 0, v.w, v.h); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(255,150,205,.62)'; q.fillRect(0, 0, v.w, v.h); layers.push({ c, t: calm ? 9 : 0, X: X0, Y: Y0 }); if (layers.length > 3) layers.shift(); }
    /* it spreads out from where the lens is: the same question, asked of the rest of the tumour */
    layers.forEach((l, i) => { l.t += dt; const top = i === layers.length - 1, r = ez(l.t / 1.5) * Math.hypot(v.w, v.h); if (!top) { const n = layers[i + 1]; l.r = ez(n.t / 1.5) * Math.hypot(v.w, v.h); } x.save(); x.beginPath(); if (!top) { x.rect(0, 0, v.w, v.h); x.arc(layers[i + 1].X, layers[i + 1].Y, Math.max(.1, l.r), 0, TAU, true); x.clip('evenodd'); } x.beginPath(); x.arc(l.X, l.Y, Math.max(.1, r), 0, TAU); x.clip(); x.drawImage(l.c, 0, 0, v.w, v.h); x.restore(); if (top && l.t < 1.2 && !calm) { x.globalAlpha = .7 * (1 - l.t / 1.2); x.strokeStyle = '#fff'; x.lineWidth = 1.2; x.beginPath(); x.arc(l.X, l.Y, r, 0, TAU); x.stroke(); x.globalAlpha = 1; } });
    while (layers.length > 1 && layers[1].t > 1.6) layers.shift();
    x.strokeStyle = B; x.lineWidth = 5; x.beginPath(); x.arc(X0, Y0, 8, 0, TAU); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 2.2; x.beginPath(); x.arc(X0, Y0, 8, 0, TAU); x.stroke();
    const all = tally[2] + tally[3] + tally[4], pc = want ? (want === 1 ? tally[1] / (all + tally[1]) : tally[want] / all) * 100 : 0; shown += (pc - shown) * (calm ? 1 : 1 - Math.exp(-dt * 5));
    if (want) caption(x, v, Math.round(shown) + '%', want === 1 ? ['of the slide has no cancer in it', 'of the slide is like this', 'has no cancer'] : ['of the whole tumour reads the same', 'of the tumour is the same', 'reads the same'], '#fff', '#ccd7e8'); });
})();

/* the menu sits in the picture: the stain deepens behind it, over the lens too, so white words always read */
const nav = $('.nav');
const shade = v => { const x = v.x, n = nav.offsetHeight, h = n * 2.5, g = x.createLinearGradient(0, 0, 0, h); [[0, .86], [.2, .8], [.4, .62], [.6, .34], [.8, .1], [1, 0]].forEach(([p, a]) => g.addColorStop(p, `rgba(74,34,128,${a})`)); x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = g; x.fillRect(0, 0, v.w, h); x.restore(); };
{ const card = $('#read'), on = () => { document.body.classList.toggle('over', $('#top').getBoundingClientRect().bottom > nav.offsetHeight); card.classList.toggle('away', !!card.offsetParent && card.getBoundingClientRect().top < nav.offsetHeight + 6); }; addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); on(); }
Slide.view(c, (v, dt) => {
  const top = nav.offsetHeight, side = $('.panes').offsetWidth, big = v.w > 720, x = v.x, zf = big ? Math.max(7.4, v.w / 175) : 6.6, zl = big ? Math.max(29, v.w / 48) : 25.8, R = big ? Math.min((v.h - top) * .37, (v.w - side) * .2, 235) : Math.min(v.h * .28, 118), k = calm ? 1 : ez(v.t / 5);
  const cam = fly({ x: C[0], y: C[1], z: Math.min(v.w, v.h) * .2 }, { x: C[0] + (big ? 6 : 0), y: C[1], z: zf }, k);
  cam.y -= top * .56 / cam.z;
  cam.x += side / 2 / cam.z;
  v.cam = { ...cam, stain: 1, art: 1 }; v.draw(); if (k < .92) { shade(v); if (ptr) v.t += dt * 3; return; } show = calm ? 1 : Math.min(1, show + dt / .7); held += dt; age += dt;
  const Rc = R / zl;
  if (ptr) { const a = 1 - Math.exp(-dt * 9); L[0] += (v.wx(ptr[0]) - L[0]) * a; L[1] += (v.wy(ptr[1]) - L[1]) * a; }
  else if (!calm) { const gx = Slide.sd(L[0] + .7, L[1]) - Slide.sd(L[0] - .7, L[1]), gy = Slide.sd(L[0], L[1] + .7) - Slide.sd(L[0], L[1] - .7), g = Math.hypot(gx, gy) || 1, s = Slide.sd(...L), sp = 1.5 * dt; L[0] += -gy / g * dir * sp - gx / g * cl(s, -3, 3) * dt; L[1] += gx / g * dir * sp - gy / g * cl(s, -3, 3) * dt; slip -= dt; const X = v.X(L[0]), Y = v.Y(L[1]); if (slip < 0 && (X < R * 1.1 || X > v.w - side - R * 1.1 || Y < R * 1.1 || Y > v.h - R * 1.1)) { dir = -dir; slip = 4; } }
  /* one cancer cell near the middle, and the immune cell nearest to it */
  if (age > (ptr ? .45 : 2.8) || !cur || Math.hypot(cur[0] + .5 - L[0], cur[1] + .5 - L[1]) > Rc * .7) { const n = near(L[0], L[1], q => q === 1, 5), m = n && Slide.nearest(...n), q = m && Slide.site(...m.at); if (!m || Math.hypot(q[0] - L[0], q[1] - L[1]) > Rc * .86) cur = link = null; else if (String(n) !== String(cur)) { cur = n; link = m; grown = 0; } age = 0; }
  grown = calm ? 1 : Math.min(1, grown + dt / .5);
  const X = v.X(L[0]), Y = v.Y(L[1]), r = R * ez(show); Object.assign(lookAt, { L, R: Rc, cur, link }); if (r < 3) return shade(v); const px = a => (a - L[0]) * zl + X, py = a => (a - L[1]) * zl + Y;
  x.save(); x.shadowColor = 'rgba(50,10,70,.42)'; x.shadowBlur = 44; x.shadowOffsetY = 16; x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, r + 7, 0, TAU); x.fill(); x.restore();
  x.save(); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.clip(); v.part(X - r, Y - r, r * 2, r * 2, { x: L[0], y: L[1], z: zl });
  if (link) { const p = Slide.site(...cur), q = Slide.site(...link.at), g = ez(grown), x1 = px(p[0]), y1 = py(p[1]), x2 = mix(x1, px(q[0]), g), y2 = mix(y1, py(q[1]), g); for (const [w, s] of [[7, '#fff'], [2.6, '#d6307c']]) { x.lineCap = 'round'; x.strokeStyle = s; x.lineWidth = w; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); } x.fillStyle = '#d6307c'; x.beginPath(); x.arc(x1, y1, 5, 0, TAU); x.fill(); x.globalAlpha = g; x.strokeStyle = '#d6307c'; x.lineWidth = 2.6; x.beginPath(); x.arc(px(q[0]), py(q[1]), zl * .3 + 5, 0, TAU); x.stroke();
    const t = link.um.toFixed(0) + ' µm'; x.font = `${big ? 17 : 15}px ${FONT}`; const w = x.measureText(t).width + 18, h = 28, side = px(q[0]) >= x1 ? -1 : 1, bx = cl(x1 + side * (w / 2 + 22), X - r * .72, X + r * .72 ) - w / 2, by = y1 - h / 2; x.fillStyle = '#d6307c'; x.beginPath(); x.roundRect(bx, by, w, h, 6); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText(t, bx + w / 2, by + 19.5); x.globalAlpha = 1; }
  x.restore(); x.strokeStyle = B; x.lineWidth = 2; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.stroke();
  shade(v);
  /* the read, in words */
  if (Math.hypot(L[0] - at[0], L[1] - at[1]) > .05) { at = [...L]; const [n, s, br] = read(...L, Rc); at.b = br; n.forEach((q, i) => { if (num[i].textContent !== String(q)) num[i].textContent = q; }); at.s = s; box.classList.add('on'); }
  if (at.s && at.s !== said && held > (ptr ? .35 : 1.2)) { said = at.s; lookAt.brief = at.b; held = 0; line.textContent = said; if (!calm) line.animate([{ opacity: .15 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' }); }
});
const set = e => { const r = c.getBoundingClientRect(); ptr = [e.clientX - r.left, e.clientY - r.top]; }; let lift = 0;
c.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') set(e); }); c.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; set(e); clearTimeout(lift); lift = setTimeout(() => { ptr = null; L = [...edgePoint(...L)]; }, 5000); });
c.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { ptr = null; L = [...edgePoint(...L)]; } });
});
})();
