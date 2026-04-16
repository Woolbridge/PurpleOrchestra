"""
Run orchestration service.
Handles both scenario mode and rule mode execution flows.
"""
import asyncio
import json
import logging
import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.models.run import Run
from app.models.alert import ObservedAlert
from app.models.generated_test import GeneratedTest

logger = logging.getLogger(__name__)

# Terminal run statuses
TERMINAL_STATUSES = {
    "DETECTED",
    "PARTIAL",
    "MISSED",
    "EXECUTION_FAILED",
    "ENV_NOT_COMPATIBLE",
    "REJECTED_BY_SAFETY_FILTER",
    "NOT_TESTABLE_AUTOMATICALLY",
}


# ---------------------------------------------------------------------------
# Rule execution helpers
# ---------------------------------------------------------------------------

NETWORK_RECON_HINTS = ("nmap", "nuclei", "nettacker", "masscan")


def _normalize_platform(value: Any) -> str:
    return str(value or "").strip().lower()


def _infer_caldera_executor(payload: dict[str, Any], target_platform: str) -> str:
    cmd_type = str(payload.get("type", "")).lower()
    command = str(payload.get("command", "")).lower()

    if _normalize_platform(target_platform) == "windows":
        if cmd_type == "powershell_command" or "powershell" in command or "pwsh" in command:
            return "psh"
        return "cmd"

    if cmd_type == "bash_command" or "bash" in command:
        return "bash"
    return "sh"


def _build_temp_caldera_ability_payload(
    rule: Any,
    target: Any,
    payload: dict[str, Any],
) -> dict[str, Any]:
    platform = _normalize_platform(target.platform) or _normalize_platform(payload.get("platform"))
    executor = _infer_caldera_executor(payload, platform)
    tactic = "execution"
    if rule.mapped_technique:
        technique_name = rule.title
    else:
        technique_name = rule.title

    return {
        "ability_id": str(uuid.uuid4()),
        "name": f"Rule Validation - {rule.wazuh_rule_id}",
        "description": (
            f"Temporary ability generated for Wazuh rule validation: "
            f"{rule.wazuh_rule_id} - {rule.title}"
        ),
        "tactic": tactic,
        "technique_id": rule.mapped_technique or "T0000",
        "technique_name": technique_name,
        "executors": [
            {
                "name": executor,
                "platform": platform or "linux",
                "command": payload.get("command", ""),
            }
        ],
    }


def _choose_rule_execution_path(target: Any, payload: dict[str, Any]) -> str:
    """
    Return the preferred execution path for a generated rule payload.

    - Prefer Caldera for host-local Windows/Linux execution when a pawn exists.
    - Use Kali for explicit external recon tools.
    - Otherwise mark the execution path unsupported rather than running the
      command on the wrong machine.
    """
    command = str(payload.get("command", "")).lower()
    target_platform = _normalize_platform(target.platform)

    if any(hint in command for hint in NETWORK_RECON_HINTS) or target_platform == "network":
        return "kali"

    if target.caldera_paw and target_platform in {"windows", "linux"}:
        return "caldera"

    return "unsupported"


def _build_rule_generation_context(rule: Any) -> dict[str, Any]:
    return {
        "wazuh_rule_id": rule.wazuh_rule_id,
        "title": rule.title,
        "description": rule.description,
        "groups": rule.groups_json,
        "level": rule.level,
        "platform": rule.platform,
        "mapped_technique": rule.mapped_technique,
    }


def _build_target_generation_context(target: Any) -> dict[str, Any]:
    return {
        "name": target.name,
        "ip": target.ip,
        "platform": target.platform,
        "features": target.features_json,
    }


def _apply_payload_safety_notes(
    payload: dict[str, Any],
    *,
    is_safe: bool,
    reason: str,
) -> dict[str, Any]:
    from app.services import generated_test as generated_test_service

    return generated_test_service.with_safety_note(
        payload,
        generated_test_service.get_safety_note(is_safe, reason),
    )


async def _create_rule_run_record(
    rule_id: int,
    target_id: int,
    db: AsyncSession,
) -> Run:
    run = Run(
        run_uuid=str(uuid.uuid4()),
        mode="rule",
        rule_id=rule_id,
        target_id=target_id,
        status="RUNNING",
        started_at=datetime.utcnow(),
    )
    db.add(run)
    await db.flush()
    await db.refresh(run)
    return run


