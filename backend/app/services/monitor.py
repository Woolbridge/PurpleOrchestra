"""
Live Monitor service — async port of the edivops detection-validation tool.

Launches CALDERA abilities/adversaries and monitors Wazuh alerts in real time.
"""
import asyncio
import base64
import copy
import json
import logging
import re
import shutil
import urllib.parse
from asyncio.subprocess import PIPE
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any
from uuid import uuid4

import httpx

from app.config import settings as app_settings
from app.database import AsyncSessionLocal
from app.integrations.wazuh import WazuhClient
from app.models.run import Run
from app.services import rule_mapper
from app.services.kpi import update_rule_kpi, update_technique_kpi

logger = logging.getLogger(__name__)

EXPORTS_DIR = Path(__file__).resolve().parents[2] / "exports"
DEFAULT_INDEX = "wazuh-alerts-*"
ABILITY_WINDOW_SECONDS = 300
ADVERSARY_WINDOW_SECONDS = 600
MANUAL_WINDOW_SECONDS = 60
MONITOR_POLL_SECONDS = 10
MONITOR_GRACE_SECONDS = 10
CALDERA_AGENT_MIN_FRESH_SECONDS = 600
CALDERA_AGENT_DEFAULT_FRESH_SECONDS = 1800


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def iso_z(value: datetime) -> str:
    return value.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def parse_csv(text: str) -> list[str]:
    return [c.strip() for c in text.replace("\n", ",").split(",") if c.strip()]


def slugify_value(value: str, fallback: str = "unknown") -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9._-]+", "-", str(value or "").strip()).strip("-._").lower()
    return cleaned or fallback


def normalize_wazuh_agent_name(value: str) -> str:
    return str(value or "").strip().upper()


def extract_wazuh_agent_id(value: str) -> str:
    raw = str(value or "").strip()
    if not raw:
        return ""
    if "agentId=" not in raw and "://" not in raw:
        return raw
    parsed = urllib.parse.urlparse(raw)
    candidates = []
    if parsed.query:
        candidates.append(parsed.query)
    if parsed.fragment:
        fragment_query = parsed.fragment.split("?", 1)[1] if "?" in parsed.fragment else parsed.fragment
        candidates.append(fragment_query)
    for query in candidates:
        params = urllib.parse.parse_qs(query, keep_blank_values=True)
        agent_ids = params.get("agentId")
        if agent_ids and agent_ids[0].strip():
            return agent_ids[0].strip()
    return raw


def monitoring_profile(mode: str) -> dict[str, int]:
    if mode == "adversary":
        window = ADVERSARY_WINDOW_SECONDS
    elif mode == "manual":
        window = MANUAL_WINDOW_SECONDS
    else:
        window = ABILITY_WINDOW_SECONDS
    return {"window_seconds": window, "poll_seconds": MONITOR_POLL_SECONDS, "grace_seconds": MONITOR_GRACE_SECONDS}


def parse_remote_datetime(value: Any) -> datetime | None:
    raw = str(value or "").strip()
    if not raw:
        return None
    candidates = [raw]
    if raw.endswith("Z"):
        candidates.insert(0, raw[:-1] + "+00:00")
    for candidate in candidates:
        try:
            parsed = datetime.fromisoformat(candidate)
            if parsed.tzinfo is None:
                parsed = parsed.replace(tzinfo=timezone.utc)
            return parsed.astimezone(timezone.utc)
        except ValueError:
            continue
    return None


def _same_text(left: str, right: str) -> bool:
    return str(left or "").strip().lower() == str(right or "").strip().lower()


def _parse_optional_int(value: Any) -> int | None:
    if value is None or value == "":
        return None
    try:
        return int(str(value).strip())
    except (TypeError, ValueError):
        return None


def _parse_optional_bool(value: Any) -> bool | None:
    if isinstance(value, bool):
        return value
    if value is None or value == "":
        return None
    if isinstance(value, (int, float)):
        return bool(value)
    text = str(value).strip().lower()
    if text in {"true", "1", "yes", "y", "on", "online", "alive", "active"}:
        return True
    if text in {"false", "0", "no", "n", "off", "offline", "dead", "inactive", "terminated", "killed"}:
        return False
    return None


def _format_agent_display(host: str, paw: str, group: str) -> str:
    label = f"{host} ({paw})" if host else paw
    if group:
        label += f" group={group}"
    return label


def _build_lab_snapshot_settings() -> dict[str, Any]:
    enabled = bool(app_settings.LIBVIRT_REVERT_ENABLED)
    vm_name = app_settings.LIBVIRT_DOMAIN_NAME.strip()
    snapshot_name = app_settings.LIBVIRT_SNAPSHOT_NAME.strip()
    return {
        "enabled": enabled,
        "configured": bool(vm_name and snapshot_name),
        "uri": app_settings.LIBVIRT_URI.strip(),
        "vm_name": vm_name,
        "snapshot_name": snapshot_name,
        "domain_timeout_seconds": app_settings.LIBVIRT_DOMAIN_TIMEOUT_SECONDS,
        "agent_timeout_seconds": app_settings.LIBVIRT_AGENT_TIMEOUT_SECONDS,
        "boot_wait_seconds": app_settings.LIBVIRT_BOOT_WAIT_SECONDS,
        "poll_seconds": app_settings.LIBVIRT_POLL_SECONDS,
    }


# ---------------------------------------------------------------------------
# Settings helpers — build connection dicts from app config
# ---------------------------------------------------------------------------

