import "server-only";
import apiClient from "@/app/utils/apiClient";

/*
 * Cache sederhana di memori server untuk data API TVKU. API membatasi jumlah request (429), jadi:
 * - respons yang masih segar (< 60 detik) dipakai ulang tanpa memanggil API,
 * - kalau API gagal, data terakhir yang berhasil tetap dipakai.
 * Dipakai bersama oleh beranda dan chatbot Dira.
 */
const cacheTtlMs = 60 * 1000;
const cacheApi = new Map<string, { data: unknown; waktu: number }>();

/** Ambil satu endpoint; kalau gagal dan tidak ada cache, kembalikan null. */
export async function ambilDenganCache<T>(url: string, label: string): Promise<T | null> {
  const tersimpan = cacheApi.get(url);
  if (tersimpan && Date.now() - tersimpan.waktu < cacheTtlMs) {
    return tersimpan.data as T;
  }
  try {
    const res = await apiClient.get(url);
    cacheApi.set(url, { data: res.data, waktu: Date.now() });
    return res.data as T;
  } catch (error) {
    console.error(`Gagal memuat ${label}:`, error);
    return (tersimpan?.data as T) ?? null;
  }
}

export type listResponse<T> = { data?: T[] };
