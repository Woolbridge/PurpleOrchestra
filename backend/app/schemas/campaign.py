from datetime import datetime
from typing import Any
from pydantic import BaseModel, ConfigDict, Field


class CampaignStep(BaseModel):
    mode: str = Field(..., description="scenario | rule")
    scenario_id: int | None = None
    rule_id: int | None = None
    target_id: int


class CampaignBase(BaseModel):
    name: str = Field(..., max_length=255)
    description: str | None = None
    campaign_json: dict[str, Any] | None = None


class CampaignCreate(BaseModel):
    name: str = Field(..., max_length=255)
    description: str | None = None
    steps: list[CampaignStep]


class CampaignRead(CampaignBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


class CampaignRunResponse(BaseModel):
    campaign_id: int
    run_ids: list[str]
    message: str
