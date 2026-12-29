// Run at the top of Beranda after the loader closes, with the pointer outside the stack.
(async () => {
  const deck = document.querySelector('.shuffle-deck');
  if (!deck) throw Error('Open Beranda on a desktop with motion enabled.');
  const stage = document.querySelector('.is-choreographed .intro-stage');
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const startY = scrollY;
  const profile = document.querySelector('.profile');
  const portrait = profile.querySelector('.profile-portrait img');
  const orbit = profile.querySelector('.portrait-orbit');
  const previews = [...profile.querySelectorAll('.profile-work')].filter(link => link.offsetWidth);
  await Promise.all([portrait, ...previews.map(link => link.querySelector('img'))].map(img => img.decode()));
  const photo = portrait.getBoundingClientRect();
  if (!photo.width || Math.abs(photo.left + photo.right - document.documentElement.clientWidth) > 2 || photo.top < 63) throw Error('The opening portrait must be centered');
  if (!orbit.width || !orbit.height || getComputedStyle(orbit).pointerEvents !== 'none') throw Error('The backdrop must sit behind the clickable previews');
  if (document.querySelector('.orbit-toggle, .preview-toggle, .film-pause, .loader-skip')) throw Error('Unexpected animation control');
  const windows = previews.map(link => link.querySelector('.work-window'));
  const positions = () => windows.map(el => getComputedStyle(el).offsetDistance);
  const sample = () => orbit.getContext('2d').getImageData(orbit.width * .3, 0, 2, orbit.height).data;
  const moving = async () => {
    const before = sample();
    await new Promise(resolve => setTimeout(resolve, 250));
    return sample().some((value, i) => value !== before[i]);
  };
  const initial = positions();
  if (!await moving() || positions().some((value, i) => value === initial[i])) throw Error('The wave and all work windows should move without input');
  const menu = document.querySelector('.menu-btn');
  menu.click();
  await frame(); await frame();
  const paused = positions();
  if (await moving() || positions().some((value, i) => value !== paused[i])) throw Error('The wave or a work window did not pause');
  menu.click();
  if (!await moving() || positions().some((value, i) => value === paused[i])) throw Error('The wave and work windows should resume together');
  if (previews.length !== (innerHeight <= 600 ? 4 : 6)) throw Error('Missing work around the portrait');
  const [film, rohe, poster, game, web, design] = previews.map(link => link.getBoundingClientRect());
  if (film.left < 16 || document.documentElement.clientWidth - rohe.right < 16 ||
      poster.left <= film.right || game.right >= rohe.left ||
      (web && (web.top <= film.bottom || design.top <= rohe.bottom || poster.top <= film.top || game.top <= rohe.top))) {
    throw Error('Keep the work inset and staggered on either side of the portrait');
  }
  for (const link of previews) {
    const r = link.getBoundingClientRect();
    if (!link.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) throw Error(`Unreachable opening preview: ${link.href}`);
    const tilt = (clientX, clientY) => {
      link.dispatchEvent(new PointerEvent('pointermove', { clientX, clientY, pointerType: 'mouse' }));
      return new DOMMatrixReadOnly(link.style.getPropertyValue('--tilt'));
    };
    const a = tilt(r.left, r.top), b = tilt(r.right, r.bottom);
    link.dispatchEvent(new PointerEvent('pointerleave'));
    if (a.m13 * b.m13 >= 0 || a.m23 * b.m23 >= 0 || link.style.getPropertyValue('--tilt')) throw Error(`Tilt must follow both axes and reset: ${link.href}`);
    if (link.dataset.open) {
      const dialog = document.getElementById(link.dataset.open);
      link.focus();
      link.click();
      await frame();
      if (!dialog.open || scrollY !== startY) throw Error('Project details moved the page away from the portrait');
      dialog.close();
      await frame();
    }
  }
  if (stage && getComputedStyle(stage.querySelector('.field-media')).visibility !== 'hidden') throw Error('Project previews appeared before the introduction');
  profile.querySelector('[href="#proyek"]').click();
  const entered = performance.now();
  while (stage ? document.activeElement.id !== 'hero-title' : Math.abs(document.querySelector('#proyek').getBoundingClientRect().top - 64) > .5) {
    if (performance.now() - entered > 3500) throw Error('Lihat karya did not reach the project stack');
    await frame();
  }
  await frame(); await frame();
  const deckY = scrollY;
  if (stage && [orbit, ...previews].some(el => getComputedStyle(el).visibility !== 'hidden')) throw Error('Opening scene must clear the stack');
  const cards = [...deck.querySelectorAll(':scope > :is(.field, a, .hero-film)')];
  const faces = cards.map(card => card.querySelector('.field-media') || card);
  const bounds = () => faces.map(face => face.getBoundingClientRect());
  const stack = bounds();
  const lifts = (stage ? faces : [deck]).map(face => face.getAnimations().find(a => a.animationName === 'deck-lift'));
  const times = lifts.map(a => a?.currentTime);
  await frame(); await frame();
  if (lifts.some((a, i) => !a || a.currentTime <= times[i])) throw Error('Every idle card should lift');
  if (Math.max(...stack.map(r => r.left)) >= Math.min(...stack.map(r => r.right)) ||
      Math.max(...stack.map(r => r.top)) >= Math.min(...stack.map(r => r.bottom))) throw Error('The opening cards no longer overlap at a common point');
  const move = (x, y) => document.dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: y, pointerType: 'mouse' }));
  for (const [index, card] of cards.entries()) {
    const face = faces[index];
    const area = (card === face ? deck : card).getBoundingClientRect();
    const focusX = area.left + area.width * (card === face ? .5 : .75);
    const focusY = area.top + area.height / 2;
    const matrix = el => new DOMMatrixReadOnly(getComputedStyle(el).transform === 'none' ? undefined : getComputedStyle(el).transform);
    const pose = () => face === card ? matrix(card) : matrix(card).multiply(matrix(face));
    const initial = pose();
    const scale = m => Math.hypot(m.a, m.b);
    const home = bounds()[index];
    const x = home.left + home.width / 2, y = home.top + home.height / 5;
    if (!faces[index].contains(document.elementFromPoint(x, y))) throw Error(`Card ${index} has no exposed handle`);
    if (index === 0) {
      move(x, y);
      while (!card.style.transform) await frame();
      move(0, 0);
      const exit = performance.now();
      while (card.style.transform) {
        await frame();
        if (card.style.zIndex === '1' || performance.now() - exit > 350) throw Error('Quick exit completed the unwanted shuffle');
      }
    }
    let layer = getComputedStyle(card).zIndex;
    for (const entering of [true, false]) {
      move(entering ? x : 0, entering ? y : 0);
      if (entering && lifts.some(a => a.playState !== 'paused')) throw Error('Idle motion continued during the shuffle');
      const start = performance.now();
      let lifted = false;
      do {
        await frame();
        const rects = bounds(), r = rects[index];
        if (r.top < home.top - 8 && Math.abs(r.width - home.width) < 1) lifted = true;
        const next = getComputedStyle(card).zIndex;
        if (next !== layer && rects.slice(index + 1).some(b => r.right > b.left && r.left < b.right && r.bottom > b.top && r.top < b.bottom)) {
          throw Error(`Card ${index} crossed a layer before clearing it`);
        }
        layer = next;
        if (performance.now() - start > 1800) throw Error(`Card ${index} did not settle`);
      } while (entering ? Math.abs(scale(pose()) / scale(initial) - 1.32) > .0001 : card.style.transform);
      const angle = m => Math.atan2(m.b, m.a);
      const rect = face.getBoundingClientRect();
      if (entering && Math.hypot(rect.left + rect.width / 2 - focusX, rect.top + rect.height / 2 - focusY) > 1) throw Error(`Card ${index} missed the shared zoom center`);
      if (Math.abs(angle(pose()) - (entering ? 0 : angle(initial))) > .001) throw Error(`Wrong tilt for card ${index}`);
      if (entering && !lifted) throw Error(`Card ${index} did not lift before enlarging`);
      if (index < cards.length - 1 && (layer === '1') !== entering) throw Error(`Wrong layer for card ${index}`);
      const caption = face.matches('.field-media') ? getComputedStyle(face, '::before') : getComputedStyle(face.querySelector('a > span:last-child'));
      if (Math.abs(parseFloat(caption.backgroundSize) - (entering ? 100 : 0)) > 1) throw Error(`Missing caption feedback for card ${index}`);
      if (entering && cards.some(other => other !== card && !other.style.transform.includes('rotate('))) throw Error('The resting cards did not fan out');
    }
  }
  console.log(`All ${cards.length} previews shuffle and return. Layer changes occur only at clearance.`);
  if (stage) {
    try {
      scrollTo(0, deckY + innerHeight * .98);
      await frame(); await frame();
      const title = document.querySelector('.manifesto-text').getBoundingClientRect(), area = stage.getBoundingClientRect();
      const [a, b, c, d] = bounds();
      if (Math.abs(title.left + title.right - area.left - area.right) > 2 || Math.abs(title.top + title.bottom - area.top - area.bottom) > 2 ||
          Math.max(a.bottom, b.bottom) >= title.top || Math.min(c.top, d.top) <= title.bottom || a.right >= b.left || c.right >= d.left) {
        throw Error('Manifesto needs a centered heading between two separated pairs of cards');
      }
      const drift = faces.map(face => face.getAnimations().find(a => a.animationName === 'corner-drift'));
      if (drift.some(a => a?.playState !== 'running')) throw Error('All four corners should drift independently');
      for (const face of faces) {
        const r = face.getBoundingClientRect();
        const link = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('a');
        if (!link || !face.contains(link)) throw Error(`Unreachable corner: ${face.dataset.caption}`);
      }
      if (Math.max(c.bottom, d.bottom) >= stage.querySelector('.intro-guide').getBoundingClientRect().top) throw Error('Lower cards overlap the progress line');
      scrollTo(0, deckY + innerHeight * 1.97);
      await frame(); await frame();
      const choices = [...stage.querySelectorAll('.program-choice')];
      const initialChoice = choices.find(choice => choice.checked);
      if (choices.length !== 3 || !initialChoice) throw Error('Programming needs three selectable projects');
      try {
        for (const [index, choice] of choices.entries()) {
          choice.labels[0].click();
          const visible = [...stage.querySelectorAll('.program-entry')].filter(entry => entry.getClientRects().length);
          if (visible.length !== 1 || visible[0].id !== choice.getAttribute('aria-controls')) throw Error('Only the selected project should be on stage');
          const sheet = visible[0];
          await Promise.all(sheet.getAnimations({ subtree: true }).map(animation => animation.finished));
          const link = sheet.querySelector('.program-archive');
          if (link.hash !== ['#web', '#app', '#game'][index]) throw Error('Wrong project archive');
          if (link.hash === '#game' && sheet.querySelectorAll('a.game-shot').length !== 3) throw Error('BlockDown needs three selectable screens');
          if (link.hash !== '#game') {
            const views = [...sheet.querySelectorAll('.program-view input')];
            if (views.length !== 3) throw Error(`Missing views for ${sheet.id}`);
            const original = views.find(view => view.checked);
            try {
              for (const view of views) {
                view.labels[0].click();
                const shots = [...sheet.querySelectorAll('.program-shot')].filter(el => el.getClientRects().length);
                const shot = shots[0];
                if (shots.length !== 1 || shot.id !== view.getAttribute('aria-controls') || shot.href !== view.labels[0].querySelector('img').src) {
                  throw Error(`Wrong preview for ${view.getAttribute('aria-controls')}`);
                }
                await shot.querySelector('img').decode();
              }
            } finally { original.labels[0].click(); }
          }
          for (const target of sheet.querySelectorAll('a')) {
            if (!target.getClientRects().length) continue;
            const r = target.getBoundingClientRect();
            if (!target.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))) throw Error('Selected project links must be reachable');
          }
        }
      } finally { initialChoice.labels[0].click(); }
      const designs = [...stage.querySelectorAll('[name="study-project"]')];
      const original = designs.find(input => input.checked);
      if (designs.length !== 5) throw Error('Five website designs expected');
      scrollTo(0, deckY + innerHeight * 3.14);
      await frame(); await frame();
      try {
        for (const design of designs) {
          design.labels[0].click();
          const panel = document.getElementById(design.getAttribute('aria-controls'));
          const sections = panel.querySelectorAll('.study-step input');
          const views = [...panel.querySelectorAll('.study-view')];
          const paired = ['rohe', 'first-project'].includes(design.value);
          if (sections.length !== 4 || views.length !== (paired ? 2 : 1) || !panel.getClientRects().length) throw Error(`Incomplete study: ${design.value}`);
          for (const i of [1, 2, 3, 2, 1, 0]) {
            sections[i].labels[0].click();
            await frame(); await frame();
            for (const view of views) {
              const img = view.querySelector('img');
              await img.decode();
              const crop = view.querySelector('.study-crop').getBoundingClientRect();
              const source = img.getBoundingClientRect();
              const frame = view.querySelector('.study-frame');
              const caption = view.querySelector('.study-caption');
              const detail = view.querySelector('.study-detail');
              const gap = parseFloat(getComputedStyle(frame).columnGap);
              if (Math.abs(caption.offsetWidth - crop.width - gap - detail.offsetWidth) > 1.5 ||
                  getComputedStyle(frame).backgroundColor !== 'rgba(0, 0, 0, 0)') throw Error(`Frame does not fit ${view.href}`);
              const size = key => Number(view.style.getPropertyValue(`--${key}`));
              const scale = source.height / size('sheet-h');
              const [y, h] = [[0, size('opening')], [size('y2'), size('h2')], [size('y3'), size('h3')], [0, size('sheet-h')]][i];
              if (!sections[i].checked || !crop.width || Math.abs(crop.top - source.top - y * scale) > 1 ||
                  Math.abs(crop.height - h * scale) > 1) throw Error(`Wrong section ${i} in ${view.href}`);
            }
          }
        }
      } finally { original.labels[0].click(); }
      const film = stage.querySelector('.film-stage');
      const groups = [...film.querySelectorAll('.film-set')];
      if (groups.length !== 5 || film.querySelectorAll('.film-shot').length !== 14) throw Error('Missing film previews');
      for (const i of [0, 1, 2, 3, 4, 3, 2, 1, 0]) {
        scrollTo(0, deckY + innerHeight * .608 * (10.63 + i * 1.95));
        await frame(); await frame();
        const title = film.querySelector('h3').getBoundingClientRect();
        const area = film.getBoundingClientRect();
        if (Math.abs(title.left + title.right - area.left - area.right) > 2 || Math.abs(title.top + title.bottom - area.top - area.bottom) > 2) throw Error('Video heading is off-center');
        for (const shot of groups[i].querySelectorAll('.film-shot')) {
          const r = shot.getBoundingClientRect();
          if (shot.matches('[data-tall]') && (!shot.matches(':only-child') || (matchMedia('(aspect-ratio > 6/5)').matches && r.height < area.height * .5))) {
            throw Error(`Portrait preview too small: ${shot.dataset.film}`);
          }
          if (getComputedStyle(shot).opacity !== '1' || !shot.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) throw Error(`Unreachable film: ${shot.dataset.film}`);
          if (r.left < title.right && r.right > title.left && r.top < title.bottom && r.bottom > title.top) throw Error('Clip overlaps Video heading');
        }
      }
      const prints = [...stage.querySelectorAll('.poster-wall a')];
      for (const [time, count] of [[20.5, 2], [22.1, null], [23.6, 36], [20.5, 2]]) {
        scrollTo(0, deckY + innerHeight * .608 * time);
        await frame(); await frame();
        for (const el of stage.querySelectorAll('.poster-wall :is(.graphic-print, .graphic-mount, img)')) {
          const style = getComputedStyle(el);
          const matrix = new DOMMatrixReadOnly(style.transform === 'none' ? undefined : style.transform);
          if (matrix.b || matrix.c || style.rotate !== 'none') throw Error('Poster tilted during the reveal');
        }
        if (count === null) continue;
        const visible = prints.filter(print => getComputedStyle(print).visibility === 'visible');
        if (visible.length !== count) throw Error(`Expected ${count} prints, found ${visible.length}`);
        if (count === 36 && new Set(visible.map(print => Math.round(print.firstElementChild.getBoundingClientRect().top))).size < 10) throw Error('Poster positions should be staggered');
        if (count === 36) {
          const gap = parseFloat(getComputedStyle(stage.querySelector('.poster-wall')).columnGap);
          const columns = new Map();
          for (const print of visible) {
            const image = print.querySelector('img');
            await image.decode();
            const rect = image.getBoundingClientRect();
            if (Math.abs(rect.height - rect.width * image.naturalHeight / image.naturalWidth) > .1) throw Error(`Frame does not match ${print.href}`);
            if (!columns.has(rect.left)) columns.set(rect.left, []);
            columns.get(rect.left).push(rect);
          }
          let right;
          for (const column of [...columns.values()].sort((a, b) => a[0].left - b[0].left)) {
            if (right !== undefined && Math.abs(column[0].left - right - gap) > .1) throw Error('Uneven horizontal poster gap');
            right = column[0].right;
            for (let i = 1; i < column.length; i++) {
              if (Math.abs(column[i].top - column[i - 1].bottom - gap) > .1) throw Error('Uneven vertical poster gap');
            }
          }
        }
        for (const print of visible) {
          const r = print.getBoundingClientRect();
          if (r.width < 44 || r.height < 44 || !print.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) {
            throw Error(`Unreachable poster: ${print.href}`);
          }
        }
      }
    } finally { scrollTo(0, startY); }
  } else scrollTo(0, startY);
})();
