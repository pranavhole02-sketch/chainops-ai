from datetime import UTC, datetime


def audit_event(workspace_id: str, actor_user_id: str, action: str, entity_type: str, entity_id: str) -> dict:
    return {
        "workspace_id": workspace_id,
        "actor_user_id": actor_user_id,
        "action": action,
        "entity_type": entity_type,
        "entity_id": entity_id,
        "created_at": datetime.now(UTC).isoformat(),
    }