async def _ensure_rule_testability(
    rule: Any,
    rule_id: int,
    db: AsyncSession,
    execution_log_parts: list[str],
) -> str:
    from app.ai.rule_generator import classify_rule_testability
    from app.schemas.rule import RuleUpdate
    from app.services.rule import update_rule

    if rule.testability_status == "pending":
        classification = await classify_rule_testability(_build_rule_generation_context(rule))
        new_status = classification.get("testability_status", "partially_automatable")
        await update_rule(rule_id, RuleUpdate(testability_status=new_status), db)
        rule.testability_status = new_status
        execution_log_parts.append(f"Testability classified: {new_status}")
    return rule.testability_status


async def _execute_rule_payload(
    *,
    run: Run,
    rule: Any,
    target: Any,
    payload: dict[str, Any],
    db: AsyncSession,
    execution_log_parts: list[str],
    execution_start: datetime,
) -> None:
    from app.integrations.caldera import CalderaClient
    from app.integrations.kali import KaliExecutor
    from app.integrations.wazuh import WazuhClient
    from app.services.kpi import update_rule_kpi, update_technique_kpi

    execution_log_parts.append("Safety validation: PASSED")

    execution_path = _choose_rule_execution_path(target, payload)
    execution_log_parts.append(f"Execution path selected: {execution_path}")

    if execution_path == "caldera":
        caldera = CalderaClient()
        temp_ability = _build_temp_caldera_ability_payload(rule, target, payload)
        created_ability = await caldera.create_ability(temp_ability)
        ability_id = (
            created_ability.get("ability_id")
            or created_ability.get("id")
            or temp_ability["ability_id"]
        )
        execution_log_parts.append(f"Temporary Caldera ability created: {ability_id}")

        operation = await caldera.run_ability(
            paw=target.caldera_paw,
            ability_id=ability_id,
            operation_name=f"rule-{rule.wazuh_rule_id}-{uuid.uuid4().hex[:8]}",
        )
        op_id = operation.get("id") or operation.get("operation_id", "")
        execution_log_parts.append(f"Caldera operation started: {op_id}")

        final_op = await caldera.wait_for_operation(
            op_id,
            timeout_seconds=settings.DETECTION_WINDOW_SECONDS + 30,
        )
        execution_log_parts.append(
            f"Caldera operation final state: {final_op.get('state') if final_op else 'unknown'}"
        )

        deleted = await caldera.delete_ability(ability_id)
        execution_log_parts.append(
            f"Temporary Caldera ability cleanup: {'deleted' if deleted else 'left in place'}"
        )

    elif execution_path == "kali":
        kali = KaliExecutor()
        command = payload.get("command", "")
        cmd_type = payload.get("type", "bash_command")

        if cmd_type == "powershell_command":
            result = kali.execute_powershell(command)
        else:
            result = kali.execute_command(command)

        execution_log_parts.append(
            f"Execution rc={result['returncode']}\n"
            f"STDOUT: {result['stdout'][:1000]}\n"
            f"STDERR: {result['stderr'][:500]}"
        )

        if not result["success"] and result["returncode"] != 0:
            execution_log_parts.append(
                "NOTE: command returned non-zero exit code; proceeding with Wazuh check."
            )

    else:
        run.status = "ENV_NOT_COMPATIBLE"
        run.ended_at = datetime.utcnow()
        run.notes = (
            "No valid execution path is available for this generated payload. "
            "Host-local rule tests require a Caldera pawn, while Kali is reserved "
            "for external recon-style commands."
        )
        run.execution_log = "\n".join(execution_log_parts)
        await db.flush()
        return

    await asyncio.sleep(settings.DETECTION_WINDOW_SECONDS)

    wazuh = WazuhClient()
    end_time = datetime.utcnow()
    agent_name = target.wazuh_agent_name or target.name

    expected_detection: dict[str, Any] = {
        "strategy": "rule_exact",
        "rule_id": rule.wazuh_rule_id,
        "partial_rule_ids": [],
    }
    if rule.groups_json:
        expected_detection["groups"] = rule.groups_json

    alerts = await wazuh.get_alerts(
        agent_name=agent_name,
        start_time=execution_start,
        end_time=end_time,
        rule_ids=[rule.wazuh_rule_id],
    )
    execution_log_parts.append(f"Wazuh alerts found: {len(alerts)}")

    status = evaluate_alerts(run, alerts, expected_detection)

    detection_delay: float | None = None
    if status in ("DETECTED", "PARTIAL") and alerts:
        first_ts_str = alerts[0].get("timestamp")
        if first_ts_str:
            try:
                first_ts = datetime.fromisoformat(first_ts_str.replace("Z", "+00:00"))
                detection_delay = (first_ts - execution_start).total_seconds()
            except (ValueError, TypeError):
                pass

    run.status = status
    run.ended_at = end_time
    run.detection_delay_seconds = detection_delay
    run.execution_log = "\n".join(execution_log_parts)
    await db.flush()

    await _persist_alerts(run.id, alerts, db)

    await update_rule_kpi(
        rule_id=run.rule_id,
        run_status=status,
        detection_delay=detection_delay,
        db=db,
    )
    if rule.mapped_technique:
        await update_technique_kpi(
            technique_id=rule.mapped_technique,
            tactic=None,
            run_status=status,
            detection_delay=detection_delay,
            db=db,
        )


