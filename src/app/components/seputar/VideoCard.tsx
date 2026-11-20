import React from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import { SeputarUdinusSlide } from "@/app/types";
import { judulVideo, thumbSeputar } from "@/app/utils/seputarUdinus";
import styles from "@/app/components/seputar/seputar.module.css";

type Props = {
  video: SeputarUdinusSlide;
  href: string;
  sizes: string;
  /** Kartu besar untuk video utama. */
  besar?: boolean;
  /** Nama kategori kecil di atas judul. */
  kategori?: string;
  ringkasan?: string;
};

export const VideoCard: React.FC<Props> = ({ video, href, sizes, besar = false, kategori, ringkasan }) => (
  <a className={`${styles.card} ${besar ? styles.cardBig : ""}`} href={href}>
    <span className={styles.thumb}>
      <Image src={thumbSeputar(video.thumbnail)} alt="" fill sizes={sizes} />
      <span className={styles.playBadge} aria-hidden="true">
        <Play fill="currentColor" />
      </span>
    </span>
    {kategori && <span className={styles.cardCategory}>{kategori}</span>}
    <span className={styles.cardTitle}>{judulVideo(video)}</span>
    {ringkasan && <span className={styles.cardExcerpt}>{ringkasan}</span>}
  </a>
);
