import type {
  EmotionVibe,
  GeminiTtsModel,
  GenerationProgress,
  NarrationLanguage,
  NarrationMode,
  PronunciationRule,
  StudioConfig,
  VoiceCharacter,
} from '../types';
import {
  computeWaveformPeaks,
  decodeApiAudioToPcm,
  encodeMp3_256kbps,
  encodeWavBlob,
  mergePcmSegments,
  type PcmAudioData,
} from '../utils/audioEngine';
import { applyPronunciationRules, splitIntoSmartChunks } from '../utils/chunker';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

const MODE_STYLE_MAP: Record<NarrationMode, string> = {
  Berita:
    'Professional television news anchor broadcast delivery, crisp articulation, objective, credible, well-paced journalistic cadence',
  Dokumenter:
    'National Geographic style documentary narration, immersive, insightful, thoughtful pacing, rich broadcast resonance',
  Sinematik:
    'Epic cinematic trailer and film narration, dramatic depth, atmospheric presence, deliberate pauses and resonant projection',
  Bercerita:
    'Engaging storytelling narration, natural human warmth, expressive phrasing, inviting and conversational flow',
  Iklan:
    'Persuasive TV and radio commercial voice-over, polished broadcast energy, clear call-to-action clarity, memorable inflection',
  Animasi:
    'Expressive animated character voice acting, lively pitch dynamics, playful and vivid theatrical personality',
  Puisi:
    'Poetic and lyrical spoken-word recital, gentle rhythmic cadence, intimate breath control, soulful artistic expression',
};

const EMOTION_STYLE_MAP: Record<EmotionVibe, string> = {
  Netral: 'balanced, natural, and composed emotional tone',
  Tegas: 'firm, authoritative, confident, and decisive tone',
  Tenang: 'calm, soothing, serene, and reassuring tone',
  Ceria: 'cheerful, bright, smiling, and friendly upbeat tone',
  Semangat: 'energetic, enthusiastic, passionate, and inspiring high-energy tone',
  Sedih: 'somber, empathetic, melancholic, and heartfelt gentle tone',
  Marah: 'intense, urgent, stern, and fiercely serious tone',
  Misterius: 'mysterious, suspenseful, intriguing, low and hushed atmospheric tone',
};

const LANGUAGE_STYLE_MAP: Record<NarrationLanguage, string> = {
  id: 'Fluent native Indonesian (Bahasa Indonesia) standard broadcast pronunciation and natural Indonesian intonation',
  en: 'Fluent native English broadcast pronunciation and natural intonation',
};

function getRateDescription(rate: number): string {
  if (rate <= 0.85) return 'slow, deliberate, and unhurried speaking pace';
  if (rate <= 0.95) return 'slightly slower, relaxed and measured speaking pace';
  if (rate < 1.06) return 'natural standard broadcast speaking pace';
  if (rate <= 1.15) return 'slightly brisk, dynamic speaking pace';
  return 'fast, energetic, rapid-fire speaking pace';
}

/**
 * Membangun instruksi gaya (style prompt) terpisah dari teks naskah.
 */
export function buildStyleInstruction(config: {
  mode: NarrationMode;
  emotion: EmotionVibe;
  language: NarrationLanguage;
  speakingRate: number;
}): string {
  return [
    LANGUAGE_STYLE_MAP[config.language],
    MODE_STYLE_MAP[config.mode],
    `Deliver with a ${EMOTION_STYLE_MAP[config.emotion]}`,
    `Use a ${getRateDescription(config.speakingRate)}`,
  ].join('. ') + '.';
}

export class GeminiTtsError extends Error {
  status?: number;
  code?: 'NO_KEY' | 'AUTH_ERROR' | 'QUOTA_EXCEEDED' | 'BAD_REQUEST' | 'NETWORK_ERROR' | 'ABORTED' | 'API_ERROR';

  constructor(
    message: string,
    code?: GeminiTtsError['code'],
    status?: number
  ) {
    super(message);
    this.name = 'GeminiTtsError';
    this.code = code;
    this.status = status;
  }
}