def _build_monitor_settings() -> dict[str, Any]:
    """Build settings dict from app_settings (config.py / .env)."""
    caldera_parsed = urllib.parse.urlparse(app_settings.CALDERA_BASE_URL)
    wazuh_parsed = urllib.parse.urlparse(app_settings.WAZUH_INDEXER_URL)
    return {
        "caldera": {
            "scheme": caldera_parsed.scheme or "http",
            "host": caldera_parsed.hostname or "localhost",
            "port": str(caldera_parsed.port or ("443" if caldera_parsed.scheme == "https" else "8888")),
            "username": "",
            "password": "",
            "api_key": app_settings.CALDERA_API_KEY,
            "verify_tls": False,
        },
        "wazuh": {
            "scheme": wazuh_parsed.scheme or "https",
            "host": wazuh_parsed.hostname or "localhost",
            "port": str(wazuh_parsed.port or ("443" if (wazuh_parsed.scheme or "https") == "https" else "9200")),
            "username": app_settings.WAZUH_USERNAME,
            "password": app_settings.WAZUH_PASSWORD,
            "verify_tls": app_settings.WAZUH_VERIFY_SSL,
            "index_pattern": DEFAULT_INDEX,
        },
    }


def build_url(section: dict[str, Any]) -> str:
    return f"{section['scheme']}://{section['host']}:{section['port']}"


def ensure_url(base_url: str, path: str) -> str:
    base = base_url.rstrip("/") + "/"
    return urllib.parse.urljoin(base, path.lstrip("/"))


def console_proxy_search_path(index_pattern: str) -> str:
    encoded = urllib.parse.quote(f"/{index_pattern}/_search", safe="/-*._")
    return f"/api/console/proxy?path={encoded}&method=POST"


# ---------------------------------------------------------------------------
# Normalizers
# ---------------------------------------------------------------------------

def unwrap_collection(payload: Any) -> list:
    if isinstance(payload, list):
        return payload
    if isinstance(payload, dict):
        for key in ("items", "data", "agents", "abilities", "adversaries", "operations", "records", "result"):
            value = payload.get(key)
            if isinstance(value, list):
                return value
    return []


def normalize_agents(payload: Any) -> list[dict]:
    agents = filter_visible_caldera_agents(normalize_detailed_agents(payload))
    return [
        {
            "paw": str(agent.get("paw") or "").strip(),
            "host": str(agent.get("host") or "").strip(),
            "group": str(agent.get("group") or "").strip(),
            "display": str(agent.get("display") or "").strip(),
        }
        for agent in agents
    ]


def normalize_detailed_agents(payload: Any) -> list[dict[str, Any]]:
    agents: list[dict[str, Any]] = []
    for item in unwrap_collection(payload):
        if not isinstance(item, dict):
            continue
        paw = str(item.get("paw") or item.get("id") or item.get("agent_id") or "").strip()
        if not paw:
            continue
        host = str(item.get("host") or item.get("hostname") or "").strip()
        group = str(item.get("group") or item.get("group_name") or "").strip()
        sleep_max = _parse_optional_int(item.get("sleep_max") or item.get("sleepMax") or item.get("sleep"))
        watchdog = _parse_optional_int(item.get("watchdog"))
        status = str(item.get("status") or item.get("state") or item.get("agent_status") or "").strip().lower()
        agents.append({
            "paw": paw,
            "host": host,
            "group": group,
            "display": _format_agent_display(host, paw, group),
            "last_seen": parse_remote_datetime(item.get("last_seen") or item.get("lastSeen") or item.get("last_seen_utc")),
            "sleep_max": sleep_max,
            "watchdog": watchdog,
            "status": status,
            "alive": _parse_optional_bool(item.get("alive")),
            "trusted": _parse_optional_bool(item.get("trusted")),
            "deleted": _parse_optional_bool(item.get("deleted")),
            "terminated": _parse_optional_bool(item.get("terminated") or item.get("killed") or item.get("dead")),
            "enabled": _parse_optional_bool(item.get("enabled")),
        })
    return agents


def is_current_caldera_agent(agent: dict[str, Any], now: datetime | None = None) -> bool:
    reference_time = now or utc_now()
    status = str(agent.get("status") or "").strip().lower()
    if status in {"dead", "terminated", "killed", "offline", "removed"}:
        return False
    if agent.get("deleted") is True or agent.get("terminated") is True or agent.get("enabled") is False:
        return False
    if agent.get("alive") is True:
        return True
    last_seen = agent.get("last_seen")
    if last_seen:
        beacon_hint = max(
            CALDERA_AGENT_MIN_FRESH_SECONDS,
            int(agent.get("sleep_max") or 0) * 3,
            int(agent.get("watchdog") or 0),
        )
        if reference_time - last_seen <= timedelta(seconds=beacon_hint or CALDERA_AGENT_DEFAULT_FRESH_SECONDS):
            return True
    return False


def filter_visible_caldera_agents(agents: list[dict[str, Any]], now: datetime | None = None) -> list[dict[str, Any]]:
    if not agents:
        return []
    reference_time = now or utc_now()
    deduped_by_paw: dict[str, dict[str, Any]] = {}
    for agent in agents:
        paw = str(agent.get("paw") or "").strip()
        if not paw:
            continue
        current = deduped_by_paw.get(paw)
        candidate_last_seen = agent.get("last_seen") or datetime.min.replace(tzinfo=timezone.utc)
        current_last_seen = (current or {}).get("last_seen") or datetime.min.replace(tzinfo=timezone.utc)
        if current is None or candidate_last_seen >= current_last_seen:
            deduped_by_paw[paw] = agent
    visible = list(deduped_by_paw.values())
    current_agents = [agent for agent in visible if is_current_caldera_agent(agent, reference_time)]
    selected = current_agents or visible
    return sorted(selected, key=lambda agent: str(agent.get("display") or agent.get("paw") or "").lower())


def normalize_abilities(payload: Any) -> list[dict]:
    abilities: list[dict] = []
    seen: set[str] = set()
    for item in unwrap_collection(payload):
        if not isinstance(item, dict):
            continue
        ability_id = str(item.get("ability_id") or item.get("id") or "").strip()
        if not ability_id or ability_id in seen:
            continue
        seen.add(ability_id)
        name = str(item.get("name") or ability_id).strip()
        tactic = item.get("tactic")
        if isinstance(tactic, dict):
            tactic = tactic.get("name")
        technique = item.get("technique")
        attack_id = technique.get("attack_id", "") if isinstance(technique, dict) else ""
        display = f"{name} [{ability_id}]"
        meta = [p for p in (str(tactic or "").strip(), str(attack_id or "").strip()) if p]
        if meta:
            display += " - " + " / ".join(meta)
        abilities.append({
            "ability_id": ability_id,
            "name": name,
            "display": display,
            "tactic": str(tactic or "").strip(),
            "technique_id": str(attack_id or "").strip(),
        })
    return sorted(abilities, key=lambda a: a["display"].lower())


