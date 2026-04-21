from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str 
    database_url_sync: str 
    dummyjson_base_url: str = "https://dummyjson.com"

    model_config = SettingsConfigDict(env_file=".env")
    
    # class Config:
    #     env_file = ".env"

settings = Settings()
