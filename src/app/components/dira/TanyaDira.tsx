"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Send, X } from "lucide-react";
import { fontVariables } from "@/app/fonts";
import { eventBukaDira } from "@/app/utils/dira/bukaDira";
import styles from "@/app/components/dira/tanyaDira.module.css";

interface pesanChat {
  role: "user" | "assistant";
  text: string;
}

const kunciSimpan = "tvku-dira-percakapan";

const teks = {
  id: {
    buka: "Buka chat Tanya Dira",
    tutup: "Tutup chat",
    label: "Tanya Dira",
    peran: "Asisten virtual TVKU",
    sapaan:
      "Halo, saya Dira, asisten virtual TVKU. Saya bisa bantu soal jadwal acara, program, cara menonton, beriklan, atau kontak TVKU. Mau tanya apa?",
    saran: [
      "Acara apa yang sedang tayang?",
      "Program TVKU apa saja?",
      "Bagaimana cara pasang iklan?",
      "Di mana kantor TVKU?",
    ],
    placeholder: "Tulis pertanyaan untuk Dira",
    kirim: "Kirim pertanyaan",
    mengetik: "Dira sedang mengetik",
    catatan: "Dira bisa keliru. Untuk hal penting, hubungi TVKU langsung.",
    galatUmum: "Dira sedang tidak bisa menjawab. Coba lagi sebentar lagi.",
    mulaiBaru: "Chat baru",
  },
  en: {
    buka: "Open Ask Dira chat",
    tutup: "Close chat",
    label: "Ask Dira",
    peran: "TVKU virtual assistant",
    sapaan:
      "Hi, I'm Dira, TVKU's virtual assistant. I can help with today's schedule, programs, how to watch, advertising, or contacting TVKU. What would you like to know?",
    saran: ["What's on air now?", "What programs does TVKU have?", "How do I advertise?", "Where is the TVKU office?"],
    placeholder: "Type your question for Dira",
    kirim: "Send question",
    mengetik: "Dira is typing",
    catatan: "Dira can make mistakes. For important matters, contact TVKU directly.",
    galatUmum: "Dira can't answer right now. Please try again shortly.",
    mulaiBaru: "New chat",
  },
};

// Kartu QR pendaftaran UDINUS lewat mitra TVKU (kode M01736). Dira menulis penanda ini
// di baris tersendiri saat ditanya cara mendaftar kuliah di UDINUS.
const penandaQrUdinus = "[[QR_DAFTAR_UDINUS]]";
const urlDaftarUdinus =
  "https://daftar.dinus.ac.id/M01736?utm_source=mitra-admisi&utm_medium=kemitraan&utm_content=mitra";

function KartuQrUdinus() {
  return (
    <a className={styles.qrCard} href={urlDaftarUdinus} target="_blank" rel="noopener noreferrer">
      <Image
        src="/images/dira/qr-daftar-udinus.png"
        alt="QR code pendaftaran mahasiswa baru UDINUS lewat mitra TVKU, kode M01736"
        width={394}
        height={588}
        unoptimized
      />
      <span>Pindai QR atau klik untuk mendaftar</span>
    </a>
  );
}

