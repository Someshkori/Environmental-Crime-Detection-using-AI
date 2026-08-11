import importlib.util
import os
import unittest

import numpy as np

comparison_path = os.path.join(
    os.path.dirname(__file__),
    "..",
    "app",
    "satellite",
    "comparison.py",
)
comparison_path = os.path.abspath(comparison_path)
spec = importlib.util.spec_from_file_location("comparison", comparison_path)
comparison = importlib.util.module_from_spec(spec)
spec.loader.exec_module(comparison)
compare_images = comparison.compare_images


class ImageComparisonTests(unittest.TestCase):
    """Unit tests for the satellite image comparison module."""

    def test_compare_identical_images(self):
        before = np.zeros((10, 10, 3), dtype=np.uint8)
        after = before.copy()

        mask, changed_pixels, total_pixels, percentage = compare_images(before, after)

        self.assertEqual(mask.shape, (10, 10))
        self.assertEqual(changed_pixels, 0)
        self.assertEqual(total_pixels, 100)
        self.assertAlmostEqual(percentage, 0.0)
        self.assertTrue(np.array_equal(mask, np.zeros((10, 10), dtype=np.uint8)))

    def test_compare_partially_changed_images(self):
        before = np.zeros((4, 4, 3), dtype=np.uint8)
        after = before.copy()
        after[0, 0] = [50, 50, 50]
        after[1, 1] = [100, 100, 100]

        mask, changed_pixels, total_pixels, percentage = compare_images(before, after)

        self.assertEqual(mask.shape, (4, 4))
        self.assertEqual(changed_pixels, 2)
        self.assertEqual(total_pixels, 16)
        self.assertAlmostEqual(percentage, 12.5)
        self.assertEqual(mask[0, 0], 255)
        self.assertEqual(mask[1, 1], 255)

    def test_different_image_sizes_raise_value_error(self):
        before = np.zeros((4, 4, 3), dtype=np.uint8)
        after = np.zeros((5, 4, 3), dtype=np.uint8)

        with self.assertRaises(ValueError):
            compare_images(before, after)

    def test_percentage_calculation_for_single_changed_pixel(self):
        before = np.zeros((2, 2, 3), dtype=np.uint8)
        after = before.copy()
        after[0, 0] = [40, 40, 40]

        mask, changed_pixels, total_pixels, percentage = compare_images(before, after)

        self.assertEqual(mask.shape, (2, 2))
        self.assertEqual(changed_pixels, 1)
        self.assertEqual(total_pixels, 4)
        self.assertAlmostEqual(percentage, 25.0)
        self.assertEqual(mask[0, 0], 255)

    def test_threshold_behavior_excludes_small_changes(self):
        before = np.zeros((3, 3, 3), dtype=np.uint8)
        after = before.copy()
        after[0, 0] = [20, 20, 20]

        mask, changed_pixels, total_pixels, percentage = compare_images(
            before, after, threshold=30
        )

        self.assertEqual(changed_pixels, 0)
        self.assertEqual(total_pixels, 9)
        self.assertAlmostEqual(percentage, 0.0)
        self.assertEqual(mask[0, 0], 0)


if __name__ == "__main__":
    unittest.main()
