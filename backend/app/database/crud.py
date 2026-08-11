from sqlalchemy import or_
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.auth.hashing import hash_password
from app.database import models, schemas


# ============================================================
# USER CRUD
# ============================================================

def get_user_by_email(
    db: Session,
    email: str,
):
    return (
        db.query(models.User)
        .filter(
            models.User.email == email
        )
        .first()
    )


def create_user(
    db: Session,
    user: schemas.UserCreate,
):
    hashed_password = hash_password(
        user.password
    )

    db_user = models.User(
        username=user.username,
        email=str(user.email),
        password=hashed_password,
    )

    db.add(db_user)

    try:
        db.commit()
        db.refresh(db_user)

        return db_user

    except IntegrityError:
        db.rollback()
        raise


def authenticate_user(
    db: Session,
    username_or_email: str,
):
    return (
        db.query(models.User)
        .filter(
            or_(
                models.User.email
                == username_or_email,

                models.User.username
                == username_or_email,
            )
        )
        .first()
    )


# ============================================================
# ALERT CRUD
# ============================================================

def create_alert(
    db: Session,
    alert: schemas.AlertCreate,
):
    db_alert = models.EnvironmentalAlert(
        **alert.dict()
    )

    db.add(db_alert)
    db.commit()
    db.refresh(db_alert)

    return db_alert


# ============================================================
# CREATE ALERT FROM AI DETECTION
# ============================================================

def create_alert_from_detection(
    db: Session,
    crime_type: str,
    change_percentage: float,
    created_by: int,
):
    # --------------------------------------------------------
    # Determine severity
    # --------------------------------------------------------

    severity = (
        "High"
        if change_percentage >= 30.0
        else "Medium"
        if change_percentage >= 10.0
        else "Low"
    )

    db_alert = models.EnvironmentalAlert(
        title=(
            f"Automated detection: "
            f"{crime_type}"
        ),

        description=(
            f"AI detected {crime_type} "
            f"with a "
            f"{change_percentage:.2f}% "
            f"change in the monitored area."
        ),

        crime_type=crime_type,

        severity=severity,

        status="Active",

        latitude=0.0,

        longitude=0.0,

        district="Unknown",

        state="Unknown",

        image_url=None,

        created_by=created_by,
    )

    db.add(db_alert)

    db.commit()

    db.refresh(db_alert)

    return db_alert


# ============================================================
# ALERTS - ALL
# ============================================================

def get_all_alerts(
    db: Session,
):
    return (
        db.query(
            models.EnvironmentalAlert
        )
        .order_by(
            models.EnvironmentalAlert.detected_at.desc()
        )
        .all()
    )


# ============================================================
# ALERTS - CURRENT USER
# ============================================================

def get_alerts_by_user(
    db: Session,
    user_id: int,
):
    return (
        db.query(
            models.EnvironmentalAlert
        )
        .filter(
            models.EnvironmentalAlert.created_by
            == user_id
        )
        .order_by(
            models.EnvironmentalAlert.detected_at.desc()
        )
        .all()
    )


# ============================================================
# ALERT - SINGLE
# ============================================================

def get_alert(
    db: Session,
    alert_id: int,
):
    return (
        db.query(
            models.EnvironmentalAlert
        )
        .filter(
            models.EnvironmentalAlert.id
            == alert_id
        )
        .first()
    )


# ============================================================
# ALERT - SINGLE FOR USER
# ============================================================

def get_alert_by_user(
    db: Session,
    alert_id: int,
    user_id: int,
):
    return (
        db.query(
            models.EnvironmentalAlert
        )
        .filter(
            models.EnvironmentalAlert.id
            == alert_id,

            models.EnvironmentalAlert.created_by
            == user_id,
        )
        .first()
    )


# ============================================================
# UPDATE ALERT
# ============================================================

def update_alert(
    db: Session,
    alert_id: int,
    alert: schemas.AlertUpdate,
):
    db_alert = get_alert(
        db,
        alert_id,
    )

    if db_alert is None:
        return None

    for key, value in alert.dict(
        exclude_unset=True
    ).items():

        setattr(
            db_alert,
            key,
            value,
        )

    db.commit()
    db.refresh(db_alert)

    return db_alert


# ============================================================
# UPDATE ALERT FOR USER
# ============================================================

def update_alert_by_user(
    db: Session,
    alert_id: int,
    user_id: int,
    alert: schemas.AlertUpdate,
):
    db_alert = get_alert_by_user(
        db,
        alert_id,
        user_id,
    )

    if db_alert is None:
        return None

    for key, value in alert.dict(
        exclude_unset=True
    ).items():

        setattr(
            db_alert,
            key,
            value,
        )

    db.commit()
    db.refresh(db_alert)

    return db_alert


# ============================================================
# DELETE ALERT
# ============================================================

def delete_alert(
    db: Session,
    alert_id: int,
):
    db_alert = get_alert(
        db,
        alert_id,
    )

    if db_alert is None:
        return None

    db.delete(db_alert)

    db.commit()

    return db_alert


# ============================================================
# DELETE ALERT FOR USER
# ============================================================

def delete_alert_by_user(
    db: Session,
    alert_id: int,
    user_id: int,
):
    db_alert = get_alert_by_user(
        db,
        alert_id,
        user_id,
    )

    if db_alert is None:
        return None

    db.delete(db_alert)

    db.commit()

    return db_alert


# ============================================================
# MONITORING SCAN CRUD
# ============================================================

def create_monitoring_scan(
    db: Session,
    user_id: int,
    crime_type: str,
    confidence: float,
    change_percentage: float,
    changed_pixels: int,
    total_pixels: int,
    before_image_name: str | None = None,
    after_image_name: str | None = None,
    severity: str = "Low",
    alert_created: bool = False,
    alert_id: int | None = None,
):
    scan = models.MonitoringScan(
        user_id=user_id,

        crime_type=crime_type,

        confidence=confidence,

        change_percentage=change_percentage,

        changed_pixels=changed_pixels,

        total_pixels=total_pixels,

        before_image_name=before_image_name,

        after_image_name=after_image_name,

        severity=severity,

        alert_created=alert_created,

        alert_id=alert_id,
    )

    db.add(scan)

    db.commit()

    db.refresh(scan)

    return scan


# ============================================================
# GET SCANS FOR CURRENT USER
# ============================================================

def get_monitoring_scans_by_user(
    db: Session,
    user_id: int,
):
    return (
        db.query(
            models.MonitoringScan
        )
        .filter(
            models.MonitoringScan.user_id
            == user_id
        )
        .order_by(
            models.MonitoringScan.scanned_at.desc()
        )
        .all()
    )


# ============================================================
# GET SINGLE SCAN
# ============================================================

def get_monitoring_scan(
    db: Session,
    scan_id: int,
):
    return (
        db.query(
            models.MonitoringScan
        )
        .filter(
            models.MonitoringScan.id
            == scan_id
        )
        .first()
    )


# ============================================================
# GET SCANS TODAY
# ============================================================

def get_today_scan_count(
    db: Session,
    user_id: int,
):
    from datetime import datetime, timezone

    start_of_day = datetime.now(
        timezone.utc
    ).replace(
        hour=0,
        minute=0,
        second=0,
        microsecond=0,
    )

    return (
        db.query(
            models.MonitoringScan
        )
        .filter(
            models.MonitoringScan.user_id
            == user_id,

            models.MonitoringScan.scanned_at
            >= start_of_day,
        )
        .count()
    )