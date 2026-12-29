// Run at /#perangkat after the gallery appears.
(async () => {
  const tools = [...document.querySelectorAll('.tool-select')];
  const picker = document.querySelector('.tool-menu select');
  const gallery = document.querySelector('.tool-gallery');
  if (!tools.length || picker.options.length !== tools.length) throw Error('Missing tools');
  for (const [i, tool] of tools.entries()) {
    if (picker.offsetWidth) {
      picker.selectedIndex = i;
      picker.dispatchEvent(new Event('change'));
    } else tool.click();
    const works = [...gallery.querySelectorAll('.tool-project:not([hidden])')];
    if (works.length !== Number(tool.querySelector('sup').textContent) || picker.selectedIndex !== i) throw Error(tool.textContent);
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
