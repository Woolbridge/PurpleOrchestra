from datetime import datetime
from typing import Any
from pydantic import BaseModel, ConfigDict, Field


class TargetBase(BaseModel):
    name: str = Field(..., max_length=255)
    ip: str = Field(..., max_length=64)
    platform: str = Field(..., max_length=64, description="windows | linux | macos")
    wazuh_agent_name: str | None = None
    caldera_paw: str | None = None
    features_json: dict[str, Any] | None = None
    revert_script: str | None = None
    is_active: bool = True


class TargetCreate(TargetBase):
    pass


class TargetUpdate(BaseModel):
    name: str | None = None
    ip: str | None = None
    platform: str | None = None
    wazuh_agent_name: str | None = None
    caldera_paw: str | None = None
    features_json: dict[str, Any] | None = None
    revert_script: str | None = None
    is_active: bool | None = None
    last_seen: datetime | None = None


class TargetRead(TargetBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    last_seen: datetime | None = None
    created_at: datetime


class TargetReadinessItem(BaseModel):
    target_id: int
    name: str
    wazuh_reachable: bool
    caldera_registered: bool
    ssh_reachable: bool
    readiness_score: float  # 0.0 – 1.0
    issues: list[str]
