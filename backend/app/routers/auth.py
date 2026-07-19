"""Authentication API routes."""

from fastapi import APIRouter, Depends, HTTPException, Request, status

from app.middleware.auth import get_current_user
from app.middleware.rate_limit import limiter
from app.schemas import (
    ForgotPassword,
    MessageResponse,
    PasswordUpdate,
    ResetPassword,
    TokenResponse,
    UserLogin,
    UserProfileUpdate,
    UserResponse,
    UserSignup,
)
from app.services.auth_service import auth_service

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/signup", response_model=TokenResponse)
@limiter.limit("10/minute")
async def signup(request: Request, data: UserSignup):
    try:
        result = await auth_service.signup(data.name, data.email, data.password)
        return TokenResponse(**result)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/login", response_model=TokenResponse)
@limiter.limit("20/minute")
async def login(request: Request, data: UserLogin):
    try:
        result = await auth_service.login(data.email, data.password, data.remember_me)
        return TokenResponse(**result)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(e))


@router.post("/forgot-password", response_model=MessageResponse)
@limiter.limit("5/minute")
async def forgot_password(request: Request, data: ForgotPassword):
    try:
        token = await auth_service.forgot_password(data.email)
        return MessageResponse(
            message="Password reset token generated. In production, this would be sent via email.",
            success=True,
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.post("/reset-password", response_model=MessageResponse)
async def reset_password(data: ResetPassword):
    try:
        await auth_service.reset_password(data.token, data.new_password)
        return MessageResponse(message="Password reset successfully")
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.get("/me", response_model=UserResponse)
async def get_profile(current_user: dict = Depends(get_current_user)):
    return UserResponse(**current_user)


@router.put("/me", response_model=UserResponse)
async def update_profile(data: UserProfileUpdate, current_user: dict = Depends(get_current_user)):
    try:
        result = await auth_service.update_profile(
            current_user["id"], data.name, data.email
        )
        return UserResponse(**result)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.put("/password", response_model=MessageResponse)
async def update_password(data: PasswordUpdate, current_user: dict = Depends(get_current_user)):
    try:
        await auth_service.update_password(
            current_user["id"], data.current_password, data.new_password
        )
        return MessageResponse(message="Password updated successfully")
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
