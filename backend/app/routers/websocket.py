"""WebSocket routes for real-time translation."""

import json
from typing import Dict, Set

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.services.groq_service import groq_service

router = APIRouter(tags=["WebSocket"])


class ConnectionManager:
    """Manage active WebSocket connections for live translation."""

    def __init__(self):
        self.active_connections: Dict[str, Set[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, room_id: str):
        await websocket.accept()
        if room_id not in self.active_connections:
            self.active_connections[room_id] = set()
        self.active_connections[room_id].add(websocket)

    def disconnect(self, websocket: WebSocket, room_id: str):
        if room_id in self.active_connections:
            self.active_connections[room_id].discard(websocket)
            if not self.active_connections[room_id]:
                del self.active_connections[room_id]

    async def broadcast(self, room_id: str, message: dict, exclude: WebSocket = None):
        if room_id in self.active_connections:
            for connection in self.active_connections[room_id]:
                if connection != exclude:
                    await connection.send_json(message)


manager = ConnectionManager()


@router.websocket("/ws/conversation/{room_id}")
async def conversation_websocket(websocket: WebSocket, room_id: str):
    """Real-time bilingual conversation translation."""
    await manager.connect(websocket, room_id)
    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)

            text = message.get("text", "")
            source_lang = message.get("source_language", "auto")
            target_lang = message.get("target_language", "en")
            speaker = message.get("speaker", "A")

            if text:
                result = await groq_service.conversation_translate(
                    text, source_lang, target_lang, speaker
                )
                response = {
                    "type": "translation",
                    "original": result["original"],
                    "translated": result["translated"],
                    "confidence": result["confidence"],
                    "speaker": speaker,
                }
                await manager.broadcast(room_id, response)
    except WebSocketDisconnect:
        manager.disconnect(websocket, room_id)


@router.websocket("/ws/meeting/{room_id}")
async def meeting_websocket(websocket: WebSocket, room_id: str):
    """Continuous meeting translation stream."""
    await manager.connect(websocket, room_id)
    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)

            text = message.get("text", "")
            target_lang = message.get("target_language", "en")

            if text:
                result = await groq_service.translate(text, target_language=target_lang)
                response = {
                    "type": "subtitle",
                    "original": text,
                    "translated": result["translated_text"],
                    "confidence": result["confidence"],
                    "timestamp": message.get("timestamp"),
                }
                await manager.broadcast(room_id, response)
    except WebSocketDisconnect:
        manager.disconnect(websocket, room_id)
