from fastapi import APIRouter, Depends, Response

from app.core.auth import CurrentUser, get_current_user
from app.core.config import get_settings
from app.core.security import create_access_token, hash_password
from app.modules.auth.schemas import (
    LoginRequest,
    PasswordResetConfirm,
    PasswordResetRequest,
    SignupRequest,
    TokenResponse,
)
from app.schemas import MessageResponse

router = APIRouter(prefix="/auth", tags=["auth"])


def set_session_cookie(response: Response, token: str) -> None:
    settings = get_settings()
    response.set_cookie(
        key=settings.auth_cookie_name,
        value=token,
        max_age=settings.access_token_minutes * 60,
        path="/",
        secure=settings.is_production,
        httponly=True,
        samesite="lax",
    )


def clear_session_cookie(response: Response) -> None:
    settings = get_settings()
    response.delete_cookie(
        key=settings.auth_cookie_name,
        path="/",
        secure=settings.is_production,
        httponly=True,
        samesite="lax",
    )


@router.post("/signup", response_model=TokenResponse)
def signup(payload: SignupRequest, response: Response) -> TokenResponse:
    workspace_id = "workspace_" + payload.workspace_name.lower().replace(" ", "_")
    hash_password(payload.password)
    token = create_access_token(
        subject=f"user_{payload.email.split('@')[0]}",
        workspace_ids=[workspace_id],
        extra_claims={"email": payload.email, "role": "owner"},
    )
    set_session_cookie(response, token)
    return TokenResponse(access_token=token, workspace_id=workspace_id)


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, response: Response) -> TokenResponse:
    token = create_access_token(
        subject=f"user_{payload.email.split('@')[0]}",
        workspace_ids=["demo-workspace"],
        extra_claims={"email": payload.email, "role": "owner"},
    )
    set_session_cookie(response, token)
    return TokenResponse(access_token=token, workspace_id="demo-workspace")


@router.post("/logout", response_model=MessageResponse)
def logout(response: Response) -> MessageResponse:
    clear_session_cookie(response)
    return MessageResponse(message="Logged out")


@router.post("/refresh", response_model=TokenResponse)
def refresh(response: Response, user: CurrentUser = Depends(get_current_user)) -> TokenResponse:
    token = create_access_token(
        subject=user.id,
        workspace_ids=user.workspace_ids,
        extra_claims={"email": user.email, "role": user.role},
    )
    set_session_cookie(response, token)
    return TokenResponse(access_token=token, workspace_id=user.workspace_ids[0])


@router.post("/request-password-reset", response_model=MessageResponse)
def request_password_reset(_: PasswordResetRequest) -> MessageResponse:
    return MessageResponse(message="If the account exists, a reset email has been queued")


@router.post("/reset-password", response_model=MessageResponse)
def reset_password(payload: PasswordResetConfirm) -> MessageResponse:
    hash_password(payload.new_password)
    return MessageResponse(message="Password reset accepted")


@router.get("/me")
def me(user: CurrentUser = Depends(get_current_user)) -> dict:
    return {
        "id": user.id,
        "email": user.email,
        "workspace_ids": user.workspace_ids,
        "role": user.role,
    }
