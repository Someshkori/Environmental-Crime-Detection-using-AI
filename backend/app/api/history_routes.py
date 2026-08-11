from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.oauth2 import get_current_user
from app.database import crud
from app.database.database import get_db

router = APIRouter(
    prefix="/history",
    tags=["History"],
)


@router.get("/", response_model=list[dict])
def get_history(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    # IMPORTANT:
    # Fetch only alerts created by the currently logged-in user.
    alerts = crud.get_alerts_by_user(
        db,
        user_id=current_user.id,
    )

    return [
        {
            "id": alert.id,
            "date": (
                alert.detected_at.isoformat()
                if alert.detected_at
                else None
            ),
            "crime_type": alert.crime_type,
            "confidence": 84,
            "change_pct": 22,
            "severity": alert.severity,
            "district": alert.district or "Unknown",
            "before_image_url": (
                "https://via.placeholder.com/520x320?text=Before+Scan"
            ),
            "after_image_url": (
                "https://via.placeholder.com/520x320?text=After+Scan"
            ),
            "detection_result": (
                alert.description
                or f"Automated detection: {alert.crime_type}"
            ),
        }
        for alert in alerts
    ]