def normalize_adversaries(payload: Any) -> list[dict]:
    adversaries: list[dict] = []
    seen: set[str] = set()
    for item in unwrap_collection(payload):
        if not isinstance(item, dict):
            continue
        adversary_id = str(item.get("adversary_id") or item.get("id") or "").strip()
        if not adversary_id or adversary_id in seen:
            continue
        seen.add(adversary_id)
        name = str(item.get("name") or adversary_id).strip()
        ordering = item.get("atomic_ordering")
        display = f"{name} [{adversary_id}]"
        if isinstance(ordering, list):
            display += f" - {len(ordering)} abilities"
        adversaries.append({"adversary_id": adversary_id, "name": name, "display": display})
    return sorted(adversaries, key=lambda a: a["display"].lower())


def normalize_alerts(payload: Any) -> list[dict]:
    hits = payload.get("hits", {}).get("hits", []) if isinstance(payload, dict) else []
    alerts = []
    for item in hits:
        source = item.get("_source", item)
        rule = source.get("rule", {})
        agent = source.get("agent", {})
        alerts.append({
            "doc_id": item.get("_id") or f"{source.get('@timestamp', '')}-{rule.get('id', '')}",
            "timestamp": str(source.get("@timestamp", "")),
            "rule_id": str(rule.get("id", "")),
            "rule_level": str(rule.get("level", "")),
            "rule_description": str(rule.get("description", "")),
            "rule_groups": rule.get("groups", []),
            "agent_name": str(agent.get("name", "")),
            "agent_id": str(agent.get("id", "")),
            "full_log": str(source.get("full_log", "")),
        })
    return sorted(alerts, key=lambda a: a["timestamp"])


# ---------------------------------------------------------------------------
# Async HTTP clients
# ---------------------------------------------------------------------------

class AsyncCalderaClient:
    """Async CALDERA client using httpx."""

    def __init__(self, monitor_settings: dict[str, Any]) -> None:
        section = monitor_settings["caldera"]
        self.base_url = build_url(section)
        self.headers: dict[str, str] = {"Content-Type": "application/json"}
        api_key = section.get("api_key", "").strip()
        if api_key:
            self.headers["KEY"] = api_key
        username = section.get("username", "").strip()
        password = section.get("password", "")
        self.auth = (username, password) if username or password else None
        self.verify = section.get("verify_tls", False)

    async def _request(self, method: str, path: str, payload: Any = None, timeout: float = 30) -> Any:
        url = ensure_url(self.base_url, path)
        async with httpx.AsyncClient(verify=self.verify, timeout=timeout) as client:
            kwargs: dict[str, Any] = {"headers": self.headers}
            if self.auth:
                raw = f"{self.auth[0]}:{self.auth[1]}".encode()
                kwargs["headers"] = {**self.headers, "Authorization": "Basic " + base64.b64encode(raw).decode()}
            if payload is not None:
                kwargs["json"] = payload
            resp = await client.request(method, url, **kwargs)
            resp.raise_for_status()
            if not resp.text:
                return None
            try:
                return resp.json()
            except json.JSONDecodeError:
                return resp.text

    async def list_agents(self) -> Any:
        try:
            return await self._request("GET", "/api/v2/agents")
        except Exception:
            return await self._request("POST", "/api/rest", {"index": "agents"})

    async def list_adversaries(self) -> Any:
        try:
            return await self._request("GET", "/api/v2/adversaries")
        except Exception:
            return await self._request("POST", "/api/rest", {"index": "adversaries"})

    async def list_abilities_for_agent(self, paw: str) -> Any:
        return await self._request("POST", "/plugin/access/abilities", {"paw": paw})

    async def run_ability(self, paw: str, ability_id: str, obfuscator: str, facts: Any) -> Any:
        payload: dict[str, Any] = {"paw": paw, "ability_id": ability_id, "obfuscator": obfuscator}
        if facts:
            payload["facts"] = facts
        return await self._request("POST", "/plugin/access/exploit", payload)

    async def run_adversary(self, name: str, group: str, adversary_id: str, planner: str, source: str, jitter: str, obfuscator: str) -> Any:
        payload = {
            "index": "operations", "name": name, "group": group,
            "adversary_id": adversary_id, "planner": planner, "source": source,
            "jitter": jitter, "obfuscator": obfuscator, "autonomous": 1,
            "phases_enabled": 1, "auto_close": 0,
        }
        return await self._request("PUT", "/api/rest", payload)

    async def list_all_abilities(self) -> Any:
        try:
            return await self._request("GET", "/api/v2/abilities")
        except Exception:
            return await self._request("POST", "/api/rest", {"index": "abilities"})

    async def get_adversary(self, adversary_id: str) -> Any:
        try:
            return await self._request("GET", f"/api/v2/adversaries/{adversary_id}")
        except Exception:
            adversaries = await self._request("GET", "/api/v2/adversaries")
            if isinstance(adversaries, list):
                for adv in adversaries:
                    if str(adv.get("adversary_id", "")) == adversary_id:
                        return adv
            return {}

    async def ping(self) -> None:
        try:
            await self._request("GET", "/api/v2/agents")
        except Exception:
            await self._request("POST", "/api/rest", {"index": "agents"})


