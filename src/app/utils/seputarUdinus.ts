import { convert } from "html-to-text";
import { SeputarUdinusSlide } from "@/app/types";

/** Thumbnail lama hanya berisi nama file; yang baru sudah berupa URL lengkap. */
export const thumbSeputar = (thumbnail: string) =>
  thumbnail.startsWith("http") ? thumbnail : `https://tvku.tv/storage/sptudinus/${thumbnail}`;

/** Ambil ID video dari berbagai bentuk tautan YouTube (watch, youtu.be, embed, shorts, live). */
export const youtubeIdDari = (link: string | null | undefined): string | null => {
  if (!link) return null;
  const cocok = link.match(
    /(?:youtube(?:-nocookie)?\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?|shorts|live)\/|.*[?&]v=)|youtu\.be\/)([^"&?/ ]{11})/i
  );
  return cocok ? cocok[1] : null;
};

/** Deskripsi dari admin berupa HTML dengan gaya inline; ubah ke paragraf teks biasa. */
export const paragrafDeskripsi = (html: string | null | undefined): string[] =>
  convert(html || "", {
    wordwrap: false,
    selectors: [
      { selector: "a", options: { ignoreHref: true } },
      { selector: "img", format: "skip" },
    ],
  })
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);

/** Judul dari admin kadang diawali spasi atau ditulis kapital semua sebagian; cukup dirapikan spasinya. */
export const judulVideo = (s: Pick<SeputarUdinusSlide, "teks">) => (s.teks || "").replace(/\s+/g, " ").trim();
