from fastapi import APIRouter, Depends

from app.core.auth import CurrentUser, require_workspace_member

router = APIRouter(prefix="/workspaces/{workspace_id}/learning", tags=["learning"])

MODULES = [
    "AI Basics for Developers",
    "Embeddings and Vector Search",
    "RAG in Production",
    "AI Agents and Tool Calling",
    "AIOps",
    "Web3 Monitoring",
    "Production AI Reliability",
    "AI Cost and Latency Optimization",
]


@router.get("")
def list_learning_modules(workspace_id: str, _: CurrentUser = Depends(require_workspace_member)) -> dict:
    return {
        "workspace_id": workspace_id,
        "modules": [
            {
                "slug": title.lower().replace(" ", "-"),
                "title": title,
                "progress": 75 if index < 3 else 20,
            }
            for index, title in enumerate(MODULES)
        ],
    }
