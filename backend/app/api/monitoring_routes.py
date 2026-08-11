import cv2
import numpy as np

from fastapi import APIRouter, Depends, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.auth.oauth2 import get_current_user
from app.ai.detector import detect_environmental_change
from app.database import crud, models
from app.database.database import get_db


# ============================================================
# ROUTER
# ============================================================

router = APIRouter(
    prefix="/monitoring",
    tags=["Monitoring"],
)


# ============================================================
# HEALTH CHECK
# ============================================================

@router.get("/health")
def monitoring_health(
    current_user: models.User = Depends(get_current_user),
):
    return {
        "status": "ok",
        "user": current_user.username,
    }


# ============================================================
# IMAGE PROCESSING
# ============================================================

def process_image_file(
    file: UploadFile,
) -> np.ndarray:
    """
    Read and preprocess an uploaded satellite image.
    """

    try:
        content = file.file.read()

        image_buffer = np.frombuffer(
            content,
            dtype=np.uint8,
        )

        image = cv2.imdecode(
            image_buffer,
            cv2.IMREAD_COLOR,
        )

    except Exception as exc:
        raise ValueError(
            "Invalid image file"
        ) from exc

    if image is None:
        raise ValueError(
            "Invalid image file"
        )

    # --------------------------------------------------------
    # OpenCV BGR -> RGB
    # --------------------------------------------------------

    image = cv2.cvtColor(
        image,
        cv2.COLOR_BGR2RGB,
    )

    # --------------------------------------------------------
    # Resize for detector
    # --------------------------------------------------------

    image = cv2.resize(
        image,
        (512, 512),
        interpolation=cv2.INTER_AREA,
    )

    return image


# ============================================================
# ALERT RESPONSE BUILDER
# ============================================================

def _build_alert_response(
    alert: models.EnvironmentalAlert,
) -> dict:

    return {
        "id": alert.id,
        "title": alert.title,
        "description": alert.description,
        "crime_type": alert.crime_type,
        "severity": alert.severity,
        "status": alert.status,
        "latitude": alert.latitude,
        "longitude": alert.longitude,
        "district": alert.district,
        "state": alert.state,
        "image_url": alert.image_url,
        "created_by": alert.created_by,
        "detected_at": alert.detected_at,
    }


# ============================================================
# MONITORING ANALYSIS
# ============================================================

@router.post("/analyze")
def analyze_monitoring(
    before_image: UploadFile,
    after_image: UploadFile,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """
    Analyze two satellite images.

    Every analysis is stored as a MonitoringScan.

    Only significant environmental changes create
    an EnvironmentalAlert.
    """

    # ========================================================
    # 1. PROCESS BEFORE IMAGE
    # ========================================================

    try:

        before_array = process_image_file(
            before_image
        )

        after_array = process_image_file(
            after_image
        )

    except ValueError as exc:

        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )


    # ========================================================
    # 2. RUN AI DETECTION
    # ========================================================

    try:

        detection_result = detect_environmental_change(
            before_array,
            after_array,
        )

    except ValueError as exc:

        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )

    except Exception as exc:

        print(
            "Detection error:",
            exc,
        )

        raise HTTPException(
            status_code=500,
            detail=(
                "Failed to process uploaded "
                "images for environmental analysis"
            ),
        )


    # ========================================================
    # 3. EXTRACT DETECTION DATA
    # ========================================================

    crime_type = detection_result.get(
        "crime_type",
        "Unknown",
    )

    confidence = detection_result.get(
        "confidence",
        0.0,
    )

    change_percentage = detection_result.get(
        "change_percentage",
        0.0,
    )

    changed_pixels = detection_result.get(
        "changed_pixels",
        0,
    )

    total_pixels = detection_result.get(
        "total_pixels",
        0,
    )


    # ========================================================
    # 4. DETERMINE SEVERITY
    # ========================================================

    if change_percentage >= 30:

        severity = "High"

    elif change_percentage >= 10:

        severity = "Medium"

    elif change_percentage >= 2:

        severity = "Low"

    else:

        severity = "Normal"


    # ========================================================
    # 5. CREATE MONITORING SCAN
    #
    # EVERY analysis is stored.
    # ========================================================

    try:

        scan = crud.create_monitoring_scan(
            db=db,
            user_id=current_user.id,
            crime_type=crime_type,
            confidence=confidence,
            change_percentage=change_percentage,
            changed_pixels=changed_pixels,
            total_pixels=total_pixels,
            severity=severity,
        )

    except Exception as exc:

        db.rollback()

        print(
            "Monitoring scan database error:",
            exc,
        )

        raise HTTPException(
            status_code=500,
            detail=(
                "Failed to save monitoring scan"
            ),
        )


    # ========================================================
    # 6. CREATE ALERT ONLY FOR SIGNIFICANT CHANGE
    # ========================================================

    alert_data = None

    if crime_type != "No Significant Change":

        try:

            alert = crud.create_alert_from_detection(
                db=db,
                crime_type=crime_type,
                change_percentage=change_percentage,
                created_by=current_user.id,
            )

            # ------------------------------------------------
            # Link alert to monitoring scan
            # ------------------------------------------------

            scan.alert_created = True

            scan.alert_id = alert.id

            db.commit()

            db.refresh(scan)

            alert_data = _build_alert_response(
                alert
            )

        except Exception as exc:

            db.rollback()

            print(
                "Alert creation error:",
                exc,
            )

            raise HTTPException(
                status_code=500,
                detail=(
                    "Monitoring scan was saved, "
                    "but alert creation failed"
                ),
            )


    # ========================================================
    # 7. RESPONSE
    # ========================================================

    response = {

        "scan": {

            "id": scan.id,

            "user_id": scan.user_id,

            "crime_type": scan.crime_type,

            "confidence": scan.confidence,

            "change_percentage": (
                scan.change_percentage
            ),

            "changed_pixels": (
                scan.changed_pixels
            ),

            "total_pixels": (
                scan.total_pixels
            ),

            "severity": scan.severity,

            # IMPORTANT:
            # MonitoringScan has scanned_at,
            # NOT detected_at.
            "detected_at": scan.scanned_at,

            "scanned_at": scan.scanned_at,

            "alert_created": (
                scan.alert_created
            ),

            "alert_id": scan.alert_id,
        },

        "detection_result": (
            detection_result
        ),

        "alert": alert_data,
    }


    # ========================================================
    # 8. MESSAGE
    # ========================================================

    if alert_data is None:

        response["message"] = (
            "Analysis completed. "
            "No significant environmental "
            "change detected. "
            "No alert generated."
        )

    else:

        response["message"] = (
            "Analysis completed. "
            "Significant environmental "
            "change detected and alert created."
        )


    # ========================================================
    # 9. RETURN
    # ========================================================

    return response