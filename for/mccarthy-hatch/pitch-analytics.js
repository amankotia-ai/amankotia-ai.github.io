// Use the portfolio's loader so attribution uses the same project and consent settings.
(() => {
  const tags = new URLSearchParams(location.search);
  const campaign = { prospect: 'mccarthy-hatch' };
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) {
    const value = tags.get(key);
    if (value && /^[a-z0-9_-]{1,80}$/i.test(value)) campaign[key] = value;
  }
  const record = (name, fields = {}) => window.capturePostHogEvent?.(name, { ...campaign, ...fields });
  const onceVisible = () => {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', onceVisible);
    record('pitch_viewed');
    // Observe the headings. The full website is taller than a single viewport.
    const seen = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const section = entry.target.closest('section').id;
        record('pitch_section_viewed', { section });
        seen.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('.plate .legend, #pilot h2').forEach(el => seen.observe(el));
  };
  document.addEventListener('visibilitychange', onceVisible);
  onceVisible();
  // Count email intent only. No message, form input or address is sent with the event.
  document.querySelector('#pilot a.contact').addEventListener('click', () => record('pitch_contact_clicked', { channel: 'email' }));
  document.querySelector('#web-field .open').addEventListener('click', () => record('pitch_website_opened'));
  const video = document.querySelector('#motion video');
  const played = new Set();
  video.addEventListener('playing', () => {
    const clip = video.getAttribute('src').split('/').pop().split('.')[0];
    if (played.has(clip)) return;
    played.add(clip);
    record('pitch_film_played', { clip });
  });
})();
