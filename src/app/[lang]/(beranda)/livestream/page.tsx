import React from "react";
import type { Metadata } from "next";
import { Tv, Youtube } from "lucide-react";
import type { Locale } from "@/app/dictionaries";
import { ambilDenganCache as ambil, listResponse } from "@/app/utils/apiCache";
import { jadwalAcara } from "@/app/types";
import { fontVariables } from "@/app/fonts";
import { getWaktuSiaran, zonaSiaran } from "@/app/utils/jadwalSiaran";
import { getLiveCopy } from "@/app/components/livestream/liveCopy";
import { PanggungLive } from "@/app/components/livestream/PanggungLive";
import beranda from "@/app/components/beranda/beranda.module.css";
import styles from "@/app/components/livestream/live.module.css";

// Jadwal hari ini dibuat ulang paling lama tiap 60 detik; status "sedang tayang" dihitung ulang di browser.
export const revalidate = 60;

type PageProps = { params: Promise<{ lang: Locale }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  const copy = getLiveCopy(lang);
  return { title: `${copy.metaTitle} | TVKU Semarang`, description: copy.metaDescription };
}

const IkonCara: React.FC<{ ikon: string }> = ({ ikon }) => {
  if (ikon === "tv") return <Tv className={styles.waysIcon} aria-hidden="true" />;
  if (ikon === "youtube") return <Youtube className={styles.waysIcon} aria-hidden="true" />;
  // lucide-react tidak punya ikon TikTok; pakai logo sederhana yang sama dengan footer.
  return (
    <svg className={styles.waysIcon} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.27 0 .53.04.78.12V9.75a5.7 5.7 0 1 0 4.92 5.65V9.01a7.3 7.3 0 0 0 4.3 1.38V7.3a4.27 4.27 0 0 1-3.2-1.48Z" />
    </svg>
  );
};

export default async function LiveStreamingPage({ params }: PageProps) {
  const { lang } = await params;
  const copy = getLiveCopy(lang);
  const waktu = getWaktuSiaran();

  const jadwalRes = await ambil<listResponse<jadwalAcara>>(
    `/jadwal-acara-public?id_hari=${waktu.idHari}`,
    "jadwal acara"
  );

  const labelTanggal = new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "id-ID", {
    timeZone: zonaSiaran,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className={`${fontVariables} ${beranda.root} ${styles.page}`}>
      <PanggungLive
        lang={lang}
        jadwal={jadwalRes?.data ?? []}
        menitAwal={waktu.menit}
        labelTanggal={labelTanggal}
      />

      <section className={styles.ways} aria-labelledby="judul-cara-lain">
        <div className={beranda.wrap}>
          <h2 id="judul-cara-lain" className={beranda.sectionTitle}>
            {copy.caraLainJudul}
          </h2>
          <ul className={styles.waysList}>
            {copy.caraLain.map((c) => (
              <li key={c.ikon}>
                <IkonCara ikon={c.ikon} />
                <h3 className={styles.waysTitle}>{c.judul}</h3>
                <p className={styles.waysText}>{c.teks}</p>
                {c.tautan && (
                  <a className={styles.waysLink} href={c.tautan} target="_blank" rel="noopener noreferrer">
                    {c.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
