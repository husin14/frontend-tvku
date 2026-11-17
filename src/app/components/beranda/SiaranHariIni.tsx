"use client";

import React, { useState } from "react";
import type { Locale } from "@/app/dictionaries";
import { jadwalAcara } from "@/app/types";
import { useSiaranSekarang } from "@/app/hooks/useSiaranSekarang";
import { getBerandaCopy } from "@/app/components/beranda/berandaCopy";
import { LivePlayer } from "@/app/components/beranda/LivePlayer";
import styles from "@/app/components/beranda/beranda.module.css";

type SiaranHariIniProps = {
  lang: Locale;
  jadwal: jadwalAcara[];
  menitAwal: number;
  labelTanggal: string;
};

const jumlahRingkas = 5;

export const SiaranHariIni: React.FC<SiaranHariIniProps> = ({
  lang,
  jadwal,
  menitAwal,
  labelTanggal,
}) => {
  const copy = getBerandaCopy(lang);
  const { slot, menit, idxTayang, tayang } = useSiaranSekarang(jadwal, menitAwal);
  const [lengkap, setLengkap] = useState(false);

  // Tampilan ringkas: acara-acara setelah yang sedang tayang. Tampilan lengkap: semua acara hari ini.
  const mulaiBerikut = idxTayang >= 0 ? idxTayang + 1 : slot.findIndex((s) => s.mulai > menit);
  const daftar = lengkap
    ? slot
    : mulaiBerikut >= 0
      ? slot.slice(mulaiBerikut, mulaiBerikut + jumlahRingkas)
      : [];

  const progres = tayang
    ? Math.min(100, Math.max(0, ((menit - tayang.mulai) / (tayang.selesai - tayang.mulai)) * 100))
    : 0;

  return (
    <section id="siaran" className={styles.section} aria-labelledby="judul-siaran">
      <div className={styles.wrap}>
        <div className={styles.sectionHead}>
          <div>
            <h2 id="judul-siaran" className={styles.sectionTitle}>
              {copy.siaranTitle}
            </h2>
            <p className={styles.sectionLede}>{copy.siaranLede}</p>
          </div>
        </div>

        <div className={styles.siaranGrid}>
          <LivePlayer lang={lang} acara={tayang?.acara ?? null} />

          <div>
            <div className={styles.jadwalHead}>
              <h3 className={styles.jadwalTitle}>{copy.jadwalHariIni}</h3>
              <p className={styles.jadwalDate}>{labelTanggal}</p>
            </div>

            {slot.length === 0 ? (
              <p className={styles.jadwalEmpty}>{copy.jadwalKosong}</p>
            ) : (
              <>
                {tayang && !lengkap && (
                  <div className={styles.nowCard}>
                    <p className={styles.nowLabel}>
                      <span className={styles.liveDot} aria-hidden="true" />
                      {copy.sedangTayang}
                    </p>
                    <p className={styles.nowName}>{tayang.acara}</p>
                    <p className={styles.nowMeta}>
                      <span>
                        {tayang.labelMulai}–{tayang.labelSelesai} WIB
                      </span>
                      <span>{copy.sisaMenit(Math.max(1, tayang.selesai - menit))}</span>
                    </p>
                    <div
                      className={styles.progress}
                      role="progressbar"
                      aria-label={copy.sedangTayang}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(progres)}
                    >
                      <div className={styles.progressFill} style={{ width: `${progres}%` }} />
                    </div>
                  </div>
                )}

                <ol id="jadwal-hari-ini" className={styles.jadwalList}>
                  {daftar.map((s) => {
                    const sekarang = tayang?.id === s.id && tayang?.mulai === s.mulai;
                    const kelas = [
                      styles.jadwalItem,
                      sekarang ? styles.jadwalCurrent : "",
                      s.selesai <= menit ? styles.jadwalPast : "",
                    ].join(" ");
                    return (
                      <li
                        key={`${s.id}-${s.mulai}`}
                        className={kelas}
                        aria-current={sekarang ? "true" : undefined}
                      >
                        <time>{s.labelMulai}</time>
                        <span>{s.acara}</span>
                      </li>
                    );
                  })}
                </ol>

                {slot.length > jumlahRingkas && (
                  <button
                    type="button"
                    className={styles.jadwalToggle}
                    aria-expanded={lengkap}
                    aria-controls="jadwal-hari-ini"
                    onClick={() => setLengkap((v) => !v)}
                  >
                    {lengkap ? copy.jadwalRingkas : copy.jadwalLengkap(slot.length)}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
