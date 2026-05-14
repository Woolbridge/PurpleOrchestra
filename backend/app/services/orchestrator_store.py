from __future__ import annotations

import json
import re
import uuid
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Literal

from app.config import settings

OrchestratorProvider = Literal["anthropic", "openrouter", "gemini", "nvidia_nim"]

DEFAULT_SESSION_TITLE = "New orchestration chat"
OPENROUTER_PROVIDER: OrchestratorProvider = "openrouter"
ANTHROPIC_PROVIDER: OrchestratorProvider = "anthropic"
GEMINI_PROVIDER: OrchestratorProvider = "gemini"
NVIDIA_NIM_PROVIDER: OrchestratorProvider = "nvidia_nim"

PROVIDER_MODELS: dict[str, list[dict[str, str]]] = {
    "anthropic": [
        {"value": "claude-sonnet-4-6", "label": "Claude Sonnet 4.6"},
        {"value": "claude-opus-4-7", "label": "Claude Opus 4.7"},
        {"value": "claude-haiku-4-5-20251001", "label": "Claude Haiku 4.5"},
    ],
    "openrouter": [
        {"value": "anthropic/claude-sonnet-4.5", "label": "Claude Sonnet 4.5"},
        {"value": "anthropic/claude-opus-4.5", "label": "Claude Opus 4.5"},
        {"value": "google/gemini-2.5-pro", "label": "Gemini 2.5 Pro"},
        {"value": "google/gemini-2.0-flash", "label": "Gemini 2.0 Flash"},
        {"value": "meta-llama/llama-3.3-70b-instruct", "label": "Llama 3.3 70B"},
        {"value": "mistralai/mistral-large", "label": "Mistral Large"},
        {"value": "deepseek/deepseek-r1", "label": "DeepSeek R1"},
    ],
    "gemini": [
        {"value": "gemini-2.5-pro", "label": "Gemini 2.5 Pro"},
        {"value": "gemini-2.0-flash", "label": "Gemini 2.0 Flash"},
        {"value": "gemini-1.5-pro", "label": "Gemini 1.5 Pro"},
        {"value": "gemini-1.5-flash", "label": "Gemini 1.5 Flash"},
    ],
    "nvidia_nim": [
        {"value": "meta/llama-3.3-70b-instruct", "label": "Llama 3.3 70B"},
        {"value": "nvidia/llama-3.1-nemotron-70b-instruct", "label": "Nemotron 70B"},
        {"value": "mistralai/mistral-large-2-instruct", "label": "Mistral Large 2"},
        {"value": "google/gemma-3-27b-it", "label": "Gemma 3 27B"},
    ],
}

_BACKEND_ROOT = Path(__file__).resolve().parents[2]
_DATA_DIR = _BACKEND_ROOT / "orchestrator_data"
_SESSIONS_DIR = _DATA_DIR / "sessions"
_SETTINGS_PATH = _DATA_DIR / "settings.json"
_SAFE_SESSION_ID = re.compile(r"^[A-Za-z0-9_-]+$")


@dataclass(slots=True)
class RuntimeOrchestratorSettings:
    provider: OrchestratorProvider
    model: str
    api_key: str


def _ensure_storage_dirs() -> None:
    _SESSIONS_DIR.mkdir(parents=True, exist_ok=True)


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


def _isoformat(value: datetime | None = None) -> str:
    dt = value or _utc_now()
    return dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")


def _looks_like_openrouter_key(value: str) -> bool:
    return str(value or "").strip().startswith("sk-or-v1-")


def _detect_default_provider() -> OrchestratorProvider:
    base_url = str(settings.ANTHROPIC_BASE_URL or "").strip().lower()
    auth_token = str(settings.ANTHROPIC_AUTH_TOKEN or "").strip()
    api_key = str(settings.ANTHROPIC_API_KEY or "").strip()
    if auth_token and "openrouter.ai" in base_url:
        return OPENROUTER_PROVIDER
    if _looks_like_openrouter_key(api_key):
        return OPENROUTER_PROVIDER
    return NVIDIA_NIM_PROVIDER


def _default_api_key() -> str:
    return str(settings.ANTHROPIC_AUTH_TOKEN or settings.ANTHROPIC_API_KEY or "").strip()


def _load_json(path: Path, default: Any) -> Any:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return default
    except json.JSONDecodeError:
        return default


def _write_json(path: Path, payload: Any) -> None:
    _ensure_storage_dirs()
    path.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")


