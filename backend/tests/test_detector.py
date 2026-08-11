import importlib.util
import os
import unittest

import numpy as np

detector_path = os.path.join(
    os.path.dirname(__file__),
    "..",
    "app",
    "ai",
    "detector.py",
)
detector_path = os.path.abspath(detector_path)
spec = importlib.util.spec_from_file_location("detector", detector_path)
detector = importlib.util.module_from_spec(spec)
spec.loader.exec_module(detector)
detect_environmental_change = detector.detect_environmental_change


class DetectorTests(unittest.TestCase):
    """Unit tests for the rule-based environmental detector."""

    def test_no_significant_change(self):
        before = np.zeros((8, 8, 3), dtype=np.uint8)
        after = before.copy()

        result = detect_environmental_change(before, after)

        self.assertEqual(result["crime_type"], "No Significant Change")
        self.assertEqual(result["changed_pixels"], 0)
        self.assertEqual(result["total_pixels"], 64)
        self.assertAlmostEqual(result["change_percentage"], 0.0)
        self.assertAlmostEqual(result["confidence"], 60.0)

    def test_minor_land_change(self):
        before = np.zeros((10, 10, 3), dtype=np.uint8)
        after = before.copy()
        after[0, 0] = [50, 50, 50]
        after[0, 1] = [50, 50, 50]

        result = detect_environmental_change(before, after)

        self.assertEqual(result["crime_type"], "Minor Land Change")
        self.assertEqual(result["changed_pixels"], 2)
        self.assertEqual(result["total_pixels"], 100)
        self.assertAlmostEqual(result["change_percentage"], 2.0)
        self.assertAlmostEqual(result["confidence"], 62.0)

    def test_possible_deforestation(self):
        before = np.zeros((10, 10, 3), dtype=np.uint8)
        after = before.copy()
        changed_count = 12
        for index in range(changed_count):
            row = index // 10
            col = index % 10
            after[row, col] = [80, 80, 80]

        result = detect_environmental_change(before, after)

        self.assertEqual(result["crime_type"], "Possible Deforestation")
        self.assertEqual(result["changed_pixels"], changed_count)
        self.assertEqual(result["total_pixels"], 100)
        self.assertAlmostEqual(result["change_percentage"], 12.0)
        self.assertAlmostEqual(result["confidence"], 72.0)

    def test_major_environmental_change(self):
        before = np.zeros((10, 10, 3), dtype=np.uint8)
        after = before.copy()
        changed_count = 35
        for index in range(changed_count):
            row = index // 10
            col = index % 10
            after[row, col] = [200, 200, 200]

        result = detect_environmental_change(before, after)

        self.assertEqual(result["crime_type"], "Major Environmental Change")
        self.assertEqual(result["changed_pixels"], changed_count)
        self.assertEqual(result["total_pixels"], 100)
        self.assertAlmostEqual(result["change_percentage"], 35.0)
        self.assertAlmostEqual(result["confidence"], 95.0)

    def test_invalid_image_sizes_raise_value_error(self):
        before = np.zeros((4, 4, 3), dtype=np.uint8)
        after = np.zeros((5, 4, 3), dtype=np.uint8)

        with self.assertRaises(ValueError):
            detect_environmental_change(before, after)


if __name__ == "__main__":
    unittest.main()