function mapHttpError(status: number, rawBody: string): GeminiTtsError {
  let apiDetail = '';
  try {
    const parsed = JSON.parse(rawBody);
    apiDetail = parsed?.error?.message || '';
  } catch {
    apiDetail = rawBody.slice(0, 200);
  }

  const lower = apiDetail.toLowerCase();

  if (status === 429 || lower.includes('quota') || lower.includes('resource_exhausted') || lower.includes('rate limit')) {
    return new GeminiTtsError(
      'Kuota gratis hari ini habis, coba lagi besok. (HTTP 429 — Batas kuota Free Tier Gemini API telah tercapai. Jika perlu hemat kuota, pastikan memakai model gemini-3.8-flash-lite-tts di Pengaturan.)',
      'QUOTA_EXCEEDED',
      429
    );
  }

  if (
    status === 401 ||
    status === 403 ||
    lower.includes('api key not valid') ||
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied')
  ) {
    return new GeminiTtsError(
      'API Key Gemini tidak valid atau ditolak (HTTP ' +
        status +
        '). Periksa kembali API Key Anda di halaman Pengaturan.',
      'AUTH_ERROR',
      status
    );
  }

  if (status === 404) {
    return new GeminiTtsError(
      `Model TTS tidak ditemukan pada akun API Key ini (HTTP 404). Detail: ${apiDetail || 'Model belum tersedia.'}`,
      'BAD_REQUEST',
      404
    );
  }

  return new GeminiTtsError(
    `Gagal memanggil Gemini TTS API (HTTP ${status})${apiDetail ? `: ${apiDetail}` : '.'}`,
    'API_ERROR',
    status
  );
}

interface GenerateSingleChunkParams {
  apiKey: string;
  model: GeminiTtsModel;
  text: string;
  voiceName: string;
  styleInstruction: string;
  signal?: AbortSignal;
}

/**
 * Memanggil endpoint Gemini generateContent dengan responseModalities: ["AUDIO"]
 * dan speechMetadata.style terpisah dari teks naskah.
 */
export async function synthesizeSingleSegment({
  apiKey,
  model,
  text,
  voiceName,
  styleInstruction,
  signal,
}: GenerateSingleChunkParams): Promise<PcmAudioData> {
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    throw new GeminiTtsError(
      'API Key Gemini belum diisi. Buka menu Pengaturan terlebih dahulu untuk memasukkan API Key Gemini gratis Anda.',
      'NO_KEY'
    );
  }

  const endpoint = `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cleanKey)}`;

  const makePayload = (useSpeechMetadata: boolean) => {
    if (useSpeechMetadata) {
      return {
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                speechMetadata: {
                  style: styleInstruction,
                },
              },
            ],
          },
        ],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName,
              },
            },
          },
        },
      };
    }

    // Fallback aman jika endpoint menolak field speechMetadata: tetap pisahkan teks naskah murni
    return {
      contents: [
        {
          role: 'user',
          parts: [{ text }],
        },
      ],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName,
            },
          },
        },
      },
    };
  };

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(makePayload(true)),
      signal,
    });

    // Jika terjadi HTTP 400 khusus karena field speechMetadata tidak dikenali, ulangi tanpa speechMetadata
    if (response.status === 400) {
      const errText = await response.text();
      if (errText.includes('speechMetadata')) {
        response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(makePayload(false)),
          signal,
        });
      } else {
        throw mapHttpError(400, errText);
      }
    }
  } catch (err) {
    if (err instanceof GeminiTtsError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new GeminiTtsError('Proses pembuatan voice over dibatalkan oleh pengguna.', 'ABORTED');
    }
    throw new GeminiTtsError(
      'Gagal terhubung ke server Gemini API. Periksa koneksi internet Anda.',
      'NETWORK_ERROR'
    );
  }

  if (!response.ok) {
    const rawBody = await response.text();
    throw mapHttpError(response.status, rawBody);
  }

  const data = await response.json();
  const parts = data?.candidates?.[0]?.content?.parts;

  if (!Array.isArray(parts) || parts.length === 0) {
    const blockReason = data?.promptFeedback?.blockReason || data?.candidates?.[0]?.finishReason;
    throw new GeminiTtsError(
      `Respons API tidak berisi data audio${blockReason ? ` (Alasan: ${blockReason})` : ''}.`,
      'API_ERROR'
    );
  }

  const audioPart = parts.find(
    (p: Record<string, unknown>) =>
      (p?.inlineData as { data?: string } | undefined)?.data ||
      (p?.inline_data as { data?: string } | undefined)?.data
  );

  const inline = audioPart?.inlineData || audioPart?.inline_data;
  if (!inline?.data) {
    throw new GeminiTtsError(
      'Format respons Gemini API tidak memuat audio inlineData.',
      'API_ERROR'
    );
  }

  const mimeType: string = inline.mimeType || inline.mime_type || 'audio/wav';
  return decodeApiAudioToPcm(inline.data, mimeType);
}

/**
 * Tes koneksi API Key & model di halaman Settings
 */
export async function testGeminiConnection(
  apiKey: string,
  model: GeminiTtsModel
): Promise<{ ok: boolean; sampleRate: number; durationMs: number }> {
  const pcm = await synthesizeSingleSegment({
    apiKey,
    model,
    text: 'Tes koneksi studio berhasil.',
    voiceName: 'Kore',
    styleInstruction:
      'Fluent native Indonesian standard broadcast pronunciation. Calm and clear tone.',
  });

  return {
    ok: true,
    sampleRate: pcm.sampleRate,
    durationMs: Math.round((pcm.samples.length / pcm.sampleRate) * 1000),
  };
}

