import { jadwalAcara } from "@/app/types";

export const zonaSiaran = "Asia/Jakarta";

export interface slotSiaran {
  id: number;
  acara: string;
  mulai: number; // menit sejak 00:00 WIB
  selesai: number; // menit sejak 00:00 WIB, bisa 1440 untuk tengah malam
  labelMulai: string;
  labelSelesai: string;
}

export interface waktuSiaran {
  idHari: number; // 0 = Minggu, sama seperti Date.getDay()
  menit: number; // menit sejak 00:00 WIB
  tahun: number;
  bulan: number; // 0-11
  tanggal: number;
}

const urutanHari = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Waktu sekarang menurut WIB, tidak tergantung zona waktu server/browser. */
export function getWaktuSiaran(now: Date = new Date()): waktuSiaran {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: zonaSiaran,
    weekday: "short",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";

  return {
    idHari: urutanHari.indexOf(get("weekday")),
    menit: Number(get("hour")) * 60 + Number(get("minute")),
    tahun: Number(get("year")),
    bulan: Number(get("month")) - 1,
    tanggal: Number(get("day")),
  };
}

/**
 * Data jam dari API kadang tidak rapi, misalnya "07:O0" (huruf O) atau "21.00".
 * Kembalikan menit sejak 00:00, atau null kalau tidak bisa dibaca.
 */
export function parseJam(jam: string | null | undefined): number | null {
  if (!jam) return null;
  const bersih = jam.trim().replace(/[oO]/g, "0").replace(".", ":");
  const cocok = bersih.match(/^(\d{1,2}):(\d{2})/);
  if (!cocok) return null;
  const h = Number(cocok[1]);
  const m = Number(cocok[2]);
  if (h > 24 || m > 59) return null;
  return h * 60 + m;
}

export function formatMenit(menit: number): string {
  const total = ((menit % 1440) + 1440) % 1440;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}.${String(m).padStart(2, "0")}`;
}

/**
 * Urutkan jadwal dan potong jam yang tumpang tindih supaya setiap slot
 * berakhir paling lambat saat acara berikutnya dimulai.
 */
export function susunJadwal(jadwal: jadwalAcara[] | null | undefined): slotSiaran[] {
  if (!Array.isArray(jadwal)) return [];

  const slot = jadwal
    .map((item, idx) => {
      const mulai = parseJam(item.jam_awal);
      let selesai = parseJam(item.jam_akhir);
      if (mulai === null) return null;
      if (selesai === null) selesai = mulai + 30;
      if (selesai <= mulai) selesai = 1440;
      return {
        id: item.iid ?? (item as unknown as { id?: number }).id ?? idx,
        acara: (item.acara || "").trim(),
        mulai,
        selesai,
      };
    })
    .filter((s): s is NonNullable<typeof s> => s !== null && s.acara.length > 0)
    .sort((a, b) => a.mulai - b.mulai);

  return slot.map((s, idx) => {
    const berikut = slot[idx + 1];
    const selesai = berikut ? Math.min(s.selesai, Math.max(berikut.mulai, s.mulai + 5)) : s.selesai;
    return {
      ...s,
      selesai,
      labelMulai: formatMenit(s.mulai),
      labelSelesai: formatMenit(selesai),
    };
  });
}

export function cariIndexTayang(slot: slotSiaran[], menit: number): number {
  return slot.findIndex((s) => menit >= s.mulai && menit < s.selesai);
}
