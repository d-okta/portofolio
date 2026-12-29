// Run at /#perangkat after the gallery appears.
(async () => {
  const tools = [...document.querySelectorAll('.tool-select')];
  const tabs = [...document.querySelectorAll('.tool-folders button')];
  const gallery = document.querySelector('.tool-gallery');
  const pause = document.querySelector('#perangkat .preview-toggle');
  if (pause.offsetWidth && pause.getAttribute('aria-pressed') === 'false') {
    const wave = document.querySelector('.pocket-wave');
    const animations = [wave, gallery.querySelector('.tool-project:not([hidden])')].map(el => el.getAnimations().find(a => a.animationName?.startsWith('archive-')));
    if (animations.some(a => !a)) throw Error('Missing archive motion');
    pause.click();
    await new Promise(resolve => requestAnimationFrame(resolve));
    if (animations.some(a => a.playState !== 'paused')) throw Error('Archive did not pause');
    pause.click();
  }
  if (!tools.length || tabs.length !== 3) throw Error('Missing tools');
  for (const tool of tools) {
    const tab = tabs[[...document.querySelectorAll('.tool-set')].indexOf(tool.parentElement)];
    tab.click();
    if (!tool.offsetWidth || tab.getAttribute('aria-pressed') !== 'true') throw Error('Wrong folder');
    tool.click();
    const works = [...gallery.querySelectorAll('.tool-project:not([hidden])')];
    if (works.length !== Number(tool.querySelector('sup').textContent) || tool.getAttribute('aria-pressed') !== 'true') throw Error(tool.textContent);
    for (const work of works) {
      if (!work.dataset.tools.split('|').includes(tool.dataset.tool)) throw Error('Wrong project');
      work.click();
      const dialog = document.getElementById(work.dataset.open);
      if (!dialog?.open || dialog.querySelector('h3').textContent !== work.querySelector('strong').textContent) throw Error(work.href);
      dialog.close();
      await new Promise(resolve => requestAnimationFrame(resolve));
    }
    if (document.documentElement.scrollWidth > innerWidth) throw Error('Page overflows');
  }
  tools[0].click();
})();
