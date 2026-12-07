import type {
  AppSettings,
  AudioHistoryItem,
  PronunciationRule,
  SavedProject,
  StudioConfig,
} from '../types';

const LS_SETTINGS_KEY = 'voice_studio_settings_v1';
const LS_DRAFT_KEY = 'voice_studio_draft_v1';
const LS_PRONUNCIATION_KEY = 'voice_studio_pronunciation_v1';

const DB_NAME = 'VoiceStudioBroadcastDB';
const DB_VERSION = 1;
const STORE_PROJECTS = 'projects';
const STORE_HISTORY = 'audio_history';

export const DEFAULT_SETTINGS: AppSettings = {
  apiKey: '',
  model: 'gemini-3.8-flash-lite-tts',
  defaultExportFormat: 'mp3-256',
};

export const DEFAULT_STUDIO_CONFIG: StudioConfig = {
  voiceId: 'female-news-anchor',
  mode: 'Berita',
  emotion: 'Tegas',
  language: 'id',
  speakingRate: 1.0,
  sentencePauseMs: 260,
};

export const DEFAULT_PRONUNCIATION_RULES: PronunciationRule[] = [
  { id: 'rule-1', term: 'UDINUS', spokenAs: 'Udinus', enabled: true },
  { id: 'rule-2', term: 'TVKU', spokenAs: 'Te Ve Ka U', enabled: true },
  { id: 'rule-3', term: 'UMKM', spokenAs: 'U Em Ka Em', enabled: true },
  { id: 'rule-4', term: 'BMKG', spokenAs: 'Be Em Ka Ge', enabled: true },
  { id: 'rule-5', term: 'WIB', spokenAs: 'Waktu Indonesia Barat', enabled: true },
];

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(LS_SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      model:
        parsed.model === 'gemini-3.8-flash-tts' || parsed.model === 'gemini-3.8-flash-lite-tts'
          ? parsed.model
          : 'gemini-3.8-flash-lite-tts',
      defaultExportFormat:
        parsed.defaultExportFormat === 'wav-24k' ? 'wav-24k' : 'mp3-256',
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(LS_SETTINGS_KEY, JSON.stringify(settings));
}

export interface StudioDraft {
  title: string;
  script: string;
  config: StudioConfig;
  updatedAt: string;
}

export function loadDraft(): StudioDraft | null {
  try {
    const raw = localStorage.getItem(LS_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StudioDraft;
    if (typeof parsed.script !== 'string') return null;
    return {
      title: parsed.title || 'Draft Narasi Baru',
      script: parsed.script,
      config: { ...DEFAULT_STUDIO_CONFIG, ...(parsed.config || {}) },
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveDraft(draft: StudioDraft): void {
  try {
    localStorage.setItem(LS_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Abaikan jika kuota localStorage penuh
  }
}

export function loadPronunciationRules(): PronunciationRule[] {
  try {
    const raw = localStorage.getItem(LS_PRONUNCIATION_KEY);
    if (!raw) {
      localStorage.setItem(LS_PRONUNCIATION_KEY, JSON.stringify(DEFAULT_PRONUNCIATION_RULES));
      return DEFAULT_PRONUNCIATION_RULES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_PRONUNCIATION_RULES;
  } catch {
    return DEFAULT_PRONUNCIATION_RULES;
  }
}

export function savePronunciationRules(rules: PronunciationRule[]): void {
  localStorage.setItem(LS_PRONUNCIATION_KEY, JSON.stringify(rules));
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
        const projectStore = db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
        projectStore.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_HISTORY)) {
        const historyStore = db.createObjectStore(STORE_HISTORY, { keyPath: 'id' });
        historyStore.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Gagal membuka IndexedDB'));
  });
}

export async function getAllProjects(): Promise<SavedProject[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readonly');
    const store = tx.objectStore(STORE_PROJECTS);
    const req = store.getAll();
    req.onsuccess = () => {
      const items = (req.result as SavedProject[]) || [];
      items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      resolve(items);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function saveProjectToDb(project: SavedProject): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readwrite');
    tx.objectStore(STORE_PROJECTS).put(project);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteProjectFromDb(id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readwrite');
    tx.objectStore(STORE_PROJECTS).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAllAudioHistory(): Promise<AudioHistoryItem[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_HISTORY, 'readonly');
    const store = tx.objectStore(STORE_HISTORY);
    const req = store.getAll();
    req.onsuccess = () => {
      const items = (req.result as AudioHistoryItem[]) || [];
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      resolve(items);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function saveAudioHistoryItem(item: AudioHistoryItem): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_HISTORY, 'readwrite');
    tx.objectStore(STORE_HISTORY).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteAudioHistoryItem(id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_HISTORY, 'readwrite');
    tx.objectStore(STORE_HISTORY).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearAllAudioHistory(): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_HISTORY, 'readwrite');
    tx.objectStore(STORE_HISTORY).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
