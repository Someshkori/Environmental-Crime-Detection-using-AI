from fastapi import APIRouter, Depends, HTTPException

from sqlalchemy.orm import Session

from app.database.database import get_db
from app.database import schemas
from app.database import crud

router = APIRouter(tags=["Authentication"])


@router.post("/register")
def register(
    user: schemas.UserCreate,
    db: Session = Depends(get_db)
):

    existing = crud.get_user_by_email(db, user.email)

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    new_user = crud.create_user(db, user)

    return {
        "message": "User Registered Successfully",
        "user": {
            "username": new_user.username,
            "email": new_user.email
        }
    }