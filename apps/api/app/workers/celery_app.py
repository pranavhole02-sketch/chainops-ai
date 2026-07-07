from celery import Celery  # type: ignore[import-untyped]

from app.core.config import get_settings

settings = get_settings()

celery_app = Celery(
    "chainops_ai",
    broker=settings.redis_url,
    backend=settings.redis_url,
    include=[
        "app.workers.wallet_sync_worker",
        "app.workers.service_monitor_worker",
        "app.workers.incident_analysis_worker",
        "app.workers.ai_generation_worker",
        "app.workers.document_ingestion_worker",
        "app.workers.notification_worker",
        "app.workers.usage_rollup_worker",
    ],
)

celery_app.conf.task_routes = {
    "app.workers.wallet_sync_worker.*": {"queue": "wallet_sync"},
    "app.workers.service_monitor_worker.*": {"queue": "service_monitor_check"},
    "app.workers.incident_analysis_worker.*": {"queue": "incident_analysis"},
    "app.workers.ai_generation_worker.*": {"queue": "ai_generation"},
    "app.workers.document_ingestion_worker.*": {"queue": "document_ingestion"},
    "app.workers.notification_worker.*": {"queue": "notification_delivery"},
    "app.workers.usage_rollup_worker.*": {"queue": "usage_rollup"},
}
celery_app.conf.task_acks_late = True
celery_app.conf.worker_prefetch_multiplier = 1
