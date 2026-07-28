from fastapi import APIRouter, Depends

from ..auth.dependencies import get_current_user

router = APIRouter(prefix="/alerts", tags=["alerts"])


@router.get("/")
def get_alerts(current_user=Depends(get_current_user)):
    return {"alerts": [], "user": current_user.username}
