import logging
import os
import secrets
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict

logger = logging.getLogger(__name__)

DEFAULT_DB_PATH = os.path.join(
    os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),
    "tnpsc_academy.db"
)

KNOWN_INSECURE_SECRETS = {
    "",
    "changeme",
    "secret",
    "dev-secret-key",
    "tnpsc-academy-secret-production-key-2026",
    "tnpsc-academy-secret-production-key-2026-bilingual-secure",
    "replace-with-a-64-char-random-hex-secret",
}

_EPHEMERAL_DEV_SECRET = f"dev-ephemeral-{secrets.token_hex(32)}"


class Settings(BaseSettings):
    PROJECT_NAME: str = "TNPSC Academy"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = ""
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60  # 1 hour short-lived access token
    REFRESH_TOKEN_EXPIRE_DAYS: int = 14     # 14 days refresh token
    PASSWORD_RESET_EXPIRE_MINUTES: int = 30

    # Database connection URL
    DATABASE_URL: str = f"sqlite:///{DEFAULT_DB_PATH}"

    # AI provider API keys
    GEMINI_API_KEY: str = ""
    GROQ_API_KEY: str = ""

    # Environment: development | test | staging | production
    ENVIRONMENT: str = "development"

    # Demo login: NEVER allowed for admin; student demo login disabled in production
    ENABLE_DEMO_LOGIN: bool = False

    # Rate limiting & request protection
    LOGIN_RATE_LIMIT_MAX_ATTEMPTS: int = 5
    LOGIN_RATE_LIMIT_WINDOW_SECONDS: int = 900  # 15 minutes
    AUTH_RATE_LIMIT_MAX_REQUESTS: int = 30
    AUTH_RATE_LIMIT_WINDOW_SECONDS: int = 60
    MAX_REQUEST_BODY_BYTES: int = 5 * 1024 * 1024  # 5 MB

    # Specific trusted CORS origins
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ]

    model_config = SettingsConfigDict(
        case_sensitive=True,
        env_file=".env",
        extra="ignore",
    )

    def is_production(self) -> bool:
        return self.ENVIRONMENT.strip().lower() in {"production", "prod"}

    def validate_security(self) -> None:
        """Fail fast in production if critical secrets or security settings are unsafe."""
        raw_secret = (self.SECRET_KEY or "").strip()
        if self.is_production():
            if not raw_secret or raw_secret in KNOWN_INSECURE_SECRETS or len(raw_secret) < 32:
                raise RuntimeError(
                    "FATAL: SECRET_KEY must be set via environment variable to a strong random value "
                    "(>= 32 characters) in production."
                )
            if "*" in self.BACKEND_CORS_ORIGINS:
                raise RuntimeError(
                    "FATAL: Wildcard '*' CORS origin is forbidden in production."
                )
            if self.ENABLE_DEMO_LOGIN:
                raise RuntimeError(
                    "FATAL: ENABLE_DEMO_LOGIN must be False in production."
                )
        else:
            if not raw_secret or raw_secret in KNOWN_INSECURE_SECRETS:
                logger.warning(
                    "SECRET_KEY is not configured for %s environment; using an ephemeral session key.",
                    self.ENVIRONMENT,
                )
                self.SECRET_KEY = _EPHEMERAL_DEV_SECRET


settings = Settings()
if settings.DATABASE_URL.startswith("postgres://"):
    settings.DATABASE_URL = settings.DATABASE_URL.replace("postgres://", "postgresql://", 1)
settings.validate_security()
