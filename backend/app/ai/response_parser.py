"""
Parse and validate JSON responses from the LLM.
Raises ValueError on malformed or missing required fields.
"""
import json
import re
from typing import Any


def _find_outermost_json(text: str) -> str:
    """Find the first complete JSON object/array via brace counting."""
    for open_ch, close_ch in [('{', '}'), ('[', ']')]:
        start = text.find(open_ch)
        if start == -1:
            continue
        depth = 0
        in_string = False
        escape = False
        for i, ch in enumerate(text[start:], start):
            if escape:
                escape = False
                continue
            if ch == '\\' and in_string:
                escape = True
                continue
            if ch == '"':
                in_string = not in_string
                continue
            if not in_string:
                if ch == open_ch:
                    depth += 1
                elif ch == close_ch:
                    depth -= 1
                    if depth == 0:
                        return text[start:i + 1]
    return text


def _repair_json(text: str) -> str:
    """Fix common LLM JSON mistakes."""
    # Remove trailing commas before } or ]
    text = re.sub(r',\s*([}\]])', r'\1', text)
    # Fix invalid JSON escape sequences like \. \$ \( \{ etc.
    # Valid JSON escapes: \" \\ \/ \b \f \n \r \t \uXXXX
    text = re.sub(r'(?<!\\)\\([^"\\/bfnrtu\n\r])', r'\1', text)
    return text


def extract_json_from_text(text: str) -> str:
    """
    Extract a JSON object or array from text that may contain
    surrounding prose or markdown code fences.
    """
    fence_match = re.search(r"```(?:json)?\s*([\s\S]*?)```", text, re.IGNORECASE)
    if fence_match:
        candidate = fence_match.group(1).strip()
        return _repair_json(_find_outermost_json(candidate))
    return _repair_json(_find_outermost_json(text))


def parse_llm_json(raw: str) -> Any:
    """
    Parse LLM output as JSON. Extracts JSON from prose if needed.
    Raises ValueError if parsing fails.
    """
    cleaned = extract_json_from_text(raw)
    try:
        return json.loads(cleaned, strict=False)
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
    # Normalize command: strip whitespace, collapse literal newlines to spaces
    data["command"] = str(data["command"]).strip().replace("\r\n", " ").replace("\n", " ").replace("\r", " ")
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
