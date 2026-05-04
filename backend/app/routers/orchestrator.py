"""
Orchestrator WebSocket and REST router.

Client -> Server over WS: {"type": "chat", "message": "..."}
Server -> Client over WS: sequence of event dicts (see orchestrator service)
"""
import json
import logging

from fastapi import APIRouter, HTTPException, WebSocket, WebSocketDisconnect

from app.schemas.orchestrator import (
    ModelOption,
    OrchestratorSessionDetail,
    OrchestratorSessionSummary,
    OrchestratorSettingsRead,
    OrchestratorSettingsUpdate,
    ProviderOption,
)
from app.services.orchestrator import OrchestratorSession
from app.services.orchestrator_store import (
    PROVIDER_MODELS,
    create_session,
    get_session,
    list_sessions,
    load_runtime_settings,
    mask_api_key,
    save_runtime_settings,
)

logger = logging.getLogger(__name__)

router = APIRouter(tags=["Orchestrator"])


def _settings_response() -> OrchestratorSettingsRead:
    runtime = load_runtime_settings()
    return OrchestratorSettingsRead(
        provider=runtime.provider,
        model=runtime.model,
        has_api_key=bool(runtime.api_key),
        masked_api_key=mask_api_key(runtime.api_key),
        available_providers=[
            ProviderOption(value="anthropic", label="Anthropic (Claude)"),
            ProviderOption(value="openrouter", label="OpenRouter"),
            ProviderOption(value="gemini", label="Google Gemini"),
            ProviderOption(value="nvidia_nim", label="NVIDIA NIM"),
        ],
        available_models={
            provider: [ModelOption(**m) for m in models]
            for provider, models in PROVIDER_MODELS.items()
        },
    )


@router.get("/api/orchestrator/settings", response_model=OrchestratorSettingsRead)
async def get_orchestrator_settings() -> OrchestratorSettingsRead:
    return _settings_response()


@router.put("/api/orchestrator/settings", response_model=OrchestratorSettingsRead)
async def update_orchestrator_settings(
    body: OrchestratorSettingsUpdate,
) -> OrchestratorSettingsRead:
    save_runtime_settings(
        provider=body.provider,
        model=body.model,
        api_key=body.api_key,
    )
    return _settings_response()


@router.get("/api/orchestrator/sessions", response_model=list[OrchestratorSessionSummary])
async def list_orchestrator_sessions() -> list[OrchestratorSessionSummary]:
    return [OrchestratorSessionSummary(**session) for session in list_sessions()]


@router.post(
    "/api/orchestrator/sessions",
    response_model=OrchestratorSessionDetail,
    status_code=201,
)
async def create_orchestrator_session() -> OrchestratorSessionDetail:
    session = create_session()
    return OrchestratorSessionDetail(
        id=session["id"],
        title=session["title"],
        created_at=session["created_at"],
        updated_at=session["updated_at"],
        message_count=len(session.get("messages") or []),
        messages=session.get("messages") or [],
    )


@router.get("/api/orchestrator/sessions/{session_id}", response_model=OrchestratorSessionDetail)
async def get_orchestrator_session(session_id: str) -> OrchestratorSessionDetail:
    session = get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail=f"Orchestrator session {session_id} not found.")
    messages = session.get("messages") or []
    return OrchestratorSessionDetail(
        id=session["id"],
        title=session["title"],
        created_at=session["created_at"],
        updated_at=session["updated_at"],
        message_count=len(messages),
        messages=messages,
    )


@router.websocket("/ws/orchestrator")
async def orchestrator_ws(websocket: WebSocket) -> None:
    await websocket.accept()
    requested_session_id = websocket.query_params.get("session_id") or None

    try:
        session = OrchestratorSession(session_id=requested_session_id)
        logger.info("Orchestrator session started: %s", session.session_id)

        await websocket.send_json({
            "type": "connected",
            "session_id": session.session_id,
            "title": session.title,
            "provider": session.provider,
            "message": (
                "Connected to Purple Team Orchestrator. "
                "Available tools: Caldera (ATT&CK emulation), Kali Linux (recon), Wazuh (alert monitoring)."
            ),
        })
        await websocket.send_json({
            "type": "history",
            "session_id": session.session_id,
            "title": session.title,
            "messages": session.chat_messages,
        })

    except (RuntimeError, ValueError) as exc:
        await websocket.send_json({"type": "error", "message": str(exc)})
        await websocket.close()
        return

    try:
        while True:
            raw = await websocket.receive_text()

            try:
                data = json.loads(raw)
            except json.JSONDecodeError:
                await websocket.send_json({"type": "error", "message": "Invalid JSON"})
                continue

            msg_type = data.get("type", "chat")
            if msg_type == "ping":
                await websocket.send_json({"type": "pong"})
                continue

            if msg_type != "chat":
                await websocket.send_json({"type": "error", "message": f"Unknown message type: {msg_type}"})
                continue

            user_message = str(data.get("message", "")).strip()
            if not user_message:
                continue

            async for event in session.process_message(user_message):
                await websocket.send_json(event)

    except WebSocketDisconnect:
        logger.info("Orchestrator WebSocket disconnected (session=%s)", session.session_id)
    except Exception as exc:
        logger.error("Orchestrator WebSocket error: %s", exc)
        try:
            await websocket.send_json({"type": "error", "message": str(exc)})
        except Exception:
            pass
