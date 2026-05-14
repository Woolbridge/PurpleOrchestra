"""
Interactive orchestration service.

Wraps Claude (Anthropic) with Caldera, Kali, and Wazuh tool-use so an operator can
chat their way through purple-team operations in real time.

Event stream emitted by OrchestratorSession.process_message():
  {"type": "thinking"}
  {"type": "tool_call",   "call_id": str, "name": str, "args": dict}
  {"type": "tool_result", "call_id": str, "name": str, "success": bool, "output": any}
  {"type": "assistant_message", "content": str}
  {"type": "done"}
  {"type": "error", "message": str}
"""
from __future__ import annotations

import asyncio
import json
import logging
import re
import uuid
from collections.abc import AsyncGenerator
from datetime import datetime, timedelta
from typing import Any

import anthropic
import openai

from app.config import settings
from app.database import AsyncSessionLocal
from app.integrations.caldera import CalderaClient
from app.integrations.kali import KaliExecutor
from app.integrations.wazuh import WazuhClient
from app.models.rule import Rule
from app.models.run import Run
from app.services.kpi import update_rule_kpi
from app.services.orchestrator_store import (
    DEFAULT_SESSION_TITLE,
    RuntimeOrchestratorSettings,
    create_session,
    generate_session_title,
    get_session,
    load_runtime_settings,
    save_session,
)

logger = logging.getLogger(__name__)
OPENROUTER_ANTHROPIC_BASE_URL = "https://openrouter.ai/api/v1"
GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai/"
NVIDIA_NIM_BASE_URL = "https://integrate.api.nvidia.com/v1"
_OPENAI_COMPAT_PROVIDERS = frozenset({"gemini", "nvidia_nim"})

_SYSTEM_PROMPT = """You are an AI-powered purple team orchestration assistant for a Wazuh security platform.
Your job is to coordinate authorized attack emulations to validate Wazuh detection rules.

## Lab Environment
- **Caldera**: ATT&CK adversary emulation framework with connected agents (pawns) on Windows/Linux targets.
- **Kali Linux**: External attack node accessible via SSH. Use for network recon (nmap, nuclei, nettacker).
- **Wazuh**: SIEM collecting security events from all agents. Query it to verify detections.

## Your Responsibilities
1. Help plan and execute authorized attack simulations
2. Run Caldera operations to emulate ATT&CK techniques on target machines
3. Execute Kali Linux commands for network reconnaissance and testing
4. Query Wazuh alerts to verify that attacks are being detected
5. Provide clear analysis: what fired, what didn't, and why

## Workflow
- When asked to run something, first check available agents/abilities if you need to
- After executing an attack, always check Wazuh alerts to confirm detection
- Report detection status clearly (detected / missed / partial)
- Suggest improvements if detection was missed

## Custom Ability Creation
- If no existing Caldera ability matches the scenario, use caldera_create_ability to build one on the fly
- Write minimal, targeted commands â€” prefer single-line commands; avoid destructive actions unless explicitly asked
- Always clean up ad-hoc abilities with caldera_delete_ability after the operation completes
- Match platform to the agent: linux agents use sh, windows agents use psh (PowerShell)
- Workflow: caldera_create_ability â†’ caldera_run_ability â†’ wazuh_search_alerts â†’ caldera_delete_ability

## Run Tracking
- When you know the rule_id and target_id you are testing, call create_test_run BEFORE executing the attack
- After calling wazuh_search_alerts, call update_test_run with the final status (DETECTED/PARTIAL/MISSED/EXECUTION_FAILED)
- This persists results to the platform database so they appear in the Runs and KPI tabs
- If you don't know the rule_id or target_id, skip run tracking and note it in your response

## Safety Rules
- Only run commands relevant to the authorized testing scope
- Never attempt to pivot outside the lab environment
"""