# ---------------------------------------------------------------------------
# Alert evaluation strategies
# ---------------------------------------------------------------------------

def evaluate_alerts(
    run: Run,
    alerts: list[dict[str, Any]],
    expected_detection: dict[str, Any] | None,
) -> str:
    """
    Compare observed Wazuh alerts against the expected detection specification.

    Strategies (from expected_detection_json):
      - rule_exact: alerts must include the exact rule_id
      - rule_any_of: alerts must include at least one of the listed rule_ids
      - group_match: alerts must include at least one of the listed groups
      - rule_or_group: rule_exact OR group_match
      - min_alerts: at least N alerts observed (any rule)

    Returns one of: DETECTED | PARTIAL | MISSED
    """
    if not alerts:
        return "MISSED"

    if not expected_detection:
        # No expectation defined — any alert counts as DETECTED
        return "DETECTED" if alerts else "MISSED"

    strategy = expected_detection.get("strategy", "rule_exact")
    expected_rule_id = str(expected_detection.get("rule_id", ""))
    expected_rule_ids = [str(r) for r in expected_detection.get("rule_ids", [])]
    expected_groups = expected_detection.get("groups", [])
    min_alerts = int(expected_detection.get("min_alerts", 1))
    partial_rule_ids = [str(r) for r in expected_detection.get("partial_rule_ids", [])]

    observed_rule_ids = [str(a.get("rule", {}).get("id", "")) for a in alerts]
    observed_groups: list[str] = []
    for a in alerts:
        observed_groups.extend(a.get("rule", {}).get("groups", []))

    def _check_rule_exact() -> bool:
        return expected_rule_id in observed_rule_ids

    def _check_rule_any_of() -> bool:
        return bool(set(expected_rule_ids) & set(observed_rule_ids))

    def _check_group_match() -> bool:
        return bool(set(expected_groups) & set(observed_groups))

    def _check_min_alerts() -> bool:
        return len(alerts) >= min_alerts

    def _check_partial() -> bool:
        return bool(set(partial_rule_ids) & set(observed_rule_ids))

    matched = False

    if strategy == "rule_exact":
        matched = _check_rule_exact()
    elif strategy == "rule_any_of":
        matched = _check_rule_any_of()
    elif strategy == "group_match":
        matched = _check_group_match()
    elif strategy == "rule_or_group":
        matched = _check_rule_exact() or _check_group_match()
    elif strategy == "min_alerts":
        matched = _check_min_alerts()
    else:
        # Unknown strategy — fall back to any alert
        matched = bool(alerts)

    if matched:
        return "DETECTED"

    # Check for partial match
    if partial_rule_ids and _check_partial():
        return "PARTIAL"

    return "MISSED"


# ---------------------------------------------------------------------------
# Alert persistence
# ---------------------------------------------------------------------------

async def _persist_alerts(
    run_id: int,
    alerts: list[dict[str, Any]],
    db: AsyncSession,
) -> None:
    """Store observed alerts linked to the run."""
    for raw in alerts:
        rule = raw.get("rule", {})
        ts_str = raw.get("timestamp")
        ts = None
        if ts_str:
            try:
                ts = datetime.fromisoformat(ts_str.replace("Z", "+00:00"))
            except (ValueError, TypeError):
                pass

        observed = ObservedAlert(
            run_id=run_id,
            wazuh_rule_id=str(rule.get("id", "")),
            rule_level=rule.get("level"),
            rule_groups_json=rule.get("groups", []),
            alert_timestamp=ts,
            raw_json=raw,
        )
        db.add(observed)
    await db.flush()


