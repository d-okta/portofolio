// Dijalankan saat build/dev oleh plugin di vite.config.ts. Mengganti penanda <!--x--> di HTML.
import { projects, featured, type L, type Project, type Field } from './data/projects.ts';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const t = (l: L) => `<span lang="id">${esc(l.id)}</span><span lang="en">${esc(l.en)}</span>`;

const byId = (id: string) => {
  const p = projects.find((x) => x.id === id);
  if (!p) throw new Error(`proyek tidak ada: ${id}`);
  return p;
};

function media(p: Project, sizes = '(min-width: 900px) 50vw, 100vw') {
  if (!p.img) return `<div class="card-type" aria-hidden="true">${esc(p.title)}</div>`;
  return `<img src="/img/${p.img}.webp" alt="" loading="lazy" decoding="async" width="1600" height="1000" sizes="${sizes}"${p.tall ? ' data-tall' : ''}>`;
}

function dialog(p: Project) {
  const links = (p.links ?? [])
    .map((l) => `<a class="btn btn-ghost" href="${esc(l.href)}" target="_blank" rel="noopener">${t(l.label)}</a>`)
    .join('');
  const solo = p.solo ? `<p class="meta">${t({ id: 'Dikerjakan sendiri', en: 'Solo build' })}</p>` : '';
  const img = p.img ? `<img src="/img/${p.img}.webp" alt="${esc(p.title)}" loading="lazy" decoding="async"${p.tall ? ' data-tall' : ''}>` : '';
  return `<dialog class="detail" id="d-${p.id}" aria-labelledby="t-${p.id}" data-lenis-prevent>
  <template>
  <div class="detail-inner">
    <button class="detail-close" type="button" data-close aria-label="Tutup">${t({ id: 'Tutup', en: 'Close' })}</button>
    ${img ? `<figure class="detail-media">${img}</figure>` : ''}
    <div class="detail-body">
      <h3 id="t-${p.id}">${esc(p.title)}</h3>
      ${solo}
      <p>${t(p.desc)}</p>
      <ul class="stack">${p.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
      ${links ? `<div class="detail-links">${links}</div>` : ''}
    </div>
  </div>
  </template>
</dialog>`;
}

export function card(p: Project, cls = '') {
  return `<article class="card ${cls}">
  <a class="card-hit" href="#d-${p.id}" data-open="d-${p.id}" aria-haspopup="dialog">
    <figure class="card-media" data-parallax>${media(p)}</figure>
    <div class="card-body">
      <h3>${esc(p.title)}</h3>
      <p>${t(p.summary)}</p>
      <p class="tags">${p.stack.slice(0, 3).map(esc).join(' / ')}</p>
    </div>
  </a>
  ${dialog(p)}
</article>`;
}

function videoCard(p: Project) {
  const yt = p.youtube
    ? `<button class="btn btn-ghost" type="button" data-yt="${esc(p.youtube)}" data-yt-title="${esc(p.title)}">${t({ id: 'Tonton versi penuh', en: 'Watch full film' })}</button>`
    : '';
  return `<article class="video-card" id="${p.id}">
  <video src="/video/${p.video}.mp4" poster="/preview/${p.video}.webp" muted controls playsinline preload="none" aria-label="${esc(p.title)}"></video>
  <div class="card-body">
    <h3>${esc(p.title)}</h3>
    <p>${t(p.summary)}</p>
    ${yt}
  </div>
</article>`;
}

const of = (f: Field) => projects.filter((p) => p.fields.includes(f));

function videoArchive() {
  const films = of('video');
  return [false, true].map(tall => `<div class="grid-video${tall ? ' portrait-films' : ''}">
    ${films.filter(p => !!p.tall === tall).map(videoCard).join('')}
  </div>`).join('');
}

function videoSelection() {
  const sets = [
    [['campaign', 'cinematic-landscape'], ['hold-video', 'soc']],
    [['konten-bc'], ['speech-contest', 'ade']],
    [['ultah-nabil', 'ade-2'], ['ai-perspective']],
    [['nia'], ['islc']],
    [['ruang-talks-2'], ['its-creafest']],
  ];
  let number = 0;
  const shot = (slug: string) => {
    const { id, title, tall } = byId(`v-${slug}`);
    return `<a class="film-shot" href="/video/#${id}" data-film="${slug}" ${tall ? 'data-tall' : ''}>
      <video poster="/preview/${slug}.webp" loading="lazy" muted playsinline loop preload="none" aria-hidden="true"></video>
      <span><small aria-hidden="true">${String(++number).padStart(2, '0')}</small><strong>${esc(title)}</strong></span>
    </a>`;
  };
  const frames = sets.map(sides => `<div class="film-set">${sides.map(side =>
    `<div class="film-side">${side.map(shot).join('')}</div>`).join('')}</div>`).join('');
  return `<div class="film-head">
      <h3 id="field-film-title"><small aria-hidden="true">03</small>Video</h3>
      <a href="/video/" class="program-archive" data-curtain="Video">${t({ id: `Lihat ${number} video`, en: `View all ${number} videos` })}</a>
    </div>${frames}`;
}

