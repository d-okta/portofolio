import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { introShuffle } from './intro-shuffle';

gsap.registerPlugin(ScrollTrigger, SplitText);
const ease = 'expo.out';
const $$ = <T extends Element = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)] as T[];

export function init() {
  ScrollTrigger.config({ ignoreMobileResize: true });
  // Smooth scroll, disinkronkan ke ScrollTrigger lewat ticker GSAP (tanpa listener scroll manual).
  const lenis = new Lenis({ anchors: { offset: -64 } });
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href="#karya"], a[href="#kontak"], .timeline-head a');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const target = document.querySelector<HTMLElement>(a.hash);
    if (!target) return;
    e.preventDefault();
    e.stopPropagation();
    const delta = target.getBoundingClientRect().top - 80;
    lenis.scrollTo(window.scrollY + delta, {
      duration: a.closest('.timeline-head') ? .8 : Math.min(4.8, Math.max(1.4, Math.abs(delta) / 2200)),
      easing: (t: number) => (1 - Math.cos(Math.PI * t)) / 2,
    });
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  addEventListener('dialogopen', () => lenis.stop());
  addEventListener('dialogclose', () => lenis.start());
  addEventListener('menuopen', () => lenis.stop());
  addEventListener('menuclose', () => lenis.start());

  const home = document.body.dataset.page === 'home';
  const intro = home ? preloader(lenis) : Promise.resolve();
  if (!home) curtainIn();
  intro.then(() => {
    revealTitles();
    revealClips();
    contactDesk();
    if (home) {
      featuredEntrance();
      toolkitEntrance();
      timeline();
    }
  });
  parallax();
  introSequence(lenis);
  if (document.body.dataset.page === 'uiux') designChapters();
  pageLinks(lenis);
  magnetic();
  if (home) {
    const startBackground = () => {
      if ('requestIdleCallback' in window) requestIdleCallback(background, { timeout: 1400 });
      else requestAnimationFrame(background);
    };
    if (matchMedia('(pointer: coarse)').matches) intro.then(startBackground);
    else startBackground();
    // Pin spacers change the document positions after the browser follows a deep link.
    const yearLink = $$<HTMLAnchorElement>('.timeline-head a').some(link => link.hash === location.hash);
    if (['#karya', '#perangkat', '#perjalanan', '#di-balik-layar', '#kontak'].includes(location.hash) || yearLink || (location.hash === '#proyek' && !document.querySelector('.is-choreographed'))) {
      const target = document.getElementById(location.hash.slice(1))!;
      document.fonts.ready.then(() => requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        lenis.resize();
        lenis.scrollTo(target, { immediate: true, offset: target.id === 'proyek' ? -64 : -80 });
      }));
    }
  }

  addEventListener('langchange', () => ScrollTrigger.refresh());
}

function contactDesk() {
  const desk = document.querySelector<HTMLElement>('.desk');
  if (!desk) return;
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from('.desk-photos, .contact-note, .desk-sketch, .desk-arrow', {
      y: 36, opacity: 0, duration: .8, stagger: .09, ease, clearProps: 'transform,opacity',
      scrollTrigger: { trigger: desk, start: 'top 88%', once: true },
    });
  });
  gsap.matchMedia().add('(min-width: 801px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
    const move = (event: PointerEvent) => {
      const rect = desk.getBoundingClientRect();
      desk.style.setProperty('--dx', `${20 * ((event.clientX - rect.left) / rect.width - .5)}px`);
      desk.style.setProperty('--dy', `${16 * ((event.clientY - rect.top) / rect.height - .5)}px`);
    };
    const reset = () => { desk.style.removeProperty('--dx'); desk.style.removeProperty('--dy'); };
    desk.addEventListener('pointermove', move);
    desk.addEventListener('pointerleave', reset);
    return () => {
      reset();
      desk.removeEventListener('pointermove', move);
      desk.removeEventListener('pointerleave', reset);
    };
  });
}

function featuredEntrance() {
  const section = document.querySelector<HTMLElement>('#karya')!;
  gsap.matchMedia().add({
    motion: '(prefers-reduced-motion: no-preference)',
    split: '(min-width: 901px) and (hover: hover) and (pointer: fine)',
  }, context => {
    if (!context.conditions!.motion) return;
    const split = context.conditions!.split;
    const enter = (trigger: Element) => gsap.timeline({
      defaults: { ease: 'power3.out' },
      scrollTrigger: { trigger, start: 'top 95%', toggleActions: 'play none none reset' },
    });
    const heading = enter(section.querySelector('.section-index')!)
      .from('#karya .section-index', { opacity: 0, y: 12, duration: .45 })
      .from('#karya-title', { yPercent: 75, clipPath: 'inset(0 0 100% 0)', duration: .82, ease, clearProps: 'clipPath,transform' }, .06);

    const track = split ? enter(section.querySelector('.featured-track')!) : null;
    const links = $$('.slide-hit');
    const rows = links.map((link, i) => {
      const tl = track ?? enter(link);
      const at = split ? .2 + i * .075 : 0;
      const media = link.querySelector('.slide-media');
      const reveal = split ? .2 : .08;
      return tl.from(link, { '--rule': '0%', duration: .65 }, at)
        .from(link.querySelectorAll('.slide-num, h3, .slide-field'), { y: 20, opacity: 0, stagger: .045, duration: .5 }, at + .05)
        .from(media, { clipPath: 'inset(0 100% 0 0)', duration: .62, ease: 'power3.inOut', clearProps: 'clipPath' }, reveal)
        .from(media, { '--cover': 1, duration: .65, ease: 'power3.inOut' }, reveal + .18)
        .from(link.querySelector('figcaption'), { y: 12, opacity: 0, duration: .46 }, reveal + .54);
    });
    const focus = (event: FocusEvent) => {
      heading.progress(1);
      const link = (event.target as Element).closest<HTMLElement>('.slide-hit');
      if (link) rows[links.indexOf(link)]?.progress(1);
    };
    section.addEventListener('focusin', focus);
    return () => section.removeEventListener('focusin', focus);
  });
}

