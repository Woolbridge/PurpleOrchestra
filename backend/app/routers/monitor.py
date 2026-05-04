"""
Live Monitor router — interactive CALDERA + Wazuh detection validation.
"""
import asyncio
import json
import logging
from pathlib import Path

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from app.schemas.monitor import (
    AgentLookupRequest,
    AgentLookupResponse,
    CatalogRequest,
    CatalogResponse,
    LaunchRequest,
    LaunchResponse,
    MappingSaveRequest,
    MonitorSettingsResponse,
    SuggestRulesResponse,
    TestConnectionsResponse,
)
from app.services.monitor import (
    DEFAULT_INDEX,
    EXPORTS_DIR,
    MONITOR_POLL_SECONDS,
    _build_lab_snapshot_settings,
    _build_monitor_settings,
    build_url,
    extract_wazuh_agent_id,
    fetch_catalog,
    get_mapping,
    job_registry,
    monitoring_profile,
    normalize_wazuh_agent_name,
    parse_csv,
    run_monitor_job,
    save_mapping,
    suggest_rules_for_launch,
    test_connections,
    AsyncWazuhClient,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/monitor", tags=["Live Monitor"])


@router.get("/settings", response_model=MonitorSettingsResponse)
async def get_monitor_settings():
    """Return current connection targets and monitoring defaults."""
    ms = _build_monitor_settings()
    lab_snapshot = _build_lab_snapshot_settings()
    return MonitorSettingsResponse(
        caldera_url=build_url(ms["caldera"]),
        wazuh_url=build_url(ms["wazuh"]),
        index_pattern=ms["wazuh"].get("index_pattern", DEFAULT_INDEX),
        monitoring_profiles={
            "ability": monitoring_profile("ability"),
            "adversary": monitoring_profile("adversary"),
            "manual": monitoring_profile("manual"),
        },
        defaults={
            "mode": "ability",
            "obfuscator": "plain-text",
            "planner": "batch",
            "source": "basic",
            "jitter": "2/8",
            "job_refresh_ms": MONITOR_POLL_SECONDS * 1000,
        },
        lab_snapshot=lab_snapshot,
    )


@router.post("/catalog", response_model=CatalogResponse)
async def get_catalog(body: CatalogRequest):
    """Fetch agents, abilities, and adversaries from CALDERA."""
    ms = _build_monitor_settings()
    try:
        catalog = await fetch_catalog(ms, body.agent_paw)
        return CatalogResponse(**catalog)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.post("/test-connections", response_model=TestConnectionsResponse)
async def test_connections_endpoint():
    """Validate connectivity to both CALDERA and Wazuh."""
    ms = _build_monitor_settings()
    try:
        details = await test_connections(ms)
        wazuh = details.get("wazuh", {})
        backend = wazuh.get("backend", "")
        if backend == "dashboard_proxy":
            message = "CALDERA connected. Wazuh connected through the dashboard proxy."
        else:
            message = "Both CALDERA and Wazuh connections succeeded."
        return TestConnectionsResponse(
            ok=True,
            caldera_url=build_url(ms["caldera"]),
            wazuh_url=build_url(ms["wazuh"]),
            wazuh_backend=backend,
            wazuh_search_path=wazuh.get("search_path", ""),
            message=message,
        )
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.post("/wazuh-agent-lookup", response_model=AgentLookupResponse)
async def wazuh_agent_lookup(body: AgentLookupRequest):
    """Look up a Wazuh agent ID by name."""
    ms = _build_monitor_settings()
    name = normalize_wazuh_agent_name(body.agent_name)
    if not name:
        return AgentLookupResponse()
    try:
        wazuh = AsyncWazuhClient(ms)
        result = await wazuh.lookup_agent(ms["wazuh"].get("index_pattern", DEFAULT_INDEX), name)
        return AgentLookupResponse(**result)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.get("/suggest-rules", response_model=SuggestRulesResponse)
async def suggest_rules_endpoint(mode: str = "", object_id: str = ""):
    """Use keyword+MITRE scoring to suggest expected Wazuh rule IDs for a CALDERA object."""
    if not mode or not object_id or mode not in ("ability", "adversary"):
        return SuggestRulesResponse(rule_ids=[], rule_details=[], method="none")
    ms = _build_monitor_settings()
    try:
        result = await suggest_rules_for_launch(
            ms,
            mode,
            ability_id=object_id if mode == "ability" else "",
            adversary_id=object_id if mode == "adversary" else "",
        )
        return SuggestRulesResponse(**result)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.get("/mapping")
async def get_mapping_endpoint(mode: str = "", object_id: str = ""):
    """Return saved detection mapping for a CALDERA object."""
    if not mode or not object_id:
        return {}
    return get_mapping(mode, object_id)


@router.post("/mapping")
async def save_mapping_endpoint(body: MappingSaveRequest):
    """Save detection mapping for a CALDERA object."""
    if body.mode not in ("ability", "adversary") or not body.object_id:
        raise HTTPException(status_code=400, detail="mode and object_id are required.")
    rule_ids = [r.strip() for r in body.rule_ids.replace("\n", ",").split(",") if r.strip()]
    keywords = [k.strip() for k in body.keywords.replace("\n", ",").split(",") if k.strip()]
    save_mapping(body.mode, body.object_id, rule_ids, keywords, body.wazuh_agent_name, body.wazuh_agent_id)
    return {"ok": True}


@router.post("/launch", response_model=LaunchResponse)
async def launch_monitor(body: LaunchRequest):
    """Launch a CALDERA action and start monitoring Wazuh alerts."""
    # Validate
    errors: list[str] = []
    if body.mode == "ability" and not body.ability_id:
        errors.append("Ability ID is required for ability mode.")
    if body.mode == "ability" and not body.agent_paw:
        errors.append("Agent PAW is required for ability mode.")
    if body.mode == "adversary" and not body.adversary_id:
        errors.append("Adversary ID is required for adversary mode.")
    if body.mode == "adversary" and not body.agent_group:
        errors.append("Agent group is required for adversary mode.")

    watch_mode = body.watch_mode or "all"
    rule_ids = parse_csv(body.rule_ids)
    has_agent = bool(body.wazuh_agent_name or body.wazuh_agent_id)

    if watch_mode == "all" and not has_agent:
        errors.append("All logs mode requires a Wazuh agent name or ID.")
    if watch_mode == "mapped" and not rule_ids:
        errors.append("Mapped rules mode requires at least one rule ID.")

    if errors:
        raise HTTPException(status_code=422, detail=errors)

    profile = monitoring_profile(body.mode)

    # Parse facts JSON
    facts = None
    if body.facts_json.strip():
        try:
            facts = json.loads(body.facts_json)
        except json.JSONDecodeError as exc:
            raise HTTPException(status_code=422, detail=[f"Invalid facts JSON: {exc}"])

    launch_config = {
        "mode": body.mode,
        "watch_mode": watch_mode,
        "agent_paw": body.agent_paw.strip(),
        "agent_group": body.agent_group.strip(),
        "ability_id": body.ability_id.strip(),
        "adversary_id": body.adversary_id.strip(),
        "technique_id": body.technique_id.strip(),
        "tactic": body.tactic.strip(),
        "obfuscator": body.obfuscator or "plain-text",
        "planner": body.planner or "batch",
        "source": body.source or "basic",
        "jitter": body.jitter or "2/8",
        "facts": facts,
        "wazuh_agent_name": normalize_wazuh_agent_name(body.wazuh_agent_name),
        "wazuh_agent_id": extract_wazuh_agent_id(body.wazuh_agent_id),
        "rule_ids": rule_ids,
        "keywords": parse_csv(body.keywords),
        "window_seconds": body.window_seconds or profile["window_seconds"],
        "poll_seconds": body.poll_seconds or profile["poll_seconds"],
        "grace_seconds": body.grace_seconds if body.grace_seconds is not None else profile["grace_seconds"],
        "index_pattern": (body.index_pattern or DEFAULT_INDEX).strip(),
    }

    # Auto-save mapping
    object_id = launch_config.get("ability_id") or launch_config.get("adversary_id")
    if object_id and body.mode in ("ability", "adversary"):
        save_mapping(
            body.mode, object_id, launch_config["rule_ids"], launch_config["keywords"],
            launch_config["wazuh_agent_name"], launch_config["wazuh_agent_id"],
        )

    ms = _build_monitor_settings()
    title = object_id or launch_config["wazuh_agent_id"] or launch_config["wazuh_agent_name"] or "manual-monitor"
    job_id = await job_registry.create(body.mode, title)

    # Fire and forget
    asyncio.create_task(run_monitor_job(job_id, ms, launch_config))
    return LaunchResponse(job_id=job_id)


@router.get("/jobs/{job_id}")
async def get_job_status(job_id: str):
    """Poll job status, logs, and alerts."""
    snapshot = await job_registry.snapshot(job_id)
    if not snapshot:
        raise HTTPException(status_code=404, detail="Unknown job")
    return snapshot


@router.get("/jobs/{job_id}/export")
async def get_job_export(job_id: str):
    """Download the JSON export of a completed job."""
    snapshot = await job_registry.snapshot(job_id)
    if not snapshot:
        raise HTTPException(status_code=404, detail="Unknown job")
    export_name = snapshot.get("export_name", "")
    if not export_name:
        raise HTTPException(status_code=404, detail="Export not ready")
    export_path = EXPORTS_DIR / Path(export_name).name
    if not export_path.exists():
        raise HTTPException(status_code=404, detail="Export file missing")
    return FileResponse(str(export_path), filename=export_path.name, media_type="application/json")
