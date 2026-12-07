export type TabId = 'studio' | 'voices' | 'projects' | 'settings';

export type GeminiTtsModel = 'gemini-3.8-flash-lite-tts' | 'gemini-3.8-flash-tts';

export type NarrationMode =
  | 'Berita'
  | 'Dokumenter'
  | 'Sinematik'
  | 'Bercerita'
  | 'Iklan'
  | 'Animasi'
  | 'Puisi';

export type EmotionVibe =
  | 'Netral'
  | 'Tegas'
  | 'Tenang'
  | 'Ceria'
  | 'Semangat'
  | 'Sedih'
  | 'Marah'
  | 'Misterius';

export type NarrationLanguage = 'id' | 'en';

export type SpeakingSpeed = 'slow' | ' slightly_slow' | 'normal' | 'slightly_fast' | 'fast';

export type ExportFormat = 'mp3-256' | 'wav-24k';

export interface PronunciationRule {
  id: string;
  term: string;
  spokenAs: string;
  enabled: boolean;
}

export interface VoiceCharacter {
  id: string;
  name: string; // e.g., "Female Young Adult"
  indonesianTitle: string; // e.g., "Narator Muda & Segar"
  geminiVoiceName: string; // e.g., "Leda", "Kore", "Puck", etc.
  gender: 'Wanita' | 'Pria';
  tags: string[];
  description: string;
  bestFor: string;
  accentColor: string;
  previewTextId: string;
  previewStyle: string;
}

export interface StudioConfig {
  voiceId: string;
  mode: NarrationMode;
  emotion: EmotionVibe;
  language: NarrationLanguage;
  speakingRate: number; // 0.8 to 1.25
  sentencePauseMs: number; // 0 to 1200 ms inter-chunk / sentence pause
}

export interface SavedProject {
  id: string;
  title: string;
  script: string;
  config: StudioConfig;
  createdAt: string;
  updatedAt: string;
}

export interface AudioHistoryItem {
  id: string;
  title: string;
  script: string;
  voiceId: string;
  characterName: string;
  geminiVoiceName: string;
  mode: NarrationMode;
  emotion: EmotionVibe;
  language: NarrationLanguage;
  speakingRate: number;
  sentencePauseMs: number;
  modelUsed: GeminiTtsModel;
  segmentCount: number;
  durationSec: number;
  mp3SizeBytes: number;
  wavSizeBytes: number;
  createdAt: string;
  mp3Blob: Blob;
  wavBlob: Blob;
  waveformPeaks: number[];
}

export interface AppSettings {
  apiKey: string;
  model: GeminiTtsModel;
  defaultExportFormat: ExportFormat;
}

export type GenerationStage =
  | 'idle'
  | 'preparing'
  | 'chunking'
  | 'generating'
  | 'encoding'
  | 'done'
  | 'error';

export interface GenerationProgress {
  stage: GenerationStage;
  message: string;
  currentSegment: number;
  totalSegments: number;
  percent: number;
}