class AsyncWazuhClient:
    """Async Wazuh client for alert searching."""

    def __init__(self, monitor_settings: dict[str, Any]) -> None:
        section = monitor_settings["wazuh"]
        self.base_url = build_url(section)
        self.index_pattern = section.get("index_pattern", DEFAULT_INDEX) or DEFAULT_INDEX
        self.verify = section.get("verify_tls", False)
        auth_tuple = (section.get("username", "").strip(), section.get("password", ""))
        raw = f"{auth_tuple[0]}:{auth_tuple[1]}".encode()
        self._auth_header = "Basic " + base64.b64encode(raw).decode()
        self._search_backend: str | None = None

    def _base_headers(self) -> dict[str, str]:
        return {"Content-Type": "application/json", "Authorization": self._auth_header}

    def _dashboard_headers(self) -> dict[str, str]:
        return {**self._base_headers(), "osd-xsrf": "true", "kbn-xsrf": "true"}

    async def _resolve_search_backend(self, index_pattern: str) -> str:
        if self._search_backend:
            return self._search_backend
        probe = {"size": 1, "query": {"match_all": {}}}
        # Try direct indexer first
        try:
            async with httpx.AsyncClient(verify=self.verify, timeout=20) as client:
                resp = await client.post(
                    ensure_url(self.base_url, f"/{index_pattern}/_search"),
                    json=probe, headers=self._base_headers(),
                )
                resp.raise_for_status()
                self._search_backend = "direct"
                return "direct"
        except Exception:
            pass
        # Try dashboard proxy
        try:
            async with httpx.AsyncClient(verify=self.verify, timeout=20) as client:
                resp = await client.post(
                    ensure_url(self.base_url, console_proxy_search_path(index_pattern)),
                    json=probe, headers=self._dashboard_headers(),
                )
                resp.raise_for_status()
                self._search_backend = "dashboard_proxy"
                return "dashboard_proxy"
        except Exception:
            pass
        raise RuntimeError(f"Cannot reach Wazuh at {self.base_url} — tried direct indexer and dashboard proxy.")

    async def search_alerts(
        self, index_pattern: str, start_time: datetime, end_time: datetime,
        rule_ids: list[str], keywords: list[str], agent_name: str,
        agent_id: str = "", watch_mode: str = "all",
    ) -> Any:
        filters = [{"range": {"@timestamp": {"gte": iso_z(start_time), "lte": iso_z(end_time), "format": "strict_date_optional_time"}}}]
        if agent_id:
            filters.append({"term": {"agent.id": agent_id}})
        elif agent_name:
            filters.append({"match_phrase": {"agent.name": agent_name}})

        query: dict[str, Any] = {"bool": {"filter": filters}}
        if watch_mode == "mapped" and rule_ids:
            should = [{"term": {"rule.id": int(rid) if rid.isdigit() else rid}} for rid in rule_ids]
            query["bool"]["should"] = should
            query["bool"]["minimum_should_match"] = 1

        search_payload = {"size": 500, "sort": [{"@timestamp": {"order": "asc"}}], "query": query}
        backend = await self._resolve_search_backend(index_pattern)
        async with httpx.AsyncClient(verify=self.verify, timeout=30) as client:
            if backend == "dashboard_proxy":
                resp = await client.post(
                    ensure_url(self.base_url, console_proxy_search_path(index_pattern)),
                    json=search_payload, headers=self._dashboard_headers(),
                )
            else:
                resp = await client.post(
                    ensure_url(self.base_url, f"/{index_pattern}/_search"),
                    json=search_payload, headers=self._base_headers(),
                )
            resp.raise_for_status()
            return resp.json()

    async def lookup_agent(self, index_pattern: str, agent_name: str) -> dict[str, str]:
        normalized = normalize_wazuh_agent_name(agent_name)
        if not normalized:
            return {"agent_name": "", "agent_id": ""}
        payload = {
            "size": 1, "sort": [{"@timestamp": {"order": "desc"}}],
            "query": {"bool": {"filter": [{"match_phrase": {"agent.name": normalized}}]}},
        }
        backend = await self._resolve_search_backend(index_pattern)
        async with httpx.AsyncClient(verify=self.verify, timeout=20) as client:
            if backend == "dashboard_proxy":
                resp = await client.post(
                    ensure_url(self.base_url, console_proxy_search_path(index_pattern)),
                    json=payload, headers=self._dashboard_headers(),
                )
            else:
                resp = await client.post(
                    ensure_url(self.base_url, f"/{index_pattern}/_search"),
                    json=payload, headers=self._base_headers(),
                )
            resp.raise_for_status()
            alerts = normalize_alerts(resp.json())
        if not alerts:
            return {"agent_name": normalized, "agent_id": ""}
        latest = alerts[-1]
        return {
            "agent_name": normalize_wazuh_agent_name(latest.get("agent_name", normalized)),
            "agent_id": latest.get("agent_id", ""),
        }

    async def ping(self) -> dict[str, str]:
        backend = await self._resolve_search_backend(self.index_pattern)
        return {
            "backend": backend,
            "base_url": self.base_url,
            "search_path": console_proxy_search_path(self.index_pattern) if backend == "dashboard_proxy" else f"/{self.index_pattern}/_search",
        }


# ---------------------------------------------------------------------------
# Job Registry (in-memory, async-safe)
# ---------------------------------------------------------------------------

class JobRegistry:
    def __init__(self) -> None:
        self._jobs: dict[str, dict[str, Any]] = {}
        self._lock = asyncio.Lock()

    async def create(self, mode: str, title: str) -> str:
        job_id = uuid4().hex
        job = {
            "id": job_id, "mode": mode, "title": title, "state": "queued",
            "created_at": iso_z(utc_now()), "updated_at": iso_z(utc_now()),
            "logs": [], "alerts": [], "error": "", "summary": "",
            "export_name": "", "export_url": "",
            "rule_detection_summary": [],
        }
        async with self._lock:
            self._jobs[job_id] = job
        return job_id

    async def snapshot(self, job_id: str) -> dict[str, Any] | None:
        async with self._lock:
            job = self._jobs.get(job_id)
            return copy.deepcopy(job) if job else None

    async def append_log(self, job_id: str, message: str) -> None:
        async with self._lock:
            job = self._jobs.get(job_id)
            if job:
                job["logs"].append({"timestamp": iso_z(utc_now()), "message": message})
                job["updated_at"] = iso_z(utc_now())

    async def set_state(self, job_id: str, state: str, summary: str = "") -> None:
        async with self._lock:
            job = self._jobs.get(job_id)
            if job:
                job["state"] = state
                if summary:
                    job["summary"] = summary
                job["updated_at"] = iso_z(utc_now())

    async def set_alerts(self, job_id: str, alerts: list[dict]) -> None:
        async with self._lock:
            job = self._jobs.get(job_id)
            if job:
                job["alerts"] = alerts
                job["updated_at"] = iso_z(utc_now())

    async def fail(self, job_id: str, error_message: str) -> None:
        async with self._lock:
            job = self._jobs.get(job_id)
            if job:
                job["state"] = "failed"
                job["error"] = error_message
                job["summary"] = error_message
                job["updated_at"] = iso_z(utc_now())

    async def set_export(self, job_id: str, export_name: str, export_url: str) -> None:
        async with self._lock:
            job = self._jobs.get(job_id)
            if job:
                job["export_name"] = export_name
                job["export_url"] = export_url
                job["updated_at"] = iso_z(utc_now())

    async def set_rule_detection_summary(self, job_id: str, summary: list[dict]) -> None:
        async with self._lock:
            job = self._jobs.get(job_id)
            if job:
                job["rule_detection_summary"] = summary
                job["updated_at"] = iso_z(utc_now())


