// Berita TVKU dibaca di portal Jateng News, sama seperti beranda tvku.tv yang sedang live.
const jatengNewsBase = (process.env.NEXT_PUBLIC_JATENGNEWS_URL || "https://jateng.news").replace(/\/+$/, "");

/** Halaman utama Jateng News (dipakai untuk "Semua berita"). */
export const jatengNewsUrl = `${jatengNewsBase}/`;

/** Halaman detail berita di Jateng News: /show/{slug}, dengan id sebagai cadangan bila slug kosong. */
export function jatengNewsBeritaUrl(slugAtauId: string | number): string {
  return `${jatengNewsBase}/show/${encodeURIComponent(String(slugAtauId))}`;
}
