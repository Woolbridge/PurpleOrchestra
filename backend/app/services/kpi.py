"""
KPI update and query service.
"""
import logging
from datetime import datetime
from typing import Any

from sqlalchemy import select, func, Integer, String, cast, delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.kpi import RuleKPI, TechniqueKPI
from app.models.run import Run
from app.models.rule import Rule
from app.models.scenario import Scenario
from app.models.campaign import Campaign
from app.models.target import Target

logger = logging.getLogger(__name__)

# Detection rate thresholds
GREEN_THRESHOLD = 0.80
AMBER_THRESHOLD = 0.50


def _as_percent(value: float | None) -> float | None:
    if value is None:
        return None
    return round(value * 100, 2)


async def update_rule_kpi(
    rule_id: int,
    run_status: str,
    detection_delay: float | None,
    db: AsyncSession,
) -> RuleKPI:
    """Upsert the RuleKPI row for a given rule after a completed run."""
    result = await db.execute(select(RuleKPI).where(RuleKPI.rule_id == rule_id))
    kpi = result.scalar_one_or_none()
    if not kpi:
        kpi = RuleKPI(rule_id=rule_id)
        db.add(kpi)

    kpi.total_runs = (kpi.total_runs or 0) + 1

    if run_status == "DETECTED":
        kpi.detected_runs = (kpi.detected_runs or 0) + 1
        if detection_delay is not None:
            prev_total = kpi.detected_runs - 1
            prev_avg = kpi.avg_detection_delay or 0.0
            kpi.avg_detection_delay = (
                (prev_avg * prev_total + detection_delay) / kpi.detected_runs
            )
    elif run_status == "PARTIAL":
        kpi.partial_runs = (kpi.partial_runs or 0) + 1
    elif run_status == "MISSED":
        kpi.missed_runs = (kpi.missed_runs or 0) + 1

    kpi.updated_at = datetime.utcnow()
    await db.flush()
    await db.refresh(kpi)
    return kpi


async def update_technique_kpi(
    technique_id: str,
    tactic: str | None,
    run_status: str,
    detection_delay: float | None,
    db: AsyncSession,
) -> TechniqueKPI:
    """Upsert the TechniqueKPI row for a given technique after a completed run."""
    result = await db.execute(
        select(TechniqueKPI).where(TechniqueKPI.technique_id == technique_id)
    )
    kpi = result.scalar_one_or_none()
    if not kpi:
        kpi = TechniqueKPI(technique_id=technique_id, tactic=tactic)
        db.add(kpi)

    kpi.total_runs = (kpi.total_runs or 0) + 1

    if run_status == "DETECTED":
        kpi.successful_runs = (kpi.successful_runs or 0) + 1
        if detection_delay is not None:
            prev_total = kpi.successful_runs - 1
            prev_avg = kpi.avg_detection_delay or 0.0
            kpi.avg_detection_delay = (
                (prev_avg * prev_total + detection_delay) / kpi.successful_runs
            )
    elif run_status == "PARTIAL":
        kpi.partial_runs = (kpi.partial_runs or 0) + 1
    elif run_status == "MISSED":
        kpi.missed_runs = (kpi.missed_runs or 0) + 1

    if tactic and not kpi.tactic:
        kpi.tactic = tactic

    kpi.updated_at = datetime.utcnow()
    await db.flush()
    await db.refresh(kpi)
    return kpi


