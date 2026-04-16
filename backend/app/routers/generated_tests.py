from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.generated_test import GeneratedTestRead, GeneratedTestRejectRequest
from app.schemas.run import RunRead
from app.services import generated_test as generated_test_service
from app.services import run as run_service

router = APIRouter(prefix="/api/generated-tests", tags=["Generated Tests"])


@router.get("", response_model=list[GeneratedTestRead])
async def list_generated_tests(
    status: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    return await generated_test_service.list_generated_tests(db, status=status)


@router.put("/{generated_test_id}/approve", response_model=GeneratedTestRead)
async def approve_generated_test(
    generated_test_id: int,
    db: AsyncSession = Depends(get_db),
):
    test = await generated_test_service.update_generated_test_status(
        generated_test_id,
        "approved",
        db,
    )
    if not test:
        raise HTTPException(status_code=404, detail=f"Generated test {generated_test_id} not found.")
    return test


@router.put("/{generated_test_id}/reject", response_model=GeneratedTestRead)
async def reject_generated_test(
    generated_test_id: int,
    body: GeneratedTestRejectRequest,
    db: AsyncSession = Depends(get_db),
):
    test = await generated_test_service.update_generated_test_status(
        generated_test_id,
        "rejected",
        db,
        reason=body.reason,
    )
    if not test:
        raise HTTPException(status_code=404, detail=f"Generated test {generated_test_id} not found.")
    return test


@router.post("/{generated_test_id}/run", response_model=RunRead, status_code=202)
async def run_generated_test(
    generated_test_id: int,
    db: AsyncSession = Depends(get_db),
):
    try:
        run = await run_service.create_rule_run_from_generated_test(
            generated_test_id,
            db,
        )
    except ValueError as exc:
        message = str(exc)
        status_code = 409 if "rejected" in message.lower() else 404
        raise HTTPException(status_code=status_code, detail=message)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Generated-test run failed: {exc}")
    return run