def _session_path(session_id: str) -> Path:
    session_id = str(session_id or "").strip()
    if not session_id or not _SAFE_SESSION_ID.fullmatch(session_id):
        raise ValueError("Invalid orchestrator session ID.")
    return _SESSIONS_DIR / f"{session_id}.json"


def generate_session_title(text: str) -> str:
    cleaned = " ".join(str(text or "").split())
    if not cleaned:
        return DEFAULT_SESSION_TITLE
    if len(cleaned) <= 60:
        return cleaned
    return f"{cleaned[:57].rstrip()}..."


def mask_api_key(api_key: str) -> str:
    key = str(api_key or "").strip()
    if not key:
        return ""
    if len(key) <= 8:
        return "*" * len(key)
    return f"{key[:4]}{'*' * max(4, len(key) - 8)}{key[-4:]}"


def load_runtime_settings() -> RuntimeOrchestratorSettings:
    stored = _load_json(_SETTINGS_PATH, {})
    provider = stored.get("provider") or _detect_default_provider()
    _all_providers = {ANTHROPIC_PROVIDER, OPENROUTER_PROVIDER, GEMINI_PROVIDER, NVIDIA_NIM_PROVIDER}
    if provider not in _all_providers:
        provider = _detect_default_provider()

    model = str(stored.get("model") or settings.ANTHROPIC_MODEL or "claude-sonnet-4-6").strip()
    api_key = str(stored.get("api_key") or _default_api_key()).strip()
    if provider == ANTHROPIC_PROVIDER and _looks_like_openrouter_key(api_key):
        provider = OPENROUTER_PROVIDER

    return RuntimeOrchestratorSettings(
        provider=provider,
        model=model,
        api_key=api_key,
    )


def save_runtime_settings(
    provider: str,
    model: str,
    api_key: str | None = None,
) -> RuntimeOrchestratorSettings:
    current = load_runtime_settings()
    resolved_api_key = str(api_key or "").strip() or current.api_key
    payload = {
        "provider": provider,
        "model": model.strip(),
        "api_key": resolved_api_key,
        "updated_at": _isoformat(),
    }
    _write_json(_SETTINGS_PATH, payload)
    return RuntimeOrchestratorSettings(
        provider=provider,
        model=model.strip(),
        api_key=resolved_api_key,
    )


def create_session(title: str | None = None) -> dict[str, Any]:
    session_id = uuid.uuid4().hex[:12]
    now = _isoformat()
    payload = {
        "id": session_id,
        "title": str(title or DEFAULT_SESSION_TITLE).strip() or DEFAULT_SESSION_TITLE,
        "created_at": now,
        "updated_at": now,
        "messages": [],
        "model_messages": [],
    }
    save_session(payload)
    return payload


def get_session(session_id: str) -> dict[str, Any] | None:
    path = _session_path(session_id)
    payload = _load_json(path, None)
    if not payload:
        return None
    payload.setdefault("id", session_id)
    payload.setdefault("title", DEFAULT_SESSION_TITLE)
    payload.setdefault("created_at", _isoformat())
    payload.setdefault("updated_at", payload["created_at"])
    payload.setdefault("messages", [])
    payload.setdefault("model_messages", [])
    return payload


def save_session(payload: dict[str, Any]) -> dict[str, Any]:
    session_id = str(payload.get("id") or "").strip()
    path = _session_path(session_id)
    now = _isoformat()
    payload = {
        "id": session_id,
        "title": str(payload.get("title") or DEFAULT_SESSION_TITLE).strip() or DEFAULT_SESSION_TITLE,
        "created_at": payload.get("created_at") or now,
        "updated_at": now,
        "messages": payload.get("messages") or [],
        "model_messages": payload.get("model_messages") or [],
        "oai_messages": payload.get("oai_messages") or [],
    }
    _write_json(path, payload)
    return payload


def list_sessions() -> list[dict[str, Any]]:
    _ensure_storage_dirs()
    sessions: list[dict[str, Any]] = []
    for path in _SESSIONS_DIR.glob("*.json"):
        payload = _load_json(path, None)
        if not payload:
            continue
        messages = payload.get("messages") or []
        sessions.append({
            "id": payload.get("id") or path.stem,
            "title": payload.get("title") or DEFAULT_SESSION_TITLE,
            "created_at": payload.get("created_at") or _isoformat(),
            "updated_at": payload.get("updated_at") or payload.get("created_at") or _isoformat(),
            "message_count": len(messages),
        })
    sessions.sort(key=lambda item: item.get("updated_at") or "", reverse=True)
    return sessions
