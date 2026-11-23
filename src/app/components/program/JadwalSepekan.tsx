"use client";

import React, { useEffect, useRef, useState } from "react";
import type { Locale } from "@/app/dictionaries";
import { getWaktuSiaran } from "@/app/utils/jadwalSiaran";
import { getProgramCopy } from "@/app/components/program/programCopy";
import styles from "@/app/components/program/program.module.css";

export interface slotRundown {
  id: number | string;
  nama: string;
  mulai: number;
  selesai: number;
  labelMulai: string;
  /** Nama file poster bila acara ini termasuk program unggulan. */
  program?: string;
}

type Props = {
  lang: Locale;
  /** Indeks 0 = Minggu, sama seperti Date.getDay() dan id_hari di API. */
  jadwalPerHari: slotRundown[][];
  hariAwal: number;
  menitAwal: number;
};

/** Urutan tab mulai Senin, seperti kebiasaan jadwal TV di Indonesia. */
const urutanTab = [1, 2, 3, 4, 5, 6, 0];

export const JadwalSepekan: React.FC<Props> = ({ lang, jadwalPerHari, hariAwal, menitAwal }) => {
  const copy = getProgramCopy(lang);
  const [hariIni, setHariIni] = useState(hariAwal);
  const [menit, setMenit] = useState(menitAwal);
  const [dipilih, setDipilih] = useState(hariAwal);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Jam WIB diperbarui di browser supaya penanda "sedang tayang" tetap benar walau halaman di-cache.
  useEffect(() => {
    const perbarui = () => {
      const w = getWaktuSiaran();
      setMenit(w.menit);
      setHariIni((lama) => {
        if (lama !== w.idHari) setDipilih(w.idHari);
        return w.idHari;
      });
    };
    perbarui();
    const timer = window.setInterval(perbarui, 20000);
    return () => window.clearInterval(timer);
  }, []);

  const onKeyDown = (e: React.KeyboardEvent, posisi: number) => {
    let tujuan = -1;
    if (e.key === "ArrowRight") tujuan = (posisi + 1) % urutanTab.length;
    else if (e.key === "ArrowLeft") tujuan = (posisi - 1 + urutanTab.length) % urutanTab.length;
    else if (e.key === "Home") tujuan = 0;
    else if (e.key === "End") tujuan = urutanTab.length - 1;
    if (tujuan < 0) return;
    e.preventDefault();
    setDipilih(urutanTab[tujuan]);
    tabRefs.current[tujuan]?.focus();
  };

  const slot = jadwalPerHari[dipilih] ?? [];
  const tampilHariIni = dipilih === hariIni;

  return (
    <div>
      <div className={styles.dayTabs} role="tablist" aria-label={copy.pilihHari}>
        {urutanTab.map((hari, posisi) => {
          const aktif = hari === dipilih;
          return (
            <button
              key={hari}
              ref={(el) => {
                tabRefs.current[posisi] = el;
              }}
              type="button"
              role="tab"
              id={`tab-hari-${hari}`}
              aria-selected={aktif}
              aria-controls="panel-jadwal"
              tabIndex={aktif ? 0 : -1}
              className={`${styles.dayTab} ${aktif ? styles.dayTabActive : ""}`}
              onClick={() => setDipilih(hari)}
              onKeyDown={(e) => onKeyDown(e, posisi)}
            >
              <span className={styles.dayShort} aria-hidden="true">
                {copy.hariPendek[hari]}
              </span>
              <span className={styles.dayLong}>{copy.hari[hari]}</span>
              {hari === hariIni && <span className={styles.dayToday}>{copy.hariIni}</span>}
            </button>
          );
        })}
      </div>

      <div id="panel-jadwal" role="tabpanel" aria-labelledby={`tab-hari-${dipilih}`} className={styles.rundown}>
        {slot.length === 0 ? (
          <p className={styles.rundownEmpty}>{copy.jadwalKosong}</p>
        ) : (
          copy.blok.map((blok) => {
            const isi = slot.filter((s) => s.mulai >= blok.dari && s.mulai < blok.sampai);
            return (
              <section key={blok.nama} className={styles.daypart} aria-label={blok.nama}>
                <h3 className={styles.daypartTitle}>
                  {blok.nama}
                  <span className={styles.daypartRange}>
                    {String(blok.dari / 60).padStart(2, "0")}–{String(blok.sampai / 60).padStart(2, "0")}
                  </span>
                </h3>
                {isi.length === 0 ? (
                  <p className={styles.slotEmpty}>{copy.blokKosong}</p>
                ) : (
                  <ol className={styles.slotList}>
                    {isi.map((s) => {
                      const tayang = tampilHariIni && menit >= s.mulai && menit < s.selesai;
                      const lewat = tampilHariIni && menit >= s.selesai;
                      return (
                        <li
                          key={s.id}
                          className={`${styles.slot} ${tayang ? styles.slotNow : ""} ${lewat ? styles.slotPast : ""}`}
                          aria-current={tayang ? "time" : undefined}
                        >
                          <time>{s.labelMulai}</time>
                          <span className={styles.slotName}>
                            {s.program ? (
                              <a href={`#program-${s.program}`} aria-label={copy.keProgram(s.nama)}>
                                {s.nama}
                              </a>
                            ) : (
                              s.nama
                            )}
                            {tayang && <em className={styles.slotLive}>{copy.sedangTayang}</em>}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </section>
            );
          })
        )}
      </div>
    </div>
  );
};
