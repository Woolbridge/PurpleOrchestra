from datetime import datetime
from pydantic import BaseModel, ConfigDict


class RuleKPIRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    rule_id: int
    total_runs: int
    detected_runs: int
    partial_runs: int
    missed_runs: int
    avg_detection_delay: float | None = None
    noise_score: float | None = None
    detection_rate: float | None = None
    updated_at: datetime


class TechniqueKPIRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    technique_id: str
    tactic: str | None = None
    total_runs: int
    successful_runs: int
    partial_runs: int
    missed_runs: int
    avg_detection_delay: float | None = None
    detection_rate: float | None = None
    updated_at: datetime


class KPIOverview(BaseModel):
    total_runs: int
    detected_runs: int
    partial_runs: int
    missed_runs: int
    detection_rate: float  # 0.0 – 1.0
    miss_rate: float
    technique_coverage: float
    rules_tested: int
    rules_total: int
    health_status: str  # Green | Amber | Red
    campaign_summaries: list[dict]
