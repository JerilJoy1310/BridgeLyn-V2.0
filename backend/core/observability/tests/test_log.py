"""Logging config builder produces valid dictConfig for both modes."""
from __future__ import annotations

import logging
from logging.config import dictConfig

from core.observability.log import build_logging_config


def test_console_config_uses_plain_formatter():
    cfg = build_logging_config(json=False, level="DEBUG")
    assert cfg["handlers"]["stdout"]["formatter"] == "console"
    assert cfg["root"]["level"] == "DEBUG"
    assert cfg["loggers"]["apps"]["level"] == "DEBUG"


def test_json_config_uses_json_formatter():
    cfg = build_logging_config(json=True, level="INFO")
    assert cfg["handlers"]["stdout"]["formatter"] == "json"
    fmt = cfg["formatters"]["json"]
    assert fmt["()"] == "pythonjsonlogger.jsonlogger.JsonFormatter"
    assert fmt["rename_fields"]["levelname"] == "level"


def test_config_is_loadable_by_dictconfig():
    # Applying the config must not raise (validates formatter/handler wiring).
    dictConfig(build_logging_config(json=True, level="INFO"))
    logging.getLogger("apps.events").info("smoke")
    # Reset to plain config so JSON output does not leak into other tests.
    dictConfig(build_logging_config(json=False, level="INFO"))