job_registry = JobRegistry()


# ---------------------------------------------------------------------------
# Catalog & connections
# ---------------------------------------------------------------------------

async def suggest_rules_for_launch(
    monitor_settings: dict[str, Any],
    mode: str,
    ability_id: str = "",
    adversary_id: str = "",
) -> dict[str, Any]:
    """
    Fetch ability data from Caldera and run keyword+MITRE scoring.
    Returns the same shape as rule_mapper.suggest_rules_for_ability().
    """
    client = AsyncCalderaClient(monitor_settings)
    all_abilities_raw = await client.list_all_abilities()
    all_abilities: list[dict] = all_abilities_raw if isinstance(all_abilities_raw, list) else []

    if mode == "ability" and ability_id:
        ability = next((a for a in all_abilities if str(a.get("ability_id", "")) == ability_id), None)
        if not ability:
            return {"rule_ids": [], "rule_details": [], "method": "none"}
        return rule_mapper.suggest_rules_for_ability(ability)

    if mode == "adversary" and adversary_id:
        adversary = await client.get_adversary(adversary_id)
        atomic = adversary.get("atomic_ordering") or []
        ability_ids_in_adv: set[str] = set()
        for item in atomic:
            if isinstance(item, str):
                ability_ids_in_adv.add(item)
            elif isinstance(item, dict):
                ability_ids_in_adv.add(str(item.get("id", "") or item.get("ability_id", "")))
        abilities_for_adv = [a for a in all_abilities if str(a.get("ability_id", "")) in ability_ids_in_adv]
        if not abilities_for_adv:
            return {"rule_ids": [], "rule_details": [], "method": "none"}
        return rule_mapper.suggest_rules_for_abilities(abilities_for_adv)

    return {"rule_ids": [], "rule_details": [], "method": "none"}


async def fetch_catalog(monitor_settings: dict[str, Any], paw: str = "") -> dict[str, Any]:
    client = AsyncCalderaClient(monitor_settings)
    agents = normalize_agents(await client.list_agents())
    selected_paw = paw if any(_same_text(agent.get("paw", ""), paw) for agent in agents) else ""
    if not selected_paw and agents:
        selected_paw = agents[0]["paw"]
    abilities = normalize_abilities(await client.list_abilities_for_agent(selected_paw)) if selected_paw else []
    adversaries = normalize_adversaries(await client.list_adversaries())
    return {
        "agents": agents, "abilities": abilities,
        "adversaries": adversaries, "selected_paw": selected_paw,
    }


async def test_connections(monitor_settings: dict[str, Any]) -> dict[str, Any]:
    await AsyncCalderaClient(monitor_settings).ping()
    wazuh_info = await AsyncWazuhClient(monitor_settings).ping()
    return {"wazuh": wazuh_info}


def resolve_caldera_wait_context(launch_config: dict[str, Any], agents: list[dict[str, Any]]) -> dict[str, str]:
    context = {
        "host": "",
        "group": str(launch_config.get("agent_group") or "").strip(),
        "paw": str(launch_config.get("agent_paw") or "").strip(),
    }
    if context["paw"]:
        for agent in agents:
            if _same_text(agent.get("paw", ""), context["paw"]):
                context["host"] = str(agent.get("host") or "").strip()
                if not context["group"]:
                    context["group"] = str(agent.get("group") or "").strip()
                break
    if not context["host"]:
        context["host"] = str(launch_config.get("wazuh_agent_name") or "").strip()
    return context


async def run_virsh_command(*args: str) -> str:
    if not shutil.which("virsh"):
        raise RuntimeError("virsh command not found in PATH on the backend host.")
    command = ["virsh"]
    uri = app_settings.LIBVIRT_URI.strip()
    if uri:
        command.extend(["-c", uri])
    command.extend(args)
    process = await asyncio.create_subprocess_exec(*command, stdout=PIPE, stderr=PIPE)
    stdout, stderr = await process.communicate()
    if process.returncode != 0:
        raise RuntimeError((stderr.decode("utf-8", errors="ignore") or stdout.decode("utf-8", errors="ignore")).strip())
    return stdout.decode("utf-8", errors="ignore").strip()


async def wait_for_domain_running(
    domain_name: str,
    timeout_seconds: int,
    poll_seconds: int,
) -> str:
    deadline = utc_now() + timedelta(seconds=timeout_seconds)
    last_state = ""
    while utc_now() <= deadline:
        last_state = (await run_virsh_command("domstate", domain_name)).strip().lower()
        if last_state.startswith("running") or last_state.startswith("idle"):
            return last_state
        await asyncio.sleep(max(1, poll_seconds))
    raise RuntimeError(f"Timed out waiting for libvirt domain '{domain_name}' to start. Last state: {last_state or 'unknown'}.")


