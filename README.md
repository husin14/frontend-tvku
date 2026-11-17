# Frontend TVKU

Situs publik **PT Televisi Kampus Universitas Dian Nuswantoro (TVKU)**, dibangun dengan Next.js (App Router), React, dan TypeScript.

---

## Perombakan beranda (branch `develop-beranda`)

Beranda dirombak total agar TVKU tampil sebagai stasiun televisi yang modern, profesional, dan tetap beridentitas kampus. Pendekatan yang ditonjolkan adalah **co-creation TV**: televisi lokal yang berdampak dan memberdayakan.

### Konsep desain: "Kampus Mengudara"

- **Warna:** biru langit TVKU `#1B91CE`, dongker `#0F2A4A`, biru awan `#F3F6F9`. Merah hanya dipakai untuk status siaran langsung, emas hanya untuk tahun penghargaan.
- **Huruf:** Bricolage Grotesque untuk judul, Plus Jakarta Sans (karya foundry Indonesia) untuk teks, dimuat lewat `next/font`.
- **Motif:** dua cincin garis tipis dari logo TVKU di belakang foto gedung.
- **Tampilan:** responsif dari HP sampai desktop, fokus keyboard terlihat, dan menghormati pengaturan "kurangi gerakan".
- Beranda tidak lagi memakai jQuery atau Slick. Semua gaya beranda ada di CSS module sendiri, jadi tidak bentrok dengan tema Canvas yang masih dipakai halaman lain.

### Susunan beranda (dari atas ke bawah)

| Section | Isi |
|---|---|
| Sambutan | "Selamat datang di PT Televisi Kampus Universitas Dian Nuswantoro", foto gedung TVKU, dan kartu fakta (Kanal 30 UHF, 24 jam, terverifikasi Dewan Pers, sejak 2003). |
| Highlight | Slider banner dari admin (`slider-list`): ganti otomatis tiap 6 detik, garis progres, tombol jeda, dan bisa diperbesar. |
| Siaran hari ini | Player live streaming dan jadwal hari ini, termasuk acara yang sedang tayang (dihitung dalam WIB) dan jadwal lengkap. |
| Berita terkini | 6 berita terbaru dari API. Setiap berita membuka **jateng.news/show/{slug}**. |
| Program TVKU | Poster program terbaru beserta nama dan jam tayang (file lokal di `public/images/program/`). |
| Penghargaan | Daftar penghargaan KPID, BNN, MarkPlus, dan lainnya, serta poster peraih penghargaan 2025. |
| Tentang TVKU | Profil, motto "Menumbuhkan Ilmu", visi, dan misi. |
| Kantor dan studio | 8 foto fasilitas: lobi, selasar, ruang transit, studio, MCR, ruang dubbing, ruang kerja, ruang rapat. |
| Beriklan dan bekerja sama | Tautan ke tim sales, digital marketing, dan kontak; jangkauan siaran; pemirsa digital; layanan; dan logo mitra yang pernah bekerja sama. |

Semua gambar di beranda (gedung, highlight, poster, foto kantor) **bisa diklik untuk dilihat lebih besar**. Gambar berita tetap membuka artikelnya.

### Footer dan navigasi

- Footer baru: logo, menu Jelajahi dan Layanan, kontak terbaru (telepon kantor, WhatsApp Bertha dan Andita, email), dan ikon YouTube, Instagram, TikTok resmi. Tautan sosial mengikuti API `social-media-links` bila sudah diisi admin.
- Menu **Berita** di navbar dan footer kini mengarah ke **jateng.news**.

### Chatbot "Tanya Dira"

- Widget chat baru dengan avatar Dira, menggantikan embed lama dari `chatwidgetiframe.tvku.tv`.
- Ditenagai **Google Gemini Flash-Lite** lewat endpoint server `/api/dira`. Kunci API hanya dibaca di server dan tidak pernah dikirim ke browser.
- Dira menjawab dari pengetahuan tetap tentang TVKU, ditambah **jadwal hari ini** dan **berita terbaru** yang diambil langsung dari API setiap ada pertanyaan.
- Aturan: menjawab singkat, tidak mengarang jadwal atau harga, tidak menyebut harga iklan (diarahkan ke tim sales), dan hanya membahas topik seputar TVKU.
- Pengaman: batas 20 pertanyaan per 10 menit per pengunjung, dan panjang pesan maksimal 800 karakter.

### Berita dipindah ke Jateng News

- Portal berita internal (`/berita`) beserta komponennya **dihapus** dari project ini.
- Link lama dialihkan permanen (308) agar tetap berfungsi:
  - `/berita/show/{slug}` → `https://jateng.news/show/{slug}`
  - `/berita` dan halaman berita lain → `https://jateng.news/`

