from enum import StrEnum


class Role(StrEnum):
    OWNER = "owner"
    ADMIN = "admin"
    MEMBER = "member"
    VIEWER = "viewer"


ROLE_PERMISSIONS: dict[Role, set[str]] = {
    Role.OWNER: {
        "workspace.delete",
        "workspace.manage",
        "billing.manage",
        "member.manage",
        "wallet.read",
        "wallet.write",
        "incident.read",
        "incident.write",
        "alert.manage",
        "docs.manage",
        "ai.ask",
    },
    Role.ADMIN: {
        "workspace.manage",
        "member.manage",
        "wallet.read",
        "wallet.write",
        "incident.read",
        "incident.write",
        "alert.manage",
        "docs.manage",
        "ai.ask",
    },
    Role.MEMBER: {
        "wallet.read",
        "incident.read",
        "incident.write",
        "ai.ask",
    },
    Role.VIEWER: {
        "wallet.read",
        "incident.read",
    },
}


def has_permission(role: Role, permission: str) -> bool:
    return permission in ROLE_PERMISSIONS[role]
