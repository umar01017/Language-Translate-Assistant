"""Analytics service for translation metrics."""

from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List

from app.database.mongodb import get_database


class AnalyticsService:
    """Compute and store translation analytics."""

    async def record_translation(
        self,
        user_id: str,
        source_language: str,
        target_language: str,
        confidence: float,
        word_count: int,
        is_speech: bool = False,
    ) -> None:
        db = get_database()
        today = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)

        await db.analytics.update_one(
            {"userId": user_id, "date": today},
            {
                "$inc": {
                    "translationCount": 1,
                    "wordCount": word_count,
                    "speechCount": 1 if is_speech else 0,
                    f"languages.{source_language}": 1,
                    f"languages.{target_language}": 1,
                    f"targets.{target_language}": 1,
                    "confidenceSum": confidence,
                },
                "$setOnInsert": {"userId": user_id, "date": today},
            },
            upsert=True,
        )

    async def get_analytics(self, user_id: str) -> Dict[str, Any]:
        db = get_database()
        now = datetime.now(timezone.utc)

        daily_start = now - timedelta(days=7)
        weekly_start = now - timedelta(weeks=8)
        monthly_start = now - timedelta(days=365)

        daily_cursor = db.analytics.find({
            "userId": user_id,
            "date": {"$gte": daily_start},
        }).sort("date", 1)

        weekly_data: Dict[str, int] = {}
        monthly_data: Dict[str, int] = {}
        languages_used: Dict[str, int] = {}
        targets: Dict[str, int] = {}
        total_confidence = 0.0
        total_count = 0
        total_words = 0
        speech_count = 0
        daily_translations: List[Dict[str, Any]] = []

        async for doc in daily_cursor:
            count = doc.get("translationCount", 0)
            date_str = doc["date"].strftime("%Y-%m-%d")
            daily_translations.append({"date": date_str, "count": count})

            week_key = doc["date"].strftime("%Y-W%W")
            weekly_data[week_key] = weekly_data.get(week_key, 0) + count

            month_key = doc["date"].strftime("%Y-%m")
            monthly_data[month_key] = monthly_data.get(month_key, 0) + count

            for lang, cnt in doc.get("languages", {}).items():
                languages_used[lang] = languages_used.get(lang, 0) + cnt
            for lang, cnt in doc.get("targets", {}).items():
                targets[lang] = targets.get(lang, 0) + cnt

            total_confidence += doc.get("confidenceSum", 0)
            total_count += count
            total_words += doc.get("wordCount", 0)
            speech_count += doc.get("speechCount", 0)

        weekly_translations = [{"week": k, "count": v} for k, v in sorted(weekly_data.items())]
        monthly_translations = [{"month": k, "count": v} for k, v in sorted(monthly_data.items())]

        most_translated = max(targets, key=targets.get) if targets else "en"
        avg_confidence = total_confidence / total_count if total_count > 0 else 0.0

        return {
            "daily_translations": daily_translations,
            "weekly_translations": weekly_translations,
            "monthly_translations": monthly_translations,
            "languages_used": languages_used,
            "average_confidence": round(avg_confidence, 2),
            "most_translated_language": most_translated,
            "speech_usage_count": speech_count,
            "total_word_count": total_words,
            "total_translations": total_count,
        }


analytics_service = AnalyticsService()