function toolkitEntrance() {
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const trigger = document.querySelector('.stack-explorer')!;
    const entrance = gsap.timeline({
      defaults: { ease: 'power3.out' },
      scrollTrigger: { trigger, start: 'top 96%', toggleActions: 'play none none reset' },
    })
      .from('.se-head .section-index', { opacity: 0, y: 12, duration: .4 })
      .from('#stack-title', { yPercent: 70, clipPath: 'inset(0 0 100% 0)', duration: .85, ease, clearProps: 'clipPath,transform' }, .08)
      .from('.tool-folders button', { yPercent: 100, stagger: .07, duration: .5 }, .14)
      .from('.tool-menu', { opacity: 0, duration: .4 }, .3)
      .from('.tool-gallery', { clipPath: 'inset(100% 0 0 0)', duration: .8, clearProps: 'clipPath' }, .36);
    const reveal = () => entrance.progress(1);
    trigger.addEventListener('focusin', reveal);
    return () => trigger.removeEventListener('focusin', reveal);
  });
}

function designChapters() {
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const index = document.querySelector('.archive-index')!;
    gsap.to('.plate-window img', {
      y: (_, image: HTMLImageElement) => -Math.max(0, image.offsetHeight - image.parentElement!.clientHeight), ease: 'none',
      scrollTrigger: { trigger: index, start: 'top 25%', end: 'bottom 15%', scrub: true, invalidateOnRefresh: true },
    });
    for (const track of $$('.chapter-track')) {
      track.classList.add('chapter-animated');
      const stage = track.querySelector<HTMLElement>('.chapter-stage')!;
      const covers = stage.querySelectorAll('.design-sample');
      gsap.from(covers, {
        scale: .93, yPercent: (i) => i ? 9 : 3, transformOrigin: '50% 100%', ease: 'none',
        scrollTrigger: { trigger: track, start: 'top 85%', end: 'top 80px', scrub: true },
      });
      const sticky = () => getComputedStyle(stage).position === 'sticky';
      const timeline = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
        trigger: track, scrub: true, invalidateOnRefresh: true,
        onUpdate: ({ progress }) => stage.classList.toggle('overview-ready', progress >= .96),
        start: () => sticky() ? 'top 80px' : 'top 70%',
        end: () => sticky() ? `+=${track.offsetHeight - stage.offsetHeight}` : 'bottom 20%',
      } });
      for (const spread of track.querySelectorAll('.screen-spread')) {
        timeline.fromTo(spread, { '--travel': 0 }, { '--travel': 1, duration: .67 }, 0);
        timeline.fromTo(spread, { '--pullback': 0 }, { '--pullback': 1, duration: .29, ease: 'power2.inOut' }, .67);
      }
      timeline.to(track.querySelector('.chapter-meter span'), { scaleX: 1, duration: 1 }, 0);
    }
    for (const row of $$('.screen-list dd')) {
      gsap.from(row.querySelectorAll('.proof-mount'), {
        y: (i) => 14 + i * 9, scale: .94, transformOrigin: '50% 100%', ease: 'none',
        scrollTrigger: { trigger: row, start: 'top bottom', end: 'top 40%', scrub: true },
      });
    }
    return () => {
      for (const stage of $$('.overview-ready')) stage.classList.remove('overview-ready');
      for (const track of $$('.chapter-animated')) track.classList.remove('chapter-animated');
    };
  });
}

// ---------- Beranda ----------

