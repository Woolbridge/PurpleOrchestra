from typing import Any
from datetime import datetime
from pydantic import BaseModel, Field


class DecideRequest(BaseModel):
    targets: list[dict[str, Any]] = Field(default_factory=list)
    scenarios: list[dict[str, Any]] = Field(default_factory=list)
    rules: list[dict[str, Any]] = Field(default_factory=list)
    kpis: dict[str, Any] = Field(default_factory=dict)
    recent_runs: list[dict[str, Any]] = Field(default_factory=list)


class DecideResponse(BaseModel):
    mode: str  # scenario | rule
    scenario_id: str | None = None
    rule_id: str | None = None
    target_id: str | None = None
    reason: str


class GenerateRuleTestRequest(BaseModel):
    rule_id: int | None = None
    target_id: int | None = None
    rule: dict[str, Any]
    target: dict[str, Any]
    constraints: dict[str, Any] = Field(default_factory=dict)


class GenerateRuleTestResponse(BaseModel):
    id: int
    rule_id: int
    target_id: int
    generated_command: str
    safety_notes: str
    safety_review_status: str
    reviewed_by: str | None = None
    reviewed_at: datetime | None = None
    created_at: datetime
    rule_title: str | None = None
    target_name: str | None = None


class GenerateTempAbilityRequest(BaseModel):
    name: str
    description: str
    technique_id: str | None = None
    command: str
    platform: str = "linux"
    executor: str = "sh"


class GenerateTempAbilityResponse(BaseModel):
    ability_id: str | None = None
    caldera_payload: dict[str, Any]
    message: str
