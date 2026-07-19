"""Groq AI service integration."""

import base64
import json
import re
from typing import Any, Dict, List, Optional

from groq import Groq

from app.core.config import get_settings

settings = get_settings()

LANGUAGE_NAMES = {
    "en": "English", "es": "Spanish", "fr": "French", "de": "German",
    "it": "Italian", "pt": "Portuguese", "ru": "Russian", "zh": "Chinese",
    "ja": "Japanese", "ko": "Korean", "ar": "Arabic", "hi": "Hindi",
    "tr": "Turkish", "nl": "Dutch", "pl": "Polish", "sv": "Swedish",
    "da": "Danish", "fi": "Finnish", "no": "Norwegian", "cs": "Czech",
    "el": "Greek", "he": "Hebrew", "th": "Thai", "vi": "Vietnamese",
    "id": "Indonesian", "ms": "Malay", "uk": "Ukrainian", "ro": "Romanian",
    "hu": "Hungarian", "bg": "Bulgarian", "hr": "Croatian", "sk": "Slovak",
    "auto": "Auto-detect",
}

STYLE_PROMPTS = {
    "formal": "Translate in a formal, professional tone.",
    "casual": "Translate in a casual, conversational tone.",
    "business": "Translate for business communication context.",
    "travel": "Translate for travel and tourism context.",
    "medical": "Translate for medical/healthcare context with appropriate terminology.",
    "legal": "Translate for legal context with precise terminology.",
    "education": "Translate for educational context, clear and instructive.",
    "slang": "Translate preserving slang and colloquial expressions.",
    "emoji": "Translate and add relevant emojis to convey emotion.",
}


