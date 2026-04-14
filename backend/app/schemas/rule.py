from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class RuleBase(BaseModel):
    wazuh_rule_id: str = Field(..., max_length=32)
    title: str = Field(..., max_length=512)
    description: str | None = None
    groups_json: list[str] | None = None
    level: int | None = None
    platform: str | None = None
    mapped_technique: str | None = None
    testability_status: str = Field(
        default="pending",
        description="pending | automatable | partially_automatable | not_automatable",
    )


class RuleCreate(RuleBase):
    pass


class RuleUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    groups_json: list[str] | None = None
    level: int | None = None
    platform: str | None = None
    mapped_technique: str | None = None
    testability_status: str | None = None


class RuleRead(RuleBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
