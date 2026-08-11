"""Satellite image comparison utilities."""

from typing import Tuple

import cv2
import numpy as np


def _validate_image_shapes(before: np.ndarray, after: np.ndarray) -> None:
    """Validate that the before and after images have matching shapes."""
    if before.shape != after.shape:
        raise ValueError("Input images must have the same shape")


def _to_grayscale(image: np.ndarray) -> np.ndarray:
    """Convert an RGB image to grayscale using OpenCV."""
    return cv2.cvtColor(image, cv2.COLOR_RGB2GRAY)


def compare_images(
    before: np.ndarray,
    after: np.ndarray,
    threshold: int = 30,
) -> Tuple[np.ndarray, int, int, float]:
    """Compare two RGB images and return a binary change mask and statistics.

    Args:
        before: RGB image array before the change.
        after: RGB image array after the change.
        threshold: Pixel intensity difference threshold for change detection.

    Returns:
        A tuple containing the binary change mask, number of changed pixels,
        total number of pixels, and percentage of changed pixels.
    """
    _validate_image_shapes(before, after)

    before_gray = _to_grayscale(before)
    after_gray = _to_grayscale(after)
    difference = cv2.absdiff(before_gray, after_gray)

    _, change_mask = cv2.threshold(difference, threshold, 255, cv2.THRESH_BINARY)
    changed_pixels = int(np.count_nonzero(change_mask))
    total_pixels = int(change_mask.size)
    change_percentage = (changed_pixels / total_pixels) * 100.0 if total_pixels else 0.0

    return change_mask, changed_pixels, total_pixels, change_percentage
