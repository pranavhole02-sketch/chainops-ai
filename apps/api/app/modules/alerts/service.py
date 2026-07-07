from dataclasses import dataclass
from typing import Literal

Operator = Literal["gt", "gte", "lt", "lte", "eq", "consecutive_failures"]


@dataclass(frozen=True)
class AlertCondition:
    metric_name: str
    operator: Operator
    threshold: float | int


def evaluate_alert_condition(condition: AlertCondition, samples: list[float | int]) -> bool:
    if not samples:
        return False
    latest = samples[-1]
    match condition.operator:
        case "gt":
            return latest > condition.threshold
        case "gte":
            return latest >= condition.threshold
        case "lt":
            return latest < condition.threshold
        case "lte":
            return latest <= condition.threshold
        case "eq":
            return latest == condition.threshold
        case "consecutive_failures":
            required = int(condition.threshold)
            return len(samples) >= required and all(int(sample) >= 500 for sample in samples[-required:])
