"""Speech and audio API routes."""

import io

from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile, status
from fastapi.responses import Response, StreamingResponse

from app.core.config import get_settings
from app.middleware.auth import get_current_user
from app.middleware.rate_limit import limiter
from app.schemas import (
    OCRResponse,
    PDFTranslationResponse,
    SpeechToTextResponse,
    SubtitleResponse,
    TextToSpeechRequest,
)
from app.services.analytics_service import analytics_service
from app.services.groq_service import groq_service
from app.services.history_service import history_service

router = APIRouter(prefix="/api", tags=["Speech & Media"])
settings = get_settings()


@router.post("/speech-to-text", response_model=SpeechToTextResponse)
@limiter.limit("20/minute")
async def speech_to_text(
    request: Request,
    file: UploadFile = File(...),
    language: str = Form("auto"),
    current_user: dict = Depends(get_current_user),
):
    try:
        audio_data = await file.read()
        if len(audio_data) > settings.max_upload_size_bytes:
            raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="File too large")

        result = await groq_service.speech_to_text(
            audio_data, language, filename=file.filename or "audio.webm"
        )

        audio_id = await history_service.store_audio(
            current_user["id"], audio_data, file.filename or "recording.webm", file.content_type or "audio/webm"
        )

        word_count = len(result["text"].split())
        await analytics_service.record_translation(
            current_user["id"],
            result.get("language", language),
            result.get("language", "en"),
            result.get("confidence", 0.9),
            word_count,
            is_speech=True,
        )

        return SpeechToTextResponse(**result)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/text-to-speech")
@limiter.limit("20/minute")
async def text_to_speech(
    request: Request,
    data: TextToSpeechRequest,
    current_user: dict = Depends(get_current_user),
):
    """Return translated text for client-side TTS via Web Speech API."""
    try:
        return {
            "text": data.text,
            "language": data.language,
            "voice": data.voice,
            "message": "Use browser Web Speech API for playback",
        }
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/subtitles", response_model=SubtitleResponse)
@limiter.limit("10/minute")
async def generate_subtitles(
    request: Request,
    file: UploadFile = File(...),
    target_language: str = Form("en"),
    current_user: dict = Depends(get_current_user),
):
    try:
        audio_data = await file.read()
        result = await groq_service.generate_subtitles(
            audio_data, target_language, filename=file.filename or "media.webm"
        )
        return SubtitleResponse(**result)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/ocr", response_model=OCRResponse)
@limiter.limit("10/minute")
async def ocr_translate(
    request: Request,
    file: UploadFile = File(...),
    target_language: str = Form("en"),
    current_user: dict = Depends(get_current_user),
):
    try:
        image_data = await file.read()
        result = await groq_service.ocr_and_translate(image_data, target_language)
        return OCRResponse(**result)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/translate-pdf", response_model=PDFTranslationResponse)
@limiter.limit("5/minute")
async def translate_pdf(
    request: Request,
    file: UploadFile = File(...),
    target_language: str = Form("en"),
    current_user: dict = Depends(get_current_user),
):
    try:
        from pypdf import PdfReader

        pdf_data = await file.read()
        reader = PdfReader(io.BytesIO(pdf_data))
        text_parts = []
        for page in reader.pages:
            text_parts.append(page.extract_text() or "")

        full_text = "\n\n".join(text_parts)
        translated = await groq_service.translate_pdf_text(full_text, target_language)

        return PDFTranslationResponse(
            original_pages=len(reader.pages),
            translated_text=translated,
        )
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
