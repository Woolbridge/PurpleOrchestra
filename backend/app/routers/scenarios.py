from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.scenario import ScenarioCreate, ScenarioRead, ScenarioUpdate
from app.services import scenario as scenario_service

router = APIRouter(prefix="/api/scenarios", tags=["Scenarios"])


@router.get("", response_model=list[ScenarioRead])
async def list_scenarios(db: AsyncSession = Depends(get_db)):
    return await scenario_service.get_all_scenarios(db)


@router.post("", response_model=ScenarioRead, status_code=status.HTTP_201_CREATED)
async def create_scenario(data: ScenarioCreate, db: AsyncSession = Depends(get_db)):
    return await scenario_service.create_scenario(data, db)


@router.get("/{scenario_id}", response_model=ScenarioRead)
async def get_scenario(scenario_id: int, db: AsyncSession = Depends(get_db)):
    scenario = await scenario_service.get_scenario_by_id(scenario_id, db)
    if not scenario:
        raise HTTPException(status_code=404, detail=f"Scenario {scenario_id} not found.")
    return scenario


@router.put("/{scenario_id}", response_model=ScenarioRead)
async def update_scenario(
    scenario_id: int, data: ScenarioUpdate, db: AsyncSession = Depends(get_db)
):
    scenario = await scenario_service.update_scenario(scenario_id, data, db)
    if not scenario:
        raise HTTPException(status_code=404, detail=f"Scenario {scenario_id} not found.")
    return scenario
