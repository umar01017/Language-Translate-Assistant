"""User settings service."""

from datetime import datetime, timezone
from typing import Any, Dict, Optional

from app.database.mongodb import get_database


class SettingsService:
    """Manage user preferences and settings."""

    @staticmethod
    def _serialize(doc: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "theme": doc.get("theme", "system"),
            "notifications": doc.get("notifications", True),
            "default_source_language": doc.get("defaultSourceLanguage", "auto"),
            "default_target_language": doc.get("defaultTargetLanguage", "en"),
            "voice_enabled": doc.get("voiceEnabled", True),
            "microphone_device": doc.get("microphoneDevice"),
            "auto_detect": doc.get("autoDetect", True),
            "save_history": doc.get("saveHistory", True),
        }

    async def get_settings(self, user_id: str) -> Dict[str, Any]:
        db = get_database()
        doc = await db.settings.find_one({"userId": user_id})
        if not doc:
            return self._serialize({})
        return self._serialize(doc)

    async def update_settings(self, user_id: str, updates: Dict[str, Any]) -> Dict[str, Any]:
        db = get_database()
        field_map = {
            "theme": "theme",
            "notifications": "notifications",
            "default_source_language": "defaultSourceLanguage",
            "default_target_language": "defaultTargetLanguage",
            "voice_enabled": "voiceEnabled",
            "microphone_device": "microphoneDevice",
            "auto_detect": "autoDetect",
            "save_history": "saveHistory",
        }

        set_data = {}
        for key, db_key in field_map.items():
            if key in updates and updates[key] is not None:
                set_data[db_key] = updates[key]

        if set_data:
            set_data["updatedAt"] = datetime.now(timezone.utc)
            await db.settings.update_one(
                {"userId": user_id},
                {"$set": set_data},
                upsert=True,
            )

        return await self.get_settings(user_id)

    async def get_favorites(self, user_id: str) -> list:
        db = get_database()
        cursor = db.favorites.find({"userId": user_id})
        return [
            {"language": doc["language"], "language_name": doc.get("languageName", doc["language"])}
            async for doc in cursor
        ]

    async def add_favorite(self, user_id: str, language: str, language_name: str) -> Dict[str, Any]:
        db = get_database()
        await db.favorites.update_one(
            {"userId": user_id, "language": language},
            {"$set": {"languageName": language_name, "createdAt": datetime.now(timezone.utc)}},
            upsert=True,
        )
        return {"language": language, "language_name": language_name}

    async def remove_favorite(self, user_id: str, language: str) -> bool:
        db = get_database()
        result = await db.favorites.delete_one({"userId": user_id, "language": language})
        return result.deleted_count > 0


settings_service = SettingsService()
