import { api } from "@/lib/api-client";
import type { SpeechToTextResponse } from "@/types";

export interface SubtitleResponse {
  segments: {
    index: number;
    start_time: number;
    end_time: number;
    text: string;
    translated_text?: string;
  }[];
  source_language: string;
  target_language: string;
  srt_content?: string;
}

export interface OCRResponse {
  extracted_text: string;
  translated_text?: string;
  source_language: string;
  confidence: number;
}

export interface PDFTranslationResponse {
  original_pages: number;
  translated_text: string;
  download_id?: string;
}

export const speechService = {
  async speechToText(file: Blob, language = "auto"): Promise<SpeechToTextResponse> {
    const formData = new FormData();
    formData.append("file", file, "recording.webm");
    formData.append("language", language);
    return api.post<SpeechToTextResponse>("/api/speech-to-text", formData);
  },

  async generateSubtitles(file: File, targetLanguage: string): Promise<SubtitleResponse> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("target_language", targetLanguage);
    return api.post<SubtitleResponse>("/api/subtitles", formData);
  },

  async ocrTranslate(file: File, targetLanguage: string): Promise<OCRResponse> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("target_language", targetLanguage);
    return api.post<OCRResponse>("/api/ocr", formData);
  },

  async translatePdf(file: File, targetLanguage: string): Promise<PDFTranslationResponse> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("target_language", targetLanguage);
    return api.post<PDFTranslationResponse>("/api/translate-pdf", formData);
  },
};
