from typing import Any

from app.modules.wallets.risk import RiskInput, score_wallet_risk
from app.workers.celery_app import celery_app


@celery_app.task(bind=True, autoretry_for=(Exception,), retry_backoff=True, retry_kwargs={"max_retries": 3})
def sync_wallet(self: Any, workspace_id: str, wallet_id: str) -> dict:
    risk = score_wallet_risk(RiskInput(largest_token_percent=68, large_outgoing_transfer_count_24h=3))
    return {
        "workspace_id": workspace_id,
        "wallet_id": wallet_id,
        "risk": risk.__dict__,
        "job_id": self.request.id,
    }
