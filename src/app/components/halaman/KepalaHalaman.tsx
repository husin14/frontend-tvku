import React from "react";
import styles from "@/app/components/halaman/halaman.module.css";

export interface remahRoti {
  label: string;
  href?: string;
}

type Props = {
  judul: string;
  lede?: string;
  /** Jejak halaman; item terakhir adalah halaman ini (tanpa href). */
  remah: remahRoti[];
  /** Tombol atau tautan di sisi kanan judul. */
  aksi?: React.ReactNode;
};

/** Kepala halaman dalam (Program, Seputar UDINUS, dll.) dengan gaya beranda "Kampus Mengudara". */
export const KepalaHalaman: React.FC<Props> = ({ judul, lede, remah, aksi }) => (
  <header className={styles.head}>
    <div className={styles.wrap}>
      <nav aria-label="Breadcrumb">
        <ol className={styles.crumbs}>
          {remah.map((r, idx) => (
            <li key={`${r.label}-${idx}`}>
              {r.href ? <a href={r.href}>{r.label}</a> : <span aria-current="page">{r.label}</span>}
            </li>
          ))}
        </ol>
      </nav>
      <div className={styles.headGrid}>
        <div>
          <h1 className={styles.title}>{judul}</h1>
          {lede && <p className={styles.lede}>{lede}</p>}
        </div>
        {aksi && <div className={styles.headActions}>{aksi}</div>}
      </div>
    </div>
  </header>
);
