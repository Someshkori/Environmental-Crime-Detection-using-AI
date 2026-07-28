from fastapi import APIRouter, Depends

from ..auth.dependencies import get_current_user

router = APIRouter(prefix="/monitoring", tags=["monitoring"])


@router.get("/health")
def monitoring_health(current_user=Depends(get_current_user)):
    return {"status": "ok", "user": current_user.username}