function blockdownPreview() {
  const screens = [
    ['modes', 'Pilihan mode', 'Mode selection'],
    ['stack', 'Papan permainan', 'Game board'],
    ['pause', 'Jeda permainan', 'Pause menu'],
  ];
  return `<div class="program-preview">
    <div class="program-frame game-spread">${screens.map(([file, id, en]) => `
      <a class="game-shot" href="/img/blockdown-${file}.webp" target="_blank" rel="noopener">
        <img src="/img/blockdown-${file}.webp" alt="" width="739" height="1600" loading="lazy" decoding="async">
        <span class="sr-only">${t({ id: `Perbesar: ${id}`, en: `Enlarge: ${en}` })}</span>
      </a>`).join('')}
    </div>
    <small class="game-hint">${t({ id: 'Pilih gambar untuk memperbesar.', en: 'Select an image to enlarge it.' })}</small>
  </div>`;
}

const programViews = {
  web: [
    { file: 'iamta-front', id: 'Beranda', en: 'Home' },
    { file: 'iamta-anatomy', id: 'Anatomi', en: 'Anatomy' },
    { file: 'iamta-fan', id: 'Kipas', en: 'Fan' },
  ],
  app: [
    { file: 'dcut-edit', id: 'Timeline', en: 'Timeline' },
    { file: 'dcut-color', id: 'Warna', en: 'Color' },
    { file: 'dcut-export', id: 'Ekspor', en: 'Export' },
  ],
  game: [],
};

function programmingIndex() {
  const entries = [
    ['web', 'iamta-3d', 'Web', 'Web'],
    ['app', 'nusacut', 'Aplikasi', 'Apps'],
    ['game', 'blockdown', 'Game', 'Games'],
  ] as const;
  return entries.map(([category, id, label, english], index) => {
    const project = byId(id);
    const views = programViews[category];
    const count = of(category).length;
    const number = String(index + 1).padStart(2, '0');
    return `<input class="program-choice sr-only" type="radio" name="program-project" id="choose-${category}" aria-controls="sheet-${category}" ${index === 0 ? 'checked' : ''}>
    <label for="choose-${category}" class="program-tab"><small aria-hidden="true">${number}</small>${t({ id: label, en: english })}<span class="sr-only">: ${esc(project.title)}</span></label>
    <article class="program-entry" id="sheet-${category}" aria-labelledby="sheet-title-${category}">
      ${category === 'game' ? blockdownPreview() : `<div class="program-preview">${views.map(({ file, id, en }) => `
        <a class="program-shot" id="${file}" href="/img/${file}.webp" target="_blank" rel="noopener">
          <span class="program-frame"><span class="shot-image">
            <img src="/img/${file}.webp" alt="" width="1440" height="900" loading="lazy" decoding="async">
            ${file === 'iamta-front' || file === 'dcut-edit' ? `<img class="shot-layer" src="/img/${file}.webp" alt="" width="1440" height="900" loading="lazy" decoding="async">` : ''}
          </span></span>
          <span class="program-enlarge">${t({ id: 'Perbesar gambar', en: 'Enlarge image' })}<span class="sr-only">: ${esc(project.title)}, ${t({id, en})}</span></span>
        </a>`).join('')}</div>`}
      <div class="program-caption">
        <span class="program-position" aria-hidden="true">${number} <small>/ 03</small></span>
        <h4 id="sheet-title-${category}">${esc(project.title)}</h4>
        <p>${t(project.summary)}</p>
        ${views.length ? `<fieldset class="program-views"><legend class="sr-only">${t({ id: 'Pilih tampilan', en: 'Choose a view' })}: ${esc(project.title)}</legend>
          ${views.map(({ file, id, en }, i) => `<label class="program-view">
            <input type="radio" class="sr-only" name="view-${category}" value="${i}" aria-controls="${file}" ${i === 0 ? 'checked' : ''}>
            <img src="/preview/${file}.webp" alt="" width="560" height="350" loading="lazy" decoding="async">${t({id, en})}
          </label>`).join('')}
        </fieldset>` : ''}
        <a class="program-archive" href="/programming/#${category}" data-curtain="${label}" data-curtain-en="${english}">${t({ id: `Lihat ${count} proyek ${label.toLowerCase()}`, en: `View ${count} ${category} projects` })}</a>
      </div>
    </article>`;
  }).join('\n');
}

const designPages: Record<string, L> = {
  home: { id: 'Beranda', en: 'Home' }, about: { id: 'Tentang', en: 'About' },
  products: { id: 'Katalog', en: 'Catalogue' }, detail: { id: 'Detail produk', en: 'Product details' },
  contact: { id: 'Kontak', en: 'Contact' }, primary: { id: 'Versi utama', en: 'Original' },
  alternative: { id: 'Alternatif', en: 'Alternative' },
};

const catalogue = ['home', 'products', 'detail', 'about'];
const designs = [
  { name: 'Rohe', focus: 48, pages: catalogue, mobile: true, note: { id: 'Bandingkan tata letak katalog dan detail busana pada desktop dan ponsel.', en: 'Compare the catalogue and garment detail layouts on desktop and mobile.' } },
  { name: 'Arvexa', focus: 31, pages: ['home', 'about', 'contact'], note: { id: 'Bidang biru melengkung membingkai foto dan formulir konsultasi layanan keuangan.', en: 'Blue curves frame the photography and the financial consultation form.' } },
  { name: 'Masnada', focus: 48, pages: ['home', 'products', 'about', 'contact'], note: { id: 'Judul besar bertumpuk dengan potret hitam putih pada halaman koleksi.', en: 'Oversized lettering overlaps black-and-white portraits on the collection page.' } },
  { name: 'Squat Wolf', focus: 53, pages: catalogue, note: { id: 'Foto latihan, latar gelap, dan aksen hijau menghubungkan beranda dengan katalog pakaian olahraga.', en: 'Training photography, dark backgrounds and lime accents carry through from the home page to the sportswear catalogue.' } },
  { name: 'First Project', focus: 29, pages: ['primary', 'alternative'], note: { id: 'Dua versi beranda dengan foto pembuka yang sama: satu bernuansa merah, satu dengan warna foto yang lebih natural.', en: 'Two home pages use the same opening photograph: a red treatment in one, more natural tones in the other.' } },
];
const designId = (name: string) => name.toLowerCase().replaceAll(' ', '-');
const designFile = (device: string, page: string) => ['primary', 'alternative'].includes(page) ? page : `${device}-${page}`;

