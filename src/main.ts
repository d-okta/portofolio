import './styles.css';
import { initDesignAreas } from './design-areas';

const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)] as T[];
const root = document.documentElement;
const motion = root.classList.contains('motion');

const wave = document.querySelector('.desk-wave');
if (wave) new IntersectionObserver(([entry]) => {
  wave.classList.toggle('in-view', entry.isIntersecting);
}).observe(wave);

const contact = document.querySelector<HTMLFormElement>('.contact-form');
const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim();
if (contact && accessKey) {
  const fields = contact.querySelector('fieldset')!;
  const message = contact.querySelector('textarea')!;
  const status = contact.querySelector('[role="status"]')!;
  const text = (id: string, en: string) => root.lang === 'en' ? en : id;
  contact.addEventListener('input', () => {
    message.setCustomValidity('');
    status.textContent = '';
  });
  contact.addEventListener('submit', async event => {
    event.preventDefault();
    if (fields.disabled) return;
    if (!message.value.trim()) {
      message.setCustomValidity(text('Tulis pesanmu dulu.', 'Enter a message.'));
      message.reportValidity();
      return;
    }
    const data = new FormData(contact);
    if (data.has('botcheck')) return;
    data.set('access_key', accessKey);
    data.set('subject', 'Pesan dari portofolio Diandra');
    fields.disabled = true;
    status.textContent = text('Mengirim pesan…', 'Sending message…');
    try {
      const response = await fetch(contact.action, {
        method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(data)), signal: AbortSignal.timeout(20000),
      });
      if (!response.ok || (await response.json()).success !== true) throw Error('Submission failed');
      contact.reset();
      status.textContent = text('Pesan terkirim. Terima kasih!', 'Message sent. Thank you!');
    } catch {
      status.textContent = text('Pengiriman belum terkonfirmasi. Coba lagi atau salin email di footer.', 'Delivery unconfirmed. Try again or copy the email in the footer.');
    } finally {
      fields.disabled = false;
    }
  });
  for (const link of $$('.contact-note a')) {
    link.dataset.open = 'contact-dialog';
    link.setAttribute('aria-haspopup', 'dialog');
  }
}

const copyMail = document.querySelector<HTMLButtonElement>('.copy-mail');
if (copyMail && navigator.clipboard?.writeText) {
  const mail = document.querySelector<HTMLAnchorElement>('.contact-mail')!;
  const status = document.querySelector('.copy-status')!;
  let timer: number;
  copyMail.hidden = false;
  copyMail.addEventListener('click', async () => {
    const english = root.lang === 'en';
    try {
      await navigator.clipboard.writeText(mail.textContent!.trim());
      status.textContent = english ? 'Email copied' : 'Email tersalin';
    } catch {
      window.getSelection()?.selectAllChildren(mail);
      status.textContent = english ? 'Copy the selected address manually.' : 'Salin alamat yang disorot secara manual.';
    }
    clearTimeout(timer);
    timer = window.setTimeout(() => status.textContent = '', 3500);
  });
}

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

