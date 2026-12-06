// Run after npm run build: node scripts/check-designs.mjs
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
const html = await readFile(new URL('uiux/index.html', dist), 'utf8');
const collections = [...html.matchAll(/<article class="proof-set"[^>]*>([\s\S]*?)<\/article>/g)];
assert.equal(collections.length, 5);
const pages = new Set();
for (const [, collection] of collections) {
  const links = collection.matchAll(/<a href="(\/img\/designs\/[^"<>]+\.webp)"[^>]*data-screen[^>]*><span class="proof-mount"><img src="([^"]+)"/g);
  for (const [, original, preview] of links) {
    assert.equal(preview, original.replace(/\.webp$/, '-proof.webp'));
    for (const path of [original, preview]) await access(new URL(path.slice(1), dist));
    assert(!pages.has(original), original);
    pages.add(original);
  }
}
assert.equal(pages.size, 21);
for (const [, id, content] of html.matchAll(/<article class="design-project" id="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)) {
  assert(!content.includes('type="range"'));
  assert(content.includes(`id="area-label-${id}"`));
  assert(content.includes('class="area-toggle"'));
  assert.equal([...content.matchAll(/class="area-map"/g)].length, [...content.matchAll(/class="design-cover"/g)].length);
  const images = [...content.matchAll(/<img class="screen-(?:strip|enlargement)" src="([^"]+)-strip\.webp"([^>]*)>/g)];
  assert.equal(images.length, id === 'rohe' || id === 'first-project' ? 4 : 2);
  for (const image of images) {
    const [, path, attrs] = image;
    const mobile = path.endsWith('/mobile-home');
    assert(attrs.includes(`srcset="${path}-strip.webp ${mobile ? 256 : 896}w, ${path}.webp ${mobile ? 393 : 1728}w"`));
    assert(attrs.includes('sizes="'));
  }
}
console.log('5 collections, 21 unique screens, all full-page previews linked to the matching original.');
