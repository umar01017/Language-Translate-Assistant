"""Translation API routes."""

from fastapi import APIRouter, Depends, HTTPException, Request, status

from app.middleware.auth import get_current_user, get_optional_user
from app.middleware.rate_limit import limiter
from app.schemas import (
    AIAnalysisRequest,
    AIAnalysisResponse,
    ConversationRequest,
    ConversationResponse,
    DetectLanguageRequest,
    DetectLanguageResponse,
    GrammarRequest,
    MessageResponse,
    SummarizeRequest,
    TranslateRequest,
    TranslateResponse,
)
from app.services.analytics_service import analytics_service
from app.services.groq_service import groq_service
from app.services.history_service import history_service
from app.services.settings_service import settings_service

router = APIRouter(prefix="/api", tags=["Translation"])


@router.post("/translate", response_model=TranslateResponse)
@limiter.limit("30/minute")
async def translate(
    request: Request,
    data: TranslateRequest,
    current_user: dict = Depends(get_current_user),
):
    try:
        result = await groq_service.translate(
            data.text,
            data.source_language,
            data.target_language,
            style=data.style,
            context=data.context,
        )

        settings = await settings_service.get_settings(current_user["id"])
        if settings.get("save_history", True):
            await history_service.create(current_user["id"], {
                "source_text": data.text,
                "translated_text": result["translated_text"],
                "source_language": result.get("source_language", data.source_language),
                "target_language": data.target_language,
                "confidence": result.get("confidence", 0.0),
                "tone": result.get("tone"),
                "summary": result.get("summary"),
            })

        word_count = len(data.text.split())
        await analytics_service.record_translation(
            current_user["id"],
            result.get("source_language", data.source_language),
            data.target_language,
            result.get("confidence", 0.0),
            word_count,
        )

        return TranslateResponse(**result)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/detect-language", response_model=DetectLanguageResponse)
@limiter.limit("30/minute")
async def detect_language(
    request: Request,
    data: DetectLanguageRequest,
    current_user: dict = Depends(get_current_user),
):
    try:
        result = await groq_service.detect_language(data.text)
        return DetectLanguageResponse(**result)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/analyze", response_model=AIAnalysisResponse)
@limiter.limit("20/minute")
async def analyze_text(
    request: Request,
    data: AIAnalysisRequest,
    current_user: dict = Depends(get_current_user),
):
    try:
        result = await groq_service.full_analysis(
            data.text, data.source_language, data.target_language
        )
        return AIAnalysisResponse(**result)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/grammar", response_model=MessageResponse)
@limiter.limit("20/minute")
async def correct_grammar(
    request: Request,
    data: GrammarRequest,
    current_user: dict = Depends(get_current_user),
):
    try:
        result = await groq_service.correct_grammar(data.text, data.language)
        return MessageResponse(message=result["corrected_text"])
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/summarize", response_model=MessageResponse)
@limiter.limit("20/minute")
async def summarize(
    request: Request,
    data: SummarizeRequest,
    current_user: dict = Depends(get_current_user),
):
    try:
        summary = await groq_service.summarize(data.text, data.language)
        return MessageResponse(message=summary)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/conversation", response_model=ConversationResponse)
@limiter.limit("30/minute")
async def conversation_translate(
    request: Request,
    data: ConversationRequest,
    current_user: dict = Depends(get_current_user),
):
    try:
        result = await groq_service.conversation_translate(
            data.message.text,
            data.message.language,
            data.target_language,
            data.message.speaker,
        )
        return ConversationResponse(**result)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
