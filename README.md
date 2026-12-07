# Voice Studio — Platform Voice Over AI Bahasa Indonesia (Versi Gratis / BYOK)

Platform web **Text-to-Speech (TTS)** berbasis **Gemini TTS** untuk kebutuhan produksi konten broadcast/TV (narasi berita, dokumenter, iklan layanan masyarakat, dan talkshow).

## Arsitektur
- **100% Frontend Statis**: React + TypeScript + Vite + Tailwind CSS.
- **Tanpa Server & Tanpa Biaya**: Tidak ada backend, tidak ada database eksternal, tidak ada login, dan tidak ada layanan berbayar.
- **Mode BYOK (Bring Your Own Key)**: Browser memanggil langsung `generativelanguage.googleapis.com` menggunakan API Key Gemini gratis milik pengguna yang disimpan **hanya di `localStorage` browser**.
- **Model TTS**:
  - `gemini-3.8-flash-lite-tts` (Default — cepat & hemat kuota Free Tier)
  - `gemini-3.8-flash-tts` (Opsi kualitas ekspresi studio di halaman Pengaturan)

## Fitur Utama
1. **Studio Narasi**: Editor naskah lengkap dengan penghitung karakter/kata, estimasi durasi, auto-save draft, contoh naskah broadcast (±500 karakter hingga ±3.000 karakter), 7 Mode Narasi, 8 Kontrol Emosi, pilihan Bahasa Indonesia/Inggris, kecepatan bicara, jeda antar segmen, dan **Kamus Pelafalan Custom** (`UDINUS` → `Udinus`, `TVKU` → `Te Ve Ka U`, dll.).
2. **Smart Chunking**: Otomatis memecah naskah panjang per kalimat/paragraf (±480–500 karakter per segmen) dengan perlindungan singkatan Bahasa Indonesia (`Dr.`, `Jl.`, `Rp.`, dll.), lalu menggabungkan audio dengan micro-fade tanpa bunyi klik atau jeda aneh.
3. **16 Karakter Voice Library**: 8 karakter wanita & 8 karakter pria berbasis prebuilt voice Gemini (`Kore`, `Orus`, `Despina`, `Charon`, `Leda`, `Puck`, `Aoede`, `Algenib`, `Erinome`, `Rasalgethi`, `Sulafat`, `Fenrir`, `Vindemiatrix`, `Iapetus`, `Zephyr`, `Algieba`) lengkap dengan tombol **Preview**.
4. **Waveform Audio Player & Ekspor**: Visualisasi gelombang suara interaktif, kontrol kecepatan putar (`0.75x`–`1.5x`), unduh **MP3 256 kbps (48 kHz standar broadcast)** maupun **WAV 24 kHz lossless** dengan nama file otomatis `narasi-<karakter>-<tanggal-jam>.mp3`.
5. **Proyek Saya & Riwayat Audio**: Tersimpan permanen di `IndexedDB` browser dan tetap bisa diputar/diunduh/diedit ulang setelah halaman di-refresh.

## Cara Menjalankan Lokal

```bash
npm install
npm run dev
```

Lalu buka alamat lokal yang ditampilkan Vite (biasanya `http://localhost:5173`), masuk ke menu **Pengaturan**, dan masukkan API Key Gemini gratis dari [Google AI Studio](https://aistudio.google.com/apikey).
