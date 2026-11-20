import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Locale } from "@/app/dictionaries";
import { ambilDenganCache as ambil, listResponse } from "@/app/utils/apiCache";
import { jadwalAcara, OurProgram } from "@/app/types";
import { fontVariables } from "@/app/fonts";
import { getWaktuSiaran, susunJadwal } from "@/app/utils/jadwalSiaran";
import { hurufJudul } from "@/app/utils/hurufJudul";
import { getBerandaCopy } from "@/app/components/beranda/berandaCopy";
import { itemPratinjau, PreviewDialog, PreviewTrigger } from "@/app/components/beranda/PreviewGambar";
import { getProgramCopy, infoProgram, tiktokTvku } from "@/app/components/program/programCopy";
import { JadwalSepekan, slotRundown } from "@/app/components/program/JadwalSepekan";
import beranda from "@/app/components/beranda/beranda.module.css";
import styles from "@/app/components/program/program.module.css";

// Jadwal dan daftar program dari admin dibuat ulang paling lama tiap 60 detik.
export const revalidate = 60;

// Bagian "Arsip program" (program lama dari admin) disembunyikan atas permintaan; ubah ke true untuk menampilkannya lagi.
const tampilkanArsip = false;

type PageProps = { params: Promise<{ lang: Locale }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  const copy = getProgramCopy(lang);
  return { title: `${copy.metaTitle} | TVKU Semarang`, description: copy.metaDescription };
}

const samakan = (teks: string) => teks.toLowerCase().replace(/[^a-z0-9]/g, "");

