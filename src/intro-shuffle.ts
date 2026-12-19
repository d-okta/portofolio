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

  function sync(requested?: number) {
    if (!enabled() || motion?.reversed()) return;
    const hit = pointer ? document.elementFromPoint(pointer.x, pointer.y) : deck.querySelector(':focus-visible');
    const next = requested ?? faces.findIndex(face => face.contains(hit));
    if (next === active) return;
    if (motion) {
      // The card briefly leaves the pointer as it clears the stack. Keep its resting hit area during the draw.
      if (motion.isActive() && pointer && home && pointer.x >= home.left && pointer.x <= home.right && pointer.y >= home.top && pointer.y <= home.bottom) return;
      if (motion.time() === 0) { reset(); sync(); return; }
      // A fanned edge can move out from under a still pointer as the deck closes.
      const atSwitch = pointer;
      motion.eventCallback('onReverseComplete', () => {
        reset();
        sync(atSwitch && pointer === atSwitch ? next : undefined);
      });
      motion.reverse();
      return;
    }
    if (next < 0) return;

    active = next;
    const card = layers[next];
    home = faces[next].getBoundingClientRect();
    motion = gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' }, onComplete: sync });
    const covers = layers.slice(next + 1);
    const draw = covers.length ? .42 : .30;
    const settle = .46;
    const gap = 16;
    const headroom = Math.max(0, home.top - 64 - gap);
    let lift = Math.min(headroom, home.height * .27);
    let slide = -home.width * .055;
    if (covers.length) {
      const rect = home;
      const above = faces.slice(next + 1).map(face => face.getBoundingClientRect());
      const clearance = above.map(r => rect.bottom + gap - r.top);
      const travelY = Math.max(...clearance);
      const roomBelow = above.map(r => Math.max(0, innerHeight - gap - r.bottom));
      const minLift = Math.max(0, ...clearance.map((distance, i) => distance - roomBelow[i]));
      if (minLift <= headroom) {
        lift = gsap.utils.clamp(minLift, headroom, travelY * .7);
        // Let each cover use its own space below the deck to keep the draw vertical.
        motion.to(covers, { y: i => Math.min(roomBelow[i], travelY - lift), duration: draw }, 0)
          .to(covers, { y: 0, duration: settle }, draw);
      } else {
        const travel = rect.right - Math.min(...above.map(r => r.left)) + gap;
        const rightRoom = Math.max(0, document.documentElement.clientWidth - Math.max(...above.map(r => r.right)) - gap);
        slide = -Math.max(travel * .5, travel - rightRoom);
        motion.to(covers, { x: travel + slide, duration: draw }, 0)
          .to(covers, { x: 0, duration: settle }, draw);
      }
      const timeline = motion;
      // Paint the separated cards before settling, even when a slow frame skips over the apex.
      timeline.set(card, { zIndex: 1 }, draw).addPause(draw, () => {
        requestAnimationFrame(() => { if (motion === timeline) timeline.resume(); });
      });
    }
    // Tall decks tilt the nested face; short decks tilt the card itself.
    const rotation = card === faces[next] ? 0 : -Number(gsap.getProperty(faces[next], 'rotation'));
    motion.to(card, { x: slide, y: -lift, duration: draw }, 0)
      .to(card, { x: 0, y: 0, scale: hoverScale, rotation, duration: settle }, draw);
    const others = layers.filter(layer => layer !== card);
    const stagger = .055;
    motion.to(others, { rotation: index => index === 0 ? '-=5' : '+=5', duration: settle - (others.length - 1) * stagger, stagger }, draw)
      .fromTo(faces[next], { '--shuffle-line': '0%' }, { '--shuffle-line': '100%', duration: settle, ease: 'sine.out' }, draw);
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
