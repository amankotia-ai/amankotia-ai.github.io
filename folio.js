// Folio draft: films that load and play only in view, the pointer label over cards, the index that
// follows the sections, and the arrival rise.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Arrival: number the .rise elements in reading order, then let them in once the fonts are ready.
  document.querySelectorAll('.rise').forEach((el, i) => el.style.setProperty('--i', i));
  // A short timeout, not an animation frame, so the page still arrives in a tab the browser holds back.
  const go = () => setTimeout(() => document.documentElement.classList.add('ready'), 30);
  (document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]) : Promise.resolve()).then(go);

  // Films: a video carries data-src and a poster; it gets its source when it comes near the window
  // and plays only while at least a fifth of it is on screen.
  const films = [...document.querySelectorAll('video[data-src]')];
  const near = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const v = e.target;
      if (!v.src) { v.src = v.dataset.src; v.load(); }
      near.unobserve(v);
    }
  }, { rootMargin: '400px 0px' });
  const view = new IntersectionObserver(entries => {
    for (const e of entries) {
      const v = e.target;
      if (e.isIntersecting && e.intersectionRatio >= 0.2 && !still) {
        if (!v.src) { v.src = v.dataset.src; v.load(); }
        v.play().catch(() => {});
      } else v.pause();
    }
  }, { threshold: [0, 0.2, 0.6] });
  films.forEach(v => { v.muted = true; near.observe(v); view.observe(v); });

  // Rows further down rise once as they come into view.
  const later = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('seen'); later.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.scroll-rise').forEach(el => later.observe(el));

  // The pointer label over cards.
  const label = document.querySelector('.pointer');
  if (label && matchMedia('(hover: hover)').matches) {
    let raf = 0, x = -100, y = -100;
    const place = () => { raf = 0; label.style.setProperty('--x', x + 'px'); label.style.setProperty('--y', y + 'px'); };
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(place); }, { passive: true });
    document.querySelectorAll('.card').forEach(card => {
      card.addEventListener('pointerenter', e => { x = e.clientX; y = e.clientY; place(); label.textContent = card.dataset.label || 'Open project'; label.classList.add('on'); });
      card.addEventListener('pointerleave', () => label.classList.remove('on'));
    });
  }

  // The index follows the page: the last section whose top has passed a third of the window.
  const links = [...document.querySelectorAll('.index a[href^="#"]')];
  const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (sections.length > 1) {
    let ticking = false;
    const mark = () => {
      ticking = false;
      const line = innerHeight / 3;
      let current = sections[0];
      for (const s of sections) if (s.getBoundingClientRect().top <= line) current = s;
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) current = sections[sections.length - 1];
      for (const a of links) a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + current.id));
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(mark); } }, { passive: true });
    addEventListener('resize', mark);
    mark();
  }
})();
