import { api } from "@/lib/api-client";
import type { AIAnalysisResponse, TranslateRequest, TranslateResponse } from "@/types";

export const translateService = {
  async translate(data: TranslateRequest): Promise<TranslateResponse> {
    return api.post<TranslateResponse>("/api/translate", data);
  },

  async detectLanguage(text: string) {
    return api.post<{ language: string; language_name: string; confidence: number }>(
      "/api/detect-language",
      { text }
    );
  },

  async analyze(data: { text: string; source_language: string; target_language: string }): Promise<AIAnalysisResponse> {
    return api.post<AIAnalysisResponse>("/api/analyze", data);
  },

  async correctGrammar(text: string, language: string) {
    return api.post<{ message: string }>("/api/grammar", { text, language });
  },

  async summarize(text: string, language: string) {
    return api.post<{ message: string }>("/api/summarize", { text, language });
  },

  async conversationTranslate(message: { text: string; language: string; speaker: string }, targetLanguage: string) {
    return api.post("/api/conversation", {
      message,
      target_language: targetLanguage,
    });
  },
};