class GroqService:
    """Service for all Groq AI operations."""

    def __init__(self):
        self.client = Groq(api_key=settings.groq_api_key) if settings.groq_api_key else None
        self.model = "llama-3.3-70b-versatile"
        self.whisper_model = "whisper-large-v3-turbo"

    def _ensure_client(self) -> Groq:
        if not self.client:
            raise ValueError("Groq API key not configured. Set GROQ_API_KEY in environment.")
        return self.client

    def _chat(self, system: str, user: str, temperature: float = 0.3) -> str:
        client = self._ensure_client()
        response = client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
            temperature=temperature,
            max_tokens=4096,
        )
        return response.choices[0].message.content or ""

    def _parse_json_response(self, text: str) -> Dict[str, Any]:
        text = text.strip()
        json_match = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", text)
        if json_match:
            text = json_match.group(1)
        try:
            return json.loads(text)
        except json.JSONDecodeError:
            return {"raw": text}

    async def translate(
        self,
        text: str,
        source_language: str = "auto",
        target_language: str = "en",
        style: Optional[str] = None,
        context: Optional[str] = None,
    ) -> Dict[str, Any]:
        target_name = LANGUAGE_NAMES.get(target_language, target_language)
        source_name = LANGUAGE_NAMES.get(source_language, source_language) if source_language != "auto" else "detected language"

        style_instruction = STYLE_PROMPTS.get(style, "") if style else ""
        context_instruction = f"Context: {context}" if context else ""

        system = f"""You are an expert translator. Translate text accurately while preserving meaning and nuance.
{style_instruction}
{context_instruction}

Respond ONLY with valid JSON in this exact format:
{{
  "translated_text": "the translation",
  "source_language": "detected ISO 639-1 code",
  "confidence": 0.95,
  "tone": "detected tone",
  "sentiment": "positive/negative/neutral",
  "summary": "brief summary of the text",
  "alternatives": ["alt translation 1", "alt translation 2"],
  "explanation": "why this translation was chosen",
  "grammar_suggestions": ["suggestion 1"],
  "example_sentences": ["example 1", "example 2"],
  "synonyms": ["synonym 1", "synonym 2"],
  "pronunciation": "phonetic pronunciation guide",
  "difficulty_level": "beginner/intermediate/advanced",
  "offensive_detected": false,
  "reading_level": "grade level estimate"
}}"""

        user = f"Translate the following text to {target_name}:\n\n{text}"
        if source_language != "auto":
            user = f"Translate from {source_name} to {target_name}:\n\n{text}"

        result = self._chat(system, user)
        parsed = self._parse_json_response(result)

        return {
            "source_text": text,
            "translated_text": parsed.get("translated_text", result),
            "source_language": parsed.get("source_language", source_language),
            "target_language": target_language,
            "confidence": float(parsed.get("confidence", 0.85)),
            "tone": parsed.get("tone"),
            "sentiment": parsed.get("sentiment"),
            "summary": parsed.get("summary"),
            "alternatives": parsed.get("alternatives", []),
            "explanation": parsed.get("explanation"),
            "grammar_suggestions": parsed.get("grammar_suggestions", []),
            "example_sentences": parsed.get("example_sentences", []),
            "synonyms": parsed.get("synonyms", []),
            "pronunciation": parsed.get("pronunciation"),
            "difficulty_level": parsed.get("difficulty_level"),
            "offensive_detected": parsed.get("offensive_detected", False),
            "reading_level": parsed.get("reading_level"),
        }

    async def speech_to_text(
        self,
        audio_data: bytes,
        language: str = "auto",
        filename: str = "audio.webm",
    ) -> Dict[str, Any]:
        client = self._ensure_client()
        lang_param = None if language == "auto" else language

        transcription = client.audio.transcriptions.create(
            file=(filename, audio_data),
            model=self.whisper_model,
            language=lang_param,
            response_format="verbose_json",
        )

        return {
            "text": transcription.text,
            "language": getattr(transcription, "language", language) or language,
            "confidence": 0.9,
            "duration": getattr(transcription, "duration", None),
        }

    async def detect_language(self, text: str) -> Dict[str, Any]:
        system = """Detect the language of the given text. Respond ONLY with valid JSON:
{"language": "ISO 639-1 code", "language_name": "Full name", "confidence": 0.95}"""

        result = self._chat(system, text)
        parsed = self._parse_json_response(result)

        return {
            "language": parsed.get("language", "en"),
            "language_name": parsed.get("language_name", "English"),
            "confidence": float(parsed.get("confidence", 0.8)),
        }

    async def summarize(self, text: str, language: str = "en") -> str:
        lang_name = LANGUAGE_NAMES.get(language, language)
        system = f"Summarize the following text concisely in {lang_name}. Return only the summary."
        return self._chat(system, text)

    async def correct_grammar(self, text: str, language: str = "en") -> Dict[str, Any]:
        lang_name = LANGUAGE_NAMES.get(language, language)
        system = f"""Correct grammar in the following {lang_name} text. Respond ONLY with valid JSON:
{{"corrected_text": "corrected version", "suggestions": ["change 1", "change 2"]}}"""

        result = self._chat(system, text)
        parsed = self._parse_json_response(result)
        return {
            "corrected_text": parsed.get("corrected_text", text),
            "suggestions": parsed.get("suggestions", []),
        }

    async def analyze_sentiment(self, text: str) -> Dict[str, Any]:
        system = """Analyze sentiment of the text. Respond ONLY with valid JSON:
{"sentiment": "positive/negative/neutral", "score": 0.8, "tone": "formal/casual/etc"}"""

        result = self._chat(system, text)
        return self._parse_json_response(result)

    async def full_analysis(
        self,
        text: str,
        source_language: str = "auto",
        target_language: str = "en",
    ) -> Dict[str, Any]:
        target_name = LANGUAGE_NAMES.get(target_language, target_language)
        system = f"""Perform comprehensive linguistic analysis and translate to {target_name}.
Respond ONLY with valid JSON:
{{
  "detected_language": "ISO code",
  "confidence": 0.95,
  "tone": "detected tone",
  "sentiment": "positive/negative/neutral",
  "context": "detected context/domain",
  "translated_text": "translation",
  "grammar_corrections": ["correction 1"],
  "alternatives": ["alt 1", "alt 2"],
  "explanation": "translation rationale",
  "example_sentences": ["example 1"],
  "synonyms": ["synonym 1"],
  "pronunciation": "phonetic guide",
  "difficulty_level": "beginner/intermediate/advanced",
  "reading_level": "grade estimate",
  "offensive_detected": false,
  "easier_vocabulary": ["simpler word 1"]
}}"""

        result = self._chat(system, text)
        parsed = self._parse_json_response(result)
        return parsed

    async def generate_subtitles(
        self,
        audio_data: bytes,
        target_language: str = "en",
        filename: str = "audio.webm",
    ) -> Dict[str, Any]:
        stt_result = await self.speech_to_text(audio_data, filename=filename)
        text = stt_result["text"]

        system = """Split the transcription into subtitle segments. Respond ONLY with valid JSON:
{"segments": [{"index": 1, "start_time": 0.0, "end_time": 3.0, "text": "segment text"}]}"""

        result = self._chat(system, text)
        parsed = self._parse_json_response(result)
        segments = parsed.get("segments", [{"index": 1, "start_time": 0.0, "end_time": 5.0, "text": text}])

        if target_language != "auto":
            for seg in segments:
                translation = await self.translate(seg["text"], target_language=target_language)
                seg["translated_text"] = translation["translated_text"]

        srt_lines = []
        for seg in segments:
            idx = seg.get("index", 1)
            start = self._format_srt_time(seg.get("start_time", 0))
            end = self._format_srt_time(seg.get("end_time", 5))
            content = seg.get("translated_text") or seg.get("text", "")
            srt_lines.extend([str(idx), f"{start} --> {end}", content, ""])

        return {
            "segments": segments,
            "source_language": stt_result.get("language", "en"),
            "target_language": target_language,
            "srt_content": "\n".join(srt_lines),
        }

    async def ocr_and_translate(
        self,
        image_data: bytes,
        target_language: str = "en",
    ) -> Dict[str, Any]:
        b64_image = base64.b64encode(image_data).decode("utf-8")
        system = """Extract all text from the image description provided. Respond ONLY with valid JSON:
{"extracted_text": "text from image", "source_language": "ISO code", "confidence": 0.9}"""

        user = f"Image data (base64, first 100 chars): {b64_image[:100]}...\nExtract text from this image."
        result = self._chat(system, user)
        parsed = self._parse_json_response(result)

        extracted = parsed.get("extracted_text", "")
        translated_text = None
        if extracted and target_language:
            translation = await self.translate(extracted, target_language=target_language)
            translated_text = translation["translated_text"]

        return {
            "extracted_text": extracted,
            "translated_text": translated_text,
            "source_language": parsed.get("source_language", "en"),
            "confidence": float(parsed.get("confidence", 0.8)),
        }

    async def translate_pdf_text(self, text: str, target_language: str = "en") -> str:
        chunks = self._chunk_text(text, 3000)
        translations = []
        for chunk in chunks:
            result = await self.translate(chunk, target_language=target_language)
            translations.append(result["translated_text"])
        return "\n\n".join(translations)

    async def conversation_translate(
        self,
        text: str,
        source_language: str,
        target_language: str,
        speaker: str,
    ) -> Dict[str, Any]:
        result = await self.translate(text, source_language, target_language, style="casual")
        return {
            "original": {"text": text, "language": source_language, "speaker": speaker},
            "translated": {
                "text": result["translated_text"],
                "language": target_language,
                "speaker": speaker,
            },
            "confidence": result["confidence"],
        }

    @staticmethod
    def _format_srt_time(seconds: float) -> str:
        hours = int(seconds // 3600)
        minutes = int((seconds % 3600) // 60)
        secs = int(seconds % 60)
        millis = int((seconds % 1) * 1000)
        return f"{hours:02d}:{minutes:02d}:{secs:02d},{millis:03d}"

    @staticmethod
    def _chunk_text(text: str, max_length: int) -> List[str]:
        if len(text) <= max_length:
            return [text]
        chunks = []
        paragraphs = text.split("\n\n")
        current = ""
        for para in paragraphs:
            if len(current) + len(para) + 2 <= max_length:
                current += ("\n\n" if current else "") + para
            else:
                if current:
                    chunks.append(current)
                current = para
        if current:
            chunks.append(current)
        return chunks


groq_service = GroqService()