// Pixel boundaries in the original exports. Each paired view has its own section heights.
type StudySheet = [file: string, height: number, opening: number, middleY: number, middleH: number, lastY: number, lastH: number];
const studies: Record<string, { sections: L[]; sheets: StudySheet[] }> = {
  rohe: {
    sections: [{ id: 'Koleksi baru', en: 'New arrivals' }, { id: 'Editorial', en: 'Editorial' }],
    sheets: [['desktop-home', 7200, 980, 980, 1014, 1994, 886], ['mobile-home', 5764, 749, 749, 875, 1624, 449]],
  },
  arvexa: {
    sections: [{ id: 'Tantangan', en: 'Challenges' }, { id: 'Platform', en: 'Platform' }],
    sheets: [['desktop-home', 7680, 1086, 1220, 803, 2023, 1023]],
  },
  masnada: {
    sections: [{ id: 'Tipografi', en: 'Typography' }, { id: 'Koleksi', en: 'Collection' }],
    sheets: [['desktop-home', 9122, 1133, 1133, 1090, 2223, 1300]],
  },
  'squat-wolf': {
    sections: [{ id: 'Kategori', en: 'Categories' }, { id: 'Produk baru', en: 'New releases' }],
    sheets: [['desktop-home', 8635, 1265, 1428, 1280, 5330, 1160]],
  },
  'first-project': {
    sections: [{ id: 'Koleksi', en: 'Collection' }, { id: 'Katalog', en: 'Catalogue' }],
    sheets: [['primary', 8877, 877, 877, 1120, 1997, 1215], ['alternative', 8980, 979, 979, 1120, 2099, 1215]],
  },
};

function designStudy() {
  const panels = designs.map(({ name, pages, mobile }, index) => {
    const id = designId(name);
    const { sections, sheets } = studies[id];
    const base = `/img/designs/${id}/`;
    const labels = [{ id: 'Pembuka', en: 'Opening' }, ...sections, { id: 'Halaman utuh', en: 'Full page' }];
    const tabs = labels.map((label, i) => `<label class="study-step">
      <input type="radio" class="sr-only" name="${id}-section" value="${i}" aria-controls="spread-${id}" ${i ? '' : 'checked'}>${t(label)}
    </label>`).join('');
    const samples = sheets.map(([file, h, opening, y2, h2, y3, h3]) => {
      const phone = file === 'mobile-home';
      const label = phone ? {id: 'Ponsel', en: 'Mobile'} : designPages[file] ?? {id: 'Desktop', en: 'Desktop'};
      const path = base + file;
      const strip = `<img src="${path}-strip.webp" ${phone ? '' : `srcset="/preview/${id}-${file}-strip.webp 528w, ${path}-strip.webp 896w" sizes="(max-width: 640px) 50vw, 896px"`} width="${phone ? 393 : 1728}" height="${h}" loading="lazy" decoding="async" alt="">`;
      return `<a class="study-view" href="${path}.webp" data-screen target="_blank" rel="noopener"
        style="--sheet-w:${phone ? 393 : 1728};--sheet-h:${h};--opening:${opening};--y2:${y2};--h2:${h2};--y3:${y3};--h3:${h3}">
        <span class="study-frame"><span class="study-crop">${strip}</span><span class="study-detail">${strip}</span></span>
        <span class="study-caption">${t(label)}<span>${t({id:'Perbesar',en:'Enlarge'})}</span></span>
      </a>`;
    }).join('');
    const screens = (mobile ? ['desktop', 'mobile'] : ['desktop']).flatMap(device => pages.map(page =>
      `<a href="${base}${designFile(device, page)}.webp" data-device="${device}">${t(designPages[page])}</a>`));
    const shortcuts = pages.filter(page => page === 'products' || page === 'detail' || page === 'contact');
    return `<label class="study-project">
        <input type="radio" name="study-project" class="sr-only" value="${id}" aria-controls="study-${id}" ${index ? '' : 'checked'}>
        <img src="/preview/${id}.webp" alt="" width="480" height="311" loading="lazy">${esc(name)}
      </label>
      <article class="study-panel" id="study-${id}" data-project="${esc(name)}" aria-label="${esc(name)}">
        <fieldset class="study-steps"><legend class="sr-only">${t({id:`Bagian beranda ${name}`, en:`${name} home page sections`})}</legend>${tabs}</fieldset>
        <div class="study-spread" id="spread-${id}">${samples}</div>
        <div class="study-links">
          ${shortcuts.map(page => `<a href="${base}desktop-${page}.webp" data-screen target="_blank" rel="noopener">${t(designPages[page])}</a>`).join('')}
          <a href="/uiux/#pages-${id}" data-curtain="UI/UX">${t({ id: `Lihat ${screens.length} layar ${name}`, en: `View all ${screens.length} ${name} screens` })}</a>
        </div>
        <div class="screen-list" hidden>${screens.join('')}</div>
      </article>`;
  }).join('');
  return `<div class="study-gallery" role="group" aria-labelledby="study-title">${panels}</div>`;
}

