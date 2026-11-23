"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Instagram, Mail, MapPin, MessageCircle, Phone, Youtube } from "lucide-react";
import apiClient from "@/app/utils/apiClient";
import { fontVariables } from "@/app/fonts";
import { jatengNewsUrl } from "@/app/utils/jatengNews";
import styles from "@/app/components/footer.module.css";

type socialPlatform = "youtube" | "instagram" | "tiktok";

interface socialLink {
  platform: socialPlatform;
  url: string;
}

const urutanSosial: socialPlatform[] = ["youtube", "instagram", "tiktok"];

// Akun resmi dari Company Profile TVKU 2025; dipakai bila API tautan sosial belum tersedia.
const sosialBawaan: socialLink[] = [
  { platform: "youtube", url: "https://www.youtube.com/@tvkuch49udinus" },
  { platform: "instagram", url: "https://www.instagram.com/tvku_smg" },
  { platform: "tiktok", url: "https://www.tiktok.com/@tvku_smg" },
];

const teks = {
  id: {
    tagline: "Co-creation TV dari Semarang: televisi lokal yang berdampak dan memberdayakan, sejak 2003.",
    perusahaan: "PT Televisi Kampus Universitas Dian Nuswantoro",
    jelajahi: "Jelajahi",
    layanan: "Layanan",
    kontak: "Kontak",
    beranda: "Beranda",
    berita: "Berita",
    program: "Program",
    seputarUdinus: "Seputar Udinus",
    live: "Live streaming",
    hubungi: "Hubungi kami",
    dmad: "Digital marketing",
    sales: "Iklan dan sales",
    hakCipta: (t: number) => `© ${t} TVKU Semarang. Hak cipta dilindungi.`,
    alamat: "Gedung E lantai 2, Universitas Dian Nuswantoro, Jl. Nakula I No. 5-11, Semarang 50131",
    wa: "WhatsApp",
  },
  en: {
    tagline: "Co-creation TV from Semarang: local television that makes an impact and empowers, since 2003.",
    perusahaan: "PT Televisi Kampus Universitas Dian Nuswantoro",
    jelajahi: "Explore",
    layanan: "Services",
    kontak: "Contact",
    beranda: "Home",
    berita: "News",
    program: "Programs",
    seputarUdinus: "Around Udinus",
    live: "Live streaming",
    hubungi: "Contact us",
    dmad: "Digital marketing",
    sales: "Advertising and sales",
    hakCipta: (t: number) => `© ${t} TVKU Semarang. All rights reserved.`,
    alamat: "Building E, 2nd floor, Universitas Dian Nuswantoro, Jl. Nakula I No. 5-11, Semarang 50131",
    wa: "WhatsApp",
  },
};

const namaPlatform: Record<socialPlatform, string> = {
  youtube: "YouTube",
  instagram: "Instagram",
  tiktok: "TikTok",
};

function IkonSosial({ platform }: { platform: socialPlatform }) {
  if (platform === "youtube") return <Youtube aria-hidden="true" />;
  if (platform === "instagram") return <Instagram aria-hidden="true" />;
  // lucide-react tidak punya ikon TikTok; pakai logo sederhana.
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.27 0 .53.04.78.12V9.75a5.7 5.7 0 1 0 4.92 5.65V9.01a7.3 7.3 0 0 0 4.3 1.38V7.3a4.27 4.27 0 0 1-3.2-1.48Z" />
    </svg>
  );
}

function Footer() {
  const pathname = usePathname() || "/";
  const lang = pathname.startsWith("/en") ? "en" : "id";
  const t = teks[lang];
  const langPrefix = lang === "id" ? "" : "/en";
  const dmadUrl = process.env.NEXT_PUBLIC_DMAD_URL || "https://dmadev.tvku.tv/";
  const marketingUrl = process.env.NEXT_PUBLIC_MARKETING_URL || "https://marketingdev.tvku.tv/";
  const [sosial, setSosial] = useState<socialLink[]>(sosialBawaan);

  // Tautan media sosial dikelola dari API; kalau API belum tersedia, pakai akun resmi bawaan.
  useEffect(() => {
    const ambilSosial = async () => {
      try {
        const res = await apiClient.get("/social-media-links");
        const data = res.data?.data;
        if (Array.isArray(data) && data.length > 0) setSosial(data);
      } catch (err) {
        console.error("Gagal memuat tautan media sosial:", err);
      }
    };
    ambilSosial();
  }, []);

  const tautanSosial = urutanSosial
    .map((p) => sosial.find((s) => s.platform === p))
    .filter((s): s is socialLink => Boolean(s?.url));

  return (
    <footer className={`${fontVariables} ${styles.footer}`}>
      <div className={styles.wrap}>
        <div className={styles.grid}>
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={styles.logo} src="/images/tvkuwhite2x.png" alt="TVKU" width={250} height={200} />
            <p className={styles.tagline}>{t.tagline}</p>
            {tautanSosial.length > 0 && (
              <ul className={styles.social}>
                {tautanSosial.map((s) => (
                  <li key={s.platform}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`TVKU di ${namaPlatform[s.platform]}`}
                    >
                      <IkonSosial platform={s.platform} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <nav aria-label={t.jelajahi}>
            <h2 className={styles.colTitle}>{t.jelajahi}</h2>
            <ul className={styles.links}>
              <li><a href={`${langPrefix}/`}>{t.beranda}</a></li>
              <li><a href={jatengNewsUrl}>{t.berita}</a></li>
              <li><a href={`${langPrefix}/program`}>{t.program}</a></li>
              <li><a href={`${langPrefix}/seputarudinus`}>{t.seputarUdinus}</a></li>
              <li><a href={`${langPrefix}/livestream`}>{t.live}</a></li>
            </ul>
          </nav>

          <nav aria-label={t.layanan}>
            <h2 className={styles.colTitle}>{t.layanan}</h2>
            <ul className={styles.links}>
              <li><a href={marketingUrl} target="_blank" rel="noopener noreferrer">{t.sales}</a></li>
              <li><a href={dmadUrl} target="_blank" rel="noopener noreferrer">{t.dmad}</a></li>
              <li><a href={`${langPrefix}/contact`}>{t.hubungi}</a></li>
            </ul>
          </nav>

          <div>
            <h2 className={styles.colTitle}>{t.kontak}</h2>
            <ul className={styles.contact}>
              <li>
                <MapPin aria-hidden="true" />
                <address>{t.alamat}</address>
              </li>
              <li>
                <Phone aria-hidden="true" />
                <a href="tel:+62243520334">024-3520334</a>
              </li>
              <li>
                <MessageCircle aria-hidden="true" />
                <span>
                  {t.wa}
                  <br />
                  Bertha:{" "}
                  <a href="https://wa.me/6288232853831" target="_blank" rel="noopener noreferrer">+62 882-3285-3831</a>
                  <br />
                  Andita:{" "}
                  <a href="https://wa.me/628112700209" target="_blank" rel="noopener noreferrer">+62 811-2700-209</a>
                </span>
              </li>
              <li>
                <Mail aria-hidden="true" />
                <a href="mailto:tvku.semarang@tvku.tv">tvku.semarang@tvku.tv</a>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>{t.hakCipta(new Date().getFullYear())}</p>
          <p>{t.perusahaan}</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
