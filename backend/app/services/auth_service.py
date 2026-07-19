"""Authentication service."""

from datetime import datetime, timezone
from typing import Any, Dict, Optional

from bson import ObjectId

from app.core.security import (
    create_access_token,
    create_password_reset_token,
    create_refresh_token,
    get_password_hash,
    verify_password,
    verify_password_reset_token,
)
from app.database.mongodb import get_database


class AuthService:
    """Handle user registration, login, and password management."""

    @staticmethod
    def _serialize_user(user: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "id": str(user["_id"]),
            "name": user["name"],
            "email": user["email"],
            "created_at": user.get("createdAt", datetime.now(timezone.utc)),
        }

    async def signup(self, name: str, email: str, password: str) -> Dict[str, Any]:
        db = get_database()
        existing = await db.users.find_one({"email": email.lower()})
        if existing:
            raise ValueError("Email already registered")

        user_doc = {
            "name": name,
            "email": email.lower(),
            "password": get_password_hash(password),
            "createdAt": datetime.now(timezone.utc),
        }
        result = await db.users.insert_one(user_doc)
        user_doc["_id"] = result.inserted_id

        await self._create_default_settings(str(result.inserted_id))

        user_data = self._serialize_user(user_doc)
        tokens = self._generate_tokens(str(result.inserted_id), email)
        return {**tokens, "user": user_data}

    async def login(self, email: str, password: str, remember_me: bool = False) -> Dict[str, Any]:
        db = get_database()
        user = await db.users.find_one({"email": email.lower()})
        if not user or not verify_password(password, user["password"]):
            raise ValueError("Invalid email or password")

        user_data = self._serialize_user(user)
        tokens = self._generate_tokens(str(user["_id"]), email, remember_me)
        return {**tokens, "user": user_data}

    async def get_user_by_id(self, user_id: str) -> Optional[Dict[str, Any]]:
        db = get_database()
        try:
            user = await db.users.find_one({"_id": ObjectId(user_id)})
        except Exception:
            return None
        if not user:
            return None
        return self._serialize_user(user)

    async def update_profile(self, user_id: str, name: Optional[str] = None, email: Optional[str] = None) -> Dict[str, Any]:
        db = get_database()
        update: Dict[str, Any] = {}
        if name:
            update["name"] = name
        if email:
            existing = await db.users.find_one({"email": email.lower(), "_id": {"$ne": ObjectId(user_id)}})
            if existing:
                raise ValueError("Email already in use")
            update["email"] = email.lower()

        if update:
            await db.users.update_one({"_id": ObjectId(user_id)}, {"$set": update})

        user = await db.users.find_one({"_id": ObjectId(user_id)})
        return self._serialize_user(user)

    async def update_password(self, user_id: str, current_password: str, new_password: str) -> bool:
        db = get_database()
        user = await db.users.find_one({"_id": ObjectId(user_id)})
        if not user or not verify_password(current_password, user["password"]):
            raise ValueError("Current password is incorrect")

        await db.users.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": {"password": get_password_hash(new_password)}},
        )
        return True

    async def forgot_password(self, email: str) -> str:
        db = get_database()
        user = await db.users.find_one({"email": email.lower()})
        if not user:
            raise ValueError("No account found with this email")
        return create_password_reset_token(email.lower())

    async def reset_password(self, token: str, new_password: str) -> bool:
        email = verify_password_reset_token(token)
        if not email:
            raise ValueError("Invalid or expired reset token")

        db = get_database()
        await db.users.update_one(
            {"email": email},
            {"$set": {"password": get_password_hash(new_password)}},
        )
        return True

    async def _create_default_settings(self, user_id: str) -> None:
        db = get_database()
        await db.settings.insert_one({
            "userId": user_id,
            "theme": "system",
            "notifications": True,
            "defaultSourceLanguage": "auto",
            "defaultTargetLanguage": "en",
            "voiceEnabled": True,
            "autoDetect": True,
            "saveHistory": True,
            "createdAt": datetime.now(timezone.utc),
        })

    @staticmethod
    def _generate_tokens(user_id: str, email: str, remember_me: bool = False) -> Dict[str, str]:
        token_data = {"sub": user_id, "email": email}
        return {
            "access_token": create_access_token(token_data, remember_me=remember_me),
            "refresh_token": create_refresh_token(token_data),
            "token_type": "bearer",
        }


auth_service = AuthService()
