import React from "react";
import type { Metadata } from "next";
import type { Locale } from "@/app/dictionaries";
import { ambilDenganCache as ambil } from "@/app/utils/apiCache";
import { SeputarUdinusSlide } from "@/app/types";
import { fontVariables } from "@/app/fonts";
import { paragrafDeskripsi } from "@/app/utils/seputarUdinus";
import { ScrollRow } from "@/app/components/beranda/ScrollRow";
import { KepalaHalaman } from "@/app/components/halaman/KepalaHalaman";
import { VideoCard } from "@/app/components/seputar/VideoCard";
import { getSeputarCopy } from "@/app/components/seputar/seputarCopy";
import beranda from "@/app/components/beranda/beranda.module.css";
import styles from "@/app/components/seputar/seputar.module.css";

export const revalidate = 60;

type PageProps = { params: Promise<{ lang: Locale }> };

interface kategoriSeputar {
  id: number;
  judul: string;
  urutan?: number;
  sliders: SeputarUdinusSlide[];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  const copy = getSeputarCopy(lang);
  return { title: `${copy.metaTitle} | TVKU Semarang`, description: copy.metaDescription };
}

export default async function SeputarUdinusPage({ params }: PageProps) {
  const { lang } = await params;
  const copy = getSeputarCopy(lang);
  const langPrefix = lang === "id" ? "" : `/${lang}`;
  const base = `${langPrefix}/seputarudinus`;

  const res = await ambil<{ data?: kategoriSeputar[] }>(`/seputar-dinus-combined`, "seputar udinus");
  const kategori = (res?.data ?? [])
    .filter((k) => k.sliders?.length > 0)
    .sort((a, b) => (a.urutan ?? a.id) - (b.urutan ?? b.id));

  // Kategori pertama (Kabar Udinus) tampil seperti headline; sisanya baris geser.
  const [utama, ...lainnya] = kategori;
  const [videoUtama, ...videoSamping] = utama?.sliders ?? [];

  return (
    <div className={`${fontVariables} ${beranda.root} ${styles.page}`}>
      <KepalaHalaman
        judul={copy.judul}
        lede={copy.lede}
        remah={[{ label: copy.beranda, href: `${langPrefix}/` }, { label: copy.judul }]}
      />

      {!utama ? (
        <section className={styles.block}>
          <div className={beranda.wrap}>
            <p className={styles.empty}>{copy.kosong}</p>
          </div>
        </section>
      ) : (
        <>
          <section className={styles.block} aria-labelledby={`kategori-${utama.id}`}>
            <div className={beranda.wrap}>
              <div className={styles.blockHead}>
                <h2 id={`kategori-${utama.id}`} className={styles.blockTitle}>
                  {utama.judul}
                </h2>
                <a className={styles.seeAll} href={`${base}/title/${utama.id}`}>
                  {copy.lihatSemuaKategori(utama.judul)}
                </a>
              </div>
              <div className={styles.leadGrid}>
                <VideoCard
                  video={videoUtama}
                  href={`${base}/content/${videoUtama.id}`}
                  sizes="(min-width: 992px) 640px, 100vw"
                  besar
                  ringkasan={paragrafDeskripsi(videoUtama.deskripsi)[0]}
                />
                <ul className={styles.sideList}>
                  {videoSamping.slice(0, 4).map((v) => (
                    <li key={v.id}>
                      <VideoCard video={v} href={`${base}/content/${v.id}`} sizes="180px" />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {lainnya.length > 0 && (
            <section className={`${styles.block} ${beranda.sectionAwan}`}>
              <div className={`${beranda.wrap} ${styles.rows}`}>
                {lainnya.map((k) => (
                  <section key={k.id} aria-labelledby={`kategori-${k.id}`}>
                    <ScrollRow
                      lang={lang}
                      heading={
                        <h2 id={`kategori-${k.id}`} className={styles.blockTitle}>
                          {k.judul}
                        </h2>
                      }
                      extra={
                        <a
                          className={beranda.controlButton}
                          href={`${base}/title/${k.id}`}
                          aria-label={copy.lihatSemuaKategori(k.judul)}
                        >
                          {copy.lihatSemua}
                        </a>
                      }
                      trackClassName={styles.videoTrack}
                      label={k.judul}
                    >
                      {k.sliders.map((v) => (
                        <li key={v.id}>
                          <VideoCard
                            video={v}
                            href={`${base}/content/${v.id}`}
                            sizes="(min-width: 992px) 280px, (min-width: 576px) 50vw, 78vw"
                          />
                        </li>
                      ))}
                    </ScrollRow>
                  </section>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
