import re
from dataclasses import dataclass
from typing import Literal

RiskLevel = Literal["low", "medium", "high", "critical"]

EVM_ADDRESS_PATTERN = re.compile(r"^0x[a-fA-F0-9]{40}$")


@dataclass(frozen=True)
class RiskInput:
    largest_token_percent: float = 0
    large_outgoing_transfer_count_24h: int = 0
    suspicious_token_count: int = 0
    failed_transaction_count_24h: int = 0
    rpc_latency_ms: int = 0
    activity_spike_multiplier: float = 1


@dataclass(frozen=True)
class RiskScore:
    score: int
    level: RiskLevel
    reasons: list[str]


def validate_evm_address(address: str) -> bool:
    if not EVM_ADDRESS_PATTERN.fullmatch(address):
        return False
    return len(address.removeprefix("0x")) == 40


def classify_risk_level(score: int) -> RiskLevel:
    if score <= 30:
        return "low"
    if score <= 60:
        return "medium"
    if score <= 80:
        return "high"
    return "critical"


def score_wallet_risk(risk_input: RiskInput) -> RiskScore:
    score = 0
    reasons: list[str] = []

    if risk_input.largest_token_percent >= 50:
        concentration_score = min(25, int((risk_input.largest_token_percent - 45) * 0.7))
        score += concentration_score
        reasons.append(f"{risk_input.largest_token_percent:g} percent of value is concentrated in one token.")

    if risk_input.large_outgoing_transfer_count_24h:
        transfer_score = min(25, risk_input.large_outgoing_transfer_count_24h * 8)
        score += transfer_score
        reasons.append(
            f"{risk_input.large_outgoing_transfer_count_24h} large outgoing transfers happened in the last 24 hours."
        )

    if risk_input.activity_spike_multiplier >= 2:
        score += min(15, int(risk_input.activity_spike_multiplier * 4))
        reasons.append(f"Activity is {risk_input.activity_spike_multiplier:g}x higher than baseline.")

    if risk_input.suspicious_token_count:
        score += min(15, risk_input.suspicious_token_count * 6)
        token_label = "token has" if risk_input.suspicious_token_count == 1 else "tokens have"
        reasons.append(f"{risk_input.suspicious_token_count} newly received {token_label} missing metadata.")

    if risk_input.failed_transaction_count_24h:
        score += min(10, risk_input.failed_transaction_count_24h * 2)
        reasons.append(f"{risk_input.failed_transaction_count_24h} failed transactions occurred in the last 24 hours.")

    if risk_input.rpc_latency_ms > 2000:
        score += 18
        reasons.append("RPC latency is above 2 seconds.")

    bounded_score = max(0, min(100, score))
    if not reasons:
        reasons.append("No material wallet-risk signals were detected.")
    return RiskScore(score=bounded_score, level=classify_risk_level(bounded_score), reasons=reasons)
