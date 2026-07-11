from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.auth import CurrentUser, get_current_user, require_workspace_member
from app.db.base import new_id
from app.db.models import Workspace, WorkspaceMember
from app.db.session import get_db
from app.demo_data import command_center_snapshot
from app.schemas import MessageResponse

router = APIRouter(prefix="/workspaces", tags=["workspaces"])


class WorkspaceCreate(BaseModel):
    name: str = Field(min_length=1, max_length=160)


class WorkspaceUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=160)


class MemberInvite(BaseModel):
    email: str
    role: str = "member"


@router.post("")
def create_workspace(
    payload: WorkspaceCreate,
    user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    now = datetime.now(UTC)
    workspace = Workspace(
        id=new_id("workspace"),
        name=payload.name,
        plan="free",
        created_at=now,
        updated_at=now,
    )
    membership = WorkspaceMember(
        id=new_id("member"),
        workspace_id=workspace.id,
        user_id=user.id,
        role="owner",
        created_at=now,
    )
    db.add_all([workspace, membership])
    db.commit()
    return {"id": workspace.id, "name": workspace.name, "plan": workspace.plan}


@router.get("")
def list_workspaces(
    user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[dict]:
    workspaces = db.scalars(
        select(Workspace)
        .join(WorkspaceMember, WorkspaceMember.workspace_id == Workspace.id)
        .where(WorkspaceMember.user_id == user.id)
        .order_by(Workspace.created_at.asc())
    ).all()
    return [{"id": workspace.id, "name": workspace.name, "plan": workspace.plan} for workspace in workspaces]


@router.get("/{workspace_id}")
def get_workspace(
    workspace_id: str,
    _: CurrentUser = Depends(require_workspace_member),
    db: Session = Depends(get_db),
) -> dict:
    workspace = db.get(Workspace, workspace_id)
    if not workspace:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Workspace not found")
    return {"id": workspace.id, "name": workspace.name, "plan": workspace.plan}


@router.patch("/{workspace_id}")
def update_workspace(
    workspace_id: str,
    payload: WorkspaceUpdate,
    _: CurrentUser = Depends(require_workspace_member),
    db: Session = Depends(get_db),
) -> dict:
    workspace = db.get(Workspace, workspace_id)
    if not workspace:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Workspace not found")
    if payload.name is not None:
        workspace.name = payload.name
    db.commit()
    db.refresh(workspace)
    return {"id": workspace.id, "name": workspace.name, "plan": workspace.plan}


@router.post("/{workspace_id}/members")
def invite_member(
    workspace_id: str,
    payload: MemberInvite,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    return {
        "id": new_id("member_invite"),
        "workspace_id": workspace_id,
        "email": payload.email,
        "role": payload.role,
    }


@router.patch("/{workspace_id}/members/{member_id}")
def update_member(
    workspace_id: str,
    member_id: str,
    payload: MemberInvite,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    return {
        "id": member_id,
        "workspace_id": workspace_id,
        "email": payload.email,
        "role": payload.role,
    }


@router.delete("/{workspace_id}/members/{member_id}", response_model=MessageResponse)
def remove_member(
    workspace_id: str,
    member_id: str,
    _: CurrentUser = Depends(require_workspace_member),
) -> MessageResponse:
    return MessageResponse(message=f"Removed {member_id} from {workspace_id}")


@router.get("/{workspace_id}/command-center")
def get_command_center(
    workspace_id: str,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    return command_center_snapshot(workspace_id)


@router.get("/{workspace_id}/health-score")
def get_health_score(
    workspace_id: str,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    return {
        "workspace_id": workspace_id,
        "score": command_center_snapshot(workspace_id)["health_score"],
    }


@router.get("/{workspace_id}/usage")
def get_usage(
    workspace_id: str,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    return {
        "workspace_id": workspace_id,
        "plan": "pro",
        "usage": {"wallets": 2, "monitors": 3, "ai_requests": 37, "documents": 4},
        "limits": {"wallets": 10, "monitors": 5, "ai_requests": 250, "documents": 25},
    }