function designViewer() {
  return `<dialog class="design-viewer" aria-labelledby="screen-title" data-lenis-prevent>
    <div class="viewer-bar">
      <h2 id="screen-title"></h2>
      <label class="viewer-select">${t({id:'Tampilan',en:'Screen'})}<select></select></label>
      <button class="viewer-fit" type="button" aria-pressed="false">${t({id:'Halaman utuh',en:'Fit page'})}</button>
      <a class="viewer-original" target="_blank" rel="noopener">${t({id:'Ukuran asli',en:'Actual size'})}</a>
      <button class="btn btn-ghost" type="button" data-close autofocus>${t({id:'Tutup',en:'Close'})}</button>
    </div>
    <div class="viewer-page" tabindex="0" role="region" aria-labelledby="screen-title">
      <span class="viewer-status" role="status" hidden>${t({id:'Memuat desain…',en:'Loading design…'})}</span>
      <span class="viewer-error" role="alert" hidden>${t({id:'Desain gagal dimuat. Buka ukuran asli untuk mencoba lagi.',en:'Could not load the design. Open Actual size to try again.'})}</span>
      <img alt="">
    </div>
  </dialog>`;
}

function designArchive() {
  const sheets: string[] = [];
  const total = designs.reduce((n, p) => n + p.pages.length * (p.mobile ? 2 : 1), 0);
  const index = designs.map(({ name }, i) => {
    const id = designId(name);
    return `<a href="#${id}"><span class="plate-window"><img src="/preview/${id}-index.webp" alt="" decoding="async"></span><span class="plate-caption"><small>0${i + 1}</small>${esc(name)}</span></a>`;
  }).join('');
  const panels = designs.map(({ name, pages, mobile, note, focus }, i) => {
    const id = designId(name);
    const base = `/img/designs/${id}/`;
    const file = (device: string, page: string) => base + designFile(device, page);
    const devices = mobile ? ['desktop', 'mobile'] : ['desktop'];
    const groups = devices.map(device => {
      const links = pages.map(page => `<a href="${file(device, page)}.webp" data-screen data-device="${device}" target="_blank" rel="noopener"><span class="proof-mount"><img src="${file(device, page)}-proof.webp" loading="lazy" decoding="async" alt=""></span><span class="proof-label">${t(designPages[page])}</span></a>`).join('');
      return `<div class="screen-list"><dt>${device === 'mobile' ? t({ id: 'Ponsel', en: 'Mobile' }) : 'Desktop'}</dt><dd>${links}</dd></div>`;
    }).join('');
    sheets.push(`<article class="proof-set" id="pages-${id}" data-project="${esc(name)}" aria-labelledby="proof-${id}"><header><small>0${i + 1} / 0${designs.length}</small><h3 id="proof-${id}">${esc(name)}</h3><a href="#${id}">${t({id:'Lihat presentasi', en:'View presentation'})}</a></header><dl>${groups}</dl></article>`);
    const compare = pages.includes('alternative');
    let desktopSize = 'min(100vw, 1040px)';
    if (mobile) desktopSize = '(max-width: 650px) 58vw, 72vw';
    if (compare) desktopSize = '48vw';
    const cover = (device: string, page = pages[0]) => {
      const path = file(device, page);
      const caption = `caption-${id}-${device}-${page}`;
      const phone = device === 'mobile';
      const sizes = phone ? '(max-width: 650px) 30vw, 21vw' : desktopSize;
      const sources = `src="${path}-strip.webp" srcset="${phone ? '' : `/preview/${id}-${designFile(device, page)}-strip.webp 528w, `}${path}-strip.webp ${phone ? 256 : 896}w, ${path}.webp ${phone ? 393 : 1728}w" sizes="${sizes}"`;
      return `<div class="design-sample"><a class="design-cover" href="${path}.webp" data-screen target="_blank" rel="noopener">
        <span class="screen-window ${device}"><span class="screen-spread" aria-hidden="true">
          <span class="screen-lens"><img class="screen-strip" ${sources} alt="" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></span>
          <img class="screen-enlargement" ${sources} alt="" loading="lazy" decoding="async">
        </span></span><span class="cover-caption" id="${caption}">${device === 'mobile' ? t({id: 'Ponsel', en: 'Mobile'}) : 'Desktop'} / ${t(designPages[page])}</span></a>
        <span class="area-map" role="slider" tabindex="0" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${focus}" aria-labelledby="area-label-${id} title-${id} ${caption}"></span></div>`;
    };
    return `<article class="design-project" id="${id}" data-project="${esc(name)}" aria-labelledby="title-${id}" tabindex="-1">
      <div class="chapter-track"><div class="chapter-stage" data-focus="${focus}">
        <header class="chapter-head"><small aria-hidden="true">0${i + 1} / 0${designs.length}</small><h2 id="title-${id}">${esc(name)}</h2></header>
        <div class="design-samples${mobile ? ' with-mobile' : compare ? ' compare' : ''}">${cover('desktop')}${mobile ? cover('mobile') : compare ? cover('desktop', 'alternative') : ''}</div>
        <div class="chapter-meter" aria-hidden="true"><span></span></div>
        <div class="zoom-controls" hidden><button type="button" class="area-toggle" disabled aria-pressed="false"><span id="area-label-${id}">${t({id:'Pilih area', en:'Select area'})}</span><span class="area-done">${t({id:'Selesai', en:'Done'})}</span></button>
          <span class="area-hint">${t({id:'Pilih bagian pada miniatur.', en:'Pick a spot on the miniature.'})}</span></div>
      </div></div>
      <p class="chapter-note">${t(note)}</p>
      <a class="chapter-pages" href="#pages-${id}">${t({id:`Semua halaman ${name}`, en:`All ${name} pages`})}<small>(${pages.length * devices.length})</small></a>
    </article>`;
  }).join('');
  return `<header class="archive-head">
    <div class="archive-copy"><p class="archive-folio">02 / UI/UX</p><h1 class="display" id="archive-title"><span lang="id">Desain<br>website.</span><span lang="en">Website<br>design.</span></h1>
    <a class="archive-shortcut" href="#semua-tampilan">${t({id:`Lihat ${total} tampilan`, en:`View all ${total} screens`})}</a></div>
    <nav class="archive-index" aria-labelledby="project-index-title"><p id="project-index-title">${t({id:'Indeks proyek',en:'Project index'})}</p><div class="index-plates">${index}</div></nav>
  </header>${panels}
  <section class="proof-archive" id="semua-tampilan" aria-labelledby="proof-title"><h2 id="proof-title">${t({id:'Semua tampilan',en:'All screens'})}<sup>${total}</sup></h2>${sheets.join('')}</section>`;
}

