"use client";

import React from "react";
import Image from "next/image";
import type { Locale } from "@/app/dictionaries";
import { getBerandaCopy } from "@/app/components/beranda/berandaCopy";
import { PreviewTrigger } from "@/app/components/beranda/PreviewGambar";
import styles from "@/app/components/beranda/beranda.module.css";

type HeroKampusProps = {
  lang: Locale;
};

export const HeroKampus: React.FC<HeroKampusProps> = ({ lang }) => {
  const copy = getBerandaCopy(lang);
  const langPrefix = lang === "id" ? "" : `/${lang}`;
  const fotoGedung = [{ src: "/images/TVKU.jpg", alt: copy.gedungAlt, caption: copy.gedungAlt }];

  return (
    <section className={styles.hero} aria-labelledby="judul-beranda">
      <div className={`${styles.wrap} ${styles.heroGrid}`}>
        <div className={styles.heroText}>
          <h1 id="judul-beranda" className={styles.heroTitle}>
            <span className={styles.heroGreeting}>{copy.sapa}</span>{" "}
            <span className={styles.heroName}>{copy.namaPerusahaan}</span>
          </h1>
          <p className={styles.heroLede}>{copy.heroLede}</p>
          <div className={styles.heroActions}>
            <a className={`${styles.button} ${styles.buttonPrimary}`} href="#siaran">
              {copy.tontonLive}
            </a>
            <a className={styles.textLink} href={`${langPrefix}/program`}>
              {copy.lihatProgram}
            </a>
          </div>
        </div>

        {/* Gedung TVKU (langit dihapus) berdiri di depan dua cincin garis tipis dari logo */}
        <div className={styles.heroVisual}>
          <svg className={styles.heroRings} viewBox="0 0 700 520" aria-hidden="true">
            <ellipse cx="275" cy="250" rx="250" ry="190" />
            <ellipse cx="425" cy="250" rx="250" ry="190" />
          </svg>
          <PreviewTrigger
            items={fotoGedung}
            index={0}
            label={copy.pratinjau.buka(copy.gedungAlt)}
            className={styles.heroBuilding}
          >
            <Image
              src="/images/gedung-tvku.webp"
              alt={copy.gedungAlt}
              fill
              priority
              sizes="(min-width: 1200px) 760px, (min-width: 992px) 60vw, 100vw"
            />
          </PreviewTrigger>
        </div>
      </div>

      <div className={styles.wrap}>
        <dl className={styles.facts}>
          {copy.fakta.map((f) => (
            <div key={f.nilai}>
              <dt>{f.label}</dt>
              <dd>{f.nilai}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};
