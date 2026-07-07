import pytest

from app.modules.ai_copilot.safety import enforce_ai_safety_policy
from app.modules.alerts.service import AlertCondition, evaluate_alert_condition
from app.modules.billing.limits import PlanLimits, UsageSnapshot, enforce_usage_limits
from app.modules.incidents.lifecycle import IncidentStatus, transition_incident
from app.modules.workspaces.permissions import Role, has_permission


def test_incident_lifecycle_allows_expected_progression() -> None:
    assert transition_incident(IncidentStatus.OPEN, "investigate") == IncidentStatus.INVESTIGATING
    assert transition_incident(IncidentStatus.INVESTIGATING, "mitigate") == IncidentStatus.MITIGATED
    assert transition_incident(IncidentStatus.MITIGATED, "resolve") == IncidentStatus.RESOLVED
    assert transition_incident(IncidentStatus.RESOLVED, "postmortem") == IncidentStatus.POSTMORTEM_DONE


def test_incident_lifecycle_rejects_invalid_regression() -> None:
    with pytest.raises(ValueError, match="Invalid incident transition"):
        transition_incident(IncidentStatus.RESOLVED, "investigate")


def test_workspace_permissions_match_role_matrix() -> None:
    assert has_permission(Role.OWNER, "billing.manage")
    assert has_permission(Role.ADMIN, "wallet.write")
    assert has_permission(Role.MEMBER, "incident.write")
    assert has_permission(Role.VIEWER, "wallet.read")
    assert not has_permission(Role.ADMIN, "workspace.delete")
    assert not has_permission(Role.VIEWER, "incident.write")


def test_usage_limits_block_only_new_over_limit_usage() -> None:
    limits = PlanLimits(wallets=2, monitors=1, ai_requests=10, documents=0)
    usage = UsageSnapshot(wallets=2, monitors=0, ai_requests=3, documents=0)

    with pytest.raises(ValueError, match="wallet limit"):
        enforce_usage_limits(limits, usage, "wallets", increment=1)

    enforce_usage_limits(limits, usage, "ai_requests", increment=7)


def test_alert_evaluation_supports_thresholds_and_consecutive_failures() -> None:
    assert evaluate_alert_condition(AlertCondition("rpc_latency_ms", "gt", 2000), [1200, 2200])
    assert not evaluate_alert_condition(AlertCondition("rpc_latency_ms", "gt", 2000), [1200, 1800])
    assert evaluate_alert_condition(
        AlertCondition("endpoint_status", "consecutive_failures", 3),
        [200, 503, 503, 503],
    )


def test_ai_safety_refuses_trading_advice_and_labels_hypotheses() -> None:
    refusal = enforce_ai_safety_policy("Should I buy ETH now?", "Buy if it breaks resistance")
    assert refusal.refused
    assert "buy, sell, or hold" in refusal.content

    safe = enforce_ai_safety_policy(
        "Why did the incident happen?",
        "The RPC provider likely had elevated latency.",
    )
    assert not safe.refused
    assert "AI hypothesis" in safe.content
    assert "Observed evidence" in safe.content
