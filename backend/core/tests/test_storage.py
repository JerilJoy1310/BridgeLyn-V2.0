"""Storage backend selection (ADR-017)."""
from __future__ import annotations

from core.storage import build_storages_config


def test_filesystem_backend_when_s3_disabled():
    cfg = build_storages_config(use_s3=False)
    assert cfg["default"]["BACKEND"] == "django.core.files.storage.FileSystemStorage"
    assert cfg["staticfiles"]["BACKEND"] == (
        "django.contrib.staticfiles.storage.StaticFilesStorage"
    )


def test_s3_backend_when_enabled():
    cfg = build_storages_config(use_s3=True)
    assert cfg["default"]["BACKEND"] == "storages.backends.s3.S3Boto3Storage"
    # Static files stay local regardless of the media backend.
    assert cfg["staticfiles"]["BACKEND"] == (
        "django.contrib.staticfiles.storage.StaticFilesStorage"
    )


def test_settings_default_is_filesystem(settings):
    # Test/dev settings keep USE_S3 off → media on local filesystem.
    assert settings.STORAGES["default"]["BACKEND"] == (
        "django.core.files.storage.FileSystemStorage"
    )
