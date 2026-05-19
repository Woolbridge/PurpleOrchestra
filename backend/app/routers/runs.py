from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, Response
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.rule import Rule
from app.models.target import Target
from app.models.alert import ObservedAlert
from app.schemas.run import RunRead
from app.services import run as run_service
from app.utils.pdf_report import generate_run_pdf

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


async def _enrich_run(run, db: AsyncSession) -> None:
    """Set wazuh_rule_id instance attr so RunRead can serialize it."""
    if run.rule_id:
        rule_obj = (await db.execute(select(Rule).where(Rule.id == run.rule_id))).scalar_one_or_none()
        run.wazuh_rule_id = rule_obj.wazuh_rule_id if rule_obj else None
    else:
        run.wazuh_rule_id = None


@router.get("", response_model=list[RunRead])
async def list_runs(db: AsyncSession = Depends(get_db)):
    runs = await run_service.get_all_runs(db)
    # Batch-fetch rule wazuh_rule_ids
    rule_ids = {r.rule_id for r in runs if r.rule_id}
    rule_map: dict[int, str] = {}
    if rule_ids:
        rows = await db.execute(select(Rule.id, Rule.wazuh_rule_id).where(Rule.id.in_(rule_ids)))
        rule_map = {row.id: row.wazuh_rule_id for row in rows}
    for run in runs:
        run.wazuh_rule_id = rule_map.get(run.rule_id) if run.rule_id else None
    return runs


@router.get("/{run_id}/report")
async def generate_run_report(run_id: str, db: AsyncSession = Depends(get_db)):
    run = None
    if run_id.isdigit():
        run = await run_service.get_run_by_id(int(run_id), db)
    if not run:
        run = await run_service.get_run_by_uuid(run_id, db)
    if not run:
        raise HTTPException(status_code=404, detail=f"Run '{run_id}' not found.")

    rule_obj = None
    if run.rule_id:
        rule_obj = (await db.execute(
            select(Rule).where(Rule.id == run.rule_id)
        )).scalar_one_or_none()
        run.wazuh_rule_id = rule_obj.wazuh_rule_id if rule_obj else None

    target_obj = (await db.execute(
        select(Target).where(Target.id == run.target_id)
    )).scalar_one_or_none()

    alerts = (await db.execute(
        select(ObservedAlert).where(ObservedAlert.run_id == run.id)
    )).scalars().all()

    pdf_bytes = generate_run_pdf(run, rule_obj, target_obj, alerts)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="run_{run.id}_report.pdf"'},
    )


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
    await _enrich_run(run, db)
    return run
