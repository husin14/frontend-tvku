import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardPaste,
  FileText,
  KeyRound,
  Layers,
  Loader2,
  Mic,
  Plus,
  Save,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Wand2,
  XCircle,
} from 'lucide-react';
import { SAMPLE_SCRIPTS } from '../data/sampleScripts';
import { VOICE_LIBRARY, getVoiceById } from '../data/voices';
import {
  GeminiTtsError,
  buildStyleInstruction,
  generateFullVoiceOver,
} from '../services/geminiTts';
import type {
  AppSettings,
  AudioHistoryItem,
  EmotionVibe,
  GenerationProgress,
  GenerationStage,
  NarrationMode,
  PronunciationRule,
  StudioConfig,
} from '../types';
import { formatDuration } from '../utils/audioEngine';
import { getScriptStats } from '../utils/chunker';
import { WaveformPlayer } from './WaveformPlayer';

interface StudioPageProps {
  projectTitle: string;
  script: string;
  config: StudioConfig;
  settings: AppSettings;
  pronunciationRules: PronunciationRule[];
  latestGenerated: AudioHistoryItem | null;
  draftSavedAt: string | null;
  onChangeTitle: (title: string) => void;
  onChangeScript: (script: string) => void;
  onChangeConfig: (next: StudioConfig) => void;
  onChangePronunciationRules: (rules: PronunciationRule[]) => void;
  onSaveProject: () => void;
  onGeneratedSuccess: (item: AudioHistoryItem) => void;
  onOpenVoiceLibrary: () => void;
  onOpenSettings: () => void;
}

const NARRATION_MODES: { id: NarrationMode; desc: string }[] = [
  { id: 'Berita', desc: 'Tajam, objektif, lugas khas anchor TV' },
  { id: 'Dokumenter', desc: 'Imersif, mendalam, bertempo tenang' },
  { id: 'Sinematik', desc: 'Dramatis, berbobot, atmosferik' },
  { id: 'Bercerita', desc: 'Hangat, mengalir alami, akrab' },
  { id: 'Iklan', desc: 'Persuasif, memikat, jelas' },
  { id: 'Animasi', desc: 'Ekspresif, dinamis, penuh karakter' },
  { id: 'Puisi', desc: 'Liris, lembut, penuh penghayatan' },
];

const EMOTION_VIBES: { id: EmotionVibe; emoji: string }[] = [
  { id: 'Netral', emoji: '⚖️' },
  { id: 'Tegas', emoji: '🎯' },
  { id: 'Tenang', emoji: '🌿' },
  { id: 'Ceria', emoji: '☀️' },
  { id: 'Semangat', emoji: '🔥' },
  { id: 'Sedih', emoji: '🌧️' },
  { id: 'Marah', emoji: '⚡' },
  { id: 'Misterius', emoji: '🌙' },
];

const PROGRESS_STAGES: { id: GenerationStage; label: string }[] = [
  { id: 'preparing', label: 'Menyiapkan naskah' },
  { id: 'chunking', label: 'Memecah segmen' },
  { id: 'generating', label: 'Generating audio' },
  { id: 'encoding', label: 'Encoding MP3' },
  { id: 'done', label: 'Selesai' },
];

const STAGE_ORDER: Record<GenerationStage, number> = {
  idle: -1,
  preparing: 0,
  chunking: 1,
  generating: 2,
  encoding: 3,
  done: 4,
  error: -1,
};

