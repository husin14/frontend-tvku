import type { Locale } from "@/app/dictionaries";

/*
 * Teks halaman Program. Nama dan jam tayang program unggulan diambil dari berandaCopy.programList
 * supaya beranda dan halaman ini selalu sama; di sini hanya deskripsi dan tautan tontonnya.
 */

export const youtubeTvku = "https://www.youtube.com/@tvkuch49udinus";
export const tiktokTvku = "https://www.tiktok.com/@tvku_smg";

export interface infoProgram {
  /** Judul program yang sama di API our-programs, agar tidak muncul lagi di Arsip program. */
  namaApi?: string;
  /** Tautan tonton yang dipakai di halaman (diutamakan daripada tautan di API). */
  tautan: string;
  /** Pola nama acara di jadwal API (huruf kapital), untuk menandai program ini di jadwal sepekan. */
  polaJadwal?: RegExp;
  deskripsi: { id: string; en: string };
}

export const infoProgram: Record<string, infoProgram> = {
  "kabar-jawa-tengah": {
    namaApi: "Kabar Jawa Tengah",
    tautan: "https://www.youtube.com/@kabar_jateng_tvku",
    polaJadwal: /^(KJT|KABAR JAWA TENGAH)\b/,
    deskripsi: {
      id: "Berita terbaru dari Semarang dan seluruh Jawa Tengah, tayang siang dan malam.",
      en: "The latest news from Semarang and across Central Java, at midday and in the evening.",
    },
  },
  "healthy-life": {
    tautan: youtubeTvku,
    polaJadwal: /^HEALTHY LIFE\b/,
    deskripsi: {
      id: "Obrolan dan tips hidup sehat untuk keluarga bersama tenaga kesehatan.",
      en: "Conversations and healthy-living tips for families, with health professionals.",
    },
  },
  "kabar-sepekan": {
    namaApi: "Kabar Sepekan",
    tautan: "https://www.youtube.com/@kabar_jateng_tvku",
    polaJadwal: /^KABAR SEPEKAN\b/,
    deskripsi: {
      id: "Rangkuman berita dan informasi penting selama sepekan.",
      en: "A roundup of the week's news and the stories that matter.",
    },
  },
  "t-news": {
    namaApi: "Trilingual News",
    tautan: "https://www.youtube.com/@kabar_jateng_tvku",
    polaJadwal: /^(T ?NEWS|TRILINGUAL)\b/,
    deskripsi: {
      id: "Berita dalam bahasa Inggris, Jepang, dan Jawa, hasil kerja sama dengan Fakultas Ilmu Budaya UDINUS.",
      en: "News in English, Japanese, and Javanese, produced with the UDINUS Faculty of Humanities.",
    },
  },
  "campus-corner": {
    namaApi: "Campus Corner",
    tautan: "https://www.youtube.com/playlist?list=PLK8Il920L9rN9Pin9PPjYi_I1wIDgrh_D",
    polaJadwal: /^CAMPUS CORNER\b/,
    deskripsi: {
      id: "Talkshow tentang prestasi dan kegiatan kampus, langsung dari para pelakunya.",
      en: "A talk show on campus achievements and activities, told by the people behind them.",
    },
  },
  "high-school-forum": {
    namaApi: "High School Forum",
    tautan: "https://www.youtube.com/playlist?list=PLrRSvlwAgZ_8QxeVrt8T7aU6eNuXgenB4",
    polaJadwal: /^HIGH SCHOOL FORUM\b/,
    deskripsi: {
      id: "Talkshow bersama SMA, SMK, dan MA berprestasi di Jawa Tengah, akademik maupun nonakademik.",
      en: "A talk show with high-achieving high schools across Central Java, in and out of the classroom.",
    },
  },
  "ulama-menyapa": {
    namaApi: "Ulama Menyapa",
    tautan: "https://www.youtube.com/playlist?list=PLK8Il920L9rNYP18Iq4YxRTT5HqpIbQIP",
    polaJadwal: /^ULAMA MENYAPA\b/,
    deskripsi: {
      id: "Bersama para ulama, membahas persoalan sehari-hari untuk menguatkan iman dan karakter.",
      en: "Religious scholars discuss everyday questions to strengthen faith and character.",
    },
  },
  "special-talkshow": {
    namaApi: "Special Talkshow",
    tautan: "https://www.youtube.com/playlist?list=PLrRSvlwAgZ__a5qGn-fgkVRQMZLNlkZkp",
    deskripsi: {
      id: "Isu hangat bersama gubernur, bupati, wali kota, dan tokoh publik.",
      en: "Current issues with governors, regents, mayors, and public figures.",
    },
  },
  "live-tiktok": {
    tautan: tiktokTvku,
    deskripsi: {
      id: "Siaran langsung interaktif di akun TikTok TVKU. Ikut ngobrol lewat kolom komentar.",
      en: "Interactive live streams on TVKU's TikTok account. Join in through the comments.",
    },
  },
  "si-warik": {
    tautan: youtubeTvku,
    deskripsi: {
      id: "Serial animasi anak tentang petualangan menjaga hutan dan isinya.",
      en: "An animated children's series about protecting the forest and everything in it.",
    },
  },
};

