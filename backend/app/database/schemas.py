from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr


# ==========================================
# USER SCHEMAS
# ==========================================

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    email: str | None = None
    id: int | None = None


class UserResponse(BaseModel):
    id: int
    username: str
    email: EmailStr
    is_admin: bool = False

    class Config:
        from_attributes = True


# ==========================================
# ALERT SCHEMAS
# ==========================================

class AlertBase(BaseModel):
    title: str
    description: Optional[str] = None
    crime_type: str
    severity: str = "Medium"
    status: str = "Active"
    latitude: float
    longitude: float
    district: str
    state: str
    image_url: Optional[str] = None
    created_by: int


class AlertCreate(AlertBase):
    pass


class AlertUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    crime_type: Optional[str] = None
    severity: Optional[str] = None
    status: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    district: Optional[str] = None
    state: Optional[str] = None
    image_url: Optional[str] = None


class AlertResponse(AlertBase):
    id: int
    detected_at: datetime
    created_at: datetime | None = None
    location: str | None = None
    source: str | None = None

    class Config:
        from_attributes = True