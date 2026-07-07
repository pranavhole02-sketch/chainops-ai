from dataclasses import dataclass

TRADING_INTENT_TERMS = (
    "should i buy",
    "should i sell",
    "buy now",
    "sell now",
    "hold or sell",
    "price target",
    "trading signal",
)


@dataclass(frozen=True)
class SafetyResult:
    refused: bool
    content: str


def enforce_ai_safety_policy(user_prompt: str, draft_content: str) -> SafetyResult:
    normalized = f"{user_prompt} {draft_content}".lower()
    if any(term in normalized for term in TRADING_INTENT_TERMS):
        return SafetyResult(
            refused=True,
            content=(
                "I cannot provide buy, sell, or hold recommendations. "
                "I can help explain operational risk, observed wallet activity, and incident evidence."
            ),
        )

    content = draft_content
    if "Observed evidence" not in content:
        content = f"Observed evidence: available telemetry and workspace data should be reviewed.\n\n{content}"
    if "AI hypothesis" not in content:
        content = f"{content}\n\nAI hypothesis: this is an inference, not a confirmed root cause."
    return SafetyResult(refused=False, content=content)
