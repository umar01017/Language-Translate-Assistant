"""Translation history API routes."""

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from fastapi.responses import PlainTextResponse

from app.middleware.auth import get_current_user
from app.middleware.rate_limit import limiter
from app.schemas import HistoryCreate, HistoryListResponse, HistoryResponse, MessageResponse
from app.services.history_service import history_service

router = APIRouter(prefix="/api/history", tags=["History"])


@router.post("", response_model=HistoryResponse)
async def create_history(data: HistoryCreate, current_user: dict = Depends(get_current_user)):
    result = await history_service.create(current_user["id"], data.model_dump())
    return HistoryResponse(**result)


@router.get("", response_model=HistoryListResponse)
async def get_history(
    query: str = Query(None),
    source_language: str = Query(None),
    target_language: str = Query(None),
    favorite: bool = Query(None),
    sort_by: str = Query("created_at"),
    sort_order: str = Query("desc"),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_current_user),
):
    result = await history_service.get_list(
        current_user["id"],
        query=query,
        source_language=source_language,
        target_language=target_language,
        favorite=favorite,
        sort_by=sort_by,
        sort_order=sort_order,
        page=page,
        limit=limit,
    )
    return HistoryListResponse(**result)


@router.delete("/{history_id}", response_model=MessageResponse)
async def delete_history(history_id: str, current_user: dict = Depends(get_current_user)):
    deleted = await history_service.delete(current_user["id"], history_id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Translation not found")
    return MessageResponse(message="Translation deleted")


@router.put("/{history_id}/favorite", response_model=HistoryResponse)
async def toggle_favorite(history_id: str, current_user: dict = Depends(get_current_user)):
    try:
        result = await history_service.toggle_favorite(current_user["id"], history_id)
        return HistoryResponse(**result)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.get("/export/csv")
async def export_csv(current_user: dict = Depends(get_current_user)):
    csv_content = await history_service.export_csv(current_user["id"])
    return PlainTextResponse(
        content=csv_content,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=translation_history.csv"},
    )
