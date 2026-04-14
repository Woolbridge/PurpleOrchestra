"""
KPI update and query service.
"""
import logging
from datetime import datetime
from typing import Any

from sqlalchemy import select, func, Integer
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.kpi import RuleKPI, TechniqueKPI
from app.models.run import Run
from app.models.rule import Rule
from app.models.campaign import Campaign

logger = logging.getLogger(__name__)

# Detection rate thresholds
GREEN_THRESHOLD = 0.80
AMBER_THRESHOLD = 0.50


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
    result = await db.execute(select(RuleKPI).order_by(RuleKPI.rule_id))
    kpis = result.scalars().all()
    output = []
    for k in kpis:
        total = k.total_runs or 0
        detected = k.detected_runs or 0
        rate = detected / total if total > 0 else None
        output.append(
            {
                "id": k.id,
                "rule_id": k.rule_id,
                "total_runs": total,
                "detected_runs": detected,
                "partial_runs": k.partial_runs or 0,
                "missed_runs": k.missed_runs or 0,
                "avg_detection_delay": k.avg_detection_delay,
                "noise_score": k.noise_score,
                "detection_rate": round(rate, 4) if rate is not None else None,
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
                "detection_rate": round(rate, 4) if rate is not None else None,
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

    # Technique coverage: how many distinct techniques have been tested vs total in DB
    distinct_tested_q = await db.execute(
        select(func.count(func.distinct(TechniqueKPI.technique_id)))
    )
    techniques_tested = int(distinct_tested_q.scalar() or 0)

    distinct_rules_q = await db.execute(select(func.count(Rule.id)))
    rules_total = int(distinct_rules_q.scalar() or 0)

    rules_tested_q = await db.execute(
        select(func.count(func.distinct(RuleKPI.rule_id)))
    )
    rules_tested = int(rules_tested_q.scalar() or 0)

    technique_coverage = (
        techniques_tested / rules_total if rules_total > 0 else 0.0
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

    return {
        "total_runs": total_runs,
        "detected_runs": detected_runs,
        "partial_runs": partial_runs,
        "missed_runs": missed_runs,
        "detection_rate": round(detection_rate, 4),
        "miss_rate": round(miss_rate, 4),
        "technique_coverage": round(technique_coverage, 4),
        "rules_tested": rules_tested,
        "rules_total": rules_total,
        "health_status": health_status,
        "campaign_summaries": campaign_summaries,
    }
