import React from "react";
import { ambilDenganCache as ambil, listResponse } from "@/app/utils/apiCache";
import {
  berita,
  expertise1,
  HomeWhoWeAre,
  jadwalAcara,
  kerjasama,
  sliderHome,
} from "@/app/types";
import { fontVariables } from "@/app/fonts";
import { getWaktuSiaran, zonaSiaran } from "@/app/utils/jadwalSiaran";
import { HeroKampus } from "@/app/components/beranda/HeroKampus";
import { SiaranHariIni } from "@/app/components/beranda/SiaranHariIni";
import { PreviewDialog } from "@/app/components/beranda/PreviewGambar";
import { HighlightSlider } from "@/app/components/beranda/HighlightSlider";
import { getBerandaCopy } from "@/app/components/beranda/berandaCopy";
import {
  BeritaTerkini,
  IklanKerjaSama,
  PenghargaanTvku,
  ProgramTvku,
  TentangTvku,
} from "@/app/components/beranda/BerandaSections";
import styles from "@/app/components/beranda/beranda.module.css";

// Beranda dibuat ulang paling lama tiap 60 detik, supaya berita, jadwal, dan banner selalu terbaru
// di build produksi (tanpa ini Next.js bisa menyimpan hasil render pertama sampai deploy berikutnya).
export const revalidate = 60;

export default async function Home({
  params,
}: {
  params: Promise<{ lang: "id" | "en" }>;
}) {
  const { lang } = await params;

  // Hari dan jam dihitung dalam WIB supaya "sedang tayang" benar walau server memakai UTC.
  const waktu = getWaktuSiaran();

  const sliderUrl = lang === "en" ? `/home/slider-list-translations` : `/home/slider-list`;
  const beritaUrl = lang === "en" ? `/berita-translations?per_page=6` : `/berita-public?per_page=6`;
  const expertise1Url = lang === "en" ? `/home/our-expertise1-translations` : `/home/our-expertise1`;

  const [slider, beritaTerbaru, jadwalTayang, whoweare, ourExpertise1, kerjasamaRes] =
    await Promise.all([
      ambil<listResponse<sliderHome>>(sliderUrl, "slider"),
      ambil<listResponse<berita>>(beritaUrl, "berita"),
      ambil<listResponse<jadwalAcara>>(`/jadwal-acara-public?id_hari=${waktu.idHari}`, "jadwal acara"),
      ambil<listResponse<HomeWhoWeAre>>(`/home/who-we-are`, "who we are"),
      ambil<listResponse<expertise1>>(expertise1Url, "expertise"),
      ambil<listResponse<kerjasama>>(`/kerjasama-public`, "kerjasama"),
    ]);

  const labelTanggal = new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "id-ID", {
    timeZone: zonaSiaran,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const jadwal = jadwalTayang?.data ?? [];

  // Banner highlight dari admin (slider-list), urut sesuai data API.
  const copy = getBerandaCopy(lang);
  const highlight = (slider?.data ?? [])
    .filter((s) => Boolean(s.gambar))
    .map((s, idx) => ({
      src: s.gambar,
      alt: s.judul?.trim() || copy.bannerAlt(idx + 1),
      link: s.url ?? null,
    }));

  return (
    <div className={`${fontVariables} ${styles.root}`}>
      <HeroKampus lang={lang} />
      <HighlightSlider lang={lang} items={highlight} />
      <SiaranHariIni lang={lang} jadwal={jadwal} menitAwal={waktu.menit} labelTanggal={labelTanggal} />
      <BeritaTerkini lang={lang} data={beritaTerbaru?.data ?? []} />
      <ProgramTvku lang={lang} />
      <PenghargaanTvku lang={lang} />
      <TentangTvku lang={lang} data={whoweare?.data?.[0]} />
      <IklanKerjaSama lang={lang} layanan={ourExpertise1?.data ?? []} mitra={kerjasamaRes?.data} />
      <PreviewDialog lang={lang} />
    </div>
  );
}
