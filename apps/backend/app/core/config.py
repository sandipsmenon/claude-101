"""Application settings, read from the environment.

Every variable is prefixed with `BACKEND_`. Local development reads the
repository-level `.env` file; deployed environments set real variables.
"""

from functools import lru_cache
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict

LogLevel = Literal["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"]


class Settings(BaseSettings):
    """Typed configuration. Defaults are safe: no origin may call the API cross-site."""

    model_config = SettingsConfigDict(
        env_prefix="BACKEND_",
        # Relative to apps/backend, the directory every backend command runs from.
        env_file="../../.env",
        extra="ignore",
    )

    service_name: str = "backend"
    version: str = "1.0.0"
    log_level: LogLevel = "INFO"
    cors_origins: list[str] = []


@lru_cache
def get_settings() -> Settings:
    """Return the process-wide settings, read once."""
    return Settings()
