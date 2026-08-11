import cv2
import numpy as np
import rasterio


def load_satellite_image(path: str):
    """
    Load Sentinel-2 image.
    Returns:
        image: numpy array (bands, height, width)
        metadata: raster metadata
    """
    with rasterio.open(path) as src:
        image = src.read()
        metadata = src.meta

    return image, metadata


def normalize_image(image):
    """
    Normalize image to 0-255.
    """
    image = image.astype(np.float32)

    image = cv2.normalize(
        image,
        None,
        0,
        255,
        cv2.NORM_MINMAX,
    )

    return image.astype(np.uint8)


def resize_image(image, width=512, height=512):
    """
    Resize image.
    """

    image = np.transpose(image, (1, 2, 0))

    resized = cv2.resize(image, (width, height))

    return resized