async def get_all_rule_kpis(db: AsyncSession) -> list[dict[str, Any]]:
    """Return all rule KPIs enriched with detection_rate."""
    result = await db.execute(
        select(RuleKPI, Rule.title, Rule.wazuh_rule_id)
        .outerjoin(Rule, Rule.wazuh_rule_id == cast(RuleKPI.rule_id, String))
        .order_by(RuleKPI.rule_id)
    )
    rows = result.all()
    output = []
    for k, rule_title, wazuh_rule_id in rows:
        total = k.total_runs or 0
        detected = k.detected_runs or 0
        rate = detected / total if total > 0 else None
        output.append(
            {
                "id": k.id,
                "rule_id": k.rule_id,
                "rule_title": rule_title,
                "wazuh_rule_id": wazuh_rule_id,
                "total_runs": total,
                "detected_runs": detected,
                "partial_runs": k.partial_runs or 0,
                "missed_runs": k.missed_runs or 0,
                "avg_detection_delay": k.avg_detection_delay,
                "noise_score": k.noise_score,
                "detection_rate": _as_percent(rate),
                "updated_at": k.updated_at.isoformat() if k.updated_at else None,
            }
        )
    return output


async def get_all_technique_kpis(db: AsyncSession) -> list[dict[str, Any]]:
    """Return all technique KPIs enriched with detection_rate."""
    result = await db.execute(select(TechniqueKPI).order_by(TechniqueKPI.technique_id))
    kpis = result.scalars().all()
    output = []
    for k in kpis:
        total = k.total_runs or 0
        successful = k.successful_runs or 0
        rate = successful / total if total > 0 else None
        output.append(
            {
                "id": k.id,
                "technique_id": k.technique_id,
                "tactic": k.tactic,
                "total_runs": total,
                "successful_runs": successful,
                "partial_runs": k.partial_runs or 0,
                "missed_runs": k.missed_runs or 0,
                "avg_detection_delay": k.avg_detection_delay,
                "detection_rate": _as_percent(rate),
                "updated_at": k.updated_at.isoformat() if k.updated_at else None,
            }
        )
    return output


async def get_overview_kpis(db: AsyncSession) -> dict[str, Any]:
    """Compute a platform-wide KPI overview."""
    # Aggregate run statistics
    run_stats = await db.execute(
        select(
            func.count(Run.id).label("total_runs"),
            func.sum(
                (Run.status == "DETECTED").cast(Integer)
            ).label("detected"),
            func.sum(
                (Run.status == "PARTIAL").cast(Integer)
            ).label("partial"),
            func.sum(
                (Run.status == "MISSED").cast(Integer)
            ).label("missed"),
        )
    )
    row = run_stats.one()
    total_runs = int(row.total_runs or 0)
    detected_runs = int(row.detected or 0)
    partial_runs = int(row.partial or 0)
    missed_runs = int(row.missed or 0)

    detection_rate = detected_runs / total_runs if total_runs > 0 else 0.0
    miss_rate = missed_runs / total_runs if total_runs > 0 else 0.0

    tested_techniques_result = await db.execute(
        select(TechniqueKPI.technique_id).where(TechniqueKPI.total_runs > 0)
    )
    techniques_tested = len(
        {
            technique_id
            for technique_id in tested_techniques_result.scalars().all()
            if technique_id
        }
    )

    rule_techniques_result = await db.execute(
        select(Rule.mapped_technique).where(Rule.mapped_technique.is_not(None))
    )
    scenario_techniques_result = await db.execute(
        select(Scenario.technique_id).where(Scenario.technique_id.is_not(None))
    )
    known_techniques = {
        technique_id
        for technique_id in (
            list(rule_techniques_result.scalars().all())
            + list(scenario_techniques_result.scalars().all())
        )
        if technique_id
    }
    techniques_total = len(known_techniques)

    rules_tested_q = await db.execute(
        select(func.count(func.distinct(RuleKPI.rule_id)))
    )
    rules_tested = int(rules_tested_q.scalar() or 0)

    rules_total_q = await db.execute(select(func.count(Rule.id)))
    rules_total = int(rules_total_q.scalar() or 0)

    technique_coverage = (
        techniques_tested / techniques_total if techniques_total > 0 else 0.0
    )

    # Health status
    if detection_rate >= GREEN_THRESHOLD:
        health_status = "Green"
    elif detection_rate >= AMBER_THRESHOLD:
        health_status = "Amber"
    else:
        health_status = "Red"

    # Campaign summaries
    campaigns_q = await db.execute(select(Campaign).order_by(Campaign.created_at.desc()).limit(5))
    campaigns = campaigns_q.scalars().all()
    campaign_summaries = [
        {
            "id": c.id,
            "name": c.name,
            "created_at": c.created_at.isoformat() if c.created_at else None,
        }
        for c in campaigns
    ]

    recent_runs_q = await db.execute(
        select(Run).order_by(Run.started_at.desc(), Run.id.desc()).limit(8)
    )
    recent_runs = [
        {
            "id": run.id,
            "status": run.status,
            "mode": run.mode,
            "started_at": run.started_at.isoformat() if run.started_at else None,
        }
        for run in recent_runs_q.scalars().all()
    ]

    weakest_rules = [
        item
        for item in await get_all_rule_kpis(db)
        if (item.get("total_runs") or 0) > 0
    ]
    weakest_rules.sort(
        key=lambda item: (
            item.get("detection_rate")
            if item.get("detection_rate") is not None
            else float("inf")
        )
    )

    return {
        "total_runs": total_runs,
        "detected_runs": detected_runs,
        "partial_runs": partial_runs,
        "missed_runs": missed_runs,
        "detection_rate": _as_percent(detection_rate) or 0.0,
        "miss_rate": _as_percent(miss_rate) or 0.0,
        "technique_coverage": _as_percent(technique_coverage) or 0.0,
        "rules_tested": rules_tested,
        "rules_total": rules_total,
        "techniques_tested": techniques_tested,
        "techniques_total": techniques_total,
        "health_status": health_status,
        "campaign_summaries": campaign_summaries,
        "recent_runs": recent_runs,
        "weakest_rules": weakest_rules[:6],
    }


