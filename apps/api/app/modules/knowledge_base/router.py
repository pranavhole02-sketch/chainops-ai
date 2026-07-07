from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.core.auth import CurrentUser, require_workspace_member
from app.modules.knowledge_base.chunking import chunk_text
from app.modules.knowledge_base.embeddings import deterministic_embedding
from app.schemas import MessageResponse

router = APIRouter(prefix="/workspaces/{workspace_id}/documents", tags=["knowledge-base"])


class DocumentCreate(BaseModel):
    title: str = Field(min_length=1, max_length=240)
    content: str = Field(min_length=1, max_length=200_000)
    source_type: str = "markdown"


@router.post("")
def create_document(
    workspace_id: str,
    payload: DocumentCreate,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    chunks = chunk_text(payload.content)
    return {
        "id": "doc_" + payload.title.lower().replace(" ", "_")[:32],
        "workspace_id": workspace_id,
        "title": payload.title,
        "source_type": payload.source_type,
        "status": "indexed",
        "chunk_count": len(chunks),
        "embedding_dimensions": len(deterministic_embedding(chunks[0])) if chunks else 0,
    }


@router.get("")
def list_documents(workspace_id: str, _: CurrentUser = Depends(require_workspace_member)) -> list[dict]:
    return [
        {
            "id": "doc_runbook_rpc",
            "workspace_id": workspace_id,
            "title": "RPC Failover Runbook",
            "source_type": "markdown",
            "status": "indexed",
        }
    ]


@router.get("/{document_id}")
def get_document(workspace_id: str, document_id: str, _: CurrentUser = Depends(require_workspace_member)) -> dict:
    return {
        "id": document_id,
        "workspace_id": workspace_id,
        "title": "RPC Failover Runbook",
        "status": "indexed",
        "chunks": [{"id": "chunk_1", "snippet": "Confirm provider latency before failover."}],
    }


@router.delete("/{document_id}", response_model=MessageResponse)
def delete_document(
    workspace_id: str,
    document_id: str,
    _: CurrentUser = Depends(require_workspace_member),
) -> MessageResponse:
    return MessageResponse(message=f"Deleted document {document_id} from {workspace_id}")


@router.post("/{document_id}/reindex")
def reindex_document(
    workspace_id: str,
    document_id: str,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    return {"workspace_id": workspace_id, "document_id": document_id, "status": "queued"}
