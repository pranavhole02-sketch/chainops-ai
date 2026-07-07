from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.core.auth import CurrentUser, require_workspace_member
from app.schemas import MessageResponse

router = APIRouter(prefix="/workspaces/{workspace_id}/automation-rules", tags=["automations"])


class AutomationRulePayload(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    trigger_type: str
    action_type: str
    config: dict = Field(default_factory=dict)
    enabled: bool = True


@router.post("")
def create_automation_rule(
    workspace_id: str,
    payload: AutomationRulePayload,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    return {
        "id": "automation_" + payload.name.lower().replace(" ", "_")[:32],
        "workspace_id": workspace_id,
        **payload.model_dump(),
    }


@router.get("")
def list_automation_rules(workspace_id: str, _: CurrentUser = Depends(require_workspace_member)) -> list[dict]:
    return [
        {
            "id": "automation_incident_summary",
            "workspace_id": workspace_id,
            "name": "Generate incident summary",
            "trigger_type": "incident_opened",
            "action_type": "ai_summary_requires_approval",
            "config": {"approval_required": True},
            "enabled": True,
        }
    ]


@router.patch("/{rule_id}")
def update_automation_rule(
    workspace_id: str,
    rule_id: str,
    payload: AutomationRulePayload,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    return {"id": rule_id, "workspace_id": workspace_id, **payload.model_dump()}


@router.delete("/{rule_id}", response_model=MessageResponse)
def delete_automation_rule(
    workspace_id: str,
    rule_id: str,
    _: CurrentUser = Depends(require_workspace_member),
) -> MessageResponse:
    return MessageResponse(message=f"Deleted automation rule {rule_id} from {workspace_id}")