def _make_tools() -> list[dict[str, Any]]:
    """Build Claude tool declarations for all available integrations."""
    return [
        {
            "name": "caldera_list_agents",
            "description": (
                "List all Caldera agents (pawns) currently connected to the C2 server. "
                "Returns paw ID, hostname, platform (windows/linux), group, and last seen time."
            ),
            "input_schema": {
                "type": "object",
                "properties": {},
                "required": [],
            },
        },
        {
            "name": "caldera_list_abilities",
            "description": (
                "List available ATT&CK abilities in Caldera. "
                "Optionally filter by tactic (e.g. 'discovery', 'execution', 'persistence', "
                "'lateral-movement', 'collection', 'exfiltration', 'impact')."
            ),
            "input_schema": {
                "type": "object",
                "properties": {
                    "tactic": {
                        "type": "string",
                        "description": "ATT&CK tactic name to filter by (optional)",
                    },
                    "limit": {
                        "type": "integer",
                        "description": "Max abilities to return (default: 20, max: 50)",
                    },
                },
                "required": [],
            },
        },
        {
            "name": "caldera_run_ability",
            "description": (
                "Execute a Caldera ability on a specific agent. "
                "Creates a temporary adversary + operation, waits for completion, "
                "and returns the operation result."
            ),
            "input_schema": {
                "type": "object",
                "properties": {
                    "paw": {
                        "type": "string",
                        "description": "Caldera agent paw (ID) to run the ability on",
                    },
                    "ability_id": {
                        "type": "string",
                        "description": "Ability UUID to execute",
                    },
                    "operation_name": {
                        "type": "string",
                        "description": "Optional display name for this operation",
                    },
                },
                "required": ["paw", "ability_id"],
            },
        },
        {
            "name": "kali_execute",
            "description": (
                "Execute a shell command on the Kali Linux attack node via SSH. "
                "Ideal for network recon: nmap, nuclei, nettacker, curl, dig, whois. "
                "Commands are safety-checked before execution."
            ),
            "input_schema": {
                "type": "object",
                "properties": {
                    "command": {
                        "type": "string",
                        "description": "Shell command to run on Kali Linux",
                    },
                },
                "required": ["command"],
            },
        },
        {
            "name": "wazuh_search_alerts",
            "description": (
                "Search Wazuh SIEM for recent security alerts. "
                "Always call this after running an attack to check if Wazuh detected it."
            ),
            "input_schema": {
                "type": "object",
                "properties": {
                    "agent_name": {
                        "type": "string",
                        "description": "Wazuh agent name to filter by (leave empty for all agents)",
                    },
                    "minutes_back": {
                        "type": "integer",
                        "description": "How many minutes back to search (default: 5)",
                    },
                    "rule_ids": {
                        "type": "array",
                        "items": {"type": "string"},
                        "description": "Specific Wazuh rule IDs to filter (optional)",
                    },
                },
                "required": [],
            },
        },
        {
            "name": "caldera_health_check",
            "description": "Check if the Caldera C2 server is reachable.",
            "input_schema": {
                "type": "object",
                "properties": {},
                "required": [],
            },
        },
        {
            "name": "kali_health_check",
            "description": "Check if the Kali Linux node is reachable via SSH.",
            "input_schema": {
                "type": "object",
                "properties": {},
                "required": [],
            },
        },
        {
            "name": "caldera_create_ability",
            "description": (
                "Create a custom Caldera ability with a specific shell command. "
                "Use this when no existing ability fits the attack scenario â€” write the command yourself. "
                "Returns the ability_id which can then be passed to caldera_run_ability. "
                "Always clean up ad-hoc abilities with caldera_delete_ability after the operation."
            ),
            "input_schema": {
                "type": "object",
                "properties": {
                    "name": {
                        "type": "string",
                        "description": "Short descriptive ability name",
                    },
                    "description": {
                        "type": "string",
                        "description": "What this ability does",
                    },
                    "tactic": {
                        "type": "string",
                        "description": "MITRE ATT&CK tactic (e.g. 'discovery', 'execution', 'persistence', 'collection')",
                    },
                    "technique_id": {
                        "type": "string",
                        "description": "MITRE ATT&CK technique ID (e.g. T1082)",
                    },
                    "technique_name": {
                        "type": "string",
                        "description": "MITRE ATT&CK technique name (e.g. System Information Discovery)",
                    },
                    "platform": {
                        "type": "string",
                        "enum": ["linux", "windows"],
                        "description": "Target agent platform",
                    },
                    "command": {
                        "type": "string",
                        "description": "Shell command to execute. Use sh syntax for linux, psh (PowerShell) for windows.",
                    },
                },
                "required": ["name", "tactic", "technique_id", "technique_name", "platform", "command"],
            },
        },
        {
            "name": "caldera_delete_ability",
            "description": (
                "Delete a custom ability from Caldera. "
                "Call this after running ad-hoc abilities created with caldera_create_ability."
            ),
            "input_schema": {
                "type": "object",
                "properties": {
                    "ability_id": {
                        "type": "string",
                        "description": "Ability UUID to delete",
                    },
                },
                "required": ["ability_id"],
            },
        },
        {
            "name": "create_test_run",
            "description": (
                "Create a test run record in the platform database to track this test execution. "
                "Call this BEFORE executing an attack when you know which rule (rule_id) and target (target_id) you are testing. "
                "Returns a run_id to pass to update_test_run when the test is complete."
            ),
            "input_schema": {
                "type": "object",
                "properties": {
                    "rule_id": {
                        "type": "integer",
                        "description": "Database ID of the Wazuh rule being tested",
                    },
                    "target_id": {
                        "type": "integer",
                        "description": "Database ID of the target machine",
                    },
                    "notes": {
                        "type": "string",
                        "description": "Optional notes about this test (e.g. ability name, technique)",
                    },
                },
                "required": ["rule_id", "target_id"],
            },
        },
        {
            "name": "update_test_run",
            "description": (
                "Update a test run record with the final result after checking Wazuh alerts. "
                "Always call this after wazuh_search_alerts to record whether the attack was detected. "
                "Status: DETECTED (alert fired), PARTIAL (some rules fired), MISSED (no alert), EXECUTION_FAILED (attack did not run)."
            ),
            "input_schema": {
                "type": "object",
                "properties": {
                    "run_id": {
                        "type": "integer",
                        "description": "Run ID returned by create_test_run",
                    },
                    "status": {
                        "type": "string",
                        "enum": ["DETECTED", "PARTIAL", "MISSED", "EXECUTION_FAILED"],
                        "description": "Final detection outcome",
                    },
                    "detection_delay_seconds": {
                        "type": "number",
                        "description": "Seconds between attack execution and first Wazuh alert (omit if not detected)",
                    },
                    "notes": {
                        "type": "string",
                        "description": "Brief summary of findings",
                    },
                },
                "required": ["run_id", "status"],
            },
        },
    ]


