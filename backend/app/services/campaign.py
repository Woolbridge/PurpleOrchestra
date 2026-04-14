"""
Campaign CRUD and execution service.
"""
import logging
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.campaign import Campaign
from app.schemas.campaign import CampaignCreate

logger = logging.getLogger(__name__)


async def get_all_campaigns(db: AsyncSession) -> list[Campaign]:
    result = await db.execute(select(Campaign).order_by(Campaign.id))
    return list(result.scalars().all())


async def get_campaign_by_id(campaign_id: int, db: AsyncSession) -> Campaign | None:
    result = await db.execute(select(Campaign).where(Campaign.id == campaign_id))
    return result.scalar_one_or_none()


async def create_campaign(data: CampaignCreate, db: AsyncSession) -> Campaign:
    # Normalise steps into campaign_json
    campaign_json: dict[str, Any] = {
        "steps": [step.model_dump() for step in data.steps]
    }
    campaign = Campaign(
        name=data.name,
        description=data.description,
        campaign_json=campaign_json,
    )
    db.add(campaign)
    await db.flush()
    await db.refresh(campaign)
    return campaign


async def run_campaign(
    campaign_id: int, db: AsyncSession
) -> dict[str, Any]:
    """
    Execute all steps in a campaign sequentially.
    Returns a dict with campaign_id and the list of run UUIDs created.
    """
    from app.services.run import create_scenario_run, create_rule_run

    campaign = await get_campaign_by_id(campaign_id, db)
    if not campaign:
        raise ValueError(f"Campaign {campaign_id} not found.")

    steps = (campaign.campaign_json or {}).get("steps", [])
    run_uuids: list[str] = []
    errors: list[str] = []

    for i, step in enumerate(steps):
        mode = step.get("mode")
        target_id = step.get("target_id")

        try:
            if mode == "scenario":
                scenario_id = step.get("scenario_id")
                if not scenario_id or not target_id:
                    errors.append(f"Step {i}: missing scenario_id or target_id.")
                    continue
                run = await create_scenario_run(
                    scenario_id=int(scenario_id),
                    target_id=int(target_id),
                    db=db,
                )
                run_uuids.append(run.run_uuid)

            elif mode == "rule":
                rule_id = step.get("rule_id")
                if not rule_id or not target_id:
                    errors.append(f"Step {i}: missing rule_id or target_id.")
                    continue
                run = await create_rule_run(
                    rule_id=int(rule_id),
                    target_id=int(target_id),
                    db=db,
                )
                run_uuids.append(run.run_uuid)

            else:
                errors.append(f"Step {i}: unknown mode '{mode}'.")

        except Exception as exc:
            logger.error("Campaign %s step %s failed: %s", campaign_id, i, exc)
            errors.append(f"Step {i} error: {exc}")

    return {
        "campaign_id": campaign_id,
        "run_ids": run_uuids,
        "message": (
            f"Campaign completed: {len(run_uuids)} runs started, {len(errors)} errors."
            + (f" Errors: {errors}" if errors else "")
        ),
    }
