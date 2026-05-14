"""
Rule CRUD service.
"""
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.rule import Rule
from app.schemas.rule import RuleCreate, RuleUpdate


async def get_all_rules(db: AsyncSession) -> list[Rule]:
    result = await db.execute(select(Rule).order_by(Rule.id))
    return list(result.scalars().all())


async def get_rule_by_id(rule_id: int, db: AsyncSession) -> Rule | None:
    result = await db.execute(select(Rule).where(Rule.id == rule_id))
    return result.scalar_one_or_none()


async def get_rule_by_wazuh_id(wazuh_rule_id: str, db: AsyncSession) -> Rule | None:
    result = await db.execute(
        select(Rule).where(Rule.wazuh_rule_id == wazuh_rule_id)
    )
    return result.scalar_one_or_none()


async def create_rule(data: RuleCreate, db: AsyncSession) -> Rule:
    rule = Rule(**data.model_dump())
    db.add(rule)
    await db.flush()
    await db.refresh(rule)
    return rule


async def update_rule(
    rule_id: int, data: RuleUpdate, db: AsyncSession
) -> Rule | None:
    rule = await get_rule_by_id(rule_id, db)
    if not rule:
        return None
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(rule, key, value)
    await db.flush()
    await db.refresh(rule)
    return rule


async def update_rule_by_wazuh_id(
    wazuh_rule_id: str, data: RuleUpdate, db: AsyncSession
) -> Rule | None:
    rule = await get_rule_by_wazuh_id(wazuh_rule_id, db)
    if not rule:
        return None
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(rule, key, value)
    await db.flush()
    await db.refresh(rule)
    return rule