const board = document.querySelector<HTMLElement>('.photo-board');
if (board) {
  const reset = document.querySelector<HTMLButtonElement>('.photo-reset')!;
  const photos = $$<HTMLAnchorElement>('.photo-print', board);
  const movable = matchMedia('(min-width: 901px) and (pointer: fine)');
  let layer = 0;
  const restore = () => {
    photos.forEach(photo => photo.removeAttribute('style'));
    reset.hidden = true;
  };
  reset.addEventListener('click', restore);
  window.addEventListener('resize', restore);
  for (const photo of photos) {
    let x = 0, y = 0, dragged = false;
    const front = () => { photo.style.zIndex = String(++layer); };
    const move = (dx: number, dy: number) => {
      const left = Math.max(0, Math.min(board.clientWidth - photo.offsetWidth, photo.offsetLeft + dx));
      const top = Math.max(0, Math.min(board.clientHeight - photo.offsetHeight, photo.offsetTop + dy));
      photo.style.left = `${left}px`;
      photo.style.top = `${top}px`;
      reset.hidden = false;
    };
    photo.addEventListener('focus', front);
    photo.addEventListener('keydown', event => {
      if (!movable.matches || event.altKey || event.ctrlKey || event.metaKey) return;
      const dx = Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft');
      const dy = Number(event.key === 'ArrowDown') - Number(event.key === 'ArrowUp');
      if (!dx && !dy) return;
      event.preventDefault();
      move(dx * 16, dy * 16);
    });
    photo.addEventListener('pointerdown', event => {
      dragged = false;
      if (!movable.matches || event.pointerType === 'touch' || event.button !== 0) return;
      x = event.clientX;
      y = event.clientY;
      front();
      photo.setPointerCapture(event.pointerId);
    });
    photo.addEventListener('pointermove', event => {
      if (!photo.hasPointerCapture(event.pointerId) || event.pointerType === 'touch') return;
      const dx = event.clientX - x, dy = event.clientY - y;
      if (!dragged && Math.hypot(dx, dy) < 5) return;
      dragged = true;
      photo.classList.add('dragging');
      move(dx, dy);
      x = event.clientX;
      y = event.clientY;
    });
    photo.addEventListener('lostpointercapture', () => photo.classList.remove('dragging'));
    photo.addEventListener('click', event => {
      if (dragged && event.detail) { event.preventDefault(); event.stopImmediatePropagation(); }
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
    const template = d.querySelector('template');
    if (template) template.replaceWith(template.content);
    if (d.id === 'contact-dialog') {
      const note = a.closest('.contact-note')!.getBoundingClientRect();
      d.style.setProperty('--note-y', `${note.top + note.height / 2 - innerHeight / 2}px`);
    }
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

const gallery = document.querySelector<HTMLElement>('.tool-gallery');
if (gallery) {
  const drawer = gallery.closest<HTMLElement>('.tool-drawer')!;
  new IntersectionObserver(([entry]) => {
    drawer.classList.toggle('in-view', entry.isIntersecting);
  }).observe(drawer);
  const menu = document.querySelector<HTMLElement>('.tool-menu')!;
  const controls = drawer.querySelector<HTMLElement>('.tool-controls')!;
  const [prev, next] = $$<HTMLButtonElement>('button', controls);
  const tools = $$('.tool-select', menu);
  const folders = document.querySelector<HTMLElement>('.tool-folders')!;
  const tabs = $$('button', folders);
  const sets = $$('.tool-set', menu);
  const position = document.querySelector('.tool-position')!;
  const projects = $$('.tool-project', gallery);
  let visible = projects;
  const sync = () => {
    const { scrollWidth, clientWidth, scrollLeft } = gallery;
    const end = scrollWidth - clientWidth;
    const step = visible.length > 1 ? visible[1].offsetLeft - visible[0].offsetLeft : clientWidth;
    if (!step) return;
    const first = Math.round(scrollLeft / step) + 1;
    const last = Math.min(visible.length, first + Math.round(clientWidth / step) - 1);
    controls.hidden = end < 2;
    prev.disabled = scrollLeft < 1;
    next.disabled = scrollLeft >= end - 1;
    const label = `${first === last ? first : `${first}–${last}`} / ${visible.length}`;
    if (position.textContent !== label) position.textContent = label;
  };
  const select = (tool: HTMLElement, initial = false) => {
    if (!initial) gallery.scrollLeft = 0;
    const group = sets.indexOf(tool.parentElement!);
    tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(group === i)));
    sets.forEach((set, i) => set.hidden = group !== i);
    gallery.dataset.count = tool.querySelector('sup')!.textContent!;
    tools.forEach(item => item.setAttribute('aria-pressed', String(item === tool)));
    for (const project of projects) project.hidden = !project.dataset.tools!.split('|').includes(tool.dataset.tool!);
    visible = projects.filter(project => !project.hidden);
    if (!initial) requestAnimationFrame(sync);
  };
  menu.hidden = false;
  folders.hidden = false;
  tabs.forEach((tab, i) => tab.addEventListener('click', () => select(sets[i].querySelector<HTMLElement>('button')!)));
  tools.forEach(tool => tool.addEventListener('click', () => select(tool)));
  [prev, next].forEach((button, i) => button.addEventListener('click', () => {
    const [a, b] = visible;
    gallery.scrollBy({ left: (b.offsetLeft - a.offsetLeft) * (i ? 1 : -1), behavior: motion ? 'smooth' : 'instant' });
  }));
  gallery.addEventListener('scroll', sync);
  new ResizeObserver(sync).observe(gallery);
  select(tools[0], true);
}

const selectedWork = document.querySelector<HTMLElement>('.featured-track');
if (selectedWork) {
  const controls = document.querySelector('.tool-pocket .tool-controls')!.cloneNode(true) as HTMLElement;
  controls.classList.add('featured-controls');
  controls.hidden = false;
  selectedWork.after(controls);
  const [prev, next] = $$<HTMLButtonElement>('button', controls);
  const slides = $$(':scope > .slide', selectedWork);
  const syncArrows = () => {
    prev.disabled = selectedWork.scrollLeft < 1;
    next.disabled = selectedWork.scrollLeft + selectedWork.clientWidth >= selectedWork.scrollWidth - 1;
  };
  [prev, next].forEach((button, i) => button.addEventListener('click', () => {
    const step = slides[1].offsetLeft - slides[0].offsetLeft;
    selectedWork.scrollBy({ left: (i ? 1 : -1) * step, behavior: motion ? 'smooth' : 'instant' });
  }));
  selectedWork.addEventListener('scroll', syncArrows);
  new ResizeObserver(syncArrows).observe(selectedWork);
  const links = selectedWork.querySelectorAll('.slide-hit');
  let active = links[0];
  active.classList.add('is-current');
  for (const link of links) {
    const select = () => {
      if (active === link) return;
      active.classList.remove('is-current');
      link.classList.add('is-current');
      active = link;
    };
    link.addEventListener('pointerenter', select);
    link.addEventListener('focus', select);
  }

  const clips = $$<HTMLVideoElement>('.slide-media video', selectedWork);
  const visible = new Set<HTMLVideoElement>();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sync = () => {
    const paused = reduced.matches || !!document.querySelector('dialog[open], .menu-open');
    for (const clip of clips) {
      if (paused || !visible.has(clip)) clip.pause();
      else clip.play().catch(() => {});
    }
  };
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const clip = entry.target as HTMLVideoElement;
      if (entry.intersectionRatio >= .35) visible.add(clip);
      else visible.delete(clip);
    }
    sync();
  }, { threshold: .35 });
  clips.forEach(clip => observer.observe(clip));
  reduced.addEventListener('change', sync);
  for (const event of ['dialogopen', 'dialogclose', 'menuopen', 'menuclose']) window.addEventListener(event, sync);
}
const videos = $$<HTMLVideoElement>('.showreel video');
if (motion) {
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      const v = en.target as HTMLVideoElement;
      if (en.intersectionRatio < .35) v.pause();
      else if (!$$<HTMLVideoElement>('.video-card video').some(clip => !clip.paused)) {
        v.play().catch(() => {});
      }
    }
  }, { threshold: 0.35 });
  videos.forEach((v) => io.observe(v));
} else {
  videos.forEach((v) => { v.controls = true; }); // reduced motion: tidak autoplay, pengguna yang memutar
}

