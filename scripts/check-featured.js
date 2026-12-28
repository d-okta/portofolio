// Run on /#karya with the pointer outside the list.
(async () => {
  const links = [...document.querySelectorAll('.slide-hit')];
  const split = matchMedia('(min-width: 901px) and (hover: hover) and (pointer: fine)').matches;
  if (links.length !== 6) throw Error('Missing selected projects');
  for (const link of links) {
    link.focus({ preventScroll: true });
    const preview = link.querySelector('.slide-preview');
    const media = getComputedStyle(preview.querySelector('.slide-media'));
    if (media.clipPath !== 'none' || Number(media.getPropertyValue('--cover')) || getComputedStyle(link.querySelector('h3')).opacity !== '1') {
      throw Error(`Keyboard focus must reveal ${link.href} immediately`);
    }
    const clip = preview.querySelector('video');
    if (!clip?.muted || !clip.loop || !clip.playsInline || !clip.poster || clip.error) throw Error(`Invalid preview: ${link.href}`);
    const visible = links.filter(item => item.querySelector('.slide-preview').offsetWidth);
    if (!visible.includes(link) || visible.length !== (split ? 1 : links.length)) throw Error('Wrong preview on focus');
    if (split && link.getBoundingClientRect().right >= preview.getBoundingClientRect().left) throw Error('Preview covers the index');
    if (document.documentElement.scrollWidth > innerWidth) throw Error('Horizontal overflow');
    if (link.dataset.open) {
      link.click();
      const dialog = document.getElementById(link.dataset.open);
      if (!dialog.open) throw Error(`Missing details: ${link.href}`);
      dialog.close();
      await new Promise(resolve => requestAnimationFrame(resolve));
    }
  }
})();
