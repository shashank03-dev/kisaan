from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    app_name: str = "AgriAI"
    app_env: str = "development"
    debug: bool = True

    database_url: str = "postgresql://agri:pass@localhost/agridb"
    redis_url: str = "redis://localhost:6379"

    openai_api_key: str = ""
    groq_api_key: str = ""
    openweathermap_api_key: str = ""

    cloudflare_r2_bucket: str = ""
    cloudflare_r2_access_key: str = ""
    cloudflare_r2_secret_key: str = ""
    cloudflare_r2_endpoint: str = ""

    mqtt_broker_url: str = "localhost"
    mqtt_username: str = ""
    mqtt_password: str = ""

    jwt_secret: str = "agri-ai-demo-secret-change-in-production"
    jwt_expiry_hours: int = 1

    allowed_origins: str = "http://localhost:3000,http://localhost:8081"

    weather_cache_ttl: int = 1800   # 30 min
    soil_cache_ttl: int = 7776000   # 90 days

    model_path: str = "ml/yield_model.joblib"

    class Config:
        env_file = ".env"
        case_sensitive = False


@lru_cache()
def get_settings() -> Settings:
    return Settings()
