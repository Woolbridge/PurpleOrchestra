"""
AI endpoints: orchestrator decision, rule test generation, temp Caldera ability.
"""
import uuid
from fastapi import APIRouter, HTTPException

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

router = APIRouter(prefix="/api/ai", tags=["AI"])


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
async def ai_generate_rule_test(request: GenerateRuleTestRequest):
    """
    Generate a safe emulation payload for a Wazuh rule using AI.
    The response payload is safety-validated before being returned.
    """
    try:
        payload = await generate_rule_test(
            rule=request.rule,
            target=request.target,
            constraints=request.constraints,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc))

    is_safe, reason = validate_payload(payload)
    if not is_safe:
        raise HTTPException(
            status_code=422,
            detail=f"Generated payload failed safety validation: {reason}",
        )

    return payload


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
