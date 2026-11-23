import type { Locale } from "@/app/dictionaries";

export const kontakTvku = {
  email: "tvku.semarang@tvku.tv",
  telepon: "024-3520334",
  teleponHref: "tel:+62243520334",
  sales: [
    { nama: "Bertha", nomor: "+62 882-3285-3831", wa: "6288232853831" },
    { nama: "Andita", nomor: "+62 811-2700-209", wa: "628112700209" },
  ],
  maps: "https://www.google.com/maps/search/?api=1&query=Gedung+E+Universitas+Dian+Nuswantoro+Jl.+Nakula+I+No.+5-11+Semarang",
};

/** Tautan WhatsApp dengan pesan pembuka yang sudah terisi. */
export const tautanWa = (nomor: string, pesan: string) => `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`;

const id = {
  metaTitle: "Kontak",
  metaDescription: "Hubungi TVKU Semarang untuk iklan, kerja sama program, liputan, atau pertanyaan umum.",
  beranda: "Beranda",
  judul: "Hubungi TVKU",
  lede: "Pilih jalur yang sesuai keperluanmu supaya pesanmu langsung sampai ke orang yang tepat.",
  keperluanJudul: "Ada keperluan apa?",
  iklanJudul: "Iklan dan kerja sama program",
  iklanTeks: "Penayangan iklan, talkshow, liputan berbayar, live event, dan produksi konten. Tim sales akan mengirim penawaran.",
  pesanWa: (nama: string) =>
    `Halo ${nama}, saya ingin bertanya soal iklan dan kerja sama program di TVKU.`,
  chatWa: (nama: string) => `WhatsApp ${nama}`,
  umumJudul: "Liputan, undangan, dan pertanyaan umum",
  umumTeks: "Kirim undangan liputan, surat resmi, atau pertanyaan lain lewat email. Untuk hal mendesak, telepon kantor.",
  kirimEmail: "Kirim email",
  telepon: "Telepon",
  diraJudul: "Tanya cepat soal jadwal dan program",
  diraTeks: "Dira, asisten virtual TVKU, menjawab pertanyaan soal jadwal tayang, program, cara menonton, dan pendaftaran UDINUS.",
  bukaDira: "Tanya Dira",
  datangJudul: "Datang ke kantor",
  datangTeks: "Kantor dan studio TVKU ada di kampus Universitas Dian Nuswantoro, Semarang.",
  alamatBaris: ["Gedung E lantai 2, Universitas Dian Nuswantoro", "Jl. Nakula I No. 5–11", "Semarang 50131, Jawa Tengah"],
  bukaMaps: "Buka di Google Maps",
  fotoGedung: "Gedung TVKU di kampus Universitas Dian Nuswantoro",
  sosialJudul: "Ikuti TVKU",
};

const en: typeof id = {
  metaTitle: "Contact",
  metaDescription: "Contact TVKU Semarang for advertising, program partnerships, coverage, or general questions.",
  beranda: "Home",
  judul: "Contact TVKU",
  lede: "Choose the channel that fits what you need so your message reaches the right person.",
  keperluanJudul: "What do you need?",
  iklanJudul: "Advertising and program partnerships",
  iklanTeks: "TV commercials, talk shows, paid coverage, live events, and content production. Our sales team will send you an offer.",
  pesanWa: (nama: string) => `Hi ${nama}, I'd like to ask about advertising and program partnerships at TVKU.`,
  chatWa: (nama: string) => `WhatsApp ${nama}`,
  umumJudul: "Coverage, invitations, and general questions",
  umumTeks: "Send coverage invitations, official letters, or other questions by email. For urgent matters, call the office.",
  kirimEmail: "Send an email",
  telepon: "Call",
  diraJudul: "Quick questions about schedules and programs",
  diraTeks: "Dira, TVKU's virtual assistant, answers questions about the schedule, programs, how to watch, and UDINUS admissions.",
  bukaDira: "Ask Dira",
  datangJudul: "Visit the office",
  datangTeks: "TVKU's office and studios are on the Dian Nuswantoro University campus in Semarang.",
  alamatBaris: ["Building E, 2nd floor, Dian Nuswantoro University", "Jl. Nakula I No. 5–11", "Semarang 50131, Central Java"],
  bukaMaps: "Open in Google Maps",
  fotoGedung: "The TVKU building on the Dian Nuswantoro University campus",
  sosialJudul: "Follow TVKU",
};

export const getKontakCopy = (lang: Locale) => (lang === "en" ? en : id);
