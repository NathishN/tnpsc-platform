"""
Sprint 8 Tests: PWA Assets, Offline Readiness, Production Docker & Nginx Hardening
"""
import json
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent.parent


def test_pwa_manifest_and_service_worker_valid():
    manifest_path = ROOT_DIR / "frontend" / "public" / "manifest.json"
    sw_path = ROOT_DIR / "frontend" / "public" / "sw.js"
    assert manifest_path.exists()
    assert sw_path.exists()

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    for key in ("short_name", "name", "start_url", "display", "icons"):
        assert key in manifest
    assert manifest["display"] == "standalone"

    sw_text = sw_path.read_text(encoding="utf-8")
    # Never cache auth or admin endpoints in service worker
    assert "/api/v1/auth" in sw_text
    assert "/api/v1/admin" in sw_text
    assert "caches.match('/index.html')" in sw_text


def test_production_docker_and_nginx_hardening():
    backend_dockerfile = (ROOT_DIR / "backend" / "Dockerfile").read_text(encoding="utf-8")
    assert "AS builder" in backend_dockerfile
    assert "USER appuser" in backend_dockerfile
    assert "alembic upgrade head" in backend_dockerfile
    assert "HEALTHCHECK" in backend_dockerfile

    nginx_conf = (ROOT_DIR / "frontend" / "nginx.conf").read_text(encoding="utf-8")
    assert "gzip on;" in nginx_conf
    assert "location = /sw.js" in nginx_conf
    assert "no-cache" in nginx_conf
    assert "X-Content-Type-Options" in nginx_conf
    assert "proxy_pass http://backend:8000/api/;" in nginx_conf

    compose_text = (ROOT_DIR / "docker-compose.yml").read_text(encoding="utf-8")
    assert "POSTGRES_PASSWORD must be set" in compose_text
    assert "SECRET_KEY must be set" in compose_text
    assert "ENABLE_DEMO_LOGIN: \"false\"" in compose_text
    assert "healthcheck:" in compose_text


def test_operational_probes_and_security_headers(client):
    for path in ("/api/v1/live", "/api/v1/ready", "/api/v1/health"):
        res = client.get(path)
        assert res.status_code == 200
        assert res.headers.get("X-Content-Type-Options") == "nosniff"
        assert res.headers.get("X-Frame-Options") == "DENY"
