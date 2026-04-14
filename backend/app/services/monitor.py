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
import urllib.parse
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any
from uuid import uuid4

import httpx

from app.config import settings as app_settings

logger = logging.getLogger(__name__)

EXPORTS_DIR = Path(__file__).resolve().parents[2] / "exports"
DEFAULT_INDEX = "wazuh-alerts-*"
ABILITY_WINDOW_SECONDS = 300
ADVERSARY_WINDOW_SECONDS = 600
MANUAL_WINDOW_SECONDS = 60
MONITOR_POLL_SECONDS = 10
MONITOR_GRACE_SECONDS = 10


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
    agents = []
    for item in unwrap_collection(payload):
        if not isinstance(item, dict):
            continue
        paw = str(item.get("paw") or item.get("id") or item.get("agent_id") or "").strip()
        if not paw:
            continue
        host = str(item.get("host") or item.get("hostname") or "").strip()
        group = str(item.get("group") or item.get("group_name") or "").strip()
        display = (host or paw) + f" [{paw}]"
        if group:
            display += f" group={group}"
        agents.append({"paw": paw, "host": host, "group": group, "display": display})
    return sorted(agents, key=lambda a: a["display"].lower())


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
        abilities.append({"ability_id": ability_id, "name": name, "display": display})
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


job_registry = JobRegistry()


# ---------------------------------------------------------------------------
# Catalog & connections
# ---------------------------------------------------------------------------

async def fetch_catalog(monitor_settings: dict[str, Any], paw: str = "") -> dict[str, Any]:
    client = AsyncCalderaClient(monitor_settings)
    agents = normalize_agents(await client.list_agents())
    selected_paw = paw or (agents[0]["paw"] if agents else "")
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
        export_path = await write_job_export(job_id, monitor_settings, launch_config)
        await registry.append_log(job_id, f"Export ready: {export_path.name}")
    except Exception as error:
        await registry.fail(job_id, str(error))
        await registry.append_log(job_id, f"Run failed: {error}")
        try:
            await write_job_export(job_id, monitor_settings, launch_config)
        except Exception:
            pass
