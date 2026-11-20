import type { Locale } from "@/app/dictionaries";

const id = {
  metaTitle: "Siaran langsung",
  metaDescription: "Tonton siaran langsung TVKU Semarang, lengkap dengan acara yang sedang tayang dan jadwal hari ini.",
  beranda: "Beranda",
  judul: "Siaran langsung TVKU",
  lede: "Tayang 24 jam dari Semarang. Tekan putar untuk mulai menonton.",
  lampuMati: "Belum diputar",
  lampuNyala: "Mengudara",
  sedangTayang: "Sedang tayang",
  tidakAdaData: "Info acara belum tersedia, tetapi siaran tetap bisa ditonton.",
  berikutnya: "Berikutnya",
  jadwalSepekan: "Lihat jadwal sepekan",
  caraLainJudul: "Cara lain menonton",
  caraLain: [
    {
      ikon: "tv",
      judul: "Televisi digital, kanal 30 UHF",
      teks: "Untuk Semarang dan sekitarnya. Pakai TV digital atau set top box, lalu cari saluran otomatis.",
      tautan: null,
      label: null,
    },
    {
      ikon: "youtube",
      judul: "YouTube TVKU",
      teks: "Tayangan ulang program dan siaran langsung acara tertentu.",
      tautan: "https://www.youtube.com/@tvkuch49udinus",
      label: "Buka YouTube",
    },
    {
      ikon: "tiktok",
      judul: "TikTok @tvku_smg",
      teks: "Live interaktif Selasa sampai Kamis pukul 16.00 WIB.",
      tautan: "https://www.tiktok.com/@tvku_smg",
      label: "Buka TikTok",
    },
  ],
};

const en: typeof id = {
  metaTitle: "Live broadcast",
  metaDescription: "Watch TVKU Semarang live, with what's on now and today's schedule.",
  beranda: "Home",
  judul: "TVKU live",
  lede: "On air 24 hours from Semarang. Press play to start watching.",
  lampuMati: "Not playing",
  lampuNyala: "On air",
  sedangTayang: "On air now",
  tidakAdaData: "Program info isn't available yet, but the broadcast still plays.",
  berikutnya: "Up next",
  jadwalSepekan: "See the weekly schedule",
  caraLainJudul: "Other ways to watch",
  caraLain: [
    {
      ikon: "tv",
      judul: "Digital TV, channel 30 UHF",
      teks: "For Semarang and nearby areas. Use a digital TV or set-top box and run an automatic channel scan.",
      tautan: null,
      label: null,
    },
    {
      ikon: "youtube",
      judul: "TVKU on YouTube",
      teks: "Program replays and live streams of selected shows.",
      tautan: "https://www.youtube.com/@tvkuch49udinus",
      label: "Open YouTube",
    },
    {
      ikon: "tiktok",
      judul: "TikTok @tvku_smg",
      teks: "Interactive live streams, Tuesday to Thursday at 16.00 WIB.",
      tautan: "https://www.tiktok.com/@tvku_smg",
      label: "Open TikTok",
    },
  ],
};

export const getLiveCopy = (lang: Locale) => (lang === "en" ? en : id);