// The ribbon carries the greeting into Beranda; the portrait enters at its final size.
function preloader(lenis: Lenis): Promise<void> {
  const el = document.querySelector<HTMLElement>('.loader')!;
  const root = document.documentElement;
  if (!root.classList.contains('is-loading')) {
    el.remove();
    curtainIn();
    return Promise.resolve();
  }
  lenis.scrollTo(0, { immediate: true });
  lenis.stop();
  const content = $$('.skip, .site-header, main, footer');
  content.forEach(node => node.inert = true);
  const portrait = document.querySelector<HTMLImageElement>('.profile-portrait img')!;
  const value = el.querySelector('.loader-value')!;
  const bar = el.querySelector('.loader-bar span')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  return new Promise(resolve => {
    const events = new AbortController();
    const options = { signal: events.signal };
    const tl = gsap.timeline();
    if (matchMedia('(pointer: coarse)').matches) tl.timeScale(1.25);
    const finish = () => {
      if (events.signal.aborted) return;
      events.abort();
      clearTimeout(timeout);
      tl.progress(1, true).kill();
      root.classList.remove('is-loading');
      el.remove();
      content.forEach(node => node.inert = false);
      lenis.start();
      resolve();
    };
    const timeout = window.setTimeout(finish, 5000);
    reduced.addEventListener('change', finish, options);
    tl.fromTo('.loader-word > span', { y: 0, yPercent: 110 }, { yPercent: 0, duration: .72, ease }, 0)
      .from('.loader-greeting .portrait-orbit', { scale: .65, rotation: -18, opacity: 0, duration: 1.1, ease: 'power3.out' }, 0);
    const previews = $$('.profile-work').filter(link => link.offsetWidth);
    const assets = [portrait.decode(), ...previews.map(link => link.querySelector('img')!.decode()), ...[400, 500, 600].map(weight => document.fonts.load(`${weight} 1em "General Sans"`))];
    let loaded = 0;
    const progress = () => {
      if (events.signal.aborted) return;
      const fraction = ++loaded / assets.length;
      tl.to(bar, { scaleX: fraction, ease: 'none', duration: .25 }, Math.max(tl.time(), fraction - .25))
        .to(value, { textContent: 100 * fraction, snap: { textContent: 1 }, duration: .25, ease: 'none' }, '<');
    };
    Promise.all(assets.map(asset => asset.then(progress, progress))).then(() => {
      if (events.signal.aborted) return;
      const exit = Math.max(1.12, tl.duration());
      tl.to('.loader-word > span', { yPercent: -115, duration: .47, ease: 'power2.in' }, exit)
        .to('.loader-footer', { autoAlpha: 0, duration: .25 }, exit)
        .to('.loader-panels i', { scaleY: 0, duration: .84, ease: 'power3.inOut', stagger: { each: .045, from: 'center' } }, exit + .06)
        .to('.loader-greeting .portrait-orbit', { rotation: 10, scale: 1.12, opacity: 0, duration: .55, ease: 'power2.inOut' }, exit)
        .from('.profile-scene .portrait-orbit', { scale: .74, rotation: -9, duration: .82, ease }, exit + .34)
        .from(portrait, { yPercent: 19, duration: .98, ease: 'power3.out' }, exit + .44)
        .fromTo(portrait, { maskPosition: '50% 100%' }, { maskPosition: '50% 0%', duration: .78, ease: 'power2.out' }, exit + .36)
        .from('.profile-title > span > span', { yPercent: 118, stagger: .07, duration: .65, ease }, exit + .42)
        .from(previews, { clipPath: 'inset(-24px -24px 100% -24px)', stagger: { each: .04, from: 'center' }, duration: .55, ease, clearProps: 'clipPath' }, exit + .36)
        .from('.profile-bio, .profile-actions', { opacity: 0, y: 18, stagger: .06, duration: .5, ease }, exit + .27)
        .eventCallback('onComplete', finish);
    });
  });
}

// Linimasa: garis cobalt tumbuh mengikuti posisi baca.
function timeline() {
  const list = document.querySelector<HTMLElement>('.tl-list');
  if (!list) return;
  const links = $$('.timeline-head a');
  for (const [i, li] of [...list.children].entries()) {
    gsap.fromTo(li, { '--tl': '0%' }, { '--tl': '100%', ease: 'none', scrollTrigger: { trigger: li, start: 'top 70%', end: 'bottom 70%', scrub: true } });
    ScrollTrigger.create({ trigger: li, start: 'top 96px', end: 'bottom 96px', onToggle: self => {
      if (self.isActive) links[i].setAttribute('aria-current', 'location');
      else links[i].removeAttribute('aria-current');
    } });
    const entry = gsap.timeline({ scrollTrigger: { trigger: li, start: 'top 93%', once: true } });
    entry.from(li.querySelectorAll('h3, p'), { y: 16, opacity: 0, stagger: .055, duration: .65, ease });
    const prints = li.querySelectorAll('img');
    if (prints.length) entry.from(prints, { y: 36, opacity: 0, duration: .8, stagger: .09, ease }, .12);
    const hello = li.querySelector('.journal-hello');
    if (hello) gsap.fromTo(hello, { clipPath: 'inset(0 100% 0 0) fill-box' }, {
      clipPath: 'inset(0 0% 0 0) fill-box', duration: 1.3, ease: 'steps(13)',
      scrollTrigger: { trigger: hello, start: 'top 88%', toggleActions: 'play none none reset' },
    });
  }
}

// ---------- Detail mikro (hanya pointer presisi: mouse/trackpad) ----------
const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

// Tombol utama sedikit tertarik ke kursor: memberi tanda bisa diklik.
function magnetic() {
  if (!fine()) return;
  for (const el of $$('[data-magnetic]')) {
    const x = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
    const y = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.3);
      y((e.clientY - r.top - r.height / 2) * 0.3);
    });
    el.addEventListener('pointerleave', () => { x(0); y(0); });
  }
}

// Judul utama: terbuka per baris. Hierarki: nama halaman muncul pertama.
function revealTitles() {
  document.fonts.ready.then(() => {
    for (const el of $$('[data-split]')) {
      const s = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
      gsap.set(el, { visibility: 'visible' });
      gsap.from(s.lines, { yPercent: 110, duration: 1.3, stagger: 0.09, ease, delay: 0.15 });
    }
  });
  for (const el of $$('[data-reveal]')) {
    gsap.set(el, { visibility: 'visible' });
    gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  }
}

