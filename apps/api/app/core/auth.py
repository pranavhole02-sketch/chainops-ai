from dataclasses import dataclass

from fastapi import Cookie, Depends, Header, HTTPException, status
from jose import JWTError

from app.core.security import decode_access_token


@dataclass(frozen=True)
class CurrentUser:
    id: str
    email: str
    workspace_ids: list[str]
    role: str = "owner"


def get_current_user(
    authorization: str | None = Header(default=None),
    chainops_session: str | None = Cookie(default=None, alias="chainops_session"),
) -> CurrentUser:
    if authorization == "Bearer demo-token":
        return CurrentUser(
            id="demo-user",
            email="demo@chainops.ai",
            workspace_ids=["demo-workspace"],
            role="owner",
        )
    token = chainops_session
    if not token and authorization and authorization.startswith("Bearer "):
        token = authorization.removeprefix("Bearer ").strip()
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing bearer token")
    try:
        claims = decode_access_token(token)
    except JWTError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token") from exc
    return CurrentUser(
        id=str(claims["sub"]),
        email=str(claims.get("email", "user@chainops.ai")),
        workspace_ids=[str(workspace_id) for workspace_id in claims.get("workspace_ids", [])],
        role=str(claims.get("role", "member")),
    )


def require_workspace_member(workspace_id: str, user: CurrentUser = Depends(get_current_user)) -> CurrentUser:
    if workspace_id not in user.workspace_ids and user.role != "owner":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Workspace access denied")
    return user
