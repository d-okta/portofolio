import './styles.css';
import { initDesignAreas } from './design-areas';

const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)] as T[];
const root = document.documentElement;
const motion = root.classList.contains('motion');

// ---------- Bahasa ----------
const langBtn = document.querySelector<HTMLButtonElement>('[data-lang-toggle]');
const syncLang = () => langBtn?.setAttribute('aria-label', root.lang === 'id' ? 'Switch to English' : 'Ganti ke Bahasa Indonesia');
syncLang();
langBtn?.addEventListener('click', () => {
  root.lang = root.lang === 'id' ? 'en' : 'id';
  try { localStorage.setItem('lang', root.lang); } catch {}
  syncLang();
  window.dispatchEvent(new Event('langchange'));
});

// ---------- Menu mobile ----------
const menuBtn = document.querySelector<HTMLButtonElement>('.menu-btn');
const nav = document.getElementById('site-nav');
const setMenu = (open: boolean) => {
  nav?.classList.toggle('open', open);
  menuBtn?.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('menu-open', open);
  for (const el of $$<HTMLElement>('main, footer')) el.inert = open;
  window.dispatchEvent(new Event(open ? 'menuopen' : 'menuclose'));
};
menuBtn?.addEventListener('click', () => setMenu(!nav?.classList.contains('open')));
document.querySelector('.brand')?.addEventListener('click', () => setMenu(false));
window.addEventListener('pageshow', (e) => { if (e.persisted) setMenu(false); });
nav?.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav?.classList.contains('open')) { setMenu(false); menuBtn?.focus(); } });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Tab' || !nav?.classList.contains('open')) return;
  const controls = $$<HTMLElement>('a[href], button', document.querySelector('.site-header')!);
  const first = controls[0], last = controls.at(-1)!;
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

document.querySelector('.study-gallery')?.addEventListener('change', event => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) return;
  const panel = document.getElementById(input.getAttribute('aria-controls')!)!;
  if (input.name === 'study-project') {
    panel.querySelector('input')!.checked = true;
  } else {
    // Only manual selections replay the reveal. Scroll drives the crops continuously.
    for (const frame of $$('.study-frame', panel)) {
      for (const animation of frame.getAnimations()) animation.currentTime = 0;
    }
  }
});

// ---------- Dialog proyek (native <dialog>: focus trap & Esc bawaan) ----------
const viewer = document.querySelector<HTMLDialogElement>('.design-viewer');
if (viewer) {
  initDesignAreas();
  const title = viewer.querySelector('#screen-title')!;
  const picker = viewer.querySelector('select')!;
  const page = viewer.querySelector<HTMLElement>('.viewer-page')!;
  const img = page.querySelector('img')!;
  const loading = page.querySelector<HTMLElement>('.viewer-status')!;
  const error = page.querySelector<HTMLElement>('.viewer-error')!;
  const original = viewer.querySelector<HTMLAnchorElement>('.viewer-original')!;
  const fit = viewer.querySelector<HTMLButtonElement>('.viewer-fit')!;
  function fitPage(on: boolean) {
    fit.setAttribute('aria-pressed', String(on));
    page.classList.toggle('fit-page', on);
    page.scrollTop = 0;
  }
  fit.addEventListener('click', () => fitPage(!page.classList.contains('fit-page')));
  function showScreen(offset = 0) {
    const option = picker.selectedOptions[0];
    loading.hidden = false;
    error.hidden = true;
    img.hidden = true;
    img.alt = `${title.textContent}, ${option.text}`;
    img.onload = () => {
      loading.hidden = true;
      img.hidden = false;
      page.scrollTop = img.clientHeight * offset;
    };
    img.onerror = () => { loading.hidden = true; error.hidden = false; };
    img.src = original.href = option.value;
    page.scrollTop = 0;
  }
  picker.addEventListener('change', () => showScreen());
  for (const link of $$<HTMLAnchorElement>('[data-screen]')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const project = link.closest('article')!;
      title.textContent = project.dataset.project!;
      const collection = project.matches('.design-project') ? document.getElementById(`pages-${project.id}`)! : project;
      const options = $$<HTMLAnchorElement>('.screen-list a', collection).map(screen => {
        const device = screen.dataset.device === 'mobile' ? (root.lang === 'id' ? 'Ponsel' : 'Mobile') : 'Desktop';
        const name = screen.querySelector(`[lang="${root.lang}"]`)!.textContent;
        return new Option(`${device} / ${name}`, screen.href);
      });
      picker.replaceChildren(...options);
      picker.value = link.href;
      fitPage(project.matches('.proof-set'));
      const overview = project.querySelector('.study-steps [value="3"]:checked');
      const region = link.querySelector(overview ? '.study-detail' : '.study-crop');
      const crop = region?.getBoundingClientRect();
      const source = region?.querySelector('img')?.getBoundingClientRect();
      viewer.showModal();
      showScreen(crop && source?.height ? (crop.top - source.top) / source.height : 0);
      window.dispatchEvent(new Event('dialogopen'));
    });
  }
}

