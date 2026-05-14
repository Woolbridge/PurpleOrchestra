from datetime import datetime
from pydantic import BaseModel, ConfigDict


class RunRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    run_uuid: str
    mode: str
    scenario_id: int | None = None
    rule_id: int | None = None
    wazuh_rule_id: str | None = None
    target_id: int
    started_at: datetime
    ended_at: datetime | None = None
    status: str
    detection_delay_seconds: float | None = None
    execution_log: str | None = None
    notes: str | None = None


class RunCreate(BaseModel):
    """Internal use — populated programmatically."""
    pass


class AlertRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    run_id: int
    wazuh_rule_id: str | None = None
    rule_level: int | None = None
    rule_groups_json: list[str] | None = None
    alert_timestamp: datetime | None = None
    raw_json: dict | None = None
