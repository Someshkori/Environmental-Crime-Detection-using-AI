from sqlalchemy import Column, Integer, String, Boolean, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    username = Column(String, unique=True, index=True)

    email = Column(String, unique=True, index=True)

    password = Column(String)

    is_admin = Column(Boolean, default=False)


class EnvironmentalAlert(Base):
    __tablename__ = "environmental_alerts"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String, nullable=False)

    description = Column(String)

    crime_type = Column(String, nullable=False)

    severity = Column(String, default="Medium")

    status = Column(String, default="Active")

    latitude = Column(Float)

    longitude = Column(Float)

    district = Column(String)

    state = Column(String)

    image_url = Column(String)

    detected_at = Column(DateTime(timezone=True), server_default=func.now())

    created_by = Column(Integer, ForeignKey("users.id"))

    creator = relationship("User")