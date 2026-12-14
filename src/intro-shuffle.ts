import gsap from 'gsap';

const hoverScale = 1.32;

export function introShuffle(deck: HTMLElement, layers: HTMLElement[], faces: HTMLElement[], enabled: () => boolean) {
  let active = -1;
  let motion: gsap.core.Timeline | undefined;
  let pointer: { x: number; y: number } | null = null;
  const events = new AbortController();
  const options = { signal: events.signal };
  deck.classList.add('shuffle-deck');

  function reset() {
    motion?.revert();
    motion = undefined;
    active = -1;
  }

  function sync() {
    if (!enabled() || motion?.isActive()) return;
    const hit = pointer ? document.elementFromPoint(pointer.x, pointer.y) : deck.querySelector(':focus-visible');
    const next = faces.findIndex(face => face.contains(hit));
    if (next === active) return;
    if (motion) {
      motion.reverse();
      return;
    }
    if (next < 0) return;

    active = next;
    const card = layers[next];
    motion = gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' }, onComplete: sync,
      onReverseComplete() { reset(); sync(); },
    });
    const covers = layers.slice(next + 1);
    if (covers.length) {
      const rect = faces[next].getBoundingClientRect();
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

      // Switch layers at full clearance, exactly where the outward motion turns back.
      motion.to(card, { [axis]: -pull, duration: .36 }, 0)
        .to(covers, { [axis]: travel - pull, duration: .36 }, '<')
        .addLabel('clear')
        .set(card, { zIndex: 1 }, 'clear')
        .to(covers, { [axis]: 0, duration: .5 }, 'clear')
        .to(card, { [axis]: 0, scale: hoverScale, duration: .5 }, 'clear');
    } else {
      motion.to(card, { scale: hoverScale, duration: .42 });
    }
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
