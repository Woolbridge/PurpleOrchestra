"""
Parse and validate JSON responses from the LLM.
Raises ValueError on malformed or missing required fields.
"""
import json
import re
from typing import Any


def extract_json_from_text(text: str) -> str:
    """
    Extract a JSON object or array from a text that may contain
    surrounding prose or markdown code fences.
    """
    # Strip markdown fences if present
    fence_match = re.search(r"```(?:json)?\s*([\s\S]*?)```", text, re.IGNORECASE)
    if fence_match:
        return fence_match.group(1).strip()

    # Try to find the first { ... } or [ ... ] block
    brace_match = re.search(r"(\{[\s\S]*\}|\[[\s\S]*\])", text)
    if brace_match:
        return brace_match.group(1).strip()

    return text.strip()


def parse_llm_json(raw: str) -> Any:
    """
    Parse LLM output as JSON. Extracts JSON from prose if needed.
    Raises ValueError if parsing fails.
    """
    cleaned = extract_json_from_text(raw)
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise ValueError(
            f"LLM returned invalid JSON. Parser error: {exc}\nRaw text (first 500 chars): {raw[:500]}"
        ) from exc


def parse_decision(raw: str) -> dict:
    """Parse and validate the orchestrator decision JSON."""
    data = parse_llm_json(raw)
    if not isinstance(data, dict):
        raise ValueError(f"Expected a JSON object from orchestrator, got: {type(data)}")
    required = {"mode"}
    missing = required - data.keys()
    if missing:
        raise ValueError(f"Orchestrator response missing fields: {missing}. Got: {data}")
    if data["mode"] not in ("scenario", "rule"):
        raise ValueError(f"Invalid mode value: {data['mode']!r}")
    return data


def parse_rule_generator(raw: str) -> dict:
    """Parse and validate the rule generator JSON."""
    data = parse_llm_json(raw)
    if not isinstance(data, dict):
        raise ValueError(f"Expected a JSON object from rule generator, got: {type(data)}")
    required = {"platform", "type", "command", "reason"}
    missing = required - data.keys()
    if missing:
        raise ValueError(f"Rule generator response missing fields: {missing}. Got: {data}")
    valid_types = {"command", "powershell_command", "bash_command", "caldera_ability"}
    if data["type"] not in valid_types:
        raise ValueError(f"Invalid command type: {data['type']!r}")
    if not isinstance(data.get("safety_notes"), list):
        data["safety_notes"] = []
    return data


def parse_testability_classification(raw: str) -> dict:
    """Parse and validate the non-automatable classifier JSON."""
    data = parse_llm_json(raw)
    if not isinstance(data, dict):
        raise ValueError("Expected a JSON object from classifier")
    required = {"testability_status", "reason"}
    missing = required - data.keys()
    if missing:
        raise ValueError(f"Classifier response missing fields: {missing}")
    valid_statuses = {"automatable", "partially_automatable", "not_automatable"}
    if data["testability_status"] not in valid_statuses:
        raise ValueError(f"Invalid testability_status: {data['testability_status']!r}")
    return data