def _make_oai_tools() -> list[dict[str, Any]]:
    """Convert Anthropic tool declarations to OpenAI function-calling format."""
    return [
        {
            "type": "function",
            "function": {
                "name": t["name"],
                "description": t["description"],
                "parameters": t["input_schema"],
            },
        }
        for t in _make_tools()
    ]


def _resolve_provider_config(runtime: RuntimeOrchestratorSettings) -> tuple[dict[str, Any], bool]:
    api_key = str(runtime.api_key or "").strip()
    if not api_key:
        raise RuntimeError(
            "The orchestrator API key is not configured. Open the orchestrator settings to add one."
        )

    if runtime.provider == "openrouter":
        return {
            "api_key": api_key,
            "base_url": OPENROUTER_ANTHROPIC_BASE_URL,
            "default_headers": {
                "HTTP-Referer": "http://localhost:4200",
                "X-Title": "Purple Team Platform Orchestrator",
            },
        }, True

    if runtime.provider == "gemini":
        return {"api_key": api_key, "base_url": GEMINI_BASE_URL}, False

    if runtime.provider == "nvidia_nim":
        return {"api_key": api_key, "base_url": NVIDIA_NIM_BASE_URL}, False

    return {"api_key": api_key}, False


def _resolve_model_name(raw_model: str, use_openrouter: bool) -> str:
    model = str(raw_model or "").strip() or "claude-sonnet-4-6"
    if not use_openrouter:
        return model
    if "/" in model:
        return model

    alias_map = {
        "claude-sonnet-4-6": "anthropic/claude-sonnet-4.5",
        "claude-sonnet-4.6": "anthropic/claude-sonnet-4.5",
        "claude-opus-4-1": "anthropic/claude-opus-4.1",
        "claude-opus-4.1": "anthropic/claude-opus-4.1",
        "claude-haiku-4-5": "anthropic/claude-3.5-haiku",
        "claude-haiku-4.5": "anthropic/claude-3.5-haiku",
    }
    if model in alias_map:
        return alias_map[model]

    normalized = re.sub(r"-(\d+)-(\d+)$", r"-\1.\2", model)
    return f"anthropic/{normalized}"


