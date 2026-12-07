import { Mp3Encoder } from '@breezystack/lamejs';

export interface PcmAudioData {
  samples: Int16Array;
  sampleRate: number;
}

function base64ToUint8Array(base64: string): Uint8Array {
  const cleaned = base64.replace(/\s+/g, '');
  const binary = atob(cleaned);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function readFourCC(view: DataView, offset: number): string {
  return String.fromCharCode(
    view.getUint8(offset),
    view.getUint8(offset + 1),
    view.getUint8(offset + 2),
    view.getUint8(offset + 3)
  );
}

/**
 * Memperbaiki header ukuran RIFF/data WAV jika API mengembalikan ukuran streaming (0xFFFFFFFF / 0x7FFFFFFF)
 * lalu mengekstrak PCM 16-bit mono secara langsung tanpa kehilangan kualitas.
 */
function parseWavToPcm(bytes: Uint8Array): PcmAudioData | null {
  if (bytes.byteLength < 44) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  if (readFourCC(view, 0) !== 'RIFF' || readFourCC(view, 8) !== 'WAVE') {
    return null;
  }

  let audioFormat = 1;
  let numChannels = 1;
  let sampleRate = 24000;
  let bitsPerSample = 16;
  let dataOffset = -1;
  let dataSize = 0;

  let offset = 12;
  while (offset + 8 <= bytes.byteLength) {
    const chunkId = readFourCC(view, offset);
    const rawChunkSize = view.getUint32(offset + 4, true);
    const chunkDataStart = offset + 8;

    if (chunkId === 'fmt ' && chunkDataStart + 16 <= bytes.byteLength) {
      audioFormat = view.getUint16(chunkDataStart, true);
      numChannels = view.getUint16(chunkDataStart + 2, true);
      sampleRate = view.getUint32(chunkDataStart + 4, true);
      bitsPerSample = view.getUint16(chunkDataStart + 14, true);
    } else if (chunkId === 'data') {
      dataOffset = chunkDataStart;
      const available = bytes.byteLength - chunkDataStart;
      dataSize = rawChunkSize > available || rawChunkSize === 0 ? available : rawChunkSize;
      break;
    }

    if (rawChunkSize > bytes.byteLength) break;
    offset = chunkDataStart + rawChunkSize + (rawChunkSize % 2);
  }

  if (dataOffset < 0) return null;

  // Format 1 = Linear PCM 16-bit
  if (audioFormat === 1 && bitsPerSample === 16) {
    const frameBytes = 2 * numChannels;
    const totalFrames = Math.floor(dataSize / frameBytes);
    const mono = new Int16Array(totalFrames);

    for (let i = 0; i < totalFrames; i++) {
      let sum = 0;
      for (let ch = 0; ch < numChannels; ch++) {
        sum += view.getInt16(dataOffset + i * frameBytes + ch * 2, true);
      }
      mono[i] = Math.round(sum / numChannels);
    }

    return { samples: mono, sampleRate };
  }

  // Format 3 = IEEE Float 32-bit
  if (audioFormat === 3 && bitsPerSample === 32) {
    const frameBytes = 4 * numChannels;
    const totalFrames = Math.floor(dataSize / frameBytes);
    const mono = new Int16Array(totalFrames);

    for (let i = 0; i < totalFrames; i++) {
      let sum = 0;
      for (let ch = 0; ch < numChannels; ch++) {
        sum += view.getFloat32(dataOffset + i * frameBytes + ch * 4, true);
      }
      const avg = Math.max(-1, Math.min(1, sum / numChannels));
      mono[i] = avg < 0 ? Math.round(avg * 32768) : Math.round(avg * 32767);
    }

    return { samples: mono, sampleRate };
  }

  return null;
}

/**
 * Decode respons audio dari Gemini TTS API sesuai mimeType (WAV 24kHz, raw PCM L16, MP3/OGG, dll.)
 */
export async function decodeApiAudioToPcm(
  base64Data: string,
  mimeType: string = 'audio/wav'
): Promise<PcmAudioData> {
  const bytes = base64ToUint8Array(base64Data);
  const normalizedMime = (mimeType || '').toLowerCase();

  // 1. Cek apakah payload adalah container RIFF WAV (umum untuk unary generateContent Gemini TTS 24kHz)
  const wavParsed = parseWavToPcm(bytes);
  if (wavParsed) {
    return wavParsed;
  }

  // 2. Cek apakah payload adalah raw PCM 16-bit little-endian (mis. audio/L16;codec=pcm;rate=24000 atau audio/pcm)
  if (
    normalizedMime.includes('pcm') ||
    normalizedMime.includes('l16') ||
    normalizedMime.includes('raw')
  ) {
    const rateMatch = normalizedMime.match(/rate=(\d+)/);
    const sampleRate = rateMatch ? parseInt(rateMatch[1], 10) : 24000;
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const sampleCount = Math.floor(bytes.byteLength / 2);
    const samples = new Int16Array(sampleCount);

    for (let i = 0; i < sampleCount; i++) {
      samples[i] = view.getInt16(i * 2, true);
    }
    return { samples, sampleRate };
  }

  // 3. Fallback untuk format terkompresi lainnya (audio/mpeg, audio/ogg, audio/webm, WAV non-standar)
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  try {
    const bufferCopy = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
    const decoded = await ctx.decodeAudioData(bufferCopy);
    const length = decoded.length;
    const channels = decoded.numberOfChannels;
    const mono = new Int16Array(length);

    const channelData: Float32Array[] = [];
    for (let c = 0; c < channels; c++) {
      channelData.push(decoded.getChannelData(c));
    }

    for (let i = 0; i < length; i++) {
      let sum = 0;
      for (let c = 0; c < channels; c++) {
        sum += channelData[c][i];
      }
      const s = Math.max(-1, Math.min(1, sum / channels));
      mono[i] = s < 0 ? Math.round(s * 32768) : Math.round(s * 32767);
    }

    return { samples: mono, sampleRate: decoded.sampleRate };
  } finally {
    await ctx.close().catch(() => {});
  }
}

/**
 * Memangkas keheningan digital berlebih di awal/akhir segmen dan memberi micro-fade 6ms
 * agar penggabungan antar segmen terdengar alami tanpa bunyi klik/pop atau jeda aneh.
 */
function trimAndDeclickSegment(samples: Int16Array, sampleRate: number): Int16Array {
  if (samples.length === 0) return samples;

  const threshold = 55; // sekitar -55 dBFS pada 16-bit PCM
  const padSamples = Math.floor(sampleRate * 0.025); // sisakan 25ms ruang napas alami

  let start = 0;
  while (start < samples.length && Math.abs(samples[start]) < threshold) {
    start++;
  }

  let end = samples.length - 1;
  while (end > start && Math.abs(samples[end]) < threshold) {
    end--;
  }

  if (start >= end) {
    // Seluruh segmen hening, kembalikan potongan pendek
    return new Int16Array(Math.min(samples.length, Math.floor(sampleRate * 0.1)));
  }

  start = Math.max(0, start - padSamples);
  end = Math.min(samples.length - 1, end + padSamples);

  const trimmed = samples.slice(start, end + 1);

  // Micro-fade 6ms di tepi awal dan akhir untuk menghilangkan DC offset click
  const fadeLen = Math.min(Math.floor(sampleRate * 0.006), Math.floor(trimmed.length / 4));
  for (let i = 0; i < fadeLen; i++) {
    const gain = i / fadeLen;
    trimmed[i] = Math.round(trimmed[i] * gain);
    trimmed[trimmed.length - 1 - i] = Math.round(trimmed[trimmed.length - 1 - i] * gain);
  }

  return trimmed;
}

/**
 * Resample PCM 16-bit menggunakan interpolasi kubik Hermite yang halus
 */
export function resamplePcm(
  samples: Int16Array,
  fromRate: number,
  toRate: number
): Int16Array {
  if (fromRate === toRate || samples.length === 0) return samples;

  // Kasus khusus 24000 Hz -> 48000 Hz (kelipatan persis 2x untuk broadcast & MP3 256kbps)
  if (toRate === fromRate * 2) {
    const out = new Int16Array(samples.length * 2);
    const n = samples.length;
    for (let i = 0; i < n; i++) {
      const s1 = samples[i];
      out[i * 2] = s1;

      const s0 = samples[Math.max(0, i - 1)];
      const s2 = samples[Math.min(n - 1, i + 1)];
      const s3 = samples[Math.min(n - 1, i + 2)];
      // Interpolasi kubik titik tengah Catmull-Rom
      const mid = Math.round((-s0 + 9 * s1 + 9 * s2 - s3) / 16);
      out[i * 2 + 1] = Math.max(-32768, Math.min(32767, mid));
    }
    return out;
  }

  const ratio = fromRate / toRate;
  const outLength = Math.max(1, Math.round(samples.length / ratio));
  const out = new Int16Array(outLength);

  for (let i = 0; i < outLength; i++) {
    const srcPos = i * ratio;
    const idx = Math.floor(srcPos);
    const frac = srcPos - idx;
    const a = samples[Math.min(samples.length - 1, idx)];
    const b = samples[Math.min(samples.length - 1, idx + 1)];
    const val = Math.round(a + (b - a) * frac);
    out[i] = Math.max(-32768, Math.min(32767, val));
  }

  return out;
}

/**
 * Menggabungkan beberapa segmen PCM menjadi satu audio utuh tanpa jeda aneh.
 */
export function mergePcmSegments(
  segments: PcmAudioData[],
  interSegmentPauseMs: number = 250
): PcmAudioData {
  if (segments.length === 0) {
    return { samples: new Int16Array(0), sampleRate: 24000 };
  }

  const targetRate = segments[0].sampleRate || 24000;
  const cleanedSegments = segments.map((seg) => {
    const normalized =
      seg.sampleRate === targetRate
        ? seg.samples
        : resamplePcm(seg.samples, seg.sampleRate, targetRate);
    return trimAndDeclickSegment(normalized, targetRate);
  });

  const pauseSamples = Math.max(0, Math.round((interSegmentPauseMs / 1000) * targetRate));
  const leadPadding = Math.round(0.04 * targetRate); // 40ms awal
  const tailPadding = Math.round(0.08 * targetRate); // 80ms akhir

  const totalSamples =
    leadPadding +
    cleanedSegments.reduce((acc, s) => acc + s.length, 0) +
    Math.max(0, cleanedSegments.length - 1) * pauseSamples +
    tailPadding;

  const merged = new Int16Array(totalSamples);
  let cursor = leadPadding;

  for (let i = 0; i < cleanedSegments.length; i++) {
    const seg = cleanedSegments[i];
    merged.set(seg, cursor);
    cursor += seg.length;
    if (i < cleanedSegments.length - 1) {
      cursor += pauseSamples; // diisi 0 (hening bersih)
    }
  }

  return { samples: merged, sampleRate: targetRate };
}

/**
 * Membungkus PCM 16-bit mono menjadi file WAV standar (mis. 24kHz 16-bit Mono WAV)
 */
export function encodeWavBlob(samples: Int16Array, sampleRate: number): Blob {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataByteLength = samples.length * 2;
  const buffer = new ArrayBuffer(44 + dataByteLength);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataByteLength, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM fmt chunk size
  view.setUint16(20, 1, true); // AudioFormat = 1 (PCM)
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeStr(36, 'data');
  view.setUint32(40, dataByteLength, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++, offset += 2) {
    view.setInt16(offset, samples[i], true);
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

/**
 * Meng-encode PCM menjadi MP3 256 kbps berkualitas broadcast (48 kHz MPEG-1 Layer III)
 * langsung di browser tanpa membekukan UI thread.
 */
export async function encodeMp3_256kbps(
  samples: Int16Array,
  sampleRate: number,
  onProgress?: (percent: number) => void
): Promise<Blob> {
  // MPEG-1 Layer III membutuhkan 32000, 44100, atau 48000 Hz untuk bitrate 256 kbps.
  // 24000 Hz -> 48000 Hz adalah upsampling kelipatan bulat 2x standar broadcast TV.
  const targetMp3Rate =
    sampleRate === 48000 || sampleRate === 44100 || sampleRate === 32000
      ? sampleRate
      : 48000;

  const pcmForMp3 =
    sampleRate === targetMp3Rate
      ? samples
      : resamplePcm(samples, sampleRate, targetMp3Rate);

  const encoder = new Mp3Encoder(1, targetMp3Rate, 256);
  const mp3Chunks: BlobPart[] = [];
  const blockSize = 1152 * 32; // proses per ~0.76 detik audio agar UI tetap mulus

  for (let i = 0; i < pcmForMp3.length; i += blockSize) {
    const slice = pcmForMp3.subarray(i, i + blockSize);
    const encoded = encoder.encodeBuffer(slice);
    if (encoded.length > 0) {
      mp3Chunks.push(new Uint8Array(encoded));
    }
    if (onProgress) {
      onProgress(Math.min(99, Math.round(((i + slice.length) / pcmForMp3.length) * 100)));
    }
    // Beri ruang ke event loop browser
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  const tail = encoder.flush();
  if (tail.length > 0) {
    mp3Chunks.push(new Uint8Array(tail));
  }
  if (onProgress) onProgress(100);

  return new Blob(mp3Chunks, { type: 'audio/mpeg' });
}

/**
 * Menghitung puncak amplitudo ter-normalisasi untuk visualisasi Waveform Player
 */
export function computeWaveformPeaks(samples: Int16Array, barCount: number = 90): number[] {
  if (samples.length === 0) {
    return Array.from({ length: barCount }, () => 0.1);
  }

  const blockSize = Math.max(1, Math.floor(samples.length / barCount));
  const rawPeaks: number[] = [];
  let maxVal = 1;

  for (let b = 0; b < barCount; b++) {
    const start = b * blockSize;
    const end = Math.min(samples.length, start + blockSize);
    let sumSq = 0;
    let peak = 0;
    const count = Math.max(1, end - start);

    // Sampling langkah kecil jika blok sangat besar
    const step = Math.max(1, Math.floor(count / 400));
    let sampled = 0;
    for (let i = start; i < end; i += step) {
      const abs = Math.abs(samples[i]);
      if (abs > peak) peak = abs;
      sumSq += abs * abs;
      sampled++;
    }

    const rms = Math.sqrt(sumSq / Math.max(1, sampled));
    const combined = rms * 0.65 + peak * 0.35;
    if (combined > maxVal) maxVal = combined;
    rawPeaks.push(combined);
  }

  return rawPeaks.map((v) => Math.max(0.08, Math.min(1, v / maxVal)));
}

/**
 * Format nama file otomatis: narasi-<karakter>-<tanggal-jam>.mp3 / .wav
 */
export function buildAutoFilename(
  characterName: string,
  ext: 'mp3' | 'wav',
  dateInput?: Date | string
): string {
  const d = dateInput ? new Date(dateInput) : new Date();
  const slug = characterName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'voice';

  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(
    d.getHours()
  )}${pad(d.getMinutes())}${pad(d.getSeconds())}`;

  return `narasi-${slug}-${stamp}.${ext}`;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.round(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