export const StudioPage: React.FC<StudioPageProps> = ({
  projectTitle,
  script,
  config,
  settings,
  pronunciationRules,
  latestGenerated,
  draftSavedAt,
  onChangeTitle,
  onChangeScript,
  onChangeConfig,
  onChangePronunciationRules,
  onSaveProject,
  onGeneratedSuccess,
  onOpenVoiceLibrary,
  onOpenSettings,
}) => {
  const [showSampleMenu, setShowSampleMenu] = useState(false);
  const [showChunkPreview, setShowChunkPreview] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [newTerm, setNewTerm] = useState('');
  const [newSpokenAs, setNewSpokenAs] = useState('');
  const [projectSavedToast, setProjectSavedToast] = useState(false);

  const [progress, setProgress] = useState<GenerationProgress>({
    stage: 'idle',
    message: '',
    currentSegment: 0,
    totalSegments: 0,
    percent: 0,
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const activeVoice = useMemo(() => getVoiceById(config.voiceId), [config.voiceId]);
  const stats = useMemo(
    () => getScriptStats(script, config.speakingRate, 480),
    [script, config.speakingRate]
  );

  const stylePreview = useMemo(
    () =>
      buildStyleInstruction({
        mode: config.mode,
        emotion: config.emotion,
        language: config.language,
        speakingRate: config.speakingRate,
      }),
    [config.mode, config.emotion, config.language, config.speakingRate]
  );

  const isGenerating =
    progress.stage === 'preparing' ||
    progress.stage === 'chunking' ||
    progress.stage === 'generating' ||
    progress.stage === 'encoding';

  const handlePaste = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) {
        onChangeScript(script ? `${script}\n${clip}` : clip);
      }
    } catch {
      setErrorMessage(
        'Izin akses clipboard ditolak browser. Silakan gunakan pintasan keyboard Ctrl+V langsung pada kotak naskah.'
      );
    }
  };

  const handleLoadSample = (sampleId: string) => {
    const found = SAMPLE_SCRIPTS.find((s) => s.id === sampleId);
    if (!found) return;
    onChangeTitle(found.title);
    onChangeScript(found.script);
    onChangeConfig({
      ...config,
      mode: found.mode,
      emotion: found.emotion,
      language: found.language,
      voiceId: found.voiceId,
    });
    setShowSampleMenu(false);
    setErrorMessage(null);
  };

  const handleClearScript = () => {
    if (!script.trim()) return;
    if (script.length < 80 || window.confirm('Kosongkan isi naskah di editor?')) {
      onChangeScript('');
      setErrorMessage(null);
    }
  };

  const handleSaveProjectClick = () => {
    onSaveProject();
    setProjectSavedToast(true);
    setTimeout(() => setProjectSavedToast(false), 2600);
  };

  const handleAddPronunciation = () => {
    if (!newTerm.trim() || !newSpokenAs.trim()) return;
    const rule: PronunciationRule = {
      id: `rule-${Date.now()}`,
      term: newTerm.trim(),
      spokenAs: newSpokenAs.trim(),
      enabled: true,
    };
    onChangePronunciationRules([...pronunciationRules, rule]);
    setNewTerm('');
    setNewSpokenAs('');
  };

  const handleUpdateRule = (id: string, patch: Partial<PronunciationRule>) => {
    onChangePronunciationRules(
      pronunciationRules.map((r) => (r.id === id ? { ...r, ...patch } : r))
    );
  };

  const handleDeleteRule = (id: string) => {
    onChangePronunciationRules(pronunciationRules.filter((r) => r.id !== id));
  };

  const handleGenerate = async () => {
    setErrorMessage(null);
    if (!settings.apiKey.trim()) {
      setErrorMessage(
        'API Key Gemini belum diatur. Silakan buka halaman Pengaturan dan masukkan API Key Gemini gratis Anda terlebih dahulu.'
      );
      return;
    }
    if (!script.trim()) {
      setErrorMessage('Naskah masih kosong. Tulis atau pilih Contoh Naskah terlebih dahulu.');
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const result = await generateFullVoiceOver({
        apiKey: settings.apiKey,
        model: settings.model,
        rawScript: script,
        voice: activeVoice,
        config,
        pronunciationRules,
        onProgress: setProgress,
        signal: controller.signal,
      });

      const historyItem: AudioHistoryItem = {
        id: `vo-${Date.now()}`,
        title: projectTitle.trim() || 'Narasi Voice Over',
        script,
        voiceId: activeVoice.id,
        characterName: activeVoice.name,
        geminiVoiceName: activeVoice.geminiVoiceName,
        mode: config.mode,
        emotion: config.emotion,
        language: config.language,
        speakingRate: config.speakingRate,
        sentencePauseMs: config.sentencePauseMs,
        modelUsed: settings.model,
        segmentCount: result.segmentCount,
        durationSec: result.durationSec,
        mp3SizeBytes: result.mp3Blob.size,
        wavSizeBytes: result.wavBlob.size,
        createdAt: new Date().toISOString(),
        mp3Blob: result.mp3Blob,
        wavBlob: result.wavBlob,
        waveformPeaks: result.waveformPeaks,
      };

      onGeneratedSuccess(historyItem);
    } catch (err) {
      setProgress((prev) => ({ ...prev, stage: 'error' }));
      if (err instanceof GeminiTtsError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage(
          'Terjadi kesalahan tak terduga saat memproses voice over. Silakan coba kembali.'
        );
      }
    } finally {
      abortControllerRef.current = null;
    }
  };

  const handleCancelGenerate = () => {
    abortControllerRef.current?.abort();
  };

  const currentStageIndex = STAGE_ORDER[progress.stage];

  return (
    <div className="space-y-6">
      {/* Banner Peringatan API Key Kosong */}
      {!settings.apiKey.trim() && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-amber-200">
                API Key Gemini Belum Diatur (Mode BYOK Gratis)
              </h3>
              <p className="text-xs text-amber-200/80">
                Masukkan API Key Gemini pribadi Anda di halaman Pengaturan untuk mulai menghasilkan suara narasi.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-300 cursor-pointer"
          >
            Atur API Key Sekarang
          </button>
        </div>
      )}

      {/* Grid Utama Studio: Kiri Editor Naskah, Kanan Panel Kontrol Suara & Gaya */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* KOLOM KIRI (7 kolom): Editor Naskah & Smart Chunking */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/75 p-5 shadow-lg">
            {/* Baris Judul Proyek & Status Auto-save */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
              <div className="flex-1 min-w-[220px]">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Judul Proyek Siaran / Narasi
                </label>
                <input
                  type="text"
                  value={projectTitle}
                  onChange={(e) => onChangeTitle(e.target.value)}
                  placeholder="Contoh: Berita Utama Sore — Inovasi Kampus..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-3.5 py-2 text-sm font-semibold text-white placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-400">
                {projectSavedToast ? (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-3 py-1.5 font-medium text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Proyek disimpan!
                  </span>
                ) : (
                  draftSavedAt && (
                    <span className="rounded-lg bg-slate-950/80 px-2.5 py-1.5 text-[11px] text-slate-400">
                      Draft tersimpan otomatis
                    </span>
                  )
                )}
              </div>
            </div>

            {/* Toolbar Editor Naskah: Tempel / Contoh Naskah / Hapus / Simpan Proyek */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handlePaste}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/90 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  <ClipboardPaste className="h-3.5 w-3.5 text-indigo-400" />
                  Tempel
                </button>

                {/* Dropdown Contoh Naskah */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowSampleMenu((s) => !s)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-200 hover:bg-indigo-500/20 cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5 text-indigo-400" />
                    Contoh Naskah
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>

                  {showSampleMenu && (
                    <div className="absolute left-0 top-full z-30 mt-2 w-80 rounded-2xl border border-slate-700 bg-slate-900 p-2 shadow-2xl">
                      <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Pilih Contoh Naskah Broadcast
                      </div>
                      {SAMPLE_SCRIPTS.map((sample) => (
                        <button
                          key={sample.id}
                          type="button"
                          onClick={() => handleLoadSample(sample.id)}
                          className="flex w-full flex-col items-start rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-800 cursor-pointer"
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-white">
                              {sample.label}
                            </span>
                            <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-300">
                              {sample.badge}
                            </span>
                          </div>
                          <span className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
                            {sample.title}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleClearScript}
                  disabled={!script}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-800/60 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-red-500/40 hover:text-red-300 disabled:opacity-40 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus
                </button>
              </div>

              <button
                type="button"
                onClick={handleSaveProjectClick}
                disabled={!script.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-40 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                Simpan Proyek
              </button>
            </div>

            {/* Textarea Besar Naskah */}
            <div className="mt-3">
              <textarea
                value={script}
                onChange={(e) => onChangeScript(e.target.value)}
                rows={13}
                placeholder="Tulis atau tempel naskah voice over berita, dokumenter, iklan layanan masyarakat, atau talkshow di sini...&#10;&#10;Naskah panjang akan otomatis dipecah per kalimat/paragraf (Smart Chunking ±500 karakter per segmen) lalu digabung menjadi satu file audio utuh."
                className="w-full resize-y rounded-xl border border-slate-800 bg-slate-950/90 p-4 text-sm leading-relaxed text-slate-100 placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {/* Statistik Naskah & Indikator Smart Chunking */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800/90 bg-slate-950/70 px-4 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-4 font-mono text-slate-300">
                <span>
                  Karakter: <strong className="text-white">{stats.charCount.toLocaleString('id-ID')}</strong>
                </span>
                <span>
                  Kata: <strong className="text-white">{stats.wordCount.toLocaleString('id-ID')}</strong>
                </span>
                <span>
                  Estimasi Durasi:{' '}
                  <strong className="text-cyan-300">
                    ~{formatDuration(stats.estimatedSeconds)}
                  </strong>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-indigo-300">
                  <Layers className="h-3.5 w-3.5" />
                  {stats.segmentCount} Segmen Smart Chunking
                </span>
                {stats.segmentCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowChunkPreview((v) => !v)}
                    className="text-xs font-medium text-slate-400 underline hover:text-indigo-300 cursor-pointer"
                  >
                    {showChunkPreview ? 'Tutup Segmen' : 'Lihat Segmen'}
                  </button>
                )}
              </div>
            </div>

            {/* Panel Pratinjau Smart Chunking */}
            {showChunkPreview && stats.chunks.length > 0 && (
              <div className="mt-3 max-h-56 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
                <div className="text-[11px] font-semibold text-slate-400">
                  Pratinjau Pemecahan Segmen Otomatis (Maks ±480–500 karakter/segmen):
                </div>
                {stats.chunks.map((chunk, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-slate-800/90 bg-slate-900/70 p-2.5 text-xs text-slate-300"
                  >
                    <div className="mb-1 flex items-center justify-between font-mono text-[10px] text-indigo-400">
                      <span>SEGMEN #{idx + 1}</span>
                      <span>{chunk.length} karakter</span>
                    </div>
                    <p className="leading-relaxed text-slate-300">{chunk}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pengaturan Lanjutan: Kecepatan, Jeda, & Kamus Pelafalan Custom */}
          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/75 p-5">
            <button
              type="button"
              onClick={() => setShowAdvanced((s) => !s)}
              className="flex w-full items-center justify-between text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <SlidersHorizontal className="h-4 w-4 text-indigo-400" />
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Pengaturan Lanjutan & Kamus Pelafalan Custom
                  </h3>
                  <p className="text-xs text-slate-400">
                    Kecepatan bicara ({config.speakingRate}x), jeda antar segmen ({config.sentencePauseMs} ms), &{' '}
                    {pronunciationRules.filter((r) => r.enabled).length} aturan pelafalan aktif
                  </p>
                </div>
              </div>
              {showAdvanced ? (
                <ChevronUp className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              )}
            </button>

            {showAdvanced && (
              <div className="mt-5 space-y-5 border-t border-slate-800 pt-5">
                {/* Slider Kecepatan Bicara & Jeda Antar Kalimat */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-semibold text-slate-200">
                        Kecepatan Bicara Narator
                      </span>
                      <span className="font-mono font-bold text-indigo-300">
                        {config.speakingRate.toFixed(2)}x
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.8}
                      max={1.25}
                      step={0.05}
                      value={config.speakingRate}
                      onChange={(e) =>
                        onChangeConfig({
                          ...config,
                          speakingRate: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-indigo-500 cursor-pointer"
                    />
                    <div className="mt-1 flex justify-between text-[10px] text-slate-500">
                      <span>0.80x (Lambat)</span>
                      <span>1.00x (Normal)</span>
                      <span>1.25x (Cepat)</span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-semibold text-slate-200">
                        Jeda Antar Segmen / Kalimat
                      </span>
                      <span className="font-mono font-bold text-cyan-300">
                        {config.sentencePauseMs} ms
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1000}
                      step={20}
                      value={config.sentencePauseMs}
                      onChange={(e) =>
                        onChangeConfig({
                          ...config,
                          sentencePauseMs: parseInt(e.target.value, 10),
                        })
                      }
                      className="w-full accent-cyan-500 cursor-pointer"
                    />
                    <div className="mt-1 flex justify-between text-[10px] text-slate-500">
                      <span>0 ms (Rapat)</span>
                      <span>260 ms (Alami)</span>
                      <span>1000 ms (Jeda Panjang)</span>
                    </div>
                  </div>
                </div>

                {/* Kamus Pelafalan Custom */}
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-emerald-400" />
                    <div>
                      <h4 className="text-xs font-bold text-white">
                        Kamus Pelafalan Custom (Singkatan & Istilah Siaran)
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        Mengubah cara baca istilah saat dikirim ke TTS tanpa mengubah teks naskah asli di editor.
                      </p>
                    </div>
                  </div>

                  {/* Form Tambah Istilah */}
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={newTerm}
                      onChange={(e) => setNewTerm(e.target.value)}
                      placeholder="Tulis istilah (mis. TVKU)"
                      className="flex-1 min-w-[130px] rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={newSpokenAs}
                      onChange={(e) => setNewSpokenAs(e.target.value)}
                      placeholder="Dibaca sebagai (mis. Te Ve Ka U)"
                      className="flex-1 min-w-[160px] rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddPronunciation}
                      disabled={!newTerm.trim() || !newSpokenAs.trim()}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Tambah
                    </button>
                  </div>

                  {/* Daftar Aturan Pelafalan */}
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {pronunciationRules.map((rule) => (
                      <div
                        key={rule.id}
                        className="flex items-center gap-2 rounded-lg border border-slate-800/90 bg-slate-900/90 px-2.5 py-1.5 text-xs"
                      >
                        <input
                          type="checkbox"
                          checked={rule.enabled}
                          onChange={(e) =>
                            handleUpdateRule(rule.id, { enabled: e.target.checked })
                          }
                          className="accent-indigo-500 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={rule.term}
                          onChange={(e) =>
                            handleUpdateRule(rule.id, { term: e.target.value })
                          }
                          className="w-28 rounded bg-slate-950 px-2 py-1 font-mono text-xs text-indigo-300 border border-transparent focus:border-slate-700 focus:outline-none"
                        />
                        <span className="text-slate-500">→</span>
                        <input
                          type="text"
                          value={rule.spokenAs}
                          onChange={(e) =>
                            handleUpdateRule(rule.id, { spokenAs: e.target.value })
                          }
                          className="flex-1 rounded bg-slate-950 px-2 py-1 text-xs text-emerald-300 border border-transparent focus:border-slate-700 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleDeleteRule(rule.id)}
                          className="p-1 text-slate-500 hover:text-red-400 cursor-pointer"
                          title="Hapus aturan"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Transparansi Style Prompt */}
                <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3 text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-300">
                    Instruksi Gaya Terpisah (speechMetadata.style):{' '}
                  </span>
                  <span className="font-mono text-indigo-300">{stylePreview}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* KOLOM KANAN (5 kolom): Karakter, Mode Narasi, Emotion & Vibe, Bahasa, Tombol Generate */}
        <div className="lg:col-span-5 space-y-5">
          {/* Pilihan Karakter Suara */}
          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/75 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Karakter Suara Narator
              </label>
              <button
                type="button"
                onClick={onOpenVoiceLibrary}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer"
              >
                Jelajahi 16 Suara & Preview →
              </button>
            </div>

            <div className="flex items-center gap-3.5 rounded-xl border border-indigo-500/30 bg-slate-950/80 p-3.5">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${activeVoice.accentColor} text-white shadow-md`}
              >
                <Mic className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white truncate">
                    {activeVoice.name}
                  </span>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-300">
                    {activeVoice.geminiVoiceName}
                  </span>
                </div>
                <p className="text-xs text-indigo-300 truncate">
                  {activeVoice.indonesianTitle} • {activeVoice.gender}
                </p>
              </div>
            </div>

            <select
              value={config.voiceId}
              onChange={(e) =>
                onChangeConfig({ ...config, voiceId: e.target.value })
              }
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs font-medium text-slate-200 focus:border-indigo-500 focus:outline-none cursor-pointer"
            >
              {VOICE_LIBRARY.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} — {v.indonesianTitle} ({v.geminiVoiceName} • {v.gender})
                </option>
              ))}
            </select>
          </div>

          {/* Bahasa Narasi */}
          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/75 p-5 space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
              Bahasa Narasi
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onChangeConfig({ ...config, language: 'id' })}
                className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition cursor-pointer ${
                  config.language === 'id'
                    ? 'border-indigo-500 bg-indigo-600/20 text-white'
                    : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:text-slate-200'
                }`}
              >
                🇮🇩 Bahasa Indonesia
              </button>
              <button
                type="button"
                onClick={() => onChangeConfig({ ...config, language: 'en' })}
                className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition cursor-pointer ${
                  config.language === 'en'
                    ? 'border-indigo-500 bg-indigo-600/20 text-white'
                    : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:text-slate-200'
                }`}
              >
                🇬🇧 Bahasa Inggris
              </button>
            </div>
          </div>

          {/* Mode Narasi (7 Pilihan) */}
          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/75 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Mode Narasi
              </label>
              <span className="text-[11px] text-slate-500">Instruksi gaya model</span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
              {NARRATION_MODES.map((m) => {
                const active = config.mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, mode: m.id })}
                    title={m.desc}
                    className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition cursor-pointer ${
                      active
                        ? 'border-indigo-500 bg-indigo-600/20 text-white shadow-sm'
                        : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span className="text-xs font-bold">{m.id}</span>
                    <span className="mt-0.5 line-clamp-1 text-[10px] text-slate-400">
                      {m.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Emotion & Vibe Control (8 Pilihan) */}
          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/75 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Kontrol Emosi & Pembawaan
              </label>
              <span className="text-[11px] text-indigo-300 font-medium">
                {config.emotion}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {EMOTION_VIBES.map((em) => {
                const active = config.emotion === em.id;
                return (
                  <button
                    key={em.id}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, emotion: em.id })}
                    className={`flex flex-col items-center justify-center rounded-xl border py-2.5 px-2 text-xs font-semibold transition cursor-pointer ${
                      active
                        ? 'border-violet-500 bg-violet-600/25 text-white shadow-sm'
                        : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <span className="text-base leading-none mb-1">{em.emoji}</span>
                    <span className="text-[11px]">{em.id}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tombol Besar GENERATE VOICE OVER + Progres Bertahap */}
          <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-b from-slate-900 to-indigo-950/30 p-5 space-y-4 shadow-xl">
            <button
              type="button"
              disabled={isGenerating}
              onClick={handleGenerate}
              className="group relative flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 px-6 py-4 text-base font-extrabold tracking-wide text-white shadow-xl shadow-indigo-600/30 transition hover:from-indigo-500 hover:via-violet-500 hover:to-indigo-500 disabled:opacity-60 cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  MEMPROSES VOICE OVER...
                </>
              ) : (
                <>
                  <Wand2 className="h-5 w-5" />
                  GENERATE VOICE OVER
                </>
              )}
            </button>

            <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
              <span>Model: {settings.model}</span>
              <span>{stats.segmentCount} segmen siap diproses</span>
            </div>

            {/* Indikator Progres Bertahap */}
            {progress.stage !== 'idle' && (
              <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/90 p-4">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-indigo-200">
                    {progress.message}
                  </span>
                  <span className="font-mono font-bold text-indigo-400">
                    {progress.percent}%
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    style={{ width: `${progress.percent}%` }}
                    className={`h-full rounded-full transition-all duration-300 ${
                      progress.stage === 'error'
                        ? 'bg-red-500'
                        : progress.stage === 'done'
                        ? 'bg-emerald-500'
                        : 'bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400'
                    }`}
                  />
                </div>

                {/* 5 Tahap Stepper */}
                <div className="grid grid-cols-5 gap-1 pt-1">
                  {PROGRESS_STAGES.map((st, idx) => {
                    const isCompleted =
                      progress.stage === 'done' ||
                      (currentStageIndex > idx && currentStageIndex !== -1);
                    const isCurrent =
                      progress.stage === st.id && progress.stage !== 'done';

                    return (
                      <div key={st.id} className="flex flex-col items-center text-center">
                        <div
                          className={`mb-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                            isCompleted
                              ? 'bg-emerald-500 text-slate-950'
                              : isCurrent
                              ? 'bg-indigo-500 text-white animate-pulse'
                              : 'bg-slate-800 text-slate-500'
                          }`}
                        >
                          {isCompleted ? '✓' : idx + 1}
                        </div>
                        <span
                          className={`text-[10px] leading-tight ${
                            isCompleted
                              ? 'text-emerald-300 font-medium'
                              : isCurrent
                              ? 'text-indigo-300 font-semibold'
                              : 'text-slate-500'
                          }`}
                        >
                          {st.label}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {isGenerating && (
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={handleCancelGenerate}
                      className="inline-flex items-center gap-1 text-xs font-medium text-red-400 hover:text-red-300 cursor-pointer"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Batalkan Proses
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Kotak Pesan Error (Kuota 429 / Key 401 / dll.) */}
            {errorMessage && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-xs text-red-200 leading-relaxed">
                <AlertTriangle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
                <div className="space-y-2">
                  <p>{errorMessage}</p>
                  {!settings.apiKey.trim() && (
                    <button
                      type="button"
                      onClick={onOpenSettings}
                      className="rounded-lg bg-red-500/25 px-3 py-1 text-xs font-semibold text-red-100 hover:bg-red-500/40 cursor-pointer"
                    >
                      Buka Pengaturan API Key →
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* HASIL & WAVEFORM AUDIO PLAYER */}
      {latestGenerated && (
        <div className="space-y-2 pt-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
            <Sparkles className="h-4 w-4" />
            Hasil Generate Terbaru — Siap Diputar & Diunduh
          </div>
          <WaveformPlayer
            title={latestGenerated.title}
            characterName={latestGenerated.characterName}
            geminiVoiceName={latestGenerated.geminiVoiceName}
            mode={latestGenerated.mode}
            emotion={latestGenerated.emotion}
            durationSec={latestGenerated.durationSec}
            mp3Blob={latestGenerated.mp3Blob}
            wavBlob={latestGenerated.wavBlob}
            waveformPeaks={latestGenerated.waveformPeaks}
            createdAt={latestGenerated.createdAt}
            segmentCount={latestGenerated.segmentCount}
            defaultExportFormat={settings.defaultExportFormat}
            autoPlayOnLoad={progress.stage === 'done'}
          />
        </div>
      )}
    </div>
  );
};
