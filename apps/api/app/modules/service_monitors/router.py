from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.core.auth import CurrentUser, require_workspace_member
from app.schemas import MessageResponse

router = APIRouter(prefix="/workspaces/{workspace_id}/monitors", tags=["service-monitors"])


class MonitorCreate(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    type: str = Field(pattern="^(api|rpc|worker)$")
    url: str


class MonitorUpdate(BaseModel):
    name: str | None = None
    url: str | None = None


@router.post("")
def create_monitor(
    workspace_id: str, payload: MonitorCreate, _: CurrentUser = Depends(require_workspace_member)
) -> dict:
    return {
        "id": "monitor_" + payload.name.lower().replace(" ", "_"),
        "workspace_id": workspace_id,
        **payload.model_dump(),
    }


@router.get("")
def list_monitors(workspace_id: str, _: CurrentUser = Depends(require_workspace_member)) -> list[dict]:
    return [
        {
            "id": "monitor_eth_rpc",
            "workspace_id": workspace_id,
            "name": "Ethereum RPC",
            "type": "rpc",
            "status": "degraded",
        },
        {
            "id": "monitor_base_api",
            "workspace_id": workspace_id,
            "name": "Base API",
            "type": "api",
            "status": "healthy",
        },
    ]


@router.get("/{monitor_id}")
def get_monitor(workspace_id: str, monitor_id: str, _: CurrentUser = Depends(require_workspace_member)) -> dict:
    return {
        "id": monitor_id,
        "workspace_id": workspace_id,
        "name": "Ethereum RPC",
        "type": "rpc",
        "status": "degraded",
    }


@router.patch("/{monitor_id}")
def update_monitor(
    workspace_id: str,
    monitor_id: str,
    payload: MonitorUpdate,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    return {
        "id": monitor_id,
        "workspace_id": workspace_id,
        "name": payload.name or "Ethereum RPC",
        "url": payload.url,
    }


@router.delete("/{monitor_id}", response_model=MessageResponse)
def delete_monitor(
    workspace_id: str,
    monitor_id: str,
    _: CurrentUser = Depends(require_workspace_member),
) -> MessageResponse:
    return MessageResponse(message=f"Deleted monitor {monitor_id} from {workspace_id}")
