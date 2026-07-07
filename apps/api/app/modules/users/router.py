from fastapi import APIRouter, Depends
from pydantic import BaseModel

from app.core.auth import CurrentUser, get_current_user

router = APIRouter(prefix="/users", tags=["users"])


class UserPreferences(BaseModel):
    theme: str = "system"
    timezone: str = "UTC"
    alert_digest: bool = True


@router.get("/profile")
def profile(user: CurrentUser = Depends(get_current_user)) -> dict:
    return {"id": user.id, "email": user.email, "role": user.role}


@router.patch("/preferences")
def update_preferences(payload: UserPreferences, user: CurrentUser = Depends(get_current_user)) -> dict:
    return {"user_id": user.id, "preferences": payload.model_dump()}
