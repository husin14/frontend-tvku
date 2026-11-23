"use client";

import { useEffect, useMemo, useState } from "react";
import { jadwalAcara } from "@/app/types";
import { cariIndexTayang, getWaktuSiaran, susunJadwal } from "@/app/utils/jadwalSiaran";

/**
 * Jadwal hari ini yang sudah dirapikan, plus acara yang sedang tayang menurut jam WIB.
 * Jam diperbarui tiap 20 detik di browser, jadi status tetap benar walau halaman di-cache.
 */
export function useSiaranSekarang(jadwal: jadwalAcara[], menitAwal: number) {
  const [menit, setMenit] = useState(menitAwal);
  const slot = useMemo(() => susunJadwal(jadwal), [jadwal]);

  useEffect(() => {
    const perbarui = () => setMenit(getWaktuSiaran().menit);
    perbarui();
    const timer = window.setInterval(perbarui, 20000);
    return () => window.clearInterval(timer);
  }, []);

  const idxTayang = cariIndexTayang(slot, menit);
  const tayang = idxTayang >= 0 ? slot[idxTayang] : null;

  return { slot, menit, idxTayang, tayang };
}