def find_recent_caldera_agent(
    agents: list[dict[str, Any]],
    expected_host: str,
    expected_group: str,
    not_before: datetime,
) -> dict[str, Any] | None:
    candidates = []
    for agent in agents:
        host = str(agent.get("host") or "").strip()
        group = str(agent.get("group") or "").strip()
        if expected_host and not _same_text(host, expected_host):
            continue
        if expected_group and not _same_text(group, expected_group):
            continue
        candidates.append(agent)
    recent_cutoff = not_before - timedelta(seconds=15)
    candidates.sort(key=lambda item: item.get("last_seen") or datetime.min.replace(tzinfo=timezone.utc), reverse=True)
    for candidate in candidates:
        last_seen = candidate.get("last_seen")
        if last_seen is None or last_seen >= recent_cutoff:
            return candidate
    return None


async def wait_for_caldera_agent_reconnect(
    caldera: "AsyncCalderaClient",
    expected_host: str,
    expected_group: str,
    not_before: datetime,
    timeout_seconds: int,
    poll_seconds: int,
) -> dict[str, Any]:
    if not expected_host and not expected_group:
        raise RuntimeError("Snapshot reset is enabled, but no Caldera host or group is available to confirm agent recovery.")
    deadline = utc_now() + timedelta(seconds=timeout_seconds)
    while utc_now() <= deadline:
        agents = normalize_detailed_agents(await caldera.list_agents())
        match = find_recent_caldera_agent(agents, expected_host, expected_group, not_before)
        if match:
            return match
        await asyncio.sleep(max(1, poll_seconds))
    identity = expected_host or expected_group or "unknown target"
    raise RuntimeError(f"Timed out waiting for Caldera agent recovery after snapshot revert for {identity}.")


async def wait_for_wazuh_agent_ready(
    agent_name: str,
    agent_id: str,
    timeout_seconds: int,
    poll_seconds: int,
) -> dict[str, Any]:
    if not agent_name and not agent_id:
        raise RuntimeError("Snapshot reset is enabled, but no Wazuh agent name or ID is available to confirm agent recovery.")
    wazuh_client = WazuhClient()
    deadline = utc_now() + timedelta(seconds=timeout_seconds)
    normalized_name = normalize_wazuh_agent_name(agent_name)
    normalized_id = extract_wazuh_agent_id(agent_id)
    while utc_now() <= deadline:
        agent: dict[str, Any] | None = None
        if normalized_name:
            agent = await wazuh_client.get_agent_by_name(normalized_name)
        if not agent and normalized_id:
            for item in await wazuh_client.list_agents():
                if str(item.get("id") or "").strip() == normalized_id:
                    agent = item
                    break
        if agent:
            status = str(agent.get("status") or "").strip().lower()
            if not status or status == "active":
                return agent
        await asyncio.sleep(max(1, poll_seconds))
    identity = normalized_name or normalized_id or "unknown agent"
    raise RuntimeError(f"Timed out waiting for Wazuh agent '{identity}' to become active after snapshot revert.")


async def prepare_lab_snapshot_reset(
    job_id: str,
    registry: "JobRegistry",
    caldera: "AsyncCalderaClient",
    launch_config: dict[str, Any],
) -> None:
    snapshot_settings = _build_lab_snapshot_settings()
    if launch_config.get("mode") == "manual" or not snapshot_settings["enabled"]:
        return
    if not snapshot_settings["configured"]:
        raise RuntimeError("Libvirt snapshot reset is enabled, but LIBVIRT_DOMAIN_NAME or LIBVIRT_SNAPSHOT_NAME is not configured.")

    domain_name = snapshot_settings["vm_name"]
    snapshot_name = snapshot_settings["snapshot_name"]
    poll_seconds = snapshot_settings["poll_seconds"]
    domain_timeout = snapshot_settings["domain_timeout_seconds"]
    agent_timeout = snapshot_settings["agent_timeout_seconds"]
    boot_wait = snapshot_settings["boot_wait_seconds"]

    caldera_agents_before = normalize_detailed_agents(await caldera.list_agents())
    wait_context = resolve_caldera_wait_context(launch_config, caldera_agents_before)
    revert_started_at = utc_now()

    await registry.append_log(job_id, f"Lab reset enabled: reverting libvirt domain {domain_name} to snapshot {snapshot_name}.")
    await run_virsh_command("dominfo", domain_name)
    await run_virsh_command("snapshot-info", domain_name, snapshot_name)
    await run_virsh_command("snapshot-revert", domain_name, snapshot_name, "--running", "--force")

    state = await wait_for_domain_running(domain_name, domain_timeout, poll_seconds)
    await registry.append_log(job_id, f"Libvirt domain {domain_name} is {state}.")

    if boot_wait > 0:
        await registry.append_log(job_id, f"Waiting {boot_wait}s for guest services to settle after snapshot revert.")
        await asyncio.sleep(boot_wait)

    recovered_agent = await wait_for_caldera_agent_reconnect(
        caldera,
        wait_context["host"],
        wait_context["group"],
        revert_started_at,
        agent_timeout,
        poll_seconds,
    )
    launch_config["agent_paw"] = str(recovered_agent.get("paw") or launch_config.get("agent_paw") or "").strip()
    if recovered_agent.get("group"):
        launch_config["agent_group"] = str(recovered_agent["group"]).strip()
    await registry.append_log(
        job_id,
        f"Caldera agent recovered: host={recovered_agent.get('host') or '?'} paw={launch_config['agent_paw']} group={launch_config.get('agent_group') or '?'}."
    )

    wazuh_agent_name = normalize_wazuh_agent_name(launch_config.get("wazuh_agent_name", ""))
    wazuh_agent_id = extract_wazuh_agent_id(launch_config.get("wazuh_agent_id", ""))
    if wazuh_agent_name or wazuh_agent_id:
        wazuh_agent = await wait_for_wazuh_agent_ready(wazuh_agent_name, wazuh_agent_id, agent_timeout, poll_seconds)
        launch_config["wazuh_agent_name"] = normalize_wazuh_agent_name(
            wazuh_agent.get("name") or wazuh_agent_name or launch_config.get("wazuh_agent_name", "")
        )
        launch_config["wazuh_agent_id"] = str(wazuh_agent.get("id") or wazuh_agent_id or launch_config.get("wazuh_agent_id", "")).strip()
        await registry.append_log(
            job_id,
            f"Wazuh agent ready: name={launch_config['wazuh_agent_name'] or '?'} id={launch_config['wazuh_agent_id'] or '?'}."
        )
    else:
        await registry.append_log(job_id, "No Wazuh agent name/ID provided, so snapshot recovery did not wait on Wazuh agent registration.")


