"""MongoDB connection and GridFS storage."""

from typing import Optional

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase, AsyncIOMotorGridFSBucket

from app.core.config import get_settings

settings = get_settings()

client: Optional[AsyncIOMotorClient] = None
db: Optional[AsyncIOMotorDatabase] = None
gridfs_bucket: Optional[AsyncIOMotorGridFSBucket] = None


async def connect_to_mongo() -> None:
    global client, db, gridfs_bucket
    client = AsyncIOMotorClient(settings.mongodb_url)
    db = client[settings.mongodb_db]
    gridfs_bucket = AsyncIOMotorGridFSBucket(db)
    await create_indexes()


async def close_mongo_connection() -> None:
    global client, db, gridfs_bucket
    if client:
        client.close()
    client = None
    db = None
    gridfs_bucket = None


def get_database() -> AsyncIOMotorDatabase:
    if db is None:
        raise RuntimeError("Database not initialized")
    return db


def get_gridfs() -> AsyncIOMotorGridFSBucket:
    if gridfs_bucket is None:
        raise RuntimeError("GridFS not initialized")
    return gridfs_bucket


async def create_indexes() -> None:
    database = get_database()
    await database.users.create_index("email", unique=True)
    await database.translations.create_index([("userId", 1), ("createdAt", -1)])
    await database.translations.create_index([("userId", 1), ("favorite", 1)])
    await database.favorites.create_index([("userId", 1), ("language", 1)])
    await database.settings.create_index("userId", unique=True)
    await database.analytics.create_index([("userId", 1), ("date", -1)])