const fieldName: Record<Field, L> = {
  web: { id: 'Web', en: 'Web' }, app: { id: 'Aplikasi', en: 'App' }, game: { id: 'Game', en: 'Game' },
  uiux: { id: 'UI/UX', en: 'UI/UX' }, video: { id: 'Video', en: 'Video' },
};

function slide(p: Project, i: number) {
  const n = String(i + 1).padStart(2, '0');
  const previews: Record<string, string> = { 'iamta-3d': 'iamta', blockdown: 'blockdown', nusacut: 'dcut', 'pintar-calistung': 'calistung' };
  const clip = p.video ?? previews[p.id];
  const poster = p.video ? `preview/${p.video}` : p.id === 'nusacut' ? 'preview/dcut-edit' : `img/${p.img}`;
  const video = `<video src="/preview/${clip}.mp4" poster="/${poster}.webp" loading="lazy" muted loop playsinline preload="none" aria-hidden="true"></video>`;
  const visual = p.id === 'blockdown'
    ? `<img src="/img/blockdown-menu.webp" alt="" loading="lazy" width="739" height="1600">${video}<img src="/img/blockdown-modes.webp" alt="" loading="lazy" width="739" height="1600">`
    : video;
  const open = p.video ? `href="/video/#${p.id}" data-curtain="Video"` : `href="#d-${p.id}" data-open="d-${p.id}" aria-haspopup="dialog"`;
  return `<article class="slide">
  <a class="slide-hit" ${open} data-cursor="${p.video ? 'Tonton|Watch' : 'Buka|Open'}">
    <span class="slide-num" aria-hidden="true">${n}</span>
    <h3>${esc(p.title)}</h3>
    <span class="slide-field">${t(fieldName[p.fields[0]])}</span>
    <figure class="slide-preview">
      <div class="slide-media${p.video ? ' widescreen' : ''}">${visual}</div>
      <figcaption>${t(p.summary)}<span class="slide-action">${t({ id: p.video ? 'Lihat karya video' : 'Detail proyek', en: p.video ? 'View video work' : 'Project details' })}</span></figcaption>
    </figure>
  </a>
  ${p.video ? '' : dialog(p)}
</article>`;
}

// Stack: nama alat -> proyek yang memakainya (dihitung dari data, bukan angka karangan).
function stackExplorer() {
  const groups = [['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Node.js'], ['Flutter', 'Kotlin', 'Java', 'Godot', 'Python'], ['Figma', 'Photoshop', 'Lightroom', 'Premiere Pro', 'DaVinci Resolve', 'CapCut']];
  const tools = groups.flat();
  const works = projects.filter(p => p.stack.some(s => tools.includes(s))).sort((a,b) => Number(!!b.img) - Number(!!a.img));
  const filters = groups.map(group => `<div class="tool-set">${group.map(tool => {
    const count = works.filter(p => p.stack.includes(tool)).length;
    if (!count) return `<span class="tool-static">${tool}</span>`;
    return `<button class="tool-select" type="button" data-tool="${tool}" aria-pressed="false">${tool}<sup>${count}</sup></button>`;
  }).join('')}</div>`).join('');
  const items = works.map(p => `<a class="tool-project" data-tools="${esc(p.stack.join('|'))}" href="#d-${p.id}" data-open="d-${p.id}" aria-haspopup="dialog">
    <div class="tool-image">${p.img ? media(p) : t(p.summary)}</div>
    <div class="tool-label"><strong>${esc(p.title)}</strong>${t(fieldName[p.fields[0]])}</div>
    <p>${t(p.summary)}</p>
  </a>`).join('');
  return `<div class="tool-menu" hidden>${filters}</div>
    <div class="tool-gallery" data-lenis-prevent-horizontal>${items}</div>
    ${works.filter(p => !featured.includes(p.id)).map(dialog).join('')}`;
}

const EMAIL = 'diandra.oktansyah.s.m@gmail.com';

