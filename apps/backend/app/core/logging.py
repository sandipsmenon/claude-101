"""Logging configuration."""

import logging

from app.core.config import LogLevel


def configure_logging(level: LogLevel) -> None:
    """Send application logs to stderr in one consistent format."""
    logging.basicConfig(
        level=level,
        format="%(asctime)s %(levelname)s %(name)s %(message)s",
    )
