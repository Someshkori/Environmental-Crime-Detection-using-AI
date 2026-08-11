from datetime import datetime, time

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.auth.oauth2 import get_current_user
from app.database import models
from app.database.database import get_db


router = APIRouter(
    prefix="/dashboard",
    tags=["dashboard"],
)


@router.get("/")
def get_dashboard(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """
    Return dashboard statistics for the currently logged-in user.
    """

    user_id = current_user.id

    # ========================================================
    # TOTAL ALERTS
    # ========================================================

    total_alerts = (
        db.query(func.count(models.EnvironmentalAlert.id))
        .filter(
            models.EnvironmentalAlert.created_by == user_id
        )
        .scalar()
    ) or 0

    # ========================================================
    # CRITICAL / HIGH ALERTS
    # ========================================================

    critical_alerts = (
        db.query(func.count(models.EnvironmentalAlert.id))
        .filter(
            models.EnvironmentalAlert.created_by == user_id,
            models.EnvironmentalAlert.severity.in_(
                ["High", "Critical"]
            ),
        )
        .scalar()
    ) or 0

    # ========================================================
    # TODAY'S SCANS
    # ========================================================

    today = datetime.now().date()

    start_of_day = datetime.combine(
        today,
        time.min,
    )

    start_of_tomorrow = datetime.combine(
        today,
        time.max,
    )

    todays_scans = (
        db.query(func.count(models.EnvironmentalAlert.id))
        .filter(
            models.EnvironmentalAlert.created_by == user_id,
            models.EnvironmentalAlert.detected_at >= start_of_day,
            models.EnvironmentalAlert.detected_at <= start_of_tomorrow,
        )
        .scalar()
    ) or 0

    # ========================================================
    # FOREST AREA MONITORED
    # ========================================================
    #
    # Your current EnvironmentalAlert model does not contain
    # monitored_area_km2.
    #
    # Therefore we should NOT invent a value.
    #
    # Until the monitoring-area model/field is added:
    #
    forest_area_monitored = 0

    # ========================================================
    # RESPONSE
    # ========================================================

    return {
        "total_alerts": total_alerts,
        "critical_alerts": critical_alerts,
        "todays_scans": todays_scans,
        "forest_area_monitored": forest_area_monitored,
        "user": {
            "id": current_user.id,
            "username": current_user.username,
            "email": current_user.email,
        },
    }