const id = {
  metaTitle: "Program TVKU",
  metaDescription:
    "Program TVKU Semarang: berita, talkshow, pendidikan, dan hiburan, lengkap dengan jadwal tayang sepekan.",
  beranda: "Beranda",
  judul: "Program TVKU",
  lede: "Berita, talkshow, pendidikan, dan hiburan dari Semarang. Cari acara favoritmu dan lihat kapan tayang.",
  keJadwal: "Lihat jadwal sepekan",
  tontonLangsung: "Tonton siaran langsung",
  unggulanJudul: "Tayang setiap pekan",
  unggulanLede: "Program yang sedang tayang di TVKU kanal 30 UHF dan YouTube.",
  tonton: "Tonton di YouTube",
  tontonTiktok: "Buka TikTok",
  jadwalJudul: "Jadwal sepekan",
  jadwalLede: "Semua jam dalam WIB. Nama berwarna biru ada di daftar program di atas, klik untuk melihatnya.",
  hari: ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"],
  hariPendek: ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"],
  hariIni: "Hari ini",
  pilihHari: "Pilih hari",
  blok: [
    { nama: "Dini hari", dari: 0, sampai: 360 },
    { nama: "Pagi", dari: 360, sampai: 720 },
    { nama: "Siang dan sore", dari: 720, sampai: 1080 },
    { nama: "Malam", dari: 1080, sampai: 1440 },
  ],
  sedangTayang: "Sedang tayang",
  jadwalKosong: "Jadwal untuk hari ini belum tersedia. Coba pilih hari lain atau buka lagi nanti.",
  blokKosong: "Tidak ada acara.",
  arsipJudul: "Arsip program",
  arsipLede: "Program yang pernah tayang di TVKU. Tayangan lengkapnya bisa ditonton ulang di YouTube.",
  bukaPoster: (nama: string) => `Lihat poster ${nama} lebih besar`,
  keProgram: (nama: string) => `${nama}, lihat programnya`,
};

const en: typeof id = {
  metaTitle: "TVKU Programs",
  metaDescription:
    "TVKU Semarang programs: news, talk shows, education, and entertainment, with the full weekly schedule.",
  beranda: "Home",
  judul: "TVKU programs",
  lede: "News, talk shows, education, and entertainment from Semarang. Find a favourite and see when it airs.",
  keJadwal: "See the weekly schedule",
  tontonLangsung: "Watch live",
  unggulanJudul: "On air every week",
  unggulanLede: "Programs now airing on TVKU channel 30 UHF and YouTube.",
  tonton: "Watch on YouTube",
  tontonTiktok: "Open TikTok",
  jadwalJudul: "Weekly schedule",
  jadwalLede: "All times are WIB. Names in blue are featured above; select one to jump to it.",
  hari: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  hariPendek: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  hariIni: "Today",
  pilihHari: "Choose a day",
  blok: [
    { nama: "Overnight", dari: 0, sampai: 360 },
    { nama: "Morning", dari: 360, sampai: 720 },
    { nama: "Afternoon", dari: 720, sampai: 1080 },
    { nama: "Evening", dari: 1080, sampai: 1440 },
  ],
  sedangTayang: "On air now",
  jadwalKosong: "The schedule for this day isn't available yet. Try another day or check back later.",
  blokKosong: "Nothing scheduled.",
  arsipJudul: "Program archive",
  arsipLede: "Programs that have aired on TVKU. Full episodes are available on YouTube.",
  bukaPoster: (nama: string) => `View the ${nama} poster larger`,
  keProgram: (nama: string) => `${nama}, see the program`,
};

export const getProgramCopy = (lang: Locale) => (lang === "en" ? en : id);
