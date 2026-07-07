from fastapi import APIRouter, Depends, HTTPException, status

from app.core.auth import CurrentUser, require_workspace_member
from app.modules.billing.crypto import (
    CryptoInvoice,
    CryptoInvoiceRequest,
    CryptoPaymentVerification,
    CryptoPaymentVerificationRequest,
    build_crypto_invoice,
    supported_payment_options,
    verify_crypto_payment,
)

router = APIRouter(tags=["billing"])


@router.get("/workspaces/{workspace_id}/billing/payment-options")
def payment_options(workspace_id: str, _: CurrentUser = Depends(require_workspace_member)) -> dict:
    return {"workspace_id": workspace_id, "payment_method": "crypto", "options": supported_payment_options()}


@router.post("/workspaces/{workspace_id}/billing/crypto-invoices", response_model=CryptoInvoice)
def create_crypto_invoice(
    workspace_id: str,
    payload: CryptoInvoiceRequest,
    _: CurrentUser = Depends(require_workspace_member),
) -> CryptoInvoice:
    try:
        return build_crypto_invoice(workspace_id=workspace_id, payload=payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc


@router.get("/workspaces/{workspace_id}/billing/crypto-invoices/{invoice_id}", response_model=CryptoInvoice)
def get_crypto_invoice(
    workspace_id: str,
    invoice_id: str,
    _: CurrentUser = Depends(require_workspace_member),
) -> CryptoInvoice:
    plan = "pro" if "startup" not in invoice_id else "startup"
    return build_crypto_invoice(
        workspace_id=workspace_id,
        payload=CryptoInvoiceRequest(plan=plan, chain="polygon", asset="USDC"),
    ).model_copy(update={"invoice_id": invoice_id})


@router.post(
    "/workspaces/{workspace_id}/billing/crypto-invoices/{invoice_id}/verify-payment",
    response_model=CryptoPaymentVerification,
)
def verify_invoice_payment(
    workspace_id: str,
    invoice_id: str,
    payload: CryptoPaymentVerificationRequest,
    _: CurrentUser = Depends(require_workspace_member),
) -> CryptoPaymentVerification:
    return verify_crypto_payment(invoice_id=invoice_id, tx_hash=payload.tx_hash)


@router.get("/workspaces/{workspace_id}/billing/subscription")
def subscription(workspace_id: str, _: CurrentUser = Depends(require_workspace_member)) -> dict:
    return {
        "workspace_id": workspace_id,
        "payment_method": "crypto",
        "plan": "pro",
        "status": "active",
        "renewal_asset": "USDC",
        "renewal_chain": "polygon",
        "current_period_end": None,
    }