# ---------------------------------------------------------------------------
# Mapping store (JSON file)
# ---------------------------------------------------------------------------

MAPPINGS_FILE = Path(__file__).resolve().parents[2] / "monitor_mappings.json"


def _load_mappings() -> dict[str, Any]:
    if not MAPPINGS_FILE.exists():
        return {"ability": {}, "adversary": {}}
    try:
        return json.loads(MAPPINGS_FILE.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return {"ability": {}, "adversary": {}}


def _save_mappings(data: dict[str, Any]) -> None:
    MAPPINGS_FILE.write_text(json.dumps(data, indent=2, sort_keys=True), encoding="utf-8")


def get_mapping(mode: str, object_id: str) -> dict[str, Any]:
    mappings = _load_mappings()
    return mappings.get(mode, {}).get(object_id, {})


def save_mapping(mode: str, object_id: str, rule_ids: list[str], keywords: list[str], wazuh_agent_name: str, wazuh_agent_id: str) -> None:
    mappings = _load_mappings()
    mappings.setdefault(mode, {})[object_id] = {
        "rule_ids": rule_ids, "keywords": keywords,
        "wazuh_agent_name": normalize_wazuh_agent_name(wazuh_agent_name),
        "wazuh_agent_id": extract_wazuh_agent_id(wazuh_agent_id),
    }
    _save_mappings(mappings)


# ---------------------------------------------------------------------------
# Export
# ---------------------------------------------------------------------------

def _build_export_name(job: dict, launch_config: dict) -> str:
    started_at = job.get("created_at", "").replace(":", "").replace("-", "").replace("T", "_").replace("Z", "")
    object_id = launch_config.get("ability_id") or launch_config.get("adversary_id") or job.get("title", "")
    target = (
        launch_config.get("agent_paw") or launch_config.get("agent_group")
        or launch_config.get("wazuh_agent_id") or launch_config.get("wazuh_agent_name") or "target"
    )
    return (
        f"{started_at}_{slugify_value(job.get('mode', 'run'))}_"
        f"{slugify_value(object_id, 'object')}_{slugify_value(target, 'target')}_"
        f"{slugify_value(job.get('id', ''), 'job')}.json"
    )


async def write_job_export(job_id: str, monitor_settings: dict, launch_config: dict) -> Path:
    snapshot = await job_registry.snapshot(job_id)
    if not snapshot:
        raise FileNotFoundError(f"Unknown job {job_id}")
    EXPORTS_DIR.mkdir(parents=True, exist_ok=True)
    export_name = _build_export_name(snapshot, launch_config)
    export_path = EXPORTS_DIR / export_name
    payload = {
        "job": {
            "id": snapshot["id"], "mode": snapshot["mode"], "title": snapshot["title"],
            "state": snapshot["state"], "created_at": snapshot["created_at"],
            "updated_at": snapshot["updated_at"], "summary": snapshot["summary"], "error": snapshot["error"],
        },
        "targets": {
            "caldera": build_url(monitor_settings["caldera"]),
            "wazuh": build_url(monitor_settings["wazuh"]),
            "index_pattern": launch_config["index_pattern"],
        },
        "launch_config": launch_config,
        "logs": snapshot.get("logs", []),
        "alerts": snapshot.get("alerts", []),
    }
    export_path.write_text(json.dumps(payload, indent=2, sort_keys=True), encoding="utf-8")
    export_url = f"/api/monitor/jobs/{job_id}/export"
    await job_registry.set_export(job_id, export_name, export_url)
    return export_path


# ---------------------------------------------------------------------------
# Main monitoring loop (runs as asyncio background task)
# ---------------------------------------------------------------------------

async def run_monitor_job(job_id: str, monitor_settings: dict, launch_config: dict) -> None:
    registry = job_registry
    try:
        if launch_config["mode"] == "manual":
            await registry.set_state(job_id, "running", "Monitoring Wazuh alerts without launching CALDERA.")
        else:
            await registry.set_state(job_id, "running", "Launching through MITRE CALDERA and monitoring Wazuh alerts.")
            await registry.append_log(job_id, f"CALDERA target: {build_url(monitor_settings['caldera'])}")
        await registry.append_log(job_id, f"Wazuh target: {build_url(monitor_settings['wazuh'])} index={launch_config['index_pattern']}")

        wazuh = AsyncWazuhClient(monitor_settings)
        caldera = AsyncCalderaClient(monitor_settings) if launch_config["mode"] != "manual" else None

        if caldera:
            await prepare_lab_snapshot_reset(job_id, registry, caldera, launch_config)

        await registry.append_log(job_id, "Running Wazuh preflight.")
        wazuh_info = await wazuh.ping()
        backend_label = "dashboard proxy" if wazuh_info["backend"] == "dashboard_proxy" else "direct indexer"
        await registry.append_log(job_id, f"Wazuh preflight passed via {backend_label}.")

        detection_start = utc_now()
        if launch_config["mode"] == "ability" and caldera:
            response = await caldera.run_ability(
                launch_config["agent_paw"], launch_config["ability_id"],
                launch_config.get("obfuscator", "plain-text"), launch_config.get("facts"),
            )
            await registry.append_log(job_id, f"CALDERA submitted ability {launch_config['ability_id']}.")
            await registry.append_log(job_id, json.dumps(response, indent=2, sort_keys=True) if isinstance(response, (dict, list)) else str(response))
        elif launch_config["mode"] == "adversary" and caldera:
            op_name = "rule-monitor-" + datetime.now().strftime("%Y%m%d-%H%M%S")
            response = await caldera.run_adversary(
                op_name, launch_config["agent_group"], launch_config["adversary_id"],
                launch_config.get("planner", "batch"), launch_config.get("source", "basic"),
                launch_config.get("jitter", "2/8"), launch_config.get("obfuscator", "plain-text"),
            )
            await registry.append_log(job_id, f"CALDERA submitted adversary {launch_config['adversary_id']}.")
            await registry.append_log(job_id, json.dumps(response, indent=2, sort_keys=True) if isinstance(response, (dict, list)) else str(response))
        else:
            await registry.append_log(job_id, "Manual mode — skipping CALDERA launch, watching Wazuh only.")

        detection_end = detection_start + timedelta(seconds=launch_config["window_seconds"])
        deadline = detection_end + timedelta(seconds=launch_config["grace_seconds"])
        await registry.append_log(
            job_id,
            f"Monitoring from {iso_z(detection_start)} to {iso_z(detection_end)} "
            f"with a {launch_config['poll_seconds']}s refresh cadence.",
        )

        seen: dict[str, dict] = {}
        poll_count = 0
        while utc_now() <= deadline:
            query_end = min(utc_now(), detection_end)
            payload = await wazuh.search_alerts(
                launch_config["index_pattern"], detection_start, query_end,
                launch_config.get("rule_ids", []), launch_config.get("keywords", []),
                launch_config.get("wazuh_agent_name", ""), launch_config.get("wazuh_agent_id", ""),
                launch_config.get("watch_mode", "all"),
            )
            poll_count += 1
            previous_total = len(seen)
            for alert in normalize_alerts(payload):
                seen[alert["doc_id"]] = alert
            total = len(seen)
            new = total - previous_total
            await registry.set_alerts(job_id, sorted(seen.values(), key=lambda a: a["timestamp"]))
            label = "mapped detection(s)" if launch_config.get("watch_mode") == "mapped" else "alert(s)"
            await registry.append_log(
                job_id,
                f"Wazuh refresh #{poll_count} at {iso_z(query_end)}: {new} new {label}, {total} total.",
            )
            remaining = (deadline - utc_now()).total_seconds()
            if remaining <= 0:
                break
            await asyncio.sleep(min(launch_config["poll_seconds"], remaining))

        summary = f"Completed. Collected {len(seen)} {label} in the monitoring timeframe."
        await registry.append_log(job_id, summary)
        await registry.set_state(job_id, "completed", summary)

        # --- Detection summary + KPI update ---
        expected_rule_ids = launch_config.get("rule_ids", [])
        watch_mode = launch_config.get("watch_mode", "all")
        if expected_rule_ids and watch_mode == "mapped":
            triggered_rule_ids = {str(a["rule_id"]) for a in seen.values()}
            rule_detection_summary: list[dict] = []
            any_detected = False
            all_detected = True

            for rid in expected_rule_ids:
                detected = str(rid) in triggered_rule_ids
                delay: float | None = None
                if detected:
                    any_detected = True
                    matching = [a for a in seen.values() if str(a["rule_id"]) == str(rid)]
                    if matching:
                        first_ts = min(a["timestamp"] for a in matching)
                        try:
                            first_time = datetime.fromisoformat(first_ts.replace("Z", "+00:00"))
                            delay = max(0.0, (first_time - detection_start).total_seconds())
                        except Exception:
                            delay = None
                else:
                    all_detected = False

                rule_detection_summary.append({
                    "rule_id": str(rid),
                    "status": "DETECTED" if detected else "MISSED",
                    "detection_delay": delay,
                })

            await registry.set_rule_detection_summary(job_id, rule_detection_summary)

            detected_count = sum(1 for r in rule_detection_summary if r["status"] == "DETECTED")
            await registry.append_log(
                job_id,
                f"Detection summary: {detected_count}/{len(rule_detection_summary)} expected rules triggered.",
            )

            # Update KPIs and Run records
            overall_status = "DETECTED" if all_detected else ("PARTIAL" if any_detected else "MISSED")
            technique_id = launch_config.get("technique_id", "").strip()
            tactic = launch_config.get("tactic", "").strip() or None
            run_ids: dict[str, int] = launch_config.get("run_ids", {})

            try:
                async with AsyncSessionLocal() as db:
                    for item in rule_detection_summary:
                        try:
                            rid_int = int(item["rule_id"])
                            await update_rule_kpi(rid_int, item["status"], item["detection_delay"], db)
                        except (ValueError, Exception) as kpi_err:
                            logger.error("Rule KPI update failed for %s: %s", item["rule_id"], kpi_err)

                        run_id = run_ids.get(str(item["rule_id"]))
                        if run_id:
                            try:
                                run_obj = await db.get(Run, run_id)
                                if run_obj:
                                    run_obj.status = item["status"]
                                    run_obj.ended_at = datetime.utcnow()
                                    run_obj.detection_delay_seconds = item["detection_delay"]
                                    run_obj.execution_log = (
                                        f"Monitor job {job_id} — {item['status']}"
                                    )
                                    await db.flush()
                            except Exception as run_err:
                                logger.error("Run record update failed for run_id=%s: %s", run_id, run_err)

                    if technique_id:
                        overall_delay: float | None = None
                        if overall_status in ("DETECTED", "PARTIAL"):
                            delays = [
                                r["detection_delay"]
                                for r in rule_detection_summary
                                if r["detection_delay"] is not None
                            ]
                            overall_delay = sum(delays) / len(delays) if delays else None
                        try:
                            await update_technique_kpi(technique_id, tactic, overall_status, overall_delay, db)
                        except Exception as kpi_err:
                            logger.error("Technique KPI update failed for %s: %s", technique_id, kpi_err)

                    await db.commit()
            except Exception as db_err:
                logger.error("KPI DB session failed: %s", db_err)

        export_path = await write_job_export(job_id, monitor_settings, launch_config)
        await registry.append_log(job_id, f"Export ready: {export_path.name}")
    except Exception as error:
        await registry.fail(job_id, str(error))
        await registry.append_log(job_id, f"Run failed: {error}")
        try:
            await write_job_export(job_id, monitor_settings, launch_config)
        except Exception:
            pass
