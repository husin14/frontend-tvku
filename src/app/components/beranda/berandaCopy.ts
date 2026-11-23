import type { Locale } from "@/app/dictionaries";

export interface ruangKantor {
  file: string;
  nama: string;
}

export interface penghargaan {
  judul: string;
  tahun: string[];
}

export interface mitraLogo {
  file: string;
  nama: string;
}

export interface posterProgram {
  file: string;
  nama: string;
  jadwal: string;
}

/*
 * Sumber materi: Company Profile TVKU 2025 dan "Paparan Kelembagaan TVKU" (KPID 2026).
 * Angka media sosial, kanal, dan penghargaan perlu diperbarui di sini bila berubah.
 */
const id = {
  // Hero
  sapa: "Selamat datang di",
  namaPerusahaan: "PT Televisi Kampus Universitas Dian Nuswantoro",
  heroLede:
    "Televisi kampus digital pertama di Indonesia. Sebagai co-creation TV, kami membuka layar bagi kampus, sekolah, komunitas, dan mitra untuk berkarya bersama.",
  tontonLive: "Tonton siaran langsung",
  lihatProgram: "Lihat program",
  chipTayang: "Sedang tayang",
  fakta: [
    { nilai: "Kanal 30 UHF", label: "Siaran TV digital" },
    { nilai: "24 jam", label: "Menemani pemirsa setiap hari" },
    { nilai: "Dewan Pers", label: "Terverifikasi sebagai media" },
    { nilai: "Sejak 2003", label: "Telah mengudara" },
  ],
  gedungAlt: "Gedung E Universitas Dian Nuswantoro, kantor dan studio TVKU di Semarang",

  // Siaran hari ini
  siaranTitle: "Siaran hari ini",
  siaranLede: "Tonton TVKU langsung dari sini, atau cek acara yang tayang hari ini.",
  sedangTayang: "Sedang tayang",
  langsung: "Langsung",
  sisaMenit: (n: number) => `Selesai dalam ${n} menit`,
  jadwalHariIni: "Jadwal hari ini",
  jadwalKosong: "Jadwal untuk hari ini belum tersedia.",
  jadwalLengkap: (n: number) => `Tampilkan jadwal lengkap (${n} acara)`,
  jadwalRingkas: "Tampilkan lebih sedikit",
  putar: "Putar siaran langsung",
  playerGagal: "Siaran belum bisa diputar di sini.",
  bukaLive: "Buka halaman live streaming",
  tontonYoutube: "Tonton lewat YouTube TVKU",
  playerNote: "Siaran langsung TVKU dari Semarang.",

  // Berita, sorotan, program
  berita: "Berita terkini",
  semuaBerita: "Semua berita",
  dilihat: (n: number) => `${n} kali dibaca`,
  sorotan: "Sorotan TVKU",
  bannerAlt: (n: number) => `Highlight TVKU ${n}`,
  program: "Program TVKU",
  programLede: "Acara pendidikan, talkshow, berita, dan hiburan yang tayang di TVKU.",
  semuaProgram: "Semua program",
  posterAlt: (n: number) => `Poster program TVKU ${n}`,
  geserKiri: "Sebelumnya",
  geserKanan: "Berikutnya",
  programList: [
    { file: "kabar-jawa-tengah", nama: "Kabar Jawa Tengah", jadwal: "Senin–Jumat, 12.00 dan 19.00 WIB" },
    { file: "healthy-life", nama: "Healthy Life", jadwal: "Rabu, 10.00 WIB" },
    { file: "kabar-sepekan", nama: "Kabar Sepekan", jadwal: "Sabtu, 19.00 WIB" },
    { file: "t-news", nama: "T-News, berita tiga bahasa", jadwal: "Minggu, 19.00 WIB" },
    { file: "campus-corner", nama: "Campus Corner", jadwal: "Kamis, 13.00 WIB" },
    { file: "high-school-forum", nama: "High School Forum", jadwal: "Jumat, 09.00 WIB" },
    { file: "ulama-menyapa", nama: "Ulama Menyapa", jadwal: "Senin, 16.00 WIB" },
    { file: "special-talkshow", nama: "Special Talkshow", jadwal: "Bersama para tokoh" },
    { file: "live-tiktok", nama: "Live TikTok", jadwal: "Selasa–Kamis, 16.00 WIB" },
    { file: "si-warik", nama: "Si Warik: Penjaga Hutan Ajaib", jadwal: "Animasi" },
  ] as posterProgram[],
  posterPenghargaanAlt: "Poster peraih Anugerah KPID Jawa Tengah 2025",
  highlight: {
    label: "Highlight TVKU",
    urutan: (n: number, total: number) => `${n} / ${total}`,
    keSlide: (n: number) => `Tampilkan highlight ${n}`,
    sebelumnya: "Highlight sebelumnya",
    berikutnya: "Highlight berikutnya",
    jeda: "Jeda pergantian highlight",
    putar: "Putar pergantian highlight",
  },
  pratinjau: {
    buka: (nama: string) => `Lihat ${nama} lebih besar`,
    tutup: "Tutup pratinjau",
    sebelumnya: "Gambar sebelumnya",
    berikutnya: "Gambar berikutnya",
    bukaTautan: "Buka tautan",
    urutan: (n: number, total: number) => `${n} dari ${total}`,
  },

  // Penghargaan
  penghargaanTitle: "Penghargaan",
  penghargaanLede:
    "Pengakuan untuk siaran, program, dan insan TVKU. TVKU telah menjalani stratifikasi lembaga penyiaran dan terverifikasi sebagai media oleh Dewan Pers.",
  penghargaan: [
    {
      judul: "Lembaga Penyiaran Televisi Lokal Terbaik Jawa Tengah",
      tahun: ["2016", "2018", "2019", "2022", "2023", "2024", "2025"],
    },
    { judul: "Konvergensi Media Televisi Terbaik", tahun: ["2024", "2025"] },
    { judul: "Program Anak Televisi Terbaik", tahun: ["2025"] },
    { judul: "Presenter Wanita Terbaik", tahun: ["2019", "2025"] },
    {
      judul: "Penghargaan P4GN dari BNN RI, televisi yang aktif mengedukasi bahaya narkoba",
      tahun: ["2024"],
    },
    { judul: "MarkPlus Industry Marketing Champion, sektor media", tahun: ["2023"] },
    { judul: "Lifetime Achievement untuk Prof. Ir. Edi Noersasongko, M.Kom", tahun: ["2021"] },
    { judul: "Iklan Layanan Masyarakat Terbaik Jawa Tengah", tahun: ["2019", "2020"] },
  ] as penghargaan[],

  // Tentang
  tentang: "Tentang TVKU",
  mottoLabel: "Motto",
  motto: "Menumbuhkan Ilmu",
  visiLabel: "Visi",
  visi: "Menyegarkan bangsa melalui media audio visual.",
  misiLabel: "Misi",
  misi: "Memberikan edukasi melalui media televisi dengan materi teoritis maupun praktis aplikatif kepada masyarakat Semarang, Jawa Tengah, dan masyarakat pada umumnya.",

  // Kantor
  kantorTitle: "Kantor dan studio TVKU",
  kantorLede:
    "Tempat program TVKU disiapkan, diproduksi, dan disiarkan di kampus Universitas Dian Nuswantoro, Semarang.",
  ruang: [
    { file: "lobi", nama: "Lobi" },
    { file: "selasar", nama: "Selasar" },
    { file: "ruang-transit", nama: "Ruang transit" },
    { file: "studio", nama: "Studio" },
    { file: "mcr", nama: "Master control room" },
    { file: "ruang-dubbing", nama: "Ruang dubbing" },
    { file: "ruang-kerja", nama: "Ruang kerja" },
    { file: "ruang-rapat", nama: "Ruang rapat" },
  ] as ruangKantor[],

  // Beriklan
  iklan: "Beriklan dan bekerja sama",
  iklanLede:
    "Jangkau pemirsa Semarang dan Jawa Tengah lewat siaran televisi, YouTube, TikTok, dan media sosial TVKU.",
  salesTitle: "Iklan dan kerja sama program",
  salesDesc: "Hubungi tim sales TVKU untuk penawaran siaran, talkshow, liputan, dan event.",
  dmadTitle: "Pemasaran digital",
  dmadDesc: "Kampanye media sosial dan konten digital bersama tim Digital Marketing.",
  kontakTitle: "Kontak TVKU",
  kontakDesc: "Alamat, telepon, dan email untuk pertanyaan lain.",
  jangkauanTitle: "Jangkauan siaran",
  jangkauanDesc:
    "Siaran TV digital TVKU di kanal 30 UHF menjangkau Semarang dan sejumlah kabupaten/kota di Jawa Tengah, dan bisa ditonton dari mana saja lewat live streaming.",
  digitalTitle: "Pemirsa digital",
  digital: [
    { nilai: "42,5 rb", label: "pelanggan YouTube" },
    { nilai: "11,3 jt", label: "penayangan YouTube" },
    { nilai: "34,7 rb", label: "pengikut TikTok" },
    { nilai: "18,8 rb", label: "pengikut Instagram" },
  ],
  mitraTitle: "Kerja sama yang terjalin dengan TVKU",
  mitraLede: "Lembaga, komunitas, dan mitra yang telah bekerja sama dengan TVKU.",
  mitraList: [
    { file: "bjateng", nama: "Bank Jateng" },
    { file: "bnn", nama: "BNN" },
    { file: "esport", nama: "PBESI" },
    { file: "halal", nama: "Majelis Ulama Indonesia" },
    { file: "kominfo", nama: "Kominfo" },
    { file: "kemenkumham", nama: "Kemenkumham" },
    { file: "komnasanak", nama: "Komnas Anak" },
    { file: "komnasham", nama: "Komnas HAM" },
    { file: "majt", nama: "MAJT" },
    { file: "perhimpunandokter", nama: "Perhimpunan Dokter" },
    { file: "uin", nama: "UIN Walisongo" },
    { file: "ypkpi_mrb", nama: "YPKPI MRB" },
  ] as mitraLogo[],
  layanan: "Layanan TVKU",
  mitra: "Mitra TVKU",
};

