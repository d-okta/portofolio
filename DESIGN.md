# DESIGN.md

Arah dari pemilik: terinspirasi gerak Lusion / Oryzo, tema terang, aksen cobalt elektrik (dipilih pemilik), multidisiplin setara.

Design Read: portofolio kreatif-developer untuk klien freelance dan perekrut, bahasa visual teknis-editorial terang, susunan karya yang berkembang menjadi pengenalan tiga bidang.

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
- Pemilik mengizinkan bentuk selain roda setelah meninjau LAIN Agency dan BOSS MGMT. Ketelitian label LAIN dan kesinambungan media BOSS menjadi referensi, menggunakan stack yang sudah ada.
- Hero, manifesto, dan empat bidang berada dalam satu rangkaian: empat lembar karya bertumpu di satu titik dengan sudut berbeda agar labelnya terbaca. Tumpukan merapat di bawah manifesto, lalu tiap karya membesar saat bidangnya diperkenalkan.
- Jeda baca setiap bidang memberi ruang untuk deskripsi dan tautan. Nomor, caption proyek nyata, dan garis progres memperjelas posisi baca.
- Media memakai contain agar screenshot utuh. Panel solid menghindari bayangan teks bidang sebelumnya.
- Mobile, layar pendek, reduced motion, dan tanpa JavaScript memakai alur vertikal biasa. Fokus keyboard pada bidang membawa panelnya ke posisi baca.
- Pemilik memilih menu editorial: nama di kiri, bahasa dan Menu di kanan. Panel satu layar memakai tautan tipografi besar untuk memilih bidang; indeks menghubungkannya dengan nomor bidang. Tema terang tetap konsisten, tanpa pil atau subjudul brand. Escape menutup panel dan fokus keyboard dibatasi pada navigasi yang terbuka.
- Tautan Karya dan Kontak memakai scroll 1,4 sampai 4,8 detik sesuai jarak, dengan akselerasi dan perlambatan simetris. Petunjuk bergulir dihapus sesuai permintaan pemilik.
- Bagian 04–07 meneruskan indeks editorial dari bidang: galeri horizontal dengan screenshot utuh, daftar alat dengan bukti proyek yang dapat dibuka, linimasa dengan judul tetap saat membaca, lalu potret dan profil. Mobile dan layar pendek memakai alur vertikal.
- Marquee nama proyek dihapus karena mengulang galeri tanpa menambah informasi. Detail alat berasal dari data stack proyek; alat tanpa hubungan proyek yang tercatat tampil sebagai teks, tanpa klaim penggunaan buatan.
- Galeri membawa kartu yang mendapat fokus keyboard ke layar. Alat memakai details native sehingga tetap berfungsi tanpa JavaScript. Motion linimasa menandai urutan baca, sementara potret terbuka sebagai penutup profil.