# ---------------------------------------------------------------------------
# Run query helpers
# ---------------------------------------------------------------------------

async def get_all_runs(db: AsyncSession) -> list[Run]:
    result = await db.execute(select(Run).order_by(Run.started_at.desc()))
    return list(result.scalars().all())


async def get_run_by_uuid(run_uuid: str, db: AsyncSession) -> Run | None:
    result = await db.execute(select(Run).where(Run.run_uuid == run_uuid))
    return result.scalar_one_or_none()


async def get_run_by_id(run_id: int, db: AsyncSession) -> Run | None:
    result = await db.execute(select(Run).where(Run.id == run_id))
    return result.scalar_one_or_none()


# ---------------------------------------------------------------------------
# Scenario run
# ---------------------------------------------------------------------------

async def create_scenario_run(
    scenario_id: int,
    target_id: int,
    db: AsyncSession,
) -> Run:
    """
    Full scenario-mode run lifecycle:
    1. Validate compatibility
    2. Create run record (PENDING)
    3. Execute via Caldera or Kali
    4. Wait detection window
    5. Query Wazuh
    6. Evaluate alerts
    7. Update run status and KPIs
    """
    from app.services.scenario import get_scenario_by_id
    from app.services.target import get_target_by_id
    from app.services.kpi import update_rule_kpi, update_technique_kpi
    from app.integrations.wazuh import WazuhClient
    from app.integrations.caldera import CalderaClient
    from app.integrations.kali import KaliExecutor

    scenario = await get_scenario_by_id(scenario_id, db)
    if not scenario:
        raise ValueError(f"Scenario {scenario_id} not found.")

    target = await get_target_by_id(target_id, db)
    if not target:
        raise ValueError(f"Target {target_id} not found.")

    # Compatibility check
    if scenario.platform and target.platform:
        if scenario.platform.lower() not in target.platform.lower():
            run = Run(
                run_uuid=str(uuid.uuid4()),
                mode="scenario",
                scenario_id=scenario_id,
                target_id=target_id,
                status="ENV_NOT_COMPATIBLE",
                notes=f"Scenario platform '{scenario.platform}' incompatible with target platform '{target.platform}'.",
            )
            db.add(run)
            await db.flush()
            await db.refresh(run)
            return run

    # Create the run record
    run = Run(
        run_uuid=str(uuid.uuid4()),
        mode="scenario",
        scenario_id=scenario_id,
        target_id=target_id,
        status="RUNNING",
        started_at=datetime.utcnow(),
    )
    db.add(run)
    await db.flush()
    await db.refresh(run)

    execution_log_parts: list[str] = []
    execution_start = datetime.utcnow()

    try:
        payload = scenario.execution_payload_json or {}
        executor_type = scenario.executor_type or "kali"

        if executor_type == "caldera":
            caldera = CalderaClient()
            ability_id = payload.get("ability_id")
            paw = target.caldera_paw
            if not ability_id or not paw:
                run.status = "EXECUTION_FAILED"
                run.notes = "Missing ability_id or caldera_paw."
                run.ended_at = datetime.utcnow()
                await db.flush()
                return run

            operation = await caldera.run_ability(paw=paw, ability_id=ability_id)
            op_id = operation.get("id") or operation.get("operation_id", "")
            execution_log_parts.append(f"Caldera operation started: {op_id}")

            # Wait for operation to finish
            final_op = await caldera.wait_for_operation(
                op_id, timeout_seconds=settings.DETECTION_WINDOW_SECONDS + 30
            )
            execution_log_parts.append(
                f"Caldera operation final state: {final_op.get('state') if final_op else 'unknown'}"
            )

        elif executor_type in ("kali", "script"):
            kali = KaliExecutor()
            command = payload.get("command", "")
            if not command:
                run.status = "EXECUTION_FAILED"
                run.notes = "No command in execution_payload_json."
                run.ended_at = datetime.utcnow()
                await db.flush()
                return run

            result = kali.execute_command(command)
            execution_log_parts.append(
                f"Command: {command}\nReturn code: {result['returncode']}\n"
                f"STDOUT: {result['stdout'][:1000]}\nSTDERR: {result['stderr'][:500]}"
            )
            if not result["success"]:
                execution_log_parts.append("WARNING: command returned non-zero exit code.")

        else:
            run.status = "EXECUTION_FAILED"
            run.notes = f"Unknown executor_type: {executor_type}"
            run.ended_at = datetime.utcnow()
            await db.flush()
            return run

        # Wait for Wazuh to ingest alerts
        await asyncio.sleep(settings.DETECTION_WINDOW_SECONDS)

        # Query Wazuh for alerts
        wazuh = WazuhClient()
        end_time = datetime.utcnow()
        agent_name = target.wazuh_agent_name or target.name
        alerts = await wazuh.get_alerts(
            agent_name=agent_name,
            start_time=execution_start,
            end_time=end_time,
        )
        execution_log_parts.append(f"Wazuh alerts found: {len(alerts)}")

        # Evaluate
        expected_detection = scenario.expected_detection_json
        status = evaluate_alerts(run, alerts, expected_detection)

        # Detection delay
        detection_delay: float | None = None
        if status in ("DETECTED", "PARTIAL") and alerts:
            first_alert_ts_str = alerts[0].get("timestamp")
            if first_alert_ts_str:
                try:
                    first_ts = datetime.fromisoformat(first_alert_ts_str.replace("Z", "+00:00"))
                    detection_delay = (first_ts - execution_start).total_seconds()
                except (ValueError, TypeError):
                    pass

        run.status = status
        run.ended_at = end_time
        run.detection_delay_seconds = detection_delay
        run.execution_log = "\n".join(execution_log_parts)
        await db.flush()

        # Persist alerts
        await _persist_alerts(run.id, alerts, db)

        # Update KPIs
        if scenario.technique_id:
            await update_technique_kpi(
                technique_id=scenario.technique_id,
                tactic=scenario.tactic,
                run_status=status,
                detection_delay=detection_delay,
                db=db,
            )

    except Exception as exc:
        logger.error("Scenario run failed: %s", exc, exc_info=True)
        run.status = "EXECUTION_FAILED"
        run.ended_at = datetime.utcnow()
        run.notes = str(exc)
        run.execution_log = "\n".join(execution_log_parts) + f"\nERROR: {exc}"
        await db.flush()

    await db.refresh(run)
    return run


