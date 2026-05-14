from __future__ import annotations

from datetime import datetime
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.generated_test import GeneratedTest
from app.models.rule import Rule
from app.models.target import Target


def _normalize_safety_notes(value: Any) -> list[str]:
    if isinstance(value, list):
        return [str(item).strip() for item in value if str(item).strip()]
    if value is None:
        return []
    note = str(value).strip()
    return [note] if note else []


def _stringify_safety_notes(value: Any) -> str:
    return "\n".join(_normalize_safety_notes(value))


def get_safety_note(is_safe: bool, reason: str) -> str:
    if is_safe:
        return reason.strip() or "Passed automated deny-list safety validation."
    return reason.strip() or "Rejected during automated safety validation."


def with_safety_note(
    payload: dict[str, Any] | None,
    note: str | None,
) -> dict[str, Any]:
    merged = dict(payload or {})
    notes = _normalize_safety_notes(merged.get("safety_notes"))
    clean_note = str(note or "").strip()
    if clean_note and clean_note not in notes:
        notes.append(clean_note)
    merged["safety_notes"] = notes
    return merged


def _fallback_safety_notes(status: str) -> str:
    if status == "rejected":
        return "Rejected or blocked during safety review."
    if status == "approved":
        return "Approved during safety review."
    return "Passed automated deny-list safety validation."


def _parse_reviewed_at(value: Any) -> datetime | None:
    if isinstance(value, datetime):
        return value
    if not value:
        return None
    try:
        return datetime.fromisoformat(str(value))
    except ValueError:
        return None


def _serialize_generated_test(
    test: GeneratedTest,
    *,
    rule_title: str | None = None,
    wazuh_rule_id: str | None = None,
    target_name: str | None = None,
) -> dict[str, Any]:
    payload = test.generated_payload_json or {}
    safety_notes = _stringify_safety_notes(payload.get("safety_notes"))
    reviewed_by = str(payload.get("reviewed_by", "")).strip() or None
    reviewed_at = _parse_reviewed_at(payload.get("reviewed_at"))
    return {
        "id": test.id,
        "rule_id": test.rule_id,
        "target_id": test.target_id,
        "generated_command": str(payload.get("command", "")),
        "safety_notes": safety_notes or _fallback_safety_notes(test.safety_review_status),
        "safety_review_status": test.safety_review_status,
        "reviewed_by": reviewed_by,
        "reviewed_at": reviewed_at,
        "created_at": test.created_at,
        "rule_title": rule_title,
        "wazuh_rule_id": wazuh_rule_id,
        "target_name": target_name,
    }


async def create_generated_test(
    *,
    rule_id: int,
    target_id: int,
    generation_prompt: str | None,
    generated_payload_json: dict[str, Any] | None,
    safety_review_status: str,
    generator_model: str | None,
    db: AsyncSession,
) -> dict[str, Any]:
    test = GeneratedTest(
        rule_id=rule_id,
        target_id=target_id,
        generation_prompt=generation_prompt,
        generated_payload_json=generated_payload_json,
        safety_review_status=safety_review_status,
        generator_model=generator_model,
    )
    db.add(test)
    await db.flush()
    return await get_generated_test_by_id(test.id, db)


async def list_generated_tests(
    db: AsyncSession,
    *,
    status: str | None = None,
) -> list[dict[str, Any]]:
    stmt = (
        select(GeneratedTest, Rule.title, Rule.wazuh_rule_id, Target.name)
        .outerjoin(Rule, Rule.id == GeneratedTest.rule_id)
        .outerjoin(Target, Target.id == GeneratedTest.target_id)
        .order_by(GeneratedTest.created_at.desc(), GeneratedTest.id.desc())
    )
    if status:
        stmt = stmt.where(GeneratedTest.safety_review_status == status)

    result = await db.execute(stmt)
    rows = result.all()
    return [
        _serialize_generated_test(test, rule_title=rule_title, wazuh_rule_id=wazuh_rule_id, target_name=target_name)
        for test, rule_title, wazuh_rule_id, target_name in rows
    ]


async def get_generated_test_by_id(
    generated_test_id: int,
    db: AsyncSession,
) -> dict[str, Any] | None:
    stmt = (
        select(GeneratedTest, Rule.title, Rule.wazuh_rule_id, Target.name)
        .outerjoin(Rule, Rule.id == GeneratedTest.rule_id)
        .outerjoin(Target, Target.id == GeneratedTest.target_id)
        .where(GeneratedTest.id == generated_test_id)
    )
    result = await db.execute(stmt)
    row = result.one_or_none()
    if not row:
        return None

    test, rule_title, wazuh_rule_id, target_name = row
    return _serialize_generated_test(test, rule_title=rule_title, wazuh_rule_id=wazuh_rule_id, target_name=target_name)


async def update_generated_test_status(
    generated_test_id: int,
    status: str,
    db: AsyncSession,
    *,
    reason: str | None = None,
) -> dict[str, Any] | None:
    result = await db.execute(
        select(GeneratedTest).where(GeneratedTest.id == generated_test_id)
    )
    test = result.scalar_one_or_none()
    if not test:
        return None

    note: str | None = None
    if status == "approved":
        note = "Approved during manual safety review."
    elif status == "rejected":
        clean_reason = str(reason or "").strip()
        note = (
            f"Rejected during manual safety review: {clean_reason}"
            if clean_reason
            else "Rejected during manual safety review."
        )

    payload = with_safety_note(test.generated_payload_json, note)
    payload["reviewed_by"] = str(payload.get("reviewed_by", "")).strip() or "operator"
    payload["reviewed_at"] = datetime.utcnow().isoformat()
    test.generated_payload_json = payload
    test.safety_review_status = status
    await db.flush()
    return await get_generated_test_by_id(generated_test_id, db)
