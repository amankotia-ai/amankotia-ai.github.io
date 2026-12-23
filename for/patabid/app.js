(async () => {
  const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)], M = window.MODEL, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), seg = (p, a, b) => cl((p - a) / (b - a)), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  const cv = $('#gl'), ov = $('#over'), x = ov.getContext('2d'), stage = $('#stage'), shot = $('#shot'), says = $$('.say,.bid'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, Q = new URLSearchParams(location.search);
  const usd = v => '$' + Math.round(v).toLocaleString('en-US'), PEN = '#ec5f12', INK = '#14171c';

  // ---------- what gets counted, in the order the camera meets it: this room, this floor, then down the building
  const fix = M.fix.map((f, i) => ({ k: f[0], r: f[1], x: f[2], y: f[3], z: f[4], w: f[5], d: f[6], i, f: M.rooms[f[1]][0] }));
  const order = [...fix].sort((a, b) => (b.r === M.hero) - (a.r === M.hero) || b.f - a.f || a.r - b.r || a.y - b.y || a.x - b.x); order.forEach((f, n) => f.n = n); const perRoom = {}; fix.forEach(f => perRoom[f.r] = (perRoom[f.r] || 0) + 1);
  const inHero = fix.filter(f => f.r === M.hero).length, inTop = fix.filter(f => f.f === 3).length, all = fix.length, first = {}, last = {}; order.forEach(f => { first[f.r] ??= f.n; last[f.r] = f.n + 1; });
  const one = fix.filter(f => f.r === M.hero).sort((a, b) => Math.hypot(a.x - 42, a.y - 4.05) - Math.hypot(b.x - 42, b.y - 4.05))[0];
  const T = { A1: ['Recessed, 2 by 4', 214.6], L2: ['Linear', 268.35], P1: ['Pendant', 187.2], H1: ['High bay', 241.75], S1: ['Stair light', 163.9] };
  // one light, taken apart. prices from two suppliers
  const PARTS = [['Fixture, 2 by 4', 133.05, 129.9, 18], ['BX whip, 3 m', 9.45, 9.3, 0], ['Box and cover', 5.62, 5.75, 21], ['Two connectors', 1.88, 1.96, 20], ['Four support wires', 4.8, 4.64, 22], ['Labour, 39 min', 59.8, 59.8, 0]];
  const GROUP = [[16, 19], [23, 23], [21, 21], [20, 20], [22, 22], [0, 0]]; let sum = 0, shop = 0, markup = 12, extra = 0; const each = v => PARTS.reduce((a, p) => a + p[1 + v], 0);

  // ---------- the model file, with fixtures renumbered and the taken-apart light added
  const raw = await (await fetch('/for/patabid/model.bin')).arrayBuffer(), add = [], P = (k, s, a, b) => add.push([k, s, a, b]), bx = one.x, by = one.y, bz = one.z;
  const box = (s, x0, y0, z0, x1, y1, z1) => P(0, s, [bx + x0, by + y0, bz + z0], [bx + x1, by + y1, bz + z1]), rod = (s, ax, px, py, pz, r, l) => { const a = [px - r, py - r, pz - r], b = [px + r, py + r, pz + r]; a[ax] = [px, py, pz][ax]; b[ax] = a[ax] + l; P(1 + ax, s, a.map((v, i) => v + [bx, by, bz][i]), b.map((v, i) => v + [bx, by, bz][i])); };
  box(16, -.585, -.285, 0, .585, .285, .008); for (const s of [-1, 1]) { box(16, -.605, s * .295 - .01, -.004, .605, s * .295 + .01, .014); box(16, s * .595 - .01, -.285, -.004, s * .595 + .01, .285, .014); }
  for (let j = -1; j < 2; j++) { box(17, -.56, j * .18 - .024, .03, .56, j * .18 + .024, .036); for (let i = 0; i < 24; i++) box(17, -.545 + i * .0465, j * .18 - .008, .036, -.525 + i * .0465, j * .18 + .008, .042); }
  box(18, -.6, -.3, .1, .6, .3, .108); for (const s of [-1, 1]) { box(18, -.6, s * .297 - .003, .012, .6, s * .297 + .003, .1); box(18, s * .597 - .003, -.294, .012, s * .597 + .003, .294, .1); for (const u of [-.42, -.14, .14, .42]) box(18, u - .03, s * .24 - .012, .108, u + .03, s * .24 + .012, .116); } for (const u of [-.3, .3]) box(18, u - .006, -.29, .108, u + .006, .29, .114);
  box(19, -.42, -.045, .118, -.02, .045, .166); box(19, -.46, -.03, .116, -.42, .03, .122); box(19, -.02, -.03, .116, .02, .03, .122); box(19, -.32, -.035, .166, -.12, .035, .168); for (const u of [-.44, 0]) rod(19, 2, u, 0, .122, .008, .006);
  rod(18, 2, .3, .05, .108, .026, .05); rod(18, 2, .3, .05, .158, .032, .014); rod(20, 0, .72, .1, .76, .026, .05); rod(20, 0, .706, .1, .76, .032, .014);
  box(21, .77, .045, .705, .88, .155, .815); box(21, .765, .04, .815, .885, .16, .822); for (const u of [.8, .85]) rod(21, 2, u, u > .82 ? .06 : .14, .822, .006, .004); rod(21, 1, .825, .036, .76, .018, .01);
  for (const s of [-1, 1]) for (const u of [-1, 1]) rod(22, 2, s * .57, u * .27, .108, .0035, .95);
  const ST = 20, n0 = raw.byteLength / ST, bin = new ArrayBuffer(raw.byteLength + add.length * ST), by8 = new Uint8Array(bin), dv = new DataView(bin); by8.set(new Uint8Array(raw)); let q = 0;
  for (let i = 0; i < n0; i++) { const o = i * ST; if (dv.getUint8(o + 17) === 1) dv.setUint16(o + 12, 50000 + fix[q++].n, true); else if (dv.getUint16(o + 12, true) >= 50000) dv.setUint16(o + 12, dv.getUint16(o + 12, true) - 45000, true); if (dv.getUint8(o + 16) === 255 && dv.getInt16(o + 8, true) <= -20) dv.setUint8(o + 17, 9); }
  const bare = [401, 303, 201].map(n => M.rooms.find(r => r[6] === n));
  for (let i = 0; i < n0; i++) { const o = i * ST, g = j => dv.getInt16(o + j * 2, true) / 400; if (bare.some(r => dv.getUint8(o + 15) === r[0] && r[1] === 'lab' && g(0) >= r[2] && g(3) <= r[4] && g(4) < 8.1 && g(2) > r[0] * M.FH + 1.35 && g(5) < r[0] * M.FH + 2.72 && (g(1) > 7.3 || g(4) - g(1) < .12 && g(3) - g(0) < .12)) || dv.getUint8(o + 17) === 7 && bare.some(r => dv.getUint8(o + 15) === r[0] && g(0) > r[2] && g(3) < r[4] && g(1) > 7.8 && g(2) > r[0] * M.FH + .8)) for (let j = 0; j < 3; j++) dv.setInt16(o + 6 + j * 2, dv.getInt16(o + j * 2, true), true); }
  const q202 = M.rooms.find(r => r[6] === 202); for (let i = 0; i < n0; i++) { const o = i * ST, g = j => dv.getInt16(o + j * 2, true) / 400, w = g(3) - g(0); if (dv.getUint8(o + 15) !== 1 || dv.getUint8(o + 17) !== 7 || g(0) < q202[2] + 3 || g(3) > q202[4] - 3 || g(1) < 7.8 || g(2) < 4.9) continue; const S = (j, v) => dv.setInt16(o + j * 2, Math.round(v * 400), true);
    if (g(5) - g(2) < .1) { S(0, 14.86); S(3, 21.14); S(2, 4.86); S(5, 4.9); } else if (w > 3) { S(0, 14.9); S(3, 21.1); S(2, 4.9); S(5, 6.75); } else { S(3, g(0)); S(4, g(1)); S(5, g(2)); } }
  add.forEach(([k, s, a, b], i) => { const o = raw.byteLength + i * ST; for (let j = 0; j < 3; j++) { dv.setInt16(o + j * 2, Math.round(a[j] * 400), true); dv.setInt16(o + 6 + j * 2, Math.round(b[j] * 400), true); } dv.setUint16(o + 12, 60000 + i, true); dv.setUint8(o + 14, k); dv.setUint8(o + 15, 3); dv.setUint8(o + 16, 255); dv.setUint8(o + 17, s); });
  // the armoured cable: a ribbed tube along a curve
  const whip = []; { const B = [[.3, .05, .172], [.3, .05, .62], [.36, .42, .74], [.5, .1, .76], [.72, .1, .76]].map(p => [p[0] + bx, p[1] + by, p[2] + bz]), at = t => { let p = B.map(v => [...v]); while (p.length > 1) p = p.slice(1).map((v, i) => v.map((c, j) => mix(p[i][j], c, t))); return p[0]; }, N = 64, S = 9, ring = i => { const t = i / N, p = at(t), a = at(Math.min(1, t + .004)), b = at(Math.max(0, t - .004)); let d = a.map((v, j) => v - b[j]); const l = Math.hypot(...d); d = d.map(v => v / l); let u = Math.abs(d[2]) > .9 ? [1, 0, 0] : [0, 0, 1], r = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]]; const m = Math.hypot(...r); r = r.map(v => v / m); u = [r[1] * d[2] - r[2] * d[1], r[2] * d[0] - r[0] * d[2], r[0] * d[1] - r[1] * d[0]]; return Array.from({ length: S + 1 }, (_, k) => { const g = k / S * 6.28318; return { p: p.map((v, j) => v + .017 * (Math.cos(g) * r[j] + Math.sin(g) * u[j])), sh: .22 + .3 * (.5 - .5 * Math.sin(g)) }; }); };
    let A = ring(0); for (let i = 0; i < N; i++) { const C = ring(i + 1); for (let k = 0; k < S; k++) for (const v of [A[k], A[k + 1], C[k + 1], A[k], C[k + 1], C[k]]) whip.push(...v.p, 62000 + i, 6, 23, v.sh); A = C; } }
  let E = null; try { E = Engine(cv, bin, whip); } catch (e) { console.warn(e); } if (!E) document.documentElement.classList.add('flat');

  // ---------- photographs: fetched in order of need, decoded a few at a time
  let port = 0, frames = {}; const store = {}, cache = new Map(), LIM = 12;
  function list(p) { return store[p] ??= Object.fromEntries(['intro', 'in', 'out'].map(q => [q, CAM.SEQ[q].map((s, i) => ({ s, cam: CAM.frameCam(q === 'intro' ? CAM.intro(s, p) : CAM.route(s, p), p), url: `/for/patabid/seq/${q}${p}-${String(i).padStart(3, '0')}.webp` }))])); }
  const queue = []; let live = 0; const pump = () => { while (live < 6 && queue.length) { const f = queue.shift(); if (f.blob || f.wait) continue; f.wait = 1; live++; fetch(f.url).then(r => r.ok ? r.blob() : null).then(b => { f.blob = b; }).catch(() => { }).finally(() => { live--; f.wait = 0; pump(); go(); }); } };
  const want = (l, front) => { l = l.filter(f => !f.blob && !f.wait); if (!l.length) return; if (front) queue.unshift(...l); else queue.push(...l); pump(); };
  function ready(f) { if (f.tex) { cache.delete(f); cache.set(f, 1); return true; } if (!f.blob) { want([f], true); return false; } if (!f.dec) { f.dec = 1; createImageBitmap(f.blob).then(b => { f.tex = E.tex(b); b.close(); f.dec = 0; cache.set(f, 1); for (const o of cache.keys()) { if (cache.size <= LIM) break; if (o !== f) { E.free(o.tex); o.tex = null; cache.delete(o); } } go(); }).catch(() => { f.dec = 0; f.blob = null; }); } return false; }
  function pair(seq, s) { let i = 0; while (i < seq.length - 1 && seq[i + 1].s <= s) i++; const j = Math.min(i + 1, seq.length - 1); [seq[i], seq[j], seq[j + 1], seq[i - 1], seq[j + 2]].forEach(f => f && ready(f));
    let a = i, b = j; while (a >= 0 && !seq[a].tex) a--; while (b < seq.length && !seq[b].tex) b++; const A = seq[a], B = seq[b]; if (!A && !B) return null; if (!A || !B || A === B) return { A: A || B, B: A || B, m: 0 }; return { A, B, m: cl((s - A.s) / (B.s - A.s)) }; }

  // ---------- size, scroll, pointer
  let W = 0, H = 0, dpr = 1, scale = 1, s = 0, goal = 0, raf = 0, t0 = 0, uIntro = calm || scrollY > 40 ? 1 : 0, frameMs = 12, lastT = 0; const ptr = { x: 0, y: 0, tx: 0, ty: 0, on: false, nx: 0, ny: 0, r: 0 };
  const port_ = () => W / H < .8; let fit = {};
  function size() { const b = stage.getBoundingClientRect(); W = b.width; H = b.height; barH = bar.offsetHeight; { const t = $('#t-top h1'), p = $('#t-top p'), e = $('#t-end'); const y = o => o.getBoundingClientRect().bottom - b.top; under = [y(port_() ? p : t), y(e)]; foot = port_() ? [1e4, 0] : [p.offsetTop, pad() + p.offsetWidth]; } port = W / H < .8 ? 1 : 0; frames = list(port); dpr = Math.min(devicePixelRatio || 1, 2); let k = Math.min(1, Math.sqrt(5.2e6 / (W * H * dpr * dpr))); k *= quality; for (const c of [cv]) { c.width = Math.round(W * dpr * k); c.height = Math.round(H * dpr * k); } ov.width = W * dpr; ov.height = H * dpr; scale = dpr * k < 1.4 ? 2 : 1; if (scale === 2 && W * H * 4 * k * k > 9e6) scale = 1.5; slotC = []; { const at = (e, c) => e.offsetTop + (c ? c.offsetTop : 0), r = $('#t-rows'), rh = $('#t-rows h2'); fit = { rows0: at(r, rh) + rh.offsetHeight, rows1: at(r, $('.huge')), ceil: $('#t-ceil').offsetTop, bid: $('#t-bid').offsetTop + $('#t-bid').offsetHeight }; } where(); s = goal; go(); }
  // ---------- the menu sits in the picture: white at dusk, ink on paper, and it changes along the edge of the circle
  const bar = $('header'), copy = bar.cloneNode(true), theme = $('meta[name=theme-color]'); copy.className = 'copy'; copy.inert = true; copy.setAttribute('aria-hidden', 'true'); bar.after(copy); let barH = 68, barK = '', under = [0, 0], foot = [1e4, 0], hush = [0, 0, 1, 1], hushed = 0; const pad = () => $('#t-top').offsetLeft;
  function menu(dusk, any, x, y, r) {
    const cuts = any && y - r < barH && y + r > 0, all = cuts && Math.hypot(Math.max(x, W - x), Math.max(Math.abs(y), Math.abs(y - barH))) < r, night = dusk && !all, k = night && cuts ? [x, y, r].map(v => v.toFixed(1)).join('px ') : night ? 'dusk' : 'ink'; if (k === barK) return; barK = k; const mix_ = k.includes('px');
    bar.classList.toggle('dusk', night); copy.style.visibility = mix_ ? 'visible' : 'hidden'; copy.style.clipPath = mix_ ? `circle(${r}px at ${x}px ${y}px)` : ''; bar.style.maskImage = bar.style.webkitMaskImage = mix_ ? `radial-gradient(circle at ${x}px ${y}px, transparent ${r - .5}px, #000 ${r + .5}px)` : ''; const c = night ? '#0b3d78' : '#e7e7e3'; if (theme.content !== c) theme.content = c;
  }
  let drift = 0, sway = 0, touched = 0, quality = 1, box4 = [0, 0, 1, 1];
  function where() { goal = cl(scrollY / H, 0, 24.4); if (Math.abs(goal - s) > 3.5) s = goal; }
  const go = () => { if (!raf) raf = requestAnimationFrame(tick); };

  const fmt = v => v.toLocaleString('en-US'), num = {}; $$('[data-n]').forEach(e => num[e.dataset.n] = e); num.lights.textContent = fmt(all);
  for (const k in T) T[k].n = fix.filter(f => f.k === k).length; const bid = $('#bid'), win = $('#app'), view = $('#app .view'), found = $$('#app li').map(e => ({ e, k: e.dataset.k, n: e.querySelector('em') })), tally = $('#app .sum b');
  const text = (e, v) => { if (e.textContent !== v) e.textContent = v; };
  const rows = [['Lighting', 0], ['Power and data', 148240], ['Fire alarm package', 61900], ['Panels and feeders', 96500], ['Permits, lifts, overhead', 38450]], bt = $('#bid dl'); rows.forEach(r => bt.insertAdjacentHTML('beforeend', `<div><dt>${r[0]}</dt><dd></dd></div>`)); const costs = [...bt.querySelectorAll('dd')];
  function money() { const l = fix.reduce((a, f) => a + (f.k === 'A1' ? each(shop) : T[f.k][1]), 0) + extra; let sum = 0; rows.forEach((r, i) => { const v = i ? r[1] : l; sum += v; text(costs[i], usd(v)); }); text($('#b-bid'), usd(sum * (1 + markup / 100))); text($('#bid output'), markup + '%'); [[0, 4], [2, 3], [1], [5]].forEach((g, i) => text($$('#prices li')[i], '$' + g.reduce((a, j) => a + PARTS[j][1 + shop], 0).toFixed(2))); $('#bid input').style.setProperty('--f', markup / 25 * 100 + '%'); }
  money(); $('#bid input').oninput = e => { markup = +e.target.value; money(); go(); }; $$('.pick button').forEach(b => b.onclick = () => { shop = +b.dataset.v; $$('.pick button').forEach(o => o.setAttribute('aria-pressed', o === b)); money(); go(); });
  let sign = 0, signT = 0; $$('#b-ask button').forEach(b => b.onclick = () => { const add = b.dataset.do === 'add'; sign = add ? 1 : 0; extra = add ? 286 : 0; signT = performance.now(); money(); text($('.done'), add ? 'Added to level 2. The bid went up $286.' : 'Saved to your list of questions for the engineer.'); go(); });
  if (!E) return;   // no 3D here: the words, the numbers and the slider still work

  const show = (e, v, dir) => { const k = v.toFixed(3); if (e._v === k) return; e._v = k; e.style.opacity = k; e.style.visibility = v > .01 ? 'visible' : 'hidden'; e.style.transform = v < 1 ? `translateY(${((1 - v) * 16 * dir).toFixed(1)}px)` : ''; };
  const pt = (px, py, pz) => { const m = E.vp, w = m[3] * px + m[7] * py + m[11] * pz + m[15]; return w <= 0 ? null : [(m[0] * px + m[4] * py + m[8] * pz + m[12]) / w * .5 * W + W / 2, H / 2 - (m[1] * px + m[5] * py + m[9] * pz + m[13]) / w * .5 * H]; };

  // ---------- type that belongs to the building. o: where its top left corner is, in metres. u: which way the line runs. v: which way down is. k: pixels in a metre
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], neg = a => a.map(v => -v), kf = (s, ...p) => { let i = 0; while (i < p.length - 2 && s > p[i + 2]) i += 2; return i >= p.length - 2 ? p[p.length - 1] : mix(p[i + 1], p[i + 3], ease(seg(s, p[i], p[i + 2]))); };
  const BUILT = {
    ceil1: { a: 2.62, b: 3.72, o: (w, h) => [36.55, 2.75 - h / 2, 15.44], u: X, v: Y, k: 115 },
    ceil2: { a: 2.74, b: 3.72, o: (w, h) => [36.55, 5.25 - h / 2, 15.44], u: X, v: Y, k: 115 },
    p1: { a: 2.62, b: 3.72, port: 1, o: (w, h) => [45.6 + h / 2, 1.2, 15.44], u: Y, v: neg(X), k: 52 },
    p2: { a: 2.7, b: 3.72, port: 1, o: (w, h) => [43.2 + h / 2, 1.2, 15.44], u: Y, v: neg(X), k: 52 },
    p3: { a: 2.78, b: 3.72, port: 1, o: (w, h) => [40.8 + h / 2, 1.2, 15.44], u: Y, v: neg(X), k: 52 },
    p4: { a: 2.86, b: 3.72, port: 1, o: (w, h) => [38.4 + h / 2, 1.2, 15.44], u: Y, v: neg(X), k: 52 },
    sheet: { a: 4.24, b: 5.4, port: 1, o: (w, h) => [62.6 + h, 0, 15.45], u: Y, v: neg(X), k: 20.4 },
    duct: { a: 9, b: 9.88, still: 1, o: (w, h) => [30 - w / 2, 19.6, 15.7], u: X, v: neg(Y), k: 40 },
    pipe: { a: 10.05, b: 10.92, o: (w, h) => [port ? 16.7 : 14.2, 13.6, .3], u: Z, v: X, k: 64, pk: 76 },
    heads: { a: 11.1, b: 11.98, o: (w, h) => port ? [26, 8.5 - h / 2, 3.1] : [30 - w / 2, 4.6, 3.1], u: X, v: Y, k: 60, pk: 62 },
    ask: { a: 12.5, b: 13.62, still: 1, o: (w, h) => [15.3, 7.9, 6.62], u: X, v: neg(Z), k: 108 },
    bid: { a: 14.05, b: 15.62, o: (w, h) => [0, 3.4, -2.2], u: X, v: neg(Z), k: 22, fit: 60 },
    office: { a: 16.3, b: 17.4, o: (w, h) => [44.9 - w, 10.58, 13.86 + h / 2], u: X, v: neg(Z), k: 235 },
    q1: { a: 17.62, b: 19.2, o: (w, h) => port ? [37.9, 7.9, 9.82 + h / 2] : [14.3, 7.99, 9.72 + h / 2], u: X, v: neg(Z), k: 62 },
    q2: { a: 17.74, b: 19.2, o: (w, h) => port ? [37.9, 7.9, 13.92 + h / 2] : [20.2, 7.99, 13.85 + h / 2], u: X, v: neg(Z), k: 62 },
    q3: { a: 17.86, b: 19.2, o: (w, h) => port ? [37.9, 7.9, 5.72 + h / 2] : [15.2, 7.9, 6.6], u: X, v: neg(Z), k: 62 }
  };
  const bare3 = [[403, 303, 202], [405, 305, 205]].map(l => l.map(n => M.rooms.findIndex(r => r[6] === n)));
  const built = Object.entries(BUILT).map(([id, d]) => ({ id, d, e: $('#b-' + id) }));
  function put(e, d) { if (port && d.still) { e.style.transform = 'none'; return true; } const w0 = e.offsetWidth, h0 = e.offsetHeight, k = d.fit ? w0 / d.fit : port && d.pk || d.k, o = d.o(w0 / k, h0 / k), m = E.vp, dot = (r, a, w) => m[r] * a[0] + m[r + 4] * a[1] + m[r + 8] * a[2] + m[r + 12] * w;
    const row = r => [dot(r, d.u, 0) / k, dot(r, d.v, 0) / k, dot(r, o, 1)], A = row(0), B = row(1), C = row(3), sx = A.map((q, i) => (q * W + C[i] * W) / 2), sy = B.map((q, i) => (C[i] * H - q * H) / 2), n = C[2]; if (n <= 0) return false;
    e.style.transform = `matrix3d(${[sx[0], sy[0], 0, C[0], sx[1], sy[1], 0, C[1], 0, 0, 1, 0, sx[2], sy[2], 0, C[2]].map(q => q / n).join()})`; return true; }

  // the four things a light turns into, and which prices belong to each
  const SLOT = [[0, 4], [2, 3], [1], [5]], slots = $$('[data-slot]'), tags = $$('#prices li'), piv = new Float32Array(40), parts = new Float32Array(30), rowsEl = $('#t-rows');

  function tick(now) {
    raf = 0; const dt = Math.min(50, now - (lastT || now)); lastT = now; if (!t0) t0 = now; let busy = false;
    s = calm ? goal : s + (goal - s) * (1 - Math.exp(-dt / 105)); if (Math.abs(goal - s) < .0004) s = goal; else busy = true;
    // the opening crane plays once its pictures are here
    const have = frames.intro.filter(f => f.blob).length; if (uIntro < 1) { if (scrollY > H * .25) uIntro = 1; else { if (have > 13 || (uIntro > 0)) uIntro = Math.min(1, uIntro + dt / 3400); busy = true; } } const u = 1 - Math.pow(1 - uIntro, 2.4);
    const photoIn = s < 2.16, photoOut = s >= 21.72, k = uIntro < 1 && s < .02 ? CAM.intro(u, port) : CAM.route(s, port);
    // the sheet fits itself into the software
    const inApp = kf(s, 3.75, 0, 4.3, 1, 5.3, 1, 5.75, 0), l = Math.log;
    if (inApp > 0) { const v = view, vx = v.offsetLeft, vy = win.offsetTop + v.offsetTop, vw = v.offsetWidth, vh = v.offsetHeight; k.sy = mix(k.sy, (vy + vh * (port ? .46 : .56)) / H - .5, inApp); if (!port) { k.sx = mix(k.sx, .5 - (vx + vw / 2) / W, inApp); k.w = Math.exp(mix(l(k.w), l(60 * W / (vw - 2 * W * .034 - 10)), inApp)); } }
    if (port) { const c = kf(s, 2.4, 0, 2.86, 1, 3.6, 1, 4, 0), r = kf(s, 5.35, 0, 6, 1, 6.95, 1, 7.4, 0);
      if (c > 0) { const m = Math.min(W / 7.3, (fit.ceil - barH - 16) / 12.2); k.w = Math.exp(mix(l(k.w), l(W / m), c)); k.sy = mix(k.sy, (barH + 6 + 6.1 * m) / H - .5, c); }
      if (r > 0) { const a = fit.rows0 + 34, b = fit.rows1 - 6, m = Math.min(W / 40, (b - a) / 55); k.w = Math.exp(mix(l(k.w), l(W / m), r)); k.z = mix(k.z, -7.4, r); k.sy = mix(k.sy, (a + b) / 2 / H - .5, r); } }
    // the building stands on its price, as wide as the page
    const inBid = kf(s, 13.6, 0, 14.2, 1, 15.5, 1, 15.85, 0);
    if (inBid > 0) { const pad = bid.offsetLeft, full = W - 2 * pad, m = (port ? full : Math.min(full * (W < 1200 ? .755 : .835), (H - barH) * 1.4)) / 60.4, g = port ? fit.bid + 18 + 17.8 * m : H * .635; k.w = Math.exp(mix(l(k.w), l(W / m), inBid)); k.h = Math.exp(mix(l(k.h), l(H / m), inBid)); k.sy = mix(k.sy, (g - 8.4 * m) / H - .5, inBid); k.sx = mix(k.sx, .5 - (pad + 30.2 * m) / W, inBid); }
    // a hand on the camera: it leans with the pointer. flat drawings stay flat
    const flat = s > 4.2 && s < 5.5 || s > 13.9 && s < 15.7 || s > 19.3 && s < 20.9, lean = photoIn ? mix(.35, 1.1, seg(s, .8, 1.7)) : photoOut ? .5 : flat ? 0 : s < 4.2 ? .6 : s < 9 ? 2.2 : s < 12 ? 1.6 : .7;
    ptr.nx += ((ptr.on ? ptr.tx / W * 2 - 1 : 0) - ptr.nx) * .07; ptr.ny += ((ptr.on ? ptr.ty / H * 2 - 1 : 0) - ptr.ny) * .07; if (ptr.on && Math.abs(ptr.tx / W * 2 - 1 - ptr.nx) + Math.abs(ptr.ty / H * 2 - 1 - ptr.ny) > .002) busy = true;
    drift += ((calm || now - touched > 40000 ? 0 : 1) - drift) * .02; if (drift > .01) { busy = true; sway += dt / 1000; } const roam = photoIn ? mix(.55, 1.3, seg(s, .8, 1.7)) : photoOut ? .7 : flat ? 0 : lean * .8; if (flat) { const b = Math.exp(-.01 * (1 + Math.sin(sway * .33)) * drift); if (s < 13) { k.h *= b; k.w *= b; } } if (window.KK) Object.assign(k, window.KK);
    // the frame: most of the page is the picture, but down the corridor it becomes a plate as tall and narrow as the corridor
    const pl_ = kf(s, 15.8, 0, 16.36, 1, 17.24, 1, 17.6, 0), gx = pad(), fr = [mix(0, port ? 0 : gx + 6 * (W - 2 * gx + 24) / 12, pl_), 0, W, mix(H, port ? H * .66 : H, pl_)], fw = fr[2] - fr[0], fh = fr[3] - fr[1];
    const cam = CAM.solve(k, fw / fh, port, uIntro < 1 ? null : [ptr.nx * lean + Math.sin(sway * .37) * roam * drift, -ptr.ny * lean * .45 + Math.sin(sway * .23 + 1) * roam * .3 * drift]);
    if (pl_ > 0) { cam.tx *= W / fw; cam.ty *= H / fh; cam.cx -= ((fr[0] + fr[2]) / W - 1) * cam.tx; cam.cy -= (1 - (fr[1] + fr[3]) / H) * cam.ty; }
    const seq = photoOut ? frames.out : uIntro < 1 && s < .02 ? frames.intro : frames.in, ph = photoIn || photoOut ? pair(seq, seq === frames.intro ? u : s) : null;

    // ---------- the story, as numbers
    const lens0 = s < 1.3 || s > 21.7, count = lens0 ? all : Math.round(s < 3.7 ? seg(s, 2.84, 3.3) * inHero : s < 5.4 ? inHero + seg(s, 4.5, 5.1) * (inTop - inHero) : inTop + seg(s, 5.72, 6.5) * (all - inTop)), got = photoOut ? all : count;
    const rooms = {}; for (const r in first) rooms[r] = seg(got, first[r], last[r]);
    const ex = kf(s, 7.12, 0, 7.6, 1, 8.62, 1, 8.95, 0), part = s > 6.95 && s < 9 ? 1 : 0, bare = s > 7.42 && s < 12.22, back = kf(s, 12.2, 0, 12.52, 1);
    const cutAll = bare ? -1.2 : s >= 12.22 && s < 12.54 ? mix(-.4, 4.7, back) : 100, low = s > 2.6 && s < 5.55 ? -1.2 : cutAll;
    const fog = s > 6.95 && s < 7.45 ? Math.exp(kf(s, 6.95, l(4000), 7.4, l(.9))) : 0;
    // parts fly to the words that name them
    for (let i = 0; i < 10; i++) { piv[i * 4 + 3] = 1; parts[i * 3] = parts[i * 3 + 1] = parts[i * 3 + 2] = 0; }
    let whip = [0, 0, 0], wp = [bx + .5, by + .15, bz + .5, 1];
    if (part) { [-.3, -.16, 0, .12, 0, 0, 0].forEach((z, i) => parts[i * 3 + 2] = z * ex);
      const ppm = H / (2 * cam.ty * cam.dist), at = (g, p, sc, n) => { const r = slotAt(n), dx = (r[0] - (W / 2 - cam.cx / cam.tx * W / 2)) / ppm, dy = -(r[1] - (H / 2 + cam.cy / cam.ty * H / 2)) / ppm; return [0, 1, 2].map(j => (([k.x, k.y, k.z][j] + cam.R[j] * dx + cam.U[j] * dy) - p[j]) * ex); };
      const lp = [bx, by, bz + .06], L = at(0, lp, 1, 0), sL = mix(1, port ? .62 : .92, ex); for (const g of [0, 1, 2, 3, 6]) { piv.set([...lp, sL], g * 4); for (let j = 0; j < 3; j++) parts[g * 3 + j] += L[j]; }
      const bp = [bx + .825, by + .1, bz + .76], B = at(5, bp, 1, 1), sB = mix(1, port ? 2 : 3.4, ex); piv.set([...bp, sB], 20); parts.set(B, 15); const cp = [bx + .72, by + .1, bz + .76]; piv.set([...cp, sB], 16); parts.set(B.map((v, j) => v + (cp[j] - bp[j]) * (sB - 1) * ex), 12);
      whip = at(0, wp, 1, 2); wp[3] = mix(1, port ? .8 : 1.35, ex); }
    // the lens, and the moment it opens up to become the drawing
    const cover = Math.hypot(W, H) * .56, iris = ease(seg(s, 1.72, 2.12)), lensR = Math.min(W * .115, 170) * (port ? 1.25 : 1); let any = 0, lx = ptr.x, ly = ptr.y, lr = 0;
    if (!ptr.on) { const a = calm ? 1.9 : now / 1000 * .4; ptr.tx = W * (port ? .5 + .24 * Math.sin(a) : .62 + .22 * Math.sin(a)); ptr.ty = H * (port ? .66 : .62) + H * .05 * Math.sin(a * 1.7); const p = s > 22.3 && E.vp && pt(32 + 13 * Math.sin(a), 0, 8.6 + 2.4 * Math.sin(a * 1.7)); if (p) { ptr.tx = Math.min(W * .8, Math.max(W * .2, p[0])); ptr.ty = p[1]; } if (s < 1.2 || s > 22.3) busy = true; }
    const still = ptr.r < .02 ? 1 : .14; ptr.x += (ptr.tx - ptr.x) * still; { const top = under[s > 12 ? 1 : 0] + lensR + 14, low = s < 12 && ptr.x - lensR < foot[1] ? Math.max(top, foot[0] - lensR - 14) : 1e4; ptr.y += (Math.min(low, Math.max(ptr.ty, top)) - ptr.y) * still; }   // it opens where it should be, and never covers the words
    const openLens = uIntro >= 1 && s < .8 || s > 22.6 ? 1 : 0; ptr.r += (openLens - ptr.r) * .09; if (Math.abs(openLens - ptr.r) > .004) busy = true;
    if (s > 21.72 && s < 22.3) { const c = 1 - ease(seg(s, 21.74, 22.24)); lr = cover * c * 1.02; any = lr > 1 ? 1 : 0; lx = W / 2; ly = H / 2; } else if (s < 1.72 || s >= 22.3) { lr = lensR * ptr.r * (s > 20 ? 1 : 1 - ease(seg(s, .3, .8))); any = lr > 2 ? 1 : 0; } else if (s < 2.13) { lx = W / 2; ly = H * .5; lr = cover * iris * 1.02; any = 1; }
    // each part lights up as its price lands
    const step = seg(s, 7.68, 8.25) * 4, cur = Math.min(3, Math.floor(step)), on = ex > .9 && step > 0 && step < 4 ? Math.min(1, (step - cur) * 5) * Math.min(1, (cur + 1 - step) * 5) : 0, hiR = [...[[16, 19], [20, 21], [23, 23], [0, 0]][cur], on, 0];
    sum = 0; SLOT.forEach((g, i) => { const v = g.reduce((a, j) => a + PARTS[j][1 + shop], 0); sum += v * cl((step - i) * 2.4); if (part) { text(tags[i], '$' + v.toFixed(2)); if (!slotC[i]) slotAt(i); const c = slotC[i]; tags[i].style.left = c[0] - c[2] / 2 + 'px'; if (port) tags[i].style.left = pad() + 'px'; tags[i].style.top = c[1] + c[3] * 1.22 + 'px'; tags[i].style.opacity = cl((step - i) * 4); tags[i].style.color = step >= i && step < i + 1 ? '#c94a08' : ''; } }); if (s > 7.2 && s < 8.9) text($('#each'), '$' + sum.toFixed(2));
    const spread = kf(s, 5.35, 0, 6, 1, 6.95, 1, 7.4, 0), sec = kf(s, 12, -1, 12.4, 1.3, 13.6, 1.3, 14.1, 3.4, 15.5, 3.4, 15.8, -1.2, 17.3, -1.2, 17.6, 3.4, 19, 3.4, 19.4, -1.2), rowX = f => s < 2.7 || s > 7.4 || f === 3 ? 1.1 : s < 5.5 ? -1 : seg(s, 5.72 + (2 - f) * .24, 5.72 + (2 - f) * .24 + .3) * 1.1;
    const one_ = s > 11.98 && s < 14.12 ? kf(s, 13.7, 0, 14.1, 1.1) : 1.1, base = s > 2.8 && s < 7.45 ? .93 : -9;
    const st = { A: ph && ph.A, B: ph && ph.B, mix: ph ? ph.m : 0, ph: photoIn && s < 2.12 || photoOut ? 1 : 0, any, lens: [lx, ly, lr, any ? 1 : 0], time: now / 1000, dpr: cv.width / W, floors: [-3, -2, -1, 0, 0].map(f => f * (port ? 10.3 : 7.7) * spread), cut: [low, low, low, cutAll, s > 13.9 ? 1.1 * ease(seg(s, 13.9, 14.3)) : s < 2.6 ? 1.05 : -1], parts, piv, whip, wpiv: wp, partOn: part, solo: part ? 50000 + one.n : 0,
      sys: bare ? [kf(s, 8.66, 0, 9.1, 1.05, 9.85, 1.05, 10.2, 0), kf(s, 9.8, 0, 10.25, 2, 10.85, 2, 11.2, 0), kf(s, 10.82, 0, 11.3, 1.05, 12, 1.05, 12.24, 0), 0] : [0, 0, 0, 0], site: s < 2.6 ? 1.1 : s > 13.75 ? 1.1 * ease(seg(s, 13.75, 14.3)) : -1, count: got, exit: sign, tint: s > 15 && s < 21.7 ? 1 - .6 * seg(s, 15.7, 16.2) * (1 - seg(s, 21.2, 21.7)) : 1, shade: flat && s < 6 ? .08 : .2, rooms: lens0 ? Array(64).fill(1) : rooms, porch: s > 19.9 && s < 21.18 ? 1 : 0, focus: fog ? cam.dist : 0, fog: fog || 1, gone: seg(s, 7.1, 7.4), hi: window.HI || hiR, clear: hush, clr: hushed, win: pl_ > 0 ? [fr[0], -9, fr[2] + 9, fr[3] + (port ? 0 : 9)] : [-9, -9, 9e4, 9e4], bar: window.BARE ? 0 : barH,
      empty: s > 17.2 && s < 19.5 ? [...bare3[port], 0] : [-1, -1, -1, 0], sec, lamp: bare || s >= 12.22 && s < 12.4 ? -1 : 1.1, base, row: [0, 1, 2, 3].map(f => s > 11.98 && s < 14.12 ? (f === 1 ? 1.1 : one_) : rowX(f)) };
    if (window.ST) Object.assign(st, window.ST); E.draw(cam, st, scale); menu(photoIn && s < 2.12 || photoOut, any, lx, ly, lr);
    if (!window.BARE) over(s, got, cam, now, ex, step, any && (s < 1.72 || s > 22.3) ? [lx, ly, lr] : null);

    // ---------- words
    for (const b of built) { const v = ease(Math.min(seg(s, b.d.a, b.d.a + .14), 1 - seg(s, b.d.b - .14, b.d.b))), on = v > .01 && (!b.d.port || port) && !(port && b.id.startsWith('ceil')) && put(b.e, b.d), key = on ? v.toFixed(2) : '0'; if (key !== b.v) { b.v = key; b.e.style.opacity = key; b.e.style.visibility = on ? 'visible' : 'hidden'; } }
    let cr = null, cv_ = 0; const quiet = (e, v) => { if (v < .02 || !e.offsetWidth) return; const r = [e.offsetLeft, e.offsetTop, e.offsetLeft + e.offsetWidth, e.offsetTop + e.offsetHeight]; cr = cr ? [Math.min(cr[0], r[0]), Math.min(cr[1], r[1]), Math.max(cr[2], r[2]), Math.max(cr[3], r[3])] : r; cv_ = Math.max(cv_, v); }; if (port) { const d = $('#b-duct'); if (d.style.visibility === 'visible') { quiet(d, +d.style.opacity); if (cr) cr[2] = W; } const q = $('#b-ask'); if (q.style.visibility === 'visible') { const p = pt(18, 7.9, 3.2); if (p) q.style.top = Math.round(p[1]) + 26 + 'px'; } }
    for (const e of says) { const a = +e.dataset.a, b = +e.dataset.b; let v = Math.min(seg(s, a, a + .13), 1 - seg(s, b - .13, b)); if (a < 0) v = Math.min(v, uIntro >= 1 ? 1 : seg(uIntro, .24, .55)); v = ease(v); show(e, v, s > b - .14 ? -1 : 1); if ('clear' in e.dataset) quiet(e, v); }
    if (cr) hush = cr; if (Math.abs(cv_ - hushed) > .001) { hushed = cv_; busy = true; }
    if (inBid > .5) { const a = pt(0, 3.4, -.38), c = pt(60, 3.4, -.38), m = $('.mk'), L = a[0] - bid.offsetLeft; m.style.left = L + 'px'; m.style.width = c[0] - a[0] + 'px'; m.style.top = a[1] - 21 + 'px'; $('.mu').style.top = a[1] - 16 + 'px'; const d = $('.bid dl'), r = pt(0, 3.4, 16.9); if (port) { const y = $('#b-bid').getBoundingClientRect().bottom - cv.getBoundingClientRect().top + H * .05; $('.mu').style.top = y + 'px'; d.style.top = y + 32 + 'px'; d.style.height = Math.min(210, H * .25) + 'px'; } else { d.style.top = r[1] + 'px'; d.style.height = a[1] - r[1] - 34 + 'px'; } }
    { const o = ease(seg(s, 4.2, 4.5)), c = ease(seg(s, 5.2, 5.4)), key = o.toFixed(3) + c.toFixed(3); if (win._k !== key) { win._k = key; win.style.visibility = o > 0 && c < 1 ? 'visible' : 'hidden'; $('.bar').style.transform = `translateY(${-100 * (1 - o) - 100 * c}%)`; $('.side').style.transform = port ? `translateY(${100 * (1 - o) + 100 * c}%)` : `translateX(${100 * (1 - o) + 100 * c}%)`; }
      if (s > 4.1 && s < 5.6) { const n = Math.min(got, inTop), c = {}; for (let i = 0; i < n; i++) c[order[i].k] = (c[order[i].k] || 0) + 1; const now_ = n && n < inTop ? order[n - 1].k : ''; found.forEach(r => { text(r.n, fmt(c[r.k] || 0)); r.e.classList.toggle('on', now_ ? r.k === now_ : n >= inTop); }); text(tally, fmt(n)); } }
    if (s > 5.5 && s < 7.2) text(num.lights, fmt(got));
    text(num.duct, fmt(Math.round(M.duct * ease(seg(s, 8.95, 9.45))))); text(num.pipe, fmt(Math.round(M.pipe * ease(seg(s, 9.95, 10.4))))); text(num.heads, fmt(Math.round(M.heads * ease(seg(s, 10.95, 11.45)))));
    // keep it quick on slower machines
    if (busy && dt > 0 && dt < 50) { frameMs += (dt - frameMs) * .04; if (frameMs > 27 && quality > .56 && now - t0 > 5000) { quality *= .8; frameMs = 14; size(); } }
    if (now - signT < 900) busy = true; if (busy && !document.hidden) go(); else lastT = 0;
    window.S = { s, goal, uIntro, frameMs, quality, got };
  }
  // where on the page each part should land: above its word
  let slotC = []; function slotAt(n) { const big = port; if (!slotC[n]) { const e = slots[n], b = e.getBoundingClientRect(), p = $('#t-parts').getBoundingClientRect(); slotC[n] = [b.left + b.width / 2 - p.left, b.top - p.top, b.width, b.height]; } const c = slotC[n]; if (big) return [W * .77, c[1] + H * (n ? .05 : .055), c[1], c[0]]; return n ? [c[0], c[1] - H * (n === 2 ? .165 : .13), c[1], c[0]] : [Math.max(c[0], W * .165), c[1] - H * .33, c[1], c[0]]; }

  // ---------- pencil notes on top of the drawing
  // jobs out to bid across town, each on a line up from its own roof. x, y, height, how far up the sky, what it is
  const TOWN = [[254.8, 334.5, 28.8, .37, 'Hospital, level 6'], [109.2, 67.3, 11.3, .27, 'School gym'], [360.6, 294.9, 28.8, .34, 'Fire hall 7'], [183.5, 72.2, 11.3, .21, 'Seniors residence']];
  function over(s, got, cam, now, ex, step, lens) {
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); const font = (z, w = 400) => x.font = `${w} ${z}px Schibsted,Arial`;
    if (lens && lens[2] > 60) { let n = 0, best = 1e9, bf; for (const f of fix) { if (M.rooms[f.r][3] > 5) continue; const p = pt(f.x, f.y, f.z); if (!p) continue; const d = Math.hypot(p[0] - lens[0], p[1] - lens[1]); if (d < best && d < lens[2] - 4) { best = d; bf = f; } } if (bf) n = perRoom[bf.r];
      if (n) { const r = M.rooms[bf.r], a = n === 1 ? "1 light" : `${n} lights`, b = `${NAMES[r[1]]} ${r[6]}`; font(17, 600); const w1 = x.measureText(a).width; font(15); const w = Math.max(w1, x.measureText(b).width) + 28; const left = lens[0] + lens[2] * .7 + w > W - 16, bx = left ? lens[0] - lens[2] * .7 - w : lens[0] + lens[2] * .7, by = lens[1] - lens[2] * .7 - 30; x.globalAlpha = seg(lens[2], 60, 110); x.fillStyle = '#fff'; x.fillRect(bx, by, w, 60); x.fillStyle = INK; font(17, 600); x.fillText(a, bx + 14, by + 25); font(15); x.fillText(b, bx + 14, by + 46); x.globalAlpha = 1; } }
    const drop = f => (f - 3) * (port ? 10.3 : 7.7) * kf(s, 5.35, 0, 6, 1, 6.95, 1, 7.4, 0);
    // the mark being made
    if ((s > 2.8 && s < 3.32 || s > 4.5 && s < 5.12 || s > 5.7 && s < 6.52) && got > 0) { const f = order[got - 1], z = f.z + drop(f.f), c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => pt(f.x + a * (f.w / 2 + .16), f.y + b * (f.d / 2 + .16), z)); if (c.every(Boolean)) { x.strokeStyle = PEN; x.lineWidth = 2; x.beginPath(); c.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p)); x.closePath(); x.stroke(); } }
    if (s > 2.8 && s < 3.75) { x.globalAlpha = 1 - seg(s, 3.6, 3.75); order.slice(0, Math.min(got, inHero)).forEach(f => { const p = pt(f.x, f.y, f.z - .04), q = pt(f.x, f.y + .3, f.z - .04); if (!p || !q) return; const z = cl(Math.hypot(p[0] - q[0], p[1] - q[1]) * .9, 8, 34); font(z, 500); x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText(f.n + 1, p[0], p[1] + z * .36); }); x.textAlign = 'left'; x.globalAlpha = 1; }
    // the sheet
    const sh = seg(s, 4.34, 4.5) * (1 - seg(s, 5.24, 5.36)); if (sh > 0) sheet(sh, got, font);
    // each floor's own count, level with the floor
    const fl = seg(s, 5.74, 5.95) * (1 - seg(s, 6.78, 6.9)); if (fl > 0) for (let f = 0; f < 4; f++) { const n = order.slice(0, got).filter(o => o.f === f).length; if (!n) continue; const p = pt(0, 8.5, f * 4.1 + 2.2 + drop(f)); if (!p) continue; const z = port ? Math.min(40, H * .046) : cl(W * .05, 50, 86), px = port ? pad() : p[0] - 26, py = port ? pt(27, 0, f * 4.1 + 4.6 + drop(f))[1] - 10 : p[1] + z * .3; x.globalAlpha = fl; x.textAlign = port ? 'left' : 'right'; x.fillStyle = INK; font(z); x.letterSpacing = '-0.045em'; x.fillText(n, px, py); x.letterSpacing = '0px'; font(15); x.fillText(`Level ${f + 1}`, port ? px + 78 : px - 2, port ? py : py + 24); x.textAlign = 'left'; x.globalAlpha = 1; }
    // plumb lines: from each thing down to the word for it
    const pl = seg(ex, .8, 1) * (1 - seg(s, 8.5, 8.62)); if (pl > 0 && !port) { x.globalAlpha = pl; x.strokeStyle = INK; x.lineWidth = 1; for (let i = 0; i < 4; i++) { const c = slotAt(i), y0 = c[1] + (i ? i === 3 ? W * .045 : i === 2 ? -H * .08 : H * .07 : H * .125); x.beginPath(); x.moveTo(c[3], y0 + 6); x.lineTo(c[3], c[2] - 8); x.stroke(); } x.globalAlpha = 1; }
    // thirty nine minutes, on a clock
    if (ex > .5 && s < 8.9) { const c = slotAt(3), r = port ? Math.min(W * .077, 56) : W * .045, v = seg(ex, .7, 1), t = cl(step - 3), a = -Math.PI / 2; x.globalAlpha = v; x.lineWidth = 1.4; x.strokeStyle = INK; x.fillStyle = '#f2f2ef'; x.beginPath(); x.arc(c[0], c[1], r, 0, 7); x.fill(); x.fillStyle = step >= 4 ? '#c9c9c4' : PEN; x.beginPath(); x.moveTo(c[0], c[1]); x.arc(c[0], c[1], r, a, a + 6.28319 * .65 * ease(t)); x.closePath(); x.fill(); x.beginPath(); x.arc(c[0], c[1], r, 0, 7); x.stroke(); for (let i = 0; i < 12; i++) { const q = i / 12 * 6.28319, e = i % 3 ? .93 : .87; x.beginPath(); x.moveTo(c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r); x.lineTo(c[0] + Math.cos(q) * r * e, c[1] + Math.sin(q) * r * e); x.stroke(); } x.globalAlpha = 1; }
    const gd = seg(s, 12.28, 12.5) * (1 - seg(s, 13.52, 13.78)); if (gd > 0) { const p = pt(18, 7.9, 3.2), y = p && p[1]; if (p) { x.fillStyle = '#292d32'; x.fillRect(0, y, W, (H - y) * ease(gd)); } }
    const tn = seg(s, 23.35, 23.75); if (tn > 0 && !port) { x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = 1; TOWN.forEach(([tx, ty, th, up, name], i) => { const p = pt(tx, ty, th), v = ease(cl(tn * 2.2 - i * .3)); if (!p || v <= 0) return; const y1 = H * up, y = mix(p[1], y1, v); x.globalAlpha = .75; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(p[0], y); x.stroke(); x.globalAlpha = cl(v * 4 - 3); font(17, 500); const nw = x.measureText(name).width + 22, back = p[0] > W - 190 || TOWN.some(o => { const q = pt(o[0], o[1], o[2]); return q && q[0] > p[0] + 1 && q[0] < p[0] + nw && o[3] < up; }); x.textAlign = back ? 'right' : 'left'; x.fillText(name, p[0] + (back ? -10 : 10), y1 + 13); x.textAlign = 'left'; x.globalAlpha = 1; }); }
    // the exit light that is on the drawing, and the one that is not
    const xs = seg(s, 12.5, 12.6) * (1 - seg(s, 13.5, 13.65)); if (xs > 0) for (const X0 of sign ? [13.2, M.exit[0]] : [13.2]) { const p = pt(X0 - .24, 7.7, M.exit[2] + .13), q = pt(X0 + .24, 7.7, M.exit[2] - .13); if (!p || !q) continue; const w = q[0] - p[0], h = q[1] - p[1]; x.globalAlpha = xs; x.fillStyle = PEN; x.fillRect(p[0], p[1], w, h); x.fillStyle = '#fff'; font(h * .62, 700); x.textAlign = 'center'; x.fillText('EXIT', p[0] + w / 2, p[1] + h * .73); x.textAlign = 'left'; x.globalAlpha = 1; }
    const xa = seg(s, 12.5, 12.65) * (1 - seg(s, 13.45, 13.6)); if (xa > 0) { const [ex0, ey0, ez0] = M.exit, c = pt(ex0, ey0, ez0), e = pt(ex0 + .42, ey0, ez0); if (c && e) { const r = Math.max(14, Math.abs(e[0] - c[0])), t = cl(seg(s, 12.6, 12.95)); x.globalAlpha = xa; x.strokeStyle = PEN; x.lineWidth = 2.5; x.beginPath(); x.ellipse(c[0], c[1], r * 1.15, r * .8, -.1, -2.2, -2.2 + 6.7 * ease(t)); x.stroke(); x.globalAlpha = 1; } }
    // the ground the small building stands on runs the width of the page
    const gr = seg(s, 19.3, 19.6) * (1 - seg(s, 20.55, 20.75)); if (gr > 0) { const p = pt(0, 0, 0); x.globalAlpha = gr; x.strokeStyle = INK; x.lineWidth = 1.2; x.beginPath(); x.moveTo(0, p[1] + .5); x.lineTo(W, p[1] + .5); x.stroke(); x.globalAlpha = 1; }
  }
  function sheet(a, got, font) {
    x.globalAlpha = a; x.fillStyle = INK; x.strokeStyle = INK; const o = pt(0, 0, 15.45), b = pt(60, 17, 15.45), up = port, px = Math.hypot(b[0] - o[0], b[1] - o[1]) / 62.4;
    font(cl(px * .62, 9, 15), 500); x.textAlign = 'center'; if (px > 13) for (const r of M.rooms) if (r[0] === 3 && r[1] !== 'stair') { const p = pt((r[2] + r[4]) / 2, r[1] === 'hall' ? 9.36 : r[3] < 5 ? 2.75 : 13.2, 15.45), t = r[1] === 'hall' ? 'Corridor' : `${NAMES[r[1]]} ${r[6]}`, w = x.measureText(t).width; x.fillStyle = got < last[M.rooms.indexOf(r)] ? 'rgba(231,231,227,.94)' : 'rgba(255,236,196,.94)'; x.fillRect(p[0] - w / 2 - 5, p[1] - px * .5, w + 10, px); x.fillStyle = INK; x.fillText(t, p[0], p[1] + px * .22); }
    if (!port) { x.lineWidth = 1; for (let i = 0; i <= 10; i++) { const p = pt(i * 6, 0, 15.45); x.beginPath(); x.moveTo(p[0], p[1] - 6); x.lineTo(p[0], p[1] - 24); x.stroke(); x.beginPath(); x.arc(p[0], p[1] - 35, 11, 0, 7); x.stroke(); font(12, 500); x.fillText(i + 1, p[0], p[1] - 31); }
      const y = b[1]; x.textAlign = 'right'; font(cl(px * 2.6, 26, 48)); x.fillText('E2.4', b[0], y + 62); x.textAlign = 'left'; font(15, 600); x.fillText('Level 4 lighting plan', o[0], y + 34); font(15); x.fillText('Looking up. 1 to 100', o[0], y + 56); }
    x.textAlign = 'left'; x.globalAlpha = 1;
  }
  const NAMES = { class: 'Classroom', office: 'Office', stair: 'Stairs', lab: 'Lab', library: 'Library', open: 'Open office', meet: 'Meeting room', lobby: 'Lobby', cafe: 'Cafe', shop: 'Trades shop', wash: 'Washrooms', store: 'Storage', elec: 'Electrical', mech: 'Boiler room', hall: 'Corridor' };

  for (const n of ['pointermove', 'scroll', 'touchstart', 'keydown']) addEventListener(n, () => { touched = performance.now(); go(); }, { passive: true });
  addEventListener('scroll', () => { where(); go(); if (s > 11 || goal > 11) want(frames.out); }, { passive: true });
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; ptr.on = true; ptr.tx = e.clientX; ptr.ty = e.clientY; go(); }, { passive: true }); document.addEventListener('mouseleave', () => { ptr.on = false; go(); });
  addEventListener('resize', () => { if (Math.abs(stage.offsetWidth - W) > 1 || Math.abs(stage.offsetHeight - H) > 1) size(); }); document.addEventListener('visibilitychange', go);
  size(); if (Q.has('s')) { uIntro = 1; const v = +Q.get('s'); document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, v * H); s = goal = v; }
  if (document.fonts) document.fonts.ready.then(size); want(uIntro < 1 ? [...frames.intro, ...frames.in] : [...frames.in, ...frames.intro]); setTimeout(() => want(frames.out), 12000);
})();
