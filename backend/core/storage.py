"""Object-storage configuration (ADR-017).

Media (resumes, portfolios, identity docs, post images) lives on S3-compatible
object storage in prod — AWS S3 or Cloudflare R2, both spoken by the same
``boto3`` S3 API via ``django-storages``. Dev falls back to the local
filesystem so no cloud account is needed to run the app.

Selection is env-gated (``USE_S3``): set it true and supply bucket + credentials
in prod; leave it false in dev. ``build_storages_config`` is pure so the
selection logic is unit-testable without standing up a bucket.

Static files always use the local/WhiteNoise path — only user-uploaded media
goes to object storage.
"""
from __future__ import annotations

from typing import Any

_S3_BACKEND = "storages.backends.s3.S3Boto3Storage"
_FS_BACKEND = "django.core.files.storage.FileSystemStorage"
_STATIC_BACKEND = "django.contrib.staticfiles.storage.StaticFilesStorage"


def build_storages_config(*, use_s3: bool) -> dict[str, dict[str, Any]]:
    """Return Django's ``STORAGES`` dict.

    :param use_s3: route the ``default`` (media) store to S3/R2 when True,
        otherwise the local filesystem. Static files are unaffected.
    """
    default_backend = _S3_BACKEND if use_s3 else _FS_BACKEND
    return {
        "default": {"BACKEND": default_backend},
        "staticfiles": {"BACKEND": _STATIC_BACKEND},
    }
