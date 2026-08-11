import cv2
import numpy as np

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
)

from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user

from app.ai.detector import (
    detect_environmental_change,
)

from app.database import (
    crud,
    models,
)

from app.database.database import (
    get_db,
)


router = APIRouter(
    prefix="/monitoring",
    tags=["monitoring"],
)


# ============================================================
# HEALTH CHECK
# ============================================================

@router.get("/health")
def monitoring_health(
    current_user=Depends(
        get_current_user
    ),
):
    return {
        "status": "ok",
        "user": current_user.username,
    }


# ============================================================
# PROCESS IMAGE
# ============================================================

def process_image_file(
    file: UploadFile,
) -> np.ndarray:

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

    # BGR → RGB
    image = cv2.cvtColor(
        image,
        cv2.COLOR_BGR2RGB,
    )

    # Standardize input size
    image = cv2.resize(
        image,
        (512, 512),
        interpolation=cv2.INTER_AREA,
    )

    return image


# ============================================================
# BUILD ALERT RESPONSE
# ============================================================

def _build_alert_response(
    alert: models.EnvironmentalAlert,
):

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

        "detected_at": (
            alert.detected_at
        ),
    }


# ============================================================
# ANALYZE TWO SATELLITE IMAGES
# ============================================================

@router.post("/analyze")
def analyze_monitoring(

    before_image: UploadFile,

    after_image: UploadFile,

    db: Session = Depends(get_db),

    current_user: models.User = Depends(
        get_current_user
    ),
):

    # --------------------------------------------------------
    # 1. Validate and process images
    # --------------------------------------------------------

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


    # --------------------------------------------------------
    # 2. Run AI detection
    # --------------------------------------------------------

    try:

        detection_result = (
            detect_environmental_change(
                before_array,
                after_array,
            )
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
                "Failed to process "
                "uploaded images for "
                "environmental analysis"
            ),
        )


    # --------------------------------------------------------
    # 3. Extract detection information
    # --------------------------------------------------------

    crime_type = detection_result[
        "crime_type"
    ]

    confidence = float(
        detection_result[
            "confidence"
        ]
    )

    change_percentage = float(
        detection_result[
            "change_percentage"
        ]
    )

    changed_pixels = int(
        detection_result[
            "changed_pixels"
        ]
    )

    total_pixels = int(
        detection_result[
            "total_pixels"
        ]
    )


    # --------------------------------------------------------
    # 4. Determine severity
    # --------------------------------------------------------

    severity = (
        "High"
        if change_percentage >= 30.0
        else "Medium"
        if change_percentage >= 10.0
        else "Low"
    )


    # --------------------------------------------------------
    # 5. Determine whether change is significant
    # --------------------------------------------------------

    significant_change = (
        crime_type
        != "No Significant Change"
    )


    # --------------------------------------------------------
    # 6. Create EnvironmentalAlert ONLY
    #    for significant changes
    # --------------------------------------------------------

    alert = None

    if significant_change:

        alert = (
            crud.create_alert_from_detection(
                db=db,

                crime_type=crime_type,

                change_percentage=(
                    change_percentage
                ),

                created_by=current_user.id,
            )
        )


    # --------------------------------------------------------
    # 7. ALWAYS create MonitoringScan
    # --------------------------------------------------------

    scan = (
        crud.create_monitoring_scan(

            db=db,

            user_id=current_user.id,

            crime_type=crime_type,

            confidence=confidence,

            change_percentage=(
                change_percentage
            ),

            changed_pixels=(
                changed_pixels
            ),

            total_pixels=(
                total_pixels
            ),

            before_image_name=(
                before_image.filename
            ),

            after_image_name=(
                after_image.filename
            ),

            severity=severity,

            alert_created=(
                alert is not None
            ),

            alert_id=(
                alert.id
                if alert
                else None
            ),
        )
    )


    # --------------------------------------------------------
    # 8. Build response
    # --------------------------------------------------------

    response = {

        "scan": {
            "id": scan.id,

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

            "alert_created": (
                scan.alert_created
            ),

            "scanned_at": (
                scan.scanned_at
            ),
        },

        "detection_result": (
            detection_result
        ),

        "alert": (
            _build_alert_response(alert)
            if alert
            else None
        ),
    }


    # --------------------------------------------------------
    # 9. Add message
    # --------------------------------------------------------

    if alert is None:

        response["message"] = (
            "Analysis completed. "
            "No significant environmental "
            "change detected. "
            "Scan recorded without "
            "creating an alert."
        )

    else:

        response["message"] = (
            "Analysis completed. "
            "Significant environmental "
            "change detected and alert "
            "created."
        )


    return response