/* A light touch on the mouse wheel: the page eases into place over about a fifth of a second. Touch, keys, links and pinch zoom keep the browser's own scrolling. */
(() => { if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  let to = 0, at = 0, raf = 0, last = 0; const max = () => document.documentElement.scrollHeight - innerHeight, stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const step = n => { if (Math.abs(scrollY - at) > 3) return stop(); /* something else moved the page: let it */
    const dt = Math.max(.004, Math.min(.05, (n - last) / 1000)); last = n; at += (to - at) * (1 - Math.exp(-dt * 16)); const done = Math.abs(to - at) < .4; if (done) at = to; scrollTo({ top: at, behavior: 'instant' }); raf = done ? 0 : requestAnimationFrame(step); };
  addEventListener('wheel', e => { if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault(); const d = e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? innerHeight * .9 : 1); if (!raf) { at = to = scrollY; last = performance.now(); } to = Math.max(0, Math.min(max(), to + d)); if (!raf) raf = requestAnimationFrame(step); }, { passive: false });
  addEventListener('keydown', stop); addEventListener('pointerdown', stop); })();
