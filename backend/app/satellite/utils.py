"""Shared satellite utilities."""

class SatelliteUtils:
    """Utility helpers for satellite processing."""

    def normalize_path(self, path: str) -> str:
        """Return a normalized satellite image path."""
        return path.replace("\\", "/")
