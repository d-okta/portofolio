import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { introShuffle } from './intro-shuffle';

gsap.registerPlugin(ScrollTrigger, SplitText);
const ease = 'expo.out';
const $$ = <T extends Element = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)] as T[];

export function init() {
  // Smooth scroll, disinkronkan ke ScrollTrigger lewat ticker GSAP (tanpa listener scroll manual).
  const lenis = new Lenis({ anchors: { offset: -64 } });
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href="#karya"], a[href="#kontak"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const target = document.querySelector<HTMLElement>(a.hash);
    if (!target) return;
    e.preventDefault();
    e.stopPropagation();
    const distance = Math.abs(target.getBoundingClientRect().top - 80);
    lenis.scrollTo(target, {
      offset: -80, duration: Math.min(4.8, Math.max(1.4, distance / 2200)),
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
  intro.then(() => { revealTitles(); revealClips(); });
  parallax();
  introSequence(lenis);
  if (document.body.dataset.page === 'uiux') designChapters();
  pageLinks(lenis);
  magnetic();
  if (home) {
    background();
    featuredPan(lenis);
    timeline();
  }

  addEventListener('langchange', () => ScrollTrigger.refresh());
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

// Preloader: nama + bilah kemajuan (font & gambar hero). Hanya di kunjungan pertama per sesi,
// berikutnya diganti tirai pendek supaya tidak mengganggu.
function preloader(lenis: Lenis): Promise<void> {
  const el = document.querySelector<HTMLElement>('.loader');
  const seen = sessionStorage.getItem('seen');
  if (!el || seen || sessionStorage.getItem('curtain') !== null) {
    el?.remove();
    curtainIn();
    return Promise.resolve();
  }
  sessionStorage.setItem('seen', '1');
  lenis.stop();
  const bar = el.querySelector('.loader-bar span')!;
  const names = el.querySelectorAll('.loader-name span');
  gsap.from(names, { yPercent: 100, duration: 1, ease, stagger: 0.08 });
  const ready = Promise.all([document.fonts.ready, new Promise((r) => (document.readyState === 'complete' ? r(0) : addEventListener('load', r, { once: true })))]);
  const min = new Promise((r) => setTimeout(r, 1100));
  gsap.to(bar, { scaleX: 0.85, duration: 1.1, ease: 'power2.out' });
  return Promise.all([ready, min]).then(() => new Promise<void>((done) => {
    gsap.timeline({ onComplete: () => { el.remove(); lenis.start(); } })
      .to(bar, { scaleX: 1, duration: 0.3 })
      .to(el, { yPercent: -100, duration: 1, ease: 'expo.inOut' })
      .add(done, '-=0.55');
  }));
}

// Karya pilihan: panel di-pin lalu digeser ke samping; penghitung 01/06 ikut berubah.
function featuredPan(lenis: Lenis) {
  const pin = document.querySelector<HTMLElement>('.featured-pin');
  const track = pin?.querySelector<HTMLElement>('.featured-track');
  if (!pin || !track) return;
  const now = pin.querySelector('.fp-now')!;
  const slides = gsap.utils.toArray<HTMLElement>('.slide', track);
  gsap.matchMedia().add('(min-width: 901px) and (min-height: 800px)', () => {
    pin.classList.add('is-pinned');
    const dist = () => track.scrollWidth - innerWidth;
    const tween = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: pin, start: 'top 64px', end: () => `+=${dist()}`, pin: true, scrub: 0.8, invalidateOnRefresh: true,
        onUpdate: (s) => { now.textContent = String(Math.min(slides.length, Math.round(s.progress * (slides.length - 1)) + 1)).padStart(2, '0'); },
      },
    });
    const focus = (e: FocusEvent) => {
      const slide = (e.target as Element).closest<HTMLElement>('.slide');
      if (!slide) return;
      const st = tween.scrollTrigger!;
      const offset = Math.min(dist(), Math.max(0, slide.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft)));
      lenis.scrollTo(st.start + offset, { immediate: true, force: true });
      ScrollTrigger.update();
      st.getTween()?.progress(1);
    };
    track.addEventListener('focusin', focus);
    return () => { pin.classList.remove('is-pinned'); track.removeEventListener('focusin', focus); };
  });
}

