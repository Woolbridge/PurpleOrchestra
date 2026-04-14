from typing import Any
from pydantic import BaseModel, ConfigDict, Field


class ScenarioBase(BaseModel):
    scenario_code: str = Field(..., max_length=128)
    name: str = Field(..., max_length=255)
    description: str | None = None
    technique_id: str | None = None
    tactic: str | None = None
    platform: str | None = None
    executor_type: str = Field(default="kali", description="caldera | kali | script")
    requirements_json: dict[str, Any] | None = None
    execution_payload_json: dict[str, Any] | None = None
    expected_detection_json: dict[str, Any] | None = None
    validation_json: dict[str, Any] | None = None
    enabled: bool = True


class ScenarioCreate(ScenarioBase):
    pass


class ScenarioUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    technique_id: str | None = None
    tactic: str | None = None
    platform: str | None = None
    executor_type: str | None = None
    requirements_json: dict[str, Any] | None = None
    execution_payload_json: dict[str, Any] | None = None
    expected_detection_json: dict[str, Any] | None = None
    validation_json: dict[str, Any] | None = None
    enabled: bool | None = None


class ScenarioRead(ScenarioBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
