import React, { useEffect, useState } from 'react';
import {
  FolderClock,
  Mic2,
  Radio,
  Settings,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { ProjectsHistoryPage } from './components/ProjectsHistoryPage';
import { SettingsPage } from './components/SettingsPage';
import { StudioPage } from './components/StudioPage';
import { VoiceLibraryPage } from './components/VoiceLibraryPage';
import { SAMPLE_SCRIPTS } from './data/sampleScripts';
import {
  DEFAULT_STUDIO_CONFIG,
  clearAllAudioHistory,
  deleteAudioHistoryItem,
  deleteProjectFromDb,
  getAllAudioHistory,
  getAllProjects,
  loadDraft,
  loadPronunciationRules,
  loadSettings,
  saveAudioHistoryItem,
  saveDraft,
  saveProjectToDb,
  savePronunciationRules,
  saveSettings,
} from './services/storage';
import type {
  AppSettings,
  AudioHistoryItem,
  PronunciationRule,
  SavedProject,
  StudioConfig,
  TabId,
} from './types';

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('studio');
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [pronunciationRules, setPronunciationRules] = useState<PronunciationRule[]>(
    () => loadPronunciationRules()
  );

  // Muat draft otomatis atau contoh naskah pertama jika baru pertama kali dibuka
  const initialDraft = loadDraft();
  const [projectTitle, setProjectTitle] = useState<string>(
    initialDraft?.title || SAMPLE_SCRIPTS[0].title
  );
  const [script, setScript] = useState<string>(
    initialDraft ? initialDraft.script : SAMPLE_SCRIPTS[0].script
  );
  const [studioConfig, setStudioConfig] = useState<StudioConfig>(
    initialDraft?.config || DEFAULT_STUDIO_CONFIG
  );
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(
    initialDraft?.updatedAt || null
  );

  const [projects, setProjects] = useState<SavedProject[]>([]);
  const [history, setHistory] = useState<AudioHistoryItem[]>([]);
  const [latestGenerated, setLatestGenerated] = useState<AudioHistoryItem | null>(
    null
  );

  // Muat proyek & riwayat audio dari IndexedDB saat aplikasi dibuka / setelah refresh
  useEffect(() => {
    getAllProjects()
      .then(setProjects)
      .catch(() => {});
    getAllAudioHistory()
      .then((items) => {
        setHistory(items);
        if (items.length > 0) {
          setLatestGenerated(items[0]);
        }
      })
      .catch(() => {});
  }, []);

  // Auto-save draft ke localStorage setiap ada perubahan naskah/konfigurasi
  useEffect(() => {
    const timer = setTimeout(() => {
      const now = new Date().toISOString();
      saveDraft({
        title: projectTitle,
        script,
        config: studioConfig,
        updatedAt: now,
      });
      setDraftSavedAt(now);
    }, 450);

    return () => clearTimeout(timer);
  }, [projectTitle, script, studioConfig]);

  const handleSaveSettings = (next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const handleUpdatePronunciationRules = (rules: PronunciationRule[]) => {
    setPronunciationRules(rules);
    savePronunciationRules(rules);
  };

  const handleSaveProject = async () => {
    const now = new Date().toISOString();
    const project: SavedProject = {
      id: `proj-${Date.now()}`,
      title: projectTitle.trim() || 'Proyek Narasi Baru',
      script,
      config: studioConfig,
      createdAt: now,
      updatedAt: now,
    };
    await saveProjectToDb(project);
    const refreshed = await getAllProjects();
    setProjects(refreshed);
  };

  const handleLoadProject = (proj: SavedProject) => {
    setProjectTitle(proj.title);
    setScript(proj.script);
    setStudioConfig(proj.config);
    setActiveTab('studio');
  };

  const handleDeleteProject = async (id: string) => {
    await deleteProjectFromDb(id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const handleGeneratedSuccess = async (item: AudioHistoryItem) => {
    setLatestGenerated(item);
    await saveAudioHistoryItem(item);
    const refreshed = await getAllAudioHistory();
    setHistory(refreshed);
  };

  const handleReEditHistory = (item: AudioHistoryItem) => {
    setProjectTitle(item.title);
    setScript(item.script);
    setStudioConfig({
      voiceId: item.voiceId,
      mode: item.mode,
      emotion: item.emotion,
      language: item.language,
      speakingRate: item.speakingRate,
      sentencePauseMs: item.sentencePauseMs,
    });
    setLatestGenerated(item);
    setActiveTab('studio');
  };

  const handleDeleteHistory = async (id: string) => {
    await deleteAudioHistoryItem(id);
    setHistory((prev) => prev.filter((h) => h.id !== id));
    if (latestGenerated?.id === id) {
      setLatestGenerated(null);
    }
  };

  const handleClearAllHistory = async () => {
    await clearAllAudioHistory();
    setHistory([]);
    setLatestGenerated(null);
  };

  const handleSelectVoiceFromLibrary = (voiceId: string) => {
    setStudioConfig((prev) => ({ ...prev, voiceId }));
    setActiveTab('studio');
  };

  const navItems: {
    id: TabId;
    label: string;
    badge?: string | number;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'studio',
      label: 'Studio',
      icon: <Sliders className="h-4 w-4" />,
    },
    {
      id: 'voices',
      label: 'Voice Library',
      badge: 16,
      icon: <Mic2 className="h-4 w-4" />,
    },
    {
      id: 'projects',
      label: 'Proyek & Riwayat',
      badge: history.length > 0 ? history.length : undefined,
      icon: <FolderClock className="h-4 w-4" />,
    },
    {
      id: 'settings',
      label: 'Pengaturan',
      badge: !settings.apiKey.trim() ? '!' : undefined,
      icon: <Settings className="h-4 w-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100 flex flex-col">
      {/* Top Broadcast Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          {/* Brand Logo */}
          <div
            onClick={() => setActiveTab('studio')}
            className="flex items-center gap-3 cursor-pointer"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/25">
              <Radio className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-white">
                  Voice Studio
                </h1>
                <span className="rounded-full border border-indigo-500/30 bg-indigo-500/15 px-2 py-0.5 text-[10px] font-semibold text-indigo-300">
                  Broadcast AI • Gratis (BYOK)
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Platform Narasi & Voice Over Bahasa Indonesia Berbasis Gemini TTS
              </p>
            </div>
          </div>

          {/* Menu Navigasi */}
          <nav className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-800/90 bg-slate-900/90 p-1.5">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                      : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                        item.badge === '!'
                          ? 'bg-amber-400 text-slate-950'
                          : active
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {activeTab === 'studio' && (
          <StudioPage
            projectTitle={projectTitle}
            script={script}
            config={studioConfig}
            settings={settings}
            pronunciationRules={pronunciationRules}
            latestGenerated={latestGenerated}
            draftSavedAt={draftSavedAt}
            onChangeTitle={setProjectTitle}
            onChangeScript={setScript}
            onChangeConfig={setStudioConfig}
            onChangePronunciationRules={handleUpdatePronunciationRules}
            onSaveProject={handleSaveProject}
            onGeneratedSuccess={handleGeneratedSuccess}
            onOpenVoiceLibrary={() => setActiveTab('voices')}
            onOpenSettings={() => setActiveTab('settings')}
          />
        )}

        {activeTab === 'voices' && (
          <VoiceLibraryPage
            selectedVoiceId={studioConfig.voiceId}
            settings={settings}
            onSelectVoiceForStudio={handleSelectVoiceFromLibrary}
            onNavigateToSettings={() => setActiveTab('settings')}
          />
        )}

        {activeTab === 'projects' && (
          <ProjectsHistoryPage
            projects={projects}
            history={history}
            settings={settings}
            onLoadProject={handleLoadProject}
            onDeleteProject={handleDeleteProject}
            onReEditHistory={handleReEditHistory}
            onDeleteHistory={handleDeleteHistory}
            onClearAllHistory={handleClearAllHistory}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsPage
            settings={settings}
            onSaveSettings={handleSaveSettings}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/60 py-4 text-center text-xs text-slate-500">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-6">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            Voice Studio — Pemakaian Pribadi Produksi Konten Broadcast (Berita, Dokumenter, ILM, Talkshow)
          </span>
          <span className="font-mono text-[11px]">
            100% Client-Side • Tanpa Server • BYOK Gemini TTS ({settings.model})
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