type berandaCopy = typeof id;

const en: berandaCopy = {
  sapa: "Welcome to",
  namaPerusahaan: "PT Televisi Kampus Universitas Dian Nuswantoro",
  heroLede:
    "Indonesia's first digital campus television. As a co-creation TV, we open our screen to campuses, schools, communities, and partners who want to create with us.",
  tontonLive: "Watch live",
  lihatProgram: "See programs",
  chipTayang: "On air now",
  fakta: [
    { nilai: "Channel 30 UHF", label: "Digital TV broadcast" },
    { nilai: "24 hours", label: "With our viewers every day" },
    { nilai: "Press Council", label: "Verified as a media outlet" },
    { nilai: "Since 2003", label: "On air" },
  ],
  gedungAlt: "Building E of Universitas Dian Nuswantoro, home of the TVKU offices and studio in Semarang",

  siaranTitle: "On air today",
  siaranLede: "Watch TVKU live here, or check what's on today.",
  sedangTayang: "On air now",
  langsung: "Live",
  sisaMenit: (n: number) => `Ends in ${n} min`,
  jadwalHariIni: "Today's schedule",
  jadwalKosong: "Today's schedule isn't available yet.",
  jadwalLengkap: (n: number) => `Show the full schedule (${n} programs)`,
  jadwalRingkas: "Show less",
  putar: "Play the live broadcast",
  playerGagal: "The broadcast can't play here yet.",
  bukaLive: "Open the live streaming page",
  tontonYoutube: "Watch on TVKU's YouTube",
  playerNote: "TVKU live from Semarang.",

  berita: "Latest news",
  semuaBerita: "All news",
  dilihat: (n: number) => `${n} reads`,
  sorotan: "TVKU highlights",
  bannerAlt: (n: number) => `TVKU highlight ${n}`,
  program: "TVKU programs",
  programLede: "Education, talk shows, news, and entertainment on TVKU.",
  semuaProgram: "All programs",
  posterAlt: (n: number) => `TVKU program poster ${n}`,
  geserKiri: "Previous",
  geserKanan: "Next",
  programList: [
    { file: "kabar-jawa-tengah", nama: "Kabar Jawa Tengah", jadwal: "Mon–Fri, 12.00 and 19.00 WIB" },
    { file: "healthy-life", nama: "Healthy Life", jadwal: "Wednesday, 10.00 WIB" },
    { file: "kabar-sepekan", nama: "Kabar Sepekan", jadwal: "Saturday, 19.00 WIB" },
    { file: "t-news", nama: "T-News, trilingual news", jadwal: "Sunday, 19.00 WIB" },
    { file: "campus-corner", nama: "Campus Corner", jadwal: "Thursday, 13.00 WIB" },
    { file: "high-school-forum", nama: "High School Forum", jadwal: "Friday, 09.00 WIB" },
    { file: "ulama-menyapa", nama: "Ulama Menyapa", jadwal: "Monday, 16.00 WIB" },
    { file: "special-talkshow", nama: "Special Talkshow", jadwal: "With public figures" },
    { file: "live-tiktok", nama: "Live TikTok", jadwal: "Tue–Thu, 16.00 WIB" },
    { file: "si-warik", nama: "Si Warik: Guardian of the Magical Forest", jadwal: "Animation" },
  ],
  posterPenghargaanAlt: "Poster of the 2025 KPID Central Java award winners",
  highlight: {
    label: "TVKU highlights",
    urutan: (n: number, total: number) => `${n} / ${total}`,
    keSlide: (n: number) => `Show highlight ${n}`,
    sebelumnya: "Previous highlight",
    berikutnya: "Next highlight",
    jeda: "Pause highlights",
    putar: "Play highlights",
  },
  pratinjau: {
    buka: (nama: string) => `View ${nama} larger`,
    tutup: "Close preview",
    sebelumnya: "Previous image",
    berikutnya: "Next image",
    bukaTautan: "Open link",
    urutan: (n: number, total: number) => `${n} of ${total}`,
  },

  penghargaanTitle: "Awards",
  penghargaanLede:
    "Recognition for TVKU's broadcasts, programs, and people. TVKU has completed broadcaster stratification and is verified as a media outlet by the Press Council.",
  penghargaan: [
    {
      judul: "Best Local Television Broadcaster in Central Java",
      tahun: ["2016", "2018", "2019", "2022", "2023", "2024", "2025"],
    },
    { judul: "Best Television Media Convergence", tahun: ["2024", "2025"] },
    { judul: "Best Children's Television Program", tahun: ["2025"] },
    { judul: "Best Female Presenter", tahun: ["2019", "2025"] },
    {
      judul: "P4GN Award from BNN RI for active education on the dangers of drugs",
      tahun: ["2024"],
    },
    { judul: "MarkPlus Industry Marketing Champion, media sector", tahun: ["2023"] },
    { judul: "Lifetime Achievement for Prof. Ir. Edi Noersasongko, M.Kom", tahun: ["2021"] },
    { judul: "Best Public Service Announcement in Central Java", tahun: ["2019", "2020"] },
  ],

  tentang: "About TVKU",
  mottoLabel: "Motto",
  motto: "Menumbuhkan Ilmu",
  visiLabel: "Vision",
  visi: "To refresh the nation through audio-visual media.",
  misiLabel: "Mission",
  misi: "To educate through television, with theoretical and practical material for the people of Semarang, Central Java, and the wider public.",

  kantorTitle: "TVKU offices and studio",
  kantorLede:
    "Where TVKU programs are planned, produced, and broadcast, on the Universitas Dian Nuswantoro campus in Semarang.",
  ruang: [
    { file: "lobi", nama: "Lobby" },
    { file: "selasar", nama: "Foyer" },
    { file: "ruang-transit", nama: "Transit room" },
    { file: "studio", nama: "Studio" },
    { file: "mcr", nama: "Master control room" },
    { file: "ruang-dubbing", nama: "Dubbing room" },
    { file: "ruang-kerja", nama: "Workplace" },
    { file: "ruang-rapat", nama: "Meeting room" },
  ],

  iklan: "Advertise and partner with us",
  iklanLede:
    "Reach viewers across Semarang and Central Java through TVKU's broadcast, YouTube, TikTok, and social media.",
  salesTitle: "Advertising and program partnerships",
  salesDesc: "Contact the TVKU sales team for broadcast, talk show, coverage, and event offers.",
  dmadTitle: "Digital marketing",
  dmadDesc: "Social media campaigns and digital content with our Digital Marketing team.",
  kontakTitle: "Contact TVKU",
  kontakDesc: "Address, phone, and email for other questions.",
  jangkauanTitle: "Broadcast coverage",
  jangkauanDesc:
    "TVKU's digital TV broadcast on channel 30 UHF reaches Semarang and several regencies and cities in Central Java, and can be watched anywhere via live streaming.",
  digitalTitle: "Digital audience",
  digital: [
    { nilai: "42.5K", label: "YouTube subscribers" },
    { nilai: "11.3M", label: "YouTube views" },
    { nilai: "34.7K", label: "TikTok followers" },
    { nilai: "18.8K", label: "Instagram followers" },
  ],
  mitraTitle: "Organizations TVKU has worked with",
  mitraLede: "Institutions, communities, and partners that have collaborated with TVKU.",
  mitraList: [
    { file: "bjateng", nama: "Bank Jateng" },
    { file: "bnn", nama: "BNN" },
    { file: "esport", nama: "PBESI" },
    { file: "halal", nama: "Majelis Ulama Indonesia" },
    { file: "kominfo", nama: "Kominfo" },
    { file: "kemenkumham", nama: "Kemenkumham" },
    { file: "komnasanak", nama: "Komnas Anak" },
    { file: "komnasham", nama: "Komnas HAM" },
    { file: "majt", nama: "MAJT" },
    { file: "perhimpunandokter", nama: "Perhimpunan Dokter" },
    { file: "uin", nama: "UIN Walisongo" },
    { file: "ypkpi_mrb", nama: "YPKPI MRB" },
  ],
  layanan: "TVKU services",
  mitra: "TVKU partners",
};

export function getBerandaCopy(lang: Locale): berandaCopy {
  return lang === "en" ? en : id;
}

export type { berandaCopy };
