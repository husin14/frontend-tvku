import React from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { convert } from "html-to-text";
import type { Locale } from "@/app/dictionaries";
import {
  berita,
  expertise1,
  HomeWhoWeAre,
  kerjasama,
} from "@/app/types";
import { formatDate } from "@/app/utils/dateFormatter";
import { jatengNewsBeritaUrl, jatengNewsUrl } from "@/app/utils/jatengNews";
import { getBerandaCopy } from "@/app/components/beranda/berandaCopy";
import { ScrollRow } from "@/app/components/beranda/ScrollRow";
import { itemPratinjau, PreviewTrigger } from "@/app/components/beranda/PreviewGambar";
import styles from "@/app/components/beranda/beranda.module.css";

const langPrefixOf = (lang: Locale) => (lang === "id" ? "" : `/${lang}`);

const kataKecil = new Set(["in", "of", "and", "the", "di", "dan", "yang", "untuk"]);

/** Data lama ada yang ditulis kapital semua; ubah ke huruf judul supaya nama tempat tetap kapital. */
const kalimat = (teks: string) => {
  const t = (teks || "").trim();
  if (t !== t.toUpperCase()) return t;
  return t
    .toLowerCase()
    .split(" ")
    .map((kata, i) => (i > 0 && kataKecil.has(kata) ? kata : kata.charAt(0).toUpperCase() + kata.slice(1)))
    .join(" ");
};

const SectionTitle: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => (
  <h2 id={id} className={styles.sectionTitle}>
    {children}
  </h2>
);

/* ---------- Berita ---------- */