type Print = [file: string, id: string, en: string];
const panorama: Print = ['smekten-panorama', 'Kolase Smekten Bersholawat 4.0', 'Smekten Bersholawat 4.0 collage'];
const collages: Print[] = [
  ['shimeko-feed', 'SHIMEKO: Shibori Smekten Eko', 'SHIMEKO: Shibori Smekten Eko'],
  ['network-cabling', 'Information Network Cabling', 'Information Network Cabling'],
  ['tourism', 'Tourism Industry', 'Tourism Industry'],
  ['fishery', 'Fishery', 'Fishery'],
  ['livestock', 'Livestock', 'Livestock'],
  ['usk-wisata', 'Uji Sertifikasi Kompetensi: Usaha Layanan Wisata', 'Competency certification: Travel services'],
  ['hasna-akbar', 'Pernikahan Hasna & Akbar', 'Hasna & Akbar’s wedding'],
];
const broadcast: Print[] = [
  ['bc-pengurus', 'Pengurus Black Broadcast Generasi XI', 'Black Broadcast Generation XI leadership'],
  ['bc-terima-kasih', 'Terima kasih, Broadcaster Generasi XI', 'Thank you, Broadcaster Generation XI'],
  ['bc-makrab', 'Malam Keakraban Black Broadcast', 'Black Broadcast social night'],
  ['bc-buruh', 'Hari Buruh', 'Labour Day'],
  ['bc-kartini', 'Hari Kartini: Siluet R.A. Kartini', 'Kartini Day: R.A. Kartini in silhouette'],
  ['bc-ramadan', 'Marhaban ya Ramadan', 'Welcoming Ramadan'],
  ['bc-idul-fitri', 'Idul Fitri 1447 H', 'Eid al-Fitr 1447 AH'],
];
const posters: Print[] = [
  ['character-building', 'Character Building', 'Character Building'],
  ['shimeko', 'Poster SHIMEKO', 'SHIMEKO poster'],
  ['black-broadcast', 'Rekrutmen Black Broadcast', 'Black Broadcast recruitment'],
  ['media-crew', 'Kartu kru Smekten Bersholawat', 'Smekten Bersholawat crew pass'],
  ['jurnalistik', 'Smekten Bersholawat 4.0: Jurnalistik', 'Smekten Bersholawat 4.0: Journalism'],
  ['donor-darah', 'Donor darah', 'Blood donation'],
  ['tahun-baru', 'Tahun Baru 2026', 'New Year 2026'],
  ['es-lumut', 'Khasani Es Lumut', 'Khasani Es Lumut'],
  ['warung-print', 'Warung Print', 'Warung Print'],
];
const smekten: Print[] = [
  ['smekten-1', 'Hari Guru Nasional', 'National Teachers’ Day'],
  ['smekten-2', 'Natal', 'Christmas'],
  ['smekten-5', 'Ramadan Kareem', 'Ramadan Kareem'],
  ['smekten-6', 'Nyepi', 'Nyepi'],
  ['smekten-7', 'Ka’bah', 'The Kaaba'],
  ['smekten-16', 'Hari Kartini', 'Kartini Day'],
  ['smekten-18', 'Hari Pendidikan Nasional', 'National Education Day'],
  ['smekten-19', 'Kenaikan Isa Almasih', 'Ascension Day'],
  ['smekten-20', 'Idul Adha', 'Eid al-Adha'],
  ['smekten-21', 'Waisak', 'Vesak'],
  ['smekten-22', 'Hari Lahir Pancasila', 'Pancasila Day'],
  ['smekten-23', 'Lomba menghias tumpeng', 'Tumpeng decorating contest'],
];
// Thumbnail dimensions reserve the layout before lazy images load and before ScrollTrigger measures it.
function printSize(print: Print) {
  if (print === panorama || collages.includes(print)) return [720, 320];
  const file = print[0];
  if (file === 'bc-terima-kasih' || file === 'bc-pengurus') return [324, 720];
  if (broadcast.includes(print) || file === 'donor-darah' || file === 'jurnalistik') return [405, 720];
  if (file === 'character-building') return [576, 720];
  if (file === 'media-crew') return [454, 720];
  return [smekten.includes(print) || file === 'tahun-baru' ? 540 : 509, 720];
}

function graphicPrint(print: Print, featured = false, wall = false) {
  const [file, id, en] = print;
  const [width, height] = printSize(print);
  const path = `/img/graphics/${file}`;
  const small = wall && file !== 'black-broadcast' && file !== 'smekten-16' ? `/preview/${file}` : `${path}-small`;
  return `<a class="graphic-print" href="${path}.webp" target="_blank" rel="noopener" data-graphic${width > height ? ' data-wide' : ''}>
    <span class="graphic-mount"${wall ? ` style="aspect-ratio:${width}/${height}"` : ''}><img src="${small}.webp" alt="" width="${width}" height="${height}" ${featured ? `srcset="${path}-small.webp 720w, /preview/panorama.webp 1080w, ${path}.webp 2400w" sizes="(min-width: 48rem) 54vw, calc(100vw - 2.5rem)" fetchpriority="high"` : 'loading="lazy"'} decoding="async"></span>
    <span class="graphic-caption"><span class="graphic-name">${t({ id, en })}</span></span></a>`;
}

function posterWall() {
  const prints = new Map([...posters, ...smekten, ...collages, ...broadcast, panorama].map(print => [print[0], print]));
  const columns = [
    [['bc-kartini', 'smekten-18', 'smekten-5'], ['smekten-1', 'bc-makrab', 'smekten-21', 'smekten-6']],
    [['es-lumut', 'black-broadcast', 'bc-pengurus'], ['media-crew', 'donor-darah', 'smekten-22']],
    [['shimeko-feed', 'network-cabling', 'tourism', 'usk-wisata', 'fishery'], ['hasna-akbar', 'character-building', 'livestock', 'smekten-panorama']],
    [['smekten-23', 'shimeko', 'smekten-20', 'bc-ramadan'], ['smekten-2', 'smekten-16', 'bc-terima-kasih']],
    [['smekten-7', 'jurnalistik', 'bc-buruh'], ['warung-print', 'bc-idul-fitri', 'tahun-baru', 'smekten-19']],
  ];
  const stack = (files: string[], content: string) => {
    const ratio = files.reduce((sum, file) => {
      const [w, h] = printSize(prints.get(file)!);
      return sum + h / w;
    }, 0);
    return `<div class="poster-column" style="--ratio:${ratio.toFixed(5)};--gaps:${files.length - 1}">${content}</div>`;
  };
  return columns.map(pair => stack(pair.flat(), pair.map(files =>
    stack(files, files.map(file => graphicPrint(prints.get(file)!, false, true)).join(''))
  ).join(''))).join('\n');
}

