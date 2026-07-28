from fastapi import APIRouter, Depends

from ..auth.dependencies import get_current_user

router = APIRouter(prefix="/reports", tags=["reports"])


@router.get("/")
def get_reports(current_user=Depends(get_current_user)):
    return {"reports": [], "user": current_user.username}