const filmViewer = document.querySelector<HTMLDialogElement>('.film-viewer');
if (filmViewer) {
  const player = filmViewer.querySelector('video')!;
  const picker = filmViewer.querySelector('select')!;
  const shots = $$<HTMLAnchorElement>('.film-shot');
  const show = () => {
    const shot = shots[picker.selectedIndex];
    player.poster = shot.querySelector('video')!.poster;
    player.src = `/video/${shot.dataset.film}.mp4`;
    player.toggleAttribute('data-tall', shot.hasAttribute('data-tall'));
    player.setAttribute('aria-label', picker.selectedOptions[0].text);
    player.play().catch(() => {});
  };
  for (const [index, shot] of shots.entries()) {
    picker.add(new Option(shot.querySelector('strong')!.textContent!, shot.dataset.film));
    shot.setAttribute('aria-haspopup', 'dialog');
    shot.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      picker.selectedIndex = index;
      filmViewer.showModal();
      window.dispatchEvent(new Event('dialogopen'));
      show();
    });
  }
  picker.addEventListener('change', show);
  filmViewer.addEventListener('close', () => player.pause());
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

// Match the canvas to its display size so the fine lines don't alias on phones.
for (const canvas of $$<HTMLCanvasElement>('.portrait-orbit')) {
  const ctx = canvas.getContext('2d');
  if (!ctx) continue;
  let phase = 0;
  const draw = () => {
    ctx.clearRect(0, 0, 1440, 664);
    for (let i = 0; i < 72; i++) {
      const t = i / 71;
      const bend = Math.sin(phase - t * 3.1);
      const swell = Math.sin(phase * 1.5 - t * 4.8);
      ctx.globalAlpha = .18 + .55 * t;
      ctx.beginPath();
      ctx.ellipse(745 - 30 * t + 18 * bend, 306 + 13 * swell,
        565 - 235 * t + 15 * swell, 117 + 103 * t + 14 * bend,
        (47 * t - 18 + 7 * bend) * Math.PI / 180, 0, 2 * Math.PI);
      ctx.stroke();
    }
  };
  new ResizeObserver(([{ contentRect }], observer) => {
    if (!canvas.isConnected) return observer.disconnect();
    if (!contentRect.width || !contentRect.height) return;
    const dpr = Math.min(devicePixelRatio, 2, 1920 / contentRect.width);
    canvas.width = Math.round(contentRect.width * dpr);
    canvas.height = Math.round(contentRect.height * dpr);
    ctx.scale(canvas.width / 1440, canvas.height / 664);
    ctx.strokeStyle = getComputedStyle(canvas).color;
    ctx.lineWidth = 1.25;
    draw();
  }).observe(canvas);

  const scene = canvas.parentElement!;
  if (!scene.classList.contains('profile-scene')) continue;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, frame = 0, last = 0;
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    if (now - last < 32) return;
    phase += Math.min(now - last, 64) * .00064;
    last = now;
    draw();
  };
  const sync = () => {
    cancelAnimationFrame(frame);
    const running = visible && !document.hidden && !reduced.matches &&
      !document.querySelector('dialog[open], .site-nav.open');
    scene.classList.toggle('is-orbiting', running);
    if (running) frame = requestAnimationFrame(tick);
  };
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  for (const event of ['dialogopen', 'dialogclose', 'menuopen', 'menuclose']) window.addEventListener(event, sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .01;
    sync();
  }, { rootMargin: '-64px 0px 0px', threshold: .01 }).observe(canvas);
}

// ---------- Gerak ----------
if (motion) import('./motion').then((m) => m.init()).catch(error => {
  root.classList.remove('motion', 'is-loading');
  for (const el of $$<HTMLElement>('.skip, .site-header, main, footer')) el.inert = false;
  console.error(error);
});
