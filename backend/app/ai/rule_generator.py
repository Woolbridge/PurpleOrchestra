"""
Rule-to-payload generator — asks Claude to create a safe emulation command
that would trigger a specific Wazuh rule.
"""
import json
import logging
from typing import Any

import anthropic

from app.config import settings
from app.ai.prompts import (
    RULE_GENERATOR_SYSTEM,
    RULE_GENERATOR_PROMPT,
    RETRY_VARIATION_SYSTEM,
    RETRY_VARIATION_PROMPT,
    NON_AUTOMATABLE_CLASSIFIER_SYSTEM,
    NON_AUTOMATABLE_CLASSIFIER_PROMPT,
)
from app.ai.response_parser import parse_rule_generator, parse_testability_classification

logger = logging.getLogger(__name__)


def _get_client() -> anthropic.AsyncAnthropic:
    return anthropic.AsyncAnthropic(api_key=settings.ANTHROPIC_API_KEY)


async def _generate(system: str, user_prompt: str) -> str:
    client = _get_client()
    response = await client.messages.create(
        model=settings.ANTHROPIC_MODEL,
        system=system,
        messages=[{"role": "user", "content": user_prompt}],
        max_tokens=1024,
        temperature=0.2,
    )
    return response.content[0].text


async def generate_rule_test(
    rule: dict[str, Any],
    target: dict[str, Any],
    constraints: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """
    Generate a safe emulation payload for a Wazuh rule.

    Returns:
        Parsed payload dict: {platform, type, command, reason, safety_notes}

    Raises:
        RuntimeError if generation fails.
    """
    user_prompt = RULE_GENERATOR_PROMPT.format(
        rule=json.dumps(rule, default=str, indent=2),
        target=json.dumps(target, default=str, indent=2),
        constraints=json.dumps(constraints or {}, default=str, indent=2),
    )

    try:
        raw_text = await _generate(RULE_GENERATOR_SYSTEM, user_prompt)
        return parse_rule_generator(raw_text)
    except Exception as exc:
        logger.error("Claude API error in generate_rule_test: %s", exc)
        raise RuntimeError(f"AI payload generation failed: {exc}") from exc


async def generate_retry_variation(
    original_payload: dict[str, Any],
    rule: dict[str, Any],
    execution_result: dict[str, Any],
) -> dict[str, Any]:
    """
    Generate a variation of a payload that previously failed to trigger the rule.
    """
    user_prompt = RETRY_VARIATION_PROMPT.format(
        original_payload=json.dumps(original_payload, default=str, indent=2),
        rule=json.dumps(rule, default=str, indent=2),
        execution_result=json.dumps(execution_result, default=str, indent=2),
    )

    try:
        raw_text = await _generate(RETRY_VARIATION_SYSTEM, user_prompt)
        return parse_rule_generator(raw_text)
    except Exception as exc:
        logger.error("Failed to generate retry variation: %s", exc)
        raise RuntimeError(f"Retry variation generation failed: {exc}") from exc


async def classify_rule_testability(rule: dict[str, Any]) -> dict[str, Any]:
    """
    Ask Claude to classify whether a Wazuh rule can be automatically tested.

    Returns:
        {testability_status, confidence, reason, suggested_approach}
    """
    user_prompt = NON_AUTOMATABLE_CLASSIFIER_PROMPT.format(
        rule=json.dumps(rule, default=str, indent=2)
    )

    try:
        raw_text = await _generate(NON_AUTOMATABLE_CLASSIFIER_SYSTEM, user_prompt)
        return parse_testability_classification(raw_text)
    except Exception as exc:
        logger.warning("Testability classification failed, defaulting to pending: %s", exc)
        return {
            "testability_status": "partially_automatable",
            "confidence": 0.0,
            "reason": f"Classification failed: {exc}",
            "suggested_approach": "Manual review required.",
        }
