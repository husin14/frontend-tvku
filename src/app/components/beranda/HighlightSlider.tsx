"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { Locale } from "@/app/dictionaries";
import { getBerandaCopy } from "@/app/components/beranda/berandaCopy";
import { itemPratinjau, PreviewTrigger } from "@/app/components/beranda/PreviewGambar";
import styles from "@/app/components/beranda/beranda.module.css";

type HighlightSliderProps = {
  lang: Locale;
  items: itemPratinjau[];
};

/**
 * Banner highlight di paling atas beranda (data slider dari admin).
 * Waktu tiap slide diatur oleh animasi CSS pada garis progres; saat animasi selesai,
 * slide berikutnya ditampilkan. Jeda = animasi dihentikan, jadi tidak perlu timer terpisah.
 */
export const HighlightSlider: React.FC<HighlightSliderProps> = ({ lang, items }) => {
  const copy = getBerandaCopy(lang).highlight;
  const trackRef = useRef<HTMLUListElement>(null);
  const [aktif, setAktif] = useState(0);
  const [main, setMain] = useState(true);
  const [ditahan, setDitahan] = useState(false); // hover atau fokus keyboard
  const [putaran, setPutaran] = useState(0); // memaksa animasi progres mulai ulang
  const aktifRef = useRef(0);
  const programatikRef = useRef<number | null>(null); // abaikan event scroll saat slider bergeser sendiri
  const jumlah = items.length;

  useEffect(() => {
    aktifRef.current = aktif;
  }, [aktif]);

  // Pengguna yang memilih kurangi gerakan: jangan putar otomatis.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setMain(false);
  }, []);

  const keSlide = useCallback(
    (index: number, smooth = true) => {
      const el = trackRef.current;
      if (!el || jumlah === 0) return;
      const tujuan = (index + jumlah) % jumlah;
      const slide = el.children[tujuan] as HTMLElement | undefined;
      if (!slide) return;
      const offset = parseFloat(getComputedStyle(el).paddingLeft) || 0;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (programatikRef.current) window.clearTimeout(programatikRef.current);
      programatikRef.current = window.setTimeout(() => (programatikRef.current = null), 900);
      el.scrollTo({ left: slide.offsetLeft - offset, behavior: smooth && !reduce ? "smooth" : "auto" });
      aktifRef.current = tujuan; // langsung diperbarui supaya klik beruntun tetap bergeser satu per satu
      setAktif(tujuan);
      setPutaran((p) => p + 1);
    },
    [jumlah]
  );

  // Sinkronkan slide aktif saat pengguna menggeser sendiri (sentuh / trackpad).
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      if (programatikRef.current) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const offset = parseFloat(getComputedStyle(el).paddingLeft) || 0;
        const posisi = el.scrollLeft + offset;
        let terdekat = 0;
        let jarak = Infinity;
        Array.from(el.children).forEach((c, i) => {
          const d = Math.abs((c as HTMLElement).offsetLeft - posisi);
          if (d < jarak) {
            jarak = d;
            terdekat = i;
          }
        });
        if (terdekat !== aktifRef.current) {
          setAktif(terdekat);
          setPutaran((p) => p + 1);
        }
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  if (jumlah === 0) return null;

  const berjalan = main && !ditahan;

  return (
    <section
      className={styles.highlight}
      aria-roledescription="carousel"
      aria-label={copy.label}
      onMouseEnter={() => setDitahan(true)}
      onMouseLeave={() => setDitahan(false)}
    >
      {/* Fokus keyboard pada banner menahan pergantian; fokus pada tombol kontrol tidak. */}
      <ul
        ref={trackRef}
        className={styles.highlightTrack}
        onFocus={() => setDitahan(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDitahan(false);
        }}
      >
        {items.map((item, idx) => (
          <li
            key={`${item.src}-${idx}`}
            className={`${styles.highlightSlide} ${idx === aktif ? styles.highlightActive : ""}`}
            aria-roledescription="slide"
            aria-label={copy.urutan(idx + 1, jumlah)}
          >
            <PreviewTrigger items={items} index={idx} label={item.alt} className={styles.highlightImage}>
              <Image
                src={item.src}
                alt={item.alt}
                fill
                priority={idx === 0}
                sizes="(min-width: 1200px) 1000px, 90vw"
              />
            </PreviewTrigger>
          </li>
        ))}
      </ul>

      <div className={styles.wrap}>
        <div className={styles.highlightBar}>
          <ol className={styles.highlightProgress}>
            {items.map((item, idx) => (
              <li key={`p-${idx}`}>
                <button
                  type="button"
                  aria-label={copy.keSlide(idx + 1)}
                  aria-current={idx === aktif ? "true" : undefined}
                  onClick={() => keSlide(idx)}
                >
                  <span
                    key={idx === aktif ? `jalan-${putaran}` : `diam-${idx}`}
                    className={
                      idx < aktif
                        ? styles.progressDone
                        : idx === aktif
                          ? `${styles.progressRun} ${berjalan ? "" : styles.progressPaused}`
                          : undefined
                    }
                    onAnimationEnd={idx === aktif ? () => keSlide(aktifRef.current + 1) : undefined}
                  />
                </button>
              </li>
            ))}
          </ol>

          <div className={styles.highlightControls}>
            <span className={styles.highlightCount} aria-live="polite">
              {copy.urutan(aktif + 1, jumlah)}
            </span>
            <button type="button" className={styles.controlButton} onClick={() => keSlide(aktifRef.current - 1)} aria-label={copy.sebelumnya}>
              <ChevronLeft aria-hidden="true" />
            </button>
            <button
              type="button"
              className={styles.controlButton}
              onClick={() => setMain((m) => !m)}
              aria-label={main ? copy.jeda : copy.putar}
            >
              {main ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            </button>
            <button type="button" className={styles.controlButton} onClick={() => keSlide(aktifRef.current + 1)} aria-label={copy.berikutnya}>
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
