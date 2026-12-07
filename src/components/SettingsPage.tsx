import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Save,
  ShieldCheck,
  Sliders,
  Trash2,
  Wifi,
} from 'lucide-react';
import { GeminiTtsError, testGeminiConnection } from '../services/geminiTts';
import type { AppSettings, ExportFormat, GeminiTtsModel } from '../types';

interface SettingsPageProps {
  settings: AppSettings;
  onSaveSettings: (next: AppSettings) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  onSaveSettings,
}) => {
  const [apiKeyInput, setApiKeyInput] = useState(settings.apiKey);
  const [modelInput, setModelInput] = useState<GeminiTtsModel>(settings.model);
  const [exportInput, setExportInput] = useState<ExportFormat>(
    settings.defaultExportFormat
  );
  const [showKey, setShowKey] = useState(false);

  const [savedNotice, setSavedNotice] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: AppSettings = {
      apiKey: apiKeyInput.trim(),
      model: modelInput,
      defaultExportFormat: exportInput,
    };
    onSaveSettings(cleaned);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleClearKey = () => {
    setApiKeyInput('');
    const next: AppSettings = {
      ...settings,
      apiKey: '',
    };
    onSaveSettings(next);
    setTestResult(null);
  };

  const handleTestConnection = async () => {
    setTestResult(null);
    if (!apiKeyInput.trim()) {
      setTestResult({
        ok: false,
        message: 'Masukkan API Key Gemini terlebih dahulu sebelum menjalankan tes koneksi.',
      });
      return;
    }

    setTesting(true);
    try {
      const res = await testGeminiConnection(apiKeyInput.trim(), modelInput);
      // Sekalian simpan otomatis jika berhasil tes
      onSaveSettings({
        apiKey: apiKeyInput.trim(),
        model: modelInput,
        defaultExportFormat: exportInput,
      });
      setTestResult({
        ok: true,
        message: `Koneksi berhasil! Model ${modelInput} aktif dan merespons audio ${res.sampleRate} Hz (${res.durationMs} ms). Pengaturan otomatis disimpan.`,
      });
    } catch (err) {
      if (err instanceof GeminiTtsError) {
        setTestResult({ ok: false, message: err.message });
      } else {
        setTestResult({
          ok: false,
          message: 'Terjadi kesalahan saat menguji koneksi ke Gemini API.',
        });
      }
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-2xl border border-slate-800/90 bg-slate-900/75 p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
            <Sliders className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Pengaturan Studio</h2>
            <p className="text-xs text-slate-400">
              Mode BYOK (Bring Your Own Key) — Tanpa server perantara, API Key disimpan hanya di localStorage browser Anda.
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-6 space-y-6">
          {/* Input API Key */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-sm font-semibold text-white">
                <KeyRound className="h-4 w-4 text-indigo-400" />
                Gemini API Key (Free Tier / Pribadi)
              </label>
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-medium text-indigo-400 hover:text-indigo-300 underline"
              >
                Dapatkan API Key Gratis di Google AI Studio →
              </a>
            </div>

            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="Tempel API Key Gemini Anda di sini (contoh: AIzaSy...)"
                autoComplete="off"
                spellCheck={false}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 py-3 pl-4 pr-24 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowKey((s) => !s)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-200 cursor-pointer"
                  title={showKey ? 'Sembunyikan API Key' : 'Tampilkan API Key'}
                >
                  {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
                {apiKeyInput && (
                  <button
                    type="button"
                    onClick={handleClearKey}
                    className="rounded-lg p-2 text-red-400 hover:bg-red-500/15 cursor-pointer"
                    title="Hapus API Key dari Browser"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>
                  Aman: Key tidak pernah ditulis di kode sumber dan hanya dikirim langsung dari browser ke{' '}
                  <code className="text-slate-300">generativelanguage.googleapis.com</code>.
                </span>
              </div>

              <button
                type="button"
                onClick={handleTestConnection}
                disabled={testing}
                className="inline-flex items-center gap-2 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-4 py-2 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25 disabled:opacity-60 cursor-pointer"
              >
                {testing ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Menguji Koneksi...
                  </>
                ) : (
                  <>
                    <Wifi className="h-3.5 w-3.5" />
                    Tes Koneksi API
                  </>
                )}
              </button>
            </div>

            {/* Hasil Tes Koneksi */}
            {testResult && (
              <div
                className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs leading-relaxed ${
                  testResult.ok
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                    : 'border-red-500/40 bg-red-500/10 text-red-200'
                }`}
              >
                {testResult.ok ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                ) : (
                  <AlertTriangle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
                )}
                <span>{testResult.message}</span>
              </div>
            )}
          </div>

          {/* Pilihan Model Gemini TTS */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-5 space-y-3">
            <label className="block text-sm font-semibold text-white">
              Pilihan Model Gemini TTS
            </label>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <button
                type="button"
                onClick={() => setModelInput('gemini-3.8-flash-lite-tts')}
                className={`rounded-xl border p-4 text-left transition cursor-pointer ${
                  modelInput === 'gemini-3.8-flash-lite-tts'
                    ? 'border-indigo-500 bg-indigo-950/35'
                    : 'border-slate-800 bg-slate-900/80 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-indigo-300">
                    gemini-3.8-flash-lite-tts
                  </span>
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    Default • Hemat Kuota
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                  Direkomendasikan untuk penggunaan harian Free Tier. Cepat, responsif, dan hemat batas kuota harian.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setModelInput('gemini-3.8-flash-tts')}
                className={`rounded-xl border p-4 text-left transition cursor-pointer ${
                  modelInput === 'gemini-3.8-flash-tts'
                    ? 'border-indigo-500 bg-indigo-950/35'
                    : 'border-slate-800 bg-slate-900/80 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-cyan-300">
                    gemini-3.8-flash-tts
                  </span>
                  <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                    Kualitas Studio
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                  Nuansa akting vokal dan ekspresi emosional paling kaya untuk produksi narasi sinematik atau dokumenter utama.
                </p>
              </button>
            </div>
          </div>

          {/* Kualitas & Format Ekspor Default */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-5 space-y-3">
            <label className="block text-sm font-semibold text-white">
              Kualitas & Format Ekspor Default
            </label>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <button
                type="button"
                onClick={() => setExportInput('mp3-256')}
                className={`rounded-xl border p-4 text-left transition cursor-pointer ${
                  exportInput === 'mp3-256'
                    ? 'border-emerald-500 bg-emerald-950/25'
                    : 'border-slate-800 bg-slate-900/80 hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-bold text-white">
                  MP3 256 kbps (48 kHz Broadcast)
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Ukuran efisien dengan kualitas tinggi siap masuk software editing video TV (Premiere, DaVinci, CapCut).
                </p>
              </button>

              <button
                type="button"
                onClick={() => setExportInput('wav-24k')}
                className={`rounded-xl border p-4 text-left transition cursor-pointer ${
                  exportInput === 'wav-24k'
                    ? 'border-cyan-500 bg-cyan-950/25'
                    : 'border-slate-800 bg-slate-900/80 hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-bold text-white">
                  WAV 24 kHz (16-bit PCM Lossless)
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Audio mentah tanpa kompresi langsung dari keluaran asli Gemini TTS untuk mastering lanjutan.
                </p>
              </button>
            </div>
          </div>

          {/* Catatan Kuota Gratis */}
          <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4 text-xs text-slate-300 leading-relaxed">
            <strong className="text-amber-300">Informasi Kuota Free Tier Gemini API:</strong>{' '}
            Aplikasi ini memakai kuota gratis dari akun Google AI Studio milik Anda sendiri. Kuota harian Free Tier memiliki batas permintaan per menit dan per hari. Apabila kuota hari ini habis (HTTP 429), aplikasi akan menampilkan pemberitahuan yang jelas dan kuota akan pulih kembali keesokan harinya.
          </div>

          {/* Tombol Simpan */}
          <div className="flex items-center justify-end gap-3">
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Pengaturan berhasil disimpan!
              </span>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-500 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              Simpan Pengaturan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
