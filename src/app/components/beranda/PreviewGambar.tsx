"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";
import type { Locale } from "@/app/dictionaries";
import { getBerandaCopy } from "@/app/components/beranda/berandaCopy";
import styles from "@/app/components/beranda/beranda.module.css";

export interface itemPratinjau {
  src: string;
  alt: string;
  caption?: string;
  link?: string | null;
}

interface detailPratinjau {
  items: itemPratinjau[];
  index: number;
}

const namaEvent = "tvku:pratinjau";

type PreviewTriggerProps = {
  items: itemPratinjau[];
  index: number;
  label: string;
  className?: string;
  children: React.ReactNode;
};

/** Tombol pembungkus gambar; saat diklik membuka pratinjau besar dari grupnya. */
export const PreviewTrigger: React.FC<PreviewTriggerProps> = ({ items, index, label, className, children }) => (
  <button
    type="button"
    className={`${styles.previewTrigger} ${className ?? ""}`}
    aria-label={label}
    aria-haspopup="dialog"
    onClick={() =>
      window.dispatchEvent(new CustomEvent<detailPratinjau>(namaEvent, { detail: { items, index } }))
    }
  >
    {children}
  </button>
);

/** Satu dialog pratinjau untuk seluruh beranda. Mendengarkan klik dari semua PreviewTrigger. */
export const PreviewDialog: React.FC<{ lang: Locale }> = ({ lang }) => {
  const copy = getBerandaCopy(lang).pratinjau;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pemicuRef = useRef<HTMLElement | null>(null);
  const [state, setState] = useState<detailPratinjau | null>(null);

  const terbukaRef = useRef(false);

  /** Kembalikan halaman seperti semula. Aman dipanggil lebih dari sekali. */
  const selesai = useCallback(() => {
    if (!terbukaRef.current) return;
    terbukaRef.current = false;
    document.documentElement.style.overflow = "";
    setState(null);
    pemicuRef.current?.focus();
  }, []);

  // Pembersihan dijalankan langsung, tidak menunggu event "close" yang bisa tertunda di tab latar.
  const tutup = useCallback(() => {
    if (dialogRef.current?.open) dialogRef.current.close();
    selesai();
  }, [selesai]);

  const geser = useCallback((arah: -1 | 1) => {
    setState((s) => (s ? { ...s, index: (s.index + arah + s.items.length) % s.items.length } : s));
  }, []);

  useEffect(() => {
    const buka = (e: Event) => {
      const detail = (e as CustomEvent<detailPratinjau>).detail;
      if (!detail?.items?.length) return;
      pemicuRef.current = document.activeElement as HTMLElement | null;
      setState(detail);
      const dialog = dialogRef.current;
      if (dialog && !dialog.open) {
        dialog.showModal();
        terbukaRef.current = true;
        document.documentElement.style.overflow = "hidden";
      }
    };
    // Cadangan: dialog juga bisa ditutup oleh browser sendiri (misalnya tombol Esc).
    const dialog = dialogRef.current;
    window.addEventListener(namaEvent, buka);
    dialog?.addEventListener("close", selesai);
    return () => {
      window.removeEventListener(namaEvent, buka);
      dialog?.removeEventListener("close", selesai);
    };
  }, [selesai]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") geser(-1);
    if (e.key === "ArrowRight") geser(1);
    if (e.key === "Escape") {
      e.preventDefault();
      tutup();
    }
  };

  const item = state ? state.items[state.index] : null;
  const banyak = (state?.items.length ?? 0) > 1;

  return (
    <dialog
      ref={dialogRef}
      className={styles.previewDialog}
      aria-label={item?.caption || item?.alt || copy.tutup}
      onKeyDown={onKeyDown}
      onClick={(e) => {
        // Klik pada latar gelap (di luar gambar dan tombol) menutup pratinjau.
        if (e.target === e.currentTarget) tutup();
      }}
    >
      {item && state && (
        <div className={styles.previewBody} onClick={(e) => e.target === e.currentTarget && tutup()}>
          <button type="button" className={styles.previewClose} onClick={tutup} aria-label={copy.tutup} autoFocus>
            <X aria-hidden="true" />
          </button>

          <figure className={styles.previewFigure}>
            <div className={styles.previewImage}>
              <Image key={item.src} src={item.src} alt={item.alt} fill sizes="92vw" />
            </div>
            <figcaption className={styles.previewCaption}>
              <span>{item.caption || item.alt}</span>
              <span className={styles.previewMeta}>
                {banyak && <span>{copy.urutan(state.index + 1, state.items.length)}</span>}
                {item.link && (
                  <a href={item.link} target="_blank" rel="noopener noreferrer">
                    {copy.bukaTautan}
                    <ExternalLink aria-hidden="true" />
                  </a>
                )}
              </span>
            </figcaption>
          </figure>

          {banyak && (
            <>
              <button
                type="button"
                className={`${styles.previewNav} ${styles.previewPrev}`}
                onClick={() => geser(-1)}
                aria-label={copy.sebelumnya}
              >
                <ChevronLeft aria-hidden="true" />
              </button>
              <button
                type="button"
                className={`${styles.previewNav} ${styles.previewNext}`}
                onClick={() => geser(1)}
                aria-label={copy.berikutnya}
              >
                <ChevronRight aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      )}
    </dialog>
  );
};
