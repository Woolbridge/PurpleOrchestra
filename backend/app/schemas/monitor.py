"""Pydantic schemas for the Live Monitor feature."""
from typing import Any
from pydantic import BaseModel, Field


class CatalogRequest(BaseModel):
    agent_paw: str = ""


class CatalogResponse(BaseModel):
    agents: list[dict] = []
    abilities: list[dict] = []
    adversaries: list[dict] = []
    selected_paw: str = ""


class TestConnectionsResponse(BaseModel):
    ok: bool
    caldera_url: str = ""
    wazuh_url: str = ""
    wazuh_backend: str = ""
    wazuh_search_path: str = ""
    message: str = ""
    error: str = ""


class AgentLookupRequest(BaseModel):
    agent_name: str


class AgentLookupResponse(BaseModel):
    agent_name: str = ""
    agent_id: str = ""


class MappingSaveRequest(BaseModel):
    mode: str
    object_id: str
    rule_ids: str = ""
    keywords: str = ""
    wazuh_agent_name: str = ""
    wazuh_agent_id: str = ""


class LaunchRequest(BaseModel):
    mode: str = Field(..., pattern="^(ability|adversary|manual)$")
    watch_mode: str = "all"
    agent_paw: str = ""
    agent_group: str = ""
    ability_id: str = ""
    adversary_id: str = ""
    technique_id: str = ""
    tactic: str = ""
    obfuscator: str = "plain-text"
    planner: str = "batch"
    source: str = "basic"
    jitter: str = "2/8"
    facts_json: str = ""
    wazuh_agent_name: str = ""
    wazuh_agent_id: str = ""
    rule_ids: str = ""
    keywords: str = ""
    index_pattern: str = "wazuh-alerts-*"
    window_seconds: int | None = Field(default=None, ge=5, le=7200)
    poll_seconds: int | None = Field(default=None, ge=1, le=300)
    grace_seconds: int | None = Field(default=None, ge=0, le=1800)


class LaunchResponse(BaseModel):
    job_id: str


class RuleDetectionResult(BaseModel):
    rule_id: str
    status: str
    detection_delay: float | None = None


class SuggestRulesResponse(BaseModel):
    rule_ids: list[str]
    rule_details: list[dict[str, Any]]
    method: str


class JobStatusResponse(BaseModel):
    id: str
    mode: str
    title: str
    state: str
    created_at: str
    updated_at: str
    logs: list[dict]
    alerts: list[dict]
    error: str
    summary: str
    export_name: str
    export_url: str
    rule_detection_summary: list[dict] = []


class LabSnapshotSettingsResponse(BaseModel):
    enabled: bool
    configured: bool
    vm_name: str = ""
    snapshot_name: str = ""
    domain_timeout_seconds: int
    agent_timeout_seconds: int
    boot_wait_seconds: int
    poll_seconds: int


class MonitorSettingsResponse(BaseModel):
    caldera_url: str
    wazuh_url: str
    index_pattern: str
    monitoring_profiles: dict
    defaults: dict
    lab_snapshot: LabSnapshotSettingsResponse
