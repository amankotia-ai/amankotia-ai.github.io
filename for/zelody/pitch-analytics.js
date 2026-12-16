// Use the portfolio's loader so attribution uses the same project and consent settings.
(() => {
  const tags = new URLSearchParams(location.search);
  const campaign = { prospect: 'zelody' };
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) {
    const value = tags.get(key);
    if (value && /^[a-z0-9_-]{1,80}$/i.test(value)) campaign[key] = value;
  }
  const record = (name, fields = {}) => window.capturePostHogEvent?.(name, { ...campaign, ...fields });
  const onceVisible = () => {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', onceVisible);
    record('pitch_viewed');
    // The preview gains its full height once its document and fonts load.
    // Wait for that layout, then count headings that remain in view.
    const observeSections = () => {
      const visible = new Set();
      const pending = new Map();
      const observe = el => {
        if (pending.has(el) || document.hidden) return;
        pending.set(el, setTimeout(() => {
          pending.delete(el);
          const box = el.getBoundingClientRect();
          if (document.hidden || box.bottom <= 0 || box.top >= innerHeight * .9) return;
          record('pitch_section_viewed', { section: el.closest('section').id });
          visible.delete(el);
          seen.unobserve(el);
        }, 400));
      };
      const cancel = el => {
        clearTimeout(pending.get(el));
        pending.delete(el);
      };
      const seen = new IntersectionObserver(entries => {
        for (const {target, isIntersecting} of entries) {
          if (isIntersecting) { visible.add(target); observe(target); }
          else { visible.delete(target); cancel(target); }
        }
      }, { rootMargin: '0px 0px -10% 0px' });
      document.addEventListener('visibilitychange', () => visible.forEach(document.hidden ? cancel : observe));
      document.querySelectorAll('.plate .legend, #pilot h2').forEach(el => seen.observe(el));
    };
    const afterLayout = async () => {
      const site = document.querySelector('#live');
      await Promise.all([document.fonts.ready, site.contentDocument?.fonts.ready]);
      requestAnimationFrame(() => requestAnimationFrame(observeSections));
    };
    if (document.readyState === 'complete') afterLayout();
    else window.addEventListener('load', afterLayout, { once: true });
  };
  document.addEventListener('visibilitychange', onceVisible);
  onceVisible();
  // Count email intent only. No message, form input or address is sent with the event.
  document.querySelector('#pilot a.contact').addEventListener('click', () => record('pitch_contact_clicked', { channel: 'email' }));
  document.querySelector('#web-field .open').addEventListener('click', () => record('pitch_website_opened'));
  const played = new Set();
  document.addEventListener('playing', event => {
    if (!event.target.matches('[data-kind="motion"] video')) return;
    const clip = event.target.getAttribute('src').split('/').pop().split('.')[0];
    if (played.has(clip)) return;
    played.add(clip);
    record('pitch_film_played', { clip });
  }, true);
})();
