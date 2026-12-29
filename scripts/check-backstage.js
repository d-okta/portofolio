// Run on /#di-balik-layar with the album visible.
(async () => {
  const photos = document.querySelectorAll('.photo-print');
  const viewer = document.querySelector('.graphic-viewer');
  if (photos.length !== 6) throw Error('Incomplete production album');
  for (const photo of photos) {
    photo.click();
    const image = viewer.querySelector('img');
    await image.decode();
    if (!viewer.open || image.src !== photo.href || !image.alt) throw Error(photo.href);
    viewer.close();
    await new Promise(resolve => requestAnimationFrame(resolve));
  }
  if (matchMedia('(min-width: 901px) and (pointer: fine)').matches) {
    const first = photos[0];
    const left = first.offsetLeft;
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    if (first.offsetLeft <= left) throw Error('Photo did not move');
    document.querySelector('.photo-reset').click();
    if (first.offsetLeft !== left) throw Error('Album did not reset');
  }
})();
