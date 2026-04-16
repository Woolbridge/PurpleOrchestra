"""
AI endpoints: orchestrator decision, rule test generation, temp Caldera ability.
"""
import json
import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.schemas.ai import (
    DecideRequest,
    DecideResponse,
    GenerateRuleTestRequest,
    GenerateRuleTestResponse,
    GenerateTempAbilityRequest,
    GenerateTempAbilityResponse,
)
from app.ai.decision_engine import decide_next_action
from app.ai.rule_generator import generate_rule_test
from app.ai.safety_validator import validate_payload
from app.services import generated_test as generated_test_service
from app.services.rule import get_rule_by_id
from app.services.target import get_target_by_id

router = APIRouter(prefix="/api/ai", tags=["AI"])


def _parse_id(value: object) -> int:
    try:
        return int(value or 0)
    except (TypeError, ValueError):
        return 0


@router.post("/decide", response_model=DecideResponse)
async def ai_decide(request: DecideRequest):
    """
    Ask the AI orchestrator to decide the next best purple team action.
    """
    context = {
        "targets": request.targets,
        "scenarios": request.scenarios,
        "rules": request.rules,
        "kpis": request.kpis,
        "recent_runs": request.recent_runs,
    }
    try:
        decision = await decide_next_action(context)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"AI decision failed: {exc}")
    return decision


@router.post("/generate-rule-test", response_model=GenerateRuleTestResponse)
async def ai_generate_rule_test(
    request: GenerateRuleTestRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Generate a safe emulation payload for a Wazuh rule and queue it for review.
    """
    rule_id = request.rule_id or _parse_id(request.rule.get("id"))
    target_id = request.target_id or _parse_id(request.target.get("id"))
    if not rule_id or not target_id:
        raise HTTPException(
            status_code=422,
            detail="rule_id and target_id are required to queue a generated test.",
        )

    rule = await get_rule_by_id(rule_id, db)
    if not rule:
        raise HTTPException(status_code=404, detail=f"Rule {rule_id} not found.")

    target = await get_target_by_id(target_id, db)
    if not target:
        raise HTTPException(status_code=404, detail=f"Target {target_id} not found.")

    try:
        payload = await generate_rule_test(
            rule=request.rule,
            target=request.target,
            constraints=request.constraints,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc))

    is_safe, reason = validate_payload(payload)
    payload = generated_test_service.with_safety_note(
        payload,
        generated_test_service.get_safety_note(is_safe, reason),
    )
    if not is_safe:
        raise HTTPException(
            status_code=422,
            detail=f"Generated payload failed safety validation: {reason}",
        )

    generation_prompt = json.dumps(
        {
            "rule": request.rule,
            "target": request.target,
            "constraints": request.constraints,
        },
        default=str,
        indent=2,
    )
    queued_test = await generated_test_service.create_generated_test(
        rule_id=rule_id,
        target_id=target_id,
        generation_prompt=generation_prompt,
        generated_payload_json=payload,
        safety_review_status="pending",
        generator_model=settings.ANTHROPIC_MODEL,
        db=db,
    )
    queued_test["rule_title"] = rule.title
    queued_test["target_name"] = target.name
    return GenerateRuleTestResponse(**queued_test)


@router.post("/generate-temp-ability", response_model=GenerateTempAbilityResponse)
async def ai_generate_temp_ability(request: GenerateTempAbilityRequest):
    """
    Build a Caldera ability payload from a command and upload it to Caldera.
    """
    from app.integrations.caldera import CalderaClient

    caldera_payload = {
        "ability_id": str(uuid.uuid4()),
        "name": request.name,
        "description": request.description,
        "tactic": "purple-team",
        "technique_id": request.technique_id or "T0000",
        "technique_name": request.description,
        "executors": [
            {
                "name": request.executor,
                "platform": request.platform,
                "command": request.command,
            }
        ],
    }

    # Safety check on the command
    dummy_payload = {"type": "bash_command", "command": request.command}
    is_safe, reason = validate_payload(dummy_payload)
    if not is_safe:
        raise HTTPException(
            status_code=422,
            detail=f"Command failed safety validation: {reason}",
        )

    caldera = CalderaClient()
    try:
        result = await caldera.create_ability(caldera_payload)
        ability_id = result.get("ability_id") or caldera_payload["ability_id"]
        return GenerateTempAbilityResponse(
            ability_id=ability_id,
            caldera_payload=caldera_payload,
            message=f"Ability '{request.name}' created in Caldera with id {ability_id}.",
        )
    except RuntimeError as exc:
        # Return the payload even if Caldera upload failed, so caller can retry
        return GenerateTempAbilityResponse(
            ability_id=None,
            caldera_payload=caldera_payload,
            message=f"Caldera upload failed: {exc}. Payload returned for manual upload.",
        )