const pages = [
  { key: 'programming', href: '/programming/', label: 'Programming' },
  { key: 'uiux', href: '/uiux/', label: 'UI/UX' },
  { key: 'video', href: '/video/', label: 'Video' },
  { key: 'graphics', href: '/desain-grafis/', label: 'Desain Grafis', en: 'Graphic Design' },
];

function header(current: string) {
  const links = pages
    .map((p, i) => `<li><a href="${p.href}" data-curtain="${p.label}"${p.en ? ` data-curtain-en="${p.en}"` : ''}${p.key === current ? ' aria-current="page"' : ''}><span class="nav-index" aria-hidden="true">0${i + 1}</span><span>${p.en ? t({ id: p.label, en: p.en }) : p.label}</span></a></li>`)
    .join('');
  return `<a class="skip" href="#main">${t({ id: 'Lewati ke konten', en: 'Skip to content' })}</a>
<header class="site-header">
   <a class="brand" href="/"${current === 'home' ? ' aria-current="page"' : ''}>Diandra OSM<span class="brand-period" aria-hidden="true">.</span></a>
   <div class="header-actions">
    <button class="lang-btn" type="button" data-lang-toggle><span class="lang-id" aria-hidden="true">ID</span><span class="lang-divider" aria-hidden="true">/</span><span class="lang-en" aria-hidden="true">EN</span></button>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav"><span class="menu-label">Menu</span><span class="menu-close-label">${t({ id: 'Tutup', en: 'Close' })}</span><span class="menu-symbol" aria-hidden="true"></span></button>
   </div>
   <nav id="site-nav" class="site-nav" aria-label="${current === 'home' ? 'Utama' : 'Pages'}">
    <div class="nav-heading"><span>${t({ id: 'Bidang & kontak', en: 'Disciplines & contact' })}</span><span>Diandra Oktansyah</span></div>
    <ul>${links}<li><a class="nav-contact" href="#kontak"><span class="nav-index" aria-hidden="true">0${pages.length + 1}</span>${t({ id: 'Kontak', en: 'Contact' })}</a></li></ul>
    <div class="nav-footer"><span>${t({ id: 'Terbuka untuk freelance', en: 'Available for freelance' })}</span><span>Surabaya, Indonesia</span></div>
   </nav>
</header>`;
}

function footer() {
  const subject = encodeURIComponent('Proyek freelance');
  return `<footer class="contact" id="kontak" aria-labelledby="contact-title">
  <svg class="desk-wave" aria-hidden="true" viewBox="0 0 1200 100" preserveAspectRatio="none" fill="currentColor">
    <path opacity=".18" d="M-300 40Q-150 -25 0 40T300 40T600 40T900 40T1200 40T1500 40V102H-300Z"/>
    <path opacity=".36" d="M-300 50C-120 50 -90 12 90 12S330 84 510 84S750 12 930 12S1170 84 1350 84H1500V102H-300Z"/>
    <path d="M-300 60Q-100 0 100 60T500 60T900 60T1300 60T1700 60V102H-300Z"/>
  </svg>
  <div class="desk">
    <div class="desk-photos" aria-hidden="true">
      <img src="/img/behind/boom-small.webp" alt="" width="800" height="533" loading="lazy">
      <img src="/img/behind/camera-small.webp" alt="" width="800" height="533" loading="lazy">
    </div>
    <div class="contact-note">
      <p class="contact-kicker">${t({ id: 'Terbuka untuk freelance', en: 'Available for freelance' })}</p>
      <h2 class="contact-title" id="contact-title"><a href="mailto:${EMAIL}?subject=${subject}"><span lang="id">Ada proyek?<br>Tulis ke saya.</span><span lang="en">Got a project?<br>Write to me.</span></a></h2>
      <svg class="desk-underline" aria-hidden="true" viewBox="0 0 300 16" fill="none"><path d="M4 12Q104 -3 297 6Q198 4 77 14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
      <dialog class="contact-dialog" id="contact-dialog" aria-labelledby="message-title" data-lenis-prevent>
      <form class="contact-form" method="post" action="https://api.web3forms.com/submit">
        <header>
          <h2 id="message-title" tabindex="-1" autofocus>${t({id:'Tulis ke saya.', en:'Write to me.'})}
            <svg aria-hidden="true" viewBox="0 0 300 16" fill="none"><path pathLength="1" d="M4 12Q104 -3 297 6Q198 4 77 14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
          </h2>
          <button type="button" data-close>${t({id:'Tutup', en:'Close'})}</button>
        </header>
        <fieldset>
          <input type="checkbox" name="botcheck" hidden tabindex="-1" autocomplete="off">
          <label>${t({id:'Nama', en:'Name'})}<input name="name" autocomplete="name" required maxlength="100" pattern=".*\\S.*"></label>
          <label>Email<input name="email" type="email" autocomplete="email" required maxlength="254"></label>
          <label>${t({id:'Pesan', en:'Message'})}<textarea name="message" rows="4" maxlength="3000" required></textarea></label>
          <p>${t({id:'Web3Forms meneruskan nama, email, dan pesanmu ke email saya.', en:'Web3Forms forwards your name, email, and message to my inbox.'})}</p>
          <button type="submit" class="btn btn-accent">${t({id:'Kirim pesan', en:'Send message'})}</button>
        </fieldset>
        <p role="status"></p>
      </form>
      </dialog>
      <a class="contact-mail" href="mailto:${EMAIL}?subject=${subject}">${EMAIL}</a>
      <button type="button" class="copy-mail" hidden>${t({id: 'Salin email', en: 'Copy email'})}</button>
      <p class="copy-status" role="status"></p>
    </div>
    <div class="desk-sketch" aria-hidden="true">
      <svg viewBox="0 0 224 182" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
        <path d="M29 124L31 61L64 59L79 39L127 41L144 60L190 63L193 140L31 137L29 121M41 59L41 50L57 49L57 59M81 53L121 54M168 73L180 74L180 81L168 81Z"/>
        <path d="M112 63C164 66 157 136 108 132C60 130 68 60 113 63M112 74C145 76 142 124 109 122C76 119 82 71 114 74M94 96Q96 84 107 83M38 84L66 83M39 90L62 90M43 119L44 129L54 129M52 117L53 128M61 116V128"/>
        <path d="M159 47L169 23M173 51L193 36M183 56L207 54M46 153Q100 144 179 156L111 158"/>
      </svg>
    </div>
    <svg class="desk-arrow" aria-hidden="true" viewBox="0 0 220 106" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M210 6C204 91 96 87 113 45C128 10 182 94 12 85M34 65L10 85L41 99"/>
    </svg>
  </div>
  <ul class="contact-links">
    <li><a href="https://instagram.com/diandra.osm" target="_blank" rel="noopener">Instagram</a></li>
    <li><a href="https://github.com/d-okta" target="_blank" rel="noopener">GitHub</a></li>
    <li><a href="https://discord.com/users/1152814653680914484" target="_blank" rel="noopener">Discord</a></li>
  </ul>
  <div class="contact-foot"><span>Diandra Oktansyah Satria Mandala</span><span>Surabaya, Indonesia</span><a href="#main">${t({id: 'Kembali ke atas', en: 'Back to top'})} <span aria-hidden="true">↑</span></a></div>
</footer>
<div class="curtain" aria-hidden="true"><span class="curtain-label"></span></div>`;
}