// Foto hero & showreel: terbuka dari bawah, menarik fokus ke media utama.
function revealClips() {
  for (const el of $$('[data-reveal-clip]')) {
    gsap.to(el, { clipPath: 'inset(0% 0 0 0)', duration: 1.6, ease, delay: 0.35, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  }
}

// Kedalaman ringan pada gambar kartu saat di-scroll.
function parallax() {
  for (const fig of $$('[data-parallax]')) {
    const img = fig.querySelector('img');
    if (!img || img.hasAttribute('data-tall')) continue;
    gsap.fromTo(img, { yPercent: -5, scale: 1.12 }, {
      yPercent: 5, ease: 'none',
      scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  }
}

const filmBeat = 1.95;
const filmFocus = 1.08;

function filmSequence(stage: HTMLElement, lenis: Lenis, desktop?: { timeline: gsap.core.Timeline; start: number }) {
  const sets = [...stage.querySelectorAll<HTMLElement>('.film-set')];
  const field = stage.parentElement!;
  stage.classList.add('in-motion');
  const duration = sets.length * filmBeat;
  const start = desktop?.start ?? 0;
  const tl = desktop ? gsap.timeline() : gsap.timeline({ scrollTrigger: {
    trigger: field, start: 'top 64px', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true,
  } });
  const parent = desktop?.timeline ?? tl;
  const seek = (time: number) => {
    const st = parent.scrollTrigger!;
    lenis.scrollTo(st.start + (st.end - st.start) * (start + time) / parent.duration(), { immediate: true });
    ScrollTrigger.update();
  };
  const clips = sets.map(set => [...set.querySelectorAll('video')]);
  const portrait = matchMedia('(max-aspect-ratio: 6/5)');
  let playing = -1;
  const sync = () => {
    const time = tl.time();
    const group = Math.floor(time / filmBeat);
    const active = time > .24 && time < duration - .16 &&
      !document.querySelector('dialog[open], .site-nav.open') && !document.hidden ? group : -1;
    if (playing === active) return;
    clips[playing]?.forEach(clip => clip.pause());
    playing = active;
    clips[active]?.forEach(clip => {
      if (!clip.hasAttribute('src')) clip.src = `/preview/${clip.parentElement!.dataset.film}.mp4`;
      clip.play().catch(() => {});
    });
  };
  const events = new AbortController();
  const options = { signal: events.signal };
  for (const event of ['dialogopen', 'dialogclose', 'menuopen', 'menuclose', 'visibilitychange']) {
    window.addEventListener(event, sync, options);
  }
  const head = stage.querySelector('.film-head')!;
  head.addEventListener('focusin', event => {
    if (event.target instanceof Element && event.target.matches(':focus-visible') && (tl.time() < .6 || tl.time() > duration - .45)) seek(filmFocus);
  }, options);
  tl.fromTo(head, { scale: .72 }, { scale: 1, duration: .72, ease: 'power3.out' }, 0)
    .to(head, { scale: .85, duration: .45, ease: 'power2.in' }, duration - .45);
  sets.forEach((set, index) => {
    const at = index * filmBeat;
    const shots = [...set.querySelectorAll<HTMLElement>('.film-shot')];
    shots.forEach((shot, i) => {
      const side = shot.parentElement === set.firstElementChild ? -1 : 1;
      const stagger = (i % 2) * .13 + (side === 1 ? .07 : 0);
      const overlap = index ? .46 : 0;
      const tilt = (i % 2 ? 1 : -1) * side;
      const offscreen = () => {
        const direction = portrait.matches && shot.parentElement!.children.length > 1 ? (shot.previousElementSibling ? 1 : -1) : side;
        return direction * stage.clientWidth * .88;
      };
      tl.fromTo(shot, {
        x: offscreen, y: () => stage.clientHeight * .22, scale: .56, rotation: tilt * 18, rotationY: side * 55, opacity: 0,
      }, { x: 0, y: 0, scale: 1, rotation: 0, rotationY: 0, opacity: 1, duration: .8 + overlap, ease: 'power3.out' }, at + stagger - overlap)
        .to(shot, { y: () => -stage.clientHeight * .028, scale: 1.045, rotation: tilt * 1.6, duration: .54, ease: 'sine.inOut' }, at + .8 + stagger)
        .to(shot, { x: offscreen, y: () => -stage.clientHeight * .27, scale: .78, rotation: -tilt * 14, rotationY: -side * 40, opacity: 0, duration: .6, ease: 'power2.in' }, at + 1.34 + stagger);
    });
    set.addEventListener('focusin', event => {
      if (!(event.target instanceof Element) || !event.target.matches(':focus-visible')) return;
      if (tl.time() > at + .78 && tl.time() < at + 1.5) return;
      seek(at + filmFocus);
    }, options);
  });
  desktop?.timeline.add(tl, start);
  tl.eventCallback('onUpdate', sync);
  ScrollTrigger.addEventListener('refresh', sync);
  return () => {
    events.abort();
    ScrollTrigger.removeEventListener('refresh', sync);
    clips.flat().forEach(clip => clip.pause());
    stage.classList.remove('in-motion');
  };
}

function posterSequence(stage: HTMLElement) {
  stage.classList.add('is-revealing');
  const wall = stage.querySelector<HTMLElement>('.poster-wall')!;
  const space = wall.parentElement!;
  const prints = [...wall.querySelectorAll<HTMLElement>('.graphic-print')];
  const front = prints.filter(el => el.matches('[href$="black-broadcast.webp"], [href$="smekten-16.webp"]'));
  const available = () => Math.min(space.clientHeight, innerHeight - 64 - space.offsetTop);
  const gutter = () => parseFloat(getComputedStyle(wall).columnGap);
  const stacked = () => available() > space.clientWidth * 1.25;
  const width = () => Math.min(space.clientWidth / (stacked() ? 1.35 : 2.32),
    available() / (stacked() ? 3.22 : 1.72));
  const tl = gsap.timeline();
  front.forEach((print, i) => {
    const side = i ? 1 : -1;
    const img = print.querySelector('img')!;
    const ratio = Number(img.getAttribute('height')) / Number(img.getAttribute('width'));
    tl.set(print, {
      x: () => (wall.clientWidth - print.offsetWidth) / 2 - print.offsetLeft + side * (stacked() ? width() * .12 : (width() + gutter()) / 2),
      y: () => {
        const shift = stacked() ? (width() * ratio + gutter()) / 2 : width() * .11;
        return (available() - print.offsetHeight) / 2 - print.offsetTop + side * shift;
      },
      scale: () => width() / parseFloat(getComputedStyle(print).width),
    }, 0).to(print, { x: 0, y: 0, scale: 1, ease: 'power2.inOut', duration: 2.25 }, 1.1);
  });
  const others = prints.filter(el => !front.includes(el));
  tl.set(others, {
    x: (_, el) => (el.offsetLeft + el.offsetWidth / 2 - wall.clientWidth / 2) * 1.5,
    y: (_, el) => (el.offsetTop + el.offsetHeight / 2 - wall.clientHeight / 2) * 1.5,
    scale: 1.65, autoAlpha: 0,
  }, 0).to(others, {
    x: 0, y: 0, scale: 1, autoAlpha: 1, ease: 'power2.out', duration: 1.12,
    stagger: { from: 'center', amount: .55 },
  }, 1.92);
  return tl;
}

// Reserve the sticky area first. Build its timeline near the viewport, or before keyboard navigation.
function prepareStage(stage: HTMLElement, start: () => () => void) {
  let context: gsap.Context | undefined;
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) activate();
  }, { rootMargin: `${Math.round(innerHeight * 1.25)}px 0px` });
  function disconnect() {
    observer.disconnect();
    stage.removeEventListener('focusin', activate, true);
  }
  function activate() {
    disconnect();
    context ??= gsap.context(start);
  }
  observer.observe(stage.parentElement!);
  stage.addEventListener('focusin', activate, true);
  return () => { disconnect(); context?.revert(); };
}

function introSequence(lenis: Lenis) {
  const sequence = document.querySelector<HTMLElement>('.intro-sequence');
  if (!sequence) return;
  // Measure the stationary link so the tilted image cannot move its own pivot.
  for (const link of $$('.profile-work')) {
    link.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const r = link.getBoundingClientRect();
      const x = gsap.utils.clamp(-1, 1, (e.clientX - r.left) * 2 / r.width - 1);
      const y = gsap.utils.clamp(-1, 1, (e.clientY - r.top) * 2 / r.height - 1);
      const inward = r.left + r.right < innerWidth ? -5 : 5;
      link.style.setProperty('--tilt', `rotateX(${2 + 7 * y}deg) rotateY(${inward * (1 - Math.abs(x)) - 10 * x}deg)`);
    });
    link.addEventListener('pointerleave', () => link.style.removeProperty('--tilt'));
  }
  let shuffle: ReturnType<typeof introShuffle> | undefined;
  const lines = '.manifesto-text > [lang] > span';
  const filmStage = sequence.querySelector<HTMLElement>('.film-stage')!;
  const posters = sequence.querySelector<HTMLElement>('.poster-stage')!;
  const compact = gsap.matchMedia();
  const flow = '(prefers-reduced-motion: no-preference) and ((max-width: 900px) or (max-height: 699px))';
  compact.add(flow, () => {
    gsap.from(lines, {
      y: 24, opacity: 0, stagger: i => i % 2 * .15,
      scrollTrigger: { trigger: '.manifesto-text', start: 'top 95%', end: 'center 60%', scrub: true },
    });
  });
  compact.add(`${flow} and (min-width: 901px)`, () => {
    gsap.timeline({ scrollTrigger: { trigger: '.hero-preview', start: 'top bottom', end: 'center 80%', scrub: true } })
      .from('.hero-preview', { yPercent: 12, duration: .86, ease: 'power2.out' })
      .from('.hero-preview > :is(a, .hero-film)', { opacity: 0, stagger: .12, ease: 'power2.out' }, 0);
  });
  compact.add('(max-width: 900px) and (min-height: 520px) and (prefers-reduced-motion: no-preference)', () => {
    const deck = sequence.querySelector<HTMLElement>('.hero-preview')!;
    const cards = deck.querySelectorAll(':scope > :is(a, .hero-film)');
    const fan = gsap.from(cards, {
      xPercent: i => i % 2 ? -53 : 53, yPercent: i => i < 2 ? 54 : -54,
      rotation: i => [8, -5, 3, -7][i], scale: .96, stagger: .045, ease: 'sine.inOut',
      scrollTrigger: {
        trigger: deck, scrub: true,
        start: () => `top ${Math.max(deck.offsetTop + 230, innerHeight * .95 - deck.offsetHeight / 2)}px`,
        end: () => `top ${Math.max(deck.offsetTop + 88, innerHeight * .44)}px`,
      },
    });
    const reveal = () => fan.progress(1);
    deck.addEventListener('focusin', reveal);
    return () => deck.removeEventListener('focusin', reveal);
  });
  compact.add(`${flow} and (min-height: 520px)`, () => {
    const field = filmStage.parentElement!;
    field.style.height = `${100 + filmStage.querySelectorAll('.film-set').length * 32}svh`;
    filmStage.classList.add('in-motion');
    const dispose = prepareStage(filmStage, () => filmSequence(filmStage, lenis));
    return () => {
      dispose();
      filmStage.classList.remove('in-motion');
      field.style.removeProperty('height');
    };
  });
  compact.add(`${flow} and (min-height: 568px)`, () => {
    posters.classList.add('is-revealing');
    const dispose = prepareStage(posters, startPosters);
    return () => { dispose(); posters.classList.remove('is-revealing'); };
  });
  function startPosters() {
    const reveal = posterSequence(posters);
    // On short phones, let the title leave as the wall fills the available height.
    reveal.to(posters.children, { y: () => Math.min(0, innerHeight - 64 - posters.offsetHeight), duration: 1.4 }, 1.7);
    const st = ScrollTrigger.create({ trigger: posters.parentElement!, animation: reveal, start: 'top bottom', end: 'bottom 125%', scrub: true, invalidateOnRefresh: true });
    const focus = (event: FocusEvent) => {
      if (event.target instanceof Element && event.target.matches('.graphic-print:focus-visible') && st.progress < 1) {
        lenis.scrollTo(st.end, { immediate: true });
      } else if (event.target instanceof Element && event.target.matches('.poster-header a:focus-visible') && event.target.getBoundingClientRect().top < 64) {
        lenis.scrollTo(st.start + innerHeight - 64, { immediate: true });
      }
    };
    posters.addEventListener('focusin', focus);
    return () => posters.removeEventListener('focusin', focus);
  }
  gsap.matchMedia().add('(min-width: 901px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)', () => {
    sequence.classList.add('is-choreographed', 'is-stacked');
    const stage = sequence.querySelector<HTMLElement>('.intro-stage')!;
    const fields = [...sequence.querySelectorAll<HTMLElement>('.field')];
    const media = fields.map((f) => f.querySelector<HTMLElement>('.field-media')!);
    const copy = fields.map((f) => [...f.querySelectorAll('.field-num, .field-copy')]);
    gsap.set(copy.flat(), { autoAlpha: 0, y: 24 });
    gsap.set('.manifesto', { autoAlpha: 0 });
    const deckAt = 1.65;
    const sectionAt = [5.05, 5.7, 6.35, 7.1].map(t => t + deckAt);
    const filmStart = deckAt + 8;
    const filmEnd = filmStart + filmStage.querySelectorAll('.film-set').length * filmBeat;
    const fieldAt = [deckAt + 4, filmStart - .45, filmEnd];
    const reveal = posterSequence(posters);
    const posterStart = filmEnd + .3;
    const readAt = [deckAt + 3.2, sectionAt[0], filmStart + filmFocus, posterStart + reveal.duration()];
    const introDuration = readAt[3] + 1.05;
    const gallery = fields[1].querySelector<HTMLElement>('.study-gallery')!;
    const projects = [...gallery.querySelectorAll<HTMLInputElement>('[name="study-project"]')];
    const sections = [...gallery.querySelectorAll<HTMLElement>('.study-steps')].map(group => [...group.querySelectorAll('input')]);
    let active = projects.findIndex(project => project.checked);
    let loadedStage = 0;
    const syncSection = (time: number) => {
      if (loadedStage < 1 && time >= deckAt + 1) {
        gallery.classList.add('load-study');
        loadedStage = 1;
      }
      if (loadedStage < 2 && time >= filmEnd - filmBeat * 2) {
        posters.classList.add('load-prints');
        loadedStage = 2;
      }
      const stacked = time >= deckAt - .2 && time < deckAt + .25;
      if (!stacked && sequence.classList.contains('is-stacked')) shuffle?.reset();
      sequence.classList.toggle('is-stacked', stacked);
      sequence.classList.toggle('is-spread', time >= deckAt + 1.12 && time < deckAt + 2.32);
      fields[0].classList.toggle('is-presenting', time >= deckAt + 2.9);
      fields[1].classList.toggle('is-presenting', time >= deckAt + 4.62);
      const current = sectionAt.reduce((index, at, i) => time >= at - .25 ? i : index, 0);
      if (!sections[active][current].checked) sections[active][current].checked = true;
    };
    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      onUpdate() { syncSection(this.time()); },
      scrollTrigger: { id: 'intro', trigger: sequence, start: 'top 64px', end: () => `+=${innerHeight * .305 * introDuration}`, pin: stage, scrub: true, invalidateOnRefresh: true,
        onRefresh: st => syncSection(st.animation!.time()),
      },
    });
    const scene = stage.querySelector<HTMLElement>('.profile-scene')!;
    const works = scene.querySelectorAll('.profile-work');
    tl.to('.profile-title', { yPercent: -75, autoAlpha: 0, duration: .57 }, 0)
      .to('.profile-copy', { y: 40, autoAlpha: 0, duration: .48 }, 0)
      .to('.profile-scene .portrait-orbit', { xPercent: 25, scale: .18, rotation: 18, autoAlpha: 0, duration: .86 }, .02)
      .set('.profile-scene .portrait-orbit', { display: 'none' }, .9)
      .to('.profile-portrait', { transformOrigin: '50% 100%', scale: .8, yPercent: 35, autoAlpha: 0, duration: .65 }, 0)
      .to(works, {
        x: (_, el) => stage.clientWidth * .75 - scene.parentElement!.offsetLeft - el.offsetLeft - el.offsetWidth / 2,
        y: (_, el) => stage.clientHeight * .5 - scene.offsetTop - el.offsetTop - el.offsetHeight / 2,
        scale: .68, duration: .9, stagger: .025,
      }, .1)
      .to(works, { autoAlpha: 0, duration: .25 }, .84)
      .fromTo('.hero-text', { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .78 }, .55)
      .fromTo('.intro-guide', { autoAlpha: 0 }, { autoAlpha: 1, duration: .4 }, .95);
    media.forEach((m, i) => {
      const offset = i - (media.length - 1) / 2;
      const tilt = [8, -4, 3, -6][i];
      const shift = [.012, -.035, .03, -.008][i];
      const [spreadX, spreadY] = [[.20, .20], [.78, .18], [.24, .76], [.81, .755]][i];
      gsap.set(fields[i], { '--card-center': `${spreadX * 100}% ${spreadY * 100}%`, '--untilt': `${-tilt * .6}deg` });
      tl.fromTo(m, {
        x: () => stage.clientWidth * .75 - m.offsetLeft - m.offsetWidth / 2,
        y: () => stage.clientHeight * .5 - m.offsetTop - m.offsetHeight / 2, scale: .16, rotation: 0, autoAlpha: 0,
      }, {
        x: () => stage.clientWidth * (.75 + shift) - m.offsetLeft - m.offsetWidth / 2,
        y: () => stage.clientHeight * (.5 + offset * .085) - m.offsetTop - m.offsetHeight / 2,
        scale: () => Math.min(.58, .55 * stage.clientWidth / stage.clientHeight), rotation: tilt, autoAlpha: 1, duration: .52, ease: 'power2.out',
      }, .81 + i * .04).to(m, {
        x: () => stage.clientWidth * spreadX - m.offsetLeft - m.offsetWidth / 2,
        y: () => stage.clientHeight * spreadY - m.offsetTop - m.offsetHeight / 2,
        scale: () => Math.min(.38, stage.clientHeight / 1820, 1.1 * stage.clientHeight / stage.clientWidth), rotation: tilt * .6, duration: 1.14, ease: 'sine.inOut',
      }, deckAt + .25 + i * .045);
    });
    tl.to('.hero-text', { y: -60, autoAlpha: 0, duration: .6 }, deckAt + .25)
      .set('.manifesto', { autoAlpha: 1 }, deckAt + 1.03)
      .from(lines, { y: 32, opacity: 0, duration: .47, stagger: i => i % 2 * .1, ease: 'power2.out' }, deckAt + 1.03)
      .fromTo(sequence, { '--drift': '0px' }, { '--drift': '10px', duration: .4 }, deckAt + 1.12)
      .to(sequence, { '--drift': '0px', duration: .32 }, deckAt + 2)
      .to('.manifesto', { autoAlpha: 0, y: -40, duration: .55 }, deckAt + 2)
      .to(media.slice(1), { x: () => innerWidth * .6, autoAlpha: 0, duration: .7, stagger: .1 }, deckAt + 2.1)
      .to(media[0], { autoAlpha: 0, duration: .42 }, deckAt + 2.1)
      .to(copy[0], { autoAlpha: 1, y: 0, duration: .6 }, deckAt + 2.55)
      .fromTo(fields[0].querySelectorAll('#sheet-game .program-preview'), {
        clipPath: 'polygon(0 0, 0 0, -18% 100%, 0 100%)',
      }, { clipPath: 'polygon(0 0, 118% 0, 100% 100%, 0 100%)', duration: .6 }, deckAt + 2.55);
    fields.slice(1).forEach((_, i) => {
      const at = fieldAt[i];
      tl.to(copy[i], { autoAlpha: 0, y: -24, duration: .4 }, at)
        .to(copy[i + 1], { y: 0, autoAlpha: 1, duration: .6 }, at + .35);
    });
    tl.add(reveal, posterStart);
    sectionAt.slice(1).forEach((at, i) => {
      const duration = i === 2 ? .45 : .32;
      const part = `--part${i + 1}`;
      tl.fromTo(gallery, { [part]: 0 }, { [part]: 1, duration }, at - duration);
    });
    tl.to('.intro-progress', { scaleX: 1, duration: introDuration, ease: 'none' }, 0);
    const resetFilms = filmSequence(filmStage, lenis, { timeline: tl, start: filmStart });
    const seek = (time: number, animated = false) => {
      const st = tl.scrollTrigger!;
      lenis.scrollTo(st.start + (st.end - st.start) * time / tl.duration(), animated ? {
        duration: 1.4, easing: (t: number) => (1 - Math.cos(Math.PI * t)) / 2,
        onComplete: () => document.getElementById('hero-title')!.focus({ preventScroll: true }),
      } : { immediate: true });
      ScrollTrigger.update();
    };
    const selectSection = (event: Event) => {
      const input = event.target;
      if (!(input instanceof HTMLInputElement)) return;
      if (input.name === 'study-project') {
        active = projects.indexOf(input);
        seek(sectionAt[0]);
      } else seek(sectionAt[Number(input.value)]);
    };
    if (location.hash === '#proyek') requestAnimationFrame(() => { if (tl.scrollTrigger) seek(deckAt); });
    gallery.addEventListener('change', selectSection);
    // Hidden pinned panels are absent from the browser's tab order.
    const tabBetweenFields = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || !(event.target instanceof Element)) return;
      const contact = stage.querySelector<HTMLElement>('.profile [href="#kontak"]')!;
      const work = stage.querySelector<HTMLElement>('.hero [href="#karya"]')!;
      if ((!event.shiftKey && event.target === contact) || (event.shiftKey && event.target === work)) {
        event.preventDefault();
        seek(event.shiftKey ? 0 : deckAt);
        (event.shiftKey ? contact : work).focus({ preventScroll: true });
        return;
      }
      const archive = fields[0].querySelector<HTMLElement>('.program-choice:checked + label + article .program-archive')!;
      const current = projects[active];
      const lastStudyLink = fields[1].querySelector<HTMLElement>('.study-project:has(:checked) + .study-panel .study-links a:last-child')!;
      const filmLink = filmStage.querySelector<HTMLAnchorElement>('.program-archive')!;
      const lastFilm = filmStage.querySelector<HTMLElement>('.film-set:last-child .film-side:last-child .film-shot:last-child')!;
      const posterLink = posters.querySelector<HTMLAnchorElement>('.program-archive')!;
      if ((!event.shiftKey && event.target === lastFilm) || (event.shiftKey && event.target === posterLink)) {
        event.preventDefault();
        seek(event.shiftKey ? filmEnd - filmBeat + filmFocus : readAt[3]);
        (event.shiftKey ? lastFilm : posterLink).focus({ preventScroll: true });
        return;
      }
      if ((!event.shiftKey && event.target === lastStudyLink) || (event.shiftKey && event.target === filmLink)) {
        event.preventDefault();
        seek(readAt[event.shiftKey ? 1 : 2]);
        (event.shiftKey ? lastStudyLink : filmLink).focus({ preventScroll: true });
        return;
      }
      const toStudy = !event.shiftKey && event.target === archive;
      if (!toStudy && !(event.shiftKey && event.target === current)) return;
      event.preventDefault();
      seek(readAt[toStudy ? 1 : 0]);
      (toStudy ? current : archive).focus({ preventScroll: true });
    };
    stage.addEventListener('keydown', tabBetweenFields);
    const focus = fields.map((f, i) => {
      const handler = (event: FocusEvent) => {
        if (!(event.target instanceof Element) || !event.target.matches(':focus-visible')) return;
        if (i === 1 && tl.time() >= sectionAt[0] - .2 && tl.time() <= fieldAt[1]) return;
        if (i === 2 && tl.time() >= filmStart && tl.time() <= filmEnd) return;
        if (i === 3 && tl.time() >= readAt[3]) return;
        seek(readAt[i]);
        if (event.target === media[0]) f.querySelector<HTMLElement>('.program-choice:checked')!.focus({ preventScroll: true });
        if (event.target === media[1]) projects[active].focus({ preventScroll: true });
        if (event.target === media[3]) posters.querySelector<HTMLElement>('.program-archive')!.focus({ preventScroll: true });
      };
      f.addEventListener('focusin', handler);
      return handler;
    });
    const anchor = (e: MouseEvent) => {
      if (!(e.target instanceof Element) || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const link = e.target.closest<HTMLAnchorElement>('a[href="#bidang"], a[href="#proyek"]');
      if (!link) return;
      e.preventDefault();
      e.stopPropagation();
      if (link.hash === '#proyek') return seek(deckAt, true);
      seek(readAt[0]);
      fields[0].querySelector<HTMLElement>('.program-choice:checked')!.focus({ preventScroll: true });
    };
    document.addEventListener('click', anchor, true);
    return () => {
      sequence.classList.remove('is-choreographed', 'is-stacked', 'is-spread');
      resetFilms();
      posters.classList.remove('is-revealing');
      fields.forEach(field => field.classList.remove('is-presenting'));
      fields.forEach((f, i) => f.removeEventListener('focusin', focus[i]));
      gallery.removeEventListener('change', selectSection);
      stage.removeEventListener('keydown', tabBetweenFields);
      document.removeEventListener('click', anchor, true);
    };
  });
  gsap.matchMedia().add({
    desktop: '(min-width: 901px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    tall: '(min-height: 700px)',
  }, context => {
    if (!context.conditions!.desktop) return;
    const tall = context.conditions!.tall;
    const deck = sequence.querySelector<HTMLElement>(tall ? '.fields-track' : '.hero-preview')!;
    const layers = [...deck.querySelectorAll<HTMLElement>(tall ? '.field' : ':scope > :is(a, .hero-film)')];
    const faces = tall ? layers.map(layer => layer.querySelector<HTMLElement>('.field-media')!) : layers;
    shuffle = introShuffle(deck, layers, faces, () => !tall || sequence.classList.contains('is-stacked'));
    return () => { shuffle?.destroy(); shuffle = undefined; };
  });
}

