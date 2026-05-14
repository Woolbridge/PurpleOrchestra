from datetime import datetime
from pydantic import BaseModel, ConfigDict


class GeneratedTestRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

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
    wazuh_rule_id: str | None = None
    target_name: str | None = None


class GeneratedTestRejectRequest(BaseModel):
    reason: str | None = None
