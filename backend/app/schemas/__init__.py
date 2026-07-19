"""Pydantic request/response schemas."""

from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, EmailStr, Field


# Auth Schemas
class UserSignup(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str
    remember_me: bool = False


class ForgotPassword(BaseModel):
    email: EmailStr


class ResetPassword(BaseModel):
    token: str
    new_password: str = Field(..., min_length=8, max_length=128)


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: "UserResponse"


class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    created_at: datetime


class UserProfileUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=100)
    email: Optional[EmailStr] = None


class PasswordUpdate(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=8, max_length=128)


# Translation Schemas
class TranslateRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=10000)
    source_language: str = "auto"
    target_language: str = "en"
    tone: Optional[str] = None
    context: Optional[str] = None
    style: Optional[str] = None  # formal, casual, business, travel, medical, legal, education, slang, emoji


class TranslateResponse(BaseModel):
    source_text: str
    translated_text: str
    source_language: str
    target_language: str
    confidence: float
    tone: Optional[str] = None
    sentiment: Optional[str] = None
    summary: Optional[str] = None
    alternatives: List[str] = []
    explanation: Optional[str] = None
    grammar_suggestions: List[str] = []
    example_sentences: List[str] = []
    synonyms: List[str] = []
    pronunciation: Optional[str] = None
    difficulty_level: Optional[str] = None
    offensive_detected: bool = False
    reading_level: Optional[str] = None


class DetectLanguageRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=5000)


class DetectLanguageResponse(BaseModel):
    language: str
    language_name: str
    confidence: float


class SpeechToTextRequest(BaseModel):
    language: str = "auto"
    noise_reduction: bool = True


class SpeechToTextResponse(BaseModel):
    text: str
    language: str
    confidence: float
    duration: Optional[float] = None


class TextToSpeechRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=5000)
    language: str = "en"
    voice: Optional[str] = None


class GrammarRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=5000)
    language: str = "en"


class SummarizeRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=10000)
    language: str = "en"


class AIAnalysisRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=5000)
    source_language: str = "auto"
    target_language: str = "en"


class AIAnalysisResponse(BaseModel):
    detected_language: str
    confidence: float
    tone: str
    sentiment: str
    context: str
    grammar_corrections: List[str]
    alternatives: List[str]
    explanation: str
    example_sentences: List[str]
    synonyms: List[str]
    pronunciation: str
    difficulty_level: str
    reading_level: str
    offensive_detected: bool
    easier_vocabulary: List[str] = []


# History Schemas
class HistoryCreate(BaseModel):
    source_text: str
    translated_text: str
    source_language: str
    target_language: str
    confidence: float = 0.0
    tone: Optional[str] = None
    summary: Optional[str] = None
    favorite: bool = False
    audio_id: Optional[str] = None


class HistoryResponse(BaseModel):
    id: str
    user_id: str
    source_text: str
    translated_text: str
    source_language: str
    target_language: str
    confidence: float
    tone: Optional[str] = None
    summary: Optional[str] = None
    favorite: bool
    audio_url: Optional[str] = None
    created_at: datetime


class HistorySearchParams(BaseModel):
    query: Optional[str] = None
    source_language: Optional[str] = None
    target_language: Optional[str] = None
    favorite: Optional[bool] = None
    sort_by: str = "created_at"
    sort_order: str = "desc"
    page: int = 1
    limit: int = 20


class HistoryListResponse(BaseModel):
    items: List[HistoryResponse]
    total: int
    page: int
    limit: int
    pages: int


# Settings Schemas
class UserSettings(BaseModel):
    theme: str = "system"
    notifications: bool = True
    default_source_language: str = "auto"
    default_target_language: str = "en"
    voice_enabled: bool = True
    microphone_device: Optional[str] = None
    auto_detect: bool = True
    save_history: bool = True


class UserSettingsUpdate(BaseModel):
    theme: Optional[str] = None
    notifications: Optional[bool] = None
    default_source_language: Optional[str] = None
    default_target_language: Optional[str] = None
    voice_enabled: Optional[bool] = None
    microphone_device: Optional[str] = None
    auto_detect: Optional[bool] = None
    save_history: Optional[bool] = None


# Analytics Schemas
class AnalyticsResponse(BaseModel):
    daily_translations: List[Dict[str, Any]]
    weekly_translations: List[Dict[str, Any]]
    monthly_translations: List[Dict[str, Any]]
    languages_used: Dict[str, int]
    average_confidence: float
    most_translated_language: str
    speech_usage_count: int
    total_word_count: int
    total_translations: int


# Conversation Mode
class ConversationMessage(BaseModel):
    text: str
    language: str
    speaker: str  # "A" or "B"


class ConversationRequest(BaseModel):
    message: ConversationMessage
    target_language: str


class ConversationResponse(BaseModel):
    original: ConversationMessage
    translated: ConversationMessage
    confidence: float


# Subtitle Generator
class SubtitleSegment(BaseModel):
    index: int
    start_time: float
    end_time: float
    text: str
    translated_text: Optional[str] = None


class SubtitleResponse(BaseModel):
    segments: List[SubtitleSegment]
    source_language: str
    target_language: str
    srt_content: Optional[str] = None


# OCR
class OCRResponse(BaseModel):
    extracted_text: str
    translated_text: Optional[str] = None
    source_language: str
    confidence: float


# PDF Translation
class PDFTranslationResponse(BaseModel):
    original_pages: int
    translated_text: str
    download_id: Optional[str] = None


# Favorites
class FavoriteLanguage(BaseModel):
    language: str
    language_name: str


class FavoriteLanguageCreate(BaseModel):
    language: str
    language_name: str


# Generic
class MessageResponse(BaseModel):
    message: str
    success: bool = True


class ErrorResponse(BaseModel):
    detail: str
    success: bool = False
