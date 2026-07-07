from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.core.auth import CurrentUser, require_workspace_member
from app.modules.alerts.service import AlertCondition, evaluate_alert_condition
from app.schemas import MessageResponse

router = APIRouter(prefix="/workspaces/{workspace_id}/alert-rules", tags=["alerts"])


class AlertRulePayload(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    condition_type: str
    threshold_value: float
    severity: str = Field(pattern="^(low|medium|high|critical)$")
    channel: str = Field(pattern="^(email|telegram|discord)$")
    enabled: bool = True


@router.post("")
def create_alert_rule(
    workspace_id: str,
    payload: AlertRulePayload,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    return {
        "id": "alert_" + payload.name.lower().replace(" ", "_")[:32],
        "workspace_id": workspace_id,
        **payload.model_dump(),
    }


@router.get("")
def list_alert_rules(workspace_id: str, _: CurrentUser = Depends(require_workspace_member)) -> list[dict]:
    return [
        {
            "id": "alert_rpc_latency",
            "workspace_id": workspace_id,
            "name": "RPC latency above 2s",
            "condition_type": "rpc_latency_ms",
            "threshold_value": 2000,
            "severity": "high",
            "channel": "discord",
            "enabled": True,
        }
    ]


@router.patch("/{rule_id}")
def update_alert_rule(
    workspace_id: str,
    rule_id: str,
    payload: AlertRulePayload,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    return {"id": rule_id, "workspace_id": workspace_id, **payload.model_dump()}


@router.delete("/{rule_id}", response_model=MessageResponse)
def delete_alert_rule(
    workspace_id: str,
    rule_id: str,
    _: CurrentUser = Depends(require_workspace_member),
) -> MessageResponse:
    return MessageResponse(message=f"Deleted alert rule {rule_id} from {workspace_id}")


@router.post("/{rule_id}/test")
def test_alert_rule(workspace_id: str, rule_id: str, _: CurrentUser = Depends(require_workspace_member)) -> dict:
    triggered = evaluate_alert_condition(AlertCondition("rpc_latency_ms", "gt", 2000), [900, 2240])
    return {
        "workspace_id": workspace_id,
        "rule_id": rule_id,
        "triggered": triggered,
        "delivery_status": "queued",
    }
