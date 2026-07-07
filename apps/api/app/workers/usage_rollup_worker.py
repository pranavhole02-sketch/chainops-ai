from typing import Any

from app.workers.celery_app import celery_app


@celery_app.task(bind=True, autoretry_for=(Exception,), retry_backoff=True, retry_kwargs={"max_retries": 3})
def rollup_usage(self: Any, workspace_id: str) -> dict:
    return {
        "workspace_id": workspace_id,
        "period": "current_month",
        "status": "rolled_up",
        "job_id": self.request.id,
    }
