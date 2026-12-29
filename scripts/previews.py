"""Rebuild lightweight portfolio previews from the full public assets (Pillow, FFmpeg)."""
from pathlib import Path
from math import gcd
from subprocess import run
import sys
from PIL import Image

public = Path(__file__).resolve().parents[1] / 'public'
out = public / 'preview'
out.mkdir(exist_ok=True)


def thumb(source, name, size, quality=80):
    with Image.open(source) as image:
        image.thumbnail(size, Image.Resampling.LANCZOS)
        image.save(out / (name + '.webp'), quality=quality, method=5)


for source in sorted((public / 'video').glob('*.mp4')):
    if '--images-only' in sys.argv:
        break
    name = source.stem
    if name == 'showreel':
        continue
    if source.with_suffix('.webp').exists():
        thumb(source.with_suffix('.webp'), name, (512, 640), 78)
    width = 896 if name in ('iamta', 'dcut', 'calistung') else 640
    run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', source, '-an', '-map_metadata', '-1',
         '-vf', f"scale='min(iw,{width})':'min(ih,720)':force_original_aspect_ratio=decrease:force_divisible_by=2,setsar=1",
         '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-maxrate', '640k', '-bufsize', '960k',
         '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out / source.name], check=True)

images = public / 'img'
thumb(images / 'graphics/smekten-panorama.webp', 'panorama', (1080, 480), 83)
for source in (images / 'graphics').glob('*-small.webp'):
    name = source.stem.removesuffix('-small')
    if name not in ('black-broadcast', 'smekten-16'):
        # Keep exact ratios so the staggered columns stay aligned after decoding.
        with Image.open(source) as image:
            step = gcd(*image.size)
            w, h = image.width // step, image.height // step
        scale = max(1, min(320 // w, 420 // h))
        thumb(source, name, (w * scale, h * scale))
for source in (images / 'designs').glob('*/*-strip.webp'):
    if source.name.startswith('mobile'):
        continue
    thumb(source, source.parent.name + '-' + source.stem, (528, 4000), 82)
for source in (images / 'designs').glob('*/*-cover.webp'):
    if source.stem in ('desktop-home-cover', 'primary-cover'):
        thumb(source, source.parent.name, (480, 480))
        proof = source.with_name(source.name.replace('-cover', '-proof'))
        thumb(proof, source.parent.name + '-index', (256, 1600))
for name in ('iamta-front', 'iamta-anatomy', 'iamta-fan', 'dcut-edit', 'dcut-color', 'dcut-export', 'apbp'):
    thumb(images / (name + '.webp'), name, (560, 350))