const graphicViewer = document.querySelector<HTMLDialogElement>('.graphic-viewer');
if (graphicViewer) {
  const title = graphicViewer.querySelector('#graphic-title')!;
  const large = graphicViewer.querySelector<HTMLAnchorElement>('.graphic-large')!;
  const image = large.querySelector('img')!;
  for (const link of $$<HTMLAnchorElement>('[data-graphic]')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      title.replaceChildren(link.querySelector('.graphic-name')!.cloneNode(true));
      image.alt = title.querySelector(`[lang="${root.lang}"]`)?.textContent ?? '';
      image.src = large.href = link.href;
      graphicViewer.showModal();
      window.dispatchEvent(new Event('dialogopen'));
    });
  }
}

for (const a of $$<HTMLAnchorElement>('[data-open]')) {
  a.addEventListener('click', (e) => {
    const d = document.getElementById(a.dataset.open!) as HTMLDialogElement | null;
    if (!d) return;
    e.preventDefault();
    d.showModal();
    window.dispatchEvent(new Event('dialogopen'));
  });
}
for (const d of $$<HTMLDialogElement>('dialog')) {
  d.addEventListener('click', (e) => { if (e.target === d || (e.target as Element).closest('[data-close]')) d.close(); });
  d.addEventListener('close', () => window.dispatchEvent(new Event('dialogclose')));
}

// ---------- YouTube (dimuat hanya saat diklik) ----------
for (const b of $$<HTMLButtonElement>('[data-yt]')) {
  b.addEventListener('click', () => {
    const d = document.createElement('dialog');
    d.className = 'yt-frame';
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(b.dataset.yt!)}?autoplay=1&rel=0`;
    f.title = b.dataset.ytTitle ?? 'YouTube';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    d.append(f);
    d.addEventListener('click', () => d.close());
    d.addEventListener('close', () => { d.remove(); b.focus(); window.dispatchEvent(new Event('dialogclose')); });
    document.body.append(d);
    d.showModal();
    window.dispatchEvent(new Event('dialogopen'));
  });
}

// ---------- Video preview: putar saat terlihat ----------
const videos = $$<HTMLVideoElement>('.slide-media video, .showreel video');
if (motion) {
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      const v = en.target as HTMLVideoElement;
      if (en.intersectionRatio < .35) v.pause();
      else if (!v.closest('.showreel') || !$$<HTMLVideoElement>('.video-card video').some(clip => !clip.paused)) {
        v.play().catch(() => {});
      }
    }
  }, { threshold: 0.35 });
  videos.forEach((v) => io.observe(v));
} else {
  videos.forEach((v) => { v.controls = true; }); // reduced motion: tidak autoplay, pengguna yang memutar
}

const player = document.querySelector<HTMLVideoElement>('#film-preview');
if (player) {
  const field = player.closest<HTMLElement>('.field-film')!;
  const caption = field.querySelector('.film-caption strong')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const play = () => player.play().catch(() => {});
  const playback = () => {
    if (player.closest('.is-choreographed') && field.classList.contains('is-presenting') && !reduced.matches) play();
    else player.pause();
  };
  new MutationObserver(playback).observe(field, { attributes: true, attributeFilter: ['class'] });
  reduced.addEventListener('change', playback);
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) player.pause();
  }).observe(player);
  for (const choice of $$<HTMLInputElement>('[name="film"]', field)) {
    choice.addEventListener('change', () => {
      const title = choice.labels![0].querySelector('span')!.textContent!;
      caption.textContent = title;
      player.setAttribute('aria-label', title);
      player.dataset.film = choice.value;
      player.classList.toggle('portrait', choice.hasAttribute('data-tall'));
      player.poster = `/video/${choice.value}.webp`;
      player.src = `/video/${choice.value}.mp4`;
      if (!player.closest('.is-choreographed') && player.getBoundingClientRect().top < 64) {
        player.scrollIntoView({ block: 'center', behavior: reduced.matches ? 'instant' : 'smooth' });
      }
      if (!reduced.matches) {
        player.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0)' }], { duration: 370, easing: 'ease-out' });
        play();
      }
    });
  }
}

for (const clip of $$<HTMLVideoElement>('.video-card video, .showreel video')) {
  clip.addEventListener('play', () => {
    for (const other of $$<HTMLVideoElement>('video')) if (other !== clip) other.pause();
  });
}

const films = $$<HTMLVideoElement>('[data-intro-film]');
if (films.length) {
  const desktop = matchMedia('(min-width: 901px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const playback = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const film = entry.target as HTMLVideoElement;
      if (entry.intersectionRatio < .35) film.pause();
      else if (desktop.matches && !reduced.matches) film.play().catch(() => {});
    }
  }, { threshold: [.35] });
  const setup = () => {
    playback.disconnect();
    for (const film of films) {
      film.pause();
      film.controls = desktop.matches;
      if (desktop.matches) {
        if (!film.hasAttribute('src')) film.src = film.dataset.introFilm!;
        playback.observe(film);
      } else if (film.hasAttribute('src')) {
        film.removeAttribute('src');
        film.load();
      }
    }
  };
  desktop.addEventListener('change', setup);
  reduced.addEventListener('change', setup);
  setup();
}

// ---------- Teks bergulir di tombol: gandakan isi (berfungsi di kedua bahasa) ----------
for (const r of $$('.roll')) {
  const a = document.createElement('span'); a.className = 'roll-a';
  const b = document.createElement('span'); b.className = 'roll-b'; b.setAttribute('aria-hidden', 'true');
  a.append(...r.childNodes);
  b.append(...[...a.childNodes].map((n) => n.cloneNode(true)));
  r.append(a, b);
}

// ---------- Gerak ----------
if (motion) import('./motion').then((m) => m.init());
