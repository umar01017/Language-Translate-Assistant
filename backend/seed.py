"""Database seed script for PolyVoice AI."""

import asyncio
from datetime import datetime, timedelta, timezone

from motor.motor_asyncio import AsyncIOMotorClient

from app.core.config import get_settings
from app.core.security import get_password_hash

settings = get_settings()


async def seed():
    client = AsyncIOMotorClient(settings.mongodb_url)
    db = client[settings.mongodb_db]

    # Clear existing seed data
    await db.users.delete_many({"email": {"$in": ["demo@polyvoice.ai", "admin@polyvoice.ai"]}})

    # Create demo users
    demo_user = {
        "name": "Demo User",
        "email": "demo@polyvoice.ai",
        "password": get_password_hash("demo12345"),
        "createdAt": datetime.now(timezone.utc),
    }
    result = await db.users.insert_one(demo_user)
    user_id = str(result.inserted_id)

    admin_user = {
        "name": "Admin User",
        "email": "admin@polyvoice.ai",
        "password": get_password_hash("admin12345"),
        "createdAt": datetime.now(timezone.utc),
    }
    await db.users.insert_one(admin_user)

    # Settings
    await db.settings.insert_one({
        "userId": user_id,
        "theme": "dark",
        "notifications": True,
        "defaultSourceLanguage": "auto",
        "defaultTargetLanguage": "es",
        "voiceEnabled": True,
        "autoDetect": True,
        "saveHistory": True,
        "createdAt": datetime.now(timezone.utc),
    })

    # Favorite languages
    favorites = [
        {"userId": user_id, "language": "es", "languageName": "Spanish", "createdAt": datetime.now(timezone.utc)},
        {"userId": user_id, "language": "fr", "languageName": "French", "createdAt": datetime.now(timezone.utc)},
        {"userId": user_id, "language": "de", "languageName": "German", "createdAt": datetime.now(timezone.utc)},
        {"userId": user_id, "language": "ja", "languageName": "Japanese", "createdAt": datetime.now(timezone.utc)},
    ]
    await db.favorites.insert_many(favorites)

    # Sample translations
    translations = [
        {
            "userId": user_id,
            "sourceText": "Hello, how are you today?",
            "translatedText": "Hola, ¿cómo estás hoy?",
            "sourceLanguage": "en",
            "targetLanguage": "es",
            "confidence": 0.95,
            "tone": "casual",
            "summary": "A friendly greeting",
            "favorite": True,
            "createdAt": datetime.now(timezone.utc) - timedelta(hours=2),
        },
        {
            "userId": user_id,
            "sourceText": "The meeting is scheduled for tomorrow at 3 PM.",
            "translatedText": "La réunion est prévue pour demain à 15h.",
            "sourceLanguage": "en",
            "targetLanguage": "fr",
            "confidence": 0.92,
            "tone": "formal",
            "summary": "Meeting schedule notification",
            "favorite": False,
            "createdAt": datetime.now(timezone.utc) - timedelta(days=1),
        },
        {
            "userId": user_id,
            "sourceText": "Where is the nearest train station?",
            "translatedText": "Wo ist der nächste Bahnhof?",
            "sourceLanguage": "en",
            "targetLanguage": "de",
            "confidence": 0.94,
            "tone": "neutral",
            "summary": "Travel question",
            "favorite": True,
            "createdAt": datetime.now(timezone.utc) - timedelta(days=2),
        },
        {
            "userId": user_id,
            "sourceText": "Thank you for your help!",
            "translatedText": "ありがとうございます！",
            "sourceLanguage": "en",
            "targetLanguage": "ja",
            "confidence": 0.97,
            "tone": "grateful",
            "summary": "Expression of gratitude",
            "favorite": False,
            "createdAt": datetime.now(timezone.utc) - timedelta(days=3),
        },
        {
            "userId": user_id,
            "sourceText": "I would like to order a coffee, please.",
            "translatedText": "Me gustaría pedir un café, por favor.",
            "sourceLanguage": "en",
            "targetLanguage": "es",
            "confidence": 0.96,
            "tone": "polite",
            "summary": "Restaurant order",
            "favorite": False,
            "createdAt": datetime.now(timezone.utc) - timedelta(days=5),
        },
    ]
    await db.translations.insert_many(translations)

    # Analytics data
    analytics_data = []
    for i in range(30):
        date = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0) - timedelta(days=i)
        analytics_data.append({
            "userId": user_id,
            "date": date,
            "translationCount": max(1, 10 - i // 3),
            "wordCount": max(10, 100 - i * 3),
            "speechCount": max(0, 3 - i // 10),
            "languages": {"en": 5, "es": 3, "fr": 2},
            "targets": {"es": 4, "fr": 3, "de": 2, "ja": 1},
            "confidenceSum": 4.5,
        })
    await db.analytics.insert_many(analytics_data)

    print("Seed completed successfully!")
    print(f"Demo user: demo@polyvoice.ai / demo12345")
    print(f"Admin user: admin@polyvoice.ai / admin12345")
    client.close()


if __name__ == "__main__":
    asyncio.run(seed())
