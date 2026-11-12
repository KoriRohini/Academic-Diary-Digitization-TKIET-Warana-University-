from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "Academic Diary Digitization System"
    API_V1_STR: str = "/api/v1"

    DATABASE_URL: str = "sqlite:///./academic_diary.db"

    SECRET_KEY: str = "change-this-secret-key-before-real-use"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 480

    CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

    DEFAULTER_THRESHOLD_PERCENT: float = 75.0

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore",
    )


settings = Settings()