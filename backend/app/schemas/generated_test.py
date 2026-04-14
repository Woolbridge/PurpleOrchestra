from datetime import datetime
from typing import Any
from pydantic import BaseModel, ConfigDict


class GeneratedTestRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    rule_id: int
    target_id: int
    generation_prompt: str | None = None
    generated_payload_json: dict[str, Any] | None = None
    safety_review_status: str
    generator_model: str | None = None
    created_at: datetime
