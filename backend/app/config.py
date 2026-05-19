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

    LIBVIRT_REVERT_ENABLED: bool = False
    LIBVIRT_URI: str = "qemu:///system"
    LIBVIRT_DOMAIN_NAME: str | None = None
    LIBVIRT_SNAPSHOT_NAME: str = ""
    LIBVIRT_DOMAIN_TIMEOUT_SECONDS: int = 120
    LIBVIRT_AGENT_TIMEOUT_SECONDS: int = 420
    LIBVIRT_BOOT_WAIT_SECONDS: int = 20
    LIBVIRT_POLL_SECONDS: int = 10

    ANTHROPIC_API_KEY: str = ""
    ANTHROPIC_MODEL: str = "claude-sonnet-4-6"
    ANTHROPIC_BASE_URL: str = ""
    ANTHROPIC_AUTH_TOKEN: str = ""
    ORCHESTRATOR_MAX_TOKENS: int = 1024

    # Validation window in seconds (how long to wait after execution before querying Wazuh)
    DETECTION_WINDOW_SECONDS: int = 30
    # How long to wait after the detection window before giving up
    WAZUH_POLL_INTERVAL_SECONDS: int = 5

    KEYCLOAK_URL: str = "http://localhost:8080"
    KEYCLOAK_REALM: str = "purple-orchestra"
    KEYCLOAK_CLIENT_ID: str = "purple-orchestra-app"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
