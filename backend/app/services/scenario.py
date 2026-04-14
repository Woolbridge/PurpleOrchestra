"""
Scenario CRUD service.
"""
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.scenario import Scenario
from app.schemas.scenario import ScenarioCreate, ScenarioUpdate


async def get_all_scenarios(db: AsyncSession) -> list[Scenario]:
    result = await db.execute(select(Scenario).order_by(Scenario.id))
    return list(result.scalars().all())


async def get_scenario_by_id(scenario_id: int, db: AsyncSession) -> Scenario | None:
    result = await db.execute(select(Scenario).where(Scenario.id == scenario_id))
    return result.scalar_one_or_none()


async def get_scenario_by_code(code: str, db: AsyncSession) -> Scenario | None:
    result = await db.execute(select(Scenario).where(Scenario.scenario_code == code))
    return result.scalar_one_or_none()


async def create_scenario(data: ScenarioCreate, db: AsyncSession) -> Scenario:
    scenario = Scenario(**data.model_dump())
    db.add(scenario)
    await db.flush()
    await db.refresh(scenario)
    return scenario


async def update_scenario(
    scenario_id: int, data: ScenarioUpdate, db: AsyncSession
) -> Scenario | None:
    scenario = await get_scenario_by_id(scenario_id, db)
    if not scenario:
        return None
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(scenario, key, value)
    await db.flush()
    await db.refresh(scenario)
    return scenario
