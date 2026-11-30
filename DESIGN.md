# DESIGN.md

Arah dari pemilik: terinspirasi gerak Lusion / Oryzo, tema terang, aksen cobalt elektrik (dipilih pemilik), multidisiplin setara.

Design Read: portofolio kreatif-developer untuk klien freelance dan perekrut, bahasa visual teknis-editorial terang, roda thumbnail karya nyata di hero.

Dial taste-skill: DESIGN_VARIANCE 7 / MOTION_INTENSITY 7 / VISUAL_DENSITY 4
Dial antislop: ENERGY 3 / RHYTHM 3 / MOTION 3

## Palet

| Token | Nilai | Pakai |
|---|---|---|
| `--bg` | `#F2F2EE` | Latar |
| `--ink` | `#0E0E0E` | Teks, garis tebal |
| `--muted` | `#5A5A56` | Teks sekunder |
| `--line` | `rgba(14,14,14,.12)` | Pemisah |
| `--accent` | `#2F4BFF` | CTA, link aktif, tirai, tint 3D |
| `--on-accent` | `#FFFFFF` | Teks di atas cobalt |

Satu aksen. Mesh lembut dipilih pemilik sebagai latar. Satu tema terang.

## Tipografi

- General Sans (400/500/600): grotesk dengan karakter sedikit geometris, tegas di ukuran besar tanpa terasa korporat. Dipakai untuk judul dan teks.
- Label kecil (nomor bagian, tahun, stack): General Sans 500, ukuran kecil, `font-variant-numeric: tabular-nums`. Tanpa monospace, tanpa tracking lebar.
- Judul besar `clamp(3rem, 9vw, 9rem)`, `letter-spacing: -0.04em`, `line-height: 0.92`.

## Bentuk

- Radius 0 untuk semua blok, kartu, gambar. Tombol radius 999px (satu-satunya pengecualian, aturan tertulis: elemen interaktif bulat, konten persegi).
- Tanpa bayangan. Pemisahan lewat garis 1px dan ruang.

## Motif identitas

Nomor bagian besar (`01`, `02`, `03`) untuk tiap bidang dan tirai cobalt yang membawa nama halaman tujuan.

## Alasan (R-31)

- Cobalt: dipilih pemilik; menandai aksi di latar terang.
- Latar `#F2F2EE` netral dingin-hangat: menyatu dengan latar foto studio abu-abu.
- Radius 0: kesan lembar karya, mengikuti bentuk screenshot dan frame video.
- Tanpa kartu berbayang: karya ditampilkan sebagai gambar + teks, bukan kotak melayang.
- Hero: pemilik memilih roda berputar untuk menampilkan enam karya. Thumbnail tetap tegak, berhenti saat hover/fokus, dan statis pada reduced motion. Kontrol jeda dihapus atas permintaan pemilik. Gerak memperlihatkan koleksi di hero tanpa mengikuti scroll halaman.
- Roda diperbesar dengan pusat melewati tepi kanan hero, hanya sebagian lingkaran terlihat. Fokus keyboard membawa karya ke sisi yang terlihat.
- Lembar karya berukuran besar dengan kategori, nomor urut, dan judul; kemiringan kecil memperjelas susunan radial. Dua garis lintasan menunjukkan arah putaran ketika pusat roda berada di luar layar. Hover meluruskan lembar untuk membaca karya.
- Roda tidak dipotong pada batas vertikal hero; ruang sebelum manifesto menampung jangkauan kartu. Pemotongan hanya terjadi di tepi horizontal layar.
