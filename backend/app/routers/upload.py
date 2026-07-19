"""File upload and download API routes."""

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from fastapi.responses import Response

from app.core.config import get_settings
from app.middleware.auth import get_current_user
from app.services.history_service import history_service

router = APIRouter(prefix="/api/upload", tags=["Upload"])
settings = get_settings()


@router.post("")
async def upload_file(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
):
    data = await file.read()
    if len(data) > settings.max_upload_size_bytes:
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="File too large")

    file_id = await history_service.store_audio(
        current_user["id"],
        data,
        file.filename or "upload",
        file.content_type or "application/octet-stream",
    )
    return {"file_id": file_id, "url": f"/api/upload/{file_id}"}


@router.get("/{file_id}")
async def download_file(file_id: str, current_user: dict = Depends(get_current_user)):
    result = await history_service.get_audio(file_id)
    if not result:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found")

    return Response(
        content=result["data"],
        media_type=result["content_type"],
        headers={"Content-Disposition": f'inline; filename="{result["filename"]}"'},
    )
