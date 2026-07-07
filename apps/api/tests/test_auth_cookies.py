from fastapi.testclient import TestClient

from app.main import create_app


def test_login_sets_http_only_cookie_and_cookie_authenticates_user() -> None:
    client = TestClient(create_app())

    response = client.post(
        "/api/v1/auth/login",
        json={"email": "operator@example.com", "password": "correct horse battery staple"},
    )

    assert response.status_code == 200
    set_cookie = response.headers["set-cookie"]
    assert "chainops_session=" in set_cookie
    assert "HttpOnly" in set_cookie
    assert "SameSite=lax" in set_cookie

    me = client.get("/api/v1/auth/me")

    assert me.status_code == 200
    assert me.json()["email"] == "operator@example.com"
    assert me.json()["workspace_ids"] == ["demo-workspace"]


def test_logout_clears_session_cookie() -> None:
    client = TestClient(create_app())
    client.post(
        "/api/v1/auth/login",
        json={"email": "operator@example.com", "password": "correct horse battery staple"},
    )

    response = client.post("/api/v1/auth/logout")

    assert response.status_code == 200
    set_cookie = response.headers["set-cookie"]
    assert "chainops_session=" in set_cookie
    assert "Max-Age=0" in set_cookie

    me = client.get("/api/v1/auth/me")
    assert me.status_code == 401
