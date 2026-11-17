"use client";

import React, { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Locale } from "@/app/dictionaries";
import { getBerandaCopy } from "@/app/components/beranda/berandaCopy";
import styles from "@/app/components/beranda/beranda.module.css";

type ScrollRowProps = {
  lang: Locale;
  heading: React.ReactNode;
  extra?: React.ReactNode;
  trackClassName: string;
  label: string;
  children: React.ReactNode;
};

/** Baris geser berbasis CSS scroll-snap, dengan tombol kiri/kanan untuk mouse dan keyboard. */
export const ScrollRow: React.FC<ScrollRowProps> = ({
  lang,
  heading,
  extra,
  trackClassName,
  label,
  children,
}) => {
  const copy = getBerandaCopy(lang);
  const trackRef = useRef<HTMLUListElement>(null);

  const geser = (arah: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: arah * el.clientWidth * 0.9, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <>
      <div className={styles.sectionHead}>
        {heading}
        <div className={styles.controls}>
          {extra}
          <button type="button" className={styles.controlButton} onClick={() => geser(-1)} aria-label={copy.geserKiri}>
            <ChevronLeft aria-hidden="true" />
          </button>
          <button type="button" className={styles.controlButton} onClick={() => geser(1)} aria-label={copy.geserKanan}>
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </div>
      <ul ref={trackRef} className={`${styles.rowTrack} ${trackClassName}`} aria-label={label}>
        {children}
      </ul>
    </>
  );
};
