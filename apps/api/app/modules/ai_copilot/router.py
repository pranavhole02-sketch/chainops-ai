from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.core.auth import CurrentUser, require_workspace_member
from app.modules.ai_copilot.model_client import generate_ai_response

router = APIRouter(prefix="/workspaces/{workspace_id}/copilot", tags=["ai-copilot"])


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)


@router.post("/chat")
def chat(workspace_id: str, payload: ChatRequest, _: CurrentUser = Depends(require_workspace_member)) -> dict:
    answer = generate_ai_response(
        payload.message,
        context=[
            "Ethereum RPC p95 latency reached 2240 ms.",
            "Wallet risk score is high due to concentration and outgoing transfers.",
        ],
    )
    return {"workspace_id": workspace_id, **answer}


@router.post("/daily-summary")
def daily_summary(workspace_id: str, _: CurrentUser = Depends(require_workspace_member)) -> dict:
    return {
        "workspace_id": workspace_id,
        "content": "3 monitors healthy, 1 degraded RPC monitor, 2 open incidents, wallet risk high.",
    }


@router.post("/wallet-risk-explanation")
def wallet_risk_explanation(workspace_id: str, _: CurrentUser = Depends(require_workspace_member)) -> dict:
    return generate_ai_response(
        "Explain wallet risk",
        context=[
            "68 percent token concentration",
            "3 large outgoing transfers",
            "1 suspicious token",
        ],
    ) | {"workspace_id": workspace_id}
