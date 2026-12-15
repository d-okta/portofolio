import gsap from 'gsap';

const hoverScale = 1.32;

export function introShuffle(deck: HTMLElement, layers: HTMLElement[], faces: HTMLElement[], enabled: () => boolean) {
  let active = -1;
  let motion: gsap.core.Timeline | undefined;
  let home: DOMRect | undefined;
  let pointer: { x: number; y: number } | null = null;
  const events = new AbortController();
  const options = { signal: events.signal };
  deck.classList.add('shuffle-deck');

  function reset() {
    motion?.revert();
    motion = undefined;
    home = undefined;
    active = -1;
  }

  function sync() {
    if (!enabled() || motion?.reversed()) return;
    const hit = pointer ? document.elementFromPoint(pointer.x, pointer.y) : deck.querySelector(':focus-visible');
    const next = faces.findIndex(face => face.contains(hit));
    if (next === active) return;
    if (motion) {
      // The card briefly leaves the pointer as it clears the stack. Keep its resting hit area during the draw.
      if (motion.isActive() && pointer && home && pointer.x >= home.left && pointer.x <= home.right && pointer.y >= home.top && pointer.y <= home.bottom) return;
      if (motion.time() === 0) { reset(); sync(); return; }
      motion.reverse();
      return;
    }
    if (next < 0) return;

    active = next;
    const card = layers[next];
    home = faces[next].getBoundingClientRect();
    motion = gsap.timeline({ paused: true, defaults: { ease: 'sine.out', easeReverse: true }, onComplete: sync,
      onReverseComplete() { reset(); sync(); },
    });
    const covers = layers.slice(next + 1);
    let openAt = 0;
    if (covers.length) {
      const rect = home;
      const above = faces.slice(next + 1).map(face => face.getBoundingClientRect());
      const gap = 12;
      const lift = rect.bottom - Math.min(...above.map(r => r.top)) + gap;
      const headroom = Math.max(0, rect.top - 64 - gap);
      const footroom = Math.max(0, innerHeight - Math.max(...above.map(r => r.bottom)) - gap);
      const vertical = lift <= headroom + footroom;
      const travel = vertical ? lift : rect.right - Math.min(...above.map(r => r.left)) + gap;
      const rightRoom = Math.max(0, document.documentElement.clientWidth - Math.max(...above.map(r => r.right)) - gap);
      const pull = vertical ? gsap.utils.clamp(lift - footroom, headroom, lift * .7) : Math.max(travel * .5, travel - rightRoom);
      const axis = vertical ? 'y' : 'x';
      const across = vertical ? 'x' : 'y';
      const back = covers.length > 1;
      const draw = back ? .28 : .24;
      const settle = back ? .38 : .34;
      const layerPause = .16;
      openAt = draw + layerPause;
      const sweep = vertical ? rect.width * (back ? -.09 : .045) : Math.min(headroom, rect.height * .06) * -1;

      // Keep the packets apart through the layer change while the sideways sweep continues.
      motion.to(card, { [axis]: -pull, duration: draw }, 0)
        .to(covers, { [axis]: travel - pull, duration: draw }, '<')
        .set(card, { zIndex: 1 }, draw + layerPause / 2)
        .to(covers, { [axis]: 0, duration: settle }, openAt)
        .to(card, { [axis]: 0, scale: hoverScale, duration: settle }, '<')
        .to(card, { [across]: sweep, duration: draw + .04 }, 0)
        .to(card, { [across]: 0, duration: settle - .04 }, '>');
    } else {
      motion.to(card, { scale: hoverScale, duration: .40 });
    }
    const others = layers.filter(layer => layer !== card);
    const opening = motion.duration() - openAt;
    const stagger = .065;
    motion.to(others, { rotation: index => index === 0 ? '-=5' : '+=5', duration: opening - stagger, stagger }, openAt)
      .fromTo(faces[next], { '--shuffle-line': '0%' }, { '--shuffle-line': '100%', duration: opening }, openAt);
    motion.play();
  }

  document.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || event.buttons) return;
    pointer = { x: event.clientX, y: event.clientY };
    sync();
  }, options);
  document.documentElement.addEventListener('pointerleave', () => { pointer = null; sync(); }, options);
  deck.addEventListener('focusin', event => {
    if (event.target instanceof Element && event.target.matches(':focus-visible')) { pointer = null; sync(); }
  }, options);
  deck.addEventListener('focusout', () => queueMicrotask(sync), options);
  window.addEventListener('resize', reset, options);

  return { reset, destroy() { events.abort(); reset(); deck.classList.remove('shuffle-deck'); } };
}
