"""Backend tests for PolyVoice AI."""

import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app


@pytest.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac


@pytest.mark.asyncio
async def test_health_check(client):
    response = await client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "PolyVoice AI" in data["app"]


@pytest.mark.asyncio
async def test_signup_validation(client):
    response = await client.post("/api/auth/signup", json={
        "name": "T",
        "email": "invalid",
        "password": "short",
    })
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_login_validation(client):
    response = await client.post("/api/auth/login", json={
        "email": "not-an-email",
        "password": "test",
    })
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_protected_route_without_auth(client):
    response = await client.get("/api/auth/me")
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_translate_requires_auth(client):
    response = await client.post("/api/translate", json={
        "text": "Hello",
        "target_language": "es",
    })
    assert response.status_code == 401
