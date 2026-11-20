"use client";

import React, { useState } from "react";
import type { Locale } from "@/app/dictionaries";
import { jadwalAcara } from "@/app/types";
import { useSiaranSekarang } from "@/app/hooks/useSiaranSekarang";
import { hurufJudul } from "@/app/utils/hurufJudul";
import { getBerandaCopy } from "@/app/components/beranda/berandaCopy";
import { LivePlayer } from "@/app/components/beranda/LivePlayer";
import { getLiveCopy } from "@/app/components/livestream/liveCopy";
import beranda from "@/app/components/beranda/beranda.module.css";
import styles from "@/app/components/livestream/live.module.css";

type Props = {
  lang: Locale;
  jadwal: jadwalAcara[];
  menitAwal: number;
  labelTanggal: string;
};

const jumlahBerikut = 4;

/** Panggung gelap: judul dengan lampu "Mengudara", player, dan panel acara yang sedang tayang. */
export const PanggungLive: React.FC<Props> = ({ lang, jadwal, menitAwal, labelTanggal }) => {
  const copy = getLiveCopy(lang);
  const berandaCopy = getBerandaCopy(lang);
  const langPrefix = lang === "id" ? "" : `/${lang}`;
  const { slot, menit, idxTayang, tayang } = useSiaranSekarang(jadwal, menitAwal);
  const [mengudara, setMengudara] = useState(false);

  const mulaiBerikut = idxTayang >= 0 ? idxTayang + 1 : slot.findIndex((s) => s.mulai > menit);
  const berikut = mulaiBerikut >= 0 ? slot.slice(mulaiBerikut, mulaiBerikut + jumlahBerikut) : [];
  const progres = tayang
    ? Math.min(100, Math.max(0, ((menit - tayang.mulai) / (tayang.selesai - tayang.mulai)) * 100))
    : 0;
  const namaTayang = tayang ? hurufJudul(tayang.acara) : null;

  return (
    <section className={styles.stage} aria-labelledby="judul-live">
      <svg className={styles.stageRings} viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <ellipse cx="470" cy="380" rx="520" ry="360" />
        <ellipse cx="730" cy="380" rx="520" ry="360" />
      </svg>

      <div className={`${beranda.wrap} ${styles.stageInner}`}>
        <nav aria-label="Breadcrumb" className={styles.crumbs}>
          <a href={`${langPrefix}/`}>{copy.beranda}</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{copy.judul}</span>
        </nav>

        <div className={styles.titleRow}>
          <div>
            <h1 className={styles.title}>{copy.judul}</h1>
            <p className={styles.lede}>{copy.lede}</p>
          </div>
          <p className={`${styles.tally} ${mengudara ? styles.tallyOn : ""}`} role="status">
            <span className={styles.tallyLamp} aria-hidden="true" />
            {mengudara ? copy.lampuNyala : copy.lampuMati}
          </p>
        </div>

        <div className={styles.grid}>
          <div className={styles.playerFrame}>
            <LivePlayer lang={lang} acara={tayang?.acara ?? null} diHalamanLive onStatusPutar={setMengudara} />
          </div>

          <aside className={styles.panel} aria-label={copy.sedangTayang}>
            <p className={styles.panelDate}>{labelTanggal}</p>

            {tayang ? (
              <div className={styles.now}>
                <p className={styles.nowLabel}>{copy.sedangTayang}</p>
                <p className={styles.nowName}>{namaTayang}</p>
                <p className={styles.nowMeta}>
                  <span>
                    {tayang.labelMulai}–{tayang.labelSelesai} WIB
                  </span>
                  <span>{berandaCopy.sisaMenit(Math.max(1, tayang.selesai - menit))}</span>
                </p>
                <div
                  className={styles.progress}
                  role="progressbar"
                  aria-label={copy.sedangTayang}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progres)}
                >
                  <div style={{ width: `${progres}%` }} />
                </div>
              </div>
            ) : (
              <p className={styles.noData}>{copy.tidakAdaData}</p>
            )}

            {berikut.length > 0 && (
              <>
                <h2 className={styles.nextTitle}>{copy.berikutnya}</h2>
                <ol className={styles.nextList}>
                  {berikut.map((s) => (
                    <li key={`${s.id}-${s.mulai}`}>
                      <time>{s.labelMulai}</time>
                      <span>{hurufJudul(s.acara)}</span>
                    </li>
                  ))}
                </ol>
              </>
            )}

            <a className={styles.weekLink} href={`${langPrefix}/program#jadwal`}>
              {copy.jadwalSepekan}
            </a>
          </aside>
        </div>
      </div>
    </section>
  );
};
