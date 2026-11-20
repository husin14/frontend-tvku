"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import type HlsType from "hls.js";
import type { Locale } from "@/app/dictionaries";
import { liveStreamUrl as streamUrl } from "@/app/utils/liveStream";
import { getBerandaCopy } from "@/app/components/beranda/berandaCopy";
import { youtubeTvku } from "@/app/components/program/programCopy";
import styles from "@/app/components/beranda/beranda.module.css";

type LivePlayerProps = {
  lang: Locale;
  acara: string | null;
  /** Dipakai di halaman /livestream: tanpa baris keterangan dan tautan ke halaman itu sendiri. */
  diHalamanLive?: boolean;
  /** Dipanggil saat video mulai atau berhenti diputar (untuk lampu "Mengudara"). */
  onStatusPutar?: (diputar: boolean) => void;
};

/**
 * Poster ringan di awal; hls.js baru diunduh saat pengunjung menekan putar,
 * jadi beranda tidak memuat stream atau library video sebelum dibutuhkan.
 */
export const LivePlayer: React.FC<LivePlayerProps> = ({ lang, acara, diHalamanLive = false, onStatusPutar }) => {
  const copy = getBerandaCopy(lang);
  const langPrefix = lang === "id" ? "" : `/${lang}`;
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<HlsType | null>(null);
  const [aktif, setAktif] = useState(false);
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    if (!aktif) return;
    const video = videoRef.current;
    if (!video) return;
    let batal = false;

    const mulai = async () => {
      try {
        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = streamUrl;
        } else {
          const { default: Hls } = await import("hls.js");
          if (batal) return;
          if (!Hls.isSupported()) {
            setGagal(true);
            return;
          }
          const hls = new Hls({ enableWorker: true, lowLatencyMode: true });
          hlsRef.current = hls;
          hls.on(Hls.Events.ERROR, (_event, data) => {
            if (!data.fatal) return;
            if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
              hls.startLoad();
            } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
              hls.recoverMediaError();
            } else {
              hls.destroy();
              setGagal(true);
            }
          });
          hls.loadSource(streamUrl);
          hls.attachMedia(video);
        }
        await video.play();
      } catch (err) {
        console.error("Gagal memutar siaran langsung:", err);
        setGagal(true);
      }
    };

    mulai();

    return () => {
      batal = true;
      hlsRef.current?.destroy();
      hlsRef.current = null;
    };
  }, [aktif]);

  return (
    <div>
      <div className={styles.player}>
        {aktif ? (
          <video
            ref={videoRef}
            controls
            playsInline
            onPlaying={() => onStatusPutar?.(true)}
            onPause={() => onStatusPutar?.(false)}
            onEnded={() => onStatusPutar?.(false)}
            aria-label={acara ? `${copy.siaranTitle}: ${acara}` : copy.siaranTitle}
          />
        ) : (
          <button
            type="button"
            className={styles.poster}
            onClick={() => setAktif(true)}
            aria-label={copy.putar}
          >
            {/* Latar umum tanpa foto: gradasi biru TVKU dengan cincin logo samar */}
            <svg className={styles.posterRings} viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <ellipse cx="270" cy="180" rx="230" ry="165" />
              <ellipse cx="370" cy="180" rx="230" ry="165" />
            </svg>
            <Image
              className={styles.posterLogo}
              src="/images/tvkuwhite2x.png"
              alt=""
              width={250}
              height={200}
            />
            <span className={styles.playButton}>
              <Play aria-hidden="true" fill="currentColor" />
            </span>
            <span className={styles.posterTag}>
              <span className={styles.liveDot} aria-hidden="true" />
              {copy.langsung}
            </span>
          </button>
        )}
        {gagal && (
          <p className={styles.playerError} role="status">
            {copy.playerGagal}{" "}
            {diHalamanLive ? (
              <a href={youtubeTvku} target="_blank" rel="noopener noreferrer">
                {copy.tontonYoutube}
              </a>
            ) : (
              <a href={`${langPrefix}/livestream`}>{copy.bukaLive}</a>
            )}
          </p>
        )}
      </div>
      {!diHalamanLive && (
        <div className={styles.playerFoot}>
          <span>{copy.playerNote}</span>
          <a className={styles.textLink} href={`${langPrefix}/livestream`}>
            {copy.bukaLive}
          </a>
        </div>
      )}
    </div>
  );
};
