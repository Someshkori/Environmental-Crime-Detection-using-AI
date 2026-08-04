from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.auth.hashing import hash_password
from app.database import models, schemas


def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()


def create_user(db: Session, user: schemas.UserCreate):
    hashed_password = hash_password(user.password)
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


def authenticate_user(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()



# ==========================
# ALERT CRUD
# ==========================

def create_alert(db: Session, alert: schemas.AlertCreate):
    db_alert = models.EnvironmentalAlert(**alert.dict())

    db.add(db_alert)
    db.commit()
    db.refresh(db_alert)

    return db_alert


def get_all_alerts(db: Session):
    return db.query(models.EnvironmentalAlert).all()


def get_alert(db: Session, alert_id: int):
    return (
        db.query(models.EnvironmentalAlert)
        .filter(models.EnvironmentalAlert.id == alert_id)
        .first()
    )


def update_alert(db: Session, alert_id: int, alert: schemas.AlertUpdate):
    db_alert = get_alert(db, alert_id)

    if db_alert is None:
        return None

    for key, value in alert.dict(exclude_unset=True).items():
        setattr(db_alert, key, value)

    db.commit()
    db.refresh(db_alert)

    return db_alert


def delete_alert(db: Session, alert_id: int):
    db_alert = get_alert(db, alert_id)

    if db_alert is None:
        return None

    db.delete(db_alert)
    db.commit()

    return db_alert