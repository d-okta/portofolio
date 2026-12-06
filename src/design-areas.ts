export function initDesignAreas() {
  for (const stage of document.querySelectorAll<HTMLElement>('.chapter-stage')) {
    const controls = stage.querySelector<HTMLElement>('.zoom-controls')!;
    const toggle = controls.querySelector<HTMLButtonElement>('.area-toggle')!;
    const samples = stage.querySelectorAll<HTMLElement>('.design-sample');
    const initial = Number(stage.dataset.focus) / 100;
    let position = initial;

    function select(at: number) {
      position = Math.max(0, Math.min(1, at));
      stage.style.setProperty('--crop-at', String(position));
      for (const map of stage.querySelectorAll('.area-map')) {
        map.setAttribute('aria-valuenow', String(Math.round(position * 100)));
      }
    }

    function inspect(active: boolean) {
      stage.classList.toggle('inspecting', active);
      toggle.setAttribute('aria-pressed', String(active));
      if (!active) select(initial);
    }

    select(initial);
    controls.hidden = false;
    toggle.addEventListener('click', () => {
      const active = !stage.classList.contains('inspecting');
      inspect(active);
      if (active) {
        const map = stage.querySelector<HTMLElement>('.map-ready .area-map')!;
        map.focus({ preventScroll: true });
        const rect = map.getBoundingClientRect();
        if (rect.top < 64 || rect.bottom > innerHeight) map.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
    });

    for (const sample of samples) {
      const frame = sample.querySelector<HTMLElement>('.screen-window')!;
      const strip = frame.querySelector<HTMLImageElement>('.screen-strip')!;
      const map = sample.querySelector<HTMLElement>('.area-map')!;
      let region = 1;

      function measure() {
        if (!strip.naturalHeight || !frame.clientWidth || !frame.clientHeight) return;
        const height = frame.clientHeight;
        const width = frame.clientWidth;
        const fit = Math.min(1, height / (width * strip.naturalHeight / strip.naturalWidth));
        const overview = width * fit;
        const gutter = Math.max(4, Math.min(14, width * .016));
        const detail = Math.max(1, width - overview - gutter);
        region = Math.min(1, overview / detail);
        sample.style.setProperty('--fit', String(fit));
        sample.style.setProperty('--frame-height', `${height}px`);
        sample.style.setProperty('--detail-width', `${detail}px`);
        sample.style.setProperty('--region-height', `${region * 100}%`);
        sample.classList.add('map-ready');
        toggle.disabled = false;
      }

      new ResizeObserver(measure).observe(frame);
      strip.addEventListener('load', measure);
      measure();

      map.addEventListener('click', event => {
        const rect = map.getBoundingClientRect();
        const center = (event.clientY - rect.top) / rect.height;
        inspect(true);
        select(region < 1 ? (center - region / 2) / (1 - region) : position);
      });
      map.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
          inspect(false);
          toggle.focus({ preventScroll: true });
          return;
        }
        const positions: Record<string, number> = {
          ArrowDown: position + .02, ArrowRight: position + .02, PageDown: position + .1,
          ArrowUp: position - .02, ArrowLeft: position - .02, PageUp: position - .1,
          Home: 0, End: 1,
        };
        if (!Object.hasOwn(positions, event.key)) return;
        event.preventDefault();
        inspect(true);
        select(positions[event.key]);
      });
    }
  }
}
