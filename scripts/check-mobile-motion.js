// Run at the top of Beranda in a touch viewport (390 × 844) after the loader closes.
(async () => {
  const stage = document.querySelector('.film-stage.in-motion');
  if (!stage || innerWidth > 900) throw Error('Use a phone viewport with motion enabled');
  const field = stage.parentElement;
  const groups = [...stage.querySelectorAll('.film-set')];
  const top = field.getBoundingClientRect().top + scrollY - 64;
  const span = field.offsetHeight - innerHeight + 64;
  const waitFor = async condition => {
    const start = performance.now();
    while (!condition()) {
      if (performance.now() - start > 5000) throw Error('Stage did not become ready');
      await new Promise(requestAnimationFrame);
    }
  };
  const mesh = document.querySelector('canvas.bg');
  if (mesh) {
    const observer = new MutationObserver(() => {});
    observer.observe(mesh, { attributes: true, attributeFilter: ['width', 'height'] });
    window.dispatchEvent(new Event('resize'));
    const cleared = observer.takeRecords().length;
    observer.disconnect();
    if (cleared) throw Error('Resize without a size change cleared the mesh');
  }
  const deck = document.querySelector('.hero-preview');
  const cards = [...deck.querySelectorAll(':scope > :is(a, .hero-film)')];
  const boxes = () => cards.map(card => card.getBoundingClientRect());
  const stacked = boxes();
  if (cards.length !== 4 || Math.max(...stacked.map(r => r.left)) >= Math.min(...stacked.map(r => r.right)) ||
      Math.max(...stacked.map(r => r.top)) >= Math.min(...stacked.map(r => r.bottom))) throw Error('Cards must start stacked');
  document.querySelector('.profile [href="#proyek"]').click();
  await waitFor(() => Math.abs(document.querySelector('.hero').getBoundingClientRect().top - 64) < 1);
  const [a,b,c,d] = boxes();
  if (a.right >= b.left || c.right >= d.left || Math.max(a.bottom,b.bottom) >= Math.min(c.top,d.top)) throw Error('Cards did not open into two rows');
  for (const card of cards) {
    const r = card.getBoundingClientRect();
    const link = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('a');
    if (!link || !card.contains(link)) throw Error('Unreachable discipline');
  }
  if (stage.querySelectorAll('video').length !== 14) throw Error('Missing clips');
  for (const [i, group] of groups.entries()) {
    scrollTo(0, top + span * (i + .55) / groups.length);
    await waitFor(() => [...group.querySelectorAll('video')].every(v => !v.paused && v.currentTime > 0));
  }
  const posters = document.querySelector('.home-graphics');
  scrollTo(0, posters.getBoundingClientRect().bottom + scrollY - innerHeight * 1.2);
  const prints = [...posters.querySelectorAll('.graphic-print')];
  if (prints.length !== 36) throw Error('Missing posters');
  await waitFor(() => prints.every(print => {
    const rect = print.getBoundingClientRect();
    return print.querySelector('img').naturalWidth && print.contains(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2));
  }));
})();
