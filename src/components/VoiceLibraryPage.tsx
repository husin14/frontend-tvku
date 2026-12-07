import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Loader2,
  Mic,
  Search,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { VOICE_LIBRARY } from '../data/voices';
import { GeminiTtsError, synthesizeSingleSegment } from '../services/geminiTts';
import type { AppSettings, VoiceCharacter } from '../types';
import { encodeWavBlob } from '../utils/audioEngine';

interface VoiceLibraryPageProps {
  selectedVoiceId: string;
  settings: AppSettings;
  onSelectVoiceForStudio: (voiceId: string) => void;
  onNavigateToSettings: () => void;
}

export const VoiceLibraryPage: React.FC<VoiceLibraryPageProps> = ({
  selectedVoiceId,
  settings,
  onSelectVoiceForStudio,
  onNavigateToSettings,
}) => {
  const [genderFilter, setGenderFilter] = useState<'Semua' | 'Wanita' | 'Pria'>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewLoadingId, setPreviewLoadingId] = useState<string | null>(null);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);

  // Cache blob preview di memori selama sesi agar hemat kuota Free Tier
  const previewCacheRef = useRef<Map<string, Blob>>(new Map());
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeObjectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (activeObjectUrlRef.current) {
        URL.revokeObjectURL(activeObjectUrlRef.current);
      }
    };
  }, []);

  const stopPreview = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setPlayingVoiceId(null);
  };

  const playBlob = (voiceId: string, blob: Blob) => {
    stopPreview();
    if (activeObjectUrlRef.current) {
      URL.revokeObjectURL(activeObjectUrlRef.current);
    }
    const url = URL.createObjectURL(blob);
    activeObjectUrlRef.current = url;

    const audio = new Audio(url);
    audioRef.current = audio;
    setPlayingVoiceId(voiceId);

    audio.onended = () => {
      setPlayingVoiceId(null);
    };
    audio.onerror = () => {
      setPlayingVoiceId(null);
    };

    audio.play().catch(() => {
      setPlayingVoiceId(null);
    });
  };

  const handlePreviewVoice = async (voice: VoiceCharacter) => {
    setPreviewError(null);

    if (playingVoiceId === voice.id) {
      stopPreview();
      return;
    }

    const cached = previewCacheRef.current.get(voice.id);
    if (cached) {
      playBlob(voice.id, cached);
      return;
    }

    if (!settings.apiKey.trim()) {
      setPreviewError(
        'Masukkan API Key Gemini terlebih dahulu di menu Pengaturan agar dapat memutar contoh suara asli Gemini TTS.'
      );
      return;
    }

    try {
      stopPreview();
      setPreviewLoadingId(voice.id);
      const pcm = await synthesizeSingleSegment({
        apiKey: settings.apiKey,
        model: settings.model,
        text: voice.previewTextId,
        voiceName: voice.geminiVoiceName,
        styleInstruction: voice.previewStyle,
      });

      const wavBlob = encodeWavBlob(pcm.samples, pcm.sampleRate);
      previewCacheRef.current.set(voice.id, wavBlob);
      playBlob(voice.id, wavBlob);
    } catch (err) {
      if (err instanceof GeminiTtsError) {
        setPreviewError(err.message);
      } else {
        setPreviewError('Gagal memuat contoh suara. Coba lagi beberapa saat.');
      }
    } finally {
      setPreviewLoadingId(null);
    }
  };

  const filteredVoices = VOICE_LIBRARY.filter((v) => {
    if (genderFilter !== 'Semua' && v.gender !== genderFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      v.name.toLowerCase().includes(q) ||
      v.indonesianTitle.toLowerCase().includes(q) ||
      v.geminiVoiceName.toLowerCase().includes(q) ||
      v.description.toLowerCase().includes(q) ||
      v.bestFor.toLowerCase().includes(q) ||
      v.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* Header Voice Library */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300 mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            16 Karakter Broadcast Siap Pakai
          </div>
          <h2 className="text-2xl font-bold text-white">Voice Library</h2>
          <p className="mt-1 text-sm text-slate-400">
            Koleksi 16 karakter narator profesional berbasis Gemini TTS untuk berita TV, dokumenter, iklan layanan masyarakat, dan talkshow.
          </p>
        </div>

        {/* Filter Gender & Pencarian */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari karakter, Kore, berita..."
              className="w-60 rounded-xl border border-slate-800 bg-slate-950 py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex rounded-xl border border-slate-800 bg-slate-950 p-1">
            {(['Semua', 'Wanita', 'Pria'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGenderFilter(g)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  genderFilter === g
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {g === 'Semua' ? 'Semua (16)' : g === 'Wanita' ? 'Wanita (8)' : 'Pria (8)'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Pesan Error / Peringatan Preview */}
      {previewError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
            <span>{previewError}</span>
          </div>
          {!settings.apiKey.trim() && (
            <button
              type="button"
              onClick={onNavigateToSettings}
              className="rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer"
            >
              Buka Pengaturan
            </button>
          )}
        </div>
      )}

      {/* Grid 16 Kartu Karakter */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {filteredVoices.map((voice) => {
          const isSelected = voice.id === selectedVoiceId;
          const isLoading = previewLoadingId === voice.id;
          const isPlaying = playingVoiceId === voice.id;

          return (
            <div
              key={voice.id}
              className={`group flex flex-col justify-between rounded-2xl border p-5 transition ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-950/25 shadow-lg shadow-indigo-950/30'
                  : 'border-slate-800/90 bg-slate-900/75 hover:border-slate-700'
              }`}
            >
              <div>
                {/* Avatar & Badge Gemini Voice */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${voice.accentColor} text-white shadow-md`}
                    >
                      <Mic className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white leading-snug">
                        {voice.name}
                      </h3>
                      <p className="text-xs font-medium text-indigo-300">
                        {voice.indonesianTitle}
                      </p>
                    </div>
                  </div>

                  <span
                    title="Nama Prebuilt Voice Gemini TTS"
                    className="shrink-0 rounded-lg border border-slate-700/80 bg-slate-950 px-2 py-1 font-mono text-[11px] font-semibold text-cyan-300"
                  >
                    {voice.geminiVoiceName}
                  </span>
                </div>

                {/* Tags */}
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {voice.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-slate-800/90 px-2 py-0.5 text-[11px] font-medium text-slate-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Deskripsi */}
                <p className="mt-3 text-xs leading-relaxed text-slate-400">
                  {voice.description}
                </p>

                <div className="mt-3 rounded-lg bg-slate-950/70 px-3 py-2 text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-300">Cocok untuk: </span>
                  {voice.bestFor}
                </div>
              </div>

              {/* Tombol Preview & Gunakan di Studio */}
              <div className="mt-4 flex items-center gap-2 pt-2 border-t border-slate-800/70">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => handlePreviewVoice(voice)}
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                    isPlaying
                      ? 'border-amber-500/60 bg-amber-500/15 text-amber-300'
                      : 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-slate-600 hover:bg-slate-800'
                  } disabled:opacity-60`}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Memuat...
                    </>
                  ) : isPlaying ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current" />
                      Stop
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5" />
                      Preview
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onSelectVoiceForStudio(voice.id)}
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-600/90 text-white hover:bg-emerald-500'
                      : 'bg-indigo-600 text-white hover:bg-indigo-500'
                  }`}
                >
                  {isSelected ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Aktif di Studio
                    </>
                  ) : (
                    'Gunakan di Studio'
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
