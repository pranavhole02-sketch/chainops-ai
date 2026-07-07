from enum import StrEnum


class IncidentStatus(StrEnum):
    OPEN = "open"
    INVESTIGATING = "investigating"
    MITIGATED = "mitigated"
    RESOLVED = "resolved"
    POSTMORTEM_DONE = "postmortem_done"
    IGNORED = "ignored"
    DUPLICATE = "duplicate"


TRANSITIONS: dict[IncidentStatus, dict[str, IncidentStatus]] = {
    IncidentStatus.OPEN: {
        "investigate": IncidentStatus.INVESTIGATING,
        "ignore": IncidentStatus.IGNORED,
        "duplicate": IncidentStatus.DUPLICATE,
        "resolve": IncidentStatus.RESOLVED,
    },
    IncidentStatus.INVESTIGATING: {
        "mitigate": IncidentStatus.MITIGATED,
        "resolve": IncidentStatus.RESOLVED,
        "ignore": IncidentStatus.IGNORED,
    },
    IncidentStatus.MITIGATED: {"resolve": IncidentStatus.RESOLVED},
    IncidentStatus.RESOLVED: {"postmortem": IncidentStatus.POSTMORTEM_DONE},
    IncidentStatus.POSTMORTEM_DONE: {},
    IncidentStatus.IGNORED: {},
    IncidentStatus.DUPLICATE: {},
}


def transition_incident(current: IncidentStatus, action: str) -> IncidentStatus:
    next_status = TRANSITIONS[current].get(action)
    if not next_status:
        raise ValueError(f"Invalid incident transition from {current} using action {action}")
    return next_status