### Perbaikan teknis

- Alamat live stream diperbaiki ke `https://tvku.tv/hlsstream/live.m3u8` (alamat lama 404). `hls.js` baru dimuat saat tombol putar ditekan.
- Jam "sedang tayang" dihitung dalam zona **WIB**, jadi tetap benar walaupun server berjalan dalam UTC. Data jam dari API yang tidak rapi (misalnya `07:O0` atau `21.00`) tetap terbaca.
- Data API dicache 60 detik di server. Kalau API menolak (misalnya 429), data terakhir yang berhasil tetap ditampilkan.
- Beranda dibuat ulang paling lama tiap 60 detik (`revalidate = 60`), sehingga berita dan jadwal di build produksi selalu terbaru.

---

## Mengubah konten tanpa menyentuh tampilan

| Yang ingin diubah | File |
|---|---|
| Teks beranda, daftar program dan jam tayang, penghargaan, mitra, fakta | `src/app/components/beranda/berandaCopy.ts` |
| Poster program | `public/images/program/` (lalu daftarkan di `berandaCopy.ts`) |
| Foto kantor dan studio | `public/images/kantor/` |
| Logo mitra | `public/images/kerjasamaygterjalin/` |
| Pengetahuan Dira tentang TVKU | `src/app/utils/dira/pengetahuanTvku.ts` |
| Aturan cara Dira menjawab | `src/app/utils/dira/instruksiDira.ts` |
| Alamat portal berita | env `NEXT_PUBLIC_JATENGNEWS_URL` |
| Alamat live stream | `src/app/utils/liveStream.ts` |

Banner highlight, berita, jadwal acara, profil singkat, dan layanan tetap diatur lewat admin (API).

---

## Variabel lingkungan

Salin `.env.example` menjadi `.env`, lalu isi:

| Variabel | Keterangan |
|---|---|
| `NEXT_PUBLIC_BASE_URL` | API TVKU. Produksi: `https://api.tvku.tv`. API dev (`apidev`) datanya tidak selalu terbaru. |
| `NEXT_PUBLIC_DMAD_URL` | Situs Digital Marketing TVKU |
| `NEXT_PUBLIC_MARKETING_URL` | Situs Sales TVKU |
| `NEXT_PUBLIC_JATENGNEWS_URL` | Portal berita (default `https://jateng.news`) |
| `GEMINI_API_KEY` | Kunci Gemini dari Google AI Studio untuk Tanya Dira. **Jangan** diberi awalan `NEXT_PUBLIC_` dan **jangan** di-commit. |
| `GEMINI_MODEL` | Model Gemini, saat ini `gemini-3.5-flash-lite` |

Cara mengambil kunci Gemini: buka https://aistudio.google.com, pilih **Get API key**, lalu **Create key**, salin kuncinya ke `GEMINI_API_KEY` di `.env`. Tanpa kunci, Dira menampilkan pesan "belum diaktifkan" dan situs tetap berjalan normal.

---

## Menjalankan di lokal

```bash
npm install
npm run dev -- -p 3000
```

Agar bisa dibuka dari perangkat lain di jaringan yang sama:

```bash
npm run dev -- -H 192.168.2.139 -p 3000
```

## Docker (single)

Linux:

```bash
{ docker rm -f frontend-tvku-public-1 >/dev/null 2>&1 || true; } && { docker build -t frontend-tvku-public:1 -f DockerfileSingle .; } && { docker run -d --add-host=host.docker.internal:host-gateway --env-file .env --name frontend-tvku-public-1 --restart unless-stopped -p 3012:8080 frontend-tvku-public:1; }
```

Windows (cmd):

```bat
(docker rm -f frontend-tvku-public-1 >NUL 2>&1 || ver >NUL) && (docker build -t frontend-tvku-public:1 -f DockerfileSingle .) && (docker run -d --add-host=host.docker.internal:host-gateway --env-file .env --name frontend-tvku-public-1 --restart unless-stopped -p 3012:8080 frontend-tvku-public:1)
```

Pastikan `.env` yang dipakai Docker sudah berisi `GEMINI_API_KEY` dan `GEMINI_MODEL` agar Tanya Dira aktif.

---

## Catatan lama

Deploy Docker versi lama (sementara abaikan):

```bash
docker build -t frontend-tvku:1 .
docker build -f Dockerfile2 -t frontend-tvku:1 .
docker run -d --env-file .env --name frontend-tvku-1 --restart unless-stopped -p 3123:8080 frontend-tvku:1
```

Merapikan commit:

```bash
git stash -u
git rebase -i HEAD~<jumlah>
git stash pop
```
