import unittest
import numpy as np

from app.satellite.preprocessing import normalize_image, resize_image


class SatellitePreprocessingTests(unittest.TestCase):

    def test_normalize_image_scales_to_byte_range(self):
        image = np.array(
            [[[0, 50, 100],
              [150, 200, 250]]],
            dtype=np.uint16
        )

        normalized = normalize_image(image)

        self.assertEqual(normalized.dtype, np.uint8)
        self.assertEqual(normalized.min(), 0)
        self.assertEqual(normalized.max(), 255)
        self.assertEqual(normalized.shape, image.shape)

    def test_resize_image_preserves_channels(self):
        image = np.zeros((3, 8, 16), dtype=np.uint8)

        resized = resize_image(image, width=32, height=16)

        self.assertEqual(resized.shape, (16, 32, 3))
        self.assertEqual(resized.dtype, np.uint8)

        # Ensure image still has 3 channels
        self.assertEqual(resized.shape[2], 3)


if __name__ == "__main__":
    unittest.main()