import './styles.css';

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

// ---------- Dialog proyek (native <dialog>: focus trap & Esc bawaan) ----------
const viewer = document.querySelector<HTMLDialogElement>('.design-viewer');
if (viewer) {
  const title = viewer.querySelector('#screen-title')!;
  const picker = viewer.querySelector('select')!;
  const page = viewer.querySelector<HTMLElement>('.viewer-page')!;
  const img = page.querySelector('img')!;
  const original = viewer.querySelector<HTMLAnchorElement>('.viewer-original')!;
  function showScreen() {
    const option = picker.selectedOptions[0];
    img.alt = `${title.textContent}, ${option.text}`;
    img.src = original.href = option.value;
    page.scrollTop = 0;
  }
  picker.addEventListener('change', showScreen);
  for (const link of $$<HTMLAnchorElement>('[data-screen]')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const project = link.closest('article')!;
      title.textContent = project.dataset.project!;
      const options = $$<HTMLAnchorElement>('.screen-list a', project).map(screen => {
        const device = screen.dataset.device === 'mobile' ? (root.lang === 'id' ? 'Ponsel' : 'Mobile') : 'Desktop';
        const name = screen.querySelector(`[lang="${root.lang}"]`)!.textContent;
        return new Option(`${device} / ${name}`, screen.href);
      });
      picker.replaceChildren(...options);
      picker.value = link.href;
      showScreen();
      viewer.showModal();
      page.scrollTop = 0;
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
const videos = $$<HTMLVideoElement>('video');
if (motion) {
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      const v = en.target as HTMLVideoElement;
      if (en.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
    }
  }, { threshold: 0.35 });
  videos.forEach((v) => io.observe(v));
} else {
  videos.forEach((v) => { v.controls = true; }); // reduced motion: tidak autoplay, pengguna yang memutar
}

// Tanpa JS, indeks menaut ke artikel biasa dan semua proyek tetap terbaca.
const index = document.querySelector('.archive-tabs');
if (index) {
  index.setAttribute('role', 'tablist');
  const tabs = $$<HTMLAnchorElement>('a', index);
  const vertical = matchMedia('(min-width: 901px)');
  const orientation = () => index.setAttribute('aria-orientation', vertical.matches ? 'vertical' : 'horizontal');
  orientation();
  vertical.addEventListener('change', orientation);
  function select(active: HTMLAnchorElement) {
    for (const tab of tabs) {
      const on = tab === active;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      document.getElementById(tab.hash.slice(1))!.hidden = !on;
    }
  }
  tabs.forEach((tab, i) => {
    const panel = document.getElementById(tab.hash.slice(1))!;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('click', e => {
      if (e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      e.stopPropagation();
      select(tab);
      history.replaceState(history.state, '', tab.hash);
    });
    tab.addEventListener('keydown', e => {
      const next = vertical.matches ? 'ArrowDown' : 'ArrowRight';
      const previous = vertical.matches ? 'ArrowUp' : 'ArrowLeft';
      let dest: number;
      if (e.key === next) dest = (i + 1) % tabs.length;
      else if (e.key === previous) dest = (i + tabs.length - 1) % tabs.length;
      else if (e.key === 'Home') dest = 0;
      else if (e.key === 'End') dest = tabs.length - 1;
      else if (e.key === ' ') dest = i;
      else return;
      e.preventDefault();
      tabs[dest].focus();
      tabs[dest].click();
    });
  });
  const selectHash = () => select(tabs.find(tab => tab.hash === location.hash) ?? tabs[0]);
  selectHash();
  addEventListener('hashchange', selectHash);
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
