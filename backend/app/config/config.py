from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    APP_ENV: str = "development"
    SECRET_KEY: str = "dev-session-secret-key-1234567890"
    JWT_SECRET_KEY: str = "dev-jwt-secret-key-0987654321"
    JWT_ACCESS_EXPIRES: int = 900
    JWT_REFRESH_EXPIRES: int = 604800
    DATABASE_URL: str = "sqlite:///./careconnect.db"
    REDIS_URL: Optional[str] = "redis://localhost:6379/0"
    ALLOWED_ORIGINS: str = "http://localhost:3000,http://localhost:5173"
    DAILY_API_KEY: Optional[str] = "dummy-daily-api-key"
    AWS_S3_BUCKET: Optional[str] = "careconnect-uploads"
    MAIL_SERVER: Optional[str] = "smtp.gmail.com"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"

settings = Settings()