// Linimasa: garis cobalt tumbuh mengikuti posisi baca.
function timeline() {
  const list = document.querySelector<HTMLElement>('.tl-list');
  if (!list) return;
  gsap.fromTo(list, { '--tl': 0 }, { '--tl': 1, ease: 'none', scrollTrigger: { trigger: list, start: 'top 70%', end: 'bottom 70%', scrub: true } });
  for (const li of list.children) {
    gsap.from(li, { x: -24, opacity: 0, duration: 1, ease, scrollTrigger: { trigger: li, start: 'top 85%', once: true } });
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

function introSequence(lenis: Lenis) {
  const sequence = document.querySelector<HTMLElement>('.intro-sequence');
  if (!sequence) return;
  let shuffle: ReturnType<typeof introShuffle> | undefined;
  gsap.matchMedia().add('(min-width: 901px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)', () => {
    sequence.classList.add('is-choreographed', 'is-stacked');
    const stage = sequence.querySelector<HTMLElement>('.intro-stage')!;
    const fields = [...sequence.querySelectorAll<HTMLElement>('.field')];
    const media = fields.map((f) => f.querySelector<HTMLElement>('.field-media')!);
    const copy = fields.map((f) => [...f.querySelectorAll('.field-num, .field-copy')]);
    gsap.set(copy.flat(), { autoAlpha: 0, y: 24 });
    gsap.set('.manifesto', { autoAlpha: 0, y: 40 });
    const sectionAt = [5.05, 6.2, 7.35, 8.65];
    const fieldAt = [4, 9.1, 11];
    const readAt = [3.2, sectionAt[0], 10.65, 12.55];
    const gallery = fields[1].querySelector<HTMLElement>('.study-gallery')!;
    const projects = [...gallery.querySelectorAll<HTMLInputElement>('[name="study-project"]')];
    const sections = [...gallery.querySelectorAll<HTMLElement>('.study-steps')].map(group => [...group.querySelectorAll('input')]);
    let active = projects.findIndex(project => project.checked);
    const syncSection = (time: number) => {
      fields[0].classList.toggle('is-presenting', time >= 2.9);
      fields[1].classList.toggle('is-presenting', time >= 4.62);
      fields[2].classList.toggle('is-presenting', time >= 9.6 && time < fieldAt[2] + .4);
      const current = sectionAt.reduce((index, at, i) => time >= at - .25 ? i : index, 0);
      if (!sections[active][current].checked) sections[active][current].checked = true;
    };
    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      onUpdate() {
        const stacked = this.time() < .25;
        if (!stacked && sequence.classList.contains('is-stacked')) shuffle?.reset();
        sequence.classList.toggle('is-stacked', stacked);
        syncSection(this.time());
      },
      scrollTrigger: { id: 'intro', trigger: sequence, start: 'top 64px', end: () => `+=${innerHeight * 8}`, pin: stage, scrub: true, invalidateOnRefresh: true,
        onRefresh: st => syncSection(st.animation!.time()),
      },
    });
    media.forEach((m, i) => {
      const offset = i - (media.length - 1) / 2;
      const tilt = [8, -4, 3, -6][i];
      const shift = [.012, -.035, .03, -.008][i];
      const [spreadX, spreadY] = [[.20, .20], [.78, .18], [.24, .77], [.81, .75]][i];
      tl.fromTo(m, {
        x: () => stage.clientWidth * (.75 + shift) - m.offsetLeft - m.offsetWidth / 2,
        y: () => stage.clientHeight * (.5 + offset * .085) - m.offsetTop - m.offsetHeight / 2,
        scale: () => Math.min(.58, .55 * stage.clientWidth / stage.clientHeight), rotation: tilt, autoAlpha: 1,
      }, {
        x: () => stage.clientWidth * spreadX - m.offsetLeft - m.offsetWidth / 2,
        y: () => stage.clientHeight * spreadY - m.offsetTop - m.offsetHeight / 2,
        scale: () => Math.min(.38, 1.1 * stage.clientHeight / stage.clientWidth), rotation: tilt * .6, duration: 1.2,
      }, .25);
    });
    tl.to('.hero-text', { y: -60, autoAlpha: 0, duration: .6 }, .25)
      .to('.manifesto', { autoAlpha: 1, y: 0, duration: .48 }, .99)
      .to('.manifesto', { autoAlpha: 0, y: -40, duration: .55 }, 2)
       .to(media.slice(1), { x: () => innerWidth * .6, autoAlpha: 0, duration: .7, stagger: .1 }, 2.1)
      .to(media[0], { autoAlpha: 0, duration: .42 }, 2.1)
      .to(copy[0], { autoAlpha: 1, y: 0, duration: .6 }, 2.55)
      .fromTo(fields[0].querySelectorAll('#sheet-game .program-preview'), {
        clipPath: 'polygon(0 0, 0 0, -18% 100%, 0 100%)',
      }, { clipPath: 'polygon(0 0, 118% 0, 100% 100%, 0 100%)', duration: .6 }, 2.55);
    fields.slice(1).forEach((_, i) => {
      const at = fieldAt[i];
      tl.to(copy[i], { autoAlpha: 0, y: -24, duration: .4 }, at)
        .to(copy[i + 1], { y: 0, autoAlpha: 1, duration: .6 }, at + .35);
      if (i === 2) tl.fromTo(media[i + 1], { x: 0, y: () => stage.clientHeight, scale: 1, rotation: 0, autoAlpha: 1 }, { y: 0, duration: .8, immediateRender: false }, at);
    });
    sectionAt.slice(1).forEach((at, i) => {
      const duration = i === 2 ? .75 : .45;
      const part = `--part${i + 1}`;
      tl.fromTo(gallery, { [part]: 0 }, { [part]: 1, duration }, at - duration);
    });
    tl.to('.intro-progress', { scaleX: 1, duration: readAt[readAt.length - 1] + .6, ease: 'none' }, 0);
    const seek = (time: number) => {
      const st = tl.scrollTrigger!;
      lenis.scrollTo(st.start + (st.end - st.start) * time / tl.duration(), { immediate: true });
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
    gallery.addEventListener('change', selectSection);
    // Hidden pinned panels are absent from the browser's tab order.
    const tabBetweenFields = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || !(event.target instanceof Element)) return;
      const archive = fields[0].querySelector<HTMLElement>('.program-choice:checked + label + article .program-archive')!;
      const current = projects[active];
      const lastStudyLink = fields[1].querySelector<HTMLElement>('.study-project:has(:checked) + .study-panel .study-links a:last-child')!;
      const player = fields[2].querySelector<HTMLVideoElement>('#film-preview')!;
      if ((!event.shiftKey && event.target === lastStudyLink) || (event.shiftKey && event.target === player)) {
        event.preventDefault();
        seek(readAt[event.shiftKey ? 1 : 2]);
        (event.shiftKey ? lastStudyLink : player).focus({ preventScroll: true });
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
        seek(readAt[i]);
        if (event.target === media[0]) f.querySelector<HTMLElement>('.program-choice:checked')!.focus({ preventScroll: true });
        if (event.target === media[1]) projects[active].focus({ preventScroll: true });
      };
      f.addEventListener('focusin', handler);
      return handler;
    });
    const anchor = (e: MouseEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest('a[href="#bidang"]')) return;
      e.preventDefault();
      e.stopPropagation();
      seek(readAt[0]);
      fields[0].querySelector<HTMLElement>('.program-choice:checked')!.focus({ preventScroll: true });
    };
    document.addEventListener('click', anchor, true);
    return () => {
      sequence.classList.remove('is-choreographed', 'is-stacked');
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
  const label = sessionStorage.getItem('curtain');
  if (label === null) return;
  sessionStorage.removeItem('curtain');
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
