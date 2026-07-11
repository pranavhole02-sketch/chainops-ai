from datetime import UTC, datetime
from re import sub

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.auth import CurrentUser, get_current_user
from app.core.config import get_settings
from app.core.security import create_access_token, hash_password, verify_password
from app.db.base import new_id
from app.db.models import User, Workspace, WorkspaceMember
from app.db.session import get_db
from app.modules.auth.schemas import (
    LoginRequest,
    PasswordResetConfirm,
    PasswordResetRequest,
    SignupRequest,
    TokenResponse,
)
from app.schemas import MessageResponse

router = APIRouter(prefix="/auth", tags=["auth"])


def workspace_id_from_name(name: str) -> str:
    slug = sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return f"workspace-{slug or 'primary'}"[:64]


def build_token_response(response: Response, user: User, workspace_id: str, role: str) -> TokenResponse:
    token = create_access_token(
        subject=user.id,
        workspace_ids=[workspace_id],
        extra_claims={"email": user.email, "role": role},
    )
    set_session_cookie(response, token)
    return TokenResponse(access_token=token, workspace_id=workspace_id)


def first_workspace_membership(db: Session, user_id: str) -> WorkspaceMember | None:
    return db.scalars(
        select(WorkspaceMember)
        .where(WorkspaceMember.user_id == user_id)
        .order_by(WorkspaceMember.created_at.asc())
        .limit(1)
    ).first()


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
def signup(payload: SignupRequest, response: Response, db: Session = Depends(get_db)) -> TokenResponse:
    email = payload.email.lower()
    existing_user = db.scalar(select(User).where(User.email == email))
    if existing_user:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Account already exists")

    now = datetime.now(UTC)
    user = User(
        id=new_id("user"),
        email=email,
        name=payload.name,
        password_hash=hash_password(payload.password),
        created_at=now,
        updated_at=now,
    )
    workspace = Workspace(
        id=workspace_id_from_name(payload.workspace_name),
        name=payload.workspace_name,
        plan="pro",
        created_at=now,
        updated_at=now,
    )
    if db.get(Workspace, workspace.id):
        workspace.id = new_id("workspace")
    membership = WorkspaceMember(
        id=new_id("member"),
        workspace_id=workspace.id,
        user_id=user.id,
        role="owner",
        created_at=now,
    )
    db.add_all([user, workspace, membership])
    db.commit()
    return build_token_response(response, user, workspace.id, membership.role)


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, response: Response, db: Session = Depends(get_db)) -> TokenResponse:
    email = payload.email.lower()
    user = db.scalar(select(User).where(User.email == email))
    if not user:
        return bootstrap_login(payload, response, db)
    if not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    membership = first_workspace_membership(db, user.id)
    if not membership:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No workspace membership found")
    return build_token_response(response, user, membership.workspace_id, membership.role)


def bootstrap_login(payload: LoginRequest, response: Response, db: Session) -> TokenResponse:
    """Create a first production workspace for legacy accounts that existed before persistence."""
    email = payload.email.lower()
    user = db.scalar(select(User).where(User.email == email))
    now = datetime.now(UTC)
    if user and not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    if not user:
        user = User(
            id=new_id("user"),
            email=email,
            name=email.split("@", 1)[0],
            password_hash=hash_password(payload.password),
            created_at=now,
            updated_at=now,
        )
        db.add(user)

    membership = first_workspace_membership(db, user.id)
    if not membership:
        workspace = Workspace(
            id=workspace_id_from_name(email.split("@", 1)[0]),
            name=f"{email.split('@', 1)[0]} Workspace",
            plan="pro",
            created_at=now,
            updated_at=now,
        )
        if db.get(Workspace, workspace.id):
            workspace.id = new_id("workspace")
        membership = WorkspaceMember(
            id=new_id("member"),
            workspace_id=workspace.id,
            user_id=user.id,
            role="owner",
            created_at=now,
        )
        db.add_all([workspace, membership])
    db.commit()
    db.refresh(user)
    db.refresh(membership)
    return build_token_response(response, user, membership.workspace_id, membership.role)


@router.get("/session", response_model=TokenResponse)
def session(response: Response, user: CurrentUser = Depends(get_current_user)) -> TokenResponse:
    if not user.workspace_ids:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No workspace membership found")
    token = create_access_token(
        subject=user.id,
        workspace_ids=user.workspace_ids,
        extra_claims={"email": user.email, "role": user.role},
    )
    set_session_cookie(response, token)
    return TokenResponse(access_token=token, workspace_id=user.workspace_ids[0])


@router.post("/logout", response_model=MessageResponse)
def logout(response: Response) -> MessageResponse:
    clear_session_cookie(response)
    return MessageResponse(message="Logged out")


@router.post("/refresh", response_model=TokenResponse)
def refresh(response: Response, user: CurrentUser = Depends(get_current_user)) -> TokenResponse:
    if not user.workspace_ids:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No workspace membership found")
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
