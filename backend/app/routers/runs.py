from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.run import RunRead
from app.services import run as run_service

router = APIRouter(prefix="/api/runs", tags=["Runs"])


@router.post(
    "/scenario/{scenario_id}/target/{target_id}",
    response_model=RunRead,
    status_code=202,
)
async def run_scenario(
    scenario_id: int,
    target_id: int,
    db: AsyncSession = Depends(get_db),
):
    """
    Trigger a scenario-mode run.
    Executes synchronously within the request (consider moving to a task queue
    for long-running scenarios in production).
    """
    try:
        run = await run_service.create_scenario_run(
            scenario_id=scenario_id,
            target_id=target_id,
            db=db,
        )
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Run failed: {exc}")
    return run


@router.post(
    "/rule/{rule_id}/target/{target_id}",
    response_model=RunRead,
    status_code=202,
)
async def run_rule(
    rule_id: int,
    target_id: int,
    db: AsyncSession = Depends(get_db),
):
    """
    Trigger a rule-mode run.
    AI generates a safe payload, validates it, executes it, then checks Wazuh.
    """
    try:
        run = await run_service.create_rule_run(
            rule_id=rule_id,
            target_id=target_id,
            db=db,
        )
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Run failed: {exc}")
    return run


@router.get("", response_model=list[RunRead])
async def list_runs(db: AsyncSession = Depends(get_db)):
    return await run_service.get_all_runs(db)


@router.get("/{run_id}", response_model=RunRead)
async def get_run(run_id: str, db: AsyncSession = Depends(get_db)):
    """Accept either a numeric DB id or a UUID string."""
    run = None
    if run_id.isdigit():
        run = await run_service.get_run_by_id(int(run_id), db)
    if not run:
        run = await run_service.get_run_by_uuid(run_id, db)
    if not run:
        raise HTTPException(status_code=404, detail=f"Run '{run_id}' not found.")
    return run
