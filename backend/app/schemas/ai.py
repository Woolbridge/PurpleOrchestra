from typing import Any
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
    rule: dict[str, Any]
    target: dict[str, Any]
    constraints: dict[str, Any] = Field(default_factory=dict)


class GenerateRuleTestResponse(BaseModel):
    platform: str
    type: str  # command | powershell_command | bash_command | caldera_ability
    command: str
    reason: str
    safety_notes: list[str] = Field(default_factory=list)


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
