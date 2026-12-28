// Run after the toolkit enters the viewport, with all tools closed.
(async () => {
  const tools = document.querySelectorAll('.tool');
  if (!tools.length) throw Error('Missing toolkit');
  for (const tool of tools) {
    const summary = tool.querySelector('summary');
    summary.focus();
    summary.click();
    await new Promise(resolve => requestAnimationFrame(resolve));
    if (!tool.open || document.querySelectorAll('.tool[open]').length !== 1 || !tool.querySelector('.tool-use').textContent.trim()) throw Error(`Missing projects: ${summary.textContent}`);
    if (getComputedStyle(tool.parentElement).opacity !== '1') throw Error('Focused tool is hidden');
    summary.click();
  }
})();
