"""Translation history service."""

from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from bson import ObjectId

from app.database.mongodb import get_database, get_gridfs


class HistoryService:
    """Manage translation history CRUD operations."""

    @staticmethod
    def _serialize(doc: Dict[str, Any]) -> Dict[str, Any]:
        audio_url = None
        if doc.get("audio"):
            audio_url = f"/api/upload/{doc['audio']}"

        return {
            "id": str(doc["_id"]),
            "user_id": doc.get("userId", ""),
            "source_text": doc.get("sourceText", ""),
            "translated_text": doc.get("translatedText", ""),
            "source_language": doc.get("sourceLanguage", ""),
            "target_language": doc.get("targetLanguage", ""),
            "confidence": doc.get("confidence", 0.0),
            "tone": doc.get("tone"),
            "summary": doc.get("summary"),
            "favorite": doc.get("favorite", False),
            "audio_url": audio_url,
            "created_at": doc.get("createdAt", datetime.now(timezone.utc)),
        }

    async def create(self, user_id: str, data: Dict[str, Any]) -> Dict[str, Any]:
        db = get_database()
        doc = {
            "userId": user_id,
            "sourceText": data["source_text"],
            "translatedText": data["translated_text"],
            "sourceLanguage": data["source_language"],
            "targetLanguage": data["target_language"],
            "confidence": data.get("confidence", 0.0),
            "tone": data.get("tone"),
            "summary": data.get("summary"),
            "favorite": data.get("favorite", False),
            "audio": data.get("audio_id"),
            "createdAt": datetime.now(timezone.utc),
        }
        result = await db.translations.insert_one(doc)
        doc["_id"] = result.inserted_id
        return self._serialize(doc)

    async def get_list(
        self,
        user_id: str,
        query: Optional[str] = None,
        source_language: Optional[str] = None,
        target_language: Optional[str] = None,
        favorite: Optional[bool] = None,
        sort_by: str = "created_at",
        sort_order: str = "desc",
        page: int = 1,
        limit: int = 20,
    ) -> Dict[str, Any]:
        db = get_database()
        filter_query: Dict[str, Any] = {"userId": user_id}

        if query:
            filter_query["$or"] = [
                {"sourceText": {"$regex": query, "$options": "i"}},
                {"translatedText": {"$regex": query, "$options": "i"}},
            ]
        if source_language:
            filter_query["sourceLanguage"] = source_language
        if target_language:
            filter_query["targetLanguage"] = target_language
        if favorite is not None:
            filter_query["favorite"] = favorite

        sort_field_map = {
            "created_at": "createdAt",
            "confidence": "confidence",
            "source_language": "sourceLanguage",
        }
        sort_field = sort_field_map.get(sort_by, "createdAt")
        sort_direction = -1 if sort_order == "desc" else 1

        total = await db.translations.count_documents(filter_query)
        skip = (page - 1) * limit
        cursor = (
            db.translations.find(filter_query)
            .sort(sort_field, sort_direction)
            .skip(skip)
            .limit(limit)
        )
        items = [self._serialize(doc) async for doc in cursor]

        return {
            "items": items,
            "total": total,
            "page": page,
            "limit": limit,
            "pages": max(1, (total + limit - 1) // limit),
        }

    async def delete(self, user_id: str, history_id: str) -> bool:
        db = get_database()
        result = await db.translations.delete_one({
            "_id": ObjectId(history_id),
            "userId": user_id,
        })
        return result.deleted_count > 0

    async def toggle_favorite(self, user_id: str, history_id: str) -> Dict[str, Any]:
        db = get_database()
        doc = await db.translations.find_one({
            "_id": ObjectId(history_id),
            "userId": user_id,
        })
        if not doc:
            raise ValueError("Translation not found")

        new_fav = not doc.get("favorite", False)
        await db.translations.update_one(
            {"_id": ObjectId(history_id)},
            {"$set": {"favorite": new_fav}},
        )
        doc["favorite"] = new_fav
        return self._serialize(doc)

    async def export_csv(self, user_id: str) -> str:
        db = get_database()
        cursor = db.translations.find({"userId": user_id}).sort("createdAt", -1)
        lines = ["id,source_text,translated_text,source_language,target_language,confidence,favorite,created_at"]
        async for doc in cursor:
            lines.append(
                f'{doc["_id"]},{doc.get("sourceText","")},{doc.get("translatedText","")},'
                f'{doc.get("sourceLanguage","")},{doc.get("targetLanguage","")},'
                f'{doc.get("confidence",0)},{doc.get("favorite",False)},'
                f'{doc.get("createdAt","")}'
            )
        return "\n".join(lines)

    async def store_audio(self, user_id: str, audio_data: bytes, filename: str, content_type: str) -> str:
        gfs = get_gridfs()
        file_id = await gfs.upload_from_stream(
            filename,
            audio_data,
            metadata={"userId": user_id, "contentType": content_type},
        )
        db = get_database()
        await db.audioFiles.insert_one({
            "fileId": str(file_id),
            "userId": user_id,
            "filename": filename,
            "contentType": content_type,
            "size": len(audio_data),
            "createdAt": datetime.now(timezone.utc),
        })
        return str(file_id)

    async def get_audio(self, file_id: str) -> Optional[Dict[str, Any]]:
        gfs = get_gridfs()
        try:
            stream = await gfs.open_download_stream(ObjectId(file_id))
            data = await stream.read()
            return {
                "data": data,
                "content_type": stream.metadata.get("contentType", "audio/webm") if stream.metadata else "audio/webm",
                "filename": stream.filename,
            }
        except Exception:
            return None


history_service = HistoryService()
