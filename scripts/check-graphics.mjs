// Run after npm run build: node scripts/check-graphics.mjs
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
let wall;
for (const page of ['', 'video/', 'uiux/', 'programming/', 'desain-grafis/']) {
  const html = await readFile(new URL(page + 'index.html', dist), 'utf8');
  assert.match(html, /<nav[^>]*id="site-nav"[\s\S]*?href="\/desain-grafis\/"[^>]*data-curtain-en="Graphic Design"/);
  if (page === '') {
    for (const section of [/<nav class="hero-preview"[\s\S]*?<\/nav>/, /<section class="fields"[\s\S]*?<\/section>/]) {
      const cards = html.match(section)?.[0] ?? '';
      assert.equal(new Set(cards.match(/href="\/(?:programming|uiux|video|desain-grafis)\/"/g)).size, 4);
      assert.match(cards, /href="\/desain-grafis\/"[^>]*>(?:(?!<\/a>)[\s\S])*?<img src="\/img\/graphics\//);
    }
  }
  if (page && page !== 'desain-grafis/') continue;
  const prints = [...html.matchAll(/class="graphic-print" href="(\/img\/graphics\/[^"<>]+)\.webp"/g)].map(match => match[1]);
  assert.equal(prints.length, 36);
  assert.equal([...html.matchAll(/data-graphic data-wide/g)].length, 8);
  assert.equal(new Set(prints).size, prints.length);
  if (!page) wall = new Set(prints);
  else assert.deepEqual(new Set(prints), wall);
  assert.match(html, /<dialog class="graphic-viewer"/);
  for (const path of prints) {
    for (const suffix of ['.webp', '-small.webp']) await access(new URL(path.slice(1) + suffix, dist));
  }
}
console.log('Graphic Design: linked from all five menus, 36 unique prints with both web exports.');
