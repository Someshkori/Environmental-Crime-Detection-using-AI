"""Satellite AI detection logic."""

from pathlib import Path
import importlib.util
from typing import Any, Callable, Dict


def _load_compare_images() -> Callable:
    """Load compare_images from the satellite comparison module."""

    try:
        from app.satellite.comparison import compare_images

        return compare_images

    except (ImportError, ModuleNotFoundError):

        comparison_file = (
            Path(__file__).resolve().parents[1]
            / "satellite"
            / "comparison.py"
        )

        spec = importlib.util.spec_from_file_location(
            "app_satellite_comparison",
            str(comparison_file),
        )

        if spec is None or spec.loader is None:
            raise ImportError(
                "Could not load compare_images from "
                "app.satellite.comparison"
            )

        module = importlib.util.module_from_spec(
            spec
        )

        spec.loader.exec_module(module)

        return module.compare_images


_compare_images = _load_compare_images()


def _classify_change(change_percentage: float) -> str:
    """Classify environmental change."""

    if change_percentage < 2.0:
        return "No Significant Change"

    if change_percentage < 10.0:
        return "Minor Land Change"

    if change_percentage < 30.0:
        return "Possible Deforestation"

    return "Major Environmental Change"


def _calculate_confidence(
    change_percentage: float,
) -> float:
    """
    Temporary confidence calculation.

    NOTE:
    This is not ML confidence yet.
    It will be replaced by the trained model later.
    """

    return min(
        99.0,
        60.0 + change_percentage,
    )


def _calculate_severity(
    change_percentage: float,
) -> str:

    if change_percentage >= 30.0:
        return "High"

    if change_percentage >= 10.0:
        return "Medium"

    return "Low"


def detect_environmental_change(
    before_image: Any,
    after_image: Any,
    threshold: int = 30,
) -> Dict[str, Any]:
    """
    Detect environmental change between two satellite images.
    """

    (
        _,
        changed_pixels,
        total_pixels,
        change_percentage,
    ) = _compare_images(
        before_image,
        after_image,
        threshold=threshold,
    )

    crime_type = _classify_change(
        change_percentage
    )

    confidence = _calculate_confidence(
        change_percentage
    )

    severity = _calculate_severity(
        change_percentage
    )

    return {
        "crime_type": crime_type,

        "confidence": float(
            round(confidence, 2)
        ),

        "change_percentage": float(
            round(change_percentage, 2)
        ),

        "changed_pixels": int(
            changed_pixels
        ),

        "total_pixels": int(
            total_pixels
        ),

        "severity": severity,
    }