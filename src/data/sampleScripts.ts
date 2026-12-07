import type { EmotionVibe, NarrationLanguage, NarrationMode } from '../types';

export interface SampleScriptPreset {
  id: string;
  label: string;
  badge: string;
  title: string;
  mode: NarrationMode;
  emotion: EmotionVibe;
  language: NarrationLanguage;
  voiceId: string;
  script: string;
}

export const SAMPLE_SCRIPTS: SampleScriptPreset[] = [
  {
    id: 'berita-500',
    label: 'Berita TV (±500 Karakter)',
    badge: 'Berita',
    title: 'Inovasi Riset Teknologi Kampus UDINUS di TVKU',
    mode: 'Berita',
    emotion: 'Tegas',
    language: 'id',
    voiceId: 'female-news-anchor',
    script: `Selamat petang pemirsa, kembali bersama saya dalam berita utama TVKU. Universitas Dian Nuswantoro atau UDINUS Semarang kembali meluncurkan inovasi teknologi berbasis kecerdasan buatan untuk mendukung pelaku UMKM di Jawa Tengah. Sistem ini membantu perajin lokal memetakan tren pasar secara akurat dan efisien. Sejumlah pelaku UMKM menyambut positif pendampingan riset tersebut karena mampu meningkatkan daya saing produk daerah di pasar nasional hingga mancanegara.`,
  },
  {
    id: 'ilm-edukasi',
    label: 'Iklan Layanan Masyarakat',
    badge: 'ILM',
    title: 'ILM Literasi Digital Keluarga Indonesia',
    mode: 'Iklan',
    emotion: 'Tenang',
    language: 'id',
    voiceId: 'female-psa-clear',
    script: `Di era arus informasi yang bergerak begitu cepat, satu sentuhan jari dapat membawa manfaat besar, atau justru menyebarkan kesalahpahaman. Berhentilah sejenak sebelum membagikan kabar yang belum jelas sumbernya. Periksa faktanya, kenali medianya, dan jaga ruang digital kita tetap sehat serta santun. Mari menjadi generasi cerdas yang menyebarkan inspirasi, bukan disinformasi. Pesan layanan masyarakat ini dipersembahkan untuk keluarga Indonesia.`,
  },
  {
    id: 'talkshow-opening',
    label: 'Opening Talkshow TV',
    badge: 'Talkshow',
    title: 'Pembuka Program Bincang Inspirasi Sore',
    mode: 'Bercerita',
    emotion: 'Semangat',
    language: 'id',
    voiceId: 'male-dynamic-host',
    script: `Halo pemirsa! Senang sekali rasanya bisa kembali menemani sore Anda dalam Bincang Inspirasi TVKU! Hari ini kita kedatangan sosok-sosok muda kreatif yang berhasil mengubah tantangan lokal menjadi peluang kelas dunia. Bagaimana kisah jatuh bangun mereka merintis karya dari nol? Jangan ke mana-mana, tetaplah bersama kami selama tiga puluh menit ke depan!`,
  },
  {
    id: 'dokumenter-panjang-3000',
    label: 'Dokumenter Panjang (±3.000 Karakter)',
    badge: 'Smart Chunking',
    title: 'Transformasi Penyiaran Lokal & Denyut Budaya Pesisir Jawa',
    mode: 'Dokumenter',
    emotion: 'Tenang',
    language: 'id',
    voiceId: 'female-documentary-narrator',
    script: `Matahari baru saja menyembul di ufuk timur pesisir utara Jawa Tengah ketika aktivitas kota perlahan menggeliat. Di sepanjang garis pantai hingga sudut-sudut kota lama Semarang, deru kehidupan bergerak beriringan dengan sejarah panjang keterbukaan budaya. Sejak berabad-abad silam, kawasan pesisir ini bukan sekadar titik singgah kapal dagang, melainkan ruang perjumpaan gagasan, bahasa, dan tradisi yang membentuk identitas masyarakatnya hingga hari ini.

Namun zaman terus bergerak cepat. Gelombang transformasi digital dalam dua dekade terakhir telah mengubah cara manusia berkomunikasi, bekerja, dan menyerap informasi. Di tengah derasnya arus konten global yang hadir tanpa henti melalui layar genggaman, muncul satu pertanyaan penting bagi dunia penyiaran tanah air: bagaimana televisi lokal tetap relevan sekaligus menjadi rumah bagi cerita-cerita masyarakatnya sendiri?

Di ruang kontrol siaran TVKU Semarang, lampu-lampu indikator menyala beriringan dengan layar monitor yang menampilkan gambar langsung dari berbagai penjuru daerah. Di balik layar kaca, para jurnalis muda, produser kreatif, dan teknisi penyiaran bekerja menyatukan kepingan peristiwa menjadi tayangan yang bermakna. Bagi mereka, penyiaran lokal memiliki kekuatan yang tidak tergantikan oleh algoritma global, yakni kedekatan hati dan pemahaman mendalam terhadap denyut nadi komunitas setempat.

Kolaborasi erat dengan ekosistem akademik seperti UDINUS turut melahirkan ruang eksperimen kreatif bagi generasi baru insan penyiaran. Mahasiswa dan praktisi duduk bersama merancang format dokumenter pendek, jurnalisme data, hingga pemanfaatan perangkat produksi modern yang efisien. Teknologi tidak dipandang sebagai pengganti sentuhan manusia, melainkan jembatan agar kisah tentang petani lereng gunung, nelayan pesisir, hingga seniman tradisi dapat dituturkan dengan kualitas audio visual yang semakin memikat.

Ketika BMKG mengeluarkan peringatan cuaca ekstrem di wilayah perairan utara, misalnya, redaksi lokal bergerak cepat menerjemahkan data teknis menjadi panduan keselamatan yang mudah dipahami warga pesisir dalam hitungan menit. Begitu pula saat pelaku UMKM kuliner dan batik tradisional membutuhkan panggung untuk memperkenalkan karyanya, layar televisi lokal hadir memberi ruang apresiasi yang hangat dan membangun kebanggaan daerah.

Pada akhirnya, kekuatan sejati sebuah media penyiaran tidak semata diukur dari seberapa megah menara pemancarnya, melainkan dari seberapa jujur dan setia ia merekam perjalanan masyarakatnya. Selama cerita-cerita tentang harapan, gotong royong, dan kearifan lokal terus disuarakan dengan jernih pada setiap pukul siaran WIB, selama itu pula suara penyiaran daerah akan selalu menemukan tempat istimewa di hati pemirsanya.`,
  },
];
