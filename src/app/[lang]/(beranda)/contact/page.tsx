import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { Instagram, Mail, MapPin, MessageCircle, Phone, Sparkles, Youtube } from "lucide-react";
import type { Locale } from "@/app/dictionaries";
import { fontVariables } from "@/app/fonts";
import { KepalaHalaman } from "@/app/components/halaman/KepalaHalaman";
import { TombolDira } from "@/app/components/kontak/TombolDira";
import { getKontakCopy, kontakTvku, tautanWa } from "@/app/components/kontak/kontakCopy";
import beranda from "@/app/components/beranda/beranda.module.css";
import styles from "@/app/components/kontak/kontak.module.css";

type PageProps = { params: Promise<{ lang: Locale }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  const copy = getKontakCopy(lang);
  return { title: `${copy.metaTitle} | TVKU Semarang`, description: copy.metaDescription };
}

const sosial = [
  { nama: "YouTube", akun: "@tvku_udinus", url: "https://www.youtube.com/@tvku_udinus", ikon: "youtube" },
  { nama: "Instagram", akun: "@tvku_smg", url: "https://www.instagram.com/tvku_smg", ikon: "instagram" },
  { nama: "TikTok", akun: "@tvku_smg", url: "https://www.tiktok.com/@tvku_smg", ikon: "tiktok" },
];

const IkonSosial: React.FC<{ ikon: string }> = ({ ikon }) => {
  if (ikon === "youtube") return <Youtube aria-hidden="true" />;
  if (ikon === "instagram") return <Instagram aria-hidden="true" />;
  // lucide-react tidak punya ikon TikTok; pakai logo sederhana yang sama dengan footer.
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.27 0 .53.04.78.12V9.75a5.7 5.7 0 1 0 4.92 5.65V9.01a7.3 7.3 0 0 0 4.3 1.38V7.3a4.27 4.27 0 0 1-3.2-1.48Z" />
    </svg>
  );
};

export default async function ContactPage({ params }: PageProps) {
  const { lang } = await params;
  const copy = getKontakCopy(lang);
  const langPrefix = lang === "id" ? "" : `/${lang}`;

  return (
    <div className={`${fontVariables} ${beranda.root} ${styles.page}`}>
      <KepalaHalaman
        judul={copy.judul}
        lede={copy.lede}
        remah={[{ label: copy.beranda, href: `${langPrefix}/` }, { label: copy.judul }]}
      />

      <section className={styles.block} aria-labelledby="judul-keperluan">
        <div className={beranda.wrap}>
          <h2 id="judul-keperluan" className={beranda.sectionTitle}>
            {copy.keperluanJudul}
          </h2>

          <ul className={styles.routes}>
            <li className={styles.route}>
              <MessageCircle className={styles.routeIcon} aria-hidden="true" />
              <h3 className={styles.routeTitle}>{copy.iklanJudul}</h3>
              <p className={styles.routeText}>{copy.iklanTeks}</p>
              <div className={styles.routeActions}>
                {kontakTvku.sales.map((s) => (
                  <a
                    key={s.wa}
                    className={styles.waButton}
                    href={tautanWa(s.wa, copy.pesanWa(s.nama))}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className={styles.waName}>{copy.chatWa(s.nama)}</span>
                    <span className={styles.waNumber}>{s.nomor}</span>
                  </a>
                ))}
              </div>
            </li>

            <li className={styles.route}>
              <Mail className={styles.routeIcon} aria-hidden="true" />
              <h3 className={styles.routeTitle}>{copy.umumJudul}</h3>
              <p className={styles.routeText}>{copy.umumTeks}</p>
              <dl className={styles.lines}>
                <div>
                  <dt>{copy.kirimEmail}</dt>
                  <dd>
                    <a href={`mailto:${kontakTvku.email}`}>{kontakTvku.email}</a>
                  </dd>
                </div>
                <div>
                  <dt>{copy.telepon}</dt>
                  <dd>
                    <a href={kontakTvku.teleponHref}>
                      <Phone aria-hidden="true" />
                      {kontakTvku.telepon}
                    </a>
                  </dd>
                </div>
              </dl>
            </li>

            <li className={styles.route}>
              <Sparkles className={styles.routeIcon} aria-hidden="true" />
              <h3 className={styles.routeTitle}>{copy.diraJudul}</h3>
              <p className={styles.routeText}>{copy.diraTeks}</p>
              <div className={styles.routeActions}>
                <TombolDira className={`${beranda.button} ${beranda.buttonPrimary}`}>{copy.bukaDira}</TombolDira>
              </div>
            </li>
          </ul>
        </div>
      </section>

      <section className={`${styles.block} ${beranda.sectionAwan}`} aria-labelledby="judul-datang">
        <div className={`${beranda.wrap} ${styles.visitGrid}`}>
          <div>
            <h2 id="judul-datang" className={beranda.sectionTitle}>
              {copy.datangJudul}
            </h2>
            <p className={beranda.sectionLede}>{copy.datangTeks}</p>

            <address className={styles.address}>
              <MapPin aria-hidden="true" />
              <span>
                {copy.alamatBaris.map((baris) => (
                  <span key={baris}>{baris}</span>
                ))}
              </span>
            </address>

            <a
              className={`${beranda.button} ${beranda.buttonPrimary} ${styles.mapsButton}`}
              href={kontakTvku.maps}
              target="_blank"
              rel="noopener noreferrer"
            >
              {copy.bukaMaps}
            </a>

            <h3 className={styles.socialTitle}>{copy.sosialJudul}</h3>
            <ul className={styles.social}>
              {sosial.map((s) => (
                <li key={s.nama}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    <IkonSosial ikon={s.ikon} />
                    <span>
                      {s.nama} <span className={styles.socialHandle}>{s.akun}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className={beranda.heroVisual}>
            <svg className={beranda.heroRings} viewBox="0 0 700 520" aria-hidden="true">
              <ellipse cx="275" cy="250" rx="250" ry="190" />
              <ellipse cx="425" cy="250" rx="250" ry="190" />
            </svg>
            <div className={beranda.heroBuilding}>
              <Image
                src="/images/gedung-tvku.webp"
                alt={copy.fotoGedung}
                fill
                sizes="(min-width: 992px) 640px, 100vw"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
