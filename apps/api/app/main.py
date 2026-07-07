from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor

from app.core.config import get_settings
from app.core.exceptions import install_exception_handlers
from app.modules.admin.router import router as admin_router
from app.modules.ai_copilot.router import router as ai_router
from app.modules.alerts.router import router as alerts_router
from app.modules.auth.router import router as auth_router
from app.modules.automations.router import router as automations_router
from app.modules.billing.router import router as billing_router
from app.modules.incidents.router import router as incidents_router
from app.modules.knowledge_base.router import router as documents_router
from app.modules.learning.router import router as learning_router
from app.modules.metrics.router import router as metrics_router
from app.modules.realtime.router import router as realtime_router
from app.modules.service_monitors.router import router as monitors_router
from app.modules.users.router import router as users_router
from app.modules.wallets.router import connection_router as wallet_connections_router
from app.modules.wallets.router import router as wallets_router
from app.modules.workspaces.router import router as workspaces_router


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title=settings.app_name,
        version="1.0.0",
        openapi_url="/openapi.json",
        docs_url="/docs",
        redoc_url="/redoc",
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_origin_regex=settings.cors_origin_regex,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    install_exception_handlers(app)
    install_routes(app, settings.api_v1_prefix)
    FastAPIInstrumentor.instrument_app(app)
    return app


def install_routes(app: FastAPI, prefix: str) -> None:
    routers: list[APIRouter] = [
        auth_router,
        users_router,
        workspaces_router,
        wallets_router,
        wallet_connections_router,
        monitors_router,
        metrics_router,
        incidents_router,
        ai_router,
        documents_router,
        alerts_router,
        automations_router,
        learning_router,
        billing_router,
        admin_router,
        realtime_router,
    ]
    for router in routers:
        app.include_router(router, prefix=prefix)

    @app.get("/health", tags=["system"])
    def health() -> dict:
        return {"status": "ok", "service": "chainops-ai-api"}

    @app.get("/", tags=["system"])
    def root() -> dict:
        return {"service": "ChainOps AI", "docs": "/docs", "health": "/health"}


app = create_app()
