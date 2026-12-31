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
