// Run on Beranda after the opening sequence is ready.
(async () => {
  const years = document.querySelectorAll('.timeline-head a');
  if (years.length !== 4 || document.querySelectorAll('#tahun-2026 h3').length !== 3) throw Error('Incomplete journal');
  for (const link of years) {
    const entry = document.querySelector(link.hash);
    if (entry.querySelector('time').textContent !== link.textContent) throw Error(link.hash);
    link.click();
    await new Promise(resolve => setTimeout(resolve, 1100));
    const top = entry.getBoundingClientRect().top;
    if (top < 63 || top > 100) throw Error(`${link.hash} at ${top}`);
    await Promise.all([...entry.querySelectorAll('img')].map(img => img.decode()));
    const year = entry.querySelector('time').getBoundingClientRect();
    const center = document.documentElement.clientWidth / 2;
    if (Math.abs(year.left + year.width / 2 - center) > 1) throw Error(`Off-center year: ${link.hash}`);
    const art = entry.querySelector('.journal-art, .journal-book, .journal-contact').getBoundingClientRect();
    if (innerWidth > 800 && (Number(link.textContent) % 2 ? art.right > center : art.left < center)) throw Error('Artwork crossed the timeline');
    if (document.documentElement.scrollWidth > innerWidth) throw Error('Journal overflow');
  }
})();
