// Run after npm run build: node scripts/check-graphics.mjs
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
for (const page of ['', 'video/', 'uiux/', 'programming/', 'desain-grafis/']) {
  const html = await readFile(new URL(page + 'index.html', dist), 'utf8');
  assert.match(html, /<nav[^>]*id="site-nav"[\s\S]*?href="\/desain-grafis\/"[^>]*data-curtain-en="Graphic Design"/);
  if (page === '') {
    const hero = html.match(/<section class="hero"[\s\S]*?<\/section>/)?.[0] ?? '';
    assert.match(hero, /href="\/desain-grafis\/"/, 'The gallery must be reachable without opening the menu.');
    const preview = html.match(/<section aria-labelledby="home-graphics-title"[\s\S]*?<\/section>/)?.[0] ?? '';
    assert.match(preview, /href="\/desain-grafis\/"/);
    assert.match(preview, /<img src="\/img\/graphics\//);
  }
  if (page !== 'desain-grafis/') continue;
  const prints = [...html.matchAll(/class="graphic-print" href="(\/img\/graphics\/[^"<>]+)\.webp"/g)].map(match => match[1]);
  assert.equal(prints.length, 21);
  assert.equal(new Set(prints).size, prints.length);
  for (const path of prints) {
    for (const suffix of ['.webp', '-small.webp']) await access(new URL(path.slice(1) + suffix, dist));
  }
}
console.log('Graphic Design: linked from all five menus, 21 unique prints with both web exports.');