export const BeritaTerkini: React.FC<{ lang: Locale; data: berita[] }> = ({ lang, data }) => {
  if (!Array.isArray(data) || data.length === 0) return null;
  const copy = getBerandaCopy(lang);
  const [utama, ...lain] = data;
  // Detail berita dibuka di Jateng News, mengikuti perilaku beranda tvku.tv saat ini.
  const href = (item: berita) => jatengNewsBeritaUrl(item.slug || item.id);
  const ringkasan = convert(utama.deskripsi || "", {
    wordwrap: false,
    selectors: [
      { selector: "img", format: "skip" },
      { selector: "a", options: { ignoreHref: true } },
    ],
  });

  return (
    <section className={`${styles.section} ${styles.sectionAwan}`} aria-labelledby="judul-berita">
      <div className={styles.wrap}>
        <div className={styles.sectionHead}>
          <SectionTitle id="judul-berita">{copy.berita}</SectionTitle>
          <a className={styles.textLink} href={jatengNewsUrl}>
            {copy.semuaBerita}
          </a>
        </div>

        <div className={styles.newsGrid}>
          <article className={styles.lead}>
            <a href={href(utama)}>
              <div className={styles.media}>
                <Image
                  src={utama.cover}
                  alt=""
                  fill
                  sizes="(min-width: 1200px) 680px, (min-width: 992px) 56vw, 100vw"
                />
              </div>
              <h3 className={styles.leadTitle}>{utama.judul}</h3>
            </a>
            <p className={styles.excerpt}>{ringkasan}</p>
            <p className={styles.meta}>
              {utama.kategori?.nama && <span className={styles.metaCategory}>{utama.kategori.nama}</span>}
              <time dateTime={utama.waktu}>{formatDate(utama.waktu, lang)}</time>
              <span>{copy.dilihat(utama.open ?? 0)}</span>
            </p>
          </article>

          <ul className={styles.newsList}>
            {lain.slice(0, 5).map((item) => (
              <li className={styles.newsItem} key={item.id}>
                <a href={href(item)}>
                  <div className={styles.media}>
                    <Image src={item.cover} alt="" fill sizes="168px" />
                  </div>
                  <div>
                    <h3 className={styles.newsTitle}>{item.judul}</h3>
                    <p className={styles.meta}>
                      <time dateTime={item.waktu}>{formatDate(item.waktu, lang)}</time>
                    </p>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

/* ---------- Program (poster lokal di public/images/program) ---------- */

export const ProgramTvku: React.FC<{ lang: Locale }> = ({ lang }) => {
  const copy = getBerandaCopy(lang);
  const langPrefix = langPrefixOf(lang);
  const items: itemPratinjau[] = copy.programList.map((p) => ({
    src: `/images/program/${p.file}.webp`,
    alt: `Poster ${p.nama}`,
    caption: `${p.nama}, ${p.jadwal}`,
  }));

  return (
    <section id="program" className={styles.section} aria-labelledby="judul-program">
      <div className={styles.wrap}>
        <ScrollRow
          lang={lang}
          heading={
            <div>
              <SectionTitle id="judul-program">{copy.program}</SectionTitle>
              <p className={styles.sectionLede}>{copy.programLede}</p>
            </div>
          }
          extra={
            <a className={styles.controlButton} href={`${langPrefix}/program`}>
              {copy.semuaProgram}
            </a>
          }
          trackClassName={styles.posterTrack}
          label={copy.program}
        >
          {copy.programList.map((p, idx) => (
            <li key={p.file}>
              <PreviewTrigger
                items={items}
                index={idx}
                label={copy.pratinjau.buka(p.nama)}
                className={styles.programPoster}
              >
                <Image
                  src={items[idx].src}
                  alt={items[idx].alt}
                  fill
                  sizes="(min-width: 992px) 230px, (min-width: 576px) 33vw, 62vw"
                />
              </PreviewTrigger>
              <p className={styles.programName}>{p.nama}</p>
              <p className={styles.programTime}>{p.jadwal}</p>
            </li>
          ))}
        </ScrollRow>
      </div>
    </section>
  );
};

/* ---------- Penghargaan ---------- */

export const PenghargaanTvku: React.FC<{ lang: Locale }> = ({ lang }) => {
  const copy = getBerandaCopy(lang);
  const poster: itemPratinjau[] = [
    { src: "/images/penghargaan-kpid-2025.webp", alt: copy.posterPenghargaanAlt, caption: copy.posterPenghargaanAlt },
  ];

  return (
    <section className={`${styles.section} ${styles.sectionDongker}`} aria-labelledby="judul-penghargaan">
      <div className={`${styles.wrap} ${styles.awardsGrid}`}>
        <div>
          <SectionTitle id="judul-penghargaan">{copy.penghargaanTitle}</SectionTitle>
          <p className={styles.sectionLede}>{copy.penghargaanLede}</p>
          <PreviewTrigger
            items={poster}
            index={0}
            label={copy.pratinjau.buka(copy.posterPenghargaanAlt)}
            className={styles.awardPoster}
          >
            <Image src={poster[0].src} alt={poster[0].alt} fill sizes="(min-width: 992px) 300px, 70vw" />
          </PreviewTrigger>
        </div>
        <ul className={styles.awardList}>
          {copy.penghargaan.map((p) => (
            <li key={p.judul}>
              <p className={styles.awardTitle}>{p.judul}</p>
              <p className={styles.awardYears}>
                {p.tahun.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

/* ---------- Tentang + kantor dan studio ---------- */

export const TentangTvku: React.FC<{ lang: Locale; data?: HomeWhoWeAre }> = ({ lang, data }) => {
  const copy = getBerandaCopy(lang);
  const fotoKantor: itemPratinjau[] = copy.ruang.map((r) => ({
    src: `/images/kantor/${r.file}.webp`,
    alt: `${r.nama} TVKU`,
    caption: r.nama,
  }));

  return (
    <section className={`${styles.section} ${styles.sectionAwan}`} aria-labelledby="judul-tentang">
      <div className={styles.wrap}>
        <div className={styles.aboutGrid}>
          <div>
            <SectionTitle id="judul-tentang">{copy.tentang}</SectionTitle>
            {data?.deskripsi && <p className={styles.aboutText}>{data.deskripsi}</p>}
          </div>

          <div className={styles.aboutPrinciples}>
            <figure className={styles.motto}>
              <figcaption>{copy.mottoLabel}</figcaption>
              <blockquote>{copy.motto}</blockquote>
            </figure>
            <dl className={styles.visiMisi}>
              <div>
                <dt>{copy.visiLabel}</dt>
                <dd>{copy.visi}</dd>
              </div>
              <div>
                <dt>{copy.misiLabel}</dt>
                <dd>{copy.misi}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className={styles.kantor} role="group" aria-labelledby="judul-kantor">
          <div className={styles.sectionHead}>
            <div>
              <h3 id="judul-kantor" className={styles.sectionTitle}>
                {copy.kantorTitle}
              </h3>
              <p className={styles.sectionLede}>{copy.kantorLede}</p>
            </div>
          </div>
          <ul className={styles.kantorGrid}>
            {copy.ruang.map((r, idx) => (
              <li key={r.file}>
                <figure className={styles.kantorItem}>
                  <PreviewTrigger
                    items={fotoKantor}
                    index={idx}
                    label={copy.pratinjau.buka(r.nama)}
                    className={styles.kantorPhoto}
                  >
                    <Image
                      src={fotoKantor[idx].src}
                      alt={fotoKantor[idx].alt}
                      fill
                      sizes="(min-width: 1200px) 290px, (min-width: 992px) 24vw, 50vw"
                    />
                  </PreviewTrigger>
                  <figcaption>{r.nama}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

/* ---------- Beriklan & kerja sama ---------- */

type IklanProps = {
  lang: Locale;
  layanan: expertise1[];
  mitra?: kerjasama[];
};

export const IklanKerjaSama: React.FC<IklanProps> = ({ lang, layanan, mitra }) => {
  const copy = getBerandaCopy(lang);
  const langPrefix = langPrefixOf(lang);
  const dmadUrl = process.env.NEXT_PUBLIC_DMAD_URL || "https://dmadev.tvku.tv/";
  const marketingUrl = process.env.NEXT_PUBLIC_MARKETING_URL || "https://marketingdev.tvku.tv/";
  // Data dari admin (kerjasama-public) dipakai bila sudah diisi; bila kosong, pakai logo mitra yang sudah ada.
  const dariApi = (mitra ?? []).filter((m) => Boolean(m.gambar));
  const daftarMitra =
    dariApi.length > 0
      ? dariApi.map((m) => ({ key: `api-${m.id}`, gambar: m.gambar, nama: m.nama || copy.mitra, link: m.link }))
      : copy.mitraList.map((m) => ({
          key: m.file,
          gambar: `/images/kerjasamaygterjalin/${m.file}.png`,
          nama: m.nama,
          link: null as string | null,
        }));

  const aksi = [
    { href: marketingUrl, title: copy.salesTitle, desc: copy.salesDesc, external: true },
    { href: dmadUrl, title: copy.dmadTitle, desc: copy.dmadDesc, external: true },
    { href: `${langPrefix}/contact`, title: copy.kontakTitle, desc: copy.kontakDesc, external: false },
  ];

  return (
    <section className={styles.section} aria-labelledby="judul-iklan">
      <div className={styles.wrap}>
        <div className={styles.adGrid}>
          <div>
            <SectionTitle id="judul-iklan">{copy.iklan}</SectionTitle>
            <p className={styles.sectionLede}>{copy.iklanLede}</p>
            <div className={styles.actions}>
              {aksi.map((a) => (
                <a
                  key={a.title}
                  className={styles.action}
                  href={a.href}
                  {...(a.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  <span>
                    <span className={styles.actionTitle}>{a.title}</span>
                    <span className={styles.actionDesc}>{a.desc}</span>
                  </span>
                  <ArrowUpRight className={styles.actionIcon} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div className={styles.adAside}>
            <div>
              <h3 className={styles.subHeading}>{copy.jangkauanTitle}</h3>
              <p className={styles.coverage}>{copy.jangkauanDesc}</p>
            </div>

            <div>
              <h3 className={styles.subHeading}>{copy.digitalTitle}</h3>
              <dl className={styles.digitalStats}>
                {copy.digital.map((d) => (
                  <div key={d.label}>
                    <dt>{d.label}</dt>
                    <dd>{d.nilai}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {layanan.length > 0 && (
              <div>
                <h3 className={styles.subHeading}>{copy.layanan}</h3>
                <dl className={styles.services}>
                  {layanan.map((l) => (
                    <div key={l.id}>
                      <dt>{kalimat(l.judul)}</dt>
                      {l.deskripsi && <dd>{l.deskripsi}</dd>}
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>

        <div className={styles.mitra}>
          <h3 className={styles.subHeading}>{copy.mitraTitle}</h3>
          <p className={styles.mitraLede}>{copy.mitraLede}</p>
          <ul className={styles.mitraGrid}>
            {daftarMitra.map((m) => {
              const isi = (
                <>
                  <span className={styles.mitraLogo}>
                    <Image src={m.gambar} alt={`Logo ${m.nama}`} fill sizes="160px" />
                  </span>
                  <span className={styles.mitraName}>{m.nama}</span>
                </>
              );
              return (
                <li key={m.key}>
                  {m.link ? (
                    <a className={styles.mitraItem} href={m.link} target="_blank" rel="noopener noreferrer">
                      {isi}
                    </a>
                  ) : (
                    <div className={styles.mitraItem}>{isi}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
};
