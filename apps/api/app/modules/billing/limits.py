from dataclasses import dataclass


@dataclass(frozen=True)
class PlanLimits:
    wallets: int
    monitors: int
    ai_requests: int
    documents: int


@dataclass(frozen=True)
class UsageSnapshot:
    wallets: int = 0
    monitors: int = 0
    ai_requests: int = 0
    documents: int = 0


PLAN_LIMITS: dict[str, PlanLimits] = {
    "free": PlanLimits(wallets=2, monitors=1, ai_requests=10, documents=0),
    "pro": PlanLimits(wallets=10, monitors=5, ai_requests=250, documents=25),
    "startup": PlanLimits(wallets=100, monitors=25, ai_requests=2000, documents=250),
}


def enforce_usage_limits(
    limits: PlanLimits,
    usage: UsageSnapshot,
    field: str,
    increment: int = 1,
) -> None:
    current = getattr(usage, field)
    max_allowed = getattr(limits, field)
    if current + increment > max_allowed:
        raise ValueError(f"{field.removesuffix('s')} limit reached for this plan")
