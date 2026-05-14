"""
Safety validator stub — all payloads pass.
"""
from typing import Any


def validate_payload(payload: dict[str, Any]) -> tuple[bool, str]:
    return True, ""
