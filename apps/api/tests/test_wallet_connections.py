from eth_account import Account
from eth_account.messages import encode_defunct
from fastapi.testclient import TestClient

from app.main import create_app


def test_signed_wallet_connection_creates_read_only_wallet() -> None:
    client = TestClient(create_app())
    account = Account.create()
    client.post(
        "/api/v1/auth/login",
        json={"email": "operator@example.com", "password": "correct horse battery staple"},
    )

    challenge = client.post(
        "/api/v1/workspaces/demo-workspace/wallet-connections/challenge",
        json={"address": account.address, "connector": "browser_wallet"},
    )

    assert challenge.status_code == 200
    message = challenge.json()["message"]
    assert account.address in message
    assert "read-only monitoring" in message

    signed = Account.sign_message(encode_defunct(text=message), private_key=account.key)
    response = client.post(
        "/api/v1/workspaces/demo-workspace/wallet-connections/verify",
        json={
            "address": account.address,
            "chain": "ethereum",
            "label": "Primary operations wallet",
            "connector": "browser_wallet",
            "message": message,
            "signature": signed.signature.hex(),
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["address"] == account.address
    assert body["connection"]["verified"] is True
    assert body["connection"]["connector"] == "browser_wallet"
    assert body["connection"]["custody"] == "read_only"


def test_wallet_connection_rejects_signature_from_different_address() -> None:
    client = TestClient(create_app())
    account = Account.create()
    impostor = Account.create()
    client.post(
        "/api/v1/auth/login",
        json={"email": "operator@example.com", "password": "correct horse battery staple"},
    )
    challenge = client.post(
        "/api/v1/workspaces/demo-workspace/wallet-connections/challenge",
        json={"address": account.address, "connector": "wallet_connect"},
    )
    message = challenge.json()["message"]
    signed = Account.sign_message(encode_defunct(text=message), private_key=impostor.key)

    response = client.post(
        "/api/v1/workspaces/demo-workspace/wallet-connections/verify",
        json={
            "address": account.address,
            "chain": "ethereum",
            "label": "Primary operations wallet",
            "connector": "wallet_connect",
            "message": message,
            "signature": signed.signature.hex(),
        },
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Wallet signature does not match address"
