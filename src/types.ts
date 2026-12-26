export type TopicCategory = 'spasial' | 'lingkungan' | 'geografi' | 'sehari-hari';

export type LanguageMode = 'bilingual' | 'en_only' | 'id_only';

export type SessionMode = 'free_call' | 'ielts_sim';

export type ExpressionStyle = 'hangat' | 'antusias' | 'tenang';

export type AppView = 'beranda' | 'karakter' | 'topik' | 'riwayat' | 'telepon' | 'evaluasi';

export interface CharacterTheme {
  accent: string;
  accentHover: string;
  accentSoft: string;
  accentBorder: string;
  callBgFrom: string;
  callBgVia: string;
  callBgTo: string;
  ringGlow: string;
  subtleSurface: string;
  badgeText: string;
  patternStroke: string;
}

export interface AICharacter {
  id: string;
  name: string;
  shortName: string;
  role: string;
  specialty: string;
  primaryCategory: TopicCategory;
  accentLabel: string;
  intonationTag: string;
  voiceName: string;
  previewLanguage: string;
  previewStyle: string;
  previewText: string;
  portrait: string;
  initials: string;
  bio: string;
  speakingStyle: string;
  bestFor: string[];
  greetingQuote: string;
  personaPrompt: string;
  theme: CharacterTheme;
}

export interface TopicItem {
  id: string;
  title: string;
  englishTitle: string;
  category: TopicCategory;
  level: 'Pemula' | 'Menengah' | 'Mahir';
  durationMinutes: number;
  description: string;
  openerPrompt: string;
  ieltsCueCard: {
    prompt: string;
    bullets: string[];
  };
  keywords: Array<{
    term: string;
    meaningId: string;
  }>;
  indonesianPrompts: string[];
}

export interface CustomTopicPayload {
  title: string;
  category: TopicCategory;
  notes: string;
}

export interface CallSettings {
  languageMode: LanguageMode;
  sessionMode: SessionMode;
  expressionStyle: ExpressionStyle;
  silenceSeconds: number; // 0 = off, 6, 8, 12
  voiceOverride?: string;
}

export interface TranscriptEntry {
  id: string;
  role: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: number;
  isNudge?: boolean;
}

export interface BetterExpression {
  original: string;
  improved: string;
  explanation: string;
}

export interface CriteriaScore {
  score: number;
  feedback: string;
}

export interface EvaluationResult {
  overallBand: number;
  summary: string;
  criteria: {
    fluency: CriteriaScore;
    lexical: CriteriaScore;
    grammar: CriteriaScore;
    naturalness: CriteriaScore;
  };
  strengths: string[];
  improvements: string[];
  betterExpressions: BetterExpression[];
  topicVocabUsed: string[];
  suggestedVocab: Array<{
    term: string;
    meaningId: string;
    example: string;
  }>;
  encouragementId: string;
}

export interface SessionRecord {
  id: string;
  createdAt: string;
  characterId: string;
  characterName: string;
  topicId: string;
  topicTitle: string;
  category: TopicCategory;
  durationSec: number;
  mode: SessionMode;
  languageMode: LanguageMode;
  transcript: TranscriptEntry[];
  evaluation: EvaluationResult;
}

export interface PresetVoiceOption {
  id: string;
  display_name?: string;
  description?: string;
  gender?: string;
  language_code?: string;
  accent?: string;
}
