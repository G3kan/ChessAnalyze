from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    secret_key: str = "chessanalyz-dev-secret-key-change-in-production"
    database_url: str = "sqlite+aiosqlite:///./chessanalyz.db"
    ollama_url: str = "http://localhost:11434"
    access_token_expire_minutes: int = 60 * 24

    model_config = {"env_file": ".env"}


settings = Settings()
