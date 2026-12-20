// After npm run build: node scripts/check-videos.mjs (requires ffprobe).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { access, readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const dist = new URL('../dist/', import.meta.url);
const home = await readFile(new URL('index.html', dist), 'utf8');
const archive = await readFile(new URL('video/index.html', dist), 'utf8');
const films = [...home.matchAll(/data-film="([\w-]+)"/g)].map(match => match[1]);
assert.equal(films.length, 14);
assert(films.includes('its-creafest'));
assert.equal(new Set(films).size, films.length);
const files = await readdir(new URL('video/', dist));
assert.deepEqual(files.filter(file => file.endsWith('.mp4')).sort(), [...films, 'showreel'].map(id => `${id}.mp4`).sort());
for (const id of [...films, 'showreel']) {
  const path = `video/${id}`;
  assert(archive.includes(`src="/${path}.mp4" poster="/${path}.webp" muted controls`), id);
  await access(new URL(`${path}.webp`, dist));
  const file = fileURLToPath(new URL(`${path}.mp4`, dist));
  const { streams } = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', file]));
  assert.equal(streams.length, 1, id);
  const [stream] = streams;
  assert.equal(stream.codec_name, 'h264');
  assert(Math.abs(Number(stream.duration) - (id === 'showreel' ? 20 : id === 'hold-video' ? 5.94 : 8)) < .1, id);
  if (id !== 'showreel') {
    const choice = home.match(new RegExp(`data-film="${id}"[^>]*>`))[0];
    assert.equal(choice.includes('data-tall'), stream.height > stream.width, id);
    assert(archive.includes(`id="v-${id}"`), id);
  }
}
for (const [, id] of home.matchAll(/(?:src|data-intro-film)="\/video\/([\w-]+)\.mp4"/g)) assert(films.includes(id), id);
console.log(`${films.length} distinct previews, matching posters and orientations, silent H.264, 20-second reel.`);
