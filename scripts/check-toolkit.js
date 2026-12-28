// Run on Beranda after the toolkit enters the viewport.
(async () => {
  const tools = document.querySelectorAll('.tool-select');
  if (!tools.length) throw Error('Missing toolkit');
  const controls = document.querySelector('.tool-controls');
  const title = document.querySelector('.tool-caption strong');
  for (const tool of tools) {
    tool.focus();
    tool.click();
    const count = Number(tool.querySelector('sup').textContent);
    if (tool.getAttribute('aria-pressed') !== 'true' || document.querySelectorAll('.tool-select[aria-pressed=true]').length !== 1) throw Error('Wrong tool selected');
    if (controls.hidden !== (count === 1)) throw Error('Wrong gallery controls');
    const first = title.textContent;
    const seen = new Set();
    for (let i = 0; i < count; i++) {
      if (!title.textContent) throw Error('Missing project title');
      seen.add(title.textContent);
      const active = document.querySelector('.tool-strip [aria-current]');
      if (active?.getAttribute('aria-label') !== title.textContent) throw Error('Thumbnail and project title differ');
      const image = document.querySelector('.tool-prints img');
      if (image) await image.decode();
      if (count > 1) controls.lastElementChild.click();
    }
    if (seen.size !== count || title.textContent !== first) throw Error(`Incorrect projects: ${tool.textContent}`);
    if (count > 1) {
      controls.firstElementChild.click();
      if (title.textContent !== [...seen].at(-1)) throw Error('Previous project did not wrap');
      document.querySelector('.tool-strip button').click();
      if (title.textContent !== first) throw Error('Thumbnail did not select the first project');
    }
  }
  tools[0].click();
})();
