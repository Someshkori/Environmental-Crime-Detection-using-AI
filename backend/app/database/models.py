from sqlalchemy import (
    Column,
    Integer,
    String,
    Boolean,
    Float,
    DateTime,
    ForeignKey,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database.database import Base


# ============================================================
# USER
# ============================================================

class User(Base):
    __tablename__ = "users"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    username = Column(
        String,
        unique=True,
        index=True,
        nullable=False,
    )

    email = Column(
        String,
        unique=True,
        index=True,
        nullable=False,
    )

    password = Column(
        String,
        nullable=False,
    )

    is_admin = Column(
        Boolean,
        default=False,
    )

    # Relationships
    alerts = relationship(
        "EnvironmentalAlert",
        back_populates="creator",
    )

    monitoring_scans = relationship(
        "MonitoringScan",
        back_populates="user",
    )


# ============================================================
# ENVIRONMENTAL ALERT
# ============================================================

class EnvironmentalAlert(Base):
    __tablename__ = "environmental_alerts"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    title = Column(
        String,
        nullable=False,
    )

    description = Column(
        String,
    )

    crime_type = Column(
        String,
        nullable=False,
    )

    severity = Column(
        String,
        default="Medium",
    )

    status = Column(
        String,
        default="Active",
    )

    latitude = Column(
        Float,
    )

    longitude = Column(
        Float,
    )

    district = Column(
        String,
    )

    state = Column(
        String,
    )

    image_url = Column(
        String,
    )

    detected_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    created_by = Column(
        Integer,
        ForeignKey("users.id"),
    )

    # Relationship to User
    creator = relationship(
        "User",
        back_populates="alerts",
    )

    # Relationship to MonitoringScan
    scan = relationship(
        "MonitoringScan",
        back_populates="alert",
        uselist=False,
    )

    # --------------------------------------------------------
    # Helper properties
    # --------------------------------------------------------

    @property
    def location(self):
        if self.district and self.state:
            return f"{self.district}, {self.state}"

        return (
            self.district
            or self.state
            or "Unknown"
        )

    @property
    def source(self):
        return "Automated analysis"

    @property
    def created_at(self):
        return self.detected_at


# ============================================================
# MONITORING SCAN
# ============================================================

class MonitoringScan(Base):
    __tablename__ = "monitoring_scans"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    # --------------------------------------------------------
    # User who performed the scan
    # --------------------------------------------------------

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True,
    )

    # --------------------------------------------------------
    # Detection information
    # --------------------------------------------------------

    crime_type = Column(
        String,
        nullable=False,
    )

    confidence = Column(
        Float,
        nullable=False,
    )

    change_percentage = Column(
        Float,
        nullable=False,
    )

    changed_pixels = Column(
        Integer,
        nullable=False,
    )

    total_pixels = Column(
        Integer,
        nullable=False,
    )

    # --------------------------------------------------------
    # Images
    # --------------------------------------------------------

    before_image_name = Column(
        String,
    )

    after_image_name = Column(
        String,
    )

    # --------------------------------------------------------
    # Result information
    # --------------------------------------------------------

    severity = Column(
        String,
        default="Low",
    )

    alert_created = Column(
        Boolean,
        default=False,
    )

    alert_id = Column(
        Integer,
        ForeignKey("environmental_alerts.id"),
        nullable=True,
    )

    # --------------------------------------------------------
    # Timestamp
    # --------------------------------------------------------

    scanned_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        index=True,
    )

    # --------------------------------------------------------
    # Relationships
    # --------------------------------------------------------

    user = relationship(
        "User",
        back_populates="monitoring_scans",
    )

    alert = relationship(
        "EnvironmentalAlert",
        back_populates="scan",
    )