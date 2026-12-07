import type { VoiceCharacter } from '../types';

export const VOICE_LIBRARY: VoiceCharacter[] = [
  {
    id: 'female-news-anchor',
    name: 'Female News Anchor',
    indonesianTitle: 'Penyiar Berita Utama',
    geminiVoiceName: 'Kore',
    gender: 'Wanita',
    tags: ['ID / EN', 'Wanita', 'Tegas & Kredibel', 'Berita TV'],
    description:
      'Artikulasi tajam, tegas, dan berwibawa. Sangat ideal untuk pembacaan berita utama televisi dan laporan resmi.',
    bestFor: 'Berita Utama, Breaking News, Laporan Khusus',
    accentColor: 'from-indigo-500 to-blue-600',
    previewTextId:
      'Selamat petang pemirsa, sejumlah informasi aktual dari tanah air telah kami siapkan dalam berita utama hari ini.',
    previewStyle:
      'Fluent native Indonesian television news anchor delivery, crisp, firm, and credible tone.',
  },
  {
    id: 'male-authoritative',
    name: 'Male Authoritative',
    indonesianTitle: 'Narator Wibawa & Tegas',
    geminiVoiceName: 'Orus',
    gender: 'Pria',
    tags: ['ID / EN', 'Pria', 'Berwibawa', 'Berita & ILM'],
    description:
      'Karakter suara pria mantap, tenang, dan meyakinkan dengan intonasi stabil khas penyiar senior.',
    bestFor: 'Berita Nasional, Iklan Layanan Masyarakat, Profil Institusi',
    accentColor: 'from-blue-500 to-cyan-600',
    previewTextId:
      'Kepercayaan publik dibangun melalui informasi yang akurat, berimbang, dan dapat dipertanggungjawabkan.',
    previewStyle:
      'Fluent native Indonesian authoritative broadcast voice, calm, firm, and confident tone.',
  },
  {
    id: 'female-documentary-narrator',
    name: 'Female Documentary Narrator',
    indonesianTitle: 'Narator Dokumenter Halus',
    geminiVoiceName: 'Despina',
    gender: 'Wanita',
    tags: ['ID / EN', 'Wanita', 'Halus & Mengalir', 'Dokumenter'],
    description:
      'Timbre suara lembut, jernih, dan imersif. Membawa penonton masuk ke dalam atmosfer cerita dokumenter.',
    bestFor: 'Dokumenter Budaya, Alam, Feature Televisi',
    accentColor: 'from-emerald-500 to-teal-600',
    previewTextId:
      'Di balik kabut pagi pegunungan Nusantara, tersimpan kearifan lokal yang diwariskan lintas generasi.',
    previewStyle:
      'Fluent native Indonesian documentary narrator, smooth, immersive, thoughtful and warm tone.',
  },
  {
    id: 'male-documentary-deep',
    name: 'Male Documentary Narrator',
    indonesianTitle: 'Narator Dokumenter Mendalam',
    geminiVoiceName: 'Charon',
    gender: 'Pria',
    tags: ['ID / EN', 'Pria', 'Informatif & Dalam', 'Dokumenter'],
    description:
      'Suara bariton informatif dengan tempo terukur, memberikan bobot intelektual pada liputan mendalam.',
    bestFor: 'Dokumenter Sejarah, Sains, Liputan Mendalam',
    accentColor: 'from-teal-500 to-emerald-700',
    previewTextId:
      'Perjalanan panjang peradaban maritim kita meninggalkan jejak sejarah yang mengubah wajah kepulauan ini.',
    previewStyle:
      'Fluent native Indonesian documentary narration, deep, informative, measured pacing.',
  },
  {
    id: 'female-young-adult',
    name: 'Female Young Adult',
    indonesianTitle: 'Suara Muda & Segar',
    geminiVoiceName: 'Leda',
    gender: 'Wanita',
    tags: ['ID / EN', 'Wanita', 'Muda & Energik', 'Kampus & Lifestyle'],
    description:
      'Karakter vokal muda, cerah, dan ekspresif. Cocok untuk program anak muda, liputan kampus, dan media sosial TV.',
    bestFor: 'Program Kampus, Feature Generasi Muda, Iklan Modern',
    accentColor: 'from-pink-500 to-rose-600',
    previewTextId:
      'Halo sahabat muda! Yuk intip serunya inovasi teknologi karya mahasiswa kreatif di studio kita hari ini!',
    previewStyle:
      'Fluent native Indonesian young adult presenter, cheerful, energetic, and bright tone.',
  },
  {
    id: 'male-dynamic-host',
    name: 'Male Talkshow Host',
    indonesianTitle: 'Host Talkshow & Hiburan',
    geminiVoiceName: 'Puck',
    gender: 'Pria',
    tags: ['ID / EN', 'Pria', 'Hidup & Akrab', 'Talkshow'],
    description:
      'Suara pria lincah, ramah, dan komunikatif. Menghidupkan suasana opening talkshow maupun bumper program.',
    bestFor: 'Opening Talkshow, Podcast TV, Hiburan & Kuis',
    accentColor: 'from-amber-500 to-orange-600',
    previewTextId:
      'Senang sekali bisa menjumpai Anda kembali! Malam ini kita akan berbincang santai namun penuh inspirasi.',
    previewStyle:
      'Fluent native Indonesian talkshow host, upbeat, lively, warm and engaging tone.',
  },
  {
    id: 'female-storyteller',
    name: 'Female Natural Storyteller',
    indonesianTitle: 'Pencerita Hangat & Natural',
    geminiVoiceName: 'Aoede',
    gender: 'Wanita',
    tags: ['ID / EN', 'Wanita', 'Natural & Santai', 'Bercerita'],
    description:
      'Gaya tutur mengalir alami tanpa kesan kaku, sangat nyaman didengar untuk narasi berdurasi panjang.',
    bestFor: 'Human Interest, Bercerita, Feature Perjalanan',
    accentColor: 'from-violet-500 to-purple-600',
    previewTextId:
      'Setiap sudut kota selalu punya kisah sederhana tentang harapan, kerja keras, dan senyum yang tulus.',
    previewStyle:
      'Fluent native Indonesian storytelling voice, relaxed, natural, warm human cadence.',
  },
  {
    id: 'male-cinematic-trailer',
    name: 'Male Cinematic Trailer',
    indonesianTitle: 'Narator Sinematik & Dramatis',
    geminiVoiceName: 'Algenib',
    gender: 'Pria',
    tags: ['ID / EN', 'Pria', 'Bertekstur & Berat', 'Sinematik'],
    description:
      'Karakter suara berat dan bertekstur kuat, menciptakan atmosfer dramatis untuk bumper spesial dan trailer.',
    bestFor: 'Sinematik, Bumper Program Spesial, Dokumenter Investigasi',
    accentColor: 'from-slate-600 to-zinc-800',
    previewTextId:
      'Ketika detik-detik penentuan tiba, hanya keberanian dan kebenaran yang mampu menembus batas gelap.',
    previewStyle:
      'Fluent native Indonesian cinematic trailer voice, dramatic, resonant, textured and intense.',
  },
  {
    id: 'female-psa-clear',
    name: 'Female Public Service Voice',
    indonesianTitle: 'Pengisi Iklan Layanan Masyarakat',
    geminiVoiceName: 'Erinome',
    gender: 'Wanita',
    tags: ['ID / EN', 'Wanita', 'Jernih & Artikulasi', 'ILM & Edukasi'],
    description:
      'Pengucapan sangat jernih dan terstruktur sehingga pesan edukasi publik mudah dipahami seluruh lapisan pemirsa.',
    bestFor: 'Iklan Layanan Masyarakat, Edukasi Kesehatan, Pengumuman Resmi',
    accentColor: 'from-sky-500 to-indigo-600',
    previewTextId:
      'Mari lindungi keluarga kita dengan selalu memeriksa kebenaran informasi sebelum membagikannya.',
    previewStyle:
      'Fluent native Indonesian public service announcement, crystal clear articulation, reassuring and sincere.',
  },
  {
    id: 'male-senior-reporter',
    name: 'Male Investigative Reporter',
    indonesianTitle: 'Jurnalis & Liputan Investigasi',
    geminiVoiceName: 'Rasalgethi',
    gender: 'Pria',
    tags: ['ID / EN', 'Pria', 'Jurnalistik', 'Liputan TV'],
    description:
      'Intonasi khas reporter lapangan senior yang objektif, lugas, dan tajam dalam memaparkan fakta.',
    bestFor: 'Liputan Investigasi, Laporan Lapangan, Majalah Berita TV',
    accentColor: 'from-cyan-600 to-blue-700',
    previewTextId:
      'Penelusuran tim kami di lapangan menemukan sederet fakta baru yang belum pernah terungkap sebelumnya.',
    previewStyle:
      'Fluent native Indonesian investigative journalist narration, serious, factual, professional broadcast cadence.',
  },
  {
    id: 'female-commercial-warm',
    name: 'Female Commercial Talent',
    indonesianTitle: 'Bintang Iklan Komersial',
    geminiVoiceName: 'Sulafat',
    gender: 'Wanita',
    tags: ['ID / EN', 'Wanita', 'Hangat & Persuasif', 'Iklan TV'],
    description:
      'Nada suara hangat, ramah, dan memikat untuk membangun kedekatan emosional pada spot iklan televisi.',
    bestFor: 'Iklan Komersial TV, Sponsor Program, Brand Storytelling',
    accentColor: 'from-fuchsia-500 to-pink-600',
    previewTextId:
      'Hadirkan kehangatan terbaik di setiap momen berharga bersama keluarga tercinta, mulai hari ini.',
    previewStyle:
      'Fluent native Indonesian TV commercial voice-over, warm, smiling, persuasive and inviting.',
  },
  {
    id: 'male-promo-energetic',
    name: 'Male Promo & Sports',
    indonesianTitle: 'Narator Promo TV & Olahraga',
    geminiVoiceName: 'Fenrir',
    gender: 'Pria',
    tags: ['ID / EN', 'Pria', 'Penuh Semangat', 'Promo & Sport'],
    description:
      'Energi vokal tinggi dan antusias, membangkitkan adrenalin untuk promo acara unggulan dan highlight olahraga.',
    bestFor: 'Promo Program TV, Highlight Olahraga, Event Spesial',
    accentColor: 'from-red-500 to-orange-600',
    previewTextId:
      'Jangan lewatkan pertandingan penentuan pekan ini, eksklusif dan langsung hanya di layar kaca Anda!',
    previewStyle:
      'Fluent native Indonesian sports and TV promo announcer, high energy, exciting, bold and dynamic.',
  },
  {
    id: 'female-poetic-gentle',
    name: 'Female Poetic & Reflective',
    indonesianTitle: 'Narasi Puisi & Reflektif',
    geminiVoiceName: 'Vindemiatrix',
    gender: 'Wanita',
    tags: ['ID / EN', 'Wanita', 'Lembut & Puitis', 'Puisi & Seni'],
    description:
      'Sentuhan vokal lembut dan penuh penghayatan untuk pembacaan puisi, monolog seni, serta renungan.',
    bestFor: 'Pembacaan Puisi, Monolog Budaya, Program Religi & Renungan',
    accentColor: 'from-purple-500 to-indigo-700',
    previewTextId:
      'Dalam hening senja yang perlahan turun, kita belajar memahami arti pulang yang sesungguhnya.',
    previewStyle:
      'Fluent native Indonesian poetic recital, gentle, soulful, intimate and expressive pacing.',
  },
  {
    id: 'male-corporate-clean',
    name: 'Male Corporate Explainer',
    indonesianTitle: 'Narator Profil & Edukasi',
    geminiVoiceName: 'Iapetus',
    gender: 'Pria',
    tags: ['ID / EN', 'Pria', 'Bersih & Modern', 'Company Profile'],
    description:
      'Karakter suara bersih, modern, dan profesional untuk video profil kampus, BUMN, maupun infografis berita.',
    bestFor: 'Video Profil, Infografis Berita, Program Edukasi',
    accentColor: 'from-indigo-600 to-slate-700',
    previewTextId:
      'Melalui transformasi digital berkelanjutan, ekosistem pendidikan kini terhubung semakin cepat dan inklusif.',
    previewStyle:
      'Fluent native Indonesian corporate explainer narration, clean, modern, articulate and confident.',
  },
  {
    id: 'female-lifestyle-host',
    name: 'Female Lifestyle Presenter',
    indonesianTitle: 'Presenter Gaya Hidup & Kuliner',
    geminiVoiceName: 'Zephyr',
    gender: 'Wanita',
    tags: ['ID / EN', 'Wanita', 'Cerah & Bersahabat', 'Kuliner & Wisata'],
    description:
      'Suara cerah, ringan, dan menyenangkan yang membuat liputan wisata serta kuliner terasa semakin hidup.',
    bestFor: 'Liputan Kuliner, Wisata Nusantara, Magazine Show',
    accentColor: 'from-lime-500 to-emerald-600',
    previewTextId:
      'Aroma rempah khas kuliner legendaris Kota Semarang ini langsung menggugah selera sejak suapan pertama!',
    previewStyle:
      'Fluent native Indonesian lifestyle and travel presenter, bright, cheerful, friendly and expressive.',
  },
  {
    id: 'male-cultural-storyteller',
    name: 'Male Warm Storyteller',
    indonesianTitle: 'Pendongeng & Narasi Budaya',
    geminiVoiceName: 'Algieba',
    gender: 'Pria',
    tags: ['ID / EN', 'Pria', 'Halus & Mengalun', 'Cerita & Budaya'],
    description:
      'Alunan suara pria hangat dan mengalir halus, memikat pendengar dalam kisah sejarah, dongeng, dan dokumenter seni.',
    bestFor: 'Cerita Rakyat, Dokumenter Seni, Animasi & Audio Drama',
    accentColor: 'from-amber-600 to-yellow-700',
    previewTextId:
      'Konon, ratusan tahun silam di pesisir utara Jawa, berdirilah pelabuhan ramai tempat bertemunya para saudagar.',
    previewStyle:
      'Fluent native Indonesian warm male storyteller, smooth, flowing, expressive narrative tone.',
  },
];

export function getVoiceById(id: string): VoiceCharacter {
  return VOICE_LIBRARY.find((v) => v.id === id) || VOICE_LIBRARY[0];
}
