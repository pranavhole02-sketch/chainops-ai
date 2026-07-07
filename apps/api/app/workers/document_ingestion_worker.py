from typing import Any

from app.modules.knowledge_base.chunking import chunk_text
from app.modules.knowledge_base.embeddings import deterministic_embedding
from app.workers.celery_app import celery_app


@celery_app.task(bind=True, autoretry_for=(Exception,), retry_backoff=True, retry_kwargs={"max_retries": 3})
def ingest_document(self: Any, workspace_id: str, document_id: str, content: str) -> dict:
    chunks = chunk_text(content)
    return {
        "workspace_id": workspace_id,
        "document_id": document_id,
        "chunk_count": len(chunks),
        "first_embedding": deterministic_embedding(chunks[0]) if chunks else [],
        "job_id": self.request.id,
    }