async def _dispatch_tool(name: str, args: dict[str, Any]) -> Any:
    """Route a Claude tool call to the correct integration."""
    if name == "caldera_list_agents":
        client = CalderaClient()
        agents = await client.list_agents()
        return [
            {
                "paw": a.get("paw"),
                "host": a.get("host"),
                "platform": a.get("platform"),
                "group": a.get("group"),
                "last_seen": a.get("last_seen"),
                "trusted": a.get("trusted"),
            }
            for a in agents
        ]

    if name == "caldera_list_abilities":
        client = CalderaClient()
        abilities = await client.list_abilities()
        tactic_filter = str(args.get("tactic", "")).lower().strip()
        limit = min(int(args.get("limit", 20)), 50)
        if tactic_filter:
            abilities = [a for a in abilities if str(a.get("tactic", "")).lower() == tactic_filter]
        return [
            {
                "ability_id": a.get("ability_id"),
                "name": a.get("name"),
                "tactic": a.get("tactic"),
                "technique_id": a.get("technique_id"),
                "description": str(a.get("description") or "")[:120],
            }
            for a in abilities[:limit]
        ]

    if name == "caldera_run_ability":
        paw = args["paw"]
        ability_id = args["ability_id"]
        op_name = str(args.get("operation_name") or f"orch-{uuid.uuid4().hex[:6]}")
        client = CalderaClient()
        op = await client.run_ability(paw, ability_id, op_name)
        op_id = op.get("id") or op.get("operation_id")
        if op_id:
            final = await client.wait_for_operation(op_id, timeout_seconds=120)
            return final or op
        return op

    if name == "kali_execute":
        command = str(args["command"]).strip()
        executor = KaliExecutor()
        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(None, executor.execute_command, command)

    if name == "wazuh_search_alerts":
        agent_name = str(args.get("agent_name") or "").strip()
        minutes_back = max(1, int(args.get("minutes_back") or 5))
        rule_ids = list(args.get("rule_ids") or [])
        end_time = datetime.utcnow()
        start_time = end_time - timedelta(minutes=minutes_back)
        client = WazuhClient()
        alerts = await client.get_alerts(
            agent_name=agent_name if agent_name else "*",
            start_time=start_time,
            end_time=end_time,
            rule_ids=rule_ids if rule_ids else None,
        )
        simplified = [
            {
                "timestamp": a.get("timestamp"),
                "agent": a.get("agent", {}).get("name"),
                "rule_id": a.get("rule", {}).get("id"),
                "description": a.get("rule", {}).get("description"),
                "level": a.get("rule", {}).get("level"),
            }
            for a in alerts[:50]
        ]
        return {"count": len(simplified), "alerts": simplified}

    if name == "caldera_health_check":
        client = CalderaClient()
        ok = await client.health_check()
        return {"status": "ok" if ok else "unreachable", "url": settings.CALDERA_BASE_URL}

    if name == "kali_health_check":
        executor = KaliExecutor()
        loop = asyncio.get_event_loop()
        ok = await loop.run_in_executor(None, executor.health_check)
        return {"status": "ok" if ok else "unreachable", "host": f"{settings.KALI_HOST}:{settings.KALI_PORT}"}

    if name == "caldera_create_ability":
        platform = str(args["platform"]).lower()
        executor_name = "psh" if platform == "windows" else "sh"
        payload = {
            "name": str(args["name"]),
            "description": str(args.get("description") or args["name"]),
            "tactic": str(args["tactic"]),
            "technique_id": str(args["technique_id"]),
            "technique_name": str(args["technique_name"]),
            "executors": [
                {
                    "name": executor_name,
                    "platform": platform,
                    "command": str(args["command"]),
                }
            ],
        }
        client = CalderaClient()
        result = await client.create_ability(payload)
        return {
            "ability_id": result.get("ability_id"),
            "name": result.get("name"),
            "tactic": result.get("tactic"),
            "platform": platform,
            "executor": executor_name,
            "note": "Use caldera_run_ability with this ability_id, then caldera_delete_ability to clean up.",
        }

    if name == "caldera_delete_ability":
        client = CalderaClient()
        ok = await client.delete_ability(str(args["ability_id"]))
        return {"deleted": ok, "ability_id": args["ability_id"]}

    if name == "create_test_run":
        rule_id = int(args["rule_id"])
        target_id = int(args["target_id"])
        notes = str(args.get("notes") or "Created via Orchestrator")
        async with AsyncSessionLocal() as db:
            run = Run(
                run_uuid=str(uuid.uuid4()),
                mode="rule",
                rule_id=rule_id,
                target_id=target_id,
                status="RUNNING",
                started_at=datetime.utcnow(),
                notes=notes,
            )
            db.add(run)
            await db.flush()
            await db.refresh(run)
            run_id = run.id
            await db.commit()
        return {"run_id": run_id, "status": "RUNNING", "message": "Call update_test_run when done."}

    if name == "update_test_run":
        run_id = int(args["run_id"])
        status = str(args["status"]).upper()
        if status not in ("DETECTED", "PARTIAL", "MISSED", "EXECUTION_FAILED"):
            return {"error": f"Invalid status: {status}. Use DETECTED, PARTIAL, MISSED, or EXECUTION_FAILED."}
        detection_delay = args.get("detection_delay_seconds")
        notes = str(args.get("notes") or "")
        async with AsyncSessionLocal() as db:
            run = await db.get(Run, run_id)
            if not run:
                return {"error": f"Run {run_id} not found"}
            run.status = status
            run.ended_at = datetime.utcnow()
            if detection_delay is not None:
                run.detection_delay_seconds = float(detection_delay)
            if notes:
                run.notes = notes
            await db.flush()
            if status in ("DETECTED", "PARTIAL", "MISSED") and run.rule_id:
                try:
                    rule_obj = await db.get(Rule, run.rule_id)
                    if rule_obj:
                        delay = float(detection_delay) if detection_delay is not None else None
                        await update_rule_kpi(int(rule_obj.wazuh_rule_id), status, delay, db)
                except Exception as kpi_err:
                    logger.error("KPI update failed in update_test_run for run %s: %s", run_id, kpi_err)
            await db.commit()
        return {"run_id": run_id, "status": status, "updated": True}

    raise ValueError(f"Unknown tool: {name}")


