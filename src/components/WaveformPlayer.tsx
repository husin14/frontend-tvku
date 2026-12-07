import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  FileAudio,
  Pause,
  Play,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import type { ExportFormat } from '../types';
import {
  buildAutoFilename,
  formatBytes,
  formatDuration,
  triggerBlobDownload,
} from '../utils/audioEngine';

interface WaveformPlayerProps {
  title: string;
  characterName: string;
  geminiVoiceName: string;
  mode: string;
  emotion: string;
  durationSec: number;
  mp3Blob: Blob;
  wavBlob: Blob;
  waveformPeaks: number[];
  createdAt?: string;
  segmentCount?: number;
  defaultExportFormat?: ExportFormat;
  autoPlayOnLoad?: boolean;
}

const PLAYBACK_RATES = [0.75, 1.0, 1.25, 1.5];

export const WaveformPlayer: React.FC<WaveformPlayerProps> = ({
  title,
  characterName,
  geminiVoiceName,
  mode,
  emotion,
  durationSec,
  mp3Blob,
  wavBlob,
  waveformPeaks,
  createdAt,
  segmentCount = 1,
  defaultExportFormat = 'mp3-256',
  autoPlayOnLoad = false,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const waveformRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [actualDuration, setActualDuration] = useState(durationSec);
  const [playbackRate, setPlaybackRate] = useState(1.0);

  // Gunakan WAV blob untuk pemutaran lokal yang sangat presisi saat seeking
  const audioUrl = useMemo(() => URL.createObjectURL(wavBlob), [wavBlob]);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setActualDuration(durationSec);

    return () => {
      URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl, durationSec]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = playbackRate;
  }, [playbackRate]);

  useEffect(() => {
    if (autoPlayOnLoad && audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  }, [audioUrl, autoPlayOnLoad]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.playbackRate = playbackRate;
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const handleReplay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    audio.playbackRate = playbackRate;
    setCurrentTime(0);
    audio
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = waveformRef.current;
    const audio = audioRef.current;
    if (!container || !audio) return;
    const rect = container.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetTime = ratio * (actualDuration || durationSec || 0);
    audio.currentTime = targetTime;
    setCurrentTime(targetTime);
  };

  const handleDownloadMp3 = () => {
    const filename = buildAutoFilename(characterName, 'mp3', createdAt);
    triggerBlobDownload(mp3Blob, filename);
  };

  const handleDownloadWav = () => {
    const filename = buildAutoFilename(characterName, 'wav', createdAt);
    triggerBlobDownload(wavBlob, filename);
  };

  const totalDur = actualDuration > 0 ? actualDuration : durationSec;
  const progressRatio = totalDur > 0 ? Math.min(1, currentTime / totalDur) : 0;
  const peaks = waveformPeaks.length > 0 ? waveformPeaks : Array.from({ length: 80 }, () => 0.25);

  return (
    <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-slate-900/95 via-slate-900 to-indigo-950/40 p-5 shadow-xl shadow-indigo-950/20">
      <audio
        ref={audioRef}
        src={audioUrl}
        onTimeUpdate={() => {
          if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
        }}
        onLoadedMetadata={() => {
          if (audioRef.current && Number.isFinite(audioRef.current.duration)) {
            setActualDuration(audioRef.current.duration);
          }
        }}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(totalDur);
        }}
      />

      {/* Header Informasi Audio */}
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300">
              <Volume2 className="h-4 w-4" />
            </span>
            <h3 className="text-base font-semibold text-white truncate">
              {title || 'Hasil Voice Over'}
            </h3>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="rounded-md bg-slate-800 px-2 py-0.5 text-indigo-300 font-medium">
              {characterName} ({geminiVoiceName})
            </span>
            <span className="rounded-md bg-slate-800/80 px-2 py-0.5">
              Mode: {mode}
            </span>
            <span className="rounded-md bg-slate-800/80 px-2 py-0.5">
              Emosi: {emotion}
            </span>
            <span className="rounded-md bg-slate-800/80 px-2 py-0.5">
              {segmentCount} Segmen
            </span>
          </div>
        </div>

        {/* Ukuran File & Durasi Badge */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <span className="rounded-lg border border-slate-700/80 bg-slate-950/70 px-2.5 py-1 text-slate-300">
            Durasi: <strong className="text-white">{formatDuration(totalDur)}</strong>
          </span>
          <span className="rounded-lg border border-slate-700/80 bg-slate-950/70 px-2.5 py-1 text-emerald-300">
            MP3: {formatBytes(mp3Blob.size)}
          </span>
          <span className="rounded-lg border border-slate-700/80 bg-slate-950/70 px-2.5 py-1 text-cyan-300">
            WAV: {formatBytes(wavBlob.size)}
          </span>
        </div>
      </div>

      {/* Waveform Visual Interaktif */}
      <div
        ref={waveformRef}
        onClick={handleSeek}
        title="Klik pada gelombang suara untuk menggeser posisi putar"
        className="group relative flex h-24 w-full cursor-pointer items-center gap-[2px] rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-3 transition hover:border-indigo-500/40"
      >
        {peaks.map((peak, idx) => {
          const barRatio = idx / peaks.length;
          const isPlayed = barRatio <= progressRatio;
          const heightPct = Math.max(10, Math.round(peak * 100));
          return (
            <div
              key={idx}
              className="flex-1 flex items-center justify-center h-full"
            >
              <div
                style={{ height: `${heightPct}%` }}
                className={`w-full rounded-full transition-all duration-150 ${
                  isPlayed
                    ? 'bg-gradient-to-t from-indigo-500 via-violet-400 to-cyan-300 shadow-[0_0_8px_rgba(129,140,248,0.45)]'
                    : 'bg-slate-700/70 group-hover:bg-slate-600/80'
                }`}
              />
            </div>
          );
        })}
      </div>

      {/* Kontrol Pemutar & Unduhan */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        {/* Kiri: Play / Pause / Replay / Waktu / Kecepatan */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={togglePlay}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500 active:scale-[0.98] cursor-pointer"
          >
            {isPlaying ? (
              <>
                <Pause className="h-4 w-4 fill-current" />
                Jeda
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                Putar
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReplay}
            title="Putar Ulang dari Awal"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/90 px-3 py-2.5 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Ulangi
          </button>

          <span className="px-2 font-mono text-xs text-slate-300">
            {formatDuration(currentTime)} <span className="text-slate-600">/</span>{' '}
            {formatDuration(totalDur)}
          </span>

          {/* Pilihan Kecepatan Putar 0.75x - 1.5x */}
          <div className="flex items-center rounded-xl border border-slate-800 bg-slate-950/90 p-1">
            {PLAYBACK_RATES.map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => setPlaybackRate(rate)}
                className={`rounded-lg px-2 py-1 text-xs font-mono font-medium transition cursor-pointer ${
                  playbackRate === rate
                    ? 'bg-indigo-600/90 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {rate}x
              </button>
            ))}
          </div>
        </div>

        {/* Kanan: Tombol Unduh MP3 256 kbps & WAV */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadMp3}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
              defaultExportFormat === 'mp3-256'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20 hover:bg-emerald-500'
                : 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
            }`}
          >
            <Download className="h-4 w-4" />
            Unduh MP3 (256 kbps)
          </button>

          <button
            type="button"
            onClick={handleDownloadWav}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition cursor-pointer ${
              defaultExportFormat === 'wav-24k'
                ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/20 hover:bg-cyan-500'
                : 'border border-slate-700 bg-slate-800/80 text-slate-200 hover:border-cyan-500/50 hover:text-cyan-200'
            }`}
          >
            <FileAudio className="h-4 w-4" />
            Unduh WAV
          </button>
        </div>
      </div>

      {/* Preview Nama File Otomatis */}
      <div className="mt-3 border-t border-slate-800/80 pt-2.5 text-[11px] text-slate-500 font-mono flex flex-wrap items-center justify-between gap-2">
        <span>
          Nama file otomatis: {buildAutoFilename(characterName, 'mp3', createdAt)}
        </span>
        <span>MP3 256 kbps (48 kHz) • WAV Lossless (24 kHz)</span>
      </div>
    </div>
  );
};