export default async function ProgramPage({ params }: PageProps) {
  const { lang } = await params;
  const copy = getProgramCopy(lang);
  const berandaCopy = getBerandaCopy(lang);
  const langPrefix = lang === "id" ? "" : `/${lang}`;
  const waktu = getWaktuSiaran();

  const [programApi, ...jadwalApi] = await Promise.all([
    ambil<listResponse<OurProgram>>(`/our-programs?sort=id_asc&current_page=1&per_page=100`, "program"),
    ...[0, 1, 2, 3, 4, 5, 6].map((hari) =>
      ambil<listResponse<jadwalAcara>>(`/jadwal-acara-public?id_hari=${hari}`, `jadwal hari ${hari}`)
    ),
  ]);

  const daftarApi = programApi?.data ?? [];
  const apiPerNama = new Map(daftarApi.map((p) => [samakan(p.judul), p]));

  // Program unggulan: poster lokal + deskripsi; tautan dari programCopy, cadangan dari admin.
  const unggulan = berandaCopy.programList.map((p) => {
    const info = infoProgram[p.file];
    const dariApi = info?.namaApi ? apiPerNama.get(samakan(info.namaApi)) : undefined;
    const tautan = info?.tautan || dariApi?.link;
    return {
      ...p,
      deskripsi: info?.deskripsi[lang] ?? "",
      tautan,
      keTiktok: tautan === tiktokTvku,
    };
  });

  const namaUnggulan = new Set(
    Object.values(infoProgram)
      .map((i) => i.namaApi)
      .filter((n): n is string => Boolean(n))
      .map(samakan)
  );
  const arsip = daftarApi.filter((p) => !namaUnggulan.has(samakan(p.judul)) && p.thumbnail);

  const pola = Object.entries(infoProgram).filter(([, i]) => i.polaJadwal);
  const jadwalPerHari: slotRundown[][] = jadwalApi.map((res) =>
    susunJadwal(res?.data ?? []).map((s) => {
      const acara = s.acara.replace(/\s+/g, " ").trim().toUpperCase();
      return {
        id: s.id,
        nama: hurufJudul(acara),
        mulai: s.mulai,
        selesai: s.selesai,
        labelMulai: s.labelMulai,
        program: pola.find(([, i]) => i.polaJadwal!.test(acara))?.[0],
      };
    })
  );

  const poster: itemPratinjau[] = unggulan.map((p) => ({
    src: `/images/program/${p.file}.webp`,
    alt: `Poster ${p.nama}`,
    caption: `${p.nama}, ${p.jadwal}`,
    link: p.tautan,
  }));

  return (
    <div className={`${fontVariables} ${beranda.root} ${styles.page}`}>
      <header className={styles.head}>
        <div className={beranda.wrap}>
          <nav aria-label="Breadcrumb" className={styles.crumbs}>
            <a href={`${langPrefix}/`}>{copy.beranda}</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{copy.judul}</span>
          </nav>
          <div className={styles.headGrid}>
            <div>
              <h1 className={styles.title}>{copy.judul}</h1>
              <p className={styles.lede}>{copy.lede}</p>
            </div>
            <div className={styles.headActions}>
              <a className={`${beranda.button} ${beranda.buttonPrimary}`} href="#jadwal">
                {copy.keJadwal}
              </a>
              <a className={beranda.textLink} href={`${langPrefix}/livestream`}>
                {copy.tontonLangsung}
              </a>
            </div>
          </div>
        </div>
      </header>

      <section className={styles.block} aria-labelledby="judul-unggulan">
        <div className={beranda.wrap}>
          <h2 id="judul-unggulan" className={beranda.sectionTitle}>
            {copy.unggulanJudul}
          </h2>
          <p className={beranda.sectionLede}>{copy.unggulanLede}</p>

          <ul className={styles.programGrid}>
            {unggulan.map((p, idx) => (
              <li key={p.file} id={`program-${p.file}`} className={styles.programCard}>
                <PreviewTrigger
                  items={poster}
                  index={idx}
                  label={copy.bukaPoster(p.nama)}
                  className={beranda.programPoster}
                >
                  <Image
                    src={poster[idx].src}
                    alt={poster[idx].alt}
                    fill
                    sizes="(min-width: 1200px) 220px, (min-width: 992px) 25vw, (min-width: 576px) 33vw, 50vw"
                  />
                </PreviewTrigger>
                <h3 className={styles.programName}>{p.nama}</h3>
                <p className={styles.programTime}>{p.jadwal}</p>
                <p className={styles.programDesc}>{p.deskripsi}</p>
                {p.tautan && (
                  <a className={styles.watchLink} href={p.tautan} target="_blank" rel="noopener noreferrer">
                    {p.keTiktok ? copy.tontonTiktok : copy.tonton}
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="jadwal" className={`${styles.block} ${beranda.sectionAwan}`} aria-labelledby="judul-jadwal">
        <div className={beranda.wrap}>
          <h2 id="judul-jadwal" className={beranda.sectionTitle}>
            {copy.jadwalJudul}
          </h2>
          <p className={beranda.sectionLede}>{copy.jadwalLede}</p>
          <div className={styles.jadwalBody}>
            <JadwalSepekan
              lang={lang}
              jadwalPerHari={jadwalPerHari}
              hariAwal={waktu.idHari}
              menitAwal={waktu.menit}
            />
          </div>
        </div>
      </section>

      {tampilkanArsip && arsip.length > 0 && (
        <section className={styles.block} aria-labelledby="judul-arsip">
          <div className={beranda.wrap}>
            <h2 id="judul-arsip" className={beranda.sectionTitle}>
              {copy.arsipJudul}
            </h2>
            <p className={beranda.sectionLede}>{copy.arsipLede}</p>
            <ul className={styles.archiveGrid}>
              {arsip.map((p) => (
                <li key={p.id}>
                  <a className={styles.archiveCard} href={p.link} target="_blank" rel="noopener noreferrer">
                    <span className={styles.archiveThumb}>
                      <Image
                        src={p.thumbnail}
                        alt=""
                        fill
                        sizes="(min-width: 992px) 360px, (min-width: 576px) 50vw, 100vw"
                      />
                    </span>
                    <span className={styles.archiveName}>
                      {p.judul}
                      <ArrowUpRight aria-hidden="true" />
                    </span>
                    <span className={styles.archiveDesc}>{p.deskripsi}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <PreviewDialog lang={lang} />
    </div>
  );
}
