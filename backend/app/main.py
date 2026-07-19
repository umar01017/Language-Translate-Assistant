"""PolyVoice AI - FastAPI Application Entry Point."""

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.core.config import get_settings
from app.database.mongodb import close_mongo_connection, connect_to_mongo
from app.middleware.rate_limit import limiter
from app.routers import analytics, auth, history, speech, translate, upload, websocket

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_to_mongo()
    yield
    await close_mongo_connection()


app = FastAPI(
    title=settings.app_name,
    description="Next-Generation Voice Translation Assistant API",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(translate.router)
app.include_router(speech.router)
app.include_router(history.router)
app.include_router(upload.router)
app.include_router(analytics.analytics_router)
app.include_router(analytics.settings_router)
app.include_router(websocket.router)


@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "app": settings.app_name, "version": "1.0.0"}


@app.exception_handler(ValueError)
async def value_error_handler(request: Request, exc: ValueError):
    return JSONResponse(status_code=400, content={"detail": str(exc), "success": False})
