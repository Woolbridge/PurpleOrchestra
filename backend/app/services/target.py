"""
Target CRUD service and readiness probe.
"""
import logging
from datetime import datetime
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.target import Target
from app.schemas.target import TargetCreate, TargetUpdate, TargetReadinessItem

logger = logging.getLogger(__name__)


async def get_all_targets(db: AsyncSession) -> list[Target]:
    result = await db.execute(select(Target).order_by(Target.id))
    return list(result.scalars().all())


async def get_target_by_id(target_id: int, db: AsyncSession) -> Target | None:
    result = await db.execute(select(Target).where(Target.id == target_id))
    return result.scalar_one_or_none()


async def create_target(data: TargetCreate, db: AsyncSession) -> Target:
    target = Target(**data.model_dump())
    db.add(target)
    await db.flush()
    await db.refresh(target)
    return target


async def update_target(
    target_id: int, data: TargetUpdate, db: AsyncSession
) -> Target | None:
    target = await get_target_by_id(target_id, db)
    if not target:
        return None
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(target, key, value)
    await db.flush()
    await db.refresh(target)
    return target


async def check_target_readiness(db: AsyncSession) -> list[TargetReadinessItem]:
    """
    Check the readiness of all active targets by probing Wazuh, Caldera, and SSH.
    """
    from app.integrations.wazuh import WazuhClient
    from app.integrations.caldera import CalderaClient
    from app.integrations.kali import KaliExecutor

    wazuh = WazuhClient()
    caldera = CalderaClient()
    kali = KaliExecutor()

    targets = await get_all_targets(db)
    results: list[TargetReadinessItem] = []

    for target in targets:
        issues: list[str] = []
        wazuh_reachable = False
        caldera_registered = False
        ssh_reachable = False

        # Check Wazuh agent
        if target.wazuh_agent_name:
            try:
                agent = await wazuh.get_agent_by_name(target.wazuh_agent_name)
                if agent:
                    wazuh_reachable = True
                    # Update last_seen
                    target.last_seen = datetime.utcnow()
                    await db.flush()
                else:
                    issues.append(
                        f"Wazuh agent '{target.wazuh_agent_name}' not found in manager."
                    )
            except Exception as exc:
                issues.append(f"Wazuh check error: {exc}")
        else:
            issues.append("No Wazuh agent name configured.")

        # Check Caldera paw
        if target.caldera_paw:
            try:
                agent = await caldera.get_agent(target.caldera_paw)
                if agent:
                    caldera_registered = True
                else:
                    issues.append(
                        f"Caldera agent paw '{target.caldera_paw}' not found."
                    )
            except Exception as exc:
                issues.append(f"Caldera check error: {exc}")
        else:
            issues.append("No Caldera paw configured (Caldera scenarios unavailable).")

        # SSH check (for kali-based execution)
        try:
            ssh_reachable = kali.health_check()
            if not ssh_reachable:
                issues.append("Kali SSH host not reachable.")
        except Exception as exc:
            issues.append(f"SSH check error: {exc}")

        score_components = [wazuh_reachable, caldera_registered, ssh_reachable]
        score = sum(1 for c in score_components if c) / len(score_components)

        results.append(
            TargetReadinessItem(
                target_id=target.id,
                name=target.name,
                wazuh_reachable=wazuh_reachable,
                caldera_registered=caldera_registered,
                ssh_reachable=ssh_reachable,
                readiness_score=round(score, 2),
                issues=issues,
            )
        )

    return results
