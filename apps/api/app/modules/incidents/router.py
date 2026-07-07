from datetime import UTC, datetime

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.core.auth import CurrentUser, require_workspace_member
from app.demo_data import demo_incidents
from app.modules.ai_copilot.safety import enforce_ai_safety_policy
from app.modules.incidents.lifecycle import IncidentStatus, transition_incident

router = APIRouter(prefix="/workspaces/{workspace_id}/incidents", tags=["incidents"])


class IncidentCreate(BaseModel):
    title: str = Field(min_length=1, max_length=240)
    severity: str = Field(pattern="^(low|medium|high|critical)$")
    source: str = "manual"


class IncidentUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=240)
    status: IncidentStatus | None = None


@router.post("")
def create_incident(
    workspace_id: str,
    payload: IncidentCreate,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    return {
        "id": "incident_" + payload.title.lower().replace(" ", "_")[:32],
        "workspace_id": workspace_id,
        "title": payload.title,
        "severity": payload.severity,
        "status": "open",
        "source": payload.source,
        "created_at": datetime.now(UTC).isoformat(),
    }


@router.get("")
def list_incidents(workspace_id: str, _: CurrentUser = Depends(require_workspace_member)) -> list[dict]:
    return demo_incidents(workspace_id)


@router.get("/{incident_id}")
def get_incident(
    workspace_id: str,
    incident_id: str,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    incident = next(
        (item for item in demo_incidents(workspace_id) if item["id"] == incident_id),
        demo_incidents(workspace_id)[0],
    )
    incident["timeline"] = [
        {
            "id": "timeline_1",
            "event_type": "created",
            "message": "Incident opened by latency rule.",
        },
        {
            "id": "timeline_2",
            "event_type": "ai_summary",
            "message": "AI generated first-pass investigation notes.",
        },
    ]
    incident["evidence"] = [
        {"label": "RPC p95 latency", "value": "2240 ms"},
        {"label": "Consecutive failures", "value": "3"},
    ]
    return incident


@router.patch("/{incident_id}")
def update_incident(
    workspace_id: str,
    incident_id: str,
    payload: IncidentUpdate,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    incident = get_incident(workspace_id, incident_id)
    if payload.status:
        incident["status"] = payload.status
    if payload.title:
        incident["title"] = payload.title
    return incident


@router.post("/{incident_id}/resolve")
def resolve_incident(workspace_id: str, incident_id: str, _: CurrentUser = Depends(require_workspace_member)) -> dict:
    next_status = transition_incident(IncidentStatus.MITIGATED, "resolve")
    return {"workspace_id": workspace_id, "incident_id": incident_id, "status": next_status}


@router.post("/{incident_id}/ignore")
def ignore_incident(workspace_id: str, incident_id: str, _: CurrentUser = Depends(require_workspace_member)) -> dict:
    next_status = transition_incident(IncidentStatus.OPEN, "ignore")
    return {"workspace_id": workspace_id, "incident_id": incident_id, "status": next_status}


@router.post("/{incident_id}/ai-summary")
def ai_summary(workspace_id: str, incident_id: str, _: CurrentUser = Depends(require_workspace_member)) -> dict:
    result = enforce_ai_safety_policy(
        "Summarize this incident",
        "The Ethereum RPC provider likely had elevated latency after three failed health checks.",
    )
    return {"workspace_id": workspace_id, "incident_id": incident_id, "content": result.content}


@router.post("/{incident_id}/runbook")
def runbook(workspace_id: str, incident_id: str, _: CurrentUser = Depends(require_workspace_member)) -> dict:
    return {
        "workspace_id": workspace_id,
        "incident_id": incident_id,
        "content": "\n".join(
            [
                "1. Confirm RPC latency from two independent regions.",
                "2. Switch read traffic to fallback provider if p95 remains above 2 seconds.",
                "3. Pause non-critical wallet sync jobs until latency recovers.",
                "4. Notify the on-call channel with evidence and mitigation status.",
            ]
        ),
    }


@router.post("/{incident_id}/postmortem")
def postmortem(workspace_id: str, incident_id: str, _: CurrentUser = Depends(require_workspace_member)) -> dict:
    return {
        "workspace_id": workspace_id,
        "incident_id": incident_id,
        "content": (
            "## Summary\nRPC latency exceeded thresholds. Mitigation was provider failover and queue throttling."
        ),
    }