/** Tampilkan teks jawaban: paragraf, daftar berpoin, **tebal**, tautan, dan kartu QR pendaftaran. */
function TeksJawaban({ isi: isiMentah }: { isi: string }) {
  // Saat jawaban masih mengalir, sembunyikan penanda yang baru tertulis sebagian (misal "[[QR_DA").
  const isi = isiMentah.replace(/\[\[[A-Z_]*\]?$/, "");
  const sebaris = (baris: string, kunci: string) => {
    const bagian = baris.split(/(\*\*[^*]+\*\*|https?:\/\/[^\s)]+)/g).filter(Boolean);
    return bagian.map((b, i) => {
      if (b.startsWith("**") && b.endsWith("**")) return <strong key={`${kunci}-${i}`}>{b.slice(2, -2)}</strong>;
      if (/^https?:\/\//.test(b)) {
        const url = b.replace(/[.,;:]+$/, "");
        const ekor = b.slice(url.length);
        return (
          <React.Fragment key={`${kunci}-${i}`}>
            <a href={url} target="_blank" rel="noopener noreferrer">
              {url.replace(/^https?:\/\//, "").replace(/[?#].*$/, "").replace(/\/$/, "")}
            </a>
            {ekor}
          </React.Fragment>
        );
      }
      return <React.Fragment key={`${kunci}-${i}`}>{b}</React.Fragment>;
    });
  };

  const blok: React.ReactNode[] = [];
  let daftar: string[] = [];
  const tutupDaftar = (k: number) => {
    if (daftar.length) {
      blok.push(
        <ul key={`ul-${k}`}>
          {daftar.map((d, i) => (
            <li key={i}>{sebaris(d, `li-${k}-${i}`)}</li>
          ))}
        </ul>
      );
      daftar = [];
    }
  };
  let qrSudahTampil = false;
  isi.split("\n").forEach((barisAsli, k) => {
    let baris = barisAsli;
    if (baris.includes(penandaQrUdinus)) {
      tutupDaftar(k);
      if (!qrSudahTampil) {
        blok.push(<KartuQrUdinus key={`qr-${k}`} />);
        qrSudahTampil = true;
      }
      baris = baris.split(penandaQrUdinus).join("").trim();
      if (!baris) return;
    }
    const poin = baris.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (poin) {
      daftar.push(poin[1]);
      return;
    }
    tutupDaftar(k);
    if (baris.trim()) blok.push(<p key={`p-${k}`}>{sebaris(baris, `p-${k}`)}</p>);
  });
  tutupDaftar(-1);
  return <>{blok}</>;
}

export default function TanyaDira() {
  const pathname = usePathname() || "/";
  const t = teks[pathname.startsWith("/en") ? "en" : "id"];
  const [terbuka, setTerbuka] = useState(false);
  const [pesan, setPesan] = useState<pesanChat[]>([]);
  const [input, setInput] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const tombolRef = useRef<HTMLButtonElement>(null);
  const batalRef = useRef<AbortController | null>(null);

  // Percakapan disimpan selama tab terbuka (sessionStorage), hanya di browser pengunjung.
  useEffect(() => {
    try {
      const simpan = sessionStorage.getItem(kunciSimpan);
      if (simpan) setPesan(JSON.parse(simpan));
    } catch {
      /* penyimpanan tidak tersedia: mulai kosong */
    }
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(kunciSimpan, JSON.stringify(pesan.slice(-30)));
    } catch {
      /* abaikan */
    }
  }, [pesan]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [pesan, memuat, terbuka]);

  useEffect(() => {
    if (terbuka) inputRef.current?.focus();
  }, [terbuka]);

  // Tombol lain di halaman (mis. halaman Kontak) bisa membuka Dira lewat event ini.
  useEffect(() => {
    const buka = () => setTerbuka(true);
    window.addEventListener(eventBukaDira, buka);
    return () => window.removeEventListener(eventBukaDira, buka);
  }, []);

  const tutup = useCallback(() => {
    setTerbuka(false);
    tombolRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!terbuka) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && tutup();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [terbuka, tutup]);

  const kirim = async (teksPertanyaan: string) => {
    const tanya = teksPertanyaan.trim();
    if (!tanya || memuat) return;
    setGalat(null);
    setInput("");
    const riwayat: pesanChat[] = [...pesan, { role: "user", text: tanya }];
    setPesan([...riwayat, { role: "assistant", text: "" }]);
    setMemuat(true);

    const batal = new AbortController();
    batalRef.current = batal;
    try {
      const res = await fetch("/api/dira", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: riwayat }),
        signal: batal.signal,
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || t.galatUmum);
      }
      const pembaca = res.body.getReader();
      const dekoder = new TextDecoder();
      let jawaban = "";
      for (;;) {
        const { done, value } = await pembaca.read();
        if (done) break;
        jawaban += dekoder.decode(value, { stream: true });
        setPesan([...riwayat, { role: "assistant", text: jawaban }]);
      }
      if (!jawaban.trim()) throw new Error(t.galatUmum);
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setPesan(riwayat.slice(0, -1));
      setInput(tanya);
      setGalat((err as Error).message || t.galatUmum);
    } finally {
      setMemuat(false);
      batalRef.current = null;
    }
  };

  const mulaiBaru = () => {
    batalRef.current?.abort();
    setPesan([]);
    setGalat(null);
    setMemuat(false);
    inputRef.current?.focus();
  };

  const terakhirKosong = memuat && pesan[pesan.length - 1]?.role === "assistant" && !pesan[pesan.length - 1]?.text;

  return (
    <div className={`${fontVariables} ${styles.dira}`}>
      {!terbuka && (
        <button
          ref={tombolRef}
          type="button"
          className={styles.launcher}
          onClick={() => setTerbuka(true)}
          aria-label={t.buka}
          aria-haspopup="dialog"
        >
          <span className={styles.launcherAvatar}>
            <Image src="/images/dira/dira-bust.webp" alt="" fill sizes="56px" />
            <span className={styles.launcherOnline} aria-hidden="true" />
          </span>
          <span className={styles.launcherText}>
            <span className={styles.launcherLabel}>{t.label}</span>
            <span className={styles.launcherSub}>{t.peran}</span>
          </span>
        </button>
      )}

      {terbuka && (
        <section className={styles.panel} role="dialog" aria-modal="false" aria-labelledby="judul-dira">
          <header className={styles.header}>
            <span className={styles.avatar}>
              <Image src="/images/dira/dira-bust.webp" alt="" fill sizes="44px" />
            </span>
            <div className={styles.headerText}>
              <h2 id="judul-dira">Dira</h2>
              <p>
                <span className={styles.onlineDot} aria-hidden="true" />
                {t.peran}
              </p>
            </div>
            {pesan.length > 0 && (
              <button type="button" className={styles.headerLink} onClick={mulaiBaru}>
                {t.mulaiBaru}
              </button>
            )}
            <button type="button" className={styles.iconButton} onClick={tutup} aria-label={t.tutup}>
              <X aria-hidden="true" />
            </button>
          </header>

          <div ref={listRef} className={styles.messages} aria-live="polite">
            <div className={`${styles.bubble} ${styles.bubbleDira}`}>
              <p>{t.sapaan}</p>
            </div>

            {pesan.length === 0 && (
              <div className={styles.saran}>
                {t.saran.map((s) => (
                  <button key={s} type="button" onClick={() => kirim(s)}>
                    {s}
                  </button>
                ))}
              </div>
            )}

            {pesan.map((m, i) =>
              m.role === "assistant" && !m.text ? null : (
                <div key={i} className={`${styles.bubble} ${m.role === "user" ? styles.bubbleUser : styles.bubbleDira}`}>
                  {m.role === "user" ? <p>{m.text}</p> : <TeksJawaban isi={m.text} />}
                </div>
              )
            )}

            {terakhirKosong && (
              <div className={`${styles.bubble} ${styles.bubbleDira} ${styles.typing}`} aria-label={t.mengetik}>
                <span />
                <span />
                <span />
              </div>
            )}

            {galat && (
              <p className={styles.error} role="alert">
                {galat}
              </p>
            )}
          </div>

          <form
            className={styles.composer}
            onSubmit={(e) => {
              e.preventDefault();
              kirim(input);
            }}
          >
            <textarea
              ref={inputRef}
              value={input}
              rows={1}
              maxLength={800}
              placeholder={t.placeholder}
              aria-label={t.placeholder}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  kirim(input);
                }
              }}
            />
            <button type="submit" className={styles.send} disabled={!input.trim() || memuat} aria-label={t.kirim}>
              <Send aria-hidden="true" />
            </button>
          </form>
          <p className={styles.note}>{t.catatan}</p>
        </section>
      )}
    </div>
  );
}
