from fastapi.testclient import TestClient

from app.main import create_app
from app.modules.billing.crypto import (
    CryptoInvoiceRequest,
    build_crypto_invoice,
    supported_payment_options,
)


def test_crypto_invoice_uses_configured_public_receive_address_without_private_keys() -> None:
    invoice = build_crypto_invoice(
        workspace_id="demo-workspace",
        payload=CryptoInvoiceRequest(plan="pro", chain="polygon", asset="USDC"),
    )

    assert invoice.plan == "pro"
    assert invoice.chain == "polygon"
    assert invoice.asset == "USDC"
    assert invoice.amount_due == "49.00"
    assert invoice.receiving_address.startswith("0x")
    assert invoice.payment_uri.startswith("ethereum:")
    assert invoice.status == "pending"
    assert "private" not in invoice.model_dump()


def test_supported_payment_options_are_evm_stablecoin_first() -> None:
    options = supported_payment_options()

    assert {"chain": "polygon", "asset": "USDC"} in options
    assert {"chain": "base", "asset": "USDC"} in options
    assert {"chain": "ethereum", "asset": "USDT"} in options


def test_crypto_billing_api_creates_and_verifies_invoice() -> None:
    client = TestClient(create_app())

    invoice_response = client.post(
        "/api/v1/workspaces/demo-workspace/billing/crypto-invoices",
        headers={"Authorization": "Bearer demo-token"},
        json={"plan": "startup", "chain": "base", "asset": "USDC"},
    )

    assert invoice_response.status_code == 200
    invoice = invoice_response.json()
    assert invoice["payment_method"] == "crypto"
    assert invoice["status"] == "pending"
    assert invoice["receiving_address"].startswith("0x")
    assert "checkout_url" not in invoice

    verify_response = client.post(
        f"/api/v1/workspaces/demo-workspace/billing/crypto-invoices/{invoice['invoice_id']}/verify-payment",
        headers={"Authorization": "Bearer demo-token"},
        json={"tx_hash": "0x" + "a" * 64},
    )

    assert verify_response.status_code == 200
    assert verify_response.json()["status"] == "confirming"

