from fastapi.testclient import TestClient

from app.main import create_app


def test_local_dev_frontend_origin_can_preflight_signup() -> None:
    client = TestClient(create_app())

    response = client.options(
        "/api/v1/auth/signup",
        headers={
            "Origin": "http://127.0.0.1:3001",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "http://127.0.0.1:3001"
