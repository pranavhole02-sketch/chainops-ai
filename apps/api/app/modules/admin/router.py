from fastapi import APIRouter, Depends

from app.core.auth import CurrentUser, get_current_user

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/diagnostics")
def diagnostics(_: CurrentUser = Depends(get_current_user)) -> dict:
    return {
        "api": "ok",
        "database": "configured",
        "redis": "configured",
        "failed_jobs": 0,
        "external_integrations": {
            "openai": "env-required",
            "crypto_billing": "env-required",
            "chain_provider": "env-required",
        },
    }
