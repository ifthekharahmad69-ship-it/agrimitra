from app.main import app


def test_app_metadata():
    assert app.title == "AgriMitra AI API"
    assert app.version == "1.0.0"


def test_routes_registered():
    route_paths = [getattr(r, "path", "") for r in app.routes if hasattr(r, "path")]
    assert "/health" in route_paths
    assert "/api/health" in route_paths
