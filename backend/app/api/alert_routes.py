from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.auth.oauth2 import get_current_user
from app.database import crud, models, schemas
from app.database.database import get_db


router = APIRouter(
    prefix="/alerts",
    tags=["Environmental Alerts"],
)


# ============================================================
# CREATE ALERT
# ============================================================

@router.post(
    "/",
    response_model=schemas.AlertResponse,
)
def create_alert(
    alert: schemas.AlertCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    # Always associate the alert with the logged-in user
    alert.created_by = current_user.id

    return crud.create_alert(
        db,
        alert,
    )


# ============================================================
# GET CURRENT USER'S ALERTS
# ============================================================

@router.get(
    "/",
    response_model=list[schemas.AlertResponse],
)
def get_alerts(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    # IMPORTANT:
    # Do NOT use get_all_alerts()
    #
    # This returns only alerts belonging to
    # the currently logged-in user.

    return crud.get_alerts_by_user(
        db,
        user_id=current_user.id,
    )


# ============================================================
# GET ONE ALERT
# ============================================================

@router.get(
    "/{alert_id}",
    response_model=schemas.AlertResponse,
)
def get_alert(
    alert_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    # Get alert only if it belongs to current user
    alert = crud.get_alert_by_user(
        db,
        alert_id=alert_id,
        user_id=current_user.id,
    )

    if alert is None:
        raise HTTPException(
            status_code=404,
            detail="Alert not found",
        )

    return alert


# ============================================================
# UPDATE ALERT
# ============================================================

@router.put(
    "/{alert_id}",
    response_model=schemas.AlertResponse,
)
def update_alert(
    alert_id: int,
    alert: schemas.AlertUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    # Update only if alert belongs to current user
    updated = crud.update_alert_by_user(
        db,
        alert_id=alert_id,
        user_id=current_user.id,
        alert=alert,
    )

    if updated is None:
        raise HTTPException(
            status_code=404,
            detail="Alert not found",
        )

    return updated


# ============================================================
# DELETE ALERT
# ============================================================

@router.delete(
    "/{alert_id}"
)
def delete_alert(
    alert_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    # Delete only if alert belongs to current user
    deleted = crud.delete_alert_by_user(
        db,
        alert_id=alert_id,
        user_id=current_user.id,
    )

    if deleted is None:
        raise HTTPException(
            status_code=404,
            detail="Alert not found",
        )

    return {
        "message": "Alert deleted successfully"
    }