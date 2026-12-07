import type { PronunciationRule } from '../types';

const PROTECTED_ABBREVIATIONS = [
  'Jl', 'Jln', 'Dr', 'Ir', 'Prof', 'Drs', 'Dra', 'Ny', 'Tn', 'Sdr', 'Sdri',
  'Bpk', 'Hj', 'KH', 'St', 'PT', 'CV', 'UD', 'Tb', 'Tbk', 'Rp', 'No', 'Tgl',
  'Hlm', 'Hal', ' Bab', 'Ps', 'Ayat', 'Dsb', 'Dll', 'Dst', 'Dkk', 'Yth',
  'An', 'Ub', 'Up', 'Kab', 'Kec', 'Kel', 'Prov', 'Kep', 'Per', 'Mr', 'Mrs',
  'Ms', 'Prof', 'Jr', 'Sr', 'Inc', 'Ltd', 'Co', 'Vs', 'vs', 'S.H', 'M.H',
  'S.Kom', 'M.Kom', 'S.Pd', 'M.Pd', 'S.E', 'M.M', 'S.T', 'M.T', 'Ph.D',
];

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Menerapkan kamus pelafalan custom pada salinan teks yang dikirim ke TTS,
 * tanpa mengubah isi naskah asli di editor pengguna.
 */
export function applyPronunciationRules(
  script: string,
  rules: PronunciationRule[]
): string {
  let processed = script;
  const activeRules = rules
    .filter((r) => r.enabled && r.term.trim().length > 0 && r.spokenAs.trim().length > 0)
    .sort((a, b) => b.term.length - a.term.length); // dahulukan frasa yang lebih panjang

  for (const rule of activeRules) {
    const escaped = escapeRegExp(rule.term.trim());
    // Gunakan batas kata jika diawali/diakhiri karakter alfanumerik
    const prefix = /^\w/.test(rule.term.trim()) ? '\\b' : '';
    const suffix = /\w$/.test(rule.term.trim()) ? '\\b' : '';
    const regex = new RegExp(`${prefix}${escaped}${suffix}`, 'gi');
    processed = processed.replace(regex, rule.spokenAs.trim());
  }

  return processed;
}

/**
 * Memecah kalimat dengan tetap melindungi singkatan umum Bahasa Indonesia (Dr., Jl., Rp., dll.)
 */
function splitParagraphIntoSentences(paragraph: string): string[] {
  const placeholder = '\u0000DOT\u0000';
  let safeText = paragraph.trim();
  if (!safeText) return [];

  // Lindungi singkatan seperti "Dr.", "Jl.", "Rp.", "H."
  for (const abbr of PROTECTED_ABBREVIATIONS) {
    const re = new RegExp(`\\b(${escapeRegExp(abbr)})\\.(?=\\s)`, 'g');
    safeText = safeText.replace(re, `$1${placeholder}`);
  }
  // Lindungi inisial tunggal huruf kapital seperti "A. Yani" atau "H. Agus"
  safeText = safeText.replace(/\b([A-Z])\.(?=\s+[A-Z])/g, `$1${placeholder}`);
  // Lindungi angka desimal / ribuan seperti "3.000" atau "4.5"
  safeText = safeText.replace(/(\d)\.(\d)/g, `$1${placeholder}$2`);

  const rawSentences = safeText
    .split(/(?<=[.!?…]+["'”’)\]]*)\s+/u)
    .map((s) => s.replaceAll(placeholder, '.').trim())
    .filter(Boolean);

  return rawSentences;
}

/**
 * Memecah satu kalimat yang sangat panjang (> maxChars) berdasarkan klausa/koma/kata
 */
function splitOversizedSentence(sentence: string, maxChars: number): string[] {
  if (sentence.length <= maxChars) return [sentence];

  // Coba pecah di tanda koma, titik koma, titik dua, atau tanda pisah
  const clauses = sentence
    .split(/(?<=[,;:]|\s[-—–])\s+/u)
    .map((c) => c.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = '';

  for (const clause of clauses) {
    if (clause.length > maxChars) {
      if (current) {
        chunks.push(current);
        current = '';
      }
      // Fallback: pecah per kata jika satu klausa tanpa koma melebihi maxChars
      const words = clause.split(/\s+/);
      let wordBuf = '';
      for (const word of words) {
        const next = wordBuf ? `${wordBuf} ${word}` : word;
        if (next.length > maxChars && wordBuf) {
          chunks.push(wordBuf);
          wordBuf = word;
        } else {
          wordBuf = next;
        }
      }
      if (wordBuf) chunks.push(wordBuf);
    } else {
      const candidate = current ? `${current} ${clause}` : clause;
      if (candidate.length <= maxChars) {
        current = candidate;
      } else {
        if (current) chunks.push(current);
        current = clause;
      }
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

/**
 * Smart Chunking: memecah naskah panjang menjadi segmen ±500 karakter
 * secara rapi berdasarkan batas paragraf dan kalimat.
 */
export function splitIntoSmartChunks(
  script: string,
  maxChars: number = 480
): string[] {
  const cleaned = script.replace(/\r\n/g, '\n').trim();
  if (!cleaned) return [];

  const paragraphs = cleaned
    .split(/\n+/)
    .map((p) => p.replace(/[ \t]+/g, ' ').trim())
    .filter(Boolean);

  const finalChunks: string[] = [];

  for (const paragraph of paragraphs) {
    if (paragraph.length <= maxChars) {
      finalChunks.push(paragraph);
      continue;
    }

    const sentences = splitParagraphIntoSentences(paragraph);
    let buffer = '';

    for (const sentence of sentences) {
      const subParts = splitOversizedSentence(sentence, maxChars);

      for (const part of subParts) {
        const candidate = buffer ? `${buffer} ${part}` : part;
        if (candidate.length <= maxChars) {
          buffer = candidate;
        } else {
          if (buffer) finalChunks.push(buffer);
          buffer = part;
        }
      }
    }

    if (buffer) {
      finalChunks.push(buffer);
    }
  }

  return finalChunks;
}

/**
 * Menghitung statistik naskah (karakter, kata, segmen, dan estimasi durasi)
 */
export function getScriptStats(script: string, speakingRate: number = 1.0, maxChunkChars: number = 480) {
  const trimmed = script.trim();
  const charCount = script.length;
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const chunks = splitIntoSmartChunks(script, maxChunkChars);

  // Rata-rata kecepatan narasi Bahasa Indonesia ~130 kata per menit pada rate 1.0x
  const wpm = 130 * speakingRate;
  const estimatedSeconds = wordCount === 0 ? 0 : Math.max(1, Math.round((wordCount / wpm) * 60));

  return {
    charCount,
    wordCount,
    segmentCount: chunks.length,
    chunks,
    estimatedSeconds,
  };
}