// ---------- Transisi halaman: tirai cobalt membawa nama halaman tujuan ----------
const curtain = () => document.querySelector<HTMLElement>('.curtain')!;

function curtainIn() {
  let label;
  try {
    label = sessionStorage.getItem('curtain');
    sessionStorage.removeItem('curtain');
  } catch { return; }
  if (label === null) return;
  const c = curtain();
  c.querySelector('.curtain-label')!.textContent = label;
  gsap.fromTo(c, { yPercent: 0, visibility: 'visible' }, { yPercent: -100, duration: 0.9, ease: 'expo.inOut', delay: 0.1, onComplete: () => gsap.set(c, { visibility: 'hidden' }) });
}

function pageLinks(lenis: Lenis) {
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
    if (url.pathname === location.pathname) return;
    e.preventDefault();
    const translated = document.documentElement.lang === 'en' ? a.dataset.curtainEn : undefined;
    const label = translated ?? a.dataset.curtain ?? (url.pathname === '/' ? 'Diandra' : a.textContent?.trim() ?? '');
    try { sessionStorage.setItem('curtain', label); } catch {}
    lenis.stop();
    const c = curtain();
    c.querySelector('.curtain-label')!.textContent = label;
    gsap.fromTo(c, { yPercent: 100, visibility: 'visible' }, { yPercent: 0, duration: 0.7, ease: 'expo.inOut', onComplete: () => { location.href = url.href; } });
  });
  // Kembali lewat bfcache: pastikan tirai tidak menutup halaman.
  addEventListener('pageshow', (e) => { if (e.persisted) { gsap.set(curtain(), { visibility: 'hidden' }); lenis.start(); } });
}



// Latar Beranda: gradien mesh WebGL. Gagal/WebGL tidak ada: latar polos tetap.
function background() {
  const c = document.createElement('canvas');
  c.className = 'bg'; c.setAttribute('aria-hidden', 'true');
  document.body.prepend(c);
  import('./bg').then((b) => b.start(c)).catch(() => c.remove());
}
