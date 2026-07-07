from typing import Any

from app.workers.celery_app import celery_app


@celery_app.task(bind=True, autoretry_for=(Exception,), retry_backoff=True, retry_kwargs={"max_retries": 3})
def check_service_monitor(self: Any, workspace_id: str, monitor_id: str) -> dict:
    return {
        "workspace_id": workspace_id,
        "monitor_id": monitor_id,
        "status": "checked",
        "job_id": self.request.id,
    }
