import type { Locale } from "@/app/dictionaries";

const id = {
  metaTitle: "Seputar UDINUS",
  metaDescription:
    "Kabar, talkshow, wisuda, dan siaran acara Universitas Dian Nuswantoro yang diliput TVKU.",
  beranda: "Beranda",
  judul: "Seputar UDINUS",
  lede: "Kabar kampus, talkshow, wisuda, dan siaran acara Universitas Dian Nuswantoro, diliput TVKU.",
  kosong: "Video belum tersedia. Coba buka lagi nanti.",
  lihatSemua: "Lihat semua",
  lihatSemuaKategori: (nama: string) => `Lihat semua ${nama}`,
  kategoriLede: (total: number) => `${total.toLocaleString("id-ID")} video, terbaru di atas.`,
  halaman: (n: number) => `Halaman ${n}`,
  halamanSebelumnya: "Halaman sebelumnya",
  halamanBerikutnya: "Halaman berikutnya",
  nomorHalaman: "Nomor halaman",
  tontonYoutube: "Tonton di YouTube",
  videoLain: (nama: string) => `Video lain di ${nama}`,
  tidakDitemukan: "Video ini tidak ditemukan atau sudah dihapus.",
  kembali: "Kembali ke Seputar UDINUS",
  tanpaVideo: "Video untuk tayangan ini belum tersedia.",
};

const en: typeof id = {
  metaTitle: "Around UDINUS",
  metaDescription: "News, talk shows, graduations, and live events from Dian Nuswantoro University, covered by TVKU.",
  beranda: "Home",
  judul: "Around UDINUS",
  lede: "Campus news, talk shows, graduations, and live events from Dian Nuswantoro University, covered by TVKU.",
  kosong: "No videos yet. Check back later.",
  lihatSemua: "See all",
  lihatSemuaKategori: (nama: string) => `See all ${nama}`,
  kategoriLede: (total: number) => `${total.toLocaleString("en-GB")} videos, newest first.`,
  halaman: (n: number) => `Page ${n}`,
  halamanSebelumnya: "Previous page",
  halamanBerikutnya: "Next page",
  nomorHalaman: "Pages",
  tontonYoutube: "Watch on YouTube",
  videoLain: (nama: string) => `More from ${nama}`,
  tidakDitemukan: "This video wasn't found or has been removed.",
  kembali: "Back to Around UDINUS",
  tanpaVideo: "The video for this item isn't available yet.",
};

export const getSeputarCopy = (lang: Locale) => (lang === "en" ? en : id);
