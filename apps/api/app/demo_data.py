from datetime import UTC, datetime, timedelta

DEMO_WALLET_ID = "wallet_demo_ethereum"
DEMO_INCIDENT_ID = "incident_rpc_latency"


def command_center_snapshot(workspace_id: str) -> dict:
    now = datetime.now(UTC)
    return {
        "workspace_id": workspace_id,
        "health_score": 87,
        "live": True,
        "wallet_risk": {
            "score": 74,
            "level": "high",
            "reasons": [
                "68 percent of value is concentrated in one token.",
                "3 large outgoing transfers happened in the last 24 hours.",
                "RPC latency is above 2 seconds.",
            ],
        },
        "incidents": {"open": 1, "investigating": 1, "resolved_today": 3},
        "monitors": [
            {"name": "Ethereum RPC", "status": "degraded", "p95_latency_ms": 2240},
            {"name": "Polygon RPC", "status": "healthy", "p95_latency_ms": 420},
            {"name": "Base API", "status": "healthy", "p95_latency_ms": 310},
        ],
        "metrics": [
            {"time": (now - timedelta(minutes=15)).isoformat(), "health": 92, "latency": 610},
            {"time": (now - timedelta(minutes=10)).isoformat(), "health": 89, "latency": 940},
            {"time": (now - timedelta(minutes=5)).isoformat(), "health": 81, "latency": 2240},
            {"time": now.isoformat(), "health": 87, "latency": 1180},
        ],
        "ai_summary": (
            "Ethereum RPC latency is elevated. Wallet risk is high due to concentration and recent outgoing transfers."
        ),
    }


def demo_wallets(workspace_id: str) -> list[dict]:
    return [
        {
            "id": DEMO_WALLET_ID,
            "workspace_id": workspace_id,
            "address": "0x52908400098527886E0F7030069857D2E4169EE7",
            "chain": "ethereum",
            "label": "Treasury Operations",
            "risk_score": 74,
            "risk_level": "high",
            "last_synced_at": datetime.now(UTC).isoformat(),
        },
        {
            "id": "wallet_demo_base",
            "workspace_id": workspace_id,
            "address": "0xde709f2102306220921060314715629080e2fb77",
            "chain": "base",
            "label": "Base Revenue Wallet",
            "risk_score": 22,
            "risk_level": "low",
            "last_synced_at": datetime.now(UTC).isoformat(),
        },
    ]


def demo_incidents(workspace_id: str) -> list[dict]:
    return [
        {
            "id": DEMO_INCIDENT_ID,
            "workspace_id": workspace_id,
            "title": "Ethereum RPC latency above threshold",
            "severity": "high",
            "status": "investigating",
            "source": "service_monitor",
            "created_at": (datetime.now(UTC) - timedelta(minutes=18)).isoformat(),
            "ai_summary": (
                "Latency crossed 2 seconds for 5 minutes. Recent provider errors point to regional degradation."
            ),
        },
        {
            "id": "incident_wallet_transfer",
            "workspace_id": workspace_id,
            "title": "Large outgoing treasury transfer detected",
            "severity": "medium",
            "status": "open",
            "source": "wallet_rule",
            "created_at": (datetime.now(UTC) - timedelta(minutes=42)).isoformat(),
            "ai_summary": "A transfer exceeded the configured value threshold and requires review.",
        },
    ]
