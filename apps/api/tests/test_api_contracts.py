from fastapi.testclient import TestClient

from app.main import create_app


def test_health_and_versioned_api_are_available() -> None:
    client = TestClient(create_app())

    health = client.get("/health")
    assert health.status_code == 200
    assert health.json()["status"] == "ok"

    openapi = client.get("/openapi.json")
    assert openapi.status_code == 200
    paths = openapi.json()["paths"]
    assert "/api/v1/auth/signup" in paths
    assert "/api/v1/workspaces/{workspace_id}/wallets" in paths
    assert "/api/v1/workspaces/{workspace_id}/incidents/{incident_id}/runbook" in paths
    assert "/api/v1/workspaces/{workspace_id}/copilot/chat" in paths


def test_demo_command_center_is_workspace_scoped() -> None:
    client = TestClient(create_app())

    response = client.get(
        "/api/v1/workspaces/demo-workspace/command-center",
        headers={"Authorization": "Bearer demo-token"},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["workspace_id"] == "demo-workspace"
    assert body["health_score"] >= 0
    assert body["incidents"]["open"] >= 0
    assert body["wallet_risk"]["level"] in {"low", "medium", "high", "critical"}
