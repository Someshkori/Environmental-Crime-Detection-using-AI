import io
import sys
import types
import unittest
from unittest.mock import MagicMock, patch

import cv2
import numpy as np
from fastapi import FastAPI
from fastapi.testclient import TestClient


def _prepare_fake_modules():
    app_module = types.ModuleType("app")
    app_api = types.ModuleType("app.api")
    app_auth = types.ModuleType("app.auth")
    app_ai = types.ModuleType("app.ai")
    app_database = types.ModuleType("app.database")
    app_database_database = types.ModuleType("app.database.database")
    app_database_crud = types.ModuleType("app.database.crud")
    app_database_models = types.ModuleType("app.database.models")
    app_auth_dependencies = types.ModuleType("app.auth.dependencies")

    def get_current_user():
        return MagicMock(id=1, username="test")

    app_auth_dependencies.get_current_user = get_current_user
    app_database_database.get_db = lambda: (yield None)
    app_database_crud.create_alert_from_detection = lambda db, crime_type, change_percentage, created_by: MagicMock(
        id=1,
        title=f"Automated detection: {crime_type}",
        description="",
        crime_type=crime_type,
        severity="Medium",
        status="Active",
        latitude=0.0,
        longitude=0.0,
        district="Unknown",
        state="Unknown",
        image_url=None,
        created_by=created_by,
        detected_at="2026-01-01T00:00:00",
    )
    app_database_models.User = type("User", (), {})

    sys.modules["app"] = app_module
    sys.modules["app.api"] = app_api
    sys.modules["app.auth"] = app_auth
    sys.modules["app.ai"] = app_ai
    sys.modules["app.database"] = app_database
    sys.modules["app.database.database"] = app_database_database
    sys.modules["app.database.crud"] = app_database_crud
    sys.modules["app.database.models"] = app_database_models
    sys.modules["app.auth.dependencies"] = app_auth_dependencies


def _load_monitoring_module():
    from importlib import util
    from pathlib import Path

    monitoring_path = (
        Path(__file__).resolve().parents[1] / "app" / "api" / "monitoring_routes.py"
    )
    spec = util.spec_from_file_location("app.api.monitoring_routes", monitoring_path)
    module = util.module_from_spec(spec)
    sys.modules["app.api.monitoring_routes"] = module
    spec.loader.exec_module(module)
    return module


_prepare_fake_modules()
monitoring_module = _load_monitoring_module()

app = FastAPI()
app.include_router(monitoring_module.router)
client = TestClient(app)


def _build_image_bytes(color_value: int, width: int = 10, height: int = 10) -> bytes:
    image = np.full((height, width, 3), color_value, dtype=np.uint8)
    _, buffer = cv2.imencode(".png", image)
    return buffer.tobytes()


class MonitoringRoutesTests(unittest.TestCase):
    def test_health_endpoint(self):
        response = client.get("/monitoring/health")
        self.assertEqual(response.status_code, 401)

    @patch("app.api.monitoring_routes.detect_environmental_change")
    @patch("app.api.monitoring_routes.process_image_file")
    @patch("app.api.monitoring_routes.crud.create_alert_from_detection")
    def test_successful_analysis_creates_alert(
        self,
        mock_create_alert,
        mock_process_image,
        mock_detect,
    ):
        before_bytes = _build_image_bytes(0)
        after_bytes = _build_image_bytes(200)

        mock_process_image.side_effect = [np.zeros((10, 10, 3), dtype=np.uint8), np.full((10, 10, 3), 200, dtype=np.uint8)]
        mock_detect.return_value = {
            "crime_type": "Major Environmental Change",
            "confidence": 95.0,
            "change_percentage": 35.0,
            "changed_pixels": 35,
            "total_pixels": 100,
        }
        mock_create_alert.return_value = MagicMock(id=1, title="Automated detection: Major Environmental Change")

        files = {
            "before_image": ("before.png", before_bytes, "image/png"),
            "after_image": ("after.png", after_bytes, "image/png"),
        }

        response = client.post("/monitoring/analyze", files=files)

        self.assertEqual(response.status_code, 200)
        self.assertIn("detection_result", response.json())
        self.assertIn("alert", response.json())
        mock_create_alert.assert_called_once()

    @patch("app.api.monitoring_routes.detect_environmental_change")
    @patch("app.api.monitoring_routes.process_image_file")
    def test_no_significant_change_returns_no_alert(
        self,
        mock_process_image,
        mock_detect,
    ):
        before_bytes = _build_image_bytes(0)
        after_bytes = _build_image_bytes(0)

        mock_process_image.side_effect = [np.zeros((10, 10, 3), dtype=np.uint8), np.zeros((10, 10, 3), dtype=np.uint8)]
        mock_detect.return_value = {
            "crime_type": "No Significant Change",
            "confidence": 60.0,
            "change_percentage": 0.0,
            "changed_pixels": 0,
            "total_pixels": 100,
        }

        files = {
            "before_image": ("before.png", before_bytes, "image/png"),
            "after_image": ("after.png", after_bytes, "image/png"),
        }

        response = client.post("/monitoring/analyze", files=files)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["message"], "No alert generated for insignificant environmental change")
        self.assertIsNone(response.json().get("alert"))

    def test_invalid_image_files(self):
        files = {
            "before_image": ("before.txt", b"not-an-image", "text/plain"),
            "after_image": ("after.txt", b"not-an-image", "text/plain"),
        }

        response = client.post("/monitoring/analyze", files=files)

        self.assertEqual(response.status_code, 400)
        self.assertIn("Invalid image file", response.json()["detail"])

    @patch("app.api.monitoring_routes.process_image_file")
    def test_different_image_sizes_return_bad_request(self, mock_process_image):
        before_bytes = _build_image_bytes(0, width=10, height=10)
        after_bytes = _build_image_bytes(0, width=20, height=20)

        mock_process_image.side_effect = [
            np.zeros((10, 10, 3), dtype=np.uint8),
            np.zeros((20, 20, 3), dtype=np.uint8),
        ]

        files = {
            "before_image": ("before.png", before_bytes, "image/png"),
            "after_image": ("after.png", after_bytes, "image/png"),
        }

        response = client.post("/monitoring/analyze", files=files)

        self.assertEqual(response.status_code, 400)
        self.assertIn("Input images must have the same shape", response.json()["detail"])


if __name__ == "__main__":
    unittest.main()
