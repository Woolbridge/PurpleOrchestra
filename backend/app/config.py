from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str = "mysql+asyncmy://user:pass@localhost/purpleteam"

    WAZUH_BASE_URL: str = "https://localhost:55000"
    WAZUH_USERNAME: str = "admin"
    WAZUH_PASSWORD: str = "admin"
    WAZUH_INDEXER_URL: str = "https://localhost:9200"
    WAZUH_VERIFY_SSL: bool = False

    CALDERA_BASE_URL: str = "http://localhost:8888"
    CALDERA_API_KEY: str = ""

    KALI_HOST: str = "192.168.1.100"
    KALI_USER: str = "kali"
    KALI_KEY_PATH: str = ""
    KALI_PASSWORD: str = ""
    KALI_PORT: int = 22

    ANTHROPIC_API_KEY: str = ""
    ANTHROPIC_MODEL: str = "claude-sonnet-4-6"
    ANTHROPIC_BASE_URL: str = ""
    ANTHROPIC_AUTH_TOKEN: str = ""
    ORCHESTRATOR_MAX_TOKENS: int = 1024

    # Validation window in seconds (how long to wait after execution before querying Wazuh)
    DETECTION_WINDOW_SECONDS: int = 30
    # How long to wait after the detection window before giving up
    WAZUH_POLL_INTERVAL_SECONDS: int = 5

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
