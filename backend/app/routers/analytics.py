"""Analytics and settings API routes."""

from fastapi import APIRouter, Depends

from app.middleware.auth import get_current_user
from app.schemas import (
    AnalyticsResponse,
    FavoriteLanguage,
    FavoriteLanguageCreate,
    MessageResponse,
    UserSettings,
    UserSettingsUpdate,
)
from app.services.analytics_service import analytics_service
from app.services.settings_service import settings_service

analytics_router = APIRouter(prefix="/api/analytics", tags=["Analytics"])
settings_router = APIRouter(prefix="/api/settings", tags=["Settings"])


@analytics_router.get("", response_model=AnalyticsResponse)
async def get_analytics(current_user: dict = Depends(get_current_user)):
    result = await analytics_service.get_analytics(current_user["id"])
    return AnalyticsResponse(**result)


@settings_router.get("", response_model=UserSettings)
async def get_settings(current_user: dict = Depends(get_current_user)):
    result = await settings_service.get_settings(current_user["id"])
    return UserSettings(**result)


@settings_router.put("", response_model=UserSettings)
async def update_settings(data: UserSettingsUpdate, current_user: dict = Depends(get_current_user)):
    result = await settings_service.update_settings(
        current_user["id"], data.model_dump(exclude_none=True)
    )
    return UserSettings(**result)


@settings_router.get("/favorites", response_model=list[FavoriteLanguage])
async def get_favorites(current_user: dict = Depends(get_current_user)):
    return await settings_service.get_favorites(current_user["id"])


@settings_router.post("/favorites", response_model=FavoriteLanguage)
async def add_favorite(data: FavoriteLanguageCreate, current_user: dict = Depends(get_current_user)):
    return await settings_service.add_favorite(
        current_user["id"], data.language, data.language_name
    )


@settings_router.delete("/favorites/{language}", response_model=MessageResponse)
async def remove_favorite(language: str, current_user: dict = Depends(get_current_user)):
    await settings_service.remove_favorite(current_user["id"], language)
    return MessageResponse(message="Favorite removed")
