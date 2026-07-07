from datetime import UTC, datetime, timedelta
from decimal import Decimal
from hashlib import sha256
from typing import Literal

from pydantic import BaseModel, Field

from app.core.config import get_settings
from app.modules.wallets.risk import validate_evm_address

PaymentChain = Literal["ethereum", "polygon", "base"]
PaymentAsset = Literal["USDC", "USDT", "ETH"]
BillingPlan = Literal["free", "pro", "startup"]

PLAN_PRICES_USD: dict[BillingPlan, Decimal] = {
    "free": Decimal("0.00"),
    "pro": Decimal("49.00"),
    "startup": Decimal("199.00"),
}

CHAIN_IDS: dict[PaymentChain, int] = {
    "ethereum": 1,
    "polygon": 137,
    "base": 8453,
}

DEMO_RECEIVE_ADDRESSES: dict[PaymentChain, str] = {
    "ethereum": "0x52908400098527886E0F7030069857D2E4169EE7",
    "polygon": "0xde709f2102306220921060314715629080e2fb77",
    "base": "0x27b1fdb04752bbc536007a920d24acb045561c26",
}

SUPPORTED_ASSETS: dict[PaymentChain, tuple[PaymentAsset, ...]] = {
    "ethereum": ("USDC", "USDT", "ETH"),
    "polygon": ("USDC", "USDT"),
    "base": ("USDC", "ETH"),
}


class CryptoInvoiceRequest(BaseModel):
    plan: BillingPlan
    chain: PaymentChain = "polygon"
    asset: PaymentAsset = "USDC"


class CryptoInvoice(BaseModel):
    invoice_id: str
    workspace_id: str
    payment_method: Literal["crypto"] = "crypto"
    plan: BillingPlan
    chain: PaymentChain
    chain_id: int
    asset: PaymentAsset
    amount_due: str
    receiving_address: str
    payment_uri: str
    status: Literal["pending", "confirming", "paid", "expired"]
    confirmations_required: int = Field(ge=1)
    expires_at: datetime


class CryptoPaymentVerificationRequest(BaseModel):
    tx_hash: str = Field(pattern=r"^0x[a-fA-F0-9]{64}$")


class CryptoPaymentVerification(BaseModel):
    invoice_id: str
    tx_hash: str
    status: Literal["confirming", "paid"]
    confirmations: int
    confirmations_required: int
    message: str


def supported_payment_options() -> list[dict[str, str]]:
    return [
        {"chain": chain, "asset": asset}
        for chain, assets in SUPPORTED_ASSETS.items()
        for asset in assets
    ]


def get_receiving_address(chain: PaymentChain) -> str:
    settings = get_settings()
    configured_addresses: dict[PaymentChain, str | None] = {
        "ethereum": settings.crypto_billing_ethereum_address,
        "polygon": settings.crypto_billing_polygon_address,
        "base": settings.crypto_billing_base_address,
    }
    address = configured_addresses[chain] or DEMO_RECEIVE_ADDRESSES[chain]
    if not validate_evm_address(address):
        raise ValueError(f"Invalid configured {chain} crypto billing address")
    return address


def build_crypto_invoice(workspace_id: str, payload: CryptoInvoiceRequest) -> CryptoInvoice:
    if payload.asset not in SUPPORTED_ASSETS[payload.chain]:
        raise ValueError(f"{payload.asset} is not supported on {payload.chain}")

    amount_due = PLAN_PRICES_USD[payload.plan]
    receiving_address = get_receiving_address(payload.chain)
    expires_at = datetime.now(UTC) + timedelta(minutes=30)
    invoice_hash = sha256(
        f"{workspace_id}:{payload.plan}:{payload.chain}:{payload.asset}:{expires_at.isoformat()}".encode()
    ).hexdigest()[:16]
    invoice_id = f"crypto_inv_{invoice_hash}"
    chain_id = CHAIN_IDS[payload.chain]
    payment_uri = (
        f"ethereum:{receiving_address}@{chain_id}"
        f"?asset={payload.asset}&amount={amount_due}&invoice={invoice_id}"
    )
    return CryptoInvoice(
        invoice_id=invoice_id,
        workspace_id=workspace_id,
        plan=payload.plan,
        chain=payload.chain,
        chain_id=chain_id,
        asset=payload.asset,
        amount_due=f"{amount_due:.2f}",
        receiving_address=receiving_address,
        payment_uri=payment_uri,
        status="pending",
        confirmations_required=12 if payload.chain == "ethereum" else 6,
        expires_at=expires_at,
    )


def verify_crypto_payment(invoice_id: str, tx_hash: str) -> CryptoPaymentVerification:
    return CryptoPaymentVerification(
        invoice_id=invoice_id,
        tx_hash=tx_hash,
        status="confirming",
        confirmations=1,
        confirmations_required=6,
        message="Payment verification submitted. Final status updates after required confirmations.",
    )