class OrchestratorSession:
    """
    Stateful Claude chat session with tool-use for a single WebSocket connection.

    Each WebSocket connection creates one OrchestratorSession. The session keeps
    the full conversation history so Claude has context across multiple turns.
    """

    def __init__(self, session_id: str | None = None) -> None:
        runtime_settings = load_runtime_settings()
        client_kwargs, use_openrouter = _resolve_provider_config(runtime_settings)
        self.provider = runtime_settings.provider
        self._is_oai_compat = self.provider in _OPENAI_COMPAT_PROVIDERS
        self._model = _resolve_model_name(runtime_settings.model, use_openrouter)
        self._tools = _make_tools()

        if self._is_oai_compat:
            self._ant_client: anthropic.AsyncAnthropic | None = None
            self._oai_client: openai.AsyncOpenAI | None = openai.AsyncOpenAI(**client_kwargs)
        else:
            self._ant_client = anthropic.AsyncAnthropic(**client_kwargs)
            self._oai_client = None

        payload = get_session(session_id) if session_id else None
        if session_id and payload is None:
            raise ValueError(f"Orchestrator session {session_id} was not found.")
        payload = payload or create_session()

        self.session_id = str(payload["id"])
        self.title = str(payload.get("title") or DEFAULT_SESSION_TITLE)
        self.created_at = str(payload.get("created_at") or "")
        self._messages: list[dict[str, Any]] = list(payload.get("model_messages") or [])
        self._oai_messages: list[dict[str, Any]] = list(payload.get("oai_messages") or [])
        self._chat_messages: list[dict[str, Any]] = list(payload.get("messages") or [])

    @property
    def chat_messages(self) -> list[dict[str, Any]]:
        return self._chat_messages

    def _serialize_json(self, value: Any) -> Any:
        return json.loads(json.dumps(value, default=str))

    def _serialize_response_blocks(self, blocks: Any) -> list[dict[str, Any]]:
        serialized: list[dict[str, Any]] = []
        for block in blocks:
            if hasattr(block, "model_dump"):
                payload = block.model_dump()
            elif isinstance(block, dict):
                payload = dict(block)
            else:
                payload = {}
                for attr in ("type", "text", "id", "name", "input"):
                    if hasattr(block, attr):
                        payload[attr] = getattr(block, attr)
            serialized.append(self._serialize_json(payload))
        return serialized

    def _extract_text(self, blocks: Any) -> str:
        parts: list[str] = []
        for block in blocks:
            if isinstance(block, dict):
                if block.get("type") == "text" and block.get("text"):
                    parts.append(str(block["text"]))
                continue
            if getattr(block, "type", None) == "text" and getattr(block, "text", None):
                parts.append(str(block.text))
                continue
            if hasattr(block, "text") and getattr(block, "text", None):
                parts.append(str(block.text))
        return "".join(parts).strip()

    def _append_chat_message(
        self,
        role: str,
        content: str,
        *,
        tool_calls: list[dict[str, Any]] | None = None,
    ) -> dict[str, Any]:
        message = {
            "id": uuid.uuid4().hex,
            "role": role,
            "content": content,
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "toolCalls": tool_calls or [],
        }
        self._chat_messages.append(message)
        return message

    def _maybe_update_title_from(self, user_message: str) -> None:
        if self.title != DEFAULT_SESSION_TITLE:
            return
        if any(msg.get("role") == "user" for msg in self._chat_messages):
            return
        self.title = generate_session_title(user_message)

    def _persist_session(self) -> None:
        save_session({
            "id": self.session_id,
            "title": self.title,
            "created_at": self.created_at,
            "messages": self._chat_messages,
            "model_messages": self._messages,
            "oai_messages": self._oai_messages,
        })

    async def process_message(
        self,
        user_message: str,
    ) -> AsyncGenerator[dict[str, Any], None]:
        """
        Send a user message and yield real-time events as the model responds and
        calls tools. Routes to Anthropic SDK or OpenAI-compatible SDK based on provider.
        """
        yield {"type": "thinking"}

        self._maybe_update_title_from(user_message)
        self._append_chat_message("user", user_message)
        self._persist_session()

        try:
            text = ""
            assistant_chat: dict[str, Any] | None = None

            def ensure_assistant_chat() -> dict[str, Any]:
                nonlocal assistant_chat
                if assistant_chat is None:
                    assistant_chat = self._append_chat_message("assistant", "", tool_calls=[])
                return assistant_chat

            if self._is_oai_compat:
                # â”€â”€ OpenAI-compatible path (Gemini, NVIDIA NIM) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
                assert self._oai_client is not None
                self._oai_messages.append({"role": "user", "content": user_message})
                self._persist_session()
                oai_tools = _make_oai_tools()
                oai_response = None

                for _ in range(10):
                    oai_response = await self._oai_client.chat.completions.create(
                        model=self._model,
                        messages=[{"role": "system", "content": _SYSTEM_PROMPT}] + self._oai_messages,
                        tools=oai_tools,
                        tool_choice="auto",
                        max_tokens=settings.ORCHESTRATOR_MAX_TOKENS,
                        temperature=0.3,
                    )
                    choice = oai_response.choices[0]

                    assistant_msg: dict[str, Any] = {
                        "role": "assistant",
                        "content": choice.message.content or "",
                    }
                    if choice.message.tool_calls:
                        assistant_msg["tool_calls"] = [
                            {
                                "id": tc.id,
                                "type": "function",
                                "function": {
                                    "name": tc.function.name,
                                    "arguments": tc.function.arguments,
                                },
                            }
                            for tc in choice.message.tool_calls
                        ]
                    self._oai_messages.append(assistant_msg)

                    if choice.finish_reason != "tool_calls" or not choice.message.tool_calls:
                        break

                    tool_results_msgs: list[dict[str, Any]] = []
                    for tc in choice.message.tool_calls:
                        name = tc.function.name
                        args: dict[str, Any] = json.loads(tc.function.arguments or "{}")
                        call_id = tc.id

                        assistant_message = ensure_assistant_chat()
                        tool_call = {
                            "callId": call_id,
                            "name": name,
                            "args": args,
                            "status": "calling",
                            "expanded": False,
                        }
                        assistant_message["toolCalls"].append(tool_call)
                        self._persist_session()
                        yield {"type": "tool_call", "call_id": call_id, "name": name, "args": args}

                        try:
                            result = await _dispatch_tool(name, args)
                            tool_call["result"] = result
                            tool_call["success"] = True
                            tool_call["status"] = "done"
                            yield {"type": "tool_result", "call_id": call_id, "name": name, "success": True, "output": result}
                            tool_results_msgs.append({
                                "role": "tool",
                                "tool_call_id": call_id,
                                "content": json.dumps(result, default=str),
                            })
                        except Exception as exc:
                            err = str(exc)
                            logger.warning("Tool %s failed: %s", name, err)
                            tool_call["result"] = err
                            tool_call["success"] = False
                            tool_call["status"] = "error"
                            yield {"type": "tool_result", "call_id": call_id, "name": name, "success": False, "output": err}
                            tool_results_msgs.append({
                                "role": "tool",
                                "tool_call_id": call_id,
                                "content": json.dumps({"error": err}),
                            })
                        self._persist_session()

                    self._oai_messages.extend(tool_results_msgs)
                    self._persist_session()

                text = (oai_response.choices[0].message.content if oai_response else "") or ""
                text = text.strip()

            else:
                # â”€â”€ Anthropic path (anthropic, openrouter) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
                assert self._ant_client is not None
                self._messages.append({"role": "user", "content": user_message})
                self._persist_session()
                ant_response = None

                for _ in range(10):
                    ant_response = await self._ant_client.messages.create(
                        model=self._model,
                        system=_SYSTEM_PROMPT,
                        messages=self._messages,
                        tools=self._tools,
                        max_tokens=settings.ORCHESTRATOR_MAX_TOKENS,
                        temperature=0.3,
                    )

                    self._messages.append({
                        "role": "assistant",
                        "content": self._serialize_response_blocks(ant_response.content),
                    })

                    if ant_response.stop_reason != "tool_use":
                        break

                    tool_result_content: list[dict[str, Any]] = []

                    for block in ant_response.content:
                        if block.type != "tool_use":
                            continue

                        call_id = block.id
                        name = block.name
                        args = block.input or {}

                        assistant_message = ensure_assistant_chat()
                        tool_call = {
                            "callId": call_id,
                            "name": name,
                            "args": args,
                            "status": "calling",
                            "expanded": False,
                        }
                        assistant_message["toolCalls"].append(tool_call)
                        self._persist_session()
                        yield {"type": "tool_call", "call_id": call_id, "name": name, "args": args}

                        try:
                            result = await _dispatch_tool(name, args)
                            tool_call["result"] = result
                            tool_call["success"] = True
                            tool_call["status"] = "done"
                            yield {"type": "tool_result", "call_id": call_id, "name": name, "success": True, "output": result}
                            tool_result_content.append({
                                "type": "tool_result",
                                "tool_use_id": call_id,
                                "content": json.dumps(result, default=str),
                            })
                        except Exception as exc:
                            err = str(exc)
                            logger.warning("Tool %s failed: %s", name, err)
                            tool_call["result"] = err
                            tool_call["success"] = False
                            tool_call["status"] = "error"
                            yield {"type": "tool_result", "call_id": call_id, "name": name, "success": False, "output": err}
                            tool_result_content.append({
                                "type": "tool_result",
                                "tool_use_id": call_id,
                                "content": json.dumps({"error": err}),
                                "is_error": True,
                            })
                        self._persist_session()

                    self._messages.append({"role": "user", "content": tool_result_content})
                    self._persist_session()

                text = self._extract_text(ant_response.content if ant_response else [])

            if not text:
                text = "Operations completed. Review the tool results above."

            assistant_message = ensure_assistant_chat()
            assistant_message["content"] = text
            self._persist_session()

            yield {"type": "assistant_message", "content": text}
            yield {"type": "done", "session_id": self.session_id, "title": self.title}

        except anthropic.AuthenticationError as exc:
            logger.error("Orchestrator auth error (session=%s): %s", self.session_id, exc)
            message = str(exc)
            if "invalid x-api-key" in message.lower():
                message = (
                    "The orchestrator AI key was rejected by the provider. "
                    "Open the orchestrator settings to switch provider, API key, or model, "
                    "then reconnect and try again. "
                    f"Provider said: {exc}"
                )
            self._append_chat_message("error", message)
            self._persist_session()
            yield {"type": "error", "message": message}
        except anthropic.PermissionDeniedError as exc:
            logger.error("Orchestrator permission error (session=%s): %s", self.session_id, exc)
            message = str(exc)
            if "requires more credits" in message.lower():
                message = (
                    "The orchestrator provider accepted the API key, but the current account does not "
                    "have enough credits for this request. Open the orchestrator settings to switch "
                    "provider, API key, or model and then reconnect. "
                    f"Provider said: {exc}"
                )
            self._append_chat_message("error", message)
            self._persist_session()
            yield {"type": "error", "message": message}
        except openai.AuthenticationError as exc:
            logger.error("Orchestrator OAI auth error (session=%s): %s", self.session_id, exc)
            message = (
                "The API key was rejected by the provider. "
                "Open the orchestrator settings to update your key. "
                f"Provider said: {exc}"
            )
            self._append_chat_message("error", message)
            self._persist_session()
            yield {"type": "error", "message": message}
        except Exception as exc:
            logger.error("OrchestratorSession error (session=%s): %s", self.session_id, exc)
            message = str(exc)
            self._append_chat_message("error", message)
            self._persist_session()
            yield {"type": "error", "message": message}


