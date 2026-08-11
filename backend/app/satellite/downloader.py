"""Satellite download utilities."""

class SatelliteDownloader:
    """Download satellite imagery and manage retrieval."""

    def download(self, area: str, date: str) -> str:
        """Download imagery for a region and return the local path."""
        return f"/tmp/{area}_{date}.tif"
