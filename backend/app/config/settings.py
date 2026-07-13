from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field

class Settings(BaseSettings):
    """
    Application configurations using Pydantic Settings.
    Automatically parses configuration keys from system environment variables or local .env file.
    """
    # General App Config
    APP_NAME: str = "Pharma CRM AI"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    API_PREFIX: str = "/api"

    # Database Settings
    DATABASE_URL: str = Field(
        default="postgresql://postgres:postgres@localhost:5432/crm_db",
        description="PostgreSQL Database Connection URL"
    )

    # Security Settings
    SECRET_KEY: str = Field(
        default="super_secret_temporary_key_for_development_purposes_only",
        description="Secret key used for signing JWT tokens"
    )
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 10080  # 7 days

    # AI (Groq & LangGraph) Settings
    GROQ_API_KEY: str = Field(
        default="",
        description="API Key for Groq Cloud API"
    )
    GROQ_MODEL: str = Field(
        default="gemma2-9b-it",
        description="Default LLM model to request from Groq API"
    )

    # Enable dotenv file parsing
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

# Instantiate settings object for import across files
settings = Settings()
export_settings = settings # standard alias helper
