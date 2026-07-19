export interface User {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
}

export interface TranslateRequest {
  text: string;
  source_language: string;
  target_language: string;
  tone?: string;
  context?: string;
  style?: string;
}

export interface TranslateResponse {
  source_text: string;
  translated_text: string;
  source_language: string;
  target_language: string;
  confidence: number;
  tone?: string;
  sentiment?: string;
  summary?: string;
  alternatives: string[];
  explanation?: string;
  grammar_suggestions: string[];
  example_sentences: string[];
  synonyms: string[];
  pronunciation?: string;
  difficulty_level?: string;
  offensive_detected: boolean;
  reading_level?: string;
}

export interface HistoryItem {
  id: string;
  user_id: string;
  source_text: string;
  translated_text: string;
  source_language: string;
  target_language: string;
  confidence: number;
  tone?: string;
  summary?: string;
  favorite: boolean;
  audio_url?: string;
  created_at: string;
}

export interface HistoryListResponse {
  items: HistoryItem[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface AnalyticsData {
  daily_translations: { date: string; count: number }[];
  weekly_translations: { week: string; count: number }[];
  monthly_translations: { month: string; count: number }[];
  languages_used: Record<string, number>;
  average_confidence: number;
  most_translated_language: string;
  speech_usage_count: number;
  total_word_count: number;
  total_translations: number;
}

export interface UserSettings {
  theme: string;
  notifications: boolean;
  default_source_language: string;
  default_target_language: string;
  voice_enabled: boolean;
  microphone_device?: string;
  auto_detect: boolean;
  save_history: boolean;
}

export interface SpeechToTextResponse {
  text: string;
  language: string;
  confidence: number;
  duration?: number;
}

export interface AIAnalysisResponse {
  detected_language: string;
  confidence: number;
  tone: string;
  sentiment: string;
  context: string;
  grammar_corrections: string[];
  alternatives: string[];
  explanation: string;
  example_sentences: string[];
  synonyms: string[];
  pronunciation: string;
  difficulty_level: string;
  reading_level: string;
  offensive_detected: boolean;
  easier_vocabulary: string[];
}

export interface ConversationMessage {
  text: string;
  language: string;
  speaker: string;
}