async def get_db_state(db: AsyncSession) -> dict[str, Any]:
    """Return row counts for key tables — used by the diagnostic endpoint."""
    target_count = (await db.execute(select(func.count(Target.id)))).scalar() or 0
    rule_count = (await db.execute(select(func.count(Rule.id)))).scalar() or 0
    run_total = (await db.execute(select(func.count(Run.id)))).scalar() or 0
    run_status_rows = await db.execute(
        select(Run.status, func.count(Run.id).label("cnt")).group_by(Run.status)
    )
    run_by_status = {row.status: int(row.cnt) for row in run_status_rows}
    rule_kpi_count = (await db.execute(select(func.count(RuleKPI.id)))).scalar() or 0
    tech_kpi_count = (await db.execute(select(func.count(TechniqueKPI.id)))).scalar() or 0
    return {
        "targets": int(target_count),
        "rules": int(rule_count),
        "runs": {"total": int(run_total), **{k: int(v) for k, v in run_by_status.items()}},
        "rule_kpis": int(rule_kpi_count),
        "technique_kpis": int(tech_kpi_count),
    }


async def recompute_kpis(db: AsyncSession) -> dict[str, Any]:
    """Wipe and rebuild RuleKPI + TechniqueKPI from all completed Run records."""
    await db.execute(delete(RuleKPI))
    await db.execute(delete(TechniqueKPI))
    completed = {"DETECTED", "PARTIAL", "MISSED"}
    runs_result = await db.execute(
        select(Run, Rule.wazuh_rule_id, Rule.mapped_technique)
        .join(Rule, Rule.id == Run.rule_id, isouter=True)
        .where(Run.status.in_(completed), Run.rule_id.is_not(None))
    )
    rule_count = 0
    tech_count = 0
    for run, wazuh_rid, mapped_technique in runs_result:
        if wazuh_rid:
            try:
                await update_rule_kpi(int(wazuh_rid), run.status, run.detection_delay_seconds, db)
                rule_count += 1
            except Exception:
                pass
        if mapped_technique:
            try:
                await update_technique_kpi(mapped_technique, None, run.status, run.detection_delay_seconds, db)
                tech_count += 1
            except Exception:
                pass
    await db.commit()
    return {"recomputed_rule_kpis": rule_count, "recomputed_technique_kpis": tech_count}
