import React, { useState } from 'react';
import {
  Clock,
  Download,
  Edit3,
  FileAudio,
  FolderOpen,
  History,
  Play,
  Trash2,
} from 'lucide-react';
import type { AppSettings, AudioHistoryItem, SavedProject } from '../types';
import {
  buildAutoFilename,
  formatBytes,
  formatDuration,
  triggerBlobDownload,
} from '../utils/audioEngine';
import { WaveformPlayer } from './WaveformPlayer';

interface ProjectsHistoryPageProps {
  projects: SavedProject[];
  history: AudioHistoryItem[];
  settings: AppSettings;
  onLoadProject: (project: SavedProject) => void;
  onDeleteProject: (id: string) => void;
  onReEditHistory: (item: AudioHistoryItem) => void;
  onDeleteHistory: (id: string) => void;
  onClearAllHistory: () => void;
}

function formatDateId(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export const ProjectsHistoryPage: React.FC<ProjectsHistoryPageProps> = ({
  projects,
  history,
  settings,
  onLoadProject,
  onDeleteProject,
  onReEditHistory,
  onDeleteHistory,
  onClearAllHistory,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'history' | 'projects'>('history');
  const [activePlayerItemId, setActivePlayerItemId] = useState<string | null>(
    history[0]?.id ?? null
  );

  const selectedHistoryItem =
    history.find((h) => h.id === activePlayerItemId) || null;

  return (
    <div className="space-y-6">
      {/* Header & Sub-tab Switcher */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">
            Proyek Saya & Riwayat Audio
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Seluruh proyek naskah dan file audio hasil generate tersimpan secara lokal di browser (IndexedDB) dan tetap utuh setelah halaman di-refresh.
          </p>
        </div>

        <div className="flex rounded-xl border border-slate-800 bg-slate-950 p-1 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setActiveSubTab('history')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              activeSubTab === 'history'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <History className="h-4 w-4" />
            Riwayat Audio ({history.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('projects')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              activeSubTab === 'projects'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FolderOpen className="h-4 w-4" />
            Proyek Tersimpan ({projects.length})
          </button>
        </div>
      </div>

      {/* TAB 1: RIWAYAT AUDIO */}
      {activeSubTab === 'history' && (
        <div className="space-y-5">
          {selectedHistoryItem && (
            <WaveformPlayer
              title={selectedHistoryItem.title}
              characterName={selectedHistoryItem.characterName}
              geminiVoiceName={selectedHistoryItem.geminiVoiceName}
              mode={selectedHistoryItem.mode}
              emotion={selectedHistoryItem.emotion}
              durationSec={selectedHistoryItem.durationSec}
              mp3Blob={selectedHistoryItem.mp3Blob}
              wavBlob={selectedHistoryItem.wavBlob}
              waveformPeaks={selectedHistoryItem.waveformPeaks}
              createdAt={selectedHistoryItem.createdAt}
              segmentCount={selectedHistoryItem.segmentCount}
              defaultExportFormat={settings.defaultExportFormat}
            />
          )}

          {history.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-12 text-center">
              <FileAudio className="mx-auto h-10 w-10 text-slate-600" />
              <h3 className="mt-3 text-base font-semibold text-slate-300">
                Belum Ada Riwayat Voice Over
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Hasil generate voice over dari halaman Studio akan otomatis tersimpan di sini beserta file MP3 dan WAV-nya.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">
                  Menampilkan {history.length} rekaman tersimpan di browser
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        'Hapus seluruh riwayat audio dari penyimpanan browser?'
                      )
                    ) {
                      onClearAllHistory();
                      setActivePlayerItemId(null);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/20 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Bersihkan Semua Riwayat
                </button>
              </div>

              {history.map((item) => {
                const isPlayingCard = selectedHistoryItem?.id === item.id;
                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-5 transition ${
                      isPlayingCard
                        ? 'border-indigo-500/60 bg-indigo-950/20'
                        : 'border-slate-800/90 bg-slate-900/70 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div className="min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-semibold text-white">
                            {item.title}
                          </h3>
                          <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-xs font-medium text-indigo-300">
                            {item.characterName} ({item.geminiVoiceName})
                          </span>
                          <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                            {item.mode} • {item.emotion}
                          </span>
                        </div>

                        <p className="line-clamp-2 text-xs text-slate-400 leading-relaxed">
                          "{item.script}"
                        </p>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-mono">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {formatDateId(item.createdAt)}
                          </span>
                          <span>• Durasi: {formatDuration(item.durationSec)}</span>
                          <span>• MP3: {formatBytes(item.mp3SizeBytes)}</span>
                          <span>• WAV: {formatBytes(item.wavSizeBytes)}</span>
                          <span>• {item.segmentCount} segmen</span>
                        </div>
                      </div>

                      {/* Tombol Aksi Riwayat: Play / Download MP3 / Edit Ulang / Hapus */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setActivePlayerItemId(item.id)}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                            isPlayingCard
                              ? 'bg-indigo-600 text-white'
                              : 'border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                          }`}
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                          {isPlayingCard ? 'Sedang Aktif' : 'Putar'}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            triggerBlobDownload(
                              item.mp3Blob,
                              buildAutoFilename(
                                item.characterName,
                                'mp3',
                                item.createdAt
                              )
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600/90 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Unduh MP3
                        </button>

                        <button
                          type="button"
                          onClick={() => onReEditHistory(item)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-indigo-500/50 hover:text-indigo-200 cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit Ulang
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm('Hapus riwayat audio ini?')) {
                              onDeleteHistory(item.id);
                              if (activePlayerItemId === item.id) {
                                setActivePlayerItemId(null);
                              }
                            }
                          }}
                          className="inline-flex items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 p-2 text-red-300 hover:bg-red-500/20 cursor-pointer"
                          title="Hapus Riwayat"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PROYEK NASKAH TERSIMPAN */}
      {activeSubTab === 'projects' && (
        <div>
          {projects.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-12 text-center">
              <FolderOpen className="mx-auto h-10 w-10 text-slate-600" />
              <h3 className="mt-3 text-base font-semibold text-slate-300">
                Belum Ada Proyek Tersimpan
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Gunakan tombol "Simpan Proyek" di halaman Studio untuk menyimpan naskah beserta konfigurasi karakter dan emosinya.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-slate-900/75 p-5 hover:border-slate-700"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-white">
                        {proj.title}
                      </h3>
                      <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] text-indigo-300 font-medium">
                        {proj.config.mode} • {proj.config.emotion}
                      </span>
                    </div>

                    <p className="mt-2.5 line-clamp-3 text-xs text-slate-400 leading-relaxed">
                      {proj.script}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                    <span className="text-[11px] font-mono text-slate-500">
                      Diperbarui: {formatDateId(proj.updatedAt)}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onLoadProject(proj)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Buka di Studio
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Hapus proyek "${proj.title}"?`)) {
                            onDeleteProject(proj.id);
                          }
                        }}
                        className="inline-flex items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 p-1.5 text-red-300 hover:bg-red-500/20 cursor-pointer"
                        title="Hapus Proyek"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
