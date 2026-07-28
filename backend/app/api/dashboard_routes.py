from fastapi import APIRouter, Depends

from ..auth.dependencies import get_current_user

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/")
def get_dashboard(current_user=Depends(get_current_user)):
    return {"message": "Dashboard ready", "user": current_user.username}
