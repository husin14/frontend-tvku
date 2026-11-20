import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Locale } from "@/app/dictionaries";
import { ambilDenganCache as ambil } from "@/app/utils/apiCache";
import { ApiSlideResponse, SeputarUdinusSlideTitle } from "@/app/types";
import { fontVariables } from "@/app/fonts";
import { KepalaHalaman } from "@/app/components/halaman/KepalaHalaman";
import { VideoCard } from "@/app/components/seputar/VideoCard";
import { getSeputarCopy } from "@/app/components/seputar/seputarCopy";
import beranda from "@/app/components/beranda/beranda.module.css";
import halaman from "@/app/components/halaman/halaman.module.css";
import styles from "@/app/components/seputar/seputar.module.css";

export const revalidate = 60;

type PageProps = { params: Promise<{ lang: Locale; id: string; page?: string }> };

const ambilJudul = (id: string) =>
  ambil<{ data?: SeputarUdinusSlideTitle } & Partial<SeputarUdinusSlideTitle>>(
    `/seputar-dinus-slides-title/${encodeURIComponent(id)}`,
    "kategori seputar udinus"
  ).then((res) => (res?.data ?? (res?.judul ? (res as SeputarUdinusSlideTitle) : null)));

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang, id } = await params;
  const copy = getSeputarCopy(lang);
  const judul = await ambilJudul(id);
  return { title: `${judul?.judul ?? copy.metaTitle} | ${copy.metaTitle} | TVKU Semarang` };
}

/** Nomor halaman ringkas: 1 … 4 5 [6] 7 8 … 39 */
function susunNomor(sekarang: number, terakhir: number): (number | "…")[] {
  if (terakhir <= 7) return Array.from({ length: terakhir }, (_, i) => i + 1);
  const hasil: (number | "…")[] = [1];
  const dari = Math.max(2, sekarang - 2);
  const sampai = Math.min(terakhir - 1, sekarang + 2);
  if (dari > 2) hasil.push("…");
  for (let n = dari; n <= sampai; n++) hasil.push(n);
  if (sampai < terakhir - 1) hasil.push("…");
  hasil.push(terakhir);
  return hasil;
}

export default async function SeputarKategoriPage({ params }: PageProps) {
  const { lang, id, page } = await params;
  const copy = getSeputarCopy(lang);
  const langPrefix = lang === "id" ? "" : `/${lang}`;
  const base = `${langPrefix}/seputarudinus`;
  const nomor = Math.max(1, Number.parseInt(page ?? "1", 10) || 1);

  const [judul, daftar] = await Promise.all([
    ambilJudul(id),
    ambil<ApiSlideResponse>(
      `/seputar-dinus-slider?id_slides_title=${encodeURIComponent(id)}&current_page=${nomor}`,
      "video seputar udinus"
    ),
  ]);

  if (!judul) notFound();

  const video = daftar?.data ?? [];
  const terakhir = daftar?.last_page ?? 1;
  const hrefHalaman = (n: number) => (n === 1 ? `${base}/title/${id}` : `${base}/title/${id}/${n}`);

  return (
    <div className={`${fontVariables} ${beranda.root} ${styles.page}`}>
      <KepalaHalaman
        judul={judul.judul}
        lede={daftar?.total ? copy.kategoriLede(daftar.total) : undefined}
        remah={[
          { label: copy.beranda, href: `${langPrefix}/` },
          { label: copy.judul, href: base },
          { label: judul.judul },
        ]}
      />

      <section className={styles.block} aria-label={nomor > 1 ? copy.halaman(nomor) : judul.judul}>
        <div className={beranda.wrap}>
          {video.length === 0 ? (
            <p className={styles.empty}>{copy.kosong}</p>
          ) : (
            <ul className={styles.videoGrid}>
              {video.map((v) => (
                <li key={v.id}>
                  <VideoCard
                    video={v}
                    href={`${base}/content/${v.id}`}
                    sizes="(min-width: 1200px) 280px, (min-width: 992px) 33vw, (min-width: 576px) 50vw, 100vw"
                  />
                </li>
              ))}
            </ul>
          )}

          {terakhir > 1 && (
            <nav aria-label={copy.nomorHalaman}>
              <ol className={halaman.pager}>
                {nomor > 1 && (
                  <li>
                    <a href={hrefHalaman(nomor - 1)} aria-label={copy.halamanSebelumnya}>
                      ‹
                    </a>
                  </li>
                )}
                {susunNomor(nomor, terakhir).map((n, idx) =>
                  n === "…" ? (
                    <li key={`jeda-${idx}`}>
                      <span className={halaman.gap} aria-hidden="true">
                        …
                      </span>
                    </li>
                  ) : (
                    <li key={n}>
                      {n === nomor ? (
                        <span aria-current="page" aria-label={copy.halaman(n)}>
                          {n}
                        </span>
                      ) : (
                        <a href={hrefHalaman(n)} aria-label={copy.halaman(n)}>
                          {n}
                        </a>
                      )}
                    </li>
                  )
                )}
                {nomor < terakhir && (
                  <li>
                    <a href={hrefHalaman(nomor + 1)} aria-label={copy.halamanBerikutnya}>
                      ›
                    </a>
                  </li>
                )}
              </ol>
            </nav>
          )}
        </div>
      </section>
    </div>
  );
}
