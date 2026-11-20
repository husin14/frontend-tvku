import { NextRequest } from "next/server";
import { buatInstruksiDira } from "@/app/utils/dira/instruksiDira";

/*
 * Endpoint chat "Tanya Dira" (POST /api/dira).
 * Kunci Gemini hanya dibaca di server dari GEMINI_API_KEY, tidak pernah dikirim ke browser.
 * Balasan dialirkan sebagai teks biasa (streaming) supaya jawaban muncul sedikit demi sedikit.
 */

export const dynamic = "force-dynamic";

const modelBawaan = "gemini-3.5-flash-lite";
const maksPesan = 16; // riwayat yang dikirim ke model
const maksKarakter = 800; // panjang satu pesan pengguna

// Batas pemakaian sederhana per IP (di memori server): 20 pertanyaan per 10 menit.
const jendelaMs = 10 * 60 * 1000;
const batasPerJendela = 20;
const pemakaian = new Map<string, number[]>();

function lewatBatas(ip: string): boolean {
  const sekarang = Date.now();
  const riwayat = (pemakaian.get(ip) ?? []).filter((t) => sekarang - t < jendelaMs);
  if (riwayat.length >= batasPerJendela) {
    pemakaian.set(ip, riwayat);
    return true;
  }
  riwayat.push(sekarang);
  pemakaian.set(ip, riwayat);
  // Bersihkan entri lama sesekali agar Map tidak terus membesar.
  if (pemakaian.size > 5000) {
    for (const [k, v] of pemakaian) if (v.every((t) => sekarang - t >= jendelaMs)) pemakaian.delete(k);
  }
  return false;
}

// Cache jawaban untuk pertanyaan pembuka yang sama (misal tombol saran), 5 menit.
// Gemini kadang butuh beberapa detik sebelum kata pertama; pertanyaan umum jadi bisa dijawab seketika.
const cacheJawabanMs = 5 * 60 * 1000;
const cacheJawaban = new Map<string, { teks: string; waktu: number }>();

function kunciPertanyaan(teks: string) {
  return teks
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function ambilCacheJawaban(kunci: string) {
  const isi = cacheJawaban.get(kunci);
  if (isi && Date.now() - isi.waktu < cacheJawabanMs) return isi.teks;
  if (isi) cacheJawaban.delete(kunci);
  return null;
}

function simpanCacheJawaban(kunci: string, teks: string) {
  if (cacheJawaban.size >= 200) {
    const tertua = cacheJawaban.keys().next().value;
    if (tertua !== undefined) cacheJawaban.delete(tertua);
  }
  cacheJawaban.set(kunci, { teks, waktu: Date.now() });
}

const headerTeks = {
  "Content-Type": "text/plain; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

interface pesanMasuk {
  role: "user" | "assistant";
  text: string;
}

function galat(status: number, pesan: string) {
  return Response.json({ error: pesan }, { status });
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return galat(503, "Dira belum diaktifkan. Silakan hubungi TVKU di WhatsApp +62 882-3285-3831.");
  }

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "lokal";
  if (lewatBatas(ip)) {
    return galat(429, "Pertanyaanmu sudah banyak sekali. Coba lagi beberapa menit lagi, ya.");
  }

  let body: { messages?: pesanMasuk[] };
  try {
    body = await req.json();
  } catch {
    return galat(400, "Format pesan tidak dikenali.");
  }

  const pesan = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.text === "string" && m.text.trim())
    .slice(-maksPesan)
    .map((m) => ({ role: m.role, text: m.text.trim().slice(0, maksKarakter) }));

  // Gemini mewajibkan percakapan diawali pesan pengguna dan diakhiri pesan pengguna.
  while (pesan.length > 0 && pesan[0].role !== "user") pesan.shift();
  if (pesan.length === 0 || pesan[pesan.length - 1].role !== "user") {
    return galat(400, "Tulis pertanyaanmu dulu, ya.");
  }

  // Pertanyaan pembuka yang sama dalam 5 menit terakhir: kirim jawaban dari cache.
  const kunciCache = pesan.length === 1 ? kunciPertanyaan(pesan[0].text) : null;
  const dariCache = kunciCache ? ambilCacheJawaban(kunciCache) : null;
  if (dariCache) {
    return new Response(dariCache, { headers: { ...headerTeks, "X-Dira-Cache": "hit" } });
  }

  const model = process.env.GEMINI_MODEL || modelBawaan;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`;

  let respons: Response;
  try {
    respons = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: await buatInstruksiDira() }] },
        contents: pesan.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.text }] })),
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 700,
          // Dira menjawab pertanyaan umum; berpikir minimal mempercepat kata pertama.
          thinkingConfig: { thinkingLevel: "minimal" },
        },
      }),
    });
  } catch (err) {
    console.error("[Dira] Gagal menghubungi Gemini:", err);
    return galat(502, "Dira sedang tidak bisa dihubungi. Coba lagi sebentar lagi.");
  }

  if (!respons.ok || !respons.body) {
    const detail = await respons.text().catch(() => "");
    console.error(`[Dira] Gemini membalas ${respons.status}:`, detail.slice(0, 500));
    const pesanGalat =
      respons.status === 429
        ? "Dira sedang menerima banyak pertanyaan. Coba lagi sebentar lagi."
        : "Dira sedang mengalami kendala. Coba lagi sebentar lagi.";
    return galat(502, pesanGalat);
  }

  // Ubah aliran SSE Gemini menjadi aliran teks biasa untuk browser.
  const pembaca = respons.body.getReader();
  const dekoder = new TextDecoder();
  const enkoder = new TextEncoder();
  let sisa = "";
  let jawabanLengkap = "";

  const aliran = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { done, value } = await pembaca.read();
      if (done) {
        if (kunciCache && jawabanLengkap.trim()) simpanCacheJawaban(kunciCache, jawabanLengkap);
        controller.close();
        return;
      }
      sisa += dekoder.decode(value, { stream: true });
      const baris = sisa.split("\n");
      sisa = baris.pop() ?? "";
      for (const b of baris) {
        const isi = b.trim();
        if (!isi.startsWith("data:")) continue;
        try {
          const json = JSON.parse(isi.slice(5).trim());
          const teks = (json?.candidates?.[0]?.content?.parts ?? [])
            .map((p: { text?: string }) => p.text ?? "")
            .join("");
          if (teks) {
            jawabanLengkap += teks;
            controller.enqueue(enkoder.encode(teks));
          }
        } catch {
          // potongan data yang tidak lengkap diabaikan
        }
      }
    },
    cancel() {
      pembaca.cancel().catch(() => {});
    },
  });

  return new Response(aliran, { headers: { ...headerTeks, "X-Dira-Cache": "miss" } });
}
