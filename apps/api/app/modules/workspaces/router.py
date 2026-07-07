from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.core.auth import CurrentUser, require_workspace_member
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
def create_workspace(payload: WorkspaceCreate) -> dict:
    workspace_id = "workspace_" + payload.name.lower().replace(" ", "_")
    return {"id": workspace_id, "name": payload.name, "plan": "free"}


@router.get("")
def list_workspaces() -> list[dict]:
    return [{"id": "demo-workspace", "name": "ChainOps Demo", "plan": "pro"}]


@router.get("/{workspace_id}")
def get_workspace(
    workspace_id: str,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    return {"id": workspace_id, "name": "ChainOps Demo", "plan": "pro"}


@router.patch("/{workspace_id}")
def update_workspace(
    workspace_id: str,
    payload: WorkspaceUpdate,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    return {"id": workspace_id, "name": payload.name or "ChainOps Demo", "plan": "pro"}


@router.post("/{workspace_id}/members")
def invite_member(
    workspace_id: str,
    payload: MemberInvite,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    return {
        "id": "member_invite_demo",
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
