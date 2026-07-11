from app.workers.celery_app import celery_app

DEFAULT_WORKSPACE_ID = "workspace-primary"

celery_app.conf.beat_schedule = {
    "check-service-monitors-every-minute": {
        "task": "app.workers.service_monitor_worker.check_service_monitor",
        "schedule": 60,
        "args": (DEFAULT_WORKSPACE_ID, "monitor_eth_rpc"),
    },
    "roll-up-usage-hourly": {
        "task": "app.workers.usage_rollup_worker.rollup_usage",
        "schedule": 3600,
        "args": (DEFAULT_WORKSPACE_ID,),
    },
}