export interface FullVoiceOverResult {
  mp3Blob: Blob;
  wavBlob: Blob;
  durationSec: number;
  segmentCount: number;
  waveformPeaks: number[];
}

/**
 * Pipeline lengkap pembuatan Voice Over:
 * 1. Menyiapkan naskah & kamus pelafalan (tanpa mengubah naskah asli pengguna)
 * 2. Smart chunking (±480-500 karakter per segmen)
 * 3. Generate audio tiap segmen berurutan ke Gemini TTS
 * 4. Merge tanpa jeda aneh + Encode WAV 24kHz & MP3 256 kbps
 */
export async function generateFullVoiceOver(params: {
  apiKey: string;
  model: GeminiTtsModel;
  rawScript: string;
  voice: VoiceCharacter;
  config: StudioConfig;
  pronunciationRules: PronunciationRule[];
  onProgress: (progress: GenerationProgress) => void;
  signal?: AbortSignal;
}): Promise<FullVoiceOverResult> {
  const {
    apiKey,
    model,
    rawScript,
    voice,
    config,
    pronunciationRules,
    onProgress,
    signal,
  } = params;

  if (!rawScript.trim()) {
    throw new GeminiTtsError('Naskah masih kosong. Silakan tulis atau tempel naskah terlebih dahulu.', 'BAD_REQUEST');
  }

  // Tahap 1: Menyiapkan naskah
  onProgress({
    stage: 'preparing',
    message: 'Menyiapkan naskah & menerapkan kamus pelafalan...',
    currentSegment: 0,
    totalSegments: 0,
    percent: 6,
  });

  const spokenScript = applyPronunciationRules(rawScript, pronunciationRules);
  const styleInstruction = buildStyleInstruction({
    mode: config.mode,
    emotion: config.emotion,
    language: config.language,
    speakingRate: config.speakingRate,
  });

  // Tahap 2: Memecah segmen (Smart Chunking ±500 karakter)
  const chunks = splitIntoSmartChunks(spokenScript, 480);
  if (chunks.length === 0) {
    throw new GeminiTtsError('Tidak ada teks valid untuk dibacakan.', 'BAD_REQUEST');
  }

  onProgress({
    stage: 'chunking',
    message: `Memecah naskah menjadi ${chunks.length} segmen pintar...`,
    currentSegment: 0,
    totalSegments: chunks.length,
    percent: 12,
  });

  await new Promise((r) => setTimeout(r, 120));

  // Tahap 3: Generating audio tiap segmen secara berurutan
  const pcmSegments: PcmAudioData[] = [];

  for (let i = 0; i < chunks.length; i++) {
    if (signal?.aborted) {
      throw new GeminiTtsError('Proses pembuatan voice over dibatalkan.', 'ABORTED');
    }

    const segNum = i + 1;
    const basePct = 14 + Math.round((i / chunks.length) * 64);

    onProgress({
      stage: 'generating',
      message: `Generating audio segmen ${segNum} dari ${chunks.length}...`,
      currentSegment: segNum,
      totalSegments: chunks.length,
      percent: basePct,
    });

    const pcm = await synthesizeSingleSegment({
      apiKey,
      model,
      text: chunks[i],
      voiceName: voice.geminiVoiceName,
      styleInstruction,
      signal,
    });

    pcmSegments.push(pcm);
  }

  // Tahap 4: Merge segmen & Encoding MP3 256 kbps + WAV
  onProgress({
    stage: 'encoding',
    message: 'Menggabungkan segmen & encoding MP3 256 kbps...',
    currentSegment: chunks.length,
    totalSegments: chunks.length,
    percent: 80,
  });

  const merged = mergePcmSegments(pcmSegments, config.sentencePauseMs);
  const wavBlob = encodeWavBlob(merged.samples, merged.sampleRate);
  const waveformPeaks = computeWaveformPeaks(merged.samples, 96);

  const mp3Blob = await encodeMp3_256kbps(merged.samples, merged.sampleRate, (encPct) => {
    onProgress({
      stage: 'encoding',
      message: `Encoding MP3 256 kbps (${encPct}%)...`,
      currentSegment: chunks.length,
      totalSegments: chunks.length,
      percent: 80 + Math.round(encPct * 0.19),
    });
  });

  const durationSec =
    merged.sampleRate > 0 ? merged.samples.length / merged.sampleRate : 0;

  onProgress({
    stage: 'done',
    message: 'Selesai! Voice over siap diputar dan diunduh.',
    currentSegment: chunks.length,
    totalSegments: chunks.length,
    percent: 100,
  });

  return {
    mp3Blob,
    wavBlob,
    durationSec,
    segmentCount: chunks.length,
    waveformPeaks,
  };
}
