const kataKecil = new Set(["in", "of", "and", "the", "di", "dan", "yang", "untuk"]);

/** Singkatan yang tetap kapital, terutama nama acara di jadwal (KJT, DW TV, COTV, dll.). */
const singkatan = new Set(["tv", "tvku", "kjt", "cotv", "dw", "majt", "bdr", "tve", "fm", "udinus", "r", "t"]);

/** Data lama ada yang ditulis kapital semua; ubah ke huruf judul supaya tetap enak dibaca. */
export const hurufJudul = (teks: string) => {
  const t = (teks || "").replace(/\s+/g, " ").trim();
  if (t !== t.toUpperCase()) return t;
  return t
    .toLowerCase()
    .split(" ")
    .map((kata, i) => {
      if (singkatan.has(kata.replace(/[^a-z]/g, ""))) return kata.toUpperCase();
      if (i > 0 && kataKecil.has(kata)) return kata;
      return kata.charAt(0).toUpperCase() + kata.slice(1);
    })
    .join(" ");
};
