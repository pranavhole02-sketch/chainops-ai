from typing import Any

from app.modules.ai_copilot.model_client import generate_ai_response
from app.workers.celery_app import celery_app


@celery_app.task(bind=True, autoretry_for=(Exception,), retry_backoff=True, retry_kwargs={"max_retries": 3})
def analyze_incident(self: Any, workspace_id: str, incident_id: str) -> dict:
    answer = generate_ai_response("Analyze incident", ["RPC latency above threshold"])
    return {
        "workspace_id": workspace_id,
        "incident_id": incident_id,
        "analysis": answer,
        "job_id": self.request.id,
    }
