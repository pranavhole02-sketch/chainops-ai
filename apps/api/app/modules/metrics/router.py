from fastapi import APIRouter, Depends

from app.core.auth import CurrentUser, require_workspace_member
from app.demo_data import command_center_snapshot

router = APIRouter(prefix="/workspaces/{workspace_id}/metrics", tags=["metrics"])


@router.get("")
def get_metrics(workspace_id: str, _: CurrentUser = Depends(require_workspace_member)) -> dict:
    snapshot = command_center_snapshot(workspace_id)
    return {"workspace_id": workspace_id, "series": snapshot["metrics"]}