# ---------------------------------------------------------------------------
# Rule run
# ---------------------------------------------------------------------------

async def create_rule_run(
    rule_id: int,
    target_id: int,
    db: AsyncSession,
) -> Run:
    """
    Full rule-mode run lifecycle:
    1. Load rule and target
    2. Classify rule automability via AI (if not already classified)
    3. Generate payload via AI
    4. Safety validation
    5. Execute via Kali SSH
    6. Wait detection window
    7. Query Wazuh
    8. Evaluate alerts
    9. Persist generated test
    10. Update run status and KPIs
    """
    from app.ai.rule_generator import generate_rule_test
    from app.ai.safety_validator import validate_payload
    from app.services.rule import get_rule_by_id
    from app.services.target import get_target_by_id

    rule = await get_rule_by_id(rule_id, db)
    if not rule:
        raise ValueError(f"Rule {rule_id} not found.")

    target = await get_target_by_id(target_id, db)
    if not target:
        raise ValueError(f"Target {target_id} not found.")

    run = await _create_rule_run_record(rule_id, target_id, db)
    execution_log_parts: list[str] = []
    execution_start = datetime.utcnow()

    try:
        if await _ensure_rule_testability(rule, rule_id, db, execution_log_parts) == "not_automatable":
            run.status = "NOT_TESTABLE_AUTOMATICALLY"
            run.ended_at = datetime.utcnow()
            run.notes = "Rule classified as not automatically testable."
            run.execution_log = "\n".join(execution_log_parts)
            await db.flush()
            await db.refresh(run)
            return run

        rule_dict = _build_rule_generation_context(rule)
        target_dict = _build_target_generation_context(target)
        constraints = {
            "max_command_length": 512,
            "allowed_write_dirs": ["/tmp", "C:\\Windows\\Temp", "%TEMP%"],
        }

        payload = await generate_rule_test(
            rule=rule_dict,
            target=target_dict,
            constraints=constraints,
        )
        execution_log_parts.append(
            f"Generated payload type={payload.get('type')} command={payload.get('command', '')[:200]}"
        )

        is_safe, safety_reason = validate_payload(payload)
        payload = _apply_payload_safety_notes(payload, is_safe=is_safe, reason=safety_reason)

        gen_test = GeneratedTest(
            rule_id=rule_id,
            target_id=target_id,
            generation_prompt=f"Rule: {json.dumps(rule_dict)}\nTarget: {json.dumps(target_dict)}",
            generated_payload_json=payload,
            safety_review_status="approved" if is_safe else "rejected",
            generator_model=settings.ANTHROPIC_MODEL,
        )
        db.add(gen_test)
        await db.flush()

        if not is_safe:
            run.status = "REJECTED_BY_SAFETY_FILTER"
            run.ended_at = datetime.utcnow()
            run.notes = f"Safety filter: {safety_reason}"
            run.execution_log = "\n".join(
                execution_log_parts + [f"Safety validation failed: {safety_reason}"]
            )
            await db.flush()
            await db.refresh(run)
            return run

        await _execute_rule_payload(
            run=run,
            rule=rule,
            target=target,
            payload=payload,
            db=db,
            execution_log_parts=execution_log_parts,
            execution_start=execution_start,
        )

    except Exception as exc:
        logger.error("Rule run failed: %s", exc, exc_info=True)
        run.status = "EXECUTION_FAILED"
        run.ended_at = datetime.utcnow()
        run.notes = str(exc)
        run.execution_log = "\n".join(execution_log_parts) + f"\nERROR: {exc}"
        await db.flush()

    await db.refresh(run)
    return run


