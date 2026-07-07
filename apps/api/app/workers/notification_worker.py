from typing import Any

from app.modules.notifications.service import queue_notification
from app.workers.celery_app import celery_app


@celery_app.task(bind=True, autoretry_for=(Exception,), retry_backoff=True, retry_kwargs={"max_retries": 3})
def deliver_notification(self: Any, channel: str, destination: str, message: str) -> dict:
    return {"job_id": self.request.id, **queue_notification(channel, destination, message)}
