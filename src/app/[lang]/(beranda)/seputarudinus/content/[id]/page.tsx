import React from "react";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import type { Locale } from "@/app/dictionaries";
import { ambilDenganCache as ambil } from "@/app/utils/apiCache";
import { ApiSlideResponse, SeputarUdinusSlide, SeputarUdinusSlideTitle } from "@/app/types";
import { fontVariables } from "@/app/fonts";
import { judulVideo, paragrafDeskripsi, youtubeIdDari } from "@/app/utils/seputarUdinus";
import { KepalaHalaman } from "@/app/components/halaman/KepalaHalaman";
import { VideoCard } from "@/app/components/seputar/VideoCard";
import { getSeputarCopy } from "@/app/components/seputar/seputarCopy";
import beranda from "@/app/components/beranda/beranda.module.css";
import halaman from "@/app/components/halaman/halaman.module.css";
import styles from "@/app/components/seputar/seputar.module.css";

export const revalidate = 300;

type PageProps = { params: Promise<{ lang: Locale; id: string }> };

const ambilVideo = (id: string) =>
  ambil<{ data?: SeputarUdinusSlide } & Partial<SeputarUdinusSlide>>(
    `/seputar-dinus-slider/${encodeURIComponent(id)}`,
    "video seputar udinus"
  ).then((res) => (res?.data ?? (res?.id ? (res as SeputarUdinusSlide) : null)));

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang, id } = await params;
  const copy = getSeputarCopy(lang);
  const video = await ambilVideo(id);
  if (!video) return { title: `${copy.metaTitle} | TVKU Semarang` };
  return {
    title: `${judulVideo(video)} | ${copy.metaTitle} | TVKU Semarang`,
    description: paragrafDeskripsi(video.deskripsi)[0],
  };
}

export default async function SeputarVideoPage({ params }: PageProps) {
  const { lang, id } = await params;
  const copy = getSeputarCopy(lang);
  const langPrefix = lang === "id" ? "" : `/${lang}`;
  const base = `${langPrefix}/seputarudinus`;

  const video = await ambilVideo(id);

  if (!video) {
    return (
      <div className={`${fontVariables} ${beranda.root} ${styles.page}`}>
        <KepalaHalaman
          judul={copy.judul}
          lede={copy.tidakDitemukan}
          remah={[{ label: copy.beranda, href: `${langPrefix}/` }, { label: copy.judul }]}
          aksi={
            <a className={`${beranda.button} ${beranda.buttonPrimary}`} href={base}>
              {copy.kembali}
            </a>
          }
        />
      </div>
    );
  }

  const [kategoriRes, lainRes] = await Promise.all([
    ambil<{ data?: SeputarUdinusSlideTitle } & Partial<SeputarUdinusSlideTitle>>(
      `/seputar-dinus-slides-title/${video.id_slides_title}`,
      "kategori seputar udinus"
    ),
    ambil<ApiSlideResponse>(
      `/seputar-dinus-slider?id_slides_title=${video.id_slides_title}&current_page=1`,
      "video seputar udinus"
    ),
  ]);
  const kategori = kategoriRes?.data ?? (kategoriRes?.judul ? (kategoriRes as SeputarUdinusSlideTitle) : null);
  const lain = (lainRes?.data ?? []).filter((v) => v.id !== video.id).slice(0, 6);

  const judul = judulVideo(video);
  const ytId = youtubeIdDari(video.link);
  const paragraf = paragrafDeskripsi(video.deskripsi);
  const hrefKategori = kategori ? `${base}/title/${kategori.id}` : base;

  return (
    <div className={`${fontVariables} ${beranda.root} ${styles.page}`}>
      <section className={styles.watch}>
        <div className={beranda.wrap}>
          <nav aria-label="Breadcrumb">
            <ol className={halaman.crumbs}>
              <li>
                <a href={`${langPrefix}/`}>{copy.beranda}</a>
              </li>
              <li>
                <a href={base}>{copy.judul}</a>
              </li>
              {kategori && (
                <li>
                  <a href={hrefKategori}>{kategori.judul}</a>
                </li>
              )}
            </ol>
          </nav>

          <div className={styles.watchGrid}>
            <article>
              <div className={styles.frame}>
                {ytId ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${ytId}?rel=0`}
                    title={judul}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                    loading="lazy"
                  />
                ) : (
                  <p className={styles.frameEmpty}>{copy.tanpaVideo}</p>
                )}
              </div>

              <h1 className={styles.watchTitle}>{judul}</h1>
              <div className={styles.watchMeta}>
                {kategori && (
                  <a className={styles.watchCategory} href={hrefKategori}>
                    {kategori.judul}
                  </a>
                )}
                {video.link && (
                  <a className={styles.youtubeLink} href={video.link} target="_blank" rel="noopener noreferrer">
                    {copy.tontonYoutube}
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                )}
              </div>

              {paragraf.length > 0 && (
                <div className={styles.description}>
                  {paragraf.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              )}
            </article>

            {lain.length > 0 && kategori && (
              <aside aria-labelledby="judul-video-lain">
                <h2 id="judul-video-lain" className={styles.asideTitle}>
                  {copy.videoLain(kategori.judul)}
                </h2>
                <ul className={`${styles.sideList} ${styles.asideList}`}>
                  {lain.map((v) => (
                    <li key={v.id}>
                      <VideoCard video={v} href={`${base}/content/${v.id}`} sizes="148px" />
                    </li>
                  ))}
                </ul>
                <p className={styles.asideMore}>
                  <a className={styles.seeAll} href={hrefKategori}>
                    {copy.lihatSemuaKategori(kategori.judul)}
                  </a>
                </p>
              </aside>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