async def create_rule_run_from_generated_test(
    generated_test_id: int,
    db: AsyncSession,
) -> Run:
    from app.ai.safety_validator import validate_payload
    from app.services.rule import get_rule_by_id
    from app.services.target import get_target_by_id

    generated_test = await db.get(GeneratedTest, generated_test_id)
    if not generated_test:
        raise ValueError(f"Generated test {generated_test_id} not found.")
    if generated_test.safety_review_status == "rejected":
        raise ValueError(f"Generated test {generated_test_id} has already been rejected.")

    rule = await get_rule_by_id(generated_test.rule_id, db)
    if not rule:
        raise ValueError(f"Rule {generated_test.rule_id} not found.")

    target = await get_target_by_id(generated_test.target_id, db)
    if not target:
        raise ValueError(f"Target {generated_test.target_id} not found.")

    run = await _create_rule_run_record(rule.id, target.id, db)
    execution_log_parts = [
        f"Using queued generated test #{generated_test_id}.",
        f"Initial review status: {generated_test.safety_review_status}.",
    ]
    execution_start = datetime.utcnow()

    try:
        payload = dict(generated_test.generated_payload_json or {})
        is_safe, safety_reason = validate_payload(payload)
        payload = _apply_payload_safety_notes(payload, is_safe=is_safe, reason=safety_reason)

        if not is_safe:
            payload["reviewed_by"] = str(payload.get("reviewed_by", "")).strip() or "operator"
            payload["reviewed_at"] = datetime.utcnow().isoformat()
            generated_test.generated_payload_json = payload
            generated_test.safety_review_status = "rejected"
            run.status = "REJECTED_BY_SAFETY_FILTER"
            run.ended_at = datetime.utcnow()
            run.notes = f"Safety filter: {safety_reason}"
            run.execution_log = "\n".join(
                execution_log_parts + [f"Safety validation failed: {safety_reason}"]
            )
            await db.flush()
            await db.refresh(run)
            return run

        if generated_test.safety_review_status == "pending":
            generated_test.safety_review_status = "approved"
            payload["reviewed_by"] = str(payload.get("reviewed_by", "")).strip() or "operator"
            payload["reviewed_at"] = datetime.utcnow().isoformat()
            execution_log_parts.append(
                "Pending review promoted to approved by operator-run action."
            )
        else:
            execution_log_parts.append("Using previously approved generated payload.")

        generated_test.generated_payload_json = payload
        await db.flush()

        await _execute_rule_payload(
            run=run,
            rule=rule,
            target=target,
            payload=payload,
            db=db,
            execution_log_parts=execution_log_parts,
            execution_start=execution_start,
        )

    except Exception as exc:
        logger.error("Generated-test run failed: %s", exc, exc_info=True)
        run.status = "EXECUTION_FAILED"
        run.ended_at = datetime.utcnow()
        run.notes = str(exc)
        run.execution_log = "\n".join(execution_log_parts) + f"\nERROR: {exc}"
        await db.flush()

    await db.refresh(run)
    return run
