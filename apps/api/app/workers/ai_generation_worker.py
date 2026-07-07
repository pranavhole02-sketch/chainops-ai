from typing import Any

from app.modules.ai_copilot.model_client import generate_ai_response
from app.workers.celery_app import celery_app


@celery_app.task(bind=True, autoretry_for=(Exception,), retry_backoff=True, retry_kwargs={"max_retries": 3})
def generate_report(self: Any, prompt: str, context: list[str]) -> dict:
    return {"job_id": self.request.id, **generate_ai_response(prompt, context)}