export const blocks: Record<string, () => string> = {
  'header:home': () => header('home'),
  'header:programming': () => header('programming'),
  'header:uiux': () => header('uiux'),
  'header:video': () => header('video'),
  'header:graphics': () => header('graphics'),
  'graphics:cover': () => graphicPrint(panorama, true),
  'graphics:wall': posterWall,
  'graphics:viewer': () => `<dialog class="graphic-viewer" aria-labelledby="graphic-title" data-lenis-prevent>
    <div class="viewer-bar"><h2 id="graphic-title"></h2><button type="button" class="btn btn-ghost" data-close autofocus>${t({ id: 'Tutup', en: 'Close' })}</button></div>
    <a class="graphic-large" target="_blank" rel="noopener"><img alt="">${t({ id: 'Buka ukuran penuh', en: 'Open full size' })}</a>
  </dialog>`,
  'graphics:posters': () => posters.map(print => graphicPrint(print)).join('\n'),
  'graphics:collages': () => collages.map(print => graphicPrint(print)).join('\n'),
  'graphics:broadcast': () => broadcast.map(print => graphicPrint(print)).join('\n'),
  'graphics:smekten': () => smekten.map(print => graphicPrint(print)).join('\n'),
  footer,
  designs: designArchive,
  'cards:web': () => of('web').map((p, i) => card(p, i < 4 ? 'card-lg' : '')).join('\n'),
  'cards:app': () => of('app').map((p) => card(p, 'card-row')).join('\n'),
  'cards:game': () => of('game').map((p) => card(p, 'card-fit')).join('\n'),
  'cards:video': videoArchive,
  'video:title': () => esc(byId('v-campaign').title),
  'video:selection': videoSelection,
  featured: () => [...featured, 'v-campaign', 'v-soc'].map((id, i) => slide(byId(id), i)).join('\n'),
  stack: stackExplorer,
  backstage: () => [
    ['camera', 'Mengecek kamera', 'Checking the camera'],
    ['event', 'Dokumentasi acara', 'Covering an event'],
    ['set', 'Cahaya di ruang piano', 'Lighting in the piano room'],
    ['crew', 'Di halaman sekolah', 'In the schoolyard'],
    ['boom', 'Mikrofon boom di peron', 'Boom mic on the platform'],
    ['light', 'Di sela pengambilan gambar', 'Between takes'],
  ].map(([file, id, en]) => `<a class="photo-print" data-graphic href="/img/behind/${file}.webp" target="_blank" rel="noopener" draggable="false">
    <img src="/img/behind/${file}-small.webp" alt="" loading="lazy" decoding="async" draggable="false">
    <span class="graphic-name">${t({ id, en })}</span>
  </a>`).join(''),
  'programming:index': programmingIndex,
  'design:study': designStudy,
  'design:viewer': designViewer,
  'count:video': () => String(of('video').length),
};

export function renderHtml(html: string) {
  return html.replace(/<!--([\w:]+)-->/g, (m, key: string) => (blocks[key] ? blocks[key]() : m));
}
