from datetime import UTC, datetime, timedelta

from eth_account import Account
from eth_account.messages import encode_defunct
from fastapi import APIRouter, Depends, HTTPException, status

from app.core.auth import CurrentUser, require_workspace_member
from app.demo_data import DEMO_WALLET_ID, demo_wallets
from app.modules.wallets.risk import RiskInput, score_wallet_risk, validate_evm_address
from app.modules.wallets.schemas import (
    WalletConnectionChallengeRequest,
    WalletConnectionVerifyRequest,
    WalletCreate,
    WalletUpdate,
)
from app.schemas import MessageResponse

router = APIRouter(prefix="/workspaces/{workspace_id}/wallets", tags=["wallets"])
connection_router = APIRouter(prefix="/workspaces/{workspace_id}/wallet-connections", tags=["wallet-connections"])
CONNECTION_MESSAGE_TTL = timedelta(minutes=10)


def build_wallet_response(workspace_id: str, payload: WalletCreate) -> dict:
    risk = score_wallet_risk(RiskInput())
    return {
        "id": "wallet_" + payload.address[-8:].lower(),
        "workspace_id": workspace_id,
        "address": payload.address,
        "chain": payload.chain,
        "label": payload.label,
        "risk_score": risk.score,
        "risk_level": risk.level,
        "risk_reasons": risk.reasons,
    }


def build_wallet_connection_message(workspace_id: str, address: str, connector: str, issued_at: datetime) -> str:
    issued_at_text = issued_at.replace(microsecond=0).isoformat().replace("+00:00", "Z")
    return "\n".join(
        [
            "ChainOps AI wallet connection",
            f"Workspace: {workspace_id}",
            f"Address: {address}",
            f"Connector: {connector}",
            f"Issued At: {issued_at_text}",
            "Purpose: read-only monitoring",
            "This signature does not authorize transactions, trading, custody, or private key access.",
        ]
    )


def validate_connection_message(workspace_id: str, payload: WalletConnectionVerifyRequest) -> None:
    required_lines = {
        f"Workspace: {workspace_id}",
        f"Address: {payload.address}",
        f"Connector: {payload.connector}",
        "Purpose: read-only monitoring",
    }
    message_lines = set(payload.message.splitlines())
    if not required_lines.issubset(message_lines):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Wallet challenge does not match request",
        )

    issued_at_prefix = "Issued At: "
    issued_at_line = next((line for line in payload.message.splitlines() if line.startswith(issued_at_prefix)), None)
    if not issued_at_line:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Wallet challenge is missing issued time",
        )
    try:
        issued_at = datetime.fromisoformat(issued_at_line.removeprefix(issued_at_prefix).replace("Z", "+00:00"))
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Wallet challenge has invalid issued time",
        ) from exc
    if datetime.now(UTC) - issued_at > CONNECTION_MESSAGE_TTL:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Wallet challenge expired")


@router.post("")
def create_wallet(
    workspace_id: str,
    payload: WalletCreate,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    if not validate_evm_address(payload.address):
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid EVM address")
    return build_wallet_response(workspace_id, payload)


@router.get("")
def list_wallets(
    workspace_id: str,
    _: CurrentUser = Depends(require_workspace_member),
) -> list[dict]:
    return demo_wallets(workspace_id)


@router.get("/{wallet_id}")
def get_wallet(
    workspace_id: str,
    wallet_id: str,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    wallets = demo_wallets(workspace_id)
    return next((wallet for wallet in wallets if wallet["id"] == wallet_id), wallets[0])


@router.patch("/{wallet_id}")
def update_wallet(
    workspace_id: str,
    wallet_id: str,
    payload: WalletUpdate,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    wallet = get_wallet(workspace_id, wallet_id)
    wallet["label"] = payload.label or wallet["label"]
    return wallet


@router.delete("/{wallet_id}", response_model=MessageResponse)
def delete_wallet(
    workspace_id: str,
    wallet_id: str,
    _: CurrentUser = Depends(require_workspace_member),
) -> MessageResponse:
    return MessageResponse(message=f"Deleted wallet {wallet_id} from {workspace_id}")


@router.post("/{wallet_id}/sync")
def sync_wallet(
    workspace_id: str,
    wallet_id: str,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    return {
        "workspace_id": workspace_id,
        "wallet_id": wallet_id,
        "job_id": "wallet_sync_demo",
        "status": "queued",
    }


@router.get("/{wallet_id}/events")
def wallet_events(
    workspace_id: str,
    wallet_id: str,
    _: CurrentUser = Depends(require_workspace_member),
) -> list[dict]:
    return [
        {
            "id": "event_1",
            "wallet_id": wallet_id,
            "workspace_id": workspace_id,
            "tx_hash": "0x" + "a" * 64,
            "event_type": "erc20_transfer_out",
            "token_symbol": "USDC",
            "amount": 185000,
            "usd_value": 185000,
            "risk_level": "high",
        }
    ]


@router.get("/{wallet_id}/risk")
def wallet_risk(
    workspace_id: str,
    wallet_id: str = DEMO_WALLET_ID,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    risk = score_wallet_risk(
        RiskInput(
            largest_token_percent=68,
            large_outgoing_transfer_count_24h=3,
            suspicious_token_count=1,
            failed_transaction_count_24h=1,
            rpc_latency_ms=2240,
            activity_spike_multiplier=2.4,
        )
    )
    return {"workspace_id": workspace_id, "wallet_id": wallet_id, **risk.__dict__}


@connection_router.post("/challenge")
def create_wallet_connection_challenge(
    workspace_id: str,
    payload: WalletConnectionChallengeRequest,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    if not validate_evm_address(payload.address):
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid EVM address")
    issued_at = datetime.now(UTC)
    return {
        "workspace_id": workspace_id,
        "address": payload.address,
        "connector": payload.connector,
        "message": build_wallet_connection_message(workspace_id, payload.address, payload.connector, issued_at),
    }


@connection_router.post("/verify")
def verify_wallet_connection(
    workspace_id: str,
    payload: WalletConnectionVerifyRequest,
    _: CurrentUser = Depends(require_workspace_member),
) -> dict:
    if not validate_evm_address(payload.address):
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid EVM address")
    validate_connection_message(workspace_id, payload)
    try:
        recovered_address = Account.recover_message(encode_defunct(text=payload.message), signature=payload.signature)
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid wallet signature") from exc
    if recovered_address.lower() != payload.address.lower():
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Wallet signature does not match address")

    wallet = build_wallet_response(
        workspace_id,
        WalletCreate(address=payload.address, chain=payload.chain, label=payload.label),
    )
    wallet["connection"] = {
        "verified": True,
        "connector": payload.connector,
        "custody": "read_only",
        "signature_type": "personal_sign",
    }
    return wallet
